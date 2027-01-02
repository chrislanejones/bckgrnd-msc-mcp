# 1.1 release record

**Draft, 01-02-2027** (bckgrnd-msc Night 42). Not built, not published. It follows 1.0.0, and the steps, in order with the app's, are in the
app's [1.1 runbook](https://github.com/chrislanejones/bckgrnd-msc/blob/claude/happy-davinci-ur7dja/docs/releases/1.1-runbook.md).

## What's new since 1.0.0

- **`bckgrnd_render_stems`:** a saved project or an arrangement as one 24-bit WAV per stem, the same length and adding up to the mix.
- **Loudness:** `normalize_lufs` and `normalize_true_peak_dbtp` on project, arrangement and stem renders, and a `loudness` reading in
  their results. One change of level, as in the app.
- **Sweeps:** `bckgrnd_edit_arrangement` can add and change them. `bckgrnd_create_arrangement` doesn't write any, so its files still open in app 1.0.
- **Projects and arrangements saved in app 1.1** open: project versions 1 to 7, arrangement versions 1 and 2.
- **Narration:** the result says whether mastering was `linear` or `dynamic` (`mastering_mode`). The sound is the same.
- A server that was killed mid-render no longer leaves a hidden folder behind for good.

## Coming from 1.0.0

Every 1.0.0 tool and argument still works. Stock tracks, and projects without the compressor or sidechain, render to the
same bytes. The hosted server keeps its five tools. Saved projects are never changed.

Going back: 1.0.0 refuses project version 7 by name. Nothing needs converting.

## To fill in when it is built

| | Value |
|---|---|
| App commit | FILL-IN (bckgrnd-msc 1.1.0) |
| App build ID (desktop) | FILL-IN, clean tree |
| Engine | `f198af93269504a038fa140d6087598e524381aee1ad8f90c816161002f6991c`, unless it changes before then |
| Project / snapshot / arrangement version | 7 / 1 / 2 |
| Package | `bckgrnd-msc-mcp-1.1.0.tgz`, SHA-256 FILL-IN |

| Gate | Result |
|---|---|
| typecheck, lint, `pnpm test` | FILL-IN |
| `verify-parity --baseline .vendor-previous` | FILL-IN |
| `test:package` | FILL-IN |

## Places that name the version

| File | Change |
|---|---|
| `package.json` | `1.1.0-dev` to `1.1.0` |
| `README.md` | The Version section, the install commands, the archive link, the changelog, and "1.1 development" in the tool table |
| `docs/Getting-Started.md`, `docs/Workflows.md` | The install commands, the archive's name, the `--check` example |
| `skills/background-music/SKILL.md` | `version`, the install commands, the package link. "need `1.0.0` or newer" stays |
| `docs/Tools.md` | The report's example values, and "in development" |
| `docs/Arrangement-Tools.md` | "In 1.1 development" |
| `docs/Change-summary.md` | The Unreleased sections become v1.1.0 |
| This file | The runbook link, to `main` |

In `docs/Tools.md`, "Since 1.0.0" stays: it says when a tool came.
