// The free ball: flight, curve, turf, walls, posts, nets. Pure, so every client flies the same ball between two kicks. Owner: core.
import { ARENAS } from '../data/arenas.js';
import { BALL, MOVE } from '../data/tuning.js';
import { ZONE } from '../protocol.js';
import { flightStep } from './powers/flight.js';

/**
 * What the ball needs to know about the world. Host: envOf(w). Client: envOfFrame(frame).
 * @typedef {{arena:string,gravity:number,goalW:number,goalH:number,goalX:number,wind:[number,number],zones:any[],time:number}} BallEnv
 */
export const envOf = (w) => ({ arena: w.arena, gravity: w.env.gravity, goalW: w.goal.w, goalH: w.goal.h, goalX: w.goal.x, wind: w.env.wind, zones: w.zones, time: w.time });
/** The same from a snapshot head. */
export const envOfHead = (h, zones, arena, time) => ({ arena, gravity: h.gravity, goalW: h.goalW, goalH: h.goalH, goalX: h.goalX, wind: [h.windX, h.windZ], zones, time });

/**
 * Fly for dt seconds. Mutates o (x y z vx vy vz spin r flight ft). Calls hit(kind, speed, data) for 'turf' 'wall' 'post' 'net' 'goal' 'roof' 'rampart' 'bumper'.
 * 'goal' passes the team that scored and may come more than once: the caller decides whether it counts.
 */
