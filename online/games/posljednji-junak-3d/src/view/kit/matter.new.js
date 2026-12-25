// Colours, matrices, material codes and the mesh builder every model is made with.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { BufferAttribute, BufferGeometry, Euler, Matrix4, Quaternion, Vector3 } from 'three';

export function shadeColor(t, e) {
  return (
    (Math.min(255, Math.max(0, (t >> 16) * e)) << 16) |
    (Math.min(255, Math.max(0, ((t >> 8) & 255) * e)) << 8) |
    Math.min(255, Math.max(0, (t & 255) * e))
  );
}

export function mixColor(t, e, n) {
  return (
    (mix(t >> 16, e >> 16, n) << 16) |
    (mix((t >> 8) & 255, (e >> 8) & 255, n) << 8) |
    mix(t & 255, e & 255, n)
  );
}

export function place(t = 0, e = 0, n = 0, i = 0, r = 0, a = 0, s = 1, o = s, l = s) {
  return new Matrix4().compose(tmpPoint.set(t, e, n), tmpTurn.setFromEuler(tmpEuler.set(r, i, a, 'YXZ')), tmpScale.set(s, o, l));
}

export function placeIn(t, ...e) {
  return place(...e).premultiply(t);
}

export function placeBetween(t, e) {
  let n = new Vector3(e[0] - t[0], e[1] - t[1], e[2] - t[2]),
    i = n.length(),
    r = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), n.normalize());
  return new Matrix4().compose(
    tmpPoint.set((t[0] + e[0]) * 0.5, (t[1] + e[1]) * 0.5, (t[2] + e[2]) * 0.5),
    r,
    tmpScale.set(1, i, 1),
  );
}

export const STONE = 0;
export const WOOD = 1;
export const METAL = 2;
export const BRASS = 3;
export const CLOTH = 4;
export const SNOW_CAP = 7;
export const GLOW = 8;
export const FLAME = 9;
export const WATER = 10;
export const SKIN = 11;
export const TILE = 12;
export const GROUND = 13;
export const CAPE = 15;
export const FEATHER = 17;
export const FLAG = 18;
export const LEATHER = 19;
export const FACE = 20;
export const EMBER = 21;
export const NEEDLES = 22;
export const NEEDLES_SNOW = 23;
export const LEAVES = 24;
export const LEAVES_AUTUMN = 25;
export const GRASS = 26;
export const GRASS_DRY = 27;
export const GRASS_FLOWER = 28;
export const PI = Math.PI;
export const TAU = PI * 2;
export const mix = (t, e, n) => t + (e - t) * n;
export const tmpPoint = new Vector3();
export const tmpScale = new Vector3();
export const tmpEuler = new Euler();
export const tmpTurn = new Quaternion();
export const tmpA = new Vector3();
export const tmpB = new Vector3();
export const tmpC = new Vector3();
export const tmpD = new Vector3();
export const tmpNormal = new Vector3();
export const tmpDirection = new Vector3();
export const IDENTITY = new Matrix4();
/** Direction towards the camera. It never turns, so solid faces that look away from it are never seen. */
export const PITCH = 0.616;
const EYE_Y = Math.sin(PITCH), EYE_Z = Math.cos(PITCH);
/** Closed bodies. Cloth, leaves, water, flames and flags are open or move, both sides of them can be seen. */
const CLOSED = new Uint8Array(64);
for (const kind of [STONE, WOOD, METAL, BRASS, SNOW_CAP, GLOW, TILE, LEATHER, EMBER]) CLOSED[kind] = 1;
const ring = (n) => new Float64Array(n * 3);

/**
 * Collects triangles. Every model of the game is written against this class.
 * `scenery = true`: for things that never move. Faces that no camera of this game can see are left out at once, which saves almost half of all triangles.
 */
