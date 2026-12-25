// How flat is the floor inside the fence? And where are the faces of the statues?
import { readMeshes, parts, triangles } from '/home/games/online/games/claudecraft-arena/art/tools/world-geometry.mjs';
const E = '/home/games/online/games/claudecraft-arena/art/export/world/';
for (const id of ['tusk', 'lion']) {
  const m = await readMeshes(E + id + '.glb'), g = m.ground, hist = {}; let lo = 9, hi = -9, n = 0, sum = 0;
  for (let i = 0; i < g.pos.length; i += 3) { const [x, y, z] = g.pos.slice(i, i + 3); if ((x / 29) ** 2 + (z / 35) ** 2 < 1) { lo = Math.min(lo, y); hi = Math.max(hi, y); n++; sum += y; const k = Math.round(y * 20) / 20; hist[k] = (hist[k] ?? 0) + 1; } }
  console.log(id, 'floor', n, 'vertices', lo.toFixed(3), hi.toFixed(3), 'mean', (sum / n).toFixed(3), JSON.stringify(Object.entries(hist).sort((a, b) => a[0] - b[0])));
  for (const name of Object.keys(m)) if (/statue|gate|barricade|glow/.test(name)) { const p = m[name].pos, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i++) { a[i % 3] = Math.min(a[i % 3], p[i]); b[i % 3] = Math.max(b[i % 3], p[i]); } console.log(' ', name, triangles(m[name]), a.map((v) => v.toFixed(2)).join(','), '..', b.map((v) => v.toFixed(2)).join(',')); }
}
