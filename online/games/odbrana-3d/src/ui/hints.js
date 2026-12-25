// What to do next: the hints of the first battles and the soft glow after some idle seconds. Pure functions on the battle, tested in Node.
// A hint sits on the thing itself, has at most five words, comes alone, goes after one success and never returns (progress.seen).
import { BARN, BUILDINGS, RULES } from '../sim/data.js';
import { blocked, levelCap, price } from '../sim/forts.js';
import { barnBlocked, barnPrice } from '../sim/barn.js';
import { bondBlocked } from '../sim/bonds.js';
import { dist } from '../sim/math.js';

const roads = new Map();
/** Length of the own road inside 190 u of a building site. Depends on the map only */
export function coverage(b, pad) {
  const key = b.field.key + '/' + b.field.sites.length + '/' + pad;
  if (!roads.has(key)) {
    const p = b.field.sites[pad];
    let n = 0;
    for (const road of b.field.roads) if (road.side === p.side) for (let d = 30; d < road.length - 60; d += 24) if (dist(p, road.at(d)) < 190) n++;
    roads.set(key, n);
  }
  return roads.get(key);
}
/** The free site of my side that sees most of the road, close ones to my hero win a tie. -1 = none */
export function bestPad(b, me) {
  let best = -1, value = 0;
  b.field.sites.forEach((site, pad) => {
    if (site.side !== me.side || b.bases[pad]) return;
    const v = coverage(b, pad) - dist(site, me.unit) / 400;
    if (best < 0 || v > value) (best = pad), (value = v);
  });
  return best;
}
const mine = (b, me) => b.bases.filter((x) => x && x.side === me.side);
const canBuild = (b, me) => BUILDINGS.some((_, v) => !blocked(b, me, v) && price(b, me, v) <= me.gold);
const free = (me) => me.unit.hp > 0 && !me.unit.air && !me.carry && !me.errand;
/** The nearest sheep worth a run: loose ones on my bank first, later the pen of the neighbours */
export function bestSheep(b, me, raid = false) {
  if (!b.duel) return null;
  let best = null, value = Infinity;
  for (const s of b.sheep) {
    const loose = s.state === 'loose' || s.state === 'walk', theirs = s.state === 'pen' && s.pen !== me.side && !b.warmup && raid;
    if (!loose && !theirs) continue;
    if (b.slots.some((o) => o !== me && o.side === me.side && o.errand === s.id)) continue;
    const d = dist(s, me.unit) + (b.land(s) === me.side ? 0 : 260) + (theirs ? 500 : 0);
    if (d < value) (best = s), (value = d);
  }
  return best;
}
/** Two buildings of my side that may be tied now @returns {[object, object]|null} */
export function bondPair(b, me) {
  const list = mine(b, me);
  for (const x of list) for (const y of list) if (x.index < y.index && !bondBlocked(b, me, x, y)) return [x, y];
  return null;
}
/** Straw or a rival hero close enough for a Shove */
export const shoveTargets = (b, me) => b.enemies.filter((e) => e.hp > 0 && dist(e, me.unit) < RULES.shove.radius).length + (b.duel ? b.slots.filter((o) => o.side !== me.side && o.unit.hp > 0 && !o.unit.air && dist(o.unit, me.unit) < RULES.shove.radius).length : 0);

/**
 * Order = importance. where: the thing to point at now, or null. event: kind of the battle event of my own that ends the hint. from: number of battles played before it may appear
 * @typedef {{pad?:number, sheep?:number, button?:string, item?:number, variant?:number}} Target
 */
