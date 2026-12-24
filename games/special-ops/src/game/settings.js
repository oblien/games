// settings.js: the player's settings and lifetime stats: defaults, validation, saving.
//
// Two saved values, both through mb.js (the host's private saves, or localStorage when the host is absent):
//   'settings'  { schemaVersion, sens, fov, ... }
//   'stats'     { schemaVersion, kills, deaths, matches, headshots, secondsPlayed }
// Every value is validated and clamped when it is loaded and when it is set, so the rest of the game can
// use what get() returns without checking it. Fields this build does not know (written by a newer build)
// are kept and written back untouched.
//
// Exported API
//   createSettings(opts?) -> settings
//       opts.store            { load(key) -> Promise<value | null>, save(key, value) }   default: MB (tests pass a fake)
//       opts.statsSaveGapMs   least time between two writes of the stats (default 5000)
//     settings.get(key) -> value            objects (binds, loadout, stats) come back frozen: never copied, never mutable
//     settings.set(key, value) -> value     the value as stored (clamped); unknown key: warns, returns undefined.
//                                           'loadout' and 'stats' take a partial object and merge it.
//     settings.all() -> { key: value, ... } every setting (not the stats)
//     settings.onChange(fn) -> off()        fn(key, value, oldValue) after a set, a reset, or the load
//     settings.ready                        Promise<settings>, resolved once the saved values are in. Until then
//                                           the defaults answer; a set() made before it wins over the saved value.
//     settings.reset(keys?)                 back to the defaults: all settings, or only the listed keys. Stats stay.
//     settings.stats() -> frozen { kills, deaths, matches, headshots, secondsPlayed }   whole numbers, except
//                                           secondsPlayed, which keeps fractions so small additions are not lost
//     settings.addStats(delta)              adds to the counters, e.g. addStats({ kills: 1, headshots: 1 }).
//                                           Meant for events (a kill, a death, a match end); writes are spaced out.
//   settingSpec(key) -> { type, def, min?, max?, step?, list? } | null     for building a menu control
//   SETTINGS_KEYS                           every setting key, in menu order
//   SETTINGS_VERSION, STATS_VERSION
//   migrateSave(raw, steps, version) -> { data, saved }                    pure; exported for the tests
//
// Settings (default; range)
//   sens         1      0.05..4    mouse sensitivity. 1 turns 0.093 degrees per mouse count at the 120 degree
//                                  lens; 2.5 is the original's formula with its own option at 1 (see input.js)
//   sensAds      0.8    0.1..2     multiplier while aiming (the caller sets input.lookScale from it)
//   gamepadSens  1      0.2..3     right-stick turn speed multiplier
//   touchSens    1      0.2..3     touch look multiplier
//   touchScale   1      0.7..1.4   size of the touch controls
//   invertY      false
//   fov          120    80..120    horizontal degrees; 120 is the original's bodycam lens
//   tier         'auto'            'auto' | 'low' | 'medium' | 'high' | 'ultra'
//   lens         1      0..1       strength of the bodycam lens look
//   motionBlur   true
//   volMaster 0.75, volSfx 0.7, volAmbience 0.8, volUi 0.7        0..1
//   voiceVolume  1      0..1       the soldiers' shouts (voice.js)
//   musicVolume  0.65     0..1       the soundtrack (audio.js startMusic: full in the menus, less in a match)
//   adsToggle    false             aim button toggles instead of holds
//   crouchToggle true              crouch key toggles instead of holds
//   showFps      false
//   minimap      true      the plan in the top left corner
//   hitMarkers   'marker'          'off' | 'marker' (a mark at the dot when the player's shots land: white a hit, yellow
//                                  a head hit, red a kill; no damage numbers). On for everybody from schema 2
//   killBadges   true              medals and score lines for your kills
//   hurtEdges    true              the picture's edges go red when the player is hit (deepest toward the shooter)
//   hitDirection true              a red arc round the dot points to whoever is hitting the player
//   blood        'full'            'full' | 'less' (a third of it: no bleeding, no pools) | 'off'
//   offlineHealth 100              the offline screen's last health level: 25 | 50 | 100 | 150 | 200 | 300 | 0 (headshots only)
//   binds        {}                only the player's changes: { action: [code, ...] } (input.js owns the defaults)
//   botSkill     1      0..3       whole number
//   teamSize     3      2..6       whole number (a new player's first offline match: free for all, 6 players)
//   lastMap      'terminal'        a map id (Night Terminal for a new player)
//   endless      false             (a new player plays first to 30)
//   offlineMode  'ffa'             'tdm' | 'ffa' | 'bomb': the offline screen's last mode
//   bombRounds   4                 4 | 7: rounds to win in the offline bomb mode, short or long
//   loadout      { primary: 'm4a1', secondary: 'falcon', sight: 'sight_reflex', armour: 1, supply: 14,
//                  parts: { m4a1: [], falcon: [] } }   a new player's kit: no grip, nothing on the pistol. sight '' is iron sights; armour 0..2; supply 14..30;
//                                  parts is { weaponId: [partId, ...] }: what is fitted to each weapon besides a
//                                  primary's sight (a secondary's suppressor, laser...), for weapons changed from how
//                                  they come. src/sim/weapons.js wp_fromSaved / wp_toSaved turn it into a loadout
//                                  array and back. A sight this build took out (the scopes) loads as the primary's own.

