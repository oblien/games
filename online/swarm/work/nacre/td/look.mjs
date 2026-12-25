import { SIZES } from '/home/games/online/games/nacre/src/tune.js';
import { createReef } from '/home/games/online/games/nacre/src/sim/reef.js';
import { createLayout } from '/home/games/online/games/nacre/src/sim/layout.js';
for (const [name, size] of Object.entries(SIZES)) for (const seed of [3, 5, 8, 11, 14, 17, 21, 26]) {
  const t0 = performance.now(), reef = createReef(seed, size), t1 = performance.now(), L = createLayout(reef, size), t2 = performance.now();
  const near = L.nests.map((n) => L.clams.map((c) => Math.hypot(c.x - n.x, c.y - n.y, c.z - n.z)).sort((a, b) => a - b).slice(0, 3).reduce((a, b) => a + b, 0) / 3);
  // speed of the distance field
  let s = 0; const t3 = performance.now(); for (let i = 0; i < 20000; i++) s += reef.dist(Math.sin(i) * size.R * 0.9, 1 + (i % 30) / 10, Math.cos(i * 1.3) * size.R * 0.9); const us = (performance.now() - t3) / 20;
  // how much of the water is solid, and how much is cover
  let solid = 0, cover = 0, n = 0; for (let i = 0; i < 3000; i++) { const a = i * 2.399, d = Math.sqrt((i + 0.5) / 3000) * size.R, x = Math.cos(a) * d, z = Math.sin(a) * d, y = reef.ground(x, z) + 0.15 + ((i * 7) % 10) / 10 * 1.6; const e = reef.dist(x, y, z); if (e < 0.06) solid++; else { n++; if (reef.shelter(x, y, z) >= 0.75) cover++; } }
  console.log(name, seed, 'rocks', reef.rocks.length, 'layout ms', (t2 - t1).toFixed(0), 'nests', L.nests.map((n) => n.y.toFixed(1)).join(' '), 'giant y', L.giant.y.toFixed(2), 'clams', L.clams.length, 'holes', L.holes.length, 'covers', L.covers.length,
    'near', near.map((v) => v.toFixed(1)).join(' '), 'dist us', us.toFixed(2), 'solid %', (solid / 30).toFixed(0), 'cover %', (cover / n * 100).toFixed(0));
}
