import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2];
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.glb'))) {
  const b = fs.readFileSync(path.join(dir, f));
  const jl = b.readUInt32LE(12); const g = JSON.parse(b.subarray(20, 20 + jl).toString());
  const parent = {}; g.nodes.forEach((n, i) => (n.children || []).forEach(c => parent[c] = i));
  const world = (i) => { let n = g.nodes[i], p = (n.translation || [0, 0, 0]).slice(); for (let k = parent[i]; k !== undefined; k = parent[k]) { const m = g.nodes[k]; const q = m.rotation || [0, 0, 0, 1], s = m.scale || [1, 1, 1], t = m.translation || [0, 0, 0]; let v = p.map((x, a) => x * s[a]); const [x, y, z, w] = q; const c1 = [y * v[2] - z * v[1] + w * v[0], z * v[0] - x * v[2] + w * v[1], x * v[1] - y * v[0] + w * v[2]]; v = [v[0] + 2 * (y * c1[2] - z * c1[1]), v[1] + 2 * (z * c1[0] - x * c1[2]), v[2] + 2 * (x * c1[1] - y * c1[0])]; p = v.map((a, j) => a + t[j]); } return p.map(x => +x.toFixed(3)); };
  const s = g.skins[0];
  const rot = g.nodes.filter((n, i) => s.joints.includes(i) && n.rotation && Math.abs(n.rotation[3]) < 0.9999).length;
  console.log(path.basename(f).length, 'joints', s.joints.length, 'joints with rest rotation', rot, 'mesh attributes', Object.keys(g.meshes[0].primitives[0].attributes).join(','), 'prims', g.meshes[0].primitives.length, 'ext', (g.extensionsUsed || []).join(','));
  if (process.argv[3] === 'full') { console.log(s.joints.map(i => g.nodes[i].name + '<' + (g.nodes[parent[i]]?.name ?? '-') + ' ' + world(i).join('/')).join('\n')); process.argv[3] = ''; }
}
