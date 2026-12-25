// Building parts of the Lantern Market: floors, facades, roofs, railings, signs, strings of light. No three.js.
// Walls are drawn in their own space: x along the wall, y up, -z towards the viewer. face() turns that space to a compass direction.
import { ART, C, MeshBuilder, awning, bottle, card, dot, fish, flat, flatFront, lathe, letters, lettersWidth, mix, paperLantern, paw, pixels, ring, sag, shade, turned } from './shapes.js';

export const YAW = { n: 0, s: 180, e: -90, w: 90 };
/** Draw in front of a wall that looks to n, s, e or w */
export const face = (m, x, y, z, dir, fn) => m.at(x, y, z, YAW[dir] ?? dir, fn);
const { arc } = MeshBuilder;

// ---------------------------------------------------------------- floors

/** Rectangle minus a hole: up to four rectangles */
function minus(r, h) {
  const [x0, z0, x1, z1] = r, [a, b, c, d] = h;
  if (a >= x1 - 1e-3 || c <= x0 + 1e-3 || b >= z1 - 1e-3 || d <= z0 + 1e-3) return [r];
  const lo = Math.max(z0, b), hi = Math.min(z1, d);
  return [[x0, z0, x1, b], [x0, d, x1, z1], [x0, lo, a, hi], [c, lo, x1, hi]].filter(([p, q, s, t]) => s - p > 0.02 && t - q > 0.02);
}
/**
 * Slabs, boards or tiles with real joints. color(i, j, x, z) = colour of a piece, stagger = offset of every second row.
 * @param {{w:number, d:number, gap?:number, finish:string, color:Function, vary?:number, holes?:number[][], stagger?:number}} o
 */
export function pave(m, [x0, z0, x1, z1], y, { w, d, gap = 0.022, finish, color, vary = 0.07, holes = [], stagger = 0 }) {
  m.use(finish);
  for (let j = 0, z = z0; z < z1 - 0.02; z += d, j++)
    for (let i = 0, x = x0 - (j % 2) * w * stagger; x < x1 - 0.02; x += w, i++) {
      const c = m.vary(color(i, j, x + w / 2, z + d / 2), vary);
      let cells = [[Math.max(x, x0) + gap / 2, z + gap / 2, Math.min(x + w, x1) - gap / 2, Math.min(z + d, z1) - gap / 2]].filter((r) => r[2] - r[0] > 0.03);
      for (const h of holes) cells = cells.flatMap((r) => minus(r, h));
      for (const [a, b, e, f] of cells) m.quad([a, y, f], [e, y, f], [e, y, b], [a, y, b], c);
    }
  return m;
}
/** The roof slab below the paving and the house it belongs to, down to the street */
export function slab(m, [x0, z0, x1, z1], y, joint, edge) {
  const [x, z, w, d] = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0];
  m.use('stone').box(x, y - 0.42, z, w, 0.408, d, edge, { bevel: 0, top: joint });
  m.box(x, y - 0.56, z, w + 0.14, 0.14, d + 0.14, shade(edge, -0.18), { bevel: 0 });
  return m;
}
/** Lit and dark windows on a wall. Everything in the space of the wall */
export function windows(m, w, y0, y1, { cols, rows, colors, chance = 0.55, size = [0.62, 0.6], z = -0.03, dark = 0x1a1420, all = true }) {
  const a = w / cols, b = (y1 - y0) / rows;
  m.use('glow');
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const r = m.random(), c = r < chance ? colors[Math.floor(m.random() * colors.length)] : dark;
      if (r >= chance && !all) continue;
      const x = -w / 2 + (i + 0.5) * a, y = y0 + (j + (1 - size[1]) / 2) * b;
      card(m, x, y, z, a * size[0], b * size[1], shade(c, r < chance ? m.rand(-0.45, 0) : -0.2), shade(c, r < chance ? -0.05 : -0.35));
    }
  return m;
}
/** Stone or wooden steps over a ramp. rect and heights as in layout.floors */
export function stairs(m, f, { n, finish = 'stone', color, nose, side }) {
  const [x0, z0, x1, z1] = f.rect, along = f.axis === 'z', L = along ? z1 - z0 : x1 - x0, W = along ? x1 - x0 : z1 - z0, low = Math.min(f.y, f.y1) - 0.5;
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n, y = f.y + (f.y1 - f.y) * t, at = -L / 2 + t * L, step = L / n, down = f.y > f.y1 ? 1 : -1, c = m.vary(color, 0.09);
    m.at((x0 + x1) / 2, 0, (z0 + z1) / 2, along ? 0 : 90, () => {
      const z = along ? at : at * 1;
      m.use(finish).box(0, low, z, W, y - low, step - 0.004, c, { bevel: 0, top: shade(c, 0.1) });
      m.use('metal').box(0, y - 0.05, z + down * (step / 2) * 1 - down * 0.012, W - 0.1, 0.053, 0.036, nose, { bevel: 0 });
    });
  }
  if (side !== undefined) for (const s of [-1, 1]) {
    const e = 0.06, X = along ? (s < 0 ? x0 - e : x1 + e) : 0, a = [f.y, z0], b = [f.y1, z1];
    if (along) m.use('paint').line([[X, a[0] - 0.06, a[1]], [X, b[0] - 0.06, b[1]]], 0.1, side, { sides: 4 });
  }
  return m;
}
/** Plank bridge with low edges */
export function bridge(m, f, { color, edge, finish = 'plank' }) {
  const [x0, z0, x1, z1] = f.rect, along = f.axis === 'z', L = along ? z1 - z0 : x1 - x0, W = along ? x1 - x0 : z1 - z0;
  // Own space: x across, z from the small end to the large end
  m.at((x0 + x1) / 2, 0, (z0 + z1) / 2, along ? 0 : 90, () => {
    const s = along ? 1 : 1, tilt = Math.atan2(f.y1 - f.y, L), n = Math.round(L / 0.24), Y = (t) => f.y + (f.y1 - f.y) * t;
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; m.use(finish).box(0, Y(t) - 0.055, s * (t - 0.5) * L, W - 0.02 - m.random() * 0.04, 0.055, L / n - 0.02, m.vary(color, 0.13), { bevel: 0, pitch: (-s * tilt * 180) / Math.PI }); }
    for (const q of [-1, 1]) {
      m.use('metal').line([[q * (W / 2 - 0.12), Y(0) - 0.16, (-s * L) / 2 - 0.1], [q * (W / 2 - 0.12), Y(1) - 0.16, (s * L) / 2 + 0.1]], 0.1, edge, { sides: 4 });
      m.use('metal').line([[q * (W / 2 - 0.03), Y(0) + 0.015, (-s * L) / 2], [q * (W / 2 - 0.03), Y(1) + 0.015, (s * L) / 2]], 0.032, edge, { sides: 5 });
    }
  });
  return m;
}

