/**
 * An optional, project-global engine setting held in one contract file: the mix bus
 * compressor (`contracts/dynamics.json`) and the kick sidechain
 * (`contracts/sidechain.json`). One set of rules for both: read strictly (refused whole,
 * never clamped), sent to the engine as one vector in contract order, left out of a
 * project while it is the default. Mirrors `App\Support\Project\ProjectSetting`.
 */
export type SettingSpec<K extends string = string> = {
    id: K;
    label: string;
    kind: 'continuous';
    min: number;
    max: number;
    step: number;
    default: number;
    unit: string;
    taper: 'linear' | 'log';
};
export type SettingPreset<T> = {
    id: string;
    name: string;
    values: Omit<T, 'enabled'>;
};
type Parameter = {
    id: string;
    kind: string;
    options?: string[];
};
type SettingContract = {
    vector: string[];
    parameters: Parameter[];
    default: object;
    presets: object[];
};
/** `NumberKey` names the continuous values; the rest are `enabled` and any choices. */
export declare function projectSetting<T extends {
    enabled: boolean;
}, NumberKey extends keyof T & string>(name: string, contract: SettingContract): {
    keys: (keyof T & string)[];
    specs: SettingSpec<NumberKey>[];
    defaults: Readonly<T>;
    presets: SettingPreset<T>[];
    spec: (id: NumberKey) => SettingSpec<NumberKey>;
    read: (raw: unknown) => T;
    isDefault: (d: T | undefined) => boolean;
    vector: (d: T) => Float32Array;
    matchPreset: (d: T) => SettingPreset<T> | null;
    withPreset: (id: string) => T;
    withValue: (d: T, id: NumberKey, value: number) => T;
};
export {};
