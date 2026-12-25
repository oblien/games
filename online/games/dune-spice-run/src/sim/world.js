// The host's truth: worms, people, who bites, throws, shoves and sits. Modes hang on through W.mode (src/sim/modes). No DOM, no Date, no Math.random.
//
// Fairness rule: a person with a page of his own is judged at the time of HIS picture. His page sends where he was and whether he held on at time t,
// and judge() compares that with the worm at the same t. Late messages cost nothing, a silent page is judged 0.3 s behind.
import { createRng } from '../../../../shared/rng.js';
import { AIR, AMBER, BACK, FOOT, HOOK, POINTS, ROCK, ROUND, SEAT, SHOVE, TEMPER, WORM } from '../tune.js';
import { createArena, rockAt } from './arena.js';
import { MODE, clamp, createWorm, liftAt, pathAt, radiusAt, skinAt, startBite, startBuck, stepWorm, stun, wrap } from './worm.js';
import { ST, danger, moveAir, moveBack, moveFoot } from './people.js';

const SILENT = 300, KEEP = 24, tmp = {}, at = {}, skin = {};

/** @param {{map?:string, seed?:number, time?:number, people?:number, seconds?:number, mode?:any}} o */
export function createWorld({ map = 'basin', seed = 1, time = 0, people = 5, seconds = ROUND.seconds, mode = null }) {
  const arena = createArena(map, people), rng = createRng(seed);
  const W = { time, began: time, ends: time + seconds * 1000, arena, rng, worms: [], people: [], amber: [], events: [], mode, m: {}, last: false, over: false, empty: 0 };
  for (let i = 0; i < arena.worms; i++) {
    const a = (i * Math.PI * 2) / arena.worms, d = arena.worms > 1 ? arena.radius * 0.45 : 0;
    const w = createWorm(i, Math.sin(a) * d, Math.cos(a) * d, a + Math.PI / 2);
    w.hist = [];
    W.worms.push(w);
  }
  for (let i = 0; i < AMBER.count; i++) W.amber.push(newAmber(W, {}));
  mode?.start?.(W);
  return W;
}
export const emit = (W, name, data) => void W.events.push([name, data]);

export function addPerson(W, { seat = null, name = '', bot = false, level = 0.5 }) {
  const i = W.people.length;
  const p = { i, seat, name, bot, level, st: ST.OUT, ep: 0, x: 0, y: 0, z: 0, yaw: 0, vx: 0, vy: 0, vz: 0, kx: 0, kz: 0, dash: 0, dashYaw: 0, dashed: -1e9, w: 0, a: 0, u: 0, hold: false, grip: BACK.hold, bad: 0, left: 0, stun: 0, safe: 0, dashAt: 0, hookAt: 0, shoveAt: 0, seen: W.time, room: 3, score: 0, from: {}, by: -1, byAt: -1e9, oleAt: -1e9, ate: {}, steer: 0, dive: false, act: 0, away: false, n: { rides: 0, ride: 0, longest: 0, eaten: 0, meals: 0, thrown: 0, dethroned: 0, shoves: 0, dodges: 0, matador: 0, amber: 0, wait: 0 } };
  W.people.push(p);
  return p;
}
/** Everybody in a row on the back. rank 0 stands closest to the saddle. */
export function lineUp(W, p, rank, worm) {
  const w = W.worms[worm];
  put(W, p, ST.BACK, { w: w.id, a: 24 + rank * 4, u: (rank % 2 ? 1 : -1) * 0.16, grip: BACK.hold, hold: false });
}
/** Late arrival: falls from the sky near a worm. */
export function dropIn(W, p) {
  const w = W.worms[p.i % W.worms.length], b = pathAt(w, w.s - 40, tmp), a = W.rng() * 6.283, x = b.x + Math.sin(a) * 14, z = b.z + Math.cos(a) * 14;
  put(W, p, ST.AIR, { x, z, y: W.arena.ground(x, z) + 24, vx: 0, vy: 0, vz: 0, stun: 0, safe: 3 + 1.4 });
}
/** Every change of place by a rule goes through here. The page of the player takes over the new place when it sees the new number. */
export function put(W, p, st, fields) {
  p.st = st;
  p.ep = (p.ep + 1) % 8;
  p.bad = 0;
  p.room = 3;
  p.seen = W.time;
  p.hold = false;
  Object.assign(p, fields);
}

