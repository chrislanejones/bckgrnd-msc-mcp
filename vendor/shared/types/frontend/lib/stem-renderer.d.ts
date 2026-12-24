/**
 * Synchronized stem export (Night 27, version 1.1; ADR-041, `contracts/stems.json`).
 *
 * The mix export or the arrangement export, run once, with the engine keeping its stems
 * apart (`engine-core/src/stems.rs`). Same start, same length, same fades, same tail; the
 * stems added together are that export. No second scheduler and no soloing: one pass.
 *
 * | Rule | What it does |
 * |---|---|
 * | Files | One 24-bit stereo WAV per stem, every one the same number of frames |
 * | Silent | A stem with nothing in it gets no file and is named in `silent` |
 * | Loudness | The mix is measured; every stem gets the same one gain |
 * | Too hot | A stem past full scale (the mix's limiter holds the sum, not each part) turns the whole set down together: a second render, and `trimDb` says by how much |
 * | Limit | Ten minutes of music |
 *
 * Pure: no DOM, no files. The browser runs it in the export worker; the MCP on the shared
 * runtime.
 */
import { type ArrangementEngine, type ArrangementRenderInput, type ArrangementRenderSettings } from './arrangement-renderer.js';
import { type LoudnessResult } from './loudness.js';
import { type RenderSettings } from './project-renderer.js';
import type { Snapshot } from './snapshot.js';
import { type StemChunk } from './stem-writer.js';
import type { TrackArrangement } from './types.js';
export declare const STEM_RENDERER_VERSION = "stem-renderer-1";
export type StemRenderInput = {
    source: 'mix';
    snapshot: Snapshot;
    track: TrackArrangement;
    settings: RenderSettings;
} | {
    source: 'arrangement';
    input: ArrangementRenderInput;
    settings: ArrangementRenderSettings;
};
export type StemRenderOptions = {
    signal?: AbortSignal;
    /** 0 to 100. It starts again after a `restart`. */
    progress?: (percent: number) => void;
    /** Each stem's PCM (after its header), in order. A stem listed in `silent` sent zeros. */
    chunk: StemChunk;
    /** Discard every chunk so far: the set is being rendered again, turned down. */
    restart: () => void;
};
export type StemFile = {
    /** Its place in the contract's lanes. */
    lane: number;
    id: string;
    name: string;
    /** Write it, then the lane's chunks. */
    header: Uint8Array;
    bytes: number;
    /** 1 is full scale. */
    peak: number;
};
export type StemRenderResult = {
    files: StemFile[];
    /** The stems with nothing in them, by id. */
    silent: string[];
    frames: number;
    sampleRate: number;
    seconds: number;
    /** How far the whole set was turned down so that no stem clips, in dB: 0 or negative. */
    trimDb: number;
    /** What the stems measure added together: the mix. */
    loudness: LoudnessResult | null;
    projectId: string;
    revision: number;
    renderer: string;
    format: string;
    notes: string[];
};
/** "4 Bass.wav": numbered in the mixer's order, whichever stems a set has. */
export declare const stemFileName: (lane: number) => string;
/** The largest a set of `frames` frames can be: every stem present. */
export declare const stemBytesUpTo: (frames: number) => number;
/** Why a stem export of this much music is refused, or null. */
export declare function stemRefusal(musicSeconds: number): string | null;
export declare function renderStems(EngineClass: new (rate: number) => ArrangementEngine, input: StemRenderInput, opts: StemRenderOptions): Promise<StemRenderResult>;
