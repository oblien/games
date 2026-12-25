import { fight, match, press, run, named } from '/home/games/online/games/claudecraft-arena/test/helpers/duel.mjs';
const loop = (g, n) => { const t0 = g.clock.now; g.events.length = 0; for (let i = 0; i < n; i++) { press(g, 0, 'dash', { x: i % 40 < 20 ? 1 : -1 }); run(g, 0.034); g.S.slots.forEach((u) => (u.hp = u.hpMax)); } return named(g, 'use').filter((e) => e.by === 0).map((e) => ((e.at - t0) / 1000).toFixed(1)).join(' '); };
for (const [boons, cls] of [[[], 'warrior'], [['doubledash'], 'warrior'], [['doubledash'], 'rogue']]) {
  const g = fight(match([[cls], ['mage']], { boons: [[boons], [[]]] }), [[0, 0, 0], [0, 25]]);
  console.log(cls, boons.join(), 'dashes at', loop(g, 1000));
}
for (const boons of [[], ['doubledash']]) {
  const g = fight(match([['warrior'], ['mage']], { boons: [[boons], [[]]] }), [[0, 0, 0], [0, 25]]);
  g.S.slots[0].hype = 100; press(g, 0, 'ult'); run(g, 0.8);
  console.log('frenzy', boons.join(), loop(g, 200));
}
