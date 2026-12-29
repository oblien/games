import * as T from 'three';
import { Batch } from './mesh.js';

// One optional mesh follows the traveller's sun hat, with room in the
// centre for the existing sprout. All travellers share its geometry.
let model;
export function victoryCrown() {
  if (!model) {
    const b = new Batch();
    const point = (a, r, h) => [Math.sin(a) * r, h, Math.cos(a) * r * 0.952];
    const n = 8,
      step = (Math.PI * 2) / n;
    for (let i = 0; i < n; i++) {
      const a = i * step;
      const at = (d, r, h) => point(a + d * step, r, h);
      const base = at(0, 0.554, 0.544);
      const peak = at(0, 0.603, i % 2 ? 0.826 : 0.927);
      const left = at(-0.5, 0.562, 0.64),
        right = at(0.5, 0.562, 0.64);
      const amber = 0xe67519,
        gold = 0xffc336,
        light = 0xffef86;
      b.quad(
        at(-0.5, 0.556, 0.44),
        at(0.5, 0.556, 0.44),
        at(0.5, 0.566, 0.536),
        at(-0.5, 0.566, 0.536),
        amber,
        amber,
        gold,
        light,
      );
      b.quad(at(-0.5, 0.566, 0.536), at(0.5, 0.566, 0.536), right, left, 0x96401e, amber, light, gold);
      b.tri(left, base, peak, gold, gold, light);
      b.tri(base, right, peak, amber, 0xffac20, light);
      const gem = at(0, 0.582, 0.634);
      const top = at(0, 0.594, 0.739),
        tip = at(0, 0.58, 0.552);
      const l = at(-0.16, 0.582, 0.634),
        r = at(0.16, 0.582, 0.634);
      b.tri(l, tip, gem, 0x077174, 0x07404d, 0x37edbd);
      b.tri(tip, r, gem, 0x083b65, 0x00646f, 0x2abcd4);
      b.tri(l, gem, top, 0x43f2be, 0x36ccb5, 0xfffee1);
      b.tri(gem, r, top, 0x08bfbf, 0x057682, 0x81fff0);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(b.vertices, 3));
    const colors = b.colors;
    for (let i = 0; i < colors.length; i += 3) {
      const c = new T.Color().fromArray(colors, i).convertSRGBToLinear();
      c.toArray(colors, i);
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    model = new T.Mesh(geometry, new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }));
    model.name = 'Victory crown';
  }
  return model.clone();
}
