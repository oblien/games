import { getDeck as A } from '/tmp/claude-0/s/473610495019/scratchpad/work/nightfall/orig/src/sim/deck.js';
import { getDeck as B } from '/home/games/online/games/nightfall/src/sim/deck.js';
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
let bad = 0, n = 0, worst = 0, ta = 0, tb = 0, sum = [0, 0];
for (const id of ['reef', 'trench']) for (const wet of [[], ['west'], ['east'], id === 'reef' ? ['north', 'east'] : ['south', 'west']]) for (const shut of [[], [3, 8]]) {
  const a = A(id).plan(wet, shut), b = B(id).plan(wet, shut), pts = [];
  while (pts.length < 40) { const x = rnd() * 62, y = rnd() * 46; if (a.clear(x, y) !== b.clear(x, y)) bad++; if (a.clear(x, y)) pts.push([x, y]); }
  for (const p of pts) for (const q of pts.slice(0, 10)) {
    n++;
    if (a.walkable(...p, ...q) !== b.walkable(...p, ...q)) bad++;
    if (a.sight(...p, ...q) !== b.sight(...p, ...q)) bad++;
    const u = a.slide(...p, p[0] + 1, p[1] - 0.6), v = b.slide(...p, p[0] + 1, p[1] - 0.6); if (Math.hypot(u.x - v.x, u.y - v.y) > 1e-9) bad++;
    let t = performance.now(); const da = a.distance(...p, ...q); ta += performance.now() - t; t = performance.now(); const db = b.distance(...p, ...q); tb += performance.now() - t;
    if (isFinite(da) !== isFinite(db)) bad++; else if (isFinite(da)) { worst = Math.max(worst, db / Math.max(1, da)); sum[0] += da; sum[1] += db; }
  }
}
console.log({ n, bad, worst: worst.toFixed(3), mean: (sum[1] / sum[0]).toFixed(4), old: ta.toFixed(0), new: tb.toFixed(0) });
