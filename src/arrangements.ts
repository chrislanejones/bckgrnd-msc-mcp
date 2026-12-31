/**
 * The arrangement tools (Night 15B, docs/Arrangement-Tools.md): create, validate,
 * inspect, edit and render a working arrangement (`bckgrnd-msc/arrangement` v1 or v2, app
 * ADR-028) with the app's own code. Reading is `openArrangementText` (the app's Open),
 * conflicts are `validateArrangement`, edits are `ArrangementEditor`, compiling and
 * rendering are `compileForRender` / `renderArrangement`, all from the vendored shared
 * runtime (app ADR-035: one implementation). This file only resolves inputs, runs the
 * render worker and writes files.
 *
 * Nothing here changes a document it was given: an edit or a refusal leaves the input
 * file and object as they were; output is written atomically, to a new path unless
 * overwrite is asked for.
 */
import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, readFileSync, statSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { Worker } from 'node:worker_threads';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import {
  ArrangementEditor, compileForRender, describeArrangementEvent, estimateArrangement, exportArrangement, openArrangementText, placeLabel,
  projectFromTrack, sceneChanges, snapshotOf, stepsToSeconds, validateArrangement,
  ARRANGEMENT_MAX_SECONDS, ARRANGEMENT_TAIL_SECONDS, MAX_BARS, SCENE_SLOTS, STEPS_PER_BAR, SWEEP_TARGETS,
  type Arrangement, type ArrangementConflict, type ArrangementEditResult, type ArrangementRenderInput, type ArrangementRenderResult,
  type ArrangementRenderSettings, type InsertProps, type SceneSlot, type Snapshot, type TrackArrangement, type UpdateProps,
} from '../vendor/shared/runtime.js';
import { compose, shapeFromBrief, ENDINGS, SHAPES, SHAPE_HELP, type Shape } from './compose.js';
import { toolJob, type JobOptions } from './jobs.js';
import { findTrack, unknownTrackMessage } from './library.js';
import { atomicOutput, defaultOutDir, outputProblem } from './paths.js';
import { loadProject, verifyProjectBundle } from './projects.js';
import { loudnessOutput, normalizeOf, normalizeShape } from './settings.js';

const vendor = new URL('../vendor/', import.meta.url);
const MAX_DOCUMENT_BYTES = 16 * 1024 * 1024;
const sha = (s: string | Uint8Array) => createHash('sha256').update(s).digest('hex');

type Fill = NonNullable<ArrangementRenderInput['fillStyles']>[number];
type LibraryFile = { track: TrackArrangement; fillStyles?: Fill[]; beatFillStyles?: Fill[] };
const libraryFile = (id: string): LibraryFile => JSON.parse(readFileSync(new URL(`library/${id}.json`, vendor), 'utf8')) as LibraryFile;

// ---- Inputs ------------------------------------------------------------------------------

export type Session = {
  /** Whose scene slots and mix the arrangement plays with. */
  slotsFrom: string;
  snapshot: Snapshot;
  source: TrackArrangement;
  fillStyles?: Fill[];
  beatFills?: Fill[];
  identity: Record<string, unknown>;
};

/** The session an arrangement plays in: a saved project, or a track's factory project. */
export async function resolveSession(args: { track?: string; project_path?: string }, fallbackTrack?: string): Promise<Session> {
  if (args.track && args.project_path) throw new Error('Give track or project_path, not both.');
  if (args.project_path) {
    const p = await loadProject(args.project_path);
    const lib = libraryFile(p.snapshot.project.trackId);
    return { slotsFrom: `the project's scene slots (${args.project_path}, revision ${p.snapshot.revision})`, snapshot: p.snapshot, source: p.source,
      fillStyles: lib.fillStyles, beatFills: lib.beatFillStyles, identity: p.identity };
  }
  const asked = args.track ?? fallbackTrack;
  if (!asked) throw new Error('Give track or project_path.');
  const track = findTrack(asked);
  if (!track) throw new Error(unknownTrackMessage(asked));
  const bundle = verifyProjectBundle();
  const lib = libraryFile(track.id);
  const project = projectFromTrack(lib.track);
  const snapshot = await snapshotOf(project, lib.track, `track-${track.id}`, 1);
  return { slotsFrom: `${track.name}'s factory scenes`, snapshot, source: lib.track, fillStyles: lib.fillStyles, beatFills: lib.beatFillStyles,
    identity: { app_commit: bundle.commit, build_id: bundle.buildId, warnings: bundle.dirty ? ['This bundle was built from an uncommitted development state; it is not a release artifact.'] : [] } };
}

