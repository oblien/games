// The network carries physical state and changes in intent. Each display owns
// its animation clocks. Never feed an extrapolated model back into game rules.
import { validPose, clamp } from './island.js';
import { deltaAngle } from './drive.js';

const { abs, hypot, round, exp, min } = Math;
const flags = [
  'brake',
  'armed',
  'grounded',
  'glide',
  'flying',
  'boost',
  'cast',
  'wave',
  'sliding',
  'crown',
];
const limit = 0.26;
const speed = (d, dt) => (dt > 0 ? round((d / dt) * 16) / 16 : 0);

export function movement(p, x, y, z, dt, cast, wave) {
  let vx = speed(p.x - x, dt),
    vy = speed(p.y - y, dt),
    vz = speed(p.z - z, dt);
  // A warp or spawn is a discontinuity, not a velocity.
  if (hypot(vx, vz) > 52 || abs(vy) > 40) vx = vy = vz = 0;
  return {
    x: p.x,
    y: p.y,
    z: p.z,
    yaw: p.yaw,
    vx,
    vy,
    vz,
    vehicle: p.vehicle,
    dragon: p.dragon,
    speed: p.vehicle >= 0 ? p.speed : 0,
    steer: p.vehicle >= 0 ? p.steer : 0,
    brake: !!p.brake,
    armed: !!p.armed,
    grounded: !!p.grounded,
    glide: !!p.glide,
    sliding: !!p.sliding,
    crown: !!p.crown,
    flying: !!p.flying,
    boost: p.boost > 0,
    cast,
    wave,
  };
}

export const inMotion = (q) => !!(q.vx || q.vy || q.vz);

// Send direction/speed changes and corrections, with checkpoints every 180 ms
// during predictable motion. A stationary character needs no periodic poses.
export function needsCorrection(last, q, age) {
  if (!last || q.vehicle !== last.vehicle || q.dragon !== last.dragon) return true;
  if (flags.some((k) => last[k] !== q[k])) return true;
  if (inMotion(last) !== inMotion(q) || (age >= 0.18 && inMotion(q))) return true;
  if (
    abs(deltaAngle(q.yaw, last.yaw)) > 0.017 ||
    abs(q.steer - last.steer) > 0.05 ||
    abs(q.speed - last.speed) > 0.35
  )
    return true;
  if (hypot(q.vx - last.vx, q.vy - last.vy, q.vz - last.vz) > 0.4) return true;
  return (
    hypot(q.x - last.x - last.vx * age, q.y - last.y - last.vy * age, q.z - last.z - last.vz * age) > 0.045
  );
}

export function acceptMotion(peer, input, time) {
  if (!input || typeof input !== 'object') return false;
  const q = { vx: 0, vy: 0, vz: 0, ...input, walk: 0 };
  if (
    !validPose(q) ||
    ![q.vx, q.vy, q.vz].every(Number.isFinite) ||
    hypot(q.vx, q.vz) > 52 ||
    abs(q.vy) > 40 ||
    flags.some((k) => q[k] !== undefined && typeof q[k] !== 'boolean')
  )
    return false;
  const a = peer.pose;
  if (
    !peer.pending ||
    q.vehicle !== a.vehicle ||
    q.dragon !== a.dragon ||
    hypot(q.x - a.x, q.y - a.y, q.z - a.z) > 12
  ) {
    Object.assign(a, { x: q.x, y: q.y, z: q.z, yaw: q.yaw, walk: 0, bank: 0, wingSpeed: 0, vy: 0 });
  }
  peer.received = time;
  peer.pending = q;
  return true;
}

// Start from the last physical anchor, advance locally between updates, then
// smooth a small error. Limit speculation when the other client disappears.
export function advanceMotion(peer, time, dt) {
  const q = peer.pending,
    a = peer.pose;
  if (!q) return false;
  const elapsed = Math.max(0, time - peer.received);
  const age = min(elapsed, limit),
    step = clamp(limit - elapsed + dt, 0, min(age, dt));
  const f = 1 - exp(-dt * 18);
  a.x += q.vx * step;
  a.y += q.vy * step;
  a.z += q.vz * step;
  a.x += (q.x + q.vx * age - a.x) * f;
  a.y += (q.y + q.vy * age - a.y) * f;
  a.z += (q.z + q.vz * age - a.z) * f;
  const turn = deltaAngle(q.yaw, a.yaw) * f;
  a.yaw += turn;
  const v = elapsed < limit ? hypot(q.vx, q.vz) : 0;
  a.runSpeed = v;
  a.sprinting = q.vehicle < 0 && q.dragon < 0 && !q.flying && v > 8.5;
  a.swimming = !!q.grounded && q.y <= -0.35;
  a.speed = elapsed < limit ? q.speed || 0 : 0;
  a.steer = q.steer || 0;
  a.dragon = q.dragon ?? -1;
  a.vehicle = q.vehicle ?? -1;
  for (const k of flags) a[k] = !!q[k];
  a.sliding = a.sliding && a.grounded && !a.flying && v > 1;
  a.vy += ((elapsed < limit ? q.vy : 0) - a.vy) * f;
  a.wingSpeed += (v - a.wingSpeed) * f;
  a.bank +=
    ((a.flying && dt ? clamp((-turn / dt) * 0.22, -0.66, 0.66) : 0) - a.bank) * (1 - exp(-dt * 5.2));
  a.walk += dt * (a.dragon >= 0 ? a.wingSpeed * 1.35 : min(19, (v * 13) / 7.6));
  return v > 0.08;
}
