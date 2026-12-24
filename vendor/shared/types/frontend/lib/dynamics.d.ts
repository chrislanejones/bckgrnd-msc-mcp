/**
 * The mix bus compressor's project data (Night 23, version 1.1; ADR-037).
 *
 * `contracts/dynamics.json` is the one definition, shared with PHP
 * (`App\Support\Project\Dynamics`), the engine's tests and the MCP. The rules the app, the
 * renderers and the MCP apply to it are `projectSetting()`'s: strict reading (refused
 * whole, never clamped), the engine vector, the presets and how one is applied. The setting is project-global: no scene, take or
 * arrangement event carries it.
 */
import { type SettingPreset, type SettingSpec } from './project-setting.js';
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
export type DynamicsKey = keyof Dynamics;
export type DynamicsValueKey = Exclude<DynamicsKey, 'enabled'>;
export type DynamicsSpec = SettingSpec<DynamicsValueKey>;
export type DynamicsPreset = SettingPreset<Dynamics>;
/** The engine's `set_dynamics` order. */
export declare const DYNAMICS_VECTOR: ("mix" | "enabled" | "thresholdDb" | "ratio" | "attackMs" | "releaseMs" | "kneeDb" | "makeupDb")[];
export declare const DYNAMICS_KEYS: readonly DynamicsKey[];
export declare const DYNAMICS_DEFAULT: Readonly<Dynamics>;
export declare const DYNAMICS_SPECS: SettingSpec<DynamicsValueKey>[];
export declare const DYNAMICS_PRESETS: SettingPreset<Dynamics>[];
export declare const dynamicsSpec: (id: DynamicsValueKey) => SettingSpec<DynamicsValueKey>;
/** Read a project's `dynamics` strictly. Mirrors `Dynamics::read()` in PHP. */
export declare const readDynamics: (raw: unknown) => Dynamics;
export declare const isDefaultDynamics: (d: Dynamics | undefined) => boolean;
export declare const dynamicsVector: (d: Dynamics) => Float32Array;
export declare const matchPreset: (d: Dynamics) => SettingPreset<Dynamics> | null, withPreset: (id: string) => Dynamics, withValue: (d: Dynamics, id: DynamicsValueKey, value: number) => Dynamics;
/** The project's setting, or the default for a project that has none. */
export declare function dynamicsOf(project: {
    dynamics?: Dynamics;
}): Dynamics;
/** How a value reads next to its control. */
export declare function formatDynamics(id: DynamicsValueKey, value: number): string;
