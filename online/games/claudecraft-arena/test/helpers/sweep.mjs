// Balance in the real rules: bots of one level fight single rounds, every class against every class and random teams of three.
//   node test/helpers/sweep.mjs [duels per pairing] [3v3 rounds] [level]
import { CLASS_IDS } from '../../src/data/classes.js';
import { createRng } from '../../../../shared/rng.js';
import { match, play } from './duel.mjs';

/** One round. @returns {{ winner: number|null, seconds: number, meter: Record<string, number>, S: object }} */
export function round(teams, { seed, level = 'gladiator', arena = seed % 2 ? 'tusk' : 'lion', ...more } = {}) {
  const g = match(teams, { seed, arena, ...more });
  g.S.meter = {};
  play(g, { level, until: ({ S }) => S.m.phase === 'end', limit: 200 });
  return { winner: g.S.m.winner, seconds: g.S.lasted, meter: g.S.meter, S: g.S, events: g.events };
}
const share = (meter) => {
  let strikes = 0, all = 0;
  for (const [what, n] of Object.entries(meter)) {
    if (what === 'healed') continue;
    all += n;
    if (what.endsWith('.strike') || what === 'fork') strikes += n;
  }
  return strikes / Math.max(1, all);
};
const add = (into, from) => {
  for (const [k, n] of Object.entries(from)) into[k] = (into[k] ?? 0) + n;
};
export const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)] ?? 0;

export function duels(times, level = 'gladiator', from = 1) {
  const wins = Object.fromEntries(CLASS_IDS.map((c) => [c, { won: 0, played: 0 }])), pairs = {}, seconds = [], meter = {};
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let i = 0; i < times; i++) {
    const p = CLASS_IDS[a], q = CLASS_IDS[b], flip = i % 2, r = round(flip ? [[q], [p]] : [[p], [q]], { seed: from + i * 101 + a * 11 + b * 17, level });
    const win = r.winner == null ? 0.5 : (r.winner === 0) !== !!flip ? 1 : 0, key = p + ' > ' + q;
    wins[p].won += win;
    wins[q].won += 1 - win;
    wins[p].played++;
    wins[q].played++;
    pairs[key] = (pairs[key] ?? 0) + win / times;
    seconds.push(r.seconds);
    add(meter, r.meter);
  }
  return { rate: Object.fromEntries(CLASS_IDS.map((c) => [c, wins[c].won / wins[c].played])), pairs, median: median(seconds), longest: Math.max(...seconds), strikes: share(meter), meter };
}
export function trios(times, level = 'gladiator', from = 1, size = 3) {
  const wins = Object.fromEntries(CLASS_IDS.map((c) => [c, { won: 0, played: 0 }])), seconds = [], meter = {}, count = {};
  for (let i = 0; i < times; i++) {
    const rng = createRng(from + i * 977), teams = [0, 1].map(() => rng.shuffle(CLASS_IDS).slice(0, size)), r = round(teams, { seed: from + i * 31, level });
    teams.forEach((team, t) => team.forEach((c) => ((wins[c].played += 1), (wins[c].won += r.winner == null ? 0.5 : r.winner === t ? 1 : 0))));
    seconds.push(r.seconds);
    add(meter, r.meter);
    for (const e of r.events) add(count, { [e.name + (e.name === 'pop' || e.name === 'castEnd' || e.name === 'flex' ? ':' + e.how : e.name === 'hush' ? ':' + e.ok : e.name === 'bonk' || e.name === 'cc' ? ':' + e.kind : '')]: 1 / times });
  }
  return { rate: Object.fromEntries(CLASS_IDS.map((c) => [c, wins[c].won / Math.max(1, wins[c].played)])), median: median(seconds), longest: Math.max(...seconds), strikes: share(meter), meter, count };
}
export const table = (r) => Object.entries(r.rate).map(([c, v]) => c + ' ' + Math.round(v * 100)).join('  ');

if (process.argv[1] === import.meta.filename) {
  const [n = 12, m = 60, level = 'gladiator', from = 1] = process.argv.slice(2), t = performance.now(), d = duels(+n, level, +from), r = trios(+m, level, +from);
  console.log('DUELS', table(d), '| median', d.median.toFixed(0) + 's', 'longest', d.longest.toFixed(0), 'strikes', Math.round(d.strikes * 100) + '%');
  console.log(Object.entries(d.pairs).map(([k, v]) => k + ' ' + Math.round(v * 100)).join('  '));
  console.log('3v3  ', table(r), '| median', r.median.toFixed(0) + 's', 'longest', r.longest.toFixed(0), 'strikes', Math.round(r.strikes * 100) + '%');
  if (process.argv.includes('meter')) {
    const all = Object.entries(r.meter).filter(([k]) => k !== 'healed').reduce((a, [, v]) => a + v, 0);
    console.log(Object.entries(r.meter).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + ((v / all) * 100).toFixed(1) + '%').join('  '));
    console.log(Object.entries(r.count).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v.toFixed(1)).join('  '));
  }
  console.log(((performance.now() - t) / 1000).toFixed(0) + ' s');
}
