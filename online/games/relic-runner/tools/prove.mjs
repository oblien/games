// Does the idea hold? Runs whole matches of human-like bots and measures what the design promises.
// node tools/prove.mjs [--n 2,4,6,8] [--runs 60] [--skill 0.5] [--lead 1.25] [--rate 1] [--density 1] ...
import { createRng } from '../../../shared/rng.js';
import { HZ, RUN } from '../src/config.js';
import { createRun, hostTick } from '../src/sim/run.js';
import { makeBrain, stepBots } from '../src/sim/bots.js';

const arg = (name, fallback) => { const i = process.argv.indexOf('--' + name); return i < 0 ? fallback : process.argv[i + 1]; };
const sizes = arg('n', '2,4,6,8').split(',').map(Number), runs = +arg('runs', 60), skills = arg('skill', '0.5').split(',').map(Number);
const tune = {};
for (const key of ['lead', 'rate', 'density', 'stones']) if (arg(key)) tune[key] = +arg(key);
const mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const q = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];

export function one(n, seed, tune, skill) {
  const rng = createRng('bots-' + seed), players = Array.from({ length: n }, (_, i) => ({ id: 'p' + i }));
  const run = createRun({ seed, players, tune }), brains = players.map((_, i) => makeBrain(skill[i % skill.length]));
  const st = { snatch: [], own: 0, course: 0, traps: 0, dives: 0, hits: 0, block: 0, stone: 0, close: 0, gold: 0, shove: 0, wall: 0, tackle: 0, charm: 0, lend: 0, finale: 0, loose: [], first: null, last: null, winner: null, holder10: null };
  const since = Object.fromEntries(run.masks.map((m) => [m.who, 0]));
  while (!run.over) {
    stepBots(run, brains, rng, hostTick);
    for (const e of run.events.splice(0)) {
      const t = e.k / HZ;
      if (e.name === 'trap') st.traps++;
      if (e.name === 'dive') { st.dives++; if (e.gold) st.gold++; }
      if (e.name === 'close') st.close++;
      if (e.name === 'snatch') {
        st.snatch.push(t);
        if (e.kind === 'dive' || e.kind === 'gold') st.hits++; else if (e.own) st.stone++; else st.course++;
        if (t > RUN.finale) st.finale++;
        st.first ??= t;
        if (e.to !== null) { st.loose.push(t - (since[e.to] ?? t)); delete since[e.to]; since[e.from] = t; }
      }
      if (e.name === 'bell') for (const w of e.out) since[w] = t;
      if (e.name === 'shove') { st.shove++; if (e.wall) st.wall++; }
      if (e.name === 'tackle') st.tackle++;
      if (e.name === 'charm' && e.broke) { st.charm++; if (e.by !== undefined) st.block++; }
      if (e.name === 'escape') st.winner = e.who[0];
    }
    if (st.holder10 === null && run.k >= (RUN.length - 10) * HZ) st.holder10 = run.bodies[0].who;
  }
  for (const w of Object.keys(since)) st.loose.push(RUN.length - since[w]);
  st.points = run.players.map((p) => p.points);
  st.worn = run.players.map((p) => p.worn);
  return st;
}
/** Whole matches of three runs with players of different skill: who wins, how often does the lead change? */
function matches(n, count, skills) {
  let changes = 0, one1 = 0, two = 0, margin = 0;
  const wins = Array(n).fill(0), points = Array(n).fill(0), escapes = Array(n).fill(0);
  for (let g = 0; g < count; g++) {
    // Seats rotate so that no skill sits on a lucky place
    const turn = g % n, sum = Array(n).fill(0), leads = [];
    for (let r = 0; r < 3; r++) {
      const st = one(n, 5000 + g * 3 + r, tune, skills.map((_, i) => skills[(i + turn) % n]));
      st.points.forEach((p, i) => { const who = (i + turn) % n; sum[who] += p; points[who] += p; });
      escapes[(st.winner + turn) % n]++;
      leads.push(sum.indexOf(Math.max(...sum)));
    }
    if (leads[0] !== leads[1]) changes++;
    if (leads[1] !== leads[2]) changes++;
    one1 += leads[0] === leads[2]; two += leads[1] === leads[2];
    const order = [...sum].sort((a, b) => b - a);
    margin += order[0] - order[1];
    wins[leads[2]]++;
  }
  console.log(`matches ${count}, players ${n}: lead changes between runs ${(changes / count).toFixed(1)} of 2, leader after run 1 wins ${((100 * one1) / count).toFixed(0)}%, after run 2 ${((100 * two) / count).toFixed(0)}%, margin ${(margin / count).toFixed(1)} points`);
  console.log('  skill       ' + skills.map((s) => String(s).padStart(5)).join(''));
  console.log('  match wins  ' + wins.map((w) => String(w).padStart(5)).join(''));
  console.log('  escapes     ' + escapes.map((w) => String(w).padStart(5)).join(''));
  console.log('  points/run  ' + points.map((w) => (w / count / 3).toFixed(1).padStart(5)).join(''));
}
if (process.argv[1].endsWith('prove.mjs') && arg('match')) matches(skills.length, +arg('match'), skills);
else if (process.argv[1].endsWith('prove.mjs')) {
  console.log('tune', JSON.stringify(tune), 'skill', skills.join('/'), 'runs', runs);
  console.log(' n | dives hit% charm | swaps: dive stone course | first gap50 gap90 | loose mean  p90 longest(p90) | finale stolen<10s | close shove wall tackle charm gold');
  for (const n of sizes) {
    const t0 = Date.now(), R = Array.from({ length: runs }, (_, i) => one(n, 1000 + i, tune, skills));
    const f = (x, d = 1, w = 5) => x.toFixed(d).padStart(w), m = (k) => mean(R.map((r) => r[k]));
    const loose = R.flatMap((r) => r.loose), gaps = R.flatMap((r) => r.snatch.map((t, i) => t - (r.snatch[i - 1] ?? 4)));
    console.log(` ${n} | ${f(m('dives'))} ${f((100 * m('hits')) / m('dives'), 0, 3)}% ${f((100 * m('block')) / m('dives'), 0, 3)}% | ${f(mean(R.map((r) => r.snatch.length)))}: ${f(m('hits'))} ${f(m('stone'))} ${f(m('course'))}   | ${f(q(R.map((r) => r.first ?? 104), 0.5))} ${f(q(gaps, 0.5))} ${f(q(gaps, 0.9))} |  ${f(mean(loose))}  ${f(q(loose, 0.9))}   ${f(q(R.map((r) => Math.max(...r.loose)), 0.9))}       | ${f(m('finale'))}  ${f(100 * mean(R.map((r) => +(r.winner !== r.holder10))), 0)}%    | ${f(m('close'))} ${f(m('shove'))} ${f(m('wall'))} ${f(m('tackle'))} ${f(m('charm'))} ${f(m('gold'))}   ${((Date.now() - t0) / runs).toFixed(0)} ms/run`);
  }
}
