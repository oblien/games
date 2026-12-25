// Plays the Big Garden with bots and one of them doing the shopping, and prints how much time is left. OWNER: modes.
// node test/garden.table.mjs [crews 1,2,4,8] [difficulties proper] [seeds 2] [log]
import { createWorld, stepWorld } from '../src/sim/world.js';
import { garden } from '../src/sim/rules/garden.js';
import { sizeFor, onRug } from '../src/sim/arenas.js';
import { SHOP, GRASS, GARDEN } from '../src/content-garden.js';
import { BOTS, GARDENERS, MOWERS, indexOf } from '../src/content.js';
import { think, shopWay } from '../src/sim/garden/bots.js';
import { lead } from '../src/sim/garden/paths.js';
import { damage } from '../src/sim/garden/grass.js';

/** What a sensible crew buys next: a saw that is good enough for the newest bed first, then whatever is cheap. */
export function wish(w) {
  const { level } = w.m.crew, { price } = w.m.garden, bed = Math.min(6, w.m.beds.open.lastIndexOf(true)), hard = GARDEN.hard[w.opts.hard].hits;
  const need = (GRASS[bed - 1].hits * hard) / damage(level[0], false);
  if (need > 3.2 && price[0]) return 0;
  // Otherwise the cheapest one, wide saws and big packs a little earlier than their price says.
  const taste = [1.5, 0.75, 0.8, 1.2, 1.3];
  let best = -1;
  for (let k = 0; k < SHOP.length; k++) if (price[k] && (best < 0 || price[k] * taste[k] < price[best] * taste[best])) best = k;
  return best;
}
/** The bot of the game plus trips to the workshop. */
export function shopper(w, m, dt) {
  const k = wish(w), coins = k >= 0 ? w.m.garden.price[k] : Infinity, { shop } = w.arena;
  if (Math.floor(w.m.crew.till) >= coins) {
    if (onRug(shop, m.x, m.z)) garden.action(w, m, 'buy', { id: SHOP[k].id });
    else {
      const p = Math.hypot(shop.x - m.x, shop.z - m.z) < 4 ? shop : lead(w.arena, shopWay(w), m.x, m.z) ?? shop, d = Math.hypot(p.x - m.x, p.z - m.z) || 1;
      return { x: (p.x - m.x) / d, z: (p.z - m.z) / d };
    }
  }
  return think(w, m, dt);
}
export function crewOf(n) {
  return Array.from({ length: 8 }, (_, slot) => {
    if (slot >= n) return null;
    const b = BOTS[slot % BOTS.length];
    return { seat: null, name: b.name, color: slot, team: 0, look: [indexOf(GARDENERS, b.who), slot % 2 ? 0 : indexOf(MOWERS, b.mower), 0, 0, 0, 0, 0], bot: b.id };
  });
}
export const openGarden = (n, { hard = 'proper', seed = 1, opts = {}, arena = 'prism', skill = 'gardener', rules = garden, slots = crewOf(n) } = {}) =>
  createWorld({ id: 1, mode: 'garden', rules, arena, size: sizeFor('garden', n), seed, slots, opts: Object.assign(opts, { hard, skill }), t: -0.1 });

export function playGarden(n, options = {}) {
  const rules = { ...garden, think: (w, m, dt) => (m.slot === 0 && options.buy !== false ? shopper(w, m, dt) : think(w, m, dt)) };
  const w = openGarden(n, { ...options, rules }), dt = 1 / 30, log = [], count = {};
  let cpu = performance.now(), worst = 0;
  while (!w.over && w.t < 500) {
    const from = performance.now();
    stepWorld(w, dt);
    worst = Math.max(worst, performance.now() - from);
    for (const e of w.out) {
      count[e.type] = (count[e.type] ?? 0) + 1;
      if (e.type === 'gate' && e.bed) log.push(e.bed + '@' + Math.round(w.t));
      if (e.type === 'bramble' && (e.state === 0 || e.state === 3)) log.push((e.state ? 'popped' : 'Bramble') + '@' + Math.round(w.t));
      if (e.type === 'buy') log.push(SHOP[e.id].id[0] + e.level + '@' + Math.round(w.t));
    }
    w.out = [];
    w.lawn.take();
    options.each?.(w);
  }
  cpu = performance.now() - cpu;
  return { w, log, count, cpu, worst, left: w.m.wonAt ? w.len - w.m.wonAt : -1, bought: w.mowers.reduce((s, m) => s + (m?.stat.bought ?? 0), 0) };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const [crews = '1,2,4,8', hards = 'proper', seeds = '2', full] = process.argv.slice(2);
  for (const hard of hards.split(','))
    for (const n of crews.split(',').map(Number))
      for (let seed = 1; seed <= Number(seeds); seed++) {
        const r = playGarden(n, { hard, seed }), m = r.w.mowers.filter(Boolean), sum = (k) => m.reduce((s, o) => s + (o.stat[k] ?? 0), 0);
        console.log(hard.padEnd(7), 'crew', n, 'seed', seed, r.left >= 0 ? 'WON  left ' + r.left.toFixed(0).padStart(3) : 'LOST ' + r.w.over.subtitle.split('.')[0], 'of', r.w.len, 'bought', r.bought, 'levels', r.w.m.crew.level.join(''), 'till', Math.round(r.w.m.crew.till), 'done', r.w.m.garden.done.join(' '), 'rope', Math.round((sum('rope') / Math.max(1, sum('cut'))) * 100) + '%', 'moles', r.count.mole ?? 0, 'weeds', r.count.weed ?? 0, 'step ms', (r.cpu / (r.w.t * 30)).toFixed(2), 'worst', r.worst.toFixed(0));
        if (full) console.log('   ', r.log.join(' '));
      }
}
