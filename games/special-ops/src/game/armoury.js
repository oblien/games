// armoury.js: the player's coins and what they have bought: weapons, attachments, skins. Kept in a private save.
// Everything is earned by playing; nothing is for real money. At first only the M4A1, as issued, and the Falcon
// pistol (there must be something in the other holster) are there.
//
// Exported API
//   createArmoury({ mb, now }) -> armoury
//     armoury.ready                         the save has come (a promise)
//     armoury.coins
//     armoury.owns(kind, id)                kind 'weapon' | 'part' | 'skin'; '' is always owned
//     armoury.price(kind, id)               coins; 0 for what everybody has
//     armoury.buy(kind, id) -> ''           or why not: 'owned' | 'short' | 'unknown'
//     armoury.wear(weaponId, skinId | '')   armoury.skinOf(weaponId) -> skin id or ''
//     armoury.allowed(lo) -> loadout        a loadout with what is not owned taken off
//     armoury.earn(report) -> { coins, rows: [[text, coins], ...] }   a match's pay; see payOf
//     armoury.seen(key) -> bool             whether this was marked before; armoury.mark(key) marks it
//     armoury.on(fn) -> off()               fn('coins' | 'owned' | 'worn' | 'loaded')
//   payOf(report, firstWin) -> { coins, rows }       pure; tools/armoury_test.mjs
//   PRICES                                { weapon: { id: coins }, part: { id: coins } }
//
// Every file that decides ownership is the page's own: the room knows nothing of it (it checks what a loadout costs in
// supply points, as before).

import { WP_LIST, WP_PARTS, WP_DEFAULT_LOADOUT, wp_get, wp_replacement, wp_part, wp_validLoadout, wp_withPart, wp_fitted } from '../sim/weapons.js';
import { SKINS, skinById } from '../actors/skins.js';

const SAVE = 'armoury';
const REFUNDS = { m4a1_burst: 2500, falcon_auto: 1600 };
export const START_COINS = 1000;

export const PRICES = {
  weapon: {
    m4a1: 0, falcon: 0,
    warden: 900, tsr9: 1500, kestrel: 1900, mastiff: 2200, tsr9_shotgun: 3000,
    shade: 2500, rook: 3400, m4a1_dmr: 4000, tsr9_long: 5200,
  },
  part: {
    sight_holo: 0, grip_vertical: 0,
    sight_reflex: 0, sight_circle: 300, sight_arch: 400, sight_tube: 600, sight_alien: 1500, sight_prism: 1400, sight_scope: 2200,
    grip_stubby: 400, grip_angled: 500, grip_bipod: 900,
    muzzle_hider: 400, muzzle_brake: 600, muzzle_suppressor_rifle: 1300, laser_rifle: 500,
    magazine_fast: 600, magazine_extended: 700, magazine_drum: 1800,
    stock_light: 700, stock_heavy: 1000,
    muzzle_compensator: 400, muzzle_suppressor: 800, optic_minidot: 500, magazine_fast_pistol: 400, magazine_pistol: 500, laser_module: 400,
  },
};

const whole = (v, d) => (Number.isFinite(v) ? Math.max(0, Math.min(9999999, Math.round(v))) : d);
const dayOf = (t) => Math.floor(t / 86400000);

// A match's pay. report: { kills, heads, won, drew, left, rated, mvp, plants, defuses, rounds (won), endless }
export function payOf(r, firstWin) {
  const rows = [];
  const add = (text, n) => { if (n > 0) rows.push([text, Math.round(n)]); };
  add(r.kills + (r.kills === 1 ? ' kill' : ' kills'), Math.min(r.kills, 80) * (r.endless ? 10 : 20));
  add(r.heads + (r.heads === 1 ? ' headshot' : ' headshots'), Math.min(r.heads, 60) * (r.endless ? 4 : 8));
  add(r.plants + (r.plants === 1 ? ' bomb planted' : ' bombs planted'), r.plants * 60);
  add(r.defuses + (r.defuses === 1 ? ' bomb defused' : ' bombs defused'), r.defuses * 80);
  if (!r.left && !r.endless) {
    add(r.rounds + (r.rounds === 1 ? ' round won' : ' rounds won'), r.rounds * 40);
    add(r.won ? 'Victory' : r.drew ? 'Draw' : 'Match played', r.won ? 250 : r.drew ? 150 : 100);
    if (r.mvp) add('Best of the match', 100);
    if (r.rated) add('Ranked match', Math.round(rows.reduce((n, x) => n + x[1], 0) * 0.25));
    if (r.won && firstWin) add('First win of the day', 400);
  }
  return { coins: rows.reduce((n, x) => n + x[1], 0), rows };
}

