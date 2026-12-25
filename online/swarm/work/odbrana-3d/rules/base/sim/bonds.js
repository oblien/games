// Bonds: two buildings of level II or higher, at most 200 u apart, give each other a gift. See BUILDINGS[].gift.
import { DT, dist } from './math.js';
import { BUILDINGS, RULES } from './data.js';
import { damage } from './straw.js';
import { muster } from './friends.js';
import { power, reachOf, shoot } from './forts.js';

/** Why these two cannot be bonded: null = fine */
export function bondBlocked(b, slot, p, q) {
  if (p === q || p.side !== slot.side || q.side !== slot.side) return 'Pick a friend';
  if (p.level < RULES.bond.level || q.level < RULES.bond.level) return 'Both need level II';
  if (p.mate >= 0 || q.mate >= 0) return 'Already bonded';
  if (p.variant === q.variant) return 'Two different buildings';
  if (dist(p, q) > RULES.bond.reach) return 'Too far apart';
  if (p.owner !== slot.index && q.owner !== slot.index) return 'One must be yours';
  return null;
}
/** Both owners pay. An owner who is short is helped by the one who asks. */
export function bond(b, slot, p, q) {
  if (bondBlocked(b, slot, p, q)) return false;
  const other = b.slots[p.owner === slot.index ? q.owner : p.owner], cost = RULES.bond.cost, theirs = other === slot ? 0 : Math.min(cost, Math.floor(other.gold)), mine = cost * 2 - theirs;
  if (slot.gold < mine) return false;
  b.spend(slot, mine);
  if (theirs) b.spend(other, theirs);
  for (const [x, y] of [[p, q], [q, p]]) {
    x.mate = y.index;
    x.guest = y.variant;
    x.giftCd = 1;
  }
  b.bonds.push({ a: p.index, b: q.index });
  for (const x of [p, q]) if (x.guest === 1) muster(b, x);
  b.count(slot, 'bonds');
  if (other !== slot) b.count(other, 'bonds');
  b.emit('bond', p, 0, { tx: q.x, ty: q.y, a: p.index, b: q.index, slot: slot.index });
  return true;
}
export function unbond(b, base) {
  const mate = b.bases[base.mate];
  if (!mate) return;
  for (const x of [base, mate]) {
    if (x.guest === 1) b.friends = b.friends.filter((f) => f.pad !== x.index || (x.variant === 1 && f.place <= x.level));
    x.mate = x.guest = -1;
  }
  b.bonds = b.bonds.filter((v) => v.a !== base.index && v.b !== base.index);
}
/** Gifts of hits: Keep splashes, Belfry slows, Forge burns */
export function afterHit(b, base, e, dealt) {
  if (base.guest < 0 || !dealt) return;
  if (base.guest === 2) for (const o of b.enemies) if (o !== e && o.side === base.side && o.hp > 0 && dist(o, e) < 45) damage(b, o, dealt * 0.35, base);
  if (base.guest === 3 && e.hp > 0) {
    e.slow = Math.max(e.slow, 1.2);
    e.strength = Math.max(e.strength, 0.22);
  }
  if (base.guest === 6 && e.hp > 0) {
    e.burning = 3;
    e.burn = Math.max(e.burn, (dealt * 0.3) / 3);
  }
}
/** Gifts with a clock: Tower shoots, Keep stomps under buildings without hits, Well heals */
export function stepGift(b, base) {
  const g = base.guest;
  if (g !== 0 && g !== 2 && g !== 5) return;
  base.giftCd = Math.max(0, base.giftCd - DT);
  if (base.giftCd > 0) return;
  const mate = b.bases[base.mate];
  if (g === 0) {
    const r = Math.max(190, reachOf(b, base));
    let best = null;
    for (const e of b.enemies) if (e.side === base.side && e.hp > e.marked && dist(e, base) <= r && (!best || e.remaining < best.remaining)) best = e;
    if (!best) return;
    base.giftCd = 1.2;
    shoot(b, base, best, BUILDINGS[0].damage[(mate?.level ?? 2) - 1] * 0.4 * power(b, base), 0);
  } else if (g === 2) {
    if ([0, 2, 3, 4].includes(base.variant)) return;
    base.giftCd = 3;
    let any = false;
    for (const e of b.enemies) if (e.side === base.side && e.hp > 0 && dist(e, base) < 120) any = !!damage(b, e, 30, base) || any;
    if (any) b.emit('boom', base, 60);
  } else {
    base.giftCd = 2.4;
    for (const f of b.friends) if (f.side === base.side && f.hp > 0 && f.hp < f.max && dist(f, base) < 120) f.hp = Math.min(f.max, f.hp + 10);
  }
}
