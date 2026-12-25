// Asset census: GLB (gltf-transform), images (sharp), audio (ffmpeg)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { spawnSync } from 'node:child_process';
const req = createRequire('/home/games/node_modules/'); const A = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/assets/';
const { NodeIO } = await import(req.resolve('@gltf-transform/core')); const { ALL_EXTENSIONS } = await import(req.resolve('@gltf-transform/extensions'));
const draco3d = req('draco3dgltf'); const sharp = req('sharp'); const ff = req('ffmpeg-static');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
const kb = n => (n / 1024).toFixed(0) + 'K';
for (const f of ['arena/arena.glb', 'props/fountain.glb', 'props/props.glb', 'props/shops.glb', ...fs.readdirSync(A + 'fantasy').filter(x => x.endsWith('.glb')).map(x => 'fantasy/' + x)]) {
  const doc = await io.read(A + f), r = doc.getRoot(); let tri = 0, vert = 0; const names = [];
  for (const n of r.listNodes()) { const m = n.getMesh(); if (!m) continue; let t = 0; for (const p of m.listPrimitives()) { const c = (p.getIndices() || p.getAttribute('POSITION')).getCount() / 3; t += c; vert += p.getAttribute('POSITION').getCount(); } tri += t; names.push(n.getName() + ':' + Math.round(t)); }
  const p0 = r.listMeshes()[0].listPrimitives()[0];
  console.log(f.padEnd(30), kb(fs.statSync(A + f).size).padStart(6), 'tri', String(Math.round(tri)).padStart(6), 'vert', String(vert).padStart(6), 'meshes', names.length, 'mats', r.listMaterials().length, 'tex', r.listTextures().length, 'skins', r.listSkins().length, 'anims', r.listAnimations().length, 'ext', r.listExtensionsUsed().map(e => e.extensionName.replace('KHR_', '')).join(','), '| attrs', p0.listSemantics().join(','), '|', names.slice(0, 30).join(' '));
  if (f === 'arena/arena.glb') { fs.mkdirSync('decoded', { recursive: true }); for (const e of r.listExtensionsUsed()) if (/draco/.test(e.extensionName)) e.dispose(); await new NodeIO().registerExtensions(ALL_EXTENSIONS).write('decoded/arena.glb', doc); console.log('   decoded arena size', kb(fs.statSync('decoded/arena.glb').size)); }
}
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(A).filter(f => /\.(png|jpg|webp)$/.test(f))) { const m = await sharp(f).metadata(); console.log(path.relative(A, f).padEnd(40), kb(fs.statSync(f).size).padStart(6), m.width + 'x' + m.height, m.format, m.hasAlpha ? 'alpha' : ''); }
for (const f of walk(A).filter(f => /\.(mp3|wav)$/.test(f))) { const o = spawnSync(ff, ['-hide_banner', '-i', f]).stderr.toString(); console.log(path.relative(A, f).padEnd(40), kb(fs.statSync(f).size).padStart(6), (/Duration: ([^,]+)/.exec(o) || [])[1], (/Audio: (.*)/.exec(o) || [])[1]); }