export function createArmoury(opts) {
  const mb = opts.mb;
  const now = opts.now || (() => Date.now());
  const fns = new Set();
  let coins = START_COINS;
  let loaded = false;
  let winDay = 0;
  let total = 0;
  const own = { weapon: new Set(), part: new Set(), skin: new Set() };
  const worn = {};
  const marks = new Set();

  const free = (kind, id) => (kind === 'weapon' ? PRICES.weapon[id] === 0 : kind === 'part' ? PRICES.part[id] === 0 : false);
  const known = (kind, id) => (kind === 'weapon' ? !!wp_get(id) : kind === 'part' ? !!wp_part(id) : !!skinById(id));
  // a skin made for one weapon goes on no other
  const fits = (weaponId, skinId) => { const s = skinById(skinId); return !!s && (!s.for || s.for === weaponId); };
  const emit = (what) => { for (const fn of [...fns]) { try { fn(what); } catch (err) { console.warn(err); } } };
  const pack = () => ({ v: 1, coins, total, winDay, weapon: [...own.weapon], part: [...own.part], skin: [...own.skin], worn: Object.assign({}, worn), marks: [...marks] });
  const save = () => { if (loaded) { try { mb.save(SAVE, pack()); } catch { /* kept for this visit */ } } };

  const ready = Promise.resolve().then(() => mb.load(SAVE)).catch(() => null).then((v) => {
    let migrated = false;
    if (v && typeof v === 'object') {
      coins = whole(v.coins, START_COINS) + (coins - START_COINS);
      total = whole(v.total, 0);
      winDay = whole(v.winDay, 0);
      for (const kind of ['weapon', 'part', 'skin']) if (Array.isArray(v[kind])) for (const id of v[kind]) if (typeof id === 'string' && known(kind, id)) own[kind].add(id);
      if (v.worn && typeof v.worn === 'object') for (const w of WP_LIST) if (typeof v.worn[w.id] === 'string' && own.skin.has(v.worn[w.id]) && fits(w.id, v.worn[w.id])) worn[w.id] = v.worn[w.id];
      // One write replaces the retired IDs with their coins. A second load cannot pay twice.
      for (const old of Object.keys(REFUNDS)) {
        if (Array.isArray(v.weapon) && v.weapon.includes(old)) {
          coins += REFUNDS[old];
          migrated = true;
        }
        const id = wp_replacement(old);
        const skin = v.worn && v.worn[old];
        if (!worn[id] && own.skin.has(skin) && fits(id, skin)) {
          worn[id] = skin;
          migrated = true;
        }
      }
      if (Array.isArray(v.marks)) for (const m of v.marks) if (typeof m === 'string') marks.add(m);
    }
    loaded = true;
    if (migrated) save();
    emit('loaded');
  });

  const price = (kind, id) => {
    if (kind === 'skin') { const s = skinById(id); return s ? s.price : 0; }
    const p = PRICES[kind] && PRICES[kind][id];
    return p === undefined ? 0 : p;
  };
  const owns = (kind, id) => !id || free(kind, id) || own[kind].has(id);

  return {
    ready,
    get coins() { return coins; },
    get loaded() { return loaded; },
    get total() { return total; },
    owns,
    price,
    count: () => ({
      weapon: [WP_LIST.filter((w) => owns('weapon', w.id)).length, WP_LIST.length],
      part: [WP_PARTS.filter((p) => owns('part', p.id)).length, WP_PARTS.length],
      skin: [own.skin.size, SKINS.length],
    }),
    buy(kind, id) {
      if (!own[kind] || !known(kind, id)) return 'unknown';
      if (owns(kind, id)) return 'owned';
      const p = price(kind, id);
      if (coins < p) return 'short';
      coins -= p;
      own[kind].add(id);
      // a weapon comes with the parts it is issued with
      if (kind === 'weapon') for (const q of wp_get(id).parts) if (!owns('part', q)) own.part.add(q);
      save();
      emit('owned');
      emit('coins');
      return '';
    },
    wear(weaponId, skinId) {
      if (!wp_get(weaponId) || (skinId && (!owns('skin', skinId) || !fits(weaponId, skinId)))) return false;
      if (skinId) worn[weaponId] = skinId;
      else delete worn[weaponId];
      save();
      emit('worn');
      return true;
    },
    skinOf: (weaponId) => worn[weaponId] || '',
    allowed(lo) {
      let out = wp_validLoadout(lo, 1e9);
      if (!owns('weapon', out[0])) out = wp_validLoadout([WP_DEFAULT_LOADOUT[0], out[1], WP_DEFAULT_LOADOUT[2], out[3], WP_DEFAULT_LOADOUT[4], out[5]], 1e9);
      if (!owns('weapon', out[1])) out = wp_validLoadout([out[0], WP_DEFAULT_LOADOUT[1], out[2], out[3], out[4], 0], 1e9);
      for (const slot of [0, 1]) for (const id of wp_fitted(out, slot)) if (!owns('part', id)) out = wp_withPart(out, slot, wp_part(id).place, '');
      return out;
    },
    earn(report) {
      const today = dayOf(now());
      const pay = payOf(report, report.won && winDay !== today);
      if (report.won && !report.left && !report.endless) winDay = today;
      coins += pay.coins;
      total += pay.coins;
      save();
      emit('coins');
      return pay;
    },
    seen: (key) => marks.has(key),
    mark(key) { if (!marks.has(key)) { marks.add(key); save(); } },
    on(fn) { fns.add(fn); return () => fns.delete(fn); },
  };
}