// ---------------------------------------------------------------- railings

const RAIL = {
  /** Red lacquer with a square lattice */
  row(m, L, h, n) {
    const red = 0xa8342c, a = L / n;
    m.use('paint').box(0, h - 0.055, 0, L, 0.055, 0.09, red, { bevel: 0.012 }).box(0, 0.07, 0, L, 0.05, 0.06, red, { bevel: 0 }).box(0, h - 0.28, 0, L, 0.032, 0.05, red, { bevel: 0 });
    for (let k = 0; k <= n; k++) m.box(-L / 2 + k * a, 0, 0, 0.085, h + 0.02, 0.1, shade(red, -0.12), { bevel: 0 }).use('metal').box(-L / 2 + k * a, h + 0.015, 0, 0.1, 0.03, 0.115, C.gold, { bevel: 0 }).use('paint');
    for (let k = 0; k < n; k++) for (let i = 1; i < 5; i++) { const x = -L / 2 + (k + i / 5) * a; m.rod([x, 0.1, 0], [x, i % 2 ? h - 0.05 : h - 0.27, 0], 0.016, shade(red, 0.08), { sides: 3, ends: false }); }
  },
  /** Bamboo, tied with rope */
  gardens(m, L, h) {
    const n = Math.max(2, Math.round(L / 0.15));
    for (let k = 0; k <= n; k++) { const x = -L / 2 + (k * L) / n; m.use('post').rod([x, 0, 0], [x + m.rand(-0.008, 0.008), h - 0.05 + (k % 2) * 0.07 + m.random() * 0.03, 0], 0.03, m.vary(0xb79a50, 0.2), { sides: 4, ends: false }); }
    for (const y of [0.2, h - 0.2]) m.use('plank').rod([-L / 2, y, -0.045], [L / 2, y, -0.045], 0.025, 0x8f7a3c, { sides: 5 });
    for (let k = 0; k <= Math.round(L / 1.2); k++) for (const y of [0.2, h - 0.2]) m.use('straw').box(-L / 2 + (k * L) / Math.max(1, Math.round(L / 1.2)), y - 0.035, -0.02, 0.05, 0.07, 0.1, 0x4c3a30, { bevel: 0 });
  },
  /** Steel tubes and wire */
  relay(m, L, h, n) {
    const a = L / n;
    m.use('paint').rod([-L / 2, h - 0.03, 0], [L / 2, h - 0.03, 0], 0.03, 0xe9b32e, { sides: 6 });
    m.use('metal'); for (const y of [0.12, 0.28, 0.44, 0.6]) m.rod([-L / 2, y, 0], [L / 2, y, 0], 0.012, 0x8d95a3, { sides: 4, ends: false });
    for (let k = 0; k <= n; k++) m.use('metal').rod([-L / 2 + k * a, 0, 0], [-L / 2 + k * a, h - 0.03, 0], 0.024, 0x6d7482, { sides: 5 }).box(-L / 2 + k * a, 0, 0, 0.12, 0.025, 0.12, 0x5a6070, { bevel: 0 });
    for (let k = 0; k < n; k++) m.rod([-L / 2 + k * a, 0.1, 0], [-L / 2 + (k + 1) * a, h - 0.06, 0], 0.008, 0x8d95a3, { sides: 3, ends: false }).rod([-L / 2 + (k + 1) * a, 0.1, 0], [-L / 2 + k * a, h - 0.06, 0], 0.008, 0x8d95a3, { sides: 3, ends: false });
  },
  /** Dark wood with golden balls */
  moon(m, L, h, n) {
    const wood = 0x4b2f3c, a = L / n, s = Math.max(2, Math.round(L / 0.2));
    m.use('plank').box(0, h - 0.06, 0, L, 0.06, 0.1, wood, { bevel: 0.012 }).box(0, 0.09, 0, L, 0.05, 0.06, wood, { bevel: 0 });
    for (let k = 0; k < s; k++) m.use('post').rod([-L / 2 + ((k + 0.5) * L) / s, 0.1, 0], [-L / 2 + ((k + 0.5) * L) / s, h - 0.05, 0], 0.017, 0x7a4a52, { sides: 4, ends: false });
    for (let k = 0; k <= n; k++) m.use('post').box(-L / 2 + k * a, 0, 0, 0.1, h + 0.02, 0.1, wood, { bevel: 0.014 }).use('metal').ball(-L / 2 + k * a, h + 0.07, 0, 0.055, 0.055, 0.055, C.gold, { sides: 6, rings: 3 });
  },
  /** Mint coloured pipes */
  laundry(m, L, h, n) {
    const a = L / n, s = Math.max(2, Math.round(L / 0.2));
    m.use('paint').rod([-L / 2, h - 0.03, 0], [L / 2, h - 0.03, 0], 0.032, 0x7cc7b6, { sides: 6 }).rod([-L / 2, 0.12, 0], [L / 2, 0.12, 0], 0.02, 0x7cc7b6, { sides: 5 });
    for (let k = 0; k < s; k++) m.rod([-L / 2 + ((k + 0.5) * L) / s, 0.12, 0], [-L / 2 + ((k + 0.5) * L) / s, h - 0.04, 0], 0.013, 0x5fa698, { sides: 3, ends: false });
    for (let k = 0; k <= n; k++) m.rod([-L / 2 + k * a, 0, 0], [-L / 2 + k * a, h - 0.02, 0], 0.032, 0x7cc7b6, { sides: 6 });
  },
  /** Posts, ropes and little flags */
  terrace(m, L, h, n) {
    const a = L / n, wood = 0x8a5f3c;
    for (let k = 0; k <= n; k++) m.use('post').box(-L / 2 + k * a, 0, 0, 0.11, h + 0.03, 0.11, m.vary(wood, 0.12), { bevel: 0.016 });
    m.use('plank').box(0, 0.05, 0, L, 0.17, 0.05, wood, { bevel: 0 }).box(0, 0.25, 0, L, 0.1, 0.04, shade(wood, 0.1), { bevel: 0 });
    for (let k = 0; k < n; k++) for (const [y, d] of [[0.45, 0.03], [0.59, 0.045], [h - 0.04, 0.06]]) m.use('straw').line(sag([-L / 2 + k * a, y, 0], [-L / 2 + (k + 1) * a, y, 0], d, 4), 0.016, 0xd9b268, { sides: 3 });
  },
};
/** Fixed railing of a zone: s = solid of the layout */
export function rail(m, s, zone) {
  const L = Math.max(s.w, s.d), n = Math.max(1, Math.round(L / 1.15));
  m.at(s.x, s.y, s.z, s.w > s.d ? 0 : 90, () => {
    m.use('stone').box(0, 0, 0, L, 0.05, 0.2, 0x4a4150, { bevel: 0 });
    RAIL[zone](m, L, s.h, n);
  });
}
/** Handrail of a stair from [z, y] to [z, y] */
export function handrail(m, x, [z0, y0], [z1, y1], color, cap = C.gold, h = 0.74) {
  const n = Math.max(2, Math.round(Math.abs(z1 - z0) / 0.72)), Y = (t) => y0 + (y1 - y0) * t, Z = (t) => z0 + (z1 - z0) * t, s = Math.round(Math.abs(z1 - z0) / 0.23);
  m.use('paint').line([[x, y0 + h, z0], [x, y1 + h, z1]], 0.042, color, { sides: 6 }).line([[x, y0 + 0.1, z0], [x, y1 + 0.1, z1]], 0.028, color, { sides: 4 });
  for (let k = 0; k <= n; k++) { const t = k / n; m.use('paint').box(x, Y(t) - 0.12, Z(t), 0.09, h + 0.16, 0.09, shade(color, -0.12), { bevel: 0 }).use('metal').ball(x, Y(t) + h + 0.08, Z(t), 0.05, 0.05, 0.05, cap, { sides: 6, rings: 3 }); }
  for (let k = 0; k < s; k++) { const t = (k + 0.5) / s; m.use('paint').rod([x, Y(t) + 0.1, Z(t)], [x, Y(t) + h - 0.01, Z(t)], 0.014, shade(color, 0.08), { sides: 3, ends: false }); }
}

