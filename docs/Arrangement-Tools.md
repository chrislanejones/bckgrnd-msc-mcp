# Arrangement tools (proposed for Night 15)

Status: **proposal.** None of these tools exist. `bckgrnd_check_setup` reports
`capabilities.arrangement_rendering` and `capabilities.arrangement_editing` as **false**
until they do; `engine_features.arrangement_version` (1) and
`engine_features.arrangement_offline_render` (true) say only that the vendored bundle
(app `860011d`, Night 14) could support them.

The app's working arrangement (`vendor/contracts/arrangement.json`, app ADR-028) is
the interface an agent would write: scenes, fills (bar or beat, four styles, Fill into),
Rises (2/4/8 bars, optional fill) and Beat Repeats on a 16-step bar grid that never
wraps. The app plays it with a compiled cue program on the engine's clock (ADR-030) and
renders it offline with the same player (ADR-031). The vendored runtime already has
`validateArrangement`, `openArrangementText`, `estimateArrangement`, `compileForRender`,
`renderContext` and `renderArrangement`; `test/arrangement-runtime.test.ts` renders one.

| Tool | Input | Output | Built on |
|---|---|---|---|
| `bckgrnd_create_arrangement` | `track` or `project`, a brief (length in seconds or bars, an energy shape such as "start sparse, build, full after 30 s, smooth ending"), optional `seed` | an arrangement v1, `validate`-clean, with notes on each choice (seconds → bars at the BPM, which slot for which energy) | runtime `validateArrangement`; the grids in the app's `arrangement.ts` |
| `bckgrnd_inspect_arrangement` | `arrangement` | events with bar.beat positions, the scene timeline, length, tempo, estimated duration and WAV size | `estimateArrangement`, the app's `describeArrangementEvent` / `sceneChanges` (to add to the runtime) |
| `bckgrnd_validate_arrangement` | `arrangement`, `project` (optional) | conflicts (two scene changes on one step, a Rise landing past the end, …) and compile refusals (a missing scene, beat fills the track lacks, another track) | `validateArrangement`, `compileForRender` |
| `bckgrnd_edit_arrangement` | `arrangement`, operations (insert, move, remove, set length) | the new document, or the refusal: an edit that adds a conflict is refused whole | the app's `ArrangementEditor` (to add to the runtime) |
| `bckgrnd_render_arrangement` | `project` snapshot or `track`, `arrangement`, `sample_rate` (44100/48000), `tail` (bool) | WAV path, frames, music frames, peak, RMS, notes | `renderArrangement` in a worker, through the job queue |

Rules to keep:

- **Slots, not scenes.** An arrangement names scene slots (full, sparse, build, drop).
  A render must say whose slots it used: the project's, or the track's factory scenes.
- **Flags follow tools.** `arrangement_rendering` turns on with `bckgrnd_render_arrangement`;
  `arrangement_editing` with create or edit. Nothing is advertised before it exists.
- **Exact length.** The music ends on the engine's end onset (within a sample per step
  of `bars × 16 × 15 / BPM`), plus exactly 2 s with `tail`. 30 minutes at most.
- **Repeatable.** The runtime resets the engine's noise first: the same request gives the
  same bytes. Long renders go through the job queue like project renders.
