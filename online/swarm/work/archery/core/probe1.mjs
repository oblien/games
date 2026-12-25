import { field, run, shot } from '/home/games/online/games/archery/test/helpers.mjs';
import { sight } from '/home/games/online/games/archery/src/sim/collide.js';
const still = { mx: 0, mz: 0, yaw: 0, pitch: 0 };
{
  const w = field([['hawk', 0, 12, 16.5], ['fox', 1, 30, 16.5], ['fox', 0, 12, 24]]);
  console.log('sight 12,16.5 -> 12,24', sight(w.map, 0, 12, 1.5, 16.5, 12, 1.2, 24));
}
{
  const w = field([['hawk', 0, 20, 16.5], ['fox', 1, 32, 16.5]]), [a, b] = w.archers;
  run(w, 0.5, () => still);
  shot(w, a, b, 1, 300, { k: 'ult' });
  for (let i = 0; i < 12; i++) {
    run(w, 0.25, () => still);
    console.log(w.movers.map((m) => [m.k, m.x.toFixed(1), m.z.toFixed(1), 'foe', m.foe, 'draw', m.draw?.toFixed(2), 'act', m.body?.act, 'next', (m.next - w.time | 0), 'shootAt', (m.shootAt - w.time | 0)].join(' ')).join(' | '), 'shots', w.events.filter((e) => e[0] === 'shot').length);
  }
}
