// Shopping carts: pushed, ridden, loaded, launched, crashed. Private fields: vx vz (rolling on its own), units (goods per box in the load),
// ram { by, until } (who launched it), hitAt (cooldown per crash).
import { ACT, CS, FX, HOLD, NS } from '../protocol.js';
import { GOODS, THING, massOf } from '../data/goods.js';
import { TUNE } from '../data/tune.js';
import { collide, turnTo } from './body.js';
import { fact } from './emit.js';
import { inBox, onIce } from './layout.js';
import { clerkOf, dist, has, mem } from './state.js';
import { act, canHit, isClerk, knock, launch, leaveCart, regain } from './people.js';
import { pushRack } from './racks.js';
import { addItem } from './items.js';

const C = TUNE.cart, LOADED = 16;
/** A cart holds 6 goods or 4 boxes. With a colleague in it only 2 goods. */
const weight = (code) => (code >= LOADED ? 3 : 2);
export const cartRoom = (k, t) => !k.tip && k.load.length < 6 && (t < GOODS.length || t === THING.BOX) && k.load.reduce((n, v) => n + weight(v), 0) + (t === THING.BOX ? 3 : 2) <= (k.rider >= 0 ? 4 : 12);
export function loadCart(k, it) {
  k.load.push(it.t === THING.BOX ? (it.a & 15) + LOADED : it.t);
  (k.units ??= [])[k.load.length - 1] = it.t === THING.BOX ? it.n || TUNE.box.units : 1;
}
/** Take the last thing out of a cart. @returns {{k:number,a:number,n:number}|null} something for the hands */
export function unloadCart(k) {
  if (!k.load.length) return null;
  const n = k.units?.[k.load.length - 1] ?? 0, code = k.load.pop();
  if (k.units) k.units.length = k.load.length;
  return code >= LOADED ? { k: THING.BOX, a: code - LOADED, n: n || TUNE.box.units } : { k: code, a: 0, n: 0 };
}
export const cartOf = (S, id) => S.carts.find((k) => k.id === id);

export function takeCart(S, c, k) {
  if (k.by >= 0 || c.hold) return false;
  k.tip = false;
  k.by = c.id;
  k.vx = k.vz = 0;
  k.ram = null;
  c.hold = { k: HOLD.CART, a: k.id };
  c.yaw = Math.atan2(k.x - c.x, k.z - c.z);
  act(c, ACT.CATCH, 0.2);
  fact(S, 'take', { by: c.id, t: -1, cart: k.id, from: 'floor', x: k.x, z: k.z });
  return true;
}
export function hopIn(S, c, k) {
  if (k.rider >= 0 || k.tip || c.hold?.k >= HOLD.CLERK || k.load.reduce((n, v) => n + weight(v), 0) > 4) return false;
  k.rider = c.id;
  c.st = CS.RIDE;
  c.stT = 0;
  c.f = (c.f + 1) & 7;
  Object.assign(mem(c), { last: null, ex: 0, ez: 0, lunge: 0 });
  fact(S, 'ride', { cart: k.id, who: c.id, by: k.by });
  return true;
}
/** Shove with a cart in the hands: off it goes. */
export function launchCart(S, c, k) {
  const v = C.ram + Math.hypot(c.vx, c.vz) * 0.35;
  Object.assign(k, { by: -1, vx: Math.sin(c.yaw) * v, vz: Math.cos(c.yaw) * v, yaw: c.yaw, ram: { by: c.id, until: S.t + 2500 } });
  c.hold = null;
}