import { MB } from './mb.js';
import { wp_get, wp_replacement } from '../sim/weapons.js';

// The scopes, taken out of the game: a save that names one gets the primary's issued sight.
const REMOVED_SIGHTS = ['sight_acog', 'sight_telescopic', 'sight_thermal'];
function issuedSight(primary) {
  const w = wp_get(primary);
  if (w) for (const id of w.parts) if (id.startsWith('sight_')) return id;
  return '';
}

export const SETTINGS_VERSION = 4;
export const STATS_VERSION = 1;

// Stats are written at most this often: a firefight changes them many times a second and the host
// allows 60 saves a minute for the whole page.
const STATS_SAVE_GAP_MS = 5000;
const COUNTER_MAX = 1e12;

const ID_RE = /^[a-z][a-z0-9_-]{0,39}$/;
const ACTION_RE = /^[A-Za-z][A-Za-z0-9]{0,23}$/;
const CODE_RE = /^[A-Za-z0-9]{1,24}$/;
const MAX_BIND_ACTIONS = 48;
const MAX_CODES_PER_ACTION = 4;
const MAX_PART_WEAPONS = 24;
const MAX_PARTS_PER_WEAPON = 8;

const num = (def, min, max, step) => ({ type: 'number', def, min, max, step });
const int = (def, min, max) => ({ type: 'int', def, min, max, step: 1 });
const bool = (def) => ({ type: 'bool', def });
const pick = (def, list) => ({ type: 'enum', def, list });
const ident = (def) => ({ type: 'id', def });

const LOADOUT_DEFAULT = Object.freeze({
  // a new player's kit: M4A1 with a reflex sight and nothing else, the Falcon with nothing fitted
  primary: 'm4a1', secondary: 'falcon', sight: 'sight_reflex', armour: 1, supply: 14,
  parts: Object.freeze({ m4a1: Object.freeze([]), falcon: Object.freeze([]) }),
});

