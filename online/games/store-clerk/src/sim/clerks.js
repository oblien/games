// What clerks do on their own feet: believing the page that owns them, walking bots, effects, the lunge of a shove and whom it meets.
import { createMoveGuard } from '../../../../shared/interp.js';
import { ACT, BTN, CS, FX, HOLD, PHASE, isFree } from '../protocol.js';
import { THING } from '../data/goods.js';
import { isBoss } from '../data/people.js';
import { TUNE } from '../data/tune.js';
import { collide, pushApart, stepFeet, turnTo } from './body.js';
import { fact } from './emit.js';
import { feet } from './feet.js';
import { inBox } from './layout.js';
import { mem, modOf, placeClerk } from './state.js';
import { addItem, stepFish } from './items.js';
import { canHit, dropHold, friends, isClerk, knock, letGo, regain, stepSlip, stumble } from './people.js';
import { pushRack } from './racks.js';
import { kickCart, unloadCart } from './carts.js';
import { lean } from './bigs.js';

const W = TUNE.walk;
export const guard = createMoveGuard({ maxSpeed: W.guard });
/** Is this seat walked by somebody's page (and not by the host)? */
export const remote = (S, c) => !c.bot && Array.isArray(S.inputs[c.id]?.p);

/** The owner's page says where the clerk is. Speed limit, walls, then the difference is worked off smoothly, so others see a steady run. */
export function report(S, c, x, z) {
  const m = mem(c), to = guard(m.guard, m.last ?? { x: c.x, z: c.z }, { x, z }, S.t);
  collide(to, W.r * 0.6, S.core.solids ?? S.layout.solids);
  to.x = Math.max(W.r, Math.min(S.layout.w - W.r, to.x));
  to.z = Math.max(W.r, Math.min(S.layout.d - W.r, to.z));
  m.last = { x: to.x, z: to.z };
  m.ex = to.x - c.x;
  m.ez = to.z - c.z;
  if (Math.hypot(m.ex, m.ez) > 1.5) (c.x = to.x), (c.z = to.z), (m.ex = m.ez = 0);
}

export function stepClerks(S, dt) {
  for (const c of S.clerks) {
    const m = mem(c), i = S.inputs[c.id];
    c.work = 0;
    if (c.actT > 0 && (c.actT -= dt) <= 0) (c.act = ACT.NONE), (c.actT = 0);
    effects(S, c, m);
    if (c.st === CS.ENTER && (c.stT -= dt) <= 0) regain(S, c);
    if (S.round.phase === PHASE.CARD || !(isFree(c.st) || c.st === CS.RIDE)) {
      c.wind = 0;
      if (isFree(c.st)) c.vx = c.vz = 0;
      m.swing = null;
      m.lunge = 0;
      continue;
    }
    const b = i?.b ?? 0;
    c.wind = b & BTN.WIND && c.hold && c.hold.k <= HOLD.NPC ? Math.min(1, c.wind + dt / (TUNE.throw.full - TUNE.throw.tap)) : 0;
    stepFish(S, c);
    if (isFree(c.st)) onFoot(S, c, m, i, dt);
  }
}
function effects(S, c, m) {
  let fx = c.fx;
  const set = (bit, on) => (fx = on ? fx | bit : fx & ~bit);
  set(FX.STICKY, S.t < m.sticky);
  set(FX.FAST, S.t < m.fast);
  set(FX.JITTER, S.t < m.jitter);
  set(FX.SAFE, S.t < (S.layout.teams === 2 || S.round.mode === 'month' ? m.immR : m.immF));
  if (m.mask) S.t < m.mask ? set(FX.MASK, true) : (set(FX.MASK, false), (m.mask = 0));
  if (fx & FX.HEN && !(S.t < (S.core.hen?.[c.id] ?? 0))) set(FX.HEN, false);
  set(FX.ALLHANDS, !!S.round.hands);
  c.fx = fx;
}
function onFoot(S, c, m, i, dt) {
  const own = Array.isArray(i?.p), synced = !own || i.f === c.f;
  let mx = i?.m?.[0] ?? 0, mz = i?.m?.[1] ?? 0;
  if (own && i !== m.seen) {
    m.seen = i;
    if (synced) report(S, c, i.p[0], i.p[1]);
  }
  // Their page does not know yet that the clerk is back on its feet: wait for it instead of running ahead.
  if (!synced) mx = mz = 0;
  const mod = modOf(S, c), o = feet(S, c, S.layout, S.core.solids, mod, m.lunge, (i?.b ?? 0) & BTN.GRAB);
  if (own && !o.cart && synced) o.face = i.y;
  else if (Math.hypot(mx, mz) < 0.06 && Number.isFinite(i?.y) && i.y !== null) o.face = i.y;
  if (own && o.cart && synced && !(m.lunge > 0)) c.yaw = i.y;
  stepFeet(c, mx, mz, dt, o);
  if (own && synced) {
    if (!o.cart && !(m.lunge > 0)) c.yaw = turnTo(c.yaw, i.y, 20 * dt);
    const k = 1 - Math.exp(-14 * dt);
    c.x += m.ex * k;
    c.z += m.ez * k;
    m.ex -= m.ex * k;
    m.ez -= m.ez * k;
  } else if (!own) {
    pushApart(c, S.clerks);
    pushApart(c, S.npcs, W.r, 0.3);
    collide(c, W.r, S.core.solids);
  }
  if (m.lunge > 0) m.lunge = Math.max(0, m.lunge - dt);
  if (m.swing) lunge(S, c, m);
  else stepSlip(S, c, dt);
}

