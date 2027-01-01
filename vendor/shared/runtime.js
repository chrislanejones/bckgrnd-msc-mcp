// contracts/parameters.json
var parameters_default = {
  $comment: "The parameter registry. One entry per control the engine exposes. Read by the UI (frontend/lib/contract.ts), by PHP (App\\Support\\Project\\Contract) and, from Night 6, by bckgrnd-msc-mcp. Add a parameter here before adding its control. See contracts/README.md. `taper` says how a control should spread the range under the hand: linear, log (frequency-like and time-like), db (gain heard in decibels), or the parameter's own engine curve.",
  contract: "bckgrnd-msc/parameters",
  version: 1,
  stems: [
    "kick",
    "clap",
    "hats",
    "bass",
    "stab",
    "lead",
    "pad",
    "arp"
  ],
  parameters: [
    {
      id: "transport.bpm",
      label: "Tempo",
      kind: "continuous",
      min: 40,
      max: 200,
      step: 1,
      control: {
        min: 60,
        max: 180
      },
      default: "track",
      unit: "bpm",
      taper: "linear",
      scope: "project",
      engine: "bpm"
    },
    {
      id: "transport.swing",
      label: "Swing",
      kind: "continuous",
      min: 0,
      max: 1,
      step: 0.01,
      default: "track",
      unit: "ratio",
      taper: "linear",
      scope: "project",
      engine: "swing"
    },
    {
      id: "master.level",
      label: "Master",
      kind: "continuous",
      min: 0,
      max: 1,
      step: 0.01,
      default: 0.78,
      unit: "gain",
      taper: "db",
      scope: "project",
      engine: "master"
    },
    {
      id: "fx.low",
      label: "Low",
      kind: "continuous",
      min: 0,
      max: 1.4,
      step: 0.01,
      default: 1,
      unit: "gain",
      taper: "db",
      scope: "project",
      engine: "bands"
    },
    {
      id: "fx.mid",
      label: "Mid",
      kind: "continuous",
      min: 0,
      max: 1.4,
      step: 0.01,
      default: 1,
      unit: "gain",
      taper: "db",
      scope: "project",
      engine: "bands"
    },
    {
      id: "fx.high",
      label: "High",
      kind: "continuous",
      min: 0,
      max: 1.4,
      step: 0.01,
      default: 1,
      unit: "gain",
      taper: "db",
      scope: "project",
      engine: "bands"
    },
    {
      id: "fx.filter",
      label: "Filter",
      kind: "continuous",
      min: 0,
      max: 1,
      step: 0.01,
      default: 1,
      unit: "ratio",
      taper: "engine",
      scope: "project",
      engine: "filter"
    },
    {
      id: "fx.stereo",
      label: "Stereo",
      kind: "continuous",
      min: 0,
      max: 1,
      step: 0.01,
      default: 0.5,
      unit: "balance",
      taper: "linear",
      scope: "project",
      engine: "stereoBalance"
    },
    {
      id: "fx.filterQ",
      label: "Resonance",
      kind: "continuous",
      min: 0.5,
      max: 6,
      step: 0.01,
      default: 0.85,
      unit: "q",
      taper: "log",
      scope: "project",
      engine: "filterQ"
    },
    {
      id: "fx.echoFeedback",
      label: "Feedback",
      kind: "continuous",
      min: 0,
      max: 0.9,
      step: 0.01,
      default: 0.3,
      unit: "ratio",
      taper: "linear",
      scope: "project",
      engine: "echoFeedback"
    },
    {
      id: "fx.echoReturn",
      label: "Return",
      kind: "continuous",
      min: 0,
      max: 1,
      step: 0.01,
      default: 0.24,
      unit: "ratio",
      taper: "linear",
      scope: "project",
      engine: "echoReturn"
    },
    {
      id: "fx.reverbMix",
      label: "Room",
      kind: "continuous",
      min: 0,
      max: 0.5,
      step: 5e-3,
      default: 0.07,
      unit: "ratio",
      taper: "linear",
      scope: "project",
      engine: "reverbMix"
    },
    {
      id: "fx.reverbDecay",
      label: "Decay",
      kind: "continuous",
      min: 0.2,
      max: 2.5,
      step: 0.01,
      default: 0.32,
      unit: "seconds",
      taper: "log",
      scope: "project",
      engine: "reverbDecay"
    },
    {
      id: "fx.width",
      label: "Width",
      kind: "continuous",
      min: 0,
      max: 1.5,
      step: 0.01,
      default: 1,
      unit: "ratio",
      taper: "linear",
      scope: "project",
      engine: "width"
    },
    {
      id: "fx.echoTime",
      label: "Echo time",
      kind: "enum",
      options: [
        {
          value: 0,
          label: "Off"
        },
        {
          value: 0.25,
          label: "1/16"
        },
        {
          value: 0.3333333333333333,
          label: "1/8T"
        },
        {
          value: 0.5,
          label: "1/8"
        },
        {
          value: 0.75,
          label: "1/8."
        },
        {
          value: 1,
          label: "1/4"
        },
        {
          value: 1.5,
          label: "1/4."
        }
      ],
      default: 0.75,
      unit: "beats",
      scope: "project",
      engine: "echoTime"
    },
    {
      id: "performance.loopBars",
      label: "Loop",
      kind: "enum",
      options: [
        {
          value: 0,
          label: "Off"
        },
        {
          value: 1,
          label: "1"
        },
        {
          value: 2,
          label: "2"
        },
        {
          value: 4,
          label: "4"
        },
        {
          value: 8,
          label: "8"
        },
        {
          value: 16,
          label: "16"
        }
      ],
      default: 0,
      unit: "bars",
      scope: "performance",
      engine: "loop"
    },
    {
      id: "performance.echoThrow",
      label: "Echo throw",
      kind: "toggle",
      default: false,
      unit: "on",
      scope: "performance",
      engine: "echo"
    }
  ],
  stemParameters: [
    {
      id: "volume",
      label: "Volume",
      kind: "continuous",
      min: 0,
      max: 1,
      step: 0.01,
      default: "track",
      unit: "gain",
      taper: "linear",
      scope: "project",
      engine: "volume"
    },
    {
      id: "send",
      label: "Echo send",
      kind: "continuous",
      min: 0,
      max: 1,
      step: 0.01,
      default: "stem",
      defaults: {
        kick: 0,
        clap: 0.05,
        hats: 0.06,
        bass: 0,
        stab: 0.16,
        lead: 0.3,
        pad: 0.2,
        arp: 0.28
      },
      unit: "ratio",
      taper: "linear",
      scope: "project",
      engine: "send"
    },
    {
      id: "muted",
      label: "Cut",
      kind: "toggle",
      default: false,
      unit: "on",
      scope: "project",
      engine: "mute"
    },
    {
      id: "solo",
      label: "Solo",
      kind: "toggle",
      default: false,
      unit: "on",
      scope: "project",
      engine: "solo"
    }
  ]
};

// contracts/scenes.json
var scenes_default = {
  $comment: "Scene slots and factory recipes, read by frontend/lib/contract.ts, App\\Support\\Project\\Contract and engine-core/tests. sceneVector is both the list of parameters a scene holds and the order of indices 32..43 of the engine's scene vector (docs/NIGHT3_PROTOCOL.md). A recipe is relative to the track: scale multiplies the track's own level for that stem, cut mutes it, and a stem not listed keeps the track's level. Params not listed take their registry default.",
  contract: "bckgrnd-msc/scenes",
  version: 1,
  slots: ["full", "sparse", "build", "drop"],
  sceneVector: [
    "fx.filter",
    "fx.filterQ",
    "fx.low",
    "fx.mid",
    "fx.high",
    "fx.echoTime",
    "fx.echoFeedback",
    "fx.echoReturn",
    "fx.reverbMix",
    "fx.reverbDecay",
    "fx.width",
    "fx.stereo"
  ],
  factory: [
    {
      id: "full",
      name: "Full",
      description: "The track as written: every part at its own level, effects at their defaults.",
      stems: {},
      params: {}
    },
    {
      id: "sparse",
      name: "Sparse",
      description: "The breakdown. Hats, bass and pad carry it; the kick, clap and top parts step out.",
      stems: {
        kick: { cut: true },
        clap: { cut: true },
        stab: { cut: true },
        lead: { cut: true },
        arp: { cut: true },
        pad: { scale: 1 },
        bass: { scale: 0.85 }
      },
      params: {
        "fx.reverbMix": 0.14
      }
    },
    {
      id: "build",
      name: "Build",
      description: "Reduce the bass, keep the hats, and darken the mix before the return.",
      stems: {
        bass: { scale: 0.45 },
        kick: { scale: 0.75 },
        lead: { scale: 0.7 },
        stab: { scale: 0.8 },
        pad: { scale: 0.9 }
      },
      params: {
        "fx.filter": 0.62,
        "fx.filterQ": 1.6,
        "fx.low": 0.7,
        "fx.echoFeedback": 0.42,
        "fx.reverbMix": 0.12
      }
    },
    {
      id: "drop",
      name: "Drop",
      description: "The return. Kick and bass back at full, the filter open, the lead and stab back in, the pad tucked under.",
      stems: {
        pad: { scale: 0.75 },
        arp: { scale: 0.85 }
      },
      params: {
        "fx.filter": 1,
        "fx.echoFeedback": 0.25,
        "fx.reverbMix": 0.05
      }
    }
  ]
};

// contracts/patterns.json
var patterns_default = {
  $comment: "The pattern registry: which lanes a project may override, how musical positions are measured, and the limits every reader enforces. Read by frontend/lib/patterns.ts and App\\Support\\Project\\Patterns, and by the engine's tests for the lane order. See contracts/README.md, Patterns.",
  contract: "bckgrnd-msc/patterns",
  version: 1,
  unit: "sixteenth",
  steps: 256,
  stepsPerBar: 16,
  maxEvents: 256,
  maxNotes: 6,
  pitch: { min: 0, max: 127 },
  lanes: [
    { id: "kick", stem: "kick", kind: "drum", label: "Kick", prefix: "k", engine: 0, editable: true, velocity: 0.95 },
    { id: "clap", stem: "clap", kind: "drum", label: "Clap", prefix: "c", engine: 1, editable: true, velocity: 0.85 },
    { id: "hat", stem: "hats", kind: "drum", label: "Closed hat", prefix: "h", engine: 2, editable: true, velocity: 0.6 },
    { id: "hatOpen", stem: "hats", kind: "drum", label: "Open hat", prefix: "o", engine: 3, editable: true, velocity: 0.55 },
    { id: "bass", stem: "bass", kind: "notes", label: "Bass", prefix: "b", engine: 4, editable: true, velocity: 0.9, range: [24, 60] },
    { id: "stab", stem: "stab", kind: "notes", label: "Stab", prefix: "s", engine: 5, editable: false, velocity: 0.6, range: [36, 96] },
    { id: "lead", stem: "lead", kind: "notes", label: "Lead", prefix: "l", engine: 6, editable: true, velocity: 0.7, range: [48, 96] },
    { id: "pad", stem: "pad", kind: "notes", label: "Pad", prefix: "p", engine: 7, editable: false, velocity: 0.5, range: [36, 96] },
    { id: "arp", stem: "arp", kind: "notes", label: "Arp", prefix: "a", engine: 8, editable: false, velocity: 0.5, range: [48, 108] }
  ],
  originKinds: ["edit", "paste", "humanize", "variation", "scene", "harmony", "melody"]
};

// frontend/lib/patterns.ts
var STEPS = patterns_default.steps;
var STEPS_PER_BAR = patterns_default.stepsPerBar;
var BARS = STEPS / STEPS_PER_BAR;
var MAX_NOTES = patterns_default.maxNotes;
var LANES = patterns_default.lanes;
var LANE_IDS = LANES.map((l) => l.id);
var ORIGIN_KINDS = patterns_default.originKinds;
function laneSpec(id) {
  const spec = LANES.find((l) => l.id === id);
  if (!spec) throw new Error(`unknown lane ${id}`);
  return spec;
}
function resolvedArrangement(source, patterns) {
  const out = structuredClone(source);
  for (const lane of LANE_IDS) {
    const p = patterns[lane];
    if (!p) continue;
    if (laneSpec(lane).kind === "drum") {
      const hits = Array(STEPS).fill(0);
      for (const e of p.events) hits[e.step] = e.vel;
      out[lane] = hits;
    } else {
      const notes = Array(STEPS).fill(null);
      for (const e of p.events) notes[e.step] = { notes: [...e.notes], len: e.len, vel: e.vel, accent: e.accent };
      out[lane] = notes;
    }
  }
  return out;
}
var isFactoryRef = (p) => "factory" in p;
var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var isNum = (v) => typeof v === "number" && Number.isFinite(v);
var ID = /^[A-Za-z0-9_-]{1,64}$/;
var EVENT_ID = /^[A-Za-z0-9_-]{1,24}$/;
var isEmptyMap = (v) => isObj(v) && Object.keys(v).length === 0 || Array.isArray(v) && v.length === 0;
function fail(where, why) {
  throw new Error(`Patterns are malformed: ${where}: ${why}`);
}
function readPattern(raw, lane, where) {
  const spec = LANES.find((l) => l.id === lane);
  if (!spec) fail(where, `unknown lane ${JSON.stringify(lane)}`);
  const at = `${where} ${lane}`;
  if (!isObj(raw)) fail(at, "expected an object");
  const p = raw;
  const allowed = ["id", "revision", "lane", "length", "events", "origin"];
  const extra = Object.keys(p).filter((k) => !allowed.includes(k));
  if (extra.length) fail(at, `unknown keys ${JSON.stringify(extra)}`);
  for (const k of ["id", "revision", "lane", "length", "events"]) if (!(k in p)) fail(at, `missing ${k}`);
  if (typeof p.id !== "string" || !ID.test(p.id)) fail(at, "id must be 1 to 64 letters, digits, - or _");
  if (typeof p.revision !== "number" || !Number.isInteger(p.revision) || p.revision < 1) {
    fail(at, "revision must be a whole number of at least 1");
  }
  if (p.lane !== lane) fail(at, `is stored under ${lane} but says ${JSON.stringify(p.lane)}`);
  if (p.length !== STEPS) fail(at, `length must be ${STEPS}`);
  if (!Array.isArray(p.events)) fail(at, "events must be a list");
  if (p.events.length > patterns_default.maxEvents) fail(at, `more than ${patterns_default.maxEvents} events`);
  const seenIds = /* @__PURE__ */ new Set();
  const seenSteps = /* @__PURE__ */ new Set();
  const events = p.events.map((raw2, i) => {
    const e = raw2;
    const where2 = `${at} event ${i}`;
    if (!isObj(raw2)) fail(where2, "expected an object");
    const keys = spec.kind === "drum" ? ["id", "step", "vel"] : ["id", "step", "notes", "len", "vel", "accent"];
    const present = Object.keys(e);
    if (present.length !== keys.length || !keys.every((k) => present.includes(k))) {
      fail(where2, `must have exactly ${keys.join(", ")}`);
    }
    if (typeof e.id !== "string" || !EVENT_ID.test(e.id)) fail(where2, "id must be 1 to 24 letters, digits, - or _");
    if (seenIds.has(e.id)) fail(where2, `repeats id ${e.id}`);
    seenIds.add(e.id);
    if (typeof e.step !== "number" || !Number.isInteger(e.step) || e.step < 0 || e.step >= STEPS) {
      fail(where2, `step must be a whole number from 0 to ${STEPS - 1}`);
    }
    if (seenSteps.has(e.step)) fail(where2, `a second event on step ${e.step}`);
    seenSteps.add(e.step);
    if (!isNum(e.vel) || e.vel <= 0 || e.vel > 1) fail(where2, "vel must be above 0 and at most 1");
    if (spec.kind === "drum") return { id: e.id, step: e.step, vel: e.vel };
    const notes = e.notes;
    if (!Array.isArray(notes) || notes.length < 1 || notes.length > MAX_NOTES) {
      fail(where2, `notes must hold 1 to ${MAX_NOTES} pitches`);
    }
    for (const n of notes) {
      if (!isNum(n) || n < patterns_default.pitch.min || n > patterns_default.pitch.max) {
        fail(where2, `every pitch must be from ${patterns_default.pitch.min} to ${patterns_default.pitch.max}`);
      }
    }
    if (!isNum(e.len) || e.len <= 0 || e.step + e.len > STEPS) {
      fail(where2, `len must be above 0 and end by step ${STEPS}`);
    }
    if (typeof e.accent !== "boolean") fail(where2, "accent must be true or false");
    return {
      id: e.id,
      step: e.step,
      notes: [...notes],
      len: e.len,
      vel: e.vel,
      accent: e.accent
    };
  });
  events.sort((a, b) => a.step - b.step);
  const out = { id: p.id, revision: p.revision, lane, length: STEPS, events };
  if ("origin" in p) {
    const o = p.origin;
    if (!isObj(o) || typeof o.kind !== "string" || !ORIGIN_KINDS.includes(o.kind)) {
      fail(at, `origin must be an object whose kind is one of ${ORIGIN_KINDS.join(", ")}`);
    }
    out.origin = JSON.parse(JSON.stringify(o));
  }
  return out;
}
function readPatterns(raw, where = "patterns") {
  if (raw === void 0 || isEmptyMap(raw)) return {};
  if (!isObj(raw)) fail(where, "expected an object of lanes");
  const out = {};
  for (const key of Object.keys(raw)) {
    if (!LANE_IDS.includes(key)) fail(where, `unknown lane ${JSON.stringify(key)}`);
  }
  for (const lane of LANE_IDS) {
    if (lane in raw) out[lane] = readPattern(raw[lane], lane, where);
  }
  return out;
}
function readScenePatterns(raw, slot) {
  const where = `slot ${slot} patterns`;
  if (raw === void 0 || isEmptyMap(raw)) return {};
  if (!isObj(raw)) fail(where, "expected an object of lanes");
  const out = {};
  for (const key of Object.keys(raw)) {
    if (!LANE_IDS.includes(key)) fail(where, `unknown lane ${JSON.stringify(key)}`);
  }
  for (const lane of LANE_IDS) {
    if (!(lane in raw)) continue;
    const v = raw[lane];
    if (isObj(v) && "factory" in v) {
      if (Object.keys(v).length !== 1 || v.factory !== true) fail(`${where} ${lane}`, 'a factory reference is exactly {"factory": true}');
      out[lane] = { factory: true };
    } else {
      out[lane] = readPattern(v, lane, where);
    }
  }
  return out;
}
function readLocks(raw) {
  const where = "locks";
  if (raw === void 0) return { lanes: [], events: {} };
  if (!isObj(raw)) fail(where, "expected an object with lanes and events");
  const r = raw;
  const keys = Object.keys(r);
  if (keys.length !== 2 || !keys.includes("lanes") || !keys.includes("events")) fail(where, "must have exactly lanes and events");
  if (!Array.isArray(r.lanes)) fail(where, "lanes must be a list");
  for (const l of r.lanes) if (!LANE_IDS.includes(l)) fail(where, `unknown lane ${JSON.stringify(l)}`);
  const lanes = LANE_IDS.filter((l) => r.lanes.includes(l));
  if (!isEmptyMap(r.events) && !isObj(r.events)) fail(where, "events must be an object of lanes");
  const events = {};
  const given = isObj(r.events) ? r.events : {};
  for (const key of Object.keys(given)) if (!LANE_IDS.includes(key)) fail(where, `unknown lane ${JSON.stringify(key)}`);
  for (const lane of LANE_IDS) {
    if (!(lane in given)) continue;
    const ids = given[lane];
    if (!Array.isArray(ids)) fail(where, `events ${lane} must be a list`);
    for (const id of ids) if (typeof id !== "string" || !EVENT_ID.test(id)) fail(where, `events ${lane} has a bad id`);
    const unique = [...new Set(ids)].sort();
    if (unique.length) events[lane] = unique;
  }
  return { lanes, events };
}
var DRUM_FIELD = {
  kick: "kick",
  clap: "clap",
  hat: "hat",
  hatOpen: "hatOpen"
};
var factoryEventId = (lane, step) => `${laneSpec(lane).prefix}${step}`;
function factoryPattern(track, lane) {
  const spec = laneSpec(lane);
  const events = [];
  if (spec.kind === "drum") {
    const field = DRUM_FIELD[lane];
    track[field].forEach((v, step) => {
      if (v > 0 && step < STEPS) events.push({ id: factoryEventId(lane, step), step, vel: v });
    });
  } else {
    track[lane].forEach((e, step) => {
      if (!e || step >= STEPS) return;
      events.push({
        id: factoryEventId(lane, step),
        step,
        notes: [...e.notes],
        len: Math.min(e.len, STEPS - step),
        vel: e.vel,
        accent: Boolean(e.accent)
      });
    });
  }
  return { id: `factory-${lane}`, revision: 1, lane, length: STEPS, events };
}
var NOTE_WIDTH = 5 + MAX_NOTES;
function compileLanes(lanes) {
  let size = 1;
  for (const p of lanes) size += 3 + (laneSpec(p.lane).kind === "drum" ? STEPS : p.events.length * NOTE_WIDTH);
  const out = new Float32Array(size);
  let k = 0;
  out[k++] = lanes.length;
  for (const p of lanes) {
    const spec = laneSpec(p.lane);
    out[k++] = spec.engine;
    if (spec.kind === "drum") {
      out[k++] = 0;
      out[k++] = STEPS;
      for (const e of p.events) out[k + e.step] = e.vel;
      k += STEPS;
    } else {
      out[k++] = 1;
      out[k++] = p.events.length;
      for (const raw of p.events) {
        const e = raw;
        out[k] = e.step;
        out[k + 1] = e.len;
        out[k + 2] = e.vel;
        out[k + 3] = e.accent ? 1 : 0;
        out[k + 4] = e.notes.length;
        for (let i = 0; i < MAX_NOTES; i += 1) out[k + 5 + i] = e.notes[i] ?? -1;
        k += NOTE_WIDTH;
      }
    }
  }
  return out;
}

// contracts/harmony.json
var harmony_default = {
  $comment: "The harmony registry (Night 16): keys, scales, diatonic chords, progression presets and every library track's own progression. Read by frontend/lib/harmony.ts and App\\Support\\Project\\Harmony. A progression names one chord per bar as a scale degree (1 to 7) of the key and scale; bar b of the 16-bar song plays chord b mod length. The rules that move notes are in contracts/README.md, Harmony.",
  contract: "bckgrnd-msc/harmony",
  version: 1,
  keys: ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"],
  scales: {
    major: {
      label: "Major",
      steps: [0, 2, 4, 5, 7, 9, 11],
      qualities: ["maj", "min", "min", "maj", "maj", "min", "dim"]
    },
    minor: {
      label: "Minor",
      steps: [0, 2, 3, 5, 7, 8, 10],
      qualities: ["min", "dim", "maj", "min", "min", "maj", "maj"]
    }
  },
  lengths: [4, 8],
  noteLanes: ["bass", "stab", "lead", "pad", "arp"],
  presets: [
    {
      id: "classic",
      name: "Classic",
      major: [1, 5, 6, 4, 1, 5, 4, 5],
      minor: [1, 7, 6, 7, 1, 7, 6, 5]
    },
    {
      id: "cinematic",
      name: "Cinematic",
      major: [6, 4, 1, 5, 6, 4, 5, 5],
      minor: [1, 6, 3, 7, 1, 6, 4, 7]
    },
    {
      id: "smooth",
      name: "Smooth",
      major: [2, 5, 1, 6, 2, 5, 1, 1],
      minor: [4, 7, 3, 6, 4, 5, 1, 1]
    },
    {
      id: "minimal",
      name: "Minimal",
      major: [1, 1, 4, 4, 1, 1, 4, 5],
      minor: [1, 1, 6, 6, 1, 1, 7, 7]
    }
  ],
  tracks: {
    warehouse: { key: 9, scale: "minor", chords: [1, 1, 6, 5] },
    basement: { key: 5, scale: "minor", chords: [1, 3, 7, 4] },
    tunnel: { key: 7, scale: "minor", chords: [1, 6, 3, 7] },
    drive: { key: 2, scale: "minor", chords: [1, 6, 3, 7] },
    glass: { key: 4, scale: "minor", chords: [1, 6, 3, 5] },
    acid: { key: 9, scale: "minor", chords: [1, 1, 1, 1] },
    cipher: { key: 2, scale: "minor", chords: [1, 6, 4, 5] },
    boulevard: { key: 0, scale: "minor", chords: [1, 6, 4, 5] },
    rain: { key: 9, scale: "minor", chords: [1, 4, 6, 5] },
    study: { key: 2, scale: "minor", chords: [1, 4, 7, 5] },
    porch: { key: 5, scale: "major", chords: [1, 4, 5, 1] },
    tape: { key: 0, scale: "major", chords: [1, 6, 2, 5] },
    nightbus: { key: 4, scale: "minor", chords: [1, 6, 3, 5] },
    kettle: { key: 10, scale: "major", chords: [2, 5, 1, 6] },
    southside: { key: 5, scale: "minor", chords: [1, 6, 7, 5] },
    pirate: { key: 7, scale: "minor", chords: [1, 6, 3, 7] },
    bricks: { key: 2, scale: "minor", chords: [1, 6, 3, 7] },
    ravetape: { key: 4, scale: "minor", chords: [1, 1, 6, 7] },
    lowtide: { key: 3, scale: "major", chords: [1, 6, 4, 5] },
    slipstream: { key: 9, scale: "minor", chords: [1, 6, 4, 5] }
  }
};

