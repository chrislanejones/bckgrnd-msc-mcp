# Parking Lot

Adjacent problems and ideas found during other work. Not scheduled.

## Found 12-07-2026 (Night 15B, arrangement tools)

- **Composition is template-only.** Four shapes and a keyword brief. A brief that asks
  for something the shapes can't say ("drop at 0:42") gets the nearest shape; the agent
  then has to edit. A `markers` argument (seconds → a scene change on the nearest bar)
  would cover it. (tools)
- **Lengths are whole bars.** A 30 s brief at 126 BPM gives 30.476 s. A caller that
  needs an exact duration trims in `bckgrnd_mix_under_voice` or picks a track whose bar
  fits. Partial-bar arrangements would be a contract change in the app. (tools)
- **`bckgrnd_mix_under_voice` can't take an arrangement yet.** Render it, then pass the
  WAV as `music_path`; the music doesn't lengthen to the voice. A direct `arrangement_path`
  argument is the next step. (tools)
- **Arrangement tools aren't hosted.** They write files; a hosted variant would return
  the document inline and the WAV as MP3 like `bckgrnd_render_track`. (hosted)
- **Renders run ~15× real time** (the 5-minute podcast in about 20 s). Fine for 30
  minutes, but it holds the worker; no queue limit is applied beyond MCP's own. (perf)

## Found 11-01-2026 (beat map work)

- **Evolving arrangement phrases drift off the bar lines.** `src/render.ts`
  works out phrase position from the nominal bpm (`16 * 4 * 60 / bpm`), but the
  engine's real bar is a few samples longer (see `src/beats.ts`). Over an hour
  the stem-level transitions slide about 0.25 s past the downbeats. The blends
  are cosine-smoothed over a whole phrase, so it's probably inaudible. Fix: use
  `measureGrid(track).barSamples` for the phrase length.

## Found 11-24-2026 (project v4 resync)

- **A library change makes every saved project unreadable here.** Snapshots name
  their track by content hash of the whole track JSON, `fills` included. Night 9
  adds fill styles to `fills`, so after that sync every project saved before it
  fails with "Source library mismatch". The app opens the same file with a warning
  ("the track has changed in the library... Save to keep it"); the MCP passes no
  `onSourceChanged` to `readSnapshot` and refuses. Options: pass it and report a
  warning (renders never play fills, so base-mix audio may well be unchanged), or
  stay strict and tell users to re-save in the app. Chris's call, before the final
  Night 9 sync.
- **Browser/native leg of parity not run.** `scripts/verify-parity.mjs` compares the
  MCP with the app's built engine and shared renderer in Node. The app's
  `tools/verify-render-parity.mjs` (bundled export worker in Chromium plus the
  installed native app over `NATIVE_CDP`) is the full three-way check for a release.

## Found 11-25-2026 (Night 1 release integration)

- **Sync can drop the variation catalog without an error.** If the app's
  `build` runs before `build:static`, the manifest has no
  `library/variations/` and `sync-engine.mjs` swaps in a bundle without them.
  Happened once tonight; caught in the diff. Fix: have the sync refuse when the
  previous bundle had a path prefix the new one lacks, unless `--allow-removal`.
- **Capability argument checks scan every tool.** A `timeline` argument added to
  an unrelated tool would turn `timeline_rendering` on (ADR-002 pre-mortem).
  Night 2 should scope each predicate to the tool that owns the feature.
- **`compatibility()` builds a second server and reads all 20 track files on
  every `bckgrnd_check_setup` call.** Cheap today; cache it per process if the
  check ever runs in a hot path.
- **The hosted server has no capability report.** `bckgrnd_check_setup` is
  local only. Hosted clients have to read the tool list.
- **Stock-track audio differs from 0.3.1 on all 18 original tracks** (engine
  and library moved from `bd79af5` at Night 6). Byte comparison only; nobody has
  listened to the two side by side.
- **The installed companion skill (`~/.agents/skills/background-music`) is older
  than the repo's.** Reinstall after the release, not before.
- **`docs/Night6-Release.md` describes rc.1 in the present tense.** Fold it into
  the 0.4.0 release record once 0.4.0 ships.

## Package ideas (11-01-2026)

- Publish from GitHub Actions with npm trusted publishing (provenance badge, no local token or 2FA prompt).
- Drop the pinned `@0.3.1` from README and skill install commands so releases don't need doc edits.
- List the server in the official MCP Registry (`server.json` + `mcpName`).
- Article + music in one ask: smart-voice MP3, then `bckgrnd_mix_under_voice`.
- Change track or energy at section breaks in a long narration.
- End on a bar line with a real ending instead of a fade.
- Export the eight stems as separate WAVs for editors.
- Named mastering targets (`youtube`, `spotify`, `apple`).
- Seamless loop export for streams and menus.

## Found 12-01-2026 (Night 14B resync)

- **The variation catalog is a static-build output in the app** (`public/library/variations`,
  gitignored, written by `tools/export-variations.php`). A sync from a plain `pnpm run build`
  drops it from `vendor/`. Generate it first, or have `sync-engine` refuse a bundle without it.
- **No arrangement tool yet** (Night 15): `docs/Arrangement-Tools.md`. `describeArrangementEvent`,
  `sceneChanges` and `ArrangementEditor` need adding to the app's shared runtime first.