// ------------------------------------------------------------------------------------------------ the shove

/** While the lunge lasts, everything in front gets it once. */
function lunge(S, c, m) {
  const w = m.swing, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), mod = modOf(S, c), slack = remote(S, c) ? 0.25 : 0;
  const once = (key) => !w.hit.includes(key) && !!w.hit.push(key);
  for (const b of [...S.clerks, ...S.npcs]) {
    if (b === c || b.y > 0.9) continue;
    const dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz) || 0.01, clerk = isClerk(b), seen = clerk ? w.who === b.id : w.npc === b.id;
    if (d > (seen ? 1.75 : 0.95 + slack) || (!seen && d > 0.45 && (dx * fx + dz * fz) / d < 0.25)) continue;
    if (clerk && b.st === CS.RIDE) {
      const k = S.carts.find((o) => o.rider === b.id);
      if (k && once('c' + k.id)) kickCart(S, k, fx, fz, c.id, 7);
      continue;
    }
    if (once((clerk ? 'p' : 'n') + b.id)) shoved(S, c, b, fx, fz, w.run, mod.shove ?? 1);
  }
  const px = c.x + fx * 0.62, pz = c.z + fz * 0.62;
  for (const s of S.core.solids) {
    if (s.kind !== 'rack' || !inBox(s, px, pz, 0.08)) continue;
    const along = S.layout.racks[s.ref].axis === 'x' ? fz : fx;
    if (Math.abs(along) > 0.45 && once('rack')) {
      pushRack(S, s.ref, w.run ? TUNE.rack.push.run : TUNE.rack.push.shove, along, c.id);
      fact(S, 'thud', { t: THING.BOX, v: 4, x: px, z: pz, rack: s.ref });
    }
  }
  for (const it of S.items)
    if (it.t !== THING.MOP && it.y < 0.6 && (it.x - c.x) * fx + (it.z - c.z) * fz > 0 && Math.hypot(it.x - c.x, it.z - c.z) < 0.8 && once('i' + it.id))
      Object.assign(it, { fly: true, air: false, soft: true, y: Math.max(0.02, it.y), vx: fx * (w.run ? 7.5 : 5.5) + S.rng.range(-0.7, 0.7), vz: fz * (w.run ? 7.5 : 5.5) + S.rng.range(-0.7, 0.7), vy: 2.4, by: c.id, byT: S.t, hits: ['p'], born: S.t, fx: c.x, fz: c.z });
  for (const k of S.carts)
    if ((k.x - c.x) * fx + (k.z - c.z) * fz > 0 && Math.hypot(k.x - c.x, k.z - c.z) < 0.95 && once('c' + k.id)) kickCart(S, k, fx, fz, c.id, w.run ? 8.5 : 6);
  for (const b of S.bigs) if (Math.hypot(b.x - c.x, b.z - c.z) < 1.15 && (b.x - c.x) * fx + (b.z - c.z) * fz > 0 && once('b' + b.id)) lean(S, b, c.id);
  if (S.t > w.until) m.swing = null;
}
function shoved(S, c, b, fx, fz, run, force) {
  const clerk = isClerk(b), m = mem(b), dizzy = S.t < m.dizzy, behind = run && Math.sin(b.yaw) * fx + Math.cos(b.yaw) * fz > 0.4;
  const loaded = clerk ? !!b.hold && b.hold.k !== THING.MOP : false;
  if (!clerk && isBoss(b.kind)) return;
  let power = loaded || dizzy || behind ? 1.1 : 0.75;
  if (power >= 1 && force < 1) power = dizzy ? 1 : 0.95; // the charmer needs two
  else if (power < 1) power = Math.min(0.98, power * force);
  const was = canHit(S, b, c.id);
  knock(S, b, { x: fx, z: fz, power, by: c.id, how: 'shove', seconds: TUNE.shove.down });
  if (!was) return;
  b.vx *= Math.max(1, force);
  b.vz *= Math.max(1, force);
}
/** Starts the lunge. who, npc: whom the pusher sees in front of them, that one is hit from a little farther away. */
export function startShove(S, c, who = -1, npc = -1) {
  const m = mem(c), run = Math.hypot(c.vx, c.vz) > 3.4;
  m.lunge = TUNE.shove.time;
  m.swing = { hit: [], run, until: S.t + TUNE.shove.time * 1000 + 60, who, npc };
  guard.allow(m.guard, TUNE.shove.lunge + 0.4);
}

