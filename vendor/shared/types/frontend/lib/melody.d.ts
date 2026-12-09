/**
 * Melodic variation (Night 16): one seeded candidate for the bass or the lead, with
 * pitch, worked out in the browser from the lane as it is now and the song's harmony.
 *
 * The PHP variation (`lib/variations.ts`) keeps every pitch, because until Night 16
 * no track recorded its harmony. This one may move pitches, so it needs the harmony,
 * and it runs here, in the shared runtime, so the static build, the desktop and phone
 * shells and the MCP all get the same notes from the same seed.
 *
 * For each bar of the scope, from the source (never from an earlier candidate):
 *
 * - **Density** 50% keeps the bar's note count. Below, the weakest notes go (off the
 *   beat first, then the quietest) down to one; above, notes are added on free
 *   eighths, beats first, up to eight. An empty bar stays empty: the arrangement's
 *   silences are deliberate.
 * - **Variation** is the chance each note's pitch moves: to the nearest other chord
 *   tone (chord-aware), or one or two scale steps (otherwise).
 * - **Octave** moves every note, folded back into the lane's range.
 * - **Scale lock** puts every pitch on the key's scale; off, a chromatic note in the
 *   source stays chromatic (new notes are always in the scale).
 * - The first note of each bar keeps its place, length and pitch class, and locked
 *   notes are never touched, as in Vary.
 *
 * The same source, settings and seed give the same notes, every time.
 */
import { type Harmony } from './harmony.js';
import { type LaneId, type Locks, type Pattern } from './patterns.js';
export declare const MELODY_GENERATOR = "ui-melody-1";
export declare const MELODY_LANES: LaneId[];
export type MelodySettings = {
    /** 0..1; 0.5 keeps each bar's note count. */
    density: number;
    /** 0..1: the chance each note's pitch moves. */
    variation: number;
    /** -2..2 octaves. */
    octave: number;
    scaleLock: boolean;
    chordAware: boolean;
    seed: number;
    /** Song steps, inclusive; whole bars. */
    from: number;
    to: number;
};
export declare const DEFAULT_MELODY: Omit<MelodySettings, 'from' | 'to'>;
/**
 * A melodic variation of `source` over `settings.from..to`, or null when there is
 * nothing it may change (the lane is locked, or not a melodic lane).
 * `harmony` is the song's; with none, chord-aware and scale lock fall back to the
 * pitch classes the lane already uses.
 */
export declare function generateMelody(source: Pattern, harmony: Harmony | null, settings: MelodySettings, locks: Locks): Pattern | null;
