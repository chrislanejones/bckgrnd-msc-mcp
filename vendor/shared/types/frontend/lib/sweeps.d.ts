import { type Mapping } from './mappings.js';
export type SweepSpec = {
    /** `fx.filter`, `bass.volume`, `lead.send`. */
    id: string;
    /** "Filter", "Bass level", "Lead echo". */
    label: string;
    min: number;
    max: number;
    step: number;
    /** Its place in the engine's scene vector (docs/NIGHT3_PROTOCOL.md). */
    slot: number;
    mapping: Mapping;
    /** Where a new sweep goes: somewhere you would hear it get to. */
    to: number;
};
/** Every control a sweep can move: the effects first, then each stem's level and echo. */
export declare const SWEEP_TARGETS: readonly SweepSpec[];
export declare const sweepTarget: (id: unknown) => SweepSpec | undefined;
/** Why `value` can't be a value of `target`, or null when it can. */
export declare function sweepValueError(target: SweepSpec, value: unknown): string | null;
/** A value as its knob shows it: "864 Hz", "35 %". */
export declare const sweepText: (target: string, value: number) => string;
