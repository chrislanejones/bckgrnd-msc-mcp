import type { TrackArrangement } from './types.js';
export type Deck = 'a' | 'b';
export type Telemetry = {
    /** Post-fader level per stem, 0..1, in stem order. */
    levels: Float32Array;
    /** Step index currently sounding, or -1 when stopped. */
    step: number;
    playing: boolean;
    /** Which deck is live. */
    deck: Deck;
    /** True while an auto-mix is crossfading. */
    mixing: boolean;
    /** Master output peak per channel since the last frame, linear (1 is full scale). */
    peak: [number, number];
    /** Some output sample since the last frame went past full scale. */
    clipped: boolean;
    /**
     * The live deck's arrangement playback (docs/NIGHT13_SPEC.md): the position sounding,
     * in steps from bar 1 (-1 when none plays), and the pass (1 from Play, 0 when none).
     */
    arrangement: {
        position: number;
        pass: number;
    };
};
/**
 * Request ids from this one up are an arrangement's cues (`0x40000000 + event * 4 +
 * part`, docs/NIGHT13_SPEC.md); the app's own count up from 1. Their events go to
 * `onArrangementEvents` only, never to the live request books or the recorder.
 */
export declare const ARRANGEMENT_ID_BASE = 1073741824;
/** Arrangement events (docs/NIGHT13_SPEC.md, Events). */
export declare const ARRANGEMENT_EVENT: {
    readonly started: 71;
    readonly cue: 72;
    readonly wrapped: 73;
    readonly ended: 74;
};
/** What the worklet says about an arrangement Play: 0 playing, otherwise the reason. */
export type ArrangementResult = {
    reason: number;
    part: string;
};
/** A compiled arrangement as the worklet takes it (`compileArrangement`). */
export type ArrangementWire = {
    header: number[];
    cues: number[];
    vectors: number[];
    lanes: Array<{
        cue: number;
        data: Float32Array;
    }>;
};
/** When a queued scene applies (docs/NIGHT3_PROTOCOL.md, Timing). */
export declare const SCENE_TIMING: {
    readonly now: 0;
    readonly beat: 1;
    readonly bar: 2;
};
export type SceneTiming = (typeof SCENE_TIMING)[keyof typeof SCENE_TIMING];
/** Length of the engine's scene vector: 8 stems x 4 fields, then 12 effects. */
export declare const SCENE_VECTOR_LENGTH = 44;
/** Engine event kinds, the first number of each event. */
export declare const ENGINE_EVENT: {
    readonly sceneQueued: 1;
    readonly sceneApplied: 2;
    readonly sceneCancelled: 3;
    readonly sceneReplaced: 4;
    readonly sceneRejected: 5;
    readonly fillQueued: 11;
    readonly fillStarted: 12;
    readonly fillEnded: 13;
    readonly fillCancelled: 14;
    readonly fillRejected: 15;
    readonly gestureExpired: 21;
    readonly patternsQueued: 31;
    readonly patternsApplied: 32;
    readonly patternsCancelled: 33;
    readonly patternsReplaced: 34;
    readonly patternsRejected: 35;
    readonly buildQueued: 41;
    readonly buildApplied: 42;
    readonly buildCancelled: 43;
    readonly buildReplaced: 44;
    readonly buildRejected: 45;
    readonly buildStarted: 46;
    readonly buildProgress: 47;
    readonly fillLinked: 51;
    readonly fillUnlinked: 52;
    readonly accentFired: 53;
    /** Beat Repeat engaged on its grid line (docs/NIGHT10_PROTOCOL.md, Events). */
    readonly repeatStarted: 61;
    /** That stutter ended, on any path; `b` is `REPEAT_ENDED`. */
    readonly repeatEnded: 62;
};
/** `b` of `repeatEnded`: why the stutter stopped. 0 and 1 mean what they do for `gestureExpired`. */
export declare const REPEAT_ENDED: {
    readonly lease: 0;
    readonly platter: 1;
    readonly release: 2;
    readonly releaseFx: 3;
    readonly panic: 4;
    readonly stop: 5;
    readonly track: 6;
    readonly endOfScore: 7;
};
/**
 * A scene's accent (docs/NIGHT8_PROTOCOL.md): `crash` plays the transition crash once on
 * the onset the scene (a launch, a Fill into's scene, a Rise's landing) commits, during
 * playback. Never automatic. Where it is stored is the project format's business.
 */
