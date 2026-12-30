import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { makeScratch, removeScratch, sweepScratch } from '../src/scratch.js';

// Night 29: a server killed while writing used to leave its hidden folder for good.
let dir: string;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'bckgrnd-scratch-test-')); });
afterEach(() => rmSync(dir, { recursive: true, force: true }));
const hidden = () => readdirSync(dir).filter((n) => n.startsWith('.bckgrnd-'));
const dead = spawnSync(process.execPath, ['-e', '']).pid;

/** A folder as process `pid` would have left it, last touched `minutes` ago. */
function left(pid: number, minutes: number, change = (name: string) => name): string {
  const real = makeScratch(dir);
  removeScratch(real);
  const path = join(dir, change(real.slice(dir.length + 1).replace(`-${process.pid}-`, `-${pid}-`)));
  mkdirSync(path);
  writeFileSync(join(path, '1 Kick.wav'), 'part');
  const then = new Date(Date.now() - minutes * 60_000);
  utimesSync(join(path, '1 Kick.wav'), then, then);
  utimesSync(path, then, then);
  return path;
}

describe('sweeping', () => {
  it('removes what a killed process left, with the next output', () => {
    const old = left(dead, 11);
    const mine = makeScratch(dir);
    expect(existsSync(old)).toBe(false);
    expect(existsSync(mine)).toBe(true);
    removeScratch(mine);
  });

  it('leaves everything it is not sure of', () => {
    const keep = [
      left(dead, 9), // too fresh
      left(process.ppid, 60), // its process is running
      left(dead, 60, (n) => n.replace(/^\.bckgrnd-.{8}/, '.bckgrnd-00000000')), // another machine
      left(dead, 60, () => '.bckgrnd-abc123'), // made before Night 29: whose, it can't say
      left(dead, 60, () => 'my songs'),
    ];
    const busy = left(dead, 60);
    writeFileSync(join(busy, '1 Kick.wav'), 'still being written');
    const mine = makeScratch(dir);
    sweepScratch(dir);
    for (const path of [...keep, busy, mine]) expect(existsSync(path), path).toBe(true);
    removeScratch(mine);
  });

  it.skipIf(process.platform === 'win32')('never follows a link', () => {
    const target = join(dir, 'music'); mkdirSync(target); writeFileSync(join(target, 'keep.wav'), 'x');
    const name = left(dead, 60); rmSync(name, { recursive: true });
    symlinkSync(target, name);
    sweepScratch(dir, Date.now() + 3_600_000);
    expect(existsSync(join(target, 'keep.wav'))).toBe(true);
  });

  it('says nothing about a folder that is not there', () => { sweepScratch(join(dir, 'gone')); });
});

describe.skipIf(process.platform === 'win32')('stopping the real server mid-render', () => {
  for (const signal of ['SIGTERM', 'SIGINT'] as const) it(`${signal} leaves nothing behind`, async () => {
    const transport = new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL('../dist/index.js', import.meta.url))], stderr: 'ignore' });
    const client = new Client({ name: 'scratch', version: '1' });
    await client.connect(transport);
    const call = client.callTool({ name: 'bckgrnd_render_track', arguments: { track: 'warehouse', seconds: 3000, output_path: join(dir, 'long.wav') } }).then(() => 'finished', () => 'stopped');
    while (!hidden().length) await new Promise((r) => setTimeout(r, 10));
    process.kill(transport.pid!, signal);
    expect(await call).toBe('stopped');
    expect(readdirSync(dir)).toEqual([]);
    await client.close();
  });

  it('SIGKILL leaves a folder that the next output removes', async () => {
    const child = spawn(process.execPath, ['--input-type=module', '-e', `
      import { makeScratch } from ${JSON.stringify(new URL('../dist/scratch.js', import.meta.url).href)};
      console.log(makeScratch(${JSON.stringify(dir)})); setInterval(() => {}, 1000);`], { stdio: ['ignore', 'pipe', 'inherit'] });
    await new Promise((r) => child.stdout.once('data', r));
    child.kill('SIGKILL');
    await new Promise((r) => child.once('exit', r));
    expect(hidden()).toHaveLength(1);
    sweepScratch(dir);
    expect(hidden()).toHaveLength(1);
    sweepScratch(dir, Date.now() + 11 * 60_000);
    expect(hidden()).toEqual([]);
  });
});