export function stepBall(o, dt, env, hit) {
  const speed = Math.hypot(o.vx, o.vy, o.vz), n = Math.max(1, Math.min(6, Math.ceil((speed * dt) / 0.18))), h = dt / n;
  for (let i = 0; i < n; i++) substep(o, h, env, hit);
}
function substep(o, h, env, hit) {
  const a = ARENAS[env.arena], r = o.r;
  if (o.spin) {
    const k = BALL.curve * o.spin * h, vx = o.vx;
    o.vx += -o.vz * k; o.vz += vx * k;
    o.spin *= Math.exp(-BALL.spinDecay * h);
  }
  const straight = o.flight ? flightStep(o, h, env) : false; // true: no gravity this step
  const air = o.y > r + 0.02 || o.vy > 0.05;
  const wind = air ? 1 : 0.5;
  o.vx += env.wind[0] * wind * h; o.vz += env.wind[1] * wind * h;
  if (air) {
    if (!straight) o.vy -= BALL.gravity * env.gravity * h;
    const d = Math.exp(-BALL.airDrag * h);
    o.vx *= d; o.vz *= d;
  } else {
    const v = Math.hypot(o.vx, o.vz), next = Math.max(0, v * Math.exp(-BALL.rollDrag * h) - BALL.rollFriction * h), k = v > 1e-4 ? next / v : 0;
    o.vx *= k; o.vz *= k; o.vy = 0;
  }
  o.x += o.vx * h; o.y += o.vy * h; o.z += o.vz * h;
  if (o.y < r) {
    o.y = r;
    if (o.vy < -0.9) { hit?.('turf', -o.vy); o.vy *= -BALL.turfBounce; o.vx *= 0.985; o.vz *= 0.985; } else o.vy = 0;
  }
  if (a.roof && o.y > a.roof - r) { o.y = a.roof - r; hit?.('roof', o.vy); o.vy *= -0.7; }
  const bounce = a.wall, X = a.halfW - r, L = a.halfL;
  if (Math.abs(o.x) > X && Math.abs(o.z) < L) { const s = Math.sign(o.x); if (o.vx * s > 0) { hit?.('wall', Math.abs(o.vx)); o.vx *= -bounce; } o.x = s * X; }
  const cut = a.halfW + L - a.corner - r * 1.414, over = Math.abs(o.x) + Math.abs(o.z) - cut;
  if (over > 0 && Math.abs(o.x) > a.halfW - a.corner - 0.01) {
    const nx = Math.sign(o.x) * 0.7071, nz = Math.sign(o.z) * 0.7071, vn = o.vx * nx + o.vz * nz;
    o.x -= nx * over * 0.7071; o.z -= nz * over * 0.7071;
    if (vn > 0) { hit?.('wall', vn); o.vx -= nx * vn * (1 + bounce); o.vz -= nz * vn * (1 + bounce); }
  }
  goalFrame(o, a, env, hit);
  for (const z of env.zones) if (z.type === ZONE.rampart || z.type === ZONE.bumper) solid(o, z, hit);
}
function goalFrame(o, a, env, hit) {
  const side = Math.sign(o.z) || 1, L = a.halfL, dz = Math.abs(o.z) - L, half = env.goalW / 2, dx = o.x - env.goalX, r = o.r;
  if (dz < -1.2) return;
  // Posts and bar are round, 9 cm thick.
  const R = r + BALL.postRadius;
  for (const s of [-1, 1]) if (o.y < env.goalH) bump(o, env.goalX + s * half, null, side * L, R, hit);
  if (Math.abs(dx) < half) bump(o, null, env.goalH, side * L, R, hit);
  const inside = Math.abs(dx) < half && o.y < env.goalH;
  if (dz > -r && !o.inNet) {
    if (inside) { if (dz > r) { o.inNet = side; hit?.('goal', Math.hypot(o.vx, o.vy, o.vz), side < 0 ? 0 : 1); } }
    else if (o.vz * side > 0) { hit?.('wall', Math.abs(o.vz)); o.vz *= -a.wall; o.z = side * (L - r); }
    else if (dz > 0) o.z = side * (L - r);
  }
  if (o.inNet) {
    // Soft net: catches the ball, lets it drop.
    const back = L + a.goalDepth - r;
    if (Math.abs(o.z) > back) { if (o.vz * side > 0) hit?.('net', Math.abs(o.vz)); o.z = side * back; o.vz *= -0.12; o.vx *= 0.4; o.vy *= 0.4; }
    if (Math.abs(dx) > half - r) { o.x = env.goalX + Math.sign(dx) * (half - r); o.vx *= -0.15; }
    if (o.y > env.goalH - r) { o.y = env.goalH - r; o.vy = Math.min(0, o.vy); }
    if (dz < -r) o.inNet = 0;
  }
}
/** Round bar along the axis whose coordinate is null. */
function bump(o, px, py, pz, R, hit) {
  const nx = px === null ? 0 : o.x - px, ny = py === null ? 0 : o.y - py, nz = o.z - pz, d = Math.hypot(nx, ny, nz);
  if (d >= R || d < 1e-5) return;
  const x = nx / d, y = ny / d, z = nz / d, vn = o.vx * x + o.vy * y + o.vz * z;
  o.x += x * (R - d); o.y += y * (R - d); o.z += z * (R - d);
  if (vn < 0) { hit?.('post', -vn); const k = (1 + BALL.postBounce) * vn; o.vx -= x * k; o.vy -= y * k; o.vz -= z * k; }
}
/** Ramparts (boxes, height from data) and bumpers (posts that shoot back). */
function solid(o, z, hit) {
  if (o.y - o.r > (z.type === ZONE.rampart ? 1.9 : 1.1)) return;
  if (z.type === ZONE.bumper) {
    const dx = o.x - z.x, dz = o.z - z.z, d = Math.hypot(dx, dz), R = z.r + o.r;
    if (d < R && d > 1e-4) { o.x = z.x + (dx / d) * R; o.z = z.z + (dz / d) * R; o.vx = (dx / d) * 14; o.vz = (dz / d) * 14; hit?.('bumper', 14); }
    return;
  }
  const s = Math.sin(z.yaw), c = Math.cos(z.yaw), dx = o.x - z.x, dz = o.z - z.z, along = dx * s + dz * c, side = dx * c - dz * s, A = z.d + o.r, S = z.r + o.r;
  if (Math.abs(along) >= A || Math.abs(side) >= S) return;
  if (A - Math.abs(along) < S - Math.abs(side)) push(o, Math.sign(along) * s, Math.sign(along) * c, A - Math.abs(along), hit);
  else push(o, Math.sign(side) * c, -Math.sign(side) * s, S - Math.abs(side), hit);
}
function push(o, nx, nz, depth, hit) {
  o.x += nx * depth; o.z += nz * depth;
  const vn = o.vx * nx + o.vz * nz;
  if (vn < 0) { hit?.('rampart', -vn); o.vx -= nx * vn * 2; o.vz -= nz * vn * 2; }
}
/** Where a carried ball sits: in front of the boots, or in the Warden's hands (b.hands, from FLAG.holding on the client). */
export function carryPoint(b, size, sprint, out = {}) {
  const hands = b.hands ?? b.keeper, ahead = (sprint && !hands ? BALL.carrySprint : BALL.carryRun) * size + (hands ? -0.1 : 0);
  out.x = b.x + Math.sin(b.yaw) * ahead;
  out.z = b.z + Math.cos(b.yaw) * ahead;
  out.y = hands ? b.y + 1.15 : b.y + BALL.radius;
  return out;
}
/** Seconds until a falling ball is at height y, or 0. */
export function fallTime(o, y, gravity = 1) {
  const g = BALL.gravity * gravity, q = o.vy * o.vy + 2 * g * (o.y - y);
  return q <= 0 ? 0 : (o.vy + Math.sqrt(q)) / g;
}
export const reachHeight = (b) => b.y + MOVE.height * (b.mods?.size ?? 1);
