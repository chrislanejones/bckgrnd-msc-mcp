/**
 * Performance recording, v2 (docs/PERFORMANCE_EVENTS.md, contracts/performance.json).
 *
 * An in-memory take of what the performer actually did: the scenes, fills, Rises, Fill
 * intos and Beat Repeats the engine applied, each at the engine step it applied on and
 * at its onset (the engine's monotonic onset serial, counted from the take's first
 * event). Queued, canceled, rejected and replaced requests never enter the take, nor
 * does a Beat Repeat released before its grid line; they go to the developer log only,
 * tagged with their status, so the difference can be seen.
 *
 * Pure: no React, no engine, no clock for positions. The host feeds it engine events
 * (`fromEngine`) and what each request asked for (`RequestCatalog`); a test can feed it
 * by hand. Musical positions come from engine steps and serials only, never
 * `performance.now()`. The one wall-clock value is `recordedAt`, a label for the file.
 *
 * ## For the event inspector (the drawer)
 *
 * Read these names; they are kept stable.
 *
 * | Name | What it is |
 * |---|---|
 * | `inst.recording.state` | `'idle' \| 'recording' \| 'stopped'` |
 * | `inst.recording.count` | Events in the take |
 * | `inst.recording.log` | The developer log. A new array whenever anything happens to the take, so it is the memo key |
 * | `inst.recording.recording()` | A copy of the take (`PerformanceRecording`), or null. `.events` is the list to show |
 * | `inst.recording.exportTake()` | `{ filename, json }` (`TakeExport`), or null with no take |
 * | `inst.recording.downloadTake(t?)` | Saves `t` (or a fresh export) as a file in the browser; false with no take |
 * | `describeEvent(e)` | `{ label, position, detail }` for one event: "Busy beat", "Bar 8.4 · pass 2", "4-bar phrase" |
 * | `downloadTake(t)` | The browser download on its own, for a `TakeExport` |
 *
 * ```ts
 * const take = useMemo(() => inst.recording.recording(), [inst.recording.log]);
 * take?.events.map((e) => { const d = describeEvent(e); return `${d.position}  ${d.label}  ${d.detail}`; });
 * ```
 *
 * Export works while recording too: the document then has `stoppedBy: null`, and a
 * repeat still held says `endedBy: 'open'`.
 */
export declare const PERFORMANCE_FORMAT = "bckgrnd-msc/performance";
export declare const PERFORMANCE_VERSION = 2;
export declare const STEPS_PER_BAR = 16;
/** The engine's song: 16 bars of 16 steps. Song steps are 0..255. */
export declare const SONG_STEPS = 256;
/** A take holds at most this many events; the next applied one stops the take. */
export declare const MAX_EVENTS = 10000;
/** The developer log keeps the newest this many entries. */
export declare const MAX_LOG = 500;
/** Where an event sits in the 16-bar song. Bars, beats and sixteenths are 1-based. */
export type Position = {
    /** Song step, 0..255: the engine's own step, or for an off-grid apply the transport's. */
    step: number;
    bar: number;
    beat: number;
    sixteenth: number;
    /**
     * Applied off the grid (a Now launch, or anything while stopped): the engine gave no
     * step (-1), so `step` is the transport's step from telemetry, or 0 when stopped.
     */
    offGrid?: true;
    /**
     * Onsets since the take's first event (which is 0): the engine's monotonic onset
     * serial `s`, less the first event's. Never wraps or jumps, so it orders and spaces
     * events across song wraps, loops, cues and seeks. Required in v2; absent only when
     * the engine sent no serial, and such a take does not validate.
     */
    onset?: number;
    /**
     * 1-based run through the song, for people: it goes up when the song wraps, and by at
     * least one across a loop, a cue or a seek between this event and the one before. A
     * label; `onset` is the position.
     */
    pass?: number;
};
/**
 * The position of an engine step. `engineStep` -1 (Now, stopped) is placed at
 * `transportStep`, the step sounding per telemetry, or at 0 when the transport is
 * stopped (Play starts at step 0), and flagged `offGrid`.
 */
