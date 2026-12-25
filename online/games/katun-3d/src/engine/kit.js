// Palette, seeded helpers and the MeshBuilder: every model of the game is written with it. Vertex colours only, no textures.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { BufferAttribute, BufferGeometry, Mesh, Object3D } from 'three';

export const TAU = Math.PI * 2;

export const PI = Math.PI;

export const clamp = (t, e = 0, i = 1) => Math.min(i, Math.max(e, t));

export const lerp = (t, e, i) => t + (e - t) * i;

export const smooth = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));

export function lcg(t) {
  let e = t | 0;
  return () => ((e = (Math.imul(e, 1664525) + 1013904223) | 0), (e >>> 0) / 4294967296);
}

export const pick = (t, e) => t[Math.floor(e() * t.length)];

export const mixColor = (t, e, i) => {
  let n = clamp(i),
    a = (r) => Math.round(lerp((t >> r) & 255, (e >> r) & 255, n)) << r;
  return a(16) | a(8) | a(0);
};

export const tint = (t, e) => mixColor(t, e < 0 ? 794661 : 16772014, Math.abs(e));

export const sub3 = (t, e) => [t[0] - e[0], t[1] - e[1], t[2] - e[2]];

export const cross3 = (t, e) => [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];

export const unit3 = (t) => {
  let e = Math.hypot(...t) || 1;
  return [t[0] / e, t[1] / e, t[2] / e];
};

export const add3 = (t, e, i = 1) => [t[0] + e[0] * i, t[1] + e[1] * i, t[2] + e[2] * i];

export const PALETTE = {
  ink: 1254185,
  pine: 2245175,
  pineGold: 7569719,
  bark: 6371618,
  wood: 11362862,
  cut: 15510870,
  slate: 5395538,
  stone: 12955012,
  cream: 16769696,
  bone: 16775378,
  red: 12003862,
  gold: 16760644,
  blue: 1787472,
  smoke: 15916978,
};

export const FINISH = {
  plain: 0,
  limestone: 1,
  plank: 2,
  post: 3,
  crossbeam: 4,
  tile: 5,
  iron: 6,
  lamp: 7,
  needles: 8,
  fleece: 9,
  embers: 10,
  karst: 11,
  /** colour comes from the season: r picks between its two colours, g is the brightness (0x80 = as it is) */
  leaves: 12,
  turf: 13,
  petal: 14,
  ears: 15,
};

