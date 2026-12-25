// Arrows against things that are not archers: targets of the fair, the straw dummy, chickens. The simulation asks w.block for every piece of every
// flight, the mode collects what was really hit once per step. Moving targets are tested where the shooter saw them (arrow.lag), like archers.
import { enterCylinder } from '../sim/collide.js';
import { CFG } from '../config.js';

/** Shapes, relative to the position of the mover: radius, lowest and highest point. Generous, these are for laughs. */
export const SHAPE = {
  straw: { r: 0.85, y0: -0.85, y1: 0.85 }, pigeon: { r: 0.7, y0: -0.6, y1: 0.6 }, goose: { r: 0.95, y0: -0.8, y1: 0.9 }, turnip: { r: 0.7, y0: -0.7, y1: 0.7 },
  dummy: { r: 0.55, y0: 0, y1: 2.3 }, chicken: { r: 0.6, y0: 0, y1: 1 },
};
/** From now on arrows stop at these movers. Call it again after loading. */
export function watchMovers(w) {
  w.aimed = new Map();
  w.block = block;
}
export function ignoreMovers(w) {
  w.block = null;
  w.aimed = null;
}
/** Call once per step after the movers have moved, so that late shots find them where they were. */
export function rememberTargets(w) {
  for (const m of w.movers) {
    if (!SHAPE[m.k]) continue;
    (m.past ??= []).push({ t: w.time, x: m.x, y: m.y, z: m.z });
    if (m.past.length > 18) m.past.shift();
  }
}
function placeAt(m, t) {
  const p = m.past;
  if (!p?.length) return m;
  for (let i = p.length - 1; i > 0; i--) {
    const a = p[i - 1], b = p[i];
    if (t < a.t) continue;
    const k = Math.min(1, (t - a.t) / (b.t - a.t || 1));
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
  }
  return p[0];
}
function block(w, ar, sx, sy, sz, ex, ey, ez) {
  let first = 2, hit = null;
  const ms = (1000 * Math.hypot(ex - sx, ey - sy, ez - sz)) / (Math.hypot(ar.vx, ar.vy, ar.vz) || 1);
  for (const m of w.movers) {
    const shape = SHAPE[m.k];
    if (!shape || m.gone) continue;
    const p = placeAt(m, ar.t - ar.lag), q = placeAt(m, ar.t + ms - ar.lag), ox = sx - p.x, oy = sy - p.y, oz = sz - p.z;
    const k = enterCylinder(ox, oy, oz, ex - q.x - ox, ey - q.y - oy, ez - q.z - oz, shape.r + CFG.ARROW_R, shape.y0, shape.y1);
    if (k < first) (first = k), (hit = m);
  }
  if (hit) w.aimed.set(ar.id, { m: hit, by: ar.by, x: sx + (ex - sx) * first, y: sy + (ey - sy) * first, z: sz + (ez - sz) * first });
  else w.aimed.delete(ar.id);
  return first;
}
/** Once per step: what did arrows hit? A wall, an archer or a hedge may have been nearer, so only an arrow that stopped at that very point counts. onHit(mover, shooter, point) */
export function struck(w, onHit) {
  if (!w.aimed?.size) return;
  for (const [name, e] of [...w.events]) {
    const c = name === 'stick' && e.s === -2 ? w.aimed.get(e.a) : null;
    if (c && !c.m.gone && Math.abs(c.x - e.x) + Math.abs(c.y - e.y) + Math.abs(c.z - e.z) < 0.1) onHit(c.m, w.archers[c.by], c);
  }
  w.aimed.clear();
  if (w.movers.some((m) => m.gone)) w.movers = w.movers.filter((m) => !m.gone);
}
