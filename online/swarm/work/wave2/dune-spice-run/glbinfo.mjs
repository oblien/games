import fs from 'node:fs';
const root = process.argv[2];
for (const [name, n] of [['worm.glb', 3], ['fremen.glb', 2]]) {
  const buf = Buffer.concat(Array.from({ length: n }, (_, i) => fs.readFileSync(`${root}/assets/${name}.${i}.bin`)));
  console.log('==', name, buf.length, 'magic', buf.toString('ascii', 0, 4), 'version', buf.readUInt32LE(4), 'len', buf.readUInt32LE(8));
  const jl = buf.readUInt32LE(12);
  const json = JSON.parse(buf.toString('utf8', 20, 20 + jl));
  console.log('asset', JSON.stringify(json.asset), 'extensionsUsed', json.extensionsUsed, 'extensionsRequired', json.extensionsRequired);
  console.log('scenes', JSON.stringify(json.scenes), 'nodes', JSON.stringify(json.nodes).slice(0, 1500));
  for (const m of json.meshes) for (const p of m.primitives) {
    const pos = json.accessors[p.attributes.POSITION];
    const idx = p.indices !== undefined ? json.accessors[p.indices] : null;
    console.log('mesh', m.name, 'verts', pos.count, 'tris', idx ? idx.count / 3 : pos.count / 3, 'attrs', Object.keys(p.attributes).join(','), 'min', pos.min, 'max', pos.max, 'idxType', idx?.componentType, 'mode', p.mode, 'mat', p.material, 'ext', p.extensions && Object.keys(p.extensions));
  }
  console.log('materials', JSON.stringify(json.materials).slice(0, 1200));
  for (const [i, im] of (json.images || []).entries()) {
    const bv = json.bufferViews[im.bufferView];
    const off = 20 + jl + 8 + (bv.byteOffset || 0);
    const d = buf.subarray(off, off + bv.byteLength);
    let dim = '';
    if (d[0] === 0x89) dim = `${d.readUInt32BE(16)}x${d.readUInt32BE(20)} png`;
    else if (d[0] === 0xff) { let o = 2; while (o < d.length) { const mk = d[o + 1], l = d.readUInt16BE(o + 2); if (mk >= 0xc0 && mk <= 0xcf && mk !== 0xc4 && mk !== 0xc8 && mk !== 0xcc) { dim = `${d.readUInt16BE(o + 7)}x${d.readUInt16BE(o + 5)} jpg`; break; } o += 2 + l; } }
    else dim = d.toString('ascii', 0, 16);
    console.log('image', i, im.name, im.mimeType, bv.byteLength, dim);
  }
  console.log('animations', (json.animations || []).map(a => a.name + ':' + a.channels.length), 'skins', (json.skins || []).length);
}