type Read = { arrangement: Arrangement; notes: string[]; conflicts: ArrangementConflict[]; path?: string };

/** An arrangement from an object or a file, opened exactly as the app's Open opens it. */
export function readArrangement(args: { arrangement?: unknown; arrangement_path?: string }): Read {
  if ((args.arrangement === undefined) === (args.arrangement_path === undefined)) throw new Error('Give arrangement or arrangement_path (exactly one).');
  let text: string;
  if (args.arrangement_path !== undefined) {
    if (!isAbsolute(args.arrangement_path)) throw new Error(`arrangement_path must be absolute, got "${args.arrangement_path}".`);
    if (statSync(args.arrangement_path).size > MAX_DOCUMENT_BYTES) throw new Error('The arrangement exceeds the 16 MiB document limit.');
    text = readFileSync(args.arrangement_path, 'utf8');
  } else {
    text = typeof args.arrangement === 'string' ? args.arrangement : JSON.stringify(args.arrangement);
    if (text.length > MAX_DOCUMENT_BYTES) throw new Error('The arrangement exceeds the 16 MiB document limit.');
  }
  const opened = openArrangementText(text);
  if (!opened.ok) throw new Error(opened.reason);
  // The app's reader hands back a fresh object; the caller's document is never touched.
  return { arrangement: structuredClone(opened.arrangement), notes: opened.notes, conflicts: opened.conflicts, path: args.arrangement_path };
}

const renderInput = (s: Session, arrangement: Arrangement): ArrangementRenderInput =>
  ({ snapshot: s.snapshot, source: s.source, fillStyles: s.fillStyles, beatFills: s.beatFills, arrangement });

/** Positions: a step from the start, or bar (1-based) . beat . sixteenth. */
const positionSchema = z.union([
  z.object({ step: z.number().int().min(0).describe('Steps (sixteenths) from the start: bar 1 beat 1 is 0') }).strict(),
  z.object({
    bar: z.number().int().min(1).max(MAX_BARS).describe('Bar, from 1'),
    beat: z.number().int().min(1).max(4).default(1).describe('Beat in the bar, 1-4'),
    sixteenth: z.number().int().min(1).max(4).default(1).describe('Sixteenth in the beat, 1-4'),
  }).strict(),
]);
type Position = z.infer<typeof positionSchema>;
const stepOf = (p: Position) => ('step' in p ? p.step : (p.bar - 1) * STEPS_PER_BAR + (p.beat - 1) * 4 + (p.sixteenth - 1));

export const arrangementInput = {
  arrangement: z.record(z.string(), z.unknown()).optional().describe('The arrangement document (bckgrnd-msc/arrangement v1 or v2), inline'),
  arrangement_path: z.string().optional().describe('Or: an absolute path to an arrangement .json (or a performance take v2, converted as the app converts it)'),
};
export const sessionInput = {
  track: z.string().optional().describe("Play with this track's factory scenes and mix. Default: the arrangement's own track"),
  project_path: z.string().optional().describe("Or: an absolute path to a saved .bckgrnd.json project whose scene slots and mix to use"),
};
const slot = z.enum(SCENE_SLOTS as unknown as [SceneSlot, ...SceneSlot[]]);

function fail(message: string): CallToolResult {
  return { isError: true, content: [{ type: 'text', text: `Error: ${message}` }] };
}
const ok = (text: string, structured: Record<string, unknown>): CallToolResult => ({ content: [{ type: 'text', text }], structuredContent: structured });

// ---- Describing ----------------------------------------------------------------------------

const seconds = (steps: number, bpm: number) => Math.round(stepsToSeconds(steps, bpm) * 1000) / 1000;

/** Events and the scene timeline, in words and seconds, from the app's own describers. */
export function describe(a: Arrangement) {
  const bpm = a.initial?.bpm ?? a.bpm;
  const events = a.events.map((e) => {
    const d = describeArrangementEvent(e);
    return { id: e.id, kind: e.kind, step: e.at, position: d.position, seconds: seconds(e.at, bpm), label: d.label, detail: d.detail };
  });
  const changes = sceneChanges(a);
  const timeline = changes.map((c, i) => {
    const end = changes[i + 1]?.at ?? a.lengthBars * STEPS_PER_BAR;
    return { slot: c.slot, from: placeLabel(c.at), step: c.at, seconds: seconds(c.at, bpm), bars: (end - c.at) / STEPS_PER_BAR, via: c.via, id: c.id };
  });
  return { events, timeline };
}

