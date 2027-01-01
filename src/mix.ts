/**
 * Lay a music bed under a narration with ffmpeg.
 *
 * Levels are set by measurement, not by guesswork. Both files are measured in
 * LUFS (EBU R128 integrated loudness, the scale podcasts and streaming services
 * normalize to), the voice is brought to a target loudness, and the music is set
 * a fixed number of LU below the voice. A quiet TTS file and a hot podcast take
 * end up with the same balance.
 *
 * The voice is then the key input to a sidechain compressor on the music, so the
 * bed dips while someone is talking and comes back up in the pauses between
 * paragraphs. Because the voice has already been brought to its target, the
 * compressor's threshold means the same thing for every input. The music starts
 * a moment before the voice and rings out after it, then fades.
 */

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { atomicOutput, sameFile } from './paths.js';
import { quitting, removeScratch, workFolder } from './scratch.js';
import type { JobOptions } from './jobs.js';
import type { MixSettings } from './settings.js';

const run = promisify(execFile);

const ffmpeg = () => process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobe = () => process.env.FFPROBE_PATH || 'ffprobe';

const INSTALL_HINT =
  'Install it and try again: macOS "brew install ffmpeg", Debian/Ubuntu "sudo apt install ffmpeg", ' +
  'Windows "winget install Gyan.FFmpeg". Or point FFMPEG_PATH and FFPROBE_PATH at the binaries.';

/** ebur128 reports this for digital silence; anything at or below it has no level to match. */
export const SILENCE_LUFS = -70;

/** Only for an ffmpeg that hangs: mastering an hour takes about two minutes a pass, longer on a slow computer. */
const FFMPEG_MS = 20 * 60_000;

export class MissingFfmpegError extends Error {}

export async function tool(cmd: string, args: string[], job: JobOptions = {}): Promise<{ stdout: string; stderr: string }> {
  try {
    return await run(cmd, args, { maxBuffer: 4 * 1024 * 1024, timeout: FFMPEG_MS, signal: job.signal ? AbortSignal.any([job.signal, quitting.signal]) : quitting.signal, killSignal: 'SIGKILL' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new MissingFfmpegError(`"${cmd}" isn't installed or isn't on PATH. ${INSTALL_HINT}`, { cause: error });
    }
    if ((error as { killed?: boolean }).killed && !job.signal?.aborted && !quitting.signal.aborted) throw new Error(`${cmd} was stopped after ${FFMPEG_MS / 60_000} minutes.`, { cause: error });
    const stderr = String((error as { stderr?: string }).stderr ?? '').trim();
    const tail = stderr.split('\n').slice(-4).join('\n');
    throw new Error(`${cmd} failed: ${tail || (error as Error).message}`, { cause: error });
  }
}

/** Length of any file ffmpeg can read, in seconds. */
export async function durationSeconds(path: string, job: JobOptions = {}): Promise<number> {
  const { stdout } = await tool(ffprobe(), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], job);
  const seconds = Number.parseFloat(stdout.trim());
  if (!Number.isFinite(seconds) || seconds <= 0) {
    throw new Error(`Couldn't read a duration from ${path}. Is it an audio file?`);
  }
  return seconds;
}

/** Integrated loudness of a file, in LUFS. */
export async function loudnessLufs(path: string, job: JobOptions = {}): Promise<number> {
  const { stderr } = await tool(ffmpeg(), ['-hide_banner', '-nostats', '-nostdin', '-i', path, '-map', '0:a:0', '-af', 'aformat=channel_layouts=stereo,ebur128=framelog=quiet', '-f', 'null', '-'], job);
  const lufs = parseIntegratedLoudness(stderr);
  if (lufs === null) throw new Error(`Couldn't measure the loudness of ${path}.`);
  return lufs;
}

/** Pull "I: -19.6 LUFS" out of ebur128's summary. The last one is the whole file. */
export function parseIntegratedLoudness(log: string): number | null {
  const matches = [...log.matchAll(/^\s*I:\s+(-?\d+(?:\.\d+)?)\s+LUFS/gm)];
  const last = matches.at(-1);
  return last ? Number.parseFloat(last[1]!) : null;
}

export interface Levels {
  /** Gain on the voice, in dB, to land it on the target. */
  voiceGainDb: number;
  /** Gain on the music, in dB, to land it `musicDb` below the voice. */
  musicGainDb: number;
}

/**
 * The two gains that put the voice at `targetLufs` and the music `musicDb` LU
 * under it. Silent music is left alone: there's no level to match.
 */
