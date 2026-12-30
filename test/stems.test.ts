import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer } from '../src/server.js';
import { projectFromTrack, snapshotOf } from '../vendor/shared/runtime.js';

// Night 27: the app's stem export as files. The sums are of the files on disk.
type Stem = { id: string; path: string; bytes: number; sha256: string; peak_dbfs: number };
type Result = { isError?: boolean; content: Array<{ text: string }>; structuredContent: { renderer: string; project_id?: string; path: string; output_dir: string; stems: Stem[]; silent: string[]; frames: number; trim_db: number; loudness: { integrated_lufs: number; reached?: boolean } } };
let dir: string, project: string, cut: string, client: Client;
const call = async (name: string, args: Record<string, unknown>, options = {}) => (await client.callTool({ name, arguments: args }, undefined, options)) as unknown as Result;
const good = (r: Result) => { expect(r.isError, r.content[0]!.text).toBeFalsy(); return r.structuredContent; };
const refused = async (args: Record<string, unknown>) => { const r = await call('bckgrnd_render_stems', args); expect(r.isError).toBe(true); return r.content[0]!.text; };

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'bckgrnd-stems-test-'));
  const library = JSON.parse(readFileSync(new URL('../vendor/library/warehouse.json', import.meta.url), 'utf8'));
  const summary = JSON.parse(readFileSync(new URL('../vendor/library/index.json', import.meta.url), 'utf8')).tracks.find((t: { id: string }) => t.id === 'warehouse');
  const save = async (name: string, change: (p: ReturnType<typeof projectFromTrack>) => void) => {
    const p = projectFromTrack(summary); change(p);
    const path = join(dir, `${name}.bckgrnd.json`);
    writeFileSync(path, JSON.stringify(await snapshotOf(p, library.track, name, 1)));
    return path;
  };
  project = await save('plain', () => {});
  cut = await save('cut', (p) => { p.stems.bass.muted = true; });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer().connect(b);
  client = new Client({ name: 'stems', version: '1' });
  await client.connect(a);
});
afterAll(async () => { await client.close(); rmSync(dir, { recursive: true, force: true }); });

/** The furthest the added-up 24-bit stems are from the 16-bit render. */
function distance(stems: Stem[], wav: string) {
  const mix = readFileSync(wav), files = stems.map((s) => readFileSync(s.path));
  const n = (mix.length - 44) / 2;
  let worst = 0;
  for (const f of files) { expect(f.readUInt16LE(34)).toBe(24); expect(f.length).toBe(44 + n * 3); expect(f.readUInt32LE(40)).toBe(n * 3); }
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (const f of files) sum += f.readIntLE(44 + i * 3, 3) / 0x7fffff;
    worst = Math.max(worst, Math.abs(sum - mix.readInt16LE(44 + i * 2) / 32767));
  }
  return worst;
}

