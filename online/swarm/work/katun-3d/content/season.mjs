// What happens in one season, every few seconds: node season.mjs seed season [every] [level]
import { bind, startMatch, step } from '/home/games/online/games/katun-3d/src/sim/sim.js';
import { newMatch } from '/home/games/online/games/katun-3d/src/sim/state.js';
const seed = +(process.argv[2] ?? 5), want = +(process.argv[3] ?? 1), every = +(process.argv[4] ?? 5000), level = process.argv[5] ?? 'neighbour', houses = +(process.argv[6] ?? 3);
const m = newMatch({ seed, rng: seed * 7919, houses }), log = [];
let on = false;
const g = bind(m, { time: 1000, emit: (n, d) => { if (!on) return; if (['bank', 'collar', 'cheese', 'bear', 'wolf', 'caravan', 'take', 'born', 'washed', 'built', 'tug', 'moba', 'call'].includes(n)) log.push(n + JSON.stringify(d).replace(/"/g, '')); } });
startMatch(g, { people: [], size: 2, level, opts: { length: 'year' } });
let t = 1000, next = 0; const jobs = {};
while (!g.over) {
  t += 1000 / 30; step(g, 1 / 30, t);
  on = m.kind === 'season' && m.season === want;
  if (m.kind === 'count' && m.season === want) break;
  if (!on) continue;
  for (const b of m.bodies) { const k = b.id + ':' + (b.mind?.job?.id ?? '-'); jobs[k] = (jobs[k] ?? 0) + 1; }
  if (g.t >= next) {
    next += every;
    console.log('---', (g.t / 1000).toFixed(0) + 's', 'bank', m.houseList.map((h) => h.banked + '+' + h.stake).join(' '), 'homes', m.homes.map((h, p) => `h${h.house}${h.open ? 'o' : 'c'} f${m.animals.filter((a) => a.fold === p).length} st${h.stack} r${h.rack} v${h.vat} l${h.larder} F${h.fire} P${h.pile}${h.site ? ' ' + h.site.id + h.site.wood + h.site.stone + h.site.blows : ''}`).join(' | '), 'full', m.animals.filter((a) => a.full).length, 'high', m.animals.filter((a) => a.z < -15).length, 'loose', m.animals.filter((a) => a.fold < 0 && a.mode !== 'lost').length, 'items', Object.entries(m.items.reduce((o, i) => ((o[i.kind] = (o[i.kind] ?? 0) + 1), o), {})).join(' '));
    for (const b of m.bodies) console.log('   ', b.id, 'h' + b.house, m.homes[b.home] && b.home, 'v' + b.v, b.x.toFixed(1), b.z.toFixed(1), b.mode, b.load + b.n, '|', b.mind?.job?.id ?? '-', b.mind?.job?.key ?? '', (b.mind?.job?.s ?? 0).toFixed(2), 'age', b.mind?.job ? ((g.now - b.mind.job.since) / 1000).toFixed(1) : '');
    for (const l of log.splice(0)) console.log('       *', l);
  }
}
for (const l of log.splice(0)) console.log('       *', l);
console.log('end', m.houseList.map((h) => h.banked + '+' + h.stake).join(' '), 'folds', [0, 1, 2].map((p) => m.animals.filter((a) => a.fold === p).length));
const by = {}; for (const [k, n] of Object.entries(jobs)) { const [b, j] = k.split(':'); (by[b] ??= []).push([j, n]); }
for (const [b, l] of Object.entries(by)) console.log(b, l.sort((a, c) => c[1] - a[1]).map(([j, n]) => j + ' ' + (n / 30).toFixed(1)).join(', '));