function estimates(a: Arrangement) {
  const e = (rate: 44100 | 48000, tail: boolean) => estimateArrangement(a, { sampleRate: rate, tail });
  const base = e(48000, true);
  return {
    length_bars: base.lengthBars, length_steps: base.lengthSteps, bpm: base.bpm,
    music_seconds: Math.round(base.musicSeconds * 1000) / 1000, tail_seconds: ARRANGEMENT_TAIL_SECONDS,
    wav_bytes: { '44100_tail': e(44100, true).bytes, '44100_no_tail': e(44100, false).bytes, '48000_tail': base.bytes, '48000_no_tail': e(48000, false).bytes },
    refusal: base.refusal,
  };
}

// ---- Writing -------------------------------------------------------------------------------

async function writeArrangement(a: Arrangement, outputPath: string | undefined, overwrite: boolean, name: string): Promise<string> {
  const path = outputPath ?? join(defaultOutDir(), `${name}-${randomUUID().slice(0, 8)}.arrangement.json`);
  const problem = outputProblem(path, ['.json'], overwrite);
  if (problem) throw new Error(problem);
  await atomicOutput(path, overwrite, async (temporary) => writeFileSync(temporary, exportArrangement(a).json));
  return path;
}

/** Compile against the session: what the app's Play and Export would refuse. */
function compileCheck(s: Session, a: Arrangement) {
  const r = compileForRender(renderInput(s, a));
  return r.ok ? { ok: true as const, notes: r.compiled.notes, cues: r.compiled.cues.length / 8 } : { ok: false as const, reason: r.reason };
}

// ---- Rendering -----------------------------------------------------------------------------

type RenderMeta = Omit<ArrangementRenderResult, 'header' | 'chunks'>;

/**
 * What the renderer needs, or a refusal before any work in the editor's words: conflicts,
 * then length, then what doesn't compile for the session.
 */
export function prepareRender(s: Session, a: Arrangement, settings: ArrangementRenderSettings) {
  const conflicts = validateArrangement(a);
  if (conflicts.length) throw new Error(`The arrangement has ${conflicts.length} conflict${conflicts.length === 1 ? '' : 's'}: ${conflicts[0]!.message} Fix ${conflicts.length === 1 ? 'it' : 'them'} first (bckgrnd_validate_arrangement lists them).`);
  const estimate = estimateArrangement(a, settings);
  if (estimate.refusal) throw new Error(estimate.refusal);
  const compiled = compileCheck(s, a);
  if (!compiled.ok) throw new Error(compiled.reason);
  return { input: structuredClone(renderInput(s, a)), estimate };
}

export async function renderArrangementFile(s: Session, a: Arrangement, settings: ArrangementRenderSettings, outputPath: string, overwrite: boolean, job: JobOptions = {}) {
  const problem = outputProblem(outputPath, ['.wav'], overwrite);
  if (problem) throw new Error(problem);
  const { input, estimate } = prepareRender(s, a, settings);
  const started = performance.now();
  const meta = await atomicOutput(outputPath, overwrite, (temporary) => new Promise<RenderMeta>((resolve, reject) => {
    const worker = new Worker(new URL('../dist/arrangement-worker.js', import.meta.url), { workerData: { input, settings, path: temporary } });
    let settled = false;
    const finish = (error?: Error, value?: RenderMeta) => {
      if (settled) return; settled = true;
      job.signal?.removeEventListener('abort', abort);
      void worker.terminate().then(() => (error ? reject(error) : resolve(value!)));
    };
    const abort = () => finish(new Error('Arrangement render cancelled; no partial output was published.'));
    job.signal?.addEventListener('abort', abort, { once: true });
    worker.on('error', (error) => finish(error));
    worker.on('exit', (code) => { if (!settled) finish(new Error(`Arrangement renderer exited before completion (${code}).`)); });
    worker.on('message', (m: { result?: RenderMeta; error?: string; progress?: number }) => {
      if (m.error) finish(new Error(m.error));
      else if (m.result) finish(undefined, m.result);
      else if (m.progress !== undefined) void job.onProgress?.(m.progress, 'Rendering arrangement').catch((e: Error) => finish(e));
    });
    if (job.signal?.aborted) abort();
  }), job);
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(outputPath)) hash.update(chunk as Buffer);
  return {
    // First: a project's identity names its own renderer, and this file's is the one to report.
    ...s.identity,
    path: outputPath, sha256: hash.digest('hex'),
    frames: meta.frames, music_frames: meta.musicFrames, tail_frames: meta.tailFrames, sample_rate: meta.sampleRate,
    seconds: meta.seconds, music_seconds: meta.musicFrames / meta.sampleRate, nominal_music_seconds: estimate.musicSeconds,
    bytes: meta.bytes, length_bars: meta.lengthBars, bpm: meta.bpm, format: meta.format,
    peak: meta.peak, peak_dbfs: meta.peak > 0 ? Math.round(20 * Math.log10(meta.peak) * 100) / 100 : -Infinity, rms: meta.rms,
    loudness: loudnessOutput(meta.loudness),
    renderer: meta.renderer, slots_from: s.slotsFrom, notes: meta.notes, render_ms: Math.round(performance.now() - started),
  };
}

