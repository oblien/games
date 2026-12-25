// A small software renderer for the models of src/actors, in plain Node: no browser, no slot, about a second per picture.
// It fakes the parts of engine/ink.js the actors use and draws rigs, instances and meshes with simple light, planar shadows and an ink line.
// Only for building and checking models. The real picture comes from dev/look.mjs.
import sharp from 'sharp';
import { Matrix4, Object3D, PerspectiveCamera, Vector2, Vector3, Vector4 } from 'three';

/** Stands in for createInk() */
export function fakeInk({ phone = false } = {}) {
  const layer = () => new Object3D(), mat = new Proxy({}, { get: (_, kind) => ({ kind, isMaterial: true }) });
  const material = (kind, more = {}) => ({ kind, isMaterial: true, uniforms: { ...more.uniforms }, dispose() {} });
  return {
    phone, env: layer(), props: layer(), cast: layer(), rigs: layer(), air: layer(), mat, material, camera: new PerspectiveCamera(34, 16 / 9, 0.3, 420),
    rigDepth: (more) => ({ depth: true, ...more, dispose() {} }), touch() {}, ground: { pool() {}, map: {} },
    uniforms: { elapsed: { value: 0 }, dusk: { value: 0 }, snow: { value: 0 }, fires: { value: Array.from({ length: 6 }, () => new Vector4()) }, lightDir: { value: new Vector3(-0.45, 0.78, 0.44).normalize() }, stepPixel: { value: new Vector2() } },
  };
}
const M = new Matrix4(), P = new Vector3();
/** Calls triangle(world a, b, c, colour a, b, c, normal a, b, c, kind) for everything visible */
function each(ink, fn) {
  const seen = (o) => {
    for (let p = o; p; p = p.parent) if (!p.visible) return false;
    return true;
  };
  for (const layer of ['env', 'props', 'cast', 'rigs', 'air']) {
    ink[layer].updateMatrixWorld(true);
    ink[layer].traverse((o) => {
      if (!o.isMesh || !seen(o)) return;
      const g = o.geometry, a = g.attributes, pos = a.position.array, col = a.pigment?.array, nor = a.normal?.array, fin = a.finishId?.array, idx = g.index.array, kind = o.material?.kind ?? 'plain', n = pos.length / 3;
      const W = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
      const scale = nor instanceof Int8Array ? 127 : 1;
      const run = (matrixOf, dyeOf) => {
        for (let i = 0; i < n; i++) {
          const e = matrixOf(i), x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
          W[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12];
          W[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
          W[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          if (nor) {
            const sx = e[0] ** 2 + e[1] ** 2 + e[2] ** 2 || 1, sy = e[4] ** 2 + e[5] ** 2 + e[6] ** 2 || 1, sz = e[8] ** 2 + e[9] ** 2 + e[10] ** 2 || 1;
            const nx = nor[i * 3] / scale / sx, ny = nor[i * 3 + 1] / scale / sy, nz = nor[i * 3 + 2] / scale / sz;
            const X = e[0] * nx + e[4] * ny + e[8] * nz, Y = e[1] * nx + e[5] * ny + e[9] * nz, Z = e[2] * nx + e[6] * ny + e[10] * nz, l = Math.hypot(X, Y, Z) || 1;
            N[i * 3] = X / l; N[i * 3 + 1] = Y / l; N[i * 3 + 2] = Z / l;
          }
          const d = dyeOf?.(i), r = col ? col[i * 3] / 255 : 0.7, gg = col ? col[i * 3 + 1] / 255 : 0.7, b = col ? col[i * 3 + 2] / 255 : 0.7;
          if (d) { C[i * 3] = Math.min(1, d[0] * gg * 2); C[i * 3 + 1] = Math.min(1, d[1] * gg * 2); C[i * 3 + 2] = Math.min(1, d[2] * gg * 2); }
          else { C[i * 3] = r; C[i * 3 + 1] = gg; C[i * 3 + 2] = b; }
        }
        for (let t = 0; t < idx.length; t += 3) fn(W, N, C, idx[t], idx[t + 1], idx[t + 2], kind, fin ? fin[idx[t]] : 0, layer);
      };
      const map = o.material?.uniforms?.rigMap?.value;
      if (map && a.slot) {
        const data = map.image.data, width = map.image.width, parts = o.material.uniforms.rigParts.value, mats = Array.from({ length: parts }, () => new Float32Array(16));
        for (let k = 0; k < g.instanceCount; k++) {
          const slot = a.slot.array[k];
          for (let p = 0; p < parts; p++) {
            const f = (slot * width + p * 3) * 4, e = mats[p];
            e[0] = data[f]; e[4] = data[f + 1]; e[8] = data[f + 2]; e[12] = data[f + 3];
            e[1] = data[f + 4]; e[5] = data[f + 5]; e[9] = data[f + 6]; e[13] = data[f + 7];
            e[2] = data[f + 8]; e[6] = data[f + 9]; e[10] = data[f + 10]; e[14] = data[f + 11];
          }
          run((i) => mats[a.part.array[i]], (i) => {
            const d = a.dye.array[i];
            if (d < 0.5) return null;
            const f = (slot * width + parts * 3 + d - 1) * 4;
            return [data[f], data[f + 1], data[f + 2]];
          });
        }
      } else if (o.isInstancedMesh) {
        for (let k = 0; k < o.count; k++) {
          M.fromArray(o.instanceMatrix.array, k * 16).premultiply(o.matrixWorld);
          const e = M.elements.slice();
          run(() => e, a.dye && o.instanceColor ? () => [o.instanceColor.array[k * 3], o.instanceColor.array[k * 3 + 1], o.instanceColor.array[k * 3 + 2]] : null);
        }
      } else run(() => o.matrixWorld.elements);
    });
  }
}
/** @returns {Promise<string>} file. o: { width, height, camera, file, ground: height function or null, sky, line } */
export async function raster(ink, { width = 960, height = 540, camera, file, ground = () => 0, floor = 0x8fae58, sky = 0xdcebd8, line = true, shadow = true, over = 2, quality = 88, alpha = false } = {}) {
  const w = width * over, h = height * over, depth = new Float32Array(w * h).fill(1e9), pic = new Float32Array(w * h * 3), shade = new Uint8Array(w * h), what = new Uint8Array(w * h);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  const V = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements, light = ink.uniforms.lightDir.value;
  const rgb = (c) => [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255], F = rgb(floor), K = rgb(sky);
  const eye = camera.position;
  // Ground by ray casting, two steps are enough for gentle hills.
  const dirs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => new Vector3(x, y, 0.5).unproject(camera).sub(eye));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x + 0.5) / w, v = 1 - (y + 0.5) / h, i = y * w + x;
    const dx = (dirs[0].x * (1 - u) + dirs[1].x * u) * (1 - v) + (dirs[2].x * (1 - u) + dirs[3].x * u) * v, dy = (dirs[0].y * (1 - u) + dirs[1].y * u) * (1 - v) + (dirs[2].y * (1 - u) + dirs[3].y * u) * v, dz = (dirs[0].z * (1 - u) + dirs[1].z * u) * (1 - v) + (dirs[2].z * (1 - u) + dirs[3].z * u) * v;
    pic.set(K, i * 3);
    if (!ground || dy > -1e-4) continue;
    let gy = 0, t = 0;
    for (let k = 0; k < 3; k++) { t = (gy - eye.y) / dy; gy = ground(eye.x + dx * t, eye.z + dz * t); }
    const X = eye.x + dx * t, Z = eye.z + dz * t, q = 0.94 + 0.05 * Math.sin(X * 0.9) * Math.sin(Z * 0.8 + X * 0.3) + 0.03 * Math.sin(X * 3.1 + Z * 2.3);
    pic[i * 3] = F[0] * q; pic[i * 3 + 1] = F[1] * q; pic[i * 3 + 2] = F[2] * q;
    depth[i] = Math.hypot(X - eye.x, gy - eye.y, Z - eye.z);
    what[i] = 1;
  }
  let triangles = 0;
  const s = [0, 1, 2].map(() => ({ x: 0, y: 0, w: 0, d: 0 }));
  const project = (o, x, y, z) => {
    const cw = V[3] * x + V[7] * y + V[11] * z + V[15];
    o.w = cw;
    o.x = ((V[0] * x + V[4] * y + V[8] * z + V[12]) / cw * 0.5 + 0.5) * w;
    o.y = (0.5 - (V[1] * x + V[5] * y + V[9] * z + V[13]) / cw * 0.5) * h;
    o.d = Math.hypot(x - eye.x, y - eye.y, z - eye.z);
  };
  const fill = (put) => {
    const [a, b, c] = s;
    if (a.w < 0.2 || b.w < 0.2 || c.w < 0.2) return;
    const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x))), x1 = Math.min(w - 1, Math.ceil(Math.max(a.x, b.x, c.x))), y0 = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y))), y1 = Math.min(h - 1, Math.ceil(Math.max(a.y, b.y, c.y)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const u = ((b.x - px) * (c.y - py) - (b.y - py) * (c.x - px)) / area, v = ((c.x - px) * (a.y - py) - (c.y - py) * (a.x - px)) / area, t = 1 - u - v;
      if (u < -1e-4 || v < -1e-4 || t < -1e-4) continue;
      put(y * w + x, u, v, t, u * a.d + v * b.d + t * c.d);
    }
  };
  const todo = [];
  each(ink, (W, N, C, a, b, c, kind, finish, layer) => {
    triangles++;
    const p = [a, b, c].map((i) => [W[i * 3], W[i * 3 + 1], W[i * 3 + 2]]);
    // shadow on the ground
    if (shadow && ground && layer !== 'air' && layer !== 'env') {
      p.forEach((q, i) => {
        const gy = ground(q[0], q[2]), t = (q[1] - gy) / light.y;
        project(s[i], q[0] - light.x * t, gy + 0.01, q[2] - light.z * t);
      });
      fill((i, u, v, t, d) => { if (what[i] === 1 && Math.abs(depth[i] - d) < 0.6) shade[i] = 1; });
    }
    p.forEach((q, i) => project(s[i], ...q));
    const flatN = [0, 0, 0], e1 = p[1].map((v, i) => v - p[0][i]), e2 = p[2].map((v, i) => v - p[0][i]);
    flatN[0] = e1[1] * e2[2] - e1[2] * e2[1]; flatN[1] = e1[2] * e2[0] - e1[0] * e2[2]; flatN[2] = e1[0] * e2[1] - e1[1] * e2[0];
    const l = Math.hypot(...flatN) || 1, view = [eye.x - p[0][0], eye.y - p[0][1], eye.z - p[0][2]], side = flatN[0] * view[0] + flatN[1] * view[1] + flatN[2] * view[2] < 0 ? -1 : 1;
    const draw = (i, u, v, t, d) => {
      if (d >= depth[i]) return;
      let x = N[a * 3] * u + N[b * 3] * v + N[c * 3] * t, y = N[a * 3 + 1] * u + N[b * 3 + 1] * v + N[c * 3 + 1] * t, z = N[a * 3 + 2] * u + N[b * 3 + 2] * v + N[c * 3 + 2] * t;
      if (Math.hypot(x, y, z) < 0.1) { x = (flatN[0] / l) * side; y = (flatN[1] / l) * side; z = (flatN[2] / l) * side; }
      else { const k = Math.hypot(x, y, z), f = x * view[0] + y * view[1] + z * view[2] < 0 ? -1 / k : 1 / k; x *= f; y *= f; z *= f; }
      const key = Math.max(0, x * light.x + y * light.y + z * light.z), up = 0.5 + 0.5 * y, glow = finish === 10 || finish === 7 || kind === 'flat';
      const lit = [0, 1, 2].map((k) => {
        const base = C[a * 3 + k] * u + C[b * 3 + k] * v + C[c * 3 + k] * t, sky = [0.33, 0.42, 0.52][k], ground = [0.3, 0.2, 0.17][k], sun = [1.1, 0.95, 0.72][k];
        return glow ? base : Math.sqrt(Math.min(1, base * base * (ground + (sky - ground) * up + 0.1 + sun * key)));
      });
      if (layer === 'air') {
        const m = kind === 'smoke' ? 0.35 : 0.45;
        for (let k = 0; k < 3; k++) pic[i * 3 + k] = pic[i * 3 + k] * (1 - m) + (kind === 'smoke' ? 0.92 : lit[k]) * m;
        return;
      }
      depth[i] = d;
      what[i] = 2;
      pic[i * 3] = lit[0]; pic[i * 3 + 1] = lit[1]; pic[i * 3 + 2] = lit[2];
    };
    if (layer === 'air') todo.push([s.map((q) => ({ ...q })), draw]);
    else fill(draw);
  });
  for (const [points, draw] of todo) { points.forEach((q, i) => Object.assign(s[i], q)); fill(draw); }
  const out = Buffer.alloc(w * h * (alpha ? 4 : 3));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    let k = what[i] === 1 && shade[i] ? 0.62 : 1;
    if (line && x && y && x < w - 1 && y < h - 1) {
      const d = depth[i], e = Math.max(depth[i - 1], depth[i + 1], depth[i - w], depth[i + w]) - d;
      if (e > 0.09 && d < 1e8) k *= 0.45;
    }
    const c = alpha ? 4 : 3;
    for (let q = 0; q < 3; q++) out[i * c + q] = Math.max(0, Math.min(255, pic[i * 3 + q] * 255 * (k < 1 ? k + (q === 2 ? 0.06 : 0) : 1)));
    if (alpha) out[i * 4 + 3] = what[i] === 2 ? 255 : what[i] === 1 && shade[i] ? 90 : 0;
  }
  const image = sharp(out, { raw: { width: w, height: h, channels: alpha ? 4 : 3 } }).resize(width, height);
  await (file.endsWith('.png') ? image.png() : file.endsWith('.webp') ? image.webp({ quality }) : image.jpeg({ quality })).toFile(file);
  return { file, triangles };
}
