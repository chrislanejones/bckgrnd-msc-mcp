# Change Summary

## Unreleased: 1.1 development (Night 42, 01-02-2027; documents only)

- A draft of [the 1.1 release record](Release-1.1.md), for when 1.1.0 is built. Nothing in the server changed.
- The README again says the first 1.0 candidate had fifteen tools.

## Unreleased: 1.1 development (Night 39, 01-01-2027; not release-ready until reviewed)

- Synced from bckgrnd-msc `fc506ec` (build `fcef927b`, clean tree), where every 1.1 fix is on one branch. Engine, contracts and
  library are the same bytes. The shared runtime gained one optional argument, which this server doesn't use.
- 1.0.0's final documents are merged in.
- Vitest 145/145; parity 74/74 byte-identical; the packed package passes over stdio with sixteen tools.

## Unreleased: 1.1 development (Night 37, 12-31-2026; not release-ready until reviewed)

Not on npm. 1.0.0 and its [Night 36 fixes](Night36-Review.md) are merged in. The package version is now `1.1.0-dev`, so it
can't be mistaken for 1.0.0.

- Both branches cleaned up after a stopped server, in different ways. There is one clean-up now: stopping the server stops
  ffmpeg and removes every unfinished folder, also those in the system's temporary folder. What a killed server left
  beside an output is still removed by the next output there.
- `bckgrnd_render_stems`, which 1.0 doesn't have, gets the same care. A folder on a disk that refuses permission changes no
  longer loses the finished stems, and a write cut short by a full disk is noticed.
- Synced from bckgrnd-msc `c49fd7b` (build `0161926f`, clean tree). Only `SOURCE.json` changed.
- Sixteen local tools and five hosted, both unchanged. Vitest 145/145; parity 74/74 byte-identical; the
  packed package passes over stdio.

## Unreleased: 1.1 development (Night 29, 12-30-2026; not release-ready until reviewed)

On top of the review fixes below. Not on npm, and not part of the 1.0 candidate.

- Synced with `node scripts/sync-engine.mjs` from bckgrnd-msc `0b98f27` (build `a92db094`, clean
  tree). New engine (`f198af93…`, was `38341d8b…`): the compressor and sidechain work from the first
  sample of a render. **Renders of projects that use either have new bytes, mostly in the first
  73 ms.** All others are byte-identical.
- A server that is stopped while writing removes its hidden `.bckgrnd-` folder on the way out. If it
  is killed outright, the next output to the same place removes it, once its process is gone and it has
  been quiet for ten minutes. Folders left by earlier versions stay; delete them by hand.
- Tests have 30 s each, not 5. Three audio tests could time out on a busy machine.
- Sixteen local tools and five hosted, both unchanged. Vitest 135/135; parity 74/74; the packed
  package passes over stdio.

## Unreleased: 1.1 development (review of Nights 23 to 28, 12-30-2026; not release-ready until reviewed)

Not on npm, and not part of the 1.0 candidate.

- Synced with `pnpm run resync` from bckgrnd-msc `d63e6f5` (build `eb1f7ce7`, clean tree). The engine
  changed (`38341d8b…`): a scene that starts during a sweep, and a sweep that is stopped. The shared
  runtime says why a loudness target was missed, and its types resolve under Node's rules.
- `bckgrnd_render_stems` and `bckgrnd_render_arrangement` name the renderer that made the files. With
  `project_path` they said `project-renderer-1`.
- `bckgrnd_edit_arrangement` refuses a length that belongs to another kind of event.
- Mastering reads loudnorm's own report in both passes.
- Vitest 128/128; parity 74/74 byte-identical; the packed package passes over stdio.

## Unreleased: 1.1 development (Night 28, 12-24-2026; not release-ready until reviewed)

Not on npm, and not part of the 1.0 candidate. Replaces the stacked drafts once reviewed.

- Synced with `pnpm run resync` from bckgrnd-msc `99a6fc0` (build `284a5f0a`, clean tree). The
  engine, contracts and library are byte-identical to Night 27's; only the shared runtime changed
  (a clearer note when a set of stems is turned down).
- `bckgrnd_render_stems` gives its folder ordinary permissions. It came out readable by its owner
  only, so another account or a sync program couldn't open it.
- Sixteen local tools and five hosted, both unchanged. Vitest 125/125; parity 74/74
  byte-identical; the packed package passes over stdio.

