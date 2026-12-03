/**
 * The arrangement compiler (Night 13, docs/NIGHT13_SPEC.md): a working arrangement and
 * the project it plays against, turned into the flat cue program the engine's player
 * runs (`engine-core/src/arrangement.rs`). Pure: no React, no engine, no audio, so the
 * live host and the Night 14 offline renderer compile the same way.
 *
 * Deterministic: the same arrangement and context always give the same numbers. Every
 * refusal is plain English; nothing is guessed. An arrangement with conflicts, for
 * another track, or naming a scene or fill the project doesn't have, is refused whole.
 *
 * | Arrangement event | Cues |
 * |---|---|
 * | `scene` | `SCENE` at `at` |
 * | `fill` | `FILL` at `at` |
 * | `fill` with `into` | `FILL_INTO` at `at` (its scene lands on the next bar line) |
 * | `rise` | `RISE` at `at`; with Fill, `RISE_FILL` on its last bar (+12 for a beat fill) |
 * | `repeat` | `REPEAT_ON` at `at`, `REPEAT_OFF` at `at + length` |
 */
import { type Arrangement, type SceneSlot } from './arrangement.js';
import { type StemSettings } from './contract.js';
import { type SceneMix } from './scenes.js';
import type { InitialState } from './recording.js';
import type { Fill, StemId } from './types.js';
/** The program's wire version (`arrangement::VERSION` in the engine). */
export declare const PROGRAM_VERSION = 1;
/** `engine-core/src/arrangement.rs`, `ID_BASE`: request ids are `ID_BASE + event * 4 + part`. */
export declare const ID_BASE = 1073741824;
export declare const PART: {
    readonly event: 0;
    readonly fill: 1;
    readonly scene: 2;
};
/** The most events an arrangement may have to play (`arrangement::MAX_EVENTS`). */
export declare const MAX_PLAY_EVENTS = 4096;
/** Cue kinds (`arrangement::cue`). */
export declare const CUE: {
    readonly scene: 1;
    readonly fill: 2;
    readonly fillInto: 3;
    readonly rise: 4;
    readonly riseFill: 5;
    readonly repeatOn: 6;
    readonly repeatOff: 7;
};
export type CueKind = (typeof CUE)[keyof typeof CUE];
/** What happens at the end: stop and restore (live), or keep the tails (a render). */
export type EndMode = 'stop' | 'tail';
/** One scene slot as the project holds it: its mix, and its lanes compiled (or none). */
export type SlotSource = {
    mix: SceneMix;
    lanes?: Float32Array | null;
};
export type PlaybackContext = {
    /** The track the engine has loaded. */
    track: string;
    /** The project's scene slots. */
    scenes: Partial<Record<SceneSlot, SlotSource>>;
    /** The loaded track's fills: its four bar styles, then its beat fills (`withFillStyles`). */
    fillStyles?: readonly Fill[];
    beatFills?: readonly Fill[];
    /** What an arrangement with no `initial` starts from: the live mix and swing. */
    live: {
        mix: SceneMix;
        swing: number;
    };
    /** Each stem's default (the track's own level), for an id `initial` lacks. */
    stemDefaults: Record<StemId, StemSettings>;
    endMode?: EndMode;
};
/**
 * A compiled arrangement as the engine loads it (`Engine::arrangement_load`, then one
 * `arrangement_lanes` per cue with lanes): what the worklet and the offline renderer
 * both send. Here, not in engine.ts, so the compiler stays free of the browser host.
 */
export type ArrangementWire = {
    header: number[];
    cues: number[];
    vectors: number[];
    lanes: Array<{
        cue: number;
        data: Float32Array;
    }>;
};
/** One compiled cue, for the UI and the checks. */
export type CompiledCue = {
    at: number;
    kind: CueKind;
    eventId: string;
    requestId: number;
};
export type CompiledArrangement = {
    wire: ArrangementWire;
    lengthSteps: number;
    bpm: number;
    cues: CompiledCue[];
    /** Request id → the arrangement event it plays. */
    events: Map<number, string>;
    /** What the compile had to decide, in plain English (a missing `initial` id, say). */
    notes: string[];
};
export type Compiled = {
    ok: true;
    program: CompiledArrangement;
} | {
    ok: false;
    reason: string;
};
export declare const requestIdOf: (event: number, part: number) => number;
/**
 * The initial mix from a take's `initial`: every scene parameter and stem it has, and
 * for any it lacks (or holds as something other than a finite number) the registry
 * default, named in `notes`.
 */
export declare function initialMix(initial: InitialState, stemDefaults: Record<StemId, StemSettings>, notes: string[]): SceneMix;
/**
 * Compile `a` to play against `ctx`. Refused, with the reason, when it has conflicts,
 * is for another track, is empty of time, or names a scene or fill that isn't there.
 */
export declare function compileArrangement(a: Arrangement, ctx: PlaybackContext): Compiled;
/** `position` (steps from bar 1) as "bar 3 beat 2", or "—" when none. */
export declare function positionLabel(position: number): string;
