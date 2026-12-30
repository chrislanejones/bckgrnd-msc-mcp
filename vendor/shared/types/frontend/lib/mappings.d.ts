/**
 * How each parameter maps onto a control.
 *
 * A knob turns through a fixed sweep; a mapping says what value each point of that
 * sweep is (`toNorm` / `fromNorm`, 0 at the bottom-left stop, 1 at the bottom-right),
 * how the value reads (`format`, with a unit that means something: 2.4 kHz, -6.0 dB,
 * 35%, 1/8), and how a typed value is read back (`parse`). Frequencies, gains,
 * percentages and times do not share one curve: a filter spread linearly in Hz spends
 * three quarters of its travel above 4 kHz, and a gain spread linearly in amplitude
 * puts all the useful decibels in the last few degrees.
 *
 * The value is always the engine's own number, the one sent to the worklet and saved
 * in a project. The mapping only decides where it sits under the hand and how it reads.
 */
import { type DynamicsValueKey } from './dynamics.js';
import { type SidechainValueKey } from './sidechain.js';
export type Mapping = {
    min: number;
    max: number;
    /** Value to sweep position, 0..1. */
    toNorm: (value: number) => number;
    /** Sweep position to value. */
    fromNorm: (norm: number) => number;
    /** The value as words: number and unit separately, so the unit can be set smaller. */
    format: (value: number) => {
        text: string;
        unit?: string;
    };
    /** The full value for assistive technology, e.g. "2.4 kilohertz". */
    speak: (value: number) => string;
    /** A typed value back to the engine's number, or null if it cannot be read. */
    parse: (text: string) => number | null;
    /** Snap a value to what the parameter can hold (whole BPM, say). */
    quantize?: (value: number) => number;
    /** The value the arc grows from, for parameters with a neutral middle. */
    center?: number;
    /** Keyboard step as a fraction of the sweep; Shift divides it by ten. */
    keyStep: number;
};
/** Where a key press takes a control: `delta` along its travel, and always to another value.
    Where the mapping snaps to a step coarser than that (Makeup's 0.5 dB, or a value held at a
    snap point), one step would land back on the same value, so it keeps going the same way to
    the next value it can hold, or the end of the range. */
export declare function keyStepped(mapping: Mapping, value: number, delta: number): number;
/** The engine's filter curve: position 0..1 to Hz, exponential (Master::filter_freq). */
export declare function filterHz(open: number): number;
/**
 * The tape filter. The engine already takes a 0..1 position and spreads it
 * exponentially, so the knob is linear in that position and reads it in Hz.
 */
export declare const FILTER: Mapping;
export declare const RESONANCE: Mapping;
/** The engine's isolator curve: an amount to decibels, kill below 0.02 (band_db). */
export declare function bandDb(amount: number): number;
/**
 * A three-band isolator. Unity sits at twelve o'clock and the arc grows from there,
 * as on a DJ mixer: the left half runs from unity down to the kill on a decibel
 * curve, the right half up to the engine's +2.9 dB.
 */
export declare const ISOLATOR: Mapping;
/** Master level, a 0..1 gain, laid out and read in decibels. */
export declare const LEVEL: Mapping;
export declare const SWING: Mapping;
export declare const FEEDBACK: Mapping;
export declare const RETURN: Mapping;
export declare const ROOM: Mapping;
export declare const SEND: Mapping;
export declare const DECAY: Mapping;
export declare const TEMPO: Mapping;
/** The balance reads in words: the useful positions are the ends and the middle. */
export declare function stereoLabel(balance: number): string;
export declare const BALANCE: Mapping;
export declare const WIDTH: Mapping;
/** The mapping for each compressor value. */
export declare const COMP_MAPPINGS: Record<DynamicsValueKey, Mapping>;
/** The mapping for each sidechain value. */
export declare const SIDECHAIN_MAPPINGS: Record<SidechainValueKey, Mapping>;
/** A mapping's display as one string, for places that show it inline. */
export declare function display(mapping: Mapping, value: number): string;
