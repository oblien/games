// No two tiles may overlap, and every tile has to touch the one it was played on with the same number.
//   node tests/layout.mjs [first] [last]   (seeds; parts can run side by side)
import * as R from '../src/rules.js';
import { layout, bounds } from '../src/layout.js';
const [from = 0, to = 1200] = process.argv.slice(2).map(Number);
let bad = 0, checked = 0, widest = 0, highest = 0;
const rect = (p) => (p.r % 2 ? [p.x - 1, p.y - 0.5, p.x + 1, p.y + 0.5] : [p.x - 0.5, p.y - 1, p.x + 0.5, p.y + 1]);
const over = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1e-6 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1e-6;
const cell = (p, second) => { const s = second ? 1 : -1, [dx, dy] = [[0, 1], [-1, 0], [0, -1], [1, 0]][p.r]; return [p.x + dx * s * 0.5, p.y + dy * s * 0.5]; }; // middle of one half
const away = ([x, y], r) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - y, 0, y - r[3]));
const fail = (what, line, half) => { if (bad++ < 6) console.log('FAIL', what, 'half', half, JSON.stringify(line.map((x) => x[0] + x[1]))); };
for (let g = from; g < to; g++) {
  let seed = g * 7919 + 13;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const line = [], pool = R.shuffle(R.allTiles(), random), love = ['l', 'r'][g % 2], half = 5.5 + (g % 10) * 0.5;
  while (true) { // a line as long as possible; often with nearly everything on one arm
    const can = R.moves(pool, line);
    if (!can.length) break;
    const liked = can.filter((x) => x[1] === love), list = liked.length && g % 5 < 3 ? liked : can, [t, arm] = list[Math.floor(random() * list.length)];
    pool.splice(pool.indexOf(t), 1); line.push([t, arm, 0]);
    const L = layout(line, half), rects = L.tiles.map(rect);
    checked++;
    for (let i = 0; i < rects.length; i++) for (let j = 0; j < i; j++) if (over(rects[i], rects[j])) { fail(`tiles ${line[i][0]} and ${line[j][0]} overlap`, line, half); i = 99; break; }
    for (const [arm, e] of Object.entries(L.ends)) for (const p of [{ x: e.x, y: e.y, r: e.r }, { x: e.x2, y: e.y2, r: e.r2 }]) if (rects.some((r) => over(r, rect(p)))) fail(`the open place ${arm} lies on a tile`, line, half);
    const last = {}, n = {};
    line.forEach(([t, arm], i) => {
      const p = L.tiles[i];
      if (!i) { last.l = last.r = 0; n.l = R.lo(t); n.r = R.hi(t); return; }
      const q = L.tiles[last[arm]], qt = line[last[arm]][0], touch = R.lo(t) === n[arm] ? 0 : 1;
      const far = R.isDouble(t) ? 0.5 : away(cell(p, touch), rect(q)), near = R.isDouble(qt) ? 0.5 : away(R.isDouble(t) ? [p.x, p.y] : cell(p, touch), [...cell(q, R.lo(qt) === n[arm] && !(last[arm] === 0 && arm === 'r') ? 0 : 1).map((v) => v - 0.5), ...cell(q, R.lo(qt) === n[arm] && !(last[arm] === 0 && arm === 'r') ? 0 : 1).map((v) => v + 0.5)]);
      if (Math.abs(far - 0.5) > 1e-6 || Math.abs(near - 0.5) > 1e-6) fail(`${t} does not touch ${qt} (${far.toFixed(2)}, ${near.toFixed(2)})`, line, half);
      last[arm] = i; n[arm] = touch ? R.lo(t) : R.hi(t);
    });
    { const b = bounds(L); widest = Math.max(widest, b.x1 - b.x0 - 2 * half); highest = Math.max(highest, b.y1 - b.y0); }
  }
}
console.log(bad ? `${bad} FAILED` : 'ALL PASS', `${checked} positions; at most ${widest.toFixed(1)} wider than planned, at most ${highest.toFixed(1)} high`);
process.exit(bad ? 1 : 0);
