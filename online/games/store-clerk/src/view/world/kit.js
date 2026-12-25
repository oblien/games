// The workshop of the toy store: writes boxes with soft edges, turned shapes, balls, bars, flat pictures into one vertex-coloured geometry.
// No DOM and no renderer needed, so everything can be built and tested in Node.
import * as THREE from 'three';

/** Colours of the whole store. DESIGN.md 7.1 */
export const C = {
  teal: '#1fa7a0', dteal: '#127a76', lteal: '#5cc7bf', cream: '#fff4de', sun: '#ffc83d', dsun: '#e79a1c', ink: '#17161c', coral: '#ff6f5e', berry: '#ff4f9a', pink: '#ff9cc6',
  lime: '#9be15d', sky: '#4fc3ff', white: '#ffffff', card: '#d39a5f', dcard: '#b4773f', wall: '#e4f3ef', wood: '#e0a566', dwood: '#a56a3a', plum: '#5a3a8c', chrome: '#e6edf2', steel: '#b9c6cf',
  red: '#e8392f', violet: '#8f63f4', mint: '#8fe3c4', paper: '#fffbf1',
};

const linear = new Map(), tint = new THREE.Color();
/** '#rrggbb' to linear [r, g, b], cached. An array passes through */
export function rgb(color) {
  if (typeof color !== 'string') return color;
  let c = linear.get(color);
  if (!c) linear.set(color, (c = tint.set(color).toArray()));
  return c;
}
/** Mix two colours. k 0 is a, 1 is b @returns {number[]} linear */
export function blend(a, b, k) {
  const p = rgb(a), q = rgb(b);
  return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
}
/** Darker (k below 1) or lighter */
export const shade = (color, k) => rgb(color).map((v) => Math.min(1.2, v * k));

// ------------------------------------------------------------------ topology of a box with soft edges: 24 corners, 44 triangles
// Faces keep their own normal, the narrow edges between them blend it. That looks rounded for the price of a plain box.
const BOX = (() => {
  const corners = [], id = new Map(), tris = [];
  for (let a = 0; a < 3; a++)
    for (const s of [1, -1])
      for (const p of [1, -1])
        for (const q of [1, -1]) {
          const b = (a + 1) % 3, c = (a + 2) % 3, sign = [0, 0, 0];
          (sign[a] = s), (sign[b] = p), (sign[c] = q);
          id.set(a + ':' + sign.join(), corners.length);
          corners.push({ a, sign });
        }
  const at = (a, sign) => id.get(a + ':' + sign.join());
  const point = (i) => corners[i].sign.map((s, k) => (k === corners[i].a ? s : s * 0.8));
  const add = (i, j, k) => {
    const [p, q, r] = [point(i), point(j), point(k)], u = q.map((v, n) => v - p[n]), w = r.map((v, n) => v - p[n]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const out = p.map((v, m) => v + q[m] + r[m]);
    n[0] * out[0] + n[1] * out[1] + n[2] * out[2] > 0 ? tris.push(i, j, k) : tris.push(i, k, j);
  };
  const quad = (i, j, k, l) => (add(i, j, k), add(i, k, l));
  for (let a = 0; a < 3; a++) {
    const b = (a + 1) % 3, c = (a + 2) % 3, mk = (x, y, z) => { const s = [0, 0, 0]; (s[a] = x), (s[b] = y), (s[c] = z); return s; };
    for (const s of [1, -1]) quad(at(a, mk(s, 1, 1)), at(a, mk(s, 1, -1)), at(a, mk(s, -1, -1)), at(a, mk(s, -1, 1)));
    for (const s of [1, -1]) for (const p of [1, -1]) quad(at(a, mk(s, p, 1)), at(a, mk(s, p, -1)), at(b, mk(s, p, -1)), at(b, mk(s, p, 1)));
  }
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) add(at(0, [x, y, z]), at(1, [x, y, z]), at(2, [x, y, z]));
  return { corners, tris };
})();

/** @param {number[][]} points polygon, x right, y up */
export const circle = (r, n = 14, x = 0, y = 0, turn = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(turn + (i / n) * Math.PI * 2) * r, y + Math.sin(turn + (i / n) * Math.PI * 2) * r]);
export const rect = (w, h, x = 0, y = 0) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
export function roundRect(w, h, r, n = 3, x = 0, y = 0) {
  const out = [];
  for (const [cx, cy, from] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]])
    for (let i = 0; i <= n; i++) {
      const a = ((from + i / n) * Math.PI) / 2;
      out.push([x + cx + Math.cos(a) * r, y + cy + Math.sin(a) * r]);
    }
  return out;
}
export const starShape = (r, inner = 0.45, n = 5, x = 0, y = 0) => Array.from({ length: n * 2 }, (_, i) => {
  const a = Math.PI / 2 + (i / n) * Math.PI, k = i % 2 ? r * inner : r;
  return [x + Math.cos(a) * k, y + Math.sin(a) * k];
});

