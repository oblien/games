// Bots press the same buttons as people and make human mistakes: they react late, misjudge, miss the beat.
// const bots = createBots(); stick = (q) => q.seat ? input : bots.think(w, q)      Memory is not part of the world, a new host simply starts fresh.
import { T, FOOD, FREE, GRIP, CHARGE, DIG, OUT, CAKE, SACK, ANT } from '../tune.js';
import { between, count, dist, random, room, swarmRadius } from './util.js';
import { home, strength } from './pull.js';
import { limitOf, press, speedOf } from './world.js';

/** every: seconds between decisions. react: before the first reaction. sigma: timing error of a heave. miss: beats slept through.
 *  fog: error in judging a target. fight: how often a good moment to charge is used. trick: lets go on purpose. */
export const SKILL = [
  { name: 'Sleepy', every: 0.95, react: 0.55, sigma: 0.13, miss: 0.32, fog: 0.45, fight: 0.3, trick: 0, brawl: 1 },
  { name: 'Busy', every: 0.65, react: 0.38, sigma: 0.085, miss: 0.14, fog: 0.25, fight: 0.6, trick: 0.12, brawl: 1.15 },
  { name: 'Fierce', every: 0.42, react: 0.26, sigma: 0.05, miss: 0.05, fog: 0.12, fight: 0.9, trick: 0.35, brawl: 1.25 },
];
const gauss = (w) => Math.sqrt(-2 * Math.log(1 - random(w))) * Math.cos(6.283 * random(w));

