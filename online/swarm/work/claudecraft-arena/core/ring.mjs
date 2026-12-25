import { match, play } from '/home/games/online/games/claudecraft-arena/test/helpers/duel.mjs';
for (const [i, cfg] of [[1, { ffa: true, n: 5 }], [2, { ffa: true, n: 6 }], [3, { ffa: false, n: 4 }], [4, { ffa: true, n: 2 }], [5, { ffa: true, n: 8 }], [6, { ffa: false, n: 6 }], [7, { ffa: true, n: 6 }]]) {
  const classes = ['warrior', 'mage', 'rogue', 'shaman', 'paladin'];
  const crew = Array.from({ length: cfg.n }, (_, k) => classes[(k + i) % 5]);
  const teams = [crew.filter((_, k) => k % 2 === 0), crew.filter((_, k) => k % 2)];
  const g = match(teams, { mode: 'ring', ffa: cfg.ffa, seed: i * 77, arena: i % 2 ? 'tusk' : 'lion' });
  let contested = 0, held = 0, steps = 0;
  const s = play(g, { every: ({ S }) => { if (S.m.phase === 'fight') { steps++; if (S.m.ring.contested) contested++; if (S.m.ring.held != null) held++; } } });
  const c = {}; for (const e of g.events) c[e.name] = (c[e.name] ?? 0) + 1;
  console.log(JSON.stringify(cfg), 'secs', s.toFixed(0), 'points', g.S.m.points.join(' '), 'winner', g.S.m.winner, 'goal', g.S.m.goal, 'contested', (contested / steps * 100).toFixed(0) + '%', 'held', (held / steps * 100).toFixed(0) + '%', 'falls', c.fall, 'crown', c.crown, 'dethroned', g.events.filter((e) => e.name === 'crown' && e.from != null).length, 'phase', g.S.m.phase);
}
