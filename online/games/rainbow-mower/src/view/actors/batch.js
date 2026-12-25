// Everything rigid that comes and goes (animals, items, crowns, stars, coins) in ONE mesh plus its outline: 2 draw calls.
// Parts are small vertex lists. Every frame the visible ones are transformed on the CPU into one buffer, about 3,000 vertices
// in a normal scene, which costs less than the draw calls would. Never allocates after start-up.
//   batch.begin(); pose.at(x, y, z, yaw).move(0, 1, 0).turnX(0.3); batch.add('gooseHead', pose, tint); batch.end();
import * as THREE from 'three';
import { flatten, hullMaterial } from '../bake.js';

/** A small matrix stack. All calls return the pose, so they chain. */
export class Pose {
  constructor(depth = 8) {
    this.list = Array.from({ length: depth }, () => new Float32Array(12)); // 3 x 4, column major: x axis, y axis, z axis, place
    this.top = 0;
    this.m = this.list[0];
  }
  at(x, y, z, yaw = 0, s = 1) {
    this.top = 0;
    const m = (this.m = this.list[0]), c = Math.cos(yaw) * s, n = Math.sin(yaw) * s;
    m[0] = c; m[1] = 0; m[2] = -n; m[3] = 0; m[4] = s; m[5] = 0; m[6] = n; m[7] = 0; m[8] = c; m[9] = x; m[10] = y; m[11] = z;
    return this;
  }
  /** Start from the world matrix of a three.js object. */
  from(e) {
    this.top = 0;
    const m = (this.m = this.list[0]);
    m[0] = e[0]; m[1] = e[1]; m[2] = e[2]; m[3] = e[4]; m[4] = e[5]; m[5] = e[6]; m[6] = e[8]; m[7] = e[9]; m[8] = e[10]; m[9] = e[12]; m[10] = e[13]; m[11] = e[14];
    return this;
  }
  push() {
    const next = this.list[++this.top];
    next.set(this.m);
    this.m = next;
    return this;
  }
  pop() {
    this.m = this.list[--this.top];
    return this;
  }
  move(x, y, z) {
    const m = this.m;
    m[9] += m[0] * x + m[3] * y + m[6] * z; m[10] += m[1] * x + m[4] * y + m[7] * z; m[11] += m[2] * x + m[5] * y + m[8] * z;
    return this;
  }
  mix(i, j, a) {
    const m = this.m, c = Math.cos(a), s = Math.sin(a);
    for (let k = 0; k < 3; k++) { const p = m[i + k], q = m[j + k]; m[i + k] = p * c + q * s; m[j + k] = q * c - p * s; }
    return this;
  }
  turnX(a) { return this.mix(3, 6, a); }
  turnY(a) { return this.mix(6, 0, a); }
  turnZ(a) { return this.mix(0, 3, a); }
  scale(x, y = x, z = x) {
    const m = this.m;
    m[0] *= x; m[1] *= x; m[2] *= x; m[3] *= y; m[4] *= y; m[5] *= y; m[6] *= z; m[7] *= z; m[8] *= z;
    return this;
  }
}

/**
 * @param {THREE.Scene} scene @param {THREE.Material} material with vertexColors
 * @param {Record<string, (g:THREE.Group)=>void>} library builders of the parts, melted on first use
 * @param {{vertices?:number}} [options]
 */