const SPEC = {
  sens: num(1, 0.05, 4, 0.05),
  sensAds: num(0.8, 0.1, 2, 0.05),
  gamepadSens: num(1, 0.2, 3, 0.05),
  touchSens: num(1, 0.2, 3, 0.05),
  touchScale: num(1, 0.7, 1.4, 0.05),
  invertY: bool(false),
  fov: num(120, 80, 120, 1),
  tier: pick('auto', ['auto', 'low', 'medium', 'high', 'ultra']),
  lens: num(1, 0, 1, 0.05),
  camMotion: num(1, 0, 1, 0.05),
  motionBlur: bool(true),
  volMaster: num(0.75, 0, 1, 0.01),
  volSfx: num(0.7, 0, 1, 0.01),
  volAmbience: num(0.8, 0, 1, 0.01),
  volUi: num(0.7, 0, 1, 0.01),
  voiceVolume: num(1, 0, 1, 0.01),
  musicVolume: num(0.65, 0, 1, 0.01),
  adsToggle: bool(false),
  crouchToggle: bool(true),
  showFps: bool(false),
  minimap: bool(true),
  // no damage numbers any more (the user's call, 7 Dec 2026): a save that had them on reads as 'marker'
  hitMarkers: pick('marker', ['off', 'marker']),
  killBadges: bool(true),
  hurtEdges: bool(true),
  hitDirection: bool(true),
  blood: pick('full', ['full', 'less', 'off']),
  binds: { type: 'binds', def: Object.freeze({}) },
  botSkill: int(1, 0, 3),
  teamSize: int(3, 2, 6),
  lastMap: ident('terminal'),
  endless: bool(false),
  offlineMode: pick('ffa', ['tdm', 'ffa', 'bomb']),
  bombRounds: pick(4, [4, 7]),
  offlineHealth: pick(100, [25, 50, 100, 150, 200, 300, 0]),
  loadout: { type: 'loadout', def: LOADOUT_DEFAULT },
};

const STAT_KEYS = ['kills', 'deaths', 'matches', 'headshots', 'secondsPlayed'];

export const SETTINGS_KEYS = Object.freeze(Object.keys(SPEC));

export function settingSpec(key) {
  const s = SPEC[key];
  return s ? { ...s } : null;
}

// One step per schema version: step n turns a version n save into version n + 1.
const SETTINGS_STEPS = [
  (o) => o,   // 0 -> 1: a save with no version number has the first schema's shape
  // 1 -> 2: hit markers are on for everybody (7 Dec 2026): the 'off' every save had was the old default, not a choice
  (o) => (o.hitMarkers === 'off' ? { ...o, hitMarkers: 'marker' } : o),
  // 2 -> 3: the crouch key toggles (12 Dec 2026): the 'hold' every save had was the old default, not a choice
  (o) => (o.crouchToggle === false ? { ...o, crouchToggle: true } : o),
  // 3 -> 4: keep the parts of the equipped gun when both versions had a saved setup.
  (o) => {
    if (!isPlain(o.loadout)) return o;
    const lo = { ...o.loadout };
    const parts = isPlain(lo.parts) ? { ...lo.parts } : {};
    for (const old of ['m4a1_burst', 'falcon_auto']) {
      const id = wp_replacement(old);
      const slot = wp_get(id).slot === 0 ? 'primary' : 'secondary';
      const active = lo[slot] === old;
      if (active) lo[slot] = id;
      if (Array.isArray(parts[old]) && (active || !Array.isArray(parts[id]))) parts[id] = parts[old];
      delete parts[old];
    }
    return { ...o, loadout: { ...lo, parts } };
  },
];
const STATS_STEPS = [
  (o) => o,   // 0 -> 1: the same
];

// Brings a saved object forward to `version`, one step at a time. A save from a NEWER build is left
// as it is (we cannot know what its fields mean); `saved` reports the version the save claimed, so
// the writer can keep that number instead of stamping an older one over it.
export function migrateSave(raw, steps, version) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { data: {}, saved: 0 };
  const saved = Number.isInteger(raw.schemaVersion) && raw.schemaVersion >= 0 ? raw.schemaVersion : 0;
  let data = { ...raw };
  for (let v = saved; v < version && steps[v]; v++) data = steps[v](data) || data;
  delete data.schemaVersion;
  return { data, saved };
}

function isPlain(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }

function toNumber(v) {
  if (typeof v === 'number') return v;
  // A menu slider hands over its value as text.
  if (typeof v === 'string' && v.trim() !== '') return Number(v);
  return NaN;
}

function cleanBinds(v) {
  const out = {};
  if (!isPlain(v)) return Object.freeze(out);
  let n = 0;
  for (const action of Object.keys(v)) {
    if (n >= MAX_BIND_ACTIONS) break;
    if (!ACTION_RE.test(action)) continue;
    const list = Array.isArray(v[action]) ? v[action] : [v[action]];
    const codes = [];
    for (const c of list) {
      if (typeof c === 'string' && CODE_RE.test(c) && !codes.includes(c) && codes.length < MAX_CODES_PER_ACTION) codes.push(c);
    }
    // An empty list is a real choice: the player took every key off this action.
    if (codes.length || (Array.isArray(v[action]) && v[action].length === 0)) { out[action] = Object.freeze(codes); n++; }
  }
  return Object.freeze(out);
}

function cleanParts(v) {
  const out = {};
  if (!isPlain(v)) return Object.freeze(out);
  let n = 0;
  for (const weapon of Object.keys(v)) {
    if (n >= MAX_PART_WEAPONS) break;
    if (!ID_RE.test(weapon) || !Array.isArray(v[weapon])) continue;
    const parts = [];
    for (const p of v[weapon]) {
      if (typeof p === 'string' && ID_RE.test(p) && !parts.includes(p) && !REMOVED_SIGHTS.includes(p) && parts.length < MAX_PARTS_PER_WEAPON) parts.push(p);
    }
    out[weapon] = Object.freeze(parts);
    n++;
  }
  return Object.freeze(out);
}

// `base` supplies the fields `v` leaves out or gets wrong. Fields this build does not know stay only
// when `keepUnknown` (a loaded save); a set() from the game cannot add fields.
function cleanLoadout(v, base, keepUnknown) {
  const src = isPlain(v) ? v : {};
  const out = {};
  if (keepUnknown) for (const k of Object.keys(src)) out[k] = src[k];
  else for (const k of Object.keys(base)) out[k] = base[k];
  const idOr = (x, fb, emptyOk) => (typeof x === 'string' && (ID_RE.test(x) || (emptyOk && x === '')) ? x : fb);
  const intOr = (x, fb, min, max) => { const n = toNumber(x); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fb; };
  out.primary = idOr(src.primary, base.primary, false);
  out.secondary = idOr(src.secondary, base.secondary, false);
  out.sight = idOr(src.sight, base.sight, true);
  if (REMOVED_SIGHTS.includes(out.sight)) out.sight = issuedSight(out.primary);
  out.armour = intOr(src.armour, base.armour, 0, 2);
  out.supply = intOr(src.supply, base.supply, 14, 30);
  out.parts = 'parts' in src ? cleanParts(src.parts) : base.parts;
  return Object.freeze(out);
}

// The validated form of `v` for a setting, or `fallback` when `v` cannot be used at all.
function clean(key, v, fallback) {
  const s = SPEC[key];
  switch (s.type) {
    case 'number': { const n = toNumber(v); return Number.isFinite(n) ? Math.min(s.max, Math.max(s.min, n)) : fallback; }
    case 'int': { const n = toNumber(v); return Number.isFinite(n) ? Math.min(s.max, Math.max(s.min, Math.round(n))) : fallback; }
    case 'bool': return typeof v === 'boolean' ? v : (v === 0 || v === 1 ? v === 1 : fallback);
    case 'enum': return s.list.includes(v) ? v : fallback;
    case 'id': return typeof v === 'string' && ID_RE.test(v) ? v : fallback;
    case 'binds': return isPlain(v) ? cleanBinds(v) : fallback;
    case 'loadout': return isPlain(v) ? cleanLoadout(v, fallback, false) : fallback;
    default: return fallback;
  }
}

