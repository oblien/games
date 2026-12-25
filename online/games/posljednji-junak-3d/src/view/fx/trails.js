// Ribbons in the air: blade trails from the real blade path, sweep crescents, scarves of the Kolo, lightning, gold lines.
// Blade path mathematics from the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic).
import { AddEquation, BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, DynamicDrawUsage, Group, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector3 } from 'three';
import { BLADE_TIP } from '../actors/sabre.js';
import { clamp, lerp } from '../kit/original.js';

export const TRAIL_POINTS = 14400;
/** edge = cutting edge, body = inner half. life in s. light: 1 = pure light, 0 = paint */
export const TRAIL = {
  hero: { edge: [1, 0.98, 0.86], body: [1, 0.76, 0.34], life: 0.125, alpha: 0.9, light: 0.35 },
  finisher: { edge: [1, 1, 0.92], body: [1, 0.70, 0.20], life: 0.19, alpha: 1, light: 0.45 },
  gold: { edge: [1, 0.97, 0.74], body: [1, 0.77, 0.16], life: 0.24, alpha: 1, light: 0.75 },
  soldier: { edge: [1, 0.86, 0.66], body: [0.98, 0.33, 0.13], life: 0.105, alpha: 0.72, light: 0.2 },
};
const tip = new Vector3(), grip = new Vector3(), was = new Vector3(), is = new Vector3();

export class BladeTrails {
  /** The stage puts this group into its scene. Ground shapes and after-images hang on it too, see fx/ground.js and actors/ghosts.js */
  mesh = new Group();
  count = 0;
  frame = 0;
  paths = new Map();
  constructor() {
    const g = (this.geometry = new BufferGeometry()), add = (name, size) => { const a = new BufferAttribute(new Float32Array(TRAIL_POINTS * size), size).setUsage(DynamicDrawUsage); g.setAttribute(name, a); return a; };
    this.vertices = add('position', 3); this.dye = add('dye', 4); this.light = add('light', 1);
    this.ribbon = new Mesh(g, new ShaderMaterial({
      transparent: true, depthWrite: false, side: DoubleSide, forceSinglePass: true,
      blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 dye;attribute float light;varying vec4 shade;varying float l;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);shade=dye;l=light;}',
      fragmentShader: 'varying vec4 shade;varying float l;void main(){gl_FragColor=vec4(shade.rgb*shade.a,shade.a*(1.-l));}',
    }));
    this.ribbon.frustumCulled = false; this.ribbon.renderOrder = 3;
    this.mesh.add(this.ribbon);
  }
  clear() { this.count = 0; this.frame++; }
  /** One vertex. The last two are repeated by strip() */
  put(x, y, z, r, g, b, a, light) {
    const i = this.count++;
    this.vertices.setXYZ(i, x, y, z); this.dye.setXYZW(i, r, g, b, a); this.light.setX(i, light);
  }
  /**
   * A band through pairs of points. rows: [ax, ay, az, bx, by, bz, r, g, b, alphaA, alphaB][] from start to end
   */
  strip(rows, light = 0) {
    for (let i = 1; i < rows.length && this.count + 6 <= TRAIL_POINTS; i++) {
      const p = rows[i - 1], q = rows[i], v = (o, k) => this.put(o[k], o[k + 1], o[k + 2], o[6], o[7], o[8], o[k ? 10 : 9], light);
      v(p, 0); v(q, 0); v(p, 3); v(p, 3); v(q, 0); v(q, 3);
    }
  }
  /**
   * Newest position of a blade. Called for every pose, also with energy 0, so the ribbon can end.
   * @param {object} key persistent object of the fighter @param {import('three').Matrix4} blade @param {number} time s, the fighter's own clock: a frozen fighter keeps the trail
   */
  record(key, blade, time, energy, big, hero, style) {
    let path = this.paths.get(key);
    if (!path) { if (!(energy > 0.01)) return; this.paths.set(key, (path = { rows: [], clock: time, seen: 0, style: TRAIL.soldier })); }
    path.clock = time; path.seen = this.frame;
    if (!(energy > 0.01)) return;
    path.style = TRAIL[style] ?? (hero || big ? TRAIL.hero : TRAIL.soldier);
    const rows = path.rows, last = rows[rows.length - 1];
    if (last?.t === time) return;
    tip.fromArray(BLADE_TIP).applyMatrix4(blade); grip.set(0, 5, 0).applyMatrix4(blade);
    if (last && (time - last.t > 0.085 || time < last.t || (last.tx - tip.x) ** 2 + (last.ty - tip.y) ** 2 + (last.tz - tip.z) ** 2 > 130 ** 2)) rows.length = 0;
    if (last && rows.length) { // round the corners between two poses
      was.set(last.tx - last.gx, last.ty - last.gy, last.tz - last.gz); is.copy(tip).sub(grip);
      const angle = was.angleTo(is), steps = Math.min(8, Math.ceil(angle / 0.24));
      if (steps > 1 && angle < Math.PI - 0.04) for (let i = 1; i < steps; i++) {
        const k = i / steps, s = 1 / Math.sin(angle), a = Math.sin(angle * (1 - k)) * s, b = Math.sin(angle * k) * s;
        const gx = lerp(last.gx, grip.x, k), gy = lerp(last.gy, grip.y, k), gz = lerp(last.gz, grip.z, k);
        rows.push({ t: lerp(last.t, time, k), gx, gy, gz, tx: gx + was.x * a + is.x * b, ty: gy + was.y * a + is.y * b, tz: gz + was.z * a + is.z * b, energy: lerp(last.energy, energy, k) });
      }
    }
    rows.push({ t: time, gx: grip.x, gy: grip.y, gz: grip.z, tx: tip.x, ty: tip.y, tz: tip.z, energy });
  }
  /** Time goes on for a fighter whose pose was not computed in this frame (soldiers move at 20 poses per second). */
  tick(key, time) { const path = this.paths.get(key); if (path) { path.clock = time; path.seen = this.frame; } }
  finish() {
    for (const [key, path] of this.paths) {
      const { rows, clock, style: s } = path;
      while (rows.length && clock - rows[0].t >= s.life) rows.shift();
      if (this.frame - path.seen > 3 || (!rows.length && this.frame - path.seen > 0)) { this.paths.delete(key); continue; }
      for (let i = 1; i < rows.length && this.count + 12 <= TRAIL_POINTS; i++) this.piece(rows[i - 1], rows[i], clock, s);
    }
    this.ribbon.visible = this.count > 0;
    if (!this.count) return;
    for (const a of [this.vertices, this.dye, this.light]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.count * a.itemSize); a.needsUpdate = true; }
    this.geometry.setDrawRange(0, this.count);
  }
  piece(p, q, clock, s) {
    const point = (o, k) => { // k: 0 = towards the hand, 1 = middle, 2 = edge
      const age = clamp(1 - (clock - o.t) / s.life), in_ = k === 2 ? 0 : (k === 1 ? 0.09 : 0.86) * (0.3 + age * 0.7), c = k === 2 ? s.edge : s.body;
      this.put(lerp(o.tx, o.gx, in_), lerp(o.ty, o.gy, in_), lerp(o.tz, o.gz, in_), c[0], c[1], c[2], age * age * s.alpha * o.energy * (k === 2 ? 1 : k === 1 ? 0.72 : 0), s.light);
    };
    for (let k = 0; k < 2; k++) { point(p, k); point(q, k); point(p, k + 1); point(p, k + 1); point(q, k); point(q, k + 1); }
  }
}