const V = new THREE.Vector3(), W = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0);
/** A position and turn as a matrix. Angles in radians, order yaw, pitch, roll */
export const pose = (x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')), new THREE.Vector3(sx, sy, sz));

/**
 * Collects shapes. y is always the bottom of a part, x and z its middle. Colours: '#rrggbb', linear [r, g, b] or a function (x, y, z) => colour in local coordinates.
 * @param {{ao?:number, aoHeight?:number}} [o] ao: how much parts get darker towards y 0, the cheap baked contact shade
 */
export function createShape({ ao = 0, aoHeight = 0.6 } = {}) {
  const P = [], N = [], K = [], U = [], I = [];
  let m = null, n3 = new THREE.Matrix3(), textured = false;
  const stack = [];
  const vertex = (x, y, z, nx, ny, nz, color, u = 0.001, v = 0.001) => {
    const c = typeof color === 'function' ? rgb(color(x, y, z)) : rgb(color);
    if (m) {
      V.set(x, y, z).applyMatrix4(m), (x = V.x), (y = V.y), (z = V.z);
      V.set(nx, ny, nz).applyMatrix3(n3).normalize(), (nx = V.x), (ny = V.y), (nz = V.z);
    }
    let k = 1;
    if (ao) {
      const t = Math.max(0, Math.min(1, y / aoHeight));
      k = 1 - ao * (1 - t * (2 - t));
    }
    P.push(x, y, z), N.push(nx, ny, nz), K.push(c[0] * k, c[1] * k, c[2] * k), U.push(u, v);
    return P.length / 3 - 1;
  };
  const s = {
    P, N, K, U, I, vertex,
    get count() { return P.length / 3; },
    get triangles() { return I.length / 3; },
    /** Everything written inside fn is moved by the matrix */
    inside(matrix, fn) {
      stack.push(m);
      m = m ? m.clone().multiply(matrix) : matrix.clone();
      n3.getNormalMatrix(m);
      fn(s);
      m = stack.pop();
      if (m) n3.getNormalMatrix(m);
      return s;
    },
    /** Box with soft edges of radius r. y is its bottom */
    box(x, y, z, w, h, d, color, r = 0.04) {
      const half = [w / 2, h / 2, d / 2], c = [x, y + h / 2, z], e = Math.min(r, half[0] * 0.98, half[1] * 0.98, half[2] * 0.98), from = P.length / 3, p = [0, 0, 0], n = [0, 0, 0];
      for (const { a, sign } of BOX.corners) {
        for (let k = 0; k < 3; k++) (p[k] = c[k] + sign[k] * (k === a ? half[k] : half[k] - e)), (n[k] = k === a ? sign[k] : 0);
        vertex(p[0], p[1], p[2], n[0], n[1], n[2], color);
      }
      for (const t of BOX.tris) I.push(from + t);
      return s;
    },
    /** Turned on a lathe. profile: [radius, y, colour of the part above] from the bottom centre to the top centre */
    turn(x, y, z, profile, color, seg = 12, from = 0, to = Math.PI * 2) {
      const parts = [];
      for (let i = 0; i < profile.length - 1; i++) {
        const dr = profile[i + 1][0] - profile[i][0], dy = profile[i + 1][1] - profile[i][1], len = Math.hypot(dr, dy) || 1e-6;
        parts.push({ a: profile[i], b: profile[i + 1], n: [dy / len, -dr / len], len, color: profile[i][2] ?? color });
      }
      const soft = (p, q) => {
        if (!p || !q || p.n[0] * q.n[0] + p.n[1] * q.n[1] < 0.3) return null;
        const w = p.len * p.len, u = q.len * q.len, a = p.n[0] * w + q.n[0] * u, b = p.n[1] * w + q.n[1] * u, l = Math.hypot(a, b) || 1;
        return [a / l, b / l];
      };
      parts.forEach((part, i) => {
        const lo = soft(parts[i - 1], part) ?? part.n, hi = soft(part, parts[i + 1]) ?? part.n, first = P.length / 3;
        for (const [ring, n] of [[part.a, lo], [part.b, hi]])
          for (let k = 0; k <= seg; k++) {
            const t = from + ((to - from) * k) / seg, sin = Math.sin(t), cos = Math.cos(t);
            vertex(x + sin * ring[0], y + ring[1], z + cos * ring[0], sin * n[0], n[1], cos * n[0], part.color);
          }
        for (let k = 0; k < seg; k++) {
          const a = first + k, b = a + 1, c = a + seg + 1, d = c + 1;
          if (part.a[0] > 1e-5) I.push(a, b, c);
          if (part.b[0] > 1e-5) I.push(b, d, c);
        }
      });
      return s;
    },
    /** Cylinder or cone with soft rims */
    cyl(x, y, z, r0, r1, h, color, seg = 12, e = 0.02, top = color) {
      const b = Math.min(e, h / 2.2, Math.max(r0, r1) / 2);
      return s.turn(x, y, z, [[0, 0], [Math.max(0.001, r0 - b), 0], [r0, b], [r1, h - b, top], [Math.max(0.001, r1 - b), h, top], [0, h]], color, seg);
    },
    ball(x, y, z, r, color, { sx = 1, sy = 1, sz = 1, seg = 12, rings = 8, from = 0, to = Math.PI } = {}) {
      const first = P.length / 3;
      for (let j = 0; j <= rings; j++)
        for (let k = 0; k <= seg; k++) {
          const a = from + ((to - from) * j) / rings, t = (k / seg) * Math.PI * 2, nx = Math.sin(a) * Math.sin(t), ny = Math.cos(a), nz = Math.sin(a) * Math.cos(t);
          const l = Math.hypot(nx / sx, ny / sy, nz / sz) || 1;
          vertex(x + nx * r * sx, y + ny * r * sy, z + nz * r * sz, nx / sx / l, ny / sy / l, nz / sz / l, color);
        }
      for (let j = 0; j < rings; j++)
        for (let k = 0; k < seg; k++) {
          const a = first + j * (seg + 1) + k, b = a + 1, c = a + seg + 1, d = c + 1;
          if (j > 0 || from > 0) I.push(a, c, b);
          if (j < rings - 1 || to < Math.PI) I.push(b, c, d);
        }
      return s;
    },
    /** Round bar between two points */
    bar(ax, ay, az, bx, by, bz, r, color, seg = 6) {
      V.set(bx - ax, by - ay, bz - az);
      const len = V.length();
      Q.setFromUnitVectors(UP, V.normalize());
      M.compose(W.set(ax, ay, az), Q, V.set(1, 1, 1));
      return s.inside(M, () => s.turn(0, 0, 0, [[0, 0], [r, 0], [r, len], [0, len]], color, seg));
    },
    /** Flat picture part facing +z at depth z. points: polygon, x right, y up */
    flat(points, color, z = 0, holes = []) {
      const first = P.length / 3, contour = points.map(([x, y]) => new THREE.Vector2(x, y)), inner = holes.map((h) => h.map(([x, y]) => new THREE.Vector2(x, y)));
      if (THREE.ShapeUtils.isClockWise(contour)) contour.reverse();
      for (const h of inner) if (!THREE.ShapeUtils.isClockWise(h)) h.reverse();
      for (const p of [contour, ...inner].flat()) vertex(p.x, p.y, z, 0, 0, 1, color);
      for (const f of THREE.ShapeUtils.triangulateShape(contour, inner)) I.push(first + f[0], first + f[1], first + f[2]);
      return s;
    },
    /** Flat shape with thickness d, front at z + d */
    slab(points, color, z = 0, d = 0.05, side = color) {
      const list = THREE.ShapeUtils.isClockWise(points.map(([x, y]) => new THREE.Vector2(x, y))) ? [...points].reverse() : points;
      s.flat(list, color, z + d);
      const first = P.length / 3, n = list.length;
      const back = P.length / 3;
      s.inside(M.clone().makeRotationY(Math.PI), () => s.flat(list.map(([x, y]) => [-x, y]), side, -z));
      void first, back;
      for (let i = 0; i < n; i++) {
        const [ax, ay] = list[i], [bx, by] = list[(i + 1) % n], l = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / l, ny = -(bx - ax) / l, k = P.length / 3;
        vertex(ax, ay, z, nx, ny, 0, side), vertex(bx, by, z, nx, ny, 0, side), vertex(bx, by, z + d, nx, ny, 0, side), vertex(ax, ay, z + d, nx, ny, 0, side);
        I.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      return s;
    },
    /** Picture from an atlas, w x h, facing +z. at: {u0, v0, u1, v1} */
    pic(at, x, y, z, w, h, color = '#ffffff') {
      textured = true;
      const k = P.length / 3;
      vertex(x - w / 2, y - h / 2, z, 0, 0, 1, color, at.u0, at.v0), vertex(x + w / 2, y - h / 2, z, 0, 0, 1, color, at.u1, at.v0);
      vertex(x + w / 2, y + h / 2, z, 0, 0, 1, color, at.u1, at.v1), vertex(x - w / 2, y + h / 2, z, 0, 0, 1, color, at.u0, at.v1);
      I.push(k, k + 1, k + 2, k, k + 2, k + 3);
      return s;
    },
    /** @returns {THREE.BufferGeometry} */
    geometry({ uv = textured } = {}) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(K), 3));
      if (uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2));
      g.setIndex(new THREE.BufferAttribute(P.length / 3 > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
      g.computeBoundingSphere();
      g.computeBoundingBox();
      return g;
    },
  };
  void E;
  return s;
}
