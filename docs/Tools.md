# Tools

Sixteen local tools. The hosted server exposes five of them (list, render, mix, preview
and beat map) with upload/audio schemas instead of paths; see [Vercel hosting](Vercel.md).

| Tool | Local | Hosted | Since |
|---|---|---|---|
| `bckgrnd_list_tracks` | yes | yes | 0.1.0 |
| `bckgrnd_render_track` | yes | yes (120 s, MP3) | 0.1.0 |
| `bckgrnd_mix_under_voice` | yes | yes (uploaded voice) | 0.1.0 |
| `bckgrnd_preview_tracks` | yes | yes | 0.2.0 |
| `bckgrnd_mix_video` | yes | no | 0.3.0 |
| `bckgrnd_presets` | yes | no | 0.3.0 |
| `bckgrnd_check_setup` | yes | no | 0.3.0 |
| `bckgrnd_beat_map` | yes | yes | 1.0.0 |
| `bckgrnd_validate_project` | yes | no | 1.0.0 |
| `bckgrnd_render_project` | yes | no | 1.0.0 |
| `bckgrnd_create_arrangement` | yes | no | 1.0.0 |
| `bckgrnd_validate_arrangement` | yes | no | 1.0.0 |
| `bckgrnd_inspect_arrangement` | yes | no | 1.0.0 |
| `bckgrnd_edit_arrangement` | yes | no | 1.0.0 |
| `bckgrnd_render_arrangement` | yes | no | 1.0.0 |
| `bckgrnd_render_stems` | yes | no | 1.1.0 (in development) |

All paths are absolute. The server is started from a folder nobody
picked, so a relative path would land somewhere surprising, and it refuses them
instead. No tool replaces an existing file unless you pass `overwrite: true`.

## `bckgrnd_list_tracks`

The twenty tracks with tempo, mood, energy and what each one suits. Read-only.

| Argument | Type | Default | What it does |
|---|---|---|---|
| `section` | `EDM`, `Hip-hop`, `Lofi` or `Breaks` | all | Only list one section |
| `max_energy` | 1 to 5 | all | Only list tracks at or below this energy |

Returns `{ tracks: [{ id, name, section, style, bpm, kind, mood, energy, good_for }], stems }`.

## `bckgrnd_render_track`

One track to a 48 kHz, 16-bit stereo WAV. The 16-bar song loops until the time is
up, then fades out.

| Argument | Type | Default | What it does |
|---|---|---|---|
| `track` | string | required | Track id or name, any case: `rain`, `Night Drive` |
| `seconds` | 1 to 3600 | required | Length |
| `cut` | stem list | none | Stems to silence for the whole take, e.g. `["kick", "clap"]` |
| `arrangement` | `loop`, `evolving` | `loop` | Original repetition or gradual stem-level variation |
| `fade_in_seconds` | 0 to 30 | `1` | Fade-in |
| `fade_out_seconds` | 0 to 60 | `4` | Fade-out |
| `output_path` | string | temp file | Must end in `.wav` |
| `overwrite` | boolean | `false` | Replace `output_path` if it exists |

Returns `{ path, track, bpm, seconds, sample_rate, cut, peak_dbfs, render_ms, arrangement }`.

Without an `output_path`, a unique UUID is appended to the filename in
`BCKGRND_MSC_OUT_DIR`. Repeated and concurrent renders preserve earlier files.
All exports are written to a temporary sibling and published atomically only
after success. Cancellation or encoding errors preserve an existing output.

## `bckgrnd_mix_under_voice`

A voice recording plus music to one file. The music starts a little before the
voice, dips while the voice is talking, and fades out after it. Needs ffmpeg.

Give exactly one of `track` or `music_path`, directly or through a saved preset. Explicit values override preset settings; an explicit music_path replaces a saved track.

