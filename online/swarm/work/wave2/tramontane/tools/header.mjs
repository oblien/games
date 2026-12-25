import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
for (const path of process.argv.slice(2)) {
  const raw = gunzipSync(readFileSync(path));
  const len = raw.readUInt32LE(0);
  const { g, recettes } = JSON.parse(raw.subarray(4, 4 + len).toString('utf8'));
  console.log('=====', path.split('/').pop(), 'unpacked', raw.length, 'nodes', g.nodes?.length, 'meshes', g.meshes?.length, 'skins', g.skins?.length ?? 0, 'anims', g.animations?.length ?? 0);
  const tri = (m) => g.meshes[m].primitives.reduce((s, p) => s + (p.indices !== undefined ? g.accessors[p.indices].count : g.accessors[p.attributes.POSITION].count) / 3, 0);
  let total = 0;
  g.nodes.forEach((n, i) => {
    const t = n.mesh !== undefined ? tri(n.mesh) : 0; total += t;
    const mats = n.mesh !== undefined ? [...new Set(g.meshes[n.mesh].primitives.map((p) => g.materials?.[p.material]?.name))].join(',') : '';
    const attrs = n.mesh !== undefined ? Object.keys(g.meshes[n.mesh].primitives[0].attributes).join(',') : '';
    console.log(String(i).padStart(3), (n.name ?? '').padEnd(24), n.mesh !== undefined ? `tris ${t}`.padEnd(12) : ''.padEnd(12), mats.padEnd(28), attrs, n.skin !== undefined ? 'SKIN ' + n.skin : '', n.children ? 'children ' + n.children.join(',') : '', n.translation ? 't ' + n.translation.map((v) => v.toFixed(3)).join(',') : '');
  });
  console.log('total tris', total, 'materials', g.materials?.map((m) => m.name).join(', '));
}
