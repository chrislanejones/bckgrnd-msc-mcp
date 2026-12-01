/**
 * Fills as the UI reasons about them (Night 8, docs/NIGHT8_PROTOCOL.md): when a fill is
 * asked to play, whether a late press rolled over to the next phrase, and what the
 * Fill and Fill → Drop buttons, the pads and the status line say about it. Pure: no
 * React, no engine.
 *
 * The engine keeps the timing. The host only remembers what it asked for (which kind
 * of fill, which phrase length, where the playhead was) so the words match what the
 * engine reported.
 */
import type { Fill, TrackArrangement } from './types.js';
import { type EngineEvent, type FillRequest, type SceneRequest } from './scenes.js';
/** Fill at: the next bar (Night 3), or the last bar of the phrase. */
export type FillAt = 'bar' | 'phrase';
/** How many bars a phrase is: an app preference, passed with each request. */
export type PhraseBars = 2 | 4 | 8 | 16;
export declare const PHRASE_BAR_CHOICES: readonly PhraseBars[];
export declare const DEFAULT_PHRASE_BARS: PhraseBars;
/** The track's first fill, Classic: what plays when a style can't be found. */
export declare const FILL_INDEX = 0;
/**
 * Fill style (Night 9): which of the track's four fills Fill, Fill → Drop and Rise +
 * Fill play. An app preference, like Fill at; never part of a project.
 */
export type FillStyle = 'classic' | 'simple' | 'busy' | 'syncopated';
export declare const FILL_STYLES: readonly FillStyle[];
export declare const DEFAULT_FILL_STYLE: FillStyle;
export declare const FILL_STYLE_LABEL: Record<FillStyle, string>;
/**
 * A style's word on the Fill button, in place of "Fill" while it waits or plays. Short
 * for Syncopated: "Syncopated · Next phrase" leaves the fill row no room at all at
 * 1180px (measured), "Synco · Next phrase" leaves 33px. Its name stays the full one.
 */
export declare const FILL_STYLE_WORD: Record<FillStyle, string>;
/** What a style does, for its menu's tooltip. */
export declare const FILL_STYLE_HINT: Record<FillStyle, string>;
/** The Fill button's name for a style: "Classic fill", or "Classic beat fill" for a beat. */
export declare const fillStyleName: (style: FillStyle, length?: FillLength) => string;
/**
 * The engine's index for `style` among the fills it was loaded with: its place in
 * `styles` (the track's `fillStyles`), or Classic's 0 when the library has none or
 * lacks that style.
 */
export declare function fillIndex(styles: readonly Fill[] | undefined, style: FillStyle): number;
/**
 * Fill length: the whole bar (Night 3's fill), or only its last beat, steps 12-15, with
 * the bar's first three beats left to the groove. An app preference like Fill style;
 * independent of it (Random and Rotate pick the style the same way for either).
 */
export type FillLength = 'bar' | 'beat';
export declare const FILL_LENGTHS: readonly FillLength[];
export declare const DEFAULT_FILL_LENGTH: FillLength;
export declare const FILL_LENGTH_LABEL: Record<FillLength, string>;
/** What the engine is sent as `length`: 0 the bar, 1 its last beat. */
export declare const fillLengthCode: (length: FillLength | undefined) => 0 | 1;
/** Why Beat can't be chosen for this track: it was exported without beat fills. */
export declare const NO_BEAT_FILLS = "this track's library has no beat fills: fills play the bar";
/**
 * Whether the engine is loaded with beat fills: `withFillStyles` sends them only after
 * the four bar styles, so a library with beat fills but no `fillStyles` has none loaded.
 */
export declare const beatFillsLoad: (styles: readonly Fill[] | undefined, beats: readonly Fill[] | undefined) => boolean;
/**
 * The length a press plays: the preference, or Bar when the engine has no beat fills
 * loaded (a library exported before Night 10, or one without `fillStyles`). The fill is
 * then named Bar too: the host names what plays, as it does for a style it lacks
 * (ADR-024). Never Beat with a bar fill's index: that would play a bar fill's last beat.
 */
