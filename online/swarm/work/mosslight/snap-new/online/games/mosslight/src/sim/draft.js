// What comes next and who plays with whom. Pure functions of a seeded random, the table of events and what already happened.
import { DECK, EVENTS, TWISTS } from '../core/content.js';

const { max, min, ceil, floor } = Math;

/** Column of EVENTS[id].w for a number of people. */
export const column = (people) => (people > 4 ? 2 : people > 2 ? 1 : 0);

/**
 * How many bodies stand on the field: people, Locals up to the option, never fewer than the event needs, even sides in team events.
 * With Locals switched off an uneven side stays uneven (it gets four drops instead of three).
 */
export function bodies(id, people, locals) {
  const { field = 1, teams = 0 } = EVENTS[id] ?? {};
  let n = max(people, locals, field);
  if (teams && n % 2 && (locals || n > people)) n++;
  return min(8, n);
}

/**
 * The programme: draw n different events. Wishes are dropped one after the other until there are enough:
 * played in the last days, same type as the last event, too few bodies without Locals, already played today, twice in a row.
 * @param {any} rnd createRng
 * @param {{ready:string[], plan?:string[], history?:string[], people:number, locals:number, ban?:string[]}} o ready: events that exist. ban: never
 * @returns {string[]}
 */
export function draw(rnd, n, { ready, plan = [], history = [], people, locals, ban = [] }) {
  const last = plan.at(-1), type = EVENTS[last]?.type, k = column(people);
  const rows = DECK.filter((id) => ready.includes(id) && !ban.includes(id) && EVENTS[id].w[k] > 0).map((id) => [id, EVENTS[id].w[k]]);
  const wishes = [
    (id) => !history.includes(id),
    (id) => EVENTS[id].type !== type,
    (id) => locals > 0 || EVENTS[id].field <= people,
    (id) => !plan.includes(id),
    (id) => id !== last,
  ];
  const out = [];
  for (let skip = 0; skip <= wishes.length && out.length < n; skip++) {
    let pool = rows.filter(([id]) => !out.includes(id) && wishes.slice(skip).every((ok) => ok(id)));
    while (pool.length && out.length < n) {
      const id = rnd.weighted(pool);
      out.push(id);
      pool = pool.filter((r) => r[0] !== id);
    }
  }
  return out;
}

/** The first event of somebody who has never finished a festival is the one that explains itself. */
export const opener = (ready, firstTimer) => (firstTimer && ready.includes('hotduck') ? 'hotduck' : null);

/** @param {{mode:'off'|'some'|'every', no:number, first:boolean, last?:string|null}} o no: events finished today, first: somebody is new */
export function twistFor(rnd, id, { mode, no, first, last = null }) {
  if (mode === 'off' || EVENTS[id].type === 'finale' || EVENTS[id].type === 'inter' || (first && no < 2)) return null;
  if (mode === 'some' && (no < 1 || !rnd.chance(0.6))) return null;
  const list = Object.keys(TWISTS).filter((t) => !TWISTS[t].later && !TWISTS[t].not.includes(id) && t !== last);
  return list.length ? rnd.pick(list) : null;
}

/** 1 4 5 8 against 2 3 6 7: position in the ranking to side 0..n-1. */
const snake = (k, n) => (floor(k / n) % 2 ? n - 1 - (k % n) : k % n);

/**
 * Sides of one event. People by glow as a snake, then Locals where somebody is missing.
 * @param {{i:number, local:number, glow:number}[]} list everybody who plays
 * @param {{n?:number, together?:boolean, fixed?:Record<number, number>|null}} o n: 2 sides or 4 pairs. fixed: slot -> side, from Rivals
 * @returns {{teams:Record<number, number>, short:number}} short: side that is one body short, 0 when all are even
 */
export function sidesOf(rnd, list, { n = 2, together = false, fixed = null } = {}) {
  const teams = {}, best = (a, b) => b.glow - a.glow;
  const people = rnd.shuffle(list.filter((q) => q.local < 0)).sort(best), locals = rnd.shuffle(list.filter((q) => q.local >= 0)).sort(best);
  const sides = n === 2 ? 2 : max(2, min(n, ceil(list.length / 2))), room = ceil(list.length / sides);
  const size = Array(sides).fill(0);
  const sit = (q, k) => ((teams[q.i] = k + 1), size[k]++);
  people.forEach((q, k) => {
    if (fixed?.[q.i]) return sit(q, fixed[q.i] - 1);
    if (!together || (n === 2 && people.length > 4)) return sit(q, snake(k, sides));
    // Together: one side for up to four friends, or pairs of friends.
    sit(q, n === 2 ? 0 : snake(k, max(1, ceil(people.length / 2))));
  });
  for (const q of locals) sit(q, size.indexOf(min(...size)));
  // Nobody is always Marigold.
  if (!fixed) {
    const colours = rnd.shuffle(Array.from({ length: sides }, (_, k) => k + 1));
    for (const i in teams) teams[i] = colours[teams[i] - 1];
  }
  const count = {};
  for (const i in teams) count[teams[i]] = (count[teams[i]] ?? 0) + 1;
  const short = Object.keys(count).find((t) => count[t] < max(...Object.values(count)));
  return { teams, short: short ? Number(short) : 0, room };
}