export function levelsFor(voiceLufs: number, musicLufs: number, targetLufs: number, musicDb: number): Levels {
  const round = (v: number) => Math.round(v * 10) / 10;
  const voiceGainDb = voiceLufs > SILENCE_LUFS ? targetLufs - voiceLufs : 0;
  const musicGainDb = musicLufs > SILENCE_LUFS ? targetLufs + musicDb - musicLufs : 0;
  return { voiceGainDb: round(voiceGainDb), musicGainDb: round(musicGainDb) };
}

export interface MixOptions extends Levels, JobOptions {
  voicePath: string;
  musicPath: string;
  outputPath: string;
  /** Total length of the result: lead-in + voice + tail. */
  totalSeconds: number;
  leadInSeconds: number;
  tailSeconds: number;
  duck: boolean;
  overwrite: boolean;
  ducking?: MixSettings['ducking'];
  finalLufs?: number;
  truePeakDbfs?: number;
}

type GraphOptions = Pick<MixOptions, 'totalSeconds' | 'leadInSeconds' | 'tailSeconds' | 'voiceGainDb' | 'musicGainDb' | 'duck' | 'ducking'>;

/** The `-filter_complex` graph. Exported so the tests can pin it. */
export function mixGraph(o: GraphOptions): string {
  const leadMs = Math.round(o.leadInSeconds * 1000);
  const fadeStart = Math.max(0, o.totalSeconds - o.tailSeconds).toFixed(3);
  const fadeDur = Math.max(0.01, o.tailSeconds).toFixed(3);
  const fmt = 'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo';
  const voice = `[0:a:0]${fmt},volume=${o.voiceGainDb}dB,adelay=delays=${leadMs}:all=1,apad[v]`;
  const bed = `[1:a:0]${fmt},volume=${o.musicGainDb}dB,afade=t=out:st=${fadeStart}:d=${fadeDur}[m]`;
  // The limiter only catches the odd peak the gain pushed over; levels come from the gains.
  const out = `amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95:level=0:latency=1[out]`;
  if (!o.duck) return [voice, bed, `[v][m]${out}`].join(';');
  const compressor = {
    subtle: 'threshold=0.035:ratio=2:attack=60:release=1200',
    normal: 'threshold=0.02:ratio=6:attack=30:release=600',
    strong: 'threshold=0.012:ratio=10:attack=15:release=900',
  }[o.ducking ?? 'normal'];
  return [
    voice,
    `[v]asplit=2[vkey][vout]`,
    bed,
    // With the voice at its target, this threshold sits under speech and over room tone.
    `[m][vkey]sidechaincompress=${compressor}[md]`,
    `[vout][md]${out}`,
  ].join(';');
}

export async function mixUnderVoice(o: MixOptions): Promise<AudioMeasurements & { mastering_mode?: MasteringMode }> {
  if ([o.voicePath, o.musicPath].some((p) => sameFile(p, o.outputPath))) throw new Error('Output must differ from input files.');
  return atomicOutput(o.outputPath, o.overwrite, async (temporary) => {
    let mastering_mode: MasteringMode | undefined;
    if (o.finalLufs === undefined) await mixToFile({ ...o, outputPath: temporary });
    else {
      const scratch = workFolder(join(tmpdir(), 'bckgrnd-master-'));
      try {
        const raw = join(scratch, 'mix.wav');
        await mixToFile({ ...o, outputPath: raw });
        await o.onProgress?.(85, 'Mastering finished mix');
        mastering_mode = await masterAudio(raw, temporary, o.finalLufs, o.truePeakDbfs ?? -1.5, o);
      } finally { removeScratch(scratch); }
    }
    await o.onProgress?.(90, 'Measuring finished audio');
    return { ...await measureAudio(temporary, o), ...(mastering_mode ? { mastering_mode } : {}) };
  }, o);
}

/**
 * How ffmpeg's loudnorm got there. `linear` is one gain over the whole mix. When that gain
 * would pass the peak ceiling it switches to `dynamic` on its own, whatever `linear=true`
 * asks: the gain then moves over time, with a limiter, which changes the mix's dynamics.
 */
export type MasteringMode = 'linear' | 'dynamic';

/** loudnorm's JSON report. ffmpeg prints it last, after the input's tags, which can hold any text. */
function loudnormReport(stderr: string): Record<string, string> | null {
  const json = [...stderr.matchAll(/\{\s*"input_i"[^{}]*\}/g)].at(-1)?.[0];
  return json ? JSON.parse(json) as Record<string, string> : null;
}

