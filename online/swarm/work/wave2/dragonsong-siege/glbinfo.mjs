import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path';
const dir = process.argv[2];
let sum = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.gz')).sort()) {
  const gz = fs.readFileSync(path.join(dir, f)); let b;
  try { b = zlib.gunzipSync(gz); } catch (e) { b = gz; }
  const magic = b.toString('latin1', 0, 4);
  if (magic !== 'glTF') { console.log(f, 'not glb', magic, b.length); continue; }
  const len = b.readUInt32LE(12); const j = JSON.parse(b.toString('utf8', 20, 20 + len));
  const imgs = (j.images || []).map(i => { const v = j.bufferViews[i.bufferView]; return (i.mimeType || '?') + ':' + (v ? v.byteLength : i.uri); });
  const tris = (j.meshes || []).flatMap(m => m.primitives).reduce((s, p) => s + (p.indices != null ? j.accessors[p.indices].count / 3 : 0), 0);
  const anim = (j.animations || []).map(a => a.name);
  console.log(f, 'gz', (gz.length / 1e6).toFixed(2), 'raw', (b.length / 1e6).toFixed(2), 'tris', tris | 0, 'joints', (j.skins || []).map(s => s.joints.length).join('/'), 'anims', anim.length, anim.slice(0, 12).join(','), 'imgs', imgs.join(' '), 'ext', (j.extensionsUsed || []).join(','), 'nodes', (j.nodes || []).length, 'extras', JSON.stringify(j.extras || j.asset).slice(0, 200));
  sum += gz.length;
}
console.log('total', sum / 1e6);
