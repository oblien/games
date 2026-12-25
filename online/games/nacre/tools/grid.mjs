// Balance runs ask the distance field millions of times. This keeps a sampled copy per seed on disk, ten times faster.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { SIZES, CEIL } from '../src/tune.js';
import { reefFor } from '../src/sim/layout.js';

export function fastReef(seed, name, folder = process.env.NACRE_CACHE ?? join(tmpdir(), 'nacre-grid')) {
  const size = SIZES[name], { reef, layout } = reefFor(seed, size), H = 0.1, L = size.R + 1.5, NX = Math.ceil((2 * L) / H) + 1, y0 = -0.6, NY = Math.ceil((CEIL + 1.2 - y0) / H) + 1;
  mkdirSync(folder, { recursive: true });
  let key = 0; for (const r of reef.rocks) key = (key * 31 + Math.round(r.s * 1e4) + Math.round(r.wide * 1e4)) >>> 0;
  const file = join(folder, `${name}-${seed}-${key}.bin`);
  let G;
  if (existsSync(file)) { const b = readFileSync(file); G = new Float32Array(b.buffer, b.byteOffset, b.length / 4); }
  else {
    G = new Float32Array(NX * NX * NY);
    for (let k = 0, n = 0; k < NX; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) G[n++] = reef.dist(i * H - L, j * H + y0, k * H - L);
    writeFileSync(file, Buffer.from(G.buffer));
  }
  const dist = (x, y, z) => {
    const a = (x + L) / H, b = (y - y0) / H, c = (z + L) / H;
    if (!(a >= 0 && b >= 0 && c >= 0 && a < NX - 1 && b < NY - 1 && c < NX - 1)) return reef.dist(x, y, z);
    const i = a | 0, j = b | 0, k = c | 0, u = a - i, v = b - j, t = c - k, n = (k * NY + j) * NX + i, q = NX * NY;
    const p = (G[n] * (1 - u) + G[n + 1] * u) * (1 - v) + (G[n + NX] * (1 - u) + G[n + NX + 1] * u) * v;
    const r = (G[n + q] * (1 - u) + G[n + q + 1] * u) * (1 - v) + (G[n + q + NX] * (1 - u) + G[n + q + NX + 1] * u) * v;
    return p * (1 - t) + r * t;
  };
  return { layout, reef: { ...reef, dist, ...bound(dist, reef) } };
}
/** normal, ray and shelter on top of another dist */
function bound(dist) {
  const normal = (x, y, z, out = { x: 0, y: 1, z: 0 }, e = 0.05) => {
    const i = dist(x + e, y - e, z - e), s = dist(x - e, y - e, z + e), o = dist(x - e, y + e, z - e), a = dist(x + e, y + e, z + e), c = i - s - o + a, l = -i - s + o + a, h = -i + s - o + a, u = Math.hypot(c, l, h) || 1;
    out.x = c / u; out.y = l / u; out.z = h / u; return out;
  };
  const ray = (ax, ay, az, bx, by, bz, r = 0.02) => { const L = Math.hypot(bx - ax, by - ay, bz - az) || 1e-6, dx = (bx - ax) / L, dy = (by - ay) / L, dz = (bz - az) / L; for (let c = 0, n = 0; c < L && n < 60; n++) { const d = dist(ax + dx * c, ay + dy * c, az + dz * c); if (d < r) return c; c += Math.max(d * 0.85, 0.03); } return Infinity; };
  const A = [[0, 1, 0], [0.8, 0.6, 0], [-0.8, 0.6, 0], [0, 0.6, 0.8], [0, 0.6, -0.8], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
  const shelter = (x, y, z) => { const e = dist(x, y, z); if (e > 0.6) return 0; let n = 0; for (const [i, s, o] of A) if (dist(x + i * 0.55, y + s * 0.55, z + o * 0.55) < 0.08) n++; const t = Math.min(1, Math.max(0, (e - 0.3) / -0.2)); return Math.min(1, n / 3 + t * t * (3 - 2 * t) * 0.35); };
  return { normal, ray, shelter };
}
