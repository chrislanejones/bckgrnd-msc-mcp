# Night 36: a review of 1.0.0 before npm

12-31-2026. Branch `claude/night36-mcp-review`, on top of 1.0.0's `54f6108`. **Not published, tagged or merged.**
All of `src/` and `api/` was read, and suspicions were tried against the built server before anything was changed.
The vendored engine, library, contracts and shared runtime are untouched.

## Found and fixed

| What happened | Now |
|---|---|
| Saving a new file to a USB stick (FAT, exFAT) or some network folders failed after the whole render, because those have no hard links | It is copied into place. A file that is already there is still never replaced unasked |
| Quitting the app (or its MCP server) mid-render left a hidden `.bckgrnd-…` folder with a partial file beside the output, up to 690 MB for an hour | Quitting stops ffmpeg and removes unfinished work |
| A preset with an evolving arrangement couldn't be used with your own music, and its stem cuts were reported as applied when they weren't | A preset's stem settings are left out for `music_path`. Asking for `cut` there directly is refused |
| 1800 seconds, the advertised maximum arrangement, was refused at some tempos because it rounded up past the limit | It takes the last whole bar that fits. Above 136.5 BPM the 1024-bar limit comes first, and the message says how long that is |
| ffmpeg was stopped after two minutes. Mastering an hour took 104 seconds in one step here, so a slower computer would fail | Twenty minutes |
| Migrating a preset twice gave a raw system error; a damaged preset couldn't be deleted | Plain words, and it can |
| Mixing over the narration itself was refused by comparing path text, which misses another letter case on macOS and Windows | The files themselves are compared |

Also: a write cut short by a disk filling up at the very end is now always noticed.

## Checks

| Check | Result |
|---|---|
| typecheck, lint, tests | pass, 111 tests (105 before) |
| Packed install, driven outside the repo | pass |
| Audio before and after: arrangements, a project and all 20 tracks | 27 of 27 byte-identical |
| Composer: every shape, ending and slot set, 44,160 arrangements | no conflicts |
| An hour of narration, mixed (before the fixes) | worked, 6 minutes |

The new cases in `test/night36.test.ts` were run against the old code. All failed there, but the letter-case one
only because its helper is new: this Linux disk tells cases apart, so that loss was not reproduced. The USB stick is
simulated by refusing hard links, as such a disk does.

**Not run:** a real USB stick, Windows or macOS (Windows ends programs without a signal, so work can still be left
behind there), a slower computer, the hosted server's live check (this network blocks it), `verify-parity` (no vendored
file changed), listening, a real MCP client.
