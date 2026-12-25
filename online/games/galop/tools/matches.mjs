// Balance: many bot matches in a few seconds, no browser. Bots react late and make mistakes like people of different skill.
// nice -n 15 node tools/matches.mjs [riders=6,8] [matches=20] [tuning as JSON, e.g. '{"HOLD":{"sprint":20}}']
import * as TUNE from '../src/tune.js';
import { HORSES } from '../src/data/horses.js';
import { createRng } from '../../../shared/rng.js';

const [sizes = '6,8', count = '20', patch = '{}'] = process.argv.slice(2);
for (const [group, values] of Object.entries(JSON.parse(patch))) for (const [k, v] of Object.entries(values)) TUNE[group][k] = /=>/.test(v) ? (0, eval)(v) : v;
const { makeRide, stepRide, roadOf, ridersOf, command } = await import('../src/sim/ride.js');
const { makeBrain, think, record } = await import('../src/sim/bots.js');
const { DOWN, WOLFLING } = await import('../src/sim/rider.js');

const med = (a, q = 0.5) => (a.length ? [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))] : NaN);
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const pct = (a, b) => ((100 * a) / Math.max(1, b)).toFixed(0) + '%';

export function playRide(seed, look, players, nr = 0, twist = 0) {
  const r = makeRide({ seed, look, twist, nr, riders: players.map((p) => ({ i: p.i, horse: p.horse })) });
  const track = roadOf(r);
  const brains = new Map(players.map((p) => [p.i, Object.assign(makeBrain(p.i, seed, p.skill), { track })]));
  const log = [];
  const watch = Object.fromEntries(players.map((p) => [p.i, { last: 0, lulls: [], danger: 0, ticks: 0, down: 0, hold: 0 }]));
  const spread = [];
  for (let k = 0; k < 30 * 400 && r.phase !== 'over'; k++) {
    record(r);
    for (const a of r.animals) {
      const c = think(brains.get(a.i), a, r, track);
      a.push = c.push;
      if (c.steer) command(r, a, c.steer < 0 ? 'left' : 'right');
      if (c.jump) command(r, a, 'jump');
      if (c.use) command(r, a, 'use');
    }
    stepRide(r);
    for (const e of r.events) {
      log.push(e);
      if (['pass', 'shove', 'clash', 'bite', 'taken', 'ole', 'bush', 'lasso', 'stuck', 'scare'].includes(e.k))
        for (const i of [e.a, e.b]) if (watch[i]) (watch[i].lulls.push(r.t - watch[i].last), (watch[i].last = r.t));
      if (e.k === 'phase' && e.eaten) {
        const d = ridersOf(r).map((a) => a.d);
        if (d.length > 1) spread.push(Math.max(...d) - Math.min(...d));
      }
    }
    r.events.length = 0;
    if (r.t < 0) continue;
    const holders = r.animals.filter((a) => a.hold >= 0);
    for (const a of r.animals) {
      const w = watch[a.i];
      w.ticks++;
      if (a.form === DOWN) w.down++;
      if (a.hold >= 0) w.hold++;
      else if (a.form !== WOLFLING && holders.some((h) => h.d - a.d < 4 && h.d - a.d > -10)) w.danger++;
    }
  }
  return { r, log, watch, spread, seconds: r.t };
}

