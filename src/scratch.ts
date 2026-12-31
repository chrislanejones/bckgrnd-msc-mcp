/**
 * The hidden folder an output is built in, beside where it will go (`.bckgrnd-…`), so that
 * publishing it is a rename. It goes when the job ends, however the job ends; if the
 * process is told to stop, on the way out; and if the process was killed outright, the next
 * time a tool writes to that folder.
 */

import { createHash } from 'node:crypto';
import { lstatSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { hostname } from 'node:os';
import { join } from 'node:path';

/** Aborts when the server is told to stop, so ffmpeg stops too. */
export const quitting = new AbortController();
const active = new Set<string>();
// Whose folder it is. The machine is part of it: a shared drive holds other machines' work,
// and their process numbers mean nothing here.
const machine = createHash('sha256').update(hostname()).digest('hex').slice(0, 8);
const OURS = new RegExp(`^\\.bckgrnd-${machine}-(\\d+)-[A-Za-z0-9]{6}$`);
/** Untouched this long, too: containers can share a drive, a host name and process numbers. */
const QUIET_MS = 10 * 60_000;

function running(pid: number): boolean {
  if (pid === process.pid) return false; // ours are in `active`: this one is an earlier process's
  try { process.kill(pid, 0); return true; } catch (e) { return (e as NodeJS.ErrnoException).code !== 'ESRCH'; }
}

/** When anything in the folder last changed. A long render keeps writing to its files. */
function lastTouched(dir: string): number {
  return Math.max(lstatSync(dir).mtimeMs, ...readdirSync(dir).map((name) => lstatSync(join(dir, name)).mtimeMs));
}

/** Remove what a killed process left in `parent`. Only folders this program made on this
 * machine, whose process is gone and which nothing has touched for a while. */
export function sweepScratch(parent: string, now = Date.now()): void {
  let entries;
  try { entries = readdirSync(parent, { withFileTypes: true }); } catch { return; }
  for (const entry of entries) {
    const pid = entry.isDirectory() && OURS.exec(entry.name)?.[1];
    const dir = join(parent, entry.name);
    if (!pid || active.has(dir)) continue;
    // Tidying up never fails the job that happened to come next.
    try { if (!running(Number(pid)) && now - lastTouched(dir) > QUIET_MS) rmSync(dir, { recursive: true, force: true }); } catch { /* next time */ }
  }
}

/** A folder for unfinished work. Take it away with `removeScratch`; stopping the server takes away the rest. */
export function workFolder(prefix: string): string {
  const dir = mkdtempSync(prefix);
  active.add(dir);
  return dir;
}
/** The folder holds finished work now: stopping the server leaves it alone. */
export function keepWork(dir: string): void { active.delete(dir); }

/** A `workFolder` beside an output. */
export function makeScratch(parent: string): string {
  sweepScratch(parent);
  return workFolder(join(parent, `.bckgrnd-${machine}-${process.pid}-`));
}

export function removeScratch(dir: string): void {
  rmSync(dir, { recursive: true, force: true });
  active.delete(dir);
}

/** For the server's own process: leave nothing behind when the client stops it. */
export function removeScratchOnExit(): void {
  process.on('exit', () => {
    for (const dir of active) try { rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); } catch { /* swept later */ }
  });
  // Without a handler a signal ends the process with no 'exit' event.
  for (const [signal, number] of [['SIGHUP', 1], ['SIGINT', 2], ['SIGTERM', 15]] as const) process.on(signal, () => { quitting.abort(); process.exit(128 + number); });
}