export function stepCarts(S, dt) {
  for (const k of S.carts) {
    k.vx ??= 0;
    k.vz ??= 0;
    const c = k.by >= 0 ? clerkOf(S, k.by) : null;
    if (k.by >= 0 && !(c && c.hold?.k === HOLD.CART && c.hold.a === k.id && c.st === CS.WALK)) k.by = -1;
    if (k.by >= 0) {
      k.x = c.x + Math.sin(c.yaw) * C.ahead;
      k.z = c.z + Math.cos(c.yaw) * C.ahead;
      collide(k, C.r * 0.8, S.core.solids);
      k.yaw = c.yaw;
      k.vx = c.vx;
      k.vz = c.vz;
      k.v = Math.hypot(c.vx, c.vz);
      bump(S, k, k.v, c.id, dt);
    } else if (Math.abs(k.vx) + Math.abs(k.vz) > 0.05 || Math.abs(S.env.deck) > 0.55) roll(S, k, dt);
    else k.v = k.vx = k.vz = 0;
    const r = k.rider >= 0 ? clerkOf(S, k.rider) : null;
    if (k.rider >= 0 && (!r || r.st !== CS.RIDE)) k.rider = -1;
    else if (r) {
      // The rider looks where they want to throw.
      const i = S.inputs[r.id];
      Object.assign(r, { x: k.x, z: k.z, y: 0.45, vx: k.vx, vz: k.vz });
      if (i?.y != null && !(r.bot && Math.hypot(i.m[0], i.m[1]) < 0.1)) r.yaw = turnTo(r.yaw, i.p || i.f !== undefined ? i.y : Math.atan2(i.m[0], i.m[1]), 12 * dt);
    }
  }
  for (const c of S.clerks) if (c.st === CS.RIDE && !S.carts.some((k) => k.rider === c.id)) regain(S, c);
}
function roll(S, k, dt) {
  const ice = onIce(S.layout, k.x, k.z), ram = k.ram && S.t < k.ram.until, drag = ice ? 0.5 : k.tip ? 6 : ram ? 1.2 : C.drag * 1.5;
  k.vx += (S.env.deck || 0) * 5 * dt;
  let v = Math.hypot(k.vx, k.vz);
  const next = Math.max(0, v - drag * dt);
  if (v > 0) (k.vx *= next / v), (k.vz *= next / v);
  v = k.v = next;
  if (v > 0.6 && !k.tip) k.yaw = turnTo(k.yaw, Math.atan2(k.vx, k.vz), (ram ? 12 : 3) * dt);
  const steps = Math.max(1, Math.ceil((v * dt) / 0.25));
  for (let i = 0; i < steps; i++) {
    k.x += (k.vx * dt) / steps;
    k.z += (k.vz * dt) / steps;
    if (bump(S, k, v, k.ram?.by ?? -1, dt / steps)) return;
    const hit = collide(k, C.r, S.core.solids);
    k.x = Math.max(C.r, Math.min(S.layout.w - C.r, k.x));
    k.z = Math.max(C.r, Math.min(S.layout.d - C.r, k.z));
    if (hit) {
      const into = Math.max(hit & 1 ? Math.abs(k.vx) : 0, hit & 2 ? Math.abs(k.vz) : 0);
      if (into > C.crash) return crash(S, k, into);
      if (hit & 1) k.vx *= -0.3;
      if (hit & 2) k.vz *= -0.3;
    }
  }
}
/** What the front of a cart does to people and shelves. @returns {boolean} true: it crashed */
function bump(S, k, v, by, dt) {
  if (v > 2.8)
    for (const b of [...S.clerks, ...S.npcs]) {
      if (b.y > 0.6 || b.id === by && isClerk(b) || (isClerk(b) && b.id === k.rider) || Math.hypot(b.x - k.x, b.z - k.z) > C.r + 0.34) continue;
      const m = mem(b), key = 'c' + k.id;
      if (m[key] > S.t || !canHit(S, b, by)) continue;
      m[key] = S.t + 700;
      const side = { x: b.x - k.x + k.vx * 0.12, z: b.z - k.z + k.vz * 0.12 };
      knock(S, b, { ...side, power: v > 4.2 ? (k.ram ? 1.3 : 1.05) : 0.7, by, how: 'cart', seconds: TUNE.down.item });
      k.vx *= 0.75;
      k.vz *= 0.75;
    }
  // Loose goods get kicked out of the way.
  if (v > 2) for (const it of S.items) if (!it.fly && it.t !== THING.MOP && Math.hypot(it.x - k.x, it.z - k.z) < C.r + 0.12) Object.assign(it, { fly: true, air: false, soft: true, vx: k.vx * 0.9 + S.rng.range(-1, 1), vz: k.vz * 0.9 + S.rng.range(-1, 1), vy: 0, y: 0, by: by >= 0 ? by : it.by, byT: S.t });
  if (v < C.crashSlow || S.t < (k.hitAt ?? 0)) return false;
  // Shelves: the solid is just ahead of the basket.
  const px = k.x + (k.vx / v) * (C.r + 0.12 + v * dt), pz = k.z + (k.vz / v) * (C.r + 0.12 + v * dt);
  for (const s of S.core.solids) {
    if (s.h < 0.5 || !inBox(s, px, pz)) continue;
    k.hitAt = S.t + 800;
    if (s.kind === 'rack') {
      const spot = S.layout.racks[s.ref], along = spot.axis === 'x' ? k.vz : k.vx, P = TUNE.rack.push;
      if (Math.abs(along) > v * 0.5) pushRack(S, s.ref, Math.min(P.max, Math.max(P.cartBase + P.cartPerMs * Math.max(0, v - P.cartFrom), has(S, 'engines', spot.team < 0 ? 0 : spot.team) && v > 5 ? TUNE.rack.fall + 20 : 0)), along, by);
    }
    const into = Math.abs(px - (px - k.vx * dt)) > 0 && (px <= s.x0 + 0.5 || px >= s.x1 - 0.5) ? Math.abs(k.vx) : Math.abs(k.vz);
    if (Math.max(into, v * 0.8) > C.crash) return crash(S, k, v), true;
    return false;
  }
  return false;
}
/** The load goes on without the cart. So does the colleague in it. */
export function crash(S, k, v) {
  const by = k.ram?.by ?? k.by, len = Math.hypot(k.vx, k.vz) || 1, dx = k.vx / len, dz = k.vz / len, pusher = k.by >= 0 ? clerkOf(S, k.by) : null;
  fact(S, 'crash', { cart: k.id, by, v, x: k.x, z: k.z });
  let h;
  while ((h = unloadCart(k))) addItem(S, { t: h.k, a: h.a, n: h.n, by, x: k.x - dx * 0.2, y: 0.9, z: k.z - dz * 0.2, vx: dx * v * 0.3 + S.rng.range(-2, 2), vy: S.rng.range(3, 4.5), vz: dz * v * 0.3 + S.rng.range(-2, 2), soft: true }).air = false;
  const rider = k.rider >= 0 ? clerkOf(S, k.rider) : null;
  k.rider = -1;
  if (rider && rider.st === CS.RIDE) {
    leaveCart(S, rider);
    Object.assign(rider, { x: k.x, z: k.z, y: 1.2 });
    launch(S, rider, dx * Math.min(8, v * 0.8), 5.2, dz * Math.min(8, v * 0.8), by);
  }
  if (pusher) {
    k.by = -1;
    pusher.hold = null;
    knock(S, pusher, { x: -dx, z: -dz, power: 0.6, by: -1, how: 'cart' });
  }
  k.vx *= -0.25;
  k.vz *= -0.25;
  if (v > 7) {
    k.tip = true;
    k.yaw += S.rng.range(-0.8, 0.8);
  }
  k.ram = null;
}
/** A shove against a cart that stands there. */
export function kickCart(S, k, dx, dz, by, v = 7) {
  if (k.by >= 0) {
    const c = clerkOf(S, k.by);
    if (c) c.hold = null;
    k.by = -1;
  }
  k.tip = false;
  Object.assign(k, { vx: dx * v, vz: dz * v, ram: { by, until: S.t + 1800 } });
}
void [FX, NS, dist, massOf];
