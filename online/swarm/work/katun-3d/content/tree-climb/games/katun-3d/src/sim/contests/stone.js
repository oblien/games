// Stone Throw. A bar swings, let go in the gold. Too much of it and you sit down behind your own stone. Two throws, the best one of the house counts.
import { contest } from '../../data/contests.js';
import { BODY } from '../../data/rules.js';
import { mode, removeItem, spawnItem } from '../acts.js';
import { lineUp } from './common.js';
import { still } from '../bots/steer.js';

const RULE = contest('stone'), ROUND = 5100, OPEN = 4500, TOP = 15;
/** How far a stone goes for this point of the bar, metres. 0: fell over backwards */
export function metres(power) {
  const [a, b] = RULE.gold;
  if (power > b) return 0;
  return Math.round((power >= a ? 11 + ((power - a) / (b - a)) * 4 : 2 + 8 * (power / a) ** 1.6) * 10) / 10;
}
/** Bar position after t ms of holding: up in one swing, down in the next */
export const bar = (t) => {
  const p = (Math.max(0, t) / RULE.swingMs) % 2;
  return p < 1 ? p : 2 - p;
};
const waits = (g, c, b) => g.now >= c.data.from && g.now < c.data.to && (c.data.marks[b.id]?.length ?? 0) <= c.data.round;

/** Somebody lets go. @returns {{metres:number,gold:boolean,fall:boolean}} */
export function throwStone(g, c, b, power) {
  if (c.phase !== 'play' || !waits(g, c, b)) throw Error('Not possible now');
  const far = metres(power), fall = far === 0, gold = far >= 11, marks = c.data.marks[b.id] ?? [];
  while (marks.length < c.data.round) marks.push(0);
  c.data.marks = { ...c.data.marks, [b.id]: [...marks, far] };
  if (far > (c.data.best[b.house] ?? 0)) c.data.best = c.data.best.map((v, h) => (h === b.house ? far : v));
  if (fall) mode(g, b, 'down', 1300);
  else mode(g, b, 'cheer', gold ? 1500 : 500);
  const t = 0.45 + far * 0.055, v = far / t, item = spawnItem(g, 'stone', b.x, b.z - (fall ? -0.7 : 0.7), { up: 1.5, vx: g.rng.range(-0.25, 0.25), vz: fall ? 0.6 : -v, vy: fall ? 3 : (BODY.gravity * t) / 2 - 1.5 / t, by: -2 });
  if (item) c.run.items.push(item.id);
  g.emit('contest', { what: 'throw', b: b.id, power: Math.round(power * 100) / 100, metres: far, gold, fall });
  return { metres: far, gold, fall };
}

export const stone = {
  id: 'stone',
  enter(g, c) {
    const { floor } = g.ground.map, order = lineUp(g), gap = Math.min(1.6, 14 / order.length);
    c.data = { round: 0, from: 0, to: 0, marks: {}, best: g.m.houseList.map(() => 0) };
    c.run = { items: [] };
    order.forEach((b, i) => Object.assign(b, { x: floor.x + (i - (order.length - 1) / 2) * gap, z: floor.z + 3.4, yaw: Math.PI }));
  },
  go(g, c) {
    c.data.from = Math.round(g.now + 250);
    c.data.to = c.data.from + OPEN;
  },
  step(g, c) {
    if (g.now >= c.data.from + ROUND && c.data.round === 0) Object.assign(c.data, { round: 1, from: c.data.from + ROUND, to: c.data.from + ROUND + OPEN });
    for (const b of g.m.bodies) {
      b.vx = b.vz = 0;
      if (!waits(g, c, b)) continue;
      // Feet are nailed to the line, the arm swings
      b.mode = 'swing';
      b.until = g.now + 200;
      b.yaw = Math.PI;
      b.prog = b.input.hold & 1 ? bar(g.now - (b.swing ??= g.now)) : ((b.swing = undefined), 0);
    }
    const all = g.m.bodies.filter((b) => !b.temp);
    if (c.data.round === 1 && all.every((b) => (c.data.marks[b.id]?.length ?? 0) > 1) && (c.run.full ??= Math.round(g.now)) < g.now - 900) c.done = true;
  },
  press: () => true,
  score: (g, c) => (g.m.houses === 1 ? [c.data.best[0] / TOP] : c.data.best.slice(0, g.m.houses)),
  hero: (g, c, h) => g.m.bodies.filter((b) => b.house === h).sort((a, b) => Math.max(0, ...(c.data.marks[b.id] ?? [])) - Math.max(0, ...(c.data.marks[a.id] ?? [])))[0],
  exit(g, c) {
    for (const id of c.run.items) {
      const item = g.m.items.find((i) => i.id === id && i.kind === 'stone');
      if (item) removeItem(g, item);
    }
    for (const b of g.m.bodies) if (b.mode === 'swing') mode(g, b, 'go', 0);
  },
  bot(g, c, b, mind, L) {
    still(b, 1);
    if (!waits(g, c, b)) return void ((mind.throwAt = 0), still(b));
    mind.throwAt ||= g.now + g.rng.range(500, 1200) + L.react * g.rng.range(0.5, 2);
    if (g.now < mind.throwAt) return;
    mind.throwAt = 0;
    const [lo, hi] = RULE.gold;
    throwStone(g, c, b, Math.max(0.05, Math.min(1, g.rng.gauss((lo + hi) / 2, 0.025 + L.react * 0.00016))));
  },
};