// Counters are whole numbers; time played keeps its fraction, or frame-sized additions would round away.
function cleanCounter(key, v, fallback) {
  const n = toNumber(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(COUNTER_MAX, Math.max(0, key === 'secondsPlayed' ? n : Math.round(n)));
}

function same(a, b) {
  return a === b || (typeof a === 'object' && typeof b === 'object' && JSON.stringify(a) === JSON.stringify(b));
}

export function createSettings(opts = {}) {
  const store = opts.store || MB;
  const statsGapMs = Number.isFinite(opts.statsSaveGapMs) ? Math.max(0, opts.statsSaveGapMs) : STATS_SAVE_GAP_MS;
  const values = {};
  for (const k of SETTINGS_KEYS) values[k] = SPEC[k].def;
  let stats = Object.freeze({ kills: 0, deaths: 0, matches: 0, headshots: 0, secondsPlayed: 0 });

  // What a newer build left in the save: unknown fields, and values of known fields that this build
  // could not read. Both go back into every save until the player changes that setting here.
  let unknown = {};
  let unknownStats = {};
  let savedVersion = SETTINGS_VERSION;
  let savedStatsVersion = STATS_VERSION;

  const listeners = new Set();
  const setEarly = new Set();          // settings changed before the load finished: the player's newer word
  const statsEarly = {};               // counters added before the load finished
  let statsSetEarly = null;
  let loaded = false;
  let saveQueued = false;
  let statsTimer = 0;
  let statsSavedAt = -Infinity;

  function emit(key, value, old) {
    for (const fn of listeners) {
      try { fn(key, value, old); } catch (err) { console.error('settings: a change listener threw', err); }
    }
  }

  // `unknown` goes last: it holds only what a newer build wrote and the player has not changed here.
  function serialize() {
    return { ...values, ...unknown, schemaVersion: Math.max(savedVersion, SETTINGS_VERSION) };
  }
  function serializeStats() {
    return { ...unknownStats, ...stats, secondsPlayed: Math.round(stats.secondsPlayed * 100) / 100, schemaVersion: Math.max(savedStatsVersion, STATS_VERSION) };
  }

  // Several set() calls in one go (a menu page applying itself) become one write.
  function queueSave() {
    if (!loaded || saveQueued) return;
    saveQueued = true;
    queueMicrotask(() => { saveQueued = false; store.save('settings', serialize()); });
  }
  function writeStats() {
    statsTimer = 0;
    statsSavedAt = Date.now();
    store.save('stats', serializeStats());
  }
  function queueStatsSave() {
    if (!loaded || statsTimer) return;
    statsTimer = setTimeout(writeStats, Math.max(0, statsSavedAt + statsGapMs - Date.now()));
  }
  // A page that is being put away may never run the timer: write what is waiting now.
  function flushStats() {
    if (!statsTimer) return;
    clearTimeout(statsTimer);
    writeStats();
  }
  if (typeof document !== 'undefined' && typeof addEventListener === 'function') {
    addEventListener('pagehide', flushStats);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushStats(); });
  }

  function adopt(raw) {
    const { data, saved } = migrateSave(raw, SETTINGS_STEPS, SETTINGS_VERSION);
    savedVersion = Math.max(saved, SETTINGS_VERSION);
    const newer = saved > SETTINGS_VERSION;
    unknown = {};
    for (const k of Object.keys(data)) {
      if (!(k in SPEC)) { unknown[k] = data[k]; continue; }
      if (setEarly.has(k)) continue;
      const old = values[k];
      const next = k === 'loadout'
        ? (isPlain(data[k]) ? cleanLoadout(data[k], SPEC[k].def, true) : SPEC[k].def)
        : clean(k, data[k], SPEC[k].def);
      // A newer build may store a value we cannot read (a tier we do not have): play with our
      // default, but give the newer build its value back.
      if (newer && !same(next, data[k])) unknown[k] = data[k];
      if (!same(old, next)) { values[k] = next; emit(k, next, old); }
    }
  }

  function adoptStats(raw) {
    const { data, saved } = migrateSave(raw, STATS_STEPS, STATS_VERSION);
    savedStatsVersion = Math.max(saved, STATS_VERSION);
    unknownStats = {};
    const next = {};
    for (const k of Object.keys(data)) if (!STAT_KEYS.includes(k)) unknownStats[k] = data[k];
    for (const k of STAT_KEYS) {
      const base = statsSetEarly && k in statsSetEarly ? statsSetEarly[k] : cleanCounter(k, data[k], 0);
      next[k] = cleanCounter(k, base + (statsEarly[k] || 0), base);
    }
    const old = stats;
    stats = Object.freeze(next);
    if (!same(old, stats)) emit('stats', stats, old);
  }

  const api = {
    get(key) {
      if (key === 'stats') return stats;
      return values[key];
    },

    set(key, value) {
      if (key === 'stats') return api.setStats(value);
      if (!(key in SPEC)) { console.warn('settings: unknown key "' + key + '"'); return undefined; }
      const old = values[key];
      const next = key === 'loadout' && isPlain(value) ? cleanLoadout({ ...old, ...value }, old, false) : clean(key, value, old);
      if (!loaded) setEarly.add(key);
      delete unknown[key];
      if (same(old, next)) return old;
      values[key] = next;
      emit(key, next, old);
      queueSave();
      return next;
    },

    all() { return { ...values }; },

    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    reset(keys) {
      const list = Array.isArray(keys) ? keys.filter((k) => k in SPEC) : SETTINGS_KEYS;
      for (const k of list) {
        const old = values[k];
        if (!loaded) setEarly.add(k);
        delete unknown[k];
        if (same(old, SPEC[k].def)) continue;
        values[k] = SPEC[k].def;
        emit(k, values[k], old);
      }
      queueSave();
    },

    stats() { return stats; },

    // Replaces the listed counters (the settings menu's "clear my record").
    setStats(partial) {
      if (!isPlain(partial)) return stats;
      const next = { ...stats };
      for (const k of STAT_KEYS) if (k in partial) next[k] = cleanCounter(k, partial[k], stats[k]);
      if (!loaded) { statsSetEarly = { ...(statsSetEarly || {}) }; for (const k of STAT_KEYS) if (k in partial) { statsSetEarly[k] = next[k]; statsEarly[k] = 0; } }
      const old = stats;
      if (same(old, next)) return stats;
      stats = Object.freeze(next);
      emit('stats', stats, old);
      queueStatsSave();
      return stats;
    },

    addStats(delta) {
      if (!isPlain(delta)) return stats;
      const next = { ...stats };
      let changed = false;
      for (const k of STAT_KEYS) {
        const d = toNumber(delta[k]);
        if (!Number.isFinite(d) || d === 0) continue;
        next[k] = cleanCounter(k, stats[k] + d, stats[k]);
        if (!loaded) statsEarly[k] = (statsEarly[k] || 0) + (next[k] - stats[k]);
        changed = changed || next[k] !== stats[k];
      }
      if (!changed) return stats;
      const old = stats;
      stats = Object.freeze(next);
      emit('stats', stats, old);
      queueStatsSave();
      return stats;
    },

    ready: null,
  };

  api.ready = Promise.all([
    Promise.resolve().then(() => store.load('settings')).catch(() => null),
    Promise.resolve().then(() => store.load('stats')).catch(() => null),
  ]).then(([s, t]) => {
    adopt(s);
    adoptStats(t);
    loaded = true;
    if (setEarly.size || (isPlain(s?.loadout) && savedVersion <= SETTINGS_VERSION && s.schemaVersion !== SETTINGS_VERSION)) queueSave();
    if (statsSetEarly || Object.keys(statsEarly).length) queueStatsSave();
    return api;
  });

  return api;
}
