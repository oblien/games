// Trial geometry/texture diet for GLBs: node geo.mjs in.glb out.glb ratio error texMax
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import fs from 'node:fs';
const req = createRequire('/home/games/node_modules/'); const imp = (n) => import(pathToFileURL(req.resolve(n)).href);
const { NodeIO } = await imp('@gltf-transform/core'); const { ALL_EXTENSIONS } = await imp('@gltf-transform/extensions'); const F = await imp('@gltf-transform/functions'); const { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } = await imp('meshoptimizer'); const sharp = req('sharp'); sharp.concurrency(2);
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [,, a, b, ratio, error, tex] = process.argv; const d = await io.read(a); const count = () => d.getRoot().listMeshes().flatMap(m => m.listPrimitives()).reduce((s, p) => s + (p.getIndices()?.getCount() ?? 0) / 3, 0); const t0 = count();
await d.transform(F.weld(), F.simplify({ simplifier: MeshoptSimplifier, ratio: +ratio, error: +error, lockBorder: false }), F.prune({ keepAttributes: true, keepLeaves: true }));
if (+tex) await d.transform(F.textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [+tex, +tex], quality: 80, effort: 4 }));
await d.transform(F.meshopt({ encoder: MeshoptEncoder, level: 'medium' })); const out = await io.writeBinary(d); fs.writeFileSync(b, out);
console.log(a.split('/').slice(-2).join('/'), (fs.statSync(a).size / 1024).toFixed(0) + 'K ->', (out.length / 1024).toFixed(0) + 'K', 'tris', Math.round(t0), '->', Math.round(count()));
