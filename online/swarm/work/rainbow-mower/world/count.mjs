import { buildArena, ARENAS, GARDENS } from '/home/games/online/games/rainbow-mower/src/sim/arenas.js';
import { sceneryBatches, heroBatch } from '/home/games/online/games/rainbow-mower/src/view/scenery.js';
import { planScenery } from '/home/games/online/games/rainbow-mower/src/view/world/plan.js';
for (const id of Object.keys(ARENAS)) {
  const t = performance.now(), a = buildArena(id, 'xl'), t1 = performance.now(), p = planScenery(a), t2 = performance.now(), b = sceneryBatches(a), t3 = performance.now();
  console.log(id.padEnd(8), 'arena', (t1 - t).toFixed(0), 'plan', (t2 - t1).toFixed(0), 'batch', (t3 - t2).toFixed(0), 'ms', p.items.length, 'items', b.map((x) => x.triangles), 'hero', heroBatch(a).triangles);
}