// ---- Editing -------------------------------------------------------------------------------

const sweepTargetSchema = z.enum(SWEEP_TARGETS.map((t) => t.id) as [string, ...string[]]);
/** "fx.filter 0-1, …", with the 16 stem targets said once. */
const SWEEP_RANGES = `${SWEEP_TARGETS.filter((t) => t.id.startsWith('fx.')).map((t) => `${t.id} ${t.min}-${t.max}`).join(', ')}, and each stem's .volume and .send 0-1`;

const insertOp = z.object({
  op: z.literal('insert'),
  kind: z.enum(['scene', 'fill', 'rise', 'repeat', 'sweep']),
  at: positionSchema,
  slot: slot.optional().describe('scene / rise: the slot. Default: the next slot after the one sounding there'),
  crash: z.boolean().optional().describe('scene / rise / Fill into: a crash on the change'),
  style: z.string().nullable().optional().describe('fill: a fill style (classic, simple, busy, syncopated) or null for the track fill'),
  fill_length: z.enum(['bar', 'beat']).optional().describe('fill: a bar (on a bar line) or a beat (beat 4). Default bar'),
  into: slot.optional().describe('fill: make it a Fill into this slot, landing on the next bar line'),
  bars: z.union([z.literal(2), z.literal(4), z.literal(8)]).optional().describe('rise: 2, 4 or 8 bars. Default 4'),
  with_fill: z.boolean().optional().describe("rise: its fill plays the Rise's last bar"),
  division: z.union([z.literal(4), z.literal(8), z.literal(16)]).optional().describe('repeat: 1/4, 1/8 or 1/16. Default 8'),
  repeat_steps: z.number().int().min(1).optional().describe('repeat: steps held. Default 4 (one beat)'),
  target: sweepTargetSchema.optional().describe(`sweep: the control it moves. Default fx.filter. Ranges: ${SWEEP_RANGES}`),
  to: z.number().optional().describe("sweep: the value it ends on, in the target's own units. Default: somewhere you'd hear"),
  from: z.number().optional().describe('sweep: the value it starts from. Default: wherever the control is'),
  sweep_steps: z.number().int().min(1).optional().describe('sweep: steps it takes (16 is a bar). Default 64, or what is left'),
}).strict();
const updateProps = z.object({
  at: positionSchema.optional(), slot: slot.optional(), crash: z.boolean().optional(), style: z.string().nullable().optional(),
  fill_length: z.enum(['bar', 'beat']).optional(), repeat_steps: z.number().int().min(1).optional(), into: slot.nullable().optional(),
  bars: z.union([z.literal(2), z.literal(4), z.literal(8)]).optional(), with_fill: z.boolean().optional(),
  division: z.union([z.literal(4), z.literal(8), z.literal(16)]).optional(),
  target: sweepTargetSchema.optional(), to: z.number().optional(), from: z.number().nullable().optional(), sweep_steps: z.number().int().min(1).optional(),
}).strict();
const operationSchema = z.discriminatedUnion('op', [
  insertOp,
  z.object({ op: z.literal('move'), id: z.string(), at: positionSchema }).strict(),
  z.object({ op: z.literal('remove'), id: z.string() }).strict(),
  z.object({ op: z.literal('update'), id: z.string(), set: updateProps }).strict(),
  z.object({ op: z.literal('duplicate'), id: z.string() }).strict(),
  z.object({ op: z.literal('set_length'), bars: z.number().int().min(1).max(MAX_BARS) }).strict(),
]);
export type Operation = z.infer<typeof operationSchema>;

const defined = <T extends Record<string, unknown>>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;

