// Collision, lines of sight and the closing fire. Shared by the host's rules, by the prediction on every device and by bots.
// Pure functions on ARENAS from data/arenas.js. Ported from the captured arena module, extended with "what did I hit".
import { ARENAS, FIELD } from '../data/arenas.js';
import { ROUND } from '../data/rules.js';

/** Closest point of an ellipse to (px, pz). out = { x, z } */
export function onEllipse(px, pz, a, b, out) {
  const x = Math.abs(px), z = Math.abs(pz);
  let cx = Math.SQRT1_2, cz = Math.SQRT1_2;
  for (let i = 0; i < 4; i++) {
    const ex = ((a * a - b * b) * cx ** 3) / a, ez = ((b * b - a * a) * cz ** 3) / b;
    const rx = a * cx - ex, rz = b * cz - ez, qx = x - ex, qz = z - ez;
    const r = Math.hypot(rx, rz), q = Math.hypot(qx, qz) || 1e-9;
    cx = Math.min(1, Math.max(0, ((qx * r) / q + ex) / a));
    cz = Math.min(1, Math.max(0, ((qz * r) / q + ez) / b));
    const n = Math.hypot(cx, cz) || 1;
    cx /= n;
    cz /= n;
  }
  out.x = px < 0 ? -a * cx : a * cx;
  out.z = pz < 0 ? -b * cz : b * cz;
  return out;
}
const edge = { x: 0, z: 0 };
/** Is the point on the fighting floor? margin: metres kept from the fence */
export const inside = (x, z, margin = 0) => (x / (FIELD.rx - margin)) ** 2 + (z / (FIELD.rz - margin)) ** 2 <= 1;

/**
 * Push a body out of solids and keep it on the floor. Changes p.x, p.z and removes the speed that points into the wall.
 * @param {string} arena id @param {{x:number,z:number}} p @param {{x:number,z:number}|null} v @param {number} radius
 * @param {boolean} room true before the gate opens: the start room behind the gate counts as floor
 * @returns {{ kind: string, nx: number, nz: number, speed: number }|null} the hardest contact: what it was, its normal, and how fast the body ran into it
 */
export function collide(arena, p, v, radius, room = false) {
  let hit = null;
  const touch = (kind, nx, nz) => {
    const into = v ? v.x * nx + v.z * nz : 0;
    if (!hit || -into > hit.speed) hit = { kind, nx, nz, speed: Math.max(0, -into) };
    if (into < 0) {
      v.x -= into * nx;
      v.z -= into * nz;
    }
  };
  if (room && Math.abs(p.z) > FIELD.gate.z - 4) {
    const side = Math.sign(p.z), z = p.z * side, R = FIELD.room;
    const half = z > R.z - R.halfZ ? R.halfX : FIELD.gate.half;
    const x = Math.min(half - radius, Math.max(radius - half, p.x)), far = Math.min(R.z + R.halfZ - radius, z);
    if (x !== p.x) touch('fence', Math.sign(x - p.x), 0);
    if (far !== z) touch('fence', 0, -side);
    p.x = x;
    p.z = far * side;
    return hit;
  }
  for (let pass = 0; pass < 2; pass++) {
    for (const s of ARENAS[arena].solids) {
      const dx = p.x - s.x, dz = p.z - s.z, reach = s.r + radius, d2 = dx * dx + dz * dz;
      if (d2 >= reach * reach) continue;
      const d = Math.sqrt(d2) || 1e-6, nx = dx / d, nz = dz / d;
      p.x = s.x + nx * reach;
      p.z = s.z + nz * reach;
      touch(s.kind, nx, nz);
    }
    const a = FIELD.rx - radius, b = FIELD.rz - radius;
    if ((p.x / a) ** 2 + (p.z / b) ** 2 <= 1) break;
    onEllipse(p.x, p.z, a, b, edge);
    let nx = -edge.x / (a * a), nz = -edge.z / (b * b);
    const n = Math.hypot(nx, nz) || 1;
    nx /= n;
    nz /= n;
    p.x = edge.x;
    p.z = edge.z;
    touch(ARENAS[arena].fence, nx, nz);
  }
  return hit;
}

/** Entry and exit of a line through a circle as shares 0..1, or null */
function through(ax, az, bx, bz, cx, cz, r) {
  const dx = bx - ax, dz = bz - az, fx = ax - cx, fz = az - cz;
  const a = dx * dx + dz * dz, b = 2 * (fx * dx + fz * dz), c = fx * fx + fz * fz - r * r;
  if (a < 1e-9) return c < 0 ? [0, 1] : null;
  const d = b * b - 4 * a * c;
  if (d <= 0) return null;
  const s = Math.sqrt(d), t0 = (-b - s) / (2 * a), t1 = (-b + s) / (2 * a);
  return t1 <= 0 || t0 >= 1 ? null : [Math.max(0, t0), Math.min(1, t1)];
}
/** Can a see b? Heights are the chests of the bodies. */
export function sight(arena, ax, az, bx, bz, ay = 1.2, by = 1.2) {
  for (const s of ARENAS[arena].solids) {
    for (const [r, top] of [[s.r - 0.12, s.low], [s.shaft - 0.12, s.high]]) {
      const t = through(ax, az, bx, bz, s.x, s.z, r);
      if (t && Math.min(ay + (by - ay) * t[0], ay + (by - ay) * t[1]) < top) return false;
    }
  }
  return true;
}
/** Does the straight way from a to b touch a solid? For bots. Returns the solid or null. */
export function blocking(arena, ax, az, bx, bz, radius = 0.5) {
  for (const s of ARENAS[arena].solids) if (through(ax, az, bx, bz, s.x, s.z, s.r + radius)) return s;
  return null;
}
/** First solid between the camera and a body, as share of the way, 1 = free. */
export function cameraClear(arena, from, to) {
  let best = 1;
  for (const s of ARENAS[arena].solids) {
    for (const [r, top] of [[s.r + 0.1, s.low], [s.shaft + 0.1, s.high]]) {
      const t = through(from.x, from.z, to.x, to.z, s.x, s.z, r);
      if (t && from.y + (to.y - from.y) * t[0] < top) best = Math.min(best, t[0]);
    }
  }
  return best;
}

/** Radius of the burning edge at `clock` seconds after FIGHT. 99 = no fire yet. Measured on the circle that touches the short side of the arena. */
export function fireRadius(clock, early = 0) {
  if (early) return clock < 3 ? 99 : Math.max(clock > ROUND.burnToRing ? early * (1 - (clock - ROUND.burnToRing) / (ROUND.burnEnd - ROUND.burnToRing)) : early, 0);
  if (clock < ROUND.burnAt) return 99;
  if (clock < ROUND.burnToRing) return 37 + (ROUND.burnRing - 37) * ((clock - ROUND.burnAt) / (ROUND.burnToRing - ROUND.burnAt));
  return Math.max(0, ROUND.burnRing * (1 - (clock - ROUND.burnToRing) / (ROUND.burnEnd - ROUND.burnToRing)));
}
/** Share of healing that is lost. */
export const dampening = (clock) => Math.min(1, Math.max(0, (clock - ROUND.dampenAt) * ROUND.dampenPerSecond));

/** Start places. Teams stand `spawnApart` metres from each other, in free-for-all everyone gets a corner. */
export function spawnPoint(team, place, size, room = false) {
  const side = team === 0 ? 1 : -1, x = (place - (size - 1) / 2) * 2.4;
  return { x: x * side, z: side * (room ? FIELD.room.z - 1 : ROUND.spawnApart / 2), yaw: side > 0 ? Math.PI : 0 };
}
