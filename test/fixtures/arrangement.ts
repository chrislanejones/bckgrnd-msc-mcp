// A small working arrangement for the vendored Warehouse (app contracts/arrangement.json v1).
type Track = { id: string; bpm: number };
export function emptyArrangementFor(track: Track) {
  return {
    format: 'bckgrnd-msc/arrangement' as const, version: 1 as const, track: track.id, bpm: track.bpm, stepsPerBar: 16 as const,
    lengthBars: 4, source: null, createdAt: '2026-12-01T00:00:00.000Z',
    events: [
      { id: 'a', kind: 'scene' as const, at: 16, slot: 'sparse' as const, crash: false },
      { id: 'b', kind: 'fill' as const, at: 32, style: 'busy', length: 'bar' as const, into: 'drop' as const, crash: true },
    ],
  };
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function renderOnce(render: any, EngineClass: unknown, project: any, lib: any, arrangement: unknown) {
  const snapshot = { format: 'bckgrnd-msc/snapshot', version: 1, id: 'test', revision: 1, savedAt: '2026-12-01T00:00:00.000Z', renderer: 'project-renderer-1', source: { trackId: lib.track.id, sha256: '' }, project };
  return render(EngineClass, { snapshot, source: lib.track, fillStyles: lib.fillStyles, beatFills: lib.beatFillStyles, arrangement }, { sampleRate: 44100, tail: false });
}