export declare const effectiveLength: (length: FillLength, beats: readonly Fill[] | undefined, styles: readonly Fill[] | undefined) => FillLength;
/** The Fill style menu: the four styles, then Random and Rotate. Classic by default. */
export type FillMode = 'random' | 'rotate';
export type FillChoice = FillStyle | FillMode;
export declare const FILL_CHOICES: readonly FillChoice[];
export declare const FILL_MODE_LABEL: Record<FillMode, string>;
export declare const isFillMode: (choice: FillChoice) => choice is FillMode;
/**
 * Where Random and Rotate are: kept for the session, never stored, and kept across a
 * track change. Moved on only when a fill actually starts playing (`advanceFill`), so a
 * canceled, refused or withdrawn request plays next what it showed.
 */
export type FillCursor = {
    /** Rotate's next place in `FILL_STYLES` (0-3). */
    rotate: number;
    /** How many Random picks have played: Random's draw counter. */
    draws: number;
    /** The style that played last, so Random never repeats it. */
    last: FillStyle | null;
};
export declare const FILL_CURSOR: FillCursor;
/** Random's seed: fixed, so a session's sequence is the same every time (and testable). */
export declare const FILL_SEED = 1795841693;
/** Draw `n` of mulberry32 from `seed`: a number in [0, 1), the same every time. */
export declare function fillDraw(seed: number, n: number): number;
/** The styles a track's fills actually have, in menu order: Classic alone without any. */
export declare function availableStyles(styles: readonly Fill[] | undefined): FillStyle[];
/** What a press plays: the style that will be heard, and its index for the engine. */
export type FillPick = {
    style: FillStyle;
    index: number;
};
/**
 * Resolve the menu's choice to one style, at queue time (and before it, to show it).
 * A style the track lacks plays Classic, and is named Classic: the effective style is
 * the one named everywhere. Rotate takes the next available style from its place;
 * Random draws among the available styles, never the one that played last (unless it
 * is the only one).
 */
export declare function resolveFill(choice: FillChoice, styles: readonly Fill[] | undefined, cursor: FillCursor, seed?: number): FillPick;
/**
 * `resolveFill` for a fill of `length`: a beat fill picks its style among the track's
 * beat fills, the same way, and its index is past the four bar fills (`withFillStyles`
 * sends the engine the bar fills, then the beat fills). Without beat fills it is the
 * bar fill's pick.
 */
export declare function resolveFillAt(choice: FillChoice, styles: readonly Fill[] | undefined, beats: readonly Fill[] | undefined, length: FillLength, cursor: FillCursor, seed?: number): FillPick;
/** The cursor after a fill picked with `choice` started playing `style`. */
export declare function advanceFill(cursor: FillCursor, choice: FillChoice, style: FillStyle): FillCursor;
/** The menu's words for a choice: a mode says what the next press plays. */
export declare function fillChoiceLabel(choice: FillChoice, next: FillStyle): string;
/**
 * The Fill button's name: the style that will play ("Busy fill"), and in Random or
 * Rotate the mode too ("Busy fill, by Rotate").
 */
export declare const fillChoiceName: (choice: FillChoice, style: FillStyle, length?: FillLength) => string;
/**
 * The arrangement as the engine is sent it: with the four styles as its fills, then
 * the four beat fills (Night 10), so `fillIndex` and `resolveFillAt` pick one. The
 * arrangement itself is left as it is (it is a project's hashed source); without
 * styles it goes unchanged and index 0 is its own fill.
 */
