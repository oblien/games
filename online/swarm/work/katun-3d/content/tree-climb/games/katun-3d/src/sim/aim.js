// What USE would do right now, and where a load pays. The host uses it to act, the interface to light up the target,
// the bots to decide. Works on a match and on a view alike: it only needs the fields listed below, and it changes nothing.
import { BODY, LOADS, STATIONS, WORK, YARD } from '../data/rules.js';
import { VILLAGERS } from '../data/villagers.js';
import { BLUEPRINTS, EFFECTS } from '../data/blueprints.js';
import { AUTUMN, SUMMER, WINTER } from '../data/seasons.js';

/**
 * @typedef {object} Scene
 * @property {import('./ground.js').Ground} ground @property {number} season @property {string} kind segment @property {number} now
 * @property {Iterable<any>} bodies @property {Iterable<any>} animals @property {Iterable<any>} items @property {any[]} homes @property {any} nodes @property {any} caravan
 * @property {Iterable<any>} [beasts] @property {Uint8Array|null} [mown]
 */
/** @typedef {{what:string, x:number, z:number, icon:string, ms:number, a?:number, t?:number, p?:number, id?:number, k?:string, save?:boolean, over?:boolean}} Aim
 *  what: free tug salt grab milk gate rack take steal stealWheel stealPart hammer chop mine mow fire snow pet put. ms: how long to hold, 0 = at once.
 *  a: animal id. p: home. id: tree, rock or thing. k: kind of goods. save: out of the water or away from a wolf. over: across a rival's fence */

const BLUE = Object.fromEntries(BLUEPRINTS.map((b) => [b.id, b]));
const SNOWY = { snow: 1, ice: true, flood: 0 };
const GONE = new Set(['air', 'lost', 'sleep', 'hop', 'tug']);

/** Quality of a target: near and in front wins. Below 0: out of reach. */
function reach(b, x, z, extra = 0) {
  const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz);
  if (d > BODY.reach + extra) return -1;
  if (d < 0.35) return 2;
  const cos = (dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw)) / d;
  return cos < BODY.reachCos ? -1 : 2 - d / (BODY.reach + extra) + cos * 0.4;
}
/** Parts a building site still wants. part: 'wood' | 'stone' */
export const wants = (home, part) => (home.site ? Math.max(0, BLUE[home.site.id][part] - home.site[part]) : 0);
/** Where the building site of a home stands */
export const siteSpot = (ground, p, id) => ground.map.homes[p].plots[BLUE[id].season - 1];
/** Is Vida here, and does she still want this? */
export const wished = (w, kind) => !!w.caravan && w.now >= w.caravan.from && w.now < w.caravan.to && w.caravan.wishes.some((v) => v.kind === kind && v.left > 0);
/** Cells of tall grass under the scythe: a swath of 2.2 m in front of the feet. cb(cell) for each uncut one. */
export function swath(ground, b, mown, cb) {
  const sx = Math.sin(b.yaw), sz = Math.cos(b.yaw);
  let n = 0;
  for (let side = -0.9; side < 1; side += 0.6) for (const f of [0.1, 0.8]) {
    const i = ground.cellAt(b.x + sx * f + sz * side, b.z + sz * f - sx * side);
    if (i < 0 || mown[i]) continue;
    n++;
    if (cb) cb(i);
    else return 1;
  }
  return n;
}