| Argument | Type | Default | What it does |
|---|---|---|---|
| `voice_path` | string | required | The narration. Anything ffmpeg reads: MP3, WAV, M4A |
| `track` | string | | A bckgrnd-msc track. Rendered to the right length for you |
| `music_path` | string | | Your own music file instead. Loops if it's shorter than the voice |
| `music_db` | -40 to 0 | `-14` | Music loudness relative to the voice, in LU |
| `loudness_lufs` | -30 to -9 | `-16` | Loudness of the voice in the result |
| `preset` | string | | Saved local mix settings |
| `ducking` | `subtle`, `normal`, `strong` | `normal` | Strength and recovery of ducking |
| `arrangement` | `loop`, `evolving` | `loop` | Gradual variation for synthesized tracks |
| `final_lufs` | -30 to -9 | off | Optional loudness target for the complete export |
| `true_peak_dbfs` | -9 to -0.5 | -1.5 | Peak ceiling; requires final_lufs |
| `duck` | boolean | `true` | Dip the music further while the voice talks |
| `cut` | stem list | none | Stems to silence (only with `track`; refused with `music_path`, and a preset's is left out) |
| `lead_in_seconds` | 0 to 30 | `2` | Music before the voice starts |
| `tail_seconds` | 0 to 30 | `3` | Music after the voice ends, fading out |
| `output_path` | string | next to the voice | Must end in `.mp3` or `.wav` |
| `overwrite` | boolean | `false` | Replace `output_path` if it exists |

Returns `{ path, voice_seconds, total_seconds, music, music_db, loudness_lufs, voice_lufs, music_lufs, voice_gain_db, music_gain_db, duck, ducking, arrangement, cut, lead_in_seconds, tail_seconds, output_lufs, output_true_peak_dbfs }`. When applicable, also returns `preset`, `final_lufs`, `true_peak_dbfs`, `mastering_target_met` and `mastering_mode`
(`linear` or `dynamic`; [Levels](Levels.md#optional-final-mastering)).

The default output is `<voice name>.with-<track>.mp3` in the voice file's folder.
`voice_lufs` and `music_lufs` are what was measured before anything was turned up
or down. [Levels](Levels.md) covers what the numbers mean.

## `bckgrnd_preview_tracks`

Compare one to three tracks on the same excerpt. Local arguments: absolute
`voice_path`, optional `tracks` (1–3 ids), `content` (`narration`, `tutorial`,
`story`, `tech`, `news`, `hype`; default narration), `seconds` (15–30, default 20),
optional `start_seconds`, `preset`, and mix settings for levels, cuts, ducking,
arrangement and mastering. Omitting tracks recommends two; omitting the start
selects a window with substantial audible activity. This is not transcription.

Each preview has no lead-in and a one-second tail. Returns `{ previews,
start_seconds, excerpt_seconds, selection }`. Each local preview includes mix
metadata, `track`, a playable path and `full_mix_arguments` for the original
recording. Files land in a unique previews folder under `BCKGRND_MSC_OUT_DIR`.
The narration may be at most one hour. Explicit starts past its end are rejected.

Hosted previews accept `voice_base64`/`voice_format`, not paths or presets, and
return labeled MP3 audio with measurements. See [Vercel hosting](Vercel.md).

## `bckgrnd_presets` (local)

`action`: `list`, `get`, `save`, or `delete`. `name` is required except for list;
use 1–64 lowercase letters, digits and hyphens. Save accepts a `settings` object
with track, levels, cuts, ducking, arrangement, intro/tail and mastering options.
Unknown fields and media paths are rejected. Existing names require
`overwrite: true`. List returns `{ presets: string[] }`; get/save return
`{ name, settings }`; delete returns `{ name, deleted: true }`.

Files live in `~/.config/bckgrnd-msc/presets` or below the absolute
`BCKGRND_MSC_CONFIG_DIR`. Files are published atomically. Callers must explicitly
request save/delete; ordinary rendering never persists preferences.

## `bckgrnd_mix_video` (local)

Required `video_path`: an existing absolute input path. Accepts the audio mix
settings, `preset`, `track` or `music_path`, and optional absolute `.mp4`
`output_path` and `overwrite`. Intro/tail arguments are not exposed; saved
intro/tail values are ignored to retain the source video timing.

Defaults to `<video>.with-music.mp4`. Copies the first non-cover H.264, HEVC, AV1
or MPEG-4 video stream, mixes the first audio stream and encodes AAC. Requires
both video and audible audio, with duration at most one hour. Input paths cannot
be overwritten. The output contains one video and one audio stream. Source
music, if any, remains part of the input; no vocal separation is performed.
Returns audio mix metadata plus `video_codec`, `video_copied: true` and
`audio_offset_seconds`. Final loudness is measured from the actual MP4.

## `bckgrnd_check_setup` (local)

No arguments. Checks Node, ffmpeg/ffprobe, writable output storage and a real
short WASM render, removing its temporary files. Returns `{ ok, checks,
connections }` with specific diagnostic messages and installation commands.
The CLI exposes the same check as `--check` or `doctor`, returning exit 0 when
all checks pass and 1 otherwise. It never modifies client configuration.

Since 1.0.0 it also says what this install can do, so an agent can look before
it passes an argument. Nothing in it is typed in by hand: versions come from
`vendor/contracts/`, the build from `vendor/SOURCE.json`, the tracks and fill
styles from `vendor/library/`, and the capability flags from the tools the
server actually registers.

| Field | Where it comes from | 1.0.0 value |
|---|---|---|
| `server_version` | `package.json` | `1.0.0` |
| `project_version` | `contracts/project.schema.json` | 5 |
| `readable_project_versions` | v1 up to `project_version` | `[1, 2, 3, 4, 5]` |
| `snapshot_version` | `contracts/snapshot.schema.json` | 1 |
| `renderer` | the shared runtime | `project-renderer-1` |
| `app_commit`, `build_id`, `bundle_dirty` | `SOURCE.json` | `b445d9e…`, `0d8c2188…`, false |
| `track_count`, `sections` | `library/index.json` | 20; EDM 6, Hip-hop 2, Lofi 6, Breaks 6 |
| `stem_count`, `stems` | `contracts/parameters.json` | 8 |
| `tools` | the registered tools | the sixteen above |

`capabilities` is a flag per feature. A flag is true only when a registered tool
or argument provides it, so a future release that adds the argument turns it on
without anyone editing a list.

| Capability | 1.0.0 | Turns on when the server has |
|---|---|---|
| `project_rendering` | **true** | `bckgrnd_render_project` |
| `beat_mapping` | **true** | `bckgrnd_beat_map` |
| `project_editing` | false | `bckgrnd_edit_project` |
| `timeline_rendering` | false | `bckgrnd_render_timeline` or a `timeline` argument |
| `individual_stem_volume` | false | a `stem_volumes` argument |
| `scheduled_scene_launches` | false | a `scene_launches` argument |
| `fill_style_rendering` | false | a `fill_style` argument |
| `arrangement_rendering` | **true** | `bckgrnd_render_arrangement` |
| `stem_rendering` | **true** from 1.1.0 | `bckgrnd_render_stems` |
| `arrangement_editing` | **true** | `bckgrnd_create_arrangement` or `bckgrnd_edit_arrangement` |

`engine_features` lists what the engine and contracts contain: the 17 mix and
effect `parameters`, the per-stem `stem_parameters` (volume, send, muted, solo),
the four `scene_slots`, the nine `pattern_lanes`, the four `fill_styles`
(classic, simple, busy, syncopated), the four one-beat `beat_fill_styles` and
`performance_take_version`, the version of the app's standalone take file (2),
`arrangement_version`, the version of the app's working arrangement document it reads up to (2; without sweeps a document is 1),
and `arrangement_offline_render`, whether the vendored engine can render one to a
WAV (true from the Night 14 bundle). A take or an arrangement is never part of a
project, and no tool reads either yet. **Listed there does not mean a tool accepts
it.** Only `capabilities` and each tool's input schema say that. A failed bundle
read leaves these fields out and fails the `capabilities` check with the reason.

## `bckgrnd_beat_map`

The exact time of every beat and bar in a track, for cutting video, timing
captions or placing animation on the beat. Nothing is rendered, so it answers
right away.

The times come from the engine, not from the bpm. The engine starts every
sixteenth on a whole sample, so a bar runs a few samples longer than the bpm
says: Rain's bar is 137,152 samples, not 137,142.86. That's nothing in one bar
and about a quarter of a second after an hour, which is a missed cut. The map
matches the WAV to the sample at any length.

The music starts at 0:00 in `bckgrnd_render_track` files and in both mix
results; the lead-in only delays the voice. So pass the render's `seconds` or
the mix's `total_seconds` and leave `offset_seconds` at 0.

| Argument | Type | Default | What it does |
|---|---|---|---|
| `track` | string | required | Track id or name |
| `seconds` | 1 to 3600 | required | Length of the music |
| `offset_seconds` | 0 to 3600 | `0` | Added to every time, for music placed later on your timeline |
| `output_path` | string | none | Save every beat; must end in `.csv` (`time,bar,beat`) or `.json` (local) |
| `overwrite` | boolean | `false` | Replace `output_path` if it exists (local) |

Returns `{ track, bpm, measured_bpm, sample_rate, beats_per_bar, beat_seconds,
bar_seconds, beat_samples, bar_samples, seconds, offset_seconds, beat_count,
bar_count, beats: [{ time, bar, beat }], path? }`. Bars and beats count from 1;
beat 1 is the downbeat. Times have six decimals, finer than one sample.

Up to 1,000 beats come back inline. A longer list is saved as CSV in
`BCKGRND_MSC_OUT_DIR` and only its `path` comes back. The hosted tool has no
files, so past 1,000 beats it returns the grid alone: beat n starts at
`offset_seconds + n * beat_samples / sample_rate`, exactly.

## Progress and cancellation

Local calls support MCP progress notifications when the caller supplies a
progress token, and MCP cancellation stops rendering and ffmpeg processes.
Individual ffmpeg/ffprobe processes have a two-minute timeout. Hosted audio jobs
have a 45-second processing deadline within the 60-second Vercel function limit;
stateless HTTP cancellation across separate requests is not supported.

## Errors

Errors come back as tool errors with the fix in the message.

| Message starts with | Cause | Fix |
|---|---|---|
| `No track called` | Wrong track name | The message lists the real ids |
| `output_path must be absolute` | Relative path | Give a full path |
| `... already exists` | The file is there | `overwrite: true`, or a new path |
| `"ffmpeg" isn't installed` | No ffmpeg on `PATH` | The message has the install line |
| `Give exactly one of track or music_path` | Both or neither | Pick one |
| `... is silent` | The voice file has no sound | Check the file |

## Saved projects (local)

`bckgrnd_validate_project({project_path})` validates an absolute snapshot file,
source library hash, schema versions and the complete bundled renderer. It returns
identity/revision, renderer/build/app commit, resolved-event/source/content hashes,
name and warnings. It never changes the file.

`bckgrnd_render_project` accepts `project_path`, required `seconds` (0–600),
`start_seconds` (0–600), `fade_in_seconds` (default 0), `fade_out_seconds` (0.02),
`tail_seconds` (0–30), `sample_rate` (44100 or 48000, default 48000), optional
`normalize_lufs` and `normalize_true_peak_dbtp` ([Levels](Levels.md#loudness-of-project-and-arrangement-renders)),
`output_path` and `overwrite` (false). Fades must fit within the musical range.
Output is atomic PCM16 stereo WAV; cancellation publishes no partial file. Results
include path, revision/build identity, frames, duration, peak/RMS, loudness and render time.
Malformed patterns, unknown formats/versions and missing dependencies fail first.

Project versions come from the vendored contract (`contracts/project.schema.json`),
currently 5. Versions 1–4 are read exactly as the app reads them: migrated in memory,
never rewritten on disk. A v3 snapshot's scenes each gain `crash: false`; a v4 one
changes only its version. Version 6 and newer are refused by name ("newer than this app
understands"). Validation reports `schema_version` (as read, 5) and
`stored_schema_version` (as written in the file). A v3 or v4 file and its v5 reading
render the same bytes.

A v5 project may carry the song's harmony (`"harmony": {"key": 2, "scale": "minor",
"bars": 4, "chords": [1, 4, 6, 5]}`, set in the app's chord editor). The notes it moved
are stored as ordinary pattern lanes, so a render plays them exactly as saved, and the
same file renders the same bytes here and in the app. There's no separate harmony tool.
To make a re-harmonised project in code, use the shared runtime's `withHarmony(project,
track, harmony)` (`vendor/shared/runtime.js`), the function the app's editor uses, and
save it with `snapshotOf`. See bckgrnd-msc `contracts/README.md` ("Harmony").

A v4 scene's `crash` (crash on launch) is read and checked but never heard here:
renders play the project's base mix and never launch a stored scene, so no crash
accent can fire.

Accepted notes/mix/effects render exactly as saved. An explicitly empty lane stays
empty. Scenes are alternatives, not an automatic sequence. Transient performance
and unaccepted auditions are excluded. Kick tuning stays on the source root.

`bckgrnd_mix_under_voice` accepts exactly one source: `track`, `music_path` or
`project_path`. Project sources reject explicit cuts and evolving arrangements.
A named preset can supply voice loudness/ducking/mastering; inherited stock track,
cuts and arrangement are excluded for a project source. Music and voice processing
remain independent. Output reports the project identity alongside mix measurements.

`bckgrnd_presets` action `migrate` requires `name`, backs up the original as
`.original`, and creates a musical project sidecar. The preset's voice settings
remain untouched. Evolving arrangement settings are retained in the original and
reported as unconverted. Existing stock-track calls keep their prior behavior.

## Arrangement tools (Night 15B)

A working arrangement is the app's `bckgrnd-msc/arrangement` v1 document. Every rule is
the app's own, from the vendored runtime; see [Arrangement tools](Arrangement-Tools.md)
for how and why. `arrangement` (inline object) and `arrangement_path` (absolute path) are
interchangeable and exactly one is required; a performance take v2 file is converted as
the app's Open converts it. The session (`track` or `project_path`) decides whose scene
slots and mix play; the default is the arrangement's own track with its factory scenes.

### `bckgrnd_create_arrangement`

| Argument | Type | Default | What it does |
|---|---|---|---|
| `track` / `project_path` | string | one required | The track (factory scenes) or saved project (its slots and mix) |
| `length_seconds` / `length_bars` | number | one required | Rounded to whole bars at the session's BPM; up to 30 minutes |
| `brief` | string | none | Words that pick the shape when `shape` is absent |
| `shape` | `intro`, `corporate`, `podcast`, `peaks` | from the brief, else `corporate` | The energy shape |
| `ending` | `smooth`, `none` | `smooth` | Fall back to Sparse for the last bars, or play the last section to the end |
| `seed` | integer | 1 | Varies fill styles and Rise fills; same seed, same events |
| `output_path`, `overwrite` | string, boolean | new file, false | Where the `.json` goes |

Returns `{ path, arrangement, shape, seed, length_bars, bpm, music_seconds, sections, events, timeline, notes, slots_from }`.

### `bckgrnd_validate_arrangement`

Read-only. Returns `{ valid, readable, reason?, conflicts: [{ ids, message }], compile: { ok, reason?, notes }, render_refusal, notes, slots_from, track, bpm, length_bars, events }`.
An unreadable document (not JSON, a project file, another version, not the format) is
`readable: false` with the app's reason, not a tool error.

### `bckgrnd_inspect_arrangement`

Read-only. Returns `{ track, bpm, length_bars, music_seconds, events: [{ id, kind, step, position, seconds, label, detail }], timeline: [{ slot, from, step, seconds, bars, via, id }], estimate: { wav_bytes, … }, conflicts, notes, source, created_at, has_start_state }`.

### `bckgrnd_edit_arrangement`

| Argument | Type | Default | What it does |
|---|---|---|---|
| `operations` | array, 1–500 | required | Applied in order; the first refusal refuses all |
| `snap` | `bar`, `beat`, `sixteenth` | `sixteenth` | The editor's snap; each kind's own grid still applies |
| `output_path`, `overwrite` | string, boolean | new file, false | In place only with `overwrite: true` |

Positions are `{ bar, beat?, sixteenth? }` (1-based) or `{ step }` (sixteenths from 0).

| Operation | Fields |
|---|---|
| `insert` | `kind` (`scene`, `fill`, `rise`, `repeat`, `sweep`), `at`; scene: `slot`, `crash`; fill: `style`, `fill_length`, `into`, `crash`; rise: `slot`, `bars`, `with_fill`, `crash`; repeat: `division`, `repeat_steps`; sweep: `target`, `to`, `from`, `sweep_steps` |
| `move` | `id`, `at` |
| `remove`, `duplicate` | `id` |
| `update` | `id`, `set`: any of `at`, `slot`, `crash`, `style`, `fill_length`, `repeat_steps`, `into` (null makes a plain fill), `bars`, `with_fill`, `division`, `target`, `to`, `from` (null starts from where the control is), `sweep_steps` |
| `set_length` | `bars` (1–1024; not shorter than an event's end or landing) |

A **sweep** (1.1 development) moves one control in a straight line and leaves it there. `target` is
an effect (`fx.filter`, `fx.filterQ`, `fx.low`, `fx.mid`, `fx.high`, `fx.echoFeedback`,
`fx.echoReturn`, `fx.reverbMix`, `fx.reverbDecay`, `fx.width`, `fx.stereo`) or a stem's
`<stem>.volume` or `<stem>.send`. Values are the control's own units. One control does one sweep at
a time, and none can sit under a Rise. A document with a sweep is arrangement version 2, which app
1.0 refuses to open; without one it stays version 1.

Returns `{ path, arrangement, applied: [{ op, id? }], events, timeline, conflicts }`.

### `bckgrnd_render_arrangement`

| Argument | Type | Default | What it does |
|---|---|---|---|
| `sample_rate` | 44100 or 48000 | 48000 | The WAV's rate |
| `tail` | boolean | true | Exactly 2 s of effect tail after the music |
| `normalize_lufs`, `normalize_true_peak_dbtp` | number | off, -1 | Normalize with one gain, as the app's export does ([Levels](Levels.md#loudness-of-project-and-arrangement-renders)) |
| `output_path`, `overwrite` | string, boolean | new file, false | Where the `.wav` goes |

Returns `{ path, sha256, frames, music_frames, tail_frames, sample_rate, seconds, music_seconds, nominal_music_seconds, bytes, length_bars, bpm, format, peak, peak_dbfs, rms, loudness, renderer, slots_from, notes, render_ms, app_commit, build_id, warnings }`.
Reports progress; cancellation publishes nothing.

## `bckgrnd_render_stems`

New in 1.1 development. A saved project or an arrangement as separate files, one 24-bit stereo WAV
per stem, for another music program. It uses the app's own stem export.

| Argument | Type | Default | What it does |
|---|---|---|---|
| `project_path` | string | | Alone: that project's mix |
| `arrangement` or `arrangement_path` | object, string | | An arrangement instead. `track` or `project_path` then choose its scenes |
| `seconds`, `start_seconds`, `fade_in_seconds`, `fade_out_seconds`, `tail_seconds` | number | 64 beats, 0, 0, 0.02, 0 | Project mix only |
| `tail` | boolean | true | Arrangement only: 2 s of effect tail |
| `sample_rate` | 44100 or 48000 | 48000 | Every file's rate |
| `normalize_lufs`, `normalize_true_peak_dbtp` | number | off, -1 | Measured on the mix; every stem gets the same one gain |
| `output_dir` | string | new folder | A folder that doesn't exist yet. It is made whole or not at all, and never replaces one |

- Every file starts on the same sample and has the same length. Together they are the mix, with its
  echo, room and master processing.
- `9 Transitions.wav` holds rises and crashes, which belong to no stem.
- A stem that is silent throughout gets no file and is listed in `silent`.
- `trim_db` is how far all of them were turned down so that none clips: 0 when none would.
- Up to ten minutes of music.

Returns `{ output_dir, stems: [{ id, name, path, bytes, sha256, peak_dbfs }], silent, frames, sample_rate, seconds, format, trim_db, loudness, renderer, notes, render_ms, app_commit, build_id }`.