export function addScore(W, p, n, why, of = -1) {
  p.score += n;
  p.from[why] = (p.from[why] ?? 0) + n;
  if (n >= 2) emit(W, 'point', { i: p.i, n, why, of });
}
export const leader = (W) => W.people.reduce((q, p) => (p.st !== ST.OUT && p.score > (q?.score ?? 0) ? p : q), null);

// ---- moves between places ---------------------------------------------------------------------------------------

/** Off the back and into the air. by: who caused it, -1 nobody. */
export function throwOff(W, p, { up = AIR.up, side = AIR.side, by = -1, why = 'wave', stunned = AIR.stun } = {}) {
  const w = W.worms[p.w];
  skinAt(w, p.a, p.u, W.arena.ground, skin, 0.3);
  const dir = Math.sign(p.u) || W.rng.sign(), fx = Math.sin(skin.yaw), fz = Math.cos(skin.yaw), turn = W.rng.range(0.55, 1.15);
  put(W, p, ST.AIR, { x: skin.x, y: skin.y, z: skin.z, yaw: skin.yaw, vx: -fz * dir * side * turn + fx * w.v * 0.35, vz: fx * dir * side * turn + fz * w.v * 0.35, vy: up * W.rng.range(0.9, 1.15), stun: stunned, safe: 0 });
  p.hurled = why !== 'jump';
  if (by >= 0) (p.by = by), (p.byAt = W.time);
  if (why !== 'jump') p.n.thrown++;
  emit(W, 'fly', { i: p.i, by, why });
}
function sit(W, w, p) {
  put(W, p, ST.SEAT, { w: w.id, a: WORM.seat, u: 0, steer: 0, dive: false });
  w.rider = p.i;
  w.grips = SEAT.grips;
  w.gripT = 0;
  w.kickT = 0;
  w.since = W.time;
  w.temper = Math.min(w.temper, 30);
  p.n.rides++;
  emit(W, 'sit', { i: p.i, w: w.id });
}
/** The saddle is free again. */
export function unseat(W, w) {
  const p = W.people[w.rider];
  w.rider = -1;
  w.quiet = 3;
  if (!p) return null;
  const s = (W.time - w.since) / 1000;
  p.n.ride += s;
  p.n.longest = Math.max(p.n.longest, s);
  emit(W, 'free', { w: w.id, i: p.i, s: Math.round(s) });
  return p;
}
function everybodyOff(W, w, how) {
  const rider = unseat(W, w);
  if (rider) (rider.w = w.id), (rider.a = WORM.seat), (rider.u = W.rng.sign() * 0.3), throwOff(W, rider, { up: 13, ...how });
  for (const p of W.people) if (p.st === ST.BACK && p.w === w.id) throwOff(W, p, how);
  return rider;
}
function swallow(W, w, p) {
  const rider = W.people[w.rider], first = leader(W);
  put(W, p, ST.BELLY, { w: w.id, a: 3, left: AIR.belly, u: 0 });
  p.n.eaten++;
  w.temper = clamp(w.temper + TEMPER.meal, 0, 100);
  if (rider) {
    w.grips = SEAT.grips;
    w.gripT = 0;
    const again = W.time - (rider.ate[p.i] ?? -1e9) < 12000;
    rider.ate[p.i] = W.time;
    rider.n.meals++;
    addScore(W, rider, again ? POINTS.again : p === first && p.score > 10 ? POINTS.leader : POINTS.eat, 'eat', p.i);
  }
  emit(W, 'eat', { i: p.i, by: rider ? rider.i : -1, w: w.id });
}
function spit(W, p) {
  const w = W.worms[p.w], b = pathAt(w, w.s - WORM.length + 1, tmp), c = pathAt(w, w.s - WORM.length + 5, at), a = Math.atan2(b.x - c.x, b.z - c.z) + W.rng.range(-0.7, 0.7);
  put(W, p, ST.AIR, { x: b.x, z: b.z, y: W.arena.ground(b.x, b.z) + 2, vx: Math.sin(a) * AIR.spitSide, vz: Math.cos(a) * AIR.spitSide, vy: AIR.spitUp, yaw: a, stun: AIR.stun, safe: 1.75 + AIR.safe });
  p.hurled = false; // a free rope is the consolation prize
  emit(W, 'spit', { i: p.i, w: w.id });
}
/** The worm hits something hard: it lies still, everybody flies, the saddle is free. */
function crash(W, w, rock) {
  stun(w, WORM.stun);
  const rider = everybodyOff(W, w, { why: 'crash', up: 13, side: 9 });
  if (rock) (rock.gone = ROCK.gone), (rock.load = 0);
  // The matador: somebody who dashed out of the way just now
  const m = W.people.filter((p) => W.time - p.dashed < 1700 && p.st === ST.FOOT && Math.hypot(p.x - w.x, p.z - w.z) < 40).sort((a, b) => b.dashed - a.dashed)[0];
  if (m && rider && m !== rider) (m.n.matador++), addScore(W, m, POINTS.matador, 'matador', rider.i);
  emit(W, 'crash', { w: w.id, rock: rock ? rock.i : -1, i: rider ? rider.i : -1, by: m ? m.i : -1 });
}