// frontend/lib/harmony.ts
var KEY_NAMES = harmony_default.keys;
var SCALE_IDS = Object.keys(harmony_default.scales);
var SCALE_LABEL = Object.fromEntries(SCALE_IDS.map((s) => [s, harmony_default.scales[s].label]));
var LENGTHS = harmony_default.lengths;
var HARMONY_LANES = harmony_default.noteLanes;
var PRESETS = harmony_default.presets;
var BARS_IN_SONG = STEPS / STEPS_PER_BAR;
var steps = (s) => harmony_default.scales[s].steps;
var quality = (s, degree) => harmony_default.scales[s].qualities[degree - 1];
var ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
function roman(scale, degree) {
  const q = quality(scale, degree);
  const r = ROMAN[degree - 1];
  return q === "maj" ? r : q === "min" ? r.toLowerCase() : `${r.toLowerCase()}\xB0`;
}
var rootOf = (key, scale, degree) => (key + steps(scale)[degree - 1]) % 12;
function chordName(key, scale, degree) {
  const q = quality(scale, degree);
  return `${KEY_NAMES[rootOf(key, scale, degree)]}${q === "min" ? "m" : q === "dim" ? "dim" : ""}`;
}
var keyLabel = (h) => `${KEY_NAMES[h.key]} ${h.scale}`;
function describe(h) {
  const names = h.chords.map((d) => chordName(h.key, h.scale, d)).join(" | ");
  const numerals = h.chords.map((d) => roman(h.scale, d)).join(" ");
  return `${keyLabel(h)} \xB7 ${names} (${numerals})`;
}
var TRACKS = harmony_default.tracks;
function originalHarmony(trackId) {
  const t = TRACKS[trackId];
  return t ? { key: t.key, scale: t.scale, bars: t.chords.length, chords: [...t.chords] } : null;
}
var chordAt = (h, bar) => h.chords[(bar % h.bars + h.bars) % h.bars];
function sameChords(a, b) {
  if (a.key !== b.key || a.scale !== b.scale) return false;
  for (let bar = 0; bar < BARS_IN_SONG; bar += 1) if (chordAt(a, bar) !== chordAt(b, bar)) return false;
  return true;
}
var sameHarmony = (a, b) => a.key === b.key && a.scale === b.scale && a.bars === b.bars && a.chords.every((c, i) => c === b.chords[i]);
function withLength(h, bars) {
  return { ...h, bars, chords: Array.from({ length: bars }, (_, i) => h.chords[i % h.bars]) };
}
function withPreset(h, preset) {
  return { ...h, chords: preset[h.scale].slice(0, h.bars) };
}
var isObj2 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function readHarmony(raw) {
  const fail2 = (why) => {
    throw new Error(`Harmony is malformed: ${why}`);
  };
  if (!isObj2(raw)) fail2("expected an object");
  const h = raw;
  const keys = Object.keys(h);
  if (keys.length !== 4 || !["key", "scale", "bars", "chords"].every((k) => keys.includes(k))) {
    fail2("must have exactly key, scale, bars and chords");
  }
  if (typeof h.key !== "number" || !Number.isInteger(h.key) || h.key < 0 || h.key > 11) fail2("key must be a whole number from 0 to 11");
  if (typeof h.scale !== "string" || !SCALE_IDS.includes(h.scale)) fail2(`scale must be one of ${SCALE_IDS.join(", ")}`);
  if (typeof h.bars !== "number" || !LENGTHS.includes(h.bars)) fail2(`bars must be one of ${LENGTHS.join(", ")}`);
  if (!Array.isArray(h.chords) || h.chords.length !== h.bars) fail2("chords must hold one degree per bar");
  for (const c of h.chords) {
    if (typeof c !== "number" || !Number.isInteger(c) || c < 1 || c > 7) fail2("every chord must be a degree from 1 to 7");
  }
  return { key: h.key, scale: h.scale, bars: h.bars, chords: [...h.chords] };
}
var near7 = (x) => ((x + 3) % 7 + 7) % 7 - 3;
var near12 = (x) => ((x + 6) % 12 + 12) % 12 - 6;
var tonicOf = (h, orig) => orig.key + near12(h.key - orig.key);
var shiftOf = (h, orig, bar) => near7(chordAt(h, bar) - chordAt(orig, bar));
function toStep(p, tonic, scale) {
  const rel = p - tonic;
  const oct = Math.floor(rel / 12);
  const r = rel - oct * 12;
  const st = steps(scale);
  let i = 0;
  while (i < 6 && st[i + 1] <= r) i += 1;
  return [oct * 7 + i, r - st[i]];
}
function fromStep(step, acc, tonic, scale) {
  const oct = Math.floor(step / 7);
  return tonic + oct * 12 + steps(scale)[step - oct * 7] + acc;
}
var signature = (m, bar) => `${shiftOf(m.to, m.orig, bar) - shiftOf(m.from, m.orig, bar)}:${keepsAccidentals(m, bar) ? 1 : 0}:${tonicOf(m.to, m.orig) - tonicOf(m.from, m.orig)}`;
var keepsAccidentals = (m, bar) => m.from.scale === m.to.scale && chordAt(m.from, bar) === chordAt(m.to, bar);
function movePitch(p, bar, m) {
  const [step, acc] = toStep(p, tonicOf(m.from, m.orig), m.from.scale);
  const next = step + shiftOf(m.to, m.orig, bar) - shiftOf(m.from, m.orig, bar);
  return fromStep(next, keepsAccidentals(m, bar) ? acc : 0, tonicOf(m.to, m.orig), m.to.scale);
}
function fit(notes, h, orig, bar) {
  const tonic = tonicOf(h, orig);
  const root = chordAt(h, bar) - 1;
  let n = 0;
  for (const p of notes) {
    const rel = ((toStep(p, tonic, h.scale)[0] - root) % 7 + 7) % 7;
    if (rel === 0 || rel === 2 || rel === 4) n += 1;
  }
  return n;
}
function barOf(e, m) {
  const bar = Math.floor(e.step / STEPS_PER_BAR);
  if (e.step % STEPS_PER_BAR < STEPS_PER_BAR - 2) return bar;
  const next = (bar + 1) % BARS_IN_SONG;
  if (signature(m, next) === signature(m, bar)) return bar;
  return fit(e.notes, m.from, m.orig, next) > fit(e.notes, m.from, m.orig, bar) ? next : bar;
}
function inRange(p, lo, hi, was) {
  let q = p;
  if (was >= lo && was <= hi) {
    while (q > hi) q -= 12;
    while (q < lo) q += 12;
  }
  while (q > 127) q -= 12;
  while (q < 0) q += 12;
  return q;
}
function movedNotes(notes, bar, m, lo, hi) {
  const out = [];
  for (const p of notes) {
    const q = inRange(movePitch(p, bar, m), lo, hi, p);
    if (!out.includes(q)) out.push(q);
  }
  return out;
}
function moveEvents(lane, events, m) {
  if (sameChords(m.from, m.to)) return events.map((e) => ({ ...e, notes: [...e.notes] }));
  const [lo, hi] = laneSpec(lane).range ?? [0, 127];
  const starts = new Set(events.map((e) => e.step));
  const ids = new Set(events.map((e) => e.id));
  const out = [];
  for (const e of events) {
    const bar = barOf(e, m);
    const end = e.step + e.len;
    const cuts = [];
    let sig = signature(m, bar);
    for (let b = Math.floor(e.step / STEPS_PER_BAR) + 1; b * STEPS_PER_BAR < end; b += 1) {
      const s = signature(m, b);
      if (s !== sig) {
        cuts.push(b * STEPS_PER_BAR);
        sig = s;
      }
    }
    const firstCut = cuts[0] ?? end;
    out.push({ ...e, len: firstCut - e.step, notes: movedNotes(e.notes, bar, m, lo, hi) });
    for (let i = 0; i < cuts.length; i += 1) {
      const at = cuts[i];
      if (starts.has(at)) break;
      let id = `${e.id}h${at / STEPS_PER_BAR}`.slice(0, 24);
      for (let k = 2; ids.has(id); k += 1) id = `${e.id.slice(0, 18)}h${at / STEPS_PER_BAR}x${k}`;
      ids.add(id);
      starts.add(at);
      const until = cuts[i + 1] ?? end;
      out.push({ id, step: at, len: until - at, vel: e.vel, accent: false, notes: movedNotes(e.notes, at / STEPS_PER_BAR, m, lo, hi) });
    }
  }
  return out.sort((a, b) => a.step - b.step);
}
var isHarmonyOrigin = (o) => o?.kind === "harmony";
var fromFactory = (p) => !p || isHarmonyOrigin(p.origin) && p.origin.base === "factory";
function harmonyChange(track, working, current, next) {
  const orig = originalHarmony(track.id);
  if (!orig) return {};
  const out = {};
  const backToOriginal = sameChords(next, orig);
  for (const lane of HARMONY_LANES) {
    const have = working[lane];
    let events;
    let base;
    if (fromFactory(have)) {
      if (backToOriginal) {
        if (have) out[lane] = null;
        continue;
      }
      base = "factory";
      events = moveEvents(lane, factoryPattern(track, lane).events, { from: orig, to: next, orig });
    } else {
      const from = isHarmonyOrigin(have.origin) && harmonyOf(have.origin) || current;
      if (sameChords(from, next)) continue;
      base = "pattern";
      events = moveEvents(lane, have.events, { from, to: next, orig });
    }
    const was = have ?? factoryPattern(track, lane);
    if (JSON.stringify(events) === JSON.stringify(was.events)) continue;
    out[lane] = {
      id: was.id.startsWith("factory-") ? `p-${lane}` : was.id,
      revision: was.revision + 1,
      lane,
      length: STEPS,
      events,
      origin: { kind: "harmony", base, key: next.key, scale: next.scale, bars: next.bars, chords: [...next.chords] }
    };
  }
  return out;
}
function harmonyOf(o) {
  try {
    return readHarmony({ key: o.key, scale: o.scale, bars: o.bars, chords: o.chords });
  } catch {
    return null;
  }
}
function triad(h, degree) {
  const st = steps(h.scale);
  return [0, 2, 4].map((k) => (h.key + st[(degree - 1 + k) % 7]) % 12);
}
var scalePitchClasses = (h) => steps(h.scale).map((s) => (h.key + s) % 12);
function withHarmony(project, track, next) {
  const orig = originalHarmony(track.id);
  if (!orig) throw new Error(`Track ${track.id} records no harmony.`);
  if (project.trackId !== track.id) throw new Error("The project is for another track.");
  const target = next ? readHarmony(next) : orig;
  const change = harmonyChange(track, project.patterns, project.harmony ?? orig, target);
  const patterns = { ...project.patterns };
  for (const lane of Object.keys(change)) {
    const p = change[lane];
    if (p) patterns[lane] = p;
    else delete patterns[lane];
  }
  const ordered = {};
  for (const lane of Object.keys(patterns).sort((a, b) => laneSpec(a).engine - laneSpec(b).engine)) ordered[lane] = patterns[lane];
  const out = { ...structuredClone(project), patterns: ordered };
  delete out.harmony;
  if (!sameHarmony(target, orig)) out.harmony = structuredClone(target);
  return out;
}

// contracts/dynamics.json
var dynamics_default = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $comment: "The mix bus compressor (version 1.1, ADR-037, docs/NIGHT23_SPEC.md). One project-global stage on the master, after the EQ and tape filter and before the master level and the output limiter. Not part of any scene, take or arrangement event. A project carries `dynamics` (project version 6) only when it differs from `default`; a project without it is bypassed and renders exactly as before. `vector` is the order of the engine's `set_dynamics` values (enabled as 0 or 1). Readers refuse a `dynamics` that is missing a key, carries an unknown one, or holds a value that is not finite or is outside its range: nothing is clamped. Read by frontend/lib/dynamics.ts, App\\Support\\Project\\Dynamics, engine-core/tests/dynamics_contract.rs and the MCP.",
  contract: "bckgrnd-msc/dynamics",
  version: 1,
  scope: "project",
  engine: "dynamics",
  vector: ["enabled", "thresholdDb", "ratio", "attackMs", "releaseMs", "kneeDb", "makeupDb", "mix"],
  parameters: [
    { id: "enabled", label: "Compressor", kind: "toggle", default: false },
    { id: "thresholdDb", label: "Threshold", kind: "continuous", min: -60, max: 0, step: 0.5, default: -18, unit: "dB", taper: "linear" },
    { id: "ratio", label: "Ratio", kind: "continuous", min: 1, max: 20, step: 0.1, default: 2, unit: "ratio", taper: "log" },
    { id: "attackMs", label: "Attack", kind: "continuous", min: 0.1, max: 100, step: 0.1, default: 12, unit: "ms", taper: "log" },
    { id: "releaseMs", label: "Release", kind: "continuous", min: 20, max: 1e3, step: 1, default: 140, unit: "ms", taper: "log" },
    { id: "kneeDb", label: "Knee", kind: "continuous", min: 0, max: 12, step: 0.5, default: 6, unit: "dB", taper: "linear" },
    { id: "makeupDb", label: "Makeup", kind: "continuous", min: 0, max: 12, step: 0.5, default: 0, unit: "dB", taper: "linear" },
    { id: "mix", label: "Mix", kind: "continuous", min: 0, max: 1, step: 0.01, default: 1, unit: "ratio", taper: "linear" }
  ],
  default: { enabled: false, thresholdDb: -18, ratio: 2, attackMs: 12, releaseMs: 140, kneeDb: 6, makeupDb: 0, mix: 1 },
  presets: [
    { id: "gentle-glue", name: "Gentle Glue", values: { thresholdDb: -18, ratio: 2, attackMs: 12, releaseMs: 140, kneeDb: 6, makeupDb: 0, mix: 1 } },
    { id: "punch", name: "Punch", values: { thresholdDb: -20, ratio: 4, attackMs: 25, releaseMs: 100, kneeDb: 6, makeupDb: 0, mix: 1 } },
    { id: "parallel", name: "Parallel", values: { thresholdDb: -24, ratio: 4, attackMs: 8, releaseMs: 120, kneeDb: 6, makeupDb: 0, mix: 0.35 } },
    { id: "podcast-bed", name: "Podcast Bed", values: { thresholdDb: -20, ratio: 2.5, attackMs: 15, releaseMs: 200, kneeDb: 6, makeupDb: 0, mix: 1 } }
  ],
  presetRule: "Picking a preset turns the compressor on and sets every value but `enabled` to the preset's, as one edit. Presets are starting points, not loudness targets: makeup stays 0 dB. Podcast Bed evens out a music bed; it does not duck under a voice (that is the MCP's job, outside the project).",
  telemetry: "The engine reports the deepest gain reduction (dB, 0 or negative) since the last read, at the worklet's telemetry rate. A bypassed stage reports nothing (NaN), never 0 dB."
};

// frontend/lib/project-setting.ts
var isObj3 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function projectSetting(name, contract) {
  const keys = contract.vector;
  const specs = contract.parameters.filter((p) => p.kind === "continuous");
  const choices = contract.parameters.filter((p) => p.kind === "choice");
  const defaults = Object.freeze({ ...contract.default });
  const presets = contract.presets;
  const byId3 = new Map(specs.map((s) => [s.id, s]));
  const optionsOf = new Map(choices.map((c) => [c.id, c.options]));
  function spec(id) {
    const found = byId3.get(id);
    if (!found) throw new Error(`unknown ${name} value: ${id}`);
    return found;
  }
  function read(raw) {
    if (!isObj3(raw)) throw new Error(`${name} must be an object.`);
    const unknown = Object.keys(raw).filter((k) => !keys.includes(k));
    if (unknown.length) throw new Error(`${name} has an unknown key: ${unknown.sort()[0]}.`);
    for (const k of keys) if (!(k in raw)) throw new Error(`${name} is missing ${k}.`);
    if (typeof raw.enabled !== "boolean") throw new Error(`${name} enabled must be true or false.`);
    for (const { id, options } of choices) {
      if (!options.includes(raw[id])) throw new Error(`${name} ${id} must be ${options.join(" or ")}.`);
    }
    for (const s of specs) {
      const v = raw[s.id];
      if (typeof v !== "number" || !Number.isFinite(v) || v < s.min || v > s.max) {
        throw new Error(`${name} ${s.id} must be a number from ${s.min} to ${s.max}.`);
      }
    }
    return Object.fromEntries(keys.map((k) => [k, raw[k]]));
  }
  const isDefault = (d) => !d || keys.every((k) => d[k] === defaults[k]);
  const vector = (d) => Float32Array.from(keys.map((k) => {
    if (k === "enabled") return d.enabled ? 1 : 0;
    const options = optionsOf.get(k);
    return options ? options.indexOf(d[k]) : d[k];
  }));
  const matchPreset2 = (d) => presets.find((p) => Object.keys(p.values).every((k) => p.values[k] === d[k])) ?? null;
  function withPreset3(id) {
    const preset = presets.find((p) => p.id === id);
    if (!preset) throw new Error(`No ${name} preset ${id}.`);
    return { enabled: true, ...preset.values };
  }
  function withValue2(d, id, value) {
    const s = spec(id);
    if (!Number.isFinite(value)) return d;
    return { ...d, [id]: Math.min(s.max, Math.max(s.min, value)) };
  }
  return { keys, specs, defaults, presets, spec, read, isDefault, vector, matchPreset: matchPreset2, withPreset: withPreset3, withValue: withValue2 };
}

// frontend/lib/dynamics.ts
var setting = projectSetting("dynamics", dynamics_default);
var DYNAMICS_VECTOR = setting.keys;
var DYNAMICS_KEYS = setting.keys;
var DYNAMICS_DEFAULT = setting.defaults;
var DYNAMICS_SPECS = setting.specs;
var DYNAMICS_PRESETS = setting.presets;
var dynamicsSpec = setting.spec;
var readDynamics = setting.read;
var isDefaultDynamics = setting.isDefault;
var dynamicsVector = setting.vector;
var { matchPreset, withPreset: withPreset2, withValue } = setting;
function dynamicsOf(project) {
  return { ...project.dynamics ?? DYNAMICS_DEFAULT };
}

// contracts/sidechain.json
var sidechain_default = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $comment: "Kick-keyed ducking (version 1.1, ADR-038, docs/NIGHT24_SPEC.md). One project-global setting, one detector per engine (so per deck). Not part of any scene, take or arrangement event. A project carries `sidechain` (project version 7) only when it differs from `default`; a project without it is bypassed and renders exactly as before. `vector` is the order of the engine's `set_sidechain` values (`enabled` as 0 or 1, `target` as its index in its `options`, which `targets` lists in the same order). Readers refuse a `sidechain` that is missing a key, carries an unknown one, names an unknown target, or holds a value that is not finite or is outside its range: nothing is clamped. Separate from the built-in pump of 1.0's tracks, which it multiplies, and from the MCP's ducking under a narration. Read by frontend/lib/sidechain.ts, App\\Support\\Project\\Sidechain, engine-core/tests/sidechain_contract.rs and the MCP.",
  contract: "bckgrnd-msc/sidechain",
  version: 1,
  scope: "project",
  engine: "sidechain",
  key: {
    stem: "kick",
    tap: "post-fader",
    rule: "The kick stem after its fader, mute and solo, through the key highpass (key only, never in the audio). A cut or unsoloed kick does not duck."
  },
  targets: [
    { id: "bass", label: "Bass", stems: ["bass"] },
    { id: "music", label: "Music", stems: ["bass", "stab", "lead", "pad", "arp"] }
  ],
  vector: ["enabled", "target", "amountDb", "attackMs", "releaseMs", "mix", "thresholdDb", "ratio", "kneeDb", "keyHpfHz"],
  parameters: [
    { id: "enabled", label: "Sidechain", kind: "toggle", default: false },
    { id: "target", label: "Target", kind: "choice", options: ["bass", "music"], default: "music" },
    { id: "amountDb", label: "Amount", kind: "continuous", min: 0, max: 24, step: 0.5, default: 6, unit: "dB", taper: "linear" },
    { id: "attackMs", label: "Attack", kind: "continuous", min: 0.1, max: 100, step: 0.1, default: 2, unit: "ms", taper: "log" },
    { id: "releaseMs", label: "Release", kind: "continuous", min: 20, max: 1e3, step: 1, default: 180, unit: "ms", taper: "log" },
    { id: "mix", label: "Mix", kind: "continuous", min: 0, max: 1, step: 0.01, default: 1, unit: "ratio", taper: "linear" },
    { id: "thresholdDb", label: "Threshold", kind: "continuous", min: -60, max: 0, step: 0.5, default: -30, unit: "dB", taper: "linear" },
    { id: "ratio", label: "Ratio", kind: "continuous", min: 1, max: 20, step: 0.1, default: 4, unit: "ratio", taper: "log" },
    { id: "kneeDb", label: "Knee", kind: "continuous", min: 0, max: 12, step: 0.5, default: 6, unit: "dB", taper: "linear" },
    { id: "keyHpfHz", label: "Key filter", kind: "continuous", min: 20, max: 500, step: 1, default: 20, unit: "Hz", taper: "log" }
  ],
  default: { enabled: false, target: "music", amountDb: 6, attackMs: 2, releaseMs: 180, mix: 1, thresholdDb: -30, ratio: 4, kneeDb: 6, keyHpfHz: 20 },
  presets: [
    { id: "subtle-space", name: "Subtle Space", values: { target: "music", amountDb: 3, attackMs: 5, releaseMs: 100, mix: 1, thresholdDb: -30, ratio: 4, kneeDb: 6, keyHpfHz: 20 } },
    { id: "kick-space", name: "Kick Space", values: { target: "music", amountDb: 6, attackMs: 2, releaseMs: 180, mix: 1, thresholdDb: -30, ratio: 4, kneeDb: 6, keyHpfHz: 20 } },
    { id: "deep-pump", name: "Deep Pump", values: { target: "music", amountDb: 12, attackMs: 2, releaseMs: 250, mix: 1, thresholdDb: -30, ratio: 4, kneeDb: 6, keyHpfHz: 20 } },
    { id: "tight-bass", name: "Tight Bass", values: { target: "bass", amountDb: 6, attackMs: 2, releaseMs: 80, mix: 1, thresholdDb: -30, ratio: 4, kneeDb: 6, keyHpfHz: 20 } }
  ],
  presetRule: "Picking a preset turns the sidechain on and sets every value but `enabled` to the preset's, as one edit. The amount is a maximum: the threshold, ratio and knee decide how much of it the kick reaches. At -30 dB and 4:1 every library track's kick (peaks from -10.5 to +0.5 dBFS after the fader) reaches 12 dB. Starting points, set by measurement and not yet by listening.",
  telemetry: "The engine reports the deepest gain reduction a target got (dB, 0 or negative, Mix included) and the loudest key (dBFS after the fader and key filter, -160 for silence) since the last read. A bypassed stage reports nothing (NaN), never 0 dB."
};

// frontend/lib/sidechain.ts
var setting2 = projectSetting("sidechain", sidechain_default);
var SIDECHAIN_VECTOR = setting2.keys;
var SIDECHAIN_DEFAULT = setting2.defaults;
var SIDECHAIN_SPECS = setting2.specs;
var SIDECHAIN_PRESETS = setting2.presets;
var SIDECHAIN_TARGETS = sidechain_default.targets;
var sidechainSpec = setting2.spec;
var readSidechain = setting2.read;
var isDefaultSidechain = setting2.isDefault;
var sidechainVector = setting2.vector;
var matchSidechainPreset = setting2.matchPreset;
var withSidechainPreset = setting2.withPreset;
var withSidechainValue = setting2.withValue;
function sidechainOf(project) {
  return { ...project.sidechain ?? SIDECHAIN_DEFAULT };
}