describe('bckgrnd_render_stems', { timeout: 60_000 }, () => {
  it('writes files that add up to the project render, the same bytes each time', async () => {
    const range = { project_path: project, seconds: 5, start_seconds: 1, tail_seconds: 1, sample_rate: 44100 };
    const mix = good(await call('bckgrnd_render_project', { ...range, output_path: join(dir, 'mix.wav') }));
    const one = good(await call('bckgrnd_render_stems', { ...range, output_dir: join(dir, 'one') }));
    const two = good(await call('bckgrnd_render_stems', { ...range, output_dir: join(dir, 'two') }));
    expect(one.frames).toBe(mix.frames);
    expect(one.loudness).toEqual(mix.loudness);
    expect(readdirSync(one.output_dir).sort()).toEqual(one.stems.map((s) => s.path.split('/').pop()).sort());
    expect(one.stems[0]!.path).toBe(join(dir, 'one', '1 Kick.wav'));
    // An ordinary folder, not mkdtemp's private one.
    if (process.platform !== 'win32') expect(statSync(one.output_dir).mode & 0o777).toBe(0o777 & ~process.umask());
    expect(distance(one.stems, join(dir, 'mix.wav'))).toBeLessThan(6.2e-4);
    expect(two.stems.map((s) => s.sha256)).toEqual(one.stems.map((s) => s.sha256));
  });

  it('does the same for an arrangement, normalized', async () => {
    const path = join(dir, 'a.json');
    good(await call('bckgrnd_create_arrangement', { track: 'warehouse', shape: 'intro', length_bars: 6, output_path: path }));
    const args = { arrangement_path: path, normalize_lufs: -20 };
    good(await call('bckgrnd_render_arrangement', { ...args, output_path: join(dir, 'arr.wav') }));
    const r = good(await call('bckgrnd_render_stems', { ...args, output_dir: join(dir, 'arr') }));
    expect(r.loudness.integrated_lufs).toBeCloseTo(-20, 1);
    expect(r.loudness.reached).toBe(true);
    expect(distance(r.stems, join(dir, 'arr.wav'))).toBeLessThan(6.2e-4);
  });

  it('names the renderer that made the files, with a project too', async () => {
    const mix = good(await call('bckgrnd_render_stems', { project_path: project, seconds: 1, output_dir: join(dir, 'named') }));
    expect(mix.renderer).toBe('stem-renderer-1+project-renderer-1');
    expect(mix.project_id).toBeTruthy();
    const path = join(dir, 'named.json');
    good(await call('bckgrnd_create_arrangement', { track: 'warehouse', shape: 'intro', length_bars: 4, output_path: path }));
    const args = { arrangement_path: path, project_path: project };
    const one = good(await call('bckgrnd_render_arrangement', { ...args, output_path: join(dir, 'named.wav') }));
    expect(one.renderer).toMatch(/^arrangement-renderer-/);
    expect(one.project_id).toBe(mix.project_id);
    expect(good(await call('bckgrnd_render_stems', { ...args, output_dir: join(dir, 'named-arr') })).renderer).toBe(`stem-renderer-1+${one.renderer}`);
  });

  it('leaves out a silent stem and names it', async () => {
    const r = good(await call('bckgrnd_render_stems', { project_path: cut, seconds: 2, output_dir: join(dir, 'cut') }));
    expect(r.silent).toContain('bass');
    expect(existsSync(join(dir, 'cut', '4 Bass.wav'))).toBe(false);
  });

  it('never writes into a folder that exists, and refuses what it cannot use', async () => {
    mkdirSync(join(dir, 'mine'));
    expect(await refused({ project_path: project, seconds: 1, output_dir: join(dir, 'mine') })).toMatch(/already exists/);
    expect(readdirSync(join(dir, 'mine'))).toEqual([]);
    expect(await refused({ project_path: project, seconds: 1, output_dir: 'stems' })).toMatch(/must be absolute/);
    expect(await refused({ project_path: project, seconds: 1, output_dir: join(dir, 'no', 'stems') })).toMatch(/doesn't exist/);
    expect(await refused({})).toMatch(/Give project_path/);
    expect(await refused({ track: 'warehouse' })).toMatch(/track chooses the scenes/);
    expect(await refused({ project_path: project, tail: true })).toMatch(/Use tail_seconds/);
    expect(await refused({ arrangement_path: join(dir, 'a.json'), seconds: 4 })).toMatch(/renders whole: leave out seconds/);
  });

  it('publishes nothing when cancelled', async () => {
    const stop = new AbortController();
    const running = call('bckgrnd_render_stems', { project_path: project, seconds: 120, output_dir: join(dir, 'stopped') }, { signal: stop.signal, onprogress: () => stop.abort() });
    await expect(running).rejects.toThrow();
    await new Promise((r) => setTimeout(r, 500));
    expect(existsSync(join(dir, 'stopped'))).toBe(false);
    expect(readdirSync(dir).filter((f) => f.startsWith('.bckgrnd-'))).toEqual([]);
  });
});
