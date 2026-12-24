// Render parity: the MCP's own project path (and, since Night 15B, its arrangement path) (file -> loadProject -> worker render)
// against the app checkout's built engine and shared renderer, for every library
// track at 44.1 and 48 kHz plus the saved-project fixtures. WAVs must be
// byte-identical. Each render gets a fresh worker, so a fresh WASM instance and
// noise stream, the way the browser export worker and the MCP do it.
//
//   pnpm run build && node scripts/verify-parity.mjs [app-dir] [--baseline <vendor-dir>]
//
// --baseline also renders the stock tracks with an older vendored bundle (for
// example a .vendor-previous) to show an engine update left the audio alone.
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const at = args.indexOf('--baseline');
const baseline = at >= 0 ? resolve(args.splice(at, 2)[1]) : undefined;
const app = resolve(args[0] ?? process.env.BCKGRND_MSC_DIR ?? join(root, '../bckgrnd-msc'));
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const settings = { startSeconds: 0.25, seconds: 8, fadeInSeconds: 0.01, fadeOutSeconds: 0.02, tailSeconds: 0.25, sampleRate: 48000 };
const bundles = {
  app: { runtime: join(app, 'public/shared/runtime.js'), engine: join(app, 'public/wasm'), library: join(app, 'public/library') },
  mcp: { runtime: join(root, 'vendor/shared/runtime.js'), engine: join(root, 'vendor/engine'), library: join(root, 'vendor/library') },
  ...(baseline ? { baseline: { runtime: join(baseline, 'shared/runtime.js'), engine: join(baseline, 'engine'), library: join(baseline, 'library') } } : {}),
};
const manifest = JSON.parse(readFileSync(join(app, 'public/build-manifest.json'), 'utf8'));
const stamp = JSON.parse(readFileSync(join(root, 'vendor/SOURCE.json'), 'utf8'));
const { loadProject, renderSavedProject } = await import(pathToFileURL(join(root, 'dist/projects.js')).href);

// Render one stock track (factory project) or one saved file in a fresh worker.
const worker = `
const { workerData, parentPort } = require('node:worker_threads');
const { readFileSync } = require('node:fs');
(async () => {
  const { bundle, track, file, settings } = workerData;
  const rt = await import(bundle.runtime);
  const { Engine, initSync } = await import(bundle.engineJs);
  initSync({ module: readFileSync(bundle.wasm) });
  const index = JSON.parse(readFileSync(bundle.library + '/index.json', 'utf8'));
  const src = async (id) => JSON.parse(readFileSync(bundle.library + '/' + id + '.json', 'utf8')).track;
  let snapshot, source;
  if (file) { snapshot = await rt.readSnapshot(JSON.parse(readFileSync(file, 'utf8')), index.tracks, src); source = await src(snapshot.project.trackId); }
  else { source = await src(track); snapshot = await rt.snapshotOf(rt.projectFromTrack(index.tracks.find((t) => t.id === track)), source, 'parity', 1); }
  const r = await rt.renderProject(Engine, snapshot, source, settings);
  parentPort.postMessage({ wav: r.wav, frames: r.frames, peak: r.peak, version: snapshot.project.version });
})().catch((e) => parentPort.postMessage({ error: e.message }));`;
function renderIn(name, job) {
  const b = bundles[name];
  const bundle = { runtime: pathToFileURL(b.runtime).href, engineJs: pathToFileURL(join(b.engine, 'bckgrnd_msc_engine.js')).href, wasm: join(b.engine, 'bckgrnd_msc_engine_bg.wasm'), library: b.library };
  return new Promise((ok, fail) => {
    const w = new Worker(worker, { eval: true, workerData: { bundle, ...job } });
    w.once('message', (m) => {
      void w.terminate();
      if (m.error) fail(new Error(`${name}: ${m.error}`));
      else ok({ sha256: sha(m.wav), frames: m.frames, peak: m.peak, version: m.version });
    });
    w.once('error', fail);
  });
}
const folder = mkdtempSync(join(tmpdir(), 'bckgrnd-mcp-parity-'));
// The MCP leg goes through its real entry point: a saved file on disk.
async function renderMcp(job) {
  let file = job.file;
  if (!file) {
    const rt = await import(pathToFileURL(bundles.mcp.runtime).href);
    const index = JSON.parse(readFileSync(join(bundles.mcp.library, 'index.json'), 'utf8'));
    const source = JSON.parse(readFileSync(join(bundles.mcp.library, `${job.track}.json`), 'utf8')).track;
    file = join(folder, `${job.track}.bckgrnd.json`);
    writeFileSync(file, JSON.stringify(await rt.snapshotOf(rt.projectFromTrack(index.tracks.find((t) => t.id === job.track)), source, 'parity', 1)));
  }
  const project = await loadProject(file);
  const out = join(folder, `${job.track ?? 'file'}-${job.settings.sampleRate}-${Math.random().toString(36).slice(2)}.wav`);
  const r = await renderSavedProject(project, job.settings, out);
  return { sha256: sha(readFileSync(out)), frames: r.frames, peak: r.peak, version: project.identity.schema_version, stored: project.identity.stored_schema_version };
}

