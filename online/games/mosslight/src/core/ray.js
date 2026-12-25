// One jet of water. The host judges hits with it, every client draws the same jet with it.
import { footing, blocked, surface } from '../rules/island.js';
import { BREATH, RULES, SCALES, SPLASHERS, TWISTS } from './content.js';
import { NOBODY } from './protocol.js';

const { max, hypot, sin, cos } = Math;

/** Free distance along a ray. Stops at the ground, trees, walls and player-built blocks. */
export function clear(w, x, y, z, dx, dy, dz, far) {
  for (let d = 0.55; d < far - 0.2; d += 0.45) {
    const a = x + dx * d, b = y + dy * d, c = z + dz * d;
    if (b < (b > 15 || c < -195 ? footing(w, a, c, b + 0.4) : max(0, surface(w, a, c))) || blocked(a, c, b, -0.09, null, w)) return d;
  }
  return far;
}
/** Height of the muzzle above the feet. @param {string} mode MODES */
export const muzzle = (scale, mode) => (mode === 'car' || mode === 'rider' ? 1.5 : mode === 'dragon' ? 4 : RULES.muzzle * SCALES[scale]);
export const direction = (aim, pitch) => [sin(aim) * cos(pitch), sin(pitch), -cos(aim) * cos(pitch)];

/**
 * The jet of an actor for the picture: where it starts, how far it gets, whom it seems to hit. The host still decides.
 * @param {import('./types.js').Actor} a
 * @returns {import('./types.js').Shot}
 */
export function jet(a, actors, field, twist) {
  const gun = SPLASHERS[a.st.gun], breath = a.mode === 'dragon', dir = direction(a.aim, a.pitch), [dx, dy, dz] = dir;
  const from = [a.x + dx * 0.4, a.y + muzzle(a.st.scale, a.mode), a.z + dz * 0.4], [x, y, z] = from;
  let far = clear(field, x, y, z, dx, dy, dz, breath ? BREATH.reach : gun.reach), on = -1;
  if (!gun.cone || breath)
    for (const o of actors) {
      if (o === a || !o.seen || o.st.holder !== NOBODY || o.st.form === 'watch') continue;
      const r = (breath ? BREATH.radius : (TWISTS[twist]?.radius ?? RULES.bodyRadius)) * (o.st.scale === 2 ? 1.8 : 1);
      const u = o.x - x, v = o.y + (o.mode === 'dragon' ? 2.5 : 1.12 * SCALES[o.st.scale]) - y, w = o.z - z, along = u * dx + v * dy + w * dz;
      if (along > 0.15 && along < far && hypot(u, v, w) ** 2 - along * along < r * r) (far = along), (on = o.i);
    }
  return { i: a.i, gun: a.st.gun, breath: breath ? a.dragon : -1, from, dir, far, on };
}
/**
 * Where a water balloon lands: a thrown body with gravity 21, until it meets the ground, a wall or somebody.
 * @param {{x:number,y:number,z:number}[]} bodies feet of whoever may be hit
 * @returns {{x:number,y:number,z:number,dx:number,dz:number,t:number}} place, direction on the map, seconds
 */
export function arcing(w, x, y, z, vx, vy, vz, bodies = []) {
  const flat = hypot(vx, vz) || 1, h = 1 / 30;
  let t = 0;
  for (; t < 2.6; t += h) {
    vy -= 21 * h;
    x += vx * h;
    y += vy * h;
    z += vz * h;
    if (y <= max(0, footing(w, x, z, y + 0.6)) || blocked(x, z, y, -0.09, null, w)) break;
    if (t > 0.05 && bodies.some((b) => hypot(b.x - x, b.z - z) < 0.8 && y > b.y - 0.2 && y < b.y + 2)) break;
  }
  return { x, y: max(y, 0), z, dx: vx / flat, dz: vz / flat, t };
}
