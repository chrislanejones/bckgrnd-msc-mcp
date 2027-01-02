/**
 * The working arrangement (Night 12, docs/ARRANGEMENT.md, contracts/arrangement.json).
 *
 * An arrangement is a new document made from a performance take, or started empty. It
 * is never the take (which stays exactly as recorded) and never part of a project.
 * Positions are `at`, steps from the arrangement's start (bar 1 beat 1 is 0), and never
 * wrap. Linked pairs are folded into one event, so an orphan can't exist: a Fill into
 * is a `fill` with `into`, a Rise + Fill is a `rise` with `withFill`, and a Beat Repeat
 * (start and end, and any recaptures) is one `repeat` span.
 *
 * Pure: no React, no engine, no audio. `ArrangementEditor` holds immutable snapshots
 * with undo and redo; every edit that would add a conflict is refused, so the working
 * arrangement never gets worse. The host (`inst.arrangement`) wraps one editor.
 *
 * ## For the editor UI
 *
 * | Name | What it is |
 * |---|---|
 * | `inst.arrangement.working` | The `Arrangement`, or null. Read only: a new object after every change |
 * | `.dirty`, `.conflicts`, `.notes`, `.canUndo`, `.canRedo`, `.snap`, `.selected`, `.selection` | Reactive state |
 * | `.setSnap(s)`, `.select(id)`, `.selectMany(ids)`, `.toggleSelect(id)` | The snap preference (`bckgrnd-msc:arrangement-snap`), the selection |
 * | `.fromTake()`, `.startEmpty()`, `.open(text, filename?)`, `.close()` | Make, open or close one |
 * | `.move(id, at)`, `.nudge(id, dir, by?)`, `.remove(id)`, `.duplicate(id)`, `.insert(kind, at, props?)` (scene, fill, rise, repeat, sweep), `.update(id, props)` | Edits: `Result` |
 * | `.nudgeSelection(dir, by?)`, `.removeSelection()`, `.setLength(bars)`, `.minLength()` | Edits on the whole selection, and the length |
 * | `.undo()`, `.redo()` | History, 200 steps, selection included |
 * | `.save()`, `.exportArrangement()` | Download, or `{ filename, json }` |
 *
 * Helpers for drawing: `spanOf(e)` (the steps an event occupies), `landingOf(e)` (where
 * its scene lands), `sceneChanges(a)`, `describeArrangementEvent(e)`, `placeLabel(at)`.
 */
import { type InitialState, type PerformanceRecording, type TakeExport } from './recording.js';
export declare const ARRANGEMENT_FORMAT = "bckgrnd-msc/arrangement";
/** The newest version this reads: 2 adds sweeps (Night 26, ADR-040). */
export declare const ARRANGEMENT_VERSION = 2;
/** What a document is written as: 2 only with a sweep, so any other still opens in 1.0. */
export declare const versionFor: (events: readonly {
    kind: string;
}[]) => 1 | 2;
export declare const STEPS_PER_BAR = 16;
/** Undo keeps this many steps. */
export declare const HISTORY_LIMIT = 200;
/** An empty arrangement's length. */
export declare const DEFAULT_BARS = 16;
export declare const MAX_BARS = 1024;
/** Bars a take's arrangement gets past the take's own end, so there is room to add. */
export declare const HEADROOM_BARS = 4;
export declare const SCENE_SLOTS: readonly ["full", "sparse", "build", "drop"];
export type SceneSlot = (typeof SCENE_SLOTS)[number];
export type FillLength = 'bar' | 'beat';
export type RiseBars = 2 | 4 | 8;
export type RepeatDivision = 4 | 8 | 16;
export type Snap = 'bar' | 'beat' | 'sixteenth';
export declare const SNAPS: readonly Snap[];
export declare const SNAP_STEPS: Record<Snap, number>;
export declare const DEFAULT_SNAP: Snap;
export declare const SNAP_PREF = "bckgrnd-msc:arrangement-snap";
type Base = {
    /** Stable within the arrangement, and unique. */
    id: string;
    /** Steps from the arrangement's start: bar 1 beat 1 is 0. Never wraps. */
    at: number;
};
/** A scene change at `at`, on any sixteenth. */
export type SceneEvent = Base & {
    kind: 'scene';
    slot: SceneSlot;
    crash: boolean;
};
/**
 * A fill from `at`: a bar line for a bar fill (16 steps), beat 4 of its bar (bar line +
 * 12) for a beat fill (4 steps). With `into` it is a Fill into: the scene lands on the
 * next bar line, with `crash` its accent.
 */
