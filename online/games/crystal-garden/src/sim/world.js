// The garden: gloves, jugs, pots, the bell, dusk, the card. No DOM, no three.js, seeded random, fixed step.
// `w` is plain JSON except rng, r and events: save.js can put it into a checkpoint and take it out again.
//
// People and bots use the same two calls:   control(w, hand, x, z, closed)   and   tap(w, hand, x, z)
// Closed fingers take the first jug they reach and keep it. Open fingers let go: standing still puts it down, moving throws it.
// A tap is a slap: the glove jumps at the rival nearest to the tapped point.
import { createRng } from '../../../../shared/rng.js';
import { RULES, LAYOUTS, dayLength, jugsFor } from '../rules.js';
import { DROPS } from '../data/seeds.js';
import { GEMS } from '../data/gems.js';
import { TWISTS } from '../data/twists.js';
import { result, helps, wish, goals, gild, rare, pointsOf, GOLD } from './outcome.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** hands: [{ pot, bot: null | 'easy' | 'normal' | 'hard' }]. Their place in the list is their number for the whole match. */
export function createWorld({ seed = 1, pots = 4, hands = [], seasons = 3, twist = -1, time = 0 }) {
  const layout = LAYOUTS[pots];
  const w = {
    seed, time, seasons, season: 0, day: 0, phase: 'day', bellAt: 0, until: 0,
    twist, used: [], cards: null, dusk: null, spin: 0, gustAt: 0, nextJug: 0, spout: 0,
    pots: [], hands: [], jugs: [], spawn: [], bag: [], events: [], rng: createRng(seed), r: rulesFor(twist), size: layout.size, springs: layout.springs,
  };
  for (let i = 0; i < pots; i++) w.pots.push({ i, x: 0, z: 0, seed: 0, beads: [], wish: -1, shelf: [], score: 0 });
  for (const h of hands) addHand(w, h);
  startSeason(w, twist);
  return w;
}
export const rulesFor = (twist) => ({ ...RULES, ...(TWISTS[twist]?.rules ?? {}) });
export const flagOf = (w) => TWISTS[w.twist]?.flag ?? null;
const STATS = ['slap', 'hit', 'tug', 'steal', 'help', 'poison', 'gift', 'gold', 'lost', 'bonk', 'stones', 'best'];
export function addHand(w, { pot, bot = null }) {
  const p = w.pots[pot], h = {
    i: w.hands.length, pot, bot, out: false, x: p.x * 0.75, z: p.z * 0.75, vx: 0, vz: 0, tx: p.x * 0.75, tz: p.z * 0.75, closed: false, armed: false,
    jug: -1, gripAt: -1e9, numb: 0, safe: 0, cool: 0, lunge: null, n: Object.fromEntries(STATS.map((k) => [k, 0])), brain: null,
  };
  w.hands.push(h);
  return h;
}
/** Somebody left for good and nobody takes over: the glove disappears. */
export function removeHand(w, h) { drop(w, h); h.out = true; }
export const emit = (w, name, data = {}) => w.events.push([name, data]);

// ---- time ----------------------------------------------------------------------------------------------------

