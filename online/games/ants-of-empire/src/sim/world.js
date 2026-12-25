// The picnic war as plain data and pure functions. No DOM, no clock, no Math.random. Runs in Node, on the host and in tests.
// createWorld(...) -> w.   Every 1/30 s: stepWorld(w, stick, hooks).   Buttons: press(w, q, name, data).   w.events: what happened in this step.
import { T, FOOD, SACK, CAKE, FREE, GRIP, CHARGE, DIG, TUMBLE, OUT } from '../tune.js';
import { between, clamp, collide, count, dist, random, room, swarmRadius, turn } from './util.js';
import { buildArena } from './arena.js';
import { grab, heave, home, letGo, release, stepFood } from './pull.js';
import { charge, stepCharge, stepLoose, toss } from './charge.js';
import { supply } from './director.js';

const stats = () => ({ pts: 0, heaves: 0, perfect: 0, tug: 0, tugs: 0, won: 0, lost: 0, tricks: 0, charges: 0, struck: 0, tossed: 0, stolen: 0, rescued: 0, kos: 0, outs: 0, raids: 0, robbed: 0, crumbs: 0, big: 0 });

/** @param {{ seed?: number, nests?: number, queens: { nest: number, seat?: string, pick?: number, bot?: number }[], len?: number, crown?: number }} o */
export function createWorld({ seed = 1, nests = 4, queens, len = T.ROUND, crown = -1 }) {
  const arena = buildArena(nests);
  const w = {
    seed, rng: seed >>> 0, t: 0, len, over: false, extra: false, made: 0, stolen: 0, delivered: 0, radius: arena.radius, obstacles: arena.obstacles,
    nests: arena.nests.map((p, i) => ({ i, x: p.x, z: p.z, a: p.a, pts: 0, level: 0, egg: 0, crown: i === crown, raidAt: 0, guard: 0, offer: null, cards: [] })),
    queens: [], foods: [], loose: [], crumbs: [], drops: [], nextDrop: 0, nextCrumb: 0, acorns: 0, cake: false, events: [],
  };
  queens.forEach((q, i) => {
    const n = w.nests[q.nest], a = n.a + Math.PI + (i - q.nest) * 0.3, x = n.x + Math.cos(a) * T.queen.home, z = n.z + Math.sin(a) * T.queen.home;
    w.queens.push({
      i, nest: q.nest, seat: q.seat ?? null, pick: q.pick ?? 0, bot: q.bot ?? 1, x, z, vx: 0, vz: 0, yaw: a, sx: x, sz: z, s: FREE, until: 0, at: 0, food: -1, g: 0, dir: a, hold: 1, S: 0, against: 0,
      beat: -1, grade: 0, combo: 0, heaveAt: -9, cool: 0, safe: 0, fooled: 0, bite: 0, tossed: 0, hits: {}, ants: [T.swarm.start, 0, 0, 0, 0], crumbs: 0, calm: 0, stats: stats(),
    });
  });
  for (const n of w.nests) for (let k = 0; k < 3; k++) scatter(w, n);
  return w;
}
export const emit = (w, name, data) => w.events.push([name, data]);
export const limitOf = (w, q) => Math.min(T.swarm.most, T.swarm.limit[w.nests[q.nest].level] + (q.more ?? 0));
export const active = (w) => w.queens.filter((q) => q.s !== OUT);

// ---- things on the ground ----------------------------------------------------------------------------------------
export function addFood(w, k, x, z, { half = false, pts = FOOD[k].pts, w: heavy = FOOD[k].w, met = 0, from = -1 } = {}) {
  let n = 0;
  while (w.foods.some((f) => f.n === n)) n++;
  if (n > 23) return null;
  const f = { n, k, half, x, z, vx: 0, vz: 0, r: FOOD[k].r * (half ? 0.75 : 1), w: heavy * (half ? 0.5 : 1), pts, full: pts, met, from, tug: 0, born: w.t };
  collide(w, f, f.r);
  w.foods.push(f);
  return f;
}
export function removeFood(w, f) {
  for (const q of w.queens) if (q.food === f.n) release(w, q);
  w.foods.splice(w.foods.indexOf(f), 1);
}
export function addCrumb(w, x, z) {
  if (w.crumbs.length >= T.crumbs.max) return;
  const c = { id: (w.made = (w.made + 1) % 256), x, z, at: w.t };
  collide(w, c, 0.3);
  w.crumbs.push(c);
}
export const scatter = (w, n) => { const a = n.a + Math.PI + between(w, -1.1, 1.1), r = between(w, 6, 15); addCrumb(w, n.x + Math.cos(a) * r, n.z + Math.sin(a) * r); };

export function tumble(w, q, seconds, angle) {
  if (q.s === OUT) return;
  release(w, q);
  Object.assign(q, { s: TUMBLE, until: w.t + seconds, vx: Math.cos(angle) * 5, vz: Math.sin(angle) * 5 });
}