export declare const SCENE_ACCENT: {
    readonly none: 0;
    readonly crash: 1;
};
export type SceneAccent = (typeof SCENE_ACCENT)[keyof typeof SCENE_ACCENT];
/** `b` of `accentFired`: silent under a solo, played, or merged with the Drop's crash. */
export declare const ACCENT_FIRED: {
    readonly silent: 0;
    readonly played: 1;
    readonly merged: 2;
};
/** How many bars a timed build may rise over (docs/NIGHT7_PROTOCOL.md). */
export declare const BUILD_BARS: readonly [2, 4, 8];
export type BuildBars = (typeof BUILD_BARS)[number];
/**
 * What a fill ends on (docs/NIGHT8_PROTOCOL.md): 0 the next bar (Night 3), or a phrase
 * of 2, 4, 8 or 16 bars on the absolute grid, where the loop's wrap also counts.
 */
export declare const FILL_PHRASE_BARS: readonly [0, 2, 4, 8, 16];
export type FillPhrase = (typeof FILL_PHRASE_BARS)[number];
/**
 * A fill's length on the wire (Night 10, docs/NIGHT8_PROTOCOL.md): 0 the whole bar, 1
 * only its last beat (steps 12-15), the bar's first three beats playing the groove.
 */
export type FillLength = 0 | 1;
/**
 * `b` of the `fillRejected` and `sceneRejected` a refused Fill into posts: which part
 * was refused (0: the whole request, such as not playing).
 */
