// The tug: many swarms on one piece of food. Force moves it, grip decides who loses it.
import { T, FOOD, ANT, GRIP, TUMBLE, FREE, CAKE, SACK, SLICE } from '../tune.js';
import { TAU, clamp, collide, delta, dist, turn } from './util.js';
import { addFood, emit, tumble, removeFood } from './world.js';
import { toss } from './charge.js';

// ---- the ring ------------------------------------------------------------------------------------------------
const shift = (n) => ((n * 137) % 1100) / 1000;
/** 0 to 1: how far the ring of food n has closed at host time t (seconds). 1 and 0 are the moment to press. */
export const ring = (n, t) => { const p = (t + shift(n)) / T.heave.beat; return p - Math.floor(p); };
/** Which beat a press at time t belongs to, and how good it is: 1 late, 2 good, 3 perfect. */
export function judge(n, t) {
  const p = (t + shift(n)) / T.heave.beat, beat = Math.round(p), off = Math.abs(p - beat) * T.heave.beat;
  return { beat, off, grade: off <= T.heave.perfect ? 3 : off <= T.heave.good ? 2 : 1 };
}
/** A queen shouts HEAVE. One press counts per beat, so hammering the button is always "late". */
export function heave(w, q, t = w.t) {
  if (q.s !== GRIP) return 0;
  const f = w.foods.find((x) => x.n === q.food), hit = judge(q.food, t);
  if (!f || q.beat === hit.beat) return 0;
  // Rhythm: good heaves on neighbouring beats build a combo, a miss or a sloppy one ends it.
  q.combo = hit.grade > 1 ? (hit.beat === q.beat + 1 ? Math.min(T.heave.most, q.combo + 1) : 1) : 0;
  q.beat = hit.beat;
  q.grade = hit.grade;
  q.heaveAt = w.t;
  q.stats.heaves++;
  if (hit.grade === 3) q.stats.perfect++;
  emit(w, 'heave', { q: q.i, g: hit.grade, c: q.combo });
  return hit.grade;
}
/** Force factor of a queen right now. */
function factor(w, q, mates) {
  if (w.t - q.heaveAt >= T.heave.hold) return 1;
  const together = mates.filter((m) => m !== q && w.t - m.heaveAt < T.heave.hold && Math.cos(m.dir - q.dir) > 0.5).length;
  return T.heave.factor[q.grade] * (1 + T.heave.ally * together + T.heave.combo * Math.max(0, q.combo - 1));
}
/** Pulling strength of a swarm on this food: the strongest ants find a place first. */
export function strength(q, kind) {
  let left = FOOD[kind].max, s = 2;
  for (const k of [4, 3, 0, 1, 2]) { const n = Math.min(left, q.ants[k]); s += n * ANT[k].pull; left -= n; }
  return s * (q.pull ?? 1);
}

// ---- one step of one food --------------------------------------------------------------------------------------
export function stepFood(w, f, dt) {
  const team = w.queens.filter((q) => q.s === GRIP && q.food === f.n);
  if (!team.length) { f.vx *= 0.8; f.vz *= 0.8; f.tug = 0; return; }
  let fx = 0, fz = 0;
  for (const q of team) {
    q.S = strength(q, f.k) * Math.min(1, 0.35 + (w.t - q.at) / T.pull.ramp) * factor(w, q, team);
    fx += Math.cos(q.dir) * q.S;
    fz += Math.sin(q.dir) * q.S;
  }
  // Movement: what is left after friction, slower for heavy things.
  const force = Math.hypot(fx, fz), spare = force - T.pull.friction * f.w;
  const speed = spare > 0 ? (T.pull.top * spare) / (spare + T.pull.drag * f.w) : 0, ease = 1 - Math.exp(-9 * dt);
  f.vx += ((force ? fx / force : 0) * speed - f.vx) * ease;
  f.vz += ((force ? fz / force : 0) * speed - f.vz) * ease;
  f.x += f.vx * dt;
  f.z += f.vz * dt;
  collide(w, f, f.r * 0.8);
  // Grip: everybody loses it against the force that pulls the other way, and gains it back when nobody does.
  let fight = 0;
  for (const q of team) {
    let against = 0, along = 0;
    for (const o of team) { const c = Math.cos(o.dir - q.dir); if (c < 0) against -= c * o.S; else along += c * o.S; }
    q.against = against;
    if (against > 0.15 * q.S) {
      fight++;
      q.hold -= 2 * T.tug.rate * ((against * against) / (against * against + along * along)) * dt;
    } else q.hold = Math.min(1, q.hold + T.tug.regain * dt);
  }
  if (fight > 1) {
    if (!f.tug) { f.tug = w.t; emit(w, 'tug', { f: f.n }); for (const q of team) q.stats.tugs++; }
    if (f.k !== CAKE && f.k !== SACK) f.pts = Math.min(f.full * T.tug.potMax, f.pts + f.full * T.tug.pot * dt); // the longer the fight, the juicier
    for (const q of team) { f.met |= 1 << q.nest; q.stats.tug += dt; q.calm = w.t; }
  } else if (f.tug && w.t - f.tug > 0.5) f.tug = 0;
  for (const q of team) {
    q.g = turn(q.g, q.dir, T.pull.swing * dt);
    q.x = f.x + Math.cos(q.g) * (f.r + 0.5);
    q.z = f.z + Math.sin(q.g) * (f.r + 0.5);
    q.yaw = q.g + Math.PI; // they walk backwards and look at the food
  }
  const weak = team.filter((q) => q.hold <= 0);
  if (weak.length) slip(w, f, team, weak);
}