// frontend/lib/contract.ts
var PROJECT_FORMAT = "bckgrnd-msc/project";
var PROJECT_VERSION = 7;
var PARAMETERS = parameters_default.parameters;
var STEMS = parameters_default.stems;
var byId = new Map(PARAMETERS.map((p) => [p.id, p]));
function param(id) {
  const spec = byId.get(id);
  if (!spec) throw new Error(`unknown parameter: ${id}`);
  return spec;
}
var STEM_PARAMETERS = parameters_default.stemParameters;
function stemParam(id) {
  const spec = STEM_PARAMETERS.find((p) => p.id === id);
  if (!spec) throw new Error(`unknown stem parameter: ${id}`);
  return spec;
}
function stemRange(id) {
  const spec = stemParam(id);
  return { min: spec.min ?? 0, max: spec.max ?? 1, step: spec.step ?? 0.01 };
}
function defaultSend(stem) {
  return stemParam("send").defaults?.[stem] ?? 0;
}
function fixedDefault(id) {
  const d = param(id).default;
  if (d === "track") throw new Error(`${id} defaults to the track's own value`);
  return Number(d);
}
function trackDefault(id, track) {
  const d = param(id).default;
  if (d !== "track") return Number(d);
  if (id === "transport.bpm") return track.bpm;
  if (id === "transport.swing") return track.swing;
  throw new Error(`no track default for ${id}`);
}
var SCENE_SLOTS = ["full", "sparse", "build", "drop"];
var SCENE_PARAMS = scenes_default.sceneVector;
var FACTORY_SCENES = scenes_default.factory;
var PROJECT_PARAMS = PARAMETERS.filter((p) => p.scope === "project").map((p) => p.id);
function factoryScene(track, recipeId, slot, revision = 1) {
  const recipe = FACTORY_SCENES.find((r) => r.id === recipeId);
  if (!recipe) throw new Error(`No factory scene ${recipeId}`);
  const params = {};
  for (const id of SCENE_PARAMS) params[id] = recipe.params[id] ?? fixedDefault(id);
  const stems = {};
  for (const id of STEMS) {
    const rule = recipe.stems[id] ?? {};
    const level2 = track.mix[id] ?? 0.8;
    stems[id] = {
      volume: Math.max(0, Math.min(1, level2 * (rule.scale ?? 1))),
      send: defaultSend(id),
      muted: Boolean(rule.cut ?? false),
      solo: false
    };
  }
  return { slot, name: recipe.name, factory: recipeId, revision, params, stems, patterns: {}, crash: false };
}
function factoryScenes(track) {
  return { slots: SCENE_SLOTS.map((slot) => factoryScene(track, slot, slot)) };
}
function projectFromTrack(track) {
  const params = {};
  for (const id of PROJECT_PARAMS) params[id] = trackDefault(id, track);
  const stems = {};
  for (const id of STEMS) {
    stems[id] = { volume: track.mix[id] ?? 0.8, send: defaultSend(id), muted: false, solo: false };
  }
  return {
    format: PROJECT_FORMAT,
    version: PROJECT_VERSION,
    name: track.name,
    trackId: track.id,
    params,
    stems,
    patterns: {},
    locks: { lanes: [], events: {} },
    scenes: factoryScenes(track)
  };
}
function inRange2(spec, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return false;
  if (spec.kind === "enum") return (spec.options ?? []).some((o) => Math.abs(o.value - value) < 1e-9);
  return (spec.min ?? -Infinity) <= value && value <= (spec.max ?? Infinity);
}
var sameKeys = (o, keys) => {
  const k = Object.keys(o);
  return k.length === keys.length && k.every((key, i) => key === keys[i]);
};
var sameKeySet = (o, keys) => {
  const k = Object.keys(o);
  return k.length === keys.length && keys.every((key) => k.includes(key));
};
function readScenes(raw, version = PROJECT_VERSION) {
  const fail2 = (why) => {
    throw new Error(`Scenes are malformed: ${why}`);
  };
  if (!isObj4(raw) || !sameKeys(raw, ["slots"])) fail2('expected an object with only "slots"');
  const slots = raw.slots;
  if (!Array.isArray(slots) || slots.length !== SCENE_SLOTS.length) fail2(`expected ${SCENE_SLOTS.length} slots`);
  const keys = ["slot", "name", "factory", "revision", "params", "stems", "patterns", ...version >= 4 ? ["crash"] : []];
  const factoryIds = FACTORY_SCENES.map((r) => r.id);
  return {
    slots: slots.map((scene, i) => {
      const slot = SCENE_SLOTS[i];
      if (!isObj4(scene)) fail2(`slot ${slot} is not an object`);
      const sc = scene;
      const present = Object.keys(sc);
      const extra = present.filter((k) => !keys.includes(k));
      const missing = keys.filter((k) => !present.includes(k));
      if (extra.length || missing.length) {
        fail2(`slot ${slot} has keys ${JSON.stringify(extra)} and lacks ${JSON.stringify(missing)}`);
      }
      if (sc.slot !== slot) fail2(`slot ${i} should be ${slot}`);
      if (typeof sc.name !== "string" || sc.name === "" || [...sc.name].length > 40) {
        fail2(`slot ${slot} needs a name of 1 to 40 characters`);
      }
      if (typeof sc.factory !== "string" || !factoryIds.includes(sc.factory)) {
        fail2(`slot ${slot} names an unknown factory scene`);
      }
      if (typeof sc.revision !== "number" || !Number.isInteger(sc.revision) || sc.revision < 1) {
        fail2(`slot ${slot} needs a whole-number revision of at least 1`);
      }
      const pats = sc.patterns;
      const emptyPatterns = isObj4(pats) && Object.keys(pats).length === 0 || Array.isArray(pats) && pats.length === 0;
      if (version < 3 && !emptyPatterns) fail2(`slot ${slot} refers to patterns, which this version does not support`);
      const patterns = version < 3 ? {} : readScenePatterns(pats, slot);
      if (version >= 4 && typeof sc.crash !== "boolean") fail2(`slot ${slot} crash must be true or false`);
      const crash = version >= 4 ? sc.crash : false;
      if (!isObj4(sc.params) || !sameKeySet(sc.params, SCENE_PARAMS)) {
        fail2(`slot ${slot} must hold exactly the scene parameters`);
      }
      const params = {};
      for (const id of SCENE_PARAMS) {
        const value = sc.params[id];
        if (!inRange2(param(id), value)) fail2(`slot ${slot} has ${id} out of range`);
        params[id] = value;
      }
      if (!isObj4(sc.stems) || !sameKeys(sc.stems, STEMS)) fail2(`slot ${slot} must hold every stem, in order`);
      const stems = {};
      for (const id of STEMS) {
        const entry = sc.stems[id];
        if (!isObj4(entry) || !sameKeys(entry, ["volume", "send", "muted", "solo"])) {
          fail2(`slot ${slot} stem ${id} must have volume, send, muted and solo`);
        }
        const e = entry;
        for (const level2 of ["volume", "send"]) {
          const v = e[level2];
          if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 1) {
            fail2(`slot ${slot} stem ${id} ${level2} must be a number from 0 to 1`);
          }
        }
        if (typeof e.muted !== "boolean" || typeof e.solo !== "boolean") {
          fail2(`slot ${slot} stem ${id} muted and solo must be true or false`);
        }
        stems[id] = { volume: e.volume, send: e.send, muted: e.muted, solo: e.solo };
      }
      return {
        slot,
        name: sc.name,
        factory: sc.factory,
        revision: sc.revision,
        params,
        stems,
        patterns,
        crash
      };
    })
  };
}
function clamp(spec, value, fallback) {
  const n = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  if (spec.kind === "enum" && spec.options) {
    return spec.options.reduce(
      (best, o) => Math.abs(o.value - n) < Math.abs(best - n) ? o.value : best,
      spec.options[0].value
    );
  }
  return Math.min(spec.max ?? n, Math.max(spec.min ?? n, n));
}
var isObj4 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var isEmptyMap2 = (v) => isObj4(v) && Object.keys(v).length === 0 || Array.isArray(v) && v.length === 0;
function migrateProject(raw, lookup) {
  if (!isObj4(raw)) throw new Error("A project must be a JSON object.");
  let doc = raw;
  if (!("format" in doc)) doc = fromLegacyPreset(doc);
  if (doc.format !== PROJECT_FORMAT) {
    throw new Error(`Not a bckgrnd-msc project: format is ${JSON.stringify(doc.format)}`);
  }
  const version = doc.version;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
    throw new Error("Project version is missing or invalid.");
  }
  if (version > PROJECT_VERSION) {
    throw new Error(
      `Project version ${version} is newer than this app understands (${PROJECT_VERSION}).`
    );
  }
  if (version === 1 && "scenes" in doc) throw new Error("A version 1 project cannot carry scenes.");
  if (version >= 2 && !("scenes" in doc)) throw new Error(`Scenes are missing from a version ${version} project.`);
  if (version < 3 && "locks" in doc) throw new Error(`A version ${version} project cannot carry locks.`);
  if (version < 3 && "patterns" in doc && !isEmptyMap2(doc.patterns)) {
    throw new Error(`A version ${version} project cannot carry patterns.`);
  }
  if (version < 5 && "harmony" in doc) throw new Error(`A version ${version} project cannot carry harmony.`);
  if (version < 6 && "dynamics" in doc) throw new Error(`A version ${version} project cannot carry dynamics.`);
  if (version < 7 && "sidechain" in doc) throw new Error(`A version ${version} project cannot carry sidechain.`);
  const track = lookup(String(doc.trackId ?? ""));
  if (!track) throw new Error(`Unknown track: ${String(doc.trackId ?? "")}`);
  const fresh = projectFromTrack(track);
  const givenParams = isObj4(doc.params) ? doc.params : {};
  const params = {};
  for (const id of PROJECT_PARAMS) params[id] = clamp(param(id), givenParams[id], fresh.params[id]);
  const givenStems = isObj4(doc.stems) ? doc.stems : {};
  const stems = {};
  for (const id of STEMS) {
    const g = isObj4(givenStems[id]) ? givenStems[id] : {};
    const volume = typeof g.volume === "number" ? g.volume : fresh.stems[id].volume;
    const send = typeof g.send === "number" && Number.isFinite(g.send) ? g.send : fresh.stems[id].send;
    stems[id] = {
      volume: Math.min(1, Math.max(0, volume)),
      send: Math.min(1, Math.max(0, send)),
      muted: Boolean(g.muted ?? false),
      solo: Boolean(g.solo ?? false)
    };
  }
  const patterns = version >= 3 ? readPatterns(doc.patterns) : {};
  const locks = version >= 3 ? readLocks(doc.locks) : { lanes: [], events: {} };
  const scenes = "scenes" in doc ? readScenes(doc.scenes, version) : fresh.scenes;
  let harmony;
  if (version >= 5 && "harmony" in doc) {
    if (!originalHarmony(track.id)) throw new Error(`Track ${track.id} records no harmony, so a project for it cannot carry one.`);
    harmony = readHarmony(doc.harmony);
  }
  const dynamics = version >= 6 && "dynamics" in doc ? readDynamics(doc.dynamics) : void 0;
  const sidechain = version >= 7 && "sidechain" in doc ? readSidechain(doc.sidechain) : void 0;
  const out = {
    format: PROJECT_FORMAT,
    version: PROJECT_VERSION,
    name: typeof doc.name === "string" && doc.name !== "" ? doc.name : track.name,
    trackId: track.id,
    params,
    stems,
    patterns,
    locks,
    scenes
  };
  if (typeof doc.id === "string") out.id = doc.id;
  if (typeof doc.createdAt === "string") out.createdAt = doc.createdAt;
  if (typeof doc.updatedAt === "string") out.updatedAt = doc.updatedAt;
  return {
    format: out.format,
    version: out.version,
    ...out.id !== void 0 ? { id: out.id } : {},
    name: out.name,
    ...out.createdAt !== void 0 ? { createdAt: out.createdAt } : {},
    ...out.updatedAt !== void 0 ? { updatedAt: out.updatedAt } : {},
    trackId: out.trackId,
    params: out.params,
    stems: out.stems,
    patterns: out.patterns,
    locks: out.locks,
    scenes: out.scenes,
    ...harmony !== void 0 ? { harmony } : {},
    ...dynamics !== void 0 ? { dynamics } : {},
    ...sidechain !== void 0 ? { sidechain } : {}
  };
}
function fromLegacyPreset(preset) {
  const mix = isObj4(preset.mix) ? preset.mix : {};
  const muted = isObj4(preset.muted) ? preset.muted : {};
  const solo = isObj4(preset.solo) ? preset.solo : {};
  const stems = {};
  for (const id of STEMS) {
    const entry = {};
    if (id in mix) entry.volume = Number(mix[id]);
    if (id in muted) entry.muted = Boolean(muted[id]);
    if (id in solo) entry.solo = Boolean(solo[id]);
    stems[id] = entry;
  }
  const params = {};
  if (preset.bpm !== void 0) params["transport.bpm"] = Number(preset.bpm);
  if (preset.swing !== void 0) params["transport.swing"] = Number(preset.swing);
  return {
    format: PROJECT_FORMAT,
    version: 1,
    ...preset.id !== void 0 ? { id: String(preset.id) } : {},
    name: typeof preset.name === "string" ? preset.name : "",
    ...preset.updatedAt !== void 0 ? { updatedAt: String(preset.updatedAt) } : {},
    trackId: String(preset.trackId ?? ""),
    params,
    stems,
    patterns: {}
  };
}