export declare const FILL_INTO_REJECTED_PART: {
    readonly scene: 1;
    readonly fill: 2;
    readonly lanes: 3;
};
/** `b` of a `buildRejected` with reason `invalid`: which part was refused. */
export declare const BUILD_REJECTED_PART: {
    readonly bars: 1;
    readonly target: 2;
    readonly land: 3;
    readonly lanes: 4;
    readonly fill: 5;
};
/** Why a request was cancelled or rejected. */
export declare const ENGINE_REASON: {
    readonly invalid: 1;
    readonly stopped: 2;
    readonly transport: 3;
    readonly track: 4;
    readonly panic: 5;
    readonly mixing: 6;
    readonly notPlaying: 7;
    readonly alreadyPlaying: 8;
    readonly staleGeneration: 9;
    readonly cancelledByUser: 10;
    /** A Rise's fill, cancelled or unlinked because its Rise was replaced (Night 8). */
    readonly linked: 11;
};
/** Held-gesture kinds (docs/NIGHT3_PROTOCOL.md, Gestures; Beat Repeat: NIGHT10_PROTOCOL.md). */
export declare const GESTURE_KIND: {
    readonly echoThrow: 1;
    readonly filterHold: 2;
    readonly beatRepeat: 3;
};
export type GestureKind = (typeof GESTURE_KIND)[keyof typeof GESTURE_KIND];
/** Beat Repeat's division as a note value: 1/4, 1/8 (the default) or 1/16. */
export type RepeatDivision = 4 | 8 | 16;
export declare const REPEAT_DIVISIONS: readonly RepeatDivision[];
export declare const DEFAULT_REPEAT_DIVISION: RepeatDivision;
/**
 * One outcome from the audio thread. What `a` and `b` mean depends on `kind`;
 * `requestId` is the gesture's token for `gestureExpired`:
 *
 * | kind | a | b |
 * |---|---|---|
 * | sceneQueued, fillQueued | predicted bar (1-based) | predicted step |
 * | sceneApplied | step it applied on (-1 for Now / stopped) | 0 |
 * | sceneCancelled, fillCancelled | reason (`ENGINE_REASON`) | 0 |
 * | sceneRejected, fillRejected | reason (`ENGINE_REASON`) | 0, or for a Fill into the part refused (`FILL_INTO_REJECTED_PART`) |
 * | sceneReplaced | request id that replaced it | 0 |
 * | fillStarted | step | 0 |
 * | fillEnded | step the track's drums resume on (-1 when cut short) | 0, or the reason it was cut short |
 * | gestureExpired | gesture kind (`GESTURE_KIND`) | 0 the lease ran out, 1 a brake, backspin or scratch ended a Beat Repeat |
 * | patternsQueued | predicted bar (1-based) | predicted step |
 * | patternsApplied | step it landed on (-1 off the grid: stopped, stop, panic, a jump) | 0 |
 * | patternsCancelled, patternsRejected | reason (`ENGINE_REASON`) | 0 |
 * | patternsReplaced | request id that replaced it | 0 |
 * | buildQueued | predicted bar it starts on (1-based) | predicted step |
 * | buildStarted | step it started on | bars |
 * | buildProgress | bar now playing, 2..bars | bars |
 * | buildApplied | step it ended on | 1 if the landing scene landed, else 0 |
 * | buildCancelled | reason (`ENGINE_REASON`) | 0 |
 * | buildReplaced | request id that replaced it (0: the idle deck's follower) | 0 |
 * | buildRejected | reason (`ENGINE_REASON`) | for `invalid`, the part (`BUILD_REJECTED_PART`) |
 * | fillLinked | id of the request the fill leads into | predicted landing step |
 * | fillUnlinked | reason (`ENGINE_REASON`) its partner went (10, or 11 for a replaced Rise) | 0 |
 * | accentFired | step the crash accent fired on (-1 for a Now launch) | `ACCENT_FIRED` |
 * | repeatStarted | step it engaged on | division (4, 8 or 16) |
 * | repeatEnded | step of the last onset (-1 if none since a seek or Play) | `REPEAT_ENDED` |
 *
 * For `repeatStarted` and `repeatEnded`, `requestId` is the Beat Repeat token held
 * longest when the stutter engaged; both events of one stutter carry the same one.
 *
 * `s` is the deck engine's onset serial when the event was raised: it never goes down
 * and is never reset (not by Stop or a track load), so it places an event in a take
 * where a step, which wraps and jumps, cannot. Between onsets it is the last onset's.
 *
 * A phrase fill's `fillQueued` names the bar it plays (the phrase's last), and comes
 * again if a loop change moves it (docs/NIGHT8_PROTOCOL.md).
 */
export type EngineEvent = {
    deck: Deck;
    kind: number;
    requestId: number;
    a: number;
    b: number;
    /** The onset serial at the event (docs/NIGHT3_PROTOCOL.md, Events). */
    s: number;
};
type Listener = (telemetry: Telemetry) => void;
type ErrorListener = (message: string) => void;
type StallListener = (stalled: boolean) => void;
/**
 * No telemetry for this long while playing, with the context still `running`: the
 * render thread has stopped calling `process`. Frames come every ~33 ms, so this is
 * some 45 missed frames, past any ordinary hiccup (PARKING_LOT.md, Night 12).
 */
