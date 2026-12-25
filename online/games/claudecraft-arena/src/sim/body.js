// How a body moves. The host runs it for everybody, every device runs it for its own body, so both get the same path.
// Nothing here knows about health, cooldowns or the network.
import { collide } from './arena.js';

/**
 * @typedef {object} Body
 * @property {number} x @property {number} y @property {number} z @property {number} yaw
 * @property {number} vx @property {number} vz
 * @property {number} radius
 * @property {Drive|null} drive motion that ignores the stick: dash, knockback, slip, hop
 */
/**
 * @typedef {object} Drive
 * @property {'dash'|'leap'|'knock'|'slip'|'flutter'|'push'} kind
 * @property {number} vx @property {number} vz metres per second at the start
 * @property {number} left seconds @property {number} time full length in seconds
 * @property {number} hop top of the arc in metres, 0 = stays on the ground
 * @property {number} drag 0 = constant speed, 1 = slows down to nothing at the end
 */

const ACCEL = 70, BRAKE = 55, RUN = 7;

/** Distance a drive covers without walls. */
export const driveLength = (d) => Math.hypot(d.vx, d.vz) * d.time * (1 - d.drag / 2);

/** Make a drive that covers `distance` metres in direction (dx, dz). */
export function makeDrive(kind, dx, dz, distance, time, { hop = 0, drag = kind === 'knock' || kind === 'slip' || kind === 'push' ? 0.8 : 0 } = {}) {
  const n = Math.hypot(dx, dz) || 1, speed = distance / (time * (1 - drag / 2));
  return { kind, vx: (dx / n) * speed, vz: (dz / n) * speed, left: time, time, hop, drag };
}

/**
 * Advance one body.
 * @param {string} arena @param {Body} b
 * @param {{ x: number, z: number, yaw: number|null }} want direction in world space, length 0..1
 * @param {number} speed metres per second at full stick, 0 = rooted
 * @param {number} dt seconds @param {boolean} [room] gate closed, see collide()
 * @returns {{ kind: string, nx: number, nz: number, speed: number }|null} contact with a wall or solid
 */
export function stepBody(arena, b, want, speed, dt, room = false) {
  const d = b.drive;
  if (d) {
    const share = Math.max(0, d.left / d.time), k = 1 - d.drag * (1 - share);
    b.vx = d.vx * k;
    b.vz = d.vz * k;
    d.left -= dt;
    b.y = d.hop ? Math.max(0, 4 * d.hop * share * (1 - share)) : 0;
    if (d.left <= 0) {
      b.drive = null;
      b.y = 0;
      if (d.kind === 'knock' || d.kind === 'slip') b.vx = b.vz = 0;
      // A dash ends in a run, not in a slide of several metres.
      const over = Math.hypot(b.vx, b.vz) / RUN;
      if (over > 1) (b.vx /= over), (b.vz /= over);
    }
  } else {
    const tx = want.x * speed, tz = want.z * speed, dx = tx - b.vx, dz = tz - b.vz, gap = Math.hypot(dx, dz);
    const most = (tx || tz ? ACCEL : BRAKE) * dt;
    if (gap <= most) (b.vx = tx), (b.vz = tz);
    else (b.vx += (dx / gap) * most), (b.vz += (dz / gap) * most);
    if (b.y > 0) b.y = Math.max(0, b.y - 9 * dt);
    if (want.yaw != null && speed > 0) b.yaw = turn(b.yaw, want.yaw, 14 * dt);
  }
  b.x += b.vx * dt;
  b.z += b.vz * dt;
  const v = { x: b.vx, z: b.vz };
  const hit = collide(arena, b, v, b.radius, room);
  if (hit) {
    b.vx = v.x;
    b.vz = v.z;
    // A wall ends a flight. The caller decides whether it hurt (hit.speed).
    if (b.drive && hit.speed > 3) b.drive = b.y > 0.3 ? { ...b.drive, vx: v.x * 0.3, vz: v.z * 0.3 } : null;
  }
  return hit;
}

/** Turn an angle towards another by at most `most` radians. */
export function turn(from, to, most) {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  const next = from + Math.max(-most, Math.min(most, d));
  return Math.atan2(Math.sin(next), Math.cos(next));
}

/** Bodies of living fighters push each other apart gently. Chickens pass through. */
export function separate(bodies, share = 0.5) {
  for (let i = 0; i < bodies.length; i++)
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i], b = bodies[j], dx = b.x - a.x, dz = b.z - a.z, min = a.radius + b.radius, d2 = dx * dx + dz * dz;
      if (d2 >= min * min || d2 < 1e-8) continue;
      const d = Math.sqrt(d2), push = ((min - d) / d) * 0.5 * share;
      a.x -= dx * push;
      a.z -= dz * push;
      b.x += dx * push;
      b.z += dz * push;
    }
}
