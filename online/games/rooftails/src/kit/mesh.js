// Builds chunky low-poly models from code: bevelled boxes, turned wood, ropes, cloth. No three.js, so it runs in Node tools and tests.
// The idea (vertex colours + one finish id per vertex + automatic bevels, one painted material for everything) comes from the
// builder in Katun 3D, MIT, (c) 2026 Stevan Bogosavljevic. Rewritten and extended here. See art/CREDITS.md.
//
// const m = new MeshBuilder({ seed: 3, detail: 0 });
// m.use('plank').box(0, 0, 0, 0.7, 0.5, 0.5, 0xb98a4e);              // x z = middle, y = BOTTOM, sizes in metres
// m.at(0.2, 0.5, 0, 30, () => m.use('clay').lathe(0, 0, 0, [[0, 0.05], [0.1, 0.12]], 0xaa5533));   // move and turn (degrees)
// const mesh = m.ao(0.25, 0.35).build();

/** How a surface is painted. Order = id per vertex. The view's material gives each its texture. */
export const FINISH = {
  plain: 0, plank: 1 /* wood, grain along x */, beam: 2 /* grain along z */, post: 3 /* grain along y */, stone: 4, tile: 5, metal: 6, glow: 7 /* own light */,
  cloth: 8, straw: 9, leaf: 10, clay: 11 /* glazed */, paper: 12, plaster: 13, paint: 14 /* chipped paint */, dirt: 15, grass: 16, fur: 17, plastic: 18, glass: 19, water: 20,
};
export const FINISH_NAMES = Object.keys(FINISH);

const parsed = new Map();
/** 0xrrggbb from a number or '#rrggbb' */
export function rgb(color) {
  if (typeof color === 'number') return color;
  let n = parsed.get(color);
  if (n === undefined) parsed.set(color, (n = parseInt(color.slice(1), 16)));
  return n;
}
export function mix(a, b, t) {
  a = rgb(a);
  b = rgb(b);
  const k = t < 0 ? 0 : t > 1 ? 1 : t, c = (s) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s;
  return c(16) | c(8) | c(0);
}
/** Painter's light and shadow: brighter goes to warm cream, darker to deep blue. amount -1..1 */
export const shade = (color, amount) => mix(color, amount < 0 ? 0x0c2035 : 0xffebae, Math.abs(amount));
export function random(seed = 1) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const TURN = Math.PI * 2;

