// Building set for everything that stands around: primitives with vertex colours, merged into one mesh plus one ink outline.
//   const b = new Batch(); b.at(x, 0, z, turn); b.box('#ff0000', 0, 0.5, 0, 1, 1, 1); const { group, dispose } = b.mesh(stage);
// Models face +z, like everything in this game. Pure geometry: works in Node.
import * as THREE from 'three';
import { INK } from '../../content.js';
import { patchMaterial } from '../../../../../shared/gfx.js';
import { DAYLIGHT } from './shade.js';

const V = THREE.Vector3, tmp = new V(), nrm = new V(), out = new V(), m4 = new THREE.Matrix4(), m3 = new THREE.Matrix3(), eul = new THREE.Euler(), quat = new THREE.Quaternion(), color = new THREE.Color();

/** Adds the smooth direction in which the outline moves: normals of all corners at the same place, averaged. */
function prepare(g) {
  const p = g.attributes.position, n = g.attributes.normal, sum = new Map(), key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 500)).join();
  for (let i = 0; i < p.count; i++) {
    const k = key(i), s = sum.get(k) ?? sum.set(k, new V()).get(k);
    s.x += n.getX(i);
    s.y += n.getY(i);
    s.z += n.getZ(i);
  }
  const soft = new Float32Array(p.count * 3);
  let low = Infinity, high = -Infinity;
  for (let i = 0; i < p.count; i++) {
    const s = sum.get(key(i)), l = s.length() || 1;
    soft.set([s.x / l, s.y / l, s.z / l], i * 3);
    low = Math.min(low, p.getY(i));
    high = Math.max(high, p.getY(i));
  }
  const index = g.index ? Array.from(g.index.array) : Array.from({ length: p.count }, (_, i) => i);
  return { p: p.array, n: n.array, soft, index, count: p.count, low, high };
}
/** A box with rounded corners in the size 1 x 1 x 1: a sphere pressed outwards. */
function pillow(power = 0.3, w = 12, h = 8) {
  const g = new THREE.SphereGeometry(1, w, h), p = g.attributes.position, s = (v) => Math.sign(v) * Math.abs(v) ** power * 0.5;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, s(p.getX(i)), s(p.getY(i)), s(p.getZ(i)));
  g.computeVertexNormals();
  return g;
}
function prism() { // roof: 1 wide (x), 1 high, 1 deep (z), ridge along z
  const g = new THREE.BufferGeometry(), a = [-0.5, 0, 0.5], b = [0.5, 0, 0.5], c = [0, 1, 0.5], d = [-0.5, 0, -0.5], e = [0.5, 0, -0.5], f = [0, 1, -0.5];
  g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c, e, d, f, b, e, f, b, f, c, d, a, c, d, c, f, d, e, b, d, b, a].flat(), 3));
  g.computeVertexNormals();
  return g;
}
function rockShape(seed) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    tmp.fromBufferAttribute(p, i);
    const k = 0.84 + 0.24 * Math.abs(Math.sin(tmp.x * 3.1 + seed) * Math.cos(tmp.z * 2.7 - seed) + Math.sin(tmp.y * 4.3 + seed * 2) * 0.5);
    p.setXYZ(i, tmp.x * k, tmp.y * k, tmp.z * k);
  }
  g.computeVertexNormals();
  return g;
}
/** All built once on first use. Unit sizes: ball radius 1, cylinder radius 0.5 and height 1, box 1, cone radius 0.5 and height 1. */
const MAKE = {
  box: () => new THREE.BoxGeometry(1, 1, 1),
  soft: () => pillow(0.3, 12, 8),
  pill: () => pillow(0.45, 8, 6),
  ball: () => new THREE.SphereGeometry(1, 12, 8),
  low: () => new THREE.IcosahedronGeometry(1, 1),
  bead: () => new THREE.SphereGeometry(1, 7, 5),
  dome: () => new THREE.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2),
  cyl: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 10),
  round: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 22),
  thin: () => new THREE.CylinderGeometry(0.5, 0.5, 1, 6),
  taper: () => new THREE.CylinderGeometry(0.32, 0.5, 1, 8),
  cone: () => new THREE.ConeGeometry(0.5, 1, 9),
  spike: () => new THREE.ConeGeometry(0.5, 1, 5),
  roof: prism,
  rock: () => rockShape(1),
  rock2: () => rockShape(4.2),
  ring: () => new THREE.TorusGeometry(1, 0.12, 6, 20).rotateX(Math.PI / 2),
  wheel: () => new THREE.TorusGeometry(1, 0.16, 6, 14),
  crystal: () => new THREE.CylinderGeometry(0.001, 0.5, 1, 5).translate(0, 0.5, 0),
};
const shapes = {};
const shape = (name) => (shapes[name] ??= prepare(MAKE[name]()));

