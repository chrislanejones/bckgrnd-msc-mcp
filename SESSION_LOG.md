# Session log: Night 20, release candidate 1.0.0-rc.3 (12-10-2026)

Branch `claude/intelligent-babbage-3cl0xt`, from `main` `fe43a6f`. The app branch of the same
name holds the app's rc.2 (`7310383`). Record: [docs/Release-1.0.md](docs/Release-1.0.md).
Not published, not tagged. Feature freeze.

## Work

| Commit | Change |
|---|---|
| `91a98dd` | Version 1.0.0-rc.2 (package, skill, tools table, install guide, README), synced from app `36a576d` |
| `faba6e5` | Synced from app `7310383`, the final rc.2 commit. Only `SOURCE.json` changed |
| docs | Changelog, change summary, release record, this log |
| `6519400` | Version 1.0.0-rc.3 after the app's rc.3 (a Panic case in the Rise fix, found in review); the tools table names its build (CodeRabbit) |
| `611c74d` | Synced from app `8def751`. Only `SOURCE.json` changed (CodeRabbit asked for exactly this before the pairing holds) |
| `487c846`, docs | Changelog v1.0.0-rc.3 (before packing, so the archive's README is final); record, change summary, this log |

The app's rc.2 fixes (the Rise knob and the desktop package contents) are in files the MCP doesn't
vendor. The vendored bundle differs from rc.1's only in `SOURCE.json`.

## Gates (rc.3, on the `8def751` sync)

| Gate | Result |
|---|---|
| resync `--expect-commit 8def751` | pass |
| typecheck, lint | pass |
| vitest | **105/105** |
| verify-parity (baseline `7310383` bundle) | **58/58** byte-identical |
| test:package | pass (fifteen tools) |
| `--check` on the packed archive | 1.0.0-rc.3, `8def751`, `34f3249c`, fifteen tools |
| Claude Code client, same `project_path` for create, validate and render | **pass**: `slots_from` names the project (revision 7) each time; two renders identical (`31f16137…`); without a project, Warehouse's factory scenes |
| Package archive | `1bf3352c…a8fc`, 580,060 bytes, 180 files, no secrets |
| Listening | **not done** (no speakers in the session) |
| Codex, T3 Code | not tested |

rc.2's gates (on the `7310383` sync) passed the same way; its archive was `c11b8b03…835d`.

# Session log: Night 19, the 1.0 release candidate (12-09-2026)

Branch `claude/intelligent-babbage-3cl0xt`, from `main` `ea4f95c`. The app branch of the
same name holds the app's candidate (`08329d3`). Record: [docs/Release-1.0.md](docs/Release-1.0.md).
Not published, not tagged.

## Decisions

| Decision | Why |
|---|---|
| Version `1.0.0-rc.1` (from `0.4.0-rc.2`, never published) | Pairs with the app's 1.0 candidate; the owner can renumber |
| Sync from app `08329d3` | The engine is rebuilt with Night 18's pinned toolchain; bytes change, audio doesn't (parity against the previous bundle) |
| The skill names `project_path` for validate and render | The arrangement file doesn't record its project; without it they use the factory scenes (the last parked CodeRabbit item) |
| Docs describe 1.0.0-rc.1 | The tools table and `check_setup` values still said project v4, ten tools, arrangements off |

## Gates

| Gate | Result |
|---|---|
| resync `--expect-commit 08329d3` | pass; `SOURCE.json` clean, build `404d8746…` |
| typecheck, lint | pass |
| vitest | **105/105** |
| verify-parity (baseline `.vendor-previous`) | **58/58** byte-identical |
| test:package | pass (fifteen tools) |
| Claude Code client, packed archive | **pass**: create → validate → inspect → edit → render ×2 (identical) → render a v3 project |
| Listening | **not done** |

## Review fixes (PR #11)

CodeRabbit found that `docs/Getting-Started.md` was broken: a substitution with an empty
match had put the candidate heading between every character (193 lines became 109,857),
and the original guide was gone. It's rebuilt from `main` with the 0.4.0 section changed
once into the 1.0 section. The packed `.tgz` ships no `docs/`, so the package and its
checksum are unchanged. Also: the guide decodes the `--check` JSON (with Node, which it already needs) before using
a connection command, and the release record publishes another rc with `--tag next`.
typecheck, lint and vitest 105/105 pass after the fix.

# Session log: Night 16, project v5 and the song's harmony (12-08-2026)

Branch `claude/modest-planck-s94dej`, stacked on `claude/busy-brown-c1zyyb` (PR #6). The app
branch of the same name is stacked on app PR #24. Not published.

## Decisions

| Decision | Why |
|---|---|
| Sync from app `3f58721` (Night 16 on PR #24): contracts, fixtures, shared runtime | Project v5 adds `harmony`; the MCP refuses every v5 file until it vendors the contracts |
| Keep the engine bytes `f52ef12c…` (the app's `public/wasm` was set to them before stamping) | The engine source didn't change; this container's toolchain builds different wasm bytes from the same source |
| No new tool | The harmony is a field of the project the existing tools already take; the moved notes are ordinary lanes. The runtime exports `withHarmony` and `generateMelody` for code that wants to make one |
| The future-version fixture becomes `project-v6`; a real `project-v5-harmony` fixture is added and rendered by `verify-parity` | v5 is now current |

## Gates

| Gate | Result |
|---|---|
| sync-engine (`--expect-commit 3f58721`), stamp-project-fixtures | pass; engine and library bytes unchanged |
| typecheck, lint | pass |
| vitest | **105/105** (3 new: v5 read, `withHarmony` makes the same file and back, deterministic render that differs from the original) |
| verify-parity (baseline `.vendor-previous`) | **58/58** byte-identical: 40 track renders (same as the previous bundle), the v3, v4, **v5-harmony**, edited and silent files, 8 arrangement renders |
| test:package | pass (fifteen tools) |
| The MCP's v5 file read by the app's PHP (`ProjectFiles::validate`, PHP 8.4.28) | pass |
| Claude Code / Codex client | **not run** |
| Listening | **not done** |

# Session log: Night 15B, the arrangement tools (12-07-2026)

Branch `claude/busy-brown-c1zyyb` (this repo and bckgrnd-msc). Not published.

## Decisions

| Decision | Why |
|---|---|
| Resync from the app's integration candidate `159bacd` (main + PR #22 + Night 15B exports), not from PR #19 | The vendored engine was PR #19's superseded player; main's player has a different arrangement API |
| Export `ArrangementEditor` and helpers from the app's `shared.ts`, and add Rise/repeat inserts to it there | ADR-035: one implementation. Copying the editor's rules here was the alternative the app's Night 15 spec rules out |
| Deterministic templates in `src/compose.ts`, inserted through the editor | A template can't write a conflict; same seed, same events |
| A worker that streams chunks to the file, header last | Flat memory up to the 30-minute limit |
| Arrangement tools local only | They read and write files; the hosted server stays at five tools |

## Gates

| Gate | Result |
|---|---|
| resync (sync, stamp, typecheck, lint, test, parity, package) | pass |
| typecheck, lint | pass |
| vitest | **102/102** (15 new) |
| verify-parity | **56/56** byte-identical (48 projects + 8 arrangement renders) |
| verify-app-roundtrip (30 s intro, 3 min corporate, 5 min podcast in the real app, Chromium) | **pass**: opened unchanged, edited, undone; app export byte-identical |
| test:package (packed install, stdio client, fifteen tools, arrangement create/validate/edit/render) | pass |
| Claude Code / Codex client on the installed archive | **not run** (no interactive client in this cloud session; the stdio client in test:package is the protocol check) |
| Listening | **not done** |

# Session log: Night 1, MCP synchronization and release readiness (11-25-2026)

Branch `night1/mcp-release-integration`, worktree `~/ai-repo/bckgrnd-mcp-night1`.
PR #3 to `main`. Draft prerelease `v0.4.0-rc.2` (untagged).

## Decisions

| Decision | Why |
|---|---|
| Branch from `night9/mcp-v4`, PR to `main` | History is linear (`main` ⊂ Night 6 ⊂ Night 9); one fast-forward PR carries all three, no conflicts. PR #2 becomes redundant |
| App commit `c57013d` (PR #12 head) | Latest reviewed Night 9 commit; one past `7b2741b`, UI-only. App worktree `~/ai-repo/bckgrnd-msc-night1`, clean build |
| Version `0.4.0-rc.2`, not `0.4.0` | PR #12 is unmerged and nothing has been listened to; the brief says stay a candidate then |
| Keep `vendor/library/variations/` | First resync dropped them (app `build` ran before `build:static`). Rebuilt in the right order and resynced; documented |
| Flat capability fields in `bckgrnd_check_setup` | Matches the proposed shape and stays additive for 0.3.1 consumers. ADR-002 (draft) |
| Flags derived from a fresh server's tool list | No hand-kept list to go stale |
| Version from `package.json`, versions/assets from `vendor/` | The brief: read from what ships |

## Gates

| Gate | Result |
|---|---|
| resync (sync, stamp, typecheck, lint, test, parity, package) | pass, twice (second run with variations) |
| Final: typecheck, lint | pass |
| Final: vitest | **84/84** |
| Final: verify-parity | **48/48** byte-identical |
| Final: test:package | pass |
| Claude Code client on installed archive | **pass** |
| Codex client on installed archive | **pass** |
| T3 Code client on rc.2 | **not tested** (thread had rc.1) |
| Listening | **not done** |

## Skipped or blocked

- Two heavy-lock waits behind another session's Night 10 jobs; one timed out
  (exit 75, nothing ran) and was re-queued.
- No npm publish, no Vercel production deploy, no tag, no client config change,
  no change to PR #2 or any other branch.
- Installed companion skill not updated.

## Night 2 should pick up

- Name new arguments to match ADR-002's predicates (`stem_volumes`,
  `scene_launches`, `fill_style`, `timeline`) or update the predicates and test.
- Scope each predicate to its owning tool (parking lot).
- Stem volume, transport, EQ, filter, echo and reverb: the contracts already list
  them under `engine_features`.

# Night 14B: resync to the app's arrangement export (12-01-2026)

Branch `night14/mcp-sync` from PR #5 (`be29a85`), synced from app `860011d`
(`claude/cool-pascal-bl8imi`: PR #17 plus Night 14 arrangement export), build
`95da481a`. Spec: the app's `docs/NIGHT14_SPEC.md`.

## Work

| Part | Change |
|---|---|
| Bundle | Engine (`arrangement_*`, `reset_noise`), shared runtime (arrangement compiler and renderer), `contracts/arrangement.json` new. Library, variations and the other contracts byte-identical |
| Capabilities | `arrangement_rendering`, `arrangement_editing`: false until the Night 15 tools exist. `engine_features.arrangement_version` (1), `arrangement_offline_render` (true). Doctor output schema and description follow |
| Tests | `capabilities.test.ts` updated; `arrangement-runtime.test.ts` (3): the vendored runtime renders an arrangement to the same bytes twice, exact length, refuses another track |
| Docs | `docs/Arrangement-Tools.md` (Night 15 proposal), `docs/Tools.md` |

## Gates

| Gate | Result |
|---|---|
| sync-engine `--expect-commit 860011d` | pass (clean app build; the variation catalog generated as `build-static` does) |
| typecheck, lint | pass |
| vitest | **87/87** (84 + 3) |
| verify-parity `--baseline .vendor-previous` | **48/48** byte-identical: app, MCP and the Night 11 bundle |
| test:package | pass (ten tools, packed install) |
| Listening, clients, publish, deploy | not done |

# Night 36: a review of 1.0.0 (12-31-2026)

Branch `claude/night36-mcp-review` on `54f6108`. Seven bugs fixed in the server's own code; no vendored file changed and the
audio is the same to the byte. Details: [docs/Night36-Review.md](docs/Night36-Review.md). Nothing published, tagged or merged.

# Night 37: 1.0's fixes in 1.1 (12-31-2026)

Branch `claude/night37-mcp-1.1`: PR #20 (`97cca49`) with `claude/night36-mcp-review` (`77faa9f`) merged in, resynced from app
`c49fd7b`. What changed and the gates: [docs/Change-summary.md](docs/Change-summary.md). The new cases are in
`test/night37.test.ts`; two of them failed on the old 1.1 (stems on a disk that refuses permission changes, and a
mastered mix that is stopped). Nothing published, tagged or merged.
