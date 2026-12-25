// How a person moves: on the sand, on the back, through the air. The page of the player and the host run the same functions.
import { AIR, BACK, FOOT, WORM } from '../tune.js';
import { bendAt, clamp, liftAt, nearestBody, pathAt, radiusAt, wrap } from './worm.js';
import { rockAt } from './arena.js';

export const ST = { FOOT: 0, AIR: 1, ROPE: 2, BACK: 3, SEAT: 4, BELLY: 5, OUT: 6 };
const hit = {};

/**
 * One step on the sand. b: {x, z, vx, vz, kx, kz, dash, yaw}. kx, kz: a push that fades. dash: seconds of dash left.
 * mx, mz: wanted direction in the world, length 0..1.
 */
export function moveFoot(b, mx, mz, dt, arena, worms) {
  const len = Math.hypot(mx, mz);
  if (len > 1) (mx /= len), (mz /= len);
  if (b.dash > 0) {
    const v = FOOT.dash / FOOT.dashTime, part = Math.min(dt, b.dash);
    b.x += Math.sin(b.dashYaw) * v * part;
    b.z += Math.cos(b.dashYaw) * v * part;
    b.vx = Math.sin(b.dashYaw) * FOOT.speed;
    b.vz = Math.cos(b.dashYaw) * FOOT.speed;
    b.dash = Math.max(0, b.dash - dt);
  } else {
    // Downhill is faster, uphill slower
    const slope = (arena.ground(b.x + mx * 1.5, b.z + mz * 1.5) - arena.ground(b.x, b.z)) / 1.5;
    const v = FOOT.speed * clamp(1 - slope * FOOT.uphill, 0.75, 1.3), step = FOOT.accel * dt;
    const dx = mx * v - b.vx, dz = mz * v - b.vz, d = Math.hypot(dx, dz), k = d > step ? step / d : 1;
    b.vx += dx * k;
    b.vz += dz * k;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    if (len > 0.1) b.yaw = Math.atan2(mx, mz);
  }
  b.x += b.kx * dt;
  b.z += b.kz * dt;
  const fade = Math.exp(-6 * dt);
  b.kx *= fade;
  b.kz *= fade;
  // The body of a worm is a wall that walks. It carries nobody, it moves people aside.
  for (const w of worms) {
    if ((w.x - b.x) ** 2 + (w.z - b.z) ** 2 > (WORM.length + 8) ** 2) continue;
    const d = nearestBody(w, b.x, b.z, hit), room = radiusAt(hit.along) * 0.92 + FOOT.radius;
    if (d >= room || hit.off < -4 || hit.off > 5) continue;
    const k = d > 0.01 ? room / d : 1;
    b.x = hit.x + (d > 0.01 ? (b.x - hit.x) * k : room);
    b.z = hit.z + (b.z - hit.z) * k;
  }
  const out = Math.hypot(b.x, b.z);
  if (out > arena.radius) (b.x *= arena.radius / out), (b.z *= arena.radius / out);
}

/**
 * One step on the back. p: {a, u, hold, grip}. ma: -1 towards the head, 1 towards the tail. mu: 1 to the right.
 * s: metres travelled of the worm in the picture of this player, v its speed, windy: it lunges.
 * Returns true when he walked over the edge.
 */
export function moveBack(p, ma, mu, wantHold, w, s, v, windy, dt) {
  const len = Math.hypot(ma, mu);
  if (len > 1) (ma /= len), (mu /= len);
  if (p.hold) {
    p.grip -= dt;
    p.hold = wantHold && p.grip > 0;
  } else {
    p.grip = Math.min(BACK.hold, p.grip + BACK.regain * dt);
    p.hold = wantHold && p.grip > BACK.again;
  }
  if (p.hold) return false;
  const pace = windy ? BACK.windy : 1, r = radiusAt(p.a);
  p.a = clamp(p.a + ma * BACK.speed * (ma < 0 ? pace : 1) * dt, 2.5, WORM.length + 1);
  // Bends throw people outwards, the round sides let them slide down
  let slip = -bendAt(w, s - p.a) * v * v * BACK.whip;
  if (Math.abs(p.u) > BACK.slope) slip += Math.sign(p.u) * (Math.abs(p.u) - BACK.slope) * BACK.slide;
  p.u += ((mu * BACK.side + slip) / r) * dt;
  return Math.abs(p.u) > BACK.edge || p.a > WORM.length - 1.5;
}
/** Must somebody at this place hold on right now? 0 no, 1 the back shoots up, 2 it is under the sand. */
export function danger(w, a, s, v) {
  if (pathAt(w, s - a, hit).off < BACK.buried) return 2;
  return liftAt(w, s - a, v) > BACK.rise ? 1 : 0;
}

/** Free flight. b: {x, y, z, vx, vy, vz}. Returns true on landing. */
export function moveAir(b, dt, arena) {
  b.vy -= AIR.gravity * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.z += b.vz * dt;
  const out = Math.hypot(b.x, b.z);
  if (out > arena.radius) {
    // The cliffs throw people back in
    (b.x *= arena.radius / out), (b.z *= arena.radius / out);
    const n = (b.vx * b.x + b.vz * b.z) / arena.radius;
    if (n > 0) (b.vx -= (1.5 * n * b.x) / arena.radius), (b.vz -= (1.5 * n * b.z) / arena.radius);
  }
  const floor = arena.floor(b.x, b.z);
  if (b.vy < 0 && b.y <= floor) {
    b.y = floor;
    return true;
  }
  return false;
}

/** Best place on a worm for the hook of somebody who stands at x, z and looks along yaw. null when none is in reach. */
export function hookSpot(worms, arena, x, z, yaw, range, out = {}) {
  let best = null, score = 1e9;
  for (const w of worms) {
    if ((w.x - x) ** 2 + (w.z - z) ** 2 > (WORM.length + range) ** 2) continue;
    for (let a = 5; a <= WORM.length - 6; a += 2) {
      pathAt(w, w.s - a, hit);
      const dx = hit.x - x, dz = hit.z - z, d = Math.sqrt(dx * dx + dz * dz);
      if (hit.off < -2.5 || d > range) continue;
      const turn = Math.abs(wrap(Math.atan2(dx, dz) - yaw)), v = d + (turn > 1.4 ? 14 : turn * 4) + a * 0.12;
      if (v < score) (score = v), (best = out), (out.w = w.id), (out.a = a), (out.d = d);
    }
  }
  return best;
}
export { rockAt };