export class Batch {
  constructor() {
    this.room = 0;
    this.count = 0; // corners
    this.used = 0; // indexes
    this.list = null;
    this.base = new THREE.Matrix4();
    this.ink = 0.035;
    this.shade = 0.16; // how much darker the lower half of a part is
    this.grow(1200);
  }
  grow(corners) {
    const old = this.list, room = (this.room = Math.max(corners, this.room * 2)), copy = (kind, size, from) => { const a = new kind(size); if (from) a.set(from); return a; };
    this.list = { position: copy(Float32Array, room * 3, old?.position), normal: copy(Int8Array, room * 3, old?.normal), color: copy(Uint16Array, room * 3, old?.color), out: copy(Float32Array, room * 3, old?.out), index: copy(Uint32Array, room * 6, old?.index) };
  }
  get index() {
    return this.list.index.subarray(0, this.used);
  }
  /** Following parts are placed in this frame. */
  at(x, y, z, turn = 0, size = 1) {
    this.base.compose(tmp.set(x, y, z), quat.setFromAxisAngle(out.set(0, 1, 0), turn), nrm.set(size, size, size));
    this.size = size;
    return this;
  }
  /** A frame inside the frame. fn draws, then the old one is back. */
  sub(x, y, z, [rx = 0, ry = 0, rz = 0], fn, size = 1) {
    const before = this.base.clone();
    this.base.multiply(new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V(size, size, size)));
    fn(this);
    this.base.copy(before);
    return this;
  }
  /** One part. rot: [x, y, z] angles. ink: outline in metres, 0 for none. */
  part(name, tint, x, y, z, sx, sy = sx, sz = sx, rot = null, ink = this.ink, shade = this.shade) {
    const s = shape(name), first = this.count;
    if (first + s.count > this.room || this.used + s.index.length > this.room * 6) this.grow(Math.max(first + s.count, Math.ceil((this.used + s.index.length) / 6)));
    const { position, normal, color: colors, out: outs, index } = this.list;
    m4.compose(tmp.set(x, y, z), rot ? quat.setFromEuler(eul.set(rot[0] || 0, rot[1] || 0, rot[2] || 0)) : quat.identity(), nrm.set(sx, sy, sz)).premultiply(this.base);
    m3.getNormalMatrix(m4);
    color.set(tint);
    const span = s.high - s.low || 1, r = Math.min(1, color.r) * 65535, g = Math.min(1, color.g) * 65535, b = Math.min(1, color.b) * 65535;
    for (let i = 0, k = first * 3; i < s.count; i++, k += 3) {
      const dim = 1 - shade * (1 - Math.min(1, ((s.p[i * 3 + 1] - s.low) / span) * 1.35));
      tmp.fromArray(s.p, i * 3).applyMatrix4(m4).toArray(position, k);
      nrm.fromArray(s.n, i * 3).applyMatrix3(m3).normalize();
      normal[k] = Math.round(nrm.x * 127);
      normal[k + 1] = Math.round(nrm.y * 127);
      normal[k + 2] = Math.round(nrm.z * 127);
      out.fromArray(s.soft, i * 3).applyMatrix3(m3).normalize().multiplyScalar(ink).toArray(outs, k);
      colors[k] = r * dim;
      colors[k + 1] = g * dim;
      colors[k + 2] = b * dim;
    }
    this.count += s.count;
    const flip = m4.determinant() < 0;
    for (let i = 0; i < s.index.length; i += 3) {
      index[this.used++] = first + s.index[i];
      index[this.used++] = first + s.index[i + (flip ? 2 : 1)];
      index[this.used++] = first + s.index[i + (flip ? 1 : 2)];
    }
    return this;
  }
  /** Rod between two points. */
  rod(tint, x1, y1, z1, x2, y2, z2, r, name = 'thin', ink = this.ink) {
    const d = new V(x2 - x1, y2 - y1, z2 - z1), l = d.length() || 1e-3, e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.multiplyScalar(1 / l)));
    return this.part(name, tint, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, r * 2, l, r * 2, [e.x, e.y, e.z], ink, 0);
  }
  get triangles() {
    return this.used / 3;
  }
  geometry() {
    const g = new THREE.BufferGeometry(), { position, normal, color: colors, out: outs, index } = this.list, n = this.count * 3;
    g.setAttribute('position', new THREE.BufferAttribute(position.slice(0, n), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(normal.slice(0, n), 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(colors.slice(0, n), 3, true));
    g.setAttribute('aOut', new THREE.BufferAttribute(outs.slice(0, n), 3));
    g.setIndex(new THREE.BufferAttribute(this.count > 65535 ? index.slice(0, this.used) : Uint16Array.from(index.subarray(0, this.used)), 1));
    g.computeBoundingSphere();
    return g;
  }
  /** Solid mesh and outline as two draw calls. count: instanced copies. */
  mesh(stage, { count = 0, ink = true, order = 0 } = {}) {
    const geometry = this.geometry(), { solid, line } = materials(stage), group = new THREE.Group(), list = [];
    for (const material of ink ? [solid, line] : [solid]) {
      const m = count ? new THREE.InstancedMesh(geometry, material, count) : new THREE.Mesh(geometry, material);
      m.matrixAutoUpdate = false;
      m.renderOrder = order;
      if (count) m.frustumCulled = false;
      list.push(m);
      group.add(m);
    }
    if (count && ink) list[1].instanceMatrix = list[0].instanceMatrix;
    group.matrixAutoUpdate = false;
    return {
      group, meshes: list, geometry, triangles: this.triangles * (ink ? 2 : 1) * Math.max(1, count),
      dispose() {
        group.removeFromParent();
        geometry.dispose();
        if (count) for (const m of list) m.dispose();
      },
    };
  }
}

const made = new WeakMap();
/** The shared materials of all batches of one stage. */
export function materials(stage) {
  if (made.has(stage)) return made.get(stage);
  const solid = stage.toon({ vertexColors: true });
  underMowers(solid, stage);
  const line = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  line.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec3 aOut;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += aOut;');
  };
  const set = { solid, line, dispose: () => (solid.dispose(), line.dispose(), made.delete(stage)) };
  made.set(stage, set);
  return set;
}
/** Mowers and clouds throw their shadow on rugs, decks and planks too. */
export function underMowers(material, stage) {
  const { uTime, uTint, uFogColor, uFog, uShift, uClouds, uRainbow, uEvening, uMowA, uMowB } = stage.uniforms;
  return patchMaterial(material, 'mowers', {
    uniforms: { uTime, uTint, uFogColor, uFog, uShift, uClouds, uRainbow, uEvening, uMowA, uMowB },
    vertexHead: 'varying vec3 vLand;',
    world: 'vLand = gfxWorld.xyz;',
    fragmentHead: 'varying vec3 vLand;\n' + DAYLIGHT,
    color: 'if (vLand.y < 0.5) diffuseColor.rgb *= 1.0 - vec3(0.46, 0.42, 0.24) * mowerShade(vLand.xz);',
  });
}
