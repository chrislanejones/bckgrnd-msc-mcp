// The Night 14 bundle can render a working arrangement offline (app ADR-031). No MCP tool
// does yet (Night 15), and the capability flags say so; this checks the vendored engine
// and shared runtime are ready for one: deterministic bytes, an exact length, refusals.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Engine, initSync } from '../vendor/engine/bckgrnd_msc_engine.js';
import { emptyArrangementFor, renderOnce } from './fixtures/arrangement.js';
import { estimateArrangement, projectFromTrack, renderArrangement, validateArrangement } from '../vendor/shared/runtime.js';

initSync({ module: readFileSync(new URL('../vendor/engine/bckgrnd_msc_engine_bg.wasm', import.meta.url)) });
const lib = JSON.parse(readFileSync(new URL('../vendor/library/warehouse.json', import.meta.url), 'utf8'));

describe('the vendored runtime renders an arrangement', () => {
  const arrangement = emptyArrangementFor(lib.track);
  it('validates it', () => {
    expect(validateArrangement(arrangement)).toEqual([]);
  });
  it('renders the same bytes twice, as long as the engine says', async () => {
    const project = projectFromTrack(lib.track);
    const a = await renderOnce(renderArrangement, Engine, project, lib, arrangement);
    const b = await renderOnce(renderArrangement, Engine, project, lib, arrangement);
    const hash = (r: typeof a) => createHash('sha256').update(r.header).update(Buffer.concat(r.chunks)).digest('hex');
    expect(hash(a)).toBe(hash(b));
    expect(a.frames).toBe(a.musicFrames);
    const est = estimateArrangement(arrangement, { sampleRate: 44100, tail: false });
    expect(Math.abs(est.frames - a.frames)).toBeLessThanOrEqual(arrangement.lengthBars * 16);
    expect(a.peak).toBeGreaterThan(0.01);
  }, 60_000);
  it('refuses another track', async () => {
    const project = projectFromTrack(lib.track);
    await expect(renderOnce(renderArrangement, Engine, project, lib, { ...arrangement, track: 'nightbus' })).rejects.toThrow(/load that track/);
  });
});