export function createBots() {
  const minds = new Map();
  const mind = (q) => { let m = minds.get(q.i); if (!m) minds.set(q.i, (m = { next: 0, goal: null, beat: -1, at: 0, seen: 0, side: 1, stuck: 0, px: 0, pz: 0, idle: 0 })); return m; };

  /** What is worth doing? Points per second, seen through the fog. */
  function choose(w, q, m, K) {
    const me = w.nests[q.nest], v = speedOf(q);
    let best = null, top = 0.12;
    const offer = (value, goal) => { const x = value * (1 + gauss(w) * K.fog) * (m.goal && m.goal.id === goal.id ? 1.25 : 1); if (x > top) { top = x; best = goal; } };
    for (const f of w.foods) {
      if (f.keep && f.keep.until > w.t && f.keep.q !== q.i) continue;
      const S = strength({ ...q, pull: 1 }, f.k), d = Math.max(0, dist(q, f) - f.r), way = Math.max(0, dist(f, me) - T.nest.deliver);
      const pullers = w.queens.filter((o) => o.s === GRIP && o.food === f.n && o !== q);
      const foes = pullers.filter((o) => o.nest !== q.nest), mates = pullers.length - foes.length;
      const power = S * 1.25 * (1 + mates), rival = foes.reduce((s, o) => s + strength(o, f.k), 0);
      const spare = power - 0.6 * f.w, haul = spare > 0 ? (T.pull.top * spare) / (spare + 0.8 * f.w) : 0;
      if (!foes.length && haul < 0.35 && f.k !== CAKE) continue;
      let value = f.pts * (f.from === q.nest ? 1.6 : 1), time = d / v + way / Math.max(0.8, haul) + 1;
      if (foes.length) { value *= Math.max(0.55, power / (power + rival)) * K.brawl; time += 2.5; } // even a torn half is worth it
      if (f.k === CAKE) { value = Math.max(4, f.full * 0.16) * 1.3; time = d / v + 6; }
      const closer = w.queens.some((o) => o.nest !== q.nest && o.s === FREE && dist(o, f) + 2 < d);
      offer((value / time) * (closer ? 0.85 : 1), { id: 'f' + f.n, f: f.n });
    }
    const space = Math.ceil(count(q.ants) * T.crumbs.perAnt) - q.crumbs;
    if (space > 0) for (const c of w.crumbs) offer(1.6 / (dist(q, c) / v + 1.2), { id: 'c' + c.id, x: c.x, z: c.z });
    if (q.crumbs) offer(q.crumbs / (dist(q, me) / v + 2.5) * (space <= 0 ? 2 : 0.8), { id: 'home', x: me.x, z: me.z, home: true });
    if (room(q.ants) < limitOf(w, q)) for (const a of w.loose) if (a.until - w.t > dist(q, a) / v) offer(1.3 / (dist(q, a) / v + 0.8), { id: 'a' + a.id, x: a.x, z: a.z });
    for (const n of w.nests) {
      if (n.i === q.nest || n.pts < T.raid.from || n.raidAt > w.t) continue;
      const guard = Math.min(...w.queens.filter((o) => o.nest === n.i && o.s !== OUT).map((o) => dist(o, n)), 40);
      const sack = Math.min(T.raid.max, Math.max(T.raid.min, n.pts * T.raid.share * (n.crown ? T.raid.crown : 1))), d = dist(q, n);
      if (guard > 9) offer(1.1 * sack / (d / v + T.raid.dig + dist(n, me) / 2.6 + 3), { id: 'n' + n.i, n: n.i, x: n.x, z: n.z });
    }
    return best;
  }

  function think(w, q) {
    const m = mind(q), K = SKILL[q.bot] ?? SKILL[1];
    if (q.s === OUT || q.s === CHARGE || q.s === DIG) return { x: 0, z: 0 };
    if (q.s === GRIP) return pulling(w, q, m, K);
    if (m.was === GRIP) { m.next = w.t + K.react; m.goal = null; }
    m.was = q.s;
    if (w.t >= m.next) { m.next = w.t + K.every * between(w, 0.7, 1.3); m.goal = choose(w, q, m, K); fight(w, q, m, K); }
    const g = m.goal;
    if (!g) { m.idle += T.STEP; return go(w, q, m, T.mid.x, T.mid.z, 6); }
    if (g.f !== undefined) {
      const f = w.foods.find((x) => x.n === g.f);
      if (!f) { m.goal = null; return { x: 0, z: 0 }; }
      if (dist(q, f) - f.r < T.queen.reach * 0.8) { if (press(w, q, 'grab')) { m.was = GRIP; m.at = w.t; m.beat = -1; } return { x: 0, z: 0 }; }
      return go(w, q, m, f.x, f.z, 0);
    }
    if (g.n !== undefined && dist(q, g) < T.raid.near - 0.8) { press(w, q, 'grab'); return { x: 0, z: 0 }; }
    if (dist(q, g) < (g.home ? 4 : 0.6)) m.goal = null;
    return go(w, q, m, g.x, g.z, 0);
  }

  /** A rival in front, best with full jaws: run him over. */
  function fight(w, q, m, K) {
    if (q.cool > w.t || random(w) > K.fight) return;
    let best = null, top = 0.8;
    for (const o of w.queens) {
      if (o.nest === q.nest || o.s === OUT || o.safe > w.t) continue;
      const d = Math.hypot(o.sx - q.x, o.sz - q.z) - swarmRadius(count(o.ants)) * 0.5;
      if (d > 6.5 || d < 0.5) continue;
      const f = o.s === GRIP && w.foods.find((x) => x.n === o.food);
      const v = (f ? 1.2 + f.pts * 0.12 : 0.55) + (w.nests[o.nest].crown ? 0.45 : 0) + (count(q.ants) > count(o.ants) ? 0.2 : 0) - d * 0.05;
      if (v > top) { top = v; best = o; }
    }
    if (best) press(w, q, 'charge', { a: Math.atan2(best.sz - q.z, best.sx - q.x) + gauss(w) * K.fog * 0.5 });
  }

  function pulling(w, q, m, K) {
    m.was = GRIP;
    if (m.beat < 0) plan(w, q, m, K);
    else if (w.t >= m.at) { if (!m.skip) press(w, q, 'heave'); plan(w, q, m, K); }
    if (w.t >= m.next) {
      m.next = w.t + K.every;
      const f = w.foods.find((x) => x.n === q.food), foes = w.queens.filter((o) => o.s === GRIP && o.food === q.food && o.nest !== q.nest);
      if (f && foes.length && q.hold < 0.35 && Math.min(...foes.map((o) => o.hold)) > q.hold + 0.12 && random(w) < K.trick) press(w, q, 'drop');
      else if (f && !foes.length && w.t - q.at > 3 && Math.hypot(f.vx, f.vz) < 0.15 && f.k !== CAKE) press(w, q, 'drop'); // too heavy alone
    }
    return avoid(w, q, w.nests[q.nest]);
  }
  function plan(w, q, m, K) {
    const shift = ((q.food * 137) % 1100) / 1000, beat = Math.max(m.beat + 1, Math.floor((w.t + K.react * 0.4 + shift) / T.heave.beat) + 1);
    m.beat = beat;
    m.at = beat * T.heave.beat - shift + gauss(w) * K.sigma;
    m.skip = random(w) < K.miss;
  }
  function avoid(w, q, to) {
    const f = w.foods.find((x) => x.n === q.food), a = home(w, q);
    if (!f) return { x: Math.cos(a), z: Math.sin(a) };
    for (const o of w.obstacles) {
      const d = dist(o, f), ahead = Math.cos(Math.atan2(o.z - f.z, o.x - f.x) - a);
      if (d < o.r + f.r + 2 && ahead > 0.3) { const s = Math.sin(Math.atan2(o.z - f.z, o.x - f.x) - a) > 0 ? -1 : 1; return { x: Math.cos(a + s * 1.2), z: Math.sin(a + s * 1.2) }; }
    }
    return { x: Math.cos(a), z: Math.sin(a) };
  }
  function go(w, q, m, x, z, stop) {
    const dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz);
    if (d < stop || d < 0.05) return { x: 0, z: 0 };
    let a = Math.atan2(dz, dx);
    for (const o of w.obstacles) { // walk around what stands in the way
      const od = Math.hypot(o.x - q.x, o.z - q.z);
      if (od > d || od > o.r + 5) continue;
      const off = Math.atan2(o.z - q.z, o.x - q.x) - a, side = Math.sin(off) * od;
      if (Math.cos(off) > 0 && Math.abs(side) < o.r + 1) { a += (side > 0 ? -1 : 1) * Math.min(1.2, (o.r + 1.2 - Math.abs(side)) / Math.max(1, od - o.r)); break; }
    }
    return { x: Math.cos(a), z: Math.sin(a) };
  }
  return { think, forget: (i) => minds.delete(i), minds };
}
