// CORE. Vida and her donkey: two wishes on the cart. One filled wish pays 4, both filled by two different houses pay 7 each.
import { BODY, LOADS, STARS, STATIONS } from '../data/rules.js';
import { WISHES } from '../data/seasons.js';
import { bank, clearLoad, count, talentOf } from './acts.js';

/** @param {number} to simulation ms when she leaves */
export function arrive(g, to) {
  const { m, rng } = g, lambs = m.animals.some((a) => a.kind === 'lamb' && a.mode !== 'lost');
  const wishes = rng.shuffle(WISHES[m.season] ?? []).filter((w) => w.kind !== 'lamb' || lambs).slice(0, 2).map((w) => ({ kind: w.kind, n: w.n, left: w.n, by: -1, who: -1 }));
  if (!wishes.length) return;
  m.caravan = { from: Math.round(g.now), to: Math.round(to), wishes };
  g.emit('caravan', { what: 'come' });
  g.emit('call', { id: 'caravan' });
}
/** Hand over one piece, or one animal. @returns {boolean} true while standing at the cart with something she wants */
export function give(g, b) {
  const { m, now } = g, c = m.caravan, at = g.ground.map.caravan;
  if (Math.hypot(b.x - at.x, b.z - at.z) > BODY.station + STATIONS.caravan + 0.3) return false;
  const i = c.wishes.findIndex((w) => w.kind === b.load && w.left > 0), wish = c.wishes[i];
  if (!wish) return false;
  if (LOADS[b.load].alive) {
    const a = g.animal(b.ids.shift());
    if (a) Object.assign(a, { mode: 'lost', by: null, up: 0, fold: -1, collar: 0 });
  }
  b.putAt = now + BODY.unloadMs;
  if (--b.n <= 0) clearLoad(b);
  wish.left--;
  g.emit('caravan', { what: 'give', h: b.house, i, b: b.id, k: wish.kind, n: wish.left });
  if (wish.left > 0) return true;
  Object.assign(wish, { by: b.house, who: b.id });
  const n = STARS.wish + (talentOf(b).wish ?? 0), other = c.wishes.find((w) => w !== wish);
  bank(g, b.house, n, 'wish', at.x, at.z, b);
  count(b, 'wishes');
  g.emit('caravan', { what: 'wish', h: b.house, n, i });
  if (!other || other.left > 0) return true;
  // In One Village two different people make the handshake.
  if (m.houses > 1 ? other.by !== b.house : other.who !== b.id) {
    const friend = g.body(other.who), more = STARS.wishDuo - STARS.wish;
    bank(g, b.house, more, 'duo', at.x, at.z, b);
    if (m.houses > 1) bank(g, other.by, more, 'duo', at.x, at.z, friend ?? null);
    count(b, 'duos');
    if (friend) count(friend, 'duos');
    g.emit('caravan', { what: 'duo', h: b.house, n: STARS.wishDuo, i: other.by });
  }
  c.to = Math.min(c.to, Math.round(now + 3500));
  return true;
}
export function stepCaravan(g) {
  const c = g.m.caravan;
  if (!c || c.left || g.now < c.to) return;
  c.left = true;
  g.emit('caravan', { what: 'leave' });
}
