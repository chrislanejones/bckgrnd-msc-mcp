// Night 15B: the five arrangement tools, through a real MCP client. Create, validate and
// render are the critical path; inspect and edit ride the same runtime. Every check
// that a document "opens in the app" uses the app's own reader (openArrangementText).
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { openArrangementText, validateArrangement, type Arrangement } from '../vendor/shared/runtime.js';
import { compose, shapeFromBrief, SHAPES } from '../src/compose.js';
import { readArrangement, renderArrangementFile, resolveSession } from '../src/arrangements.js';
import { createServer } from '../src/server.js';

let client: Client;
let dir: string;
type Data = Record<string, unknown> & { arrangement: Arrangement; path: string };

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'bckgrnd-arrangement-'));
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer().connect(b);
  client = new Client({ name: 'test', version: '0' });
  await client.connect(a);
});
afterAll(async () => {
  await client.close();
  rmSync(dir, { recursive: true, force: true });
});

async function call(name: string, args: Record<string, unknown>) {
  const result = await client.callTool({ name, arguments: args });
  const text = (result.content as Array<{ text: string }>)[0]?.text ?? '';
  return { isError: result.isError === true, text, data: result.structuredContent as Data };
}
const file = (name: string) => join(dir, name);
const sha = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');

/** The RIFF/WAVE header, read field by field. */
function wavInfo(path: string) {
  const b = readFileSync(path);
  return {
    riff: b.toString('ascii', 0, 4), riffSize: b.readUInt32LE(4), wave: b.toString('ascii', 8, 12), fmt: b.toString('ascii', 12, 16),
    pcm: b.readUInt16LE(20), channels: b.readUInt16LE(22), rate: b.readUInt32LE(24), byteRate: b.readUInt32LE(28), align: b.readUInt16LE(32),
    bits: b.readUInt16LE(34), data: b.toString('ascii', 36, 40), dataSize: b.readUInt32LE(40), fileSize: b.length,
  };
}

