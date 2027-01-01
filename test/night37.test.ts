// Night 37: the Night 36 fixes, in what only 1.1 has: the stem export and the shared clean-up.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import * as fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { projectFromTrack, snapshotOf } from '../vendor/shared/runtime.js';

// Some USB sticks and network folders refuse any change of permissions.
vi.mock('node:fs', async (original) => ({ ...await original<typeof fs>(), chmodSync: () => { throw Object.assign(new Error('EPERM: operation not permitted, chmod'), { code: 'EPERM' }); } }));
const { renderStemFolder } = await import('../src/stems.js');
const { writeAll } = await import('../src/paths.js');

const dir = mkdtempSync(join(tmpdir(), 'bckgrnd-night37-'));
const voice = fileURLToPath(new URL('./fixtures/speech.wav', import.meta.url));
// Closing a client gives the server two seconds before the signal. Eight seconds of speech can be mixed
// and properly finished in that time on a fast machine; two minutes can't.
const longVoice = join(dir, 'narration.wav');
const project = join(dir, 'song.bckgrnd.json');
const read = (name: string) => JSON.parse(readFileSync(new URL(`../vendor/library/${name}.json`, import.meta.url), 'utf8'));
const summary = read('index').tracks.find((t: { id: string }) => t.id === 'warehouse');
const track = read('warehouse').track;
beforeAll(async () => {
  execFileSync('ffmpeg', ['-v', 'error', '-stream_loop', '-1', '-i', voice, '-t', '120', longVoice]);
  writeFileSync(project, JSON.stringify(await snapshotOf(projectFromTrack(summary), track, 'song', 1)));
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

it('writes stems to a disk that has no permissions to set', async () => {
  const snapshot = await snapshotOf(projectFromTrack(summary), track, 'song', 1);
  const settings = { seconds: 1, startSeconds: 0, fadeInSeconds: 0, fadeOutSeconds: 0, tailSeconds: 0, sampleRate: 44100 as const };
  const r = await renderStemFolder({ source: 'mix', snapshot, track, settings }, join(dir, 'stems'));
  expect(readdirSync(r.output_dir)).toHaveLength(r.stems.length);
});

it('writes at a position, or after what is there', () => {
  const path = join(dir, 'at'), fd = fs.openSync(path, 'w');
  writeAll(fd, Buffer.from('abcd')); writeAll(fd, Buffer.from('ef')); writeAll(fd, Buffer.from('XY'), 1);
  fs.closeSync(fd);
  expect(readFileSync(path, 'utf8')).toBe('aXYdef');
});

it.skipIf(process.platform === 'win32').each([
  ['a stem export', 'bckgrnd_render_stems', (out: string) => ({ project_path: project, seconds: 550, output_dir: join(out, 'long') }), 'out'],
  ['a mastered mix', 'bckgrnd_mix_under_voice', (out: string) => ({ voice_path: longVoice, project_path: project, final_lufs: -16, output_path: join(out, 'mix.wav') }), 'temp'],
])('leaves nothing behind when it is stopped during %s', async (_, name, args, watched) => {
  const folder = mkdtempSync(join(dir, 'quit-')), out = join(folder, 'out'), temp = join(folder, 'temp');
  mkdirSync(out); mkdirSync(temp);
  const client = new Client({ name: 'night37', version: '1' });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL('../dist/index.js', import.meta.url))], stderr: 'ignore', env: { ...process.env as Record<string, string>, TMPDIR: temp } }));
  const work = client.callTool({ name, arguments: args(out) }).catch(() => {});
  await vi.waitFor(() => expect(readdirSync(join(folder, watched)).length).toBeGreaterThan(0), { timeout: 10_000, interval: 5 });
  await client.close(); await work;
  await vi.waitFor(() => expect([...readdirSync(out), ...readdirSync(temp)]).toEqual([]), { timeout: 5000 });
}, 30_000);
