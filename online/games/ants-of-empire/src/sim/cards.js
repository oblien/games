// Level cards. Bots and slow people get one dealt. (Start of the "twists" package.)
import { T } from '../tune.js';
import { random } from './util.js';
import { emit } from './world.js';

export const CARDS = [
  { id: 'soldiers', name: 'Soldier Brood', take: (w, q) => { q.ants[1] += 4; q.more = (q.more ?? 0) + 2; } },
  { id: 'spitters', name: 'Acid Spitters', take: (w, q) => { q.ants[2] += 3; q.more = (q.more ?? 0) + 2; } },
  { id: 'guardian', name: 'Guardian', take: (w, q) => { q.ants[3] += 1; q.more = (q.more ?? 0) + 2; } },
  { id: 'beetle', name: 'Siege Beetle', from: 2, take: (w, q) => { q.ants[4] += 1; q.more = (q.more ?? 0) + 4; } },
  { id: 'nursery', name: 'Nursery', take: (w, q) => { q.more = (q.more ?? 0) + 4; } },
  { id: 'leafcutters', name: 'Leafcutters', take: (w, q) => { q.quick = (q.quick ?? 1) * 1.1; } },
];
/** For balance runs: every level gives a random card at once. */
export function dealCards(w) {
  w.onLevel = (world, nest, q) => {
    const open = CARDS.filter((c) => !nest.cards.includes(c.id) && (c.from ?? 0) <= nest.level);
    const c = open[Math.floor(random(world) * open.length)];
    nest.cards.push(c.id);
    c.take(world, q);
    emit(world, 'card', { q: q.i, c: c.id });
  };
}
