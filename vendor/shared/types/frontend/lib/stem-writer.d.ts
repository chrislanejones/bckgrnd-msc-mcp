/**
 * What the two renderers feed for a stem export (Night 27, ADR-041, `contracts/stems.json`):
 * the engine's lanes, block by block, out as one 24-bit PCM stream per stem.
 *
 * The renderers own the music's timing, the fades and the gain; they call `take` with the
 * frames they keep and `emit` with each frame's gain, exactly where they do it for the mix.
 * So a stem's file is the mix's file, frame for frame, with only that stem in it.
 */
export type StemLane = {
    id: string;
    name: string;
};
export declare const STEM_LANES: StemLane[];
export declare const STEM_FORMAT: {
    container: string;
    bitDepth: number;
    channels: number;
    sampleRates: number[];
};
export declare const STEM_MAX_SECONDS: number;
/** 24-bit stereo. */
export declare const STEM_BYTES_PER_FRAME: number;
/** Frames per chunk handed out, per stem. */
export declare const STEM_CHUNK_FRAMES = 32768;
/** The engine calls a stem export needs. Engines before Night 27 lack them. */
export interface StemEngine {
    set_stem_export?(on: boolean): boolean;
    stems_into?(out: Float32Array): number;
}
/** Each finished chunk of one stem's PCM, in order. The lane is its place in STEM_LANES. */
export type StemChunk = (lane: number, pcm: Uint8Array<ArrayBuffer>) => void;
export declare class StemWriter {
    private readonly chunk;
    private readonly capacity;
    /** Each lane's loudest sample, before clipping: 1 is full scale. */
    readonly peaks: Float64Array<ArrayBuffer>;
    frames: number;
    private readonly block;
    /** Interleaved lanes not yet written; `capacity` frames. */
    private pending;
    private held;
    private readonly out;
    private filled;
    /** `capacity`: the most frames the renderer holds back at once. */
    constructor(chunk: StemChunk, capacity: number);
    /** Switch the engine's lanes on: after its setup, before Play. */
    static start(engine: StemEngine): void;
    /** Keep `count` frames of the block just rendered, from frame `from`. */
    take(engine: StemEngine, from: number, count: number): void;
    /** Write the oldest `count` frames held, each times `gain(i)`. */
    emit(count: number, gain: (i: number) => number): void;
    /** Hand out what is left. Once, after the last frame. */
    finish(): void;
    private flush;
}
