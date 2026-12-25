// What a player owns and likes, saved in game.storage. Only looks, never power. Keys: DESIGN.md section 9.
// Everything that decides something is a pure function, tested in test/profile.test.mjs. Broken or missing data never stops the game.
import { HATS, START_HATS, STITCHES } from '../data/hats.js';
import { HEROES, HERO } from '../data/heroes.js';
import { ROAD, XP } from '../data/modes.js';
import { LOOKS, TIPS, TRAILS } from './strings.js';

export const KEYS = ['profile', 'hats', 'mastery', 'rivals', 'stats', 'settings'];
const VERSION = 1, DAY = 86400000;
/** One goal a day, seven take turns. Paid with two stitches for a hat you do not own. */
export const DAILY = [
  { id: 'banked', n: 10, text: 'Bank 10 hats' }, { id: 'saved', n: 3, text: 'Save 3 hats' }, { id: 'robbed', n: 3, text: 'Rob 3 hats' }, { id: 'heads', n: 5, text: 'Land 5 headshots' },
  { id: 'showdown', n: 1, text: 'Win a Showdown' }, { id: 'festival', n: 1, text: 'Finish a Festival' }, { id: 'tips', n: 5, text: 'Tip your hat 5 times' },
];
export const dayOf = (ms) => Math.floor(ms / DAY);
export const goalOf = (day) => DAILY[((day % DAILY.length) + DAILY.length) % DAILY.length];
const TIERS = [10, 35, 80];
export const tierOf = (points) => TIERS.filter((n) => points >= n).length;

/** Level for an amount of experience: { level, into, need } into: XP inside this level, need: XP of the whole level. */
export function levelOf(xp) {
  let left = Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0)), level = 1;
  // XP.need(level) is what it takes to REACH that level from the one before: level 2 costs 100.
  while (level < XP.levels && left >= XP.need(level + 1)) left -= XP.need(++level);
  return { level, into: level >= XP.levels ? 0 : left, need: level >= XP.levels ? 0 : XP.need(level + 1) };
}

const int = (v, max = 1e6) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
const table = (v, keys, max) => Object.fromEntries(keys.map((k) => [k, int(v?.[k], max)]).filter(([, n]) => n > 0));
const oneOf = (v, list, other) => (list.includes(v) ? v : other);
const STITCHED = HATS.filter((h) => h.from === 'stitch').map((h) => h.id), WEARABLE = HATS.filter((h) => h.from !== 'match').map((h) => h.id), HERO_IDS = HEROES.map((h) => h.id);
const num = (v, lo, hi, other) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : other);

