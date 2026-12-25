import { CLOCK } from '/home/games/online/games/katun-3d/src/data/rules.js';
import { match, play, until } from '/home/games/online/games/katun-3d/test/content-helpers.mjs';
for (const houses of [3, 2]) for (const id of ['ring', 'stone', 'shear', 'cheese']) {
  const rows = [], pays = {};
  for (let seed = 1; seed <= 14; seed++) {
    const ev = {}; const g = match({ seed: seed * 7, houses, level: ['cousin', 'neighbour', 'champion'][seed % 3], emit: (n, d) => { const k = n + (d?.what ? ':' + d.what : d?.why ? ':' + d.why : ''); ev[k] = (ev[k] ?? 0) + 1; } });
    g.next(); g.m.plan = [{ kind: 'contest', season: 0, contest: id, ms: 16000 }]; play(g, 5000); for (const k of Object.keys(ev)) delete ev[k]; g.next();
    until(g, () => g.m.contest.phase === 'play', 3000);
    const c = g.m.contest, t0 = g.now; until(g, () => c.phase === 'end', 14000);
    rows.push({ s: ((g.now - t0) / 1000).toFixed(1), ev, d: id === 'stone' ? c.data.best.join('/') : id === 'shear' ? c.data.ewes.map((e) => e.wool).join('/') : id === 'ring' ? c.data.out.length : c.data.held.join('/') });
    pays[c.pay.join('-')] = (pays[c.pay.join('-')] ?? 0) + 1;
  }
  const sum = (k) => (rows.reduce((n, r) => n + (r.ev[k] ?? 0), 0) / rows.length).toFixed(1);
  console.log(id, houses, 'secs', rows.map((r) => r.s).join(' '), '| data', rows.map((r) => r.d).join(' '), '| shoves', sum('shove'), 'hits', sum('hit:shove'), 'ram', sum('hit:ram'), 'shouts', sum('shout'), 'take', sum('contest:take'), '| pays', JSON.stringify(pays));
}