// frontend/lib/snapshot.ts
var RENDERER_VERSION = "project-renderer-1";
var OLDEST_SNAPSHOT_PROJECT = 3;
var FIELD_SINCE = [["harmony", 5], ["dynamics", 6], ["sidechain", 7]];
function asCurrentVersion(project) {
  const p = project;
  if (!p || typeof p !== "object" || !Array.isArray(p.scenes?.slots)) return project;
  const v = p.version;
  if (typeof v === "number" && v >= 4 && v < PROJECT_VERSION) {
    return FIELD_SINCE.some(([field, since]) => v < since && field in p) ? project : { ...p, version: PROJECT_VERSION };
  }
  if (v !== 3) return project;
  return {
    ...p,
    version: PROJECT_VERSION,
    scenes: { ...p.scenes, slots: p.scenes.slots.map((slot) => slot && typeof slot === "object" ? { ...slot, crash: false } : slot) }
  };
}
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b, "en")).map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(",")}}`;
  return JSON.stringify(value);
}
async function contentHash(value) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical(value)));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function snapshotOf(project, source, id, revision) {
  const copy = structuredClone(project);
  return {
    format: "bckgrnd-msc/snapshot",
    version: 1,
    id,
    revision,
    savedAt: (/* @__PURE__ */ new Date()).toISOString(),
    renderer: RENDERER_VERSION,
    source: { trackId: source.id, sha256: await contentHash(source) },
    project: copy
  };
}
async function readSnapshot(raw, tracks, source, onSourceChanged) {
  const doc = raw;
  if (!doc || typeof doc !== "object") throw new Error("A project file must be a JSON object.");
  const wrapped = doc.format === "bckgrnd-msc/snapshot";
  if (wrapped) {
    const allowed = ["format", "version", "id", "revision", "savedAt", "renderer", "source", "project"];
    if (Object.keys(doc).some((key) => !allowed.includes(key)) || typeof doc.savedAt !== "string" || !Number.isFinite(Date.parse(doc.savedAt))) throw new Error("Malformed snapshot metadata.");
    if (!doc.source || Object.keys(doc.source).sort().join(",") !== "sha256,trackId" || !/^[a-f0-9]{64}$/.test(doc.source.sha256)) throw new Error("Malformed source dependency.");
    if (doc.version !== 1) throw new Error(`Unsupported snapshot version: ${doc.version}. Keep the original file and use a compatible app.`);
    if (doc.renderer !== RENDERER_VERSION) throw new Error(`Unsupported renderer: ${doc.renderer}.`);
    if (typeof doc.id !== "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(doc.id) || !Number.isSafeInteger(doc.revision) || doc.revision < 1) throw new Error("Invalid project identity or revision.");
    const v = doc.project?.version;
    if (typeof v === "number" && v > PROJECT_VERSION) throw new Error(`Project version ${v} is newer than this app understands (${PROJECT_VERSION}). Keep the original file and use a newer app.`);
    if (typeof v !== "number" || v < OLDEST_SNAPSHOT_PROJECT) throw new Error("Unsupported musical project version in snapshot.");
  }
  const project = migrateProject(wrapped ? doc.project : raw, (id) => tracks.find((t) => t.id === id));
  if (wrapped && canonical(project) !== canonical(asCurrentVersion(doc.project))) throw new Error("Project contains unsupported fields or invalid parameter values.");
  const arranged = await source(project.trackId);
  const hash = await contentHash(arranged);
  if (wrapped && doc.source?.trackId !== project.trackId) throw new Error(`Source library mismatch for ${project.trackId}. The file names a different track than its project.`);
  if (wrapped && doc.source?.sha256 !== hash) {
    if (!onSourceChanged) throw new Error(`Source library mismatch for ${project.trackId}. Install the matching library before opening or rendering this project.`);
    onSourceChanged(project.trackId);
  }
  if (wrapped) return doc.project?.version === PROJECT_VERSION ? structuredClone(doc) : { ...structuredClone(doc), project };
  return snapshotOf(project, arranged, crypto.randomUUID(), 1);
}

// frontend/lib/scenes.ts
var SCENE_VECTOR_LENGTH = STEMS.length * 4 + SCENE_PARAMS.length;
function sceneVector(mix) {
  const out = new Float32Array(SCENE_VECTOR_LENGTH);
  STEMS.forEach((id, i) => {
    const s = mix.stems[id];
    out[4 * i] = s.volume;
    out[4 * i + 1] = s.send;
    out[4 * i + 2] = s.muted ? 1 : 0;
    out[4 * i + 3] = s.solo ? 1 : 0;
  });
  SCENE_PARAMS.forEach((id, j) => {
    out[STEMS.length * 4 + j] = mix.params[id];
  });
  return out;
}

// contracts/loudness.json
var loudness_default = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $comment: "Loudness metering and export normalization (version 1.1, ADR-039, docs/NIGHT25_SPEC.md). The meter is engine-core/src/loudness.rs, the one implementation for the live readout, the app's exports and the MCP's project and arrangement renders. Normalization is a choice made for one export: it is not project data, no project, scene, take or arrangement carries it, and the default is none. Read by frontend/lib/loudness.ts, engine-core/tests/loudness_contract.rs and the MCP.",
  contract: "bckgrnd-msc/loudness",
  version: 1,
  scope: "export",
  standard: "ITU-R BS.1770-4 (K-weighting, gating, true peak) with the EBU R128 windows",
  reading: ["momentaryLufs", "shortTermLufs", "integratedLufs", "truePeakDbtp", "seconds"],
  noReading: "NaN: the window is not filled, or nothing passed the gate. -160 is measured silence. Neither is ever shown as a level.",
  silence: -160,
  absoluteGateLufs: -70,
  relativeGateLu: -10,
  momentarySeconds: 0.4,
  shortTermSeconds: 3,
  parameters: [
    { id: "targetLufs", label: "Target", min: -30, max: -9, default: -16, unit: "LUFS" },
    { id: "truePeakDbtp", label: "Ceiling", min: -9, max: -0.5, default: -1, unit: "dBTP" }
  ],
  targets: [
    { id: "streaming", label: "Streaming", targetLufs: -14, truePeakDbtp: -1 },
    { id: "podcast", label: "Podcast", targetLufs: -16, truePeakDbtp: -1 },
    { id: "broadcast", label: "Broadcast", targetLufs: -23, truePeakDbtp: -1 }
  ],
  normalizeRule: "One constant gain over the whole file: the target minus the measured integrated loudness, or less when that would lift the true peak past the ceiling. Rounded down to 0.01 dB. Never a limiter, a compressor or a moving gain, so the mix's dynamics are unchanged; a file held under its target by the ceiling says so. A file with no integrated loudness (silent, or under 0.4 s) is written as mixed, and says so.",
  toleranceLu: 0.1
};

// frontend/lib/loudness.ts
var LOUDNESS_GATE = loudness_default.absoluteGateLufs;
var LOUDNESS_TARGETS = loudness_default.targets;
var LOUDNESS_READING = loudness_default.reading;
var LOUDNESS_READING_LENGTH = LOUDNESS_READING.length;
var limits = (id) => loudness_default.parameters.find((p) => p.id === id);
var LOUDNESS_LIMITS = { targetLufs: limits("targetLufs"), truePeakDbtp: limits("truePeakDbtp") };
var level = (v) => v !== void 0 && Number.isFinite(v) && v > loudness_default.silence ? v : null;
function readMeter(meter) {
  meter.finish();
  const out = new Float32Array(LOUDNESS_READING_LENGTH);
  meter.read_into(out);
  return { integratedLufs: level(out[2]), truePeakDbtp: level(out[3]) };
}
function checkNormalize(n) {
  for (const key of ["targetLufs", "truePeakDbtp"]) {
    const { min, max } = LOUDNESS_LIMITS[key];
    if (typeof n[key] !== "number" || !(n[key] >= min && n[key] <= max)) throw new Error(`Invalid loudness setting: ${key} must be between ${min} and ${max}.`);
  }
  return { targetLufs: n.targetLufs, truePeakDbtp: n.truePeakDbtp };
}
function normalizeGainDb(before, n) {
  if (before.integratedLufs === null || before.truePeakDbtp === null) return 0;
  const gain = Math.min(n.targetLufs - before.integratedLufs, n.truePeakDbtp - before.truePeakDbtp);
  return Math.floor(gain * 100) / 100;
}
function missNote(before, after, n) {
  if (after.integratedLufs === null || before.integratedLufs === null || before.truePeakDbtp === null) return "Too quiet or too short to measure, so the level was left as mixed.";
  if (Math.abs(after.integratedLufs - n.targetLufs) <= loudness_default.toleranceLu) return null;
  if (n.truePeakDbtp - before.truePeakDbtp < n.targetLufs - before.integratedLufs) {
    return `Held at ${lufsText(after.integratedLufs)} by the ${peakText(n.truePeakDbtp)} ceiling; ${lufsText(n.targetLufs)} would need limiting.`;
  }
  return `Measures ${lufsText(after.integratedLufs)}, not ${lufsText(n.targetLufs)}: with the level changed, a different part of the quiet passages counts.`;
}
var lufsText = (v) => `${signed(v)} LUFS`;
var peakText = (v) => `${signed(v)} dBTP`;
var signed = (v) => Math.abs(v) < 0.05 ? "0.0" : `${v < 0 ? "\u2212" : "+"}${Math.abs(v).toFixed(1)}`;
async function withLoudness(normalize, progress, pass) {
  if (!normalize) {
    const { measured: measured2, ...result2 } = await pass(1, true, progress);
    return { result: result2, loudness: measured2 && { ...measured2, normalize: null } };
  }
  const n = checkNormalize(normalize);
  const before = (await pass(1, false, (p) => progress?.(Math.floor(p / 2)))).measured;
  if (!before) throw new Error("This engine has no loudness meter; normalizing needs one (version 1.1).");
  const gainDb = normalizeGainDb(before, n);
  const { measured, ...result } = await pass(10 ** (gainDb / 20), true, (p) => progress?.(50 + Math.floor(p / 2)));
  const after = measured;
  const note = missNote(before, after, n);
  return { result, loudness: { ...after, normalize: { ...n, gainDb, before, reached: note === null, note } } };
}

// contracts/stems.json
var stems_default = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $comment: "Synchronized stem export (version 1.1, ADR-041, docs/NIGHT27_SPEC.md). The stems of one render, made by engine-core/src/stems.rs in the same pass as the mix and written by frontend/lib/stem-renderer.ts, for the app and the MCP. A choice made for one export: it is not project data. Read by frontend/lib/stem-renderer.ts, engine-core/tests/stems.rs and the MCP.",
  contract: "bckgrnd-msc/stems",
  version: 1,
  scope: "export",
  lanes: [
    { id: "kick", name: "Kick" },
    { id: "clap", name: "Clap" },
    { id: "hats", name: "Hats" },
    { id: "bass", name: "Bass" },
    { id: "stab", name: "Stab" },
    { id: "lead", name: "Lead" },
    { id: "pad", name: "Pad" },
    { id: "arp", name: "Arp" },
    { id: "transitions", name: "Transitions" }
  ],
  transitions: "Rises, crashes and the other transition sounds, which have no stem of their own.",
  sumRule: "The stems added together are the mix: every stem carries its own echo and room, and the gains the mix's compressors, saturator, master level and limiter used on each sample. Started together, they need no alignment.",
  synchronized: "Every file starts on the render's first sample and has the same number of frames, whatever plays in it.",
  silentRule: "A stem that is silent for the whole render (cut, or with nothing to play) gets no file, and is named in the result.",
  loudnessRule: "Normalizing measures the mix and gives every stem the same one gain, so they still add up to the normalized mix.",
  format: { container: "wav", bitDepth: 24, channels: 2, sampleRates: [44100, 48e3] },
  clipRule: "The mix's limiter holds the sum, not each stem: a stem can peak past full scale while the mix doesn't. The set is then turned down together by one gain, and the result says by how much.",
  maxSeconds: 600
};

// frontend/lib/stem-writer.ts
var STEM_LANES = stems_default.lanes;
var STEM_FORMAT = stems_default.format;
var STEM_MAX_SECONDS = stems_default.maxSeconds;
var STEM_BYTES_PER_FRAME = STEM_FORMAT.bitDepth / 8 * STEM_FORMAT.channels;
var LANES2 = STEM_LANES.length;
var WIDTH = LANES2 * 2;
var STEM_CHUNK_FRAMES = 32768;
var FULL_SCALE = 8388607;
var StemWriter = class {
  /** `capacity`: the most frames the renderer holds back at once. */
  constructor(chunk, capacity) {
    this.chunk = chunk;
    this.capacity = capacity;
    this.pending = new Float32Array(capacity * WIDTH);
    this.out = STEM_LANES.map(() => new Uint8Array(STEM_CHUNK_FRAMES * STEM_BYTES_PER_FRAME));
  }
  /** Each lane's loudest sample, before clipping: 1 is full scale. */
  peaks = new Float64Array(LANES2);
  frames = 0;
  block = new Float32Array(128 * WIDTH);
  /** Interleaved lanes not yet written; `capacity` frames. */
  pending;
  held = 0;
  out;
  filled = 0;
  /** Switch the engine's lanes on: after its setup, before Play. */
  static start(engine) {
    if (!engine.set_stem_export || !engine.stems_into) throw new Error("This engine can\u2019t split a render into stems; that needs version 1.1.");
    if (!engine.set_stem_export(true)) throw new Error("The engine refused to export stems.");
  }
  /** Keep `count` frames of the block just rendered, from frame `from`. */
  take(engine, from, count) {
    if (count <= 0) return;
    if (engine.stems_into(this.block) < from + count) throw new Error("The engine returned fewer stem frames than it rendered.");
    if (this.held + count > this.capacity) throw new Error("Stem buffer overrun. Export discarded.");
    this.pending.set(this.block.subarray(from * WIDTH, (from + count) * WIDTH), this.held * WIDTH);
    this.held += count;
  }
  /** Write the oldest `count` frames held, each times `gain(i)`. */
  emit(count, gain) {
    for (let i = 0; i < count; i++) {
      const g = gain(i);
      const at = this.filled * STEM_BYTES_PER_FRAME;
      for (let lane = 0; lane < LANES2; lane++) {
        const out = this.out[lane];
        for (let ch = 0; ch < 2; ch++) {
          const value = this.pending[i * WIDTH + lane * 2 + ch] * g;
          if (!Number.isFinite(value)) throw new Error("Engine produced a non-finite sample. Export discarded.");
          const a = Math.abs(value);
          if (a > this.peaks[lane]) this.peaks[lane] = a;
          const pcm = Math.round(Math.max(-1, Math.min(1, value)) * FULL_SCALE);
          const o = at + ch * 3;
          out[o] = pcm;
          out[o + 1] = pcm >> 8;
          out[o + 2] = pcm >> 16;
        }
      }
      this.filled++;
      if (this.filled === STEM_CHUNK_FRAMES) this.flush();
    }
    this.pending.copyWithin(0, count * WIDTH, this.held * WIDTH);
    this.held -= count;
    this.frames += count;
  }
  /** Hand out what is left. Once, after the last frame. */
  finish() {
    if (this.held) throw new Error("Stem frames were left unwritten. Export discarded.");
    this.flush();
  }
  flush() {
    if (!this.filled) return;
    for (let lane = 0; lane < LANES2; lane++) this.chunk(lane, this.out[lane].slice(0, this.filled * STEM_BYTES_PER_FRAME));
    this.filled = 0;
  }
};

// frontend/lib/project-renderer.ts
var DEFAULT_RENDER = { startSeconds: 0, seconds: 30, fadeInSeconds: 0, fadeOutSeconds: 0.02, tailSeconds: 0, sampleRate: 48e3 };
function applyProject(engine, snapshot, source) {
  const p = snapshot.project;
  if (!engine.load_track_wasm(JSON.stringify(source))) throw new Error("Engine rejected the source arrangement.");
  engine.set_bpm(p.params["transport.bpm"]);
  engine.set_swing(p.params["transport.swing"]);
  engine.set_master(p.params["master.level"]);
  if (engine.set_dynamics) {
    if (!engine.set_dynamics(dynamicsVector(dynamicsOf(p)))) throw new Error("Engine rejected the project's compressor settings.");
  } else if (p.dynamics) {
    throw new Error("This engine has no mix bus compressor; the project needs one (version 1.1).");
  }
  if (engine.set_sidechain) {
    if (!engine.set_sidechain(sidechainVector(sidechainOf(p)))) throw new Error("Engine rejected the project's sidechain settings.");
  } else if (p.sidechain) {
    throw new Error("This engine has no kick sidechain; the project needs one (version 1.1).");
  }
  if (engine.queue_scene(1, 0, sceneVector(p)) !== 0) throw new Error("Engine rejected project mix settings.");
  const lanes = LANE_IDS.flatMap((l) => p.patterns[l] ? [p.patterns[l]] : []);
  if (lanes.length && engine.queue_patterns(2, 0, 0, compileLanes(lanes)) !== 0) throw new Error("Engine rejected project patterns.");
}
async function renderProject(EngineClass, snapshot, source, settings, signal, progress) {
  const { normalize, ...range } = settings;
  const { result, loudness } = await withLoudness(
    normalize,
    progress,
    (gain, write, report) => renderPass(EngineClass, snapshot, source, range, gain, write, signal, report)
  );
  return { ...result, loudness };
}
async function renderPass(EngineClass, snapshot, source, settings, level2, write, signal, progress, stems) {
  const s = { ...settings };
  for (const [key, value] of Object.entries(s)) if (!Number.isFinite(value) || value < 0) throw new Error(`Invalid export setting: ${key}.`);
  if (![44100, 48e3].includes(s.sampleRate) || s.seconds <= 0 || s.seconds > 600 || s.startSeconds > 600 || s.tailSeconds > 30 || s.fadeInSeconds + s.fadeOutSeconds > s.seconds) throw new Error("Unsupported export range, sample rate, fade or tail. Maximum range is ten minutes.");
  signal?.throwIfAborted();
  const musicFrames = Math.round(s.seconds * s.sampleRate);
  const frames = musicFrames + Math.round(s.tailSeconds * s.sampleRate);
  const skip = Math.round(s.startSeconds * s.sampleRate);
  const wav = new Uint8Array(44 + (write ? frames * 4 : 0));
  const view = new DataView(wav.buffer);
  const text = (offset, value) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, wav.length - 8, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, s.sampleRate, true);
  view.setUint32(28, s.sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, frames * 4, true);
  const engine = new EngineClass(s.sampleRate);
  const meter = engine.loudness_meter?.();
  const heardL = new Float32Array(128), heardR = new Float32Array(128);
  let measured = null;
  let peak = 0;
  let sum = 0;
  try {
    applyProject(engine, structuredClone(snapshot), source);
    engine.reset_noise?.();
    if (stems) StemWriter.start(engine);
    engine.play();
    const left = new Float32Array(128), right = new Float32Array(128);
    const gains = new Float64Array(128);
    let yieldAt = 0;
    for (let at = 0; at < skip + frames; ) {
      if (at === skip + musicFrames) engine.end_score();
      const boundary = at < skip + musicFrames ? skip + musicFrames : skip + frames;
      const count = Math.min(128, boundary - at);
      engine.process(left.subarray(0, count), right.subarray(0, count));
      let heard = 0;
      for (let i = 0; i < count; i++) {
        const n = at + i - skip;
        if (n < 0 || n >= frames) continue;
        const fadeIn = s.fadeInSeconds * s.sampleRate, fadeOut = s.fadeOutSeconds * s.sampleRate;
        let gain = level2;
        if (fadeIn > 0 && n < fadeIn) gain *= 0.5 - 0.5 * Math.cos(Math.PI * n / fadeIn);
        if (fadeOut > 0 && frames - 1 - n < fadeOut) gain *= 0.5 - 0.5 * Math.cos(Math.PI * (frames - 1 - n) / fadeOut);
        for (let ch = 0; ch < 2; ch++) {
          const value = (ch ? right[i] : left[i]) * gain;
          if (!Number.isFinite(value)) throw new Error("Engine produced a non-finite sample. Export discarded.");
          peak = Math.max(peak, Math.abs(value));
          sum += value * value;
          const pcm = Math.round(Math.max(-1, Math.min(1, value)) * 32767);
          if (write) view.setInt16(44 + n * 4 + ch * 2, pcm, true);
          (ch ? heardR : heardL)[heard] = pcm / 32768;
        }
        gains[heard] = gain;
        heard++;
      }
      if (stems && heard) {
        stems.take(engine, count - heard, heard);
        stems.emit(heard, (i) => gains[i]);
      }
      if (meter && heard) meter.process(heardL.subarray(0, heard), heardR.subarray(0, heard));
      at += count;
      if (at >= yieldAt) {
        yieldAt = at + 16384;
        progress?.(Math.floor(100 * at / (skip + frames)));
        await new Promise((resolve) => setTimeout(resolve, 0));
        signal?.throwIfAborted();
      }
    }
    if (meter) measured = readMeter(meter);
  } finally {
    meter?.free();
    engine.free();
  }
  signal?.throwIfAborted();
  progress?.(100);
  return {
    measured,
    wav,
    projectId: snapshot.id,
    revision: snapshot.revision,
    renderer: RENDERER_VERSION,
    frames,
    sampleRate: s.sampleRate,
    seconds: frames / s.sampleRate,
    format: "wav/pcm16/stereo",
    peak,
    rms: Math.sqrt(sum / (frames * 2)),
    warnings: []
  };
}

// contracts/arrangement.json
var arrangement_default = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://bckgrnd-msc/contracts/arrangement.json",
  $comment: "A working arrangement, version 1 or 2 (docs/ARRANGEMENT.md). Version 2 (Night 26, ADR-040) adds the `sweep` event; a writer writes 2 only when there is one, so everything else still opens in 1.0, and a reader refuses a version 1 file that carries one. An editable document made from a performance take (or started empty), never the take itself and never part of a project. Positions are steps from the arrangement's start (bar 1 beat 1 is 0) and never wrap. Linked pairs are one event: a Fill into is a fill with `into`, a Rise + Fill is a rise with `withFill`, a Beat Repeat is one span. Written and read by frontend/lib/arrangement.ts; kept to the JSON Schema subset frontend/lib/take-schema.ts validates. `initial`, `stemSettings` and `fillLength` are copied from contracts/performance.json (tools/check-arrangement.mjs keeps them equal).",
  title: "bckgrnd-msc arrangement",
  type: "object",
  required: ["format", "version", "track", "bpm", "stepsPerBar", "lengthBars", "source", "createdAt", "events"],
  additionalProperties: false,
  properties: {
    format: { const: "bckgrnd-msc/arrangement" },
    version: { enum: [1, 2], $comment: "2 when the arrangement has a sweep, else 1." },
    track: { type: "string" },
    bpm: { type: "number", minimum: 40, maximum: 200 },
    stepsPerBar: { const: 16 },
    lengthBars: { type: "integer", minimum: 1, maximum: 1024, $comment: "The arrangement's length; every event and landing sits before lengthBars * 16." },
    source: {
      oneOf: [
        { type: "null" },
        { $ref: "#/$defs/source" }
      ],
      $comment: "The take it was made from, or null for one started empty."
    },
    initial: { $ref: "#/$defs/initial" },
    createdAt: { type: "string", $comment: "ISO 8601 UTC. A label; never a position." },
    events: {
      type: "array",
      maxItems: 1e4,
      items: { $ref: "#/$defs/event" }
    }
  },
  $defs: {
    source: {
      type: "object",
      required: ["track", "recordedAt", "events"],
      additionalProperties: false,
      properties: {
        track: { type: "string" },
        recordedAt: { type: "string" },
        events: { type: "integer", minimum: 0, $comment: "The take's event count." }
      }
    },
    id: { type: "string", $comment: "Stable within the arrangement; unique." },
    at: { type: "integer", minimum: 0, $comment: "Steps from the arrangement's start: bar 1 beat 1 is 0. Never wraps." },
    slot: { enum: ["full", "sparse", "build", "drop"] },
    event: {
      oneOf: [
        { $ref: "#/$defs/scene" },
        { $ref: "#/$defs/fill" },
        { $ref: "#/$defs/rise" },
        { $ref: "#/$defs/repeat" },
        { $ref: "#/$defs/sweep" }
      ]
    },
    scene: {
      $comment: "A scene change at `at` (any sixteenth).",
      type: "object",
      required: ["id", "kind", "at", "slot", "crash"],
      additionalProperties: false,
      properties: {
        id: { $ref: "#/$defs/id" },
        kind: { const: "scene" },
        at: { $ref: "#/$defs/at" },
        slot: { $ref: "#/$defs/slot" },
        crash: { type: "boolean" }
      }
    },
    fill: {
      $comment: "A fill starting at `at`: a bar line for a bar fill, beat 4 (bar line + 12) for a beat fill.",
      type: "object",
      required: ["id", "kind", "at", "style", "length"],
      additionalProperties: false,
      properties: {
        id: { $ref: "#/$defs/id" },
        kind: { const: "fill" },
        at: { $ref: "#/$defs/at" },
        style: { type: ["string", "null"] },
        length: { $ref: "#/$defs/fillLength" },
        into: { $ref: "#/$defs/slot", $comment: "Fill into: the scene lands on the next bar line after the fill starts." },
        crash: { type: "boolean", $comment: "The landing's crash accent; only with into." }
      }
    },
    rise: {
      $comment: "A Rise starting on a bar line and landing its scene at at + bars * 16.",
      type: "object",
      required: ["id", "kind", "at", "slot", "bars", "withFill", "crash"],
      additionalProperties: false,
      properties: {
        id: { $ref: "#/$defs/id" },
        kind: { const: "rise" },
        at: { $ref: "#/$defs/at" },
        slot: { $ref: "#/$defs/slot" },
        bars: { enum: [2, 4, 8] },
        withFill: { type: "boolean", $comment: "Its fill plays the Rise's last bar; part of the Rise, not a separate event." },
        crash: { type: "boolean" }
      }
    },
    repeat: {
      $comment: "A Beat Repeat held from `at` (on its division's grid) for `length` steps.",
      type: "object",
      required: ["id", "kind", "at", "division", "length"],
      additionalProperties: false,
      properties: {
        id: { $ref: "#/$defs/id" },
        kind: { const: "repeat" },
        at: { $ref: "#/$defs/at" },
        division: { enum: [4, 8, 16] },
        length: { type: "integer", minimum: 1, $comment: "Steps held." }
      }
    },
    sweep: {
      $comment: "Version 2. One control moving in a straight line, in the control's own space, from `at` to exactly `to` at at + length. Without `from` it starts where the control is. Ranges are the target's in contracts/parameters.json, which a reader checks too. A cut, a solo and the echo time are switches: scenes set those.",
      type: "object",
      required: ["id", "kind", "at", "target", "length", "to"],
      additionalProperties: false,
      properties: {
        id: { $ref: "#/$defs/id" },
        kind: { const: "sweep" },
        at: { $ref: "#/$defs/at" },
        target: {
          enum: [
            "fx.filter",
            "fx.filterQ",
            "fx.low",
            "fx.mid",
            "fx.high",
            "fx.echoFeedback",
            "fx.echoReturn",
            "fx.reverbMix",
            "fx.reverbDecay",
            "fx.width",
            "fx.stereo",
            "kick.volume",
            "clap.volume",
            "hats.volume",
            "bass.volume",
            "stab.volume",
            "lead.volume",
            "pad.volume",
            "arp.volume",
            "kick.send",
            "clap.send",
            "hats.send",
            "bass.send",
            "stab.send",
            "lead.send",
            "pad.send",
            "arp.send"
          ]
        },
        length: { type: "integer", minimum: 1, $comment: "Steps it takes; it ends at or before the arrangement's end." },
        from: { type: "number", minimum: 0, maximum: 6 },
        to: { type: "number", minimum: 0, maximum: 6 }
      }
    },
    stemSettings: {
      type: "object",
      $comment: "Always written in full; a reader requires none and accepts stem parameters it does not know.",
      properties: {
        volume: { type: "number", minimum: 0, maximum: 1 },
        send: { type: "number", minimum: 0, maximum: 1 },
        muted: { type: "boolean" },
        solo: { type: "boolean" }
      }
    },
    initial: {
      $comment: "What the performer started from when Record was pressed. Optional for a reader (a v2 take may lack it); a v2 writer always writes it. Never a project: nothing here is saved into one.",
      type: "object",
      required: ["track", "bpm", "swing", "scene", "mix", "fill", "repeatDivision", "loopBars"],
      additionalProperties: false,
      properties: {
        track: { type: "string" },
        bpm: { type: "number", minimum: 40, maximum: 200 },
        swing: { type: "number", minimum: 0, maximum: 1 },
        scene: {
          type: "object",
          required: ["slot", "modified"],
          additionalProperties: false,
          properties: {
            slot: { enum: [null, "full", "sparse", "build", "drop"], $comment: "The active scene slot, or null when none is active." },
            modified: { type: "boolean", $comment: "The mix had moved away from the active scene." }
          }
        },
        mix: {
          type: "object",
          required: ["params", "stems"],
          additionalProperties: false,
          properties: {
            params: {
              $comment: "Every contracts/parameters.json parameter, by id. A toggle is 0 or 1. Always written in full; a reader requires none and accepts ids it does not know, so a take still opens after a parameter is added or removed (opening is view only).",
              type: "object",
              properties: {
                "transport.bpm": { type: "number", minimum: 40, maximum: 200 },
                "transport.swing": { type: "number", minimum: 0, maximum: 1 },
                "master.level": { type: "number", minimum: 0, maximum: 1 },
                "fx.low": { type: "number", minimum: 0, maximum: 1.4 },
                "fx.mid": { type: "number", minimum: 0, maximum: 1.4 },
                "fx.high": { type: "number", minimum: 0, maximum: 1.4 },
                "fx.filter": { type: "number", minimum: 0, maximum: 1 },
                "fx.stereo": { type: "number", minimum: 0, maximum: 1 },
                "fx.filterQ": { type: "number", minimum: 0.5, maximum: 6 },
                "fx.echoFeedback": { type: "number", minimum: 0, maximum: 0.9 },
                "fx.echoReturn": { type: "number", minimum: 0, maximum: 1 },
                "fx.reverbMix": { type: "number", minimum: 0, maximum: 0.5 },
                "fx.reverbDecay": { type: "number", minimum: 0.2, maximum: 2.5 },
                "fx.width": { type: "number", minimum: 0, maximum: 1.5 },
                "fx.echoTime": { type: "number" },
                "performance.loopBars": { type: "number" },
                "performance.echoThrow": { enum: [0, 1] }
              }
            },
            stems: {
              $comment: "Every stem's contracts/parameters.json stem parameters. Always written in full; a reader requires none and accepts stems it does not know, so a take still opens after a stem is added or removed (opening is view only).",
              type: "object",
              properties: {
                kick: { $ref: "#/$defs/stemSettings" },
                clap: { $ref: "#/$defs/stemSettings" },
                hats: { $ref: "#/$defs/stemSettings" },
                bass: { $ref: "#/$defs/stemSettings" },
                stab: { $ref: "#/$defs/stemSettings" },
                lead: { $ref: "#/$defs/stemSettings" },
                pad: { $ref: "#/$defs/stemSettings" },
                arp: { $ref: "#/$defs/stemSettings" }
              }
            }
          }
        },
        fill: {
          type: "object",
          required: ["style", "length"],
          additionalProperties: false,
          properties: {
            style: { type: "string", $comment: "The Fill style menu's choice: a style, or random or rotate." },
            length: { $ref: "#/$defs/fillLength", $comment: "What a press would play: the effective length." }
          }
        },
        repeatDivision: { enum: [4, 8, 16] },
        loopBars: { type: "integer", minimum: 0, $comment: "The loop in bars, 0 for none; the same as mix.params['performance.loopBars']." }
      }
    },
    fillLength: { enum: ["bar", "beat"], $comment: "The effective length the fill played: the bar, or only its last beat." }
  }
};

// frontend/lib/recording.ts
var PERFORMANCE_FORMAT = "bckgrnd-msc/performance";
var PERFORMANCE_VERSION = 2;
var RESERVED_KINDS = ["filter", "echo", "gesture"];
function parseTake(text) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    throw new Error("Not a performance take: not JSON.");
  }
  const d = doc;
  if (!d || typeof d !== "object" || d.format !== PERFORMANCE_FORMAT) throw new Error("Not a performance take.");
  if (typeof d.version !== "number" || !Number.isInteger(d.version)) throw new Error("This take has no version.");
  if (d.version > PERFORMANCE_VERSION) throw new Error(`This take is version ${d.version}, newer than this app reads (${PERFORMANCE_VERSION}).`);
  if (d.version < PERFORMANCE_VERSION) throw new Error(`This is a version ${d.version} take. This app opens version ${PERFORMANCE_VERSION} takes only: version ${d.version} has no onsets.`);
  if (!Array.isArray(d.events)) throw new Error("This take has no events.");
  const missing = d.events.findIndex((e) => typeof e?.onset !== "number");
  if (missing >= 0) throw new Error(`Event ${missing + 1} has no onset, so it can't be placed. The take may be from an engine before Night 11.`);
  return d;
}
var KNOWN_KINDS = ["scene", "fill", "rise", "fillInto", "repeat"];
function openTakeText(text, validate2) {
  let take;
  try {
    take = parseTake(text);
  } catch (e) {
    return { ok: false, error: e.message };
  }
  for (const [i, raw] of take.events.entries()) {
    const e = raw;
    const n = i + 1;
    if (!e || typeof e !== "object") return { ok: false, error: `Event ${n} is not an event.` };
    if (typeof e.kind === "string" && RESERVED_KINDS.includes(e.kind)) {
      return { ok: false, error: `Event ${n} is a ${e.kind} event, which this app does not record yet.` };
    }
    if (typeof e.kind !== "string" || !KNOWN_KINDS.includes(e.kind)) {
      return { ok: false, error: `Event ${n} is of a kind this app does not know (${JSON.stringify(e.kind ?? null)}).` };
    }
  }
  const errors = validate2(take);
  if (errors.length > 0) {
    const first = errors[0].replace(/^\$\.?/, "") || "the document";
    return { ok: false, error: `This take doesn't match the take format (${first}${errors.length > 1 ? `, and ${errors.length - 1} more` : ""}).` };
  }
  return { ok: true, take };
}

