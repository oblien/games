// Blade trails as ribbons.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { BufferGeometry, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, Mesh, ShaderMaterial, Vector3 } from 'three';
import { BLADE_TIP } from '../actors/sabre.js';
import { clamp, lerp } from '../kit/original.js';

export const TRAIL_POINTS = 12288;
export const trailBuffer = (t) => new Float32BufferAttribute(new Float32Array(TRAIL_POINTS * t), t).setUsage(DynamicDrawUsage);
export class BladeTrails {
  vertices = trailBuffer(3);
  dye = trailBuffer(4);
  paths = new WeakMap();
  count = 0;
  mesh = new Mesh(
    new BufferGeometry(),
    new ShaderMaterial({
      transparent: !0,
      depthWrite: !1,
      side: DoubleSide,
      vertexShader: `
attribute vec4 dye;
varying vec4 shade;
void main(){
gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
shade = dye;
}`,
      fragmentShader: `
varying vec4 shade;
void main(){
gl_FragColor = shade;
}`,
    }),
  );
  constructor() {
    (this.mesh.geometry.setAttribute('position', this.vertices),
      this.mesh.geometry.setAttribute('dye', this.dye),
      (this.mesh.material.forceSinglePass = !0),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = 3));
  }
  clear() {
    this.count = 0;
  }
  finish() {
    if (((this.mesh.visible = this.count > 0), !!this.count)) {
      for (let e of [this.vertices, this.dye])
        (e.clearUpdateRanges(),
          e.addUpdateRange(0, this.count * e.itemSize),
          (e.needsUpdate = !0));
      this.mesh.geometry.setDrawRange(0, this.count);
    }
  }
  record(e, n, i, r, a, s) {
    let o = this.paths.get(e);
    if (!o) {
      if (!r) return;
      this.paths.set(e, (o = []));
    }
    let l = a ? 0.115 : 0.078;
    for (; o.length && (i - o[0].t >= l || o[0].t > i);) o.shift();
    let d = o[o.length - 1];
    if (r > 0.01 && d?.t !== i) {
      let u = new Vector3(...BLADE_TIP).applyMatrix4(n);
      d && (i - d.t > 0.071 || d.tip.distanceToSquared(u) > 102 ** 2) && (o.length = 0);
      let f = new Vector3(0, 5, 0).applyMatrix4(n);
      if (d && o.length) {
        let g = d.tip.clone().sub(d.grip),
          b = u.clone().sub(f),
          p = g.angleTo(b),
          m = Math.min(6, Math.ceil(p / 0.29));
        if (m > 1 && p < Math.PI - 0.04) {
          let M = 1 / Math.sin(p);
          for (let x = 1; x < m; x++) {
            let v = x / m,
              T = d.grip.clone().lerp(f, v),
              A = T.clone()
                .addScaledVector(g, Math.sin(p * (1 - v)) * M)
                .addScaledVector(b, Math.sin(p * v) * M);
            o.push({ t: lerp(d.t, i, v), tip: A, grip: T, energy: lerp(d.energy, r, v) });
          }
        }
      }
      o.push({ t: i, tip: u, grip: f, energy: r });
    }
    if (o.length < 2) return;
    let c = a ? 0.92 : 0.6,
      h = (u, f) => {
        let g = clamp(1 - (i - u.t) / l),
          b = f === 2 ? 0 : (f === 1 ? 0.077 : 0.88) * (0.3 + g * 0.7),
          { tip: p, grip: m } = u;
        (this.vertices.setXYZ(this.count, lerp(p.x, m.x, b), lerp(p.y, m.y, b), lerp(p.z, m.z, b)),
          this.dye.setXYZW(
            this.count++,
            1,
            f === 2 ? 1 : s ? 0.72 : 0.38,
            f === 2 ? 0.82 : s ? 0.24 : 0.14,
            g * g * c * u.energy * (f === 2 ? 1 : f === 1 ? 0.64 : 0),
          ));
      };
    for (let u = 1; u < o.length && this.count + 12 <= TRAIL_POINTS; u++) {
      let f = o[u - 1],
        g = o[u];
      for (let b = 0; b < 2; b++)
        (h(f, b), h(g, b), h(f, b + 1), h(f, b + 1), h(g, b), h(g, b + 1));
    }
  }
}
