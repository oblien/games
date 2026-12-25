// Bots think inside the simulation: same state in, same command out on every client, so they cost no traffic at all.
// They may only use b.command(slot.index, ...) like people, the exact math of src/sim/math.js and slot.brain (8 integers 0..65535).
// SKELETON: a plain builder that also buys straw, steals and uses its powers. Package "online" replaces it (levels, temperaments, mistakes, speech bubbles).
import { createRandom, dist, mixSeed } from '../sim/math.js';
import { BARN, BUILDINGS } from '../sim/data.js';
import { price, reach } from '../sim/forts.js';

export const LEVELS = [null, { every: 96, noise: 0.9, barn: 0.2 }, { every: 54, noise: 0.55, barn: 0.35 }, { every: 27, noise: 0.2, barn: 0.45 }];
/** Speech bubbles of bots: b.emit('say', slot.unit, index, { slot: slot.index }) */
export const BOT_LINES = ['MY SHEEP!', 'gold...', 'GIANT! ROCKS!', 'Zzz', 'Wedding!', 'I build here.', 'Raid!', 'Cheer with me!', 'WHOSE GOATS ARE THESE?!', 'Help!'];
const cover = new Map();
/** Length of road inside the range of a pad. Cached, it depends on the map only */
function covered(b, pad, r) {
  const key = b.field.key + '/' + pad + '/' + Math.round(r / 8);
  if (!cover.has(key)) {
    const p = b.field.sites[pad];
    let n = 0;
    for (const road of b.field.roads) if (road.side === p.side) for (let d = 20; d < road.length; d += 22) if (dist(p, road.at(d)) <= r) n++;
    cover.set(key, n);
  }
  return cover.get(key);
}
/** Called every tick for every slot that is a bot */
export function think(b, slot) {
  const L = LEVELS[slot.bot];
  if ((b.tick + slot.index * 13) % L.every) return;
  const rng = createRandom(mixSeed(b.seed, slot.index, b.tick)), i = slot.index, side = b.side(slot), u = slot.unit;
  const front = b.enemies.filter((e) => e.side === slot.side).sort((x, y) => x.remaining - y.remaining || x.id - y.id);
  if (slot.card >= 0 && b.mode === 'active') b.command(i, 'prank');
  if (front.length > 3) {
    b.command(i, 'skill', Math.round(front[0].x), Math.round(front[0].y));
    if (side.slide <= 0) b.command(i, 'slide', Math.round(front[2].x), Math.round(front[2].y));
    else if (side.aid <= 0 && front[0].remaining < 700) b.command(i, 'aid', Math.round(front[0].x), Math.round(front[0].y));
  }
  // hero: a loose sheep in the build phase, later the last third of the road
  if (b.duel && !slot.carry && !slot.errand && rng() < 0.2 && front.length < 6) {
    const near = b.sheep.filter((s) => s.state === 'loose' && b.land(s) === slot.side).sort((x, y) => dist(x, u) - dist(y, u) || x.id - y.id)[0];
    if (near) return void b.command(i, 'grab', near.id);
  }
  if (!slot.carry && !slot.errand && !u.moving) {
    const roads = b.roadsOf(slot.side), road = b.field.roads[roads[slot.place % roads.length]], p = road.at(road.length * (0.62 + 0.07 * slot.place));
    if (dist(p, u.home) > 60) b.command(i, 'move', Math.round(p.x), Math.round(p.y));
  }
  // purse: best damage-seconds per gold
  let best = null;
  const built = b.bases.filter((x) => x && x.side === slot.side), have = (v) => built.filter((x) => x.variant === v).length;
  const consider = (op, x, y, value, cost) => {
    const score = (value / cost) * (1 - L.noise * rng());
    if (!best || score > best.score) best = { op, x, y, cost, score };
  };
  const dps = [[31, 59, 107], [14, 23, 35], [45, 84, 135], [13, 25, 40], [48, 82, 114]];
  b.field.sites.forEach((site, pad) => {
    if (site.side !== slot.side) return;
    const base = b.bases[pad];
    if (!base) {
      for (const v of [0, 2, 4]) consider('build', pad, v, dps[v][0] * covered(b, pad, reach(b, v, 1, site, -1, slot)), price(b, slot, v));
      if (built.length > 2 && have(3) < side.size) consider('build', pad, 3, 34 * covered(b, pad, 160), price(b, slot, 3));
      if (built.length > 3 && have(1) < side.size) consider('build', pad, 1, 40 * covered(b, pad, 180), price(b, slot, 1));
      return;
    }
    if (base.level === 3 || base.variant > 4) return;
    const r = BUILDINGS[base.variant].range;
    consider('raise', pad, base.variant === 2 ? 1 : 0, dps[base.variant][base.level] * (base.level === 2 ? 1.8 : 1) * covered(b, pad, r[base.level]) - dps[base.variant][base.level - 1] * covered(b, pad, r[base.level - 1]), price(b, slot, base.variant, base.level));
  });
  if (b.duel && b.wave > 0 && built.length >= 3 && rng() < L.barn) {
    const items = BARN.map((_, k) => k).filter((k) => BARN[k].cost <= slot.gold);
    if (items.length && b.command(i, 'buy', items[Math.floor(rng() * items.length)], 0)) return;
  }
  if (best && best.cost <= slot.gold) b.command(i, best.op, best.x, best.y);
  if (!b.duel && b.warmup && built.length >= Math.min(3, b.field.sites.length) && b.slots.every((s) => s.bot)) b.startWave();
}
