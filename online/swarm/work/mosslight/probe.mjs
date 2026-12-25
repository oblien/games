import { bare } from '/home/games/online/games/mosslight/test/harness.mjs';
import { footing, empty, terrain, floor, blocked } from '/home/games/online/games/mosslight/src/rules/island.js';
import { FOUNTAINS, CARTS, SITES } from '/home/games/online/games/mosslight/src/core/sites.js';
import { route, gates, radius } from '/home/games/online/games/mosslight/src/rules/county.js';
const w = empty();
const t0 = performance.now();
const b = bare({ locals: 6 });
b.act('ring', { event: 'hotduck' });
b.run(200, () => b.fest.phase === 'free');
console.log('ms', performance.now() - t0, b.last, b.state.now);
console.log('fountains', FOUNTAINS.map((f) => footing(w, f.x, f.z, 60).toFixed(2)));
let rows = '';
for (let z = -8; z <= 20; z += 2) { rows += String(z).padStart(4) + ' '; for (let x = -24; x <= 40; x += 2) { const h = footing(w, x, z, 60); rows += blocked(x, z, h + 0.1, 0.2, null, w) ? '  ##' : h < -0.3 ? '  ~~' : h.toFixed(1).padStart(4); } rows += '\n'; }
console.log(rows);
console.log('sunspire below', [0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = k * Math.PI / 4; return [9, 11, 13].map((r) => footing(w, 51 + Math.sin(a) * r, -7 - Math.cos(a) * r, 10).toFixed(1)).join('/'); }));
console.log('gates', gates.map((g) => [g.x.toFixed(1), g.z.toFixed(1), g.yaw.toFixed(2), floor(g.x, g.z).toFixed(1)].join()));
let len = 0; for (let i = 0; i < 2000; i++) { const a = route(i / 2000 * 2 * Math.PI), c = route((i + 1) / 2000 * 2 * Math.PI); len += Math.hypot(a.x - c.x, a.z - c.z); }
console.log('len', len);