/** Clean copy of one stored document. Anything unknown becomes a default. */
export const CLEAN = {
  profile: (d) => ({ v: VERSION, xp: int(d?.xp), hero: oneOf(d?.hero, HERO_IDS, 'fox'), looks: table(d?.looks, HERO_IDS, 2), hat: oneOf(d?.hat, WEARABLE, 'feather'), trail: oneOf(d?.trail, TRAILS.map((t) => t.id), ''), tip: oneOf(d?.tip, TIPS.map((t) => t.id), ''), wins: int(d?.wins) }),
  hats: (d) => ({ v: VERSION, stitches: table(d?.stitches, STITCHED, STITCHES) }),
  mastery: (d) => ({ v: VERSION, points: table(d?.points, HERO_IDS, 9999) }),
  rivals: (d) => ({ v: VERSION, beaten: int(d?.beaten, ROAD.length) }),
  stats: (d) => ({ v: VERSION, matches: int(d?.matches), headshots: int(d?.headshots), banked: int(d?.banked), robbed: int(d?.robbed), longest: int(d?.longest, 999), tallest: int(d?.tallest, 99), day: int(d?.day), daily: int(d?.daily, 999), paid: int(d?.paid) }),
  settings: (d) => ({ v: VERSION, sensitivity: num(d?.sensitivity, 0.3, 2.5, 1), leftHanded: d?.leftHanded === true, shake: d?.shake !== false, hints: d?.hints !== false, hintsDone: Object.fromEntries(Object.entries(d?.hintsDone && typeof d.hintsDone === 'object' ? d.hintsDone : {}).slice(0, 20).map(([k, n]) => [String(k).slice(0, 12), int(n, 2)])) }),
};
const highest = (a, b) => {
  const out = { ...a };
  for (const k in b) out[k] = Math.max(out[k] ?? 0, b[k]);
  return out;
};
/** Two devices played at the same time. Higher numbers win, choices come from the newer hand (mine). */
export const MERGE = {
  profile: (mine, other) => ({ ...mine, xp: Math.max(mine.xp, other.xp), wins: Math.max(mine.wins, other.wins), looks: { ...other.looks, ...mine.looks } }),
  hats: (mine, other) => ({ ...mine, stitches: highest(mine.stitches, other.stitches) }),
  mastery: (mine, other) => ({ ...mine, points: highest(mine.points, other.points) }),
  rivals: (mine, other) => ({ ...mine, beaten: Math.max(mine.beaten, other.beaten) }),
  stats: (mine, other) => {
    const day = Math.max(mine.day, other.day), daily = Math.max(mine.day === day ? mine.daily : 0, other.day === day ? other.daily : 0);
    return { ...highest(mine, other), day, daily };
  },
  settings: (mine, other) => ({ ...mine, hintsDone: highest(mine.hintsDone, other.hintsDone) }),
};

/** Experience of one match. row: my line of the Result. */
export function earned(row, { won = false, award = false, alone = false } = {}) {
  const parts = [['finish', XP.finish], ['win', won ? XP.win : 0], ['hats', Math.min(XP.bankMax, int(row?.banked) * XP.bank)], ['defeats', Math.min(XP.defeatMax, int(row?.defeats) * XP.defeat)], ['award', award ? XP.award : 0]].filter(([, n]) => n > 0);
  const sum = parts.reduce((n, p) => n + p[1], 0);
  return { parts, total: Math.round(sum * (alone ? XP.alone : 1)) };
}
/** May this hat be worn? d: all documents. */
export function owns(d, id) {
  const hat = HATS.find((h) => h.id === id);
  if (!hat) return false;
  if (hat.from === 'start') return true;
  if (hat.from === 'stitch') return (d.hats.stitches[id] ?? 0) >= STITCHES;
  if (hat.from === 'rival') return d.rivals.beaten > ROAD.findIndex((r) => r.hero === hat.rival);
  if (hat.from === 'wins') return d.profile.wins >= 10;
  if (hat.from === 'level') return levelOf(d.profile.xp).level >= XP.levels;
  return false;
}
/** How a hat is earned, for the picker. */
export function howToGet(d, id) {
  const hat = HATS.find((h) => h.id === id);
  if (!hat || owns(d, id)) return '';
  if (hat.from === 'stitch') return 'Bank somebody’s ' + hat.name + '. ' + (d.hats.stitches[id] ?? 0) + ' of ' + STITCHES + ' stitches';
  if (hat.from === 'rival') return 'Beat ' + (HERO[hat.rival]?.name ?? 'the rival') + ' on Rival Road';
  if (hat.from === 'wins') return 'Win 10 matches. ' + d.profile.wins + ' so far';
  if (hat.from === 'level') return 'Reach level ' + XP.levels;
  return '';
}

/**
 * @param {any} game ONVO context @param {{onChange?:()=>void, onFail?:()=>void, now?:()=>number, delay?:number}} [o]
 */