/** Somebody has no grip left. Dead even: it tears. Otherwise the loser tumbles and the others keep it. */
function slip(w, f, team, weak) {
  const loser = weak.reduce((a, b) => (b.hold < a.hold ? b : a));
  if (f.k === CAKE) { // nobody leaves the cake with empty jaws
    const pts = Math.max(2, Math.round(f.full * T.cake.slice));
    if (f.pts > pts) {
      f.pts -= pts;
      f.w *= 1 - T.cake.slice;
      const s = addFood(w, SLICE, f.x + Math.cos(loser.g) * (f.r + 2.4), f.z + Math.sin(loser.g) * (f.r + 2.4), { pts, met: f.met });
      emit(w, 'slice', { q: loser.i, f: f.n, n: s?.n ?? -1 });
    }
    release(w, loser);
    return tumble(w, loser, T.tug.slip * 0.6, loser.g);
  }
  const rival = team.filter((q) => q !== loser && Math.cos(q.dir - loser.dir) < 0.2).sort((a, b) => a.hold - b.hold)[0];
  if (rival && rival.hold < T.tug.even && FOOD[f.k].split && !f.half) {
    const a = loser.g, pts = f.pts / 2;
    removeFood(w, f);
    emit(w, 'tear', { x: f.x, z: f.z, k: f.k, a: loser.i, b: rival.i });
    for (const [q, g] of [[loser, a], [rival, a + Math.PI]]) {
      const h = addFood(w, f.k, f.x + Math.cos(g) * f.r * 0.9, f.z + Math.sin(g) * f.r * 0.9, { half: true, pts, met: f.met });
      tumble(w, q, T.tug.slip * 0.7, g);
      if (h) h.keep = { q: q.i, until: w.t + 1.4 }; // your half waits for you
    }
    for (const q of team) if (q !== loser && q !== rival) release(w, q);
    return;
  }
  release(w, loser);
  tumble(w, loser, T.tug.slip, loser.g);
  const winners = team.filter((q) => q !== loser);
  for (const q of winners) { q.hold = Math.min(1, q.hold + T.tug.won); q.stats.won++; }
  // Some of her ants lose their footing and fly towards whoever pulled them over.
  for (let i = 0; i < T.tug.drop && loser.ants[0] + loser.ants[2] + loser.ants[1] > 3; i++) toss(w, loser, loser.ants[0] ? 0 : loser.ants[2] ? 2 : 1, loser.g + Math.PI, winners[0] ?? null);
  loser.stats.lost++;
  emit(w, 'slip', { q: loser.i, f: f.n });
}

/** Let go. A rival who heaves in that very moment falls over his own feet. */
export function letGo(w, q) {
  if (q.s !== GRIP) return false;
  const f = w.foods.find((x) => x.n === q.food), against = q.against > 0.15 * (q.S || 1);
  release(w, q);
  if (f && against && w.t - q.at > 1.2)
    for (const o of w.queens)
      if (o.s === GRIP && o.food === f.n && Math.cos(o.dir - q.dir) < -0.3 && w.t - o.heaveAt < T.heave.hold && !(o.fooled > w.t)) {
        o.fooled = w.t + 6;
        release(w, o);
        tumble(w, o, T.tug.slip * 0.8, o.dir);
        q.stats.tricks++;
        emit(w, 'trick', { q: q.i, o: o.i });
      }
  return true;
}
export function release(w, q) {
  if (q.s === GRIP) q.s = FREE;
  q.food = -1;
  q.S = q.against = 0;
}
/** Take hold of the nearest food within reach. */
export function grab(w, q, extra = 0) {
  let best = null, near = T.queen.reach + extra;
  for (const f of w.foods) {
    const d = dist(q, f) - f.r;
    if (d < near && !(f.keep && f.keep.until > w.t && f.keep.q !== q.i)) { best = f; near = d; }
  }
  if (!best) return null;
  Object.assign(q, { s: GRIP, food: best.n, at: w.t, g: Math.atan2(q.z - best.z, q.x - best.x), hold: 1, beat: -1, combo: 0, heaveAt: -9, grade: 0, S: 0, against: 0 });
  emit(w, 'grab', { q: q.i, f: best.n });
  return best;
}
export const home = (w, q) => Math.atan2(w.nests[q.nest].z - q.z, w.nests[q.nest].x - q.x);