function newSeed(w, p) {
  if (!w.bag.length) w.bag = w.rng.shuffle([0, 1, 2, 3, 4, 5]); // six different seeds before one comes twice
  p.seed = w.bag.pop();
  p.beads = [];
  p.wish = wish(p.seed, p.beads)?.kind ?? -1;
}
function startSeason(w, twist) {
  w.twist = twist;
  w.r = rulesFor(twist);
  if (twist >= 0) w.used.push(twist);
  w.day = 0;
  w.spin = 0;
  w.jugs = [];
  w.cards = w.dusk = null;
  placePots(w);
  for (const p of w.pots) newSeed(w, p);
  for (const h of w.hands) h.jug = -1;
  emit(w, 'season', { season: w.season, twist });
  startDay(w);
}
function startDay(w) {
  const r = w.r, long = dayLength(w.day, r) * 1000;
  w.phase = 'day';
  w.bellAt = w.time + long;
  w.gustAt = w.time + 1800;
  w.spawn = [];
  // Every pot finds at least one drop it needs in the wave. The rest is chance.
  const list = [];
  for (const p of w.rng.shuffle(w.pots)) { const g = goals(p.seed, p.beads)[0]; if (g) list.push(w.rng.pick(g.missing)); }
  const want = jugsFor(w.pots.length, r);
  while (list.length < want) list.push(w.rng.weighted(DROPS.map((d, i) => [i, d.weight])));
  w.rng.shuffle(list.slice(0, want)).forEach((kind, k) => w.spawn.push([w.time + 120 + k * 90, kind]));
  for (let k = 0; k < r.GOLDS; k++) w.spawn.push([w.time + ((r.GOLD_BEAT + (k - (r.GOLDS - 1) / 2) * 3) / r.BEATS) * long, GOLD]);
  w.spawn.sort((a, b) => a[0] - b[0]);
  emit(w, 'day', { season: w.season, day: w.day });
}
function spawnJug(w, kind) {
  const [sx, sz] = w.springs[w.spout++ % w.springs.length], a = w.rng() * TAU, v = kind === GOLD ? w.rng.range(1.5, 4) : w.rng.range(4.2, 7.2);
  const j = { id: (w.nextJug = (w.nextJug + 1) % 64), kind, x: sx, z: sz, vx: Math.cos(a) * v, vz: Math.sin(a) * v, by: [], slip: 0, last: -1, born: w.time, fly: -1, seen: kind === GOLD || flagOf(w) !== 'blind' };
  w.jugs.push(j);
  if (kind === GOLD) emit(w, 'gold', { jug: j.id });
  return j;
}
/** Pots at home, or on their round trip. Jugs standing in a ring travel along. */
function placePots(w) {
  const { pots, size } = LAYOUTS[w.pots.length];
  for (const p of w.pots) {
    let [x, z] = pots[p.i];
    if (w.r.WANDER) {
      const a = Math.atan2(z / size[1], x / size[0]) + w.spin;
      x = Math.cos(a) * 0.36 * size[0];
      z = Math.sin(a) * 0.36 * size[1];
    }
    const dx = x - p.x, dz = z - p.z;
    if ((dx || dz) && w.phase === 'day') for (const j of w.jugs) if (!j.by.length && dist(j, p) <= w.r.RING) { j.x += dx; j.z += dz; }
    p.x = x;
    p.z = z;
  }
}

