import { bind, startMatch, step } from '/home/games/online/games/katun-3d/src/sim/sim.js'; import { newMatch } from '/home/games/online/games/katun-3d/src/sim/state.js'; import { packSnapshot } from '/home/games/online/games/katun-3d/src/protocol.js';
const events = {}; const m = newMatch({ seed: 5, houses: 3 }); const g = bind(m, { emit: (n) => (events[n] = (events[n] ?? 0) + 1) });
startMatch(g, { people: [{ seat: 'a', name: 'Nina', house: 0, v: 2 }], size: 2, level: 'neighbour', opts: { length: 'year' } });
const t0 = performance.now(); let t = 0, n = 0, max = 0; const log = [];
while (!g.over && n < 30 * 600) { t += 1000 / 30; n++; const s = m.seg; step(g, 1 / 30, t); if (m.seg !== s) log.push((t / 1000).toFixed(0) + ' ' + m.kind + (m.kind === 'season' ? m.season : '')); if (n % 30 === 0) max = Math.max(max, packSnapshot(m).length); }
console.log(log.join(' | ')); console.log('steps', n, ((performance.now() - t0) / n).toFixed(3), 'ms/step', 'snapshot max', max, events, m.houseList.map((h) => h.banked), 'bodies ok', m.bodies.every((b) => Number.isFinite(b.x) && Math.abs(b.x) < 35));
