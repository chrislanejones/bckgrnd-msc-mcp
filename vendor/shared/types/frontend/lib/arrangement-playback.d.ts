/**
 * Night 13: an arrangement compiled for the engine (docs/ARRANGEMENT_PLAYBACK.md).
 *
 * The one compiler between an arrangement document and the Rust cue player
 * (`engine-core/src/arrange.rs`). Live playback sends its output to the worklet; an
 * offline render (Night 14) and the MCP server will hand the same output to an engine
 * of their own. Nothing here touches the DOM, the worklet or the clock: the engine does
 * the timing, so there is one scheduler, in Rust.
 */
import { type Arrangement, type SceneSlot } from './arrangement.js';
import type { Fill, TrackArrangement } from './types.js';
import { type StemSettings } from './contract.js';
import { type ScenePatterns } from './patterns.js';
/** Numbers per cue (`CUE_WIDTH` in arrange.rs). */
export declare const CUE_WIDTH = 8;
/** Cue kinds (`arrange::cue`). */
export declare const CUE: {
    readonly scene: 1;
    readonly fill: 2;
    readonly rise: 3;
    readonly repeat: 4;
    readonly sweep: 5;
};
/** The request ids and gesture tokens the player uses start here (`arrange::ID_BASE`). */
export declare const ARRANGEMENT_ID_BASE = 2684354560;
/** Engine events (`scheduler::event`): started (`a` = length in steps), ended (`a` = why, `b` = last step). */
export declare const ARRANGEMENT_EVENT: {
    readonly started: 70;
    readonly ended: 71;
    readonly sweepStarted: 72;
    readonly sweepEnded: 73;
};
/** `a` of `ended`: 0 played to its end, else the engine's reason. */
export declare const ARRANGEMENT_END: Record<number, string>;
/** What `arrangement_load` refuses with (`arrange::refusal`). */
export declare const ARRANGEMENT_LOAD_REFUSAL: Record<number, string>;
/** A scene mix as the engine is sent it: every scene parameter, every stem. */
export type PlaybackMix = {
    params: Record<string, number>;
    stems: Record<string, StemSettings>;
};
/** A scene slot: its mix, and the pattern lanes it sets, as a launch sets them. */
export type PlaybackScene = PlaybackMix & {
    patterns?: ScenePatterns;
};
/** What the deck is set to before step 0: the arrangement's start. */
export type PlaybackStart = {
    bpm: number;
    swing: number;
    loopBars: number;
    repeatDivision: 4 | 8 | 16;
    mix: PlaybackMix;
};
export type CompiledArrangement = {
    /** `CUE_WIDTH` numbers per cue, sorted by step. */
    cues: Float32Array;
    /** The four slots' scene vectors, full, sparse, build, drop. */
    scenes: Float32Array;
    /**
     * The lanes each slot sets, for `arrangement_load_lanes`: per slot, a count `n` then
     * `n` numbers of pattern payload (`compileLanes`), 0 for none. Empty when no slot an
     * event lands sets any, so the engine plays it exactly as before Night 17.
     */
    lanes: Float32Array;
    lengthSteps: number;
    start: PlaybackStart;
    /** Seconds from step 0 to the end, at the start tempo and swing (swing evens out per pair). */
    seconds: number;
    /** In plain English, what the compiler decided that the document didn't say. */
    notes: string[];
};
/** What the compiler reads from the app besides the document. */
export type PlaybackContext = {
    /** The track the engine has loaded, by id. */
    trackId: string;
    /** The mix as it is now: a missing start value plays as this. */
    live: PlaybackMix & {
        swing: number;
    };
    /** The four scene slots, in `SCENE_SLOTS` order (the open session's), with their lanes. */
    scenes: readonly PlaybackScene[];
    /**
     * The track as arranged (before fills are added), for a slot that puts a lane back to
     * the track's own (`{ factory: true }`). Without it, no slot's lanes play.
     */
    track?: TrackArrangement;
    /** The bar fills the engine was sent, then the beat fills (`withFillStyles`). */
    fillStyles: readonly Fill[] | undefined;
    beatFills: readonly Fill[] | undefined;
    /** How many fills the engine's track has (`track.fills.length`, after `withFillStyles`). */
    fillCount: number;
};
export type CompileResult = {
    ok: true;
    compiled: CompiledArrangement;
} | {
    ok: false;
    reason: string;
};
/**
 * The start: the arrangement's `initial` where it has a value, the live mix where it
 * doesn't. **A missing mix id plays as the mix has it now** (the rule PARKING_LOT asked
 * Night 13 for): the performer hears what they were hearing, never a default they
 * didn't choose. Ids the app doesn't know are ignored. Both are counted in `notes`.
 */
export declare function playbackStart(a: Arrangement, live: PlaybackContext['live'], notes: string[]): PlaybackStart;
/** Seconds a run of `steps` sixteenths takes at `bpm`: swing moves steps within a pair, never the pair. */
export declare const stepsToSeconds: (steps: number, bpm: number) => number;
/**
 * The lanes of the slots in `landed`, framed for `arrangement_load_lanes`: per slot, in
 * `SCENE_SLOTS` order, a count then that many numbers of `compileLanes` payload, 0 for a
 * slot that sets none or that nothing lands. Compiled as a launch compiles them
 * (`scenePayload` in workspace.ts): a factory marker is the track's own lane. Empty when
 * none sets any.
 */
export declare function slotLanes(slots: readonly PlaybackScene[], landed: ReadonlySet<SceneSlot>, track: TrackArrangement): Float32Array;
/**
 * Compile `a` for the engine. Refused, in plain English, when it has conflicts, is for
 * another track, names a scene slot or a fill the session can't play.
 */
export declare function compileArrangement(a: Arrangement, ctx: PlaybackContext): CompileResult;