export class MeshBuilder {
  nv = 0; // vertices
  solid = 0; // indices of closed things
  cards = 0; // indices of leaves and grass, cut out by their texture
  P; N; C; S; F;
  matrix = IDENTITY;
  surface = STONE;
  scenery = false;
  constructor(scenery = false, size = 512) {
    this.scenery = scenery;
    this.P = new Float32Array(size * 3); this.N = new Float32Array(size * 3); this.C = new Uint8Array(size * 4);
    this.S = new Uint32Array(size * 3); this.F = new Uint32Array(size);
  }
  get count() { return (this.solid + this.cards) / 3; }
  reset() { this.nv = this.solid = this.cards = 0; this.matrix = IDENTITY; this.surface = STONE; return this; }
  room(n) {
    if ((this.nv + n) * 3 <= this.P.length) return;
    const size = Math.max(this.nv + n, (this.P.length / 3) * 2), grow = (old, Type, k) => { const a = new Type(size * k); a.set(old); return a; };
    this.P = grow(this.P, Float32Array, 3); this.N = grow(this.N, Float32Array, 3); this.C = grow(this.C, Uint8Array, 4);
  }
  index(n) { if (this.solid + n > this.S.length) { const a = new Uint32Array(Math.max(this.solid + n, this.S.length * 2)); a.set(this.S); this.S = a; } }
  card(n) { if (this.cards + n > this.F.length) { const a = new Uint32Array(Math.max(this.cards + n, this.F.length * 2)); a.set(this.F); this.F = a; } }

