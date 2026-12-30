/**
 * The arrangement rendered offline to a WAV (Night 14, docs/NIGHT14_SPEC.md).
 *
 * No second scheduler: the arrangement is compiled by the compiler live Play uses
 * (`compileArrangement`, frontend/lib/arrangement-playback.ts), loaded into a fresh
 * engine with the project applied as the mix export applies it (`applyProject`), its
 * start set as live Play sets it, and played by the engine's own cue player
 * (`engine-core/src/arrange.rs`) inside `process()`. This file only feeds `process()`
 * blocks and writes what comes out.
 *
 * | Rule | What the render does |
 * |---|---|
 * | Start | A fresh engine: the project's track (with the library's fill styles and beat fills, as live), mix and lanes; then the arrangement's start (tempo, swing, loop, Beat Repeat division, mix) as live Play sets it; the noise stream reset; `arrangement_play` from song step 0 |
 * | Music | Every frame until the end onset (the downbeat after the last bar), cut on the engine's own sample of it (`arrangement_end_offset`) |
 * | End | The engine's end of score: no new notes, notes released, effect tails kept |
 * | Tail | With "Include effect tail", exactly 2 s more; without, none |
 * | Fade | The last 20 ms of the file, a raised cosine, so it never ends on a click |
 * | Length | `musicFrames + tailFrames`, exactly; `musicFrames` within a sample per step of `steps × 15 / BPM × rate` |
 * | Format | WAV, 16-bit PCM, stereo, 44.1 or 48 kHz (the formats the mix export writes) |
 * | Memory | Constant: the file comes out in 64 Ki-frame chunks; nothing grows with its length but the chunks the caller keeps |
 * | Limit | 30 minutes of music |
 *
 * Scenes play as the project's slots have them, their pattern lanes included, exactly
 * as live arrangement playback plays them (docs/ARRANGEMENT_PLAYBACK.md).
 *
 * Pure: no DOM, no files. The browser runs it in the export worker; the MCP can run it
 * on the shared runtime.
 */
import { type Arrangement } from './arrangement.js';
import { type CompiledArrangement, type PlaybackContext, type PlaybackStart } from './arrangement-playback.js';
import type { Project } from './contract.js';
import { type RenderEngine } from './project-renderer.js';
import { type Snapshot } from './snapshot.js';
import { type LoudnessResult, type NormalizeSettings } from './loudness.js';
import { StemWriter } from './stem-writer.js';
import type { Fill, TrackArrangement } from './types.js';
/** The effect tail kept after the music with "Include effect tail", in seconds. */
export declare const ARRANGEMENT_TAIL_SECONDS = 2;
/** The fade over the file's last samples, in seconds. */
export declare const ARRANGEMENT_FADE_SECONDS = 0.02;
/** The longest arrangement the export renders, in seconds of music. */
export declare const ARRANGEMENT_MAX_SECONDS: number;
export declare const ARRANGEMENT_RATES: readonly [44100, 48000];
export type ArrangementRate = (typeof ARRANGEMENT_RATES)[number];
export declare const WAV_HEADER_BYTES = 44;
/** 16-bit stereo. */
export declare const BYTES_PER_FRAME = 4;
/** Frames per chunk handed to the caller. */
export declare const CHUNK_FRAMES = 65536;
export declare const ARRANGEMENT_RENDERER_VERSION = "arrangement-renderer-1";
export type ArrangementRenderSettings = {
    sampleRate: ArrangementRate;
    tail: boolean;
    /** Bring the file to a loudness with one constant gain (Night 25). Absent or null: as mixed. */
    normalize?: NormalizeSettings | null;
};
export declare const DEFAULT_ARRANGEMENT_RENDER: ArrangementRenderSettings;
/** The engine calls the render makes beyond the mix export's. */
export interface ArrangementEngine extends RenderEngine {
    set_loop(bars: number): void;
    set_repeat_division(division: number): void;
    arrangement_load(cues: Float32Array, scenes: Float32Array, lengthSteps: number): number;
    arrangement_load_lanes(cues: Float32Array, scenes: Float32Array, lanes: Float32Array, lengthSteps: number): number;
    arrangement_play(): boolean;
    arrangement_playing(): boolean;
    arrangement_end_offset(): number;
    reset_noise(): void;
    take_events_into?(out: Float64Array): number;
}
export type ArrangementRenderInput = {
    snapshot: Snapshot;
    /** The project's source track, as the mix export takes it. */
    source: TrackArrangement;
    /** The library's fill styles and beat fills for the track (sent to the engine as live). */
    fillStyles?: readonly Fill[];
    beatFills?: readonly Fill[];
    arrangement: Arrangement;
};
/**
 * The compile context for a saved project, as live Play builds it from the instrument:
 * the project's mix as the live mix, its four scene slots, and the fills the engine's
 * track will have.
 */
