import { fight, match, tick, run } from '/home/games/online/games/claudecraft-arena/test/helpers/duel.mjs';
const g = fight(match([['paladin'], ['paladin']]), [[0, 0], [2, 0]]);
let last = '';
for (let i = 0; i < 30 * 140 && g.S.m.phase === 'fight'; i++) { tick(g); const t = (g.S.now - g.S.m.startsAt) / 1000; if (i % 150 === 0 || t > 118) { const line = [t.toFixed(0), g.S.fire.toFixed(1), ...g.S.slots.map((u) => Math.round(u.hp))].join(' '); if (line !== last && (i % 150 === 0 || i % 15 === 0)) console.log((last = line)); } }
console.log(g.S.m.phase, g.S.lasted, g.S.m.score);
const h = fight(match([['warrior'], ['mage']]), [[0, 33], [0, 0]]);
h.S.m.startsAt -= 74000;
for (let i = 0; i < 8; i++) { run(h, 0.5); console.log(i, h.S.fire.toFixed(1), h.S.slots[0].body.z.toFixed(1), Math.round(h.S.slots[0].hp), h.S.m.phase); }