const tracks = JSON.parse(readFileSync(join(bundles.app.library, 'index.json'), 'utf8')).tracks.map((t) => t.id);
const files = ['test/fixtures/project-v3.bckgrnd.json', 'test/fixtures/project-v4-crash.bckgrnd.json', 'test/fixtures/project-v5-harmony.bckgrnd.json', 'test/fixtures/project-v6-dynamics.bckgrnd.json', 'test/fixtures/project-v7-sidechain.bckgrnd.json', 'vendor/fixtures/release/edited.bckgrnd.json', 'vendor/fixtures/release/silent.bckgrnd.json'];
const rows = [];
let failed = 0;
for (const sampleRate of [44100, 48000]) {
  const s = { ...settings, sampleRate };
  // Night 25: normalized exports too, one reaching its target and one held at the ceiling.
  const normalized = [-23, -9].map((targetLufs) => ({ track: 'warehouse', label: `warehouse to ${targetLufs} LUFS`, normalize: { targetLufs, truePeakDbtp: -1 } }));
  for (const { normalize, ...job } of [...tracks.map((track) => ({ track })), ...files.map((f) => ({ file: join(root, f), label: f })), ...normalized]) {
    const full = { ...job, settings: { ...s, ...(normalize ? { normalize } : {}) } };
    const results = { app: await renderIn('app', full), mcp: await renderMcp(full) };
    if (baseline && job.track && !normalize) results.baseline = await renderIn('baseline', full);
    const ref = results.app;
    const same = Object.values(results).every((r) => r.sha256 === ref.sha256 && r.frames === ref.frames);
    const audible = job.label?.includes('silent') ? ref.peak === 0 : ref.peak > 0.01;
    if (!same || !audible) failed++;
    rows.push({ item: job.label ?? job.track, rate: sampleRate, frames: ref.frames, peak: Number(ref.peak.toFixed(4)), sha256: ref.sha256, identical: same, ...Object.fromEntries(Object.entries(results).map(([k, r]) => [k, r.sha256.slice(0, 12)])) });
    console.log(`${same && audible ? 'ok  ' : 'FAIL'}  ${String(sampleRate).padEnd(5)}  ${(job.label ?? job.track).padEnd(46)} ${ref.frames} frames  peak ${ref.peak.toFixed(3)}  ${Object.entries(results).map(([k, r]) => `${k}=${r.sha256.slice(0, 12)}`).join(' ')}`);
  }
}

