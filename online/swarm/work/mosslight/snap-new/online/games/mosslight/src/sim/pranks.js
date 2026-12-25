// Pranks: one pocket, one button. Each has use(g, seat) -> true when it was spent. Moving parts are entities.
// Only pranks in this table are ever drawn from a pod, so a prank ships the moment it is finished here.
import { facing } from './mind.js';

const { sin, cos, hypot, abs } = Math;
const others = (g, q) => g.people.filter((o) => o !== q && o.st.form !== 'bubble');

export const PRANK = {
  /** 10 m, 70 degrees: everybody in front flies, and lets go of what they carry. */
  horn: {
    use(g, q) {
      const p = q.body;
      for (const o of others(g, q)) {
        const dx = o.body.x - p.x, dz = o.body.z - p.z, d = hypot(dx, dz) || 1;
        if (d > 10 || abs(o.body.y - p.y) > 4 || (d > 1.5 && !facing(p, o.body.x, o.body.z, 0.61))) continue;
        g.drop(o.i);
        g.push(o.i, (dx / d) * 12, 3.5, (dz / d) * 12, q.i);
        g.fx('shove', q.i, o.i, 12);
      }
      return true;
    },
  },
  /** A puddle behind you: 0.45 of your speed and no jumping for whoever walks through. */
  honey: {
    use(g, q) {
      const p = q.body, x = p.x - sin(p.yaw) * 1.6, z = p.z + cos(p.yaw) * 1.6;
      g.spawn('honey', { x, z, y: g.ground(x, z, p.y + 1), owner: q.i, value: 255, t: 10 });
      return true;
    },
  },
  // sim package: bubble, umbrella, shroom (must), bees, swap, duckbomb (should). See docs/DESIGN.md 3.7
};

export function pranksStep(g, dt) {
  const honey = [];
  for (const e of [...(g.ents('honey') ?? [])]) {
    e.t -= dt;
    e.value = Math.max(0, (e.t / 10) * 255);
    if (e.t <= 0) g.remove(e);
    else honey.push(e);
  }
  for (const q of g.people) {
    const e = honey.find((h) => hypot(h.x - q.body.x, h.z - q.body.z) < 3.2 && abs(h.y - q.body.y) < 0.7);
    g.pace(q.i, e ? 0.45 : 1, 'honey');
    g.lock(q.i, e ? 2 : 0, 'honey');
  }
}
