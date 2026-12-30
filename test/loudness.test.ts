import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createServer } from '../src/server.js';
import { measureAudio } from '../src/mix.js';
import { projectFromTrack, snapshotOf } from '../vendor/shared/runtime.js';

// Night 25: the app's export normalization on the MCP's own WAV renders. ffmpeg measures
// the files here, so the engine's meter isn't marking its own work.
type Loudness = { integrated_lufs: number; true_peak_dbtp: number; gain_db?: number; before_lufs?: number; reached?: boolean; note?: string | null };
type Result = { isError?: boolean; content: Array<{ text: string }>; structuredContent: { frames: number; loudness: Loudness } };
let dir: string, project: string, client: Client;
const call = async (name: string, args: Record<string, unknown>) => (await client.callTool({ name, arguments: args })) as unknown as Result;
const render = (name: string, args: Record<string, unknown> = {}) =>
  call('bckgrnd_render_project', { project_path: project, seconds: 10, output_path: join(dir, `${name}.wav`), ...args });

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'bckgrnd-loudness-test-'));
  project = join(dir, 'p.bckgrnd.json');
  const library = JSON.parse(readFileSync(new URL('../vendor/library/warehouse.json', import.meta.url), 'utf8'));
  const summary = JSON.parse(readFileSync(new URL('../vendor/library/index.json', import.meta.url), 'utf8')).tracks.find((t: { id: string }) => t.id === 'warehouse');
  writeFileSync(project, JSON.stringify(await snapshotOf(projectFromTrack(summary), library.track, 'loudness', 1)));
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer().connect(b);
  client = new Client({ name: 'loudness', version: '1' });
  await client.connect(a);
});
afterAll(async () => { await client.close(); rmSync(dir, { recursive: true, force: true }); });

async function agrees(name: string, l: Loudness) {
  const file = await measureAudio(join(dir, `${name}.wav`));
  expect(Math.abs(file.output_lufs - l.integrated_lufs)).toBeLessThanOrEqual(0.15);
  expect(Math.abs(file.output_true_peak_dbfs - l.true_peak_dbtp)).toBeLessThanOrEqual(0.35);
}

// Several ten-second renders and an ffmpeg measurement each.
describe('normalize_lufs', { timeout: 30_000 }, () => {
  it('reports the loudness of a render as mixed, with no normalizing fields', async () => {
    const { loudness } = (await render('plain')).structuredContent;
    expect(Object.keys(loudness)).toEqual(['integrated_lufs', 'true_peak_dbtp']);
    await agrees('plain', loudness);
  });

  it('reaches a target a gain can reach, in a file of the same length', async () => {
    const plain = (await render('plain-again')).structuredContent;
    const r = (await render('broadcast', { normalize_lufs: -23 })).structuredContent;
    expect(r.loudness).toMatchObject({ reached: true, note: null, before_lufs: plain.loudness.integrated_lufs });
    expect(r.loudness.integrated_lufs).toBeCloseTo(-23, 1);
    expect(r.frames).toBe(plain.frames);
    await agrees('broadcast', r.loudness);
  });

  it('stops at the true-peak ceiling and says so, rather than limiting', async () => {
    const { loudness } = (await render('loud', { normalize_lufs: -9, normalize_true_peak_dbtp: -2 })).structuredContent;
    expect(loudness.reached).toBe(false);
    expect(loudness.note).toMatch(/ceiling/);
    expect(loudness.true_peak_dbtp).toBeLessThanOrEqual(-1.98);
    await agrees('loud', loudness);
  });

  it('normalizes an arrangement the same way', async () => {
    const made = await call('bckgrnd_create_arrangement', { track: 'warehouse', shape: 'intro', length_bars: 8, output_path: join(dir, 'a.json') });
    expect(made.isError, made.content[0]!.text).toBeFalsy();
    const r = await call('bckgrnd_render_arrangement', { arrangement_path: join(dir, 'a.json'), normalize_lufs: -20, output_path: join(dir, 'arr.wav') });
    expect(r.isError, r.content[0]!.text).toBeFalsy();
    expect(r.structuredContent.loudness.integrated_lufs).toBeCloseTo(-20, 1);
    await agrees('arr', r.structuredContent.loudness);
  });

  it('refuses a ceiling with no target, and a target out of range', async () => {
    expect((await render('x', { normalize_true_peak_dbtp: -1 })).content[0]!.text).toMatch(/Set normalize_lufs/);
    expect((await render('y', { normalize_lufs: -5 })).isError).toBe(true);
  });
});
