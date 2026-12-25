import * as T from 'three';
import { Batch, tint } from '../core/mesh.js';

// Folded panels share one geometry per side of the joint across all travelers.
const fabric = new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true });
function panel(length, base, tip, n, outer) {
  const canvas = new Batch();
  const colors = [0xff713b, 0xffae38, 0xffe69b, 0x21b7ad, 0x117589];
  function at(x, d, f) {
    const u = x / length;
    return [x, 0.19 * Math.sin(Math.PI * u) - d * 0.39 + f, 0.13 * x + (base + (tip - base) * u) * d];
  }
  for (let i = 0; i < n; i++) {
    const x = (i * length) / n,
      h = length / n,
      mid = x + h / 2;
    const shade = colors[(i + (outer ? 2 : 0)) % colors.length];
    for (const [a, b, col] of [
      [0, 0.16, 0xffcf63],
      [0.16, 0.65, shade],
      [0.65, 0.74, 0xfff3cc],
      [0.74, 1, shade],
    ]) {
      const l = at(x, a, 0),
        r = at(x + h, a, 0),
        back = at(mid, b === 1 ? 1.26 : b, 0.06);
      canvas.tri(l, at(x, b, 0), back, tint(col, 0.9));
      canvas.tri(l, back, r, col);
      canvas.tri(r, back, at(x + h, b, 0), tint(col, 0.79));
    }
    canvas.pole(at(x, 0, 0), at(x + h, 0, 0), 0.067, 0.056, 0xba4b20, 6);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(canvas.vertices, 3));
  const color = new T.Float32BufferAttribute(canvas.colors, 3);
  for (let i = 0; i < color.count; i++) {
    const c = new T.Color().fromBufferAttribute(color, i).convertSRGBToLinear();
    color.setXYZ(i, c.r, c.g, c.b);
  }
  geo.setAttribute('color', color);
  return geo;
}
const inner = panel(1.63, 1.04, 1.43, 5, false),
  outer = panel(1.75, 1.43, 0.04, 6, true);
export function wings(root, scene) {
  const parts = [-1, 1].map((s) => {
    const arm = new T.Mesh(inner, fabric),
      tip = new T.Mesh(outer, fabric);
    arm.scale.x = s;
    arm.rotation.x = 0.55;
    arm.position.set(0.19 * s, 1.43, 0.13);
    tip.position.set(1.63, 0, 0.212);
    root.add(arm);
    arm.add(tip);
    const coords = new T.BufferAttribute(new Float32Array(16 * 3), 3),
      path = new T.BufferGeometry();
    path.setAttribute('position', coords);
    const line = new T.Line(
      path,
      new T.LineBasicMaterial({ color: 0xfff6bd, transparent: true, opacity: 0.8, depthWrite: false }),
    );
    line.frustumCulled = false;
    scene.add(line);
    return { arm, tip, s, line, coords };
  });
  const v = new T.Vector3();
  return {
    update(p, t, moving) {
      for (const { arm, tip, s, line, coords } of parts) {
        arm.visible = !!p.flying;
        if (!p.flying) {
          line.visible = false;
          continue;
        }
        const phase = t * (p.boost ? 8 : moving ? 3.2 : 5.6);
        arm.rotation.z = s * (0.25 + Math.sin(phase) * (moving ? 0.16 : 0.36));
        tip.rotation.z = -0.17 + 0.28 * Math.sin(phase - 0.9);
        let reset = !line.visible;
        line.visible = !!moving;
        if (!moving) continue;
        tip.localToWorld(v.set(1.72, 0.035, 0.23));
        if (Math.hypot(v.x - coords.getX(0), v.y - coords.getY(0), v.z - coords.getZ(0)) > 7) reset = true;
        coords.array.copyWithin(3, 0);
        coords.setXYZ(0, v.x, v.y, v.z);
        if (reset) for (let k = 1; k < 16; k++) coords.setXYZ(k, v.x, v.y, v.z);
        coords.needsUpdate = true;
        line.material.opacity = p.boost ? 0.98 : 0.47;
      }
    },
    destroy() {
      for (const { line } of parts) {
        scene.remove(line);
        line.geometry.dispose();
        line.material.dispose();
      }
    },
  };
}
