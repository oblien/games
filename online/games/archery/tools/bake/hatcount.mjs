// How heavy is every hat? node tools/bake/hatcount.mjs
import { HATS } from '../../src/data/hats.js';
import { buildHat } from '../../src/view/actors/hats/models.js';
let full = 0, far = 0;
const t = performance.now();
for (const h of HATS) {
  const a = buildHat(h.id, 1), b = buildHat(h.id, 0.5);
  full += a.triangles, far += b.triangles;
  console.log(h.id.padEnd(12), String(a.triangles).padStart(4), 'tris', String(a.position.length / 3).padStart(5), 'verts | far', String(b.triangles).padStart(4), '| height', a.height.toFixed(2), 'radius', a.radius.toFixed(2), a.triangles > 400 ? 'TOO HEAVY' : '');
}
console.log('all', full, far, Math.round(performance.now() - t) + ' ms');