## Unreleased: 1.1 development (Night 27, 12-22-2026; not release-ready until reviewed)

Stacked on Night 26 below. Not on npm, and not part of the 1.0 candidate.

- Synced with `node scripts/sync-engine.mjs` from bckgrnd-msc `db86121` (build `19a90ce9`, clean
  tree): stem export in the engine (`b8f4a2db…`, was `e22319ad…`), `contracts/stems.json` and the
  shared stem renderer (ADR-041 in the app, draft). Project version stays 7, arrangements at 2.
- New tool: `bckgrnd_render_stems` ([Tools](Tools.md#bckgrnd_render_stems)), a project or an arrangement
  as one 24-bit WAV per stem, in step and adding up to the mix. Sixteen local tools. The hosted
  server is unchanged at five.
- `bckgrnd_check_setup` reports `stem_rendering`.
- Existing renders are unchanged: byte-identical to Night 26's bundle.
- `verify-parity` compares the app's stems with the tool's files. Vitest 125/125;
  parity 74/74 byte-identical; the packed package passes over stdio.

## Unreleased: 1.1 development (Night 26, 12-22-2026; not release-ready until reviewed)

Stacked on Night 25 below. Not on npm, and not part of the 1.0 candidate.

- Synced with `pnpm run resync` from bckgrnd-msc `b9c6dce` (build `73445b98`, clean tree): sweeps
  in the engine's cue player (`e22319ad…`, was `374c8b2d…`) and arrangement version 2
  (ADR-040 in the app, draft). Project version stays 7.
- `bckgrnd_edit_arrangement` inserts and updates `sweep` events: `target`, `to`, `from`,
  `sweep_steps`. Every arrangement tool reads versions 1 and 2. A document is version 2 only while
  it has a sweep.
- `bckgrnd_create_arrangement` doesn't write sweeps, so its documents still open in app 1.0.
- `verify-parity` now also renders the arrangements in the previous bundle: without sweeps they are
  byte-identical to Night 25.
- Vitest 120/120; parity 70/70 byte-identical; the packed package passes over stdio.

## Unreleased: 1.1 development (Night 25, 12-22-2026; not release-ready until reviewed)

Stacked on Night 24 below. Not on npm, and not part of the 1.0 candidate.

- Synced with `pnpm run resync` from bckgrnd-msc `e26e1fb` (build `0776214c`, clean tree): the
  loudness meter in the engine (`374c8b2d…`, was `0305369a…`), `contracts/loudness.json`, and
  normalization in the shared renderers. Project version stays 7.
- `bckgrnd_render_project` and `bckgrnd_render_arrangement` return `loudness`, and take
  `normalize_lufs` and `normalize_true_peak_dbtp`: one constant gain, the app's own export rule
  (ADR-039 in the app, draft). As mixed, the bytes are unchanged.
- Audit of the existing loudness: measuring is sound. `final_lufs` mastering can leave linear
  mode by itself when the peak ceiling is in the way. Results now say so in `mastering_mode`
  (narration mix, previews, video). The processing is unchanged.
- [Levels](Levels.md) explains both, and why a short clip reads below its voice target.
- Vitest 117/117; parity 68/68 byte-identical (app and MCP, normalized exports included, and the
  Night 24 bundle for the 40 stock renders); the packed package passes over stdio.

## Unreleased: 1.1 development (Night 24, 12-22-2026; not release-ready until reviewed)

Stacked on Night 23 below; pairs with bckgrnd-msc `claude/amazing-meitner-sh85o0`. Not on
npm, and not part of the 1.0 candidate.

- Synced with `pnpm run resync` from bckgrnd-msc `2a2c158` (build `760642a5`, clean tree):
  the kick sidechain stage in the engine (`0305369a…`, was `0a19961f…`),
  `contracts/sidechain.json`, project version 7 and the shared runtime's `sidechain` readers.
- Project files: v1–v7 read, v8 and newer refused by name, files never rewritten. A v7
  project may carry `sidechain` (project-global; ADR-038 in the app, draft), rendered through
  the app's own `applyProject()`. v6 → v7 changes only the version; a v6 file carrying one
  is refused.
- `bckgrnd_mix_under_voice` is unchanged. Its ducking follows the narration, on finished
  music. A project whose sidechain is on keeps it: the music dips for the kick inside the
  render, then the whole bed dips under the voice.
- Fixtures: `project-v7-sidechain.bckgrnd.json` (the compressor file with Deep Pump on as
  well); the refused future version is now `project-v8.bckgrnd.json`.
- Vitest 111/111; parity 62/62 byte-identical (app and MCP, and the Night 23 bundle for the
  40 stock renders); the packed package passes over stdio.
- No new tool or tool input sets the sidechain.

## Unreleased: 1.1 development (Night 23, 12-16-2026; not release-ready until reviewed)

Pairs with bckgrnd-msc's 1.1 branch `claude/night23-mix-bus-compression`. Not on npm; the
package version stays 1.0.0-rc.3, and nothing here is part of the 1.0 candidate.

- Synced with `pnpm run resync` from bckgrnd-msc `71dede5` (build `dee4e607`, clean tree),
  after the app's review fixes (first synced from `281b8d2`): the mix bus compressor stage
  in the engine (`0a19961f…`, was `9fa823f3…`),
  `contracts/dynamics.json`, project version 6 and the shared runtime's `dynamics` readers.
- Project files: v1–v6 read, v7 and newer refused by name, files never rewritten. A v6
  project may carry `dynamics` (project-global; ADR-037 in the app, draft); the MCP renders
  it through the same `applyProject()` as the app. v5 → v6 changes only the version, so
  every 1.0 project renders the same bytes.
- Fixtures: `project-v6.bckgrnd.json` (the refused future version) is now
  `project-v7.bckgrnd.json`; `project-v6-dynamics.bckgrnd.json` is the v5 harmony song as
  v6 with the Punch preset on.
- Tests: version expectations move to 6; new tests read the v6 compressor exactly, render
  it deterministically (off-but-set gives the same bytes as none), and refuse a malformed
  or v5-carrying `dynamics`. 108/108.
- Parity: the v6 compressor fixture joins the saved projects, 60/60 byte-identical (app,
  MCP, and the rc.3 bundle for the 40 stock renders).
- No new tool or tool input sets the compressor; `bckgrnd_mix_under_voice` keeps its own
  ducking. A compressor input for the MCP's own renders would be a separate decision.

## v1.0.0 (prepared 01-01-2027)

Pairs with bckgrnd-msc `1.0.0`. The gates are in [the 1.0 record](Release-1.0.md).

- Synced from bckgrnd-msc `b445d9e` (build `0d8c2188`). Only `SOURCE.json` and the type
  declarations of `recording` differ from rc.3's bundle; parity 58/58 byte-identical.
- The install commands, the skill and the docs name 1.0.0 instead of 0.3.1.
- Seven bugs in the server's own code fixed ([the list](Night36-Review.md)). `bckgrnd_mix_under_voice`
  refuses `cut` together with `music_path`; before, it ignored it.

## v1.0.0-rc.3: 12-10-2026 (release candidate, not published)

Pairs with the bckgrnd-msc `1.0.0-rc.3` candidate (Night 20, after review). Not on npm. The
gates are in [the 1.0 record](Release-1.0.md).

- Version 1.0.0-rc.3 in the package, the skill, the tools table and the install guide. The
  tools table's `app_commit`/`build_id` row names the paired build (it still named rc.1's).
- Synced from bckgrnd-msc `8def751` (build `34f3249c`). Only `SOURCE.json` differs from rc.2's
  bundle; parity 58/58 byte-identical.
- The app's rc.3 fix (a knob turned right after a Panic in a Rise) is in a file the MCP
  doesn't vendor.

## v1.0.0-rc.2: 12-10-2026 (release candidate, superseded by rc.3)

Pairs with the bckgrnd-msc `1.0.0-rc.2` candidate (Night 20). Not on npm. The gates are in
[the 1.0 record](Release-1.0.md).

- Version 1.0.0-rc.2 in the package, the skill, the tools table and the install guide.
- Synced from bckgrnd-msc `7310383` (build `9910b320`). Only `SOURCE.json` differs from
  rc.1's bundle. The engine hash (`9fa823f3…`), contracts, library and shared runtime are
  unchanged (`diff -rq` against the rc.1 bundle shows only `SOURCE.json`), and parity is
  58/58 byte-identical.
- The app's two rc.2 fixes are in files the MCP doesn't vendor: the Rise knob
  (`engine.ts`, `instrument.ts`) and the desktop package exclusions.

## v1.0.0-rc.1: 12-09-2026 (release candidate, superseded by rc.2)

Everything under "Unreleased" below, and 0.4.0-rc.2, gathered for 1.0. Pairs with the
bckgrnd-msc 1.0 candidate. Not on npm; publishing waits on the owner's approval and
the release gates in [the 1.0 record](Release-1.0.md).

- Engine, library, contracts and shared runtime from bckgrnd-msc `08329d3` (Night 19),
  built with the pinned engine toolchain (Rust 1.98.1, wasm-pack 0.15.0, wasm-opt 132).
- Arrangements play a scene slot's own pattern lanes, as the app does (12-09-2026).
- Duplicating in a long arrangement checks each place with an index (12-09-2026).
- The companion skill tells agents to validate and render a project's arrangement with
  the same `project_path` it was composed from, and to report `slots_from`.
- Docs: the tools table, `bckgrnd_check_setup` values and the install guide describe
  1.0.0-rc.1 (project v5, fifteen tools, arrangement capabilities on).

## Unreleased: Night 16 (12-08-2026)

- Contracts, fixtures and shared runtime from bckgrnd-msc `3f58721` (Night 16, on PR #24).
  Engine and library bytes unchanged (engine `f52ef12c…`).
- Project format v5: an optional `harmony` (key, scale, 4 or 8 bars, chords) and the
  origin kinds `harmony` and `melody`. v1–v4 files open as before (v4 → v5 changes only
  the version), v6 and newer are refused by name. No new tool: the existing project
  tools read, validate and render v5 files, and the runtime exports `withHarmony`,
  `generateMelody` and the harmony helpers.
- The future-version fixture is now `project-v6.bckgrnd.json`. A real v5 fixture,
  `project-v5-harmony.bckgrnd.json`, joins `verify-parity`.

## Unreleased: Night 15B (12-07-2026)

- Engine, library, contracts and shared runtime from bckgrnd-msc `159bacd` (main + PR #22
  + Night 15B), replacing PR #19's `860011d`. Project audio unchanged (48/48).
- Five arrangement tools: `bckgrnd_create_arrangement`, `bckgrnd_validate_arrangement`,
  `bckgrnd_inspect_arrangement`, `bckgrnd_edit_arrangement`,
  `bckgrnd_render_arrangement` ([Arrangement tools](Arrangement-Tools.md)).
  `capabilities.arrangement_rendering` and `arrangement_editing` are now true.
- The companion skill has an arrangement workflow.

## v0.4.0-rc.2: 11-25-2026 (release candidate, not published)

Everything below "Unreleased" plus Night 6, gathered for 0.4.0. Not on npm; the
final version number waits on the app's Night 9 merge and a listening pass.

- Engine, library, contracts, shared renderer and fixtures from bckgrnd-msc
  `c57013d` (Night 9, PR #12). The audio and every vendored file match the
  `7b2741b` sync; only the commit and build id moved.
- `bckgrnd_check_setup` reports what the install can do: server, project and
  snapshot versions, readable project versions (1-4), renderer, app commit and
  build, track count by section, stems, the registered tools, and capability
  flags. A flag is only true when a registered tool provides it. Engine features
  the tools don't expose yet (stem volumes, scenes, fill styles) are listed
  separately. It now has an output schema. The 0.3.1 fields are unchanged.
- Every track's four fill styles ship in the library. No tool plays them.
- A test pins every 0.3.1 tool argument, type, default, enum value and range, so
  a 0.3.1 call keeps working. Another maps beats at 1 s, 1 min and 1 h on all
  twenty tracks.
- The post-deploy hosted check expects five tools and twenty tracks.
- Docs and the companion skill cover project rendering, beat maps, the
  capability report, what an agent can't do yet, T3 Code setup and the local and
  hosted differences.

## 2026-11-06 — Night 6 local release candidate

Saved-project validation/rendering, project narration, complete atomic bundle sync,
packed contracts/fixtures and preset migration with original backups. The ten-tool
package passes clean-install tests. Actual T3 discovery and installed-app listening
remain separate open gates; see [Night 6 evidence](Night6-Release.md).

## Unreleased

- Project format v4 from bckgrnd-msc `5e2e809` (Night 8): each scene states `crash`. v1–v3 files open as before (migrated in memory, never rewritten), v5 and newer are refused by name. Validation adds `stored_schema_version`. Renders never launch a scene, so a crash accent doesn't play in MCP renders.
- The supported versions come from the vendored contracts instead of being written into the sync script.
- `pnpm run resync <app> --expect-commit <sha>` syncs, re-stamps fixtures and runs every gate, including the new `verify-parity` check (all twenty tracks, byte-identical to the app's engine).

- Two hip-hop tracks in a new Hip-hop section: Cipher (100 bpm boom bap) and Boulevard (105 bpm West Coast), synced from bckgrnd-msc `59995c1`. `bckgrnd_list_tracks` lists twenty tracks and takes `section: 'Hip-hop'`.
- New `bckgrnd_beat_map` tool, local and hosted: the exact time of every beat and bar of a track, with bar and beat numbers, for cutting video or timing animation to the music.
- Times are read from the engine rather than worked out from the bpm. The engine starts each sixteenth on a whole sample, so the nominal bpm drifts from the audio by up to about 0.3 s over an hour. The map matches the rendered WAV to the sample.
- Optional `offset_seconds`, and CSV or JSON output for editors and scripts. Lists over 1,000 beats are saved to a file.

## v0.3.1: 10-31-2026

Distribution: npm (`bckgrnd-msc-mcp@0.3.1`), GitHub release archive and hosted deployment.

- The background-music skill no longer includes the hosted endpoint URL or the commands to connect it. This clears the skills.sh warning about an unverifiable external URL.
- Agents use a remote server only when you connected one yourself. Hosted setup instructions live in docs/Vercel.md, which the skill links to.
- No server, tool or audio changes.

## v0.3.0: 10-31-2026

Distribution: npm (`bckgrnd-msc-mcp@0.3.0`), GitHub release archive and hosted deployment.

- Automatic audible-excerpt selection and two track recommendations, with full-export arguments returned by local previews.
- Hosted previews return labeled MP3 attachments; uploaded audio remains bounded by the existing limits.
- Persistent named local presets with explicit argument overrides and protected replacement.
- Subtle, normal and strong ducking. Existing calls retain normal ducking.
- MP4 exports copy supported video streams, retain source audio offsets and duration, and compensate limiter latency.
- Optional evolving arrangements smoothly vary stem levels over 16-bar phrases without re-enabling cut stems.
- Two-pass final-mix loudness mastering with encoded-output verification and bounded corrections for MP3/AAC peaks and loudness.
- CLI `--check` / `doctor` and MCP setup diagnostics test dependencies, output access and the WASM engine.
- Updated Claude/Codex companion skill, installation instructions, workflow examples and package verification.

## 2026-10-21 — Companion skill rename

- Renamed the companion skill from `bckgrnd-music` to `background-music` and updated installation commands and documentation links.

## Security hardening: 10-21-2026

- Reject oversized declared HTTP bodies and non-JSON media types before reading
  MCP requests. Retain the streaming byte limit for uploads without a length.
- Regression tests cover an oversized upload that never sends its body, rejected
  media types, and valid JSON with a charset.

## v0.2.0: 10-21-2026

- Hosted Streamable HTTP MCP on Vercel, with bounded audio uploads and embedded MP3 results.
- Unique render paths and atomic outputs preserve existing files on failure/cancellation.
- Local MCP progress and cancellation; ffmpeg subprocess timeouts.
- Finished-file LUFS and true-peak measurements; limiter makeup gain disabled.
- Compare up to three tracks under a short narration excerpt using the local preview tool.
- CI on Node 22/24 and an isolated install/stdio smoke test of the actual package archive.
- Published `bckgrnd-msc-mcp@0.2.0` to npm. The companion skill defaults to this pinned local version; hosted processing is an explicit alternative with source and audio-processing disclosures.

## v0.1.0: 10-21-2026

**First release. Music under a voice, with levels set by measured loudness.**

- `bckgrnd_list_tracks` lists the eighteen bckgrnd-msc tracks, with bpm, mood,
  energy and what each one suits.
- `bckgrnd_render_track` renders any track to a WAV, up to an hour, with stems cut
  and fades. About 20x faster than real time.
- `bckgrnd_mix_under_voice` puts a track, or your own music file, under a
  narration. It measures both, sets the voice to -16 LUFS and the music 14 LU
  under it, and dips the music while the voice talks.
- The `bckgrnd-music` skill: which track for which content, where to set the
  level, what to change when the listener says "I can't hear the words."
- Engine and tracks from bckgrnd-msc `bd79af5`.
