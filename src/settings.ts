import { z } from 'zod';
import { LOUDNESS_LIMITS, type LoudnessResult, type NormalizeSettings } from '../vendor/shared/runtime.js';
import { STEMS } from './library.js';

export const duckingSchema = z.enum(['subtle', 'normal', 'strong']);
export const arrangementSchema = z.enum(['loop', 'evolving']);
export const mixSettingsShape = {
  track: z.string().min(1).max(100).optional(),
  music_db: z.number().min(-40).max(0).optional(),
  loudness_lufs: z.number().min(-30).max(-9).optional(),
  duck: z.boolean().optional(),
  ducking: duckingSchema.optional().describe('Ducking strength; normal preserves the original compressor. duck:false disables it.'),
  cut: z.array(z.enum(STEMS)).max(8).optional(),
  lead_in_seconds: z.number().min(0).max(30).optional(),
  tail_seconds: z.number().min(0).max(30).optional(),
  arrangement: arrangementSchema.optional().describe('loop keeps the original arrangement; evolving gently changes stem levels every 16 bars.'),
  final_lufs: z.number().min(-30).max(-9).optional().describe('Optional loudness target for the finished mix, distinct from the voice target.'),
  true_peak_dbfs: z.number().min(-9).max(-0.5).optional().describe('Peak ceiling when final_lufs is set; default -1.5 dBTP.'),
};
export const mixSettingsSchema = z.object(mixSettingsShape).strict();
export type MixSettings = z.infer<typeof mixSettingsSchema>;
export const presetNameSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/, 'Use 1–64 lowercase letters, digits or hyphens.');
export const mixInputShape = {
  ...mixSettingsShape,
  preset: presetNameSchema.optional().describe('Saved local preset; explicitly supplied settings override it.'),
  music_path: z.string().min(1).optional(),
  project_path: z.string().min(1).optional().describe('Absolute path to a validated saved project; mutually exclusive with track and music_path.'),
  output_path: z.string().optional(),
  overwrite: z.boolean().default(false),
};

export function withDefaults(settings: MixSettings) {
  const defined = Object.fromEntries(Object.entries(settings).filter(([, value]) => value !== undefined)) as MixSettings;
  return {
    music_db: -14, loudness_lufs: -16, duck: true, ducking: 'normal' as const,
    lead_in_seconds: 2, tail_seconds: 3, arrangement: 'loop' as const,
    ...defined,
  };
}

/**
 * The app's export normalization (its contracts/loudness.json), for WAV renders of a
 * project or an arrangement. Not the narration mix's final_lufs, which is ffmpeg's.
 */
const { targetLufs: TARGET, truePeakDbtp: CEILING } = LOUDNESS_LIMITS;
export const normalizeShape = {
  normalize_lufs: z.number().min(TARGET.min).max(TARGET.max).optional().describe('Bring the file to this integrated loudness with one constant gain (never a limiter), as the app\'s export does: -14 streaming, -16 podcast, -23 broadcast. Held lower if the true-peak ceiling is in the way; loudness.reached and loudness.note say so. Omit to render as mixed'),
  normalize_true_peak_dbtp: z.number().min(CEILING.min).max(CEILING.max).optional().describe(`True-peak ceiling for normalize_lufs, default ${CEILING.default} dBTP`),
};
export function normalizeOf(args: { normalize_lufs?: number; normalize_true_peak_dbtp?: number }): NormalizeSettings | null {
  if (args.normalize_lufs === undefined) {
    if (args.normalize_true_peak_dbtp !== undefined) throw new Error('Set normalize_lufs when specifying normalize_true_peak_dbtp.');
    return null;
  }
  return { targetLufs: args.normalize_lufs, truePeakDbtp: args.normalize_true_peak_dbtp ?? CEILING.default };
}

/** What a rendered file measures, on the engine's own meter. */
export function loudnessOutput(l: LoudnessResult | null) {
  if (!l) return null;
  const round = (v: number | null) => (v === null ? null : Math.round(v * 100) / 100);
  return {
    integrated_lufs: round(l.integratedLufs), true_peak_dbtp: round(l.truePeakDbtp),
    ...(l.normalize ? {
      target_lufs: l.normalize.targetLufs, ceiling_dbtp: l.normalize.truePeakDbtp, gain_db: l.normalize.gainDb,
      before_lufs: round(l.normalize.before.integratedLufs), before_true_peak_dbtp: round(l.normalize.before.truePeakDbtp),
      reached: l.normalize.reached, note: l.normalize.note,
    } : {}),
  };
}
