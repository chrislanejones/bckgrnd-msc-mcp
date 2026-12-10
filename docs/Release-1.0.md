# 1.0 release candidate record

`1.0.0-rc.1`, 12-09-2026 (bckgrnd-msc Night 19). A candidate for approval, **not
published** to npm, not deployed, not tagged. It pairs with the bckgrnd-msc
`1.0.0-rc.1` candidate and replaces the unpublished 0.4.0 candidates.

## What it's built from

| | Value |
|---|---|
| MCP branch | `claude/intelligent-babbage-3cl0xt` (from `main` `ea4f95c`) |
| App commit | `08329d3a9c3ce913408ee6527de498fea92d44ea` (bckgrnd-msc candidate branch, same name) |
| App build id | `404d8746774113643a3ddd81871909d592d361740cf4fac489685d3f3e0aa7d5` |
| App tree | clean (`dirty: false`); built with `build:engine`, `build`, `build:static` |
| Engine | `9fa823f332f46033ae9bc8cb6c424391a936a4ed46ef36b09bcc5104cff6bec6` (rustc 1.98.1, wasm-pack 0.15.0, wasm-opt 132) |
| Project / snapshot version | 5 / 1 (reads v1–v5, refuses v6+) |
| Renderer | `project-renderer-1` |
| Package archive | `bckgrnd-msc-mcp-1.0.0-rc.1.tgz`, SHA-256 `85f620f8917de49dcf0941bf75add672bda54fec4811ab4f623bc669733f0791`, 579,807 bytes, 180 files |

## Gates (all run on 12-09-2026)

| Gate | Result |
|---|---|
| `pnpm run typecheck`, `pnpm run lint` | pass |
| `pnpm test` | **105/105**, including cancellation of a render, a project render, a mix, and MCP cancellation after progress |
| `verify-parity ../bckgrnd-msc --baseline .vendor-previous` | **58/58** byte-identical: app, MCP and the previous bundle (twenty tracks at 44.1 and 48 kHz, five project fixtures, eight arrangement renders). The rebuilt engine moved no audio |
| `pnpm run test:package` | pass: packed install outside the repo, fifteen tools, saved-project validate/render/narration, arrangement create/validate/edit/render, CLI health, the packaged skill, a saved preset, WASM render, mastered ffmpeg mix |
| Package contents | `dist`, `vendor` (engine, library, contracts, shared runtime, fixtures), the skill, README, LICENSE, package.json. No env files, keys, tests, `.git`, logs or `node_modules` |

**Nobody has listened to this build.** Parity is an automated byte comparison.

## MCP clients

| Client | Tested with 1.0.0-rc.1 | How |
|---|---|---|
| Claude Code 2.1.341 | **yes, pass** | `claude -p` with a one-off `--mcp-config` on the packed archive installed outside the repo, only this server's tools allowed: check_setup → create_arrangement (rain, 40 s, podcast brief) → validate → inspect → edit (Full at bar 13) → render twice → render_project on a stored v3 project |
| Codex | no | not installed in the session |
| T3 Code | no | no T3 thread available |

Checked independently of the client's own report: both arrangement renders hash to
`e591217a1129a683…` (also on an earlier pack of the same bundle), 16-bit stereo PCM at
48 kHz, 42.0027 s (14 bars at 84 BPM plus the 2 s tail); the arrangement `.json`
round-trips through `JSON.parse`/`stringify`; the project render is 8.000 s.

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
