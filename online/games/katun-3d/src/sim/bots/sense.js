// CONTENT. What a cousin knows: who stands where, what it is worth, how long a walk takes. Shared by all brains and refreshed a few times per second.
import { ANIMALS, BODY, FLOCK, LOADS } from '../../data/rules.js';
import { SUMMER, WINTER } from '../../data/seasons.js';
import { blueprint } from '../../data/blueprints.js';
import { loadMax, loadSpeed } from '../state.js';
import { talentOf } from '../acts.js';
import { WHO } from '../ground.js';

const GONE = new Set(['carried', 'lost', 'air', 'sleep', 'tug', 'charge']);

/** Everybody's eyes: one object per match handle, never saved */
export function look(g) {
  const W = (g.sight ??= { at: -1e9, loose: [], folds: [[], [], []], wild: [], hay: [], lead: 0 }), { m } = g;
  if (g.now - W.at < 150) return W;
  W.at = g.now;
  W.loose.length = W.wild.length = W.hay.length = 0;
  for (const f of W.folds) f.length = 0;
  for (const a of m.animals) {
    if (GONE.has(a.mode) || a.held) continue;
    if (a.mode === 'float' || a.mode === 'drag') W.wild.push(a);
    else if (a.fold >= 0) W.folds[a.fold].push(a);
    else W.loose.push(a);
  }
  for (const i of m.items) if (i.kind === 'hay' && !i.move) W.hay.push(i);
  const sum = m.houseList.map((h, i) => (i < m.houses ? h.banked + h.stake : -1));
  W.lead = sum.indexOf(Math.max(...sum));
  return W;
}

/** Up on the pasture? */
export const high = (x, z) => z < -15.2 && Math.abs(x) < 20.5;
/** Rough walking distance in metres. Three ramps lead up the mountain, people climb the gully slowly. */
export function far(g, ax, az, bx, bz, sheep = false) {
  const a = high(ax, az), b = high(bx, bz);
  if (a === b) return Math.hypot(bx - ax, bz - az);
  const [lx, lz, hx, hz] = a ? [bx, bz, ax, az] : [ax, az, bx, bz];
  let best = Infinity;
  for (const r of g.ground.ramps) {
    if (sheep && r.kind === 'gully') continue;
    const d = Math.hypot(lx - r.ax, lz - r.az) + Math.hypot(r.bx - r.ax, r.bz - r.az) * (r.kind === 'gully' ? 1.6 : 1) + Math.hypot(hx - r.bx, hz - r.bz);
    if (d < best) best = d;
  }
  return best;
}

/** The home this cousin works for: the own one, in One Village the nearest that still has a hearth */
export function homeOf(g, b) {
  const { homes } = g.m, own = homes[b.home];
  if (own?.house === b.house && !own.dark) return b.home;
  let best = b.home, d = Infinity;
  homes.forEach((h, p) => {
    if (h.house !== b.house || h.dark) return;
    const q = g.ground.map.homes[p].gate, n = Math.hypot(q.x - b.x, q.z - b.z);
    if (n < d) {
      d = n;
      best = p;
    }
  });
  return best;
}
export const foldRoom = (g, p) => FLOCK.fold[g.m.houses === 2 ? 1 : 0] - look(g).folds[p].length;
export const speedOf = (b, L) => BODY.run * L.speed * (talentOf(b).speed ?? 1);
export const slowed = (b, load, n = 1) => loadSpeed(load, n, talentOf(b));
export const roomFor = (b, load) => (b.load === load ? loadMax(load, talentOf(b)) - b.n : b.n ? 0 : loadMax(load, talentOf(b)));

/** Everything one decision needs */
export function sense(g, b, L) {
  const { m } = g, p = homeOf(g, b), W = look(g);
  return {
    m, L, W, p, map: g.ground.map, at: g.ground.map.homes[p], home: m.homes[p], season: m.season,
    left: m.t1 ? (m.t1 - g.now) / 1000 : 60, t: g.t, v: speedOf(b, L), factor: m.season === WINTER ? 2 : 1,
    mates: m.bodies.filter((o) => o !== b && o.house === b.house), rivals: m.bodies.filter((o) => o.house !== b.house),
    dusk: m.season === SUMMER && g.t > 57000,
  };
}
export const worth = (a) => ANIMALS[a.kind].pays;
export const isAlive = (load) => !!LOADS[load]?.alive;

/** Is somebody of the own house already on this? People first: cousins keep out of their way. */
export function taken(S, key, x, z) {
  for (const o of S.mates) {
    if (o.mind?.job?.key === key) return true;
    if (o.seat && !o.nap && !o.n && Math.hypot(o.x - x, o.z - z) < 2.6) return true;
  }
  return false;
}

/** Place outside a fence from where a throw lands inside. @returns {{x:number,z:number,cost:number}} */
export function fenceSpot(g, b, p, away = 0.85, tx = NaN, tz = NaN) {
  const f = g.ground.map.homes[p].fold, ox = Number.isNaN(tx) ? b.x : tx, oz = Number.isNaN(tz) ? b.z : tz;
  const cx = Math.max(f.x - f.hx + 1, Math.min(f.x + f.hx - 1, ox)), cz = Math.max(f.z - f.hz + 1, Math.min(f.z + f.hz - 1, oz));
  let best = null;
  for (const [x, z] of [[f.x - f.hx - away, cz], [f.x + f.hx + away, cz], [cx, f.z - f.hz - away], [cx, f.z + f.hz + away]]) {
    if (!g.ground.free(x, z, 0.42, WHO.body, g.moving)) continue;
    const cost = far(g, b.x, b.z, x, z) + (Number.isNaN(tx) ? 0 : 2 * Math.hypot(tx - x, tz - z)) + (g.el.flood > 0.05 && g.ground.inFlood(x, z, { flood: 1 }) ? 40 : 0);
    if (!best || cost < best.cost) best = { x, z, cost };
  }
  return best ?? { x: g.ground.map.homes[p].gate.x, z: g.ground.map.homes[p].gate.z, cost: 99 };
}
/** Metres from a point to the outer edge of a fold, positive inside */
export function insideBy(g, p, x, z) {
  const f = g.ground.map.homes[p].fold;
  return Math.min(f.hx - Math.abs(x - f.x), f.hz - Math.abs(z - f.z));
}
/** The caravan is here and still wants this */
export function wishFor(g, load) {
  const c = g.m.caravan;
  if (!c || g.now < c.from || g.now > c.to - 1200) return null;
  return c.wishes.find((w) => w.kind === load && w.left > 0) ?? null;
}
/** Parts the own building site still needs */
export function siteNeeds(home) {
  const s = home.site, d = s && blueprint(s.id);
  return d ? { id: s.id, season: d.season, wood: Math.max(0, d.wood - s.wood), stone: Math.max(0, d.stone - s.stone) } : null;
}