if (process.argv[1].endsWith('matches.mjs'))
  for (const n of sizes.split(',').map(Number)) {
    const S = { ride: [], pass: [], first: [], never: 0, strings: 0, same: 0, late: 0, lull: [], danger: [], hold: [], down: [], per: [], shoves: 0, bites: 0, miss: 0, change: [], flip: 0, top: 0, topHalf: 0, rho: [], rhoRide: [], rhoWolf: [], lastWin: 0, lasts: 0, spread: [], hits: 0, jumps: 0, bush: 0, first1: [], lastLen: [], winPts: [], zero: 0, seats: 0 };
    const M = Number(count);
    for (let m = 0; m < M; m++) {
      const rng = createRng(1000 * n + m);
      const players = Array.from({ length: n }, (_, i) => ({ i, horse: rng.int(0, HORSES.length - 1), skill: rng() }));
      const total = Object.fromEntries(players.map((p) => [p.i, 0]));
      let leader = -1, changes = 0, before = -1;
      for (let nr = 0; nr < 3; nr++) {
        const { r, log, watch, spread, seconds } = playRide(m * 31 + nr * 7 + n, nr, players, nr);
        S.ride.push(seconds);
        S.spread.push(...spread);
        let start = 0, passes = [], got = 0;
        const strings = {};
        const flush = (t) => {
          for (const s of Object.values(strings)) {
            S.strings++;
            S.pass.push(s.n);
            if (!s.n) S.never++;
            else S.first.push(s.first);
            if (s.last > t - 3) S.late++;
            if (s.by === s.start) S.same++;
          }
          for (const k in strings) delete strings[k];
        };
        let eaten = 0;
        for (const e of log) {
          if (e.k === 'phase' && e.name === 'tag') e.to.forEach((by, k) => (strings[k] = { n: 0, start: by, by, at: e.t, last: -1 }));
          if (e.k === 'pass') {
            const s = strings[e.n];
            s.n++;
            s.by = e.b;
            s.first ??= e.t - s.at;
            s.last = e.t;
          }
          if (e.k === 'phase' && e.eaten) flush(e.t);
          if (e.k === 'taken' && !eaten++) S.first1.push(e.t + 3);
          if (e.k === 'shove') S.shoves++;
          if (e.k === 'bite') S.bites++;
          if (e.k === 'ole') S.miss++;
          if (e.k === 'hit' || e.k === 'splash') S.hits++;
          if (e.k === 'jump') S.jumps++;
          if (e.k === 'bush') S.bush++;
          if (e.k === 'phase' && e.name === 'last') S.lasts++, (start = e.t);
          if (e.k === 'phase' && e.name === 'over') (S.lastWin += e.who >= 0), S.lastLen.push(e.t - start);
        }
        const skillRank = [...players].sort((a, b) => b.skill - a.skill), lived = [...r.order].reverse().concat(players.map((p) => p.i).filter((i) => !r.order.includes(i)));
        S.rhoRide.push(1 - (6 * players.reduce((s, p) => s + (skillRank.indexOf(p) - lived.indexOf(p.i)) ** 2, 0)) / (n * (n * n - 1)));
        for (const p of players) {
          const w = watch[p.i], minutes = w.ticks / 1800;
          S.lull.push(...w.lulls);
          S.danger.push(w.danger / w.ticks);
          S.hold.push(w.hold / w.ticks);
          S.down.push(w.down / 30);
          S.per.push(w.lulls.length / minutes);
          total[p.i] += r.points[p.i] * (nr === 2 ? 2 : 1);
        }
        const now = players.map((p) => p.i).sort((a, b) => total[b] - total[a])[0];
        if (leader >= 0 && now !== leader) changes++;
        leader = now;
        if (nr === 1) before = now;
      }
      S.change.push(changes);
      if (before !== leader) S.flip++;
      const by = [...players].sort((a, b) => b.skill - a.skill), rank = [...players].sort((a, b) => total[b.i] - total[a.i]);
      if (rank[0] === by[0]) S.top++;
      if (by.indexOf(rank[0]) < n / 2) S.topHalf++;
      S.winPts.push(total[rank[0].i]);
      for (const p of players) (S.seats++, total[p.i] === 0 && S.zero++);
      const d2 = players.reduce((s, p) => s + (by.indexOf(p) - rank.indexOf(p)) ** 2, 0);
      S.rho.push(1 - (6 * d2) / (n * (n * n - 1)));
    }
    const rides = 3 * M;
    console.log(`\n${n} riders, ${M} matches, ${rides} rides`);
    console.log(`  ride ${avg(S.ride).toFixed(0)} s (${Math.min(...S.ride).toFixed(0)}-${Math.max(...S.ride).toFixed(0)}), first friend taken at ${med(S.first1).toFixed(0)} s, last ride ${avg(S.lastLen).toFixed(1)} s, rider gets home ${pct(S.lastWin, S.lasts)}`);
    console.log(`  passes per string ${avg(S.pass).toFixed(1)} (p10 ${med(S.pass, 0.1)}, p90 ${med(S.pass, 0.9)}), first after ${med(S.first).toFixed(1)} s, never passed ${pct(S.never, S.strings)}, changed hands in last 3 s ${pct(S.late, S.strings)}, first holder eaten ${pct(S.same, S.strings)}`);
    console.log(`  per ride: shoves ${(S.shoves / rides).toFixed(1)}, bushes ${(S.bush / rides).toFixed(1)}, bites ${(S.bites / rides).toFixed(1)}, oles ${(S.miss / rides).toFixed(1)}, crashes ${(S.hits / rides).toFixed(1)}, jumps ${(S.jumps / rides).toFixed(1)}`);
    console.log(`  per player: ${avg(S.per).toFixed(1)} contacts with others per minute, quiet spells median ${med(S.lull).toFixed(1)} s, p90 ${med(S.lull, 0.9).toFixed(1)} s, longest ${Math.max(...S.lull).toFixed(0)} s, in danger ${pct(avg(S.danger), 1)}, holding ${pct(avg(S.hold), 1)}, without control ${avg(S.down).toFixed(1)} s per ride`);
    console.log(`  pack length at the howl median ${med(S.spread).toFixed(0)} m, p90 ${med(S.spread, 0.9).toFixed(0)} m`);
    console.log(`  match: leader changes ${avg(S.change).toFixed(2)} of 2, overtaken in the last ride ${pct(S.flip, M)}, best player wins ${pct(S.top, M)} (luck would be ${pct(1, n)}), winner from the better half ${pct(S.topHalf, M)}, skill and rank correlate ${avg(S.rho).toFixed(2)} (per ride, skill and survival ${avg(S.rhoRide).toFixed(2)}), winner ${avg(S.winPts).toFixed(0)} points, players with 0 points ${pct(S.zero, S.seats)}`);
  }
