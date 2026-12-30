/**
 * The kick sidechain's project data (Night 24, version 1.1; ADR-038).
 *
 * `contracts/sidechain.json` is the one definition, shared with PHP
 * (`App\Support\Project\Sidechain`), the engine's tests and the MCP; the rules are
 * `projectSetting()`'s, as the compressor's are. The setting is project-global: no scene,
 * take or arrangement event carries it. It is not the built-in pump of the tracks, and
 * not the MCP's ducking under a narration.
 */
import { type SettingPreset } from './project-setting.js';
export type SidechainTarget = 'bass' | 'music';
export type Sidechain = {
    enabled: boolean;
    target: SidechainTarget;
    amountDb: number;
    attackMs: number;
    releaseMs: number;
    mix: number;
    thresholdDb: number;
    ratio: number;
    kneeDb: number;
    keyHpfHz: number;
};
export type SidechainValueKey = Exclude<keyof Sidechain, 'enabled' | 'target'>;
export type SidechainPreset = SettingPreset<Sidechain>;
/** The engine's `set_sidechain` order. */
export declare const SIDECHAIN_VECTOR: ("mix" | "enabled" | "thresholdDb" | "ratio" | "attackMs" | "releaseMs" | "kneeDb" | "target" | "amountDb" | "keyHpfHz")[];
export declare const SIDECHAIN_DEFAULT: Readonly<Sidechain>;
export declare const SIDECHAIN_SPECS: import("./project-setting.js").SettingSpec<SidechainValueKey>[];
export declare const SIDECHAIN_PRESETS: SettingPreset<Sidechain>[];
export declare const SIDECHAIN_TARGETS: Array<{
    id: SidechainTarget;
    label: string;
    stems: string[];
}>;
export declare const sidechainSpec: (id: SidechainValueKey) => import("./project-setting.js").SettingSpec<SidechainValueKey>;
/** Read a project's `sidechain` strictly. Mirrors `Sidechain::read()` in PHP. */
export declare const readSidechain: (raw: unknown) => Sidechain;
export declare const isDefaultSidechain: (d: Sidechain | undefined) => boolean;
export declare const sidechainVector: (d: Sidechain) => Float32Array;
export declare const matchSidechainPreset: (d: Sidechain) => SettingPreset<Sidechain> | null;
export declare const withSidechainPreset: (id: string) => Sidechain;
export declare const withSidechainValue: (d: Sidechain, id: SidechainValueKey, value: number) => Sidechain;
/** The project's setting, or the default for a project that has none. */
export declare function sidechainOf(project: {
    sidechain?: Sidechain;
}): Sidechain;
