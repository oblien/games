// Mr. Crumb points: a red dotted line runs from his finger to whoever stands closest and jumps over when that changes.
// Everybody near the mess gets an exclamation mark, a dashed circle shows how far one has to run.
import { NS } from '../../protocol.js';
import { BOSS } from '../../data/shift.js';
import { isBoss } from '../../data/people.js';
import { MARK } from './decals.js';

export const RED = '#ff2f45', STEP = 0.46, DOTS = 26;
/** The tip of his finger, see bossPose in people/puppet.js */
export function finger(b, out) {
  const s = Math.sin(b.yaw), c = Math.cos(b.yaw), side = -0.26, front = 1.12;
  out.x = b.x + side * c + front * s, out.y = 1.16 + (b.y || 0), out.z = b.z - side * s + front * c;
  return out;
}
/** Is this Mr. Crumb awake and on his feet, so that his yellow view counts? */
export const looks = (n) => isBoss(n.kind) && (n.st === NS.WALK || n.st === NS.WAIT || n.st === NS.POINT || n.st === NS.QUEUE);

export function createBlame({ model }) {
  const from = { x: 0, y: 0, z: 0 }, end = { x: 0, y: 0, z: 0 };
  let on = false, who = -2, whip = 0, show = 0, last = 0;
  const spot = { x: 0, z: 0, age: 9 };
  return {
    /** The clerk the line points at, -1 nobody, -2 no line */
    get who() {
      return on ? who : -2;
    },
    /** A mess was found: a red ring around it */
    spot(x, z) {
      Object.assign(spot, { x, z, age: 0 });
    },
    update(dt, time, { stickers, floor }) {
      spot.age += dt;
      if (spot.age < 1.8) {
        const k = Math.min(1, spot.age * 6), out = Math.max(0, 1 - Math.max(0, spot.age - 1.5) * 3.3);
        floor.put(MARK.RING, spot.x, 0.04, spot.z, (1.7 - 0.75 * k) * (1 + Math.sin(time * 14) * 0.03), (1.7 - 0.75 * k) * (1 + Math.sin(time * 14) * 0.03), 0, RED, 0.95 * out, 0.045);
      }
      const p = model.point;
      if (!p) return void ((on = false), (who = -2), (show = 0));
      let boss = null, near = 1e9;
      for (const n of model.npcs.values()) {
        const d = isBoss(n.kind) ? Math.hypot(n.x - p.x, n.z - p.z) - (n.st === NS.POINT ? 100 : 0) : 1e9;
        if (d < near) (near = d), (boss = n);
      }
      const c = p.who >= 0 ? model.clerks.get(p.who) : null, x = c ? c.x : p.x, y = c ? (c.y || 0) + 0.95 : 0.12, z = c ? c.z : p.z;
      show = Math.min(1, show + dt * 7);
      if (!on) (on = true), (end.x = p.x), (end.y = 0.1), (end.z = p.z), (whip = 1), (last = 0);
      if (who !== p.who) (who = p.who), (whip = 1), (last = time);
      // the end of the line flies over to the next one and swings there for a moment
      const k = 1 - Math.exp(-(whip > 0.02 ? 17 : 30) * dt);
      end.x += (x - end.x) * k, end.y += (y - end.y) * k, end.z += (z - end.z) * k;
      whip *= Math.exp(-6 * dt);
      if (boss) finger(boss, from);
      else (from.x = p.x), (from.y = 1.4), (from.z = p.z);
      const dx = end.x - from.x, dy = end.y - from.y, dz = end.z - from.z, len = Math.hypot(dx, dy, dz), step = Math.max(STEP, len / DOTS), hurry = 2.6 + p.p * 5, shift = (time * hurry) % step;
      const bow = Math.min(0.5, len * 0.08), nx = -dz / (len || 1), nz = dx / (len || 1), swing = Math.sin(time * 26) * whip * 0.55;
      for (let d = shift; d < len * show; d += step) {
        const u = d / len, arc = 4 * u * (1 - u), size = (0.15 + 0.07 * p.p) * (0.85 + 0.35 * u) * Math.min(1, d * 4) * (1 + 0.25 * Math.max(0, Math.sin(u * 9 - time * 12)));
        stickers.put('dot', from.x + dx * u + nx * arc * swing, from.y + dy * u + arc * bow, from.z + dz * u + nz * arc * swing, size, 1, 0, 1, 1, 0, 0, RED);
      }
      // how far to run
      floor.put(MARK.DASH, p.x, 0.032, p.z, BOSS.reach, BOSS.reach, 0, RED, 0.34 * show, 0.05);
      if (c) {
        // it closes in on the one who will be blamed
        const r = 1.35 - 0.75 * p.p + Math.sin(time * 20) * 0.03;
        floor.put(MARK.RING, c.x, 0.045, c.z, r, r, 0, RED, 0.95, 0.06);
        floor.put(MARK.GLOW, c.x, 0.04, c.z, r * 1.1, r * 1.1, 0, RED, 0.35);
      }
      for (const o of model.clerks.values()) {
        const d = Math.hypot(o.x - p.x, o.z - p.z);
        if (d > BOSS.reach + 0.4 && o.id !== who) continue;
        const mine = o.id === who, hop = Math.abs(Math.sin(time * (mine ? 13 : 8) + o.id)), size = (mine ? 0.86 : 0.5) * show;
        stickers.put('bang', o.x, (o.y || 0) + 1.98 + hop * (mine ? 0.2 : 0.1), o.z, size, 1, Math.sin(time * 17 + o.id) * 0.12, 1 - hop * 0.08, 1 + hop * 0.1, mine ? 0 : 0.14);
      }
      void last;
    },
  };
}