// ---- what people ask for ----------------------------------------------------------------------------------------

/** One-shot buttons. Returns true when it happened. */
export function act(W, p, name, d = {}) {
  const now = W.time, w = W.worms[p.w];
  if (W.over || (p.stun > 0 && name !== 'hic')) return false;
  if (name === 'dash' && p.st === ST.FOOT && now >= p.dashAt - 120) {
    p.dashAt = now + FOOT.dashEvery * 1000;
    p.dashed = now;
    p.dash = FOOT.dashTime;
    p.dashYaw = Number.isFinite(d.yaw) ? d.yaw : p.yaw;
    p.room += FOOT.dash;
    emit(W, 'dash', { i: p.i });
    return true;
  }
  if (name === 'hook' && p.st === ST.FOOT && now >= p.hookAt - 120) {
    const t = W.worms[d.w | 0], a = clamp(+d.a || 0, 4, WORM.length - 5);
    if (!t) return false;
    skinAt(t, a, 0, W.arena.ground, skin);
    const ok = Math.hypot(skin.x - p.x, skin.z - p.z) < HOOK.range + 3 && pathAt(t, t.s - a, tmp).off > -3;
    p.hookAt = now + (ok ? HOOK.every : HOOK.miss) * 1000;
    if (!ok) return emit(W, 'miss', { i: p.i }), false;
    const side = -(p.x - skin.x) * Math.cos(skin.yaw) + (p.z - skin.z) * Math.sin(skin.yaw);
    put(W, p, ST.ROPE, { w: t.id, a, u: Math.sign(side || 1) * 0.35, left: HOOK.time });
    emit(W, 'hook', { i: p.i, w: t.id });
    return true;
  }
  if (name === 'jump' && p.st === ST.BACK) return throwOff(W, p, { why: 'jump', up: 8, side: 5, stunned: 0 }), true;
  if (name === 'shove' && now >= p.shoveAt - 60) return shove(W, p);
  if (name === 'hic' && p.st === ST.BELLY && now >= p.shoveAt) {
    p.shoveAt = now + 220;
    w.yaw = wrap(w.yaw + W.rng.sign() * 0.05);
    w.temper = Math.min(99, w.temper + 1);
    emit(W, 'hic', { i: p.i, w: w.id });
    return true;
  }
  if (p.st !== ST.SEAT) return false;
  if (name === 'bite' && startBite(w, smell(W, w))) return anger(w, TEMPER.bite), emit(W, 'roar', { w: w.id, i: p.i, of: w.prey }), true;
  if (name === 'buck' && startBuck(w)) return anger(w, TEMPER.buck), emit(W, 'buck', { w: w.id, i: p.i }), true;
  if (name === 'kick' && w.kickT <= 0) {
    w.kickT = SEAT.kickEvery;
    let n = 0;
    for (const q of W.people) if (q.st === ST.BACK && q.w === w.id && q.a - WORM.seat < SEAT.kick && Math.abs(q.u) < 0.9) (n++, push(W, p, q, 1, 0, SEAT.kickPush, SEAT.kickStun));
    emit(W, 'kick', { i: p.i, n });
    return true;
  }
  return false;
}
/** Whom does the worm go for? The person in front of it that costs the least turning. */
export function smell(W, w) {
  let best = -1, cost = 1e9;
  for (const p of W.people) {
    if (p.st !== ST.FOOT || p.safe > 0 || rockAt(W.arena, p.x, p.z)) continue;
    const d = Math.hypot(p.x - w.x, p.z - w.z), turn = Math.abs(wrap(Math.atan2(p.x - w.x, p.z - w.z) - w.yaw));
    if (d < WORM.smell && turn < WORM.cone && d + turn * 25 < cost) (cost = d + turn * 25), (best = p.i);
  }
  return best;
}
const anger = (w, n) => (w.temper = clamp(w.temper + n, 0, 100));

