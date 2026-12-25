// Averages for one season over several seeds: node many.mjs <game folder> <season> <seeds> [houses] [level] [map]
const dir = process.argv[2], want = +process.argv[3], n = +process.argv[4], houses = +(process.argv[5] ?? 3), level = process.argv[6] ?? 'neighbour', map = process.argv[7] ?? 'kuci';
const { bind, startMatch, step } = await import(dir + '/src/sim/sim.js'), { newMatch } = await import(dir + '/src/sim/state.js');
const sum = {}, add = (k, v = 1) => (sum[k] = (sum[k] ?? 0) + v);
let switches = 0, seconds = 0; const jobs = {};
for (let i = 0; i < n; i++) {
  const seed = 101 + i; let on = false;
  const m = newMatch({ seed, rng: seed * 7919, houses, map }), g = bind(m, { time: 1000, emit: (k, d) => { if (!on) return; if (k === 'bank') { add('* ' + d.why, d.n); } else add(k + (d.what ? ':' + d.what : d.why ? ':' + d.why : k === 'put' ? ':' + d.k : k === 'spill' ? ':' + d.k + (d.n ? '' : ' put') : '')); } });
  startMatch(g, { people: [], size: 2, level, opts: { length: 'year' } });
  let t = 1000; const last = {}, full = [];
  while (!g.over) {
    t += 1000 / 30; step(g, 1 / 30, t); on = (m.kind === 'season' || m.kind === 'count') && m.season === want;
    if (m.kind === 'contest' && m.season === want) break;
    if (m.kind !== 'season' || !on) continue;
    for (const b of m.bodies) { const j = b.mind?.job, k = j ? j.id + j.key : '-'; jobs[j?.id ?? '-'] = (jobs[j?.id ?? '-'] ?? 0) + 1; seconds += 1 / 30; if (last[b.id] !== k) switches++; last[b.id] = k; }
    if (Math.abs(g.t % 10000) < 33) add('full@' + String(Math.floor(g.t / 1000)).padStart(2, '0'), m.animals.filter((a) => a.full).length), add('high@' + String(Math.floor(g.t / 1000)).padStart(2, '0'), m.animals.filter((a) => a.z < -18).length);
  }
  for (let p = 0; p < 3; p++) add('fold ' + p, m.animals.filter((a) => a.fold === p && a.mode !== 'lost').length); add('lost', m.animals.filter((a) => a.mode === 'lost').length);
  add('larder', m.homes.reduce((s, h) => s + h.larder, 0)); add('rack left', m.homes.reduce((s, h) => s + h.rack, 0)); add('vat left', m.homes.reduce((s, h) => s + h.vat, 0)); add('wheels lying', m.items.filter((x) => x.kind === 'wheel').length); add('stack', m.homes.reduce((s, h) => s + h.stack, 0)); add('built', m.homes.reduce((s, h) => s + h.built.length, 0));
  add('banked', m.houseList.reduce((s, h) => s + h.banked, 0));
}
console.log(dir.split('/').at(-3), 'season', want, 'seeds', n, 'job changes per minute', (switches / seconds * 60).toFixed(1));
console.log(Object.entries(sum).filter(([k]) => !['grab', 'throw', 'gate', 'call'].includes(k)).sort().map(([k, v]) => k + ' ' + (v / n).toFixed(1)).join(', '));
const all = Object.values(jobs).reduce((a, b) => a + b, 0); console.log('jobs', Object.entries(jobs).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (v / all * 100).toFixed(0) + '%').join(', '));
