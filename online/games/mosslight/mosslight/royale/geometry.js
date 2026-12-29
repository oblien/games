import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const cache = new Map();
function shape(id) {
  if (!cache.has(id)) {
    const [key, N, Q] = id.split(':');
    const n = +N || 7;
    let g =
      key === 'box'
        ? new T.BoxGeometry()
        : key === 'round'
          ? new RoundedBoxGeometry(1, 1, 1, 1, 0.15)
          : key === 'sphere'
            ? new T.SphereGeometry(0.5, n, Math.max(4, n / 2))
            : key === 'rock'
              ? new T.DodecahedronGeometry(0.54)
              : new T.CylinderGeometry(0.5 * +Q, 0.5, 1, n);
    if (g.index) g = g.toNonIndexed();
    cache.set(id, g);
  }
  return cache.get(id);
}
const m = new T.Matrix4(),
  v = new T.Vector3(),
  norm = new T.Matrix3(),
  color = new T.Color(),
  q = new T.Quaternion(),
  e = new T.Euler();
export const solid = new T.MeshLambertMaterial({ vertexColors: true });
export const unlit = new T.MeshBasicMaterial({ vertexColors: true });
export class Batch {
  constructor() {
    this.xyz = [];
    this.rgb = [];
    this.normals = [];
  }
  add(id, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) {
    const g = shape(id),
      p = g.attributes.position,
      n = g.attributes.normal;
    q.setFromEuler(e.set(rx, ry, rz, 'YXZ'));
    m.makeRotationFromQuaternion(q)
      .scale(v.set(w, h, d))
      .setPosition(x, y, z);
    norm.getNormalMatrix(m);
    color.set(c);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m);
      this.xyz.push(v.x, v.y, v.z);
      this.rgb.push(color.r, color.g, color.b);
      v.fromBufferAttribute(n, i).applyMatrix3(norm).normalize();
      this.normals.push(v.x, v.y, v.z);
    }
    return this;
  }
  box(...args) {
    return this.add('box', ...args);
  }
  round(...args) {
    return this.add('round', ...args);
  }
  ball(...args) {
    return this.add('sphere:12', ...args);
  }
  rock(...args) {
    return this.add('rock', ...args);
  }
  cone(x, y, z, r, rt, h, c, n = 8, rx = 0, ry = 0, rz = 0) {
    return this.add('cyl:' + n + ':' + rt / r, x, y, z, 2 * r, h, 2 * r, c, rx, ry, rz);
  }
  beam(a, b, w, c) {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      z = b[2] - a[2];
    return this.box(
      a[0] + x * 0.5,
      a[1] + y * 0.5,
      a[2] + z * 0.5,
      w,
      w,
      Math.hypot(x, y, z),
      c,
      -Math.atan2(y, Math.hypot(x, z)),
      Math.atan2(x, z),
    );
  }
  geometry() {
    const geo = new T.BufferGeometry();
    for (const [key, arr] of [
      ['position', this.xyz],
      ['normal', this.normals],
      ['color', this.rgb],
    ])
      geo.setAttribute(key, new T.Float32BufferAttribute(arr, 3));
    this.xyz = this.normals = this.rgb = null;
    return geo;
  }
  mount(parent, mat = solid) {
    const mesh = new T.Mesh(this.geometry(), mat);
    parent.add(mesh);
    return mesh;
  }
}
export function node(parent, x = 0, y = 0, z = 0) {
  const n = new T.Group();
  n.position.set(x, y, z);
  parent.add(n);
  return n;
}
export function texture(canvas) {
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
export function surface(n, h = n) {
  const canvas = document.createElement('canvas');
  canvas.width = n;
  canvas.height = h;
  return canvas.getContext('2d');
}
