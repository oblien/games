// Birds and falling or drifting particles.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { InstancedMesh, Object3D } from 'three';
import { MeshBuilder, PALETTE, TAU, group, lcg } from './kit.js';

export function makeBirds(t, e = false) {
  let i = group(t.actors),
    n = [],
    a = lcg(256);
  for (let r = 0; r < 7; r++) {
    let s = group(i, -r * 0.967, Math.sin(r * 1.6) * 0.412, a() * 3.23);
    for (let o of [-1, 1]) {
      let d = new MeshBuilder();
      d.tri([0, 0, 0.108], [o * 0.204, 0.073, 0.04], [0, 0.014, -0.145], PALETTE.ink);
      d.tri([o * 0.204, 0.073, 0.04], [0, 0.014, -0.145], [o * 0.436, 0.045, -0.128], PALETTE.ink);
      n.push(d.mesh(s, t.mat.stone));
    }
  }
  return (r) => {
    i.position.set(
      e ? Math.sin(r * 0.085 + 0.22) * 11 + 3.4 : Math.cos(r * 0.093) * 28,
      e ? 4.15 : 11.2 + Math.cos(r * 0.17) * 2.45,
      e ? -21 : -20 + Math.sin(r * 0.093) * 18,
    );
    i.rotation.y = e ? 0.15 : -r * 0.093;
    for (let [s, o] of n.entries())
      o.rotation.z = Math.sin(r * 5.816 + Math.floor(s / 2) * 2.01) * 0.576 * (s % 2 ? 1 : -1);
  };
}

export class Weather {
  cloud;
  drop = new Object3D();
  points = [];
  constructor(e) {
    let i = new MeshBuilder(),
      n = lcg(2227);
    i.oval(0, 0, 0, 1, 1, 1, 16776425, 4, 2);
    this.cloud = new InstancedMesh(i.geometry(), e.mat.flat, 620);
    this.cloud.frustumCulled = false;
    e.actors.add(this.cloud);
    for (let a = 0; a < 620; a++) this.points.push({ x: n(), y: n(), z: n(), k: n() });
  }
  update(e, i, n) {
    let a = n === 'rain',
      r = n === 'snow',
      s = r || a || n === 'clear' || n === 'hot' || n === 'wind';
    if (((this.cloud.visible = s), !s)) return;
    let o = r || a ? 620 : 97,
      d = e.walking,
      c = d ? 25 : 73;
    for (let l = 0; l < o; l++) {
      let h = this.points[l],
        f = (h.y + i * (r ? 0.088 : a ? 0.71 : 0.051)) % 1,
        m = (h.x - 0.5) * c + e.focus.x + Math.sin(i * 0.794 + h.z * TAU) * 1.67,
        g = (h.z - 0.5) * c + e.focus.z,
        b = a || r ? (1 - f) * (d ? 12 : 21) : e.l.y(m, g) + 0.4 + f * 3.84,
        p = (0.015 + 0.021 * h.k) * (d ? 0.681 : 1.49);
      this.drop.position.set(m, b, g);
      this.drop.scale.set(p * (a ? 0.43 : 1), a ? 0.193 : p, p);
      this.drop.rotation.z = a ? 0.18 : 0;
      this.drop.updateMatrix();
      this.cloud.setMatrixAt(l, this.drop.matrix);
    }
    this.cloud.count = o;
    this.cloud.instanceMatrix.needsUpdate = true;
  }
}