// ---- buttons: people and bots use the same -----------------------------------------------------------------------
export function press(w, q, name, d) {
  if (w.over || q.s === OUT || q.s === TUMBLE) return false;
  if (name === 'heave') return heave(w, q, d?.t);
  if (name === 'drop') return letGo(w, q);
  if (name === 'charge') return charge(w, q, d?.a);
  if (name === 'grab') {
    if (q.s !== FREE) return false;
    const f = grab(w, q, d?.extra ?? 0);
    if (f) return true;
    const n = w.nests.find((x) => x.i !== q.nest && dist(x, q) < T.raid.near && x.pts >= T.raid.from && x.raidAt <= w.t);
    if (!n) return false;
    Object.assign(q, { s: DIG, until: w.t + T.raid.dig, food: n.i });
    emit(w, 'dig', { q: q.i, n: n.i });
    return true;
  }
  return false;
}

// ---- one step ----------------------------------------------------------------------------------------------------
/** @param {(q) => {x:number, z:number}} stick wanted direction of a queen, length 0 to 1 */
export function stepWorld(w, stick, dt = T.STEP) {
  w.events = [];
  if (w.over) return;
  w.t += dt;
  supply(w);
  for (const q of w.queens) stepQueen(w, q, stick(q) ?? { x: 0, z: 0 }, dt);
  for (const f of [...w.foods]) if (w.foods.includes(f)) stepFood(w, f, dt);
  for (const q of w.queens) followSwarm(q, dt);
  stepLoose(w);
  deliver(w);
  stepNests(w, dt);
  crownLeader(w, dt);
  const late = w.t - w.len;
  if (late >= 0) {
    const cake = w.foods.find((f) => f.k === CAKE), close = cake && w.nests.some((n) => dist(n, cake) < 9) && w.queens.some((q) => q.food === cake.n && q.s === GRIP);
    if (!close || late > T.OVERTIME) { w.over = true; emit(w, 'over', {}); }
    else if (!w.extra) { w.extra = true; emit(w, 'overtime', {}); }
  }
}
export const speedOf = (q) => Math.max(T.queen.slowest, T.queen.speed - count(q.ants) * T.queen.perAnt) * (q.quick ?? 1);
/** Walking. The page of a player runs the same function for its own queen, so pressing the stick answers at once. */
export function walk(w, q, s, dt) {
  const l = Math.max(1, Math.hypot(s.x, s.z)), v = speedOf(q), ease = 1 - Math.exp(-T.queen.turn * dt);
  q.vx += ((s.x / l) * v - q.vx) * ease;
  q.vz += ((s.z / l) * v - q.vz) * ease;
  q.x += q.vx * dt;
  q.z += q.vz * dt;
  if (Math.hypot(s.x, s.z) > 0.15) q.yaw = turn(q.yaw, Math.atan2(s.z, s.x), 9 * dt);
  collide(w, q, T.queen.r);
}
function stepQueen(w, q, s, dt) {
  if (q.s === FREE) walk(w, q, s, dt);
  else if (q.s === GRIP) {
    // No stick: the ants know the way home.
    q.dir = Math.hypot(s.x, s.z) > 0.3 ? Math.atan2(s.z, s.x) : home(w, q);
  } else if (q.s === CHARGE && w.t < q.at) { // she rears up first, so the others can see it coming
    q.vx *= 0.7; q.vz *= 0.7;
    q.x += q.vx * dt; q.z += q.vz * dt;
    collide(w, q, T.queen.r);
  } else if (q.s === CHARGE) {
    q.x += Math.cos(q.dir) * T.charge.speed * dt;
    q.z += Math.sin(q.dir) * T.charge.speed * dt;
    stepCharge(w, q, dt);
    if (collide(w, q, T.queen.r) || w.t >= q.until) { if (q.s === CHARGE) q.s = FREE; q.vx = Math.cos(q.dir) * 4; q.vz = Math.sin(q.dir) * 4; }
  } else if (q.s === DIG) {
    const n = w.nests[q.food];
    if (Math.hypot(s.x, s.z) > 0.5 || !n) { q.s = FREE; q.food = -1; }
    else if (w.t >= q.until) {
      const f = robLarder(w, n, T.raid.share * (n.crown ? T.raid.crown : 1), T.raid.min, q.x, q.z);
      q.s = FREE; q.food = -1;
      if (f) {
        n.raidAt = w.t + T.raid.again; q.stats.raids++;
        q.x += 0.01; grab(w, q, 1);
        emit(w, 'raid', { q: q.i, n: n.i, p: f.pts });
      }
    }
  } else { // tumbling or out
    if (q.s === TUMBLE) { q.x += q.vx * dt; q.z += q.vz * dt; q.vx *= 0.9; q.vz *= 0.9; collide(w, q, T.queen.r); }
    if (w.t >= q.until) {
      if (q.s === OUT) {
        const n = w.nests[q.nest], a = n.a + Math.PI;
        Object.assign(q, { x: n.x + Math.cos(a) * 5, z: n.z + Math.sin(a) * 5, vx: 0, vz: 0, safe: w.t + T.queen.safe });
        while (count(q.ants) < 6) q.ants[0]++;
        q.sx = q.x; q.sz = q.z;
        emit(w, 'back', { q: q.i });
      }
      q.s = FREE;
    }
  }
  if (q.s !== OUT && q.s !== TUMBLE && q.crumbs < Math.ceil(count(q.ants) * T.crumbs.perAnt))
    for (let i = w.crumbs.length - 1; i >= 0; i--) {
      const c = w.crumbs[i];
      if (w.t - c.at < T.crumbs.spill || dist(q, c) > T.crumbs.near) continue;
      w.crumbs.splice(i, 1);
      q.crumbs++;
      emit(w, 'crumb', { q: q.i });
      break;
    }
}
/** The swarm is a disc that trails behind its queen, or crowds behind the food she pulls. */
export function followSwarm(q, dt) {
  const R = swarmRadius(count(q.ants)), ease = 1 - Math.exp(-(q.s === CHARGE ? 11 : 6) * dt);
  const side = q.s === GRIP ? q.g : q.yaw + Math.PI, far = q.s === GRIP ? R * 0.55 : 0.4 + R * 0.7;
  q.sx += (q.x + Math.cos(side) * far - q.sx) * ease;
  q.sz += (q.z + Math.sin(side) * far - q.sz) * ease;
}