// Night 15B: arrangements. Documents made by bckgrnd_create_arrangement (through a real
// MCP client), rendered by the app's built runtime and engine in a fresh worker (the
// export worker's path) and by bckgrnd_render_arrangement's own path. Byte-identical.
const arrangementWorker = `
const { workerData, parentPort } = require('node:worker_threads');
const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
(async () => {
  const { bundle, arrangement, settings } = workerData;
  const rt = await import(bundle.runtime);
  const { Engine, initSync } = await import(bundle.engineJs);
  initSync({ module: readFileSync(bundle.wasm) });
  const lib = JSON.parse(readFileSync(bundle.library + '/' + arrangement.track + '.json', 'utf8'));
  const snapshot = await rt.snapshotOf(rt.projectFromTrack(lib.track), lib.track, 'parity', 1);
  const r = await rt.renderArrangement(Engine, { snapshot, source: lib.track, fillStyles: lib.fillStyles, beatFills: lib.beatFillStyles, arrangement }, settings);
  const h = createHash('sha256').update(r.header);
  for (const c of r.chunks) h.update(c);
  parentPort.postMessage({ sha256: h.digest('hex'), frames: r.frames, peak: r.peak });
})().catch((e) => parentPort.postMessage({ error: e.message }));`;
function renderArrangementIn(name, arrangement, settings) {
  const b = bundles[name];
  const bundle = { runtime: pathToFileURL(b.runtime).href, engineJs: pathToFileURL(join(b.engine, 'bckgrnd_msc_engine.js')).href, wasm: join(b.engine, 'bckgrnd_msc_engine_bg.wasm'), library: b.library };
  return new Promise((ok, fail) => {
    const w = new Worker(arrangementWorker, { eval: true, workerData: { bundle, arrangement, settings } });
    w.once('message', (m) => { void w.terminate(); if (m.error) fail(new Error(`${name}: ${m.error}`)); else ok(m); });
    w.once('error', fail);
  });
}
const { Client } = await import('@modelcontextprotocol/sdk/client/index.js');
const { InMemoryTransport } = await import('@modelcontextprotocol/sdk/inMemory.js');
const { createServer } = await import(pathToFileURL(join(root, 'dist/server.js')).href);
const mcpClient = new Client({ name: 'parity', version: '1' });
{
  const [a, b] = InMemoryTransport.createLinkedPair();
  await createServer().connect(b);
  await mcpClient.connect(a);
}
const arrangementJobs = [
  { track: 'warehouse', shape: 'intro', length_bars: 16 },
  { track: 'glass', shape: 'corporate', length_bars: 40 },
  { track: 'rain', shape: 'podcast', length_bars: 32 },
  { track: 'acid', shape: 'peaks', length_bars: 40, seed: 3 },
  { track: 'tape', shape: 'intro', length_bars: 8, normalize_lufs: -16 },
  // Night 26: two sweeps at once, through bckgrnd_edit_arrangement.
  { track: 'warehouse', shape: 'corporate', length_bars: 16, seed: 2, sweeps: [
    { op: 'insert', kind: 'sweep', at: { bar: 1 }, target: 'pad.volume', from: 0, to: 0.6, sweep_steps: 64 },
    { op: 'insert', kind: 'sweep', at: { bar: 1, beat: 3 }, target: 'fx.reverbDecay', to: 1.5, sweep_steps: 40 },
  ] },
];
for (const { normalize_lufs, sweeps, ...job } of arrangementJobs) {
  const path = join(folder, `${job.track}-${job.shape}.arrangement.json`);
  const made = await mcpClient.callTool({ name: 'bckgrnd_create_arrangement', arguments: { ...job, output_path: path } });
  if (made.isError) throw new Error(made.content[0].text);
  if (sweeps) {
    const edited = await mcpClient.callTool({ name: 'bckgrnd_edit_arrangement', arguments: { arrangement_path: path, output_path: path, overwrite: true, operations: sweeps } });
    if (edited.isError) throw new Error(edited.content[0].text);
  }
  const arrangement = JSON.parse(readFileSync(path, 'utf8'));
  for (const sampleRate of [44100, 48000]) {
    const settings = { sampleRate, tail: true, ...(normalize_lufs ? { normalize: { targetLufs: normalize_lufs, truePeakDbtp: -1 } } : {}) };
    const out = join(folder, `${job.track}-${job.shape}-${sampleRate}.wav`);
    const mcp = await mcpClient.callTool({ name: 'bckgrnd_render_arrangement', arguments: { arrangement_path: path, sample_rate: sampleRate, tail: true, output_path: out, ...(normalize_lufs ? { normalize_lufs } : {}) } });
    if (mcp.isError) throw new Error(mcp.content[0].text);
    const results = { app: await renderArrangementIn('app', arrangement, settings), mcp: { sha256: sha(readFileSync(out)), frames: mcp.structuredContent.frames, peak: mcp.structuredContent.peak } };
    // The bundle before this one plays it the same, unless it uses something newer.
    if (baseline && !normalize_lufs && !sweeps) results.baseline = await renderArrangementIn('baseline', arrangement, settings);
    const ref = results.app;
    const same = Object.values(results).every((r) => r.sha256 === ref.sha256 && r.frames === ref.frames);
    if (!same || !(ref.peak > 0.01)) failed++;
    const item = `arrangement ${job.track} ${job.shape} ${job.length_bars} bars${normalize_lufs ? ` to ${normalize_lufs}` : ''}${sweeps ? ' + sweeps' : ''}`;
    rows.push({ item, rate: sampleRate, frames: ref.frames, peak: Number(ref.peak.toFixed(4)), sha256: ref.sha256, identical: same, ...Object.fromEntries(Object.entries(results).map(([k, r]) => [k, r.sha256.slice(0, 12)])) });
    console.log(`${same ? 'ok  ' : 'FAIL'}  ${String(sampleRate).padEnd(5)}  ${item.padEnd(46)} ${ref.frames} frames  peak ${ref.peak.toFixed(3)}  ${Object.entries(results).map(([k, r]) => `${k}=${r.sha256.slice(0, 12)}`).join(' ')}`);
  }
}

