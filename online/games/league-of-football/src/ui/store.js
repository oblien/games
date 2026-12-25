// What the game remembers about a player: settings, learned prompts, career, combos. One small document in game.storage. Owner: interface.
import { COMBOS } from '../data/awards.js';

const KEY = 'profile';
export const DEFAULTS = Object.freeze({
  v: 1, matches: 0, seen: {}, combos: [],
  set: { tactic: false, left: false, reduce: false, coach: true, keys: 'mouse', music: 0.7, sfx: 1 },
  career: { matches: 0, wins: 0, goals: 0, flux: 0, assists: 0, saves: 0, overloads: 0, longest: 0 },
});
const whole = (v, max = 1e6) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : 0);
const part = (v, fallback) => (typeof v === 'number' && v >= 0 && v <= 1 ? v : fallback);

/** Damaged or foreign data falls back to the defaults, value by value. */
export function cleanProfile(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}, s = r.set ?? {}, d = DEFAULTS.set;
  return {
    v: 1, matches: whole(r.matches),
    seen: Object.fromEntries(Object.entries(r.seen ?? {}).filter(([k, v]) => v === true && /^\w{1,12}$/.test(k))),
    combos: Array.isArray(r.combos) ? [...new Set(r.combos)].filter((id) => Object.hasOwn(COMBOS, id)) : [],
    set: { tactic: s.tactic === true, left: s.left === true, reduce: s.reduce === true, coach: s.coach !== false, keys: s.keys === 'classic' ? 'classic' : 'mouse', music: part(s.music, d.music), sfx: part(s.sfx, d.sfx) },
    career: Object.fromEntries(Object.keys(DEFAULTS.career).map((k) => [k, whole(r.career?.[k])])),
  };
}
/** One finished match. row: my line of the results or undefined when I only watched. tally: counted from events, { blown, longest }. */
export function addMatch(profile, { row, win, tally = {} }) {
  if (!row) return profile;
  const c = profile.career;
  profile.matches++;
  c.matches++; if (win) c.wins++;
  for (const k of ['goals', 'flux', 'assists', 'saves']) c[k] += whole(row[k]);
  c.overloads += whole(tally.blown); c.longest = Math.max(c.longest, whole(tally.longest));
  return profile;
}
/** @returns {boolean} true when this combo is new in the book */
export function addCombo(profile, id) {
  if (!Object.hasOwn(COMBOS, id) || profile.combos.includes(id)) return false;
  profile.combos.push(id);
  return true;
}

/**
 * @param {{get:Function,set:Function}|undefined} storage game.storage. Without it everything lives until the page closes.
 * @returns {{ data:ReturnType<typeof cleanProfile>, load():Promise<any>, save():void }} save writes 0.6 s later, never two writes at a time
 */
export function createStore(storage, { delay = 600, later = setTimeout } = {}) {
  let revision = null, timer = 0, busy = false, again = false, loaded = !storage;
  const api = {
    data: cleanProfile(null),
    async load() {
      try { const doc = await storage?.get(KEY); revision = doc?.revision ?? null; Object.assign(api.data, cleanProfile(doc?.value)); } catch { /* offline: play with the defaults */ }
      loaded = true;
      return api.data;
    },
    save() {
      if (!storage || !loaded || timer) return;
      timer = later(write, delay);
    },
  };
  async function write() {
    timer = 0;
    if (busy) { again = true; return; }
    busy = true;
    try { revision = (await storage.set(KEY, JSON.parse(JSON.stringify(api.data)), revision))?.revision ?? revision; }
    catch { try { revision = (await storage.get(KEY))?.revision ?? null; } catch { /* next change tries again */ } }
    busy = false;
    if (again) { again = false; api.save(); }
  }
  return api;
}