function deliver(w) {
  for (const f of [...w.foods]) {
    const q = w.queens.find((x) => x.s === GRIP && x.food === f.n && dist(w.nests[x.nest], f) < T.nest.deliver);
    if (!q) continue;
    q.stats.big += f.pts >= 4 ? 1 : 0;
    score(w, q, Math.max(1, Math.round(f.pts)), f);
    removeFood(w, f);
  }
  for (const q of w.queens)
    if (q.crumbs && q.s !== OUT && dist(w.nests[q.nest], q) < T.nest.deliver + 1) { q.stats.crumbs += q.crumbs; score(w, q, q.crumbs, null); q.crumbs = 0; }
}
function score(w, q, pts, f) {
  const n = w.nests[q.nest];
  n.pts += pts;
  n.egg += pts * T.swarm.perPoint;
  w.delivered += pts;
  q.stats.pts += pts;
  emit(w, 'deliver', { q: q.i, p: pts, k: f ? f.k : -1, x: f?.x ?? q.x, z: f?.z ?? q.z, met: f?.met ?? 0, from: f?.from ?? -1 });
  while (n.level < 3 && n.pts >= T.levels[n.level]) { n.level++; emit(w, 'level', { n: n.i, l: n.level }); w.onLevel?.(w, n, q); }
}
function stepNests(w, dt) {
  for (const n of w.nests) {
    const own = w.queens.filter((q) => q.nest === n.i);
    if (!own.length) continue;
    const least = own.reduce((a, b) => (count(b.ants) < count(a.ants) ? b : a));
    n.egg += dt / (count(least.ants) < T.swarm.low ? T.swarm.eggLow : T.swarm.egg);
    if (n.egg >= 1) {
      if (room(least.ants) < limitOf(w, least) && least.s !== OUT) { least.ants[0]++; n.egg--; }
      else n.egg = Math.min(n.egg, 1);
    }
    n.guard -= dt;
    if (n.guard <= 0) {
      const thief = w.queens.find((q) => q.nest !== n.i && q.s !== OUT && Math.hypot(q.x - n.x, q.z - n.z) < T.nest.guard);
      if (thief && w.t > 5) { toss(w, thief, thief.ants[0] ? 0 : 1, Math.atan2(thief.z - n.z, thief.x - n.x), null); n.guard = T.nest.guardEvery; }
    }
  }
}

/** The crown follows the leader, a moment late so that it does not flicker. */
function crownLeader(w, dt) {
  const top = ranking(w)[0], old = w.nests.find((n) => n.crown);
  if (!top || top.crown || top.pts < T.crown.from || (old && old.pts >= top.pts)) { w.claim = 0; return; }
  w.claim = (w.claim ?? 0) + dt;
  if (w.claim < T.crown.after) return;
  if (old) old.crown = false;
  top.crown = true;
  w.claim = 0;
  emit(w, 'crown', { n: top.i, o: old?.i ?? -1 });
}
/** Points leave a larder in a sack that anybody can carry home. */
export function robLarder(w, n, share, min, x, z) {
  const pts = Math.min(n.pts, clamp(Math.round(n.pts * share), min, T.raid.max)), f = pts > 0 ? addFood(w, SACK, x, z, { pts, from: n.i }) : null;
  if (!f) return null;
  n.pts -= pts;
  w.stolenPts = (w.stolenPts ?? 0) + pts;
  for (const o of w.queens) if (o.nest === n.i) o.stats.robbed += pts;
  return f;
}

/** Best first. In a tie the nest with more ants is ahead. */
export const ranking = (w) => [...w.nests].filter((n) => w.queens.some((q) => q.nest === n.i)).sort((a, b) => b.pts - a.pts || b.level - a.level || a.i - b.i);