// contracts/performance.json
var performance_default = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://bckgrnd-msc/contracts/performance.json",
  $comment: "A performance recording, version 2 (docs/PERFORMANCE_EVENTS.md). The state the performer started from (`initial`), then only the actions the engine applied, each at the engine step and onset it applied on. A standalone document: a take exports as its own file and is never part of a project, a snapshot or a project export. Written by frontend/lib/recording.ts. Kept to the JSON Schema subset frontend/lib/take-schema.ts validates (the app and the tools share it): type, const, enum, required, properties, additionalProperties, minimum, maximum, maxItems, items, oneOf, $ref.",
  title: "bckgrnd-msc performance recording",
  type: "object",
  required: ["format", "version", "track", "bpm", "stepsPerBar", "recordedAt", "startedAtStep", "stoppedBy", "truncated", "events"],
  additionalProperties: false,
  properties: {
    format: { const: "bckgrnd-msc/performance" },
    version: {
      const: 2,
      $comment: "2: onsets, Beat Repeat, fill length, recordedAt. A v2 reader refuses version 1 (never exported, no onsets) and any newer version."
    },
    track: { type: "string", $comment: "The track id the take was recorded on. A track change ends the take." },
    bpm: { type: "number", minimum: 1, $comment: "Tempo when Record was pressed. Positions are musical, so tempo changes do not move them." },
    stepsPerBar: { const: 16 },
    recordedAt: { type: "string", $comment: "When Record was pressed, ISO 8601 UTC. A label for the file, never a position." },
    startedAtStep: {
      type: "integer",
      minimum: -1,
      maximum: 255,
      $comment: "The song step sounding when Record was pressed; -1 if no step had sounded yet (stopped, or before Play's first onset)."
    },
    stoppedBy: { enum: [null, "user", "stop", "panic", "track", "mix", "cap"] },
    truncated: { type: "boolean", $comment: "True when the 10,000-event cap ended the take." },
    initial: { $ref: "#/$defs/initial" },
    events: {
      type: "array",
      maxItems: 1e4,
      items: { $ref: "#/$defs/event" }
    }
  },
  $defs: {
    reservedKinds: {
      $comment: "Kinds a later version may add (filter and echo holds, other gestures). A v2 reader refuses them; a v2 writer never writes them.",
      enum: ["filter", "echo", "gesture"]
    },
    event: {
      oneOf: [
        { $ref: "#/$defs/scene" },
        { $ref: "#/$defs/fill" },
        { $ref: "#/$defs/rise" },
        { $ref: "#/$defs/fillInto" },
        { $ref: "#/$defs/repeat" }
      ]
    },
    seq: { type: "integer", minimum: 1 },
    requestId: { type: "integer", minimum: 1 },
    step: { type: "integer", minimum: 0, maximum: 255 },
    bar: { type: "integer", minimum: 1, maximum: 16 },
    beat: { type: "integer", minimum: 1, maximum: 4 },
    sixteenth: { type: "integer", minimum: 1, maximum: 4 },
    offGrid: { const: true },
    slot: { enum: ["full", "sparse", "build", "drop"] },
    scene: {
      type: "object",
      required: ["seq", "kind", "requestId", "step", "bar", "beat", "sixteenth", "onset", "pass", "slot", "name", "timing", "crash"],
      additionalProperties: false,
      properties: {
        seq: { $ref: "#/$defs/seq" },
        kind: { const: "scene" },
        requestId: { $ref: "#/$defs/requestId" },
        step: { $ref: "#/$defs/step" },
        bar: { $ref: "#/$defs/bar" },
        beat: { $ref: "#/$defs/beat" },
        sixteenth: { $ref: "#/$defs/sixteenth" },
        onset: { $ref: "#/$defs/onset" },
        pass: { $ref: "#/$defs/pass" },
        offGrid: { $ref: "#/$defs/offGrid" },
        slot: { $ref: "#/$defs/slot" },
        name: { type: "string" },
        timing: { enum: ["now", "beat", "bar"] },
        crash: { type: "boolean" }
      }
    },
    fill: {
      type: "object",
      required: ["seq", "kind", "requestId", "step", "bar", "beat", "sixteenth", "onset", "pass", "style", "length", "phraseBars", "link", "outcome"],
      additionalProperties: false,
      properties: {
        seq: { $ref: "#/$defs/seq" },
        kind: { const: "fill" },
        requestId: { $ref: "#/$defs/requestId" },
        step: { $ref: "#/$defs/step" },
        bar: { $ref: "#/$defs/bar" },
        beat: { $ref: "#/$defs/beat" },
        sixteenth: { $ref: "#/$defs/sixteenth" },
        onset: { $ref: "#/$defs/onset" },
        pass: { $ref: "#/$defs/pass" },
        offGrid: { $ref: "#/$defs/offGrid" },
        style: { type: ["string", "null"] },
        length: { $ref: "#/$defs/fillLength" },
        phraseBars: { enum: [0, 2, 4, 8, 16] },
        link: { enum: ["none", "fillInto", "rise"] },
        partner: { $ref: "#/$defs/requestId" },
        outcome: { enum: ["played", "cutShort", "open"] },
        endStep: { $ref: "#/$defs/step" },
        endOnset: { $ref: "#/$defs/onset" },
        reason: { type: "integer", minimum: 1 }
      }
    },
    rise: {
      type: "object",
      required: ["seq", "kind", "requestId", "step", "bar", "beat", "sixteenth", "onset", "pass", "slot", "name", "bars", "withFill", "outcome", "crash"],
      additionalProperties: false,
      properties: {
        seq: { $ref: "#/$defs/seq" },
        kind: { const: "rise" },
        requestId: { $ref: "#/$defs/requestId" },
        step: { $ref: "#/$defs/step" },
        bar: { $ref: "#/$defs/bar" },
        beat: { $ref: "#/$defs/beat" },
        sixteenth: { $ref: "#/$defs/sixteenth" },
        onset: { $ref: "#/$defs/onset" },
        pass: { $ref: "#/$defs/pass" },
        offGrid: { $ref: "#/$defs/offGrid" },
        slot: { $ref: "#/$defs/slot" },
        name: { type: "string" },
        bars: { enum: [2, 4, 8] },
        withFill: { type: "boolean" },
        fillRequestId: { $ref: "#/$defs/requestId" },
        outcome: { enum: ["landed", "cancelled", "replaced", "open"] },
        endStep: { $ref: "#/$defs/step" },
        endOnset: { $ref: "#/$defs/onset" },
        reason: { type: "integer", minimum: 1 },
        crash: { type: "boolean" }
      }
    },
    fillInto: {
      type: "object",
      required: ["seq", "kind", "requestId", "step", "bar", "beat", "sixteenth", "onset", "pass", "slot", "name", "fillRequestId", "length", "crash"],
      additionalProperties: false,
      properties: {
        seq: { $ref: "#/$defs/seq" },
        kind: { const: "fillInto" },
        requestId: { $ref: "#/$defs/requestId" },
        step: { $ref: "#/$defs/step" },
        bar: { $ref: "#/$defs/bar" },
        beat: { $ref: "#/$defs/beat" },
        sixteenth: { $ref: "#/$defs/sixteenth" },
        onset: { $ref: "#/$defs/onset" },
        pass: { $ref: "#/$defs/pass" },
        offGrid: { $ref: "#/$defs/offGrid" },
        slot: { $ref: "#/$defs/slot" },
        name: { type: "string" },
        fillRequestId: { $ref: "#/$defs/requestId" },
        length: { $ref: "#/$defs/fillLength" },
        crash: { type: "boolean" }
      }
    },
    onset: {
      type: "integer",
      minimum: 0,
      $comment: "Onsets since the take's first event (0): the engine's monotonic onset serial less the first event's. Never wraps or jumps."
    },
    pass: {
      type: "integer",
      minimum: 1,
      $comment: "1-based run through the song, for people: +1 per wrap, at least +1 across a loop, cue or seek since the event before. A label; onset is the position."
    },
    fillLength: { enum: ["bar", "beat"], $comment: "The effective length the fill played: the bar, or only its last beat." },
    repeat: {
      $comment: "A Beat Repeat that engaged (event 61) and where it ended (event 62, a recapture, or the take's stop). A press released before its grid line never engaged and is not here.",
      type: "object",
      required: ["seq", "kind", "token", "step", "bar", "beat", "sixteenth", "onset", "pass", "division", "endedBy"],
      additionalProperties: false,
      properties: {
        seq: { $ref: "#/$defs/seq" },
        kind: { const: "repeat" },
        token: { type: "integer", minimum: 1, $comment: "The gesture token: session-local, one hold. Not a request id." },
        step: { $ref: "#/$defs/step" },
        bar: { $ref: "#/$defs/bar" },
        beat: { $ref: "#/$defs/beat" },
        sixteenth: { $ref: "#/$defs/sixteenth" },
        onset: { $ref: "#/$defs/onset" },
        pass: { $ref: "#/$defs/pass" },
        offGrid: { $ref: "#/$defs/offGrid" },
        division: { enum: [4, 8, 16] },
        endedBy: {
          enum: ["engine", "recapture", "take", "open"],
          $comment: "engine: event 62; recapture: the same hold captured again, the next repeat with this token carries on; take: the take stopped while held, closed at the stop; open: still held, in a take still recording."
        },
        endStep: { $ref: "#/$defs/step" },
        endOnset: { $ref: "#/$defs/onset" },
        reason: { type: "integer", minimum: 0, $comment: "Event 62's reason code (engine only)." }
      }
    },
    stemSettings: {
      type: "object",
      $comment: "Always written in full; a reader requires none and accepts stem parameters it does not know.",
      properties: {
        volume: { type: "number", minimum: 0, maximum: 1 },
        send: { type: "number", minimum: 0, maximum: 1 },
        muted: { type: "boolean" },
        solo: { type: "boolean" }
      }
    },
    initial: {
      $comment: "What the performer started from when Record was pressed. Optional for a reader (a v2 take may lack it); a v2 writer always writes it. Never a project: nothing here is saved into one.",
      type: "object",
      required: ["track", "bpm", "swing", "scene", "mix", "fill", "repeatDivision", "loopBars"],
      additionalProperties: false,
      properties: {
        track: { type: "string" },
        bpm: { type: "number", minimum: 40, maximum: 200 },
        swing: { type: "number", minimum: 0, maximum: 1 },
        scene: {
          type: "object",
          required: ["slot", "modified"],
          additionalProperties: false,
          properties: {
            slot: { enum: [null, "full", "sparse", "build", "drop"], $comment: "The active scene slot, or null when none is active." },
            modified: { type: "boolean", $comment: "The mix had moved away from the active scene." }
          }
        },
        mix: {
          type: "object",
          required: ["params", "stems"],
          additionalProperties: false,
          properties: {
            params: {
              $comment: "Every contracts/parameters.json parameter, by id. A toggle is 0 or 1. Always written in full; a reader requires none and accepts ids it does not know, so a take still opens after a parameter is added or removed (opening is view only).",
              type: "object",
              properties: {
                "transport.bpm": { type: "number", minimum: 40, maximum: 200 },
                "transport.swing": { type: "number", minimum: 0, maximum: 1 },
                "master.level": { type: "number", minimum: 0, maximum: 1 },
                "fx.low": { type: "number", minimum: 0, maximum: 1.4 },
                "fx.mid": { type: "number", minimum: 0, maximum: 1.4 },
                "fx.high": { type: "number", minimum: 0, maximum: 1.4 },
                "fx.filter": { type: "number", minimum: 0, maximum: 1 },
                "fx.stereo": { type: "number", minimum: 0, maximum: 1 },
                "fx.filterQ": { type: "number", minimum: 0.5, maximum: 6 },
                "fx.echoFeedback": { type: "number", minimum: 0, maximum: 0.9 },
                "fx.echoReturn": { type: "number", minimum: 0, maximum: 1 },
                "fx.reverbMix": { type: "number", minimum: 0, maximum: 0.5 },
                "fx.reverbDecay": { type: "number", minimum: 0.2, maximum: 2.5 },
                "fx.width": { type: "number", minimum: 0, maximum: 1.5 },
                "fx.echoTime": { type: "number" },
                "performance.loopBars": { type: "number" },
                "performance.echoThrow": { enum: [0, 1] }
              }
            },
            stems: {
              $comment: "Every stem's contracts/parameters.json stem parameters. Always written in full; a reader requires none and accepts stems it does not know, so a take still opens after a stem is added or removed (opening is view only).",
              type: "object",
              properties: {
                kick: { $ref: "#/$defs/stemSettings" },
                clap: { $ref: "#/$defs/stemSettings" },
                hats: { $ref: "#/$defs/stemSettings" },
                bass: { $ref: "#/$defs/stemSettings" },
                stab: { $ref: "#/$defs/stemSettings" },
                lead: { $ref: "#/$defs/stemSettings" },
                pad: { $ref: "#/$defs/stemSettings" },
                arp: { $ref: "#/$defs/stemSettings" }
              }
            }
          }
        },
        fill: {
          type: "object",
          required: ["style", "length"],
          additionalProperties: false,
          properties: {
            style: { type: "string", $comment: "The Fill style menu's choice: a style, or random or rotate." },
            length: { $ref: "#/$defs/fillLength", $comment: "What a press would play: the effective length." }
          }
        },
        repeatDivision: { enum: [4, 8, 16] },
        loopBars: { type: "integer", minimum: 0, $comment: "The loop in bars, 0 for none; the same as mix.params['performance.loopBars']." }
      }
    }
  }
};

