import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { afterAll, describe, expect, it } from 'vitest';
import { loadProject, renderSavedProject, supportedProjectVersion, verifyProjectBundle } from '../src/projects.js';
import { DYNAMICS_PRESETS, SIDECHAIN_PRESETS, migrateProject, originalHarmony, projectFromTrack, withHarmony, type TrackSummary } from '../vendor/shared/runtime.js';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const v3 = here('./fixtures/project-v3.bckgrnd.json');
const v4 = here('./fixtures/project-v4-crash.bckgrnd.json');
const v5 = here('./fixtures/project-v5-harmony.bckgrnd.json');
const v6 = here('./fixtures/project-v6-dynamics.bckgrnd.json');
const v7 = here('./fixtures/project-v7-sidechain.bckgrnd.json');
const v8 = here('./fixtures/project-v8.bckgrnd.json');
const contract = here('../vendor/fixtures/contract/');
const library = JSON.parse(readFileSync(here('../vendor/library/index.json'), 'utf8')) as { tracks: TrackSummary[] };
const temp = mkdtempSync(join(tmpdir(), 'bckgrnd versions '));
const settings = { seconds: 3, startSeconds: 0.25, fadeInSeconds: 0.01, fadeOutSeconds: 0.02, tailSeconds: 0.25, sampleRate: 48000 };
afterAll(() => rmSync(temp, { recursive: true, force: true }));