/** Two-pass normalization of the complete mix, with headroom for lossy encoding. */
export async function masterAudio(input: string, output: string, target: number, peak: number, job: JobOptions = {}, codec?: string[]): Promise<MasteringMode> {
  const encoding = codec ?? (output.toLowerCase().endsWith('.wav') ? ['-c:a', 'pcm_s16le'] : ['-c:a', 'libmp3lame', '-q:a', '2']);
  const { stderr } = await tool(ffmpeg(), ['-hide_banner', '-nostats', '-nostdin', '-i', input, '-map', '0:a:0', '-af', `loudnorm=I=${target}:TP=${peak}:LRA=50:print_format=json`, '-f', 'null', '-'], job);
  const stats = loudnormReport(stderr);
  if (!stats) throw new Error('Could not measure the mix for mastering.');
  for (const key of ['input_i', 'input_tp', 'input_lra', 'input_thresh', 'target_offset']) {
    if (!Number.isFinite(Number(stats[key]))) throw new Error('Cannot master silent or invalid audio.');
  }
  let ceiling = Math.max(-9, peak - 0.3);
  let normalizationTarget = target;
  let measured: AudioMeasurements | undefined;
  let mode: MasteringMode = 'dynamic';
  for (let attempt = 0; attempt < 3; attempt++) {
    const filter = `loudnorm=I=${normalizationTarget}:TP=${ceiling}:LRA=50:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true:print_format=json`;
    const { stderr: report } = await tool(ffmpeg(), ['-hide_banner', '-nostats', '-nostdin', '-y', '-i', input, '-map', '0:a:0', '-af', filter, '-ar', '48000', ...encoding, output], job);
    const type = loudnormReport(report)?.normalization_type;
    if (type !== 'linear' && type !== 'dynamic') throw new Error('Could not read how the mix was mastered.');
    mode = type;
    measured = await measureAudio(output, job);
    if (measured.output_true_peak_dbfs <= peak + 0.05 && Math.abs(measured.output_lufs - target) <= 0.3) return mode;
    normalizationTarget = Math.max(-70, Math.min(-5, normalizationTarget + target - measured.output_lufs));
    if (measured.output_true_peak_dbfs > peak + 0.05) ceiling = Math.max(-9, ceiling - (measured.output_true_peak_dbfs - peak) - 0.3);
  }
  if (measured!.output_true_peak_dbfs > peak + 0.05) throw new Error('Could not meet the requested encoded true-peak ceiling. Try a lower final_lufs target.');
  return mode;
}

async function mixToFile(o: MixOptions): Promise<void> {
  const codec = o.outputPath.toLowerCase().endsWith('.wav') ? ['-c:a', 'pcm_s16le'] : ['-c:a', 'libmp3lame', '-q:a', '2'];
  await tool(ffmpeg(), [
    '-hide_banner',
    '-nostdin',
    o.overwrite ? '-y' : '-n',
    '-i', o.voicePath,
    // Loop the music, so a bed shorter than the voice keeps going; -t cuts it.
    '-stream_loop', '-1',
    '-i', o.musicPath,
    '-filter_complex', mixGraph(o),
    '-map', '[out]',
    '-t', o.totalSeconds.toFixed(3),
    '-ar', '48000',
    ...codec,
    o.outputPath,
  ], o);
}

export interface AudioMeasurements {
  output_lufs: number;
  output_true_peak_dbfs: number;
}

/** Measure the actual encoded export, including ducking, fades and limiting. */
export async function measureAudio(path: string, job: JobOptions = {}): Promise<AudioMeasurements> {
  const { stderr } = await tool(ffmpeg(), ['-hide_banner', '-nostats', '-nostdin', '-i', path, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], job);
  const loudness = parseIntegratedLoudness(stderr);
  const peak = [...stderr.matchAll(/Peak:\s+(-?(?:\d+(?:\.\d+)?|inf))\s+dBFS/g)].at(-1);
  if (loudness === null || !peak) throw new Error('Could not measure the finished audio.');
  const value = Number(peak[1]);
  return { output_lufs: loudness, output_true_peak_dbfs: Number.isFinite(value) ? value : -120 };
}

export async function extractPreview(input: string, output: string, start: number, seconds: number, job: JobOptions = {}): Promise<void> {
  await tool(ffmpeg(), ['-v', 'error', '-nostdin', '-ss', String(start), '-i', input, '-t', String(seconds), '-map', '0:a:0', '-c:a', 'pcm_s16le', '-ar', '48000', output], job);
}
