import { type Snapshot } from './snapshot.js';
import { type Meter, type NormalizeSettings } from './loudness.js';
import { StemWriter, type StemEngine } from './stem-writer.js';
import type { TrackArrangement } from './types.js';
export type RenderSettings = {
    startSeconds: number;
    seconds: number;
    fadeInSeconds: number;
    fadeOutSeconds: number;
    tailSeconds: number;
    sampleRate: number;
    /** Bring the file to a loudness with one constant gain (Night 25). Absent or null: as mixed. */
    normalize?: NormalizeSettings | null;
};
export declare const DEFAULT_RENDER: RenderSettings;
export interface RenderEngine extends StemEngine {
    load_track_wasm(json: string): boolean;
    set_bpm(value: number): void;
    set_swing(value: number): void;
    set_master(value: number): void;
    queue_scene(id: number, timing: number, values: Float32Array): number;
    queue_patterns(id: number, timing: number, link: number, values: Float32Array): number;
    play(): void;
    end_score(): void;
    process(left: Float32Array, right: Float32Array): void;
    free(): void;
    /** Start the noise stream where a fresh worker does (engines before Night 14 lack it). */
    reset_noise?(): void;
    /** The mix bus compressor (Night 23). Engines before 1.1 lack it. */
    set_dynamics?(values: Float32Array): boolean;
    /** The kick sidechain (Night 24). Engines before it lack it. */
    set_sidechain?(values: Float32Array): boolean;
    /** A loudness meter at the engine's rate (Night 25). Engines before it lack it. */
    loudness_meter?(): Meter;
}
export declare function applyProject(engine: RenderEngine, snapshot: Snapshot, source: TrackArrangement): void;
export declare function renderProject(EngineClass: new (rate: number) => RenderEngine, snapshot: Snapshot, source: TrackArrangement, settings: RenderSettings, signal?: AbortSignal, progress?: (percent: number) => void): Promise<{
    loudness: import("./loudness.js").LoudnessResult | null;
    revision: number;
    seconds: number;
    format: string;
    renderer: string;
    wav: Uint8Array<ArrayBuffer>;
    sampleRate: number;
    projectId: string;
    frames: number;
    peak: number;
    rms: number;
    warnings: string[];
}>;
/** One render of the range, times `level`. Without `write` it is only measured. With `stems`
 * (stem-renderer.ts), the engine's lanes go there, frame for frame as the mix. */
export declare function renderPass(EngineClass: new (rate: number) => RenderEngine, snapshot: Snapshot, source: TrackArrangement, settings: Omit<RenderSettings, 'normalize'>, level: number, write: boolean, signal?: AbortSignal, progress?: (percent: number) => void, stems?: StemWriter): Promise<{
    measured: import("./loudness.js").FileLoudness | null;
    wav: Uint8Array<ArrayBuffer>;
    projectId: string;
    revision: number;
    renderer: string;
    frames: number;
    sampleRate: number;
    seconds: number;
    format: string;
    peak: number;
    rms: number;
    warnings: string[];
}>;
