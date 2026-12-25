import { createSim } from '/home/games/online/games/claudecraft-arena/src/sim/index.js';
import { packEvent } from '/home/games/online/games/claudecraft-arena/src/protocol.js';
const log = [];
let now = 1000;
const sim = createSim({ emit: (n, f) => { packEvent(n, f); log.push([((now-1000)/1000).toFixed(2), n, JSON.stringify(f)]); } });
const S = {};
sim.start(S, { mode: 'arena', arena: 'tusk', size: 2, seed: 7, crew: ['warrior', 'mage', 'paladin', 'rogue'].map((cls, i) => ({ seat: 's' + i, isBot: true, cls, team: i % 2 })) }, now);
for (let i = 0; i < 30 * 200; i++) {
  now += 1000 / 30;
  const r = sim.step(S, () => undefined, 1 / 30, now);
  if (r) { console.log('over at', (now-1000)/1000); break; }
}
console.log(log.slice(0, 40).map((l) => l.join(' ')).join('\n'), '\n', log.length, S.m);
