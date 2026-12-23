import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const root = process.cwd();
const dir = mkdtempSync(join(tmpdir(), 'bckgrnd package café '));
const client = new Client({ name: 'package-smoke', version: '1' });
try {
  execFileSync('pnpm', ['pack', '--pack-destination', dir], { stdio: 'pipe' });
  const tarball = readdirSync(dir).find((name) => name.endsWith('.tgz'));
  if (!tarball) throw new Error('No package tarball produced');
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ private: true, dependencies: { 'bckgrnd-msc-mcp': `file:${join(dir, tarball)}` } }));
  execFileSync('pnpm', ['install', '--ignore-scripts'], { cwd: dir, stdio: 'pipe' });
  const installed = join(dir, 'node_modules/bckgrnd-msc-mcp');
  // Start outside the repository: the published package must contain every asset.
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [join(installed, 'dist/index.js')], cwd: dir, stderr: 'inherit', env: { PATH: '/usr/bin:/bin', HOME: dir, BCKGRND_MSC_CONFIG_DIR: join(dir, 'settings') } }));
  const { tools } = await client.listTools();
  const expected = ['bckgrnd_list_tracks', 'bckgrnd_render_track', 'bckgrnd_mix_under_voice', 'bckgrnd_preview_tracks', 'bckgrnd_mix_video', 'bckgrnd_presets', 'bckgrnd_check_setup', 'bckgrnd_beat_map', 'bckgrnd_validate_project', 'bckgrnd_render_project',
    'bckgrnd_create_arrangement', 'bckgrnd_validate_arrangement', 'bckgrnd_inspect_arrangement', 'bckgrnd_edit_arrangement', 'bckgrnd_render_arrangement', 'bckgrnd_render_stems'];
  if (tools.length !== expected.length || expected.some((name) => !tools.some((tool) => tool.name === name))) throw new Error('Packaged tool list is incomplete');
  const health = JSON.parse(execFileSync(process.execPath, [join(installed, 'dist/index.js'), '--check'], { cwd: dir, encoding: 'utf8' }));
  if (!health.ok) throw new Error('Packaged setup check failed');
  if (!readFileSync(join(installed, 'skills/background-music/references/hosted.md'), 'utf8').includes('voice_base64')) throw new Error('Packaged skill reference is missing');
  const saved = await client.callTool({ name: 'bckgrnd_presets', arguments: { action: 'save', name: 'package-check', settings: { track: 'rain', ducking: 'subtle', arrangement: 'evolving', final_lufs: -18 } } });
  if (saved.isError) throw new Error('Packaged preset save failed');
  const output = join(dir, 'render.wav');
  const result = await client.callTool({ name: 'bckgrnd_render_track', arguments: { track: 'rain', seconds: 1, output_path: output } });
  if (result.isError || readFileSync(output).toString('ascii', 0, 4) !== 'RIFF') throw new Error('Packaged WASM render failed');
  copyFileSync(resolve(root, 'test/fixtures/speech.wav'), join(dir, 'narration.wav'));
  const project = join(installed, 'vendor/fixtures/release/edited.bckgrnd.json');
  const validated = await client.callTool({ name: 'bckgrnd_validate_project', arguments: { project_path: project } });
  if (validated.isError || validated.structuredContent.project_revision !== 7) throw new Error(`Packaged project validation failed: ${JSON.stringify(validated)}`);
  const projectRender = await client.callTool({ name: 'bckgrnd_render_project', arguments: { project_path: project, seconds: 2, output_path: join(dir, 'project.wav') } });
  if (projectRender.isError || projectRender.structuredContent.frames !== 96000) throw new Error(`Packaged project render failed: ${JSON.stringify(projectRender)}`);
  const projectMix = await client.callTool({ name: 'bckgrnd_mix_under_voice', arguments: { project_path: project, voice_path: join(dir, 'narration.wav'), output_path: join(dir, 'project-mix.wav') } });
  if (projectMix.isError || projectMix.structuredContent.project.project_revision !== 7) throw new Error(`Packaged project narration failed: ${JSON.stringify(projectMix)}`);
  // Night 15B: compose, check, edit and render an arrangement from the installed package.
  const arrPath = join(dir, 'intro.arrangement.json');
  const created = await client.callTool({ name: 'bckgrnd_create_arrangement', arguments: { track: 'warehouse', brief: 'a 10 second product intro', length_seconds: 10, output_path: arrPath } });
  if (created.isError || created.structuredContent.length_bars !== 5) throw new Error(`Packaged arrangement create failed: ${JSON.stringify(created.content)}`);
  const arrValid = await client.callTool({ name: 'bckgrnd_validate_arrangement', arguments: { arrangement_path: arrPath } });
  if (arrValid.isError || !arrValid.structuredContent.valid) throw new Error(`Packaged arrangement validate failed: ${JSON.stringify(arrValid.content)}`);
  const edited = await client.callTool({ name: 'bckgrnd_edit_arrangement', arguments: { arrangement_path: arrPath, operations: [{ op: 'insert', kind: 'repeat', at: { bar: 2, beat: 3 }, division: 16 }], output_path: join(dir, 'intro-edited.json') } });
  if (edited.isError) throw new Error(`Packaged arrangement edit failed: ${JSON.stringify(edited.content)}`);
  const arrRender = await client.callTool({ name: 'bckgrnd_render_arrangement', arguments: { arrangement_path: join(dir, 'intro-edited.json'), sample_rate: 44100, tail: false, output_path: join(dir, 'intro.wav') } });
  if (arrRender.isError || readFileSync(join(dir, 'intro.wav')).toString('ascii', 0, 4) !== 'RIFF' || arrRender.structuredContent.tail_frames !== 0) throw new Error(`Packaged arrangement render failed: ${JSON.stringify(arrRender.content)}`);
  const stems = await client.callTool({ name: 'bckgrnd_render_stems', arguments: { project_path: project, seconds: 2, output_dir: join(dir, 'stems') } });
  if (stems.isError || !stems.structuredContent.stems.length || stems.structuredContent.stems.some((s) => readFileSync(s.path).toString('ascii', 0, 4) !== 'RIFF')) throw new Error(`Packaged stem render failed: ${JSON.stringify(stems.content)}`);
  const mixed = await client.callTool({ name: 'bckgrnd_mix_under_voice', arguments: { voice_path: join(dir, 'narration.wav'), preset: 'package-check', output_path: join(dir, 'mixed.mp3') } });
  if (mixed.isError || !mixed.structuredContent.mastering_target_met) throw new Error(`Packaged mix failed: ${JSON.stringify(mixed.content)}`);
  console.log('Packed package installed outside repo: stdio handshake, sixteen tools, saved-project validation/render/narration, arrangement create/validate/edit/render, stems, CLI health, packaged skill, saved preset, WASM render and mastered ffmpeg mix passed.');
} finally {
  await client.close();
  rmSync(dir, { recursive: true, force: true });
}
