// Tiny software renderer: looks at rigs and v.put batches in Node, without a browser slot.
import sharp from '/home/games/node_modules/sharp/lib/index.js';
import { InstancedMesh } from 'three';
import * as core from '/home/games/online/games/odbrana-3d/src/view/engine/core.js';
import { Rigs } from '/home/games/online/games/odbrana-3d/src/view/actors/rig.js';
core.Ut(); core.$t(); core.Oi();
export { core };
const group = () => { const list = []; return { list, number: 0, add(...a) { if (a[6] > 0) list.push(a); this.number++; } }; };
export function fakeView({ groundY = () => 0 } = {}) {
  const v = {
    batches: new Map(), actors: { add() {}, remove() {} }, material: { userData: {}, vertexShader: '', uniforms: {} }, sunMaterial: { userData: {}, vertexShader: '', uniforms: {} },
    sparks: group(), dust: group(), shadow: group(), lamps: [], lamp() {}, guard() {}, contact(x, y, z, r, s = 0.8, a = 0.64) { this.shadow.add(x, y + 1.8, z, r * 1.19, r * s, 657424, a, -1.7, 0, true); }, visible: () => true, time: 1, groundY, scale: 1.3, software: false, trails: { record() {} },
    xy: (x, y, z) => ({ x: x * 1.3, y: z * 0.8 - y }),
    put(key, m, build) {
      let b = v.batches.get(key);
      if (!b) { const g = new core.Rd(); build(g); b = { mesh: new InstancedMesh(g.done(), null, 4096), used: 0 }; v.batches.set(key, b); }
      b.mesh.setMatrixAt(b.used++, m);
    },
    reset() { for (const b of v.batches.values()) b.used = 0; for (const s of [v.sparks, v.dust, v.shadow]) { s.list.length = 0; s.number = 0; } },
  };
  return v;
}
export async function shot(v, R, file, { w = 1200, h = 700, scale = 4, pitch = 0.62, yaw = 0, cx = 0, cy = 20, cz = 0, bg = [96, 128, 70], ss = 2, sprites = true } = {}) {
  const W = w * ss, H = h * ss, S = scale * ss, img = new Float32Array(W * H * 3), zb = new Float32Array(W * H).fill(-1e9);
  for (let i = 0; i < W * H; i++) { img[i * 3] = bg[0]; img[i * 3 + 1] = bg[1]; img[i * 3 + 2] = bg[2]; }
  const cp = Math.cos(pitch), sp = Math.sin(pitch), cw = Math.cos(yaw), sw = Math.sin(yaw), sun = [0.52, 0.71, -0.38 + 0.8];
  const L = Math.hypot(...sun); sun.forEach((x, i) => (sun[i] = x / L));
  const proj = (x, y, z) => { x -= cx; y -= cy; z -= cz; const X = cw * x - sw * z, Z = sw * x + cw * z; return [W / 2 + X * S, H / 2 + (Z * sp - y * cp) * S, y * sp + Z * cp]; };
  let tris = 0;
  for (const s of sprites ? v.shadow.list : []) blob(s, false);
  for (const [, { mesh, used }] of v.batches) {
    const g = mesh.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.paint.array, B = g.attributes.rig?.array, I = g.index.array, M = mesh.instanceMatrix.array, n = P.length / 3;
    const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n), col = new Float32Array(n * 3);
    for (let k = 0; k < used; k++) {
      const m = k * 16;
      for (let i = 0; i < n; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
        let a;
        if (B) { const o = M[m] * 4 + (B[i * 4] - 1) * 12, D = R.data; a = [D[o], D[o + 1], D[o + 2], D[o + 3], D[o + 4], D[o + 5], D[o + 6], D[o + 7], D[o + 8], D[o + 9], D[o + 10], D[o + 11]]; }
        else a = [M[m], M[m + 4], M[m + 8], M[m + 12], M[m + 1], M[m + 5], M[m + 9], M[m + 13], M[m + 2], M[m + 6], M[m + 10], M[m + 14]];
        const q = proj(a[0] * x + a[1] * y + a[2] * z + a[3], a[4] * x + a[5] * y + a[6] * z + a[7], a[8] * x + a[9] * y + a[10] * z + a[11]);
        sx[i] = q[0]; sy[i] = q[1]; sz[i] = q[2];
        const l0 = a[0] ** 2 + a[4] ** 2 + a[8] ** 2 || 1, l1 = a[1] ** 2 + a[5] ** 2 + a[9] ** 2 || 1, l2 = a[2] ** 2 + a[6] ** 2 + a[10] ** 2 || 1;
        let ux = (a[0] * nx) / l0 + (a[1] * ny) / l1 + (a[2] * nz) / l2, uy = (a[4] * nx) / l0 + (a[5] * ny) / l1 + (a[6] * nz) / l2, uz = (a[8] * nx) / l0 + (a[9] * ny) / l1 + (a[10] * nz) / l2;
        const len = Math.hypot(ux, uy, uz) || 1; ux /= len; uy /= len; uz /= len;
        const kind = C[i * 4 + 3];
        let vz = uy * sp + uz * cp; if (vz < 0 && (kind === 15 || kind === 20 || kind === 4)) { ux = -ux; uy = -uy; uz = -uz; }
        const d = Math.max(0, ux * sun[0] + uy * sun[1] + uz * sun[2]), lit = kind === 8 ? 1.6 : 0.42 + 0.2 * uy + 0.75 * d;
        let r = C[i * 4] / 255, gg = C[i * 4 + 1] / 255, b = C[i * 4 + 2] / 255;
        if (B && B[i * 4 + 1]) { const t = m + [1, 4, 8][B[i * 4 + 1] - 1]; r = Math.min(1, M[t] * r * 2); gg = Math.min(1, M[t + 1] * gg * 2); b = Math.min(1, M[t + 2] * b * 2); }
        if (B) { const hu = M[m + 12] * 0.72, ic = M[m + 13] * 0.66; r += (1 - r) * hu; gg += (0.96 - gg) * hu; b += (0.86 - b) * hu; r += (0.62 - r) * ic; gg += (0.87 - gg) * ic; b += (1 - b) * ic; }
        for (let c = 0; c < 3; c++) col[i * 3 + c] = 255 * Math.min(1, Math.pow([r, gg, b][c] ** 2 * lit * 1.35, 0.48));
      }
      for (let t = 0; t < I.length; t += 3) { tris++; tri(I[t], I[t + 1], I[t + 2]); }
    }
    function tri(a, b, c) {
      const ax = sx[a], ay = sy[a], bx = sx[b], by = sy[b], qx = sx[c], qy = sy[c], area = (bx - ax) * (qy - ay) - (by - ay) * (qx - ax);
      if (Math.abs(area) < 1e-6) return;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, qx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, qx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, qy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, qy)));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5, u = ((bx - px) * (qy - py) - (by - py) * (qx - px)) / area, s = ((qx - px) * (ay - py) - (qy - py) * (ax - px)) / area, r = 1 - u - s;
        if (u < 0 || s < 0 || r < 0) continue;
        const z = u * sz[a] + s * sz[b] + r * sz[c], o = y * W + x;
        if (z <= zb[o]) continue;
        zb[o] = z;
        for (let i = 0; i < 3; i++) img[o * 3 + i] = u * col[a * 3 + i] + s * col[b * 3 + i] + r * col[c * 3 + i];
      }
    }
  }
  function blob([x, y, z, rx, ry, c, al, inner = -2.2, rot = 0, flat], glow) {
    const q = proj(x, y, z), ax = rx * S, ay = (flat ? ry * sp : ry) * S, co = Math.cos(rot), si = Math.sin(rot), e = Math.max(ax, ay);
    for (let j = Math.max(0, Math.floor(q[1] - e)); j <= Math.min(H - 1, q[1] + e); j++) for (let i = Math.max(0, Math.floor(q[0] - e)); i <= Math.min(W - 1, q[0] + e); i++) {
      const dx = i - q[0], dy = -(j - q[1]), u = (co * dx + si * dy) / ax, w = (-si * dx + co * dy) / ay, r = u * u + w * w;
      if (r > 1) continue;
      const o = j * W + i;
      if (zb[o] > q[2] + 6) continue;
      const k = Math.min(1, al * (inner < 0 ? (1 - r) ** -inner : inner > 0 ? (r > inner ? 1 : 0) : 1));
      for (let t = 0; t < 3; t++) { const cc = (c >> (16 - 8 * t)) & 255; img[o * 3 + t] = glow ? Math.min(255, img[o * 3 + t] + cc * k) : img[o * 3 + t] * (1 - k) + cc * k; }
    }
  }
  if (sprites) { for (const s of v.dust.list) blob(s, false); for (const s of v.sparks.list) blob(s, true); }
  const out = Buffer.alloc(W * H * 3);
  for (let i = 0; i < out.length; i++) out[i] = Math.max(0, Math.min(255, img[i]));
  await sharp(out, { raw: { width: W, height: H, channels: 3 } }).resize(w, h).jpeg({ quality: 90 }).toFile(file);
  return { calls: [...v.batches.values()].filter((b) => b.used).length, tris };
}
export { Rigs };
