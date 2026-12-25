// Draws meshes without a browser: sun with shadows, sky light, lamps, fog. One picture takes about a second and needs no slot.
// It is a look at shapes, colours and composition, not the final material.
import sharp from 'sharp';
import { FINISH, rgb } from '../src/kit/mesh.js';

const lin = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
const toLin = (c) => [(rgb(c) >> 16) & 255, (rgb(c) >> 8) & 255, rgb(c) & 255].map((v) => lin[v]);
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((a) => a / l); };

/**
 * @param {{mesh:any, x?:number, y?:number, z?:number, yaw?:number, cast?:boolean}[]} items yaw in radians
 * @param {{width?:number, height?:number, from:number[], to:number[], fov?:number, look?:any, lamps?:any[], ortho?:number, shadows?:number}} o
 *   ortho = visible height in metres instead of perspective. look = look.js of a world
 * @returns {{data:Buffer, width:number, height:number}}
 */
export function render(items, { width = 960, height = 540, from, to, fov = 56, look = {}, lamps = [], ortho = 0, shadows = 1600 }) {
  const f = norm([to[0] - from[0], to[1] - from[1], to[2] - from[2]]), side = Math.abs(f[1]) > 0.999 ? [1, 0, 0] : norm([-f[2], 0, f[0]]), up = [side[1] * f[2] - side[2] * f[1], side[2] * f[0] - side[0] * f[2], side[0] * f[1] - side[1] * f[0]];
  const S = look.sun ?? {}, az = ((S.azimuth ?? 40) * Math.PI) / 180, el = ((S.elevation ?? 48) * Math.PI) / 180, sun = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  const sunC = toLin(S.color ?? '#fff0d6').map((v) => (v * (S.intensity ?? 2.6)) / Math.PI * 1.1), K = look.sky ?? {}, skyC = toLin(K.light ?? '#b9dcff').map((v) => v * (K.intensity ?? 1.1) * 0.55), groundC = toLin(K.ground ?? '#7f8f5e').map((v) => v * (K.intensity ?? 1.1) * 0.55);
  const back = toLin(look.fog?.color ?? '#c4e8ff'), fogN = look.fog?.near ?? 1e3, fogF = look.fog?.far ?? 2e3, expo = look.post?.exposure ?? 1;
  // World-space triangles
  const tris = [];
  let count = 0;
  for (const it of items) {
    const { pos, normal, color, finish, index } = it.mesh, c = Math.cos(it.yaw ?? 0), s = Math.sin(it.yaw ?? 0), n = pos.length / 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const [x, y, z, a, b, d] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2]];
      P[i * 3] = x * c + z * s + (it.x ?? 0);
      P[i * 3 + 1] = y + (it.y ?? 0);
      P[i * 3 + 2] = z * c - x * s + (it.z ?? 0);
      N[i * 3] = a * c + d * s;
      N[i * 3 + 1] = b;
      N[i * 3 + 2] = d * c - a * s;
    }
    tris.push({ P, N, color, finish, index, cast: it.cast !== false });
    count += index.length / 3;
  }
  /** project writes camera space (right, up, depth). focal > 0 = perspective with near-plane clipping, 0 = already in pixels */
  const NEAR = 0.05;
  const fill = (W, H, focal, project, put) => {
    const one = (A, B, C, wa, wb, wc, a, b, c, t) => {
      const px = (v) => (focal ? W / 2 + (v[0] * focal) / v[2] : v[0]), py = (v) => (focal ? H / 2 - (v[1] * focal) / v[2] : v[1]);
      const ax = px(A), ay = py(A), bx = px(B), by = py(B), cx = px(C), cy = py(C), area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (!(area < -1e-9)) return;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          let u = ((x + 0.5 - ax) * (cy - ay) - (cx - ax) * (y + 0.5 - ay)) / area, v = ((bx - ax) * (y + 0.5 - ay) - (x + 0.5 - ax) * (by - ay)) / area, w = 1 - u - v, z;
          if (u < 0 || v < 0 || w < 0) continue;
          if (focal) {
            z = 1 / (w / A[2] + u / B[2] + v / C[2]);
            w *= z / A[2];
            u *= z / B[2];
            v *= z / C[2];
          } else z = w * A[2] + u * B[2] + v * C[2];
          if (wa) put(y * W + x, w * wa[0] + u * wb[0] + v * wc[0], w * wa[1] + u * wb[1] + v * wc[1], w * wa[2] + u * wb[2] + v * wc[2], a, b, c, z, t);
          else put(y * W + x, w, u, v, a, b, c, z, t);
        }
    };
    for (const t of tris) {
      const n = t.P.length / 3, Q = new Float32Array(n * 3), at = (i) => [Q[i * 3], Q[i * 3 + 1], Q[i * 3 + 2]];
      for (let i = 0; i < n; i++) project(t.P[i * 3], t.P[i * 3 + 1], t.P[i * 3 + 2], Q, i * 3);
      for (let k = 0; k < t.index.length; k += 3) {
        const a = t.index[k], b = t.index[k + 1], c = t.index[k + 2], behind = !focal ? 0 : (Q[a * 3 + 2] < NEAR) + (Q[b * 3 + 2] < NEAR) + (Q[c * 3 + 2] < NEAR);
        if (behind === 3) continue;
        if (!behind) {
          one(at(a), at(b), at(c), null, null, null, a, b, c, t);
          continue;
        }
        const v = [[at(a), [1, 0, 0]], [at(b), [0, 1, 0]], [at(c), [0, 0, 1]]], poly = [];
        for (let e = 0; e < 3; e++) {
          const [p, pw] = v[e], [q, qw] = v[(e + 1) % 3];
          if (p[2] >= NEAR) poly.push(v[e]);
          if (p[2] >= NEAR !== q[2] >= NEAR) {
            const s = (NEAR - p[2]) / (q[2] - p[2]);
            poly.push([p.map((o, i) => o + (q[i] - o) * s), pw.map((o, i) => o + (qw[i] - o) * s)]);
          }
        }
        for (let e = 2; e < poly.length; e++) one(poly[0][0], poly[e - 1][0], poly[e][0], poly[0][1], poly[e - 1][1], poly[e][1], a, b, c, t);
      }
    }
  };
  // Sun depth map around the target
  let sunMap = null, sunProject = null;
  if (shadows) {
    const r = ortho ? ortho * 0.9 : 26, su = norm([sun[2], 0, -sun[0]]), sv = [sun[1] * su[2] - sun[2] * su[1], sun[2] * su[0] - sun[0] * su[2], sun[0] * su[1] - sun[1] * su[0]], mid = ortho ? to : [from[0] + f[0] * 12, 0, from[2] + f[2] * 12];
    sunMap = new Float32Array(shadows * shadows).fill(1e9);
    sunProject = (x, y, z, Q, i) => {
      const a = x - mid[0], b = y - mid[1], c = z - mid[2];
      Q[i] = ((a * su[0] + b * su[1] + c * su[2]) / r + 1) * 0.5 * shadows;
      Q[i + 1] = (1 - ((a * sv[0] + b * sv[1] + c * sv[2]) / r + 1) * 0.5) * shadows;
      Q[i + 2] = 100 - (a * sun[0] + b * sun[1] + c * sun[2]);
    };
    const keep = tris.filter((t) => t.cast), all = tris.splice(0);
    tris.push(...keep);
    fill(shadows, shadows, 0, sunProject, (o, w, u, v, a, b, c, z) => {
      if (z < sunMap[o]) sunMap[o] = z;
    });
    tris.splice(0, tris.length, ...all);
  }
  const depth = new Float32Array(width * height).fill(1e9), out = new Float32Array(width * height * 3), scale = ortho ? height / ortho : height / 2 / Math.tan((fov * Math.PI) / 360), q = new Float32Array(3);
  for (let y = 0; y < height; y++) {
    const g = 0.75 + (0.25 * y) / height;
    for (let x = 0; x < width; x++) for (let k = 0; k < 3; k++) out[(y * width + x) * 3 + k] = back[k] * g;
  }
  const lights = lamps.map((l) => ({ ...l, c: toLin(l.color) }));
  fill(width, height, ortho ? 0 : scale, (x, y, z, Q, i) => {
    const a = x - from[0], b = y - from[1], c = z - from[2], r = a * side[0] + b * side[1] + c * side[2], h = a * up[0] + b * up[1] + c * up[2], d = a * f[0] + b * f[1] + c * f[2];
    Q[i] = ortho ? width / 2 + r * scale : r;
    Q[i + 1] = ortho ? height / 2 - h * scale : h;
    Q[i + 2] = ortho ? d + 200 : d;
  }, (o, w, u, v, a, b, c, z, t) => {
    if (z >= depth[o]) return;
    depth[o] = z;
    const { P, N, color, finish } = t, get = (A, s, k) => w * A[a * s + k] + u * A[b * s + k] + v * A[c * s + k];
    const n = norm([get(N, 3, 0), get(N, 3, 1), get(N, 3, 2)]), p = [get(P, 3, 0), get(P, 3, 1), get(P, 3, 2)], glow = finish[a] === FINISH.glow;
    let lit = Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]);
    if (lit && sunMap) {
      sunProject(p[0] + n[0] * 0.02, p[1] + n[1] * 0.02, p[2] + n[2] * 0.02, q, 0);
      const mx = Math.floor(q[0]), my = Math.floor(q[1]);
      let seen = 0;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const X = mx + dx, Y = my + dy;
        seen += X < 0 || Y < 0 || X >= shadows || Y >= shadows || sunMap[Y * shadows + X] > q[2] - 0.05 ? 1 : 0;
      }
      lit *= seen / 4;
    }
    const h = n[1] * 0.5 + 0.5, L = [0, 1, 2].map((k) => sunC[k] * lit + groundC[k] + (skyC[k] - groundC[k]) * h);
    for (const l of lights) {
      const dx = l.x - p[0], dy = l.y - p[1], dz = l.z - p[2], d = Math.hypot(dx, dy, dz);
      if (d > l.range) continue;
      const e = (1 - d / l.range) ** 2 * l.power * (0.35 + 0.65 * Math.max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / d)) * 1.6;
      for (let k = 0; k < 3; k++) L[k] += l.c[k] * e;
    }
    const fog = Math.max(0, Math.min(1, (z - fogN) / (fogF - fogN)));
    for (let k = 0; k < 3; k++) {
      const base = lin[Math.max(0, Math.min(255, Math.round(get(color, 3, k))))], value = glow ? base * 1.6 : base * L[k];
      out[o * 3 + k] = value * (1 - fog) + back[k] * fog;
    }
  });
  const data = Buffer.alloc(width * height * 3);
  for (let i = 0; i < data.length; i++) {
    const v = out[i] * expo, s = v > 0.75 ? 0.75 + (1 - Math.exp(-(v - 0.75) * 2)) * 0.25 : v;
    data[i] = Math.max(0, Math.min(255, Math.round(255 * s ** (1 / 2.2))));
  }
  return { data, width, height, triangles: count };
}
/** Save as jpg or png */
export const save = (image, path) => sharp(image.data, { raw: { width: image.width, height: image.height, channels: 3 } })[path.endsWith('.png') ? 'png' : 'jpeg']({ quality: 88 }).toFile(path);
/** Contact sheet. cells: { mesh, title, note } */
export async function sheet(cells, path, { columns = 8, size = 210, look, yaw = 0.6, pitch = 0.42, background } = {}) {
  const parts = [], H = size + 34;
  cells.forEach((cell, i) => {
    const { min, max } = cell.mesh, mid = min.map((v, k) => (v + max[k]) / 2), span = Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) || 1, a = yaw, d = span * 2;
    // The camera stands in front of the prop, that is on its -z side.
    const from = [mid[0] - Math.sin(a) * Math.cos(pitch) * d, mid[1] + Math.sin(pitch) * d, mid[2] - Math.cos(a) * Math.cos(pitch) * d];
    const image = render([{ mesh: cell.mesh }], { width: size, height: size, from, to: mid, ortho: span * 1.02, shadows: 0, look: { sun: { azimuth: 215, elevation: 48, intensity: 2.4 }, fog: { color: background ?? '#39424c', near: 1e4, far: 2e4 }, ...look } });
    const left = (i % columns) * size, top = Math.floor(i / columns) * H, esc = (s) => String(s).replace(/[<&]/g, '');
    parts.push({ input: image.data, raw: { width: size, height: size, channels: 3 }, left, top });
    parts.push({ input: Buffer.from('<svg width="' + size + '" height="34"><rect width="100%" height="34" fill="#14181d"/><text x="6" y="14" font-size="13" fill="#fff" font-family="sans-serif">' + esc(cell.title) + '</text><text x="6" y="28" font-size="11" fill="' + (cell.bad ? '#ff8a7a' : '#9fce9f') + '" font-family="sans-serif">' + esc(cell.note ?? '') + '</text></svg>'), left, top: top + size });
  });
  await sharp({ create: { width: columns * size, height: Math.ceil(cells.length / columns) * H, channels: 3, background: '#14181d' } }).composite(parts).jpeg({ quality: 88 }).toFile(path);
}
