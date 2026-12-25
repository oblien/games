// Progress that stays with the player: looks, level, hints seen, settings. One key in game.storage, under 4 KB. OWNER: ui.
// Never blocks the game: without storage everything works, it is just not remembered.
//
// data.settings is shared with the view and the interface: its fields change, the object itself never does.
import { cleanLook } from './protocol.js';
import { CLIPS, HATS, HORNS, MAX_LEVEL, SAWS, TITLES, xpFor } from './content.js';

export const KEY = 'profile', VERSION = 1, LIMIT = 4000;
const WAIT = 4000; // at most one write in this time
const SETTINGS = { shake: true, motion: true, patterns: false, left: false };
const TOTALS = ['matches', 'wins', 'feuds', 'gardens', 'loops', 'stolen', 'lawn', 'bites'];
const HINTS = ['drive', 'paint', 'sell', 'boost', 'loop', 'goose', 'garden', 'shop'];
/** [index in look, table] of everything that unlocks with levels. */
export const UNLOCKS = [[2, HATS], [3, SAWS], [4, HORNS], [5, CLIPS], [6, TITLES]];
export const START_LOOK = [0, 0, 0, 0, 0, 0, 0];

// ---- levels -----------------------------------------------------------------------------------------------------------

/** @returns {{level:number, have:number, need:number, part:number}} have and need: XP inside the current level, need 0 at the top */
export function levelOf(xp) {
  let level = 1, left = Math.max(0, Math.floor(xp) || 0);
  while (level < MAX_LEVEL && left >= xpFor(level)) left -= xpFor(level++);
  return level === MAX_LEVEL ? { level, have: 0, need: 0, part: 1 } : { level, have: left, need: xpFor(level), part: left / xpFor(level) };
}
/** Names of everything that opens between two levels. */
export const unlockedBetween = (from, to) => UNLOCKS.flatMap(([slot, list]) => list.map((item, index) => ({ slot, index, item })).filter((q) => q.item.level > from && q.item.level <= to));

/**
 * XP for one finished match, DESIGN section 9.
 * @param {import('./protocol.js').Results} results  @param {number} slot  @param {{wins:number[]}|null} feud FeudInfo in Neighbour Feud
 */
export function matchXp(results, slot, feud = null) {
  const row = results.rows.find((r) => r.slot === slot);
  if (!row) return null;
  if (results.mode === 'garden') {
    const stars = Math.max(0, Math.min(3, results.stars ?? 0));
    return { finish: 60, stars: 40 * stars, total: 60 + 40 * stars, won: stars > 0 };
  }
  const won = !!results.winners?.includes(slot), lawn = Math.round(2 * Math.max(0, Math.min(100, row.share)));
  const win = results.mode === 'feud' ? 30 * Math.max(0, Math.min(3, feud?.wins?.[results.team >= 0 ? (won ? results.team : 1 - results.team) : 0] ?? (won ? 2 : 0))) : won ? 30 : 0;
  const award = row.award ? 15 : 0;
  return { finish: 60, lawn, win, award, total: 60 + lawn + win + award, won };
}

// ---- the document -----------------------------------------------------------------------------------------------------

const whole = (v, max = 1e7) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
const record = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
/** Anything from storage becomes a complete, valid profile. */
export function clean(raw) {
  const v = record(raw), stars = {};
  for (const [id, n] of Object.entries(record(v.stars)).slice(0, 12)) if (/^[a-z]{2,12}$/i.test(id)) stars[id] = whole(n, 3);
  return {
    v: VERSION, xp: whole(v.xp), look: cleanLook(v.look),
    hints: Object.fromEntries(HINTS.filter((k) => record(v.hints)[k]).map((k) => [k, 1])),
    settings: Object.fromEntries(Object.entries(SETTINGS).map(([k, d]) => [k, typeof record(v.settings)[k] === 'boolean' ? v.settings[k] : d])),
    totals: Object.fromEntries(TOTALS.map((k) => [k, whole(record(v.totals)[k])])),
    stars, bestLoop: Math.round(10 * Math.max(0, Math.min(100, Number(v.bestLoop) || 0))) / 10,
    last: Array.isArray(v.last) && v.last.length === 2 && v.last.every(Number.isFinite) ? v.last : [0, 0],
  };
}
/** Two devices played at the same time: the choices of this one, the higher numbers of both. */
export function merge(mine, other) {
  const a = clean(mine), b = clean(other), high = (x, y) => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((k) => [k, Math.max(x[k] ?? 0, y[k] ?? 0)]));
  return { ...a, xp: Math.max(a.xp, b.xp), hints: { ...b.hints, ...a.hints }, totals: high(a.totals, b.totals), stars: high(a.stars, b.stars), bestLoop: Math.max(a.bestLoop, b.bestLoop) };
}

/**
 * @param {{storage?: {get(key:string):Promise<any>, set(key:string, value:any, revision?:string|null):Promise<any>}}} game
 * @param {{wait?:number}} [options] wait: ms between two writes (tests)
 */
