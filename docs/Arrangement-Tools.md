# Arrangement tools

Status: **implemented on Night 15B (12-07-2026)**, synced from bckgrnd-msc `159bacd`.
`bckgrnd_check_setup` reports `capabilities.arrangement_rendering` and
`capabilities.arrangement_editing` as **true** because the tools below are registered.
Local (stdio) server only; the hosted server is unchanged.

A working arrangement (`vendor/contracts/arrangement.json`, app ADR-028) says which scene
slot plays when, and the fills (bar or beat, four styles, Fill into), Rises (2/4/8 bars,
optional fill) and Beat Repeats between them, on a 16-step bar grid that never wraps.
In 1.1 development it can also hold **sweeps**: one control moving over time (version 2, app ADR-040).
The app plays it with a compiled cue program on the engine's clock (app ADR-030) and
renders it offline with the same player (app ADR-033).

**One implementation (app ADR-035).** Every rule comes from the vendored shared runtime,
the same code the app's arrangement drawer and Export run:

| Step | Runtime function |
|---|---|
| Read a file or object (and convert a take v2) | `openArrangementText`, the app's Open |
| Conflicts | `validateArrangement` |
| Insert, move, remove, update, duplicate, set length, snapping | `ArrangementEditor` (exported from the app's `shared.ts` on Night 15B; Rise and repeat inserts added there) |
| Will it play for this session? | `compileForRender` |
| Estimates | `estimateArrangement` |
| Audio | `renderArrangement`, in a worker with its own WASM instance |
| Describing events and scenes | `describeArrangementEvent`, `sceneChanges`, `placeLabel` |

The MCP's own code only resolves inputs, runs the worker, writes files, and (for create)
decides *where* events go.

| Tool | Input | Output |
|---|---|---|
| `bckgrnd_create_arrangement` | `track` or `project_path`; `length_seconds` or `length_bars`; `brief` and/or `shape`; `ending`; `seed`; `output_path` | the arrangement file and document, sections, events, scene timeline, notes |
| `bckgrnd_validate_arrangement` | `arrangement` or `arrangement_path`; optional `track` / `project_path` | `valid`, `readable`, conflicts, compile result, render refusal |
| `bckgrnd_inspect_arrangement` | `arrangement` or `arrangement_path` | events at bar.beat with seconds, scene timeline, WAV estimates, conflicts |
| `bckgrnd_edit_arrangement` | `arrangement` or `arrangement_path`; `operations`; `snap`; `output_path`; `overwrite` | the new file and document, applied operations |
| `bckgrnd_render_arrangement` | `arrangement` or `arrangement_path`; optional `track` / `project_path`; `sample_rate`; `tail`; `output_path` | WAV path, sha256, frames, music/tail frames, peak, RMS, notes, build identity |

Full argument tables are in [Tools](Tools.md).

## Composing (`bckgrnd_create_arrangement`)

Deterministic templates: no clock, no `Math.random`; the same arguments and `seed` give
the same events (`createdAt` is the only field that changes). Each template places
**sections** of scene slots, how each is entered (a cut, a Fill into, a Rise) and fills
at phrase ends (8 bars from 32 bars up, 4 below). Events go in through the editor, so a
template can't write a conflict: a place the editor refuses for an optional fill or
repeat is skipped and counted in `notes`; a refused section change is a bug and fails the
call.

| Shape | For | What it does |
|---|---|---|
| `intro` | product introductions, openers | Sparse opening, a Rise (with its fill, usually) into Drop with a crash, Full after half the body when long, smooth landing on Sparse |
| `corporate` | explainers, presentations, steady beds | A short Sparse intro, a Fill into Full with a crash, then Full (2 phrases) and Build (1 phrase) in turn, a quiet fill at each phrase end |
| `podcast` | speech, interviews, narration | Sparse for three phrases, Build for one, by scene cuts; no fills, so nothing fights the voice |
| `peaks` | trailers, energetic content | Rises into Drops with crashes, Fill into Sparse breakdowns, busy fills, one-beat Beat Repeats |

Without `shape`, the brief's words pick one (podcast, speech, interview → `podcast`;
intro, product, launch → `intro`; energetic, trailer, hype → `peaks`; else `corporate`),
and `notes` says why. Length: `round(seconds × BPM / 240)` bars, at least 1; the exact
music length is reported (a 30 s brief at 126 BPM is 16 bars, 30.476 s). A saved
project's empty scene slots are replaced by the nearest it has, with a note; a project
with none is refused.

The document carries `initial` (the session's tempo, swing and mix, no active scene,
no loop), so it plays and renders the same wherever it is opened.

## Rules kept

- **Slots, not scenes.** A render says whose slots it used (`slots_from`): the saved
  project's, or the track's factory scenes (the default, from the arrangement's track).
- **Flags follow tools.** Both flags are derived from the registered tool list.
- **Exact length.** The music ends on the engine's end onset, within a sample per step of
  `bars × 16 × 15 / BPM` (the step clock rounds up, about 0.01–0.03 % long; app
  PARKING_LOT), plus exactly 2 s with `tail`. 30 minutes of music at most.
- **Repeatable.** The runtime resets the engine's noise; the same request gives the same
  bytes, and the same bytes as the app's Arrangement export.
- **Nothing changes the input.** Validate and inspect are read-only. Edit is all or
  nothing; a refusal writes nothing, names the operation and gives the editor's reason.
  The result goes to a new file unless `output_path` and `overwrite` say otherwise.
- **Refuse before audio.** Render refuses conflicts, compile refusals and over-length
  arrangements before starting the worker. Output is atomic; a cancelled render (MCP
  cancellation or a closed client) publishes nothing.
- **Constant memory.** The worker writes each 64 Ki-frame chunk to the file as it comes
  and the header last, so a 30-minute render holds one chunk, not ~346 MB.

## Verification (Night 15B)

| Check | Result |
|---|---|
| `test/arrangement-tools.test.ts` (create: three briefs, determinism, every shape 1–200 bars, missing slots; validate; inspect; edit; render: exact frames, WAV header, twice the same bytes, tail to the frame, refusals, cancellation) | 15/15 |
| `scripts/verify-parity.mjs`: four compositions × 44.1/48 kHz, app runtime vs MCP tool | 8/8 byte-identical (56/56 with projects) |
| `scripts/verify-app-roundtrip.mjs`: 30 s intro, 3 min corporate, 5 min podcast, made by the MCP and opened, edited, undone and exported by the app in Chromium | all checks pass; app export byte-identical to the MCP's |
| `test:package`: packed install, stdio client, create → validate → edit → render | pass |

Not verified: an arrangement playing on a phone or an installed desktop app (hardware
and installed-app testing, app Nights 17–18), and listening.
