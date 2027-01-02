# 1.0 release record

`1.0.0`, prepared 01-01-2027 (bckgrnd-msc Night 32, last paired with Night 37's build). **Not published until Chris says go.**
The steps, in order with the app's, are in the app's
[1.0 runbook](https://github.com/chrislanejones/bckgrnd-msc/blob/main/docs/releases/1.0-runbook.md).

| | Value |
|---|---|
| App commit | `b445d9e4e5b641fcf5fa1d6373f39250518c0243` (bckgrnd-msc 1.0.0) |
| App build id | `0d8c218892b3a3647f64cc3e8f06544e3a3c37d3b65a405c3111a0d180ae67d1`, clean tree |
| Engine | `9fa823f332f46033ae9bc8cb6c424391a936a4ed46ef36b09bcc5104cff6bec6` (unchanged since rc.1) |
| Vendored files | `SOURCE.json` and `recording.d.ts` (types only) differ from rc.3's |
| Project / snapshot version | 5 / 1 (reads v1 to v5, refuses v6 and newer) |

## Gates (01-01-2027, `resync --expect-commit b445d9e`)

| Gate | Result |
|---|---|
| typecheck, lint, `pnpm test` | pass |
| `verify-parity --baseline .vendor-previous` | 58/58 byte-identical: app 1.0.0, this bundle and the last one's |
| `test:package` (packed, installed outside the repo) | pass, fifteen tools |

**Night 36 review:** the server's own code was reviewed and seven bugs fixed. They were merged into this
branch on 01-01-2027, and the table above was run again after that. [What changed](Night36-Review.md).

**Not run on 1.0.0:** listening, an MCP client (Claude Code passed on rc.3, below), Codex,
T3 Code, the hosted server.

---

# The candidate: 1.0.0-rc.3

`1.0.0-rc.3`, 12-10-2026 (bckgrnd-msc Night 20, after review). A candidate for approval,
**not published** to npm, not deployed, not tagged. It pairs with the bckgrnd-msc
`1.0.0-rc.3` candidate. It replaces `1.0.0-rc.2` and `1.0.0-rc.1`, neither published.

## What it's built from

| | Value |
|---|---|
| MCP branch | `claude/intelligent-babbage-3cl0xt` (from `main` `fe43a6f`) |
| App commit | `8def7515cac9493730e8d075edca057660e441a6` (bckgrnd-msc candidate branch, same name) |
| App build id | `34f3249ca778caf6c0f21074d78259481cf585c918716654b22d0a1a2806c03f` |
| App tree | clean (`dirty: false`); the same build id from a fresh worktree, engine rebuilt from source |
| Engine | `9fa823f332f46033ae9bc8cb6c424391a936a4ed46ef36b09bcc5104cff6bec6` (unchanged from rc.1; rustc 1.98.1, wasm-pack 0.15.0, wasm-opt 132) |
| Project / snapshot version | 5 / 1 (reads v1–v5, refuses v6+) |
| Renderer | `project-renderer-1` |
| Package archive | `bckgrnd-msc-mcp-1.0.0-rc.3.tgz`, SHA-256 `1bf3352c05d33dc8b0d171ecdc40efc78ec4feba48c22de441cc7784b333a8fc`, 580,060 bytes, 180 files, packed at `487c846` (after the changelog entry; later commits touch only `docs/` and `SESSION_LOG.md`, which aren't packaged) |

### What changed from rc.2 and rc.1

Only the version strings and `SOURCE.json`. The vendored engine, contracts, library,
fixtures and shared runtime are byte-identical to rc.1's (`diff -rq` against the saved
`08329d3` bundle: only `SOURCE.json` differs). The app's rc.2 and rc.3 fixes (the Rise knob,
twice, and the desktop package contents) are in files the MCP doesn't vendor. The rc.1
(`85f620f8…0791`) and rc.2 (`c11b8b03…835d`) archives were never published.

## Gates (all run on 12-10-2026, on the `8def751` sync)

| Gate | Result |
|---|---|
| `resync ../bckgrnd-msc --expect-commit 8def751` (from a clean worktree at that commit) | pass; only `SOURCE.json` changed |
| `pnpm run typecheck`, `pnpm run lint` | pass |
| `pnpm test` | **105/105** |
| `verify-parity --baseline .vendor-previous` | **58/58** byte-identical: app `8def751`, MCP and the previous bundle (`7310383`) (twenty tracks at 44.1 and 48 kHz, five project fixtures, eight arrangement renders) |
| `pnpm run test:package` | pass: packed install outside the repo, fifteen tools, saved-project validate/render/narration, arrangement create/validate/edit/render, CLI health, the packaged skill, a saved preset, WASM render, mastered ffmpeg mix |
| `bckgrnd-msc-mcp --check` on the installed archive | 1.0.0-rc.3, app `8def751`, build `34f3249c`, fifteen tools |
| Package contents | `dist`, `vendor` (engine, library, contracts, shared runtime, fixtures), the skill, README, LICENSE, package.json. No env files, keys, tests, `.git`, logs or `node_modules` |

**Nobody has listened to this build.** Parity is an automated byte comparison.

## MCP clients

| Client | Tested with 1.0.0-rc.3 | How |
|---|---|---|
| Claude Code 2.1.341 | **yes, pass** | `claude -p` with a one-off `--mcp-config` on the packed archive installed outside the repo, only this server's tools allowed. It ran check_setup → create_arrangement → validate → render twice, all with the **same `project_path`** (a stored v5 project, revision 7), then validated without a project for contrast |
| Codex | no | not installed in the session |
| T3 Code | no | no T3 thread available |

What the client reported:

| Step | Result | `slots_from` |
|---|---|---|
| check_setup | ok, 1.0.0-rc.3, project v5, app `8def751`, build `34f3249c`, arrangement rendering and editing on | |
| create (podcast intro, 40 s, seed 7) | warehouse, 126 BPM, 21 bars, 3 events | the project's scene slots (…, revision 7) |
| validate (same project) | valid, 0 conflicts, compiles | the project's scene slots (…, revision 7) |
| render ×2 (same project) | 42.005 s each, 48 kHz, peak −8.95 dBFS, identical SHA-256 `31f16137…51a1be` (the same as rc.2's: the engine didn't change) | the project's scene slots (…, revision 7) |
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

## Rolling back

| What went wrong | Do this |
|---|---|
| A client misbehaves on the candidate | Point it back at 0.3.1: `claude mcp add bckgrnd-msc -- pnpm dlx bckgrnd-msc-mcp@0.3.1` |
| 1.0.0 published and broken | `npm deprecate bckgrnd-msc-mcp@1.0.0 "<reason>"` and `npm dist-tag add bckgrnd-msc-mcp@0.3.1 latest`. Never unpublish |
| Hosted deploy broken | Promote the previous production deployment in Vercel |
| The vendored bundle is wrong | `git revert` the sync commit; `vendor/` is fully in git, and `.vendor-previous*` folders in a worktree hold earlier bundles |

Projects need no rollback: no file is ever rewritten.
