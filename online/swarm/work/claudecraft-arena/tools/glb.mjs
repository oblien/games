import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const req = createRequire('/home/games/node_modules/'); const sharp = req('sharp');
const R = process.argv[2]; const list = [];
(function w(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) w(p); else if (f.endsWith('.glb')) list.push(p); } })(R);
for (const p of list.sort()) { const b = fs.readFileSync(p); const jl = b.readUInt32LE(12); const j = JSON.parse(b.subarray(20, 20 + jl).toString()); const bin = b.subarray(20 + jl + 8);
  let tris = 0, verts = 0, prims = 0; const names = [];
  for (const m of j.meshes ?? []) { let mt = 0; for (const q of m.primitives) { prims++; const n = q.indices !== undefined ? j.accessors[q.indices].count : j.accessors[q.attributes.POSITION].count; mt += n / 3; verts += j.accessors[q.attributes.POSITION].count; } tris += mt; names.push((m.name ?? '?') + ':' + Math.round(mt)); }
  const im = []; let texB = 0; for (const i of j.images ?? []) { const v = j.bufferViews[i.bufferView]; const d = bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); texB += v.byteLength; const md = await sharp(d).metadata(); im.push(`${md.width}x${md.height} ${md.format} ${(v.byteLength / 1024).toFixed(0)}K`); }
  console.log(`${path.relative(R, p)} ${(b.length / 1024).toFixed(0)}K tris=${Math.round(tris)} verts=${verts} prims=${prims} nodes=${j.nodes?.length} mats=${j.materials?.length ?? 0} joints=${j.skins?.map(s => s.joints.length) ?? '-'} anims=${j.animations?.length ?? 0} ext=${(j.extensionsUsed ?? []).join(',')} texBytes=${(texB / 1024).toFixed(0)}K [${im.join(' | ')}]`);
  console.log('    ' + names.slice(0, 28).join(' ') + (names.length > 28 ? ` ... +${names.length - 28}` : '')); }