export function createProfile(game, { onChange = () => {}, onFail = () => {}, now = Date.now, delay = 2000 } = {}) {
  const d = Object.fromEntries(KEYS.map((k) => [k, CLEAN[k](null)])), revision = {}, locked = {}, dirty = new Set(), timers = {};
  let failed = false, loaded = false, match = fresh();
  const settings = d.settings; // the same object for ever: controls and HUD hold on to it
  const store = () => { try { return game?.storage; } catch { return null; } };
  function fresh() { return { stitches: {}, tips: 0, kinds: {}, done: false }; }
  function fail(error) {
    if (failed) return;
    failed = true;
    onFail(error);
  }
  const put = (key, value) => {
    if (key === 'settings') Object.assign(settings, value);
    else d[key] = value;
  };

  async function load() {
    await Promise.all(KEYS.map(async (key) => {
      try {
        const slot = await store().get(key);
        revision[key] = slot?.revision ?? null;
        if (slot?.value?.v > VERSION) return void (locked[key] = true); // saved by a newer version of the game: read nothing, destroy nothing
        if (slot) put(key, dirty.has(key) ? MERGE[key](d[key], CLEAN[key](slot.value)) : CLEAN[key](slot.value));
      } catch (error) {
        fail(error);
      }
    }));
    loaded = true;
    onChange();
  }
  /** Write one document. On a conflict read again, keep the higher numbers and try once more. */
  async function write(key) {
    clearTimeout(timers[key]);
    dirty.delete(key);
    if (locked[key] || !store()) return store() ? undefined : fail();
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const saved = await store().set(key, { ...d[key] }, revision[key] ?? null);
        revision[key] = saved?.revision ?? revision[key];
        return true;
      } catch (error) {
        if (error?.code !== 'conflict' || attempt === 2) return void fail(error);
        try {
          const slot = await store().get(key);
          revision[key] = slot?.revision ?? null;
          if (slot?.value?.v > VERSION) return void (locked[key] = true);
          if (slot) put(key, MERGE[key](d[key], CLEAN[key](slot.value)));
        } catch (again) {
          return void fail(again);
        }
      }
    }
  }
  function later(key) {
    dirty.add(key);
    clearTimeout(timers[key]);
    timers[key] = setTimeout(() => write(key), delay);
  }
  const today = () => dayOf(now());
  function rollDay() {
    if (d.stats.day !== today()) d.stats = { ...d.stats, day: today(), daily: 0 };
  }

  return {
    d, settings, load,
    get loaded() { return loaded; },
    get failed() { return failed; },
    get level() { return levelOf(d.profile.xp); },
    owns: (id) => owns(d, id),
    howToGet: (id) => howToGet(d, id),
    /** Request 'wear' for the host. want: kinds the player is still missing, bots put them on. */
    wear(hero = d.profile.hero) {
      const { level } = levelOf(d.profile.xp), p = d.profile, look = Math.min(p.looks[hero] ?? 0, LOOKS.filter((l) => level >= l.level).length - 1);
      return {
        hat: owns(d, p.hat) ? p.hat : 'feather', look, level, tier: tierOf(d.mastery.points[hero] ?? 0),
        trail: level >= (TRAILS.find((t) => t.id === p.trail)?.level ?? 99) ? p.trail : '', tip: level >= (TIPS.find((t) => t.id === p.tip)?.level ?? 99) ? p.tip : '',
        want: STITCHED.filter((id) => !owns(d, id)),
      };
    },
    /** Choose hero, hat, trail, tip or the look of a hero. */
    choose(key, value, hero = d.profile.hero) {
      d.profile = CLEAN.profile({ ...d.profile, ...(key === 'look' ? { looks: { ...d.profile.looks, [hero]: value } } : { [key]: value }) });
      later('profile');
      onChange();
    },
    set(key, value) {
      settings[key] = value;
      Object.assign(settings, CLEAN.settings(settings));
      later('settings');
    },
    hintsDone(done) {
      settings.hintsDone = { ...done };
      later('settings');
    },
    goal() {
      rollDay();
      const g = goalOf(today());
      return { ...g, have: Math.min(g.n, d.stats.daily), done: d.stats.paid === today() };
    },
    begin() { match = fresh(); },
    /** Every event of the match passes here: stitches and the small things the result does not count. */
    note(e, state) {
      const me = state.me?.i;
      if (me === undefined || e.i !== me) return;
      if (e.name === 'tip') match.tips++;
      const stands = state.stands?.length > 0, take = e.name === 'bank' || e.name === 'rob' || (!stands && e.name === 'grab');
      if (!take || e.o === me || state.mode === 'warmup') return;
      const id = HATS[e.k]?.id;
      if (HATS[e.k]?.from !== 'stitch') return;
      match.stitches[id] = Math.min(stands ? 2 : 1, (match.stitches[id] ?? 0) + 1);
    },
    /**
     * The match is over: counts everything once and saves it.
     * @param {any} result @param {string} id own seat @param {{won:boolean, road?:number, hero?:string}} o road: number of the rival just beaten, from 0
     */
    finish(result, id, { won, road = -1, hero = d.profile.hero } = {}) {
      const row = result?.rows?.find((r) => r.id === id);
      if (!row || match.done) return null;
      match.done = true;
      rollDay();
      const alone = result.rows.filter((r) => !r.bot).length <= 1, award = !!result.awards?.some((a) => a.player === id), gain = earned(row, { won, award, alone }), before = levelOf(d.profile.xp), had = new Set(WEARABLE.filter((h) => owns(d, h)));
      d.profile = { ...d.profile, xp: d.profile.xp + gain.total, wins: d.profile.wins + (won ? 1 : 0) };
      const stitches = { ...d.hats.stitches }, got = { ...match.stitches };
      const goal = goalOf(today()), did = { banked: row.banked, saved: row.saved, robbed: row.robbed, heads: row.heads, showdown: result.mode === 'showdown' && won ? 1 : 0, festival: result.mode === 'festival' ? 1 : 0, tips: match.tips }[goal.id] ?? 0;
      d.stats.daily = int(d.stats.daily + int(did), 999);
      let daily = null;
      if (d.stats.daily >= goal.n && d.stats.paid !== today()) {
        d.stats.paid = today();
        const target = STITCHED.filter((h) => (stitches[h] ?? 0) + (got[h] ?? 0) < STITCHES).sort((a, b) => (stitches[b] ?? 0) - (stitches[a] ?? 0))[0];
        if (target) got[target] = (got[target] ?? 0) + 2;
        daily = { text: goal.text, hat: target };
      }
      const sewn = [];
      for (const h in got) {
        const was = stitches[h] ?? 0, n = Math.min(STITCHES, was + got[h]);
        if (n > was) (stitches[h] = n), sewn.push({ hat: h, n, of: STITCHES });
      }
      d.hats = { ...d.hats, stitches };
      if (won && road >= 0) d.rivals = { ...d.rivals, beaten: Math.max(d.rivals.beaten, Math.min(ROAD.length, road + 1)) };
      d.mastery = { ...d.mastery, points: { ...d.mastery.points, [hero]: int((d.mastery.points[hero] ?? 0) + 3 + Math.min(5, int(row.banked)) + (won ? 2 : 0), 9999) } };
      const s = d.stats;
      d.stats = { ...s, matches: s.matches + 1, headshots: s.headshots + int(row.heads), banked: s.banked + int(row.banked), robbed: s.robbed + int(row.robbed), tallest: Math.max(s.tallest, int(row.hats, 99)) };
      const after = levelOf(d.profile.xp);
      for (const key of ['profile', 'hats', 'mastery', 'rivals', 'stats']) dirty.add(key), void write(key);
      onChange();
      return { xp: gain.total, parts: gain.parts, alone, before, after, levels: after.level - before.level, sewn, hats: WEARABLE.filter((h) => !had.has(h) && owns(d, h)), daily };
    },
    dispose() {
      for (const key in timers) if (dirty.has(key)) void write(key);
    },
  };
}
export { START_HATS };
