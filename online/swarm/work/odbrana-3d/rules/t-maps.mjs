import { loadMap, route, wet, dryUp } from './games/odbrana-3d/src/sim/maps.js';
import { dist } from './games/odbrana-3d/src/sim/math.js';
let worst = 1e9;
for (let m = 0; m < 48; m++) for (const n of [1, 2, 4]) {
  const f = loadMap({ mode: 'campaign', map: m, sizes: [n] }), p = f.flock;
  const r = Math.min(...f.roads.map((q) => dist(q.closest(p), p))), s = Math.min(...f.sites.map((q) => dist(q, p)));
  worst = Math.min(worst, r, s);
  if (r < 40 || s < 50) console.log('tight', m, n, r.toFixed(0), s.toFixed(0), p);
  if (n === 1 && f.sites.length < 10) console.log(m, 'sites', f.sites.length);
}
console.log('flock clearance worst', worst.toFixed(1));
// put() == at()
const f = loadMap({ mode: 'feud', map: 2, sizes: [4, 4] }), u = {}; let bad = 0;
for (const r of f.roads) { for (let i = 0; i < 4000; i++) { const d = (i * 7919 % 2600) - 100 + i / 97, a = r.at(d, 7.5); r.put(u, d, 7.5); if (a.x !== u.x || a.y !== u.y) bad++; } }
console.log('put differs', bad);
for (let map = 0; map < 6; map++) { const f = loadMap({ mode: 'feud', map, sizes: [4, 4] }); console.log(f.key, f.crossings?.map((c) => c.y), JSON.stringify(route(f, { x: 300, y: 700 }, { x: 1200, y: 100 }))); }
