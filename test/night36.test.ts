// Night 36: what the review of 1.0.0 found. Each case failed on 54f6108.
import { linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import * as fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';

// A USB stick (FAT, exFAT) answers a hard link with EPERM. One folder here behaves like one.
vi.mock('node:fs', async (original) => {
  const real = await original<typeof fs>();
  return { ...real, linkSync: (from: string, to: string) => {
    if (String(to).includes('usb-stick')) throw Object.assign(new Error('EPERM: operation not permitted, link'), { code: 'EPERM' });
    real.linkSync(from, to);
  } };
});
const { atomicOutput, sameFile } = await import('../src/paths.js');

const dir = mkdtempSync(join(tmpdir(), 'bckgrnd-night36-'));
const voice = fileURLToPath(new URL('./fixtures/speech.wav', import.meta.url));
const config = join(dir, 'config');
const connect = async () => {
  const client = new Client({ name: 'night36', version: '1' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL('../dist/index.js', import.meta.url))], stderr: 'ignore',
    env: { ...process.env as Record<string, string>, BCKGRND_MSC_CONFIG_DIR: config, BCKGRND_MSC_OUT_DIR: join(dir, 'out') } }));
  return client;
};
let client: Client;
beforeAll(async () => { client = await connect(); });
afterAll(async () => { await client.close(); rmSync(dir, { recursive: true, force: true }); });
const call = async (name: string, args: Record<string, unknown>) => {
  const r = await client.callTool({ name, arguments: args }, undefined, { timeout: 60_000 });
  return { failed: r.isError === true, text: (r.content as { text: string }[])[0]!.text, data: r.structuredContent as Record<string, unknown> };
};

it('saves on a disk without hard links, and still never replaces a file unasked', async () => {
  const usb = join(dir, 'usb-stick'); mkdirSync(usb);
  const path = join(usb, 'bed.wav');
  await atomicOutput(path, false, async (temporary) => writeFileSync(temporary, 'first'));
  await expect(atomicOutput(path, false, async (temporary) => writeFileSync(temporary, 'second'))).rejects.toThrow('already exists. Pass overwrite: true');
  expect(readFileSync(path, 'utf8')).toBe('first');
  expect(readdirSync(usb)).toEqual(['bed.wav']);
});

it.skipIf(process.platform === 'win32')('leaves nothing behind when the app quits it in the middle of a render', async () => {
  const folder = join(dir, 'quit'); mkdirSync(folder);
  const other = await connect();
  const work = other.callTool({ name: 'bckgrnd_render_track', arguments: { track: 'rain', seconds: 3600, output_path: join(folder, 'long.wav') } }).catch(() => {});
  await vi.waitFor(() => expect(readdirSync(folder)).toHaveLength(1), { timeout: 10_000 });
  await other.close(); await work;
  await vi.waitFor(() => expect(readdirSync(folder)).toEqual([]), { timeout: 5000 });
}, 30_000);

it('refuses to mix over the narration, whatever its path is called', async () => {
  const narration = join(dir, 'narration.wav'), other = join(dir, 'same.wav');
  writeFileSync(narration, readFileSync(voice)); linkSync(narration, other);
  expect(sameFile(narration, other)).toBe(true);
  expect(sameFile(narration, voice)).toBe(false);
  const r = await call('bckgrnd_mix_under_voice', { voice_path: narration, track: 'rain', output_path: other, overwrite: true });
  expect(r.failed).toBe(true); expect(r.text).toContain('Output must differ from input files');
  expect(statSync(other).size).toBe(statSync(voice).size);
});

it("uses a preset's levels with your own music, without its stem settings", async () => {
  await call('bckgrnd_presets', { action: 'save', name: 'calm', settings: { track: 'rain', cut: ['kick'], arrangement: 'evolving', music_db: -18 } });
  const mixed = await call('bckgrnd_mix_under_voice', { voice_path: voice, music_path: voice, preset: 'calm', output_path: join(dir, 'own.wav') });
  expect(mixed.failed, mixed.text).toBe(false);
  expect(mixed.data).toMatchObject({ music_db: -18, arrangement: 'loop', cut: [] });
  const cut = await call('bckgrnd_mix_under_voice', { voice_path: voice, music_path: voice, cut: ['kick'], output_path: join(dir, 'cut.wav') });
  expect(cut.failed).toBe(true); expect(cut.text).toContain('Remove cut');
});

it('says a preset was already migrated, and deletes one it cannot read', async () => {
  expect((await call('bckgrnd_presets', { action: 'migrate', name: 'calm' })).failed).toBe(false);
  expect((await call('bckgrnd_presets', { action: 'migrate', name: 'calm' })).text).toContain('already migrated');
  writeFileSync(join(config, 'presets/bad.json'), '{oops');
  expect((await call('bckgrnd_presets', { action: 'get', name: 'bad' })).text).toContain('can\'t be read');
  expect((await call('bckgrnd_presets', { action: 'delete', name: 'bad' })).failed).toBe(false);
  expect((await call('bckgrnd_presets', { action: 'delete', name: 'bad' })).text).toContain('No preset called');
});

it('takes the longest length it advertises at every tempo that fits, and says why when one does not', async () => {
  const { tracks } = (await call('bckgrnd_list_tracks', {})).data as { tracks: { id: string; bpm: number }[] };
  for (const { id, bpm } of tracks) {
    const r = await call('bckgrnd_create_arrangement', { track: id, length_seconds: 1800, shape: 'podcast' });
    if (1800 * bpm / 240 <= 1024) expect(r.failed, `${id}: ${r.text}`).toBe(false);
    else expect(r.text).toContain('at most 1024');
  }
});
