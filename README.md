# bckgrnd-msc-mcp

[![skills.sh](https://skills.sh/b/chrislanejones/bckgrnd-msc-mcp)](https://skills.sh/chrislanejones/bckgrnd-msc-mcp)

An MCP server that puts music under a voice. Hand it a narration MP3 and a track
name, and it renders the music to the right length, sets it under the voice by
**measured loudness**, dips it while the voice talks, and hands back one file.

The music comes from [bckgrnd-msc](https://github.com/chrislanejones/bckgrnd-msc), a
stem machine with twenty tracks and eight stems each, synthesized by a **Rust**
engine. This server runs that same engine, compiled to **WebAssembly**, in Node. No
samples, no streaming service, no licensing questions. The music is made on your
machine when you ask for it.

## Who is this for?

bckgrnd-msc-mcp is for people who have a voice and need music under it, and would rather
ask their AI assistant for it than dig through stock music libraries.

- **Podcasters, course makers and narrators** can hand over a narration and get back one
  file with the music set under the voice and dipped while it talks.
- **Video makers** can add music to a screen recording and keep the picture in sync, or
  get the time of every beat to cut their edit to the music.
- **People who use [bckgrnd-msc](https://github.com/chrislanejones/bckgrnd-msc)** can render
  the projects and arrangements they made in the app, and get the same file the app's own
  export gives.

**With the local server, the music is made on your machine** by the same Rust engine the
app runs, and your narration stays there. The hosted server makes the music on Vercel and
takes short uploaded audio.

[Get started](docs/Getting-Started.md) · [Workflow examples](docs/Workflows.md)

## Version 1.0

`1.0.0` pairs with bckgrnd-msc 1.0.0. It renders projects saved in the app (project
versions 1 to 5; anything newer is refused by name) and composes, checks, edits and
renders **arrangements**: music that changes over time instead of a loop, in the same
`.json` the app's Arrangement drawer opens. Every render runs the app's own engine and
renderer, so it matches the app's export byte for byte. `bckgrnd_beat_map` gives the exact
time of every beat, and `bckgrnd_check_setup` says what the install can do.

Coming from 0.3.1: all seven tools and their arguments still work. Stock tracks sound a
little different, because the engine and library are newer.

## Quick start

Needs Node 22 or newer. Mixing under a voice also needs ffmpeg
(`brew install ffmpeg`, `sudo apt install ffmpeg` or `winget install Gyan.FFmpeg`).

Use the local server by default, pinned to version 1.0.0:

```sh
claude mcp add bckgrnd-msc -- pnpm dlx bckgrnd-msc-mcp@1.0.0
pnpm dlx skills add chrislanejones/bckgrnd-msc-mcp --skill background-music
```

Local processing keeps narration on your machine rather than uploading it to
our hosted MCP. You can also [run from a clone](docs/Getting-Started.md#from-a-clone)
or install the [v1.0.0 release archive](https://github.com/chrislanejones/bckgrnd-msc-mcp/releases/tag/v1.0.0).
The current skills installer requires Node 22.20+.

For an explicitly chosen hosted alternative (clips up to two minutes), read
[ownership, source and audio-processing details](docs/Vercel.md#ownership-and-audio-processing)
before uploading narration:

```sh
claude mcp add --transport http bckgrnd-msc https://bckgrnd-msc-mcp.vercel.app/mcp
```

Then ask for it in plain words: "put Rain under `~/notes/article.mp3`."

The server gives an agent the tools. The skill gives it the taste: which track
suits which content, where to set the level, and what to change when the listener
says "I can't hear the words." Other clients, settings and running from a clone →
**[Getting Started](docs/Getting-Started.md)**.

## Preview, remember and export

Ask your agent:

- "Compare two gentle tracks under this tutorial before mixing the whole file."
- "Save these as my podcast settings; use subtle ducking and an evolving arrangement."
- "Add music to this screen recording and keep the video synchronized."
- "Master the finished export to -18 LUFS with a -2 dBTP ceiling."
- "Give me the beat times for 90 seconds of Slipstream so I can cut the video to it."

Local setup check: `pnpm dlx bckgrnd-msc-mcp@1.0.0 --check`. It
also reports versions, the build and which features the tools support.
Codex setup: `codex mcp add bckgrnd-msc -- pnpm dlx bckgrnd-msc-mcp@1.0.0`.

[Workflow examples](docs/Workflows.md) cover previews, presets, video exports
and mastering. All fifteen tools run locally. The hosted
server has five (list, render, mix, preview, beat map) for short uploaded audio;
saved projects, presets, video and setup diagnostics stay local.

## Documentation

- **[Vercel hosting](docs/Vercel.md)**: remote MCP endpoint, audio uploads and hosted clip limits.
- **[Getting Started](docs/Getting-Started.md)**: install it in Claude Code, Claude Desktop or any client, add the skill, the settings.
- **[Tools](docs/Tools.md)**: the local and hosted tools, every argument, what comes back, and what the errors mean.
- **[Workflows](docs/Workflows.md)**: compare music, save favorites, export video and master final loudness.
- **[Levels](docs/Levels.md)**: how the music level is set by measured loudness, the ducking, and which numbers to pick for which content.
- **[Tracks](docs/Tracks.md)**: the twenty tracks and eight stems, their moods and energy, and matching music to content.
- **[Architecture](docs/Architecture.md)**: one engine in two places, the shared project renderer, streaming to disk, and the ffmpeg mix step by step.
- **[File Map](docs/File-Map.md)**: where everything lives.
- **[Updating the Engine](docs/Updating-the-Engine.md)**: `pnpm run resync`, which copies a new engine, tracks and renderer in from bckgrnd-msc and runs every gate.
- **[Development](docs/Development.md)**: the gates, what the tests check, and releasing.
- **[Change Summary](docs/Change-summary.md)**: the full dated release history.
- **[The skill](skills/background-music/SKILL.md)**: what the agent reads.

Design decisions live in **[docs/adr/](docs/adr/INDEX.md)**. Each one says what was
decided, what was turned down, and what would make it the wrong call later.

| ADR | Decision |
|---|---|
| [001](docs/adr/001-typescript-server-over-vendored-wasm.md) | A TypeScript server runs bckgrnd-msc's own `.wasm` build, and ffmpeg does the mix |
| [002](docs/adr/002-check-setup-reports-derived-capabilities.md) | `bckgrnd_check_setup` reports capabilities worked out from the registered tools, never a hand-kept list (draft) |

## Tools

| Tool | What it does |
|---|---|
| `bckgrnd_list_tracks` | The twenty tracks, with bpm, mood, energy (1 to 5) and what each one suits |
| `bckgrnd_validate_project` | Validate snapshot/schema/source/build compatibility without changing the file |
| `bckgrnd_render_project` | Render an immutable saved revision to PCM WAV with explicit range, fades and tail |
| `bckgrnd_render_track` | One track to a 48 kHz stereo WAV of any length, up to an hour. Cut any stems, set the fades |
| `bckgrnd_preview_tracks` | Automatically select an audible excerpt and compare up to three tracks locally or hosted |
| `bckgrnd_mix_under_voice` | Narration plus music to MP3/WAV, with optional presets, ducking strength, evolving arrangements and final mastering |
| `bckgrnd_mix_video` | Synchronized MP4 export, copying the original picture (local) |
| `bckgrnd_presets` | Save, list, retrieve, delete or migrate favorite mix settings with an original backup (local) |
| `bckgrnd_check_setup` | Check dependencies, output access and the actual music engine, and report versions and supported features (local) |
| `bckgrnd_beat_map` | The exact time of every beat and bar, read from the engine, for cutting video to the music. Inline, or saved as CSV or JSON |
| `bckgrnd_create_arrangement` | Compose an arrangement (which scene when, fills, Rises, Beat Repeats) from a brief and a length, deterministically; it opens in the app (local) |
| `bckgrnd_validate_arrangement` | Check an arrangement as the app's editor and Export would: format, conflicts, whether it compiles for a track or project (local) |
| `bckgrnd_inspect_arrangement` | Events at bar.beat with seconds, the scene timeline and WAV estimates (local) |
| `bckgrnd_edit_arrangement` | Insert, move, update, remove, duplicate or resize with the app's editor; all or nothing (local) |
| `bckgrnd_render_arrangement` | Render an arrangement to WAV, byte-identical to the app's Arrangement export (local) |
| `bckgrnd_render_stems` | A project or arrangement as one WAV per stem, the same length and adding up to the mix (local, 1.1 development) |

Project outputs report measured render time, revision, build identity, duration, format, peak and RMS. Performance depends on the host and composition.

## Tech Stack

- **Rust → WebAssembly**: the bckgrnd-msc engine, built with `wasm-pack`, copied into `vendor/`
- **TypeScript** on **Node 22+**: the server
- **MCP TypeScript SDK**: the protocol, over stdio
- **Zod**: tool argument checking
- **ffmpeg**: loudness measuring (`ebur128`), ducking (`sidechaincompress`) and MP3 encoding
- **Vitest**: tests against the real server, real audio and real ffmpeg

## Changelog

Latest release below. Full dated history → **[docs/Change-summary.md](docs/Change-summary.md)**.

### v1.0.0

The first 1.0 release. The same engine, contracts, library and runtime as rc.3, byte for
byte; the version, the docs and the paired app build changed (bckgrnd-msc `b445d9e`,
build `0d8c2188`), and seven bugs in the server's own code are fixed: saving to a USB
stick, files left behind by quitting mid-render, and five more
([the list](https://github.com/chrislanejones/bckgrnd-msc-mcp/blob/main/docs/Night36-Review.md)).
`bckgrnd_mix_under_voice` now refuses `cut` together with `music_path`; before, it ignored it.

### v1.0.0-rc.3: 12-10-2026 (candidate, not published)

Replaces rc.2, which was never published. The vendored engine, contracts, library and
runtime are byte-identical to rc.1's and rc.2's. Only the version and the app source
changed (bckgrnd-msc `8def751`, build `34f3249c`). The app's rc.3 fixes a knob turned
just after a Panic in a Rise, in a file the MCP doesn't vendor.

### v1.0.0-rc.2: 12-10-2026 (candidate, superseded by rc.3)

Replaces rc.1, which was never published. The vendored engine, contracts, library and
runtime are byte-identical to rc.1's. Only the version and the app source changed
(bckgrnd-msc `7310383`, build `9910b320`). The app's rc.2 fixes the Rise knob and the
desktop package contents. Neither touches anything the MCP vendors.

### v1.0.0-rc.1: 12-09-2026 (candidate, superseded by rc.2)

Replaces the unpublished 0.4.0 candidates. Everything in 0.4.0-rc.2, plus five
arrangement tools (create, validate, inspect, edit, render), project v5 (a
song's harmony) and arrangement scenes that play their own pattern lanes, as
the app does. Sixteen local tools; the hosted server is unchanged at five.
Every v0.3.1 call still works the same. Engine, library and renderer from
bckgrnd-msc `08329d3`.

### v0.4.0-rc.2: 11-25-2026 (candidate, never published)

Saved projects (v1 to 4), beat maps, two hip-hop tracks and the setup check.
Folded into 1.0.0-rc.1.

### v0.3.1: 10-31-2026

The companion skill no longer carries the hosted server's address or the
commands to connect it, which clears the skills.sh security warning. Agents
only use a remote server you added yourself; hosted setup lives in
[docs/Vercel.md](docs/Vercel.md). The MCP server itself is unchanged.

### v0.3.0: 10-31-2026

Automatic preview selection and recommendations, persistent favorite presets,
three ducking strengths, synchronized video export, evolving stem arrangements,
finished-export mastering and a setup health check. Seven local tools and four
hosted tools. The companion skill covers the complete workflow for Claude and
Codex. Existing calls retain their defaults; limiter delay is now compensated.

### v0.2.0: 10-21-2026

Vercel HTTP hosting, atomic file writes, unique render filenames, cancellation
and progress, measured export loudness/true peak, narration previews, and CI
with isolated package-install checks. The hosted service has three tools; the
local server adds `bckgrnd_preview_tracks`.

### v0.1.0: 10-21-2026

**First release. Music under a voice, with levels set by measured loudness.**

Three tools: list the tracks, render one to a WAV, and mix one under a narration.
The mix measures both files, sets the voice to -16 LUFS and the music 14 LU under
it, and dips the music while the voice talks. A quiet voice file and a loud one
come out at the same level. The `background-music` skill matches tracks to content.

## License

MIT

Release evidence: [Night 6 record](docs/Night6-Release.md) and the
[0.4.0 release candidate record](docs/Release-0.4.0.md) and the
[1.0 release record](docs/Release-1.0.md).
