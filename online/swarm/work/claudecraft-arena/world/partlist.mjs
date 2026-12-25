import { join } from 'node:path';
import { library } from '/home/games/online/shared/build.mjs';
import { readMeshes, parts } from '/home/games/online/games/claudecraft-arena/art/tools/world-geometry.mjs';
const src = await readMeshes(join(library('claudecraft-arena/assets'), 'world/arena.glb'));
for (const name of ['trim', 'wood']) {
  const { list } = parts(src[name]), seen = new Map();
  for (const c of list) { const v = c.size[0] * c.size[1] * c.size[2]; if (Math.max(...c.size) < 0.5) continue; const key = c.count + ':' + c.size.map((s) => s.toFixed(1)).sort().join('x'); const e = seen.get(key) ?? { n: 0, at: c.at.map((x) => +x.toFixed(2)), size: c.size.map((x) => +x.toFixed(2)), count: c.count, v }; e.n++; seen.set(key, e); }
  console.log(name, list.length, 'parts,', seen.size, 'kinds'); for (const e of [...seen.values()].sort((a, b) => b.v - a.v).slice(0, 46)) console.log('  x' + e.n, 'tri', e.count, 'size', e.size.join(' x '), 'at', e.at.join(', '));
}