export class MeshBuilder {
  /** @param {{seed?:number, detail?:0|1}} [options] detail 1 = far version: fewer sides, no bevels, fine() parts left out */
  constructor({ seed = 1, detail = 0 } = {}) {
    this.pos = [];
    this.nor = [];
    this.col = [];
    this.fin = [];
    this.idx = [];
    this.finish = 0;
    this.detail = detail;
    this.random = random(seed);
    /** row-major 3x4 */
    this.m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
    this.gradient = null;
  }
  get triangles() {
    return this.idx.length / 3;
  }
  /** Finish for everything that follows */
  use(name) {
    if (!(name in FINISH)) throw Error('Unknown finish ' + name);
    this.finish = FINISH[name];
    return this;
  }
  /** Small parts nobody sees from far away */
  fine(fn) {
    if (!this.detail) fn(this);
    return this;
  }
  /** Number of sides for the current detail */
  sides(n) {
    return this.detail ? Math.max(5, Math.round(n * 0.5)) : n;
  }
  /** Random number between a and b, the same on every device */
  rand(a, b) {
    return a + this.random() * (b - a);
  }
  /** Slightly different shade of a colour, for boards and stones side by side */
  vary(color, amount = 0.1) {
    return shade(color, (this.random() * 2 - 1) * amount);
  }
  /**
   * Run fn in a moved and turned space. Angles in degrees, applied yaw, then pitch, then roll. Nests.
   * @param {number|{yaw?:number,pitch?:number,roll?:number,scale?:number}} turn a yaw or an object
   */
  at(x, y, z, turn, fn) {
    if (typeof turn === 'function') [turn, fn] = [0, turn];
    const { yaw = 0, pitch = 0, roll = 0, scale = 1 } = typeof turn === 'number' ? { yaw: turn } : turn, k = Math.PI / 180;
    const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw * k), Math.sin(yaw * k), Math.cos(pitch * k), Math.sin(pitch * k), Math.cos(roll * k), Math.sin(roll * k)];
    const r = [cy * cr + sy * sp * sr, sy * sp * cr - cy * sr, sy * cp, cp * sr, cp * cr, -sp, cy * sp * sr - sy * cr, sy * sr + cy * sp * cr, cy * cp];
    const p = this.m, q = [];
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) q.push((p[a * 4] * r[b] + p[a * 4 + 1] * r[3 + b] + p[a * 4 + 2] * r[6 + b]) * scale);
      q.push(p[a * 4] * x + p[a * 4 + 1] * y + p[a * 4 + 2] * z + p[a * 4 + 3]);
    }
    this.m = q;
    fn(this);
    this.m = p;
    return this;
  }
  /** One vertex. Without a normal the face gets a flat one. @returns {number} */
  vertex(p, color, n) {
    const m = this.m, c = rgb(color);
    this.pos.push(m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]);
    if (n) this.nor.push(...unit([m[0] * n[0] + m[1] * n[1] + m[2] * n[2], m[4] * n[0] + m[5] * n[1] + m[6] * n[2], m[8] * n[0] + m[9] * n[1] + m[10] * n[2]]));
    else this.nor.push(0, 0, 0);
    this.col.push((c >> 16) & 255, (c >> 8) & 255, c & 255);
    this.fin.push(this.finish);
    return this.pos.length / 3 - 1;
  }
  /** Counter-clockwise seen from outside */
  tri(a, b, c, color, cb = color, cc = color) {
    this.idx.push(this.vertex(a, color), this.vertex(b, cb), this.vertex(c, cc));
    return this;
  }
  /** Counter-clockwise seen from outside, one colour or one per corner */
  quad(a, b, c, d, ca, cb = ca, cc = ca, cd = ca) {
    const i = this.vertex(a, ca);
    this.vertex(b, cb);
    this.vertex(c, cc);
    this.vertex(d, cd);
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    return this;
  }

  /**
   * Box. x z = middle, y = bottom. Big enough boxes get a bevel by themselves, which is most of the hand-made look.
   * @param {{top?:any, bottom?:any, bevel?:number, yaw?:number, pitch?:number, roll?:number}} [o] top and bottom colours, bevel in metres (0 = sharp)
   */
  box(x, y, z, w, h, d, color, o = {}) {
    if (o.yaw || o.pitch || o.roll) return this.at(x, y, z, { yaw: o.yaw, pitch: o.pitch, roll: o.roll }, () => this.box(0, 0, 0, w, h, d, color, { ...o, yaw: 0, pitch: 0, roll: 0 }));
    const least = Math.min(w, h, d), top = o.top ?? color, bottom = o.bottom ?? color;
    const bevel = o.bevel ?? (this.detail || least < 0.05 || Math.max(w, h, d) < 0.16 ? 0 : Math.min(0.035, least * 0.17));
    const P = (a, b, c) => [x + (a * w) / 2, y + (b + 1) * 0.5 * h, z + (c * d) / 2];
    if (!bevel) {
      const [a, b, c, e, f, g, i, j] = [P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), P(-1, -1, -1), P(1, -1, -1), P(1, 1, -1), P(-1, 1, -1)];
      return this.quad(a, b, c, e, color).quad(g, f, j, i, color).quad(f, a, e, j, bottom, bottom, color, color).quad(b, g, i, c, bottom, bottom, color, color).quad(e, c, i, j, top).quad(f, g, b, a, bottom);
    }
    const I = 1 - (2 * bevel) / w, E = 1 - (2 * bevel) / h, A = 1 - (2 * bevel) / d, edge = mix(bottom, color, 0.6), light = shade(top, 0.14);
    const ring = (b) => [P(-I, b, 1), P(I, b, 1), P(1, b, A), P(1, b, -A), P(I, b, -1), P(-I, b, -1), P(-1, b, -A), P(-1, b, A)];
    const low = ring(-E), high = ring(E);
    for (let k = 0; k < 8; k++) {
      const n = (k + 1) % 8, side = k % 2 ? shade(color, 0.07) : color, under = k % 2 ? edge : mix(bottom, color, 0.75);
      this.quad(low[k], low[n], high[n], high[k], under, under, side, side);
    }
    for (const up of [false, true]) {
      const s = up ? 1 : -1, Z = up ? high : low, face = up ? top : bottom, rim = up ? light : edge;
      const c = [P(-I, s, A), P(I, s, A), P(I, s, -A), P(-I, s, -A)];
      if (up) this.quad(c[0], c[1], c[2], c[3], face);
      else this.quad(c[3], c[2], c[1], c[0], face);
      for (let q = 0; q < 4; q++) {
        const n = (q + 1) % 4, a = Z[2 * q], b = Z[2 * q + 1], e = Z[2 * n];
        if (up) this.quad(a, b, c[n], c[q], rim, rim, face, face).tri(b, e, c[n], rim, rim, face);
        else this.quad(b, a, c[q], c[n], rim, rim, face, face).tri(e, b, c[n], rim, rim, face);
      }
    }
    return this;
  }
  /** Boards side by side. axis 'x' or 'z' = the way the grain runs, n boards share the other direction. */
  boards(x, y, z, w, h, d, n, color, { axis = 'x', gap = 0.012, vary = 0.12, top, bevel } = {}) {
    const old = this.finish;
    this.finish = axis === 'x' ? FINISH.plank : FINISH.beam;
    if (this.detail) this.box(x, y, z, w, h, d, color, { top });
    else
      for (let i = 0; i < n; i++) {
        const c = this.vary(color, vary), step = (axis === 'x' ? d : w) / n, at = (i + 0.5) * step - (axis === 'x' ? d : w) / 2, drop = this.random() * Math.min(0.006, h * 0.15);
        if (axis === 'x') this.box(x, y, z + at, w - this.random() * 0.012, h - drop, step - gap, c, { top: top && this.vary(top, vary), bevel });
        else this.box(x + at, y, z, step - gap, h - drop, d - this.random() * 0.012, c, { top: top && this.vary(top, vary), bevel });
      }
    this.finish = old;
    return this;
  }
  /** Upright cylinder or cone. r1 = radius at the top */
  cyl(x, y, z, r, h, color, { r1 = r, sides = 12, top = color, bottom = color } = {}) {
    return this.lathe(x, y, z, [[0, r], [h, r1]], color, { sides, top, bottom });
  }
  /**
   * Turned shape around the y axis.
   * @param {[number, number, any?][]} profile [height, radius, colour?] from bottom to top. A repeated height makes a sharp edge.
   * @param {{sides?:number, top?:any, bottom?:any, open?:boolean, vary?:number, flat?:boolean, squash?:number, phase?:number}} [o]
   *   open = no lids, vary = different shade per side (staves), flat = hard edges between sides, squash = depth / width
   */
  lathe(x, y, z, profile, color, { sides = 12, top, bottom, open = false, vary = 0, flat = false, squash = 1, phase = 0 } = {}) {
    const n = this.sides(sides), tint = Array.from({ length: n }, () => (vary ? (this.random() * 2 - 1) * vary : 0));
    const P = (k, h, r) => {
      const a = ((k + phase) / n) * TURN;
      return [x + r * Math.sin(a), y + h, z + r * Math.cos(a) * squash];
    };
    for (let j = 1; j < profile.length; j++) {
      const [h0, r0, c0 = color] = profile[j - 1], [h1, r1, c1 = color] = profile[j];
      if (r0 < 1e-5 && r1 < 1e-5) continue;
      const slope = r0 - r1, rise = h1 - h0, norm = (k) => {
        const a = ((k + phase) / n) * TURN;
        return Math.abs(rise) < 1e-6 ? [0, slope > 0 ? 1 : -1, 0] : unit([Math.sin(a) * rise * squash, slope * squash, Math.cos(a) * rise]);
      };
      for (let k = 0; k < n; k++) {
        const u = flat ? norm(k + 0.5) : norm(k), v = flat ? u : norm(k + 1), a = tint[k] ? shade(c0, tint[k]) : c0, b = tint[k] ? shade(c1, tint[k]) : c1;
        const i = this.vertex(P(k, h0, r0), a, u);
        this.vertex(P(k + 1, h0, r0), a, v);
        this.vertex(P(k + 1, h1, r1), b, v);
        this.vertex(P(k, h1, r1), b, u);
        if (r0 > 1e-5) this.idx.push(i, i + 1, i + 2);
        if (r1 > 1e-5) this.idx.push(i, i + 2, i + 3);
      }
    }
    if (!open) {
      const [h0, r0, c0 = color] = profile[0], [h1, r1, c1 = color] = profile.at(-1);
      if (r0 > 1e-5) this.disc(Array.from({ length: n }, (_, k) => P(n - k, h0, r0)), bottom ?? c0);
      if (r1 > 1e-5) this.disc(Array.from({ length: n }, (_, k) => P(k, h1, r1)), top ?? c1);
    }
    return this;
  }
  /** Flat convex polygon, counter-clockwise from outside */
  disc(points, color) {
    const first = points.map((p) => this.vertex(p, color))[0];
    for (let k = 2; k < points.length; k++) this.idx.push(first, first + k - 1, first + k);
    return this;
  }
  /** Round bar from a to b */
  rod(a, b, r, color, { r1 = r, sides = 6, ends = true, end = color } = {}) {
    const n = this.detail ? Math.max(4, Math.round(sides * 0.6)) : sides, along = unit(sub(b, a)), u = unit(cross(along, Math.abs(along[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(along, u);
    const dir = (k) => {
      const t = (k / n) * TURN, c = Math.cos(t), s = Math.sin(t);
      return [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s];
    };
    const add = (p, q, s) => [p[0] + q[0] * s, p[1] + q[1] * s, p[2] + q[2] * s];
    for (let k = 0; k < n; k++) {
      const p = dir(k), q = dir(k + 1), i = this.vertex(add(a, p, r), color, p);
      this.vertex(add(a, q, r), color, q);
      this.vertex(add(b, q, r1), color, q);
      this.vertex(add(b, p, r1), color, p);
      this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    if (ends) {
      if (r > 0) this.disc(Array.from({ length: n }, (_, k) => add(a, dir(n - k), r)), end);
      if (r1 > 0) this.disc(Array.from({ length: n }, (_, k) => add(b, dir(k), r1)), end);
    }
    return this;
  }
  /** Rope, wire, handle: bars through points */
  line(points, r, color, { sides = 5 } = {}) {
    for (let k = 1; k < points.length; k++) this.rod(points[k - 1], points[k], r, color, { sides, ends: k === 1 || k === points.length - 1 });
    return this;
  }
  /** Arc of a circle as points, for handles and wheels. Plane 'xy' | 'zy' | 'xz', angles in degrees. */
  static arc(x, y, z, r, from, to, n = 8, plane = 'xy', squash = 1) {
    return Array.from({ length: n + 1 }, (_, k) => {
      const a = ((from + ((to - from) * k) / n) * Math.PI) / 180, c = Math.cos(a) * r, s = Math.sin(a) * r * squash;
      return plane === 'xy' ? [x + c, y + s, z] : plane === 'zy' ? [x, y + s, z + c] : [x + c, y, z + s];
    });
  }
  /** Ball or egg. y = MIDDLE. jitter 0..0.4 makes stones and bushes */
  ball(x, y, z, rx, ry, rz, color, { sides = 10, rings = 6, jitter = 0, top, bottom } = {}) {
    const n = this.sides(sides), m = this.detail ? Math.max(3, Math.round(rings * 0.6)) : rings, rows = [];
    for (let j = 0; j <= m; j++) {
      const t = (Math.PI * j) / m, row = [], tone = j / m < 0.5 ? mix(bottom ?? color, color, (j / m) * 2) : mix(color, top ?? color, (j / m) * 2 - 1);
      for (let k = 0; k < n; k++) {
        const a = ((k + (j % 2) * 0.5) / n) * TURN, w = jitter && j && j < m ? 1 + (this.random() - 0.5) * jitter * 2 : 1;
        const d = [Math.sin(t) * Math.sin(a), -Math.cos(t), Math.sin(t) * Math.cos(a)];
        row.push([[x + d[0] * rx * w, y + d[1] * ry * w, z + d[2] * rz * w], jitter ? undefined : unit([d[0] / rx, d[1] / ry, d[2] / rz]), tone]);
      }
      rows.push(row);
    }
    const put = (r) => this.vertex(r[0], r[2], r[1]);
    for (let j = 1; j <= m; j++)
      for (let k = 0; k < n; k++) {
        const o = j % 2, a = rows[j - 1][k], b = rows[j - 1][(k + 1) % n], c = rows[j][(k + 1) % n], d = rows[j][k];
        // Neighbouring rows are half a step apart. The diagonal follows that.
        if (o) {
          if (j > 1) this.idx.push(put(a), put(b), put(d));
          if (j < m) this.idx.push(put(b), put(c), put(d));
        } else {
          if (j > 1) this.idx.push(put(a), put(b), put(c));
          if (j < m) this.idx.push(put(a), put(c), put(d));
        }
      }
    return this;
  }
  /** Curved sheet: awnings, cloth, petals, roofs. point(u, v) for u and v in 0..1. u x v must point outwards (up). */
  sheet(nu, nv, point, color, { both = true, smooth = true } = {}) {
    if (this.detail) [nu, nv] = [Math.max(1, Math.round(nu / 2)), Math.max(1, Math.round(nv / 2))];
    const P = (i, j) => point(i / nu, j / nv), C = (i, j) => (typeof color === 'function' ? color(i / nu, j / nv) : color);
    const N = (i, j, s) => {
      const e = 0.002, u = i / nu, v = j / nv, a = sub(point(Math.min(1, u + e), v), point(Math.max(0, u - e), v)), b = sub(point(u, Math.min(1, v + e)), point(u, Math.max(0, v - e)));
      const n = unit(cross(a, b));
      return [n[0] * s, n[1] * s, n[2] * s];
    };
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const at = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        for (const s of both ? [1, -1] : [1]) {
          const v = at.map(([a, b]) => this.vertex(P(a, b), s < 0 ? shade(C(a, b), -0.18) : C(a, b), smooth ? N(a, b, s) : undefined));
          if (s > 0) this.idx.push(v[0], v[1], v[2], v[0], v[2], v[3]);
          else this.idx.push(v[0], v[2], v[1], v[0], v[3], v[2]);
        }
      }
    return this;
  }
  /** Upright prism over a convex outline [[x, z], ...], counter-clockwise seen from above (x to -z). y = bottom */
  prism(outline, y, h, color, { top = color, bottom = color } = {}) {
    const n = outline.length, area = outline.reduce((s, [ax, az], k) => s + ax * outline[(k + 1) % n][1] - outline[(k + 1) % n][0] * az, 0), o = area < 0 ? outline : [...outline].reverse();
    for (let k = 0; k < n; k++) {
      const [ax, az] = o[k], [bx, bz] = o[(k + 1) % n];
      this.quad([ax, y, az], [bx, y, bz], [bx, y + h, bz], [ax, y + h, az], bottom, bottom, color, color);
    }
    this.disc(o.map(([x, z]) => [x, y + h, z]), top);
    return this.disc([...o].reverse().map(([x, z]) => [x, y, z]), bottom);
  }
  /** Add a finished mesh. turn as in at() */
  stamp(mesh, x = 0, y = 0, z = 0, turn = 0) {
    return this.at(x, y, z, turn, () => {
      const base = this.pos.length / 3, old = this.finish, { pos: p, normal: n, color: c, finish: f } = mesh;
      for (let i = 0; i < p.length; i += 3) {
        this.finish = f[i / 3];
        this.vertex([p[i], p[i + 1], p[i + 2]], (c[i] << 16) | (c[i + 1] << 8) | c[i + 2], [n[i], n[i + 1], n[i + 2]]);
      }
      this.finish = old;
      for (const i of mesh.index) this.idx.push(i + base);
    });
  }
  /** Painted contact shade: darker from the floor up to `height`. amount 0..1 */
  ao(height = 0.3, amount = 0.35, from = 0) {
    this.gradient = [height, amount, from];
    return this;
  }
  /** @returns {import('../core/types.js').Mesh} */
  build() {
    const pos = new Float32Array(this.pos), normal = new Float32Array(this.nor), color = new Uint8Array(this.col), min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < this.idx.length; i += 3) {
      const [a, b, c] = [this.idx[i] * 3, this.idx[i + 1] * 3, this.idx[i + 2] * 3];
      if ([a, b, c].every((v) => normal[v] || normal[v + 1] || normal[v + 2])) continue;
      const n = unit(cross([pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]]));
      for (const v of [a, b, c]) if (!normal[v] && !normal[v + 1] && !normal[v + 2]) normal.set(n, v);
    }
    if (this.gradient) {
      const [height, amount, from] = this.gradient;
      for (let i = 0; i < pos.length; i += 3) {
        const t = Math.max(0, Math.min(1, (pos[i + 1] - from) / height)), k = (1 - t) * (1 - t) * amount;
        if (k > 0 && this.fin[i / 3] !== FINISH.glow) for (let j = 0; j < 3; j++) color[i + j] = color[i + j] * (1 - k) + [12, 32, 53][j] * k * 0.6;
      }
    }
    for (let i = 0; i < pos.length; i++) {
      min[i % 3] = Math.min(min[i % 3], pos[i]);
      max[i % 3] = Math.max(max[i % 3], pos[i]);
    }
    return { pos, normal, color, finish: new Uint8Array(this.fin), index: new Uint32Array(this.idx), triangles: this.idx.length / 3, min, max };
  }
}