export declare const STALL_MS = 1500;
type SceneEventListener = (events: readonly EngineEvent[]) => void;
/** Where a running build has moved the live deck's base: 44 scene-vector values. */
export type BuildBaseListener = (requestId: number, values: readonly number[]) => void;
export declare class EngineHost {
    private ctx;
    private node;
    private listeners;
    private errorListeners;
    private sceneListeners;
    private buildBaseListeners;
    private arrangementListeners;
    private arrangementResultListeners;
    /** `cancelScene` callers waiting on the worklet's answer, by request id. */
    private cancelWaiters;
    /** `cancelFill` callers, kept apart: scene and fill ids may coincide. */
    private fillCancelWaiters;
    private patternsCancelWaiters;
    private buildCancelWaiters;
    /** `gestureBegin` callers waiting to hear whether the engine took it, by token. */
    private gestureWaiters;
    /**
     * The most recent fault from the audio thread, if any.
     *
     * A throw inside `process()` is swallowed by the browser and the worklet's console
     * is unreachable from the page, so without this the only symptom of an engine fault
     * is silence. Kept as state as well as an event so a late subscriber — or a
     * component that mounted after the fault — can still show it.
     */
    private lastError;
    /** Latest telemetry, kept so a new subscriber is not left blank. */
    private telemetry;
    private bootPromise;
    /** The newest transport command's number (`transportCommand`); 0 before any. */
    private transportSerial;
    private mixEndHandler;
    /** When the last telemetry frame arrived (stale ones too: the thread is alive). */
    private lastFrameAt;
    private stalled;
    private stallTimer;
    private stallListeners;
    /**
     * Boot the audio graph. Safe to call repeatedly; the work is done once.
     *
     * Must be called from a user gesture — an `AudioContext` created outside one
     * starts suspended, and a suspended context cannot run the processor.
     */
    boot(): Promise<void>;
    private create;
    /**
     * Whether the worklet exists. Until the first Play there is none, so requests that
     * wait on an answer from the audio thread (a scene's `applied`) would sit in the
     * pre-boot queue; the UI applies those through the plain setters instead.
     */
    get booted(): boolean;
    private onMessage;
    /**
     * Messages sent before the worklet existed, replayed once it does.
     *
     * `boot()` needs a user gesture, but the app loads the opening track as soon as the
     * library arrives — well before anyone has clicked. Those posts used to go to
     * `this.node?`, which is null until boot, so they were dropped on the floor without
     * a word: deck A came up with no track loaded, play produced silence, and the app
     * only made a sound once you picked a *second* track, by which point booting had
     * happened and the load actually landed.
     */
    private pending;
    /**
     * Parameter changes waiting for the next frame, keyed by parameter. Of several
     * changes to one parameter within a frame only the last is sent: a fast drag or a
     * held arrow key produces far more values than the audio thread can use, and every
     * message is work in the worklet's message handler.
     */
    private queued;
    private flushScheduled;
    /** The last message actually sent for each parameter, for diagnostics and tests. */
    private sent;
    private postParam;
    private flushParams;
    /** The last message sent for each parameter, after coalescing. */
    get lastSent(): Readonly<Record<string, unknown>>;
    private post;
    private send;
    /**
     * Everything needed to work out why there is no sound.
     *
     * The browser test suite taps the worklet with an `AnalyserNode` and connects the node
     * to a muted sink, because a headless environment has no output device. That proves the
     * engine emits correct samples; it proves nothing about whether those samples reach a
     * speaker. This report separates "the engine is not running" from "the engine is
     * running and the signal is going somewhere else".
     */
    private buildDiagnostic;
    /** Subscribe to meter/playhead updates. Returns an unsubscribe function. */
    subscribe(listener: Listener): () => void;
    /**
     * Whether the audio thread has stopped answering while playing: no telemetry for
     * `STALL_MS` with the context still `running`. `onstatechange` covers a context that
     * leaves `running`; this covers the render thread stalling inside it, which otherwise
     * freezes the meters and playhead with no word. Cleared by the next frame. A hidden
     * tab is not watched (its timers are throttled).
     */
    private checkStall;
    private setStalled;
    /** Subscribe to stall changes (`checkStall`). Called now with the current state. */
    onStall(listener: StallListener): () => void;
    get isStalled(): boolean;
    /** Subscribe to audio-thread faults. Returns an unsubscribe function. */
    onError(listener: ErrorListener): () => void;
    get error(): string | null;
    clearError(): void;
    get current(): Telemetry;
    resume(): Promise<void>;
    get running(): boolean;
    close(): Promise<void>;
    play(deck?: Deck): Promise<void>;
    stop(deck?: Deck): void;
    /**
     * Number a command that changes whether the transport plays (Play, Stop, Panic, Cue,
     * a mix). The worklet echoes the last number it handled in every telemetry frame,
     * and a frame older than the newest such command is dropped: it was measured before
     * the command, so its `playing` is stale. Without this, a frame posted just before
     * Panic and read just after it said "playing" again, and stayed so if the audio
     * thread then stalled (Night 12, PARKING_LOT.md).
     */
    private transportCommand;
    /**
     * Load an arranged track into a deck. The idle deck should stay silent.
     *
     * `generation` is the UI's counter for that deck's loaded track. Scene requests
     * carry the generation they were made for, and the worklet refuses one whose deck
     * has since loaded something else. Left out, the deck keeps its previous number.
     */
    loadTrack(deck: Deck, arrangement: TrackArrangement, generation?: number): void;
    /**
     * Begin a beat-matched crossfade from the live deck to `deck`.
     *
     * `onEnd` fires once the handover completes, at which point `deck` is live.
     */
    mix(deck: Deck, arrangement: TrackArrangement, bpm: number, swing: number, onEnd: () => void, generation?: number): void;
    /**
     * Ask the live deck to apply a scene (docs/NIGHT3_PROTOCOL.md).
     *
     * `values` is the 44-value scene vector, copied here, so changing the source after
     * the call changes nothing. `generation` is the live deck's track generation as
     * the UI knows it. The outcome arrives through `onSceneEvents`: `queued` (with the
     * bar), then `applied`, or `rejected`, `cancelled` or `replaced`. Only `applied`
     * means the scene is now the mix.
     */
    queueScene(requestId: number, timing: SceneTiming, values: ArrayLike<number>, generation: number, patterns?: {
        requestId: number;
        data: Float32Array;
    }, accent?: SceneAccent): void;
    /**
     * Stage a pattern revision on the live deck. `data` is the compiled payload
     * (`compileLanes`), holding every lane the revision sets. Coalesced like a
     * parameter: of several revisions posted before the next frame (or before the
     * engine has booted) only the latest is sent, which is what "latest wins" means
     * anyway. Outcomes arrive through `onSceneEvents` as kinds 31-35.
     */
    queuePatterns(requestId: number, timing: SceneTiming, data: Float32Array, generation: number): void;
    /** Withdraw a pending revision. Resolves true when it was still pending. */
    cancelPatterns(requestId: number): Promise<boolean>;
    /**
     * Withdraw a queued scene. Resolves true when it was still pending (a `cancelled`
     * event follows), false when it was not: already applied, replaced, or unknown.
     */
    cancelScene(requestId: number): Promise<boolean>;
    /**
     * Ask the live deck to rise from its current mix to `target` over `bars` bars,
     * starting on the next bar line, and optionally commit `land` (a whole scene) on the
     * bar line where it ends. Both are 44-value scene vectors, copied here. Outcomes
     * arrive through `onSceneEvents`: `buildQueued`, `buildStarted`, `buildProgress` once
     * per bar from bar 2, then `buildApplied`; or `buildRejected`, `buildCancelled` or
     * `buildReplaced`. Only `buildApplied` means the target (and the landing) is the mix.
     *
     * `patterns` are the lanes the build sets, compiled, as for `queueScene`: they commit
     * on the build's end onset, after the landing and before that step's notes, and are
     * withdrawn (kinds 31-35) if the build is cancelled, rejected or replaced.
     *
     * `extra.fill` (Rise + Fill, docs/NIGHT8_PROTOCOL.md) finishes it with fill `index`,
     * under its own request id, on the build's last bar; the landing still commits on the
     * next downbeat. One transaction: a refusal of either part refuses both (`fillRejected`
     * and `buildRejected`, part `BUILD_REJECTED_PART.fill` for the fill), a cancel of
     * either (`cancelBuild` or `cancelFill`) ends both, and a replaced build takes its
     * waiting fill along (`fillCancelled`, `ENGINE_REASON.linked`). The fill reports
     * `fillQueued`, `fillLinked` (`a` = this build), then `fillStarted` and `fillEnded`.
     * `fill.length` 1 plays only the last bar's last beat (Night 10).
     */
    queueBuild(requestId: number, bars: BuildBars, target: ArrayLike<number>, generation: number, land?: ArrayLike<number>, patterns?: {
        requestId: number;
        data: Float32Array;
    }, extra?: {
        fill?: {
            requestId: number;
            index: number;
            length?: FillLength;
        };
        accent?: SceneAccent;
    }): void;
    /**
     * Cancel a queued or running build. Resolves true when it was (a `buildCancelled`
     * follows, and a running build glides back to the mix it started from), false when it
     * was not: already applied, replaced, or unknown.
     */
    cancelBuild(requestId: number): Promise<boolean>;
    /**
     * Ask the live deck to play fill `index` of its track (0 in Night 3) for one bar:
     * from the next bar line (`phrase` 0, the default), or as the bar that ends on the
     * next phrase line of 2, 4, 8 or 16 bars, or on the loop's wrap (docs/NIGHT8_PROTOCOL.md).
     * A press too late for this phrase goes to the next one: `fillQueued` says which bar.
     * Outcomes arrive through `onSceneEvents`: `fillQueued` (again if a loop change moves
     * it), `fillStarted`, `fillEnded`, or `fillRejected` (not playing, already queued or
     * playing, mixing, stale generation, no such fill) or `fillCancelled`.
     *
     * `length` 1 (Night 10) plays only that bar's last beat: due on the first such beat
     * ahead, so a press before this bar's last beat has started still catches it.
     */
    queueFill(requestId: number, index: number, generation: number, phrase?: FillPhrase, length?: FillLength): void;
    /**
     * Fill into (docs/NIGHT8_PROTOCOL.md): play fill `index` as `queueFill` would with
     * `phrase`, and commit the scene `values` (44 values, copied here) on the onset the
     * fill ends, before that step's notes, as one request. `patterns` are the lanes the
     * scene sets, compiled, as for `queueScene`.
     *
     * Both parts are accepted or neither is. Outcomes arrive through `onSceneEvents`, for
     * the fill as `fillQueued`, `fillLinked` (with the landing step), `fillStarted`,
     * `fillEnded`, and for the scene (`sceneId`) as a launch's: `sceneQueued` with the
     * landing bar, then `sceneApplied`. A refusal posts `fillRejected` and `sceneRejected`
     * with the same reason and the part (`FILL_INTO_REJECTED_PART`). Another scene or a
     * Rise replaces the scene, and the fill carries on unlinked (`fillUnlinked`).
     */
    queueFillInto(fillId: number, sceneId: number, index: number, values: ArrayLike<number>, generation: number, options?: {
        phrase?: FillPhrase;
        /** 1: only the last beat (Night 10); the scene still lands on the next downbeat. */
        length?: FillLength;
        patterns?: {
            requestId: number;
            data: Float32Array;
        };
        accent?: SceneAccent;
    }): void;
    /**
     * Withdraw a queued fill. Resolves true when it was still waiting for its bar (a
     * `fillCancelled` event follows), false otherwise; a fill already playing runs its bar.
     * A Fill into's fill cancels the whole request: resolves true while the scene is
     * still to land, and a fill already playing runs its bar unlinked.
     */
    cancelFill(requestId: number): Promise<boolean>;
    /**
     * Begin a held override on the live deck under a token unique to this press.
     * Resolves false when the engine refused it (four already held, the token in use,
     * or an unknown kind). The engine drops it after 3 s of audio unless renewed, and
     * reports that as `gestureExpired`; renew while held, and end on release, blur and
     * visibility change (a suspended context renders nothing, so the lease cannot run
     * out on its own there).
     */
    gestureBegin(token: number, kind: GestureKind): Promise<boolean>;
    /** End one held override; the next held one of its kind, or the base, is heard. */
    gestureEnd(token: number): void;
    /** Restart a held override's 3 s lease. */
    gestureRenew(token: number): void;
    /** Release FX: end every held override and the latched echo throw; the mix is untouched. */
    releaseGestures(): void;
    /**
     * Panic: cancel whatever is queued, end a playing fill, release every gesture and
     * the latched echo throw, stop both decks and clear the tails. An auto-mix in
     * progress is abandoned (no `mixEnd` follows).
     */
    panic(): void;
    /**
     * Play a compiled arrangement on the live deck from bar 1, looping at its end with
     * `loop`. Playing one already restarts it. The worklet answers with
     * `onArrangementResult` (0, or why not); then events 71-74 and the cues' own events
     * arrive through `onArrangementEvents`, and telemetry carries the position.
     */
    arrangementPlay(program: ArrangementWire, loop: boolean): Promise<void>;
    /** Stop the arrangement playing: the transport stops and the live state comes back. */
    arrangementStop(): void;
    /** Loop the arrangement at its end, or not, from now on. */
    arrangementLoop(on: boolean): void;
    /** Events about arrangement ids (and 71-74). Returns an unsubscribe function. */
    onArrangementEvents(listener: SceneEventListener): () => void;
    /** The worklet's answer to each `arrangementPlay`. Returns an unsubscribe function. */
    onArrangementResult(listener: (result: ArrangementResult) => void): () => void;
    /** Post `message` and resolve with the worklet's yes/no answer for `key`. */
    private ask;
    /**
     * Subscribe to scene, build, fill and gesture outcomes from the audio thread.
     * Each call delivers the events of one render block, oldest first. Returns an
     * unsubscribe function.
     */
    onSceneEvents(listener: SceneEventListener): () => void;
    /**
     * Subscribe to the base a running build has reached (~30 Hz), and its final base
     * when it is applied or cancelled. The final one always arrives before the event
     * that ends the build. Returns an unsubscribe function.
     */
    onBuildBase(listener: BuildBaseListener): () => void;
    /**
     * Collect the diagnostic report.
     *
     * Exposed as `window.__BCKGRND_DIAG__` by `main.tsx` so it can be run from DevTools
     * without a rebuild.
     */
    diagnose(): Promise<Record<string, unknown>>;
    setVolume(index: number, value: number): void;
    /** A stem's echo send, 0..1. */
    setSend(index: number, value: number): void;
    setMuted(index: number, value: boolean): void;
    setSolo(index: number, value: boolean): void;
    setMaster(value: number): void;
    setBpm(value: number): void;
    setSwing(value: number): void;
    /**
     * Beat Repeat's division, on both decks (docs/NIGHT10_PROTOCOL.md). A live setting:
     * never part of the mix, a scene or a project. While a repeat is held, the new
     * division captures again on its next grid line.
     */
    setRepeatDivision(division: RepeatDivision): void;
    setBands(low: number, mid: number, high: number): void;
    setFilter(value: number): void;
    /** The filter's resonance as it closes, a Q from 0.5 to 6. */
    setFilterQ(value: number): void;
    /** The echo's feedback, 0..0.9. */
    setEchoFeedback(value: number): void;
    /** How loud the echo returns, 0..1. */
    setEchoReturn(value: number): void;
    /** How much room is mixed in, 0..0.5. */
    setReverbMix(value: number): void;
    /** The room's decay, 0.2..2.5 s. */
    setReverbDecay(value: number): void;
    /** Stereo width: 0 mono, 1 as mixed, 1.5 wider. */
    setWidth(value: number): void;
    setEcho(on: boolean): void;
    setStereo(mode: 0 | 1 | 2): void;
    /** Output balance: 0 hard left (right speaker silent), 0.5 both at full, 1 hard right. */
    setStereoBalance(balance: number): void;
    /** Echo time in beats: 0.25 a sixteenth, 0.75 a dotted eighth (default), 1 a quarter; 0 is off. */
    setEchoTime(beats: number): void;
    setLoop(bars: number): void;
    /** Jump the live deck to `bar` (0-based) and loop that bar: Hear Bar in the editor. */
    audition(bar: number): void;
    cue(): void;
    brake(): void;
    backspin(): void;
    /**
     * Grab the platter: freeze the last ~4 s of output and pause the transport.
     * The music fades out over 15 ms; until `scratch()` moves it, the deck is silent.
     */
    scratchStart(): void;
    /**
     * Platter speed while scratching: 1 forward at normal speed, -1 backward, 0 held.
     * Clamped to +/-4 in the engine, which glides toward it over ~20 ms.
     */
    scratch(rate: number): void;
    /** Let go and resume playback from `step` (0..255, the song-step space of the playhead). */
    scratchEnd(step: number): void;
    nudge(dir: -1 | 0 | 1): void;
}
export declare const engine: EngineHost;
export {};
