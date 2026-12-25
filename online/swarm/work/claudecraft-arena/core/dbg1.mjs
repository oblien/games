import { fight, match, named, press, run, tick } from '/home/games/online/games/claudecraft-arena/test/helpers/duel.mjs';
for (const cls of ['warrior', 'mage', 'rogue', 'shaman', 'paladin']) {
  const g = fight(match([[cls], ['mage', 'mage']]), [[0, 0, 0], [20, 20], [0, 2]]);
  g.sim.rules.hurt(g.S, 0, 2, 99999, 'combo');
  run(g, 2);
  Object.assign(g.S.slots[2].body, { x: 0, z: 2 });
  const hype = g.S.slots[0].hype;
  const why = press(g, 0, 'smash', { yaw: 0 });
  run(g, 1.6);
  console.log(cls, why, 'hype', hype.toFixed(2), g.S.slots[0].hype.toFixed(2), 'z', g.S.slots[2].body.z.toFixed(2), named(g, 'punt').length, 'dizzy', g.S.slots[2].until.dizzy - g.clock.now);
}
{
  const g = fight(match([['shaman'], ['mage']], { arena: 'lion' }), [[0, 30], [0, 33]]);
  press(g, 0, 'smash');
  run(g, 0.8);
  console.log(g.events.filter((e) => !['round'].includes(e.name)).map((e) => JSON.stringify(e)).join('\n'));
  console.log(g.S.slots[1].body);
}
