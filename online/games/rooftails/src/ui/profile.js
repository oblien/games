// What a player keeps: wins, rounds, coat (keys of the first Rooftails, still valid), experience, looks, awards, seen tips, options.
// Upper half pure (test/unit/ui-profile.test.mjs), lower half talks to game.storage and the room collection `coats`.
import { AWARDS, COATS, LOOK_KEYS, LOOK_LISTS, TAUNTS, levelOf } from '../core/tables.js';

export const SCHEMA = 2;
export const KEY = 'profile';
/** No title chosen. Must be a small number for the wire, and no award has this index */
export const NO_TITLE = 63;
/** The same award this often makes it a title */
export const TITLE_AFTER = 3;
export const FINISH_XP = 30;
export const OPTIONS = { calm: false, sensitivity: 1, invert: false, fov: 0, left: false, music: 0.7, sfx: 1, arcs: null };
const count = (v, max = 1e8) => (Number.isSafeInteger(v) && v >= 0 ? Math.min(v, max) : 0);
const index = (v, list, or = 0) => (Number.isInteger(v) && v >= 0 && v < list.length ? v : or);
const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const counters = (v, keys) => Object.fromEntries(Object.entries(plain(v)).filter(([k, n]) => (!keys || keys.includes(k)) && count(n) > 0).map(([k, n]) => [k, count(n, 1e6)]));
const between = (v, lo, hi, or) => (typeof v === 'number' && v >= lo && v <= hi ? v : or);

/** Any stored document, also { wins, rounds, coat } of the first version or something broken, becomes a complete profile. */
export function upgrade(raw) {
  const d = plain(raw), looks = plain(d.looks), o = plain(d.options), gear = plain(d.gear), rounds = count(d.rounds);
  return {
    schema: SCHEMA, wins: Math.min(rounds, count(d.wins)), rounds, coat: index(d.coat, COATS), xp: count(d.xp),
    looks: {
      collar: index(looks.collar, LOOK_LISTS.collar), raincoat: index(looks.raincoat, LOOK_LISTS.raincoat), wings: index(looks.wings, LOOK_LISTS.wings), poof: index(looks.poof, LOOK_LISTS.poof), ghost: index(looks.ghost, LOOK_LISTS.ghost),
      taunt: index(looks.taunt, TAUNTS, 3), title: index(looks.title, AWARDS, NO_TITLE),
    },
    awards: counters(d.awards, AWARDS.map((a) => a.id)), best: { shift: count(plain(d.best).shift, 999), catches: count(plain(d.best).catches, 999) }, seen: counters(d.seen),
    options: { calm: !!o.calm, sensitivity: between(o.sensitivity, 0.3, 2.5, 1), invert: !!o.invert, fov: between(o.fov, -8, 12, 0), left: !!o.left, music: between(o.music, 0, 1, OPTIONS.music), sfx: between(o.sfx, 0, 1, OPTIONS.sfx), arcs: typeof o.arcs === 'boolean' ? o.arcs : null },
    gear: { blaster: count(gear.blaster, 9), gadget: count(gear.gadget, 9), perk: count(gear.perk, 9) },
  };
}
/** May this player wear it? Titles come from awards, everything else from the level. */
export function unlocked(p, key, i) {
  if (key === 'title') return i === NO_TITLE || (p.awards[AWARDS[i]?.id] ?? 0) >= TITLE_AFTER;
  const row = LOOK_LISTS[key]?.[i];
  return !!row && (row.level ?? 1) <= levelOf(p.xp).level;
}
/** The eight numbers of LOOK_KEYS. Something that is not unlocked (any more) becomes the first of its list. */
export const looksOf = (p) => LOOK_KEYS.map((key) => {
  const v = key === 'coat' ? p.coat : p.looks[key];
  return unlocked(p, key, v) ? v : key === 'title' ? NO_TITLE : key === 'taunt' ? 3 : 0;
});
export function choose(p, key, i) {
  if (!unlocked(p, key, i)) return p;
  return key === 'coat' ? { ...p, coat: i } : { ...p, looks: { ...p.looks, [key]: i } };
}
/**
 * One finished round, and what it unlocked.
 * @param {any} p profile @param {{points?:number, won?:boolean, finished?:boolean, awards?:string[], catches?:number, shift?:number}} r finished = the whole match is over
 * @returns {{profile:any, level:number, before:number, news:{key:string, index:number, name:string}[]}}
 */
export function record(p, { points = 0, won = false, finished = false, awards = [], catches = 0, shift = 0 }) {
  const before = levelOf(p.xp).level, next = { ...p, awards: { ...p.awards } };
  next.rounds++;
  if (won) next.wins++;
  next.xp += Math.max(0, Math.round(points)) + (finished ? FINISH_XP : 0);
  const news = [];
  for (const id of awards) {
    const i = AWARDS.findIndex((a) => a.id === id);
    if (i < 0) continue;
    next.awards[id] = (next.awards[id] ?? 0) + 1;
    if (next.awards[id] === TITLE_AFTER) news.push({ key: 'title', index: i, name: AWARDS[i].name });
  }
  next.best = { shift: Math.max(p.best.shift, shift), catches: Math.max(p.best.catches, catches) };
  const level = levelOf(next.xp).level;
  for (const key of LOOK_KEYS) if (key !== 'title') LOOK_LISTS[key].forEach((row, i) => row.level > before && row.level <= level && news.push({ key, index: i, name: row.name }));
  return { profile: next, level, before, news };
}
/**
 * Another tab or device wrote first. Numbers add up, everything else: what I changed since my last save wins.
 * @param {any} base what is stored now @param {any} mine @param {any} saved my last known stored state
 */