export declare function positionOf(engineStep: number, transportStep?: number): Position;
/** Kinds captured in v2. `filter`, `echo` and `gesture` are reserved. */
export type RecordedKind = 'scene' | 'fill' | 'rise' | 'fillInto' | 'repeat';
export declare const RESERVED_KINDS: readonly ["filter", "echo", "gesture"];
export type Timing = 'now' | 'beat' | 'bar';
export type FillLink = 'none' | 'fillInto' | 'rise';
/** What a fill played: the whole bar, or only its last beat (steps 12-15). */
export type FillLength = 'bar' | 'beat';
type Common = Position & {
    /** 1, 2, 3... in the order applied. Ties on a step keep the engine's order. */
    seq: number;
};
type Requested = Common & {
    /** The host's request id: session-local, links a fill to its Rise or Fill into. */
    requestId: number;
};
export type SceneRecord = Requested & {
    kind: 'scene';
    slot: string;
    name: string;
    timing: Timing;
    /** The crash accent fired with it. */
    crash: boolean;
};
export type FillRecord = Requested & {
    kind: 'fill';
    style: string | null;
    /**
     * The length it played: `bar`, or `beat` (only the bar's last beat, so it starts on
     * beat 4). The effective one: Bar when the track has no beat fills.
     */
    length: FillLength;
    /** 0: the next bar; 2, 4, 8 or 16: the phrase it ended. */
    phraseBars: number;
    link: FillLink;
    /** The request it led into (the Fill into's scene, or the Rise), if linked. */
    partner?: number;
    /** `played`: ran its bar; `cutShort`: stopped early; `open`: still playing when the take stopped. */
    outcome: 'played' | 'cutShort' | 'open';
    /** The step the track's drums resumed on (`played` only). */
    endStep?: number;
    /** The onset of `endStep`. */
    endOnset?: number;
    /** `ENGINE_REASON` it was cut short for. */
    reason?: number;
};
export type RiseRecord = Requested & {
    kind: 'rise';
    /** The landing scene. */
    slot: string;
    name: string;
    bars: number;
    withFill: boolean;
    /** The fill's request id, for Rise + Fill. */
    fillRequestId?: number;
    /**
     * `landed`: it ran its bars and reached the scene (`buildApplied`); `cancelled` or
     * `replaced`: stopped mid-rise; `open`: still rising when the take stopped.
     * The start was applied either way: what was heard is part of the take.
     */
    outcome: 'landed' | 'cancelled' | 'replaced' | 'open';
    endStep?: number;
    /** The onset of `endStep`. */
    endOnset?: number;
    reason?: number;
    crash: boolean;
};
export type FillIntoRecord = Requested & {
    kind: 'fillInto';
    /** The scene it landed. */
    slot: string;
    name: string;
    fillRequestId: number;
    /** The length its fill played (`FillRecord.length`). */
    length: FillLength;
    crash: boolean;
};
export type RepeatDivision = 4 | 8 | 16;
/**
 * `engine`: the engine said it ended (event 62: a release, Release FX, a brake, the
 * lease); `recapture`: the same hold captured again (a division change, Play from step
 * 0), and the next `repeat` with this token carries on; `take`: the take stopped while
 * it was held, so it is closed at the stop; `open`: still held, in a take still recording.
 */