/** One fixed step. think(w, hand) gives a bot's wishes { x, z, grip, slap?: [x, z] }, the same a person sends. */
export function stepWorld(w, dt, think) {
  w.time += dt * 1000;
  if (w.phase === 'over') return;
  if (w.phase !== 'day' && w.time >= w.until) next(w);
  if (w.phase === 'day') {
    while (w.spawn.length && w.spawn[0][0] <= w.time) spawnJug(w, w.spawn.shift()[1]);
    if (w.r.WANDER) { w.spin += (w.r.WANDER * TAU * dt) / 60; placePots(w); }
    if (flagOf(w) === 'gale' && w.time >= w.gustAt) gust(w);
  } else if (w.phase === 'card') cardStep(w);
  if (think) for (const h of w.hands) if (h.bot && !h.out) { const it = think(w, h); control(w, h, it.x, it.z, it.grip); if (it.slap) tap(w, h, it.slap[0], it.slap[1]); }
  for (const h of w.hands) if (!h.out) { reach(w, h); moveHand(w, h, dt); }
  moveJugs(w, dt);
  if (w.phase === 'day' && w.time >= w.bellAt) ring(w);
}
function next(w) {
  if (w.phase === 'bell') {
    if (++w.day < w.r.DAYS) return startDay(w);
    const f = w.r.SEASON[Math.min(2, w.season + (3 - w.seasons))];
    w.dusk = w.pots.flatMap((p) => p.shelf.filter((s) => s[3] === w.season && GEMS[s[0]].glows).map((s) => [p.i, s[0], s[1], (rare(s[0], s[1]) ? RULES.RARE : RULES.GLOW) * f]));
    for (const p of w.pots) for (const s of p.shelf) if (s[3] === w.season && rare(s[0], s[1]) && !GEMS[s[0]].glows) w.dusk.push([p.i, s[0], s[1], RULES.RARE * f]);
    w.phase = 'dusk';
    w.until = w.time + Math.min(10, 4 + w.dusk.length * 0.7) * 1000;
    w.jugs = [];
    emit(w, 'dusk', { season: w.season, rows: w.dusk });
  } else if (w.phase === 'dusk') {
    for (const [pot, , , points] of w.dusk) scoreOf(w, w.pots[pot]).score += points;
    if (++w.season >= w.seasons) { w.phase = 'over'; w.season = w.seasons - 1; return emit(w, 'over'); }
    const free = TWISTS.map((_, i) => i).filter((i) => !w.used.includes(i)), low = [...w.pots].sort((a, b) => a.score - b.score || a.i - b.i)[0];
    w.cards = { pot: low.i, list: w.rng.shuffle(free).slice(0, 3), pick: -1, by: -1, at: w.time + w.rng.range(2000, 3500) };
    w.phase = 'card';
    w.until = w.time + w.r.CARD * 1000;
    emit(w, 'card', { pot: low.i });
  } else if (w.phase === 'card') {
    if (w.cards.pick < 0) w.cards.pick = w.rng.int(0, 2);
    startSeason(w, w.cards.list[w.cards.pick]);
  }
}
/** The hands of the last pot choose. Bots only when no person is among them. Returns false when it is not theirs to choose. */
export function pickCard(w, h, k) {
  if (w.phase !== 'card' || w.cards.pick >= 0 || h.pot !== w.cards.pot || !(k in w.cards.list)) return false;
  w.cards.pick = k;
  w.cards.by = h.i;
  w.until = Math.min(w.until, w.time + w.r.CARD_AFTER * 1000);
  emit(w, 'picked', { twist: w.cards.list[k], by: h.i });
  return true;
}
function cardStep(w) {
  const crew = w.hands.filter((h) => !h.out && h.pot === w.cards.pot);
  if (w.cards.pick < 0 && w.time > w.cards.at && crew.length && crew.every((h) => h.bot)) pickCard(w, crew[0], w.rng.int(0, 2));
}
function gust(w) {
  w.gustAt = w.time + 2300;
  const a = (((w.day * 3 + w.season) % 8) / 8) * TAU;
  for (const j of w.jugs) if (!j.by.length) { j.vx += Math.cos(a) * 5.4; j.vz += Math.sin(a) * 5.4; }
  emit(w, 'gust', { a });
}

// ---- hands ---------------------------------------------------------------------------------------------------

export const jugOf = (w, h) => (h.jug < 0 ? null : (w.jugs.find((j) => j.id === h.jug) ?? null));
/** Which pot pays this hand. Only different from its own with the twist Good Neighbours. */
export const careOf = (w, pot) => w.pots[flagOf(w) === 'neighbours' ? (pot + w.pots.length - 1) % w.pots.length : pot];
/** Which pot's account gets the points of this pot */
export const scoreOf = (w, p) => w.pots[flagOf(w) === 'neighbours' ? (p.i + 1) % w.pots.length : p.i];
/** Jugs that would pour into this pot if the bell rang now, nearest first. */
export function inRing(w, p, all = false) {
  const list = w.jugs.filter((j) => dist(j, p) <= w.r.RING).sort((a, b) => dist(a, p) - dist(b, p));
  return all ? list : list.slice(0, w.r.DRINKS);
}