function apply(ed: ArrangementEditor, op: Operation): ArrangementEditResult {
  switch (op.op) {
    case 'insert': {
      const at = stepOf(op.at);
      if (op.kind === 'scene') return ed.insert('scene', at, defined({ slot: op.slot, crash: op.crash }) as InsertProps['scene']);
      if (op.kind === 'fill') return ed.insert('fill', at, defined({ style: op.style, length: op.fill_length, into: op.into, crash: op.crash }) as InsertProps['fill']);
      if (op.kind === 'rise') return ed.insert('rise', at, defined({ slot: op.slot, bars: op.bars, withFill: op.with_fill, crash: op.crash }) as InsertProps['rise']);
      if (op.kind === 'sweep') return ed.insert('sweep', at, defined({ target: op.target, to: op.to, from: op.from, length: op.sweep_steps }) as InsertProps['sweep']);
      return ed.insert('repeat', at, defined({ division: op.division, length: op.repeat_steps }) as InsertProps['repeat']);
    }
    case 'move': return ed.move(op.id, stepOf(op.at));
    case 'remove': return ed.remove(op.id);
    case 'duplicate': return ed.duplicate(op.id);
    case 'set_length': return ed.setLength(op.bars);
    case 'update': {
      const s = op.set;
      // All three become the editor's `length`, so it can't tell a wrong one from the event's own.
      const kind = ed.working!.events.find((e) => e.id === op.id)?.kind;
      const wrong = kind && (['fill_length', 'repeat_steps', 'sweep_steps'] as const).find((k) => s[k] !== undefined && !k.startsWith(kind));
      if (wrong) return { ok: false, reason: `A ${kind} has no ${wrong} to change.` };
      const props: UpdateProps = defined({
        at: s.at ? stepOf(s.at) : undefined, slot: s.slot, crash: s.crash, style: s.style,
        length: s.fill_length ?? s.repeat_steps ?? s.sweep_steps, into: s.into, bars: s.bars, withFill: s.with_fill, division: s.division,
        target: s.target, to: s.to, from: s.from,
      });
      return ed.update(op.id, props);
    }
  }
}

/** Every operation in order, or none: the first refusal refuses the whole edit. */
export function editArrangement(doc: Arrangement, operations: Operation[], snap: 'bar' | 'beat' | 'sixteenth' = 'sixteenth') {
  const ed = new ArrangementEditor({ snap });
  ed.load(structuredClone(doc));
  const applied: { op: string; id?: string }[] = [];
  for (const [i, op] of operations.entries()) {
    const r = apply(ed, op);
    if (!r.ok) return { ok: false as const, reason: `Operation ${i + 1} (${op.op}${'id' in op ? ` ${op.id}` : ''}) was refused: ${r.reason}`, index: i };
    applied.push({ op: op.op, ...(r.id ? { id: r.id } : {}) });
  }
  return { ok: true as const, arrangement: ed.working!, applied };
}

// ---- Tools ---------------------------------------------------------------------------------