export type RepeatEnd = 'engine' | 'recapture' | 'take' | 'open';
/** A Beat Repeat that engaged: its start (the grid line it captured on) and its end. */
export type RepeatRecord = Common & {
    kind: 'repeat';
    /** The gesture token: session-local, one hold. Not a request id. */
    token: number;
    /** 4, 8 or 16: a quarter, eighth or sixteenth note. */
    division: RepeatDivision;
    endedBy: RepeatEnd;
    /** Where it ended (absent while `open`). For `take`, the transport step at the stop. */
    endStep?: number;
    /** The onset of `endStep`. For `take`, counted forward from the last engine event to the stop. */
    endOnset?: number;
    /** The engine's reason code from event 62 (`engine` only). */
    reason?: number;
};
export type PerformanceEvent = SceneRecord | FillRecord | RiseRecord | FillIntoRecord | RepeatRecord;
export type StopReason = 'user' | 'stop' | 'panic' | 'track' | 'mix' | 'cap';
/** One stem's settings, by contracts/parameters.json stem-parameter id. */
export type InitialStem = {
    volume: number;
    send: number;
    muted: boolean;
    solo: boolean;
};
/**
 * What the performer started from when Record was pressed: the track, tempo and swing,
 * the active scene, the whole mix by contracts/parameters.json ids, the Fill style and
 * length, Beat Repeat's division and the loop. Optional for a reader (a v2 take written
 * before Night 11B lacks it); the app always writes it. Never a project.
 */
export type InitialState = {
    track: string;
    bpm: number;
    swing: number;
    /** The active scene slot (null: none), and whether the mix had moved away from it. */
    scene: {
        slot: string | null;
        modified: boolean;
    };
    mix: {
        /** Every contracts/parameters.json parameter, by id; a toggle is 0 or 1. */
        params: Record<string, number>;
        /** Every stem, by id. */
        stems: Record<string, InitialStem>;
    };
    /** The Fill style menu's choice (a style, or random or rotate), and the length a press plays. */
    fill: {
        style: string;
        length: FillLength;
    };
    repeatDivision: RepeatDivision;
    /** The loop in bars, 0 for none (`performance.loopBars`). */
    loopBars: number;
};
export type PerformanceRecording = {
    format: typeof PERFORMANCE_FORMAT;
    version: typeof PERFORMANCE_VERSION;
    track: string;
    bpm: number;
    stepsPerBar: typeof STEPS_PER_BAR;
    /** When Record was pressed, ISO 8601 UTC. A label for the file; never a position. */
    recordedAt: string;
    /** The song step sounding when Record was pressed; -1 if none had sounded yet (stopped, or before Play's first onset). */
    startedAtStep: number;
    /** Why the take ended; null while it is still recording. */
    stoppedBy: StopReason | null;
    /** True if the cap stopped it. */
    truncated: boolean;
    /** What the performer started from. Always written; a reader treats it as optional. */
    initial?: InitialState;
    events: PerformanceEvent[];
};
export type InputStatus = 'queued' | 'canceled' | 'rejected' | 'replaced' | 'applied' | 'ended' | 'unlinked' | 'crash' | 'pressed' | 'released';
/**
 * What the session is told. Only `applied` can add an event; `ended`, `unlinked` and
 * `crash` amend one. `pressed` and `released` (a Beat Repeat's hold, from the host)
 * are log only.
 */