export declare function renderContext(project: Project, source: TrackArrangement, fillStyles?: readonly Fill[], beatFills?: readonly Fill[]): PlaybackContext;
/**
 * The project as the arrangement starts it: its mix, tempo and swing replaced by the
 * start's, as live Play sends them before step 0. The master level stays the
 * project's (live Play doesn't touch it either).
 */
export declare function startProject(project: Project, start: PlaybackStart): Project;
export type ArrangementEstimate = {
    lengthBars: number;
    lengthSteps: number;
    bpm: number;
    /** The music, nominal: steps × 15 / BPM. The render is within a sample per step. */
    musicSeconds: number;
    tailSeconds: number;
    seconds: number;
    frames: number;
    /** The WAV file, header included. */
    bytes: number;
    /** Why it can't render, or null. */
    refusal: string | null;
};
/** What a render of `a` will be, before it runs: what the export panel shows. */
export declare function estimateArrangement(a: Arrangement, settings: ArrangementRenderSettings): ArrangementEstimate;
/** 130.4 → "2:10", 3725 → "1:02:05". */
export declare function formatDuration(seconds: number): string;
/** 26_214_400 → "26.2 MB" (decimal megabytes, as file managers show them). */
export declare function formatBytes(bytes: number): string;
/** The 44-byte header of a stereo PCM WAV of `frames` frames, 16-bit unless said. */
export declare function wavHeader(frames: number, sampleRate: number, bits?: 16 | 24): Uint8Array;
export type ArrangementRenderOptions = {
    signal?: AbortSignal;
    /** 0 to 100. */
    progress?: (percent: number) => void;
    /**
     * Each finished chunk of PCM (after the header), in order. The render keeps none of
     * them: with this, its memory is constant. Without it, they are returned.
     */
    chunk?: (pcm: Uint8Array) => void;
    /** Every engine event, `[kind, id, a, b, serial]`, as the render drains them. */
    events?: (rows: Float64Array, count: number) => void;
};
export type ArrangementRenderResult = {
    /** The WAV header for `frames`: write it, then the chunks. */
    header: Uint8Array;
    /** The chunks, when no `chunk` callback took them. */
    chunks: Uint8Array[];
    frames: number;
    musicFrames: number;
    tailFrames: number;
    sampleRate: number;
    seconds: number;
    bytes: number;
    lengthBars: number;
    bpm: number;
    projectId: string;
    revision: number;
    /** The arrangement's `createdAt`: its label (arrangements have no id). */
    arrangementCreatedAt: string;
    renderer: string;
    format: 'wav/pcm16/stereo';
    peak: number;
    rms: number;
    notes: string[];
    /** What the written file measures; null on an engine with no meter. */
    loudness: LoudnessResult | null;
};
/** Compile `input.arrangement` for an offline render, or say why it can't be. */
export declare function compileForRender(input: ArrangementRenderInput): {
    ok: true;
    compiled: CompiledArrangement;
} | {
    ok: false;
    reason: string;
};
/**
 * Render the arrangement to WAV PCM. Refused (thrown, plain English) when it doesn't
 * compile, is too long, or the engine refuses it; cancelled by `signal` between blocks.
 */
export declare function renderArrangement(EngineClass: new (rate: number) => ArrangementEngine, input: ArrangementRenderInput, settings: ArrangementRenderSettings, opts?: ArrangementRenderOptions): Promise<ArrangementRenderResult>;
/** Frames the render holds back at most: a chunk, the fade, and the block being added. */
export declare const ARRANGEMENT_HELD_FRAMES: (rate: number) => number;
/** One render of the arrangement, times `level`. With `stems` (stem-renderer.ts), the
 * engine's lanes go there, frame for frame as the mix. */
export declare function renderPass(EngineClass: new (rate: number) => ArrangementEngine, input: ArrangementRenderInput, settings: ArrangementRenderSettings, level: number, opts: ArrangementRenderOptions, stems?: StemWriter): Promise<{
    measured: import("./loudness.js").FileLoudness | null;
    header: Uint8Array<ArrayBufferLike>;
    chunks: Uint8Array<ArrayBufferLike>[];
    frames: number;
    musicFrames: number;
    tailFrames: number;
    sampleRate: 44100 | 48000;
    seconds: number;
    bytes: number;
    lengthBars: number;
    bpm: number;
    projectId: string;
    revision: number;
    arrangementCreatedAt: string;
    renderer: string;
    format: "wav/pcm16/stereo";
    peak: number;
    rms: number;
    notes: string[];
}>;
