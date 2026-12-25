// Quick headless match: node play.mjs [seasonsOnly] [ms]
import { bind, startMatch, step } from '/home/games/online/games/katun-3d/src/sim/sim.js';
import { newMatch } from '/home/games/online/games/katun-3d/src/sim/state.js';
const seed = +(process.argv[2] ?? 5), until = +(process.argv[3] ?? 66000), houses = +(process.argv[4] ?? 3), mode = process.argv[5] ?? 'rivals', level = process.argv[6] ?? 'neighbour', map = process.argv[7] ?? 'kuci', length = process.argv[8] ?? 'year';
const m = newMatch({ seed, rng: seed, houses, mode, map }), ev = {}, g = bind(m, { time: 1000, emit: (n, d) => { const k = n + (d?.why ? ':' + d.why : d?.what ? ':' + d.what : ''); ev[k] = (ev[k] ?? 0) + 1; } });
startMatch(g, { people: [], size: mode === 'village' ? 3 : mode === 'thieves' ? 1 : 2, level, opts: { length, mode } });
let t = 1000, max = 0, cpu = 0; const jobs = {}, t0 = performance.now(), c0 = process.cpuUsage();
let last = '', stuckT = {}, frozen = [];
while (t < until && !g.over) {
  t += 1000 / 30;
  const a = performance.now();
  step(g, 1 / 30, t);
  const d = performance.now() - a; cpu += d; if (d > max) max = d;
  for (const b of m.bodies) { const k = (b.mind?.job?.id ?? '-'); jobs[k] = (jobs[k] ?? 0) + 1; }
  const seg = m.seg + ' ' + m.kind + ' ' + m.season;
  if (seg !== last) { console.log((t / 1000).toFixed(1), seg, 'banked', m.houseList.map((h) => h.banked + '+' + h.stake).join(' '), 'folds', [0, 1, 2].map((p) => m.animals.filter((x) => x.fold === p).length).join('/'), 'stack', m.homes.map((h) => h.stack).join('/'), 'larder', m.homes.map((h) => h.larder).join('/'), 'fire', m.homes.map((h) => h.fire + ':' + h.pile).join('/'), 'site', m.homes.map((h) => (h.site ? h.site.id + h.site.wood + '.' + h.site.stone + '.' + h.site.blows : '-') + h.built.length).join(' ')); last = seg; }
}
const cu = process.cpuUsage(c0); console.log('CPU per step ms', ((cu.user + cu.system) / 1000 / (t / 33.33)).toFixed(3));
console.log('steps', Math.round(t / 33.3), 'avg ms', (cpu / (t / 33.33)).toFixed(3), 'max', max.toFixed(1), 'wall', ((performance.now() - t0) / 1000).toFixed(1));
const sum = Object.values(jobs).reduce((a, b) => a + b, 0);
console.log('jobs %', Object.entries(jobs).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + ((n / sum) * 100).toFixed(1)).join(', '));
console.log('events', Object.entries(ev).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(', '));
console.log('animals', m.animals.map((a) => a.kind[0] + ':' + a.mode + ':' + a.fold).join(' '));