export function createProfile(game, { wait = WAIT } = {}) {
  const store = game?.storage, data = clean(null), counted = new Set(), listeners = new Set();
  let revision = null, off = typeof store?.get !== 'function' || typeof store?.set !== 'function', told = false, dirty = false, timer = 0, busy = null, lastWrite = -Infinity, loaded = false;

  /** Take over fields without ever replacing data or data.settings. */
  function adopt(next) {
    const { settings, ...rest } = next;
    Object.assign(data, rest);
    Object.assign(data.settings, settings);
  }
  const tell = (what) => listeners.forEach((fn) => fn(what));
  function broken() {
    off = true;
    if (!told) (told = true), tell('off');
  }
  const conflict = (e) => e?.code === 'conflict' || /conflict|revision/i.test(e?.message ?? '');

  async function read() {
    const doc = await store.get(KEY);
    revision = doc?.revision ?? null;
    const value = doc && typeof doc === 'object' && 'value' in doc ? doc.value : doc;
    if (value?.v > VERSION) throw Error('This profile belongs to a newer version');
    return value;
  }
  const ready = (async () => {
    if (off) return broken();
    const before = JSON.stringify(data);
    try {
      const value = await read();
      // Somebody may have flipped a switch before the document arrived: keep that choice.
      if (value) adopt(JSON.stringify(data) === before ? clean(value) : merge(data, value));
    } catch {
      broken();
    }
    loaded = true;
    tell('loaded');
    if (dirty) schedule();
  })();

  async function write() {
    if (off || !dirty) return;
    dirty = false;
    lastWrite = performance.now();
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const doc = clean(data);
        if (JSON.stringify(doc).length > LIMIT) doc.hints = {};
        const saved = await store.set(KEY, doc, revision);
        revision = saved?.revision ?? revision;
        return;
      } catch (e) {
        if (!conflict(e) || attempt === 2) return broken();
        try {
          const other = await read();
          if (other) adopt(merge(data, other));
        } catch {
          return broken();
        }
      }
    }
  }
  function flush() {
    clearTimeout(timer);
    timer = 0;
    return (busy = (busy ?? Promise.resolve()).then(write));
  }
  function schedule() {
    if (timer || off || !loaded) return;
    timer = setTimeout(flush, Math.max(0, lastWrite + wait - performance.now()));
    timer.unref?.();
  }

  const profile = {
    data, ready,
    /** 'ok', or 'off' when progress is not remembered. */
    get status() {
      return off ? 'off' : 'ok';
    },
    get progress() {
      return levelOf(data.xp);
    },
    /** fn('off' | 'loaded'). Called at once when storage already failed. @returns {() => void} unsubscribe */
    on(fn) {
      listeners.add(fn);
      if (told) fn('off');
      return () => listeners.delete(fn);
    },
    /** Change something and remember it. settings and hints are merged field by field. */
    save(patch = {}) {
      const { settings, hints, look, ...rest } = patch;
      if (settings) for (const k in SETTINGS) if (typeof settings[k] === 'boolean') data.settings[k] = settings[k];
      if (hints) Object.assign(data.hints, hints);
      if (look) data.look = cleanLook(look);
      Object.assign(data, rest);
      dirty = true;
      schedule();
      return profile;
    },
    flush,
    has: (item) => item.level <= levelOf(data.xp).level,
    /**
     * Count a finished match, once: also when the page was loaded again while the results are up.
     * @returns {null | {xp:object, before:object, after:object, unlocked:object[], bestLoop:boolean}}
     */
    finish({ results, slot, id = 0, at = 0, arena = '', feud = null }) {
      const xp = matchXp(results, slot, feud), key = id + ':' + Math.round(at / 60000);
      if (!xp || counted.has(id) || (data.last[0] === id && Math.abs(data.last[1] - at) < 90000)) return null;
      counted.add(id).add(key);
      const row = results.rows.find((r) => r.slot === slot), before = levelOf(data.xp), t = data.totals;
      data.xp += xp.total;
      data.last = [id, Math.round(at)];
      t.matches++;
      if (results.mode === 'garden') {
        t.gardens++;
        if (arena) data.stars[arena] = Math.max(data.stars[arena] ?? 0, whole(results.stars, 3));
      } else {
        if (results.mode === 'feud') t.feuds++;
        t.wins += xp.won ? 1 : 0;
        t.lawn += Math.round(row.share);
      }
      t.loops += whole(row.loops);
      t.stolen += whole(row.stolen);
      const best = row.best > data.bestLoop && row.best >= 1;
      if (best) data.bestLoop = Math.min(100, row.best);
      const after = levelOf(data.xp);
      profile.save();
      return { xp, before, after, unlocked: unlockedBetween(before.level, after.level), bestLoop: best };
    },
    dispose() {
      if (dirty) flush();
      listeners.clear();
    },
  };
  return profile;
}
