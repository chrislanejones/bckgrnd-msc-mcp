/* global window, document, Buffer -- page.evaluate callbacks run in the browser; Buffer is Node's. */
// Night 15B, end to end: the three representative compositions, made by the MCP tools,
// opened, edited and exported by the real app in a browser.
//
//   node scripts/verify-app-roundtrip.mjs [app-url] [--out <dir>]
//
// The app is any served build: the static web build (`node tools/serve-dist.mjs` in the
// app) needs no PHP. For each brief:
//   1. bckgrnd_create_arrangement writes the file; bckgrnd_validate_arrangement passes it;
//      bckgrnd_render_arrangement renders it twice (48 kHz, tail): same bytes, exact
//      length, valid WAV metadata.
//   2. In the app: load the track, open the arrangement drawer, Open the file through its
//      file input. The editor's working document equals the file, with no conflicts, and
//      the drawer shows one marker per event.
//   3. Edit it in the app (nudge a scene, Delete a fill), see it change and stay
//      conflict-free, then Undo back to the file exactly.
//   4. Export → Arrangement → Render arrangement (48 kHz, tail) in the app's export worker;
//      the downloaded WAV is byte-identical to the MCP's.
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const folder = outAt >= 0 ? resolve(args.splice(outAt, 2)[1]) : mkdtempSync(join(tmpdir(), 'bckgrnd-roundtrip-'));
mkdirSync(folder, { recursive: true });
const base = args[0] ?? 'http://127.0.0.1:8090';
const sha = (b) => createHash('sha256').update(b).digest('hex');
const failures = [];
const check = (name, ok, detail) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(name);
};

const { createServer } = await import(pathToFileURL(join(root, 'dist/server.js')).href);
const client = new Client({ name: 'roundtrip', version: '1' });
const [a, b] = InMemoryTransport.createLinkedPair();
await createServer().connect(b);
await client.connect(a);
const call = async (name, args) => {
  const r = await client.callTool({ name, arguments: args });
  if (r.isError) throw new Error(`${name}: ${r.content[0].text}`);
  return r.structuredContent;
};

const briefs = [
  { label: '30-second product introduction', track: 'warehouse', name: 'Warehouse', brief: 'A 30-second product introduction: sparse start, build, big finish', length_seconds: 30 },
  { label: 'three-minute corporate background', track: 'glass', name: 'Glass', brief: 'Three-minute corporate background for an explainer', length_seconds: 180 },
  { label: 'five-minute podcast background', track: 'rain', name: 'Rain', brief: 'Five-minute podcast background under speech', length_seconds: 300 },
];

