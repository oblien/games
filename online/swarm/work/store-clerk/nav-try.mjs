import { createSim, loadMap, makeClerk } from '/home/games/online/games/store-clerk/src/sim/state.js';
import { MAP_IDS } from '/home/games/online/games/store-clerk/src/data/maps.js';
import { steer, refreshNav, travel, navOf } from '/home/games/online/games/store-clerk/src/life/nav.js';
import { walk } from '/home/games/online/games/store-clerk/src/sim/body.js';
import { solidsNow } from '/home/games/online/games/store-clerk/src/sim/layout.js';
for (const id of MAP_IDS) {
  const S = createSim(3); loadMap(S, id);
  const L = S.layout, spots = [...L.racks.flatMap((r) => r.stands.slice(0, 3)), ...L.tills.map((t) => t.clerk), ...L.doors.map((d) => d.out), ...L.spawns];
  let worst = 0, sum = 0, n = 0, fail = 0, ms = 0, ratio = 0;
  const b = { ...L.spawns[0], id: 1, vx: 0, vz: 0, yaw: 0, y: 0 };
  S.t = 1000; const mem = {};
  const solids = solidsNow(L, S);
  for (let k = 0; k < 200; k++) {
    const goal = S.rng.pick(spots), from = { x: b.x, z: b.z }; let t = 0;
    const way = travel(S, b, goal);
    for (; t < 30; t += 1 / 30) {
      S.t += 1000 / 30; const a = performance.now(); refreshNav(S);
      const go = steer(S, b, goal, mem); ms += performance.now() - a; n++;
      if (go.there) break;
      walk(b, go.x, go.z, 1 / 30, { speed: 4.6, solids, r: 0.32 });
    }
    if (t >= 30) { fail++; console.log(id, 'fail', from, goal, b.x.toFixed(2), b.z.toFixed(2)); Object.assign(b, L.spawns[0]); }
    worst = Math.max(worst, t); sum += t; ratio += t / Math.max(0.4, way / 4.6);
  }
  console.log(id.padEnd(14), 'fail', fail, 'avg', (sum / 200).toFixed(2), 'worst', worst.toFixed(1), 'ratio', (ratio / 200).toFixed(2), 'us/step', ((ms / n) * 1000).toFixed(1));
}