export function control(w, h, x, z, closed) {
  h.tx = clamp(x, -w.size[0] / 2, w.size[0] / 2);
  h.tz = clamp(z, -w.size[1] / 2, w.size[1] / 2);
  closed = !!closed;
  if (closed && !h.closed) h.armed = true; // a fresh press. After a slap or a slip the player has to press again
  if (!closed && h.closed) { h.armed = false; release(w, h); }
  h.closed = closed;
}
function reach(w, h) {
  if (h.armed && h.jug < 0 && !h.lunge && grip(w, h)) h.armed = false;
  else if (h.jug >= 0 && w.r.HOLD && w.time > h.gripAt + w.r.HOLD * 1000) { const j = drop(w, h, 0.4); h.n.lost++; emit(w, 'slip', { jug: j?.id ?? -1, by: h.i, to: -1 }); }
}
function grip(w, h) {
  const r = w.r;
  if (w.phase !== 'day' || w.time < h.numb || w.time < h.gripAt + r.REGRIP * 1000) return null;
  let best = null, d = r.REACH;
  for (const j of w.jugs) {
    if (j.by.length >= r.HANDS || (j.by.length && w.hands[j.by[0]].pot === h.pot)) continue;
    const e = dist(j, h) + (j.by.length ? 0.15 : 0); // a free jug wins a tie
    if (e < d) { d = e; best = j; }
  }
  if (!best) return null;
  h.jug = best.id;
  h.gripAt = w.time;
  best.seen = true;
  if (best.by.length) {
    best.slip = w.time + r.SLIP * 1000;
    emit(w, 'tug', { jug: best.id, by: h.i, from: best.by[0] });
  } else {
    const p = w.pots.find((q) => dist(q, best) <= r.RING), stolen = !!p && p !== careOf(w, h.pot) && helps(p.seed, p.beads, best.kind) > 0;
    if (stolen) h.n.steal++;
    if (best.kind === GOLD) h.n.gold++;
    emit(w, 'grab', { jug: best.id, by: h.i, from: best.last, ring: p ? p.i : -1, stolen });
  }
  best.by.push(h.i);
  best.last = h.i;
  return best;
}
/** The jug leaves this hand and stays where it is, or hops away at `hop` times its slap speed. */
function drop(w, h, hop = 0, a = w.rng() * TAU) {
  const j = jugOf(w, h);
  h.jug = -1;
  h.armed = false;
  if (!j) return null;
  h.gripAt = w.time;
  j.by = j.by.filter((i) => i !== h.i);
  j.slip = 0;
  if (!j.by.length) { j.vx = Math.cos(a) * w.r.HOP * hop; j.vz = Math.sin(a) * w.r.HOP * hop; }
  return j;
}
function release(w, h) {
  const r = w.r, vx = h.vx, vz = h.vz, j = drop(w, h);
  if (!j || j.by.length) return;
  const v = Math.hypot(vx, vz), thrown = v > r.STILL, k = thrown ? Math.min(r.THROW, r.THROW_MAX / v) : 0.15;
  j.vx = vx * k;
  j.vz = vz * k;
  j.fly = thrown ? h.i : -1;
  emit(w, thrown ? 'throw' : 'drop', { jug: j.id, by: h.i });
}
/** Slap at a point. The glove jumps at the nearest rival there, so 100 ms of delay do not matter. */
export function tap(w, h, x, z) {
  if (w.phase !== 'day' || h.jug >= 0 || h.lunge || w.time < h.numb || w.time < h.cool) return false;
  let best = null, d = 1.5;
  for (const v of w.hands) {
    if (v === h || v.out || v.pot === h.pot || w.time < v.safe || dist(v, h) > w.r.LUNGE) continue;
    const e = Math.hypot(v.x - x, v.z - z);
    if (e < d) { d = e; best = v; }
  }
  h.lunge = { to: best ? best.i : -1, until: w.time + (best ? w.r.LUNGE_TIME : 0.12) * 1000 };
  h.cool = w.time + (best ? w.r.SLAP_COOL : w.r.MISS_COOL) * 1000;
  return true;
}
function land(w, h, v) {
  const a = dist(h, v) > 0.05 ? Math.atan2(v.z - h.z, v.x - h.x) : w.rng() * TAU, j = drop(w, v, 1, a + w.rng.range(-0.7, 0.7));
  h.lunge = null;
  h.vx *= 0.2;
  h.vz *= 0.2;
  v.numb = w.time + w.r.NUMB * 1000;
  v.safe = w.time + w.r.SAFE * 1000;
  v.lunge = null;
  v.vx = Math.cos(a) * 9;
  v.vz = Math.sin(a) * 9;
  h.n.slap++;
  v.n.hit++;
  if (j) v.n.lost++;
  emit(w, 'slap', { by: h.i, to: v.i, jug: j ? j.id : -1 });
}

