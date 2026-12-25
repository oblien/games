// The Barn: straw bought against the neighbours. It marches with the next wave and raises the own wave pay for the rest of the battle.
import { BARN, RULES } from './data.js';

export const barnPrice = (b, item) => Math.round(BARN[item].cost * (b.lastSale ? 0.5 : 1));
/** Why this item cannot be bought: null = fine */
export function barnBlocked(b, slot, item) {
  const row = BARN[item], target = 1 - slot.side;
  if (!b.duel || !row || b.mode === 'over' || b.ramTime > 0) return 'Closed';
  if (b.waiting(target) + b.sides[target].yard.length * 5 > RULES.yard) return 'Their yard is full';
  const next = b.script[Math.min(b.wave, b.script.length - 1)];
  return next < row.from ? 'From wave ' + row.from : null;
}
/** @param {number} road 0 = any, 1 or 2 = that road of the neighbours */
export function buy(b, slot, item, road = 0) {
  if (barnBlocked(b, slot, item)) return false;
  const cost = barnPrice(b, item);
  if (!b.spend(slot, cost)) return false;
  slot.tribute += BARN[item].cost * RULES.tribute;
  b.count(slot, 'sent', cost);
  const target = b.sides[1 - slot.side];
  target.yard.push({ item, slot: slot.index, road });
  b.emit('buy', b.field.village[slot.side].barn, item, { slot: slot.index, side: slot.side });
  if (b.lastWave) marchOut(b); // the last wave is already on the road: they run after it
  return true;
}
/** Everything in the yards becomes straw on the road. Called at the start of every wave. */
export function marchOut(b) {
  for (const side of b.sides) {
    if (!side.yard.length) continue;
    const roads = b.roadsOf(side.index), factor = Math.max(0.5, side.size / b.sides[1 - side.index].size);
    let t = 1.2;
    for (const { item, slot, road } of side.yard)
      for (const [kind, count] of BARN[item].units) {
        const n = count === 1 ? 1 : Math.round(count * factor), old = side.future.at(-1);
        // the same thing bought twice becomes one longer group: short keyframes
        if (old && old.kind === kind && old.bought === slot + 1 && old.wave === b.act && !road && old.alt) old.n += n;
        else side.future.push({ time: b.time + t, gap: 0.45, n, road: roads[road > 0 ? (road - 1) % roads.length : 0], alt: road > 0 ? 0 : roads.length, kind, wave: b.act, bought: slot + 1 });
        t += 0.45 * n;
      }
    side.yard = [];
  }
}
