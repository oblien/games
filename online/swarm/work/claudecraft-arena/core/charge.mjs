import { fight, match, named, press, run, tick } from '/home/games/online/games/claudecraft-arena/test/helpers/duel.mjs';
for (const cls of ['warrior', 'paladin']) for (const d of [5, 8, 11, 13]) for (const side of [0, 1]) {
  const g = fight(match([[cls], ['mage']]), [[-6, 0, 0], [-6, d, Math.PI]]);
  press(g, 0, 'dash', { target: 1, x: 0, z: 1 });
  run(g, 0.8, (s) => (s === 1 ? { x: side, z: 0, yaw: null, strike: false } : undefined));
  console.log(cls, d + ' m', side ? 'strafing' : 'still', named(g, 'cc').map((e) => e.kind).join() || 'MISSED', 'gap', Math.hypot(g.S.slots[0].body.x - g.S.slots[1].body.x, g.S.slots[0].body.z - g.S.slots[1].body.z).toFixed(1));
}
