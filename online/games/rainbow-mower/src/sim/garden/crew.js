// One till for everybody, and the workshop: whatever one buys, all get.
import { SHOP, GARDEN, GRASS } from '../../content-garden.js';
import { BALE_GRASS, BALE_GOLD } from '../../content.js';
import { PACK } from '../../tune.js';
import { onRug } from '../arenas.js';
import { emit, live } from '../world.js';

/** The host sees a guest where they were a moment ago, so the mat reaches a little further than it looks. Metres. */
const NEAR = 1.2;
export const saw = (level) => SHOP[1].base + SHOP[1].step * level;
export const room = (level) => SHOP[2].base + SHOP[2].step * level;
/** Coins for one bale, by the grass on it */
export const price = (value) => (value === BALE_GOLD ? PACK.gold : GRASS[value - BALE_GRASS]?.coins ?? PACK.coin);

/** Price of the next level of SHOP[k] for the crew as it is now, 0 when sold out. */
export function cost(w, k) {
  const one = SHOP[k].price[w.m.crew.level[k]];
  return one ? Math.round((one * crewFactor(live(w).length)) / 10) * 10 : 0;
}
/** Bigger crews mow more grass per upgrade, but not eight times as much. */
export const crewFactor = (n) => GARDEN.crewPrice[Math.min(n, GARDEN.crewPrice.length) - 1];

export function setupCrew(w, free = 0) {
  w.m.crew = { till: 0, level: SHOP.map(() => 0), sync: false };
  for (const id of GARDEN.freeOrder.slice(0, free)) w.m.crew.level[SHOP.findIndex((s) => s.id === id)]++;
  equip(w);
}
/** Every step: money that came in, and the crew's levels for everybody, also for those who just joined. */
export function stepCrew(w) {
  const c = w.m.crew;
  for (const m of live(w)) {
    if (!c.sync) c.till += Math.max(0, m.coins - (m.banked ?? 0));
    m.banked = m.coins;
  }
  c.sync = false;
  equip(w);
}
function equip(w) {
  const { level } = w.m.crew;
  for (const m of live(w)) {
    m.level = level; // the same list for everybody
    m.sawBase = saw(level[1]);
    m.packRoom = room(level[2]);
    m.base = SHOP[4].base + SHOP[4].step * level[4];
  }
}
/** Action 'buy'. Everybody may spend the crew's money, that is the point. */
export function buy(w, m, id) {
  const k = SHOP.findIndex((s) => s.id === id), c = w.m.crew;
  if (k < 0) throw Error('Unknown upgrade');
  if (w.t < 0 || w.over) throw Error('Not now');
  const { shop } = w.arena;
  if (!onRug({ ...shop, rx: shop.rx + NEAR, rz: shop.rz + NEAR }, m.x, m.z)) throw Error('Drive onto the workshop mat');
  const coins = cost(w, k);
  if (!coins) throw Error('Sold out');
  if (Math.floor(c.till) < coins) throw Error('Not enough coins');
  c.till -= coins;
  c.level[k]++;
  m.stat.bought++;
  equip(w);
  emit(w, 'buy', { slot: m.slot, id: k, level: c.level[k] });
  return { id, level: c.level[k], till: Math.floor(c.till) };
}
