import { match, play } from '/home/games/online/games/claudecraft-arena/test/helpers/duel.mjs';
for (let i = 0; i < 4; i++) {
  const g = match([['warrior', 'mage', 'shaman'], ['paladin', 'rogue', 'shaman']], { seed: i + 3 });
  const t0 = performance.now(), c0 = process.cpuUsage();
  const s = play(g), c = process.cpuUsage(c0);
  console.log('seconds', s.toFixed(0), 'wall ms', (performance.now() - t0).toFixed(0), 'cpu ms', ((c.user + c.system) / 1000).toFixed(0), g.S.m.score.join('-'));
}
