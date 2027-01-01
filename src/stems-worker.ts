import { closeSync, ftruncateSync, openSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { parentPort, workerData } from 'node:worker_threads';
import { Engine, initSync } from '../vendor/engine/bckgrnd_msc_engine.js';
import { renderStems, stemFileName, wavHeader, STEM_LANES, type StemRenderInput } from '../vendor/shared/runtime.js';
import { writeAll } from './paths.js';

// One render into a folder the caller made and publishes only if this succeeds. Each
// stem's chunks go straight to its file, the header last, so memory stays flat.
const { input, dir } = workerData as { input: StemRenderInput; dir: string };
const files = STEM_LANES.map((_, lane) => ({ path: join(dir, stemFileName(lane)), fd: -1 }));
const headerBytes = wavHeader(0, input.settings.sampleRate, 24).length;
try {
  initSync({ module: readFileSync(new URL('../vendor/engine/bckgrnd_msc_engine_bg.wasm', import.meta.url)) });
  const at = files.map(() => headerBytes);
  for (const f of files) f.fd = openSync(f.path, 'w');
  // The runtime's engine type is wider than the generated class's d.ts; the app's export worker passes it the same way.
  const { files: stems, ...result } = await renderStems(Engine as never, input, {
    progress: (progress) => parentPort!.postMessage({ progress }),
    restart: () => { files.forEach((f, lane) => { ftruncateSync(f.fd, 0); at[lane] = headerBytes; }); },
    chunk: (lane, pcm) => { writeAll(files[lane]!.fd, pcm, at[lane]); at[lane]! += pcm.length; },
  });
  for (const s of stems) {
    if (at[s.lane] !== s.bytes) throw new Error(`${s.name} came out ${at[s.lane]} bytes, not the ${s.bytes} expected.`);
    writeAll(files[s.lane]!.fd, s.header, 0);
  }
  files.forEach((f, lane) => { closeSync(f.fd); f.fd = -1; if (!stems.some((s) => s.lane === lane)) rmSync(f.path); });
  parentPort!.postMessage({ result: { ...result, stems: stems.map((s) => ({ id: s.id, name: s.name, file: stemFileName(s.lane), bytes: s.bytes, peak: s.peak })) } });
} catch (error) {
  for (const f of files) if (f.fd >= 0) closeSync(f.fd);
  parentPort!.postMessage({ error: (error as Error).message });
}
