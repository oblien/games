import { terrain, floor, river, path, road, deck, shards, beacons, nest } from '/home/games/online/games/mosslight/src/rules/island.js';
import { mainland, lanes } from '/home/games/online/games/mosslight/src/rules/county.js';
let far = 0, max = 0;
for (let a = 0; a < 360; a += 1) for (let r = 40; r < 72; r += 0.5) { const x = Math.sin(a/57.2958)*r, z = Math.cos(a/57.2958)*r; const h = terrain(x, z); if (h > -0.35 && r < 66) { far = Math.max(far, r); max = Math.max(max, Math.abs(x), Math.abs(z)); } }
console.log('home land above -0.35 reaches r', far, 'box', max.toFixed(1));
const ring = []; for (let r = 40; r <= 215; r += 5) { let lo = 99, hi = -99; for (let a = 0; a < 360; a += 3) { const h = terrain(Math.sin(a/57.3)*r, Math.cos(a/57.3)*r); lo = Math.min(lo, h); hi = Math.max(hi, h); } ring.push(r + ':' + lo.toFixed(1) + '..' + hi.toFixed(1)); }
console.log(ring.join('  '));
// error of a 0.7 m grid
let e = 0, worst = 0, n = 0; const s = 0.7, g = (x, z) => terrain(x, z);
for (let i = 0; i < 20000; i++) { const x = (Math.random() - .5) * 100, z = (Math.random() - .5) * 100; const i0 = Math.floor(x / s) * s, j0 = Math.floor(z / s) * s, u = (x - i0) / s, v = (z - j0) / s; const h = (g(i0, j0) * (1 - u) + g(i0 + s, j0) * u) * (1 - v) + (g(i0, j0 + s) * (1 - u) + g(i0 + s, j0 + s) * u) * v; const d = Math.abs(h - g(x, z)); if (g(x,z) > .1) { e += d; n++; worst = Math.max(worst, d); } }
console.log('grid 0.7 mean', (e / n).toFixed(3), 'worst', worst.toFixed(3));
let t = performance.now(); for (let i = 0; i < 83521; i++) mainland((i % 289) * 1.4167 - 204, Math.floor(i / 289) * 1.4167 - 204); console.log('mainland 289^2', (performance.now() - t).toFixed(0));
console.log('mainland at 85,85..', mainland(100, 38).toFixed(2), terrain(101, 38).toFixed(2), shards.length, beacons, nest);
console.log('sample y', terrain(28,-18).toFixed(2), terrain(-2,13).toFixed(2), terrain(-2,14.5).toFixed(2));
