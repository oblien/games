// Walking and bumping into things. The host, the guests' own prediction, shoppers and bots all run exactly this file.
// No state of its own, no randomness, no clock.
import { TUNE } from '../data/tune.js';

const W = TUNE.walk;
export const turnTo = (from, to, most) => {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return from + Math.max(-most, Math.min(most, d));
};

/** Push a circle out of the boxes it touches. Boxes lower than its feet do not count. @returns {number} hits: 1 along x, 2 along z, 3 both */
export function collide(b, r, solids, y = 0) {
  let hit = 0;
  for (let pass = 0; pass < 2; pass++)
    for (const s of solids) {
      if (y >= s.h - 0.05 || b.x <= s.x0 - r || b.x >= s.x1 + r || b.z <= s.z0 - r || b.z >= s.z1 + r) continue;
      const cx = Math.max(s.x0, Math.min(b.x, s.x1)), cz = Math.max(s.z0, Math.min(b.z, s.z1));
      let dx = b.x - cx, dz = b.z - cz;
      const n = Math.hypot(dx, dz);
      if (n >= r) continue;
      if (n > 1e-5) {
        b.x = cx + (dx / n) * r;
        b.z = cz + (dz / n) * r;
        hit |= Math.abs(dx) > Math.abs(dz) ? 1 : 2;
      } else {
        // Inside the box: leave through the nearest side.
        const l = b.x - s.x0, rr = s.x1 - b.x, t = b.z - s.z0, d = s.z1 - b.z, m = Math.min(l, rr, t, d);
        if (m === l) (b.x = s.x0 - r), (hit |= 1);
        else if (m === rr) (b.x = s.x1 + r), (hit |= 1);
        else if (m === t) (b.z = s.z0 - r), (hit |= 2);
        else (b.z = s.z1 + r), (hit |= 2);
      }
    }
  return hit;
}

/**
 * One step of walking. Changes b.
 * @param {{x:number,z:number,vx:number,vz:number,yaw:number}} b
 * @param {number} mx wanted direction and strength in the world, length 0 to 1
 * @param {number} mz
 * @param {number} dt seconds, at most 0.05
 * @param {{speed?:number, mass?:number, ice?:boolean, pull?:number, face?:number|null, r?:number, solids:import('./layout.js').Solid[], cart?:boolean}} o
 *   speed: metres per second after all factors, see walkSpeed. pull: sideways acceleration along x (ferry). face: look here instead of where you go
 *   slick: standing in something slippery
 *   cart: turns slowly and only rolls forward
 */
export function walk(b, mx, mz, dt, o) {
  const len = Math.hypot(mx, mz), k = len > 1 ? 1 / len : 1, speed = o.speed ?? W.speed, mass = o.mass ?? 0;
  let wx = mx * k * speed, wz = mz * k * speed;
  if (o.cart) {
    if (len > 0.05) b.yaw = turnTo(b.yaw, Math.atan2(mx, mz), ((TUNE.cart.turn * Math.PI) / 180) * dt);
    const go = len > 0.05 ? Math.max(0.15, Math.cos(Math.atan2(mx, mz) - b.yaw)) * Math.min(1, len) * speed : 0;
    wx = Math.sin(b.yaw) * go;
    wz = Math.cos(b.yaw) * go;
  } else {
    const face = o.face ?? (len > 0.05 ? Math.atan2(mx, mz) : null);
    if (face !== null) b.yaw = turnTo(b.yaw, face, (W.turn / (1 + 0.35 * mass)) * dt);
  }
  const ease = 1 - Math.exp((-(o.ice ? W.iceGrip : o.slick ? W.slickGrip : W.grip) / (1 + 0.28 * mass)) * dt);
  b.vx += (wx - b.vx) * ease + (o.pull ?? 0) * dt;
  b.vz += (wz - b.vz) * ease;
  b.x += b.vx * dt;
  b.z += b.vz * dt;
  const hit = collide(b, o.r ?? W.r, o.solids);
  if (hit & 1) b.vx *= 0.2;
  if (hit & 2) b.vz *= 0.2;
  return hit;
}

/**
 * Everything a clerk does on its own feet in one step: walking, the lunge of a shove, a cart in front, the edge of the store.
 * Run by the host and by the player's own page with the same options, see feet() in sim/feet.js. @returns {number} hits like collide
 */
export function stepFeet(b, mx, mz, dt, o) {
  let hit;
  if (o.lunge > 0) {
    const v = TUNE.shove.lunge / TUNE.shove.time;
    b.vx = Math.sin(b.yaw) * v;
    b.vz = Math.cos(b.yaw) * v;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    hit = collide(b, W.r, o.solids);
    if (o.lunge <= dt + 1e-6) (b.vx *= 0.2), (b.vz *= 0.2); // and stop
  } else hit = walk(b, mx, mz, dt, o);
  if (o.cart) {
    // The basket rolls in front of the clerk. What stops the basket stops the clerk.
    const r = TUNE.cart.ahead, front = { x: b.x + Math.sin(b.yaw) * r, z: b.z + Math.cos(b.yaw) * r }, x = front.x, z = front.z;
    const bump = collide(front, TUNE.cart.r, o.solids);
    if (bump) {
      b.x += front.x - x;
      b.z += front.z - z;
      if (bump & 1) b.vx *= 0.3;
      if (bump & 2) b.vz *= 0.3;
      hit |= bump | 4;
      collide(b, W.r, o.solids);
    }
  }
  // Nobody walks out of the door. Things and thieves do, see items.js and life.
  if (o.w) {
    b.x = Math.max(W.r, Math.min(o.w - W.r, b.x));
    b.z = Math.max(W.r, Math.min(o.d - W.r, b.z));
  }
  return hit;
}

/** Soft push out of other people. Each side only moves itself, so everybody may run it. weight 0.5 shares the overlap */
export function pushApart(b, others, r = W.r, weight = 0.5) {
  for (const p of others) {
    if (p === b || p.y > 0.6) continue;
    const dx = b.x - p.x, dz = b.z - p.z, need = r + (p.r ?? W.r), n = Math.hypot(dx, dz);
    if (n >= need || n < 1e-4) continue;
    const push = (need - n) * weight;
    b.x += (dx / n) * push;
    b.z += (dz / n) * push;
  }
}

/**
 * Walking speed of a clerk from everything that changes it. The same on both sides, because all inputs are in the frame.
 * @param {{hold:{k:number,a:number}|null, fx:number, wind:number}} c @param {object} mod apron numbers merged with upgrades
 */
export function walkSpeed(c, mod, { FX, HOLD, THING }) {
  let v = W.speed * (mod.speed ?? 1);
  const k = c.hold?.k;
  if (k === THING.BOX) v *= W.box;
  if (k === HOLD.CLERK || k === HOLD.NPC) v *= mod.drag ?? W.drag;
  if (k === HOLD.CART) v = mod.cart ?? TUNE.cart.speed;
  if (c.hold && k !== HOLD.CART) v *= mod.carry ?? 1;
  if (c.wind > 0) v *= W.wind;
  if (c.fx & FX.HEN) v *= W.suit;
  if (c.fx & FX.STICKY) v *= W.sticky;
  if (c.fx & FX.FAST) v *= W.fast;
  if (c.fx & FX.JITTER) v *= W.jitter;
  if (c.fx & FX.ALLHANDS) v *= W.allHands;
  return v;
}
