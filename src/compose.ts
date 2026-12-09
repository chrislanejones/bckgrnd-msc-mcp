/**
 * Deterministic composition templates for `bckgrnd_create_arrangement` (Night 15B).
 *
 * A template only decides *where* things go: sections of scene slots, how each section
 * is entered (a cut, a Fill into, a Rise) and which phrase ends get a fill. Every event
 * is then inserted through the app's own `ArrangementEditor` (vendored runtime), so it
 * is snapped, checked and refused by exactly the rules the arrangement editor uses
 * (app ADR-035: one implementation). Nothing here validates, compiles or renders.
 *
 * Same inputs and seed, same events: no clock, no Math.random.
 */
import { ArrangementEditor, emptyArrangement, SCENE_SLOTS, STEPS_PER_BAR, MAX_BARS, type Arrangement, type SceneSlot } from '../vendor/shared/runtime.js';

export const SHAPES = ['intro', 'corporate', 'podcast', 'peaks'] as const;
export type Shape = (typeof SHAPES)[number];
export const ENDINGS = ['smooth', 'none'] as const;
export type Ending = (typeof ENDINGS)[number];

export const SHAPE_HELP: Record<Shape, string> = {
  intro: 'Product introduction: a sparse opening, a Rise into the Drop with a crash, then a smooth landing',
  corporate: 'Steady background: a short sparse intro, Full most of the time with Build for variety, a fill at each phrase end',
  podcast: 'Under speech: Sparse almost throughout with gentle Build sections, scene cuts and no fills to fight the voice',
  peaks: 'Energetic: Rises into Drops, breakdowns, fills and Beat Repeats',
};

/** A brief's words → a shape. Plain keyword matching, so the same brief always picks the same shape. */
const SHAPE_WORDS: [Shape, RegExp][] = [
  ['podcast', /\b(podcast|speech|spoken|voice|narrat\w*|interview|audiobook|talk\w*|under (the )?(voice|words))\b/i],
  ['intro', /\b(intro\w*|product|launch|logo|opener|opening|reveal|teaser|sting)\b/i],
  ['peaks', /\b(energ\w*|hype|trailer|workout|party|peak\w*|drops?|club|festival|intense)\b/i],
  ['corporate', /\b(corporate|presentation|explainer|background|business|office|demo|tutorial|steady)\b/i],
];
export function shapeFromBrief(brief: string | undefined): { shape: Shape; why: string } {
  if (brief) {
    for (const [shape, re] of SHAPE_WORDS) {
      const m = brief.match(re);
      if (m) return { shape, why: `the brief says "${m[0]}"` };
    }
  }
  return { shape: 'corporate', why: brief ? 'nothing in the brief named a shape, so the steady default' : 'no brief or shape, so the steady default' };
}

/** mulberry32: a tiny seeded generator. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Enter = 'start' | 'cut' | 'fill' | 'rise';
type Section = { slot: SceneSlot; bars: number; enter: Enter; crash?: boolean };

export type ComposeInput = {
  track: string;
  bpm: number;
  lengthBars: number;
  shape: Shape;
  ending: Ending;
  seed: number;
  /** The slots the session can play (a saved project may have empty ones). */
  slots: readonly SceneSlot[];
  /** The track's fill styles, by name; empty when the library has none. */
  fillStyles: readonly string[];
  hasBeatFills: boolean;
  initial?: Arrangement['initial'];
  now?: Date;
};
export type Composed = { arrangement: Arrangement; notes: string[]; sections: { slot: SceneSlot; startBar: number; bars: number; enter: Enter }[] };

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** The phrase: 8 bars when there is room for a few, 4 for short pieces, 2 for tiny ones. */
const phraseFor = (bars: number) => (bars >= 32 ? 8 : bars >= 8 ? 4 : 2);

/** Fill `body` bars by cycling `pattern`, folding a short remainder into the last section. */
function cycle(body: number, pattern: Omit<Section, 'bars'>[], lengths: number[], min = 2): Section[] {
  const out: Section[] = [];
  let left = body;
  for (let i = 0; left > 0; i = (i + 1) % pattern.length) {
    const want = lengths[i]!;
    const bars = left - want < min ? left : want;
    out.push({ ...pattern[i]!, bars });
    left -= bars;
  }
  return out;
}