// Night 27: stems. The app's runtime and engine against bckgrnd_render_stems' files: a
// project with everything on, and the arrangement with sweeps, normalized. One hash over
// every file's name and bytes.
const stemWorker = `
const { workerData, parentPort } = require('node:worker_threads');
const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
(async () => {
  const { bundle, file, arrangement, settings } = workerData;
  const rt = await import(bundle.runtime);
  const { Engine, initSync } = await import(bundle.engineJs);
  initSync({ module: readFileSync(bundle.wasm) });
  const read = (id) => JSON.parse(readFileSync(bundle.library + '/' + id + '.json', 'utf8'));
  let input;
  if (arrangement) {
    const lib = read(arrangement.track);
    const snapshot = await rt.snapshotOf(rt.projectFromTrack(lib.track), lib.track, 'parity', 1);
    input = { source: 'arrangement', input: { snapshot, source: lib.track, fillStyles: lib.fillStyles, beatFills: lib.beatFillStyles, arrangement }, settings };
  } else {
    let track;
    const snapshot = await rt.readSnapshot(JSON.parse(readFileSync(file, 'utf8')), read('index').tracks, async (id) => (track = read(id).track));
    input = { source: 'mix', snapshot, track, settings };
  }
  let parts = rt.STEM_LANES.map(() => []);
  const r = await rt.renderStems(Engine, input, { chunk: (lane, pcm) => parts[lane].push(pcm), restart: () => { parts = rt.STEM_LANES.map(() => []); } });
  const h = createHash('sha256');
  for (const f of r.files) { h.update(f.id).update(f.header); for (const c of parts[f.lane]) h.update(c); }
  parentPort.postMessage({ sha256: h.digest('hex'), frames: r.frames, peak: Math.max(...r.files.map((f) => f.peak)), stems: r.files.length });
})().catch((e) => parentPort.postMessage({ error: e.message }));`;
function renderStemsIn(name, job) {
  const b = bundles[name];
  const bundle = { runtime: pathToFileURL(b.runtime).href, engineJs: pathToFileURL(join(b.engine, 'bckgrnd_msc_engine.js')).href, wasm: join(b.engine, 'bckgrnd_msc_engine_bg.wasm'), library: b.library };
  return new Promise((ok, fail) => {
    const w = new Worker(stemWorker, { eval: true, workerData: { bundle, ...job } });
    w.once('message', (m) => { void w.terminate(); if (m.error) fail(new Error(`${name}: ${m.error}`)); else ok(m); });
    w.once('error', fail);
  });
}
const sweptPath = join(folder, 'warehouse-corporate.arrangement.json');
const stemJobs = [
  { item: 'stems project-v7-sidechain', file: join(root, 'test/fixtures/project-v7-sidechain.bckgrnd.json') },
  { item: 'stems arrangement warehouse + sweeps to -16', arrangement: JSON.parse(readFileSync(sweptPath, 'utf8')), normalize: { targetLufs: -16, truePeakDbtp: -1 } },
];
for (const { item, file, arrangement, normalize } of stemJobs) {
  for (const sampleRate of [44100, 48000]) {
    const mix = { startSeconds: 0, seconds: 10, fadeInSeconds: 0, fadeOutSeconds: 0.02, tailSeconds: 1, sampleRate };
    const app = await renderStemsIn('app', { file, arrangement, settings: arrangement ? { sampleRate, tail: true, normalize } : mix });
    const out = join(folder, `stems-${arrangement ? 'arrangement' : 'project'}-${sampleRate}`);
    const r = await mcpClient.callTool({ name: 'bckgrnd_render_stems', arguments: { sample_rate: sampleRate, output_dir: out,
      ...(arrangement ? { arrangement_path: sweptPath, normalize_lufs: normalize.targetLufs } : { project_path: file, seconds: mix.seconds, tail_seconds: mix.tailSeconds }) } });
    if (r.isError) throw new Error(r.content[0].text);
    const h = createHash('sha256');
    for (const s of r.structuredContent.stems) h.update(s.id).update(readFileSync(s.path));
    const mcp = { sha256: h.digest('hex'), frames: r.structuredContent.frames };
    const same = app.sha256 === mcp.sha256 && app.frames === mcp.frames;
    if (!same || !(app.peak > 0.01) || app.stems < 5) failed++;
    rows.push({ item, rate: sampleRate, frames: app.frames, peak: Number(app.peak.toFixed(4)), sha256: app.sha256, identical: same, app: app.sha256.slice(0, 12), mcp: mcp.sha256.slice(0, 12) });
    console.log(`${same ? 'ok  ' : 'FAIL'}  ${String(sampleRate).padEnd(5)}  ${item.padEnd(46)} ${app.frames} frames  ${app.stems} stems  app=${app.sha256.slice(0, 12)} mcp=${mcp.sha256.slice(0, 12)}`);
  }
}
await mcpClient.close();

const evidence = { app: { dir: app, commit: manifest.appCommit, buildId: manifest.buildId, engine: manifest.engine['bckgrnd_msc_engine_bg.wasm'] }, mcp: { commit: stamp.commit, buildId: stamp.buildId, engine: stamp.files['engine/bckgrnd_msc_engine_bg.wasm'] }, baseline, settings, rows };
writeFileSync(join(folder, 'evidence.json'), JSON.stringify(evidence, null, 2));
console.log(`${failed ? 'FAIL' : 'PASS'}: ${rows.length - failed}/${rows.length} byte-identical (app ${manifest.appCommit.slice(0, 7)} build ${manifest.buildId.slice(0, 8)}, MCP bundle ${stamp.commit.slice(0, 7)} build ${stamp.buildId.slice(0, 8)}${baseline ? `, baseline ${baseline}` : ''}). Evidence: ${folder}`);
process.exit(failed ? 1 : 0);