// ------------------------------------------------------------------------------------------------ the slap

/** Everything in front, closest person first. @returns {boolean} something was hit */
export function slap(S, c, who = -1, npc = -1) {
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), slack = remote(S, c) ? 0.25 : 0, T = TUNE.slap;
  let best = null, near = 9;
  for (const b of [...S.clerks, ...S.npcs]) {
    if (b === c || b.y > 1) continue;
    const dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz) || 0.01, seen = isClerk(b) ? who === b.id : npc === b.id, cos = (dx * fx + dz * fz) / d;
    if (d > T.reach + (seen ? 0.7 : slack) || (cos < (seen ? 0 : 0.35) && d > 0.45)) continue;
    const score = d - 0.4 * cos - (seen ? 1 : 0);
    if (score < near) (near = score), (best = b);
  }
  // Something flies past: home run.
  const ball = S.items.find((i) => i.fly && i.air && i.y > 0.3 && !(i.by === c.id && S.t - i.born < 300) && Math.hypot(i.x - c.x, i.z - c.z) < T.reach && (i.x - c.x) * fx + (i.z - c.z) * fz > 0);
  if (ball) Object.assign(ball, { vx: fx * 10, vz: fz * 10, vy: 4.5, by: c.id, born: S.t, byT: S.t, to: null, hits: null, fx: c.x, fz: c.z });
  if (best) return slapped(S, c, best, fx, fz), true;
  const px = c.x + fx * 0.75, pz = c.z + fz * 0.75;
  for (const s of S.core.solids) {
    if (!inBox(s, px, pz, 0.05)) continue;
    if (s.kind === 'rack') {
      const along = S.layout.racks[s.ref].axis === 'x' ? fz : fx;
      if (Math.abs(along) > 0.45) return pushRack(S, s.ref, TUNE.rack.push.slap, along, c.id), true;
    }
    if (s.kind === 'till' && S.tills[s.ref].jam) return (S.tills[s.ref].jam = false), true;
  }
  for (const k of S.carts)
    if (k.load.length && Math.hypot(k.x - c.x, k.z - c.z) < 1.35 && (k.x - c.x) * fx + (k.z - c.z) * fz > 0) return swat(S, c, k, fx, fz), true;
  return !!ball;
}
/** The top of the load goes flying. */
function swat(S, c, k, fx, fz) {
  const h = unloadCart(k);
  if (h) addItem(S, { t: h.k, a: h.a, n: h.n, by: c.id, x: k.x, y: 0.9, z: k.z, vx: fx * 4 + S.rng.range(-1.5, 1.5), vy: 3.6, vz: fz * 4 + S.rng.range(-1.5, 1.5) }).air = false;
}
function slapped(S, c, b, fx, fz) {
  const clerk = isClerk(b), m = mem(c), T = TUNE.slap, key = (clerk ? 'p' : 'n') + b.id, was = m.combo[key];
  if (!clerk && isBoss(b.kind)) return void fact(S, 'hit', { by: c.id, how: 'slap', who: -1, npc: b.id, down: 0, x: b.x, z: b.z });
  const n = was && S.t - was.t < T.comboFor * 1000 ? was.n + 1 : 1, open = canHit(S, b, c.id), kind = clerk && S.lobby?.opts?.fire === false && friends(S, b, c.id);
  m.combo[key] = { n: n >= T.combo ? 0 : n, t: S.t };
  if (n >= T.combo && open) return void knock(S, b, { x: fx, z: fz, power: 1.15, by: c.id, how: 'slap', seconds: TUNE.down.item });
  if (open && !kind && clerk && b.hold && b.hold.k !== HOLD.BIG) disarm(S, b, fx, fz);
  fact(S, 'hit', { by: c.id, how: 'slap', who: clerk ? b.id : -1, npc: clerk ? -1 : b.id, down: 0, x: b.x, z: b.z });
  if (open) stumble(S, b, T.flinch, c.id), (b.vx = fx * 2.4), (b.vz = fz * 2.4);
}
/** Whatever they hold is in the air now. People and carts get loose. */
const disarm = (S, b, fx, fz) => (b.hold.k >= HOLD.CLERK ? letGo(S, b) : dropHold(S, b, { x: fx, z: fz }));
/** Wake up, get up, step out: control back by the player's own wish. */
export function wake(S, c) {
  placeClerk(S, c, c.x, c.z);
  fact(S, 'nap', { who: c.id, on: 0 });
}