function plan(shape: Shape, L: number, ending: Ending): Section[] {
  const P = phraseFor(L);
  if (L < 6) return [{ slot: 'full', bars: L, enter: 'start' }];
  const endBars = ending === 'smooth' ? clamp(even(L * 0.12), 2, P) : 0;
  const end: Section[] = endBars ? [{ slot: 'sparse', bars: endBars, enter: shape === 'podcast' ? 'cut' : 'fill' }] : [];
  switch (shape) {
    case 'intro': {
      const open = clamp(even(L * 0.25), 3, 16);
      const body = L - open - endBars;
      const peak: Section[] = body >= 16
        ? [{ slot: 'drop', bars: Math.ceil(body / 2), enter: 'rise', crash: true }, { slot: 'full', bars: Math.floor(body / 2), enter: 'fill' }]
        : [{ slot: 'drop', bars: body, enter: 'rise', crash: true }];
      return [{ slot: 'sparse', bars: open, enter: 'start' }, ...peak, ...end];
    }
    case 'corporate': {
      const open = L >= 16 ? P / 2 : 2;
      const body = L - open - endBars;
      const sections: Section[] = [
        { slot: 'sparse', bars: open, enter: 'start' },
        ...cycle(body, [{ slot: 'full', enter: 'fill', crash: false }, { slot: 'build', enter: 'fill' }], [2 * P, P]),
        ...end,
      ];
      // The first entrance into Full gets the crash; later returns don't.
      return sections.map((s, i) => (i === 1 ? { ...s, crash: true } : s));
    }
    case 'podcast': {
      // Sparse carries the voice; Build is the one lift, every few phrases.
      const body = L - endBars;
      return cycle(body, [{ slot: 'sparse', enter: 'start' }, { slot: 'build', enter: 'cut' }], [3 * P, P])
        .map((s, i) => (i > 0 && s.slot === 'sparse' ? { ...s, enter: 'cut' as const } : s))
        .concat(end);
    }
    case 'peaks': {
      const open = Math.min(P, Math.max(3, L - endBars - 4));
      const body = L - open - endBars;
      return [
        { slot: 'sparse', bars: open, enter: 'start' },
        ...cycle(body, [{ slot: 'drop', enter: 'rise', crash: true }, { slot: 'sparse', enter: 'fill' }], [2 * P, P], 3),
        ...end,
      ];
    }
  }
}

/** The slot to use for `want` when the session lacks it: the nearest in energy that it has. */
function available(want: SceneSlot, slots: readonly SceneSlot[]): SceneSlot | null {
  const nearest: Record<SceneSlot, SceneSlot[]> = {
    full: ['full', 'drop', 'build', 'sparse'], drop: ['drop', 'full', 'build', 'sparse'],
    build: ['build', 'full', 'sparse', 'drop'], sparse: ['sparse', 'build', 'full', 'drop'],
  };
  return nearest[want].find((s) => slots.includes(s)) ?? null;
}

/**
 * Compose an arrangement. Throws (plain English) only when the session can play no
 * scene at all; every other limit (a short piece, a missing slot, no beat fills) is
 * worked around and said in `notes`.
 */