export function createBatch(scene, material, library, { vertices = 12000 } = {}) {
  const parts = new Map(), corners = vertices * 5;
  const position = new Float32Array(vertices * 3), normal = new Int8Array(vertices * 4), color = new Uint8Array(vertices * 4), hull = new Int16Array(vertices * 4), index = new Uint16Array(corners), ink = new Uint16Array(corners);
  const dynamic = (list, size, norm = false) => new THREE.BufferAttribute(list, size, norm).setUsage(THREE.DynamicDrawUsage);
  const A = { position: dynamic(position, 3), normal: dynamic(normal, 4, true), color: dynamic(color, 4, true), aHull: dynamic(hull, 4, true) }, I = dynamic(index, 1), K = dynamic(ink, 1);
  const geometry = new THREE.BufferGeometry(), lines = new THREE.BufferGeometry();
  geometry.setAttribute('position', A.position).setAttribute('normal', A.normal).setAttribute('color', A.color).setIndex(I);
  lines.setAttribute('position', A.position).setAttribute('aHull', A.aHull).setIndex(K);
  const mesh = new THREE.Mesh(geometry, material), outline = new THREE.Mesh(lines, hullMaterial('mesh'));
  for (const m of [mesh, outline]) {
    m.frustumCulled = false;
    m.matrixAutoUpdate = false;
    m.renderOrder = 2;
    m.visible = false;
    scene.add(m);
  }
  mesh.name = 'animals and things';
  let v = 0, i = 0, k = 0;
  function part(name) {
    let p = parts.get(name);
    if (p) return p;
    const g = new THREE.Group();
    library[name](g);
    const f = flatten(g, { outline: 0.032 });
    // Colours are kept linear in 8 bits, normals and outlines as small integers.
    p = { n: f.bone.length, position: f.position, normal: f.normal, hull: f.hull, color: Uint8Array.from(f.color, (c) => Math.min(255, Math.round(c * 255))), mask: f.mask, index: f.index, ink: f.ink };
    parts.set(name, p);
    return p;
  }
  const clamp = (x) => (x > 1 ? 1 : x < -1 ? -1 : x);
  return {
    mesh, outline, part,
    begin: () => (v = i = k = 0),
    /**
     * @param {string} name @param {Pose} pose
     * @param {THREE.Color|null} [tint] colour of everything marked with { mask: true } @param {number} [flash] 0..1 towards white
     */
    add(name, pose, tint = null, flash = 0) {
      const p = part(name), m = pose.m;
      if (v + p.n > vertices || i + p.index.length > corners) return;
      const l = 1 / (Math.cbrt(Math.abs(m[0] * (m[4] * m[8] - m[5] * m[7]) - m[3] * (m[1] * m[8] - m[2] * m[7]) + m[6] * (m[1] * m[5] - m[2] * m[4]))) || 1), P = p.position, N = p.normal, H = p.hull, C = p.color;
      const tr = tint ? tint.r * 255 : 0, tg = tint ? tint.g * 255 : 0, tb = tint ? tint.b * 255 : 0;
      for (let q = 0; q < p.n; q++) {
        const a = q * 3, o = v + q, x = P[a], y = P[a + 1], z = P[a + 2], nx = N[a] * l, ny = N[a + 1] * l, nz = N[a + 2] * l, hx = H[a], hy = H[a + 1], hz = H[a + 2], b = o * 3, d = o * 4;
        position[b] = m[0] * x + m[3] * y + m[6] * z + m[9];
        position[b + 1] = m[1] * x + m[4] * y + m[7] * z + m[10];
        position[b + 2] = m[2] * x + m[5] * y + m[8] * z + m[11];
        normal[d] = clamp(m[0] * nx + m[3] * ny + m[6] * nz) * 127;
        normal[d + 1] = clamp(m[1] * nx + m[4] * ny + m[7] * nz) * 127;
        normal[d + 2] = clamp(m[2] * nx + m[5] * ny + m[8] * nz) * 127;
        hull[d] = clamp(m[0] * hx + m[3] * hy + m[6] * hz) * 32767;
        hull[d + 1] = clamp(m[1] * hx + m[4] * hy + m[7] * hz) * 32767;
        hull[d + 2] = clamp(m[2] * hx + m[5] * hy + m[8] * hz) * 32767;
        const own = tint && p.mask[q];
        color[d] = (own ? tr : C[a]) * (1 - flash) + 255 * flash;
        color[d + 1] = (own ? tg : C[a + 1]) * (1 - flash) + 255 * flash;
        color[d + 2] = (own ? tb : C[a + 2]) * (1 - flash) + 255 * flash;
        color[d + 3] = 255;
      }
      for (let q = 0; q < p.index.length; q++) index[i++] = p.index[q] + v;
      for (let q = 0; q < p.ink.length; q++) ink[k++] = p.ink[q] + v;
      v += p.n;
    },
    end() {
      mesh.visible = outline.visible = v > 0;
      if (!v) return;
      for (const [a, n] of [[A.position, v * 3], [A.normal, v * 4], [A.color, v * 4], [A.aHull, v * 4], [I, i], [K, k]]) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, n);
        a.needsUpdate = true;
      }
      geometry.setDrawRange(0, i);
      lines.setDrawRange(0, k);
    },
    stats: () => ({ vertices: v, triangles: (i + k) / 3 }),
    dispose() {
      mesh.removeFromParent();
      outline.removeFromParent();
      geometry.dispose();
      lines.dispose();
    },
  };
}
