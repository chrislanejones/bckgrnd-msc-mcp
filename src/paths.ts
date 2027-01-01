/**
 * Where output goes, and the checks that keep a tool call from writing somewhere
 * it shouldn't.
 *
 * An MCP server is started by the client from a working directory nobody chose,
 * so relative paths are refused rather than guessed at.
 */

import { constants, copyFileSync, existsSync, linkSync, mkdirSync, mkdtempSync, renameSync, rmSync, statSync, writeSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, isAbsolute, join, resolve } from 'node:path';
import type { JobOptions } from './jobs.js';

/** Aborts when the server is told to quit, so ffmpeg stops too. */
export const quitting = new AbortController();
const unfinished = new Set<string>();

/** A folder for unfinished work. Take it away with `removeWork`; quitting takes away the rest. */
export function workFolder(prefix: string): string {
  const dir = mkdtempSync(prefix);
  unfinished.add(dir);
  return dir;
}
export function removeWork(dir: string): void {
  rmSync(dir, { recursive: true, force: true });
  unfinished.delete(dir);
}
/** The folder holds finished work now: quitting leaves it alone. */
export function keepWork(dir: string): void { unfinished.delete(dir); }
/** An app quits its MCP servers with a signal, which skips every `finally`. */
export function quit(): void {
  quitting.abort();
  for (const dir of unfinished) try { removeWork(dir); } catch { /* the rest still go */ }
}

/** `writeSync` may write only part when a disk fills up; the next write then says so. */
export function writeAll(fd: number, data: Uint8Array): void {
  for (let done = 0; done < data.length;) done += writeSync(fd, data, done, data.length - done);
}

/** The same file, also through a link or in another letter case where the disk ignores case. */
export function sameFile(a: string, b: string): boolean {
  if (resolve(a) === resolve(b)) return true;
  if (!existsSync(a) || !existsSync(b)) return false;
  const [x, y] = [statSync(a, { bigint: true }), statSync(b, { bigint: true })];
  return x.ino !== 0n && x.dev === y.dev && x.ino === y.ino;
}

/** Put a finished file in place, never over one that is there. */
function publishNew(temporary: string, path: string): void {
  try {
    try { linkSync(temporary, path); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw error;
      // USB sticks (FAT, exFAT) and some network folders have no hard links.
      copyFileSync(temporary, path, constants.COPYFILE_EXCL);
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw new Error(`${path} already exists. Pass overwrite: true to replace it, or pick another output_path.`, { cause: error });
    throw error;
  }
}

/** Build beside the destination, then publish atomically without a check/write race. */
export async function atomicOutput<T>(path: string, overwrite: boolean, work: (temporary: string) => Promise<T>, job: JobOptions = {}): Promise<T> {
  job.signal?.throwIfAborted();
  // A backstop for callers that skip outputProblem: say it plainly, not ENOENT … mkdtemp.
  const folder = missingFolder(path);
  if (folder) throw new Error(folder);
  const dir = workFolder(join(dirname(path), '.bckgrnd-'));
  try {
    const temporary = join(dir, basename(path));
    const result = await work(temporary);
    job.signal?.throwIfAborted();
    if (overwrite) renameSync(temporary, path);
    else publishNew(temporary, path);
    return result;
  } finally { removeWork(dir); }
}

/** The message for an output path whose folder doesn't exist, or null. Never creates it. */
function missingFolder(path: string): string | null {
  const folder = dirname(path);
  return existsSync(folder) ? null : `The folder ${folder} doesn't exist. Create it first, or pick another output_path.`;
}

/** `BCKGRND_MSC_OUT_DIR`, or a folder in the system temp directory. */
export function defaultOutDir(): string {
  const dir = process.env.BCKGRND_MSC_OUT_DIR || join(tmpdir(), 'bckgrnd-msc');
  mkdirSync(dir, { recursive: true });
  return dir;
}

/**
 * Validate an output path and return a message if it can't be used.
 * Returns null when the path is fine.
 */
export function outputProblem(path: string, allowed: readonly string[], overwrite: boolean): string | null {
  if (!isAbsolute(path)) return `output_path must be absolute, got "${path}".`;
  const ext = extname(path).toLowerCase();
  if (!allowed.includes(ext)) return `output_path must end in ${allowed.join(' or ')}, got "${ext || 'no extension'}".`;
  const folder = missingFolder(path);
  if (folder) return folder;
  if (!overwrite && existsSync(path)) return `${path} already exists. Pass overwrite: true to replace it, or pick another output_path.`;
  return null;
}
