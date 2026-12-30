/**
 * Loudness: reading the engine's meter, and normalizing an export (Night 25, version 1.1;
 * ADR-039, `contracts/loudness.json`).
 *
 * Normalizing is one constant gain, worked out from a first render of the same music and
 * applied in a second. It is a choice for one export, never project data. It isn't the
 * MCP's `final_lufs` mastering of a narration mix, which is ffmpeg's `loudnorm` and may
 * move the gain over time.
 */
export type LoudnessTarget = {
    id: string;
    label: string;
    targetLufs: number;
    truePeakDbtp: number;
};
export type NormalizeSettings = {
    targetLufs: number;
    truePeakDbtp: number;
};
/** The engine's meter (`LoudnessMeter`, from `Engine.loudness_meter()`). */
export interface Meter {
    process(left: Float32Array, right: Float32Array): void;
    read_into(out: Float32Array): void;
    /** The end of a file: count the true peak of its last samples. */
    finish(): void;
    reset(): void;
    free(): void;
}
/** What one file measures. */
export type FileLoudness = {
    /** Null when nothing passed the gate: a silent file, or one under 0.4 s. */
    integratedLufs: number | null;
    /** Null for digital silence. */
    truePeakDbtp: number | null;
};
export type LoudnessResult = FileLoudness & {
    /** The normalizing that was asked for, or null for an export as mixed. */
    normalize: null | (NormalizeSettings & {
        /** The one gain the file got, in dB. */
        gainDb: number;
        /** The render before the gain. */
        before: FileLoudness;
        /** The written file is within the contract's tolerance of the target. */
        reached: boolean;
        /** Why not, in plain English, or null. */
        note: string | null;
    });
};
/** Under this, in LUFS, the standard counts a signal as silence. */
export declare const LOUDNESS_GATE: number;
export declare const LOUDNESS_TARGETS: LoudnessTarget[];
export declare const LOUDNESS_READING: readonly string[];
export declare const LOUDNESS_READING_LENGTH: number;
export declare const LOUDNESS_LIMITS: {
    targetLufs: {
        id: string;
        label: string;
        min: number;
        max: number;
        default: number;
        unit: string;
    };
    truePeakDbtp: {
        id: string;
        label: string;
        min: number;
        max: number;
        default: number;
        unit: string;
    };
};
/** A window's reading: null for none, and for silence. */
export declare const level: (v: number | undefined) => number | null;
/** The reading of a finished file. */
export declare function readMeter(meter: Meter): FileLoudness;
/** Throws on a target or ceiling outside the contract: nothing is clamped. */
export declare function checkNormalize(n: NormalizeSettings): NormalizeSettings;
/** The gain for a render that measured `before`, in dB, by the contract's rule. */
export declare function normalizeGainDb(before: FileLoudness, n: NormalizeSettings): number;
/** Why a file missed its target, or null if it didn't. */
export declare function missNote(before: FileLoudness, after: FileLoudness, n: NormalizeSettings): string | null;
export declare const lufsText: (v: number) => string;
export declare const peakText: (v: number) => string;
/**
 * Run `pass` once as mixed, or twice to normalize: measure, then write with the gain. The
 * engine is deterministic, so the second pass is the first one times the gain, and memory
 * stays what one pass needs. The result reports what the written file measures.
 */
export declare function withLoudness<T extends {
    measured: FileLoudness | null;
}>(normalize: NormalizeSettings | null | undefined, progress: ((percent: number) => void) | undefined, pass: (gain: number, write: boolean, progress?: (percent: number) => void) => Promise<T>): Promise<{
    result: Omit<T, 'measured'>;
    loudness: LoudnessResult | null;
}>;