  at(matrix, draw) {
    const old = this.matrix;
    this.matrix = matrix.premultiply(old);
    draw();
    this.matrix = old;
  }
  atPoint(x, y, z, yaw, draw, size = 1) { this.at(place(x, y, z, yaw, 0, 0, size), draw); }
  point(x, y, z) { return tmpPoint.set(x, y, z).applyMatrix4(this.matrix).toArray(); }
  get vertexStart() { return this.nv * 3; }
  /** Bends the normals of everything since `from` towards a ball, for rocks that look hewn by hand */
  soften(from, x, y, z, rx, ry, rz, amount) {
    const [cx, cy, cz] = this.point(x, y, z), big = Math.max(rx, ry, rz) * 0.29, ix = 1 / Math.max(rx, big), iy = 1 / Math.max(ry, big), iz = 1 / Math.max(rz, big), { P, N } = this;
    for (let p = from, end = this.nv * 3; p < end; p += 3) {
      let dx = (P[p] - cx) * ix, dy = (P[p + 1] - cy) * iy, dz = (P[p + 2] - cz) * iz;
      const d = 1 / (Math.sqrt(dx * dx + dy * dy + dz * dz) || 1);
      dx *= d; dy *= d; dz *= d;
      let nx = N[p], ny = N[p + 1], nz = N[p + 2];
      const m = nx * dx + ny * dy + nz * dz;
      if (m < 0.01) continue;
      const k = amount * Math.min(1, m * 3.6);
      nx += (dx - nx) * k; ny += (dy - ny) * k; nz += (dz - nz) * k;
      const l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      N[p] = nx * l; N[p + 1] = ny * l; N[p + 2] = nz * l;
    }
  }
  push(x, y, z, nx, ny, nz, color, kind) {
    const v = this.nv++, p = v * 3, c = v * 4, { P, N, C } = this;
    P[p] = x; P[p + 1] = y; P[p + 2] = z;
    N[p] = nx; N[p + 1] = ny; N[p + 2] = nz;
    C[c] = color >> 16; C[c + 1] = color >> 8; C[c + 2] = color; C[c + 3] = kind;
    return v;
  }
  /** Triangle or flat quad out of world points. normal = null: from the winding */
  flat(ax, ay, az, bx, by, bz, cx, cy, cz, four, dx, dy, dz, color, kind, normal) {
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
    let gx = uy * vz - uz * vy, gy = uz * vx - ux * vz, gz = ux * vy - uy * vx;
    const l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
    gx /= l; gy /= l; gz /= l;
    let nx = gx, ny = gy, nz = gz;
    if (normal) {
      const m = this.matrix.elements, [x, y, z] = normal;
      nx = m[0] * x + m[4] * y + m[8] * z; ny = m[1] * x + m[5] * y + m[9] * z; nz = m[2] * x + m[6] * y + m[10] * z;
      const k = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      nx *= k; ny *= k; nz *= k;
      if (gx * nx + gy * ny + gz * nz < 0) { gy = -gy; gz = -gz; }
    }
    if (this.scenery && CLOSED[kind] && gy * EYE_Y + gz * EYE_Z < 0.002) return -1;
    this.room(4);
    const v = this.push(ax, ay, az, nx, ny, nz, color, kind);
    this.push(bx, by, bz, nx, ny, nz, color, kind);
    this.push(cx, cy, cz, nx, ny, nz, color, kind);
    this.index(6);
    const S = this.S;
    let i = this.solid;
    S[i++] = v; S[i++] = v + 1; S[i++] = v + 2;
    if (four) { this.push(dx, dy, dz, nx, ny, nz, color, kind); S[i++] = v; S[i++] = v + 2; S[i++] = v + 3; }
    this.solid = i;
    return v;
  }
  face(a, b, c, d, color, kind = this.surface, normal) {
    const m = this.matrix.elements, m0 = m[0], m1 = m[1], m2 = m[2], m4 = m[4], m5 = m[5], m6 = m[6], m8 = m[8], m9 = m[9], m10 = m[10], x = m[12], y = m[13], z = m[14];
    const a0 = a[0], a1 = a[1], a2 = a[2], b0 = b[0], b1 = b[1], b2 = b[2], c0 = c[0], c1 = c[1], c2 = c[2], d0 = d ? d[0] : 0, d1 = d ? d[1] : 0, d2 = d ? d[2] : 0;
    return this.flat(
      m0 * a0 + m4 * a1 + m8 * a2 + x, m1 * a0 + m5 * a1 + m9 * a2 + y, m2 * a0 + m6 * a1 + m10 * a2 + z,
      m0 * b0 + m4 * b1 + m8 * b2 + x, m1 * b0 + m5 * b1 + m9 * b2 + y, m2 * b0 + m6 * b1 + m10 * b2 + z,
      m0 * c0 + m4 * c1 + m8 * c2 + x, m1 * c0 + m5 * c1 + m9 * c2 + y, m2 * c0 + m6 * c1 + m10 * c2 + z,
      !!d, m0 * d0 + m4 * d1 + m8 * d2 + x, m1 * d0 + m5 * d1 + m9 * d2 + y, m2 * d0 + m6 * d1 + m10 * d2 + z,
      color, kind, normal);
  }
  /** A leaf card: u from l to d, v from c to h, `light` = brightness */
  frond(a, b, c, d, normal, kind, light, u0 = 0, u1 = 1, v0 = 0, v1 = 1) {
    const v = this.face(a, b, c, d, 0, kind, normal);
    this.solid -= 6;
    this.card(6);
    const F = this.F, C = this.C, l = Math.round(Math.min(255, light * 185));
    let i = this.cards;
    F[i++] = v; F[i++] = v + 1; F[i++] = v + 2; F[i++] = v; F[i++] = v + 2; F[i++] = v + 3;
    this.cards = i;
    u0 = Math.round(u0 * 255); u1 = Math.round(u1 * 255); v0 = Math.round(v0 * 255); v1 = Math.round(v1 * 255);
    let p = v * 4;
    C[p] = u0; C[p + 1] = v0; C[p + 2] = l; p += 4;
    C[p] = u0; C[p + 1] = v1; C[p + 2] = l; p += 4;
    C[p] = u1; C[p + 1] = v1; C[p + 2] = l; p += 4;
    C[p] = u1; C[p + 1] = v0; C[p + 2] = l;
  }
  /** A piece of a flag: the red channel is the way along the cloth, so it waves */
  fabric(a, b, c, d, u0, u1, v0, v1, color) {
    let p = this.face(a, b, c, d, 0, FLAG) * 4;
    for (const [u, v] of [[u0, v0], [u0, v1], [u1, v1], [u1, v0]]) { this.C[p] = Math.round(u * 255); this.C[p + 1] = Math.round(v * 255); this.C[p + 2] = color >> 16; p += 4; }
  }
  tri(a, b, c, color, kind = this.surface, normal) { this.face(a, b, c, null, color, kind, normal); }
  cap(points, color, kind = this.surface, up = true) {
    for (let i = 1; i < points.length - 1; i++) this.tri(points[0], points[up ? i + 1 : i], points[up ? i : i + 1], color, kind);
  }
  connect(low, high, color, kind = this.surface) {
    for (let i = 0; i < low.length; i++) {
      const k = (i + 1) % low.length;
      if (high[i] === high[k]) this.tri(low[i], high[i], low[k], color, kind);
      else this.face(low[i], high[i], high[k], low[k], color, kind);
    }
  }
  /** Smooth body of revolution. rows: [height, radius x, radius z, shift x, shift z, shade]. bend(point, angle, row) may move points. caps: 1 bottom, 2 top */
  sculpt(rows, color, kind, sides = 12, bend, caps = 3) {
    const n = rows.length, m = this.matrix.elements, W = ring(n * sides), first = this.nv, tmp = [0, 0, 0];
    this.room((n + 2) * sides);
    this.index(((n - 1) * 2 + 2) * sides * 3);
    const S = this.S, away = this.scenery && CLOSED[kind];
    for (let c = 0; c < n; c++) {
      const [h, rx, rz, sx = 0, sz = 0] = rows[c];
      for (let i = 0; i < sides; i++) {
        const a = (TAU * i) / sides, w = (c * sides + i) * 3;
        tmp[0] = sx + rx * Math.cos(a); tmp[1] = h; tmp[2] = sz + rz * Math.sin(a);
        if (bend) bend(tmp, a, c);
        const [x, y, z] = tmp;
        W[w] = m[0] * x + m[4] * y + m[8] * z + m[12]; W[w + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; W[w + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
      }
      if ((c === 0 && caps & 1) || (c === n - 1 && caps & 2)) {
        const p = c * sides * 3, ux = W[p + 6] - W[p], uy = W[p + 7] - W[p + 1], uz = W[p + 8] - W[p + 2], vx = W[p + 3] - W[p], vy = W[p + 4] - W[p + 1], vz = W[p + 5] - W[p + 2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const l = (c ? 1 : -1) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        nx *= l; ny *= l; nz *= l;
        if (away && ny * EYE_Y + nz * EYE_Z < 0.002) continue;
        const tone = shadeColor(color, rows[c][5] ?? 1), v = this.nv;
        for (let i = 0; i < sides; i++) this.push(W[p + i * 3], W[p + i * 3 + 1], W[p + i * 3 + 2], nx, ny, nz, tone, kind);
        for (let i = 1; i < sides - 1; i++) { S[this.solid++] = v; S[this.solid++] = v + (c ? i + 1 : i); S[this.solid++] = v + (c ? i : i + 1); }
      }
    }
    const base = this.nv;
    for (let c = 0; c < n; c++) {
      const up = Math.min(n - 1, c + 1) * sides, down = Math.max(0, c - 1) * sides, here = c * sides, tone = shadeColor(color, rows[c][5] ?? 1);
      for (let i = 0; i < sides; i++) {
        const u = (up + i) * 3, d = (down + i) * 3, p = (here + ((i + 1) % sides)) * 3, q = (here + ((i + sides - 1) % sides)) * 3, w = (here + i) * 3;
        const ax = W[u] - W[d], ay = W[u + 1] - W[d + 1], az = W[u + 2] - W[d + 2], bx = W[p] - W[q], by = W[p + 1] - W[q + 1], bz = W[p + 2] - W[q + 2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        this.push(W[w], W[w + 1], W[w + 2], nx * l, ny * l, nz * l, tone, kind);
      }
    }
    for (let c = 1; c < n; c++) for (let i = 0; i < sides; i++) {
      const a = (c - 1) * sides + i, b = c * sides + i, d = c * sides + ((i + 1) % sides), e = d - sides;
      if (away) {
        const p = a * 3, q = d * 3, r = b * 3, s = e * 3, ux = W[q] - W[p], uz = W[q + 2] - W[p + 2], uy = W[q + 1] - W[p + 1], vx = W[r] - W[s], vy = W[r + 1] - W[s + 1], vz = W[r + 2] - W[s + 2];
        // the two diagonals span the quad, their cross product points out of the body
        const gx = vy * uz - vz * uy, gy = vz * ux - vx * uz, gz = vx * uy - vy * ux, g = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
        if ((gy * EYE_Y + gz * EYE_Z) / g < -0.06) continue;
      }
      S[this.solid++] = base + a; S[this.solid++] = base + b; S[this.solid++] = base + d;
      S[this.solid++] = base + a; S[this.solid++] = base + d; S[this.solid++] = base + e;
    }
    if (this.solid === undefined) this.nv = first;
  }
  round(x, y, z, rx, ry, rz, color, kind = SKIN, sides = 10, rows = 6) {
    const list = [];
    for (let i = 0; i <= rows; i++) { const a = (i / rows - 0.5) * 3.04; list.push([y + ry * Math.sin(a), rx * Math.cos(a), rz * Math.cos(a), x, z]); }
    this.sculpt(list, color, kind, sides);
  }
  /** Faceted body of revolution around x, z. rows like sculpt. caps: 1 bottom, 2 top */
  loft(x, z, rows, color, kind = STONE, sides = 8, turn = 0, caps = 3) {
    const m = this.matrix.elements, n = rows.length, W = this.work && this.work.length >= sides * 6 ? this.work : (this.work = ring(sides * 4));
    let low = 0, high = sides * 3, lowPoint = false;
    for (let c = 0; c < n; c++) {
      const [h, rx, rz, sx = 0, sz = 0] = rows[c], tip = rx === 0 && rz === 0;
      for (let i = 0; i < sides; i++) {
        const a = (i * TAU) / sides + turn, px = x + sx + (tip ? 0 : rx * Math.cos(a)), pz = z + sz + (tip ? 0 : rz * Math.sin(a)), w = high + i * 3;
        W[w] = m[0] * px + m[4] * h + m[8] * pz + m[12]; W[w + 1] = m[1] * px + m[5] * h + m[9] * pz + m[13]; W[w + 2] = m[2] * px + m[6] * h + m[10] * pz + m[14];
      }
      if (c) for (let i = 0; i < sides; i++) {
        const k = (i + 1) % sides, a = low + i * 3, b = high + i * 3, d = high + k * 3, e = low + k * 3;
        if (tip) this.flat(W[a], W[a + 1], W[a + 2], W[b], W[b + 1], W[b + 2], W[e], W[e + 1], W[e + 2], false, 0, 0, 0, color, kind);
        else if (lowPoint) this.flat(W[a], W[a + 1], W[a + 2], W[b], W[b + 1], W[b + 2], W[d], W[d + 1], W[d + 2], false, 0, 0, 0, color, kind);
        else this.flat(W[a], W[a + 1], W[a + 2], W[b], W[b + 1], W[b + 2], W[d], W[d + 1], W[d + 2], true, W[e], W[e + 1], W[e + 2], color, kind);
      }
      const lid = c === 0 ? caps & 1 : c === n - 1 && caps & 2;
      if (lid && !tip) for (let i = 1; i < sides - 1; i++) {
        const a = high, b = high + (c ? i + 1 : i) * 3, d = high + (c ? i : i + 1) * 3;
        if (this.flat(W[a], W[a + 1], W[a + 2], W[b], W[b + 1], W[b + 2], W[d], W[d + 1], W[d + 2], false, 0, 0, 0, color, kind) < 0) break;
      }
      const old = low; low = high; high = old; lowPoint = tip;
    }
  }
  cone(x, y, z, low, height, high, color, kind = STONE, sides = 8, caps = 3) { this.loft(x, z, [[y, low, low], [y + height, high, high]], color, kind, sides, 0, caps); }
  oval(x, y, z, rx, ry, rz, color, kind = STONE, sides = 9) {
    this.loft(x, z, [[y - ry * 0.96, 0.32 * rx, 0.32 * rz], [y - ry * 0.49, 0.88 * rx, 0.88 * rz], [y + ry * 0.18, rx, rz], [y + ry * 0.75, 0.7 * rx, 0.7 * rz], [y + ry, 0.21 * rx, 0.21 * rz]], color, kind, sides);
  }
  /** A stone block with broken corners. The same place always gives the same stone */
  hewn(x, y, z, w, h, d, color, wear) {
    const [px, py, pz] = this.point(x, y, z);
    let c = ((px * 3779 + py * 37199 + pz * 9277 + w * 569 + d * 113) | 0) ^ 95817;
    const roll = () => ((c = (Math.imul(c, 1664525) + 1013904223) | 0), (c >>> 0) / 4294967296);
    const u = w * 0.5, f = d * 0.5, g = h * 0.5, top = y + g, foot = y - g, start = this.vertexStart, edge = Math.min(u * 0.285, f * 0.285, g * 0.49, wear * 1.24);
    const plain = this.low, x0 = [], x1 = [], x2 = [], x3 = [];
    for (let i = 0; i < 4; i++) {
      const sx = i === 1 || i === 2 ? 1 : -1, sz = i > 1 ? 1 : -1, broken = roll() < 0.194, y1 = broken ? 2.34 + roll() * 1.77 : 0.49 + roll() * 1.12;
      const R = Math.min(u * 0.63, edge * (y1 + 0.58 * roll())), Q = Math.min(f * 0.62, edge * (y1 + 0.49 * roll()));
      for (let k = 0; k < 2; k++) {
        const first = (sx === sz) === (k === 1), a = first ? R : 0, b = first ? 0 : Q, s = edge * (0.31 + roll() * 0.54), t = edge * (broken ? 1.34 + roll() * 0.58 : 0.37 + roll() * 0.65);
        x0.push([x + sx * (u - a - s), foot, z + sz * (f - b - s)]);
        x1.push([x + sx * (u - a), foot + s, z + sz * (f - b)]);
        x2.push([x + sx * (u - a - roll() * 0.13), top - t, z + sz * (f - b - roll() * 0.13)]);
        x3.push([x + sx * (u - a - t * 0.739), top, z + sz * (f - b - t * 0.739)]);
      }
    }
    if (!this.scenery) this.cap(x0, shadeColor(color, 0.61), STONE, false);
    if (!plain) this.connect(x0, x1, shadeColor(color, 0.69), STONE);
    this.connect(plain ? x0 : x1, x2, shadeColor(color, 0.948), STONE);
    this.connect(x2, x3, shadeColor(color, 1.09), STONE);
    this.cap(x3, color, STONE);
    this.soften(start, x, y, z, u, g, f, 0.27);
  }
  block(x, y, z, w, h, d, color, kind = STONE, wear = 0) {
    if (kind === STONE && wear > 0.19 && w > 5 && h > 2.71 && d > 4) return this.hewn(x, y, z, w, h, d, color, wear);
    const c = w * 0.5, e = d * 0.5, u = h * 0.5, f = Math.min(wear * 1.23, c * 0.64, e * 0.64, u * 0.82);
    const corner = (m, Y, n, v) => (v
      ? [[x - m + v, Y, z - n], [x + m - v, Y, z - n], [x + m, Y, z - n + v], [x + m, Y, z + n - v], [x + m - v, Y, z + n], [x - m + v, Y, z + n], [x - m, Y, z + n - v], [x - m, Y, z - n + v]]
      : [[x - m, Y, z - n], [x + m, Y, z - n], [x + m, Y, z + n], [x - m, Y, z + n]]);
    const low = corner(c, y - u, e, f), high = corner(c, y + u - f, e, f);
    this.cap(low, color, kind, false);
    this.connect(low, high, color, kind);
    if (f) {
      const top = corner(c - f * 0.8, y + u, e - f * 0.8, f * 0.48);
      this.connect(high, top, shadeColor(color, 1.05), kind);
      this.cap(top, color, kind);
    } else this.cap(high, color, kind);
  }
  timber(a, b, w, d, color, kind = WOOD) { this.at(placeBetween(a, b), () => this.block(0, 0, 0, w, 1, d, color, kind)); }
  rod(a, b, low, color, kind = WOOD, high = low, sides = 6) { this.at(placeBetween(a, b), () => this.cone(0, -0.5, 0, low, 1, high, color, kind, sides)); }

  /** For things that move: a complete geometry, group 1 = leaves */
  done() {
    const g = new BufferGeometry(), n = this.nv, index = new (n > 65535 ? Uint32Array : Uint16Array)(this.solid + this.cards);
    index.set(this.S.subarray(0, this.solid)); index.set(this.F.subarray(0, this.cards), this.solid);
    g.setAttribute('position', new BufferAttribute(this.P.slice(0, n * 3), 3));
    g.setAttribute('normal', new BufferAttribute(this.N.slice(0, n * 3), 3));
    g.setAttribute('paint', new BufferAttribute(this.C.slice(0, n * 4), 4, true));
    if (this.cards) { if (this.solid) g.addGroup(0, this.solid, 0); g.addGroup(this.solid, this.cards, 1); }
    g.setIndex(new BufferAttribute(index, 1));
    g.computeBoundingSphere();
    this.reset();
    return g;
  }
  /** For scenery: plain arrays that can be joined, solid and leaves apart. Empty parts are null */
  take() {
    const part = (list, count) => {
      if (!count) return null;
      const seen = new Int32Array(this.nv).fill(-1), index = new Uint32Array(count);
      let n = 0;
      for (let i = 0; i < count; i++) { const v = list[i]; if (seen[v] < 0) seen[v] = n++; index[i] = seen[v]; }
      const position = new Float32Array(n * 3), normal = new Int8Array(n * 4), paint = new Uint32Array(n), C = new Uint32Array(this.C.buffer, 0, this.nv), { P, N } = this;
      let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
      for (let v = 0; v < this.nv; v++) {
        const t = seen[v];
        if (t < 0) continue;
        const a = v * 3, b = t * 3, x = P[a], y = P[a + 1], z = P[a + 2];
        position[b] = x; position[b + 1] = y; position[b + 2] = z;
        normal[t * 4] = N[a] * 127; normal[t * 4 + 1] = N[a + 1] * 127; normal[t * 4 + 2] = N[a + 2] * 127;
        paint[t] = C[v];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z;
      }
      return { position, normal, paint: new Uint8Array(paint.buffer), index, box: [x0, y0, z0, x1, y1, z1] };
    };
    const out = { solid: part(this.S, this.solid), cards: part(this.F, this.cards) };
    this.reset();
    return out;
  }
}

export function mixPoint(t, e, n) {
  return [mix(t[0], e[0], n), mix(t[1], e[1], n), mix(t[2], e[2], n)];
}
