# Development

```sh
pnpm install
pnpm run typecheck
pnpm run lint
pnpm test
pnpm run build
pnpm run test:package
```

All checks pass before a release. Tests require ffmpeg and ffprobe; CI installs them explicitly.

## The tests

`test/tools.test.ts` starts the real server and talks to it through the MCP SDK's
in-memory transport, the same way a client would. Nothing is mocked.

| Group | What it checks |
|---|---|
| Tool list | The ten local tools are there |
| `bckgrnd_list_tracks` | 20 tracks, 8 stems, every track has a mood, the filters |
| `bckgrnd_render_track` | Real WAV, right length, has sound, silent with every stem cut, fades to nothing, refuses bad paths and existing files |
| Levels | The gain math, silent music left alone, reading ffmpeg's loudness summary |
| Mix graph | The gains, the delay, the fade and the compressor land in the ffmpeg graph |
| `bckgrnd_mix_under_voice` | A real mix comes out the right length. A quiet voice and a loud voice end up within 1.5 LU of the same target |

The original mix tests skip without ffmpeg, but reliability and package tests require it.

`test/features.test.ts` checks saved settings across connections, overrides,
automatic excerpts, real ducking differences, evolving renders, mastered WAV/MP3,
video frame identity and narration synchronization (including source offsets),
and setup failure diagnostics. HTTP tests also verify hosted previews/mastering.

| File | What it checks |
|---|---|
| `test/projects.test.ts` | Saved-project validation, explicit empty lanes, silence, malformed/future files, cancellation, project narration, preset migration |
| `test/versions.test.ts` | Project v1-v7 read exactly as the app reads them, v8 refused, crash never heard; a v5 harmony read, made with the app's `withHarmony`, and rendered deterministically; a v6 compressor read exactly, rendered deterministically, off-but-set identical to none, and malformed or v5-carrying files refused; the same for a v7 kick sidechain |
| `test/beats.test.ts` | The measured beat grid, sample-accurate against the rendered WAV, 1 s to 1 h on every track |
| `test/capabilities.test.ts` | `bckgrnd_check_setup` versions, build, library and capability flags, all read from what ships |
| `test/legacy.test.ts` | Every v0.3.1 argument, type, default, enum and range still accepted (from `test/fixtures/tools-v0.3.1.json`) |

`pnpm run verify-parity <app-dir> [--baseline <vendor-dir>]` renders every track
at 44.1 and 48 kHz plus four project fixtures through the MCP and through the app
checkout's own build, and needs every WAV byte-identical. See
[Updating the Engine](Updating-the-Engine.md).

## Trying it in a client

```sh
pnpm run build
pnpm run test:package
claude mcp add bckgrnd-msc-dev -- node "$PWD/dist/index.js"
```

Rebuild after every change. The client runs `dist/`, not `src/`.

## Releasing

```sh
pnpm run typecheck && pnpm run lint && pnpm test
pnpm version patch --no-git-tag-version   # or minor
pnpm publish --access public
git tag v<version>
git push origin main --follow-tags
```

Add the release to [Change Summary](Change-summary.md) and the README first.

## Release checks

`test:package` packs the actual publishable archive, installs it into a fresh
temporary project, launches its stdio executable, and checks discovery, WASM
rendering and an ffmpeg mix. It does not depend on files in the source checkout
except the input speech fixture. `prepublishOnly` runs typecheck, lint, audio
tests and this package check. Publishing requires `pnpm login`; do not mark the
registry package released before publication succeeds.

GitHub Actions runs the checks on Node 22 and 24, including Vercel asset staging.
HTTP tests exercise stateless MCP requests and uploaded audio with bundled
binaries. Reliability tests cover racing writes, cancellation, exported audio,
previews and real synthesized speech followed by silence.

## Skill release verification

The canonical skill is `skills/background-music/SKILL.md`, with supporting
references included beside it. Bump its package pin with the server release.
Push the source to the public default branch, then perform one real installation
with the skills CLI in a clean directory and compare the downloaded files.
skills.sh discovers skills from public repositories and installation telemetry;
its cached page may refresh after the GitHub source. Verify both installation
and the public [listing](https://skills.sh/chrislanejones/bckgrnd-msc-mcp/background-music).

After production deployment, run `pnpm run test:hosted`. It verifies the deployed
version, five HTTP tools, the 20-track library, decodable audio, final mastering
and two hosted previews using only the repository's synthetic speech fixture.
An alternate endpoint may be passed as the first argument. This check makes
real requests and is intentionally separate from local prepublication checks.