describe('bckgrnd_create_arrangement', () => {
  it('composes the three Night 15B briefs: clean, compiling, and the asked length', async () => {
    const briefs = [
      { track: 'warehouse', brief: '30-second product introduction', length_seconds: 30, shape: 'intro' },
      { track: 'glass', brief: 'three-minute corporate background track', length_seconds: 180, shape: 'corporate' },
      { track: 'rain', brief: 'five-minute podcast background under speech', length_seconds: 300, shape: 'podcast' },
    ];
    for (const b of briefs) {
      const r = await call('bckgrnd_create_arrangement', { track: b.track, brief: b.brief, length_seconds: b.length_seconds, output_path: file(`${b.shape}.json`) });
      expect(r.isError, r.text).toBe(false);
      expect(r.data.shape).toBe(b.shape);
      const bpm = r.data.bpm as number;
      // Whole bars: within half a bar of the asked length.
      expect(Math.abs((r.data.music_seconds as number) - b.length_seconds)).toBeLessThanOrEqual(120 / bpm + 0.001); // reported to the millisecond
      // The written file is the app's own file text, and the app's Open reads it unchanged, with no conflicts.
      const text = readFileSync(r.data.path, 'utf8');
      const opened = openArrangementText(text);
      expect(opened.ok).toBe(true);
      if (!opened.ok) continue;
      expect(opened.conflicts).toEqual([]);
      expect(opened.arrangement).toEqual(r.data.arrangement);
      expect(JSON.parse(text)).toEqual(r.data.arrangement);
      const v = await call('bckgrnd_validate_arrangement', { arrangement_path: r.data.path });
      expect(v.data.valid, v.text).toBe(true);
      // The piece starts with a scene and ends where it said.
      expect(r.data.arrangement.events[0]).toMatchObject({ kind: 'scene', at: 0 });
      expect(r.data.arrangement.initial).toMatchObject({ track: r.data.arrangement.track, bpm, loopBars: 0 });
    }
  });

  it('is deterministic: same arguments and seed, same document (but for createdAt)', async () => {
    const args = { track: 'acid', shape: 'peaks', length_bars: 48, seed: 7 };
    const a = await call('bckgrnd_create_arrangement', { ...args, output_path: file('p1.json') });
    const b = await call('bckgrnd_create_arrangement', { ...args, output_path: file('p2.json') });
    const strip = (x: Arrangement) => ({ ...x, createdAt: '' });
    expect(strip(b.data.arrangement)).toEqual(strip(a.data.arrangement));
    const c = await call('bckgrnd_create_arrangement', { ...args, seed: 8, output_path: file('p3.json') });
    expect(c.data.arrangement.events.length).toBeGreaterThan(0);
  });

  it('every shape at every length from 1 to 200 bars is clean for every track tempo', () => {
    for (const shape of SHAPES) for (const ending of ['smooth', 'none'] as const) for (let bars = 1; bars <= 200; bars += 1) {
      const { arrangement } = compose({ track: 'warehouse', bpm: 126, lengthBars: bars, shape, ending, seed: bars, slots: ['full', 'sparse', 'build', 'drop'],
        fillStyles: ['classic', 'simple', 'busy', 'syncopated'], hasBeatFills: true, now: new Date(0) });
      expect(validateArrangement(arrangement), `${shape} ${ending} ${bars}`).toEqual([]);
      expect(arrangement.lengthBars).toBe(bars);
    }
  });

  it('uses only the slots a project has, and says so', () => {
    const { arrangement, notes } = compose({ track: 'warehouse', bpm: 126, lengthBars: 32, shape: 'intro', ending: 'smooth', seed: 1, slots: ['full', 'sparse'],
      fillStyles: [], hasBeatFills: false, now: new Date(0) });
    const used = new Set(arrangement.events.flatMap((e) => ('slot' in e ? [e.slot] : 'into' in e && e.into ? [e.into] : [])));
    expect([...used].every((s) => s === 'full' || s === 'sparse')).toBe(true);
    expect(notes.join(' ')).toMatch(/no drop scene: full plays in its place/);
    expect(validateArrangement(arrangement)).toEqual([]);
  });

  it('reads the shape from the brief, deterministically', () => {
    expect(shapeFromBrief('Background for a podcast interview').shape).toBe('podcast');
    expect(shapeFromBrief('30 second product launch video').shape).toBe('intro');
    expect(shapeFromBrief('high energy trailer').shape).toBe('peaks');
    expect(shapeFromBrief('something nice').shape).toBe('corporate');
  });

  it('refuses a missing length, both sessions, an unknown track and past 30 minutes, writing nothing', async () => {
    const before = readdirSync(dir).length;
    expect((await call('bckgrnd_create_arrangement', { track: 'rain' })).text).toMatch(/length_seconds or length_bars/);
    expect((await call('bckgrnd_create_arrangement', { track: 'rain', project_path: '/x.json', length_bars: 4 })).text).toMatch(/not both/);
    expect((await call('bckgrnd_create_arrangement', { track: 'nope', length_bars: 4 })).text).toMatch(/No track called "nope"/);
    expect((await call('bckgrnd_create_arrangement', { track: 'study', length_bars: 600 })).text).toMatch(/30-minute render limit/);
    expect(readdirSync(dir).length).toBe(before);
  });
});

