import { closeSync, openSync, readFileSync, writeSync } from 'node:fs';
import { parentPort, workerData } from 'node:worker_threads';
import { Engine, initSync } from '../vendor/engine/bckgrnd_msc_engine.js';
import { renderArrangement, wavHeader, type ArrangementRenderInput, type ArrangementRenderSettings } from '../vendor/shared/runtime.js';
import { writeAll } from './paths.js';

// One render, one WASM instance, the noise reset by the runtime: the app's export worker,
// in Node. The chunks go straight to the file (header last), so memory stays constant up
// to the 30-minute limit. The caller publishes the file only when this succeeds.
const { input, settings, path } = workerData as { input: ArrangementRenderInput; settings: ArrangementRenderSettings; path: string };
let fd: number | null = null;
try {
  initSync({ module: readFileSync(new URL('../vendor/engine/bckgrnd_msc_engine_bg.wasm', import.meta.url)) });
  fd = openSync(path, 'w');
  writeSync(fd, new Uint8Array(wavHeader(0, settings.sampleRate).length));
  const sink = fd;
  // The runtime's engine type is wider than the generated class's d.ts; the app's export worker passes it the same way.
  const result = await renderArrangement(Engine as never, input, settings, {
    chunk: (pcm) => { writeAll(sink, pcm); },
    progress: (progress) => parentPort!.postMessage({ progress }),
  });
  writeSync(fd, result.header, 0, result.header.length, 0);
  closeSync(fd);
  fd = null;
  // The header is on disk and the chunks went with it: send back only the numbers.
  const meta: Record<string, unknown> = { ...result };
  delete meta.header;
  delete meta.chunks;
  parentPort!.postMessage({ result: meta });
} catch (error) {
  if (fd !== null) closeSync(fd);
  parentPort!.postMessage({ error: (error as Error).message });
}