export type PerformanceInput = {
    status: InputStatus;
    kind: RecordedKind;
    /** The request id, or for `repeat` the gesture token. */
    requestId: number;
    /** The engine's step (-1 for none). */
    step?: number;
    /** The transport's step from telemetry, to place an off-grid apply. */
    transportStep?: number;
    /** The engine's onset serial `s` on the event. */
    serial?: number;
    reason?: number;
    /** The kind-specific fields of an applied event. */
    payload?: Record<string, unknown>;
    /** For `ended`, or a Rise's `canceled`/`replaced`: what a recorded event's outcome becomes, if it was recorded. */
    outcome?: string;
};
export type LogEntry = {
    /** Running count of log entries this session, never reset by Clear. */
    n: number;
    status: InputStatus | 'session';
    kind: RecordedKind | 'session';
    /** The request id, or for `repeat` the gesture token. */
    requestId: number;
    step: number;
    /** In the take: true only for an applied event that was recorded. */
    recorded: boolean;
    detail: string;
};
export type RecordingState = 'idle' | 'recording' | 'stopped';
/** The in-memory recording session: Start, Stop, Clear, and what was applied. */
export declare class RecordingSession {
    private readonly cap;
    private readonly logCap;
    state: RecordingState;
    private take;
    private clock;
    /** The latest engine position seen in this take (any input with a step and a serial). */
    private seen;
    private entries;
    private logged;
    private savedCount;
    /** Which take this is: a new number at each Start and Clear. */
    takeId: number;
    private listeners;
    constructor(cap?: number, logCap?: number);
    get count(): number;
    /** Events recorded since the take was last put in a file. A new take starts at none. */
    get unsaved(): boolean;
    /** The take as it is now is in a file. */
    markSaved(): void;
    get log(): readonly LogEntry[];
    /** The take, as the contract describes it: a copy, null before the first Start. */
    recording(): PerformanceRecording | null;
    /**
     * The take as its own file (`TakeExport`), or null with no take, or when an event has
     * no onset (an engine without serials): such a file would claim v2 and not be one.
     */
    exportTake(): TakeExport | null;
    subscribe(listener: () => void): () => void;
    /** Start a new take. A take already recording, or a stopped one, is replaced. */
    start(track: string, bpm: number, transportStep: number, recordedAt?: string, initial?: InitialState): void;
    /**
     * End the take, keeping it. Nothing is added after this. A Beat Repeat still held is
     * closed here (`endedBy: 'take'`), at `transportStep`, the song step sounding at the
     * stop per telemetry (-1: unknown, so the last engine position seen).
     */
    stop(reason?: StopReason, transportStep?: number): void;
    /** Drop the take. The developer log stays, so the clear itself can be seen. */
    clear(): void;
    /**
     * Something outside the take moved the transport. Stop, Panic, a track load and an
     * auto-mix end the take (positions start over or the track changes); a cue or a seek
     * keeps it: song positions stay right, and onsets never jump.
     */
    interrupt(what: 'stop' | 'panic' | 'track' | 'mix' | 'cue' | 'seek', transportStep?: number): void;
    /** Tell the session one thing that happened. Every input is logged; only applied ones are kept. */
    record(input: PerformanceInput): void;
    /**
     * The position of an applied event: song step, bar, beat and sixteenth as v1, plus
     * the onset and the pass when the engine sent a serial. The first event fixes the
     * origin. An off-grid event takes the onset of its serial (the onset sounding when it
     * applied) and the pass that onset falls in, counting wraps from the last on-grid
     * event, and does not move that reference: its telemetry step can trail the engine.
     */
    private place;
    /** The onset of a song step given with an end event's serial, if the take has an origin. */
    private onsetOf;
    /**
     * Close a held repeat at the take's stop: the transport step at the stop, and its
     * onset counted forward from the last engine position seen. A telemetry step that
     * trails that position (output latency) counts as no time at all.
     */
    private closeAtStop;
    private amend;
    /** The newest event of a kind for an id. For `repeat`, only one still held. */
    private find;
    /** A Beat Repeat's press or release, from the host: log only. */
    private logHold;
    private logInput;
    private note;
    private push;
}
/** A take as its own document: what Export saves. */
export type TakeExport = {
    filename: string;
    json: string;
};
/**
 * `bckgrnd-take-<track>-<YYYY-MM-DD-HHmm>.json`, in local time at `recordedAt` (when
 * Record was pressed), so exporting one take twice names it the same.
 */
export declare function takeFilename(track: string, recordedAt: string): string;
/** A take as a standalone, versioned JSON document. Never part of a project. */
/** Whether every event carries an onset, which a v2 export needs. */
export declare function hasOnsets(take: PerformanceRecording): boolean;
export declare function exportTake(take: PerformanceRecording): TakeExport;
/**
 * Read an exported take. Refuses another format, a newer version and version 1 (it was
 * never exported, and has no onsets to recover). Checks the header only; the full
 * shape is `contracts/performance.json` (tools/check-recording.mjs validates it).
 */
