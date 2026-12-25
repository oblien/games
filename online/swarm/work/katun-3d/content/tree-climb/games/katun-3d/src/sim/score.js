// CORE. What counts for whom: folds, stacks, who leads. Stars themselves are paid by bank() in acts.js.
import { ANIMALS, STARS } from '../data/rules.js';
import { THIEVES } from '../data/modes.js';
import { AUTUMN, WINTER } from '../data/seasons.js';

const AWAY = new Set(['carried', 'lost', 'drag', 'tug', 'float']);
/** Animals that count for the fold of home p right now */
export const flockIn = (g, p) => g.m.animals.filter((a) => a.fold === p && !AWAY.has(a.mode) && !a.held);
/** Stars for one animal at the bell. Sheep Thieves pays its own prices. */
export function payOf(g, a, factor = 1) {
  if (g.m.mode === 'thieves') return a.kind === 'zvonko' ? THIEVES.zvonkoPays * (g.m.mods.includes('bigZvonko') ? 2 : 1) : THIEVES.ewePays;
  return ANIMALS[a.kind].pays * factor;
}
/** Stars a house would get for its folds right now */
export const foldWorth = (g, house, factor = 1) => g.m.animals.reduce((n, a) => n + (a.fold >= 0 && !AWAY.has(a.mode) && !a.held && !g.m.homes[a.fold].dark && g.m.homes[a.fold].house === house ? payOf(g, a, factor) : 0), 0);
/** Bundles of all stacks of a house */
export const bundles = (g, house) => g.m.homes.reduce((n, h) => n + (h.house === house ? h.stack : 0), 0);
/** Who has the tallest stack, more than one house in a tie. Nobody without hay or without rivals. @returns {number[]} */
export function tallest(g) {
  if (g.m.houses < 2) return [];
  const n = g.m.houseList.slice(0, g.m.houses).map((_, h) => bundles(g, h)), top = Math.max(...n);
  return top > 0 ? n.flatMap((v, h) => (v === top ? [h] : [])) : [];
}
/** What the bell of this season would pay this house now: folds, doubled in Winter, and in Autumn the haystack */
export function worth(g, house) {
  const { season } = g.m;
  let n = foldWorth(g, house, season === WINTER ? STARS.winterFactor : 1);
  if (season === AUTUMN && g.m.mode !== 'thieves') n += bundles(g, house) * STARS.bundle + (tallest(g).includes(house) ? STARS.tallest : 0);
  return n;
}
/** House with the most banked stars, -1 while two are equal */
export function leader(g) {
  const n = g.m.houseList.slice(0, g.m.houses).map((h) => h.banked), top = Math.max(...n);
  return n.filter((v) => v === top).length === 1 ? n.indexOf(top) : -1;
}
/** House with the fewest stars and how far it is behind */
export function last(g) {
  const n = g.m.houseList.slice(0, g.m.houses).map((h) => h.banked), low = Math.min(...n);
  return { house: n.indexOf(low), behind: Math.max(...n) - low, alone: n.filter((v) => v === low).length === 1 };
}
/** The place a villager calls home: the own one, or the nearest that still has a hearth (One Village) */
export function homeOf(g, b) {
  const { homes } = g.m;
  if (homes[b.home]?.house === b.house && !homes[b.home].dark && g.m.houses > 1) return b.home;
  let best = b.home, near = Infinity;
  homes.forEach((h, p) => {
    if (h.house !== b.house || h.dark) return;
    const f = g.ground.map.homes[p].fold, d = Math.hypot(f.x - b.x, f.z - b.z);
    if (d < near) (near = d), (best = p);
  });
  return best;
}
/** Twice a second: what is at stake, and a fanfare for a new leader */
export function stepScore(g) {
  const { m, now } = g;
  if (now - (g.staked ?? -1e9) < 500) return;
  g.staked = now;
  m.houseList.forEach((h, i) => (h.stake = m.kind === 'season' && i < m.houses ? worth(g, i) : 0));
  const first = leader(g);
  if (first >= 0 && first !== g.first) {
    if (g.first !== undefined && m.houses > 1) g.emit('lead', { h: first });
    g.first = first;
  }
}
