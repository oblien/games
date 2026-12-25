import { buildBody } from '/home/games/online/games/nightfall/src/actors/body.js';
import { GEAR, gear } from '/home/games/online/games/nightfall/src/actors/gear.js';
for (const d of [0, 1, 2]) { const g = buildBody(d); console.log(d, g.triangles, 'tris', g.position.length / 3, 'verts'); }
for (const n of GEAR.slice(1)) { const row = [0, 1, 2].map((d) => { const g = gear(n, d); for (const k of ['position', 'normal', 'hull']) if (g[k].some((v) => !Number.isFinite(v))) console.log('NaN', n, d, k); return g.triangles + '/' + g.position.length / 3; }); console.log(n.padEnd(9), row.join('  ')); }
