// OWNER: architect. Local player profile in localStorage. Every change emits 'profile:change' {profile, key};
// coin changes also emit 'profile:coins' {coins, delta, reason}. get() returns a copy: mutate only via the API.
// v2 (races): equipped.race / equipped.skin (RACE_IDS in src/shared/constants.js) and `created` (the first-run character
// creation screen is done). A saved v1 profile loads as created, race 'human', skin 0; no saved profile = not created yet.
// createProfile(bus, storage?, key?): key = localStorage key (default 'archery-profile'; ?profile=<name> in main.js).
import { STORAGE_PREFIX, CHARS, normRace, normHair } from './shared/constants.js';
import { BOWS, OUTFITS } from './cosmetics/catalog.js';

const DEFAULT_KEY = STORAGE_PREFIX + 'profile';
const DEFAULT = () => ({
  v: 2, name: 'You', coins: 0, created: false,
  owned: { bows: ['hunting'], outfits: ['duskwing'] },
  equipped: { character: 'Ranger', bow: 'hunting', outfit: 'duskwing', race: 'elf', skin: 0, hair: 0, helmet: false },
  tuning: {},                       // sim CFG overrides from the Tuning sliders (see src/war/tuning.js)
  prefs: { difficulty: 'normal' },  // ui preferences
  stats: {},                        // numeric records, e.g. yardBest (training yard best score)
});
const KINDS = { bows: 'bow', outfits: 'outfit' };   // owned-list key -> equipped slot

export function createProfile(bus, storage = (() => { try { return localStorage; } catch (e) { return null; } })(), KEY = DEFAULT_KEY) {
  let p = load();
  function load(snapshot) {
    const d = DEFAULT();
    try {
      const o = snapshot || JSON.parse(storage?.getItem(KEY) || 'null');
      if (o) {
        const eq = { ...d.equipped, race:'human', ...(o.equipped || {}) }, rs = normRace(eq.race, eq.skin);
        // Retired Shortbow unlocks Eclipse, including on old starter saves.
        const bows = (Array.isArray(o.owned?.bows) ? o.owned.bows : []).map(id => id === 'short' ? 'recurve' : id);
        if (eq.bow === 'short') { eq.bow = 'recurve'; bows.push(eq.bow); }
        eq.race = rs.race; eq.skin = rs.skin; eq.hair = normHair(eq.hair); eq.helmet = eq.helmet === true;
        const owned = {
          bows: BOWS.filter(b => !b.price || bows.includes(b.id)).map(b => b.id),
          outfits: [...new Set([...d.owned.outfits, ...(Array.isArray(o.owned?.outfits) ? o.owned.outfits : [])])],
        };
        if (!CHARS.includes(eq.character)) eq.character = d.equipped.character;
        if (!owned.bows.includes(eq.bow)) eq.bow = d.equipped.bow;
        if (OUTFITS.some(o => o.id === eq.outfit) && !owned.outfits.includes(eq.outfit)) eq.outfit = d.equipped.outfit;
        return { ...d, name: String(o.name || 'You').slice(0, 16), v: 2, created: o.created === undefined ? true : !!o.created, owned,
          equipped: eq, tuning: { ...(o.tuning || {}) }, prefs: { ...d.prefs, ...(o.prefs || {}) },
          stats: { ...((o.stats && typeof o.stats === 'object') ? o.stats : {}) },
          coins: Math.max(0, Math.floor(+o.coins || 0)) };
      }
      // migrate v0.1 keys
      const c = storage && storage.getItem('volley-char'); if (CHARS.includes(c)) d.equipped.character = c;
      const t = storage && JSON.parse(storage.getItem('volley-tune') || 'null'); if (t && typeof t === 'object') d.tuning = t;
    } catch (e) {}
    return d;
  }
  function save(key) {
    try { storage && storage.setItem(KEY, JSON.stringify(p)); } catch (e) {}
    bus && bus.emit('profile:change', { profile: get(), key });
  }
  function get() { return JSON.parse(JSON.stringify(p)); }
  const api = {
    get,
    // The platform owns storage when present. Keep one profile reference and
    // run the same migrations on restored snapshots as on local saves.
    restoreSnapshot(snapshot) {
      storage = null;
      p = load(snapshot);
      bus?.emit('profile:change', { profile: get(), key: 'all' });
      bus?.emit('profile:coins', { coins: p.coins, delta: 0, reason: 'restore' });
    },
    coins: () => p.coins,
    addCoins(n, reason = '') {
      n = Math.floor(n); if (!(n > 0)) return p.coins;
      p.coins += n; save('coins'); bus && bus.emit('profile:coins', { coins: p.coins, delta: n, reason }); return p.coins;
    },
    /** Returns false (and changes nothing) if the player can't afford it. */
    spend(n, reason = '') {
      n = Math.floor(n); if (!(n >= 0) || n > p.coins) return false;
      p.coins -= n; save('coins'); bus && bus.emit('profile:coins', { coins: p.coins, delta: -n, reason }); return true;
    },
    owns: (kind, id) => !!(p.owned[kind] && p.owned[kind].includes(id)),
    /** kind: 'bows' | 'outfits' */
    grant(kind, id) { if (!p.owned[kind]) p.owned[kind] = []; if (!p.owned[kind].includes(id)) { p.owned[kind].push(id); save('owned'); } },
    /** slot: 'character' | 'bow' | 'outfit'. Bows/outfits must be owned. */
    equip(slot, id) {
      const kind = Object.keys(KINDS).find(k => KINDS[k] === slot);
      if (kind && !api.owns(kind, id)) return false;
      if (slot === 'character' && !CHARS.includes(id)) return false;
      if (slot === 'race' || slot === 'skin' || slot === 'hair' || slot === 'helmet') return false; // use setRace
      p.equipped[slot] = id; save('equipped'); return true;
    },
    /** Race + skin tone (cosmetic, free). Unknown race -> false; the skin index is clamped to the race's tones. */
    setRace(race, skin = 0, hair = p.equipped.hair, helmet = p.equipped.helmet) {
      const r = normRace(race, skin); if (r.race !== race) return false;
      p.equipped.race = r.race; p.equipped.skin = r.skin; p.equipped.hair = normHair(hair); p.equipped.helmet = helmet === true; save('equipped'); return true;
    },
    /** First-run character creation finished (main.js shows it while this is false). */
    isCreated: () => !!p.created,
    finishCreation() { p.created = true; save('created'); },
    setTuning(values) { p.tuning = { ...values }; save('tuning'); },
    setPref(k, v) { p.prefs[k] = v; save('prefs'); },
    /** Numeric records (e.g. 'yardBest'). stat(k) -> number (0 if unset). */
    stat: k => +((p.stats || {})[k]) || 0,
    setStat(k, v) { if (!p.stats) p.stats = {}; p.stats[k] = +v || 0; save('stats'); },
    setStats(stats) { Object.assign(p.stats, stats); save('stats'); },
    /** Saves v only if it beats the stored value; returns true when it is a new best. */
    recordBest(k, v) { v = +v || 0; if (v <= api.stat(k)) return false; api.setStat(k, v); return true; },
    setName(name) { p.name = String(name || '').slice(0, 16) || 'You'; save('name'); },
    reset() { p = DEFAULT(); save('reset'); },
  };
  return api;
}
