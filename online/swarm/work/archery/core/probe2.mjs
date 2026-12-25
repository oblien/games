import { field, run, shot } from '/home/games/online/games/archery/test/helpers.mjs';
import { pushOut } from '/home/games/online/games/archery/src/sim/collide.js';
import { getMap } from '/home/games/online/games/archery/src/data/maps.js';
import { spawn } from '/home/games/online/games/archery/src/sim/world.js';
import { freeSpot } from '/home/games/online/games/archery/src/sim/abilities.js';
const still = { mx: 0, mz: 0, yaw: 0, pitch: 0 };
let bad = 0, n = 0;
for (const id of ['sunCourt', 'galleryKeep', 'aqueduct']) {
  const v = field([['hawk', 0, 0, 0]], { map: id }), h = v.archers[0];
  for (const s of getMap(id).spawns[0]) for (let k = 0; k < 16; k++) {
    spawn(v, h, s, { safe: 0 });
    run(v, 0.1, () => still);
    h.shotAt = -1e9;
    shot(v, h, { x: s.x + Math.cos(k * 0.393) * 9, y: 0, z: s.z + Math.sin(k * 0.393) * 9 }, k % 3, 300, { k: 'special' });
    run(v, 0.5, () => still);
    n++;
    const q = { x: h.x, y: h.y, z: h.z }, hit = pushOut(v.map, 0, q);
    if (hit) { bad++; if (bad < 6) console.log(id, k, 'at', h.x.toFixed(3), h.y.toFixed(3), h.z.toFixed(3), 'pushed', (q.x - h.x).toFixed(4), (q.z - h.z).toFixed(4), JSON.stringify(hit)); }
  }
}
console.log('bad', bad, 'of', n);
console.log(JSON.stringify(getMap('sunCourt').solids.slice(0, 3)));
{
  const w = field([['hawk', 0, 20, 16.5], ['fox', 1, 32, 16.5]]), [a, b] = w.archers;
  run(w, 0.5, () => still);
  shot(w, a, b, 1, 300, { k: 'ult' });
  for (let i = 0; i < 16; i++) {
    run(w, 0.25, () => still);
    console.log(w.movers.map((m) => [m.k, m.x.toFixed(1), m.z.toFixed(1), 'foe', m.foe, 'draw', m.draw?.toFixed(2), 'act', m.body?.act, 'shootAt', (m.shootAt - w.time | 0)].join(' ')).join(' | '), 'shots', w.events.filter((e) => e[0] === 'shot').length);
  }
}