/** First match wins, see docs/PLAN.md 2.3. @param {Scene} w @param {any} b the villager @returns {Aim|null} */
export function aimUse(w, b) {
  if (b.mode === 'lifted') return { what: 'free', icon: 'free', ms: 0, x: b.x, z: b.z };
  if (b.mode === 'tug') return { what: 'tug', icon: 'tug', ms: 0, x: b.x, z: b.z };
  const { ground, homes, season } = w, places = ground.map.homes, playing = w.kind === 'season', empty = b.load === 'none' || !b.n, talent = VILLAGERS[b.v]?.mods ?? {};
  const room = (kind) => (empty || (b.load === kind && b.n < LOADS[kind].max + (LOADS[kind].alive ? 0 : (talent[kind] ?? 0))));
  const at = ground.foldAt(b.x, b.z, 0);

  if (empty) for (const i of w.items) {
    if (i.kind !== 'salt' || i.up > 0.5) continue;
    const by = i.by === undefined ? null : [...w.bodies].find((o) => o.id === i.by);
    if (by && by.house === b.house) continue;
    if (reach(b, i.x, i.z, 0.3) >= 0) return { what: 'salt', icon: 'salt', ms: 0, x: i.x, z: i.z, id: i.id };
  }

  // Animals, one look at each: rank 5 saves, 4 tug, 3 milk, 2 grab, then the gate, 1 my own sheep in my own fold, 0 over the fence.
  let best = null, rank = -1, score = 0;
  const offer = (r, s, aim) => {
    if (r > rank || (r === rank && s > score)) {
      rank = r;
      score = s;
      best = aim;
    }
  };
  if (empty || b.load === 'lamb' || b.load === 'milk') for (const a of w.animals) {
    if (a.kind === 'bato' || GONE.has(a.mode)) continue;
    const dx = a.x - b.x, dz = a.z - b.z;
    if (dx * dx + dz * dz > 12) continue;
    const aim = { what: 'grab', icon: 'hand', ms: 0, x: a.x, z: a.z, a: a.id, k: a.kind };
    if (a.mode === 'float' || a.mode === 'drag') {
      const r = reach(b, a.x, a.z, 1.1);
      if (r >= 0 && room(a.kind)) offer(5, r, Object.assign(aim, { save: true }));
      continue;
    }
    if (a.mode === 'carried') {
      if (a.by === b.id || a.lastAt === undefined || w.now - a.lastAt > 300 || !room(a.kind)) continue;
      const r = Math.max(reach(b, a.x, a.z, 0.4), a.wasX === undefined ? -1 : reach(b, a.wasX, a.wasZ, 0.4));
      if (r >= 0 && [...w.bodies].find((o) => o.id === a.by)?.house !== b.house) offer(4, r, Object.assign(aim, { what: 'tug', icon: 'tug', t: a.by }));
      continue;
    }
    const r = reach(b, a.x, a.z, 0.25), f = ground.foldAt(a.x, a.z, 0);
    if (r < 0) continue;
    if (a.full && season === SUMMER && playing && f < 0 && room('milk')) {
      offer(3, r, Object.assign(aim, { what: 'milk', icon: 'milk', ms: WORK.milkMs }));
      continue;
    }
    if (!room(a.kind)) continue;
    const own = f >= 0 && homes[f]?.house === b.house;
    if (own) offer(1, r, aim);
    else if (f < 0 || f === at || (homes[f]?.open && Math.hypot(b.x - places[f].gate.x, b.z - places[f].gate.z) < 1.7)) offer(2, r, aim);
    else offer(0, r, Object.assign(aim, { ms: WORK.overFenceMs, over: true, p: f }));
  }
  if (rank >= 2) return best;

  // Gates
  let gate = null, near = 0;
  for (let p = 0; p < places.length; p++) {
    const home = homes[p], g = places[p].gate;
    if (!home || home.dark) continue;
    const r = reach(b, g.x, g.z, 0.9);
    if (r > near) {
      near = r;
      gate = { what: 'gate', icon: 'gate', x: g.x, z: g.z, ms: home.house === b.house ? WORK.gateOwnMs : home.built.includes('wall') ? EFFECTS.wall.gateMs : WORK.gateRivalMs, p };
    }
  }
  if (gate) return gate;
  if (best) return best;

  // Yards: what stands there, mine and theirs
  for (let p = 0; p < places.length; p++) {
    const home = homes[p], place = places[p], mine = home?.house === b.house, thief = !mine && playing;
    if (!home) continue;
    if (home.rack > 0 && room('wheel') && reach(b, place.rack.x, place.rack.z, STATIONS.rack) >= 0) {
      if (mine) return { what: 'rack', icon: 'cheese', x: place.rack.x, z: place.rack.z, ms: WORK.takeMs, p, k: 'wheel' };
      if (thief) return { what: 'stealWheel', icon: 'cheese', x: place.rack.x, z: place.rack.z, ms: WORK.stealWheelMs, p, k: 'wheel' };
    }
    if (thief && room('hay') && home.stack > (home.built.includes('shed') ? EFFECTS.shed.safe : 0) && reach(b, place.stack.x, place.stack.z, STATIONS.stack) >= 0) return { what: 'steal', icon: 'hay', x: place.stack.x, z: place.stack.z, ms: WORK.stealHayMs, p, k: 'hay' };
    if (mine && room('hay') && home.stack > 0 && wished(w, 'hay') && reach(b, place.stack.x, place.stack.z, STATIONS.stack) >= 0) return { what: 'take', icon: 'hay', x: place.stack.x, z: place.stack.z, ms: WORK.takeMs, p, k: 'hay' };
    if (mine && room('log') && home.pile > 0 && ((season === WINTER && home.fire < YARD.fireMax) || wants(home, 'wood') > 0 || wished(w, 'log')) && reach(b, place.pile.x, place.pile.z, STATIONS.pile) >= 0) return { what: 'take', icon: 'log', x: place.pile.x, z: place.pile.z, ms: WORK.takeMs, p, k: 'log' };
    if (!home.site) continue;
    const spot = siteSpot(ground, p, home.site.id);
    if (reach(b, spot.x, spot.z, STATIONS.site + 0.4) < 0) continue;
    if (mine && !wants(home, 'wood') && !wants(home, 'stone') && !(LOADS[b.load]?.alive && b.n)) return { what: 'hammer', icon: 'hammer', x: spot.x, z: spot.z, ms: WORK.hammerMs, p };
    const k = home.site.wood > 0 && room('log') ? 'log' : home.site.stone > 0 && room('stone') ? 'stone' : null;
    if (thief && k) return { what: 'stealPart', icon: k === 'log' ? 'log' : 'pick', x: spot.x, z: spot.z, ms: WORK.stealPartMs, p, k };
  }

  // Forest and rocks
  let node = null;
  near = 0;
  if (room('log')) for (const t of ground.trees) {
    const r = Math.abs(t.x - b.x) > 2.4 || w.nodes?.cut.includes(t.id) ? -1 : reach(b, t.x, t.z, 0.35);
    if (r > near) (near = r), (node = { what: 'chop', icon: 'axe', x: t.x, z: t.z, ms: WORK.chopMs, id: t.id });
  }
  if (room('stone')) for (const t of ground.rocks) {
    const r = Math.abs(t.x - b.x) > 2.8 || w.nodes?.broken.includes(t.id) ? -1 : reach(b, t.x, t.z, 0.7);
    if (r > near) (near = r), (node = { what: 'mine', icon: 'pick', x: t.x, z: t.z, ms: WORK.mineMs, id: t.id });
  }
  if (node) return node;

  if (season === AUTUMN && playing && w.mown && (empty || b.load === 'hay') && swath(ground, b, w.mown)) return { what: 'mow', icon: 'scythe', x: b.x + Math.sin(b.yaw), z: b.z + Math.cos(b.yaw), ms: WORK.mowMs };
  if (empty && season === WINTER && playing) for (let p = 0; p < places.length; p++) {
    const f = places[p].fire;
    if (homes[p]?.house === b.house && homes[p].fire > 0 && !homes[p].dark && reach(b, f.x, f.z, STATIONS.fire) >= 0) return { what: 'fire', icon: 'fire', x: f.x, z: f.z, ms: WORK.torchLightMs, p };
  }
  for (const d of w.beasts ?? []) if (d.kind === 'dog' && empty && reach(b, d.x, d.z, 0.2) >= 0) return { what: 'pet', icon: 'paw', x: d.x, z: d.z, ms: 0, id: d.id };
  if (empty && season === WINTER && ground.surface(b.x, b.z, SNOWY) === 'snow') return { what: 'snow', icon: 'snow', x: b.x + Math.sin(b.yaw) * 0.6, z: b.z + Math.cos(b.yaw) * 0.6, ms: WORK.snowballMs };
  if (LOADS[b.load]?.alive && b.n) return { what: 'put', icon: 'put', x: b.x + Math.sin(b.yaw) * 0.75, z: b.z + Math.cos(b.yaw) * 0.75, ms: 0, k: b.load };
  return null;
}