/** Push somebody on the back. da, du: direction. Holding on takes the push and costs grip. */
function push(W, p, q, da, du, metres, seconds) {
  q.by = p.i;
  q.byAt = W.time;
  if (q.hold) {
    q.grip = Math.max(0, q.grip - SHOVE.holdCost);
    return emit(W, 'shove', { i: p.i, of: q.i, held: 1 });
  }
  const a = q.a + da * metres, u = q.u + (du * metres) / radiusAt(q.a);
  if (Math.abs(u) > BACK.edge || a > WORM.length - 1.5) {
    q.u = clamp(u, -BACK.edge, BACK.edge);
    p.n.shoves++;
    throwOff(W, q, { by: p.i, why: 'shove' });
  } else put(W, q, ST.BACK, { a: Math.max(3, a), u, stun: seconds });
  emit(W, 'shove', { i: p.i, of: q.i, held: 0 });
}
function shove(W, p) {
  p.shoveAt = W.time + SHOVE.every * 1000;
  const near = SHOVE.reach + (p.bot ? 0 : 0.5); // the others are drawn a moment late on the page of the player
  if (p.st === ST.BACK) {
    const w = W.worms[p.w], rider = W.people[w.rider];
    if (rider && Math.hypot(p.a - WORM.seat, p.u * WORM.radius) < near) {
      if (W.time - w.since < SEAT.safe * 1000) return emit(W, 'shove', { i: p.i, of: rider.i, held: 1 }), true;
      w.grips--;
      w.gripT = 0;
      emit(W, 'shove', { i: p.i, of: rider.i, held: 0, seat: w.grips });
      if (w.grips <= 0) {
        unseat(W, w);
        Object.assign(rider, { a: WORM.seat, u: W.rng.sign() * 0.6 });
        throwOff(W, rider, { by: p.i, why: 'dethrone', up: 13 });
        rider.n.dethroned++;
        p.n.shoves++;
        addScore(W, p, POINTS.dethrone, 'dethrone', rider.i);
        emit(W, 'dethrone', { i: p.i, of: rider.i, w: w.id });
      }
      return true;
    }
    const q = nearest(W, p, (o) => (o.st === ST.BACK && o.w === p.w ? Math.hypot(o.a - p.a, (o.u - p.u) * WORM.radius) : 1e9), near);
    if (q) {
      const da = q.a - p.a, du = (q.u - p.u) * WORM.radius, d = Math.max(0.4, Math.hypot(da, du));
      push(W, p, q, (da / d) * 0.75 + 0.35, du / d, SHOVE.push, SHOVE.stun);
    }
    return true;
  }
  if (p.st !== ST.FOOT) return false;
  const q = nearest(W, p, (o) => (o.st === ST.FOOT ? Math.hypot(o.x - p.x, o.z - p.z) : 1e9), near);
  if (q) {
    const d = Math.max(0.3, Math.hypot(q.x - p.x, q.z - p.z));
    q.by = p.i;
    q.byAt = W.time;
    p.n.shoves++;
    put(W, q, ST.FOOT, { kx: ((q.x - p.x) / d) * SHOVE.footPush * 6 * 0.6, kz: ((q.z - p.z) / d) * SHOVE.footPush * 6 * 0.6, stun: SHOVE.stun });
    emit(W, 'shove', { i: p.i, of: q.i, held: 0 });
  }
  return true;
}
function nearest(W, p, dist, reach) {
  let best = null, d = reach;
  for (const o of W.people) if (o !== p) { const e = dist(o); if (e < d) (d = e), (best = o); }
  return best;
}

// ---- the verdict ------------------------------------------------------------------------------------------------