export class MeshBuilder {
  finish = FINISH.plain;
  pos = [];
  color = [];
  finishes = [];
  normal = [];
  faces = [];
  get triangles() {
    return this.faces.length / 3;
  }
  vertex(e, i, n) {
    this.finishes.push(this.finish);
    if (n) {
      this.normal.push(Math.round(n[0] * 127), Math.round(n[1] * 127), Math.round(n[2] * 127));
    } else {
      this.normal.push(0, 0, 0);
    }
    this.color.push((i >> 16) & 255, (i >> 8) & 255, i & 255);
    this.pos.push(...e);
    return this.pos.length / 3 - 1;
  }
  tri(e, i, n, a, r = a, s = a) {
    this.faces.push(this.vertex(e, a), this.vertex(i, r), this.vertex(n, s));
  }
  quad(e, i, n, a, r, s = r, o = r, d = r) {
    let c = this.vertex(e, r);
    this.vertex(i, s);
    this.vertex(n, o);
    this.vertex(a, d);
    this.faces.push(c, c + 1, c + 2, c, c + 2, c + 3);
  }
  box(e, i, n, a, r, s, o, d = 0, c = o, l = o) {
    let h = Math.cos(d),
      f = Math.sin(d),
      m = (y, I, E) => [
        e + (y * a * h + E * s * f) * 0.5,
        i + I * r * 0.5,
        n + (E * s * h - y * a * f) * 0.5,
      ],
      g = Math.min(a, r, s);
    if (g >= 0.24 && Math.max(a, r, s) > 0.5) {
      let y = Math.min(0.039, g * 0.16),
        I = 1 - (2 * y) / a,
        E = 1 - (2 * y) / r,
        A = 1 - (2 * y) / s,
        _ = (F) => [
          m(-I, F, 1),
          m(I, F, 1),
          m(1, F, A),
          m(1, F, -A),
          m(I, F, -1),
          m(-I, F, -1),
          m(-1, F, -A),
          m(-1, F, A),
        ],
        $ = _(-E),
        k = _(E),
        J = mixColor(l, o, 0.55);
      this.join($, k, (F) => (F % 2 ? J : F % 4 === 0 ? o : l));
      for (let F of [false, true]) {
        let j = F ? 1 : -1,
          Z = F ? k : $,
          X = F ? c : l,
          O = [m(-I, j, A), m(I, j, A), m(I, j, -A), m(-I, j, -A)];
        this.quad(O[0], O[1], O[2], O[3], X);
        for (let q = 0; q < 4; q++) {
          let oe = (q + 1) % 4,
            Pe = mixColor(X, q % 2 ? l : o, 0.4);
          this.quad(Z[2 * q], Z[2 * q + 1], O[oe], O[q], Pe, Pe, X, X);
          this.tri(Z[2 * q + 1], Z[2 * oe], O[oe], Pe, Pe, X);
        }
      }
      return;
    }
    let b = m(-1, -1, -1),
      p = m(1, -1, -1),
      u = m(1, -1, 1),
      v = m(-1, -1, 1),
      M = m(-1, 1, -1),
      S = m(1, 1, -1),
      T = m(1, 1, 1),
      P = m(-1, 1, 1);
    this.quad(v, u, T, P, o);
    this.quad(p, b, M, S, o);
    this.quad(b, v, P, M, l);
    this.quad(u, p, S, T, l);
    this.quad(M, P, T, S, c);
    this.quad(b, p, u, v, l);
  }
  /** A stone in a wall: one face with sloped edges, 10 triangles. (x, y, z) is the middle of the face, w and h its size,
   * d how far it stands out. side: 0 looks to +z, 1 to +x, 2 to -z, 3 to -x */
  pillow(x, y, z, w, h, d, side, color, light = color, dark = color) {
    const c = [0, 1, 0, -1][side], s = [1, 0, -1, 0][side], at = (u, v, o) => [x + u * s + o * c, y + v, z - u * c + o * s], b = Math.min(w, h) * 0.2;
    const o = [at(-w / 2, -h / 2, 0), at(w / 2, -h / 2, 0), at(w / 2, h / 2, 0), at(-w / 2, h / 2, 0)], i = [at(-w / 2 + b, -h / 2 + b, d), at(w / 2 - b, -h / 2 + b, d), at(w / 2 - b, h / 2 - b, d), at(-w / 2 + b, h / 2 - b, d)];
    this.quad(i[0], i[1], i[2], i[3], color, color, light, light);
    this.quad(o[3], i[3], i[2], o[2], light);
    this.quad(o[0], o[1], i[1], i[0], dark);
    this.quad(o[1], o[2], i[2], i[1], dark, color, color, dark);
    this.quad(o[0], i[0], i[3], o[3], dark, dark, color, color);
  }
  rod(e, i, n, a, r, s = 6, o = r, d = 0) {
    let c = unit3(sub3(i, e)),
      l = unit3(cross3(c, Math.abs(c[2]) > 0.96 ? [1, 0, 0] : [0, 0, 1])),
      h = cross3(c, l),
      f = (b) => {
        let p = (b / s + d) * TAU;
        return add3([l[0] * Math.cos(p), l[1] * Math.cos(p), l[2] * Math.cos(p)], h, Math.sin(p));
      },
      m = (n - a) / (Math.hypot(...sub3(i, e)) || 1),
      g = this.pos.length / 3;
    for (let b = 0; b < s; b++) {
      let p = f(b),
        u = unit3(add3(p, c, m));
      this.vertex(add3(e, p, n), r, u);
      this.vertex(add3(i, p, a), r, u);
    }
    for (let b = 0; b < s; b++) {
      let p = g + 2 * b,
        u = g + 2 * ((b + 1) % s);
      if (n > 0) {
        this.faces.push(p, u, p + 1);
      }
      if (a > 0) {
        this.faces.push(p + 1, u, u + 1);
      }
    }
    if (n > 0) {
      this.cap(
        Array.from({ length: s }, (b, p) => add3(e, f(p), n)),
        r,
      );
    }
    if (a > 0) {
      this.cap(
        Array.from({ length: s }, (b, p) => add3(i, f(p), a)),
        o,
      );
    }
  }
  line(e, i, n, a = 6) {
    for (let r = 1; r < e.length; r++) this.rod(e[r - 1], e[r], i, i, n, a);
  }
  ring(e, i, n = i, a = 0, r = 0, s = 0, o = 10) {
    return Array.from({ length: o }, (d, c) => [
      a + i * Math.sin((c / o + s) * TAU),
      e,
      r + n * Math.cos((c / o + s) * TAU),
    ]);
  }
  join(e, i, n, a) {
    let r = e.length;
    for (let s = 0; s < r; s++) {
      let o = (s + 1) % r,
        d = typeof n == 'number' ? n : n(s);
      this.quad(e[s], e[o], i[o], i[s], d, d, a ?? d, a ?? d);
    }
  }
  cap(e, i) {
    for (let n = 2; n < e.length; n++) this.tri(e[0], e[n - 1], e[n], i);
  }
  surface(e, i) {
    let n = e[0].length,
      a = e.map((r, s) =>
        r.map((o, d) => {
          let c = sub3(r[(d + 1) % n], r[(d + n - 1) % n]),
            l = sub3(e[Math.min(e.length - 1, s + 1)][d], e[Math.max(0, s - 1)][d]);
          return unit3(cross3(c, l));
        }),
      );
    for (let r = 1; r < e.length; r++) {
      let s = this.pos.length / 3;
      for (let o = 0; o < n; o++) {
        this.vertex(e[r - 1][o], i(r - 1, o, false), a[r - 1][o]);
        this.vertex(e[r][o], i(r - 1, o, true), a[r][o]);
        let d = s + 2 * o,
          c = s + 2 * ((o + 1) % n);
        this.faces.push(d, c, c + 1, d, c + 1, d + 1);
      }
    }
  }
  lathe(e, i, n = 10, a = 0) {
    let r = e.map((o) => this.ring(o[0], o[1], o[2], o[3], o[4], o[5], n)),
      s = (o) => (typeof i == 'number' ? i : i[Math.min(o, i.length - 1)]);
    this.surface(r, (o, d) => (a ? tint(s(o), a * (((d * 17) % 5) / 4 - 0.45)) : s(o)));
    this.cap(r[0], s(0));
    this.cap(r[r.length - 1], s(r.length - 1));
  }
  oval(e, i, n, a, r, s, o, d = 7, c = 4, l = 0, h = lcg(22)) {
    let f = this.pos.length / 3;
    for (let m = 0; m <= c; m++) {
      let g = (PI * m) / c,
        b = Math.sin(g),
        p = this.ring(i - r * Math.cos(g), a * b, s * b, e, n, ((m % 2) * 0.32) / d, d);
      if (l && m && m < c)
        for (let u of p) {
          u[0] += l * (h() - 0.5) * a;
          u[1] += l * (h() - 0.5) * r;
          u[2] += l * (h() - 0.5) * s;
        }
      for (let u = 0; u < d; u++) {
        let v = p[u];
        if (
          (this.vertex(
              v,
              o,
              unit3([(v[0] - e) / (a * a || 1), (v[1] - i) / (r * r || 1), (v[2] - n) / (s * s || 1)]),
            ),
            m === 0)
        )
          continue;
        let M = f + (m - 1) * d + u,
          S = f + (m - 1) * d + ((u + 1) % d);
        if (m > 1) {
          this.faces.push(M, S, M + d);
        }
        if (m < c) {
          this.faces.push(S + d, M + d, S);
        }
      }
    }
  }
  stamp(e, i, n, a, r = 0, s = 1) {
    let o = Math.cos(r) * s,
      d = Math.sin(r) * s,
      c = this.pos.length / 3;
    for (let l = 0; l < e.pos.length; l += 3) {
      let h = e.pos[l],
        f = e.pos[l + 1],
        m = e.pos[l + 2];
      this.pos.push(i + h * o + m * d, n + f * s, a + m * o - h * d);
      let g = e.normal[l],
        b = e.normal[l + 2];
      this.normal.push(
        Math.round((g * o + b * d) / (s || 1)),
        e.normal[l + 1],
        Math.round((b * o - g * d) / (s || 1)),
      );
      this.color.push(e.color[l], e.color[l + 1], e.color[l + 2]);
      this.finishes.push(e.finishes[l / 3]);
    }
    for (let l of e.faces) this.faces.push(l + c);
  }
  geometry() {
    let e = new BufferGeometry();
    e.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3));
    e.setAttribute('pigment', new BufferAttribute(new Uint8Array(this.color), 3, true));
    e.setAttribute('finishId', new BufferAttribute(new Uint8Array(this.finishes), 1));
    e.setAttribute('normal', new BufferAttribute(new Int8Array(this.normal), 3, true));
    e.setIndex(this.faces);
    e.computeBoundingSphere();
    return e;
  }
  mesh(e, i, n = 0, a = 0, r = 0, s = 0, o = 1) {
    let d = new Mesh(this.geometry(), i);
    e.add(d);
    d.position.set(n, a, r);
    d.rotation.y = s;
    d.scale.setScalar(o);
    return d;
  }
}

export const group = (t, e = 0, i = 0, n = 0, a = 0, r = 1) => {
  let s = new Object3D();
  s.position.set(e, i, n);
  s.rotation.y = a;
  s.scale.setScalar(r);
  t.add(s);
  return s;
};

export function disposeTree(t) {
  t.traverse((e) => {
    if (e instanceof Mesh) {
      e.geometry.dispose();
      if ('dispose' in e && typeof e.dispose == 'function') {
        e.dispose();
      }
    }
  });
  t.clear();
}
