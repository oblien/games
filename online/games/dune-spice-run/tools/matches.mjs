// Bot matches with numbers: is the fight for the saddle lively, fair and worth practising? Node only, a match takes about 0.1 s.
// node tools/matches.mjs [matches 24] [people 5] [--tune '{"WORM":{"buck":14}}'] [--skill 0.85,0.4]   first bot gets the first level, the rest the second
import * as T from '../src/tune.js';
import { addPerson, createWorld, lineUp, stepWorld, ST } from '../src/sim/world.js';
import { think } from '../src/sim/bots.js';

const args = process.argv.slice(2), opt = (n) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : null);
for (const [k, v] of Object.entries(JSON.parse(opt('tune') ?? '{}'))) Object.assign(T[k], v);
const LEVELS = [0.5, 0.35, 0.65, 0.45, 0.55, 0.4, 0.6, 0.5, 0.3, 0.7, 0.5, 0.45];
const sum = (a) => a.reduce((x, y) => x + y, 0), avg = (a) => (a.length ? sum(a) / a.length : 0), q = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(p * (a.length - 1))] ?? 0;

export function play(seed, n, levels, seconds = T.ROUND.seconds) {
  const W = createWorld({ seed: seed * 7919, people: n, seconds });
  for (let i = 0; i < n; i++) lineUp(W, addPerson(W, { bot: true, name: 'B' + i, level: levels[i] }), Math.floor(i / W.worms.length), i % W.worms.length);
  const log = { reigns: [], first: 0, lead: 0, touch: 0, events: {}, gap: 0, far: 0, foot: 0, st: [0, 0, 0, 0, 0, 0, 0], held: 0, waves: 0 }, calm = Array(n).fill(0);
  let top = -1, lead = 0;
  const hit = (i) => { if (i >= 0) { log.touch++; log.gap = Math.max(log.gap, W.time - calm[i]); calm[i] = W.time; } };
  while (!W.over) {
    stepWorld(W, 1 / T.TICK, think);
    for (const [name, d] of W.events.splice(0)) {
      log.events[name] = (log.events[name] ?? 0) + 1;
      if (name === 'sit') log.first ||= (W.time - W.began) / 1000;
      if (name === 'free') log.reigns.push(d.s);
      // Somebody did something to somebody else
      if (name === 'shove') hit(d.i), hit(d.of);
      if (name === 'fly' && d.why === 'wave' && d.by >= 0) hit(d.i), hit(d.by);
      if (name === 'eat') hit(d.i), hit(d.by);
      if (name === 'dodge') hit(d.i), hit(W.worms[d.w].rider);
    }
    for (const p of W.people) log.st[p.st]++;
    for (const p of W.people) if (p.st === ST.FOOT) { log.foot++; if (W.worms.every((w) => Math.hypot(w.x - p.x, w.z - p.z) > 70)) log.far++; }
    let best = -1, s = 0;
    for (const p of W.people) if (p.score > s + 0.01) (s = p.score), (best = p.i);
    if (best !== top && best >= 0 && s > lead + 0.5) (top = best), log.lead++;
    lead = s;
    if (Math.abs(W.ends - W.time - 40000) < 17) log.at40 = best;
  }
  return { W, log, score: W.people.map((p) => p.score) };
}

if (process.argv[1].endsWith('matches.mjs')) {
  const M = +(args[0] ?? 24) || 24, n = +(args[1] ?? 5) || 5, skill = opt('skill')?.split(',').map(Number);
  const levels = Array.from({ length: n }, (_, i) => (skill ? (i ? skill[1] : skill[0]) : LEVELS[i])), t0 = performance.now();
  const R = Array.from({ length: M }, (_, i) => play(i + 1, n, levels)), min = T.ROUND.seconds / 60;
  const sorted = R.map((r) => [...r.score].sort((a, b) => b - a)), re = R.flatMap((r) => r.log.reigns), ev = (k) => avg(R.map((r) => r.log.events[k] ?? 0));
  const f = (v, d = 1) => v.toFixed(d);
  console.log(`${n} people, ${R[0].W.worms.length} worm(s), radius ${R[0].W.arena.radius}, ${M} matches, ${f((performance.now() - t0) / M, 0)} ms each`);
  console.log(`  saddle   first rider ${f(q(R.map((r) => r.log.first), 0.5))} s | reign median ${f(q(re, 0.5))} s, p90 ${f(q(re, 0.9))} s | riders per match ${f(ev('sit'))} | empty ${f((100 * avg(R.map((r) => r.W.empty / r.W.worms.length))) / T.ROUND.seconds, 0)}% | everybody rode in ${f(100 * avg(R.map((r) => +r.W.people.every((p) => p.n.rides))), 0)}%`);
  console.log(`  contact  per person and minute ${f(avg(R.map((r) => r.log.touch)) / n / min)} | longest time without any, median over matches ${f(q(R.map((r) => r.log.gap / 1000), 0.5))} s | waiting (belly, air) ${f((100 * avg(R.map((r) => avg(r.W.people.map((p) => p.n.wait))))) / T.ROUND.seconds, 0)}% | on foot ${f((100 * avg(R.map((r) => r.log.foot))) / n / T.ROUND.seconds / T.TICK, 0)}%, of that far from every head ${f((100 * avg(R.map((r) => r.log.far))) / avg(R.map((r) => r.log.foot)), 0)}%`);
  const st = [0, 1, 2, 3, 4, 5].map((k) => f((100 * avg(R.map((r) => r.log.st[k]))) / n / T.ROUND.seconds / T.TICK, 0)), src = {};
  for (const r of R) for (const p of r.W.people) for (const [k, v] of Object.entries(p.from)) src[k] = (src[k] ?? 0) + v;
  const all = sum(Object.values(src));
  console.log(`  time     sand ${st[0]}% air ${st[1]}% rope ${st[2]}% back ${st[3]}% saddle ${st[4]}% belly ${st[5]}% | per person: thrown ${f(avg(R.map((r) => avg(r.W.people.map((p) => p.n.thrown)))))} eaten ${f(ev('eat') / n)} rides ${f(ev('sit') / n)} | bites that catch ${f((100 * ev('eat')) / Math.max(0.01, ev('roar')), 0)}%`);
  console.log(`  points   ${Object.entries(src).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + f((100 * v) / all, 0) + '%').join(' | ')}`);
  console.log(`  events   ${['eat', 'dodge', 'crash', 'tantrum', 'dethrone', 'buck', 'roar', 'hook', 'kick', 'sink'].map((k) => k + ' ' + f(ev(k))).join(' | ')}`);
  console.log(`  score    1st ${f(avg(sorted.map((s) => s[0])), 0)} 2nd ${f(avg(sorted.map((s) => s[1])), 0)} last ${f(avg(sorted.map((s) => s.at(-1))), 0)} | 2nd/1st ${f(100 * avg(sorted.map((s) => s[1] / s[0])), 0)}% | lead changes ${f(avg(R.map((r) => r.log.lead)))} | leader 40 s before the end loses in ${f(100 * avg(R.map((r) => +(r.score.indexOf(Math.max(...r.score)) !== r.log.at40))), 0)}%`);
  console.log(`  skill    wins by bot ${levels.map((l, i) => l + ': ' + f(100 * avg(R.map((r) => +(r.score.indexOf(Math.max(...r.score)) === i))), 0) + '%').join('  ')} | mean score ${levels.map((l, i) => f(avg(R.map((r) => r.score[i])), 0)).join(' ')}`);
}