/** The worm as it was at time t. The path never changes once it is laid, so s is all that is needed for the body. */
export function wormAt(w, t, out) {
  const h = w.hist;
  let i = h.length - 1;
  while (i > 0 && h[i].t > t) i--;
  const a = h[i] ?? { t, s: w.s, x: w.x, z: w.z, yaw: w.yaw, v: w.v, mode: w.mode, off: w.off }, b = h[i + 1] ?? a, k = b === a ? 0 : clamp((t - a.t) / (b.t - a.t), 0, 1);
  out.s = a.s + (b.s - a.s) * k;
  out.x = a.x + (b.x - a.x) * k;
  out.z = a.z + (b.z - a.z) * k;
  out.yaw = a.yaw;
  out.v = a.v;
  out.mode = a.mode;
  out.off = a.off;
  return out;
}
/** How far beside the snapping mouth is a point that it passes right now? Below WORM.mouth it is inside. null: not there, or it does not snap. */
export function mouthSide(h, x, z) {
  if (h.mode !== MODE.LUNGE || h.off > 3 || h.off < -3) return null;
  const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw), dx = x - h.x, dz = z - h.z, along = dx * fx + dz * fz;
  return along > -WORM.mouthBack && along < WORM.mouthFront ? Math.abs(-dx * fz + dz * fx) : null;
}
/** What happened to p between his last judged moment and t? Uses his place, hold and dash of now. */
function judge(W, p, t) {
  const from = p.seen;
  p.seen = t;
  for (let k = from + 1000 / 30; k < t + 1; k += 1000 / 30) {
    if (p.st === ST.BACK) {
      const w = W.worms[p.w], h = wormAt(w, k, at);
      if (danger(w, p.a, h.s, h.v) && !p.hold) p.bad += 1 / 30;
      else p.bad = 0;
      if (p.bad > BACK.late) {
        const rider = W.people[w.rider];
        return throwOff(W, p, { by: rider ? rider.i : -1, why: 'wave' });
      }
    } else if (p.st === ST.FOOT && p.safe <= 0) {
      for (const w of W.worms) {
        const h = wormAt(w, k, at), side = mouthSide(h, p.x, p.z);
        if (side === null || side > WORM.mouth + WORM.ole || rockAt(W.arena, p.x, p.z)) continue;
        if (side > WORM.mouth || k - p.dashed < FOOT.dashSafe * 1000) {
          // It rushed past somebody who dashed just now
          if (k - p.dashed < 700 && k - p.oleAt > 1500) (p.oleAt = k), p.n.dodges++, addScore(W, p, POINTS.ole, 'ole', w.rider);
          continue;
        }
        return swallow(W, w, p);
      }
    } else return;
  }
}
/**
 * A page reports its own person: {ep, t, x, z, yaw} on foot, {ep, t, a, u, hold} on the back.
 * The host believes it as far as somebody can run in that time.
 */
export function claimPose(W, p, pose) {
  p.heard = W.time;
  if (pose.ep !== p.ep || W.over) return;
  const t = clamp(pose.t, p.seen, W.time), dt = (t - p.seen) / 1000;
  if (p.st === ST.FOOT) {
    p.room = Math.min(4 + FOOT.dash, p.room + dt * FOOT.speed * 1.6);
    const dx = pose.x - p.x, dz = pose.z - p.z, d = Math.hypot(dx, dz), k = d > p.room ? p.room / d : 1;
    p.x += dx * k;
    p.z += dz * k;
    p.room -= d * k;
    p.yaw = pose.yaw;
    if (k < 0.7) put(W, p, ST.FOOT, {}); // too fast: his page takes over the host's place
    const out = Math.hypot(p.x, p.z);
    if (out > W.arena.radius) (p.x *= W.arena.radius / out), (p.z *= W.arena.radius / out);
    judge(W, p, t);
  } else if (p.st === ST.BACK) {
    p.room = Math.min(4, p.room + dt * BACK.speed * 1.5);
    const da = clamp(pose.a - p.a, -p.room, p.room);
    p.a = clamp(p.a + da, 2.5, WORM.length);
    p.room -= Math.abs(da);
    p.u = clamp(pose.u, -1.4, 1.4);
    // Grip is counted here again, so nobody holds on for ever
    p.grip = clamp(p.grip + (pose.hold ? -dt : BACK.regain * dt), 0, BACK.hold);
    p.hold = !!pose.hold && p.grip > 0;
    judge(W, p, t);
    if (p.st === ST.BACK && Math.abs(p.u) > BACK.edge + 0.02) throwOff(W, p, { why: 'edge', up: 5, side: 4, stunned: 0.2 });
  }
}

// ---- one step ---------------------------------------------------------------------------------------------------