const SPOT = { ewe: 'fold', lamb: 'fold', zvonko: 'fold', hay: 'stack', milk: 'vat', wheel: 'larder' };
/** Which station of home p takes this kind right now, null: none */
export function stationFor(w, p, kind) {
  const home = w.homes[p];
  if (!home || home.dark) return null;
  if (kind === 'log') return wants(home, 'wood') ? 'site' : w.season === WINTER && home.fire < YARD.fireMax ? 'fire' : home.pile < YARD.pileMax ? 'pile' : null;
  if (kind === 'stone') return wants(home, 'stone') ? 'site' : null;
  if (kind === 'milk') return home.vat < YARD.vatMax ? 'vat' : null;
  return SPOT[kind] ?? null;
}
/** Where a station stands */
export const spotOf = (w, p, spot) => (spot === 'site' ? siteSpot(w.ground, p, w.homes[p].site.id) : w.ground.map.homes[p][spot]);
/** Where the thing on this back earns something: the arrow of the interface and the goal of the bots.
 * @returns {{p:number,spot:string,x:number,z:number}|null} spot: fold stack pile fire site vat larder caravan (p -1) */
export function paysAt(w, b) {
  if (!b.n || b.load === 'none') return null;
  if (wished(w, b.load)) return { p: -1, spot: 'caravan', x: w.ground.map.caravan.x, z: w.ground.map.caravan.z };
  let found = null, near = Infinity;
  for (let p = 0; p < w.homes.length; p++) {
    if (w.homes[p].house !== b.house) continue;
    const spot = stationFor(w, p, b.load);
    if (!spot) continue;
    const at = spotOf(w, p, spot), d = Math.hypot(at.x - b.x, at.z - b.z);
    if (d < near) (near = d), (found = { p, spot, x: at.x, z: at.z });
  }
  return found;
}