// frontend/lib/take-schema.ts
function typeOk(t, v) {
  if (t === "null") return v === null;
  if (t === "integer") return Number.isInteger(v);
  if (t === "number") return typeof v === "number" && Number.isFinite(v);
  if (t === "array") return Array.isArray(v);
  if (t === "object") return v !== null && typeof v === "object" && !Array.isArray(v);
  return typeof v === t;
}
function schemaValidator(schema) {
  const root = schema;
  const resolveRef = (ref) => ref.replace(/^#\//, "").split("/").reduce((node, key) => node[key], root);
  function validate2(node, v, path = "$") {
    if (node.$ref) return validate2(resolveRef(node.$ref), v, path);
    const errors = [];
    if (node.oneOf) {
      const passing = node.oneOf.filter((n) => validate2(n, v, path).length === 0).length;
      if (passing !== 1) errors.push(`${path}: matches ${passing} of oneOf`);
      return errors;
    }
    if ("const" in node && v !== node.const) errors.push(`${path}: not ${JSON.stringify(node.const)}`);
    if (node.enum && !node.enum.includes(v)) errors.push(`${path}: ${JSON.stringify(v)} not in enum`);
    if (node.type && ![].concat(node.type).some((t) => typeOk(t, v))) errors.push(`${path}: not ${String(node.type)}`);
    if (typeof v === "number") {
      if (node.minimum !== void 0 && v < node.minimum) errors.push(`${path}: below ${node.minimum}`);
      if (node.maximum !== void 0 && v > node.maximum) errors.push(`${path}: above ${node.maximum}`);
    }
    if (Array.isArray(v)) {
      if (node.maxItems !== void 0 && v.length > node.maxItems) errors.push(`${path}: over ${node.maxItems} items`);
      if (node.items) v.forEach((x, i) => errors.push(...validate2(node.items, x, `${path}[${i}]`)));
    }
    if (typeOk("object", v)) {
      const o = v;
      for (const k of node.required ?? []) if (!(k in o)) errors.push(`${path}: missing ${k}`);
      for (const [k, x] of Object.entries(o)) {
        if (node.properties?.[k]) errors.push(...validate2(node.properties[k], x, `${path}.${k}`));
        else if (node.additionalProperties === false) errors.push(`${path}: unexpected ${k}`);
      }
    }
    return errors;
  }
  return (doc) => validate2(root, doc);
}
var validateTake = schemaValidator(performance_default);

// frontend/lib/mappings.ts
var clamp2 = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
var clamp01 = (v) => clamp2(v, 0, 1);
function number(text) {
  const m = text.replace(/−/g, "-").replace(",", ".").match(/-?\d*\.?\d+/);
  if (!m) return null;
  const n = Number(m[0]);
  return Number.isFinite(n) ? n : null;
}
function signed2(n, digits) {
  const text = Math.abs(n).toFixed(digits);
  if (Number(text) === 0) return 0 .toFixed(digits);
  return n < 0 ? `\u2212${text}` : `+${text}`;
}
function linear(min, max, opts) {
  return {
    min,
    max,
    toNorm: (v) => clamp01((v - min) / (max - min)),
    fromNorm: (n) => min + clamp01(n) * (max - min),
    keyStep: 0.01,
    ...opts
  };
}
function logarithmic(min, max, opts) {
  const ratio = Math.log(max / min);
  return {
    min,
    max,
    toNorm: (v) => clamp01(Math.log(clamp2(v, min, max) / min) / ratio),
    fromNorm: (n) => min * Math.exp(clamp01(n) * ratio),
    keyStep: 0.01,
    ...opts
  };
}
function percent(max, opts = {}) {
  return linear(0, max, {
    format: (v) => ({ text: String(Math.round(v * 100)), unit: "%" }),
    speak: (v) => `${Math.round(v * 100)} percent`,
    parse: (t) => {
      const n = number(t);
      return n === null ? null : clamp2(n / 100, 0, max);
    },
    ...opts
  });
}
var FILTER_LOW = 240;
var FILTER_HIGH = 18e3;
var FILTER_RATIO = Math.log(FILTER_HIGH / FILTER_LOW);
function filterHz(open) {
  return FILTER_LOW * Math.exp(clamp01(open) * FILTER_RATIO);
}
function hz(f) {
  if (f >= 1e4) return { text: (f / 1e3).toFixed(0), unit: "kHz" };
  if (f >= 1e3) return { text: (f / 1e3).toFixed(1), unit: "kHz" };
  return { text: String(Math.round(f)), unit: "Hz" };
}
var FILTER = linear(0, 1, {
  format: (v) => v >= 0.999 ? { text: "Open" } : hz(filterHz(v)),
  speak: (v) => {
    const f = hz(filterHz(v));
    const words = `${f.text} ${f.unit === "kHz" ? "kilohertz" : "hertz"}`;
    return v >= 0.999 ? `Open, ${words}` : words;
  },
  parse: (t) => {
    if (/open/i.test(t)) return 1;
    const n = number(t);
    if (n === null) return null;
    const f = /k/i.test(t) ? n * 1e3 : n;
    return clamp01(Math.log(clamp2(f, FILTER_LOW, FILTER_HIGH) / FILTER_LOW) / FILTER_RATIO);
  }
});
var RESONANCE = logarithmic(param("fx.filterQ").min, param("fx.filterQ").max, {
  format: (v) => ({ text: v.toFixed(v < 1 ? 2 : 1), unit: "Q" }),
  speak: (v) => `Q ${v.toFixed(2)}`,
  parse: (t) => {
    const n = number(t);
    return n === null ? null : clamp2(n, param("fx.filterQ").min, param("fx.filterQ").max);
  }
});
function bandDb(amount) {
  if (amount <= 0.02) return -Infinity;
  return clamp2(20 * Math.log10(amount), -36, 6);
}
var BAND_MAX = param("fx.low").max;
var BAND_TOP_DB = 20 * Math.log10(BAND_MAX);
var BAND_FLOOR_DB = -36;
var ISOLATOR = {
  min: 0,
  max: BAND_MAX,
  center: 1,
  keyStep: 0.01,
  toNorm: (v) => {
    if (v <= 0.02) return 0;
    const db = 20 * Math.log10(v);
    if (db <= 0) return clamp01(0.5 * (1 - db / BAND_FLOOR_DB));
    return clamp01(0.5 + 0.5 * (db / BAND_TOP_DB));
  },
  fromNorm: (n) => {
    const x = clamp01(n);
    if (x <= 5e-3) return 0;
    const db = x <= 0.5 ? BAND_FLOOR_DB * (1 - x / 0.5) : BAND_TOP_DB * ((x - 0.5) / 0.5);
    return clamp2(10 ** (db / 20), 0, BAND_MAX);
  },
  format: (v) => {
    const db = bandDb(v);
    if (!Number.isFinite(db)) return { text: "Kill" };
    return { text: signed2(db, 1), unit: "dB" };
  },
  speak: (v) => {
    const db = bandDb(v);
    return Number.isFinite(db) ? `${db.toFixed(1)} decibels` : "killed";
  },
  parse: (t) => {
    if (/kill|off|-inf|−inf/i.test(t)) return 0;
    const n = number(t);
    if (n === null) return null;
    if (n <= BAND_FLOOR_DB) return 0;
    return clamp2(10 ** (n / 20), 0, BAND_MAX);
  },
  quantize: (v) => v === 0 ? 0 : Math.abs(v - 1) < 4e-3 ? 1 : v
};
var SWING = percent(1);
var FEEDBACK = percent(param("fx.echoFeedback").max);
var RETURN = percent(param("fx.echoReturn").max);
var ROOM = percent(param("fx.reverbMix").max);
var SEND = percent(1);
var DECAY = logarithmic(param("fx.reverbDecay").min, param("fx.reverbDecay").max, {
  format: (v) => ({ text: v < 1 ? v.toFixed(2) : v.toFixed(1), unit: "s" }),
  speak: (v) => `${v.toFixed(2)} seconds`,
  parse: (t) => {
    const n = number(t);
    if (n === null) return null;
    const seconds = /ms/i.test(t) ? n / 1e3 : n;
    return clamp2(seconds, param("fx.reverbDecay").min, param("fx.reverbDecay").max);
  }
});
var TEMPO_MIN = param("transport.bpm").control.min;
var TEMPO_MAX = param("transport.bpm").control.max;
var TEMPO = linear(TEMPO_MIN, TEMPO_MAX, {
  format: (v) => ({ text: String(Math.round(v)), unit: "BPM" }),
  speak: (v) => `${Math.round(v)} beats per minute`,
  parse: (t) => {
    const n = number(t);
    return n === null ? null : clamp2(Math.round(n), TEMPO_MIN, TEMPO_MAX);
  },
  quantize: (v) => Math.round(v),
  keyStep: 1 / (TEMPO_MAX - TEMPO_MIN)
});
function stereoLabel(balance) {
  if (balance <= 0.02) return "Left";
  if (balance >= 0.98) return "Right";
  if (Math.abs(balance - 0.5) <= 0.02) return "Stereo";
  return balance < 0.5 ? `Left ${Math.round((0.5 - balance) * 200)}%` : `Right ${Math.round((balance - 0.5) * 200)}%`;
}
function stereoShort(balance) {
  const full = stereoLabel(balance);
  const m = /^(Left|Right) (\d+)%$/.exec(full);
  return m ? { text: `${m[1][0]} ${m[2]}`, unit: "%" } : { text: full };
}
var BALANCE = linear(0, 1, {
  center: 0.5,
  format: stereoShort,
  speak: (v) => stereoLabel(v),
  parse: (t) => {
    if (/^\s*(c|centre|center|stereo)\s*$/i.test(t)) return 0.5;
    const n = number(t);
    if (/^\s*l/i.test(t)) return n === null ? 0 : clamp2(0.5 - n / 200, 0, 0.5);
    if (/^\s*r/i.test(t)) return n === null ? 1 : clamp2(0.5 + n / 200, 0.5, 1);
    return n === null ? null : clamp2(n, 0, 1);
  },
  quantize: (v) => Math.abs(v - 0.5) < 0.01 ? 0.5 : v
});
var WIDTH2 = linear(0, param("fx.width").max, {
  center: 1,
  format: (v) => v <= 5e-3 ? { text: "Mono" } : { text: String(Math.round(v * 100)), unit: "%" },
  speak: (v) => v <= 5e-3 ? "mono" : `${Math.round(v * 100)} percent width`,
  parse: (t) => {
    if (/mono/i.test(t)) return 0;
    const n = number(t);
    return n === null ? null : clamp2(n / 100, 0, param("fx.width").max);
  },
  quantize: (v) => Math.abs(v - 1) < 0.01 ? 1 : v
});
var decimalsOf = (step) => (String(step).split(".")[1] ?? "").length;
var stepOf = ({ min, max, step }) => (v) => clamp2(Number((Math.round(v / step) * step).toFixed(decimalsOf(step))), min, max);
var typed = (spec) => (t) => {
  const n = number(t);
  return n === null ? null : stepOf(spec)(n);
};
var dbMapping = (spec, sign) => linear(spec.min, spec.max, {
  format: (v) => ({ text: sign ? signed2(v, 1) : v === 0 ? "0.0" : `${v < 0 ? "\u2212" : ""}${Math.abs(v).toFixed(1)}`, unit: "dB" }),
  speak: (v) => `${v.toFixed(1)} decibels`,
  parse: typed(spec),
  quantize: stepOf(spec)
});
var msMapping = (spec) => logarithmic(spec.min, spec.max, {
  format: (v) => ({ text: v.toFixed(decimalsOf(spec.step)), unit: "ms" }),
  speak: (v) => `${v.toFixed(decimalsOf(spec.step))} milliseconds`,
  parse: (t) => {
    const n = number(t);
    if (n === null) return null;
    return stepOf(spec)(/\d\s*s\b/i.test(t) && !/ms/i.test(t) ? n * 1e3 : n);
  },
  quantize: stepOf(spec)
});
var ratioMapping = (spec) => logarithmic(spec.min, spec.max, {
  format: (v) => ({ text: v.toFixed(1), unit: ":1" }),
  speak: (v) => `ratio ${v.toFixed(1)} to 1`,
  parse: typed(spec),
  quantize: stepOf(spec)
});
var kneeMapping = (spec) => linear(spec.min, spec.max, {
  format: (v) => ({ text: v.toFixed(1), unit: "dB" }),
  speak: (v) => v === 0 ? "hard knee" : `${v.toFixed(1)} decibel knee`,
  parse: (t) => /hard/i.test(t) ? 0 : typed(spec)(t),
  quantize: stepOf(spec)
});
var hzMapping = (spec) => logarithmic(spec.min, spec.max, {
  format: (v) => ({ text: v.toFixed(0), unit: "Hz" }),
  speak: (v) => `${v.toFixed(0)} hertz`,
  parse: typed(spec),
  quantize: stepOf(spec)
});
var COMP_MAPPINGS = {
  thresholdDb: dbMapping(dynamicsSpec("thresholdDb"), false),
  ratio: ratioMapping(dynamicsSpec("ratio")),
  attackMs: msMapping(dynamicsSpec("attackMs")),
  releaseMs: msMapping(dynamicsSpec("releaseMs")),
  kneeDb: kneeMapping(dynamicsSpec("kneeDb")),
  makeupDb: dbMapping(dynamicsSpec("makeupDb"), true),
  mix: percent(1, { quantize: stepOf(dynamicsSpec("mix")) })
};
var SIDECHAIN_MAPPINGS = {
  amountDb: dbMapping(sidechainSpec("amountDb"), false),
  attackMs: msMapping(sidechainSpec("attackMs")),
  releaseMs: msMapping(sidechainSpec("releaseMs")),
  mix: percent(1, { quantize: stepOf(sidechainSpec("mix")) }),
  thresholdDb: dbMapping(sidechainSpec("thresholdDb"), false),
  ratio: ratioMapping(sidechainSpec("ratio")),
  kneeDb: kneeMapping(sidechainSpec("kneeDb")),
  keyHpfHz: hzMapping(sidechainSpec("keyHpfHz"))
};
function display(mapping, value) {
  const f = mapping.format(value);
  return f.unit ? `${f.text} ${f.unit}` : f.text;
}

// frontend/lib/sweeps.ts
var FX = {
  "fx.filter": { mapping: FILTER, to: 0.3 },
  "fx.filterQ": { mapping: RESONANCE, to: 3 },
  "fx.low": { mapping: ISOLATOR, to: 0 },
  "fx.mid": { mapping: ISOLATOR, to: 0 },
  "fx.high": { mapping: ISOLATOR, to: 0 },
  "fx.echoFeedback": { mapping: FEEDBACK, to: 0.6, label: "Echo feedback" },
  "fx.echoReturn": { mapping: RETURN, to: 0.6, label: "Echo return" },
  "fx.reverbMix": { mapping: ROOM, to: 0.35, label: "Room" },
  "fx.reverbDecay": { mapping: DECAY, to: 1.5, label: "Room decay" },
  "fx.width": { mapping: WIDTH2, to: 0, label: "Width" },
  "fx.stereo": { mapping: BALANCE, to: 0, label: "Balance" }
};
var FX_AT = STEMS.length * 4;
var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
var SWEEP_TARGETS = [
  ...SCENE_PARAMS.flatMap((id, j) => {
    const f = FX[id];
    const spec = param(id);
    if (!f || spec.kind !== "continuous") return [];
    return [{ id, label: f.label ?? spec.label, min: spec.min, max: spec.max, step: spec.step ?? 0.01, slot: FX_AT + j, mapping: f.mapping, to: f.to }];
  }),
  ...STEMS.map((s, i) => ({ id: `${s}.volume`, label: `${cap(s)} level`, ...stemRange("volume"), slot: i * 4, mapping: SEND, to: 0 })),
  ...STEMS.map((s, i) => ({ id: `${s}.send`, label: `${cap(s)} echo`, ...stemRange("send"), slot: i * 4 + 1, mapping: SEND, to: 0.6 }))
];
var byId2 = new Map(SWEEP_TARGETS.map((t) => [t.id, t]));
var sweepTarget = (id) => typeof id === "string" ? byId2.get(id) : void 0;
function sweepValueError(target, value) {
  return typeof value === "number" && Number.isFinite(value) && value >= target.min && value <= target.max ? null : `${target.label} goes from ${target.min} to ${target.max}.`;
}
var sweepText = (target, value) => {
  const t = byId2.get(target);
  return t ? display(t.mapping, value) : String(value);
};

// frontend/lib/arrangement.ts
var ARRANGEMENT_FORMAT = "bckgrnd-msc/arrangement";
var ARRANGEMENT_VERSION = 2;
var versionFor = (events) => events.some((e) => e.kind === "sweep") ? 2 : 1;
var STEPS_PER_BAR2 = 16;
var HISTORY_LIMIT = 200;
var DEFAULT_BARS = 16;
var MAX_BARS = 1024;
var HEADROOM_BARS = 4;
var SCENE_SLOTS2 = ["full", "sparse", "build", "drop"];
var SNAPS = ["bar", "beat", "sixteenth"];
var SNAP_STEPS = { bar: 16, beat: 4, sixteenth: 1 };
var DEFAULT_SNAP = "bar";
var KIND_ORDER = { rise: 0, fill: 1, scene: 2, repeat: 3, sweep: 4 };
function kindGrid(e) {
  switch (e.kind) {
    case "scene":
    case "sweep":
      return { step: 1, offset: 0 };
    case "fill":
      return { step: STEPS_PER_BAR2, offset: e.length === "beat" ? 12 : 0 };
    case "rise":
      return { step: STEPS_PER_BAR2, offset: 0 };
    case "repeat":
      return { step: STEPS_PER_BAR2 / e.division, offset: 0 };
  }
}
function effectiveGrid(e, snap2) {
  const own = kindGrid(e);
  return { step: Math.max(own.step, SNAP_STEPS[snap2]), offset: own.offset };
}
function snapAt(e, at, snap2) {
  const g = effectiveGrid(e, snap2);
  return Math.max(g.offset, Math.round((at - g.offset) / g.step) * g.step + g.offset);
}
function onGrid(e) {
  const g = kindGrid(e);
  return Number.isInteger(e.at) && e.at >= g.offset && (e.at - g.offset) % g.step === 0;
}
var fillSteps = (length) => length === "beat" ? 4 : STEPS_PER_BAR2;
function spanOf(e) {
  switch (e.kind) {
    case "scene":
      return [e.at, e.at + 1];
    case "fill":
      return [e.at, e.at + fillSteps(e.length)];
    case "rise":
      return [e.at, e.at + e.bars * STEPS_PER_BAR2];
    case "repeat":
    case "sweep":
      return [e.at, e.at + e.length];
  }
}
function landingOf(e) {
  if (e.kind === "scene") return e.at;
  if (e.kind === "fill") return e.into ? (Math.floor(e.at / STEPS_PER_BAR2) + 1) * STEPS_PER_BAR2 : null;
  if (e.kind === "rise") return e.at + e.bars * STEPS_PER_BAR2;
  return null;
}
function fillSpanOf(e) {
  if (e.kind === "fill") return spanOf(e);
  if (e.kind === "rise" && e.withFill) return [e.at + (e.bars - 1) * STEPS_PER_BAR2, e.at + e.bars * STEPS_PER_BAR2];
  return null;
}
function needs(e) {
  const landing = landingOf(e);
  return Math.max(spanOf(e)[1], landing === null ? 0 : landing + 1);
}
function sceneChanges(a) {
  const out = [];
  for (const e of a.events) {
    const at = landingOf(e);
    if (at === null) continue;
    const slot = e.kind === "fill" ? e.into : e.slot;
    out.push({ at, id: e.id, slot, via: e.kind });
  }
  return out.sort((x, y) => x.at - y.at);
}
var cap2 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function placeLabel(at) {
  const inBar = (at % STEPS_PER_BAR2 + STEPS_PER_BAR2) % STEPS_PER_BAR2;
  const bar = Math.floor(at / STEPS_PER_BAR2) + 1;
  const beat = Math.floor(inBar / 4) + 1;
  const six = inBar % 4 + 1;
  return `bar ${bar}.${beat}${six > 1 ? `.${six}` : ""}`;
}
function eventName(e) {
  switch (e.kind) {
    case "scene":
      return `Scene ${cap2(e.slot)}`;
    case "fill": {
      const what = `${e.style ? `${cap2(e.style)} ` : ""}${e.length === "beat" ? "beat " : ""}fill`;
      return e.into ? `${cap2(what)} into ${cap2(e.into)}` : cap2(what);
    }
    case "rise":
      return `Rise to ${cap2(e.slot)}`;
    case "repeat":
      return `Repeat 1/${e.division}`;
    case "sweep":
      return `${sweepTarget(e.target)?.label ?? e.target} sweep to ${sweepText(e.target, e.to)}`;
  }
}
function describeArrangementEvent(e) {
  const detail = e.kind === "scene" ? e.crash ? "crash" : "" : e.kind === "fill" ? e.into ? `lands ${placeLabel(landingOf(e))}${e.crash ? " \xB7 crash" : ""}` : "" : e.kind === "rise" ? [`${e.bars} bars`, e.withFill && "with fill", `lands ${placeLabel(landingOf(e))}`, e.crash && "crash"].filter(Boolean).join(" \xB7 ") : `${e.kind === "sweep" && e.from !== void 0 ? `from ${sweepText(e.target, e.from)} \xB7 ` : ""}${e.length} step${e.length === 1 ? "" : "s"}`;
  return { label: eventName(e), position: cap2(placeLabel(e.at)), detail };
}
var named = (e) => `${eventName(e)} at ${placeLabel(e.at)}`;
var changeName = (a, c) => {
  const e = a.events.find((x) => x.id === c.id);
  return c.via === "scene" ? eventName(e) : c.via === "fill" ? `the ${eventName(e)} landing` : `the ${eventName(e)} landing`;
};
var overlaps = (x, y) => x[0] < y[1] && y[0] < x[1];
function validate(a) {
  const out = [];
  const end = a.lengthBars * STEPS_PER_BAR2;
  const bars = `${a.lengthBars} bar${a.lengthBars === 1 ? "" : "s"}`;
  const seen = /* @__PURE__ */ new Map();
  for (const e of a.events) seen.set(e.id, (seen.get(e.id) ?? 0) + 1);
  for (const [id, n] of seen) if (n > 1) out.push({ ids: [id], message: `${n} events share the id ${id}.` });
  for (const e of a.events) {
    if (!onGrid(e)) {
      const why = e.kind === "fill" ? e.length === "beat" ? "a beat fill starts on beat 4 of a bar" : "a bar fill starts on a bar line" : e.kind === "rise" ? "a Rise starts on a bar line" : e.kind === "repeat" ? `a 1/${e.division} repeat starts on a 1/${e.division} line` : "it must be on a sixteenth";
      out.push({ ids: [e.id], message: `${named(e)} is off its grid: ${why}.` });
    }
    if (e.at >= end) out.push({ ids: [e.id], message: `${named(e)} is past the end (${bars}).` });
    else if (e.kind !== "scene" && spanOf(e)[1] > end) out.push({ ids: [e.id], message: `${named(e)} runs past the end (${bars}).` });
    const landing = e.kind === "scene" ? null : landingOf(e);
    if (landing !== null && landing >= end && e.at < end) {
      out.push({ ids: [e.id], message: `${named(e)} lands at ${placeLabel(landing)}, past the end (${bars}).` });
    }
  }
  const changes = sceneChanges(a);
  for (let i = 0; i < changes.length; i += 1) {
    let j = i;
    while (j + 1 < changes.length && changes[j + 1].at === changes[i].at) j += 1;
    if (j > i) {
      const group = changes.slice(i, j + 1);
      out.push({ ids: group.map((c) => c.id), message: `Two scene changes at ${placeLabel(changes[i].at)}: ${group.map((c) => changeName(a, c)).join(" and ")}.` });
    }
    i = j;
  }
  const rises = a.events.filter((e) => e.kind === "rise");
  for (const r of rises) {
    const landing = landingOf(r);
    for (const c of changes) {
      if (c.id === r.id || c.at < r.at || c.at >= landing) continue;
      out.push({ ids: [c.id, r.id], message: `${cap2(changeName(a, c))} at ${placeLabel(c.at)} falls inside the ${named(r)}, which lands at ${placeLabel(landing)}.` });
    }
  }
  for (let i = 0; i < rises.length; i += 1) {
    for (let j = i + 1; j < rises.length; j += 1) {
      if (overlaps(spanOf(rises[i]), spanOf(rises[j]))) {
        out.push({ ids: [rises[i].id, rises[j].id], message: `The ${named(rises[i])} and the ${named(rises[j])} overlap.` });
      }
    }
  }
  const fills = a.events.flatMap((e) => {
    const span = fillSpanOf(e);
    return span ? [{ e, span }] : [];
  });
  for (let i = 0; i < fills.length; i += 1) {
    for (let j = i + 1; j < fills.length; j += 1) {
      if (!overlaps(fills[i].span, fills[j].span)) continue;
      const word = (f) => f.e.kind === "rise" ? `the fill of the ${named(f.e)}` : `the ${named(f.e)}`;
      out.push({ ids: [fills[i].e.id, fills[j].e.id], message: `${cap2(word(fills[i]))} and ${word(fills[j])} overlap: one fill plays at a time.` });
    }
  }
  const repeats = a.events.filter((e) => e.kind === "repeat");
  for (let i = 0; i < repeats.length; i += 1) {
    for (let j = i + 1; j < repeats.length; j += 1) {
      if (overlaps(spanOf(repeats[i]), spanOf(repeats[j]))) {
        out.push({ ids: [repeats[i].id, repeats[j].id], message: `The ${named(repeats[i])} and the ${named(repeats[j])} overlap.` });
      }
    }
  }
  const sweeps = /* @__PURE__ */ new Map();
  for (const e of a.events) if (e.kind === "sweep") sweeps.set(e.target, [...sweeps.get(e.target) ?? [], e]);
  for (const group of sweeps.values()) {
    group.sort((x, y) => x.at - y.at);
    for (let i = 0; i < group.length; i += 1) {
      for (let j = i + 1; j < group.length && group[j].at < spanOf(group[i])[1]; j += 1) {
        out.push({ ids: [group[i].id, group[j].id], message: `The ${named(group[i])} and the ${named(group[j])} overlap: a control does one sweep at a time.` });
      }
      for (const r of rises) {
        if (!overlaps(spanOf(group[i]), spanOf(r))) continue;
        out.push({ ids: [group[i].id, r.id], message: `The ${named(group[i])} runs into the ${named(r)}: a Rise moves every control itself.` });
      }
    }
  }
  return out;
}
var conflictKey = (c) => `${[...c.ids].sort().join(",")}|${c.message}`;
function added(before, next) {
  const had = new Set(validate(before).map(conflictKey));
  return validate(next).filter((c) => !had.has(conflictKey(c)));
}
function overlapIndex(spans) {
  const sorted = [...spans].sort((x, y) => x[0] - y[0]);
  const starts = sorted.map((x) => x[0]);
  const reach = [];
  let far = -Infinity;
  for (const [, end] of sorted) reach.push(far = Math.max(far, end));
  return (s, e) => {
    const k = firstAtOrAfter(starts, e);
    return k > 0 && reach[k - 1] > s;
  };
}
function firstAtOrAfter(xs, v) {
  let lo = 0;
  let hi = xs.length;
  while (lo < hi) {
    const mid = lo + hi >>> 1;
    if (xs[mid] < v) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
function clashTester(a) {
  const end = a.lengthBars * STEPS_PER_BAR2;
  const changes = sceneChanges(a).map((c) => c.at);
  const changeSet = new Set(changes);
  const riseSpans = overlapIndex(a.events.filter((e) => e.kind === "rise").map(spanOf));
  const fillSpans = overlapIndex(a.events.flatMap((e) => {
    const span = fillSpanOf(e);
    return span ? [span] : [];
  }));
  const repeatSpans = overlapIndex(a.events.filter((e) => e.kind === "repeat").map(spanOf));
  const sweeps = a.events.filter((e) => e.kind === "sweep");
  const sweepSpans = overlapIndex(sweeps.map(spanOf));
  const byTarget = new Map([...new Set(sweeps.map((e) => e.target))].map((t) => [t, overlapIndex(sweeps.filter((e) => e.target === t).map(spanOf))]));
  return (x) => {
    if (!onGrid(x) || x.at >= end) return true;
    const [from, to] = spanOf(x);
    if (x.kind !== "scene" && to > end) return true;
    const landing = landingOf(x);
    if (landing !== null) {
      if (x.kind !== "scene" && landing >= end) return true;
      if (changeSet.has(landing) || riseSpans(landing, landing + 1)) return true;
    }
    if (x.kind === "rise") {
      if (riseSpans(from, to) || sweepSpans(from, to)) return true;
      const k = firstAtOrAfter(changes, x.at);
      if (k < changes.length && changes[k] < landing) return true;
    }
    if (x.kind === "sweep") return riseSpans(from, to) || (byTarget.get(x.target)?.(from, to) ?? false);
    const fill = fillSpanOf(x);
    if (fill && fillSpans(fill[0], fill[1])) return true;
    return x.kind === "repeat" && repeatSpans(from, to);
  };
}
var sortEvents = (events) => [...events].sort((x, y) => x.at - y.at || KIND_ORDER[x.kind] - KIND_ORDER[y.kind] || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0));
function emptyArrangement(track, bpm, opts = {}) {
  return {
    format: ARRANGEMENT_FORMAT,
    version: 1,
    track,
    bpm,
    stepsPerBar: STEPS_PER_BAR2,
    lengthBars: opts.lengthBars ?? DEFAULT_BARS,
    source: null,
    ...opts.initial ? { initial: structuredClone(opts.initial) } : {},
    createdAt: (opts.now ?? /* @__PURE__ */ new Date()).toISOString(),
    events: []
  };
}
var onsetOf = (e) => e.onset ?? 0;
var isSlot = (s) => typeof s === "string" && SCENE_SLOTS2.includes(s);
var asBars = (n) => n === 2 || n === 4 || n === 8 ? n : n < 3 ? 2 : n < 6 ? 4 : 8;
var asDivision = (n) => n === 4 || n === 16 ? n : 8;
function fromTake(take, opts = {}) {
  const notes = [];
  const events = [...take.events].sort((x2, y) => x2.seq - y.seq);
  const base = emptyArrangement(take.track, take.initial?.bpm ?? take.bpm, { initial: take.initial, now: opts.now });
  base.source = { track: take.track, recordedAt: take.recordedAt, events: take.events.length };
  if (events.length === 0) {
    notes.push("The take has no events: the arrangement starts empty.");
    return { arrangement: base, notes };
  }
  const first = events.reduce((x2, y) => onsetOf(y) < onsetOf(x2) ? y : x2);
  const lead = (first.step % STEPS_PER_BAR2 + STEPS_PER_BAR2) % STEPS_PER_BAR2 - onsetOf(first);
  const x = (onset) => onset + lead;
  let takeEnd = 0;
  for (const e of events) {
    const endOnset = e.endOnset;
    takeEnd = Math.max(takeEnd, x(onsetOf(e)) + 1, endOnset !== void 0 ? x(endOnset) : 0);
  }
  const out = [];
  const intoByFill = /* @__PURE__ */ new Map();
  for (const e of events) if (e.kind === "fillInto") intoByFill.set(e.fillRequestId, e);
  const fillIds = new Set(events.filter((e) => e.kind === "fill").map((e) => e.requestId));
  const bar = (at) => placeLabel(at);
  const chains = [];
  const openChain = /* @__PURE__ */ new Map();
  for (const e of events) {
    if (e.kind !== "repeat") continue;
    const chain = openChain.get(e.token);
    if (chain) chain.push(e);
    else chains.push([e]);
    const current = chain ?? chains.at(-1);
    if (e.endedBy === "recapture") openChain.set(e.token, current);
    else openChain.delete(e.token);
  }
  for (const e of events) {
    const at = x(onsetOf(e));
    switch (e.kind) {
      case "scene":
        if (!isSlot(e.slot)) {
          notes.push(`A scene at ${bar(at)} names an unknown slot (${e.slot}); left out.`);
          break;
        }
        out.push({ kind: "scene", at, slot: e.slot, crash: e.crash });
        break;
      case "fill": {
        if (e.link === "rise") break;
        const into = intoByFill.get(e.requestId);
        const length = e.length === "beat" ? "beat" : "bar";
        if (e.outcome === "cutShort") notes.push(`The ${eventName({ id: "", kind: "fill", at, style: e.style, length })} at ${bar(at)} was cut short in the take; it is kept whole.`);
        if (into && isSlot(into.slot)) {
          out.push({ kind: "fill", at, style: e.style, length, into: into.slot, crash: into.crash });
        } else {
          out.push({ kind: "fill", at, style: e.style, length });
        }
        break;
      }
      case "fillInto":
        if (!fillIds.has(e.fillRequestId) && isSlot(e.slot)) {
          out.push({ kind: "scene", at, slot: e.slot, crash: e.crash });
          notes.push(`The Fill into ${cap2(e.slot)} at ${bar(at)} has no fill in the take; kept as a scene change.`);
        }
        break;
      case "rise":
        if (e.outcome === "cancelled" || e.outcome === "replaced") {
          notes.push(`The Rise to ${cap2(e.slot)} at ${bar(at)} was ${e.outcome === "cancelled" ? "canceled" : "replaced"} mid-rise; left out, because the take doesn't say where it stopped.`);
          break;
        }
        if (!isSlot(e.slot)) break;
        if (e.outcome === "open") notes.push(`The take stopped during the Rise to ${cap2(e.slot)} at ${bar(at)}; kept as asked, landing after the take.`);
        out.push({ kind: "rise", at, slot: e.slot, bars: asBars(e.bars), withFill: e.withFill, crash: e.crash });
        break;
      default:
        break;
    }
  }
  for (const chain of chains) {
    const head = chain[0];
    const tail = chain.at(-1);
    const at = x(head.onset ?? 0);
    const end = tail.endOnset !== void 0 ? x(tail.endOnset) : takeEnd;
    const divisions = [...new Set(chain.map((r) => r.division))];
    if (divisions.length > 1) notes.push(`The repeat at ${bar(at)} changed division while held (${divisions.map((d) => `1/${d}`).join(" then ")}); kept as one 1/${head.division} span.`);
    else if (chain.length > 1) notes.push(`The repeat at ${bar(at)} was captured ${chain.length} times on one hold; kept as one span.`);
    out.push({ kind: "repeat", at, division: asDivision(head.division), length: Math.max(1, end - at) });
  }
  const placed = sortEvents(out.map((e, i) => ({ ...e, id: `t${i}` }))).map((e, i) => ({ ...e, id: `e${i + 1}` }));
  for (const e of placed) {
    if (onGrid(e) && e.at >= 0) continue;
    const to = snapAt(e, e.at, "sixteenth");
    notes.push(`The ${eventName(e)} at ${bar(e.at)} was off its grid (the take crossed a cue, seek or loop); moved to ${bar(to)}.`);
    e.at = to;
  }
  const last = Math.max(takeEnd, ...placed.map(needs));
  const used = Math.ceil(last / STEPS_PER_BAR2);
  const lengthBars = Math.min(MAX_BARS, Math.max(DEFAULT_BARS, Math.ceil((used + HEADROOM_BARS) / 4) * 4));
  const arrangement = { ...base, lengthBars, events: sortEvents(placed) };
  return { arrangement, notes };
}
var pad2 = (n) => String(n).padStart(2, "0");
function arrangementFilename(track, when = /* @__PURE__ */ new Date()) {
  const id = track.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "track";
  const stamp = Number.isNaN(when.getTime()) ? "undated" : `${when.getFullYear()}-${pad2(when.getMonth() + 1)}-${pad2(when.getDate())}-${pad2(when.getHours())}${pad2(when.getMinutes())}`;
  return `bckgrnd-arrangement-${id}-${stamp}.json`;
}
function exportArrangement(a, when = /* @__PURE__ */ new Date()) {
  return { filename: arrangementFilename(a.track, when), json: `${JSON.stringify({ ...a, version: versionFor(a.events) }, null, 2)}
` };
}
var validateArrangementShape = schemaValidator(arrangement_default);
function openArrangementText(text, opts = {}) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch {
    return { ok: false, reason: "Not an arrangement or a take: not JSON." };
  }
  const d = doc;
  if (!d || typeof d !== "object" || Array.isArray(d)) return { ok: false, reason: "Not an arrangement or a take." };
  if (d.format === "bckgrnd-msc/performance") {
    const take = openTakeText(text, validateTake);
    if (!take.ok) return { ok: false, reason: `This take can't be arranged: ${take.error}` };
    const { arrangement: arrangement2, notes: notes2 } = fromTake(take.take, opts);
    return { ok: true, arrangement: arrangement2, notes: ["Made from a take file.", ...notes2], conflicts: validate(arrangement2) };
  }
  if (d.format === "bckgrnd-msc/project") {
    return { ok: false, reason: "This is a project file. Open it with Open project; an arrangement is its own file." };
  }
  if (d.format !== ARRANGEMENT_FORMAT) return { ok: false, reason: "Not an arrangement or a take." };
  if (typeof d.version !== "number" || !Number.isInteger(d.version)) return { ok: false, reason: "This arrangement has no version." };
  if (d.version > ARRANGEMENT_VERSION) {
    return { ok: false, reason: `This arrangement is version ${d.version}, newer than this app reads (${ARRANGEMENT_VERSION}).` };
  }
  if (d.version < 1) return { ok: false, reason: `This arrangement is version ${d.version}; this app reads versions 1 to ${ARRANGEMENT_VERSION}.` };
  const errors = validateArrangementShape(doc);
  if (errors.length > 0) {
    const first = errors[0].replace(/^\$\.?/, "") || "the document";
    return { ok: false, reason: `This arrangement doesn't match the arrangement format (${first}${errors.length > 1 ? `, and ${errors.length - 1} more` : ""}).` };
  }
  const a = doc;
  const ids = /* @__PURE__ */ new Set();
  for (const e of a.events) {
    if (ids.has(e.id)) return { ok: false, reason: `Two events share the id ${e.id}: ids must be unique.` };
    ids.add(e.id);
    if (e.kind !== "sweep") continue;
    if (a.version < 2) return { ok: false, reason: "This arrangement says version 1 but has a sweep, which version 2 added." };
    const target = sweepTarget(e.target);
    const bad = sweepValueError(target, e.to) ?? (e.from === void 0 ? null : sweepValueError(target, e.from));
    if (bad) return { ok: false, reason: `The sweep at ${placeLabel(e.at)} is out of range. ${bad}` };
  }
  const arrangement = { ...a, events: sortEvents(a.events) };
  const conflicts = validate(arrangement);
  const notes = conflicts.length ? [`Opened with ${conflicts.length} conflict${conflicts.length === 1 ? "" : "s"} to fix.`] : [];
  return { ok: true, arrangement, notes, conflicts };
}
var NONE = Object.freeze([]);
var ArrangementEditor = class {
  constructor(opts = {}) {
    this.opts = opts;
    this.snap = opts.snap ?? DEFAULT_SNAP;
  }
  entry = null;
  past = [];
  future = [];
  saved = null;
  cached = { doc: null, conflicts: [] };
  listeners = /* @__PURE__ */ new Set();
  notes = [];
  snap;
  get working() {
    return this.entry?.doc ?? null;
  }
  /** The selected event: the first of the selection, the one the inspector shows. */
  get selected() {
    return this.entry?.selection[0] ?? null;
  }
  /** Every selected event, the selected one first. */
  get selection() {
    return this.entry?.selection ?? NONE;
  }
  get conflicts() {
    const doc = this.working;
    if (this.cached.doc !== doc) this.cached = { doc, conflicts: doc ? validate(doc) : [] };
    return this.cached.conflicts;
  }
  get canUndo() {
    return this.past.length > 0;
  }
  get canRedo() {
    return this.future.length > 0;
  }
  /** Has something that isn't in a file: changed since it was made, opened or last saved, or loaded as `unsaved`. */
  get dirty() {
    return this.entry !== null && this.entry.doc !== this.saved;
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  /** Start from a document: history cleared, and not dirty unless it is `unsaved`: made from work that is in no file. */
  load(doc, notes = [], { unsaved = false } = {}) {
    this.entry = { doc, selection: NONE };
    this.past = [];
    this.future = [];
    this.saved = unsaved ? null : doc;
    this.notes = notes;
    this.emit();
  }
  close() {
    this.entry = null;
    this.past = [];
    this.future = [];
    this.saved = null;
    this.notes = [];
    this.emit();
  }
  markSaved() {
    this.saved = this.working;
    this.emit();
  }
  setSnap(snap2) {
    if (!SNAPS.includes(snap2) || snap2 === this.snap) return;
    this.snap = snap2;
    this.emit();
  }
  /** Select an event (or nothing). Not an undo step. */
  select(id) {
    if (!this.entry || id !== null && !this.find(id)) return;
    this.entry = { ...this.entry, selection: id === null ? NONE : [id] };
    this.emit();
  }
  /** Select several events, the first the selected one (a conflict's events). Unknown ids are left out. */
  selectMany(ids) {
    if (!this.entry) return;
    const known = [...new Set(ids)].filter((id) => this.find(id));
    this.entry = { ...this.entry, selection: known };
    this.emit();
  }
  /** Add an event to the selection (it becomes the selected one), or take it out. */
  toggleSelect(id) {
    if (!this.entry || !this.find(id)) return;
    const rest = this.entry.selection.filter((x) => x !== id);
    this.entry = { ...this.entry, selection: rest.length < this.entry.selection.length ? rest : [id, ...rest] };
    this.emit();
  }
  undo() {
    if (!this.entry || this.past.length === 0) return false;
    this.future.push(this.entry);
    this.entry = this.past.pop();
    this.emit();
    return true;
  }
  redo() {
    if (!this.entry || this.future.length === 0) return false;
    this.past.push(this.entry);
    this.entry = this.future.pop();
    this.emit();
    return true;
  }
  /** Move an event to `at`, snapped to its effective grid. */
  move(id, at) {
    const e = this.find(id);
    if (!e) return this.missing(id);
    if (!Number.isFinite(at)) return { ok: false, reason: "That is not a position." };
    const to = snapAt(e, at, this.snap);
    if (to === e.at) return { ok: true, id };
    return this.commit(this.replace(e, { ...e, at: to }), id, `Can't move the ${eventName(e)} to ${placeLabel(to)}`);
  }
  /** Move an event one grid place earlier (-1) or later (1), by the snap or `by`. */
  nudge(id, dir, by) {
    const e = this.find(id);
    if (!e) return this.missing(id);
    const g = effectiveGrid(e, by ?? this.snap);
    const to = e.at + dir * g.step;
    if (to < g.offset) return { ok: false, reason: `The ${eventName(e)} is already at the start.` };
    return this.commit(this.replace(e, { ...e, at: to }), id, `Can't nudge the ${eventName(e)} to ${placeLabel(to)}`);
  }
  remove(id) {
    const e = this.find(id);
    if (!e) return this.missing(id);
    const doc = this.working;
    const next = { ...doc, events: doc.events.filter((x) => x.id !== id) };
    const after = this.neighbor(doc, e);
    return this.commit(next, after, `Can't remove the ${eventName(e)}`);
  }
  /**
   * Move every selected event one place earlier (-1) or later (1), together, by the
   * coarsest grid among them, so each stays on its own grid. One undo step.
   */
  nudgeSelection(dir, by) {
    const events = this.selectedEvents();
    if (events.length === 0) return { ok: false, reason: "Select an event first." };
    if (events.length === 1) return this.nudge(events[0].id, dir, by);
    const step = Math.max(...events.map((e) => effectiveGrid(e, by ?? this.snap).step));
    const moved = /* @__PURE__ */ new Map();
    for (const e of events) {
      const to = e.at + dir * step;
      if (to < kindGrid(e).offset) return { ok: false, reason: `The ${eventName(e)} is already at the start.` };
      moved.set(e.id, { ...e, at: to });
    }
    const doc = this.working;
    const next = { ...doc, events: sortEvents(doc.events.map((x) => moved.get(x.id) ?? x)) };
    return this.commit(next, this.entry.selection, `Can't nudge the ${events.length} events`);
  }
  /** Delete every selected event. One undo step; the event after them is selected. */
  removeSelection() {
    const events = this.selectedEvents();
    if (events.length === 0) return { ok: false, reason: "Select an event first." };
    if (events.length === 1) return this.remove(events[0].id);
    const doc = this.working;
    const gone = new Set(events.map((e) => e.id));
    const next = { ...doc, events: doc.events.filter((x) => !gone.has(x.id)) };
    const last = Math.max(...events.map((e) => doc.events.indexOf(e)));
    const after = doc.events.slice(last + 1).find((x) => !gone.has(x.id)) ?? [...doc.events.slice(0, last)].reverse().find((x) => !gone.has(x.id));
    return this.commit(next, after ? [after.id] : NONE, `Can't delete the ${events.length} events`);
  }
  /** The fewest bars that still hold every event and landing (at least 1). */
  minLength() {
    const doc = this.working;
    if (!doc) return 1;
    let end = 0;
    for (const e of doc.events) {
      const landing = e.kind === "scene" ? null : landingOf(e);
      end = Math.max(end, spanOf(e)[1], landing === null ? 0 : landing + 1);
    }
    return Math.max(1, Math.ceil(end / STEPS_PER_BAR2));
  }
  /** Change the length in bars (1 to 1024). Shorter than an event's end or landing is refused. */
  setLength(bars) {
    const doc = this.working;
    if (!doc) return { ok: false, reason: "No arrangement open." };
    if (!Number.isInteger(bars) || bars < 1 || bars > MAX_BARS) return { ok: false, reason: `An arrangement is 1 to ${MAX_BARS} bars long.` };
    if (bars === doc.lengthBars) return { ok: true };
    const min = this.minLength();
    if (bars < min) return { ok: false, reason: `It can't be shorter than ${min} bar${min === 1 ? "" : "s"}: an event runs or lands there.` };
    return this.commit({ ...doc, lengthBars: bars }, this.entry.selection, `Can't make it ${bars} bars`);
  }
  /** A copy at the next free place after it, on its effective grid. */
  duplicate(id) {
    const e = this.find(id);
    if (!e) return this.missing(id);
    const doc = this.working;
    const g = effectiveGrid(e, this.snap);
    const end = doc.lengthBars * STEPS_PER_BAR2;
    const copyId = this.newId();
    const clashes = clashTester(doc);
    for (let at = e.at + g.step; at < end; at += g.step) {
      const copy = { ...e, id: copyId, at };
      if (!clashes(copy)) return this.commit({ ...doc, events: sortEvents([...doc.events, copy]) }, copyId, "");
    }
    return { ok: false, reason: `No free place after the ${eventName(e)} before the end.` };
  }
  /**
   * Insert a scene (the next slot after the scene sounding there), a fill (the current
   * style and length), a Rise (to the next slot, 4 bars, no fill, no crash) or a Beat
   * Repeat (1/8, one beat), or a sweep (the filter, 4 bars). Snapped and conflict-checked like every edit.
   */
  insert(kind, at, props = {}) {
    const doc = this.working;
    if (!doc) return { ok: false, reason: "No arrangement open." };
    if (!Number.isFinite(at)) return { ok: false, reason: "That is not a position." };
    const id = this.newId();
    let e;
    if (kind === "scene") {
      const p = props;
      const slot = p.slot ?? this.nextSlot(doc, at);
      if (!isSlot(slot)) return { ok: false, reason: `There is no scene slot called ${String(slot)}.` };
      e = { id, kind: "scene", at: 0, slot, crash: p.crash ?? false };
    } else if (kind === "rise") {
      const p = props;
      const slot = p.slot ?? this.nextSlot(doc, at);
      if (!isSlot(slot)) return { ok: false, reason: `There is no scene slot called ${String(slot)}.` };
      const bars = p.bars ?? 4;
      if (bars !== 2 && bars !== 4 && bars !== 8) return { ok: false, reason: "A Rise lasts 2, 4 or 8 bars." };
      if (p.withFill !== void 0 && typeof p.withFill !== "boolean") return { ok: false, reason: "With Fill is on or off." };
      if (p.crash !== void 0 && typeof p.crash !== "boolean") return { ok: false, reason: "Crash is on or off." };
      e = { id, kind: "rise", at: 0, slot, bars, withFill: p.withFill ?? false, crash: p.crash ?? false };
    } else if (kind === "repeat") {
      const p = props;
      const division = p.division ?? 8;
      if (division !== 4 && division !== 8 && division !== 16) return { ok: false, reason: "A repeat divides by 4, 8 or 16." };
      const length = p.length ?? 4;
      if (!Number.isInteger(length) || length < 1) return { ok: false, reason: "A repeat lasts at least one step." };
      e = { id, kind: "repeat", at: 0, division, length };
    } else if (kind === "fill") {
      const p = props;
      const d = this.opts.defaults?.() ?? { fillStyle: null, fillLength: "bar" };
      const length = p.length ?? d.fillLength;
      if (length !== "bar" && length !== "beat") return { ok: false, reason: "A fill is a bar or a beat long." };
      if (p.into !== void 0 && !isSlot(p.into)) return { ok: false, reason: `There is no scene slot called ${String(p.into)}.` };
      e = {
        id,
        kind: "fill",
        at: 0,
        style: p.style !== void 0 ? p.style : d.fillStyle,
        length,
        ...p.into ? { into: p.into, crash: p.crash ?? false } : {}
      };
    } else if (kind === "sweep") {
      const p = props;
      const target = sweepTarget(p.target ?? "fx.filter");
      if (!target) return { ok: false, reason: `A sweep can't move ${String(p.target)}.` };
      const room = doc.lengthBars * STEPS_PER_BAR2 - snapAt({ kind: "sweep" }, at, this.snap);
      const length = p.length ?? Math.max(1, Math.min(4 * STEPS_PER_BAR2, room));
      if (!Number.isInteger(length) || length < 1) return { ok: false, reason: "A sweep lasts at least one step." };
      const to = p.to ?? target.to;
      const bad = sweepValueError(target, to) ?? (p.from === void 0 ? null : sweepValueError(target, p.from));
      if (bad) return { ok: false, reason: bad };
      e = { id, kind: "sweep", at: 0, target: target.id, length, ...p.from === void 0 ? {} : { from: p.from }, to };
    } else {
      return { ok: false, reason: `There is no event kind called ${String(kind)}.` };
    }
    e.at = snapAt(e, at, this.snap);
    const next = { ...doc, events: sortEvents([...doc.events, e]) };
    return this.commit(next, id, `Can't insert the ${eventName(e)} at ${placeLabel(e.at)}`);
  }
  /** Change an event's own fields (not its kind or id). A move snaps. */
  update(id, props) {
    const e = this.find(id);
    if (!e) return this.missing(id);
    const bad = (why) => ({ ok: false, reason: why });
    const has = (k) => Object.prototype.hasOwnProperty.call(props, k);
    const allowed = {
      scene: ["at", "slot", "crash"],
      fill: ["at", "style", "length", "into", "crash"],
      rise: ["at", "slot", "bars", "withFill", "crash"],
      repeat: ["at", "division", "length"],
      sweep: ["at", "target", "length", "from", "to"]
    };
    for (const k of Object.keys(props)) {
      if (!allowed[e.kind].includes(k)) return bad(`A ${e.kind} has no ${k} to change.`);
    }
    const n = { ...e };
    if (has("slot")) {
      if (!isSlot(props.slot)) return bad(`There is no scene slot called ${String(props.slot)}.`);
      n.slot = props.slot;
    }
    if (has("crash")) {
      if (typeof props.crash !== "boolean") return bad("Crash is on or off.");
      if (e.kind === "fill" && !(has("into") ? props.into : e.into)) return bad("Only a Fill into has a crash: it is the landing's.");
      n.crash = props.crash;
    }
    if (has("style")) {
      if (props.style !== null && typeof props.style !== "string") return bad("A fill style is a name, or none.");
      n.style = props.style;
    }
    if (has("length")) {
      if (e.kind === "fill") {
        if (props.length !== "bar" && props.length !== "beat") return bad("A fill is a bar or a beat long.");
        n.length = props.length;
      } else {
        if (!Number.isInteger(props.length) || props.length < 1) return bad(`A ${e.kind} lasts at least one step.`);
        n.length = props.length;
      }
    }
    if (has("into")) {
      if (props.into === null || props.into === void 0) {
        delete n.into;
        delete n.crash;
      } else if (!isSlot(props.into)) return bad(`There is no scene slot called ${String(props.into)}.`);
      else {
        n.into = props.into;
        n.crash = has("crash") ? props.crash : e.crash ?? false;
      }
    }
    if (has("bars")) {
      if (props.bars !== 2 && props.bars !== 4 && props.bars !== 8) return bad("A Rise lasts 2, 4 or 8 bars.");
      n.bars = props.bars;
    }
    if (has("withFill")) {
      if (typeof props.withFill !== "boolean") return bad("With Fill is on or off.");
      n.withFill = props.withFill;
    }
    if (has("division")) {
      if (props.division !== 4 && props.division !== 8 && props.division !== 16) return bad("A repeat divides by 4, 8 or 16.");
      n.division = props.division;
    }
    if (e.kind === "sweep") {
      const target = sweepTarget(has("target") ? props.target : e.target);
      if (!target) return bad(`A sweep can't move ${String(props.target)}.`);
      if (target.id !== e.target) {
        n.target = target.id;
        n.to = target.to;
        delete n.from;
      }
      for (const k of ["from", "to"]) {
        if (!has(k)) continue;
        if (k === "from" && (props.from === null || props.from === void 0)) {
          delete n.from;
          continue;
        }
        const why = sweepValueError(target, props[k]);
        if (why) return bad(why);
        n[k] = props[k];
      }
    }
    const next = n;
    const at = has("at") ? props.at : e.at;
    if (!Number.isFinite(at)) return bad("That is not a position.");
    next.at = has("at") || !onGrid(next) ? snapAt(next, at, this.snap) : at;
    return this.commit(this.replace(e, next), id, `Can't change the ${eventName(e)}`);
  }
  // ---- inside ----
  selectedEvents() {
    return this.selection.map((id) => this.find(id)).filter((e) => e !== null);
  }
  find(id) {
    return this.working?.events.find((e) => e.id === id) ?? null;
  }
  missing(id) {
    return { ok: false, reason: this.working ? `There is no event ${id}.` : "No arrangement open." };
  }
  replace(e, next) {
    const doc = this.working;
    return { ...doc, events: sortEvents(doc.events.map((x) => x.id === e.id ? next : x)) };
  }
  neighbor(doc, e) {
    const i = doc.events.findIndex((x) => x.id === e.id);
    return doc.events[i + 1]?.id ?? doc.events[i - 1]?.id ?? null;
  }
  newId() {
    const used = new Set(this.working?.events.map((e) => e.id) ?? []);
    let n = (this.working?.events.length ?? 0) + 1;
    while (used.has(`e${n}`)) n += 1;
    return `e${n}`;
  }
  /** The slot after the scene sounding at `at` (in slot order), or Sparse after Full when nothing has changed yet. */
  nextSlot(doc, at) {
    const before = sceneChanges(doc).filter((c) => c.at <= at).at(-1);
    const current = before?.slot ?? doc.initial?.scene.slot ?? "full";
    const i = SCENE_SLOTS2.indexOf(current);
    return SCENE_SLOTS2[(i + 1) % SCENE_SLOTS2.length];
  }
  /** Apply `next` unless it adds a conflict. One undo step. */
  commit(edited, selected, refused) {
    const doc = this.working;
    if (!doc || !this.entry) return { ok: false, reason: "No arrangement open." };
    const next = { ...edited, version: versionFor(edited.events) };
    const fresh = added(doc, next);
    if (fresh.length > 0) return { ok: false, reason: refused ? `${refused}: ${fresh[0].message}` : fresh[0].message };
    this.past.push(this.entry);
    const limit = this.opts.limit ?? HISTORY_LIMIT;
    if (this.past.length > limit) this.past.splice(0, this.past.length - limit);
    this.future = [];
    const selection = typeof selected === "string" ? [selected] : selected ?? NONE;
    this.entry = { doc: next, selection };
    this.emit();
    return selection[0] ? { ok: true, id: selection[0] } : { ok: true };
  }
  emit() {
    for (const listener of this.listeners) listener();
  }
};

// frontend/lib/fills.ts
var FILL_INDEX = 0;
var FILL_STYLES = ["classic", "simple", "busy", "syncopated"];
function fillIndex(styles, style) {
  const i = styles?.findIndex((f) => f.style === style) ?? -1;
  return i >= 0 ? i : FILL_INDEX;
}
var FILL_CHOICES = [...FILL_STYLES, "random", "rotate"];
function withFillStyles(arranged, styles, beats) {
  return styles?.length ? { ...arranged, fills: [...styles, ...beats ?? []] } : arranged;
}

// frontend/lib/arrangement-playback.ts
var CUE_WIDTH = 8;
var CUE = { scene: 1, fill: 2, rise: 3, repeat: 4, sweep: 5 };
var isStyle = (s) => typeof s === "string" && FILL_STYLES.includes(s);
function playbackStart(a, live, notes) {
  const init = a.initial;
  const mix = { params: { ...live.params }, stems: {} };
  for (const [id, s] of Object.entries(live.stems)) mix.stems[id] = { ...s };
  if (!init) {
    notes.push("This arrangement has no start state: it starts from the mix as it is now.");
    return { bpm: a.bpm, swing: live.swing, loopBars: 0, repeatDivision: 8, mix };
  }
  let missing = 0;
  let unknown = 0;
  const params = init.mix?.params ?? {};
  for (const id of Object.keys(mix.params)) {
    const v = params[id];
    if (typeof v === "number" && Number.isFinite(v)) mix.params[id] = v;
    else missing += 1;
  }
  for (const id of Object.keys(params)) if (!(id in mix.params) && !PARAMETERS.some((p) => p.id === id)) unknown += 1;
  const stems = init.mix?.stems ?? {};
  for (const [id, settings] of Object.entries(mix.stems)) {
    const from = stems[id];
    if (!from) {
      missing += 1;
      continue;
    }
    for (const key of Object.keys(settings)) {
      const v = from[key];
      if (typeof v === typeof settings[key]) settings[key] = v;
      else missing += 1;
    }
  }
  for (const id of Object.keys(stems)) if (!(id in mix.stems)) unknown += 1;
  if (missing) notes.push(`${missing} start setting${missing === 1 ? " wasn't" : "s weren't"} in the arrangement: ${missing === 1 ? "it plays" : "they play"} as the mix has ${missing === 1 ? "it" : "them"} now.`);
  if (unknown) notes.push(`${unknown} start setting${unknown === 1 ? "" : "s"} this app doesn't know ${unknown === 1 ? "was" : "were"} left out.`);
  const division = init.repeatDivision === 4 || init.repeatDivision === 16 ? init.repeatDivision : 8;
  return {
    bpm: init.bpm ?? a.bpm,
    swing: Number.isFinite(init.swing) ? init.swing : live.swing,
    loopBars: Number.isInteger(init.loopBars) && init.loopBars >= 0 ? init.loopBars : 0,
    repeatDivision: division,
    mix
  };
}
var stepsToSeconds = (steps2, bpm) => steps2 * 60 / bpm / 4;
function slotLanes(slots, landed, track) {
  const payloads = SCENE_SLOTS2.map((s, i) => {
    const set = slots[i]?.patterns ?? {};
    const ids = Object.keys(set);
    if (!landed.has(s) || ids.length === 0) return null;
    return compileLanes(ids.map((l) => {
      const v = set[l];
      return isFactoryRef(v) ? factoryPattern(track, l) : v;
    }));
  });
  if (payloads.every((p) => p === null)) return new Float32Array(0);
  const out = new Float32Array(payloads.reduce((n, p) => n + 1 + (p?.length ?? 0), 0));
  let k = 0;
  for (const p of payloads) {
    out[k++] = p?.length ?? 0;
    if (p) {
      out.set(p, k);
      k += p.length;
    }
  }
  return out;
}
function compileArrangement(a, ctx) {
  if (a.track !== ctx.trackId) return { ok: false, reason: `This arrangement is for ${a.track}: load that track to play it.` };
  const conflicts = validate(a);
  if (conflicts.length) return { ok: false, reason: `Fix ${conflicts.length === 1 ? "the conflict" : `the ${conflicts.length} conflicts`} first: ${conflicts[0].message}` };
  if (ctx.scenes.length !== SCENE_SLOTS2.length) return { ok: false, reason: "The session has no scene slots." };
  const notes = [];
  const start = playbackStart(a, ctx.live, notes);
  const startStyle = a.initial?.fill?.style;
  const fallback = isStyle(startStyle) ? startStyle : "classic";
  const riseLength = a.initial?.fill?.length === "beat" ? "beat" : "bar";
  const hasBeats = Boolean(ctx.fillStyles?.length && ctx.beatFills?.length);
  if (!isStyle(startStyle) && a.events.some((e) => e.kind === "fill" && e.style === null || e.kind === "rise" && e.withFill)) {
    notes.push(`Fills with no style, and a Rise's fill, play ${fallback === "classic" ? "Classic" : fallback}.`);
  }
  const indexFor = (style, length) => {
    if (ctx.fillCount === 0) return "this track has no fills";
    if (length === "beat") {
      if (!hasBeats) return "this track's library has no beat fills";
      return ctx.fillStyles.length + fillIndex(ctx.beatFills, style);
    }
    return fillIndex(ctx.fillStyles, style);
  };
  const slot = (s) => SCENE_SLOTS2.indexOf(s);
  const cues = new Float32Array(a.events.length * CUE_WIDTH);
  for (const [i, e] of a.events.entries()) {
    const at = i * CUE_WIDTH;
    const put = (...v) => cues.set(v, at);
    const where = `bar ${Math.floor(e.at / 16) + 1}`;
    switch (e.kind) {
      case "scene":
        put(CUE.scene, e.at, slot(e.slot), e.crash ? 1 : 0);
        break;
      case "fill": {
        const index = indexFor(isStyle(e.style) ? e.style : fallback, e.length);
        if (typeof index === "string") return { ok: false, reason: `The fill at ${where} can't play: ${index}.` };
        put(CUE.fill, e.at, index, e.length === "beat" ? 1 : 0, e.into ? slot(e.into) : -1, e.crash ? 1 : 0);
        break;
      }
      case "rise": {
        let fill = -1;
        let length = "bar";
        if (e.withFill) {
          length = riseLength === "beat" && hasBeats ? "beat" : "bar";
          const index = indexFor(fallback, length);
          if (typeof index === "string") return { ok: false, reason: `The Rise at ${where} can't finish with a fill: ${index}.` };
          fill = index;
        }
        put(CUE.rise, e.at, slot(e.slot), e.bars, fill, e.crash ? 1 : 0, length === "beat" ? 1 : 0);
        break;
      }
      case "repeat":
        put(CUE.repeat, e.at, e.division, e.length);
        break;
      case "sweep": {
        const target = sweepTarget(e.target);
        if (!target) return { ok: false, reason: `The sweep at ${where} moves ${e.target}, which this app doesn't know.` };
        put(CUE.sweep, e.at, target.slot, e.length, e.to, e.from === void 0 ? 0 : 1, e.from ?? 0);
        break;
      }
    }
  }
  const scenes = new Float32Array(SCENE_SLOTS2.length * SCENE_VECTOR_LENGTH);
  ctx.scenes.forEach((s, i) => scenes.set(sceneVector(s), i * SCENE_VECTOR_LENGTH));
  const landed = /* @__PURE__ */ new Set();
  for (const e of a.events) {
    if (e.kind === "scene" || e.kind === "rise") landed.add(e.slot);
    else if (e.kind === "fill" && e.into) landed.add(e.into);
  }
  const withLanes = [...landed].filter((s) => Object.keys(ctx.scenes[slot(s)]?.patterns ?? {}).length > 0);
  const lanes = ctx.track ? slotLanes(ctx.scenes, landed, ctx.track) : new Float32Array(0);
  if (landed.size) {
    notes.push(
      withLanes.length && !ctx.track ? "Scenes play as this session's slots have them now, without their pattern changes." : "Scenes play as this session's slots have them now."
    );
  }
  const lengthSteps = a.lengthBars * 16;
  return {
    ok: true,
    compiled: { cues, scenes, lanes, lengthSteps, start, seconds: stepsToSeconds(lengthSteps, start.bpm), notes }
  };
}

// frontend/lib/arrangement-renderer.ts
var ARRANGEMENT_TAIL_SECONDS = 2;
var ARRANGEMENT_FADE_SECONDS = 0.02;
var ARRANGEMENT_MAX_SECONDS = 30 * 60;
var ARRANGEMENT_RATES = [44100, 48e3];
var WAV_HEADER_BYTES = 44;
var BYTES_PER_FRAME = 4;
var CHUNK_FRAMES = 65536;
var ARRANGEMENT_RENDERER_VERSION = "arrangement-renderer-1";
var DEFAULT_ARRANGEMENT_RENDER = { sampleRate: 48e3, tail: true };
function renderContext(project, source, fillStyles, beatFills) {
  return {
    trackId: project.trackId,
    live: { params: project.params, stems: project.stems, swing: project.params["transport.swing"] },
    scenes: project.scenes.slots,
    track: source,
    fillStyles,
    beatFills,
    fillCount: withFillStyles(source, fillStyles, beatFills).fills?.length ?? 0
  };
}
function startProject(project, start) {
  return {
    ...project,
    params: { ...project.params, ...start.mix.params, "transport.bpm": start.bpm, "transport.swing": start.swing, "master.level": project.params["master.level"] },
    stems: start.mix.stems
  };
}
function estimateArrangement(a, settings) {
  const lengthSteps = a.lengthBars * STEPS_PER_BAR2;
  const bpm = a.initial?.bpm ?? a.bpm;
  const musicSeconds = lengthSteps * 15 / bpm;
  const tailSeconds = settings.tail ? ARRANGEMENT_TAIL_SECONDS : 0;
  const frames = Math.round(musicSeconds * settings.sampleRate) + Math.round(tailSeconds * settings.sampleRate);
  const refusal = !(bpm > 0) ? "This arrangement has no tempo." : musicSeconds > ARRANGEMENT_MAX_SECONDS ? `This arrangement is ${formatDuration(musicSeconds)} long; the export renders up to ${formatDuration(ARRANGEMENT_MAX_SECONDS)}.` : null;
  return { lengthBars: a.lengthBars, lengthSteps, bpm, musicSeconds, tailSeconds, seconds: musicSeconds + tailSeconds, frames, bytes: WAV_HEADER_BYTES + frames * BYTES_PER_FRAME, refusal };
}
function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const p2 = (n) => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
  return h ? `${h}:${p2(m)}:${p2(r)}` : `${m}:${p2(r)}`;
}
function wavHeader(frames, sampleRate, bits = 16) {
  const out = new Uint8Array(WAV_HEADER_BYTES);
  const view = new DataView(out.buffer);
  const text = (offset, value) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  const frame = bits / 4;
  const data = frames * frame;
  text(0, "RIFF");
  view.setUint32(4, 36 + data, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * frame, true);
  view.setUint16(32, frame, true);
  view.setUint16(34, bits, true);
  text(36, "data");
  view.setUint32(40, data, true);
  return out;
}
var EVENT_ROWS = 512;
var EVENT_WIDTH = 5;
function compileForRender(input) {
  const ctx = renderContext(input.snapshot.project, input.source, input.fillStyles, input.beatFills);
  return compileArrangement(input.arrangement, ctx);
}
async function renderArrangement(EngineClass, input, settings, opts = {}) {
  const { result, loudness } = await withLoudness(settings.normalize, opts.progress, (gain, write, progress) => renderPass2(EngineClass, input, settings, gain, write ? { ...opts, progress } : { signal: opts.signal, progress, chunk: () => {
  } }));
  return { ...result, loudness };
}
var ARRANGEMENT_HELD_FRAMES = (rate) => CHUNK_FRAMES + Math.round(ARRANGEMENT_FADE_SECONDS * rate) + 128;
async function renderPass2(EngineClass, input, settings, level2, opts, stems) {
  const { signal, progress } = opts;
  const rate = settings.sampleRate;
  if (!ARRANGEMENT_RATES.includes(rate)) throw new Error("Arrangements export at 44.1 or 48 kHz.");
  const estimate = estimateArrangement(input.arrangement, settings);
  if (estimate.refusal) throw new Error(estimate.refusal);
  const result = compileForRender(input);
  if (!result.ok) throw new Error(result.reason);
  const compiled = result.compiled;
  signal?.throwIfAborted();
  const tailFrames = settings.tail ? Math.round(ARRANGEMENT_TAIL_SECONDS * rate) : 0;
  const fadeFrames = Math.round(ARRANGEMENT_FADE_SECONDS * rate);
  const limitFrames = estimate.frames + compiled.lengthSteps + rate;
  const engine = new EngineClass(rate);
  const chunks = [];
  const pending = new Float32Array(ARRANGEMENT_HELD_FRAMES(rate) * 2);
  let held = 0;
  let written = 0;
  let peak = 0;
  let sum = 0;
  const meter = engine.loudness_meter?.();
  const heardL = new Float32Array(128), heardR = new Float32Array(128);
  let measured = null;
  const emit = (frames, totalFrames) => {
    const pcm = new Uint8Array(frames * BYTES_PER_FRAME);
    const view = new DataView(pcm.buffer);
    const gainAt = (i) => {
      const n = written + i;
      let gain = level2;
      if (totalFrames !== null && fadeFrames > 0 && totalFrames - 1 - n < fadeFrames) {
        gain *= 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, totalFrames - 1 - n) / fadeFrames);
      }
      return gain;
    };
    stems?.emit(frames, gainAt);
    for (let i = 0; i < frames; i++) {
      const gain = gainAt(i);
      for (let ch = 0; ch < 2; ch++) {
        const value = pending[i * 2 + ch] * gain;
        if (!Number.isFinite(value)) throw new Error("Engine produced a non-finite sample. Export discarded.");
        const a = Math.abs(value);
        if (a > peak) peak = a;
        sum += value * value;
        const pcm16 = Math.round(Math.max(-1, Math.min(1, value)) * 32767);
        view.setInt16(i * 4 + ch * 2, pcm16, true);
        (ch ? heardR : heardL)[i & 127] = pcm16 / 32768;
      }
      if (meter && ((i & 127) === 127 || i === frames - 1)) meter.process(heardL.subarray(0, (i & 127) + 1), heardR.subarray(0, (i & 127) + 1));
    }
    pending.copyWithin(0, frames * 2, held * 2);
    held -= frames;
    written += frames;
    if (opts.chunk) opts.chunk(pcm);
    else chunks.push(pcm);
  };
  let musicFrames = -1;
  let total = 0;
  try {
    const project = startProject(structuredClone(input.snapshot.project), compiled.start);
    applyProject(engine, { ...input.snapshot, project }, withFillStyles(input.source, input.fillStyles, input.beatFills));
    engine.set_loop(compiled.start.loopBars);
    engine.set_repeat_division(compiled.start.repeatDivision);
    const refused = compiled.lanes.length ? engine.arrangement_load_lanes(compiled.cues, compiled.scenes, compiled.lanes, compiled.lengthSteps) : engine.arrangement_load(compiled.cues, compiled.scenes, compiled.lengthSteps);
    if (refused !== 0) throw new Error(`The engine refused the arrangement (refusal ${refused}).`);
    engine.reset_noise();
    if (stems) StemWriter.start(engine);
    if (!engine.arrangement_play()) throw new Error("The engine refused to play the arrangement.");
    const left = new Float32Array(128), right = new Float32Array(128);
    const rows = opts.events && engine.take_events_into ? new Float64Array(EVENT_ROWS * EVENT_WIDTH) : null;
    let rendered = 0;
    let yieldAt = 0;
    for (; ; ) {
      const want = musicFrames < 0 ? 128 : Math.min(128, musicFrames + tailFrames - rendered);
      if (want <= 0) break;
      const l = want === 128 ? left : left.subarray(0, want), r = want === 128 ? right : right.subarray(0, want);
      engine.process(l, r);
      if (rows) {
        let n;
        while ((n = engine.take_events_into(rows)) > 0) opts.events(rows, n);
      }
      let keep = want;
      if (musicFrames < 0 && !engine.arrangement_playing()) {
        const at = engine.arrangement_end_offset();
        if (at < 0 || at >= want) throw new Error("The arrangement stopped before its end.");
        musicFrames = rendered + at;
        total = musicFrames + tailFrames;
        keep = Math.min(want, total - rendered);
      }
      for (let i = 0; i < keep; i++) {
        pending[(held + i) * 2] = l[i];
        pending[(held + i) * 2 + 1] = r[i];
      }
      stems?.take(engine, 0, keep);
      held += keep;
      rendered += want;
      if (held >= CHUNK_FRAMES + fadeFrames) emit(CHUNK_FRAMES, musicFrames < 0 ? null : total);
      if (musicFrames < 0 && rendered > limitFrames) throw new Error("The arrangement never reached its end.");
      if (rendered >= yieldAt) {
        yieldAt = rendered + 16384;
        const expected = musicFrames < 0 ? estimate.frames : total;
        progress?.(Math.min(99, Math.floor(100 * rendered / Math.max(1, expected))));
        await new Promise((resolve) => setTimeout(resolve, 0));
        signal?.throwIfAborted();
      }
    }
    while (held > 0) emit(Math.min(held, CHUNK_FRAMES), total);
    if (meter) measured = readMeter(meter);
  } finally {
    meter?.free();
    engine.free();
  }
  signal?.throwIfAborted();
  progress?.(100);
  return {
    measured,
    header: wavHeader(total, rate),
    chunks,
    frames: total,
    musicFrames,
    tailFrames,
    sampleRate: rate,
    seconds: total / rate,
    bytes: WAV_HEADER_BYTES + total * BYTES_PER_FRAME,
    lengthBars: input.arrangement.lengthBars,
    bpm: compiled.start.bpm,
    projectId: input.snapshot.id,
    revision: input.snapshot.revision,
    arrangementCreatedAt: input.arrangement.createdAt,
    renderer: `${ARRANGEMENT_RENDERER_VERSION}+${RENDERER_VERSION}`,
    format: "wav/pcm16/stereo",
    peak,
    rms: Math.sqrt(sum / Math.max(1, total * 2)),
    notes: compiled.notes
  };
}

