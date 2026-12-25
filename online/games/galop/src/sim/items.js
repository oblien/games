// Baskets from the wagon, the five tools and the howl of a wolf. Runs on the host. State lives in the ride: r.baskets, r.traps, r.nextBasket, r.count.
import { createRng, hash } from '../../../../shared/rng.js';
import { ITEMS, drawItem } from '../data/items.js';
import { modsOf } from '../data/twists.js';
import { BASKET, HOLD, LANE, TOOL, WOLF } from '../tune.js';
import { DOWN, RIDER, WOLFLING } from './rider.js';

/** Once per step: new baskets, picking up, honey. */
export function stepItems(r, say) {
  const riders = r.animals.filter((a) => a.form === RIDER);
  if (r.t >= r.nextBasket && riders.length > 1 && r.phase !== 'last' && r.phase !== 'over') {
    const rng = createRng(hash('basket', r.seed, r.count));
    const n = Math.min(4, Math.max(1, Math.round(riders.length * BASKET.share)));
    for (const lane of rng.shuffle([-2, -1, 0, 1, 2]).slice(0, n)) r.baskets.push({ n: r.count++ % 64, at: Math.round(r.wagon.d + 1), lane });
    r.nextBasket = r.t + BASKET.every / modsOf(r.twist).baskets;
    say('baskets', null);
  }
  if (r.baskets.length) {
    const order = [...riders].sort((a, b) => a.d - b.d), rear = order[0]?.d ?? 0;
    r.baskets = r.baskets.filter((b) => {
      const a = riders.find((q) => !q.item && Math.abs(q.d - b.at) < BASKET.reachD && Math.abs(q.x - b.lane * LANE) < BASKET.reachX && q.height < BASKET.high);
      if (a) {
        a.item = drawItem(createRng(hash('item', r.seed, b.at, b.lane, a.i)), order.length > 1 ? order.indexOf(a) / (order.length - 1) : 0);
        say('basket', a, { n: b.n, item: a.item });
      }
      return !a && b.at > rear - BASKET.keep;
    });
  }
  if (r.traps.length)
    r.traps = r.traps.filter((t) => {
      for (const a of r.animals) {
        if (a.form === DOWN || a.drag > 0 || a.height > HOLD.clear || Math.abs(a.d - t.at) > TOOL.honeyD || Math.abs(a.x - t.lane * LANE) > TOOL.honeyX) continue;
        if (a.i === t.by && r.t < t.from + TOOL.honeyGrace) continue;
        a.drag = TOOL.dragTime;
        t.uses--;
        say('stuck', a, { b: t.by, n: t.n });
      }
      return t.uses > 0 && r.t < t.from + TOOL.honeyTime;
    });
}

/** Who the lasso would catch, or null. Pages use it to show the mark. */
export function ropeTarget(animals, a) {
  let best = null, cost = Infinity;
  for (const q of animals) {
    const gap = q.d - a.d, side = Math.abs(q.x - a.x);
    if (q === a || q.form !== RIDER || gap < TOOL.ropeMin || gap > TOOL.ropeMax || side > TOOL.ropeX) continue;
    const c = gap + side * 4;
    if (c < cost) (cost = c), (best = q);
  }
  return best;
}

/** The third button. nudge(b, dir) moves somebody a lane aside. Returns false when it does nothing now. */
export function useItem(r, a, say, nudge) {
  if (a.form === WOLFLING) return howlAt(r, a, say);
  const tool = ITEMS[a.item - 1]?.id;
  if (!tool || a.form !== RIDER || a.useWait > 0) return false;
  if (tool === 'pepper') a.kick = Math.max(a.kick, TOOL.pepperKick);
  else if (tool === 'garlic') a.garlic = TOOL.garlic;
  else if (tool === 'honey') r.traps.push({ n: r.count++ % 64, at: Math.round((a.d - 2.2) * 10) / 10, lane: Math.max(-2, Math.min(2, Math.round(a.x / LANE))), by: a.i, from: r.t, uses: TOOL.honeyUses });
  else if (tool === 'drum') {
    for (const b of r.animals) {
      const dx = b.x - a.x;
      if (b === a || b.form === DOWN || Math.abs(b.d - a.d) > TOOL.drumD || Math.abs(dx) > TOOL.drumX) continue;
      if (b.form === WOLFLING) b.bitten = WOLF.tired;
      else {
        b.fright = TOOL.fright + TOOL.brave;
        nudge(b, Math.abs(dx) < 0.3 ? (b.i % 2 ? 1 : -1) : Math.sign(dx));
      }
    }
  } else {
    const q = ropeTarget(r.animals, a);
    if (!q) return false;
    q.drag = TOOL.ropeTime;
    a.kick = Math.max(a.kick, TOOL.ropeKick);
    say('lasso', a, { b: q.i });
  }
  say('use', a, { item: a.item });
  a.item = 0;
  a.useWait = 0.4;
  return true;
}
function howlAt(r, a, say) {
  if (a.useWait > 0) return false;
  let n = 0;
  for (const q of r.animals) {
    const gap = q.d - a.d;
    if (q.form !== RIDER || gap < -4 || gap > TOOL.howlD || q.fright > 0 || q.garlic > 0) continue;
    q.fright = TOOL.fright + TOOL.brave;
    n++;
  }
  a.useWait = TOOL.howlWait;
  say('scare', a, { n });
  return true;
}