export const HINTS = [
  { id: 'prank', text: 'Do it!', event: 'prank', from: 0, where: (b, me) => (me.card >= 0 && b.mode === 'active' ? { button: 'prank' } : null) },
  { id: 'build', text: 'Tap to build', event: 'build', from: 0, where: (b, me) => (canBuild(b, me) && bestPad(b, me) >= 0 ? { pad: bestPad(b, me), variant: 0 } : null) },
  { id: 'more', text: 'One more', event: 'build', from: 0, where: (b, me) => (canBuild(b, me) && bestPad(b, me) >= 0 ? { pad: bestPad(b, me), variant: 0 } : null) },
  { id: 'grab', text: 'Grab that sheep', event: 'lift', from: 0, where: (b, me) => (free(me) && bestSheep(b, me) ? { sheep: bestSheep(b, me).id } : null) },
  { id: 'send', text: 'Send them some', event: 'buy', from: 0, where: (b, me) => (b.duel && !b.warmup && !barnBlocked(b, me, 0) && me.gold >= barnPrice(b, 0) ? { button: 'barn', item: 0 } : null) },
  { id: 'raise', text: 'Make it stronger', event: 'upgrade', from: 0, where: (b, me) => (b.wave > 1 && b.mode === 'active' ? padTarget(b, me) : null) },
  { id: 'shove', text: 'Shove them!', event: 'shove', from: 1, where: (b, me) => (me.shove <= 0 && !me.carry && me.unit.hp > 0 && shoveTargets(b, me) > 2 ? { button: 'shove' } : null) },
  { id: 'bond', text: 'Tie these two', event: 'bond', from: 1, where: (b, me) => (me.gold >= RULES.bond.cost * 2 && bondPair(b, me) ? { pad: bondPair(b, me)[0].index } : null) },
  { id: 'slide', text: 'Drop some rocks', event: 'slide', from: 1, where: (b, me) => (b.mode === 'active' && b.sides[me.side].slide <= 0 && b.enemies.filter((e) => e.side === me.side).length > 5 ? { button: 'slide' } : null) },
  { id: 'cheer', text: 'Double-tap to cheer', event: 'cheer', from: 1, where: (b, me) => (b.wave > 2 && me.cheer <= 0 && mine(b, me).length ? { pad: busiest(b, me) } : null) },
  { id: 'hat', text: 'Broke? Ask friends', event: 'hat', from: 1, where: (b, me) => (b.wave > 1 && me.gold < 40 && me.hatWait <= 0 && b.slots.some((o) => o !== me && o.side === me.side && o.gold > 120) ? { button: 'hat' } : null) },
];
function busiest(b, me) {
  return mine(b, me).sort((x, y) => y.hits - x.hits || x.index - y.index)[0].index;
}
/** My building with the most work done that can be raised now */
function padTarget(b, me) {
  const list = mine(b, me).filter((x) => x.level < levelCap(b) && price(b, me, x.variant, x.level) <= me.gold).sort((x, y) => (y.owner === me.index) - (x.owner === me.index) || y.hits - x.hits || x.index - y.index);
  return list.length ? { pad: list[0].index } : null;
}
/**
 * The one hint to show now.
 * @param {object} b battle @param {object|null} me my slot @param {Record<string, number>} seen hints done so far @param {{battles?:number}} o battles played before this one
 * @returns {{id:string, text:string, at:Target}|null}
 */
export function nextHint(b, me, seen, { battles = 0 } = {}) {
  if (!me || b.over || me.unit.hp <= 0) return null;
  for (const h of HINTS) {
    if (seen[h.id] || battles < h.from || (h.id === 'more' && !seen.build)) continue;
    const at = h.where(b, me);
    if (at) return { id: h.id, text: h.text, at };
  }
  return null;
}
/** Which hints does this event of mine finish? 'build' and 'more' need two buildings, a stolen sheep counts like a lifted one */
export function finished(e, me, seen) {
  if (!me || e.slot !== me.index) return [];
  const kind = { stolen: 'lift', catch: 'lift', oro: 'cheer' }[e.kind] ?? e.kind;
  return HINTS.filter((h) => h.event === kind && !seen[h.id] && !(h.id === 'more' && !seen.build)).map((h) => h.id);
}
/**
 * After some quiet seconds: the most useful thing that is possible right now. It only glows, no text.
 * @returns {(Target & { why:string })|null}
 */
export function bestStep(b, me) {
  if (!me || b.over || me.unit.hp <= 0) return null;
  const goat = b.bases.find((x) => x && x.side === me.side && x.goat > 1);
  if (goat) return { pad: goat.index, why: 'goat' };
  if (me.card >= 0 && b.mode === 'active') return { button: 'prank', why: 'prank' };
  const near = b.enemies.filter((e) => e.side === me.side && e.hp > 0), gate = near.filter((e) => e.remaining < 420).length;
  if (b.mode === 'active' && gate > 3 && b.sides[me.side].slide <= 0) return { button: 'slide', why: 'slide' };
  if (b.mode === 'active' && me.skill <= 0 && near.length > 5) return { button: 'skill', why: 'skill' };
  const built = mine(b, me).length, size = b.sides[me.side].size;
  if (built < 2 + size && canBuild(b, me) && bestPad(b, me) >= 0) return { pad: bestPad(b, me), why: 'build' };
  const up = padTarget(b, me);
  if (up) return { ...up, why: 'raise' };
  if (free(me) && bestSheep(b, me)) return { sheep: bestSheep(b, me).id, why: 'sheep' };
  if (canBuild(b, me) && bestPad(b, me) >= 0) return { pad: bestPad(b, me), why: 'build' };
  if (b.duel && !b.warmup) {
    const item = BARN.map((_, i) => i).filter((i) => !barnBlocked(b, me, i) && barnPrice(b, i) <= me.gold).pop();
    if (item !== undefined) return { button: 'barn', item, why: 'barn' };
  }
  return b.callable && b.wave > 0 && !near.length ? { button: 'send', why: 'call' } : null;
}