export type FillEvent = Base & {
    kind: 'fill';
    style: string | null;
    length: FillLength;
    into?: SceneSlot;
    crash?: boolean;
};
/** A Rise from a bar line, landing `slot` at `at + bars * 16`. With Fill, its fill plays the last bar. */
export type RiseEvent = Base & {
    kind: 'rise';
    slot: SceneSlot;
    bars: RiseBars;
    withFill: boolean;
    crash: boolean;
};
/** A Beat Repeat held from `at` (on its division's grid) for `length` steps. */
export type RepeatEvent = Base & {
    kind: 'repeat';
    division: RepeatDivision;
    length: number;
};
/**
 * One control moving from `at` to exactly `to`, `length` steps later (version 2). Without
 * `from` it starts wherever the control is. What it can move: `SWEEP_TARGETS`.
 */
export type SweepEvent = Base & {
    kind: 'sweep';
    target: string;
    length: number;
    from?: number;
    to: number;
};
export type ArrangementEvent = SceneEvent | FillEvent | RiseEvent | RepeatEvent | SweepEvent;
export type ArrangementKind = ArrangementEvent['kind'];
/** The take an arrangement came from. */
export type ArrangementSource = {
    track: string;
    recordedAt: string;
    events: number;
};
export type Arrangement = {
    format: typeof ARRANGEMENT_FORMAT;
    version: 1 | 2;
    track: string;
    bpm: number;
    stepsPerBar: typeof STEPS_PER_BAR;
    /** Every event and landing sits before `lengthBars * 16`. */
    lengthBars: number;
    /** The take it came from, or null for one started empty. */
    source: ArrangementSource | null;
    /** The state at Record, copied from the take when it had one. */
    initial?: InitialState;
    /** ISO 8601 UTC. A label; never a position. */
    createdAt: string;
    /** Sorted by `at`. */
    events: ArrangementEvent[];
};
export type Conflict = {
    ids: string[];
    message: string;
};
export type Result = {
    ok: true;
    id?: string;
} | {
    ok: false;
    reason: string;
};
/** The finest place an event of this kind can start: every `step` steps, from `offset`. */
export declare function kindGrid(e: Pick<ArrangementEvent, 'kind'> & {
    length?: unknown;
    division?: unknown;
}): {
    step: number;
    offset: number;
};
/** The grid an event moves on: the coarser of the snap and its own. */
export declare function effectiveGrid(e: Pick<ArrangementEvent, 'kind'> & {
    length?: unknown;
    division?: unknown;
}, snap: Snap): {
    step: number;
    offset: number;
};
/** `at` moved to the nearest place on the event's effective grid, never before its first. */
export declare function snapAt(e: Pick<ArrangementEvent, 'kind'> & {
    length?: unknown;
    division?: unknown;
}, at: number, snap: Snap): number;
/** Whether `at` is on the event's own grid. */
export declare function onGrid(e: ArrangementEvent): boolean;
/** The steps an event occupies, `[start, end)`. A scene change occupies its one step. */
export declare function spanOf(e: ArrangementEvent): [number, number];
/** Where an event changes the scene: a scene's `at`, a Fill into's next bar line, a Rise's landing. Null otherwise. */
export declare function landingOf(e: ArrangementEvent): number | null;
export type SceneChange = {
    at: number;
    id: string;
    slot: SceneSlot;
    via: ArrangementKind;
};
/** Every scene change, in time: scenes, Fill into landings and Rise landings. */
export declare function sceneChanges(a: Arrangement): SceneChange[];
/** "bar 5.1", or "bar 5.4.3" off a beat. */
export declare function placeLabel(at: number): string;
/** What an event is, in words: "Scene Sparse", "Busy beat fill", "Fill into Drop", "Rise to Drop", "Repeat 1/8", "Filter sweep to 864 Hz". */
export declare function eventName(e: ArrangementEvent): string;
/** For a list or a timeline: `{ label, position, detail }`. */
export declare function describeArrangementEvent(e: ArrangementEvent): {
    label: string;
    position: string;
    detail: string;
};
/**
 * Every conflict, in plain English. An empty list is a valid arrangement. The editor
 * refuses an edit that adds one; an opened file keeps its conflicts, listed.
 */