/** Also runs on the player's own page, so the glove follows the finger at once. */
export function moveHand(w, h, dt) {
  const r = w.r;
  if (h.lunge) {
    const v = w.hands[h.lunge.to];
    if (w.time > h.lunge.until) { h.lunge = null; emit(w, 'miss', { by: h.i }); }
    else if (v) {
      const d = dist(h, v);
      if (d <= r.HIT) return land(w, h, v);
      h.vx = ((v.x - h.x) / d) * r.LUNGE_SPEED;
      h.vz = ((v.z - h.z) / d) * r.LUNGE_SPEED;
      h.x += h.vx * Math.min(dt, d / r.LUNGE_SPEED);
      h.z += h.vz * Math.min(dt, d / r.LUNGE_SPEED);
      return;
    }
  }
  const j = jugOf(w, h), tug = j && j.by.length > 1, numb = w.time < h.numb;
  steer(h, dt, numb ? 2 : tug ? r.PULL : j ? r.CARRY : r.FREE, numb);
  if (tug) return; // moveJugs moves both gloves together
  h.x = clamp(h.x + h.vx * dt, -w.size[0] / 2, w.size[0] / 2);
  h.z = clamp(h.z + h.vz * dt, -w.size[1] / 2, w.size[1] / 2);
}
/** Speed of a glove on its way to (tx, tz). Pure: the client predicts with the same function. */
export function steer(h, dt, top, numb = false) {
  const dx = h.tx - h.x, dz = h.tz - h.z, d = Math.hypot(dx, dz) || 1, v = Math.min(top, d * 14), k = 1 - Math.exp(-(numb ? 5 : 22) * dt);
  h.vx += ((dx / d) * v - h.vx) * k;
  h.vz += ((dz / d) * v - h.vz) * k;
}

// ---- jugs ----------------------------------------------------------------------------------------------------

function moveJugs(w, dt) {
  const r = w.r, X = w.size[0] / 2 - r.JUG, Z = w.size[1] / 2 - r.JUG;
  for (const j of w.jugs) {
    if (j.by.length > 1) tugStep(w, j, dt, X, Z);
    else if (j.by.length) {
      const h = w.hands[j.by[0]];
      j.x = clamp(h.x, -X, X);
      j.z = clamp(h.z, -Z, Z);
      j.vx = j.vz = 0;
    } else {
      const v = Math.hypot(j.vx, j.vz);
      if (v > 0) {
        const s = Math.max(0, v - r.FRICTION * dt) / v;
        j.vx *= s;
        j.vz *= s;
        j.x += j.vx * dt;
        j.z += j.vz * dt;
        if (v > r.BONK && j.fly >= 0) bonk(w, j);
        else if (v <= r.BONK) j.fly = -1;
      }
      if (Math.abs(j.x) > X) { j.x = clamp(j.x, -X, X); j.vx *= -r.BOUNCE; }
      if (Math.abs(j.z) > Z) { j.z = clamp(j.z, -Z, Z); j.vz *= -r.BOUNCE; }
      for (const p of w.pots) push(j, p.x, p.z, r.POT + r.JUG, r.BOUNCE);
    }
  }
  // Jugs knock each other. A good throw bowls one out of a ring.
  for (let a = 0; a < w.jugs.length; a++)
    for (let b = a + 1; b < w.jugs.length; b++) {
      const p = w.jugs[a], q = w.jugs[b];
      if (p.by.length || q.by.length) continue;
      const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), gap = r.JUG * 2 - d;
      if (gap <= 0) continue;
      const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0;
      p.x -= (nx * gap) / 2; p.z -= (nz * gap) / 2; q.x += (nx * gap) / 2; q.z += (nz * gap) / 2;
      const rel = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz;
      if (rel > 0) {
        const s = rel * (0.5 + r.BOUNCE / 2);
        p.vx -= nx * s; p.vz -= nz * s; q.vx += nx * s; q.vz += nz * s;
      }
    }
}
/** Two gloves on one jug: it goes where the sum of both pulls goes, and the older grip slips in the end. */
function tugStep(w, j, dt, X, Z) {
  const [a, b] = j.by.map((i) => w.hands[i]);
  j.x = clamp(j.x + ((a.vx + b.vx) / 2) * dt, -X, X);
  j.z = clamp(j.z + ((a.vz + b.vz) / 2) * dt, -Z, Z);
  for (const h of [a, b]) {
    const l = Math.hypot(h.tx - j.x, h.tz - j.z) || 1, r = Math.min(0.38, l), k = Math.min(1, dt * 16);
    h.x += (j.x + ((h.tx - j.x) / l) * r - h.x) * k;
    h.z += (j.z + ((h.tz - j.z) / l) * r - h.z) * k;
  }
  if (w.time < j.slip) return;
  drop(w, a);
  a.numb = w.time + 250;
  a.n.lost++;
  b.n.tug++;
  b.gripAt = w.time;
  emit(w, 'slip', { jug: j.id, by: a.i, to: b.i });
}
function bonk(w, j) {
  const by = w.hands[j.fly];
  for (const v of w.hands) {
    if (v.out || v.pot === by.pot || w.time < v.safe || dist(v, j) > 0.55) continue;
    const mine = drop(w, v, 0.6, Math.atan2(j.vz, j.vx) + w.rng.range(-0.8, 0.8));
    if (mine) v.n.lost++;
    v.numb = w.time + w.r.BONK_NUMB * 1000;
    v.safe = w.time + w.r.SAFE * 1000;
    v.vx = j.vx * 0.8;
    v.vz = j.vz * 0.8;
    j.vx *= -0.25;
    j.vz *= -0.25;
    j.fly = -1;
    by.n.bonk++;
    return emit(w, 'bonk', { jug: j.id, by: by.i, to: v.i });
  }
}
function push(j, x, z, r, bounce) {
  const dx = j.x - x, dz = j.z - z, d = Math.hypot(dx, dz);
  if (d >= r) return;
  const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0;
  j.x = x + nx * r;
  j.z = z + nz * r;
  const v = j.vx * nx + j.vz * nz;
  if (v < 0) { j.vx -= nx * v * (1 + bounce); j.vz -= nz * v * (1 + bounce); }
}

