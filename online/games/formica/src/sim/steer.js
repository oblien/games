// How a body moves. The same function for real ants, suits, bare bugs and for your own prediction in the page.
import { MOVE } from '../tune.js';

export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** Turn towards a wish and walk. yaw 0 looks along +z. (wx, wz) is a direction, speed the pace it asks for. */
export function steer(b, wx, wz, speed, dt, turn = MOVE.turn) {
  let target = 0;
  if (speed > 0 && Math.hypot(wx, wz) > 0.15) {
    const d = wrap(Math.atan2(wx, wz) - b.yaw);
    b.yaw = wrap(b.yaw + clamp(d, -turn * dt, turn * dt));
    target = speed * Math.max(0.2, Math.cos(d));
  }
  b.v += clamp(target - b.v, -MOVE.accel * dt, MOVE.accel * dt);
  b.x += Math.sin(b.yaw) * b.v * dt;
  b.z += Math.cos(b.yaw) * b.v * dt;
}

/** Ants push each other apart softly and slide along walls. others: anything with x, z and on !== false */
export function settle(b, hall, others, room = 0.36) {
  const gap = MOVE.body * 2;
  for (const o of others) {
    const dx = b.x - o.x, dz = b.z - o.z;
    if (dx > gap || dx < -gap || dz > gap || dz < -gap || o === b || o.on === false) continue;
    const q = dx * dx + dz * dz;
    if (q >= gap * gap || q < 1e-8) continue;
    const l = Math.sqrt(q), k = ((gap - l) / l) * 0.3;
    // A little sideways as well, so two that meet head-on slip past each other.
    b.x += dx * k - (dz / l) * 0.014;
    b.z += dz * k + (dx / l) * 0.014;
  }
  for (let i = 0; i < 2; i++) {
    const f = hall.field(b.x, b.z);
    if (f >= room) break;
    const e = 0.05, gx = hall.field(b.x + e, b.z) - hall.field(b.x - e, b.z), gz = hall.field(b.x, b.z + e) - hall.field(b.x, b.z - e), g = Math.hypot(gx, gz) || 1;
    b.x += (gx / g) * (room - f);
    b.z += (gz / g) * (room - f);
  }
}
