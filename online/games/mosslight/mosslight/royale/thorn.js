import * as T from 'three';
import { Batch, node, unlit } from './geometry.js';
import { cutTime } from './blade.js';
import { clamp } from './map.js';

// The curved edge is a faceted leaf with a raised gold vein. All rangers
// share the mesh buffers. The arc fades independently for each wielder.
let model, fan;
export function thorn(parent, first = false) {
  if (!model) {
    model = new T.Group();
    const h = new Batch(),
      edge = new Batch();
    h.cone(0, 0, 0, 0.048, 0.045, 0.58, 0x563325, 8, -Math.PI / 2);
    for (let i = 0; i < 6; i++)
      h.cone(0, 0, -0.21 + i * 0.085, 0.054, 0.054, 0.024, 0xb2703c, 8, -Math.PI / 2);
    h.cone(0, 0, 0.29, 0.052, 0.082, 0.08, 0xffab4c, 8, -Math.PI / 2);
    for (const k of [-1, 1]) {
      h.ball(k * 0.114, 0, -0.265, 0.27, 0.11, 0.13, 0xffc460, 0, k * 0.46);
      edge.ball(k * 0.194, 0, -0.311, 0.123, 0.082, 0.12, 0xa3ffb0);
    }
    const a = (x, y, j) => [x, y, -0.26 - j * 1.23];
    const spine = (j) => 0.23 * j * j;
    const half = (j) => 0.146 * Math.pow(Math.sin(j * Math.PI), 0.72) + 0.034 * (1 - j);
    for (let i = 0; i < 9; i++) {
      const u = i / 9,
        v = (i + 1) / 9;
      edge.beam(a(spine(u), 0, u), a(spine(v), 0, v), 0.028, 0xffec96);
      for (const k of [-1, 1]) {
        const side = (j) => a(spine(j) + k * half(j), 0, j);
        const ridge = (j) => a(spine(j), k * 0.05 * (1 - j * j), j);
        edge.beam(side(u), side(v), 0.026, 0xecffc0);
        for (const z of [-1, 1]) {
          const x = (j) => a(spine(j) + z * half(j), 0, j);
          const faces = [ridge(u), ridge(v), x(v), ridge(u), x(v), x(u)];
          if (z * k > 0) faces.reverse();
          for (const pt of faces) {
            edge.xyz.push(...pt);
            edge.rgb.push(...(z === 1 ? [0.08, 0.91, 0.68] : [0.02, 0.52, 0.33]));
            edge.normals.push(0, k, 0);
          }
        }
      }
    }
    h.mount(model);
    edge.mount(model, unlit);
    fan = new T.RingGeometry(1.48, 1.96, 32, 1, 1.57 - 0.92, 1.84);
    fan.rotateX(-1.57);
  }
  const blade = model.clone();
  parent.add(blade);
  blade.visible = false;
  if (first) return blade;
  const arc = node(parent.parent);
  const trail = new T.Mesh(
    fan,
    new T.MeshBasicMaterial({
      color: 0x96fff1,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  arc.add(trail);
  arc.visible = false;
  return (time, pitch) => {
    arc.visible = blade.visible = !!time;
    if (!time) return;
    const phase = swing(time);
    blade.position.set(0.315, -0.095, -0.49);
    blade.rotation.set(0.16, -0.19, -0.12);
    arc.position.y = 0.37;
    arc.rotation.set(0.07 + pitch * 0.7, phase * 0.69, 0.21, 'YXZ');
    trail.material.opacity = 0.67 * (1 - Math.abs(phase));
    return phase;
  };
}
export function swing(left) {
  return Math.sin(clamp((cutTime - left - 0.17) * 7.8, -Math.PI / 2, Math.PI / 2));
}
