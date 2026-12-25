// Personal progress: Fame, levels, hats, taught hints and settings. Pure rules first, storage at the end.
// It is cosmetic and belongs to one person, so it never goes through the host. Only the chosen hat is sent, with act('hat').
import { HATS, HAT_IDS, levelOf } from '../data/awards.js';
import { CLASS_IDS } from '../data/classes.js';

export const VERSION = 1;
export const COUNTED = ['matches', 'wins', 'takedowns', 'combos', 'hush', 'peckdowns', 'slips'];
/** autoStrike is for fingers, autoKeys for mouse and keyboard. */
export const SETTINGS = { shake: 1, flashes: false, bigText: false, autoStrike: true, autoKeys: false, music: 1, effects: 1 };
/** No single match can give more, whatever arrives. */
const MATCH_FAME = 900;

const whole = (v, max = 1e7) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0);
const share = (v, fallback) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback);

export const fresh = () => ({ v: VERSION, fame: 0, hat: 'none', cls: null, seen: [], stats: Object.fromEntries(COUNTED.map((k) => [k, 0])), hints: {}, set: { ...SETTINGS } });

/** Anything in, a valid profile out. Unknown and broken values fall back. */
export function readProfile(raw) {
  const out = fresh();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  out.fame = whole(raw.fame);
  out.cls = CLASS_IDS.includes(raw.cls) ? raw.cls : null;
  out.seen = Array.isArray(raw.seen) ? raw.seen.filter((id) => typeof id === 'string' && id.length < 60).slice(-12) : [];
  for (const key of COUNTED) out.stats[key] = whole(raw.stats?.[key]);
  for (const [key, value] of Object.entries(raw.hints && typeof raw.hints === 'object' ? raw.hints : {}).slice(0, 40)) out.hints[key.slice(0, 20)] = whole(value, 9);
  for (const key of Object.keys(SETTINGS)) out.set[key] = typeof SETTINGS[key] === 'boolean' ? (typeof raw.set?.[key] === 'boolean' ? raw.set[key] : SETTINGS[key]) : share(raw.set?.[key], SETTINGS[key]);
  out.hat = unlocked(out.fame).includes(raw.hat) ? raw.hat : 'none';
  return out;
}

/** Hat ids that this much Fame has earned. */
export const unlocked = (fame) => HATS.filter((hat) => hat.level <= levelOf(fame).level).map((hat) => hat.id);

/**
 * Adds one finished match. The same id counts once, so results may arrive again and again.
 * @param {ReturnType<typeof fresh>} profile @param {{ id: string, fame: number, won?: boolean, stats?: Record<string, number> }} match
 * @returns {{ counted: boolean, profile: object, gained: number, before: object, after: object, hats: string[] }} hats: newly unlocked ids
 */
export function addMatch(profile, match) {
  const before = levelOf(profile.fame);
  if (!match?.id || profile.seen.includes(match.id)) return { counted: false, profile, gained: 0, before, after: before, hats: [] };
  const gained = whole(match.fame, MATCH_FAME), next = readProfile(profile), old = unlocked(profile.fame);
  next.fame = whole(profile.fame + gained);
  next.seen = [...profile.seen, match.id].slice(-12);
  next.stats.matches++;
  if (match.won) next.stats.wins++;
  for (const key of COUNTED) if (key !== 'matches' && key !== 'wins') next.stats[key] = whole(next.stats[key] + whole(match.stats?.[key], 1e4));
  return { counted: true, profile: next, gained, before, after: levelOf(next.fame), hats: unlocked(next.fame).filter((id) => !old.includes(id)) };
}

/** Two devices or tabs wrote at the same time: nobody loses Fame. */
export function mergeProfiles(mine, theirs) {
  const a = readProfile(mine), b = readProfile(theirs), out = { ...a, fame: Math.max(a.fame, b.fame), seen: [...new Set([...b.seen, ...a.seen])].slice(-12), stats: {}, hints: { ...b.hints } };
  for (const key of COUNTED) out.stats[key] = Math.max(a.stats[key], b.stats[key]);
  for (const key in a.hints) out.hints[key] = Math.max(a.hints[key], b.hints[key] ?? 0);
  return out;
}

/**
 * The profile of this device. Works without storage too, then nothing is kept.
 * @param {{ storage?: { get: Function, set: Function } }} game
 */
export function createProfile(game, { key = 'profile', delay = 900, onChange = () => {} } = {}) {
  const storage = game?.storage;
  let data = fresh(), revision = null, timer = 0, loaded = false, usable = !!storage?.get, touched = false;

  async function write(again = true) {
    timer = 0;
    if (!usable) return;
    try {
      revision = (await storage.set(key, data, revision))?.revision ?? revision;
    } catch (error) {
      if (!again) return;
      // Most likely somebody else saved first. Take their revision, join both, write once more.
      try {
        const doc = await storage.get(key);
        revision = doc?.revision ?? null;
        data = mergeProfiles(data, doc?.value);
        await write(false);
      } catch {
        usable = false;
      }
    }
  }
  const save = () => {
    if (!loaded || !usable) return void (touched = true);
    clearTimeout(timer);
    timer = setTimeout(write, delay);
  };
  const ready = (async () => {
    await null; // onChange never runs before the caller holds the profile
    try {
      const doc = usable ? await Promise.race([storage.get(key), new Promise((_, no) => setTimeout(() => no(Error('slow')), 6000))]) : null;
      if (doc) {
        revision = doc.revision ?? null;
        // Something may have happened before the answer came: a class was picked, a setting changed.
        const early = data;
        data = touched ? mergeProfiles({ ...readProfile(doc.value), ...(early.cls ? { cls: early.cls } : {}), set: early.set, hat: early.hat === 'none' ? readProfile(doc.value).hat : early.hat }, early) : readProfile(doc.value);
      }
    } catch {
      usable = false; // Never write defaults over progress that could not be read.
    }
    loaded = true;
    if (touched) save();
    onChange(data);
    return data;
  })();

  return {
    ready,
    get data() {
      return data;
    },
    get level() {
      return levelOf(data.fame);
    },
    hats: () => unlocked(data.fame),
    wear(hat) {
      if (!HAT_IDS.includes(hat) || !unlocked(data.fame).includes(hat)) return false;
      data.hat = hat;
      save();
      onChange(data);
      return true;
    },
    pick(cls) {
      if (!CLASS_IDS.includes(cls) || data.cls === cls) return;
      data.cls = cls;
      save();
    },
    set(name, value) {
      if (!(name in SETTINGS) || data.set[name] === value) return;
      data.set[name] = value;
      save();
    },
    taught(id) {
      data.hints[id] = whole((data.hints[id] ?? 0) + 1, 9);
      save();
    },
    /** See addMatch(). */
    match(result) {
      const report = addMatch(data, result);
      if (report.counted) {
        data = report.profile;
        save();
        onChange(data);
      }
      return report;
    },
    /** Write at once, for example when the page closes. */
    flush: () => (timer ? (clearTimeout(timer), write()) : Promise.resolve()),
  };
}
