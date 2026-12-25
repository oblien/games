// Prints what is inside GLB files: node art/tools/glbinfo.mjs file.glb ...
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const short = (list) => list.map((v) => +v.toFixed(2)).join(',');
for (const file of process.argv.slice(2)) {
  const root = (await io.read(file)).getRoot();
  console.log(file + '  [' + root.listExtensionsUsed().map((e) => e.extensionName).join(' ') + ']');
  for (const node of root.listNodes()) {
    for (const p of node.getMesh()?.listPrimitives() ?? []) {
      const position = p.getAttribute('POSITION');
      console.log(`  ${node.getName()}: ${Math.round(p.getIndices().getCount() / 3)} triangles, ${position.getCount()} vertices, ${p.listSemantics().join(' ')}, material ${p.getMaterial()?.getName()}, min ${short(position.getMinNormalized([]))} max ${short(position.getMaxNormalized([]))}, at ${short(node.getTranslation())} scale ${short(node.getScale())}`);
    }
  }
  for (const m of root.listMaterials()) console.log('  material ' + m.getName() + ': ' + [m.getBaseColorTexture(), m.getNormalTexture(), m.getMetallicRoughnessTexture(), m.getEmissiveTexture()].map((t) => (t ? t.getMimeType().slice(6) + ' ' + t.getSize()?.join('x') : '-')).join(' / ') + (m.getDoubleSided() ? ' double sided' : ''));
}
