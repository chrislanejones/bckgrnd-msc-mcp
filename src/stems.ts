/**
 * Night 27: a saved project or an arrangement as separate stem files, with the app's own
 * stem renderer (`renderStems`, ADR-041 in the app). One engine pass, so the files start
 * together, last the same, and add up to the mix. The app packs them in a ZIP; here they
 * are a folder, written whole or not at all.
 */

import { createHash, randomUUID } from 'node:crypto';
import { chmodSync, createReadStream, existsSync, renameSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { Worker } from 'node:worker_threads';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { stemRefusal, STEM_MAX_SECONDS, type StemRenderInput, type StemRenderResult } from '../vendor/shared/runtime.js';
import { arrangementInput, prepareRender, readArrangement, resolveSession, sessionInput } from './arrangements.js';
import { toolJob, type JobOptions } from './jobs.js';
import { defaultOutDir } from './paths.js';
import { loadProject } from './projects.js';
import { makeScratch, removeScratch } from './scratch.js';
import { loudnessOutput, normalizeOf, normalizeShape } from './settings.js';

type Meta = Omit<StemRenderResult, 'files'> & { stems: Array<{ id: string; name: string; file: string; bytes: number; peak: number }> };

/** Why a folder can't be made, or null. It must be new: nothing here replaces files. */
function folderProblem(path: string): string | null {
  if (!isAbsolute(path)) return `output_dir must be absolute, got "${path}".`;
  if (existsSync(path)) return `${path} already exists. Give output_dir a folder that doesn't exist yet; it is made for you.`;
  if (!existsSync(dirname(path))) return `The folder ${dirname(path)} doesn't exist. Create it first, or pick another output_dir.`;
  return null;
}

export async function renderStemFolder(input: StemRenderInput, outputDir: string, job: JobOptions = {}) {
  const folder = resolve(outputDir);
  const problem = folderProblem(isAbsolute(outputDir) ? folder : outputDir);
  if (problem) throw new Error(problem);
  job.signal?.throwIfAborted();
  const started = performance.now();
  const temporary = makeScratch(dirname(folder));
  try {
    const meta = await new Promise<Meta>((done, reject) => {
      const worker = new Worker(new URL('../dist/stems-worker.js', import.meta.url), { workerData: { input: structuredClone(input), dir: temporary } });
      let settled = false;
      const finish = (error?: Error, value?: Meta) => {
        if (settled) return; settled = true;
        job.signal?.removeEventListener('abort', abort);
        void worker.terminate().then(() => (error ? reject(error) : done(value!)));
      };
      const abort = () => finish(new Error('Stem render cancelled; no partial output was published.'));
      job.signal?.addEventListener('abort', abort, { once: true });
      worker.on('error', (error) => finish(error));
      worker.on('exit', (code) => { if (!settled) finish(new Error(`Stem renderer exited before completion (${code}).`)); });
      worker.on('message', (m: { result?: Meta; error?: string; progress?: number }) => {
        if (m.error) finish(new Error(m.error));
        else if (m.result) finish(undefined, m.result);
        else if (m.progress !== undefined) void job.onProgress?.(m.progress, 'Rendering stems').catch((e: Error) => finish(e));
      });
      if (job.signal?.aborted) abort();
    });
    if (!meta.stems.length) throw new Error('Nothing to render: every stem is silent.');
    const stems = [];
    for (const { file, peak, ...s } of meta.stems) {
      const hash = createHash('sha256');
      for await (const chunk of createReadStream(join(temporary, file))) hash.update(chunk as Buffer);
      stems.push({ ...s, path: join(folder, file), sha256: hash.digest('hex'), peak_dbfs: Math.round(2000 * Math.log10(peak)) / 100 });
    }
    job.signal?.throwIfAborted();
    // Checked again: the render took a while, and a rename may replace an empty folder.
    const taken = folderProblem(folder);
    if (taken) throw new Error(taken);
    // mkdtemp makes a private folder (0700); the finished one is an ordinary folder.
    // Some USB sticks and network folders have no permissions to change; the stems are fine there.
    try { chmodSync(temporary, 0o777 & ~process.umask()); } catch { /* as the disk has it */ }
    renameSync(temporary, folder);
    return {
      output_dir: folder, stems, silent: meta.silent, frames: meta.frames, sample_rate: meta.sampleRate, seconds: meta.seconds,
      format: meta.format, trim_db: meta.trimDb, loudness: loudnessOutput(meta.loudness), renderer: meta.renderer, notes: meta.notes,
      render_ms: Math.round(performance.now() - started),
    };
  } finally { removeScratch(temporary); }
}

export function registerStems(server: McpServer): void {
  server.registerTool('bckgrnd_render_stems', {
    title: 'Render separate stem files',
    description: `Render a saved project or an arrangement as one 24-bit stereo WAV per stem (kick, clap, hats, bass, stab, lead, pad, arp) plus Transitions (rises and crashes), with the app's own stem export. Every file starts on the same sample and has the same length; placed at the start of a timeline and added together they are the mix, echo, room and master processing included. A stem that is silent throughout gets no file and is listed in silent. Up to ${STEM_MAX_SECONDS / 60} minutes of music.

Give project_path alone for the project's mix (seconds, start_seconds, fades and tail_seconds as in bckgrnd_render_project), or arrangement / arrangement_path for an arrangement (tail as in bckgrnd_render_arrangement; track or project_path choose its scenes). Writes a new folder, all of it or nothing.

Returns: { output_dir, stems: [{ id, name, path, bytes, sha256, peak_dbfs }], silent, frames, sample_rate, seconds, format, trim_db, loudness, renderer, notes, render_ms, app_commit, build_id }. trim_db is how far every stem was turned down together so that none clips (0 when none would). loudness is the mix's: what the stems measure added together; normalize_lufs gives every stem the same one gain`,
    inputSchema: {
      ...arrangementInput, ...sessionInput,
      sample_rate: z.union([z.literal(44100), z.literal(48000)]).default(48000),
      seconds: z.number().positive().max(STEM_MAX_SECONDS).optional().describe('Project mix only: how much music. Default: 64 beats, as the app exports it'),
      start_seconds: z.number().min(0).max(600).optional().describe('Project mix only. Default 0'),
      fade_in_seconds: z.number().min(0).max(600).optional().describe('Project mix only. Default 0'),
      fade_out_seconds: z.number().min(0).max(600).optional().describe('Project mix only. Default 0.02'),
      tail_seconds: z.number().min(0).max(30).optional().describe('Project mix only: effect tail after the music. Default 0'),
      tail: z.boolean().optional().describe('Arrangement only: keep 2 s of effect tail. Default true'),
      ...normalizeShape,
      output_dir: z.string().optional().describe("Absolute path of a folder that doesn't exist yet. Default: a new one"),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  }, async (args, extra) => {
    try {
      const job = toolJob(extra);
      const normalize = normalizeOf(args);
      let input: StemRenderInput, name: string, identity: Record<string, unknown>;
      if (args.arrangement !== undefined || args.arrangement_path !== undefined) {
        const range = (['seconds', 'start_seconds', 'fade_in_seconds', 'fade_out_seconds', 'tail_seconds'] as const).filter((k) => args[k] !== undefined);
        if (range.length) throw new Error(`An arrangement renders whole: leave out ${range.join(', ')}.`);
        const { arrangement } = readArrangement(args);
        const session = await resolveSession(args, arrangement.track);
        const settings = { sampleRate: args.sample_rate, tail: args.tail ?? true, normalize };
        const prepared = prepareRender(session, arrangement, settings);
        const refusal = stemRefusal(prepared.estimate.musicSeconds);
        if (refusal) throw new Error(refusal);
        input = { source: 'arrangement', input: prepared.input, settings };
        name = `${arrangement.track}-arrangement`;
        identity = { slots_from: session.slotsFrom, ...session.identity };
      } else {
        if (args.track !== undefined) throw new Error('track chooses the scenes of an arrangement. Give project_path for a project, or arrangement / arrangement_path as well.');
        if (args.tail !== undefined) throw new Error('tail is for an arrangement. Use tail_seconds for a project.');
        if (!args.project_path) throw new Error('Give project_path, or arrangement / arrangement_path.');
        const p = await loadProject(args.project_path);
        input = { source: 'mix', snapshot: p.snapshot, track: p.source, settings: {
          seconds: args.seconds ?? (64 * 60) / p.snapshot.project.params['transport.bpm']!, startSeconds: args.start_seconds ?? 0,
          fadeInSeconds: args.fade_in_seconds ?? 0, fadeOutSeconds: args.fade_out_seconds ?? 0.02, tailSeconds: args.tail_seconds ?? 0,
          sampleRate: args.sample_rate, normalize,
        } };
        name = `project-r${p.snapshot.revision}`;
        identity = p.identity;
      }
      // The identity first: a project's names its own renderer, and these files' is the one to report.
      const result = { ...identity, ...await renderStemFolder(input, args.output_dir ?? join(defaultOutDir(), `${name}-stems-${randomUUID().slice(0, 8)}`), job) };
      await job.onProgress?.(100, 'Render complete');
      return {
        content: [{ type: 'text', text: `Rendered ${result.stems.length} stems, ${result.seconds.toFixed(3)} s each at ${result.sample_rate} Hz${result.silent.length ? ` (silent, so left out: ${result.silent.join(', ')})` : ''}${result.trim_db ? `, all turned down ${-result.trim_db} dB so none clips` : ''}, in ${result.render_ms} ms.\n${result.output_dir}` }],
        structuredContent: result,
      };
    } catch (e) { return { isError: true, content: [{ type: 'text', text: `Error: ${(e as Error).message}` }] }; }
  });
}
