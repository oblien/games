// Heights of the arena around the fence: what can stand between the camera and a fighter
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { dequantize } from '@gltf-transform/functions';
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
for (const id of ['tusk', 'lion']) {
  const doc = await io.read('/home/games/online/games/claudecraft-arena/art/export/world/' + id + '.glb');
  await doc.transform(dequantize());
  const bins = new Map();
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const M = node.getWorldMatrix(), name = node.getName();
    let lo = 1e9, hi = -1e9, n = 0;
    for (const p of mesh.listPrimitives()) {
      const a = p.getAttribute('POSITION'), v = [0, 0, 0];
      for (let i = 0; i < a.getCount(); i++) {
        a.getElement(i, v);
        const x = M[0] * v[0] + M[4] * v[1] + M[8] * v[2] + M[12], y = M[1] * v[0] + M[5] * v[1] + M[9] * v[2] + M[13], z = M[2] * v[0] + M[6] * v[1] + M[10] * v[2] + M[14];
        lo = Math.min(lo, y); hi = Math.max(hi, y); n++;
        const r = Math.hypot(x / 30, z / 36), key = name + ' ' + (Math.floor(r * 20) / 20).toFixed(2);
        const b = bins.get(key) ?? [1e9, -1e9, 0];
        b[0] = Math.min(b[0], y); b[1] = Math.max(b[1], y); b[2]++;
        bins.set(key, b);
      }
    }
    console.log(id, name, n, lo.toFixed(1), hi.toFixed(1));
  }
  for (const [k, b] of [...bins].sort()) if (!/^ground/.test(k) && Number(k.split(' ').at(-1)) > 0.9 && Number(k.split(' ').at(-1)) < 1.7) console.log('   ', k, b[0].toFixed(1), b[1].toFixed(1), b[2]);
}