export function registerArrangements(server: McpServer): void {
  server.registerTool('bckgrnd_create_arrangement', {
    title: 'Compose an arrangement',
    description: `Compose a working arrangement (the app's bckgrnd-msc/arrangement v1 document) for a track or saved project from a short brief: which scene plays when, the fills, Rises and Beat Repeats between them. Deterministic: the same arguments and seed give the same events. Every event goes through the app's own arrangement editor, so the result opens in the app (browser, desktop or phone) with no conflicts and renders with bckgrnd_render_arrangement.

Shapes (pick one, or give a brief and one is chosen from its words):
${SHAPES.map((s) => `  - ${s}: ${SHAPE_HELP[s]}`).join('\n')}

Length is whole bars at the track's tempo: seconds are rounded to the nearest bar (a bar is 240 / BPM seconds) and the exact length is reported. Up to ${ARRANGEMENT_MAX_SECONDS / 60} minutes.

Returns: { path, arrangement, shape, length_bars, music_seconds, sections, events, timeline, notes, slots_from }`,
    inputSchema: {
      ...sessionInput,
      brief: z.string().max(2000).optional().describe('What the music is for, e.g. "30-second product intro, sparse start, big finish"'),
      shape: z.enum(SHAPES).optional().describe('The energy shape. Default: from the brief, else corporate'),
      length_seconds: z.number().positive().max(ARRANGEMENT_MAX_SECONDS).optional().describe('Length in seconds (rounded to whole bars)'),
      length_bars: z.number().int().min(1).max(MAX_BARS).optional().describe('Or: length in bars'),
      ending: z.enum(ENDINGS).default('smooth').describe('smooth: the last bars fall back to Sparse; none: the last section plays to the end'),
      seed: z.number().int().min(0).max(2 ** 32 - 1).default(1).describe('Varies fill styles and Rise fills; same seed, same arrangement'),
      output_path: z.string().optional().describe('Absolute path ending in .json. Default: a new file in BCKGRND_MSC_OUT_DIR or the temp folder'),
      overwrite: z.boolean().default(false),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  }, async (args) => {
    try {
      if ((args.length_seconds === undefined) === (args.length_bars === undefined)) return fail('Give length_seconds or length_bars (exactly one).');
      if (!args.track && !args.project_path) return fail('Give track or project_path.');
      const s = await resolveSession(args);
      const project = s.snapshot.project;
      const bpm = project.params['transport.bpm']!;
      const notes: string[] = [];
      // The nearest whole bar, but never one past the limit: 1800 s is allowed at every tempo.
      const most = Math.floor((ARRANGEMENT_MAX_SECONDS * bpm) / 240);
      const lengthBars = args.length_bars ?? Math.max(1, Math.min(most, Math.round((args.length_seconds! * bpm) / 240)));
      if (args.length_seconds !== undefined && lengthBars > MAX_BARS) return fail(`${args.length_seconds} s at ${bpm} BPM is ${lengthBars} bars, and an arrangement has at most ${MAX_BARS} (${Math.floor((MAX_BARS * 240) / bpm)} s at this tempo).`);
      const musicSeconds = (lengthBars * 240) / bpm;
      if (args.length_seconds !== undefined) notes.push(`${args.length_seconds} s at ${bpm} BPM is ${lengthBars} bar${lengthBars === 1 ? '' : 's'} (${musicSeconds.toFixed(2)} s of music; a bar is ${(240 / bpm).toFixed(3)} s).`);
      if (musicSeconds > ARRANGEMENT_MAX_SECONDS) return fail(`${lengthBars} bars at ${bpm} BPM is longer than the ${ARRANGEMENT_MAX_SECONDS / 60}-minute render limit.`);
      const chosen: { shape: Shape; why: string } = args.shape ? { shape: args.shape, why: 'asked for' } : shapeFromBrief(args.brief);
      notes.push(`Shape ${chosen.shape} (${chosen.why}): ${SHAPE_HELP[chosen.shape]}.`);
      const slots = SCENE_SLOTS.filter((_, i) => project.scenes.slots[i] != null);
      const fillStyle = s.fillStyles?.[0]?.style ?? 'classic';
      const composed = compose({
        track: project.trackId, bpm, lengthBars, shape: chosen.shape, ending: args.ending, seed: args.seed, slots,
        fillStyles: (s.fillStyles ?? []).map((f) => f.style).filter((x): x is string => typeof x === 'string'),
        hasBeatFills: Boolean(s.fillStyles?.length && s.beatFills?.length),
        initial: {
          track: project.trackId, bpm, swing: project.params['transport.swing'] ?? 0, scene: { slot: null, modified: false },
          mix: { params: { ...project.params }, stems: structuredClone(project.stems) },
          fill: { style: fillStyle, length: 'bar' }, repeatDivision: 8, loopBars: 0,
        } as Arrangement['initial'],
      });
      const a = composed.arrangement;
      // The same gates the app applies: a clean document that compiles for this session.
      const conflicts = validateArrangement(a);
      if (conflicts.length) return fail(`The composed arrangement has a conflict (${conflicts[0]!.message}). This is a bug in the ${chosen.shape} template.`);
      const compiled = compileCheck(s, a);
      if (!compiled.ok) return fail(compiled.reason);
      const path = await writeArrangement(a, args.output_path, args.overwrite, `${project.trackId}-${chosen.shape}-${lengthBars}bars`);
      const { events, timeline } = describe(a);
      const result = { path, arrangement: a, shape: chosen.shape, seed: args.seed, length_bars: lengthBars, bpm, music_seconds: Math.round(musicSeconds * 1000) / 1000,
        sections: composed.sections, events, timeline, notes: [...notes, ...composed.notes, ...compiled.notes], slots_from: s.slotsFrom };
      return ok(`Composed a ${chosen.shape} arrangement for ${project.trackId}: ${lengthBars} bars, ${musicSeconds.toFixed(1)} s, ${a.events.length} events.\n${timeline.map((t) => `${t.from}: ${t.slot} (${t.bars} bars)`).join('\n')}\n${path}`, result);
    } catch (e) { return fail((e as Error).message); }
  });

  server.registerTool('bckgrnd_validate_arrangement', {
    title: 'Validate an arrangement',
    description: `Check an arrangement as the app's arrangement editor and Export would: the file format and version (as Open reads it), every conflict (two scene changes on one step, overlapping fills, a Rise landing past the end, …) in the editor's words, then whether it compiles for a session (a missing scene slot, another track, beat fills the track lacks) and fits the ${ARRANGEMENT_MAX_SECONDS / 60}-minute render limit. Read-only: nothing is changed or written.

Returns: { valid, readable, reason?, conflicts: [{ ids, message }], compile: { ok, reason?, notes }, render_refusal, notes, slots_from, track, bpm, length_bars, events }`,
    inputSchema: { ...arrangementInput, ...sessionInput },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, async (args) => {
    let read: Read;
    try { read = readArrangement(args); } catch (e) {
      const result = { valid: false, readable: false, reason: (e as Error).message, conflicts: [], compile: { ok: false, reason: 'unreadable', notes: [] } };
      return ok(`Not valid: ${result.reason}`, result);
    }
    try {
      const a = read.arrangement;
      const s = await resolveSession(args, a.track);
      const compile = compileCheck(s, a);
      const refusal = estimateArrangement(a, { sampleRate: 48000, tail: true }).refusal;
      const valid = read.conflicts.length === 0 && compile.ok && !refusal;
      const result = {
        valid, readable: true, conflicts: read.conflicts, compile: compile.ok ? { ok: true, notes: compile.notes } : { ok: false, reason: compile.reason, notes: [] },
        render_refusal: refusal, notes: read.notes, slots_from: s.slotsFrom, track: a.track, bpm: a.initial?.bpm ?? a.bpm, length_bars: a.lengthBars, events: a.events.length,
      };
      const lines = valid ? [`Valid: ${a.events.length} events over ${a.lengthBars} bars; compiles for ${s.slotsFrom}.`]
        : [`Not valid.`, ...read.conflicts.map((c) => `- conflict: ${c.message}`), ...(compile.ok ? [] : [`- won't compile: ${compile.reason}`]), ...(refusal ? [`- ${refusal}`] : [])];
      return ok(lines.join('\n'), result);
    } catch (e) { return fail((e as Error).message); }
  });

  server.registerTool('bckgrnd_inspect_arrangement', {
    title: 'Inspect an arrangement',
    description: `Describe an arrangement the way the app's arrangement drawer does: every event with its bar.beat position, time in seconds and detail, the scene timeline (which slot plays from where, for how many bars), length, tempo, the estimated duration and WAV size at 44.1/48 kHz with and without the 2 s effect tail, and any conflicts. Read-only.

Returns: { track, bpm, length_bars, music_seconds, events, timeline, estimate, conflicts, notes, source }`,
    inputSchema: { ...arrangementInput },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, async (args) => {
    try {
      const read = readArrangement(args);
      const a = read.arrangement;
      const { events, timeline } = describe(a);
      const estimate = estimates(a);
      const result = { track: a.track, bpm: estimate.bpm, length_bars: a.lengthBars, music_seconds: estimate.music_seconds, events, timeline, estimate,
        conflicts: read.conflicts, notes: read.notes, source: a.source, created_at: a.createdAt, has_start_state: Boolean(a.initial) };
      const text = [
        `${a.track}, ${estimate.bpm} BPM, ${a.lengthBars} bars (${estimate.music_seconds} s), ${events.length} events${read.conflicts.length ? `, ${read.conflicts.length} conflict(s)` : ''}.`,
        'Scenes:', ...timeline.map((t) => `  ${t.from} (${t.seconds} s): ${t.slot}, ${t.bars} bars, via ${t.via}`),
        'Events:', ...events.map((e) => `  ${e.id} ${e.position} (${e.seconds} s): ${e.label}${e.detail ? ` · ${e.detail}` : ''}`),
      ].join('\n');
      return ok(text, result);
    } catch (e) { return fail((e as Error).message); }
  });

  server.registerTool('bckgrnd_edit_arrangement', {
    title: 'Edit an arrangement',
    description: `Apply edits to an arrangement with the app's own arrangement editor: insert (scene, fill, rise, repeat, sweep), move, remove, update, duplicate, set_length. Positions are { bar, beat, sixteenth } (1-based) or { step } (sixteenths from 0); each kind snaps to its own grid (fills on a bar line or beat 4, Rises on a bar line, repeats on their division, sweeps anywhere). A sweep moves one control (an effect, a stem's level or its echo send) in a straight line to a value; one control does one at a time, and none may sit under a Rise. A document with a sweep is version 2, which needs app 1.1. All or nothing: if any operation would add a conflict or is invalid, the whole edit is refused, with the editor's reason, and nothing is written. The input document is never changed; the result goes to a new file unless output_path and overwrite say otherwise.

Returns: { path, arrangement, applied: [{ op, id? }], events, timeline, conflicts }`,
    inputSchema: {
      ...arrangementInput,
      operations: z.array(operationSchema).min(1).max(500).describe('Edits, applied in order'),
      snap: z.enum(['bar', 'beat', 'sixteenth']).default('sixteenth').describe("The editor's snap for moves and inserts (each kind's own grid still applies)"),
      output_path: z.string().optional().describe('Absolute path ending in .json. Default: a new file'),
      overwrite: z.boolean().default(false).describe('Replace output_path if it exists (it may be arrangement_path)'),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  }, async (args) => {
    try {
      const read = readArrangement(args);
      const r = editArrangement(read.arrangement, args.operations as Operation[], args.snap);
      if (!r.ok) return fail(`${r.reason} Nothing was changed.`);
      const path = await writeArrangement(r.arrangement, args.output_path, args.overwrite, `${r.arrangement.track}-edited`);
      const { events, timeline } = describe(r.arrangement);
      const conflicts = validateArrangement(r.arrangement);
      const result = { path, arrangement: r.arrangement, applied: r.applied, events, timeline, conflicts };
      return ok(`Applied ${r.applied.length} edit${r.applied.length === 1 ? '' : 's'}: ${r.arrangement.events.length} events over ${r.arrangement.lengthBars} bars${conflicts.length ? ` (${conflicts.length} conflict(s) it already had)` : ''}.\n${path}`, result);
    } catch (e) { return fail((e as Error).message); }
  });

  server.registerTool('bckgrnd_render_arrangement', {
    title: 'Render an arrangement to WAV',
    description: `Render an arrangement to a 16-bit stereo WAV with the app's own offline renderer: the live compiler and the engine's cue player in a fresh engine, the noise reset first, so the same request gives the same bytes as the app's Arrangement export. The music ends exactly on the engine's end onset (within a sample per step of bars × 16 × 15 / BPM), plus exactly ${ARRANGEMENT_TAIL_SECONDS} s with tail; the last 20 ms fade. Up to ${ARRANGEMENT_MAX_SECONDS / 60} minutes of music; written in chunks, so memory stays flat. Refused, before any audio, when the arrangement has conflicts or doesn't compile for the session. Cancellable; a cancelled render publishes nothing.

Scenes play as the session's slots have them: the saved project's (project_path) or the track's factory scenes (default). Returns which in slots_from.

Returns: { path, sha256, frames, music_frames, tail_frames, sample_rate, seconds, music_seconds, bpm, length_bars, peak, peak_dbfs, rms, loudness, slots_from, notes, render_ms, app_commit, build_id }. loudness is { integrated_lufs, true_peak_dbtp } of the file, and with normalize_lufs also { target_lufs, ceiling_dbtp, gain_db, before_lufs, before_true_peak_dbtp, reached, note }`,
    inputSchema: {
      ...arrangementInput, ...sessionInput,
      sample_rate: z.union([z.literal(44100), z.literal(48000)]).default(48000),
      tail: z.boolean().default(true).describe(`Keep ${ARRANGEMENT_TAIL_SECONDS} s of effect tail after the music`),
      ...normalizeShape,
      output_path: z.string().optional().describe('Absolute path ending in .wav. Default: a new file'),
      overwrite: z.boolean().default(false),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
  }, async (args, extra) => {
    try {
      const read = readArrangement(args);
      const a = read.arrangement;
      const s = await resolveSession(args, a.track);
      const out = args.output_path ?? join(defaultOutDir(), `${a.track}-arrangement-${a.lengthBars}bars-${args.sample_rate}-${randomUUID().slice(0, 8)}.wav`);
      const job = toolJob(extra);
      const result = await renderArrangementFile(s, a, { sampleRate: args.sample_rate, tail: args.tail, normalize: normalizeOf(args) }, out, args.overwrite, job);
      await job.onProgress?.(100, 'Render complete');
      return ok(`Rendered ${a.track}: ${a.lengthBars} bars, ${result.seconds.toFixed(3)} s at ${result.sample_rate} Hz (music ${result.music_seconds.toFixed(3)} s${args.tail ? ` + ${ARRANGEMENT_TAIL_SECONDS} s tail` : ''}), peak ${result.peak_dbfs} dBFS, in ${result.render_ms} ms. Scenes from ${result.slots_from}.\n${result.path}`,
        { ...result, peak_dbfs: Number.isFinite(result.peak_dbfs) ? result.peak_dbfs : -120 });
    } catch (e) { return fail((e as Error).message); }
  });
}

export const _test = { stepOf, sha };
