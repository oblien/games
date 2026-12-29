import { clamp } from './map.js';
import { aimVector, eye, trace } from './combat.js';
import { event, hitCover, hurt } from './rules.js';
import { mounted } from './kinetics.js';

// A quick cut is available with either weapon, including during an empty
// reload. One sweep connects with one target. The same solid geometry
// blocks blades, camera rays and shots.
export const cutTime = 0.6,
  contact = 0.425;
export function beginCut(p) {
  if (p.chute || mounted(p) || p.cool > 0 || p.heal || p.mantle || p.cut) return;
  p.reload = p.triggerUntil = 0;
  p.cut = p.cool = cutTime;
  p.autoGlide = p.glide = false;
}
export function cutTick(s, p, dt) {
  const before = p.cut;
  p.cut = Math.max(0, p.cut - dt);
  if (before <= contact || p.cut > contact || !p.hp) return;
  const start = { x: p.x, y: p.y + eye(p) * 0.61, z: p.z };
  const pitch = clamp(p.pitch * 0.74 - 0.05, -0.86, 0.94);
  let nearest = null,
    cover = null;
  for (let n = -4; n <= 4; n++) {
    const d = aimVector(p.yaw + n * 0.17, pitch);
    const hit = trace(s.players, p, start, d, 2.38, s);
    if (hit.target && (!nearest || hit.len < nearest.len)) nearest = hit;
    if (hit.cover?.hp && (!cover || hit.len < cover.len)) cover = hit;
  }
  const hit = nearest || cover;
  if (!hit) {
    event(s, 'slash', p.index);
    return;
  }
  const q = hit.target;
  if (q) {
    const force = p.bot && !q.bot ? [17, 27, 42][s.level] : 46;
    hurt(s, p, q, force, 9);
    if (q.hp && !q.boss && !mounted(q)) {
      // Impulse falls off through the ordinary grounded acceleration.
      const distance = Math.hypot(q.x - p.x, q.z - p.z) || 1;
      q.vx += (8 * (q.x - p.x)) / distance;
      q.vz += (8 * (q.z - p.z)) / distance;
    }
  } else hitCover(s, hit.cover, 92);
  event(s, 'slash', p.index, Math.round(hit.x * 10), Math.round(hit.y * 10), Math.round(hit.z * 10));
}
