/**
 * Pattern editing as pure functions.
 *
 * Every operation takes a pattern and returns a new one, never touching the input, so
 * the undo history can keep the exact before and after of every edit. Each returned
 * pattern has its revision bumped and an `origin` saying what made it. Nothing here
 * knows about the screen, the engine or React: `tools/check-editing.mjs` runs these
 * directly, and the editor only decides which to call.
 *
 * Positions are absolute song steps (0..255) throughout; the editor converts from a
 * bar and a column.
 */
import { type LaneId, type Locks, type NoteEvent, type Origin, type Pattern, type PatternEvent, type Patterns } from './patterns.js';
/**
 * The next pattern revision: same identity (a factory lane becomes `p-<lane>` on its
 * first edit), revision one higher, events sorted, origin as given.
 */
export declare function revise(p: Pattern, events: PatternEvent[], origin: Origin): Pattern;
/** An event id not yet used in `p`: the lane's prefix, `n`, and a counter. */
export declare function newEventId(p: Pattern, taken?: Set<string>): string;
export declare const barRange: (bar: number) => [number, number];
/**
 * A painted row: one edit over several steps. The operation is decided by the step
 * the gesture started on (`mode`): `add` puts a hit on every step that has none, at
 * `vel`; `remove` takes the hits off. A step crossed twice is not toggled back.
 */
export declare function paintHits(p: Pattern, steps: number[], mode: 'add' | 'remove', vel: number): Pattern;
/**
 * Set the velocity of the hits with `ids`. `mode` `set` gives each `value`; `scale`
 * multiplies each by `value`, so the accents stay louder than the rest. Velocities
 * are kept above zero: making a hit quiet never deletes it (turning it off is a
 * separate act).
 */
export declare const MIN_VELOCITY = 0.02;
export declare function setVelocities(p: Pattern, ids: string[], mode: 'set' | 'scale', value: number): Pattern;
/** Remove every event that starts on steps `from..to`. An empty result is silence, not "no override". */
export declare function clearRange(p: Pattern, from: number, to: number): Pattern;
/** A copied range: its events with positions relative to the range's start. */
export type Clip = {
    lane: LaneId;
    length: number;
    events: PatternEvent[];
    label: string;
};
export declare function copyRange(p: Pattern, from: number, to: number, label: string): Clip;
/**
 * Paste `clip` at `at`, replacing everything that started in the destination range
 * (no merging, so nothing doubles). Notes are clamped to end by the song's end.
 * Refuses (returns null) a clip from a lane of the other kind, or a destination that
 * would run past the song's end.
 */
export declare function pasteClip(p: Pattern, clip: Clip, at: number, origin?: Origin): Pattern | null;
/** Duplicate bar `from` onto bar `to` (replacing it). Never wraps: `to` must be a real bar. */
export declare function duplicateBar(p: Pattern, from: number, to: number): Pattern | null;
/**
 * The note (other than `ignoreId`) that `[step, step + len)` would overlap, if any.
 * New phrases are single-note: a move or a resize that would overlap another note is
 * refused rather than shortening or deleting the other one.
 */
export declare function overlapping(p: Pattern, step: number, len: number, ignoreId?: string): NoteEvent | null;
/** Add a one-pitch note, or null if it would overlap or run past the end. */
export declare function addNote(p: Pattern, step: number, pitch: number, len: number, vel: number): Pattern | null;
/**
 * Move a note to `step` and transpose it by `semitones`, or resize it to `len`. A chord
 * moves in time and keeps its voicing; its pitches transpose together. Refused (null)
 * when the result would overlap another note, leave the song, or leave 0..127.
 */
export declare function editNote(p: Pattern, id: string, change: {
    step?: number;
    semitones?: number;
    len?: number;
    vel?: number;
    accent?: boolean;
}): Pattern | null;
/** Delete events by id. */
export declare function deleteEvents(p: Pattern, ids: string[]): Pattern;
/** A note that started in an earlier bar and is still sounding at `bar`'s first step. */
export declare function carriedInto(p: Pattern, bar: number): NoteEvent[];
/** The generator's name and version, recorded in every humanized pattern. */
export declare const HUMANIZE_GENERATOR = "ui-humanize-velocity-1";
/** A small seeded generator (mulberry32): the same seed gives the same numbers. */
export declare function mulberry32(seed: number): () => number;
/** A stable number from a string, to give each event its own draw whatever its order. */
export declare function hashString(text: string): number;
export type HumanizeSettings = {
    /** 0..1: at 1, a velocity moves by up to ±20%. */
    amount: number;
    preserveAccents: boolean;
    seed: number;
    /** The steps it applies to, inclusive. */
    from: number;
    to: number;
};
/** An accent, for "Preserve accents": a note marked accent, or a hit at the top of its bar. */
export declare function isAccent(p: Pattern, e: PatternEvent): boolean;
/**
 * Humanize velocities, always computed from `source`, never from an earlier result,
 * so moving the amount back and forth never wears the pattern away. Each event's
 * change comes from the seed and its own id, so the result does not depend on event
 * order and the same inputs always give the same pattern. Locked events and lanes,
 * and (optionally) accents, are left exactly as they were; every value stays within
 * MIN_VELOCITY..1.
 */
export declare function humanize(source: Pattern, settings: HumanizeSettings, locks: Locks): Pattern;
/** How two versions of a lane differ, in words: "3 hits added · 2 velocities changed". */
export declare function changeSummary(before: Pattern, after: Pattern): string;
/** An edit's effect on the working patterns: each lane's new pattern, or null for the factory lane. */
export type LaneChange = Partial<Record<LaneId, Pattern | null>>;
/** The working patterns with `change` applied. Never touches `working`. */
export declare function applyChange(working: Patterns, change: LaneChange): Patterns;
/** What undoes `change` on `working`: every lane it touches, as it is now. */
export declare function inverseOf(working: Patterns, change: LaneChange): LaneChange;
