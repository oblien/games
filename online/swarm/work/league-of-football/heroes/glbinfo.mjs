import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json');
const lib = process.env.LIB;
for (const id of ['kira','nova','zane']) {
  const b = readFileSync(lib + '/hero_' + id + '.glb');
  const len = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + len).toString()), bin = b.subarray(20 + len + 8);
  console.log(id, 'nodes', j.nodes.length, 'meshes', j.meshes.map(m => m.primitives.map(p => Object.keys(p.attributes).join('/') + ' idx ' + j.accessors[p.indices].count + ' v ' + j.accessors[p.attributes.POSITION].count)).join(' ; '), 'images', j.images?.map(i => i.mimeType), 'mats', JSON.stringify(j.materials));
  if (id === 'kira') { const show = (n, d) => { const x = j.nodes[n]; console.log(' '.repeat(d) + x.name, 'T', (x.translation ?? []).map(v => +v.toFixed(3)).join(','), 'R', (x.rotation ?? []).map(v => +v.toFixed(3)).join(','), 'S', (x.scale ?? []).map(v => +v.toFixed(3)).join(','), x.mesh !== undefined ? 'MESH' : ''); (x.children ?? []).forEach(c => show(c, d + 1)); }; j.scenes[0].nodes.forEach(n => show(n, 0)); console.log('skin joints', j.skins[0].joints.map(n => j.nodes[n].name).join(' ')); }
  j.images?.forEach((im, i) => { const v = j.bufferViews[im.bufferView]; writeFileSync(id + '_tex' + i + '.jpg', bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength)); });
}
