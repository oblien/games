// Kit meshes (plain arrays from kit/mesh.js) to three.js geometry, plus the two operations the view needs on them: merging and breaking.
import * as THREE from 'three';

/** position f32 x3, normal i8 x4, paint u8 x4 = sRGB colour + finish id. 20 bytes per vertex. */
export function toGeometry(mesh) {
  const n = mesh.pos.length / 3, normal = new Int8Array(n * 4), paint = new Uint8Array(n * 4), g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      normal[i * 4 + k] = Math.round(mesh.normal[i * 3 + k] * 127);
      paint[i * 4 + k] = mesh.color[i * 3 + k];
    }
    paint[i * 4 + 3] = mesh.finish[i];
  }
  g.setAttribute('position', new THREE.BufferAttribute(mesh.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 4, true));
  g.setAttribute('paint', new THREE.BufferAttribute(paint, 4, true));
  g.setIndex(new THREE.BufferAttribute(n > 65535 ? mesh.index : new Uint16Array(mesh.index), 1));
  return g;
}

/** Several placed kit meshes as one. parts: { mesh, x, y, z, yaw (radians) }[] */
export function mergeMeshes(parts) {
  let nv = 0, ni = 0;
  for (const { mesh } of parts) {
    nv += mesh.pos.length / 3;
    ni += mesh.index.length;
  }
  const out = { pos: new Float32Array(nv * 3), normal: new Float32Array(nv * 3), color: new Uint8Array(nv * 3), finish: new Uint8Array(nv), index: new Uint32Array(ni), triangles: ni / 3, min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  let v = 0, t = 0;
  for (const { mesh, x = 0, y = 0, z = 0, yaw = 0 } of parts) {
    const c = Math.cos(yaw), s = Math.sin(yaw), { pos, normal } = mesh, count = pos.length / 3;
    for (let i = 0; i < count; i++) {
      const a = i * 3, b = (v + i) * 3;
      out.pos[b] = x + pos[a] * c + pos[a + 2] * s;
      out.pos[b + 1] = y + pos[a + 1];
      out.pos[b + 2] = z + pos[a + 2] * c - pos[a] * s;
      out.normal[b] = normal[a] * c + normal[a + 2] * s;
      out.normal[b + 1] = normal[a + 1];
      out.normal[b + 2] = normal[a + 2] * c - normal[a] * s;
      for (let k = 0; k < 3; k++) {
        out.min[k] = Math.min(out.min[k], out.pos[b + k]);
        out.max[k] = Math.max(out.max[k], out.pos[b + k]);
      }
    }
    out.color.set(mesh.color, v * 3);
    out.finish.set(mesh.finish, v);
    for (let i = 0; i < mesh.index.length; i++) out.index[t + i] = mesh.index[i] + v;
    v += count;
    t += mesh.index.length;
  }
  return out;
}

/**
 * Breaks a mesh into `pieces` chunks for the burst of a caught hider. Every triangle goes to the nearest of a few seed points, so the
 * chunks look like broken parts of exactly this object. The vertex shader throws them, see BURST in surface.js.
 * @returns {{mesh:any, centres:Float32Array, piece:Float32Array}} piece = xyz of the chunk's middle + its number, per vertex
 */
export function shatter(mesh, pieces = 14, random = Math.random) {
  const { pos, normal, color, finish, index, min, max } = mesh, nt = index.length / 3, seeds = [];
  for (let i = 0; i < pieces; i++) {
    // Seeds sit on real triangles, spread by choosing the farthest of a few candidates.
    let best = null, far = -1;
    for (let k = 0; k < 6; k++) {
      const v = index[Math.floor(random() * nt) * 3] * 3, p = [pos[v], pos[v + 1], pos[v + 2]];
      const d = seeds.length ? Math.min(...seeds.map((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2)) : 1;
      if (d > far) [best, far] = [p, d];
    }
    seeds.push(best);
  }
  const out = { pos: new Float32Array(nt * 9), normal: new Float32Array(nt * 9), color: new Uint8Array(nt * 9), finish: new Uint8Array(nt * 3), index: new Uint32Array(nt * 3), triangles: nt, min, max };
  const owner = new Uint8Array(nt), centres = new Float32Array(pieces * 3), count = new Float32Array(pieces);
  for (let t = 0; t < nt; t++) {
    const m = [0, 0, 0];
    for (let c = 0; c < 3; c++) {
      const s = index[t * 3 + c], d = t * 3 + c;
      for (let k = 0; k < 3; k++) {
        out.pos[d * 3 + k] = pos[s * 3 + k];
        out.normal[d * 3 + k] = normal[s * 3 + k];
        out.color[d * 3 + k] = color[s * 3 + k];
        m[k] += pos[s * 3 + k] / 3;
      }
      out.finish[d] = finish[s];
      out.index[d] = d;
    }
    let best = 0, near = Infinity;
    seeds.forEach((q, i) => {
      const d = (m[0] - q[0]) ** 2 + (m[1] - q[1]) ** 2 + (m[2] - q[2]) ** 2;
      if (d < near) [best, near] = [i, d];
    });
    owner[t] = best;
    count[best]++;
    for (let k = 0; k < 3; k++) centres[best * 3 + k] += m[k];
  }
  for (let i = 0; i < pieces; i++) for (let k = 0; k < 3; k++) centres[i * 3 + k] = count[i] ? centres[i * 3 + k] / count[i] : seeds[i][k];
  const piece = new Float32Array(nt * 12);
  for (let v = 0; v < nt * 3; v++) {
    const o = owner[Math.floor(v / 3)];
    piece.set([centres[o * 3], centres[o * 3 + 1], centres[o * 3 + 2], o], v * 4);
  }
  return { mesh: out, centres, piece };
}