function newAmber(W, q) {
  for (let n = 0; n < 40; n++) {
    const a = W.rng() * 6.283, d = Math.sqrt(W.rng.range(0.03, 0.7)) * W.arena.radius;
    Object.assign(q, { x: Math.sin(a) * d, z: Math.cos(a) * d, left: AMBER.size, n: (q.n ?? 0) + 1 });
    if (!rockAt(W.arena, q.x, q.z, AMBER.radius) && W.amber.every((o) => o === q || Math.hypot(o.x - q.x, o.z - q.z) > 50)) break;
  }
  return q;
}
/** Reins of a worm without a rider: it wanders and snaps at people now and then. */
function wild(W, w, dt) {
  w.quiet -= dt;
  let best = null, near = 60;
  for (const p of W.people) if (p.st === ST.FOOT && p.safe <= 0) { const d = Math.hypot(p.x - w.x, p.z - w.z); if (d < near) (near = d), (best = p); }
  if (!best) return { steer: Math.sin(W.time / 2300 + w.id * 2) * 0.6, dive: false };
  const b = wrap(Math.atan2(best.x - w.x, best.z - w.z) - w.yaw);
  if (w.quiet <= 0 && Math.abs(b) < 0.4 && near < 30 && near > 10 && startBite(w, best.i)) (w.quiet = 5), emit(W, 'roar', { w: w.id, i: -1, of: best.i });
  return { steer: clamp(-b * 2, -0.8, 0.8), dive: false };
}

/**
 * @param {any} W @param {number} dt
 * @param {(W:any, p:any, dt:number) => any} think intent of everybody without a page: {mx, mz, ma, mu, hold, steer, dive, press: [name, data][]}
 */
