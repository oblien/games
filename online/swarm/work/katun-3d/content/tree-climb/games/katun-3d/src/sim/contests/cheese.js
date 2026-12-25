// Hold the Cheese. One giant wheel, and only the horn decides. Shove whoever has it, throw it to a mate, run.
import { BODY } from '../../data/rules.js';
import { clearLoad, free, removeItem, spawnItem } from '../acts.js';
import { lineUp } from './common.js';
import { face, push, still, tap } from '../bots/steer.js';

const R = 8.6;
const holder = (g) => g.m.bodies.find((b) => b.load === 'wheel' && b.n > 0) ?? null;
const lying = (g, c) => {
  const { floor } = g.ground.map;
  return g.m.items.find((i) => i.id === c.data.item && i.kind === 'wheel') ?? g.m.items.find((i) => i.kind === 'wheel' && !c.run.old.includes(i.id) && Math.hypot(i.x - floor.x, i.z - floor.z) < 16) ?? null;
};
export const cheese = {
  id: 'cheese',
  enter(g, c) {
    const { floor } = g.ground.map, order = lineUp(g);
    order.forEach((b, i) => Object.assign(b, g.ground.ring(i, order.length, 1.25)));
    c.run = { old: g.m.items.filter((i) => i.kind === 'wheel').map((i) => i.id), last: -1 };
    const item = spawnItem(g, 'wheel', floor.x, floor.z, { move: false, at: g.now + 1500 });
    c.data = { item: item?.id ?? -1, by: -1, held: g.m.houseList.map(() => 0) };
    g.holding = g.m.houseList.map(() => 0);
  },
  go() {},
  step(g, c, dt) {
    const { floor } = g.ground.map, who = holder(g), item = who ? null : lying(g, c);
    g.holding ??= [...c.data.held];
    if (who) {
      g.holding[who.house] += dt;
      c.run.last = who.id;
      if (Math.floor(g.holding[who.house]) !== c.data.held[who.house]) c.data.held = g.holding.map(Math.floor);
    } else if (!item) {
      // It must have found a hole somewhere
      const again = spawnItem(g, 'wheel', floor.x, floor.z, { up: 2 });
      if (again) c.data.item = again.id;
    }
    const by = who?.id ?? -1, id = item?.id ?? -1;
    if (by !== c.data.by) {
      if (who) g.emit('contest', { what: 'take', b: by, h: who.house });
      c.data.by = by;
    }
    if (item && id !== c.data.item) c.data.item = id;
    for (const o of item ? [...g.m.bodies, item] : g.m.bodies) {
      const d = Math.hypot(o.x - floor.x, o.z - floor.z);
      if (d <= R) continue;
      o.x = floor.x + ((o.x - floor.x) / d) * R;
      o.z = floor.z + ((o.z - floor.z) / d) * R;
      if (o === item) {
        o.vx *= -0.6;
        o.vz *= -0.6;
      }
    }
  },
  press: (g, c, b, verb) => verb === 'use',
  score(g, c) {
    const who = holder(g) ?? g.body(c.run.last), held = g.holding ?? c.data.held;
    if (g.m.houses === 1) return [held[0] / 11];
    return g.m.houseList.slice(0, g.m.houses).map((_, h) => held[h] + (who?.house === h ? 100 : 0));
  },
  hero: (g, c, h) => {
    const who = holder(g) ?? g.body(c.run.last);
    return who?.house === h ? who : null;
  },
  exit(g, c) {
    for (const b of g.m.bodies) if (b.load === 'wheel') clearLoad(b);
    const item = lying(g, c);
    if (item) removeItem(g, item);
    g.holding = null;
  },
  bot(g, c, b, mind, L) {
    const { floor } = g.ground.map, who = holder(g);
    if (!free(b)) return still(b);
    if (who === b) {
      // Away from the nearest rival, around the floor
      let x = 0, z = 0;
      for (const o of g.m.bodies) if (o.house !== b.house) {
        const dx = b.x - o.x, dz = b.z - o.z, d = Math.hypot(dx, dz) || 1;
        x += dx / d / Math.max(0.6, d);
        z += dz / d / Math.max(0.6, d);
      }
      const d = Math.hypot(b.x - floor.x, b.z - floor.z), k = Math.max(0, d - R + 3) * 0.35;
      x -= ((b.x - floor.x) / (d || 1)) * k + (k ? ((b.z - floor.z) / d) * 0.5 * mind.side : 0);
      z -= ((b.z - floor.z) / (d || 1)) * k - (k ? ((b.x - floor.x) / d) * 0.5 * mind.side : 0);
      return push(b, b.x + x, b.z + z, L.speed);
    }
    if (!who) {
      const i = lying(g, c);
      return i ? push(b, i.x + i.vx * 0.3, i.z + i.vz * 0.3, L.speed) : still(b);
    }
    let prey = who;
    if (who.house === b.house) {
      prey = g.m.bodies.filter((o) => o.house !== b.house && g.now > o.safeAt).sort((p, q) => Math.hypot(p.x - who.x, p.z - who.z) - Math.hypot(q.x - who.x, q.z - who.z))[0];
      if (!prey) return push(b, who.x, who.z, 0.6);
    }
    const d = Math.hypot(prey.x - b.x, prey.z - b.z), x = prey.x + prey.vx * 0.2, z = prey.z + prey.vz * 0.2;
    if (d < 2.4 && g.now >= b.shoveAt && g.now > prey.safeAt && g.now > (mind.ringAt ?? 0)) {
      if (face(b, x, z, 0.92)) {
        if (g.rng.chance(0.35 + L.shove * 0.6)) tap(g, b, 'shove', 300);
        else mind.ringAt = g.now + 700;
      }
      return;
    }
    push(b, x, z, d < 1.3 ? 0.4 : L.speed);
  },
};
export { BODY };
