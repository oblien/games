import { boxes, voids, vertices, graph, clear } from '../copy/src/deck_x.js';
console.log('collision boxes', boxes.length, 'walls', voids.length, 'props', boxes.length - voids.length, '| nav vertices', vertices.length, 'edges', graph.reduce((a, g) => a + g.length, 0) / 2);
const walls = boxes.filter((b) => b.wall).map((b) => ({ l: b.l + 3.6, r: b.r - 3.6, t: b.t + 3.6, b: b.b - 3.6 })), R = 78;
const segs = walls.flatMap((q) => [[q.l, q.t, q.r, q.t], [q.r, q.t, q.r, q.b], [q.r, q.b, q.l, q.b], [q.l, q.b, q.l, q.t]]);
function poly(px, py) { const near = segs.filter(([a, b, c, d]) => Math.min(a, c) < px + R && Math.max(a, c) > px - R && Math.min(b, d) < py + R && Math.max(b, d) > py - R); const an = [];
  for (const [a, b, c, d] of near) for (const [x, y] of [[a, b], [c, d]]) { const t = Math.atan2(y - py, x - px); an.push(t - 1e-4, t, t + 1e-4); } for (let i = 0; i < 48; i++) an.push(-Math.PI + (i * Math.PI) / 24); an.sort((p, q) => p - q);
  return an.map((t) => { const dx = Math.cos(t), dy = Math.sin(t); let m = R; for (const [a, b, c, d] of near) { const ex = c - a, ey = d - b, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const u = ((a - px) * ey - (b - py) * ex) / den, v = ((a - px) * dy - (b - py) * dx) / den; if (u > 0 && u < m && v >= 0 && v <= 1) m = u; } return [px + dx * m, py + dy * m]; }); }
let n = 0, pts = 0; const a = performance.now(); for (let y = 6; y < 304; y += 11) for (let x = 6; x < 414; x += 11) if (clear(x, y)) { pts = Math.max(pts, poly(x, y).length); n++; }
console.log('vision polygon: positions', n, 'avg ms', ((performance.now() - a) / n).toFixed(3), 'max points', pts);
