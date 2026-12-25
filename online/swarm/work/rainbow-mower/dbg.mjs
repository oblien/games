import { openGarden } from '/home/games/online/games/rainbow-mower/test/garden.table.mjs';
import { stepWorld } from '/home/games/online/games/rainbow-mower/src/sim/world.js';
const w = openGarden(1);
for (let k = 0; k < 120; k++) { stepWorld(w, 1/30); const m = w.mowers[0]; if (k % 10 === 0) console.log(w.t.toFixed(2), m.x.toFixed(2), m.z.toFixed(2), m.yaw.toFixed(2), 'v', m.v.toFixed(2), JSON.stringify(m.stick), 'g', m.ground, m.width, m.pack.length, JSON.stringify({ ...m.brain.crew, path: m.brain.crew?.path?.length })); }