// frontend/lib/editing.ts
var byStep = (a, b) => a.step - b.step;
function revise(p, events, origin) {
  return {
    id: p.id.startsWith("factory-") ? `p-${p.lane}` : p.id,
    revision: p.revision + 1,
    lane: p.lane,
    length: STEPS,
    events: [...events].sort(byStep),
    origin
  };
}
function newEventId(p, taken = /* @__PURE__ */ new Set()) {
  const used = /* @__PURE__ */ new Set([...p.events.map((e) => e.id), ...taken]);
  const prefix = laneSpec(p.lane).prefix;
  for (let i = 1; ; i += 1) {
    const id = `${prefix}n${i}`;
    if (!used.has(id)) return id;
  }
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// frontend/lib/melody.ts
var MELODY_GENERATOR = "ui-melody-1";
var MELODY_LANES = ["bass", "lead"];
var DEFAULT_MELODY = {
  density: 0.55,
  variation: 0.25,
  octave: 0,
  scaleLock: true,
  chordAware: true,
  seed: 1
};
var MAX_PER_BAR = 8;
function nearest(pcs, center, lo, hi) {
  const out = [];
  for (let p = lo; p <= hi; p += 1) if (pcs.includes((p % 12 + 12) % 12)) out.push(p);
  return out.sort((a, b) => Math.abs(a - center) - Math.abs(b - center) || a - b);
}
function fold(p, lo, hi) {
  let q = p;
  while (q > hi) q -= 12;
  while (q < lo) q += 12;
  return q;
}
function snap(p, scale) {
  let q = p;
  while (!scale.includes((q % 12 + 12) % 12)) q -= 1;
  return q;
}
var strength = (col) => col === 0 ? 4 : col % 4 === 0 ? 3 : col % 2 === 0 ? 2 : 1;
function generateMelody(source, harmony, settings, locks) {
  const lane = source.lane;
  if (!MELODY_LANES.includes(lane) || locks.lanes.includes(lane)) return null;
  const [lo, hi] = laneSpec(lane).range ?? [0, 127];
  const locked = new Set(locks.events[lane] ?? []);
  const fallbackScale = [...new Set(source.events.flatMap((e) => e.notes.map((n) => (n % 12 + 12) % 12)))];
  const scale = harmony ? scalePitchClasses(harmony) : fallbackScale;
  const firstBar = Math.floor(settings.from / STEPS_PER_BAR);
  const lastBar = Math.floor(settings.to / STEPS_PER_BAR);
  const outside = source.events.filter((e) => e.step < firstBar * STEPS_PER_BAR || e.step > lastBar * STEPS_PER_BAR + STEPS_PER_BAR - 1);
  const result = [];
  const taken = new Set(source.events.map((e) => e.id));
  const shift = Math.round(Math.max(-2, Math.min(2, settings.octave))) * 12;
  for (let bar = firstBar; bar <= lastBar; bar += 1) {
    const rand = mulberry32(settings.seed * 2654435761 ^ bar * 2246822507 ^ (lane === "bass" ? 27 : 44));
    const start = bar * STEPS_PER_BAR;
    const end = start + STEPS_PER_BAR;
    const chordPcs = harmony ? triad(harmony, chordAt(harmony, bar)) : fallbackScale;
    let notes = source.events.filter((e) => e.step >= start && e.step < end).map((e) => ({ ...e, notes: [...e.notes] }));
    if (notes.length === 0) continue;
    const anchorId = notes[0].id;
    const free = (e) => e.id !== anchorId && !locked.has(e.id);
    const n = notes.length;
    const d = Math.max(0, Math.min(1, settings.density));
    const target = d <= 0.5 ? Math.round(1 + (n - 1) * (d / 0.5)) : Math.round(n + (Math.max(n, MAX_PER_BAR) - n) * ((d - 0.5) / 0.5));
    if (target < notes.length) {
      const removable = notes.filter(free).map((e) => ({ e, w: strength(e.step - start) * 2 + e.vel + rand() * 0.5 })).sort((a, b) => a.w - b.w);
      const drop = new Set(removable.slice(0, notes.length - target).map((x) => x.e.id));
      notes = notes.filter((e) => !drop.has(e.id));
    } else if (target > notes.length) {
      const sounding = (step) => [...notes, ...result].some((e) => e.step <= step && step < e.step + e.len);
      const slots = Array.from({ length: STEPS_PER_BAR / 2 }, (_, i) => start + i * 2).filter((s) => !sounding(s)).map((s) => ({ s, w: strength(s - start) + rand() * 2.5 })).sort((a, b) => b.w - a.w);
      const vel = notes.reduce((sum, e) => sum + e.vel, 0) / notes.length;
      for (const { s } of slots) {
        if (notes.length >= target) break;
        if (sounding(s)) continue;
        const prev = [...notes].filter((e) => e.step < s).sort((a, b) => b.step - a.step)[0] ?? notes[0];
        const nextOnset = Math.min(end, ...notes.filter((e) => e.step > s).map((e) => e.step));
        const len = Math.max(1, Math.min(2, nextOnset - s, STEPS - s));
        const pool = nearest(settings.chordAware ? chordPcs : scale, prev.notes[0], lo, hi).slice(0, 3);
        const pitch = pool[Math.floor(rand() * pool.length)] ?? prev.notes[0];
        const id = newEventId(source, taken);
        taken.add(id);
        notes.push({ id, step: s, len, vel: Math.round(Math.min(1, vel * 0.9) * 1e3) / 1e3, accent: false, notes: [pitch] });
        notes.sort((a, b) => a.step - b.step);
      }
    }
    const v = Math.max(0, Math.min(1, settings.variation));
    notes = notes.map((e) => {
      const roll = rand();
      const dir = rand() < 0.5 ? -1 : 1;
      const size = rand() < 0.7 ? 1 : 2;
      if (!free(e) || roll >= v) return e;
      const moved = e.notes.map((p) => {
        if (settings.chordAware) {
          const pool2 = nearest(chordPcs, p, lo, hi).filter((q) => q !== p);
          const side = pool2.filter((q) => Math.sign(q - p) === dir);
          return side[0] ?? pool2[0] ?? p;
        }
        const pool = nearest(scale, p, Math.max(lo, p - 7), Math.min(hi, p + 7)).filter((q) => Math.sign(q - p) === dir);
        return pool[size - 1] ?? pool[0] ?? p;
      });
      return { ...e, notes: [...new Set(moved)] };
    });
    notes = notes.map((e) => {
      if (locked.has(e.id)) return e;
      const out = e.notes.map((p) => {
        let q = shift ? fold(p + shift, lo, hi) : p;
        if (settings.scaleLock && scale.length) q = fold(snap(q, scale), lo, hi);
        return Math.max(0, Math.min(127, q));
      });
      return { ...e, notes: [...new Set(out)] };
    });
    result.push(...notes);
  }
  return revise(source, [...outside, ...result], {
    kind: "melody",
    generator: MELODY_GENERATOR,
    seed: settings.seed,
    density: settings.density,
    variation: settings.variation,
    octave: settings.octave,
    scaleLock: settings.scaleLock,
    chordAware: settings.chordAware,
    scope: { from: settings.from, to: settings.to },
    sourceRevision: source.revision
  });
}

// frontend/lib/stem-renderer.ts
var STEM_RENDERER_VERSION = "stem-renderer-1";
var stemFileName = (lane) => `${lane + 1} ${STEM_LANES[lane].name}.wav`;
var stemBytesUpTo = (frames) => STEM_LANES.length * (WAV_HEADER_BYTES + frames * STEM_BYTES_PER_FRAME);
function stemRefusal(musicSeconds) {
  return musicSeconds > STEM_MAX_SECONDS ? `This is ${formatDuration(musicSeconds)} long; stems export up to ${formatDuration(STEM_MAX_SECONDS)}.` : null;
}
async function renderStems(EngineClass, input, opts) {
  const { normalize, ...settings } = input.settings;
  const rate = settings.sampleRate;
  const refusal = stemRefusal(input.source === "mix" ? input.settings.seconds : estimateArrangement(input.input.arrangement, input.settings).musicSeconds);
  if (refusal) throw new Error(refusal);
  const pass = async (level2, progress, stems) => {
    const r = input.source === "mix" ? { ...await renderPass(EngineClass, input.snapshot, input.track, settings, level2, false, opts.signal, progress, stems), notes: [] } : await renderPass2(EngineClass, input.input, settings, level2, { signal: opts.signal, progress, chunk: () => {
    } }, stems);
    return { measured: r.measured, frames: r.frames, projectId: r.projectId, revision: r.revision, renderer: r.renderer, notes: r.notes };
  };
  const capacity = input.source === "mix" ? 128 : ARRANGEMENT_HELD_FRAMES(rate);
  let trimDb = 0;
  let peaks = new Float64Array(STEM_LANES.length);
  const { result, loudness } = await withLoudness(normalize, opts.progress, async (level2, write, progress) => {
    if (!write) return pass(level2, progress);
    for (; ; ) {
      const stems = new StemWriter(opts.chunk, capacity);
      const r = await pass(level2 * 10 ** (trimDb / 20), progress, stems);
      stems.finish();
      peaks = stems.peaks;
      const hottest = Math.max(...peaks);
      if (stems.frames !== r.frames) throw new Error("The stems and the mix came out different lengths. Export discarded.");
      if (hottest <= 1) return r;
      trimDb += Math.floor(-2e3 * Math.log10(hottest)) / 100;
      opts.restart();
    }
  });
  if (trimDb && loudness?.normalize) {
    const n = loudness.normalize;
    n.gainDb = Math.round((n.gainDb + trimDb) * 100) / 100;
    if (!n.reached && loudness.integratedLufs !== null) {
      const held = n.gainDb - trimDb < n.targetLufs - (n.before.integratedLufs ?? 0) - 0.02;
      n.note = `${held ? `Held by the ${peakText(n.truePeakDbtp)} ceiling, then turned down` : "Turned down"} ${(-trimDb).toFixed(1)} dB so that no stem clips: ${(n.targetLufs - loudness.integratedLufs).toFixed(1)} LU under the target.`;
    }
  }
  const bytes = WAV_HEADER_BYTES + result.frames * STEM_BYTES_PER_FRAME;
  const lanes = STEM_LANES.map((l, lane) => ({ lane, ...l, peak: peaks[lane] }));
  return {
    files: lanes.filter((l) => l.peak > 0).map((l) => ({ ...l, bytes, header: wavHeader(result.frames, rate, 24) })),
    silent: lanes.filter((l) => l.peak === 0).map((l) => l.id),
    frames: result.frames,
    sampleRate: rate,
    seconds: result.frames / rate,
    trimDb,
    loudness,
    projectId: result.projectId,
    revision: result.revision,
    renderer: `${STEM_RENDERER_VERSION}+${result.renderer}`,
    format: `wav/pcm${STEM_FORMAT.bitDepth}/stereo`,
    notes: result.notes
  };
}
export {
  ARRANGEMENT_FORMAT,
  ARRANGEMENT_MAX_SECONDS,
  ARRANGEMENT_RATES,
  ARRANGEMENT_RENDERER_VERSION,
  ARRANGEMENT_TAIL_SECONDS,
  ARRANGEMENT_VERSION,
  ArrangementEditor,
  DEFAULT_ARRANGEMENT_RENDER,
  DEFAULT_MELODY,
  DEFAULT_RENDER,
  DYNAMICS_DEFAULT,
  DYNAMICS_PRESETS,
  DYNAMICS_SPECS,
  DYNAMICS_VECTOR,
  HARMONY_LANES,
  KEY_NAMES,
  LENGTHS,
  LOUDNESS_LIMITS,
  LOUDNESS_TARGETS,
  MAX_BARS,
  MELODY_GENERATOR,
  MELODY_LANES,
  PRESETS,
  RENDERER_VERSION,
  SCALE_IDS,
  SCENE_SLOTS2 as SCENE_SLOTS,
  SIDECHAIN_DEFAULT,
  SIDECHAIN_PRESETS,
  SIDECHAIN_SPECS,
  SIDECHAIN_TARGETS,
  SIDECHAIN_VECTOR,
  SNAPS,
  STEM_FORMAT,
  STEM_LANES,
  STEM_MAX_SECONDS,
  STEM_RENDERER_VERSION,
  STEPS_PER_BAR2 as STEPS_PER_BAR,
  SWEEP_TARGETS,
  applyProject,
  canonical,
  checkNormalize,
  chordAt,
  chordName,
  compileArrangement,
  compileForRender,
  contentHash,
  describeArrangementEvent,
  describe as describeHarmony,
  dynamicsOf,
  dynamicsVector,
  emptyArrangement,
  estimateArrangement,
  eventName,
  exportArrangement,
  formatDuration,
  generateMelody,
  harmonyChange,
  isDefaultDynamics,
  isDefaultSidechain,
  kindGrid,
  landingOf,
  matchPreset,
  matchSidechainPreset,
  migrateProject,
  normalizeGainDb,
  onGrid,
  openArrangementText,
  originalHarmony,
  placeLabel,
  projectFromTrack,
  readDynamics,
  readHarmony,
  readSidechain,
  readSnapshot,
  renderArrangement,
  renderContext,
  renderProject,
  renderStems,
  resolvedArrangement,
  roman,
  sceneChanges,
  sidechainOf,
  sidechainVector,
  snapAt,
  snapshotOf,
  spanOf,
  startProject,
  stemBytesUpTo,
  stemFileName,
  stemRefusal,
  stepsToSeconds,
  sweepTarget,
  sweepText,
  validate as validateArrangement,
  validateArrangementShape,
  wavHeader,
  withPreset2 as withDynamicsPreset,
  withFillStyles,
  withHarmony,
  withLength,
  withPreset,
  withSidechainPreset
};
