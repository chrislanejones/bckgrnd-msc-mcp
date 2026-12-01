/**
 * The Laravel API, as the app uses it.
 *
 * Every request is same-origin and the app runs inside the NativePHP shell, so the
 * base URL is always the page's own origin — there is no configurable host to get
 * wrong between the dev server and a packaged build.
 */
import type { LibraryResponse, Preset, PresetDraft, StemId, TrackArrangement, TrackResponse } from './types.js';
export declare function request<T>(path: string, init?: RequestInit): Promise<T>;
export declare function usingStaticLibrary(): boolean;
/** The library index: stem metadata and every track summary. */
export declare function fetchLibrary(): Promise<LibraryResponse>;
/** One arranged track, ready for the engine. */
export declare function fetchTrack(id: string): Promise<TrackResponse>;
export declare function listPresets(): Promise<{
    presets: Preset[];
}>;
export declare function savePreset(draft: PresetDraft): Promise<Preset>;
export declare function deletePreset(id: string): Promise<void>;
/** Every stem cut at once, as a starting point for the fader readouts. */
export declare function emptyFlags(): Record<StemId, boolean>;
/** Per-stem activity for one bar, derived from the arranged lanes. */
export declare function barActivity(track: TrackArrangement, stem: StemId, bar: number): boolean[];