// ---------------------------------------------------------------- roofs

/**
 * Tiled hip roof over a rectangle. y = height of the wall top. The eaves reach `over` past the walls and curl up a little.
 */
export function tileRoof(m, x, y, z, w, d, color, { over = 0.6, pitch = 0.44, rib = 0.41, end = C.gold, ridge = shade(color, -0.25), under = 0x4a3038 } = {}) {
  const W = w + over * 2, D = d + over * 2, R = Math.min(W, D) / 2, drop = 0.2, rise = R * pitch;
  // Height over the horizontal distance from the eave: steep at the ridge, flat and curled at the eave
  const Y = (e) => { const t = e / R; return y - drop + rise * (0.72 * t + 0.28 * t * t) + 0.09 * Math.max(0, 1 - e / 0.7) ** 2; };
  const side = (len, off, yaw) => m.at(x, 0, z, yaw, () => {
    const n = Math.round(len / rib), step = len / n, r = step * 0.27;
    for (let k = 0; k < n; k++) {
      const a = -len / 2 + k * step, mid = a + step / 2, reach = (p) => Math.min(R, Math.max(0.02, len / 2 - Math.abs(p))), segs = 2, cuts = [0, 0.3, 1], c = m.vary(color, 0.09);
      const P = (p, t) => { const e = reach(p) * t; return [p, Y(e), -off + e]; };
      m.use('clay');
      for (let s = 0; s < segs; s++) {
        const t0 = cuts[s], t1 = cuts[s + 1];
        m.quad(P(a + step, t0), P(a, t0), P(a, t1), P(a + step, t1), shade(c, -0.22));
        const L0 = reach(mid) * t0, L1 = reach(mid) * t1, q = (dx, dy, e) => [mid + dx * r, Y(e) + 0.012 + dy * r, -off + e - (e === 0 ? 0.03 : 0)];
        for (const [ax, ay, bx, by] of [[1, 0, 0.55, 0.95], [0.55, 0.95, -0.55, 0.95], [-0.55, 0.95, -1, 0]]) m.quad(q(ax, ay, L0), q(bx, by, L0), q(bx, by, L1), q(ax, ay, L1), c, c, shade(c, 0.06), shade(c, 0.06));
      }
      // Round end tiles in a row are what makes such a roof look like one
      dot(m, mid, Y(0) + r * 0.32, -off - 0.034, r * 0.98, mix(c, end, 0.55), { sides: 7 });
    }
    // Underside, gutter board
    m.use('plank').quad([-len / 2, Y(0) - 0.05, -off + 0.02], [len / 2, Y(0) - 0.05, -off + 0.02], [len / 2 - over, y - 0.06, -off + over], [-len / 2 + over, y - 0.06, -off + over], under);
    m.box(0, Y(0) - 0.075, -off + 0.02, len, 0.075, 0.04, shade(under, -0.1), { bevel: 0 });
    for (let k = 0; k < Math.round(len / 0.6); k++) { const px = -len / 2 + over * 0.6 + ((k + 0.5) * (len - over * 1.2)) / Math.round(len / 0.6); m.use('beam').quad([px + 0.035, Y(0) - 0.1, -off + 0.06], [px + 0.035, y - 0.12, -off + over], [px - 0.035, y - 0.12, -off + over], [px - 0.035, Y(0) - 0.1, -off + 0.06], shade(under, 0.12)); }
  });
  side(W, D / 2, 0);
  side(W, D / 2, 180);
  side(D, W / 2, 90);
  side(D, W / 2, -90);
  // Ridge and hips
  const top = Y(R) + 0.05, lx = W / 2 - R, lz = D / 2 - R;
  m.use('clay');
  if (W >= D) m.box(x, top - 0.06, z, lx * 2 + 0.3, 0.16, 0.16, ridge, { bevel: 0.03 });
  else m.box(x, top - 0.06, z, 0.16, 0.16, lz * 2 + 0.3, ridge, { bevel: 0.03 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const pts = [1, 0.66, 0.33, 0].map((t) => [x + sx * (lx + (1 - t) * R), Y(R * t) + 0.06, z + sz * (lz + (1 - t) * R)]);
    pts[3][1] += 0.07;
    m.line(pts, 0.07, ridge, { sides: 5 });
  }
  if (W >= D) for (const s of [-1, 1]) m.use('metal').ball(x + s * (lx + 0.12), top + 0.13, z, 0.09, 0.11, 0.09, end, { sides: 7, rings: 5 });
  return m;
}
/** Flat roof with a raised edge */
export function flatRoof(m, x, y, z, w, d, color, trim) {
  m.use('plaster').box(x, y, z, w + 0.24, 0.12, d + 0.24, color, { bevel: 0 });
  for (const [px, pz, pw, pd] of [[0, -1, w + 0.3, 0.12], [0, 1, w + 0.3, 0.12], [-1, 0, 0.12, d + 0.3], [1, 0, 0.12, d + 0.3]]) m.use('paint').box(x + (px * (w + 0.2)) / 2, y - 0.02, z + (pz * (d + 0.2)) / 2, pw, 0.34, pd, trim, { bevel: 0.02 });
  return m;
}

// ---------------------------------------------------------------- facades

/** Paper or glass window, lit from inside. x = middle, y = bottom */
export function litWindow(m, x, y, w, h, color, { frame = 0x3f2830, nx = 3, ny = 2, z = -0.02, depth = 0.05, sill = true, shape } = {}) {
  m.use('glow');
  card(m, x, y, z, w, h, shade(color, -0.3), color);
  if (shape === 'cat') m.fine(() => { m.use('glow'); const c = shade(color, -0.72); dot(m, x + w * 0.18, y + h * 0.2, z - 0.004, h * 0.2, c, { sides: 10 }); dot(m, x + w * 0.18, y + h * 0.42, z - 0.004, h * 0.13, c, { sides: 9 }); for (const s of [-1, 1]) flatFront(m, [[x + w * 0.18 + s * h * 0.12, y + h * 0.45], [x + w * 0.18 + s * h * 0.1, y + h * 0.63], [x + w * 0.18 + s * h * 0.02, y + h * 0.52]], z - 0.004, c); });
  m.use('plank').box(x, y - 0.05, z - depth / 2 + 0.01, w + 0.12, 0.055, depth, frame, { bevel: 0 }).box(x, y + h, z - depth / 2 + 0.01, w + 0.12, 0.06, depth, frame, { bevel: 0 });
  m.use('post'); for (const s of [-1, 1]) m.box(x + (s * (w + 0.06)) / 2, y, z - depth / 2 + 0.01, 0.06, h, depth, frame, { bevel: 0 });
  for (let k = 1; k < nx; k++) m.box(x - w / 2 + (k * w) / nx, y, z - 0.012, 0.022, h, 0.02, frame, { bevel: 0 });
  m.use('plank'); for (let k = 1; k < ny; k++) m.box(x, y + (k * h) / ny, z - 0.012, w, 0.022, 0.018, frame, { bevel: 0 });
  if (sill) m.box(x, y - 0.09, z - 0.05, w + 0.26, 0.05, 0.12, shade(frame, 0.12), { bevel: 0 });
  return m;
}
/** Closed roller shutter of a shop */
export function roller(m, x, w, h, color, art) {
  const n = Math.round(h / 0.11);
  m.use('metal');
  for (let k = 0; k < n; k++) { const y0 = (k * h) / n, y1 = ((k + 1) * h) / n, ym = (y0 + y1) / 2, a = x - w / 2, b = x + w / 2; m.quad([b, y0, -0.012], [a, y0, -0.012], [a, ym, -0.038], [b, ym, -0.038], shade(color, -0.14)).quad([b, ym, -0.038], [a, ym, -0.038], [a, y1, -0.012], [b, y1, -0.012], shade(color, 0.1)); }
  m.box(x, h, -0.05, w + 0.16, 0.2, 0.14, shade(color, -0.3), { bevel: 0.015 }).box(x, 0.0, -0.03, w, 0.06, 0.05, 0x2b2730, { bevel: 0 });
  for (const s of [-1, 1]) m.box(x + (s * (w + 0.08)) / 2, 0, -0.03, 0.08, h, 0.07, shade(color, -0.35), { bevel: 0 });
  if (art) m.at(x, h * 0.52, -0.041, () => m.use('paint') && art(m));
  return m;
}
/** Wooden or steel door with a lit pane */
export function doorLeaf(m, x, w, h, color, light, { finish = 'plank' } = {}) {
  m.use(finish).box(x, 0, -0.02, w, h, 0.05, color, { bevel: 0.012 });
  m.use('glow'); card(m, x, h * 0.5, -0.048, w * 0.56, h * 0.34, shade(light, -0.35), light);
  m.use('metal'); m.rod([x - w * 0.36, h * 0.38, -0.075], [x - w * 0.36, h * 0.56, -0.075], 0.014, C.chrome, { sides: 6 });
  m.use('post'); for (const s of [-1, 1]) m.box(x + s * (w / 2 + 0.05), 0, -0.02, 0.1, h + 0.08, 0.1, shade(color, -0.35), { bevel: 0 });
  m.use('plank').box(x, h, -0.02, w + 0.2, 0.1, 0.1, shade(color, -0.35), { bevel: 0 });
  return m;
}
/** Sign box on a wall. text: letters or an array of sign names. Letters are tubes of light */
export function sign(m, x, y, w, h, board, text, color, { z = -0.02, depth = 0.09, size = h * 0.58, frame, bar = size * 0.06, lit = false } = {}) {
  m.use(lit ? 'glow' : 'paint').box(x, y, z - depth / 2, w, h, depth, board, { bevel: 0.015 });
  if (frame !== undefined) { const a = z - depth - 0.012; m.use('glow').line([[x - w / 2 + 0.03, y + 0.03, a], [x + w / 2 - 0.03, y + 0.03, a], [x + w / 2 - 0.03, y + h - 0.03, a], [x - w / 2 + 0.03, y + h - 0.03, a], [x - w / 2 + 0.03, y + 0.03, a]], 0.013, frame, { sides: 4 }); }
  if (text) { const fit = Math.min(1, (w * 0.88) / lettersWidth(text, size)); m.use(lit ? 'paint' : 'glow'); letters(m, text, x, y + (h - size * fit) / 2, z - depth - 0.018, color, { size: size * fit, bar, sides: 4 }); }
  return m;
}
/** Sign that sticks out from the wall, readable from both sides. y = bottom */
export function blade(m, x, y, w, h, board, text, color, { z = -0.08, frame = color, size = Math.min(w * 0.66, (h / text.length) * 0.74) } = {}) {
  const mid = z - w / 2 - 0.06;
  m.use('metal'); for (const k of [0.2, 0.8]) m.rod([x, y + h * k, z + 0.08], [x, y + h * k, mid], 0.018, C.iron, { sides: 5 });
  m.use('paint').box(x, y, mid, 0.13, h, w, board, { bevel: 0.02 });
  for (const s of [-1, 1]) m.at(x + s * 0.066, y, mid, s * -90, () => {
    m.use('glow').line([[-w / 2 + 0.035, 0.035, -0.012], [w / 2 - 0.035, 0.035, -0.012], [w / 2 - 0.035, h - 0.035, -0.012], [-w / 2 + 0.035, h - 0.035, -0.012], [-w / 2 + 0.035, 0.035, -0.012]], 0.011, frame, { sides: 4 });
    const step = size * 1.24, all = step * text.length - size * 0.24; letters(m, text, 0, (h - all) / 2, -0.016, color, { size, bar: size * 0.062, down: true, sides: 4 });
  });
  return m;
}
/** Neon drawing from points in the wall plane */
export const tube = (m, points, color, r = 0.016, z = -0.06) => m.use('glow').line(points.map(([x, y]) => [x, y, z]), r, color, { sides: 5 });
/** Neon cat head, s = width */
export function neonCat(m, x, y, s, color, eyes = C.cyan, z = -0.07) {
  tube(m, [[-0.5, 0.02], [-0.5, 0.62], [-0.27, 0.42], [0.27, 0.42], [0.5, 0.62], [0.5, 0.02], [0.32, -0.28], [-0.32, -0.28], [-0.5, 0.02]].map(([a, b]) => [x + a * s, y + b * s]), color, s * 0.022, z);
  for (const q of [-1, 1]) { tube(m, arc(x + q * s * 0.22, y + s * 0.08, 0, s * 0.085, 0, 180, 5).map(([a, b]) => [a, b]), eyes, s * 0.018, z); for (const b of [0, -0.1]) tube(m, [[x + q * s * 0.3, y - s * 0.09 + b * s * 0.6], [x + q * s * 0.62, y - s * 0.05 + b * s * 1.2]], color, s * 0.011, z); }
  tube(m, [[-0.11, -0.06], [-0.05, -0.12], [0, -0.06], [0.05, -0.12], [0.11, -0.06]].map(([a, b]) => [x + a * s, y + b * s]), eyes, s * 0.016, z);
}
/** Poster: picture 0..5. y = bottom */
export function poster(m, x, y, w, kind, { z = -0.012, tilt = 0 } = {}) {
  const h = w * 1.42, [bg, ink, extra] = [[0xf6e3bd, 0xb5332a, 0x2b2430], [0x27365e, 0xffd23f, 0xff6f91], [0xe2483d, 0xfff0d2, 0x2b2430], [0x2c7f86, 0xf6e3bd, 0xff8a3a], [0xf0b23a, 0x5b2a60, 0xffffff], [0x3a2036, 0xff6fae, 0x7fe8ff]][kind % 6];
  return m.at(x, y, z, { roll: tilt }, () => {
    m.use('paper'); card(m, 0, 0, 0, w, h, shade(bg, -0.12), bg);
    m.use('paint');
    const a = -0.003, k = kind % 6;
    if (k === 0) { pixels(m, ART.bowl, 0, h * 0.36, a, w * 0.075, { a: ink, b: 0xf2b233, c: extra }); letters(m, 'RAMEN', 0, h * 0.13, a, ink, { size: w * 0.19, bar: w * 0.014, sides: 3 }); }
    else if (k === 1) { dot(m, w * 0.12, h * 0.66, a, w * 0.24, ink, { sides: 14 }); pixels(m, ART.cat, -w * 0.05, h * 0.26, a - 0.002, w * 0.062, { a: extra, b: bg, c: 0xffffff, C: 0xffffff }); letters(m, 'NIGHT', 0, h * 0.08, a, ink, { size: w * 0.15, bar: w * 0.011, sides: 3 }); }
    else if (k === 2) { fish(m, 0, h * 0.6, a, w * 0.76, ink, bg); letters(m, 'FRESH', 0, h * 0.2, a, ink, { size: w * 0.17, bar: w * 0.013, sides: 3 }); }
    else if (k === 3) { paw(m, 0, h * 0.62, a, w * 0.66, ink, 10); letters(m, 'LOST', 0, h * 0.24, a, extra, { size: w * 0.2, bar: w * 0.015, sides: 3 }); card(m, 0, h * 0.1, a, w * 0.6, h * 0.05, ink); }
    else if (k === 4) { flatFront(m, [[0, h * 0.86], [-w * 0.3, h * 0.6], [0, h * 0.36], [w * 0.3, h * 0.6]], a, ink); flatFront(m, [[0, h * 0.86], [-w * 0.3, h * 0.6], [0, h * 0.6]], a - 0.002, extra); m.line([[0, h * 0.36, a], [w * 0.1, h * 0.26, a], [-w * 0.06, h * 0.18, a], [w * 0.04, h * 0.08, a]], w * 0.012, ink, { sides: 3 }); }
    else { for (let i = 0; i < 3; i++) pixels(m, ART.invader, (1 - i) * w * 0.29, h * 0.66, a, w * 0.024, { a: [ink, extra, 0xffe06a][i], b: bg }); pixels(m, ART.cat, 0, h * 0.24, a, w * 0.05, { a: extra, b: bg, c: ink, C: ink }); letters(m, 'PLAY', 0, h * 0.07, a, 0xffe06a, { size: w * 0.15, bar: w * 0.011, sides: 3 }); }
  });
}
/** Air conditioner on a bracket. y = bottom, above head height only */
export function acUnit(m, x, y, color = 0xc9c4ba, { z = -0.02, w = 0.82 } = {}) {
  m.use('metal'); for (const s of [-1, 1]) m.box(x + s * w * 0.36, y - 0.04, z - 0.18, 0.04, 0.04, 0.4, C.iron, { bevel: 0 });
  m.use('paint').box(x, y, z - 0.19, w, 0.54, 0.34, color, { bevel: 0.02 });
  m.use('plain'); dot(m, x + w * 0.14, y + 0.27, z - 0.363, 0.2, 0x2b2730, { sides: 12 });
  m.use('metal'); ring(m, x + w * 0.14, y + 0.27, z - 0.37, 0.2, 0.012, shade(color, -0.3), { n: 12, sides: 3 }); for (let k = 0; k < 3; k++) m.at(x + w * 0.14, y + 0.27, z - 0.372, { roll: k * 60 + 15 }, () => m.rod([-0.2, 0, 0], [0.2, 0, 0], 0.007, shade(color, -0.2), { sides: 3, ends: false }));
  m.line([[x - w * 0.4, y + 0.1, z - 0.1], [x - w * 0.52, y + 0.02, z - 0.06], [x - w * 0.52, y - 0.7, z - 0.02]], 0.02, 0x5a5560, { sides: 4 });
}
/** Pipe along wall points [x, y] */
export const pipe = (m, points, r = 0.035, color = 0x6b6570, z = -0.05) => m.use('metal').line(points.map(([x, y]) => [x, y, z]), r, color, { sides: 6 });

// ---------------------------------------------------------------- strings, cables, plants

/** Cable with paper lanterns. a and b = ends, n = lanterns */
export function lanterns(m, a, b, drop, n, colors, { r = 0.15, h = 0.38, ribs = 2, every = true } = {}) {
  const points = sag(a, b, drop, n + 1);
  m.use('plastic').line(points, 0.011, 0x1c1820, { sides: 3 });
  for (let k = 1; k <= n; k++) {
    if (!every && k % 2) continue;
    const [x, y, z] = points[k], s = 0.88 + m.random() * 0.24;
    paperLantern(m, x, y - h * s - 0.05, z, r * s, h * s, colors[(k - 1) % colors.length], { ribs, sides: 8, mark: k % 3 === 0, tassel: k % 3 === 1 });
    m.use('metal').rod([x, y - 0.06, z], [x, y, z], 0.006, C.black, { sides: 3, ends: false });
  }
  return m;
}
/** Cable with small bulbs */
export function bulbs(m, a, b, drop, n, colors, r = 0.034) {
  const points = sag(a, b, drop, Math.max(6, Math.min(n, 14)));
  m.use('plastic').line(points, 0.008, 0x1c1820, { sides: 3 });
  for (let k = 1; k < n; k++) {
    const u = k / n, y = a[1] + (b[1] - a[1]) * u - 4 * drop * u * (1 - u);
    m.use('glow').ball(a[0] + (b[0] - a[0]) * u, y - r * 1.5, a[2] + (b[2] - a[2]) * u, r, r * 1.3, r, colors[k % colors.length], { sides: 5, rings: 2 });
  }
  return m;
}
export const cable = (m, a, b, drop = 0.4, r = 0.014, color = 0x17121b) => m.use('plastic').line(sag(a, b, drop, 9), r, color, { sides: 3 });
/** Washing line: pieces of clothing between two points */
export function washing(m, a, b, drop, items) {
  const points = sag(a, b, drop, 10), L = Math.hypot(b[0] - a[0], b[2] - a[2]), yaw = (Math.atan2(-(b[2] - a[2]), b[0] - a[0]) * 180) / Math.PI;
  m.use('straw').line(points, 0.009, 0xd8cfc0, { sides: 3 });
  items.forEach(([kind, color], k) => {
    const u = (k + 0.7) / (items.length + 0.4), y = a[1] + (b[1] - a[1]) * u - 4 * drop * u * (1 - u);
    m.at(a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u, { yaw }, () => {
      const w = Math.min(0.72, (L / items.length) * 0.78), wave = m.rand(0, 6), S = (x, v) => 0.03 * Math.sin(x * 9 + wave) * v, cloth = (x0, x1, y0, y1, c, n = 3) => m.use('cloth').sheet(n, 2, (p, q) => { const x = x0 + (x1 - x0) * p; return [x, y0 + (y1 - y0) * (1 - q), S(x, q)]; }, (p, q) => shade(c, -0.12 * q));
      if (kind === 'sheet') { cloth(-w / 2, w / 2, -0.62, 0.01, color, 4); m.use('paint'); cloth(-w / 2, w / 2, -0.55, -0.49, shade(color, -0.35), 4); }
      else if (kind === 'shirt') { cloth(-w * 0.3, w * 0.3, -0.52, 0.0, color); for (const s of [-1, 1]) m.use('cloth').sheet(1, 1, (p, q) => [s * (w * 0.3 + 0.17 * p * 1), -0.02 - 0.14 * q - 0.13 * p, S(0.3, 0.3)], shade(color, -0.1)); m.use('paint'); m.at(0, -0.3, -0.035, () => paw(m, 0, 0, 0, 0.18, shade(color, 0.6), 6)); }
      else if (kind === 'sock') for (const s of [-1, 1]) { cloth(s * 0.1 - 0.045, s * 0.1 + 0.045, -0.24, 0.0, color, 1); m.use('cloth').box(s * 0.1 - 0.035, -0.3, 0, 0.16, 0.08, 0.05, color, { bevel: 0.02 }); }
      else if (kind === 'fish') { m.use('clay').ball(0, -0.2, 0, 0.055, 0.17, 0.03, color, { sides: 7, rings: 5 }); m.use('cloth'); m.sheet(1, 1, (p, q) => [(p - 0.5) * 0.14 * q + (p - 0.5) * 0.02, -0.35 - 0.1 * q, 0], shade(color, -0.1)); }
      else { cloth(-w * 0.24, w * 0.24, -0.2, 0.0, color); for (const s of [-1, 1]) cloth(s * w * 0.13 - w * 0.1, s * w * 0.13 + w * 0.1, -0.6, -0.18, shade(color, -0.06), 1); }
      m.use('plank'); for (const s of [-1, 1]) m.box(s * w * 0.22, -0.03, 0, 0.02, 0.07, 0.03, 0xe9c98a, { bevel: 0 });
    });
  });
  return m;
}
/** Bamboo with leaves only above head height, so nobody hides in a plant without noticing */
export function bamboo(m, x, y, z, h, { lean = 0.12, color = 0x7d9a4a } = {}) {
  const a = m.rand(0, 6.28), top = [x + Math.cos(a) * lean, y + h, z + Math.sin(a) * lean], n = Math.round(h / 0.42), P = (t) => [x + (top[0] - x) * t * t, y + h * t, z + (top[2] - z) * t * t];
  for (let k = 0; k < n; k++) m.use('post').rod(P(k / n), P((k + 1) / n), 0.022 - 0.01 * (k / n), m.vary(color, 0.14), { r1: 0.02 - 0.01 * (k / n), sides: 5, ends: false });
  for (let k = 0; k < 13; k++) {
    const t = 0.66 + m.random() * 0.36, [px, py, pz] = P(Math.min(1, t)), b = m.rand(0, 6.28), L = m.rand(0.28, 0.5), w = 0.045, dx = Math.cos(b), dz = Math.sin(b), c = m.vary(0x5f9a4c, 0.25);
    m.use('leaf').sheet(1, 2, (u, v) => { const s = (u - 0.5) * 2 * w * Math.sin(Math.PI * Math.min(0.98, v * 0.9 + 0.08)); return [px + dx * L * v - dz * s, py + 0.06 - 0.26 * v * v, pz + dz * L * v + dx * s]; }, c);
  }
}
/** Low leaves and flowers in a planter, 0.16 m at most */
export function greens(m, x, y, z, w, d, colors, n) {
  for (let k = 0; k < n; k++) {
    const px = x + m.rand(-w / 2, w / 2), pz = z + m.rand(-d / 2, d / 2), r = m.rand(0.05, 0.1);
    m.use('leaf').ball(px, y + r * 0.5, pz, r * 1.25, r * 0.9, r * 1.25, m.vary(0x4f8a45, 0.25), { sides: 6, rings: 3, jitter: 0.25, top: 0x84b95c });
    if (k % 2) m.use('leaf').ball(px + 0.03, y + r * 1.3, pz, 0.03, 0.024, 0.03, colors[k % colors.length], { sides: 5, rings: 2 });
  }
}
/** Diamond kite in the plane of a wall. s = width */
export function kite(m, x, y, z, s, a, b, { tail = true, yaw = 0, roll = 0 } = {}) {
  m.at(x, y, z, { yaw, roll }, () => {
    const p = { t: [0, 0.62 * s], l: [0.44 * s, 0.14 * s], r: [-0.44 * s, 0.14 * s], b: [0, -0.62 * s], c: [0, 0.14 * s] }, V = ([px, py], bulge = 0) => [px, py, -bulge];
    for (const [q, w, c] of [['t', 'r', a], ['l', 't', b], ['r', 'b', b], ['b', 'l', a]]) { m.use('cloth').tri(V(p[q]), V(p[w]), V(p.c, 0.05 * s), c).tri(V(p[w]), V(p[q]), V(p.c, 0.05 * s - 0.004), shade(c, -0.25)); }
    m.use('post').rod(V(p.t, 0.004), V(p.b, 0.004), 0.008, 0x8a5a34, { sides: 3 }).rod(V(p.l, 0.004), V(p.r, 0.004), 0.008, 0x8a5a34, { sides: 3 });
    if (tail) { const pts = [0, 1, 2, 3, 4].map((k) => [Math.sin(k * 1.7) * 0.08 * s, -0.62 * s - k * 0.17 * s, 0]); m.use('straw').line(pts, 0.005, 0xf3efe6, { sides: 3 }); for (let k = 1; k < 5; k++) m.use('cloth').box(pts[k][0], pts[k][1], 0, 0.12 * s, 0.035 * s, 0.01, k % 2 ? a : b, { bevel: 0, roll: 25 }); }
  });
}
/** Wooden or steel pole outside the railing for the ends of cables */
export const pole = (m, x, y, z, h, color = 0x4b3440, r = 0.055) => m.use('post').rod([x, y - 0.6, z], [x, y + h, z], r, color, { r1: r * 0.8, sides: 7 }).use('metal').ball(x, y + h + 0.03, z, r * 1.1, r * 1.1, r * 1.1, C.gold, { sides: 6, rings: 4 });
/** Lamp shade that hangs from a cable. y = bottom of the shade */
export function shadeLamp(m, x, y, z, r, color, light, top) {
  m.use('metal').rod([x, y + r * 0.9, z], [x, top, z], 0.008, C.black, { sides: 3, ends: false });
  turned(m.use('clay'), x, y, z, [[0, r], [r * 0.3, r * 0.82], [r * 0.72, r * 0.26], [r * 0.95, r * 0.18]], color, { sides: 12, lid: color });
  m.use('glow').disc(Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * 6.283; return [x + Math.cos(a) * r * 0.86, y + 0.012, z + Math.sin(a) * r * 0.86]; }), light);
}
export { ART, C, MeshBuilder, arc, awning, bottle, card, dot, fish, flat, flatFront, lathe, letters, lettersWidth, mix, paperLantern, paw, pixels, ring, sag, shade, turned };