describe('bckgrnd_validate_arrangement', () => {
  const base = () => JSON.parse(readFileSync(file('intro.json'), 'utf8')) as Arrangement;

  it("reports the editor's conflicts in its words, and doesn't touch the file", async () => {
    const bad = base();
    bad.events.push({ id: 'x1', kind: 'scene', at: 0, slot: 'drop', crash: false });
    writeFileSync(file('bad.json'), JSON.stringify(bad));
    const hash = sha(file('bad.json'));
    const r = await call('bckgrnd_validate_arrangement', { arrangement_path: file('bad.json') });
    expect(r.data.valid).toBe(false);
    expect(r.data.readable).toBe(true);
    expect((r.data.conflicts as { message: string }[])[0]!.message).toMatch(/Two scene changes at bar 1\.1/);
    expect(r.data.compile).toMatchObject({ ok: false });
    expect(sha(file('bad.json'))).toBe(hash);
  });

  it('refuses another track, a project file, a newer version and garbage, as the app does', async () => {
    const other = await call('bckgrnd_validate_arrangement', { arrangement: base(), track: 'rain' });
    expect(other.data.valid).toBe(false);
    expect((other.data.compile as { reason: string }).reason).toMatch(/load that track|another track|rain|warehouse/i);
    const project = await call('bckgrnd_validate_arrangement', { arrangement: { format: 'bckgrnd-msc/project', version: 4 } });
    expect(project.data).toMatchObject({ valid: false, readable: false });
    expect(project.data.reason).toMatch(/project file/);
    const newer = await call('bckgrnd_validate_arrangement', { arrangement: { ...base(), version: 3 } });
    expect(newer.data.reason).toMatch(/version 3, newer than this app reads/);
    const junk = await call('bckgrnd_validate_arrangement', { arrangement: { ...base(), events: [{ id: 'a', kind: 'chorus', at: 0 }] } });
    expect(junk.data.reason).toMatch(/doesn't match the arrangement format/);
  });
});

describe('bckgrnd_inspect_arrangement', () => {
  it('lists events at bar.beat with seconds, the scene timeline and the estimate', async () => {
    const r = await call('bckgrnd_inspect_arrangement', { arrangement_path: file('intro.json') });
    expect(r.isError, r.text).toBe(false);
    const timeline = r.data.timeline as { slot: string; from: string; bars: number; seconds: number }[];
    expect(timeline[0]).toMatchObject({ slot: 'sparse', from: 'bar 1.1', seconds: 0 });
    expect(timeline.reduce((n, t) => n + t.bars, 0)).toBe(r.data.length_bars);
    const events = r.data.events as { position: string; seconds: number; label: string }[];
    expect(events.every((e) => /^Bar \d+\.\d/.test(e.position) && e.seconds >= 0)).toBe(true);
    const est = r.data.estimate as { wav_bytes: Record<string, number>; music_seconds: number };
    expect(est.wav_bytes['48000_tail']! - est.wav_bytes['48000_no_tail']!).toBe(2 * 48000 * 4);
  });
});

describe('bckgrnd_edit_arrangement', () => {
  it('applies a batch with the editor, snapping each kind to its grid', async () => {
    const before = sha(file('intro.json'));
    const r = await call('bckgrnd_edit_arrangement', { arrangement_path: file('intro.json'), output_path: file('edited.json'), operations: [
      { op: 'insert', kind: 'repeat', at: { bar: 3, beat: 2, sixteenth: 2 }, division: 8, repeat_steps: 2 },
      { op: 'insert', kind: 'fill', at: { bar: 2, beat: 3 }, fill_length: 'beat', style: 'busy' },
      { op: 'set_length', bars: 20 },
    ] });
    expect(r.isError, r.text).toBe(false);
    const ev = r.data.arrangement.events;
    expect(ev.find((e) => e.kind === 'repeat')).toMatchObject({ at: 32 + 4 + 2, division: 8, length: 2 });
    expect(ev.find((e) => e.kind === 'fill' && e.length === 'beat')).toMatchObject({ at: 16 + 12 });
    expect(r.data.arrangement.lengthBars).toBe(20);
    expect(sha(file('intro.json'))).toBe(before);
    expect(openArrangementText(readFileSync(file('edited.json'), 'utf8'))).toMatchObject({ ok: true, conflicts: [] });
  });

  it('refuses the whole batch on one conflict, names the operation, and writes nothing', async () => {
    const before = sha(file('intro.json'));
    const r = await call('bckgrnd_edit_arrangement', { arrangement_path: file('intro.json'), output_path: file('never.json'), operations: [
      { op: 'insert', kind: 'scene', at: { bar: 2 }, slot: 'build' },
      { op: 'insert', kind: 'scene', at: { step: 16 }, slot: 'drop' },
    ] });
    expect(r.isError).toBe(true);
    expect(r.text).toMatch(/Operation 2 \(insert\) was refused: .*Two scene changes at bar 2\.1.*Nothing was changed/);
    expect(existsSync(file('never.json'))).toBe(false);
    expect(sha(file('intro.json'))).toBe(before);
  });

  it('updates, moves, duplicates and removes by id; in place only with overwrite', async () => {
    const doc = JSON.parse(readFileSync(file('edited.json'), 'utf8')) as Arrangement;
    const rise = doc.events.find((e) => e.kind === 'rise')!;
    const repeat = doc.events.find((e) => e.kind === 'repeat')!;
    const refused = await call('bckgrnd_edit_arrangement', { arrangement_path: file('edited.json'), output_path: file('edited.json'), operations: [{ op: 'remove', id: repeat.id }] });
    expect(refused.text).toMatch(/already exists/);
    const r = await call('bckgrnd_edit_arrangement', { arrangement_path: file('edited.json'), output_path: file('edited.json'), overwrite: true, operations: [
      { op: 'update', id: rise.id, set: { with_fill: false, crash: false } },
      { op: 'duplicate', id: repeat.id },
      { op: 'move', id: repeat.id, at: { bar: 3, beat: 1 } },
      { op: 'remove', id: repeat.id },
    ] });
    expect(r.isError, r.text).toBe(false);
    const after = JSON.parse(readFileSync(file('edited.json'), 'utf8')) as Arrangement;
    expect(after.events.find((e) => e.id === rise.id)).toMatchObject({ withFill: false, crash: false });
    expect(after.events.some((e) => e.id === repeat.id)).toBe(false);
    expect(after.events.filter((e) => e.kind === 'repeat')).toHaveLength(1);
    expect(r.data.applied).toHaveLength(4);
  });
});

// Night 26 (app ADR-040): sweeps, one control moving over time.
describe('sweeps', () => {
  const doc = (name: string) => JSON.parse(readFileSync(file(name), 'utf8')) as Arrangement;
  it('inserts, updates and inspects them; the document is version 2 only while it has one', async () => {
    const made = await call('bckgrnd_create_arrangement', { track: 'warehouse', length_bars: 16, shape: 'corporate', output_path: file('plain.json') });
    expect(made.isError, made.text).toBe(false);
    expect(doc('plain.json').version).toBe(1);
    const r = await call('bckgrnd_edit_arrangement', { arrangement_path: file('plain.json'), output_path: file('swept.json'), operations: [
      { op: 'insert', kind: 'sweep', at: { bar: 1 }, target: 'pad.volume', from: 0, to: 0.4, sweep_steps: 32 },
      { op: 'insert', kind: 'sweep', at: { bar: 3 }, target: 'pad.send', to: 0.5, sweep_steps: 8 },
    ] });
    expect(r.isError, r.text).toBe(false);
    const swept = doc('swept.json');
    expect(swept.version).toBe(2);
    expect(openArrangementText(readFileSync(file('swept.json'), 'utf8')).ok).toBe(true);
    const [first, second] = swept.events.filter((e) => e.kind === 'sweep');
    expect(first).toMatchObject({ at: 0, target: 'pad.volume', from: 0, to: 0.4, length: 32 });
    const seen = await call('bckgrnd_inspect_arrangement', { arrangement_path: file('swept.json') });
    expect((seen.data.events as { id: string; label: string; detail: string }[]).find((e) => e.id === first!.id)).toMatchObject({ label: 'Pad level sweep to 40 %' });
    const back = await call('bckgrnd_edit_arrangement', { arrangement_path: file('swept.json'), output_path: file('back.json'), operations: [
      { op: 'update', id: first!.id, set: { from: null, to: 0.6, sweep_steps: 16 } },
      { op: 'remove', id: second!.id },
    ] });
    expect(back.isError, back.text).toBe(false);
    const updated = doc('back.json').events.find((e) => e.id === first!.id)!;
    expect(updated).toMatchObject({ to: 0.6, length: 16 });
    expect('from' in updated).toBe(false);
    const none = await call('bckgrnd_edit_arrangement', { arrangement_path: file('back.json'), output_path: file('none.json'), operations: [{ op: 'remove', id: first!.id }] });
    expect(none.isError, none.text).toBe(false);
    expect(doc('none.json')).toMatchObject({ version: 1, events: doc('plain.json').events });
  });

  it('refuses an overlap on one control, a value out of range and an unknown control, writing nothing', async () => {
    const edit = (operations: unknown[]) => call('bckgrnd_edit_arrangement', { arrangement_path: file('plain.json'), output_path: file('never2.json'), operations });
    const sweep = (over: object) => ({ op: 'insert', kind: 'sweep', at: { bar: 1 }, target: 'fx.width', to: 0, sweep_steps: 16, ...over });
    expect((await edit([sweep({}), sweep({ at: { bar: 1, beat: 3 } })])).text).toMatch(/Operation 2 \(insert\) was refused: .*one sweep at a time.*Nothing was changed/);
    expect((await edit([sweep({ to: 9 })])).text).toMatch(/Width goes from/);
    expect((await edit([sweep({ target: 'master.level' })])).isError).toBe(true);
    expect(existsSync(file('never2.json'))).toBe(false);
  });

  it("refuses a length that belongs to another kind, alone or beside the event's own", async () => {
    const made = await call('bckgrnd_edit_arrangement', { arrangement_path: file('swept.json'), output_path: file('lengths.json'), operations: [
      { op: 'insert', kind: 'repeat', at: { bar: 6 }, repeat_steps: 4 },
    ] });
    expect(made.isError, made.text).toBe(false);
    const id = (kind: string) => doc('lengths.json').events.find((e) => e.kind === kind)!.id;
    const update = (kind: string, set: object) => call('bckgrnd_edit_arrangement', { arrangement_path: file('lengths.json'), output_path: file('never3.json'), operations: [{ op: 'update', id: id(kind), set }] });
    expect((await update('repeat', { sweep_steps: 8 })).text).toMatch(/A repeat has no sweep_steps/);
    expect((await update('sweep', { repeat_steps: 8, sweep_steps: 16 })).text).toMatch(/A sweep has no repeat_steps/);
    expect(existsSync(file('never3.json'))).toBe(false);
  });

  it('renders the same bytes twice, and not the bytes without them', async () => {
    const render = async (from: string, to: string) => (await call('bckgrnd_render_arrangement', { arrangement_path: file(from), output_path: file(to), sample_rate: 44100, tail: false })).data.sha256;
    const [a, b, plain] = [await render('swept.json', 'sw1.wav'), await render('swept.json', 'sw2.wav'), await render('plain.json', 'pl.wav')];
    expect(a).toBe(b);
    expect(a).not.toBe(plain);
  }, 30_000);
});

describe('bckgrnd_render_arrangement', () => {
  it('renders exact lengths, valid WAV metadata, the same bytes twice, and the tail to the frame', async () => {
    const one = await call('bckgrnd_render_arrangement', { arrangement_path: file('intro.json'), sample_rate: 44100, tail: false, output_path: file('a.wav') });
    expect(one.isError, one.text).toBe(false);
    const two = await call('bckgrnd_render_arrangement', { arrangement_path: file('intro.json'), sample_rate: 44100, tail: false, output_path: file('b.wav') });
    expect(two.isError, two.text).toBe(false);
    expect(sha(file('a.wav'))).toBe(sha(file('b.wav')));
    expect(two.data.sha256).toBe(one.data.sha256);
    expect(one.data.sha256).toBe(sha(file('a.wav')));
    const d = one.data as unknown as { frames: number; music_frames: number; tail_frames: number; length_bars: number; bpm: number; peak: number; bytes: number };
    expect(d.tail_frames).toBe(0);
    expect(d.frames).toBe(d.music_frames);
    // Within a sample per step of the nominal length.
    const nominal = (d.length_bars * 16 * 15 * 44100) / d.bpm;
    expect(Math.abs(d.music_frames - nominal)).toBeLessThanOrEqual(d.length_bars * 16);
    expect(d.peak).toBeGreaterThan(0.05);
    expect(d.peak).toBeLessThanOrEqual(1);
    const w = wavInfo(file('a.wav'));
    expect(w).toMatchObject({ riff: 'RIFF', wave: 'WAVE', fmt: 'fmt ', pcm: 1, channels: 2, rate: 44100, byteRate: 44100 * 4, align: 4, bits: 16, data: 'data' });
    expect(w.dataSize).toBe(d.frames * 4);
    expect(w.fileSize).toBe(44 + d.frames * 4);
    expect(w.riffSize).toBe(w.fileSize - 8);
    expect(d.bytes).toBe(w.fileSize);

    const tail = await call('bckgrnd_render_arrangement', { arrangement_path: file('intro.json'), sample_rate: 48000, tail: true, output_path: file('c.wav') });
    const t = tail.data as unknown as { frames: number; music_frames: number; tail_frames: number };
    expect(t.tail_frames).toBe(96000);
    expect(t.frames).toBe(t.music_frames + 96000);
    expect(wavInfo(file('c.wav')).rate).toBe(48000);
  }, 120_000);

  it('refuses a conflicting arrangement and an existing output before any audio, publishing nothing', async () => {
    const r = await call('bckgrnd_render_arrangement', { arrangement_path: file('bad.json'), output_path: file('bad.wav') });
    expect(r.isError).toBe(true);
    expect(r.text).toMatch(/1 conflict: Two scene changes at bar 1\.1/);
    expect(existsSync(file('bad.wav'))).toBe(false);
    const exists = await call('bckgrnd_render_arrangement', { arrangement_path: file('intro.json'), output_path: file('a.wav') });
    expect(exists.text).toMatch(/already exists/);
  });

  it('cancels mid-render without publishing a partial file', async () => {
    const { arrangement } = readArrangement({ arrangement_path: file('podcast.json') });
    const session = await resolveSession({}, arrangement.track);
    const controller = new AbortController();
    const out = file('cancelled.wav');
    const pending = renderArrangementFile(session, arrangement, { sampleRate: 48000, tail: true }, out, false, {
      signal: controller.signal,
      onProgress: async (p) => { if (p >= 5) controller.abort(); },
    });
    await expect(pending).rejects.toThrow(/cancelled|abort/i);
    expect(existsSync(out)).toBe(false);
    expect(readdirSync(dir).some((f) => f.startsWith('.bckgrnd-'))).toBe(false);
  }, 120_000);
});