export function merge(base, mine, saved) {
  const sum = (b, m, s) => Math.max(0, b + m - s), sums = (b, m, s) => Object.fromEntries([...new Set([...Object.keys(b), ...Object.keys(m)])].map((k) => [k, sum(b[k] ?? 0, m[k] ?? 0, s[k] ?? 0)]));
  const own = (b, m, s) => Object.fromEntries(Object.keys(m).map((k) => [k, JSON.stringify(m[k]) === JSON.stringify(s[k]) ? (b[k] ?? m[k]) : m[k]]));
  return upgrade({
    wins: sum(base.wins, mine.wins, saved.wins), rounds: sum(base.rounds, mine.rounds, saved.rounds), xp: sum(base.xp, mine.xp, saved.xp), coat: mine.coat === saved.coat ? base.coat : mine.coat,
    looks: own(base.looks, mine.looks, saved.looks), awards: sums(base.awards, mine.awards, saved.awards), options: own(base.options, mine.options, saved.options), gear: own(base.gear, mine.gear, saved.gear),
    best: { shift: Math.max(base.best.shift, mine.best.shift), catches: Math.max(base.best.catches, mine.best.catches) },
    seen: Object.fromEntries([...new Set([...Object.keys(base.seen), ...Object.keys(mine.seen)])].map((k) => [k, Math.max(base.seen[k] ?? 0, mine.seen[k] ?? 0)])),
  });
}

/**
 * Loads and saves. `value` is always usable, also before the first answer and without storage.
 * @param {{game:any, onChange?:(p:any) => void, onError?:() => void, delay?:number}} o
 */
export function createProfile({ game, onChange = () => {}, onError = () => {}, delay = 1200 }) {
  let value = upgrade(null), saved = value, revision = null, loaded = false, touched = false, busy = false, again = false, timer = 0, over = false, told = false;
  const store = () => (typeof game?.storage?.get === 'function' ? game.storage : null);
  const ready = (async () => {
    try {
      const doc = await store()?.get(KEY);
      const base = upgrade(doc?.value);
      value = touched ? merge(base, value, saved) : base;
      saved = base;
      revision = doc?.revision ?? null;
    } catch {
      // Signed out or offline: everything works, nothing is kept.
    }
    loaded = true;
    if (!over) onChange(value);
    if (touched) void write();
  })();
  async function write() {
    clearTimeout(timer);
    timer = 0;
    again = true;
    if (!loaded || busy || !store()) return;
    busy = true;
    let retried = false;
    try {
      while (again) {
        again = false;
        const sent = value;
        try {
          revision = (await store().set(KEY, sent, revision))?.revision ?? null;
          saved = sent;
        } catch (error) {
          if (retried || error?.code !== 'conflict') throw error;
          retried = true;
          const doc = await store().get(KEY), base = upgrade(doc?.value);
          value = merge(base, value, saved);
          [saved, revision, again] = [base, doc?.revision ?? null, true];
          if (!over) onChange(value);
        }
      }
    } catch {
      if (!told && !over) onError();
      told = true;
    } finally {
      busy = false;
    }
  }
  return {
    ready,
    get value() { return value; },
    get loaded() { return loaded; },
    /** change(p => next), save = true writes at once (after a round), otherwise a moment later */
    change(fn, save = false) {
      value = fn(value) ?? value;
      touched = true;
      onChange(value);
      if (save) void write();
      else if (!timer) timer = setTimeout(() => void write(), delay);
      return value;
    },
    flush: write,
    dispose() {
      over = true;
      if (timer) void write();
    },
  };
}

/** Eight numbers as stored in the room collection. One integer is the coat of the first Rooftails. */
export const readCoats = (v) => (Number.isInteger(v) ? [index(v, COATS), 0, 0, 0, 0, 0, 3, NO_TITLE] : Array.isArray(v) && v.length === LOOK_KEYS.length && v.every((n) => Number.isInteger(n) && n >= 0 && n < 64) ? v : null);
/** Put my looks into the room collection `coats`, once per room and change. Missing collection, guests without rights and conflicts are fine. */
export function createRack(game) {
  let last = '', busy = false;
  return async function publish(looks) {
    const s = game?.snapshot;
    if (busy || !s || s.connection !== 'connected' || typeof game.roomData !== 'function') return;
    const owner = s.owners?.[s.self] ?? s.self, stamp = (s.session ?? '') + owner + looks.join();
    if (stamp === last || !owner || (s.collections && !s.collections.some((c) => c.name === 'coats'))) return;
    busy = true;
    try {
      const rack = game.roomData('coats'), old = await rack.get(owner);
      if (JSON.stringify(old?.value) !== JSON.stringify(looks)) await rack.set(owner, looks, old?.revision ?? null);
      last = stamp;
    } catch {
      last = stamp; // looks travel through the host as well, the collection only keeps them for later visits
    } finally {
      busy = false;
    }
  };
}
