import { NodeIO } from '/home/games/node_modules/@gltf-transform/core/dist/index.modern.js';
import { ALL_EXTENSIONS } from '/home/games/node_modules/@gltf-transform/extensions/dist/index.modern.js';
import { MeshoptDecoder } from '/home/games/node_modules/meshoptimizer/index.js';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const G = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/claudecraft-arena/assets/';
for (const f of ['world/arena.glb', 'world/land.glb', 'world2/arena.glb', 'world2/land.glb']) {
  const doc = await io.read(G + f); const r = doc.getRoot();
  console.log(f, r.listExtensionsUsed().map((e) => e.extensionName).join(' '));
  for (const n of r.listNodes()) { const m = n.getMesh(); if (!m) { console.log('  node', n.getName()); continue; }
    for (const p of m.listPrimitives()) { const pos = p.getAttribute('POSITION'); const min = pos.getMinNormalized([]).map((v) => +v.toFixed(1)), max = pos.getMaxNormalized([]).map((v) => +v.toFixed(1));
      console.log('  ' + n.getName(), Math.round(p.getIndices().getCount() / 3) + ' tris', pos.getCount() + ' verts', p.listSemantics().join(' '), 'mat ' + p.getMaterial()?.getName(), 'min ' + min, 'max ' + max, 't ' + n.getTranslation().map((v) => +v.toFixed(2)), 's ' + n.getScale().map((v) => +v.toFixed(3))); } }
  console.log('  materials', r.listMaterials().map((m) => m.getName() + ' ' + [m.getBaseColorTexture(), m.getNormalTexture(), m.getMetallicRoughnessTexture()].map((t) => (t ? t.getSize()?.join('x') : '-')).join('/')).join(' | '));
}
