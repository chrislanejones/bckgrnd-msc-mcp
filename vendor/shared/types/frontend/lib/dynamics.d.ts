/**
 * The mix bus compressor's project data (Night 23, version 1.1; ADR-037).
 *
 * `contracts/dynamics.json` is the one definition, shared with PHP
 * (`App\Support\Project\Dynamics`), the engine's tests and the MCP. This module reads it
 * and holds every rule the app, the renderers and the MCP apply to a project's
 * `dynamics`: strict reading (refused whole, never clamped), the engine vector, the
 * presets and how one is applied. The setting is project-global: no scene, take or
 * arrangement event carries it.
 */
export type DynamicsKey = 'enabled' | 'thresholdDb' | 'ratio' | 'attackMs' | 'releaseMs' | 'kneeDb' | 'makeupDb' | 'mix';
export type Dynamics = {
    enabled: boolean;
    thresholdDb: number;
    ratio: number;
    attackMs: number;
    releaseMs: number;
    kneeDb: number;
    makeupDb: number;
    mix: number;
};
export type DynamicsValueKey = Exclude<DynamicsKey, 'enabled'>;
export type DynamicsSpec = {
    id: DynamicsValueKey;
    label: string;
    kind: 'continuous';
    min: number;
    max: number;
    step: number;
    default: number;
    unit: string;
    taper: 'linear' | 'log';
};
export type DynamicsPreset = {
    id: string;
    name: string;
    values: Omit<Dynamics, 'enabled'>;
};
/** The engine's `set_dynamics` order. */
export declare const DYNAMICS_VECTOR: DynamicsKey[];
export declare const DYNAMICS_DEFAULT: Readonly<Dynamics>;
export declare const DYNAMICS_SPECS: DynamicsSpec[];
export declare const DYNAMICS_PRESETS: DynamicsPreset[];
export declare const DYNAMICS_KEYS: readonly DynamicsKey[];
/** One value's spec. Throws on a key the contract does not list. */
export declare function dynamicsSpec(id: DynamicsValueKey): DynamicsSpec;
/**
 * Read a project's `dynamics` strictly: every key, no other, `enabled` a boolean and each
 * value a finite number in its range. Anything else refuses the whole field (and so the
 * project) with one message. Mirrors `Dynamics::read()` in PHP.
 */
export declare function readDynamics(raw: unknown): Dynamics;
/** Whether a setting is the default (off, default values): then a project omits it. */
export declare function isDefaultDynamics(d: Dynamics | undefined): boolean;
/** The project's setting, or the default for a project that has none. */
export declare function dynamicsOf(project: {
    dynamics?: Dynamics;
}): Dynamics;
/** The engine's `set_dynamics` values. */
export declare function dynamicsVector(d: Dynamics): Float32Array;
/** The preset a setting matches exactly (whether on or off), or null for a custom one. */
export declare function matchPreset(d: Dynamics): DynamicsPreset | null;
/** A preset applied: on, with every value the preset's (`contracts/dynamics.json` `presetRule`). */
export declare function withPreset(id: string): Dynamics;
/** One value changed, kept in range. Never used to read stored data (that refuses). */
export declare function withValue(d: Dynamics, id: DynamicsValueKey, value: number): Dynamics;
/** How a value reads next to its control. */
export declare function formatDynamics(id: DynamicsValueKey, value: number): string;
