// Geometry of the Grand Colosseum: two tiers, arcade crown, ribs, four gate towers with floodlights, tunnel. Pure data in, arrays out. Owner: arena.
import { ARENAS } from '../../data/arenas.js';
import { SHEET, createBuilder } from './builder.js';
import { BOWLS, bowlPath, seeded } from './shape.js';

/** Painted light: floodlights hit what faces the pitch, the evening sky fills from above, creases stay dark. */
export function stadiumLight(x, y, z, nx, ny, nz) {
  const l = Math.hypot(x, y - 7, z) || 1, flood = Math.max(0, (-nx * x - ny * (y - 7) - nz * z) / l), sky = 0.5 + 0.5 * ny, low = 0.72 + 0.28 * Math.min(1, Math.max(0, y) / 5);
  return [(0.42 + 0.98 * flood + 0.16 * sky) * low, (0.44 + 0.92 * flood + 0.2 * sky) * low, (0.6 + 0.8 * flood + 0.34 * sky) * low];
}
const FAN = [[0.5, 0.78, 1.5], [1.5, 0.56, 0.6]];
const LAMP = [528, 784], CYAN = [400, 18];

export function buildColosseum() {
  const id = 'colosseum', bowl = BOWLS[id], path = bowlPath(id), g = createBuilder(stadiumLight), led = createBuilder(), rnd = seeded(11), { lower, upper } = bowl;
  const P = (p, d, y) => [p.x + p.nx * d, y, p.z + p.nz * d];
  /** strip along one bay from (d0, y0) up to (d1, y1) */
  const sweep = (p, q, i, d0, y0, d1, y1, row, tint, v0, v1) => g.strip(P(p, d0, y0), P(q, d0, y0), P(q, d1, y1), P(p, d1, y1), row, i * 4.6, (i + 1) * 4.6, tint, v0, v1);
  const lamp = (x, y, z, r, nx, nz, uv, power = 1) => { // six-sided light facing (nx, nz), tilted down a little
    const tx = nz, tz = -nx, pts = [], uvs = [];
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, u = Math.cos(a) * r, v = Math.sin(a) * r; pts.push([x + tx * u + nx * v * 0.35, y + v * 0.94, z + tz * u + nz * v * 0.35]); uvs.push(uv); }
    g.face(pts, uvs, [power, power, power]);
  };
  const spike = (x, y, z, w, h) => { const c = [[w, w], [-w, w], [-w, -w], [w, -w]]; for (let k = 0; k < 4; k++) { const [ax, az] = c[(k + 1) % 4], [bx, bz] = c[k]; g.face([[x + ax, y, z + az], [x + bx, y, z + bz], [x, y + h, z]], [[0, 510], [40, 510], [20, 488]]); } };
  /** Upright slab with the art deco pattern: u runs up. */
  const pylon = (a, b, c, d, from, to, tint) => { const v0 = 673, v1 = 895; g.face([a, b, c, d], [[from, v1], [from, v0], [to, v0], [to, v1]], tint); };

  for (let i = 0; i + 1 < path.length; i++) {
    const p = path[i], q = path[i + 1], end = p.part === 'end', mid = (p.z + q.z) / 2, home = mid > 0 ? 0 : 1, shade = 0.92 + rnd() * 0.2;
    // paving between the pitch and the stands
    for (let k = 0; k < 4; k++) sweep(p, q, i + k, -(k + 1) * 2.35, -0.03, -k * 2.35, -0.03, 'coffer', [0.95, 0.95, 1]);
    // front wall
    sweep(p, q, i, 0, 0, 0, bowl.front, 'barrier');
    sweep(p, q, i, -0.06, bowl.front, 0.5, bowl.front, 'gold');
    const people = (d, y, wide, k) => { const f = FAN[home], t = [f[0] * shade, f[1] * shade, f[2] * shade], n = Math.floor(rnd() * 8) * 1.15; g.strip(P(p, d, y + 0.02), P(q, d, y + 0.02), P(q, d + 0.12, y + 1.02), P(p, d + 0.12, y + 1.02), 'people', n + k, n + k + 4.6, t, 0.02 + (k % 3) * 0.2, 0.42 + (k % 3) * 0.2); };
    for (let r = 0; r < lower.rows; r++) {
      const d = lower.d + r * lower.deep, y = lower.y + r * lower.rise;
      if (r) sweep(p, q, i, d, y - lower.rise, d, y, 'step');
      sweep(p, q, i, d, y, d + lower.deep, y, 'stone', [0.5, 0.52, 0.7], 0, 0.3);
      people(d + lower.deep * 0.62, y, 4.6, r);
    }
    const top = lower.y + (lower.rows - 1) * lower.rise + 0.5;
    if (end) {
      // Open side: a parapet, behind it the evening sky
      sweep(p, q, i, bowl.wall - 0.1, top - 0.6, bowl.wall - 0.1, top + 0.55, 'barrier');
      sweep(p, q, i, bowl.wall - 0.16, top + 0.55, bowl.wall + 0.9, top + 0.55, 'gold');
      led.strip(P(p, bowl.wall + 0.55, top + 0.6), P(q, bowl.wall + 0.55, top + 0.6), P(q, bowl.wall + 0.55, top + 1.55), P(p, bowl.wall + 0.55, top + 1.55), 'dark', p.s, q.s);
      spike(...P(p, bowl.wall + 0.4, top + 0.55), 0.17, 2.1);
    } else {
      sweep(p, q, i, bowl.wall, top - 0.5, bowl.wall, 8.35, 'facade');
      sweep(p, q, i, upper.d - 0.55, 8.35, bowl.wall, 8.35, 'coffer', [1.3, 1.1, 0.9]);
      sweep(p, q, i, upper.d - 0.55, 8.35, upper.d - 0.55, 8.6, 'gold');
      led.strip(P(p, upper.d - 0.6, 8.6), P(q, upper.d - 0.6, 8.6), P(q, upper.d - 0.6, 9.5), P(p, upper.d - 0.6, 9.5), 'dark', p.s, q.s);
      sweep(p, q, i, upper.d - 0.62, 9.5, upper.d - 0.1, 9.5, 'gold');
      for (let r = 0; r < upper.rows; r++) {
        const d = upper.d + r * upper.deep, y = upper.y + r * upper.rise;
        if (r) sweep(p, q, i, d, y - upper.rise, d, y, 'step');
        sweep(p, q, i, d, y, d + upper.deep, y, 'stone', [0.45, 0.47, 0.66], 0, 0.3);
        people(d + upper.deep * 0.62, y, 4.6, r + 3);
      }
      // arcade: one open arch per bay, the sky shines through
      const c = bowl.crown, y0 = upper.y + upper.rows * upper.rise - 0.6, y1 = bowl.top, cut = 0.27, spring = y0 + 2.5, high = 1.25, at = (u, y, d = c) => { const a = P(p, d, y), b = P(q, d, y); return [a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u]; }, S = SHEET.w / SHEET.metres;
      const tx = (u, y) => [(i + u) * 4.6 * S, 529 + 138 - ((y - y0) / (y1 - y0)) * 137], tint = [1.25, 1.12, 1.05];
      g.face([at(0, y0), at(cut, y0), at(cut, spring), at(0, spring)], [tx(0, y0), tx(cut, y0), tx(cut, spring), tx(0, spring)], tint);
      g.face([at(1 - cut, y0), at(1, y0), at(1, spring), at(1 - cut, spring)], [tx(1 - cut, y0), tx(1, y0), tx(1, spring), tx(1 - cut, spring)], tint);
      let last = [cut, spring];
      for (let k = 1; k <= 8; k++) {
        const a = Math.PI - (k / 8) * Math.PI, now = [0.5 + Math.cos(a) * (0.5 - cut), spring + Math.sin(a) * high];
        g.face([at(...last), at(...now), at(now[0], y1), at(last[0], y1)], [tx(...last), tx(...now), tx(now[0], y1), tx(last[0], y1)], tint);
        g.face([at(...last), at(last[0], last[1], c + 0.9), at(now[0], now[1], c + 0.9), at(...now)], [[0, 505], [0, 488], [30, 488], [30, 505]], [1.5, 1.15, 0.8]);
        g.face([at(...now, c - 0.05), at(...last, c - 0.05), at(0.5 + (last[0] - 0.5) * 1.13, spring + (last[1] - spring) * 1.2, c - 0.05), at(0.5 + (now[0] - 0.5) * 1.13, spring + (now[1] - spring) * 1.2, c - 0.05)], [[0, 520], [20, 520], [20, 487], [0, 487]]);
        last = now;
      }
      for (const [u, flip] of [[cut, 1], [1 - cut, -1]]) { const a = at(u, y0), b = at(u, y0, c + 0.9), e = at(u, spring, c + 0.9), f = at(u, spring); g.face(flip > 0 ? [a, b, e, f] : [b, a, f, e], [[0, 505], [0, 488], [60, 488], [60, 505]], [1.4, 1.1, 0.8]); }
      g.face([at(0, spring - 0.12, c - 0.06), at(cut, spring - 0.12, c - 0.06), at(cut, spring + 0.12, c - 0.06), at(0, spring + 0.12, c - 0.06)], [[0, 520], [50, 520], [50, 487], [0, 487]]);
      g.face([at(1 - cut, spring - 0.12, c - 0.06), at(1, spring - 0.12, c - 0.06), at(1, spring + 0.12, c - 0.06), at(1 - cut, spring + 0.12, c - 0.06)], [[0, 520], [50, 520], [50, 487], [0, 487]]);
      sweep(p, q, i, c - 0.45, y1, c, y1 - 0.5, 'coffer');
      sweep(p, q, i, c - 0.45, y1, c - 0.45, y1 + 0.55, 'gold');
      sweep(p, q, i, c - 0.45, y1 + 0.55, c + 0.9, y1 + 0.55, 'gold');
      // rib in front of the tiers, with a kite lamp, on every second bay
      if (i % 2 === 0) {
        const w = 0.62, d0 = 6.9, d1 = 8.7, f = P(p, d0, 0), b = P(p, d1, 0), t = [-p.nz, p.nx], foot = top - 0.9, head = 20.4, lean = 0.7;
        const F = (s, y, k = 0) => [f[0] + t[0] * w * s + p.nx * k, y, f[2] + t[1] * w * s + p.nz * k], B = (s, y) => [b[0] + t[0] * w * s + p.nx * (y > 12 ? 6.6 : 0), y, b[2] + t[1] * w * s + p.nz * (y > 12 ? 6.6 : 0)];
        pylon(F(-1, foot), F(1, foot), F(0.8, head, lean), F(-0.8, head, lean), 0, 1500, [1.1, 1.08, 1.05]);
        g.face([F(1, foot), B(1, foot), B(0.8, head), F(0.8, head, lean)], [[0, 660], [200, 660], [200, 532], [0, 532]], [0.8, 0.8, 0.95]);
        g.face([B(-1, foot), F(-1, foot), F(-0.8, head, lean), B(-0.8, head)], [[0, 660], [200, 660], [200, 532], [0, 532]], [0.8, 0.8, 0.95]);
        spike(f[0] + p.nx * (lean + 0.5), head, f[2] + p.nz * (lean + 0.5), 0.62, 2.6);
        lamp(f[0] + p.nx * (lean - 0.1), head - 0.9, f[2] + p.nz * (lean - 0.1), 0.34, -p.nx, -p.nz, LAMP, 1.5);
      } else spike(...P(p, c - 0.1, y1 + 0.55), 0.24, 1.3);
    }
  }

  // Four gate towers at the open ends. Their heads carry the floodlights.
  const towers = [], B0 = ARENAS[id].halfL + bowl.end;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 15.6, z0 = B0 + 6.6, z1 = B0 + 16.6, z = sz * ((z0 + z1) / 2), w = 2.3, h = 23, k = 0.82, F = (s, y) => { const q = 1 - (1 - k) * (y / h); return [x + s * w * q, y, sz * (z0 + (1 - q) * 2)]; }, K = (s, y) => { const q = 1 - (1 - k) * (y / h); return [x + s * w * q, y, sz * z1]; };
    const face = (a, b, c, d) => (sz < 0 ? [a, b, c, d] : [b, a, d, c]);
    pylon(...face(F(-1, 0), F(1, 0), F(1, h), F(-1, h)), 0, 1900, [1.2, 1.15, 1.1]);
    for (const s of [-1, 1]) { const q = [F(s, 0), K(s, 0), K(s, h), F(s, h)], r = s * sz < 0 ? q : [q[1], q[0], q[3], q[2]]; pylon(...r, 0, 1900, [1, 0.95, 1.05]); }
    g.box(x, h, sz * (z0 + 2.4), w * 2 + 0.9, 1, 5.4, 'gold', { skip: '', top: 'gold' });
    // lamp rack
    const rack = sz * (z0 + 0.4), tilt = 0;
    g.box(x, h + 1, rack + sz * 0.5, 6.4, 4.2, 0.7, 'stone', { skip: 'b', top: 'gold', tint: [0.9, 0.9, 1] });
    for (const [bx, by, bw, bh] of [[0, 1, 6.6, 0.24], [0, 5, 6.6, 0.24]]) g.box(x + bx, h + by, rack + sz * 0.2, bw, bh, 0.5, 'gold', { skip: '' });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) lamp(x - 2.5 + c * 1.25, h + 1.75 + r * 1.28, rack + sz * 0.1, 0.52, tilt, -sz, LAMP, 2.6);
    for (const s of [-1, 1]) spike(x + s * 3.1, h + 5.2, rack + sz * 0.4, 0.34, 3);
    towers.push({ x, y: h + 3, z: rack, sz });
    // a cyan line down both edges of the front
    for (const s of [-1, 1]) { const a = F(s * 1.02, 1.6), b = F(s * 1.02 - s * 0.05, 1.6), c = F(s * 1.02 - s * 0.05, h - 0.5), d = F(s * 1.02, h - 0.5); for (const q of [a, b, c, d]) q[2] -= sz * 0.05; g.face((s * sz > 0) ? [b, a, d, c].map((v) => v) : [a, b, c, d], [CYAN, CYAN, CYAN, CYAN], [1, 1, 1]); }
  }

  // Tunnel under Zane: a big lit gate that comes out of the lower tier.
  {
    const x = -23.2, w = 4.1, h = 6.9;
    g.strip([x, 0, w], [x, 0, -w], [x, h - 1.2, -w], [x, h - 1.2, w], 'facade', 0, 4.6, [1.25, 1.2, 1.15], 0.02, 1);
    g.box(x - 3.4, 0, 0, 6.8, h - 1.2, w * 2 + 0.02, 'stone', { skip: 'bet', tint: [0.9, 0.9, 1] });
    g.box(x - 3.2, h - 1.2, 0, 7.4, 1.2, w * 2 + 0.8, 'gold', { skip: '', top: 'stone' });
    for (const s of [-1, 1]) { g.box(x + 0.25, 0, s * (w + 0.35), 0.9, h + 0.9, 0.9, 'gold', { skip: 'b' }); spike(x + 0.25, h + 0.9, s * (w + 0.35), 0.45, 1.8); lamp(x + 0.75, h + 0.2, s * (w + 0.35), 0.3, 1, 0, CYAN, 1.6); }
  }
  // The LED band has its own picture: u repeats every 14.4 m, v is one of five lines chosen in the shader.
  const L = led.arrays(), n = L.position.length / 3;
  for (let i = 0; i < n; i++) { const k = i % 4; L.uv[i * 2] = (L.uv[i * 2] * SHEET.metres) / 14.4; L.uv[i * 2 + 1] = k < 2 ? 0 : 1; }
  return { stand: g.arrays(), led: L, towers, path };
}

/** Banners: [x, y top, z, yaw, picture 0 kira 1 nova 2 zane, width] */
export const BANNERS = [
  [-15.6, 19.4, -41.75, 0, 2, 3.7], [15.6, 19.4, -41.75, 0, 0, 3.7], [-15.6, 19.4, 41.75, Math.PI, 1, 3.7], [15.6, 19.4, 41.75, Math.PI, 2, 3.7],
];