export declare function validate(a: Arrangement): Conflict[];
/**
 * Whether `x`, added to `a` under a new id, would add a conflict: exactly the conflicts
 * `validate` finds that involve `x` (its grid and the end, a scene change on its step, a
 * change inside a Rise, overlapping Rises, fills, repeats or sweeps), with `a`'s indexed once.
 * `duplicate` asks it at every place it tries, instead of validating the whole document
 * twice a place (billions of pairs in a long arrangement of short events). `commit`
 * still validates the result.
 */
export declare function clashTester(a: Arrangement): (x: ArrangementEvent) => boolean;
/** An empty arrangement for a track. */
export declare function emptyArrangement(track: string, bpm: number, opts?: {
    lengthBars?: number;
    initial?: InitialState;
    now?: Date;
}): Arrangement;
export type Converted = {
    arrangement: Arrangement;
    notes: string[];
};
/**
 * A take as an arrangement, keeping what was heard. Bar 1 is the bar line of the first
 * event's song bar, as the timeline draws it: `at = onset + (first.step % 16) - first.onset`.
 *
 * - A scene, a fill and a Rise keep their start; a fill cut short is kept whole.
 * - A Fill into (its fill and its landing) becomes one fill with `into`. A landing
 *   without its fill becomes a scene.
 * - A Rise's own fill folds into the Rise (`withFill`).
 * - A Rise canceled or replaced mid-rise is left out: the take has no step for where it
 *   was cut. It is named in the notes.
 * - A repeat recaptured on the same hold is one span from its first start to its last end.
 * - Anything off its grid (a cue or seek moved the bar lines) snaps to the nearest place.
 *
 * `notes` says what changed, in plain English, for the UI to show.
 */
export declare function fromTake(take: PerformanceRecording, opts?: {
    now?: Date;
}): Converted;
/** `bckgrnd-arrangement-<track>-<YYYY-MM-DD-HHmm>.json`, local time at `when`. */
export declare function arrangementFilename(track: string, when?: Date): string;
/** An arrangement as its own file. */
export declare function exportArrangement(a: Arrangement, when?: Date): TakeExport;
/** contracts/arrangement.json, checked with the same validator as a take. */
export declare const validateArrangementShape: (doc: unknown) => string[];
export type Opened = {
    ok: true;
    arrangement: Arrangement;
    notes: string[];
    conflicts: Conflict[];
} | {
    ok: false;
    reason: string;
};
/**
 * Open a file: an arrangement (version 1 or 2), or a take v2, converted with `fromTake`.
 * Refuses a project file, another version and anything else, in plain English. An
 * arrangement with conflicts opens, with them listed.
 */
export declare function openArrangementText(text: string, opts?: {
    now?: Date;
}): Opened;
export type InsertProps = {
    scene: Partial<Pick<SceneEvent, 'slot' | 'crash'>>;
    fill: Partial<Pick<FillEvent, 'style' | 'length' | 'into' | 'crash'>>;
    /** Night 15B: a Rise (2, 4 or 8 bars; to the next slot unless given). The MCP's edit tool inserts these. */
    rise: Partial<Pick<RiseEvent, 'slot' | 'bars' | 'withFill' | 'crash'>>;
    /** Night 15B: a Beat Repeat (1/8 for one beat unless given). */
    repeat: Partial<Pick<RepeatEvent, 'division' | 'length'>>;
    /** Night 26: a sweep (the filter, over 4 bars or what is left, from where it is, unless given). */
    sweep: Partial<Pick<SweepEvent, 'target' | 'length' | 'from' | 'to'>>;
};
export type InsertKind = keyof InsertProps;
/** What `update` may change, by kind. `at` moves it (snapped). */
export type UpdateProps = Partial<{
    at: number;
    slot: SceneSlot;
    crash: boolean;
    style: string | null;
    length: FillLength | number;
    into: SceneSlot | null;
    bars: RiseBars;
    withFill: boolean;
    division: RepeatDivision;
    target: string;
    /** Null: from wherever the control is. */
    from: number | null;
    to: number;
}>;
export type EditorDefaults = {
    fillStyle: string | null;
    fillLength: FillLength;
};
/**
 * The working arrangement and its history: immutable snapshots, undo and redo (200
 * steps), the selection, the snap. Every edit is checked: one that would add a
 * conflict is refused and changes nothing.
 */
