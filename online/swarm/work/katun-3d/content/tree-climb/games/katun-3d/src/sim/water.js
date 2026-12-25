// CORE. The flood takes whatever stands in it: people are washed ashore, sheep leave the valley unless somebody pulls them out.
import { ANIMALS, FLOCK, SHOVE } from '../data/rules.js';
import { SPAN } from '../data/seasons.js';
import { count, mode, removeItem, spill } from './acts.js';
import { BOUNDS } from '../data/maps.js';

const r2 = (v) => Math.round(v * 100) / 100;
const DRY = new Set(['carried', 'air', 'hop', 'lost', 'drag', 'tug', 'float', 'charge']);

/** Once per step, any season */
export function stepWater(g, dt) {
  const { m, ground, el, now } = g, wet = el.flood > 0.25 && !el.ice;
  for (const b of m.bodies) {
    if (b.mode === 'float') {
      if (now < b.until && ground.inFlood(b.x, b.z, el) && b.x < BOUNDS.x1 - 1) continue;
      if (ground.inFlood(b.x, b.z, el)) ground.shore(b.x, b.z, el, b);
      mode(g, b, 'down', 450);
      Object.assign(b, { vx: 0, vz: 0, safeAt: b.until + SHOVE.immuneMs });
      g.emit('washed', { b: b.id });
    } else if (wet && b.up < 0.15 && b.mode !== 'lifted' && b.mode !== 'air' && b.mode !== 'slide' && b.mode !== 'dash' && now > b.safeAt - 600 && ground.inFlood(b.x, b.z, el)) {
      mode(g, b, 'float', SPAN.washMs);
      spill(g, b);
      count(b, 'wet');
      g.emit('splash', { x: r2(b.x), z: r2(b.z), big: true });
    }
  }
  for (const a of m.animals) {
    if (a.held) continue;
    if (a.mode === 'float') {
      const f = ground.brookAt(a.x, a.z), k = Math.min(1, 4 * dt), v = FLOCK.floatSpeed;
      a.vx += (f.fx * v - a.vx) * k;
      a.vz += (f.fz * v - a.vz) * k;
      a.x += a.vx * dt;
      a.z += a.vz * dt;
      a.yaw += dt * 1.2;
      if (a.x > BOUNDS.x1 - ANIMALS[a.kind].r - 0.2 || (!Number.isFinite(f.d) && now > a.until)) {
        Object.assign(a, { mode: 'lost', vx: 0, vz: 0, fold: -1 });
        g.emit('washed', { a: a.id });
      } else if (!ground.inFlood(a.x, a.z, el)) Object.assign(a, { mode: 'walk', vx: 0, vz: 0, until: now + 900 });
    } else if (wet && !DRY.has(a.mode) && ground.inFlood(a.x, a.z, el)) {
      Object.assign(a, { mode: 'float', until: now + 9000, dog: -1, fold: -1, up: 0 });
      g.emit('splash', { x: r2(a.x), z: r2(a.z) });
    }
  }
  if (!wet) return;
  for (const i of [...m.items]) {
    if (i.up > 0.1 || !ground.inFlood(i.x, i.z, el)) continue;
    const f = ground.brookAt(i.x, i.z);
    i.move = true;
    i.vx = f.fx * 2.6;
    i.vz = f.fz * 2.6;
    if (i.x > BOUNDS.x1 - 1) removeItem(g, i);
  }
}
