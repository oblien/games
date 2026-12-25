// Cannon flights. A pure function of the festival clock: no traffic, no drift, the same for everybody.
import { clamp } from '../rules/island.js';

/** fest.fly = { t0, ms, rows: [[seat, x0, y0, z0, x1, y1, z1], ...] } */
export function arcOf(fly, seat, now, out = {}) {
  if (!fly || now >= fly.t0 + fly.ms) return null;
  const row = fly.rows.find((r) => r[0] === seat);
  if (!row) return null;
  const [, x0, y0, z0, x1, y1, z1] = row;
  const s = clamp((now - fly.t0) / fly.ms, 0, 1), far = Math.hypot(x1 - x0, z1 - z0);
  // Never above the 40 m ceiling of the island, except on the way to the Dragon Lands.
  const top = Math.min(clamp(far * 0.3, 5, 30), (Math.min(z0, z1) < -190 ? 72 : 38) - Math.max(y0, y1));
  out.x = x0 + (x1 - x0) * s;
  out.z = z0 + (z1 - z0) * s;
  out.y = y0 + (y1 - y0) * s + 4 * top * s * (1 - s);
  out.yaw = Math.atan2(x1 - x0, z0 - z1);
  out.s = s;
  return out;
}