// ---- the bell ------------------------------------------------------------------------------------------------

/** The one rule: every jug standing in a ring pours in, nearest first, three at most. A finished stone leaves the rest standing. Everything else dries up. */
function ring(w) {
  const rows = [], upside = flagOf(w) === 'upside', f = w.r.SEASON[Math.min(2, w.season + (3 - w.seasons))];
  for (const p of w.pots) {
    const row = { pot: p.i, jugs: [], beads: [], gem: null };
    for (const j of inRing(w, p)) {
      const better = helps(p.seed, p.beads, j.kind, upside), h = w.hands[j.last];
      p.beads.push(j.kind === GOLD ? gild(p.seed, p.beads, p.wish) : j.kind);
      row.jugs.push([j.id, j.last, better]);
      if (h) h.n[careOf(w, h.pot) === p ? 'help' : better > 0 ? 'gift' : 'poison'] += better === 0 ? 0 : careOf(w, h.pot) === p && better < 0 ? 0 : 1;
      const r = result(p.seed, p.beads);
      if (!r) continue;
      const points = pointsOf(r.kind, r.type, r.points, upside) * f, id = Math.floor(w.rng() * 2 ** 31), to = scoreOf(w, p);
      to.score += points;
      row.gem = [r.kind, id, r.type, points, to.i];
      p.shelf.push([r.kind, id, points, w.season]);
      for (const x of w.hands) if (x.pot === to.i) { x.n.stones++; x.n.best = Math.max(x.n.best, points); }
      break;
    }
    row.beads = p.beads.slice();
    if (row.gem) newSeed(w, p);
    else p.wish = wish(p.seed, p.beads, p.wish)?.kind ?? -1;
    if (row.jugs.length) rows.push(row);
  }
  for (const h of w.hands) { h.jug = -1; h.armed = false; h.lunge = null; }
  emit(w, 'bell', { season: w.season, day: w.day, pots: rows, dry: w.jugs.length });
  w.jugs = [];
  w.spawn = [];
  w.phase = 'bell';
  w.until = w.time + w.r.FREEZE * 1000;
}