export declare class ArrangementEditor {
    private readonly opts;
    private entry;
    private past;
    private future;
    private saved;
    private cached;
    private listeners;
    notes: string[];
    snap: Snap;
    constructor(opts?: {
        snap?: Snap;
        defaults?: () => EditorDefaults;
        limit?: number;
    });
    get working(): Arrangement | null;
    /** The selected event: the first of the selection, the one the inspector shows. */
    get selected(): string | null;
    /** Every selected event, the selected one first. */
    get selection(): readonly string[];
    get conflicts(): Conflict[];
    get canUndo(): boolean;
    get canRedo(): boolean;
    /** Has something that isn't in a file: changed since it was made, opened or last saved, or loaded as `unsaved`. */
    get dirty(): boolean;
    subscribe(listener: () => void): () => void;
    /** Start from a document: history cleared, and not dirty unless it is `unsaved`: made from work that is in no file. */
    load(doc: Arrangement, notes?: string[], { unsaved }?: {
        unsaved?: boolean | undefined;
    }): void;
    close(): void;
    markSaved(): void;
    setSnap(snap: Snap): void;
    /** Select an event (or nothing). Not an undo step. */
    select(id: string | null): void;
    /** Select several events, the first the selected one (a conflict's events). Unknown ids are left out. */
    selectMany(ids: readonly string[]): void;
    /** Add an event to the selection (it becomes the selected one), or take it out. */
    toggleSelect(id: string): void;
    undo(): boolean;
    redo(): boolean;
    /** Move an event to `at`, snapped to its effective grid. */
    move(id: string, at: number): Result;
    /** Move an event one grid place earlier (-1) or later (1), by the snap or `by`. */
    nudge(id: string, dir: -1 | 1, by?: Snap): Result;
    remove(id: string): Result;
    /**
     * Move every selected event one place earlier (-1) or later (1), together, by the
     * coarsest grid among them, so each stays on its own grid. One undo step.
     */
    nudgeSelection(dir: -1 | 1, by?: Snap): Result;
    /** Delete every selected event. One undo step; the event after them is selected. */
    removeSelection(): Result;
    /** The fewest bars that still hold every event and landing (at least 1). */
    minLength(): number;
    /** Change the length in bars (1 to 1024). Shorter than an event's end or landing is refused. */
    setLength(bars: number): Result;
    /** A copy at the next free place after it, on its effective grid. */
    duplicate(id: string): Result;
    /**
     * Insert a scene (the next slot after the scene sounding there), a fill (the current
     * style and length), a Rise (to the next slot, 4 bars, no fill, no crash) or a Beat
     * Repeat (1/8, one beat), or a sweep (the filter, 4 bars). Snapped and conflict-checked like every edit.
     */
    insert<K extends InsertKind>(kind: K, at: number, props?: InsertProps[K]): Result;
    /** Change an event's own fields (not its kind or id). A move snaps. */
    update(id: string, props: UpdateProps): Result;
    private selectedEvents;
    private find;
    private missing;
    private replace;
    private neighbor;
    private newId;
    /** The slot after the scene sounding at `at` (in slot order), or Sparse after Full when nothing has changed yet. */
    private nextSlot;
    /** Apply `next` unless it adds a conflict. One undo step. */
    private commit;
    private emit;
}
export {};
