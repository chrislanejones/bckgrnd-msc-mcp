# 1.0 release candidate record

`1.0.0-rc.2`, 12-10-2026 (bckgrnd-msc Night 20). A candidate for approval, **not
published** to npm, not deployed, not tagged. It pairs with the bckgrnd-msc
`1.0.0-rc.2` candidate. It replaces `1.0.0-rc.1`, which was never published.

## What it's built from

| | Value |
|---|---|
| MCP branch | `claude/intelligent-babbage-3cl0xt` (from `main` `fe43a6f`) |
| App commit | `73103836e71c81d0b65bffb6b6b389911ef56d96` (bckgrnd-msc candidate branch, same name) |
| App build id | `9910b320afb5d6757fa6e65bec9e6a0a44a4d4600ede7a6526cc6b72cfc4fda2` |
| App tree | clean (`dirty: false`); the same build id from a fresh worktree |
| Engine | `9fa823f332f46033ae9bc8cb6c424391a936a4ed46ef36b09bcc5104cff6bec6` (unchanged from rc.1; rustc 1.98.1, wasm-pack 0.15.0, wasm-opt 132) |
| Project / snapshot version | 5 / 1 (reads v1–v5, refuses v6+) |
| Renderer | `project-renderer-1` |
| Package archive | `bckgrnd-msc-mcp-1.0.0-rc.2.tgz`, SHA-256 `c11b8b0397d1444f6655d923c7d1ee3c150aac187a6944cca79357aec17b835d`, 579,812 bytes, 180 files, packed at `faba6e5`. A repack after this record (`9ab046c`) differs only in `README.md` (the changelog entry), so publishing packs a new archive with a new hash |

### What changed from rc.1

Only the version strings and `SOURCE.json`. The vendored engine, contracts, library,
fixtures and shared runtime are byte-identical to rc.1's (`diff -rq` against the saved
`08329d3` bundle: only `SOURCE.json` differs). The app's rc.2 fixes the Rise
knob (`engine.ts`, `instrument.ts`) and leaves the package store and test fixtures out of the
desktop package. The MCP vendors neither. rc.1's archive
(`85f620f8…0791`) was never published and is superseded.

## Gates (all run on 12-10-2026, on the `7310383` sync)

| Gate | Result |
|---|---|
| `resync ../bckgrnd-msc --expect-commit 7310383` | pass; only `SOURCE.json` changed |
| `pnpm run typecheck`, `pnpm run lint` | pass |
| `pnpm test` | **105/105** |
| `verify-parity ../bckgrnd-msc --baseline .vendor-previous` | **58/58** byte-identical: app `7310383`, MCP and the previous bundle (`36a576d`) (twenty tracks at 44.1 and 48 kHz, five project fixtures, eight arrangement renders) |
| `pnpm run test:package` | pass: packed install outside the repo, fifteen tools, saved-project validate/render/narration, arrangement create/validate/edit/render, CLI health, the packaged skill, a saved preset, WASM render, mastered ffmpeg mix |
| `bckgrnd-msc-mcp --check` on the installed archive | 1.0.0-rc.2, app `7310383`, build `9910b320`, fifteen tools |
| Package contents | `dist`, `vendor` (engine, library, contracts, shared runtime, fixtures), the skill, README, LICENSE, package.json. No env files, keys, tests, `.git`, logs or `node_modules` |

**Nobody has listened to this build.** Parity is an automated byte comparison.

## MCP clients

| Client | Tested with 1.0.0-rc.2 | How |
|---|---|---|
| Claude Code 2.1.341 | **yes, pass** | `claude -p` with a one-off `--mcp-config` on the packed archive installed outside the repo, only this server's tools allowed. It ran check_setup → create_arrangement → validate → render twice, all with the **same `project_path`** (a stored v5 project, revision 7), then validated without a project for contrast |
| Codex | no | not installed in the session |
| T3 Code | no | no T3 thread available |

What the client reported:

| Step | Result | `slots_from` |
|---|---|---|
| check_setup | ok, 1.0.0-rc.2, project v5, app `7310383`, build `9910b320`, arrangement rendering and editing on | |
| create (podcast intro, 40 s, seed 7) | warehouse, 126 BPM, 21 bars, 3 events | the project's scene slots (…, revision 7) |
| validate (same project) | valid, 0 conflicts, compiles | the project's scene slots (…, revision 7) |
| render ×2 (same project) | 42.005 s each, 48 kHz, peak −8.95 dBFS, identical SHA-256 `31f16137…51a1be` | the project's scene slots (…, revision 7) |
| validate, no project | valid | Warehouse's factory scenes |

I checked it separately from the client's report. Both WAVs are 16-bit stereo PCM at 48 kHz, 42.005 s, and byte-identical. The project file was unchanged after the run.

## Compatibility

| Area | From 0.3.1 (published) |
|---|---|
| Tool names | all 7 kept; 8 added (validate/render project, beat map, five arrangement tools) |
| Arguments, defaults, ranges of the 0.3.1 tools | unchanged (pinned by `test/legacy.test.ts`) |
| Stock-track audio | byte-different from 0.3.1 (newer engine and library), identical to the app |
| Project files | v1–v5 read, v6+ refused, files never rewritten |
| Hosted server | five tools, unchanged by this candidate |

## Before publishing (needs Chris)

| Step | Command or action |
|---|---|
| Listening pass on a few renders, an arrangement and a narration mix | human |
| Hands-on gates in the app's `docs/releases/1.0-hands-on.md` (installed `.deb` on a real desktop, speakers) |  human |
| Merge the bckgrnd-msc candidate PR; if the merge commit differs, resync with `--expect-commit <merge sha>` | `pnpm run resync ../bckgrnd-msc --expect-commit <sha>` |
| Choose the version: `1.0.0` or another rc | `pnpm version 1.0.0 --no-git-tag-version`; update `docs/Tools.md`'s `server_version` row and the skill's `metadata.version` |
| Swap the install pins | `@0.3.1` → the new version in README, Getting-Started, Workflows and the skill |
| Merge this branch to `main` | GitHub |
| Publish | `1.0.0`: `pnpm publish --access public`. Another rc: `pnpm publish --access public --tag next` (npm refuses a prerelease without a dist-tag, and `latest` must stay on a stable release). Both run every gate in `prepublishOnly` |
| Tag and release | `v1.0.0` (or the rc) on the release commit; a GitHub release with the archive |
| Deploy hosted, then check it | Vercel production, then `pnpm run test:hosted` |

## Rolling back

| What went wrong | Do this |
|---|---|
| A client misbehaves on the candidate | Point it back at 0.3.1: `claude mcp add bckgrnd-msc -- pnpm dlx bckgrnd-msc-mcp@0.3.1` |
| 1.0.0 published and broken | `npm deprecate bckgrnd-msc-mcp@1.0.0 "<reason>"` and `npm dist-tag add bckgrnd-msc-mcp@0.3.1 latest`. Never unpublish |
| Hosted deploy broken | Promote the previous production deployment in Vercel |
| The vendored bundle is wrong | `git revert` the sync commit; `vendor/` is fully in git, and `.vendor-previous*` folders in a worktree hold earlier bundles |

Projects need no rollback: no file is ever rewritten.