export function compose(input: ComposeInput): Composed {
  const L = input.lengthBars;
  if (!Number.isInteger(L) || L < 1 || L > MAX_BARS) throw new Error(`An arrangement is 1 to ${MAX_BARS} bars long.`);
  if (input.slots.length === 0) throw new Error('This project has no saved scenes to arrange. Save scenes in the app first, or create the arrangement from the track instead.');
  const random = rng(input.seed);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(random() * xs.length)]!;
  const notes: string[] = [];
  const styles = input.fillStyles;
  const style = (preferred: string[]): string | null => {
    const ok = preferred.filter((s) => styles.includes(s));
    return ok.length ? pick(ok) : styles.length ? pick(styles) : null;
  };
  if (!styles.length) notes.push("The track's library has no fill styles: fills play the track's own fill.");

  const sections = plan(input.shape, L, input.ending).map((s) => {
    const slot = available(s.slot, input.slots)!;
    if (slot !== s.slot) notes.push(`This project has no ${s.slot} scene: ${slot} plays in its place.`);
    return { ...s, slot };
  });
  // Adjacent sections that resolve to the same slot are one section.
  const merged: Section[] = [];
  for (const s of sections) {
    const last = merged.at(-1);
    if (last && last.slot === s.slot) last.bars += s.bars;
    else merged.push({ ...s });
  }

  const ed = new ArrangementEditor({ snap: 'sixteenth' });
  ed.load(emptyArrangement(input.track, input.bpm, { lengthBars: L, initial: input.initial, now: input.now }));
  const must = (what: string, r: { ok: boolean; reason?: string }) => {
    if (!r.ok) throw new Error(`The ${input.shape} template made an arrangement the editor refused (${what}): ${r.reason}. This is a bug in the template.`);
  };
  const beatFills = input.hasBeatFills;
  const out: Composed['sections'] = [];
  let bar = 0;
  for (let i = 0; i < merged.length; i += 1) {
    const s = merged[i]!;
    const prev = merged[i - 1];
    const at = bar * STEPS_PER_BAR;
    let enter: Enter = i === 0 ? 'start' : s.enter;
    if (enter === 'rise') {
      // The Rise plays over the end of the section before; it must start after that section's own change.
      const bars = ([8, 4, 2] as const).find((b) => b < prev!.bars && b <= Math.max(2, phraseFor(L) / 2));
      if (bars) {
        must(`a Rise to ${s.slot} landing at bar ${bar + 1}`, ed.insert('rise', at - bars * STEPS_PER_BAR, { slot: s.slot, bars, withFill: random() < 0.75, crash: s.crash ?? false }));
      } else enter = 'fill';
    }
    if (enter === 'fill') {
      const beat = beatFills && input.shape === 'podcast';
      const fillAt = (bar - 1) * STEPS_PER_BAR + (beat ? 12 : 0);
      must(`a fill into ${s.slot} at bar ${bar}`, ed.insert('fill', fillAt, { style: style(input.shape === 'peaks' ? ['busy', 'syncopated'] : ['classic', 'simple']), length: beat ? 'beat' : 'bar', into: s.slot, crash: s.crash ?? false }));
    }
    if (enter === 'start' || enter === 'cut') must(`a scene ${s.slot} at bar ${bar + 1}`, ed.insert('scene', at, { slot: s.slot, crash: enter === 'cut' ? (s.crash ?? false) : false }));
    out.push({ slot: s.slot, startBar: bar + 1, bars: s.bars, enter });
    bar += s.bars;
  }

  // Decoration: a fill on the last bar of each phrase inside a section, and (peaks) a
  // one-beat Beat Repeat mid-phrase. Optional: a place the editor refuses is skipped.
  if (input.shape !== 'podcast') {
    const P = phraseFor(L);
    let skipped = 0;
    let start = 0;
    for (let i = 0; i < merged.length; i += 1) {
      const s = merged[i]!;
      const isLast = i === merged.length - 1;
      for (let k = P - 1; k < s.bars - 1; k += P) {
        if (isLast && input.ending === 'smooth') break;
        const r = ed.insert('fill', (start + k) * STEPS_PER_BAR, { style: style(input.shape === 'corporate' ? ['simple', 'classic'] : ['classic', 'busy', 'syncopated', 'simple']), length: 'bar' });
        if (!r.ok) skipped += 1;
      }
      if (input.shape === 'peaks' && (s.slot === 'drop' || s.slot === 'full') && s.bars >= 4) {
        const r = ed.insert('repeat', (start + Math.floor(s.bars / 2) - 1) * STEPS_PER_BAR + 12, { division: pick([8, 16] as const), length: 4 });
        if (!r.ok) skipped += 1;
      }
      start += s.bars;
    }
    if (skipped) notes.push(`${skipped} optional fill${skipped === 1 ? '' : 's'} or repeat${skipped === 1 ? ' was' : 's were'} left out where the editor's rules refused ${skipped === 1 ? 'it' : 'them'}.`);
  }
  return { arrangement: ed.working!, notes, sections: out };
}

export const ALL_SLOTS: readonly SceneSlot[] = SCENE_SLOTS;
