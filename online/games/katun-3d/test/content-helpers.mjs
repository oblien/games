// Headless matches for the tests of modes, contests and cousins.
import { newMatch } from '../src/sim/state.js';
import { bind, startMatch, step } from '../src/sim/sim.js';

const MS = 1000 / 30;
/** A running match. people: [{ seat, house, v?, name? }], everybody else is a cousin */
export function match({ seed = 5, mode = 'rivals', map = 'kuci', houses = 3, size = 2, level = 'neighbour', length = 'year', people = [], gen = 1, emit = () => {} } = {}) {
  const m = newMatch({ seed, rng: seed, mode, map, houses, gen }), g = bind(m, { time: 1000, emit });
  startMatch(g, { people: people.map((p, i) => ({ name: 'P' + i, v: i % 6, hat: 0, ...p })), size, level, opts: { length, mode } });
  g.clock = 1000;
  return g;
}
match.from = (m, time) => Object.assign(bind(m, { time }), { clock: time });
/** Run for so many ms */
export function play(g, ms) {
  for (let t = 0; t < ms - 1; t += MS) step(g, 1 / 30, (g.clock += MS));
}
/** Run until something is true */
export function until(g, done, limit = 120000) {
  for (let t = 0; t < limit; t += MS) {
    if (done()) return g;
    step(g, 1 / 30, (g.clock += MS));
  }
  throw Error('Did not happen within ' + limit / 1000 + ' s: ' + done);
}
/** Jump to the next segment of this kind (and season) without playing what is in between */
export function goTo(g, kind, season = -1) {
  for (let i = 0; i < 40; i++) {
    g.next();
    step(g, 1 / 30, (g.clock += MS));
    if (g.m.kind === kind && (season < 0 || g.m.season === season)) return g;
  }
  throw Error('No ' + kind + ' in this plan');
}