// Playwright is not a dependency of this package: use the machine's (or set NODE_PATH).
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
const evidence = [];
try {
  for (const brief of briefs) {
    console.log(`\n=== ${brief.label} (${brief.track})`);
    // 1. The MCP side.
    const path = join(folder, `${brief.track}.arrangement.json`);
    const made = await call('bckgrnd_create_arrangement', { track: brief.track, brief: brief.brief, length_seconds: brief.length_seconds, output_path: path, overwrite: true });
    const valid = await call('bckgrnd_validate_arrangement', { arrangement_path: path });
    check('mcp: created and valid', valid.valid === true, `${made.shape}, ${made.length_bars} bars, ${made.music_seconds} s, ${made.arrangement.events.length} events`);
    const r1 = await call('bckgrnd_render_arrangement', { arrangement_path: path, sample_rate: 48000, tail: true, output_path: join(folder, `${brief.track}-1.wav`), overwrite: true });
    const r2 = await call('bckgrnd_render_arrangement', { arrangement_path: path, sample_rate: 48000, tail: true, output_path: join(folder, `${brief.track}-2.wav`), overwrite: true });
    check('mcp: deterministic (two renders, same bytes)', r1.sha256 === r2.sha256 && sha(readFileSync(r1.path)) === r1.sha256, r1.sha256.slice(0, 16));
    const nominal = (made.length_bars * 16 * 15 * 48000) / made.bpm;
    check('mcp: music within a sample per step of the nominal length, tail exactly 2 s',
      Math.abs(r1.music_frames - nominal) <= made.length_bars * 16 && r1.tail_frames === 96000 && r1.frames === r1.music_frames + 96000,
      `${r1.music_frames} vs ${nominal.toFixed(0)} nominal; ${r1.seconds.toFixed(3)} s total`);
    const wav = readFileSync(r1.path);
    const v = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
    check('mcp: WAV metadata (RIFF/WAVE, PCM, 2 ch, 48 kHz, 16-bit, sizes)',
      wav.toString('ascii', 0, 4) === 'RIFF' && wav.toString('ascii', 8, 12) === 'WAVE' && v.getUint16(20, true) === 1 && v.getUint16(22, true) === 2
      && v.getUint32(24, true) === 48000 && v.getUint16(34, true) === 16 && v.getUint32(40, true) === r1.frames * 4 && v.getUint32(4, true) === wav.length - 8,
      `${wav.length} bytes, peak ${r1.peak_dbfs} dBFS`);

    // 2. Open it in the app.
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('article.stem');
    const badge = page.locator('#library .track-badge', { hasText: brief.name }).first();
    if ((await badge.getAttribute('aria-pressed')) !== 'true') await badge.click();
    await page.waitForFunction((n) => [...document.querySelectorAll('#library .track-badge[aria-pressed="true"]')].some((b) => b.textContent.includes(n)), brief.name, { timeout: 30000 });
    const events = page.getByRole('button', { name: 'Take events', exact: true });
    if ((await events.getAttribute('aria-expanded')) !== 'true') await events.click();
    await page.getByRole('button', { name: 'Timeline', exact: true }).click();
    await page.waitForSelector('.arrangement:not([hidden])');
    await page.locator('.arrangement').getByRole('button', { name: 'Start an empty arrangement' }).click();
    const text = readFileSync(path, 'utf8');
    await page.locator('.arrangement input[type="file"]').setInputFiles({ name: `${brief.track}.arrangement.json`, mimeType: 'application/json', buffer: Buffer.from(text) });
    await page.waitForFunction((n) => window.__BCKGRND_ARRANGEMENT__?.()?.working?.events.length === n, made.arrangement.events.length, { timeout: 15000 });
    const opened = await page.evaluate(() => { const ed = window.__BCKGRND_ARRANGEMENT__(); return { working: ed.working, conflicts: ed.conflicts.length, notes: ed.notes }; });
    check('app: Open reads the file unchanged', JSON.stringify(opened.working) === JSON.stringify(JSON.parse(text)), opened.notes.join(' '));
    check('app: no conflicts', opened.conflicts === 0);
    const markers = await page.locator('.arrangement-marker').count();
    check('app: one marker per event in the drawer', markers === made.arrangement.events.length, `${markers} markers`);

    // 3. Edit it in the app, then undo back.
    const scene = made.arrangement.events.find((e) => e.kind === 'scene' && e.at > 0) ?? made.arrangement.events.find((e) => e.kind === 'scene');
    await page.locator(`.arrangement-marker[data-key="${scene.id}"]`).focus();
    await page.keyboard.press('Shift+ArrowRight');
    const nudged = await page.evaluate((id) => { const ed = window.__BCKGRND_ARRANGEMENT__(); return { at: ed.working.events.find((e) => e.id === id)?.at, conflicts: ed.conflicts.length, dirty: ed.dirty }; }, scene.id);
    const fill = made.arrangement.events.find((e) => e.kind === 'fill' && !e.into);
    let removed = true;
    if (fill) {
      await page.locator(`.arrangement-marker[data-key="${fill.id}"]`).focus();
      await page.keyboard.press('Delete');
      removed = await page.evaluate((id) => !window.__BCKGRND_ARRANGEMENT__().working.events.some((e) => e.id === id), fill.id);
    }
    check('app: editable (a bar nudge on a scene, a fill deleted), still conflict-free',
      (nudged.at !== scene.at || nudged.conflicts === 0) && nudged.dirty && removed && (await page.evaluate(() => window.__BCKGRND_ARRANGEMENT__().conflicts.length)) === 0,
      `scene ${scene.id} ${scene.at} → ${nudged.at}${fill ? `, fill ${fill.id} deleted` : ''}`);
    while (await page.evaluate(() => window.__BCKGRND_ARRANGEMENT__().undo()));
    check('app: undo returns exactly to the file', JSON.stringify(await page.evaluate(() => window.__BCKGRND_ARRANGEMENT__().working)) === JSON.stringify(JSON.parse(text)));

    // 4. Export it with the app and compare bytes.
    const dialog = page.locator('dialog.project-dialog');
    await page.getByRole('button', { name: /^Projects ·/ }).click();
    await dialog.waitFor({ state: 'visible' });
    const group = dialog.getByRole('group', { name: 'Export' });
    await group.getByRole('radiogroup', { name: 'Export source' }).getByRole('radio', { name: 'Arrangement' }).click();
    await group.getByRole('radio', { name: '48 kHz' }).click();
    await group.getByRole('checkbox', { name: /Include effect tail/ }).check();
    const download = page.waitForEvent('download', { timeout: 180000 });
    await group.getByRole('button', { name: 'Render arrangement' }).click();
    const file = await download;
    const appWav = readFileSync(await file.path());
    writeFileSync(join(folder, `${brief.track}-app.wav`), appWav);
    check("app: its Arrangement export is byte-identical to the MCP's render", sha(appWav) === r1.sha256, `app ${sha(appWav).slice(0, 16)} · mcp ${r1.sha256.slice(0, 16)}`);
    check('app: no page errors', errors.length === 0, errors.join(' | '));
    evidence.push({ ...brief, shape: made.shape, bars: made.length_bars, bpm: made.bpm, events: made.arrangement.events.length, timeline: made.timeline.map((t) => `${t.from} ${t.slot} ×${t.bars}`),
      seconds: r1.seconds, music_frames: r1.music_frames, nominal_music_frames: nominal, sha256: r1.sha256, app_sha256: sha(appWav), peak_dbfs: r1.peak_dbfs });
    await page.close();
  }
} finally {
  await browser.close();
  await client.close();
}
writeFileSync(join(folder, 'evidence.json'), JSON.stringify(evidence, null, 2));
console.log(`\n${failures.length ? `FAIL: ${failures.length} check(s)` : 'PASS: every check'}. Evidence: ${folder}`);
process.exit(failures.length ? 1 : 0);