describe('project versions', () => {
  it('takes the supported version from the vendored contract, and the bundle and runtime agree', () => {
    const current = supportedProjectVersion();
    expect(current).toBe(7);
    expect(verifyProjectBundle().projectVersion).toBe(current);
    expect(projectFromTrack(library.tracks[0]!).version).toBe(current);
  });

  it('reads every vendored contract fixture exactly as the app does', () => {
    const names = readdirSync(contract).filter((f) => f.endsWith('.input.json')).sort();
    expect(names.length).toBeGreaterThan(20);
    for (const file of names) {
      const name = file.replace('.input.json', '');
      const expected = JSON.parse(readFileSync(join(contract, `${name}.expected.json`), 'utf8'));
      let actual: unknown;
      try { actual = migrateProject(JSON.parse(readFileSync(join(contract, file), 'utf8')), (id) => library.tracks.find((t) => t.id === id)); }
      catch (error) { actual = { error: (error as Error).message }; }
      expect(isDeepStrictEqual(JSON.parse(JSON.stringify(actual)), expected), name).toBe(true);
    }
  });

  it('reads a stored v3 snapshot as v7 with every crash off and leaves the file alone', async () => {
    const bytes = readFileSync(v3, 'utf8');
    const loaded = await loadProject(v3);
    expect(loaded.identity).toMatchObject({ schema_version: 7, stored_schema_version: 3, project_revision: 7, warnings: [] });
    expect(loaded.snapshot.project.scenes.slots.map((s) => s.crash)).toEqual([false, false, false, false]);
    expect(readFileSync(v3, 'utf8')).toBe(bytes);
  });

  it('reads a v4 snapshot as v7 and keeps the crash it states', async () => {
    const loaded = await loadProject(v4);
    expect(loaded.identity).toMatchObject({ schema_version: 7, stored_schema_version: 4, project_revision: 8 });
    expect(loaded.snapshot.project.harmony).toBeUndefined();
    expect(loaded.snapshot.project.dynamics).toBeUndefined();
    expect(loaded.snapshot.project.scenes.slots.map((s) => s.crash)).toEqual([false, false, false, true]);
  });

  it('plays no crash: renders never launch a scene, so crash and v3 migration change no bytes', async () => {
    const withCrash = await loadProject(v4);
    const a = join(temp, 'crash.wav'), b = join(temp, 'no-crash.wav'), c = join(temp, 'v3.wav');
    await renderSavedProject(withCrash, settings, a);
    for (const slot of withCrash.snapshot.project.scenes.slots) slot.crash = false;
    await renderSavedProject(withCrash, settings, b);
    await renderSavedProject(await loadProject(v3), settings, c);
    const wav = readFileSync(a);
    expect(wav.length).toBe(44 + Math.round(3.25 * 48000) * 4);
    expect(wav.equals(readFileSync(b))).toBe(true);
    expect(wav.equals(readFileSync(c))).toBe(true);
  });

  it('refuses a v8 snapshot and a bare v8 project by name, before rendering', async () => {
    const message = `Project version 8 is newer than this app understands (${supportedProjectVersion()})`;
    await expect(loadProject(v8)).rejects.toThrow(message);
    const bare = join(temp, 'bare-v8.json');
    writeFileSync(bare, JSON.stringify(JSON.parse(readFileSync(v8, 'utf8')).project));
    await expect(loadProject(bare)).rejects.toThrow(message);
  });

  // Night 16: a v5 project carries the song's harmony, and the moved lanes with it.
  it('reads a v5 snapshot as v7 with its harmony and keeps every moved lane', async () => {
    const file = JSON.parse(readFileSync(v5, 'utf8'));
    const loaded = await loadProject(v5);
    expect(loaded.identity).toMatchObject({ schema_version: 7, stored_schema_version: 5, project_revision: 9, warnings: [] });
    expect(loaded.snapshot.project.harmony).toEqual({ key: 2, scale: 'minor', bars: 4, chords: [1, 4, 6, 5] });
    // v5 -> v7 changes only the version.
    expect(isDeepStrictEqual(JSON.parse(JSON.stringify(loaded.snapshot.project)), { ...file.project, version: 7 })).toBe(true);
  });

  it('makes the same harmony the app makes: withHarmony in the shared runtime', async () => {
    const file = JSON.parse(readFileSync(v5, 'utf8'));
    const track = library.tracks.find((t) => t.id === 'warehouse')!;
    const source = JSON.parse(readFileSync(here('../vendor/library/warehouse.json'), 'utf8')).track;
    const made = withHarmony({ ...projectFromTrack(track), name: file.project.name }, source, file.project.harmony);
    expect(isDeepStrictEqual(JSON.parse(JSON.stringify(made)), { ...file.project, version: 7 })).toBe(true);
    // Back to the track's own harmony: no record and no lane overrides, exactly the factory project.
    const back = withHarmony(made, source, originalHarmony('warehouse')!);
    expect(back.harmony).toBeUndefined();
    expect(back.patterns).toEqual({});
  });

  it('renders a re-harmonised project deterministically, and differently from the original', async () => {
    // Bar 10 or so, where the bass and the pads play.
    const at = { ...settings, startSeconds: 20 };
    const a = join(temp, 'harmony-a.wav'), b = join(temp, 'harmony-b.wav'), c = join(temp, 'original.wav');
    await renderSavedProject(await loadProject(v5), at, a);
    await renderSavedProject(await loadProject(v5), at, b);
    const original = await loadProject(v5);
    original.snapshot.project = withHarmony(original.snapshot.project, JSON.parse(readFileSync(here('../vendor/library/warehouse.json'), 'utf8')).track, null);
    await renderSavedProject(original, at, c);
    expect(readFileSync(a).equals(readFileSync(b))).toBe(true);
    expect(readFileSync(a).equals(readFileSync(c))).toBe(false);
  }, 60_000);

  // Night 23 (1.1): a v6 project may carry the mix bus compressor, project-global.
  it('reads a v6 snapshot with the compressor exactly as written', async () => {
    const file = JSON.parse(readFileSync(v6, 'utf8'));
    const loaded = await loadProject(v6);
    expect(loaded.identity).toMatchObject({ schema_version: 7, stored_schema_version: 6, project_revision: 10, warnings: [] });
    const punch = DYNAMICS_PRESETS.find((p) => p.id === 'punch')!;
    expect(loaded.snapshot.project.dynamics).toEqual({ enabled: true, ...punch.values });
    // v6 -> v7 changes only the version.
    expect(isDeepStrictEqual(JSON.parse(JSON.stringify(loaded.snapshot.project)), { ...file.project, version: 7 })).toBe(true);
  });

  it('renders the compressor deterministically, and off-but-set the same bytes as without it', async () => {
    const at = { ...settings, startSeconds: 20 };
    const on = join(temp, 'comp-on.wav'), again = join(temp, 'comp-again.wav'), off = join(temp, 'comp-off.wav'), none = join(temp, 'comp-none.wav');
    await renderSavedProject(await loadProject(v6), at, on);
    await renderSavedProject(await loadProject(v6), at, again);
    const bypassed = await loadProject(v6);
    bypassed.snapshot.project.dynamics = { ...bypassed.snapshot.project.dynamics!, enabled: false };
    await renderSavedProject(bypassed, at, off);
    const without = await loadProject(v6);
    delete without.snapshot.project.dynamics;
    await renderSavedProject(without, at, none);
    expect(readFileSync(on).equals(readFileSync(again))).toBe(true);
    expect(readFileSync(off).equals(readFileSync(none))).toBe(true);
    expect(readFileSync(on).equals(readFileSync(none))).toBe(false);
  }, 60_000);

  it('refuses a v5 snapshot carrying the compressor, and a malformed one, by name', async () => {
    const carrying = JSON.parse(readFileSync(v5, 'utf8'));
    carrying.project.dynamics = JSON.parse(readFileSync(v6, 'utf8')).project.dynamics;
    const unknown = JSON.parse(readFileSync(v6, 'utf8')); unknown.project.dynamics.autoMakeup = true;
    const range = JSON.parse(readFileSync(v6, 'utf8')); range.project.dynamics.ratio = 40;
    const cases = [
      ['carrying', carrying, /A version 5 project cannot carry dynamics/],
      ['unknown', unknown, /dynamics has an unknown key: autoMakeup/],
      ['range', range, /dynamics ratio must be a number from 1 to 20/],
    ] as const;
    for (const [name, doc, error] of cases) {
      const path = join(temp, `dynamics-${name}.json`); writeFileSync(path, JSON.stringify(doc));
      await expect(loadProject(path), name).rejects.toThrow(error);
    }
  });

  // Night 24 (1.1): a v7 project may carry the kick sidechain, project-global.
  it('reads a v7 snapshot with the sidechain exactly as written', async () => {
    const file = JSON.parse(readFileSync(v7, 'utf8'));
    const loaded = await loadProject(v7);
    expect(loaded.identity).toMatchObject({ schema_version: 7, stored_schema_version: 7, project_revision: 11, warnings: [] });
    const pump = SIDECHAIN_PRESETS.find((p) => p.id === 'deep-pump')!;
    expect(loaded.snapshot.project.sidechain).toEqual({ enabled: true, ...pump.values });
    expect(isDeepStrictEqual(JSON.parse(JSON.stringify(loaded.snapshot.project)), file.project)).toBe(true);
  });

  it('renders the sidechain deterministically at both rates, and off-but-set the same bytes as without it', async () => {
    for (const sampleRate of [44100, 48000]) {
      const at = { ...settings, startSeconds: 20, sampleRate };
      const render = async (name: string, change: (p: Awaited<ReturnType<typeof loadProject>>['snapshot']['project']) => void) => {
        const project = await loadProject(v7);
        change(project.snapshot.project);
        const out = join(temp, `side-${name}-${sampleRate}.wav`);
        await renderSavedProject(project, at, out);
        return readFileSync(out);
      };
      const on = await render('on', () => {}), again = await render('again', () => {});
      const off = await render('off', (p) => { p.sidechain = { ...p.sidechain!, enabled: false }; });
      const none = await render('none', (p) => { delete p.sidechain; });
      expect(on.equals(again)).toBe(true);
      expect(off.equals(none)).toBe(true);
      expect(on.equals(none)).toBe(false);
      expect(on.length).toBe(none.length);
    }
  }, 60_000);

  it('refuses a v6 snapshot carrying the sidechain, and a malformed one, by name', async () => {
    const carrying = JSON.parse(readFileSync(v6, 'utf8'));
    carrying.project.sidechain = JSON.parse(readFileSync(v7, 'utf8')).project.sidechain;
    const unknown = JSON.parse(readFileSync(v7, 'utf8')); unknown.project.sidechain.lookaheadMs = 5;
    const range = JSON.parse(readFileSync(v7, 'utf8')); range.project.sidechain.amountDb = 40;
    const target = JSON.parse(readFileSync(v7, 'utf8')); target.project.sidechain.target = 'drums';
    const cases = [
      ['carrying', carrying, /A version 6 project cannot carry sidechain/],
      ['unknown', unknown, /sidechain has an unknown key: lookaheadMs/],
      ['range', range, /sidechain amountDb must be a number from 0 to 24/],
      ['target', target, /sidechain target/],
    ] as const;
    for (const [name, doc, error] of cases) {
      const path = join(temp, `sidechain-${name}.json`); writeFileSync(path, JSON.stringify(doc));
      await expect(loadProject(path), name).rejects.toThrow(error);
    }
  });

  it('refuses a v4 scene missing crash and a v3 scene carrying one', async () => {
    const missing = JSON.parse(readFileSync(v4, 'utf8')); delete missing.project.scenes.slots[1].crash;
    const carrying = JSON.parse(readFileSync(v3, 'utf8')); carrying.project.scenes.slots[0].crash = true;
    const notBoolean = JSON.parse(readFileSync(v4, 'utf8')); notBoolean.project.scenes.slots[2].crash = 1;
    for (const [name, doc, error] of [['missing', missing, /lacks \["crash"\]/], ['carrying', carrying, /has keys \["crash"\]/], ['not-boolean', notBoolean, /crash must be true or false/]] as const) {
      const path = join(temp, `${name}.json`); writeFileSync(path, JSON.stringify(doc));
      await expect(loadProject(path), name).rejects.toThrow(error);
    }
  });
});