export declare function withFillStyles(arranged: TrackArrangement, styles: readonly Fill[] | undefined, beats?: readonly Fill[]): TrackArrangement;
/** What the engine is sent as `phrase`: 0 for the next bar. */
export declare const fillPhrase: (at: FillAt, bars: PhraseBars) => 0 | PhraseBars;
/** A plain fill, the fill of a Fill into, or the fill a Rise finishes with. */
export type FillKind = 'plain' | 'into' | 'rise';
/** The fill the host follows: the engine's request, and what it is part of. */
export type FillJob = FillRequest & {
    kind: FillKind;
    /** The phrase it was sent with: 0 the next bar, else 2, 4, 8 or 16. */
    phrase: number;
    /** The song step (0-255) the playhead was on when it was asked for or re-announced. */
    from: number;
    /** A late press: it plays the end of the next phrase, not this one. */
    late?: boolean;
    /** The request it was sent with: the Fill into's scene, or the Rise. */
    partner?: number;
    /** The style it plays (resolved when sent): it keeps it if the choice changes meanwhile. */
    style?: FillStyle;
    /** The menu's choice it was resolved from: Random and Rotate move on when it starts. */
    choice?: FillChoice;
    /** `beat`: only the bar's last beat (Night 10). Kept as sent, like `style`. Absent: the bar. */
    length?: FillLength;
};
/**
 * Whether a phrase fill rolled over to the next phrase: its first step (`fill queued`
 * `b`) lies in a later phrase than the playhead, or behind it in the same one (a loop's
 * last bar asked for while it plays, which comes round on the next pass). Never for a
 * next-bar fill.
 */
export declare function rolledOver(from: number, firstStep: number, phrase: number): boolean;
/**
 * Fold one fill event into the job the host follows: `foldFillEvent`, plus whether a
 * queued phrase fill rolled over (measured from the press, or for a re-announce after
 * a loop change from `step`, where the playhead is now), and an unlinked fill becoming
 * a plain one. Returns the same object when the event changes nothing.
 */
export declare function foldFillJob(job: FillJob, event: EngineEvent, step: number): FillJob;
/**
 * The request a fill leads into (a Fill into's scene, or a Rise), marked filling once
 * that fill has started, so its pad can say "Filling into Drop". Any other request is
 * returned as it is.
 */
export declare function markFilling(request: SceneRequest, fillId: number): SceneRequest;
/** A pending fill the Fill button itself shows: a plain one, or any that is playing. */
export declare function fillButtonJob(job: FillJob | null): FillJob | null;
/** The Fill button's words. "Drum fill" at rest, as in Night 3. */
export declare function fillButtonLabel(job: FillJob | null): string;
/** The Fill button's name for assistive technology. `phrase` is the current Fill at. */
export declare function fillButtonAria(job: FillJob | null, name: string, phrase: number, length?: FillLength): string;
/** The Fill button's tooltip when it can be pressed. */
export declare const fillButtonTitle: (name: string, phrase: number, length?: FillLength) => string;
/** The status line when a plain fill is queued (again, after a loop change). */
export declare function fillQueuedStatus(job: FillJob): string;
/** The pending Fill into, if the job is one. */
export declare const fillIntoJob: (job: FillJob | null) => FillJob | null;
/** The Fill → Drop button's words, `scene` being the slot's current name. */
export declare function fillIntoLabel(job: FillJob | null, scene: string): string;
/** The Fill → Drop button's name for assistive technology. */
export declare function fillIntoAria(job: FillJob | null, scene: string, phrase: number, length?: FillLength): string;
/** A pad's line while its scene waits on a fill: Fill into, or a Rise's last bar. */
export declare const fillingLine: (scene: string) => string;
/** A pad's line while a Fill into's scene waits for its fill. */
export declare const fillInLine: (bar: number | undefined) => string;
/** Why a plain fill was not started (event 15). */
export declare function fillRefusal(reason: number): string;
/** Why a Fill into was not started (events 15 and 5), naming the part at fault. */
export declare function fillIntoRefusal(reason: number, part: number, scene: string): string;
/** Why a Rise was not started (event 45), naming the part at fault. */
export declare function buildRefusal(reason: number, part: number): string;
/**
 * The status line when a Fill into or a Rise + Fill was canceled or cut short. `length`
 * is the fill's, as sent: a beat fill plays out its beat, not a bar.
 */
export declare function fillIntoCancelled(scene: string, reason: number | undefined, filling: boolean, length?: FillLength): string;
