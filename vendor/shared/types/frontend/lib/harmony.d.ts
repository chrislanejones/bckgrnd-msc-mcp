/**
 * Harmony (Night 16): a song's key, scale and chord progression, and the one rule
 * that moves notes when they change.
 *
 * A progression is a scale degree (1..7) per bar, 4 or 8 bars long; song bar `b`
 * plays chord `b mod length`. Every library track records its own progression in
 * `contracts/harmony.json`, so "the original harmony" is data, not a guess.
 *
 * Changing the harmony never adds a new playback path. It rewrites the note lanes
 * (bass, stab, lead, pad, arp) as ordinary pattern revisions, which the workspace
 * stages like any edit: the engine swaps them in at the next bar, releases any voice
 * whose note changed, and the arrangement player and the WAV export read the same
 * patterns. Leaving the harmony alone leaves every lane exactly as it was.
 *
 * The rule (`reharmonize`), for each pitch of each note:
 *
 * 1. Read it as a scale step of the harmony it was written in, plus an accidental
 *    (0, or +1 for a note between two scale steps).
 * 2. Move it by the change of the bar's chord, in scale steps. Each harmony's shift
 *    is measured from the track's **original** chord for that bar, folded to the
 *    nearest (-3..+3 steps), and the key's from the original key (-6..+5
 *    semitones). Shifts are differences of those, so changing A → B → C lands
 *    exactly where A → C does, and going back restores every in-scale note.
 * 3. Keep the accidental only when the bar's chord and the scale are unchanged (a
 *    plain change of key is a transposition); otherwise the note snaps into the new
 *    scale, so a changed bar is diatonic.
 * 4. A note starting on the last eighth of a bar that fits the next bar's chord
 *    better (a stab anticipating the change) follows the next bar.
 * 5. A note held across a bar line into a bar that moves differently is split at the
 *    bar line, so a held pad changes chord with the song. If another note already
 *    starts there, the held note stops at the bar line instead.
 * 6. A pitch pushed outside its lane's range (`contracts/patterns.json`) folds back
 *    by octaves; pitches in one event never double up.
 */
import { type LaneId, type NoteEvent, type Origin, type Pattern, type Patterns } from './patterns.js';
import type { Project } from './contract.js';
import type { TrackArrangement } from './types.js';
export type ScaleId = 'major' | 'minor';
export type Quality = 'maj' | 'min' | 'dim';
export type Harmony = {
    key: number;
    scale: ScaleId;
    bars: number;
    chords: number[];
};
export declare const KEY_NAMES: string[];
export declare const SCALE_IDS: ScaleId[];
export declare const SCALE_LABEL: Record<ScaleId, string>;
export declare const LENGTHS: number[];
export declare const HARMONY_LANES: LaneId[];
export type Preset = {
    id: string;
    name: string;
    major: number[];
    minor: number[];
};
export declare const PRESETS: Preset[];
export declare const quality: (s: ScaleId, degree: number) => Quality;
/** `vi`, `IV`, `vii°`: case follows the chord's quality. */
export declare function roman(scale: ScaleId, degree: number): string;
/** The root's pitch class of a degree in a key. */
export declare const rootOf: (key: number, scale: ScaleId, degree: number) => number;
/** `Am`, `F`, `Bdim`. */
export declare function chordName(key: number, scale: ScaleId, degree: number): string;
export declare const keyLabel: (h: Pick<Harmony, "key" | "scale">) => string;
/** One line for the clipboard: `A minor · Am | Am | F | Em (i i VI v)`. */
export declare function describe(h: Harmony): string;
/** The progression a library track was written in, or null for a track with none recorded. */
export declare function originalHarmony(trackId: string): Harmony | null;
/** The chord (degree) song bar `bar` plays. */
export declare const chordAt: (h: Harmony, bar: number) => number;
/** Whether two harmonies sound the same in every bar of the song (length aside). */
export declare function sameChords(a: Harmony, b: Harmony): boolean;
/** Whether two harmonies are the same record (length and every chord). */
export declare const sameHarmony: (a: Harmony, b: Harmony) => boolean;
/** `h` at another length: 4 → 8 repeats the four bars, 8 → 4 keeps the first four. */
export declare function withLength(h: Harmony, bars: number): Harmony;
/** A preset at the harmony's scale and length. */
export declare function withPreset(h: Harmony, preset: Preset): Harmony;
/**
 * Read a project's `harmony` strictly (version 5): exactly `key` (0..11), `scale`,
 * `bars` (4 or 8) and `chords` (that many degrees, 1..7). Mirrors
 * `Harmony::read()` in PHP.
 */
export declare function readHarmony(raw: unknown): Harmony;
/** How a bar moves: the same signature means the same mapping. */
type Move = {
    from: Harmony;
    to: Harmony;
    orig: Harmony;
};
/** One pitch from `m.from` to `m.to` as song bar `bar` moves it. */
export declare function movePitch(p: number, bar: number, m: Move): number;
/**
 * The events of a note lane moved from one harmony to another (the rule above).
 * Identity when nothing moves: `from` and `to` the same music returns `events` as
 * they are. Event ids are kept; a split's second half gets `<id>h<bar>`.
 */
export declare function moveEvents(lane: LaneId, events: NoteEvent[], m: Move): NoteEvent[];
/** Provenance of a lane the harmony wrote. `base` says what it was moved from. */
export type HarmonyOrigin = Origin & {
    kind: 'harmony';
    base: 'factory' | 'pattern';
    key: number;
    scale: ScaleId;
    bars: number;
    chords: number[];
};
/** Whether a lane is the factory lane moved to a harmony (so it can be worked out again from the factory, exactly). */
export declare const fromFactory: (p: Pattern | undefined) => boolean;
/**
 * The lane changes that take the working patterns from harmony `current` to `next`:
 * a map of lane to its new pattern, or null for "back to the factory lane". Lanes
 * that would not change are left out, so an unchanged harmony is no change at all.
 *
 * A lane that is the factory's (or the factory moved by an earlier harmony) is worked
 * out from the factory each time, so it never wears down and the original harmony
 * brings the factory lane back exactly. A lane the user has edited is moved from the
 * harmony it was last moved to, or from `current`.
 */
export declare function harmonyChange(track: TrackArrangement, working: Patterns, current: Harmony, next: Harmony): Partial<Record<LaneId, Pattern | null>>;
/** The pitch classes of a degree's triad, for showing chord tones. */
export declare function triad(h: Pick<Harmony, 'key' | 'scale'>, degree: number): number[];
/** The scale's pitch classes. */
export declare const scalePitchClasses: (h: Pick<Harmony, "key" | "scale">) => number[];
/**
 * A project with its song moved to `next` (null = the track's own), exactly as the
 * chord editor does it: the note lanes as `harmonyChange` moves them, and the
 * `harmony` record set, or dropped when it is the track's own. For the shared
 * runtime (the MCP); the app goes through the workspace so the change is undoable.
 */
export declare function withHarmony(project: Project, track: TrackArrangement, next: Harmony | null): Project;
/**
 * A lane back as the track wrote it, in the song's harmony: null (the factory lane
 * itself) while the harmony is the track's own, otherwise the factory moved to it.
 * What "Reset lane" commits, so a reset never drops the song back to the old chords.
 */
export declare function factoryInHarmony(track: TrackArrangement, lane: LaneId, current: Patterns, harmony: Harmony | null): Pattern | null;
export {};