export function stepWorld(W, dt, think) {
  W.time += dt * 1000;
  const last = W.ends - W.time <= ROUND.lastCall * 1000;
  if (last && !W.last) (W.last = true), emit(W, 'last', {});
  for (const p of W.people) {
    p.stun = Math.max(0, p.stun - dt);
    p.safe = Math.max(0, p.safe - dt);
    p.left -= dt;
    p.own = !p.bot && !p.away;
    if (p.st === ST.OUT || p.own) continue;
    const it = think(W, p, dt);
    p.it = it;
    if (p.st === ST.SEAT) (p.steer = it.steer || 0), (p.dive = !!it.dive);
    for (const [name, data] of it.press ?? []) act(W, p, name, data);
  }
  for (const w of W.worms) {
    const rider = W.people[w.rider], reins = rider ? { steer: rider.stun > 0 ? 0 : rider.steer, dive: rider.dive } : wild(W, w, dt);
    // Two worms never bite through each other: the head that crosses another body goes under it
    if (W.worms.length > 1 && w.mode !== MODE.LUNGE) for (const o of W.worms) if (o !== w && underneath(w, o)) reins.dive = true;
    const prey = w.mode === MODE.WIND ? W.people[w.prey] : null;
    reins.aim = prey?.st === ST.FOOT ? prey : null;
    stepWorm(w, reins, dt, W.arena);
    w.hist.push({ t: W.time, s: w.s, x: w.x, z: w.z, yaw: w.yaw, v: w.v, mode: w.mode, off: w.off });
    if (w.hist.length > KEEP) w.hist.shift();
    w.kickT = Math.max(0, w.kickT - dt);
    if (rider) {
      w.temper = clamp(w.temper + (last ? 0 : TEMPER.ride * dt) + (w.diving > 0 ? TEMPER.dive * dt : 0), 0, 100);
      w.gripT += dt;
      if (w.grips < SEAT.grips && w.gripT > SEAT.regrip) (w.grips++), (w.gripT = 0);
      W.mode?.ride ? W.mode.ride(W, w, rider, dt) : addScore(W, rider, dt * POINTS.seat * (last ? POINTS.lastCall : 1), 'seat');
      if (w.temper >= TEMPER.limit) {
        everybodyOff(W, w, { why: 'tantrum', up: 15, side: 9 });
        stun(w, WORM.rage);
        w.temper = 0;
        emit(W, 'tantrum', { w: w.id, i: rider.i });
      }
    } else (w.temper = Math.max(0, w.temper - TEMPER.calm * dt)), (W.empty += dt);
    if (w.mode === MODE.LUNGE) {
      const rock = Math.abs(w.off) < 3 && W.arena.rocks.find((q) => q.gone <= 0 && Math.hypot(q.x - w.x, q.z - w.z) < ROCK.radius + ROCK.extra);
      if (rock || Math.hypot(w.x, w.z) > W.arena.radius + 4) crash(W, w, rock || null);
    }
  }
  for (const p of W.people) stepPerson(W, p, dt);
  for (const q of W.arena.rocks) {
    if (q.gone > 0) {
      q.gone -= dt;
      if (q.gone <= 0) (q.gone = 0), (q.load = q.sunk = 0), emit(W, 'rise', { rock: q.i });
      continue;
    }
    const on = W.people.some((p) => p.st === ST.FOOT && (p.x - q.x) ** 2 + (p.z - q.z) ** 2 < ROCK.radius ** 2);
    q.load = Math.max(0, q.load + (on ? dt : -dt * 0.5));
    q.sunk = clamp((q.load - ROCK.sinkAfter) / ROCK.sink, 0, 1);
    if (q.sunk >= 1) (q.gone = ROCK.gone), emit(W, 'sink', { rock: q.i });
  }
  W.mode?.step?.(W, dt);
  if (!W.over && W.time >= W.ends) {
    W.over = true;
    for (const w of W.worms) if (w.rider >= 0) { const p = W.people[w.rider]; addScore(W, p, POINTS.horn, 'horn'); p.n.ride += (W.time - w.since) / 1000; p.n.longest = Math.max(p.n.longest, (W.time - w.since) / 1000); }
    emit(W, 'horn', {});
  }
}
function underneath(w, o) {
  const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw);
  for (let a = 4; a < WORM.length; a += 5) {
    const b = pathAt(o, o.s - a, tmp), dx = b.x - w.x, dz = b.z - w.z, along = dx * fx + dz * fz;
    if (b.off > -3 && along > -6 && along < 17 && Math.abs(-dx * fz + dz * fx) < 9) return true;
  }
  return false;
}
function stepPerson(W, p, dt) {
  const w = W.worms[p.w];
  if (p.st === ST.BELLY) {
    p.n.wait += dt;
    p.a = 3 + (WORM.length - 5) * (1 - Math.max(0, p.left) / AIR.belly);
    if (p.left <= 0) spit(W, p);
  } else if (p.st === ST.ROPE) {
    if (p.left <= 0) put(W, p, ST.BACK, { stun: 0 });
  } else if (p.st === ST.AIR) {
    p.n.wait += dt;
    if (moveAir(p, dt, W.arena)) {
      if (p.hurled) p.hookAt = Math.max(p.hookAt, W.time + HOOK.after * 1000);
      p.hurled = false;
      put(W, p, ST.FOOT, { kx: p.vx * 0.5, kz: p.vz * 0.5, vx: 0, vz: 0, dash: 0 });
    }
  } else if (p.st === ST.BACK) {
    if (!p.own) {
      const it = p.stun > 0 ? { ma: 0, mu: 0 } : p.it;
      const over = moveBack(p, it.ma || 0, it.mu || 0, !!it.hold, w, w.s, w.v, w.mode === MODE.LUNGE, dt);
      if (over) return throwOff(W, p, { why: 'edge', up: 5, side: 4, stunned: 0.2 });
      judge(W, p, W.time);
    } else if (W.time - p.seen > SILENT) judge(W, p, W.time - SILENT);
    // The empty saddle takes the first who gets there
    if (p.st === ST.BACK && w.rider < 0 && w.mode !== MODE.STUN && p.stun <= 0 && Math.abs(p.a - WORM.seat) < SEAT.near && Math.abs(p.u) < SEAT.wide) sit(W, w, p);
  } else if (p.st === ST.FOOT) {
    if (!p.own) {
      const it = p.stun > 0 ? { mx: 0, mz: 0 } : p.it;
      moveFoot(p, it.mx || 0, it.mz || 0, dt, W.arena, W.worms);
      judge(W, p, W.time);
    } else if (W.time - p.seen > SILENT) judge(W, p, W.time - SILENT);
    p.y = W.arena.floor(p.x, p.z);
    if (p.st !== ST.FOOT) return;
    for (const q of W.amber) if ((q.x - p.x) ** 2 + (q.z - p.z) ** 2 < AMBER.radius ** 2 && !W.over) {
      const n = Math.min(q.left, POINTS.amber * dt);
      q.left -= n;
      p.n.amber += n;
      addScore(W, p, n, 'amber');
      if (q.left <= 0.01) newAmber(W, q), emit(W, 'amber', { i: p.i });
    }
  }
}
export { ST, MODE };
