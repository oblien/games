// CPU share: brains against everything else. node prof.mjs [seed] [ms]
import { bind, startMatch, step } from '/home/games/online/games/katun-3d/src/sim/sim.js';
import { newMatch } from '/home/games/online/games/katun-3d/src/sim/state.js';
const seed = +(process.argv[2] ?? 5), until = +(process.argv[3] ?? 380000);
const m = newMatch({ seed, rng: seed, houses: 3 }), g = bind(m, { time: 1000 });
startMatch(g, { people: [], size: 2, level: 'neighbour', opts: { length: 'year' } });
let t = 1000; const c0 = process.cpuUsage(), per = {};
let n = 0;
while (t < until && !g.over) {
  t += 1000 / 30; n++;
  const k = m.kind + m.season, a = process.cpuUsage();
  step(g, 1 / 30, t);
  const d = process.cpuUsage(a); (per[k] ??= [0, 0]); per[k][0] += d.user + d.system; per[k][1]++;
}
const cu = process.cpuUsage(c0);
console.log('CPU per step ms', ((cu.user + cu.system) / 1000 / n).toFixed(3), Object.entries(per).map(([k, [a, b]]) => k + ' ' + (a / b / 1000).toFixed(2)).join(', '), 'banked', m.houseList.map((h) => h.banked));