export declare function parseTake(text: string): PerformanceRecording;
export type OpenResult = {
    ok: true;
    take: PerformanceRecording;
} | {
    ok: false;
    error: string;
};
/**
 * Open a take file: `parseTake`, then the whole of contracts/performance.json
 * (`validate`, frontend/lib/take-schema.ts). The error is plain English and names the
 * first problem: not JSON, another format, a version, an event kind this app does not
 * know, an event with no onset, or anything else the schema refuses.
 */
export declare function openTakeText(text: string, validate: (doc: unknown) => string[]): OpenResult;
/** "Opened: <file>", or the track and when it was recorded: "warehouse · 11-26-2026 21:07". */
export declare function openedLabel(take: PerformanceRecording, filename?: string | null): string;
/** Save an export as a file in the browser. */
export declare function downloadTake(t: TakeExport, doc?: Document): void;
export type EventDescription = {
    /** What it was: "Scene Sparse", "Busy" (a bar fill), "Busy beat", "Rise to Drop", "Fill into Drop", "Repeat 1/8". */
    label: string;
    /** Where: "Bar 9.1 · pass 2"; "Bar 9.2.3" off a beat; "· off grid" for a Now launch. */
    position: string;
    /** How it went, short: "crash", "4-bar phrase · cut short", "2 bars · landed", "held 6 steps". */
    detail: string;
};
/** Bar.beat (and .sixteenth when it is not the first), the pass, and off grid. */
export declare function describePosition(p: Position): string;
/** A short label, position and detail for one event, for the inspector. */
export declare function describeEvent(e: PerformanceEvent): EventDescription;
/** What one request asked for, remembered when it was sent. */
export type Asked = {
    kind: 'scene';
    requestId: number;
    target: string;
    timing: Timing;
} | {
    kind: 'fillInto';
    requestId: number;
    target: string;
    fillId: number;
} | {
    kind: 'rise';
    requestId: number;
    target: string;
    bars: number;
    fillId?: number;
} | {
    kind: 'fill';
    requestId: number;
    style: string | null;
    length: FillLength;
    phrase: number;
    link: FillLink;
    partner?: number;
};
/** The requests the host sent, by id. Bounded: the oldest are forgotten first. */
export declare class RequestCatalog {
    private readonly size;
    private byId;
    constructor(size?: number);
    remember(asked: Asked): void;
    find(id: number): Asked | null;
}
/** A launch as the host's request book holds it (`SceneRequest` in scenes.ts), as much as this needs. */
type BookRequest = {
    requestId: number;
    target: string;
    timing: Timing;
    build?: {
        bars: number;
        fill?: {
            fillId: number;
        };
    };
    fillInto?: {
        fillId: number;
    };
};
/** Remember the launches a request book holds: call it whenever the book changes. */
export declare function rememberBook(catalog: RequestCatalog, book: {
    pending: readonly BookRequest[];
    shown: BookRequest | null;
}): void;
/**
 * Remember a fill as first sent (`FillJob` in fills.ts): its style, length, phrase and
 * link. The job's `length` is already the effective one (absent: the bar), and a fill
 * keeps the length it was sent with, so it is the length that plays.
 */
export declare function rememberFill(catalog: RequestCatalog, f: {
    requestId: number;
    kind: 'plain' | 'into' | 'rise';
    phrase: number;
    style?: string;
    length?: FillLength;
    partner?: number;
}): void;
/**
 * One engine event as a session input, or null when it is not about a performance
 * request (patterns, progress, Compare, restores, an unknown id). `s` is the engine's
 * onset serial on the event, carried through as `serial`.
 * `nameOf` gives the slot's name as shown; `transportStep` places an off-grid apply.
 */
export declare function fromEngine(e: {
    kind: number;
    requestId: number;
    a: number;
    b: number;
    s?: number;
}, catalog: RequestCatalog, nameOf: (slot: string) => string, transportStep: number): PerformanceInput | null;
export {};
