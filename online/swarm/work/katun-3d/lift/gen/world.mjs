// GENERATED from katun/3d/game.js, lines 22014-23031, 25369, 25385-28160, 28475-29110, 29920-30084
import { Vector3 as w, Vector2 as gt, Matrix4 as St, Mesh as Gt, BufferGeometry as $n, BufferAttribute as ti, Object3D as Kt, Scene as ur, InstancedMesh as ha, DataTexture as la, ShaderMaterial as fi, WebGLRenderTarget as Ni, DepthTexture as pr, PerspectiveCamera as Si, OrthographicCamera as br, MeshBasicMaterial as hr, PlaneGeometry as mr, Raycaster as yo, Frustum as fr, WebGLRenderer as il, LinearFilter as ii, LinearMipmapLinearFilter as an, NearestFilter as Ti, RepeatWrapping as Ca, RedFormat as hs, DoubleSide as zi, LessEqualCompare as ko, DynamicDrawUsage as Nu } from 'three';
import { nt, Ci, Dt, Xn, ft } from './rules.mjs';
const Yl = class { constructor(){ throw Error('software renderer dropped'); } };
  var st = Math.PI * 2,
    pi = Math.PI,
    Ce = (t, e = 0, i = 1) => Math.min(i, Math.max(e, t)),
    he = (t, e, i) => t + (e - t) * i,
    tt = (t) => ((t = Ce(t)), t * t * (3 - 2 * t));
  function _t(t) {
    let e = t | 0;
    return () => ((e = (Math.imul(e, 1664525) + 1013904223) | 0), (e >>> 0) / 4294967296);
  }
  var zt = (t, e) => t[Math.floor(e() * t.length)],
    qt = (t, e, i) => {
      let n = Ce(i),
        a = (r) => Math.round(he((t >> r) & 255, (e >> r) & 255, n)) << r;
      return a(16) | a(8) | a(0);
    },
    Ue = (t, e) => qt(t, e < 0 ? 794661 : 16772014, Math.abs(e)),
    gs = (t, e) => [t[0] - e[0], t[1] - e[1], t[2] - e[2]],
    u0 = (t, e) => [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]],
    ja = (t) => {
      let e = Math.hypot(...t) || 1;
      return [t[0] / e, t[1] / e, t[2] / e];
    },
    Cn = (t, e, i = 1) => [t[0] + e[0] * i, t[1] + e[1] * i, t[2] + e[2] * i],
    x4 = {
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
    },
    Be = x4,
    ie = {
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
    },
    Re = class {
      finish = ie.plain;
      pos = [];
      color = [];
      finishes = [];
      normal = [];
      faces = [];
      get triangles() {
        return this.faces.length / 3;
      }
      vertex(e, i, n) {
        return (
          this.finishes.push(this.finish),
          n
            ? this.normal.push(Math.round(n[0] * 127), Math.round(n[1] * 127), Math.round(n[2] * 127))
            : this.normal.push(0, 0, 0),
          this.color.push((i >> 16) & 255, (i >> 8) & 255, i & 255),
          this.pos.push(...e),
          this.pos.length / 3 - 1
        );
      }
      tri(e, i, n, a, r = a, s = a) {
        this.faces.push(this.vertex(e, a), this.vertex(i, r), this.vertex(n, s));
      }
      quad(e, i, n, a, r, s = r, o = r, d = r) {
        let c = this.vertex(e, r);
        (this.vertex(i, s),
          this.vertex(n, o),
          this.vertex(a, d),
          this.faces.push(c, c + 1, c + 2, c, c + 2, c + 3));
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
        if (g >= 0.102 && Math.max(a, r, s) > 0.29) {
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
            J = qt(l, o, 0.55);
          this.join($, k, (F) => (F % 2 ? J : F % 4 === 0 ? o : l));
          for (let F of [!1, !0]) {
            let j = F ? 1 : -1,
              Z = F ? k : $,
              X = F ? c : l,
              O = [m(-I, j, A), m(I, j, A), m(I, j, -A), m(-I, j, -A)];
            this.quad(O[0], O[1], O[2], O[3], X);
            for (let q = 0; q < 4; q++) {
              let oe = (q + 1) % 4,
                Pe = qt(X, q % 2 ? l : o, 0.4);
              (this.quad(Z[2 * q], Z[2 * q + 1], O[oe], O[q], Pe, Pe, X, X),
                this.tri(Z[2 * q + 1], Z[2 * oe], O[oe], Pe, Pe, X));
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
        (this.quad(v, u, T, P, o),
          this.quad(p, b, M, S, o),
          this.quad(b, v, P, M, l),
          this.quad(u, p, S, T, l),
          this.quad(M, P, T, S, c),
          this.quad(b, p, u, v, l));
      }
      rod(e, i, n, a, r, s = 6, o = r, d = 0) {
        let c = ja(gs(i, e)),
          l = ja(u0(c, Math.abs(c[2]) > 0.96 ? [1, 0, 0] : [0, 0, 1])),
          h = u0(c, l),
          f = (b) => {
            let p = (b / s + d) * st;
            return Cn([l[0] * Math.cos(p), l[1] * Math.cos(p), l[2] * Math.cos(p)], h, Math.sin(p));
          },
          m = (n - a) / (Math.hypot(...gs(i, e)) || 1),
          g = this.pos.length / 3;
        for (let b = 0; b < s; b++) {
          let p = f(b),
            u = ja(Cn(p, c, m));
          (this.vertex(Cn(e, p, n), r, u), this.vertex(Cn(i, p, a), r, u));
        }
        for (let b = 0; b < s; b++) {
          let p = g + 2 * b,
            u = g + 2 * ((b + 1) % s);
          (n > 0 && this.faces.push(p, u, p + 1), a > 0 && this.faces.push(p + 1, u, u + 1));
        }
        (n > 0 &&
          this.cap(
            Array.from({ length: s }, (b, p) => Cn(e, f(p), n)),
            r,
          ),
          a > 0 &&
            this.cap(
              Array.from({ length: s }, (b, p) => Cn(i, f(p), a)),
              o,
            ));
      }
      line(e, i, n, a = 6) {
        for (let r = 1; r < e.length; r++) this.rod(e[r - 1], e[r], i, i, n, a);
      }
      ring(e, i, n = i, a = 0, r = 0, s = 0, o = 10) {
        return Array.from({ length: o }, (d, c) => [
          a + i * Math.sin((c / o + s) * st),
          e,
          r + n * Math.cos((c / o + s) * st),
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
              let c = gs(r[(d + 1) % n], r[(d + n - 1) % n]),
                l = gs(e[Math.min(e.length - 1, s + 1)][d], e[Math.max(0, s - 1)][d]);
              return ja(u0(c, l));
            }),
          );
        for (let r = 1; r < e.length; r++) {
          let s = this.pos.length / 3;
          for (let o = 0; o < n; o++) {
            (this.vertex(e[r - 1][o], i(r - 1, o, !1), a[r - 1][o]),
              this.vertex(e[r][o], i(r - 1, o, !0), a[r][o]));
            let d = s + 2 * o,
              c = s + 2 * ((o + 1) % n);
            this.faces.push(d, c, c + 1, d, c + 1, d + 1);
          }
        }
      }
      lathe(e, i, n = 10, a = 0) {
        let r = e.map((o) => this.ring(o[0], o[1], o[2], o[3], o[4], o[5], n)),
          s = (o) => (typeof i == 'number' ? i : i[Math.min(o, i.length - 1)]);
        (this.surface(r, (o, d) => (a ? Ue(s(o), a * (((d * 17) % 5) / 4 - 0.45)) : s(o))),
          this.cap(r[0], s(0)),
          this.cap(r[r.length - 1], s(r.length - 1)));
      }
      oval(e, i, n, a, r, s, o, d = 7, c = 4, l = 0, h = _t(22)) {
        let f = this.pos.length / 3;
        for (let m = 0; m <= c; m++) {
          let g = (pi * m) / c,
            b = Math.sin(g),
            p = this.ring(i - r * Math.cos(g), a * b, s * b, e, n, ((m % 2) * 0.32) / d, d);
          if (l && m && m < c)
            for (let u of p)
              ((u[0] += l * (h() - 0.5) * a),
                (u[1] += l * (h() - 0.5) * r),
                (u[2] += l * (h() - 0.5) * s));
          for (let u = 0; u < d; u++) {
            let v = p[u];
            if (
              (this.vertex(
                v,
                o,
                ja([(v[0] - e) / (a * a || 1), (v[1] - i) / (r * r || 1), (v[2] - n) / (s * s || 1)]),
              ),
              m === 0)
            )
              continue;
            let M = f + (m - 1) * d + u,
              S = f + (m - 1) * d + ((u + 1) % d);
            (m > 1 && this.faces.push(M, S, M + d), m < c && this.faces.push(S + d, M + d, S));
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
          (this.normal.push(
            Math.round((g * o + b * d) / (s || 1)),
            e.normal[l + 1],
            Math.round((b * o - g * d) / (s || 1)),
          ),
            this.color.push(e.color[l], e.color[l + 1], e.color[l + 2]),
            this.finishes.push(e.finishes[l / 3]));
        }
        for (let l of e.faces) this.faces.push(l + c);
      }
      geometry() {
        let e = new $n();
        return (
          e.setAttribute('position', new ti(new Float32Array(this.pos), 3)),
          e.setAttribute('pigment', new ti(new Uint8Array(this.color), 3, !0)),
          e.setAttribute('finishId', new ti(new Uint8Array(this.finishes), 1)),
          e.setAttribute('normal', new ti(new Int8Array(this.normal), 3, !0)),
          e.setIndex(this.faces),
          e.computeBoundingSphere(),
          e
        );
      }
      mesh(e, i, n = 0, a = 0, r = 0, s = 0, o = 1) {
        let d = new Gt(this.geometry(), i);
        return (e.add(d), d.position.set(n, a, r), (d.rotation.y = s), d.scale.setScalar(o), d);
      }
    },
    Hi = (t, e = 0, i = 0, n = 0, a = 0, r = 1) => {
      let s = new Kt();
      return (s.position.set(e, i, n), (s.rotation.y = a), s.scale.setScalar(r), t.add(s), s);
    };
  function wn(t) {
    (t.traverse((e) => {
      e instanceof Gt &&
        (e.geometry.dispose(), 'dispose' in e && typeof e.dispose == 'function' && e.dispose());
    }),
      t.clear());
  }
  var al = 0.064,
    Mn = (t) => (t.x - 500) * al,
    vn = (t) => (t.y - 320) * al,
    Ms = (t, e) => ({ x: Math.round(t / al + 500), y: Math.round(e / al + 320) }),
    Pt = (t) => 36.6 + Math.sin(0.161 * t) * 1.5 + Math.cos(0.31 * t) * 1.27,
    xt = 4.5,
    Er = -0.47,
    f0 = 38,
    p0 = 4.65,
    s1 = 7.5,
    Xa = { long: 0.16, short: 0.46, rise: 3.35, ripple: 0.49 },
    m0 = (t) => Math.sin((t - f0) * Xa.long) * Xa.rise + Math.sin((t - f0) * Xa.short) * Xa.ripple,
    ma = (t) => xt + m0(t) * tt((Math.abs(t - Pt(xt)) - p0) / s1),
    o1 = `
float distanceToRoad(vec2 point) {
  float x=point.x-${f0}.;
  float bank=abs(point.x-${Pt(xt)});
  float bend=sin(x*${Xa.long})*${Xa.rise}+sin(x*${Xa.short})*${Xa.ripple};
  return point.y-${xt}-bend*smoothstep(${p0},${p0 + s1},bank);
}`;
  function g0(t = 0, e = 0, i = !1) {
    let n = t === 3,
      a = t === 2,
      r = t === 1,
      s = [6134864, 9611592, 14059831, 14740724][t],
      o = [2187846, 3631428, 8210481, 8824516][t],
      d = [11717212, 15189084, 16760396, 16775406][t],
      c = e === 1 ? 2118501 : e === 2 ? 1333065 : 2708821,
      l = [n ? 14740706 : s, n ? 9083275 : a ? 8735018 : c, d],
      h = _t(9716 + e * 16341 + (r ? 835 : 0)),
      f = [];
    function m(b, p) {
      let { sin: u, cos: v, abs: M, max: S } = Math,
        T =
          u(b * 0.23 + p * 0.09) * 0.13 +
          v(p * 0.31) * 0.068 +
          0.083 * u(p * 0.21 - b * 0.11) +
          u(b * 0.16 + p * 0.23) * 0.044,
        P = S(0, M(b) - 32, M(p) - 21),
        y = 0.5 + u(b * 0.13 + e * 3) * 0.33 + v(p * 0.19) * 0.23 + 0.12 * v(0.23 * b - 0.28 * p),
        I = T + tt(P / 30) * (3.45 + y * 6.8 + u(0.32 * b + p * 0.073) * 1.07) + tt(P / 55) * 4;
      if (
        (i &&
          (I = he(
            I,
            0.051 * u(b * 1.42) * v(p * 0.63) - tt(-p / 6) * 1.4,
            1 - tt((Math.hypot(b, p) - 2.2) / 10),
          )),
        i)
      )
        I -= tt((-p - 8) / 18) * 11.3;
      else {
        let A = 1 - tt((M(p - ma(b)) - 1.61) / 3.52),
          _ = tt((M(b) - 26) / 5),
          $ = tt((b < 0 ? -b - 32 : b - 42) / 21);
        I = he(I, 0.098 + $ * 5.65, _ * A);
      }
      let E = M(b - Pt(p));
      return (E < 5.3 && (I = he(-0.92, he(-0.13, I, tt((E - 2.4) / 2.9)), tt((E - 1.35) / 1.1))), I);
    }
    function g(b, p) {
      return Co(b, p) ? Math.max(m(b, p), 0.21 + 0.25 * Math.cos((b - Pt(xt)) * 0.384)) : m(b, p);
    }
    return {
      region: e,
      season: t,
      summer: r,
      winter: n,
      autumn: a,
      cover: i,
      green: s,
      moss: o,
      light: d,
      shade: c,
      hues: l,
      rand: h,
      hits: f,
      y: m,
      walkY: g,
    };
  }
  var Co = (t, e) => Math.abs(e - xt) < 1.13 && Math.abs(t - Pt(xt)) < 4.65,
    wo = (t) => g0(t.season, t.region);
  function Fo(t, e, i, n, a, r, s = 0, o = !0) {
    let d = r.rand,
      c = zt([1467483, 941141, 2850914, 4290363, 1796457, 1466716, 935764], d),
      l = s === 2 ? 2 : s ? 3 : 5,
      h = a * (0.135 + d() * 0.095),
      f = d() * 0.082 - 0.041,
      m = t.finish;
    ((t.finish = ie.post),
      t.rod(
        [e, i - a * 0.07, n],
        [e + a * f * 0.87, i + a * 0.934, n],
        a * 0.032,
        a * 0.008,
        4993057,
        s === 2 ? 3 : 5,
      ),
      (t.finish = ie.needles));
    let g = s === 2 ? 4 : s ? 5 : 7;
    for (let b = 0; b < l; b++) {
      let p = b / l,
        u = h * (1 - p * 0.74),
        v = i + a * (0.14 + p * 0.78),
        M = b === l - 1 ? i + a - v : a * (s === 2 ? 0.59 : s ? 0.45 : 0.31),
        S = e + (v - i) * f,
        T = d() * 0.3,
        P = Ue(c, p * 0.17 - 0.06 + d() * 0.069),
        y = t.ring(v, u, u, S, n, T, g);
      for (let $ of y)
        (($[1] += (d() - 0.41) * M * 0.28),
          ($[0] += (d() - 0.5) * u * 0.36),
          ($[2] += (d() - 0.5) * u * 0.36));
      let I = qt(795701, P, 0.38),
        E = r.winter ? 15463165 : Ue(P, 0.24),
        A = [S + f * M, v + M, n],
        _ = y.map(([$, k, J]) => [he(S, $, 0.697), he(v, k, 0.61) + M * 0.092, he(n, J, 0.697)]);
      for (let $ = 0; $ < g; $++) {
        t.tri(_[$], _[($ + 1) % g], A, I, I, E);
        let [k, J, F] = y[$],
          j = (k - S) / u,
          Z = (F - n) / u,
          X = s ? 1 : 0.94 + d() * 0.18,
          O = s ? P : Ue(P, d() * 0.15 - 0.074),
          q = o ? (s === 2 ? 2 : s ? 3 : 4) : 1;
        for (let oe = 0; oe < q; oe++) {
          let Pe = oe / q,
            je = (st * Pe) / g,
            We = Math.cos(je) * j + Math.sin(je) * Z,
            ze = Math.cos(je) * Z - Math.sin(je) * j,
            N = Math.sin($ * 11.7 + oe * 13.17 + b * 7.52 + T * 44),
            K = u * X * (1.03 + N * 0.16 - Pe * 0.25),
            de = (o ? 3.41 / (q * g) : 0.6) * K,
            Ee = he(J, v, Pe) + M * (Pe * 0.38 + 0.036 * N),
            ue = (ye, vt, lt) => [
              S + K * ye * We + de * vt * ze + f * M * lt,
              Ee + M * lt,
              n + K * ye * ze - de * vt * We,
            ],
            Ye = ue(0.04, 0, 0.77 - Pe * 0.22),
            pt = ue(0.68, N * 0.16, 0.266),
            U = ue(0.74, -1, 0.025 + N * 0.046),
            ct = ue(0.79, 0.94, 0.06 - N * 0.065),
            we = ue(1.05, N * 0.13, 0.044 + N * 0.066),
            be = r.winter ? qt(9217475, E, 0.73 + N * 0.18) : Ue(O, 0.13 + N * 0.092),
            pe = qt(I, O, 0.36),
            Ke = r.winter ? 11123916 : O;
          if (
            (t.tri(Ye, U, pt, pe, pe, be),
            t.tri(Ye, ct, pt, pe, Ke, be),
            t.tri(pt, U, we, be, pe, Ke),
            t.tri(pt, ct, we, be, Ke, E),
            !o)
          )
            continue;
          if (s === 2) {
            t.tri(U, ct, we, I, pe, Ke);
            continue;
          }
          let ve = ue(0.12, 0, 0.074);
          (t.tri(ve, U, we, I, I, O), t.tri(ve, ct, we, I, I, O));
          for (let ye of [-1, 1]) {
            let vt = ue(0.959 + N * ye * 0.09, ye * 0.73, -0.036 - N * 0.074);
            if (
              (t.tri(pt, ye < 0 ? U : ct, vt, be, pe, Ke),
              t.tri(pt, we, vt, be, Ke, be),
              !s || (s === 1 && oe === 0))
            ) {
              let lt = ue(0.75, ye * (1.29 + 0.21 * N), 0.06 + N * 0.08);
              (t.tri(ue(0.35, 0, 0.51), pt, lt, O, be, Ke), t.tri(pt, vt, lt, E, pe, Ke));
            }
          }
        }
      }
    }
    t.finish = m;
  }
  function b0(t, e, i, n, a, r, s = !1, o = 0) {
    let d = r.rand,
      c = r.winter
        ? 10194302
        : r.autumn
          ? zt([11420440, 14381600, 14395176], d)
          : zt([7836453, 5141037, 9610027, 6453292], d),
      l = _t((e * 15671 + n * 8951 + a * 3217) | 0),
      h = t.finish;
    t.finish = ie.post;
    let f = [e, i + a * 0.41, n];
    t.rod([e, i - 0.17, n], [e, i + a * 0.79, n], a * 0.071, a * 0.035, Be.bark, o ? 4 : 7);
    for (let m = 0; m < (o ? 3 : 6); m++) {
      let g = 2.4 * m + 0.15,
        b = a * (m ? 0.19 : 0.01),
        p = [e + b * Math.cos(g), i + a * (m ? 0.61 + d() * 0.19 : 0.87), n + b * Math.sin(g)];
      ((t.finish = ie.post), t.rod(f, p, a * 0.037, a * 0.014, Be.bark, 5));
      let u = a * (0.165 + d() * 0.073);
      ((t.finish = ie.needles),
        t.oval(...p, u, u * 0.92, u, Ue(c, d() * 0.19 - 0.17), o ? 5 : 7, o ? 2 : 3, 0.27, d));
      for (let v = 0; v < (o ? 3 : 7); v++) {
        let M = v * 2.4 + g,
          S = Math.sin(M),
          T = Math.cos(M),
          P = u * (0.47 + 0.27 * l()),
          y = 0.47 - 0.82 * l(),
          I = r.winter ? qt(10463931, 16118254, y + 0.43) : Ue(c, y * 0.48 - l() * 0.14);
        t.oval(
          p[0] + S * u * 0.67,
          p[1] + u * y,
          p[2] + T * u * 0.67,
          P * 1.23,
          P * 0.87,
          P,
          I,
          o ? 5 : 7,
          3,
          0.32,
          l,
        );
      }
      if (
        (r.winter &&
          t.oval(p[0], p[1] + u * 0.56, p[2], u * 0.92, u * 0.53, u * 0.88, 15656912, 5, 3, 0.34, d),
        (t.finish = ie.plain),
        s && !r.winter)
      )
        for (let v = 0; v < 7; v++) {
          let M = v * 2.38,
            S = u * (0.81 + d() * 0.15);
          t.oval(
            p[0] + S * Math.cos(M),
            p[1] + u * (d() - 0.65),
            p[2] + S * Math.sin(M),
            0.083,
            0.076,
            0.08,
            r.season === 0 ? 16769744 : 13580311,
            5,
            2,
          );
        }
    }
    t.finish = h;
  }
  function bn(t, e, i, n, a, r, s, o, d = 0) {
    let c = o.rand,
      l = t.finish;
    t.finish = ie.karst;
    let h = zt([9208432, 11772548, 12101766, 10522743, 14007440, 8618867], c),
      f = d ? 6 : 5,
      m = t.ring(i - r * 0.16, a, s, e, n, c() * 0.27, f),
      g = t.ring(i + r * 0.51, a * 0.84, s * 0.91, e + a * 0.01, n - s * 0.034, 0.031, f),
      b = t.ring(
        i + r * 0.92,
        a * 0.53,
        s * 0.47,
        e + a * (c() - 0.61) * 0.56,
        n + s * (c() - 0.52) * 0.61,
        0.074,
        f,
      );
    for (let u = 0; u < f; u++)
      ((g[u][1] += r * (c() - 0.5) * 0.41), (b[u][1] += r * (c() - 0.5) * 0.25));
    let p = b.map(([u, v, M], S) => [he(g[S][0], u, 0.71), he(g[S][1], v, 0.83), he(g[S][2], M, 0.71)]);
    if (
      (t.surface([m, g, p, b], (u, v, M) =>
        Ue(h, [-0.38, -0.135, 0.027, 0.17][u + Number(M)] + (v % 3) * 0.024),
      ),
      t.cap(b, o.winter ? 16184024 : Ue(h, 0.32)),
      d)
    )
      for (let u = 0; u < f; u++)
        c() > 0.3 &&
          t.tri(
            b[u],
            g[u],
            b[(u + 1) % f].map((v, M) => he(b[u][M], v, 0.23) + (M === 1 ? 0.006 : 0)),
            Ue(h, 0.51),
          );
    t.finish = l;
  }
  function A4(t, e) {
    let i = new Re(),
      n = _t(3651 + e.region * 171 + (e.summer ? 8845 : 0));
    for (let a = 0; a < 3; a++) {
      let r = (t.software ? 128 : 334) + a * 36,
        s = 94 + a * 53,
        o = [17, 45, 67][a],
        d = [],
        c = [];
      for (let l = 0; l < r; l++) {
        let h = (st * l) / r,
          f = e.region === 1 ? 1.16 : e.region === 2 ? 0.83 : 1,
          m =
            0.54 +
            0.34 * Math.sin(h * 7 + 0.5 + a * 1.73) +
            0.21 * Math.cos(h * 13 + 1.9) +
            0.18 * Math.sin(h * 31 + a + 0.65) +
            0.044 * n() +
            0.067 * Math.sin(h * 49 + 7.32) +
            0.081 * Math.cos(h * 21),
          g = o * (0.52 + m * 0.58) * f;
        (a === 0 && (g = 6 + Math.abs(m) * 11),
          e.cover || (g *= 0.821 + Math.abs(Math.sin(h * 0.47)) * 0.086),
          e.cover &&
            Math.cos(h) > 0.1 &&
            (g *= (0.37 + tt((Math.sin(h) + 0.259) * 5.6) * 0.4) * (0.68 + n() * 0.44)));
        let b = [],
          p = [],
          u = a === 0 ? 1000788 : a === 1 ? 1587046 : 4415115,
          v = a ? zt([5400986, 7308974, 7495558, 6911902, 8691132], n) : 4027240,
          M = n();
        for (let S = 0; S <= 7; S++) {
          let T = S / 7,
            P = h + (n() - 0.47) * 0.009 + Math.sin(h * 11) * 0.015 * T,
            y = he(-5, g, T) + Math.sin(Math.PI * T) * (n() - 0.5) * 7,
            I =
              s +
              (T - 0.92) * 32 +
              M * 3.7 +
              Math.sin(P * 9) * 9 +
              Math.sin(h * 24 + 3 * T) * 3.4 +
              (n() - 0.5) * 2.1;
          b.push([Math.sin(P) * I, y, -Math.cos(P) * I]);
          let E = (0.755 + (n() - 0.5) * 0.24) * (e.winter ? 0.65 : e.summer ? 1.07 : 1),
            A = a && y > o * E * f * (e.cover ? 0.562 : 0.914);
          p.push(A ? zt([16772830, 16710650, 14147828], n) : qt(u, v, tt((T - 0.31) * 1.51)));
        }
        (d.push(b), c.push(p));
      }
      for (let l = 0; l < r; l++) {
        let h = d[l],
          f = d[(l + 1) % r],
          m = c[l],
          g = c[(l + 1) % r];
        for (let b = 0; b < 7; b++)
          if (
            (i.tri(h[b], f[b], f[b + 1], m[b], g[b], g[b + 1]),
            i.tri(h[b], h[b + 1], f[b + 1], m[b], m[b + 1], g[b + 1]),
            a && b > 2 && (m[b + 1] > 14671806 || g[b + 1] > 14671806))
          ) {
            let p = (u, v, M) => [
              he(u[0], v[0], M) * 0.997,
              he(u[1], v[1], M) + 0.074,
              he(u[2], v[2], M) * 0.997,
            ];
            i.tri(
              p(h[b + 1], f[b + 1], 0.004),
              p(h[b + 1], f[b + 1], 0.31),
              p(h[b], f[b + 1], 0.14),
              16051672,
              15789792,
              12502204,
            );
          }
      }
    }
    i.mesh(t.env, t.mat.mountain);
  }
  function bs(t, e, i, n, a, r, s = !1) {
    let o = r.rand,
      d = zt([16761656, 16775660, 11243775, 16774373, 16459828, 16214324, 16693802, 7571691], o),
      c = a * (o() - 0.5) * 0.61,
      l = [e + c, i + a, n];
    t.tri([e - 0.012, i - 0.03, n], [e + 0.012, i - 0.03, n], l, 2388290, 3245110, 10801226);
    let h = a * 0.231;
    for (let f of [-1, 1]) {
      let m = i + a * (f === 1 ? 0.43 : 0.26),
        g = e + (c * (m - i)) / a;
      t.tri(
        [g, m, n],
        [g + f * h, m + h * 0.44, n + h * 0.47],
        [g + f * h * 1.47, m + h * 1.8, n - h * 0.56],
        1270845,
        3311425,
        12441938,
      );
    }
    if (s) {
      for (let f = 0; f < 5; f++) {
        let m = f * st * 0.2;
        t.oval(
          l[0] + h * 0.64 * Math.sin(m),
          l[1] - 0.007,
          l[2] + h * 0.64 * Math.cos(m),
          h * 0.54,
          h * 0.44,
          h * 0.5,
          d,
          4,
          2,
        );
      }
      t.oval(l[0], l[1] + 0.016, l[2], h * 0.51, h * 0.57, h * 0.53, 16096801, 5, 2);
    } else {
      for (let f = 0; f < 4; f++) {
        let m = (f * st) / 4,
          g = (b) => [l[0] + h * Math.cos(m + b), l[1] + h * 0.44, l[2] + h * Math.sin(m + b)];
        t.tri(l, g(-0.734), g(0.734), 16099364, d, d);
      }
      t.tri(
        [l[0] - 0.48 * h, l[1] + h * 0.58, l[2]],
        [l[0] + h * 0.52, l[1] + 0.63 * h, l[2]],
        [l[0], l[1] - h * 0.37, l[2]],
        d,
      );
    }
  }
  function vs(t, e, i, n, a, r, s = r.green, o = 4) {
    let d = r.rand;
    for (let c = 0; c < o; c++) {
      let l = d() * st,
        h = a * (0.61 + d() * 0.47),
        f = Math.sin(l) * h * 0.54,
        m = Math.cos(l) * h * 0.54,
        g = h * 0.136,
        b = [e + f * 0.48, i - h * 0.11, n + m * 0.48],
        p = [e + f * 1.87, i + h, n + m * 1.82],
        u = Ue(s, 0.31 + d() * 0.15),
        v = [b[0] - g, b[1], b[2] + g * 0.632],
        M = [b[0] + g, b[1], b[2] - g * 0.632];
      if (h > 0.238) {
        let S = [e + f * 0.77 - g * 0.58, i + h * 0.572, n + m * 0.81 + g * 0.31],
          T = [S[0] + g * 1.13, S[1], S[2] - g * 0.59];
        (t.quad(v, M, T, S, Ue(s, -0.25), Ue(s, -0.177), s, s), t.tri(S, T, p, s, s, u));
      } else t.tri(v, M, p, Ue(s, -0.16), s, u);
    }
  }
  function rl(t, e, i, n, a, r, s = 9) {
    for (let o = 0; o < s; o++) {
      let d = (o + 1) / s,
        c = o * 2.4 + e + n,
        l = Math.sin(c),
        h = Math.cos(c),
        f = (0.46 + 0.71 * d) * a,
        m = a * (1.25 - d * 0.74 + 0.12 * Math.sin(7.3 * o)),
        g = (S, T, P) => [e + l * f * S + h * a * T, i + m * P, n + h * f * S - l * a * T],
        b = g(0, 0, -0.21),
        p = g(0.53, 0, 0.87),
        u = g(1, -0.018, 1 - d * 0.45),
        v = Ue(r, -0.49),
        M = Ue(r, 0.43 - 0.29 * d);
      for (let S of [-1, 1]) {
        let T = g(0.57, 0.19 * S, 0.77),
          P = Ue(r, S * 0.091 - d * 0.14);
        (t.tri(b, p, T, v, P, r), t.tri(T, p, u, r, P, M));
      }
    }
  }
  function E4(t, e, i, n) {
    let a = _t(74176 + t.region * 419),
      r = { ...t, rand: a },
      s = [t.green, qt(t.moss, t.green, 0.41), qt(t.green, t.light, 0.45), t.moss],
      o = (d, c, l, h) => {
        let f = t.y(d, c);
        if (f < Er - 0.06) return;
        let m = i(d, c),
          g = zt(s, a);
        if (!t.winter) {
          rl(m, d, f - 0.013, c, l, g, 6 + Math.floor(4 * a()));
          for (let b = 0; b < (h ? 4 : 2); b++) {
            let p = d + (a() - 0.5) * 0.82,
              u = c + (a() - 0.5) * 0.78,
              v = t.y(p, u);
            (vs(m, p, v - 0.02, u, l * (0.79 + a() * 0.77), r, g, 6),
              !h && a() < 0.58 && bs(m, p, v, u, l * (1 + a() * 0.83), r));
          }
        }
        if (h && a() < 0.32)
          for (let b = 0; b < 4; b++) {
            let p = d + a() * 0.23,
              u = c + a() * 0.26,
              v = [p + a() * 0.33, f + 0.48 + a() * 0.4, u - a() * 0.21];
            (m.rod([p, f - 0.187, u], v, 0.014, 0.012, 10266962, 4),
              m.rod(
                v,
                [v[0] + 0.024, v[1] + 0.16, v[2] - 0.027],
                0.033,
                0.023,
                t.winter ? 12692365 : 8865319,
                4,
              ));
          }
      };
    for (let d = 0; d < (t.cover ? 125 : 970); d++) {
      let c = (a() - 0.5) * (t.cover ? 21 : 87),
        l = (a() - 0.5) * (t.cover ? 16 : 68);
      if (
        (t.cover && Math.abs(c) < 2.4 && l > -1.45) ||
        (!t.cover && (Math.abs(c - Pt(l)) < 3.11 || Math.abs(ma(c) - l) < 1.68))
      )
        continue;
      let h = 0.116 + a() ** 2 * 0.193;
      if ((o(c, l, h, !1), !t.winter && a() < 0.32)) {
        let f = i(c, l);
        for (let m = 0; m < 7; m++) {
          let g = c + (a() - 0.5) * 0.93,
            b = l + (a() - 0.5) * 0.82;
          bs(f, g, t.y(g, b), b, 0.151 + a() * 0.26, r);
        }
      }
    }
    if (!t.cover) {
      for (let d = 0; d < 238; d++) {
        let c = (a() - 0.5) * 77,
          l = (d % 2 ? 1 : -1) * (35.2 + a() * 19);
        if (Math.abs(l - Pt(c)) < 3.9 || Math.abs(ma(l) - c) < 2.16) continue;
        let f = t.y(l, c),
          m = n(l, c),
          g = 0.27 + a() ** 2 * 0.925;
        if (
          (bn(m, l, f - 0.202, c, g, g * (0.61 + a() * 0.59), g * 1.34, r),
          e?.pool(l, c, g * 1.58, g * 2, 0.79),
          !t.winter)
        )
          for (let b = 0; b < 3; b++) {
            let p = l + (a() - 0.5) * 1.83,
              u = c + (a() - 0.5) * 2.83,
              v = 0.19 + a() * 0.34,
              M = i(p, u);
            ((M.finish = ie.needles),
              M.oval(p, t.y(p, u) + 0.037, u, v * 1.53, v, v * 1.22, zt(s, a), 7, 4, 0.49, a),
              (M.finish = ie.plain),
              e?.pool(p, u, v * 2.14, v * 2.18, 0.71));
          }
      }
      for (let d of [-1, 1]) {
        for (let c = -42; c < 43; c += 0.21 + a() * 0.53) {
          if (Math.abs(c - xt) < 1.49) continue;
          let l = Pt(c) + d * (1.96 + a() * 1.26);
          if ((o(l, c, 0.25 + a() * 0.34, !0), a() > 0.27)) continue;
          let h = 0.24 + a() * 0.39,
            f = Math.max(t.y(l, c) - 0.087, Er - 0.127);
          (bn(n(l, c), l, f, c, h, h * 0.63, h * 1.34, r), e?.pool(l, c, h * 2, h * 2.1, 0.91));
        }
        for (let c = -49; c < 54; c += 0.13 + a() * 0.52) {
          if (Math.abs(c - Pt(xt)) < 4.64) continue;
          let l = ma(c) + d * (0.81 + a() * 0.67);
          if ((a() < 0.53 && o(c, l, 0.084 + a() ** 2 * 0.242, !1), a() < 0.31)) continue;
          let h = n(c, l);
          h.finish = ie.limestone;
          for (let f = 0; f < 4; f++) {
            let m = c + a() * 0.46,
              g = l + d * (a() - 0.55) * 0.57,
              b = (f ? 0.019 : 0.068) + a() ** 2 * 0.127,
              p = zt([8874571, 12627081, 8747373, 11375730, 14269840], a);
            (h.oval(
              m,
              t.y(m, g) - 0.008,
              g,
              b,
              b * 0.38 + 0.012,
              b * (0.48 + a() * 0.59),
              t.winter ? qt(p, 15331839, 0.59) : p,
              5,
              3,
              0.4,
              a,
            ),
              f || e?.pool(m, g, b * 2.38, b * 1.95, 0.42));
          }
        }
      }
    }
  }
  function sl(t, e) {
    function i(g) {
      t.software || (g *= 1.84);
      let b = new Map();
      return {
        at(p, u) {
          let v = Math.floor(p / g) * 1e3 + Math.floor(u / g),
            M = b.get(v);
          return (M || b.set(v, (M = new Re())), M);
        },
        draw(p, u) {
          for (let v of b.values()) v.triangles && v.mesh(p, u);
          b.clear();
        },
      };
    }
    let n = e.rand,
      a = i(12),
      r = i(13),
      s = new Re(),
      o = i(14),
      d = i(13),
      c = i(6);
    A4(t, e);
    function l(g, b, p) {
      let u =
          0.48 +
          Math.sin(g * 0.113 + b * 0.21) * 0.17 +
          Math.sin(b * 0.09 - g * 0.191) * 0.143 +
          0.12 * Math.cos(g * 0.49 - b * 0.53) +
          (n() - 0.57) * 0.18,
        v = u < 0.49 ? qt(e.moss, e.green, u / 0.49) : qt(e.green, e.light, (u - 0.49) / 0.52),
        M = e.region === 1 ? 0.185 : e.region === 2 ? 0.265 : 0;
      return (
        (v = qt(v, e.region === 1 ? 5802118 : 2254938, e.winter ? M * 0.3 : M)),
        p > 1 && (v = qt(v, e.shade, Ce((p - 1) * 0.075, 0, e.winter ? 0.29 : 0.91))),
        Math.abs(Pt(b) - g) < 3 && (v = qt(v, e.winter ? 11383721 : 9796691, 0.52)),
        v
      );
    }
    let h = [];
    for (let g = -102; g < 105;)
      (h.push(g), (g += Math.abs(g) > 49 ? 3.4 : Math.abs(g - 36) < 8 ? 0.69 : 1.56));
    let f = [],
      m = [];
    for (let g = -102; g < 104; g += Math.abs(g) > 44 ? 3 : 1.26) {
      let b = [],
        p = [];
      for (let u of h) {
        let v = u + (n() - 0.5) * 0.46,
          M = g + (n() - 0.5) * 0.62,
          S = e.y(v, M);
        (b.push([v, S, M]), p.push(l(v, M, S)));
      }
      if (f.length)
        for (let u = 1; u < b.length; u++) {
          let v = f[u - 1],
            M = f[u],
            S = b[u],
            T = b[u - 1],
            P = a.at(v[0], v[2]);
          (P.tri(v, M, S, m[u - 1], m[u], p[u]), P.tri(v, S, T, m[u - 1], p[u], p[u - 1]));
        }
      ((f = b), (m = p));
    }
    a.draw(t.env, t.mat.earth);
    for (let g = -84; g < 84; g += 0.75) {
      let b = Pt(g),
        p = Pt(g + 0.75);
      for (let u = -4; u < 4; u++) {
        let v = Math.abs(u) < 2 ? 2259323 : 6663584;
        s.quad(
          [b + u * 0.64, Er, g],
          [p + u * 0.64, Er, g + 0.75],
          [p + (u + 1) * 0.64, Er, g + 0.75],
          [b + (u + 1) * 0.64, Er, g],
          Ue(v, n() * 0.12 - 0.08),
        );
      }
      for (let u of [-1, 1])
        if (n() > 0.23) {
          let v = b + u * (1.57 + n() * 1.32),
            M = 0.19 + n() * 0.63;
          (t.ground?.pool(v, g, M * 1.63, M * 1.61, 0.91),
            bn(
              r.at(v, g),
              v,
              Math.max(Er - 0.21, e.y(v, g)) - 0.08,
              g,
              M,
              M * (0.62 + n() * 0.69),
              M * 0.81,
              e,
            ));
        }
    }
    s.mesh(t.env, t.mat.stream);
    for (let g = 0; g < 1770; g++) {
      let b = (n() - 0.5) * 160,
        p = (n() - 0.5) * 140,
        u = Math.max(Math.abs(p) - 22, Math.abs(b) - 33);
      if (
        u < 1.1 ||
        Math.abs(Pt(p) - b) < 3.46 ||
        Math.abs((e.cover ? xt + m0(b) : ma(b)) - p) < 2.6 ||
        Math.hypot(b + 13, p + 30) < 9.4 ||
        (e.cover && Math.abs(b) < 16 && p < 0 && p > -38)
      )
        continue;
      let v = e.y(b, p),
        M = u > 13 ? 2 : 1,
        S = (M === 2 ? 2.6 : 3.6) + n() ** 2 * 6.9;
      (t.ground?.pool(b, p, S * 0.37, S * 0.372, 0.78),
        M === 1 && n() < (e.region === 2 ? 0.39 : 0.12)
          ? b0(d.at(b, p), b, v - 0.2, p, S * 0.77, e, !1, 1)
          : Fo((M === 2 ? o : d).at(b, p), b, v - 0.14, p, S, e, M, !t.software),
        M === 1 && e.hits.push({ x: b, z: p, y: v + S, rx: 0.42, rz: 0.42 }));
    }
    for (let g = 0; g < 280; g++) {
      let b = (n() - 0.5) * 96,
        p = (n() - 0.5) * 76;
      if (
        (Math.abs(b) < 32 && Math.abs(p) < 22) ||
        Math.abs((e.cover ? xt + m0(b) : ma(b)) - p) < 2.2 ||
        Math.abs(Pt(p) - b) < 3.49
      )
        continue;
      let u = 0.26 + n() ** 2 * 1.91;
      (t.ground?.pool(b, p, u * 1.72, u * 1.33, 0.97),
        bn(r.at(b, p), b, e.y(b, p) - 0.076, p, u, u * (0.69 + n() * 0.88), u * 0.77, e));
    }
    (o.draw(t.env, t.mat.woodland),
      d.draw(t.props, t.mat.woodland),
      t.software || E4(e, t.ground, c.at, r.at),
      r.draw(t.props, t.mat.stone));
    for (let g = 0; g < (e.cover ? 3800 : 8350); g++) {
      let b = (n() - 0.5) * (e.cover ? 31 : 76),
        p = (n() - 0.5) * (e.cover ? 22 : 56);
      if (
        Math.abs(Pt(p) - b) < 2.67 ||
        (!e.cover && Math.abs(ma(b) - p) < 1.48) ||
        (e.cover && p > 1.64 && Math.abs(b) < 2.2)
      )
        continue;
      let u = e.y(b, p),
        v = (0.076 + n() ** 3 * 0.236) * (e.cover ? 0.93 : 1);
      if (e.winter && n() > 0.14) continue;
      let M = c.at(b, p);
      (vs(M, b, u - 0.014, p, v, e, zt([e.moss, e.green, e.light], n), 3),
        n() > 0.72 &&
          !e.winter &&
          bs(M, b, u, p, 0.14 + n() * 0.21, e, e.cover && Math.abs(b) < 4 && Math.abs(p) < 2));
    }
    (c.draw(t.env, t.mat.leaf), t.ground?.saveValley());
  }
  var Ir = ['#ac3923', '#096650', '#495582', '#df8931', '#704748', '#3e6e88'];
  var Nn = 4276292,
    Y1 = 11758642,
    R0 = 7422501,
    K1 = [-1, 1];
  function I0(t, e, i, n, a = 1) {
    let r = new Re();
    ((r.finish = ie.lamp),
      r.lathe(
        [
          [-0.168, 0.118],
          [-0.097, 0.151],
          [0.128, 0.127],
          [0.171, 0.099],
        ],
        16760388,
        8,
      ),
      (r.finish = ie.iron),
      r.lathe(
        [
          [-0.235, 0.136],
          [-0.211, 0.188],
          [-0.155, 0.163],
          [-0.135, 0.13],
        ],
        [Nn, Y1, Nn],
        8,
      ),
      r.lathe(
        [
          [0.141, 0.152],
          [0.174, 0.209],
          [0.202, 0.183],
          [0.278, 0.084],
          [0.332, 0.082],
        ],
        [Nn, Y1, 8145196, Nn],
        8,
      ));
    for (let o = 0; o < 4; o++) {
      let d = (st * (o + 0.5)) / 4,
        c = 0.148 * Math.sin(d),
        l = 0.148 * Math.cos(d);
      r.rod([c, -0.18, l], [c * 0.91, 0.182, l * 0.91], 0.015, 0.016, Nn, 5);
    }
    let s = [];
    for (let o = 0; o < 7; o++)
      s.push([0.087 * Math.cos((o * st) / 12), 0.328 + 0.115 * Math.sin((o * st) / 12), 0]);
    (r.line(s, 0.014, Nn, 4), t.stamp(r, e, i, n, 0.13, a));
  }
  function _0(t, e, i, n, a = 1, r = !1) {
    let s = new Re(),
      o = _t(12481);
    s.finish = ie.post;
    let d = 12,
      c = (h, f) => s.ring(h, f, f, 0, 0, 0, d),
      l = [c(0, 0.247), c(0.164, 0.282), c(0.375, 0.3), c(0.581, 0.278), c(0.72, 0.247)];
    s.surface(l, (h, f, m) => Ue(10704677, Math.sin(f * 1.81) * 0.103 + (h + Number(m) - 2) * 0.041));
    for (let h = 0; h < d; h++)
      for (let f = 1; f < l.length; f++) {
        let m = l[f - 1][h],
          g = l[f][h],
          b = (p, u) => [p[0] * 1.007 + u * p[2], p[1], p[2] * 1.007 - u * p[0]];
        s.quad(b(m, -0.017), b(m, 0.017), b(g, 0.017), b(g, -0.017), 5320480);
      }
    if (((s.finish = ie.plank), s.cap(l[4], r ? 3418148 : 12815437), !r))
      for (let h = -2; h <= 2; h++) {
        let f = h * 0.079,
          m = Math.sqrt(0.235 ** 2 - f ** 2);
        s.box(0, 0.726, f, 2 * m, 0.012, 0.064, Ue(11629884, o() * 0.21));
      }
    s.finish = ie.iron;
    for (let [h, f] of [
      [0.058, 0.269],
      [0.184, 0.294],
      [0.543, 0.296],
      [0.69, 0.262],
    ])
      (s.join(c(h - 0.026, f), c(h + 0.026, f), Nn, 7561806),
        s.join(c(h + 0.026, f), c(h + 0.026, 0.241), 6640704),
        h === 0.69 && s.join(c(h + 0.026, 0.241), c(h - 0.023, 0.241), Nn));
    t.stamp(s, e, i, n, e * 0.73, a);
  }
  function G1(t, e) {
    let i = Pt(xt),
      n = (s, o, d = 0) => [s + i, 0.142 + 0.25 * Math.cos(s * 0.384) + d, o + xt],
      a = _t(23842),
      r = t.finish;
    for (let s = 0; s < 27; s++) {
      let o = (s - 13) * 0.335,
        d = Ue(10116914, e.rand() * 0.26 - 0.123);
      ((t.finish = ie.crossbeam),
        t.box(
          ...n(o, 0),
          0.317 + a() * 0.014,
          0.141,
          2.64 + a() * 0.143,
          d,
          (a() - 0.5) * 0.007,
          e.winter ? Be.bone : Ue(d, 0.13),
          Ue(d, -0.17),
        ),
        (t.finish = ie.iron));
      for (let c of K1) {
        let l = n(o, c * (0.958 + a() * 0.04), 0.067);
        t.rod(l, [l[0], l[1] + 0.014, l[2]], 0.029, 0.025, Nn, 6);
      }
    }
    for (let s of K1) {
      t.finish = ie.limestone;
      for (let o = 0; o < 3; o++)
        for (let d = 0; d < 4; d++) {
          let c = zt([8483689, 9338990, 9995636, 6904656], a);
          t.box(
            i + 3.61 * s,
            -0.94 + 0.351 * o,
            xt + (d - 1.5) * 0.827 + ((o % 2) - 0.5) * 0.16,
            1.097,
            0.343,
            0.813,
            Ue(c, (o - 2) * 0.17),
            a() * 0.056,
            Ue(c, 0.25),
          );
        }
      ((t.finish = ie.crossbeam),
        t.rod(n(s * 1.422, -1.28, -0.32), n(s * 1.422, 1.28, -0.32), 0.146, 0.141, R0, 7, Be.cut),
        e.hits.push({ x: i, z: xt + s * 1.214, rx: 4.343, rz: 0.084, y: 1.48, box: !0 }));
      for (let o = 0; o <= 6; o++) {
        let d = (o - 3) * 1.422,
          c = s * 1.214,
          l = o === 0 || o === 6,
          h = l ? 0.269 : 0.187,
          f = n(d, c);
        ((t.finish = ie.post),
          t.box(...n(d, c, 0.083), h, l ? 2.41 : 2.121, h, R0, (a() - 0.5) * 0.076, Be.cut),
          (t.finish = ie.iron));
        for (let b of [l ? 1.183 : 1.039, 0.154])
          t.box(...n(d, c, b), h + 0.018, 0.078, h + 0.018, Nn, 0, 6904387);
        if (
          (l &&
            (t.rod(n(d, c, 1.268), n(d, c, 1.344), 0.21, 0.16, 8602406, 8, Be.cut),
            I0(t, f[0], f[1] + 1.566, f[2], 1.032)),
          !o)
        )
          continue;
        let m = d - 1.422;
        if (
          ((t.finish = ie.plank),
          t.rod(n(m, c * 0.802, -0.197), n(d, c * 0.802, -0.197), 0.175, 0.174, 5779484, 6),
          t.rod(n(m, c, 1.007), n(d, c, 1.007), 0.075, 0.073, e.winter ? 13552837 : 11627575, 7),
          o > 1 && o < 6)
        ) {
          let b = o % 2 ? m : d,
            p = o % 2 ? d : m;
          t.rod(n(b, c * 0.97, -0.925), n(p, c * 0.97, -0.159), 0.09, 0.098, R0, 6);
        }
        t.finish = ie.plain;
        let g = [];
        for (let b = 0; b <= 5; b++) {
          let p = b / 5;
          g.push(n(he(m, d, p), c, 0.585 - p * (1 - p) * 0.52));
        }
        t.line(g, 0.037, 12816984, 5);
        for (let b = 0; b < 3; b++) {
          let p = 0.542 + b * 0.039;
          t.rod(n(d, c, p), n(d, c, p + 0.032), h * 0.757, h * 0.77, 12223563, 8);
        }
      }
    }
    t.finish = r;
  }
  var ri = [-1, 1],
    Za = 2502699,
    gi = 6763290,
    Qn = 3614238,
    $0 = 15970100,
    O1 = 2961192,
    kl = ['home', 'hut', 'barn', 'dairy', 'sawmill'],
    Ko = [13218440, 11639155, 9930353, 10061672, 14141606, 12957081];
  function zn(t, e, i, n, a, r, s = 0.88, o = 0) {
    let d = _t(981),
      c = t.finish;
    t.finish = ie.post;
    for (let l = 0; l <= r; l++) {
      let h = l / r,
        f = s * (d() * 0.18 + 0.94);
      t.box(
        he(e, n, h),
        o + f * 0.45 - 0.046,
        he(i, a, h),
        0.139,
        f + 0.17,
        0.156,
        l % 2 ? gi : 8734497,
        d() * 0.236,
        Be.cut,
      );
    }
    t.finish = Math.abs(e - n) > Math.abs(i - a) ? ie.plank : ie.crossbeam;
    for (let l of [0.34, 0.79])
      t.rod([e, o + l * s, i], [n, o + l * s, a], 0.067, 0.068, 10508840, 5, Be.cut);
    t.finish = c;
  }
  function B0(t, e, i, n, a, r, s, o = !1, d = !1) {
    let c = e.rand,
      l = t.finish,
      h = o ? 1 : 6,
      f = o ? 7 : Math.min(15, Math.floor(n * 8.25)),
      m = (2 * n) / f;
    for (let b of ri) {
      let p = b * i,
        u = (v, M, S = 0) => [v * p, he(r, a, v) + S, M];
      ((t.finish = ie.plank),
        t.quad(u(0, -n), u(1, -n), u(1, n), u(0, n), 4270112),
        (t.finish = d ? ie.limestone : s ? ie.tile : ie.plank));
      for (let v = 0; v < f; v++) {
        let M = Ue(d ? 4937829 : s ? 11289892 : 8079661, c() * 0.168 - 0.092),
          S = c() * 0.018;
        for (let T = 0; T < h; T++) {
          let P = o ? M : Ue(M, c() * 0.248 - 0.13),
            y = e.winter ? qt(13097449, 16774630, 0.5 + Math.sin(v * 4.86 + T * 0.7) * 0.26) : P,
            I = T % 2 ? -0.44 : 0,
            E = v === f - 1,
            A = Math.max(-n, -n + (v + I) * m) + 0.006,
            _ = E ? n - 0.003 : -n + (v + 1 + I) * m - 0.007,
            $ = (T + 1) / h + (o ? S : S * 0.44 + c() * 0.011),
            k = T / h,
            J = $ - 0.012,
            F = 0.092 + (e.winter ? 0.029 : 0),
            j = he(A, _, 0.43 + 0.07 * Math.sin(v * 5.3)),
            Z = u(k, j, 0.052),
            X = u(J, j, F + (s ? 0.029 : 0.013)),
            O = u(J, A, F - 0.014),
            q = u(J, _, F - 0.009),
            oe = Ue(y, -0.32);
          (t.quad(u(k, A, 0.029), Z, X, O, oe, Ue(y, -0.094), Ue(y, 0.15), y),
            t.quad(Z, u(k, _, 0.03), q, X, oe, oe, Ue(y, -0.1), y));
          let Pe = u($, j, F),
            je = u($, A + 0.008, F - 0.03),
            We = u($, _ - 0.012, F - 0.032),
            ze = Ue(y, 0.25);
          (t.quad(O, X, Pe, je, y, ze, ze, y),
            t.quad(X, q, We, Pe, ze, y, y, ze),
            t.quad(je, Pe, u($, j, 0), u($, A, 0), oe, oe, Qn, Qn),
            t.quad(Pe, We, u($, _, 0), u($, j, 0), oe, oe, Qn, Qn),
            o ||
              (t.quad(u(k, A, 0.031), O, je, u($, A, 0), Qn, oe, oe, Qn),
              t.quad(u(k, _, 0.03), q, We, u($, _, 0), Qn, oe, oe, Qn)));
        }
      }
      ((t.finish = ie.crossbeam),
        t.rod(u(1, -n - 0.08, -0.043), u(1, n + 0.08, -0.043), 0.101, 0.099, 6763027, 7, Be.cut),
        (t.finish = ie.plank));
      for (let v of ri) {
        let M = v * (n + 0.022);
        if (
          (t.rod(u(0, M, 0.077), u(1.053, M, 0.061), 0.114, 0.104, 10376229, 7, Be.cut),
          t.rod(u(0, M, -0.071), u(1.038, M, -0.067), 0.079, 0.071, 5777688, 5),
          !o)
        ) {
          t.finish = ie.iron;
          for (let S of [0.13, 0.91])
            t.rod(u(S, M, 0.069), u(S, M + v * 0.132, 0.069), 0.032, 0.028, Za, 6);
          t.finish = ie.plank;
        }
      }
      if (!o)
        for (let v = 0; v < 7; v++) {
          let M = (n * (v - 3)) / 3.41;
          t.rod(u(0.755, M, -0.123), u(1.027, M, -0.117), 0.091, 0.073, gi, 5, Be.cut);
        }
    }
    t.finish = d ? ie.limestone : s ? ie.tile : ie.crossbeam;
    let g = o ? 1 : Math.round(n * 4);
    for (let b = 0; b < g; b++) {
      let p = -n - 0.11 + ((2 * n + 0.22) * b) / g;
      t.rod(
        [0, r + 0.078, p],
        [0, r + 0.078, p + (2 * n + 0.22) / g + 0.011],
        0.159,
        0.132,
        e.winter ? 16774636 : Ue(d ? 8091504 : s ? 10501659 : 7947050, Math.sin(b * 3.71) * 0.11),
        9,
        7353628,
      );
    }
    t.finish = l;
  }
  function U0(t, e, i, n, a, r = !1) {
    let s = new Re();
    (s.box(0, 0, 0, 0.667, 0.786, 0.112, gi),
      (s.finish = ie.lamp),
      s.box(0, 0, 0.067, 0.537, 0.628, 0.055, 16757813),
      (s.finish = ie.post),
      s.box(0, 0, 0.099, 0.063, 0.656, 0.051, Qn),
      s.box(0, 0, 0.103, 0.57, 0.058, 0.049, Qn),
      s.box(0, -0.41, 0.073, 0.824, 0.104, 0.197, gi, 0, Be.cut));
    for (let o of ri) {
      for (let d = -1; d <= 1; d++)
        s.box(o * 0.494 + d * 0.088, 0.032, 0.044, 0.083, 0.694, 0.071, Ue(2581842, d * 0.09));
      for (let d of [-0.23, 0.27]) s.box(o * 0.494, d, 0.084, 0.262, 0.064, 0.027, 1454379);
    }
    if (r) {
      ((s.finish = ie.plank),
        s.box(0, -0.411, 0.214, 1.072, 0.164, 0.214, 9323553, 0, 4273179),
        s.box(0, -0.373, 0.329, 1.11, 0.048, 0.044, 12284722),
        (s.finish = ie.plain));
      let o = _t(Math.floor(Math.abs(e) * 4319 + i * 319));
      for (let d = 0; d < 10; d++) {
        let c = (d - 4.5) * 0.102,
          l = o() * 0.122;
        (rl(s, c, -0.338, 0.267, 0.125 + l * 0.49, d % 2 ? 6525489 : 3499571, 5),
          s.oval(
            c,
            -0.251 + l,
            0.278 + o() * 0.041,
            0.06,
            0.055,
            0.071,
            zt([14690842, 16742484, 16704175], o),
            6,
            3,
            0.12,
          ));
      }
    }
    t.stamp(s, e, i, n, a);
  }
  function Go(t, e, i = 'home', n = 1, a = !1) {
    let { winter: r, rand: s } = e,
      o = i === 'barn',
      d = i === 'home',
      c = i === 'dairy',
      l = i === 'sawmill',
      h = o ? 2.394 : d ? 2.35 : 1.9,
      f = l ? 1.72 : d || o ? 1.83 : 1.612,
      m = d ? 1.68 : 1.544,
      g = h + (d ? 1.96 : o ? 1.67 : 1.71),
      b = t.finish;
    if (
      ((t.finish = ie.limestone),
      t.box(0, (h - 0.43) / 2, 0, f * 2, h + 0.427, m * 2, o || l ? gi : 7825239),
      t.box(0, 0.044, 0, f * 2 + 0.21, 0.44, m * 2 + 0.214, 5524801, 0, 9272675),
      !a)
    )
      for (let M of ri)
        if (o || l)
          for (let S = 0; S < 11; S++) {
            t.finish = ie.plank;
            let T = ((S + 0.44) * h) / 11;
            (t.rod(
              [-f - 0.184, T, m * M],
              [f + 0.184, T, m * M],
              0.123,
              0.125,
              Ue(9191710, s() * 0.21),
              7,
              Be.cut,
            ),
              (t.finish = ie.crossbeam),
              t.rod(
                [f * M, T, -m - 0.183],
                [f * M, T, m + 0.183],
                0.127,
                0.129,
                Ue(7811350, s() * 0.19),
                7,
                Be.cut,
              ));
          }
        else {
          let S = d ? 7 : 5;
          for (let T = 0; T < S; T++)
            for (let P = 0; P < 2; P++) {
              let y = P ? m : f,
                I = h / S,
                E = -y - 0.017;
              for (; E < y - 0.04;) {
                let A = Math.min(y + 0.013, E + 0.346 + s() * 0.653),
                  _ = (A + E) / 2,
                  $ = Math.max(0.041, A - E - 0.026),
                  k = Ue(zt(Ko, s), T === 0 ? -0.28 : -s() * 0.094);
                (t.box(
                  P ? (f - 0.025) * M : _,
                  (T + 0.5) * I,
                  P ? _ : (m - 0.023) * M,
                  P ? 0.19 : $,
                  I - 0.028,
                  P ? $ : 0.18,
                  k,
                  0,
                  Ue(k, 0.19),
                ),
                  (E = A));
              }
            }
        }
    t.finish = ie.plank;
    for (let M of ri) {
      let S = m * M;
      t.tri([-f, h - 0.05, S], [f, h - 0.05, S], [0, g + 0.021, S], 7485460);
      for (let T = 0; T < (a ? 2 : 7); T++) {
        let P = a ? 2 : 7,
          y = T / P,
          I = (m + 0.024) * M;
        t.quad(
          [-f * (1 - y), he(h, g, y), I],
          [f * (1 - y), he(h, g, y), I],
          [f * (1 - y - 1 / P), he(h, g, y + 1 / P) - 0.012, I],
          [-f * (1 - y - 1 / P), he(h, g, y + 1 / P) - 0.012, I],
          Ue(12940855, s() * 0.25 - 0.14),
        );
      }
      if (
        (t.box(0, h + 0.52, (m + 0.052) * M, 0.594, 0.552, 0.081, 3614490),
        t.box(0, h + 0.52, (m + 0.099) * M, 0.426, 0.417, 0.047, 1844774),
        t.box(0, h + 0.52, (m + 0.136) * M, 0.056, 0.424, 0.043, 10048284),
        t.box(0, h, (m + 0.11) * M, f * 2 + 0.34, 0.18, 0.152, gi, 0, Be.cut),
        !a)
      ) {
        let T = (m + 0.102) * M;
        t.box(0, h + 0.243, T, 0.775, 0.087, 0.199, 5580825, 0, Be.cut);
        for (let P of ri)
          (t.rod([P * f * 0.89, h + 0.057, T], [P * 0.225, g - 0.181, T], 0.074, 0.067, 7551262, 6),
            t.rod([P * 0.922, h + 0.074, T], [P * 0.423, h + 0.547, T], 0.063, 0.051, gi, 6));
        if (o)
          ((t.finish = ie.plank),
            t.rod([0, h + 0.827, T], [0, h + 0.827, T + M * 0.76], 0.083, 0.083, 6632991, 6, Be.cut),
            (t.finish = ie.iron),
            t.rod([0, h + 0.803, T + M * 0.613], [0, h + 0.346, T + M * 0.613], 0.018, 0.023, Za, 6),
            t.rod(
              [-0.064, h + 0.683, T + M * 0.621],
              [0.064, h + 0.683, T + M * 0.621],
              0.113,
              0.121,
              5522227,
              9,
              10448963,
            ));
        else {
          let P = (m + 0.112) * M;
          ((t.finish = ie.iron),
            t.rod([0, h + 1.052, P], [0, h + 1.052, P + 0.042 * M], 0.155, 0.133, 7484449, 10, 12946502),
            t.rod(
              [0, h + 1.052, P + 0.041 * M],
              [0, h + 1.052, P + 0.051 * M],
              0.082,
              0.082,
              8009245,
              8,
            ));
        }
        t.finish = ie.plank;
      }
    }
    B0(t, e, f + 0.302, m + 0.33, h - 0.146, g + 0.176, d || l, a, c);
    let p = d ? -0.551 : 0,
      u = m + 0.104,
      v = o ? 1.97 : 1.08;
    ((t.finish = ie.post), t.box(p, 0.878, u, v, 1.827, 0.124, O1));
    for (let M = 0; M < 6; M++) {
      let S = v / 6;
      t.box(
        p + v * -0.5 + S * (M + 0.5),
        0.862,
        u + 0.097,
        S - 0.015,
        1.72,
        0.081,
        Ue(o ? 9979680 : 5521710, s() * 0.17),
      );
    }
    for (let M of ri) {
      (t.box(p + M * (v * 0.5 + 0.041), 0.899, u + 0.061, 0.139, 1.882, 0.179, gi),
        (t.finish = ie.iron),
        t.box(p, 0.946 + 0.606 * M, u + 0.156, v, 0.079, 0.05, Za));
      for (let S of ri)
        t.rod(
          [p + S * v * 0.42, 0.946 + 0.606 * M, u + 0.159],
          [p + S * v * 0.42, 0.946 + 0.606 * M, u + 0.207],
          0.026,
          0.021,
          13210965,
          6,
        );
      ((t.finish = ie.post),
        o &&
          t.rod([M * 0.021, 0.234, u + 0.184], [M * 0.878, 1.472, u + 0.184], 0.069, 0.069, Be.cut, 5),
        a ||
          (U0(t, (f + 0.065) * M, 1.239, -0.704, M * pi * 0.5, !r && !o),
          (d || o) && U0(t, (f + 0.065) * M, 1.239, 0.761, M * pi * 0.5)));
    }
    if (
      ((t.finish = ie.plank),
      t.box(p, 1.851, u + 0.088, v + 0.432, 0.147, 0.246, 6893589, 0, Be.cut),
      (t.finish = ie.iron),
      t.oval(p + 0.266, 0.851, u + 0.184, 0.042, 0.042, 0.052, Be.gold, 5, 3),
      (t.finish = ie.limestone),
      t.box(p, 0.074, u + 0.261, v + 0.478, 0.191, 0.498, 10258022, 0, 12890509),
      d && U0(t, 0.771, 1.28, m + 0.086, 0, !r),
      !l && !o)
    ) {
      if ((t.box(0.826, g - 0.32, -0.722, 0.502, 1.836, 0.514, 8217422, 0, 11704434), !a))
        for (let M = 0; M < 7; M++)
          for (let S of ri) {
            let T = M % 2 === 0;
            t.box(
              0.826 + (T ? 0.143 * S : 0),
              g - 0.977 + M * 0.207,
              -0.722 + (T ? 0 : 0.143 * S),
              T ? 0.277 : 0.572,
              0.196,
              T ? 0.578 : 0.277,
              Ko[(M * 11 + S + 6) % 6],
            );
          }
      for (let M = 0; M < 4; M++)
        t.box(0.826, g - 0.801 + 0.369 * M, -0.722, 0.543, 0.064, 0.541, 7823434);
      (t.box(0.826, g + 0.585, -0.722, 0.652, 0.171, 0.651, r ? 16708831 : 12955274, 0, 10125928),
        t.box(0.826, g + 0.676, -0.722, 0.396, 0.021, 0.382, 3155492));
    }
    if (c)
      for (let M = 0; M < 4; M++) {
        let S = (M < 2 ? -1 : 1) * (M % 2 ? 0.874 : 1.431);
        _0(t, S, 0.034, u + 0.307, M % 2 === 0 ? 0.935 : 1.147);
      }
    if (((t.finish = ie.crossbeam), l))
      for (let M = 0; M < 9; M++) {
        let S = (M % 3) * 0.274 - 1.59,
          T = ((M / 3) | 0) * 0.255 + 0.152;
        t.rod([S, T, u - 0.11], [S, T, u + 0.676], 0.137, 0.144, gi, 7, Be.cut);
      }
    if (n > 1 || d) {
      t.finish = ie.post;
      let M = 2.014;
      for (let S of ri)
        (t.rod(
          [S * 1.61, M - 0.48, m + 0.672],
          [S * 1.19, M - 0.09, m + 0.672],
          0.069,
          0.078,
          7748891,
          6,
        ),
          t.box(S * 1.61, 0.155, m + 0.676, 0.271, 0.37, 0.29, 7563610, 0, 11709076));
      for (let S of ri) t.box(S * 1.61, M * 0.5, m + 0.676, 0.111, M, 0.123, 6696214);
      t.finish = ie.crossbeam;
      for (let S = -6; S <= 6; S++)
        t.box(
          S * 0.277,
          M,
          m + 0.421,
          0.27,
          0.113,
          1.06 + 0.049 * Math.cos(S * 4.12),
          8142878,
          0,
          r ? Be.bone : Ue(9985065, Math.sin(S * 1.82) * 0.11),
        );
      ((t.finish = ie.plank), t.box(0, M - 0.07, m + 0.884, 3.69, 0.153, 0.138, gi));
      for (let S = -4; S <= 4; S++) t.box(S * 0.414, M - 0.091, m + 0.924, 0.067, 0.133, 0.163, Be.cut);
    }
    if (!a) {
      let M = o ? -1.432 : p - v * 0.5 - 0.316;
      ((t.finish = ie.iron),
        t.rod([M, 1.856, u], [M, 1.856, u + 0.362], 0.029, 0.026, Za),
        I0(t, M, 1.574, u + 0.311, 0.651));
    }
    if (((t.finish = b), n >= 3 || o)) {
      let M = new Re();
      (W1(M, e, 0.573), t.stamp(M, 1.735, 0, 1.512));
    }
    if (!a) {
      k0(t, e, p, u + 0.432, v * 0.83, 0.628);
      let M = { ...e, rand: _t(Math.floor(829 * f) + n * 87) };
      for (let S of ri)
        for (let T = 0; T < 12; T++) {
          let P = S * (f + 0.111 + M.rand() * 0.22),
            y = (M.rand() - 0.49) * m * 2;
          (r ||
            (rl(t, P, 0.014, y, 0.193 + M.rand() * 0.261, T % 2 ? e.moss : e.green, 8),
            T % 2 === 0 && bs(t, P, 0.018, y, 0.326 + M.rand() * 0.179, M, !0)),
            T % 3 === 0 && bn(t, P, -0.079, y, 0.152, 0.224, 0.21, M));
        }
    }
  }
  function W1(t, e, i = 1) {
    let n = new Re();
    (n.rod([0, -0.17, 0], [0, 2.99, 0], 0.082, 0.061, gi, 7, Be.cut),
      n.lathe(
        [
          [-0.103, 0.964],
          [0.242, 1.269],
          [1.05, 1.101],
          [2.014, 0.612],
          [2.45, 0.209],
          [2.49, 0.04],
        ],
        [10180889, 12876566, 14981664, 16035625, 16303442],
        15,
        0.233,
      ));
    for (let a = 0; a < 5; a++) {
      let r = 0.21 + a * 0.426,
        s = [1.274, 1.238, 1.156, 0.935, 0.701][a],
        o = n.ring(r + 0.376, s * 0.811, s * 0.811, 0, 0, 0.032 * a, 32),
        d = n.ring(r + 0.061, s, s, 0, 0, 0.032 * a, 32),
        c = n.ring(r - 0.12, s * 1.035, s * 1.035, 0, 0, 0.032 * a, 32);
      for (let l = 0; l < d.length; l++)
        ((c[l][1] -= 0.141 * Math.sin(21 * l + a)), (d[l][1] += 0.066 * Math.sin(21 * l + a)));
      n.surface([c, d, o], (l, h, f) =>
        Ue([11955239, 16170564, 14980393][l + Number(f)], Math.sin(h * 14 + a) * 0.11),
      );
    }
    for (let a = 0; a < 72; a++) {
      let r = e.rand() * 2.16 + 0.142,
        s = st * e.rand(),
        o = Math.min(1.28, 1.64 - 0.56 * r),
        d = (c, l) => [Math.cos(s + l) * (o - c * 0.398), r + c, Math.sin(s + l) * (o - c * 0.398)];
      n.tri(
        d(0.146, 0.04),
        d(-0.144, 0.014),
        d(-0.247, -0.042),
        zt([16301645, $0, 12023332, 16175994], e.rand),
      );
    }
    (e.winter &&
      n.lathe(
        [
          [1.89, 0.78],
          [2.546, 0.181],
        ],
        15922149,
        9,
      ),
      t.stamp(n, 0, 0, 0, 0, i));
  }
  function i3(t, e) {
    let i = t.finish;
    ((t.finish = ie.limestone),
      t.rod([0, -0.28, 0], [0, 0.68, 0], 1.039, 1.06, 5851965, 14, 1593691),
      t.rod([0, 0.672, 0], [0, 0.691, 0], 0.97, 0.97, 2710365, 16, 2520950));
    for (let n = 0; n < 3; n++) {
      let a = n === 2 ? 13 : 12,
        r = n === 2 ? 0.084 : 0;
      for (let s = 0; s < a; s++) {
        let o = ((s + 0.47 * n) * st) / a,
          d = Ue(zt(Ko, e.rand), (n - 1) * 0.125);
        t.box(
          Math.sin(o) * 1.089,
          0.147 + n * 0.292,
          Math.cos(o) * 1.089,
          6.83 / a - 0.012,
          0.282,
          0.299 + r,
          d,
          o,
          e.winter && n === 2 ? 16511198 : Ue(d, 0.18),
          Ue(d, -0.14),
        );
      }
    }
    for (let n of ri) {
      ((t.finish = ie.post),
        t.box(1.082 * n, 1.187, 0, 0.218, 2.437, 0.24, 6894616),
        (t.finish = ie.iron));
      for (let a of [0.951, 1.921]) t.box(n * 1.082, a, 0, 0.236, 0.078, 0.262, Za);
      ((t.finish = ie.plank), t.rod([n * 1.074, 1.965, 0], [n * 0.3, 2.85, 0], 0.085, 0.081, gi, 6));
    }
    (t.rod([-1.317, 1.827, 0], [1.519, 1.827, 0], 0.101, 0.103, Be.wood, 9, Be.cut),
      (t.finish = ie.iron),
      t.rod([1.487, 1.823, 0], [1.487, 1.376, 0], 0.051, 0.054, Za),
      t.rod([1.463, 1.376, 0], [1.81, 1.376, 0], 0.064, 0.056, Be.wood),
      (t.finish = ie.plain));
    for (let n = -4; n <= 4; n++)
      t.rod(
        [n * 0.054, 1.827, 0],
        [n * 0.054 + 0.05, 1.827, 0],
        0.156,
        0.156,
        Ue(13015391, Math.sin(n * 3.11) * 0.085),
        10,
      );
    (t.rod([0, 1.374, 0.126], [0, 1.82, 0.126], 0.026, 0.023, 14002795, 6),
      _0(t, 0, 0.812, 0.123, 0.592, !0));
    for (let n of ri) t.rod([n * 0.147, 1.219, 0.125], [0, 1.41, 0.125], 0.019, 0.018, Za, 5);
    (B0(t, e, 1.438, 0.927, 2.188, 3.291, !0), (t.finish = i));
  }
  function k0(t, e, i, n, a, r) {
    let s = _t(4819 + Math.floor(413 * a)),
      o = t.finish;
    t.finish = ie.limestone;
    for (let d = 0; d < 22; d++) {
      let c = d * 2.4,
        l = Math.sqrt(d / 22),
        h = i + a * l * Math.sin(c),
        f = n + r * l * Math.cos(c),
        m = (0.16 + 0.168 * s()) * (1.33 - l * 0.4),
        g = Ue(zt(Ko, s), -0.17 + s() * 0.19),
        b = t.ring(0.046 + s() * 0.028, m, m * (0.49 + 0.43 * s()), h, f, s(), 6),
        p = b.map(([v, , M]) => [v, -0.109, M]),
        u = b.map(([v, M, S]) => [he(v, h, 0.092), M + 0.021, he(S, f, 0.071)]);
      (t.join(p, b, Ue(g, -0.31)), t.join(b, u, g, Ue(g, 0.26)), t.cap(u, e.winter ? 13751763 : g));
    }
    t.finish = o;
  }
  function Bl(t, e, i) {
    let n = e.kind,
      a = new Re(),
      r = t.rand,
      s = 2.42,
      o = 1.98,
      d = 1.86;
    switch (
      ((n === 'spring' || n === 'fire') && k0(a, t, 0, 0, 2.217, 2.021),
      n === 'pen' && k0(a, t, 0, 1.193, 1.6, 0.91),
      n)
    ) {
      case 'home':
      case 'hut':
      case 'sawmill':
      case 'dairy':
      case 'barn':
        (Go(a, t, n, e.level), (s = n === 'home' ? 4.691 : 4.213));
        break;
      case 'spring':
        (i3(a, t), (o = d = 1.42), (s = 3.54));
        break;
      case 'pen': {
        let c = new Re();
        for (let l of ri)
          (zn(a, l * 2.418, -1.933, l * 2.418, 1.921, 3, 1.02),
            zn(a, l * 2.418, 1.921, l * 0.892, 1.921, 1, 1.02),
            c.box(l * 1.45, 0.91, 0.714, 0.143, 1.85, 0.186, gi));
        (zn(a, -2.418, -1.934, 2.418, -1.934, 5, 1.02),
          c.box(0, 0.714, -0.872, 2.981, 1.857, 0.14, 9654570));
        for (let l = 0; l < 6; l++) c.box(0, 0.24 + l * 0.229, -0.798, 2.927, 0.036, 0.068, gi);
        (B0(c, t, 1.82, 1.22, 1.59, 2.778, !1),
          a.stamp(c, -0.34, 0, -0.802),
          a.box(1.623, 0.213, 0.704, 0.638, 0.411, 1.67, gi, 0, $0),
          (s = 3.1),
          (o = 1.671),
          (d = 1.17));
        break;
      }
      case 'quarry':
        for (let c = 0; c < 12; c++) {
          let l = (c % 4) - 1.5,
            h = ((c / 4) | 0) - 1.5;
          bn(a, l, 0, h, 0.81, 0.44 + r() * 1.28, 0.764, t, 1);
        }
        for (let c of ri) a.rod([c * 0.82, 0, 1.183], [0, 2.735, 1.231], 0.136, 0.116, gi);
        (a.rod([-1.9, 2.763, 1.231], [1.993, 2.763, 1.231], 0.178, 0.123, Be.wood, 7, Be.cut),
          a.rod([1.813, 0.842, 1.231], [1.813, 2.817, 1.231], 0.027, 0.031, Za),
          a.box(1.813, 0.688, 1.231, 0.58, 0.451, 0.6, 8747367),
          (s = 3));
        break;
      case 'haystack':
      case 'grass': {
        let c = new Re();
        (W1(c, t, n === 'grass' ? 0.784 : 1),
          a.stamp(c, n === 'grass' ? 0 : 0.45, 0.022, -0.359),
          n === 'haystack' &&
            (a.stamp(c, -1.143, 0.023, 0.143, 0.421, 0.73),
            a.stamp(c, 1.478, 0.023, 0.76, 0.183, 0.51),
            zn(a, -2.113, -1.612, 2.291, -1.674, 4),
            zn(a, 0.941, 1.613, 2.104, 1.572, 1)));
        for (let l = 0; l < 138; l++) {
          let h = r() * st,
            f = 1.142 + r() * 1.372,
            m = f * Math.cos(h),
            g = f * Math.sin(h) * 0.78;
          vs(
            a,
            m,
            -0.044,
            g,
            0.49 + r() * 0.425,
            t,
            t.winter ? 13682852 : zt([$0, 9871404, 12746771, 16108628], r),
          );
        }
        ((s = n === 'grass' ? 2.343 : 2.981), (o = d = n === 'grass' ? 1 : 1.676));
        break;
      }
      case 'pasture': {
        (a.rod([0, -0.31, 0], [0, 0.028, 0], 3.134, 2.935, t.moss, 16, t.winter ? 13161165 : 8960568),
          zn(a, -2.29, -1.634, 1.386, -2.257, 4),
          zn(a, 1.386, -2.257, 2.78, -0.728, 2));
        for (let c = 0; c < 215; c++) {
          let l = r() * st,
            h = Math.sqrt(r()) * 2.95,
            f = h * Math.sin(l),
            m = h * Math.cos(l);
          (vs(a, f, 0.012, m, 0.25 + r() * 0.27, t, t.winter ? 12700089 : 7382575, 4),
            c % 2 === 0 && !t.winter && bs(a, f, 0.029, m, 0.24 + r() * 0.227, t));
        }
        ((s = 1.15), (o = d = 0));
        break;
      }
      case 'forest':
      case 'pine':
      case 'orchard': {
        for (let c = 0; c < (n === 'forest' ? 6 : 3); c++) {
          let l = ((c % 3) - 1) * 1.555 + (c > 2 ? 0.23 : 0),
            h = c > 2 ? 0.803 : n === 'forest' ? -0.92 : c === 1 ? 0.53 : -0.379,
            f = c === 1 ? 5.694 : 3.21 + r() * 1.37;
          n === 'orchard' || (t.region === 2 && n === 'forest' && c % 2 === 0)
            ? b0(a, l, -0.135, h, f * 0.78, t, n === 'orchard')
            : Fo(a, l, -0.063, h, f, t);
        }
        ((s = n === 'orchard' ? 4.531 : 5.695), (o = 2.07), (d = 1.32));
        break;
      }
      case 'stone': {
        for (let c = 0; c < 13; c++) {
          let l = c * 2.4,
            h = Math.sqrt(c / 13) * 2.07;
          bn(
            a,
            h * Math.sin(l),
            -0.151,
            h * Math.cos(l) * 0.88,
            0.68 + r() * 0.775,
            (1 - c / 15) * (2.1 + 0.92 * r()),
            0.691 + r() * 0.71,
            t,
            1,
          );
        }
        ((s = 2.795), (o = 2.382), (d = 1.95));
        break;
      }
      case 'garden': {
        a.box(0, -0.026, 0, 3.557, 0.32, 2.737, gi);
        for (let l = 0; l < 5; l++) a.box((l - 2) * 0.684, 0.132, 0, 0.603, 0.098, 2.614, 5452578);
        let c = [16205331, 16040486, 15920077, 8543134];
        for (let l = 0; l < 35; l++) {
          let h = (l % 5) * 0.681 - 1.348,
            f = ((l / 5) | 0) * 0.376 - 1.109,
            m = i?.age !== void 0 ? Math.min(0.96, 0.192 + i.age * 0.78) : 0.18;
          (vs(a, h, 0.176, f, m, t, 6849570, 6),
            m > 0.35 && a.oval(h, 0.149 + m, f, 0.106, 0.106, 0.106, c[i?.seed ?? 0], 5, 3));
        }
        (zn(a, -1.861, -1.341, 1.861, -1.341, 4, 0.594), (o = d = 0), (s = 1.25));
        break;
      }
      case 'wall':
        for (let c = 0; c < 4; c++)
          for (let l = 0; l < 6; l++)
            a.box(
              (l - 2.5) * 0.643 + (c % 2) * 0.144,
              0.083 + c * 0.339,
              0,
              0.607,
              0.328,
              0.643,
              zt(Ko, r),
              r() * 0.121,
              t.winter ? Be.bone : 13812127,
            );
        ((s = 1.63), (o = 2.014), (d = 0.414));
        break;
      case 'fire':
        for (let c = 0; c < 12; c++) {
          let l = (c * st) / 12;
          bn(a, Math.sin(l), 0, Math.cos(l), 0.293, 0.35, 0.311, t);
        }
        ((a.finish = ie.limestone), a.rod([0, 0, 0], [0, 0.098, 0], 0.93, 0.96, 5321514, 12, 3546906));
        for (let c = 0; c < 11; c++) {
          let l = c * 2.399,
            h = Math.cos(l),
            f = Math.sin(l);
          ((a.finish = ie.plank),
            a.rod(
              [h * 0.81, 0.214, f * 0.81],
              [-f * 0.21, 0.319 + 0.061 * Math.sin(c * 4.67), h * 0.21],
              0.142,
              0.094,
              O1,
              7,
              9650720,
            ));
          let m = 0.131 + r() * 0.094,
            g = 0.786 + (1 - (c % 4) / 4) * r() * 0.965,
            b = 0.26 * Math.sin(c * 7.13),
            p = ((c % 3) + 0.19) * 0.184;
          ((a.finish = ie.embers),
            a.lathe(
              [
                [0.194, m, m, h * p, f * p],
                [0.421, m * 1.2, m, h * p * 0.97, f * p * 0.97],
                [he(0.416, g, 0.38), m * 0.73, m * 0.91, h * p * 0.71 + b * 0.34, f * p * 0.756],
                [he(0.416, g, 0.74), m * 0.38, m * 0.42, h * p * 0.49 - b * 0.28, f * p * 0.61],
                [g, 0.007, 0.007, h * p * 0.42 + b * 0.51, f * p * 0.47],
              ],
              [16734476, 16765487, 16746778, 16729093],
              6,
            ));
        }
        ((a.finish = ie.plain), (s = 1.83), (o = d = 0.874));
        break;
    }
    return { b: a, rx: o, rz: d, high: s, box: kl.includes(n) || n === 'wall' || n === 'pen' };
  }
  function q1(t, e, i) {
    let n = new Re(),
      a = new Re(),
      r = e.rand,
      s = (c, l) => {
        let h = ma(c) + l;
        return [c, e.y(c, h) + 0.048, h];
      },
      o = e.winter ? 11445910 : 12620367;
    for (let c = -54; c < 57; c += 0.55) {
      let l = c + 0.55;
      if (Math.abs(c - Pt(xt)) < 4.14) continue;
      let h = r() * 0.18,
        f = r() * 0.18,
        m = Ue(o, r() * 0.16);
      t.software && n.quad(s(c, -0.938 - h), s(l, -0.993 - f), s(l, 0.983 + f), s(c, 1.02 + h), m);
      for (let g of ri) {
        t.software &&
          n.quad(
            s(c, g * 0.491),
            s(l, g * 0.491),
            s(l, g * 0.726),
            s(c, g * 0.726),
            qt(o, Be.stone, 0.21),
          );
        for (let b = 0; b < 2; b++) {
          let p = s(c + r() * 0.61, g * (0.361 + r() * 0.69)),
            u = 0.043 + r() * 0.126,
            v = Ue(o, -r() * 0.34);
          t.software && n.oval(p[0], p[1], p[2], u, 0.042, 0.093, v, 4, 2);
        }
      }
    }
    let d = Pt(xt);
    G1(a, e);
    for (let c of ri) {
      t.ground?.pool(d, xt + c * 1.1, 5.8, 1.07, 0.88);
      for (let l of ri) t.ground?.pool(d + 4.266 * l, xt + c * 1.214, 1.846, 1.742, 0.6, 0.241, 0, 1);
    }
    t.ground?.saveValley();
    for (let c = 0; c < 7; c++) {
      let l = -25 + c * 4.481,
        h = -29.25 - r() * 5.413,
        f = e.y(l, h),
        m = new Re();
      Go(m, e, c % 2 === 0 ? 'home' : 'hut', 1, !0);
      let g = 0.69 + r() * 0.27;
      (a.stamp(m, l, f - 0.176, h, r() - 0.5, g),
        e.hits.push({ x: l, z: h, y: f + 4, rx: 1.844 * g, rz: 1.716 * g, box: !0 }));
    }
    if (!i.creative)
      for (let [c, l] of [
        [-31, -15],
        [-30.75, 6.338],
        [29, 11.6],
        [21, -21.5],
      ]) {
        let h = e.y(c, l);
        (a.rod([c, h - 0.151, l], [c, h + 2.35, l], 0.078, 0.061, Be.bark),
          a.box(c, h + 1.796, l, 1.283, 0.372, 0.136, Be.wood),
          a.tri(
            [c + 0.64, h + 1.469, l + 0.05],
            [c + 1.017, h + 1.8, l + 0.05],
            [c + 0.64, h + 2.107, l + 0.05],
            14127175,
          ));
      }
    (t.software && n.mesh(t.env, t.mat.stone), a.mesh(t.props, t.mat.stone));
  }
  var _r = 16165755,
    di = 3546407,
    on = 13707307,
    ga = 1193556,
    ei = 16758339,
    Gi = 10164519,
    ci = 16773076,
    Ur = 16771272,
    ba = 7680810;
  function eg(t, e, i, n) {
    let a = Hi(t, 0, 0.779, 0.014),
      r = new Re(),
      s = new Re(),
      o = [-1, 1],
      d = n ? 22 : 12,
      c = i ? 1 : 1.058;
    (r.lathe(
      [
        [-0.171, 0.034, 0.044, 0, 0.079],
        [-0.155, 0.078, 0.091, 0, 0.046],
        [-0.105, 0.122, 0.127, 0, 0.019],
        [-0.055, 0.147, 0.151, 0, 0.007],
        [-0.027, 0.151, 0.154, 0, 0.003],
        [0.024, 0.15, 0.148, 0, 0],
        [0.082, 0.153, 0.147, 0, -0.005],
        [0.154, 0.113, 0.113, 0, -0.006],
        [0.178, 0.075, 0.08],
      ],
      [13791321, 15966578, _r, 16757122, 16429191, _r, 14783602],
      d,
    ),
      r.oval(0, 0.042, -0.046, 0.169, 0.177, 0.164, di, d, 7));
    for (let h of o) {
      (r.oval(h * 0.144, -0.039, -0.002, 0.032, 0.048, 0.029, 15369563, 8, 4),
        i &&
          (r.rod([h * 0.151, -0.075, 0.021], [h * 0.151, -0.11, 0.026], 0.009, 0.006, ei),
          r.oval(h * 0.151, -0.113, 0.025, 0.013, 0.017, 0.013, 2210749, 7, 4)));
      let f = 0.061 * h;
      (s.oval(f, 0.003, 0.143, 0.036, 0.024, 0.011, 5776438, 12, 5),
        s.oval(f, -0.001, 0.146, 0.034, 0.021, 0.0125, 16774366, 12, 5),
        s.oval(f - h * 0.002, 0.001, 0.156, 0.0176, 0.0207, 0.008, 2496036, 10, 5),
        s.oval(f - h * 0.002, -0.006, 0.162, 0.0141, 0.0129, 0.004, 9654827, 10, 4),
        s.oval(f - h * 0.002, 0.002, 0.164, 0.0114, 0.0157, 0.004, 2167845, 10, 4),
        s.oval(f - 0.006, 0.01, 0.169, 0.0058, 0.0063, 0.0037, 16776954, 7, 3),
        n && s.oval(f + 0.008, -0.009, 0.168, 0.003, 0.003, 0.003, 16767122, 5, 3),
        s.line(
          [
            [h * 0.033, 0.009, 0.156],
            [h * 0.052, 0.02, 0.159],
            [h * 0.076, 0.018, 0.153],
            [h * 0.093, 0.01, 0.145],
            [h * 0.103, 0.015, 0.133],
          ],
          i ? 0.0046 : 0.0033,
          di,
          5,
        ));
      let m = [
        [h * 0.029, 0.026, 0.151],
        [h * 0.046, 0.036, 0.151],
        [h * 0.071, 0.04, 0.143],
        [h * 0.09, 0.038, 0.134],
        [h * 0.106, 0.03, 0.119],
      ];
      for (let g = 1; g < m.length; g++)
        r.rod(m[g - 1], m[g], g < 3 ? 0.0083 : 0.007, g < 3 ? 0.0083 : g === 3 ? 0.007 : 0.0024, di);
      if (n)
        for (let [g, b, p] of [
          [0.082, -0.057, 0.133],
          [0.097, -0.048, 0.124],
          [0.104, -0.059, 0.118],
        ])
          r.oval(g * h, b, p, 0.0038, 0.0029, 0.0038, 12737349, 5, 3);
      r.lathe(
        [
          [-0.125, 0.003, 0.003, h * 0.139, 0.081],
          [-0.078, 0.018, 0.024, h * 0.139, 0.069],
          [-0.031, 0.022, 0.036, h * 0.143, 0.061],
          [0.04, 0.039, 0.058, h * 0.131, 0.052],
          [0.111, 0.055, 0.066, h * 0.101, 0.033],
        ],
        [7221799, 4792874, di, 5579050],
        10,
      );
    }
    if (
      (r.lathe(
        [
          [-0.079, 0.008, 0.008, 0, 0.156],
          [-0.072, 0.022, 0.022, 0, 0.162],
          [-0.061, 0.021, 0.023, 0, 0.166],
          [-0.04, 0.014, 0.021, 0, 0.152],
          [0.005, 0.011, 0.015, 0, 0.138],
        ],
        [12408901, 15897964, 16758921, _r],
        10,
      ),
      r.oval(0, -0.108, 0.146, 0.022, 0.008, 0.005, 15036518, 10, 4),
      r.line(
        [
          [-0.042, -0.093, 0.139],
          [-0.026, -0.1, 0.145],
          [0, -0.102, 0.151],
          [0.026, -0.1, 0.145],
          [0.042, -0.091, 0.139],
        ],
        0.0042,
        7349558,
        6,
      ),
      i)
    ) {
      (r.lathe(
        [
          [-0.047, 0.152, 0.131, 0, -0.067],
          [0.015, 0.181, 0.164, 0, -0.037],
          [0.097, 0.182, 0.183, 0, -0.018],
          [0.161, 0.166, 0.166, 0, -0.023],
          [0.195, 0.129, 0.144, 0, -0.014],
          [0.22, 0.072, 0.094, 0, -0.015],
          [0.225, 0.027, 0.056, 0, -0.016],
        ],
        [8067627, Gi, on, 15218472, 15613226, on],
        d,
      ),
        r.lathe(
          [
            [-0.049, 0.01, 0.02, 0, -0.247],
            [-0.014, 0.131, 0.131, 0, -0.096],
            [0.06, 0.159, 0.159, 0, -0.045],
            [0.1, 0.164, 0.16, 0, -0.01],
          ],
          di,
          d,
        ));
      let h = [],
        f = [],
        m = [];
      for (let g = 0; g <= d; g++) {
        let b = (g / d - 0.5) * Math.PI * 1.01;
        (h.push([
          0.178 * Math.sin(b),
          0.038 + 0.052 * Math.cos(b) + 0.012 * Math.sin(b * 3),
          0.171 * Math.cos(b) - 0.003,
        ]),
          f.push([0.18 * Math.sin(b), 0.085 + 0.029 * Math.cos(b), 0.182 * Math.cos(b) - 0.009]),
          m.push([0.181 * Math.sin(b), 0.068 + 0.035 * Math.cos(b), 0.181 * Math.cos(b) - 0.006]));
      }
      (r.line(h, 0.022, di, 7), r.line(f, 0.016, on, 7), r.line(m, 0.0047, ei, 6));
      for (let g of o) {
        let b = [
          [0.016 * g, 0.083, 0.161],
          [0.048 * g, 0.065, 0.157],
          [0.081 * g, 0.053, 0.143],
          [0.119 * g, 0.032, 0.114],
          [0.14 * g, -0.023, 0.093],
          [0.138 * g, -0.071, 0.094],
        ];
        for (let p = 1; p < b.length; p++)
          r.rod(
            b[p - 1],
            b[p],
            0.022 - 0.003 * (p - 1),
            p === b.length - 1 ? 0.002 : 0.022 - 0.003 * p,
            5579051,
            9,
          );
      }
      r.oval(-0.117, 0.118, 0.128, 0.041, 0.042, 0.021, Gi, 9, 4);
      for (let g = 0; g < 6; g++)
        r.oval(
          -0.117 + 0.025 * Math.sin((g * st) / 6),
          0.118 + 0.025 * Math.cos((g * st) / 6),
          0.147,
          0.011,
          0.011,
          0.008,
          ei,
          7,
          3,
        );
      (r.oval(-0.117, 0.118, 0.158, 0.014, 0.015, 0.01, 1287593, 8, 5),
        r.oval(0, -0.059, -0.186, 0.103, 0.103, 0.081, di, 12, 6),
        r.oval(0, -0.089, -0.223, 0.072, 0.052, 0.055, Gi, 12, 5));
    } else {
      (r.lathe(
        [
          [0.051, 0.168, 0.171],
          [0.069, 0.183, 0.182],
          [0.127, 0.185, 0.19],
          [0.142, 0.177, 0.179],
          [0.153, 0.124, 0.123],
        ],
        [di, Be.ink, Gi, on],
        16,
      ),
        r.oval(0, 0.154, 0, 0.074, 0.005, 0.078, ei, 12, 3));
      for (let h of o)
        (r.rod([0, -0.081, 0.163], [0.045 * h, -0.095, 0.151], 0.016, 0.019, di, 8),
          r.rod([0.045 * h, -0.095, 0.151], [0.079 * h, -0.089, 0.134], 0.019, 0.004, di, 8));
    }
    (r.mesh(a, e), (a.scale.x = c));
    let l = s.mesh(a, e, 0, -0.013);
    return {
      head: a,
      blink(h) {
        let f = (h + 1.33) % 4.67,
          m = tt((f - 3.54) / 0.059) * (1 - tt((f - 3.614) / 0.106));
        l.scale.y = 1 - m * 0.916;
      },
    };
  }
  var Oo = [-1, 1];
  function H0(t, e, i, n, a, r, s = Gi, o = Be.gold) {
    let d = a + 0.0015;
    t.lathe(
      [
        [e, n, d],
        [e + i * 0.13, n, d],
        [e + i * 0.87, n, d],
        [e + i, n, d],
      ],
      [o, s, o],
      24,
    );
    let c = (l, h) => [
      Math.sin((l * st) / r) * (n + 0.0025),
      e + h * i,
      Math.cos((l * st) / r) * (d + 0.0025),
    ];
    for (let l = 0; l < r; l++)
      (t.quad(c(l, 0.5), c(l + 0.5, 0.9), c(l + 1, 0.5), c(l + 0.5, 0.1), o),
        t.quad(c(l + 0.18, 0.5), c(l + 0.5, 0.74), c(l + 0.82, 0.5), c(l + 0.5, 0.26), s));
  }
  function tg(t) {
    t.lathe(
      [
        [-0.32, 0.12],
        [-0.13, 0.155],
        [-0.104, 0.155 + 0.006],
      ],
      [Be.wood, ba],
      12,
      0.26,
    );
    for (let n = 0; n < 12; n++) {
      let a = (n * st) / 12;
      t.rod(
        [0.12 * Math.cos(a), -0.32, 0.12 * Math.sin(a)],
        [0.155 * Math.cos(a), -0.11, 0.155 * Math.sin(a)],
        0.004,
        0.005,
        ba,
        4,
      );
    }
    for (let [n, a] of [
      [-0.315, 0.126],
      [-0.24, 0.14],
      [-0.135, 0.161],
    ])
      t.join(t.ring(n, a, a, 0, 0, 0, 12), t.ring(n + 0.022, a + 0.002, a + 0.002, 0, 0, 0, 12), ga);
    t.cap(t.ring(-0.102, 0.155 - 0.009, 0.155 - 0.009, 0, 0, 0, 12), 2650490);
    let i = [];
    for (let n = 0; n <= 10; n++)
      i.push([Math.cos((pi * n) / 10) * 0.155, Math.sin((pi * n) / 10) * 0.16 - 0.12, 0]);
    t.line(i, 0.012, ga);
  }
  function ig(t, e, i, n) {
    let a = new Re();
    a.lathe(
      [
        [0.48, 0.124, 0.094, 0, 0.01],
        [0.533, 0.079, 0.076, 0, 0.002],
        [0.655, 0.074, 0.07, 0, 0.019],
      ],
      [15044712, _r],
      13,
    );
    let r = [
        [-0.03, 0.185, 0.151, 0.002, 0.197],
        [0.147, 0.16, 0.118, 0, 0.16],
        [0.25, 0.178, 0.138, 0.012, 0.315],
        [0.353, 0.213, 0.166, 0.021, 0.482],
        [0.435, 0.215, 0.151, 0.016, 0.713],
        [0.487, 0.216, 0.12, 0.004, 0.888],
        [0.511, 0.193, 0.105, 0.002, 0.85],
        [0.537, 0.11, 0.084, 0, 0.81],
      ],
      s = [],
      o = [];
    for (let [d, c, l, h, f] of r) {
      let g = [];
      for (let b = 0; b < 28; b++) {
        let p = b <= 6 ? f * (b / 3 - 1) : f + ((b - 6) * (st - 2 * f)) / 22;
        g.push([Math.sin(p) * c, d, Math.cos(p) * l + h]);
      }
      (s.push(g), o.push([g[6][0], d, g[6][2] + 0.003]));
    }
    (a.surface(s, (d, c, l) =>
      c < 6
        ? c === 0 || c === 5
          ? 15186331
          : ci
        : c === 6 || c === 27
          ? Gi
          : d === 5 && !l
            ? 14495792
            : n,
    ),
      a.cap(s[s.length - 1], Ur),
      a.lathe(
        [
          [0.51, 0.115, 0.093],
          [0.549, 0.097, 0.089],
          [0.563, 0.092, 0.081],
        ],
        [ci, 15908194],
        14,
      ));
    for (let d of Oo) {
      let c = o.map(([l, h, f]) => [d * l, h, f]);
      a.line(c, 0.011, ei);
      for (let l = 2; l <= 5; l++) {
        let [h, f, m] = c[l];
        (a.oval(h + d * 0.013, f - 0.026, m + 0.002, 0.014, 0.015, 0.011, 16763988, 7, 4),
          a.oval(h + d * 0.041, f - 0.015, m - 0.024, 0.011, 0.01, 0.01, ei, 7, 3));
      }
    }
    (a.line(
      [
        [0, 0.286, 0.178],
        [0, 0.378, 0.19],
        [0, 0.468, 0.158],
        [0, 0.519, 0.114],
      ],
      0.007,
      16172672,
    ),
      a.oval(0, 0.393, 0.191, 0.026, 0.032, 0.012, ei, 10, 4),
      a.oval(0, 0.395, 0.201, 0.016, 0.021, 0.009, ga, 9, 4),
      a.lathe(
        [
          [-0.023, 0.197, 0.151],
          [0.044, 0.192, 0.15],
          [0.083, 0.185, 0.149],
        ],
        [ga, ba],
        18,
      ),
      H0(a, 0.022, 0.101, 0.199, 0.159, 13, i ? Gi : ga),
      a.oval(0, 0.074, 0.16, 0.049, 0.054, 0.024, ei, 12, 5),
      a.oval(0, 0.074, 0.179, 0.031, 0.032, 0.014, 1674135, 12, 5),
      i ||
        a.lathe(
          [
            [-0.139, 0.235, 0.185],
            [0.025, 0.194, 0.146],
            [0.044, 0.19, 0.15],
          ],
          [n, Gi],
          16,
        ),
      a.mesh(t, e));
  }
  function ng(t, e) {
    let i = new Re();
    for (let n of Oo) {
      let a = n < 0 ? 0.31 : 0.45,
        r = [],
        s = [];
      for (let o = 0; o <= 7; o++) {
        let d = o / 7,
          c = 0.014 + 0.057 * Math.sin(d * pi * 0.838),
          l = [];
        for (let h of [-1, 0, 1]) {
          let f = n * (0.014 + 0.089 * d + h * c),
            m = -d * a + h * d * d * 0.035;
          l.push([f, m, -0.068 * Math.sin(pi * d) - 0.043 * d - 0.016 * h * h]);
        }
        if (o) for (let h = 0; h < 2; h++) i.quad(s[h], s[h + 1], l[h + 1], l[h], h ? on : Gi);
        ((s = l), r.push(l[2]));
      }
      i.line(r, 0.005, ei, 5);
    }
    return i.mesh(t, e, 0, -0.089, -0.234);
  }
  function ag(t, e) {
    let i = new Re();
    (i.rod([0, -1.087, 0], [0, 0.46, 0], 0.021, 0.023, 9453603, 10),
      i.rod([0, -1.092, 0], [0, -1.028, 0], 0.022, 0.024, ei, 9),
      i.rod([0, -0.117, 0], [0, 0.087, 0], 0.029, 0.029, ba, 9));
    for (let a of [-0.112, -0.088, 0.069, 0.286, 0.316, 0.449])
      i.rod([0, a, 0], [0, a + 0.012, 0], 0.03, 0.03, ei, 9);
    let n = [];
    for (let a = 0; a <= 18; a++) {
      let r = (pi * 1.13 * a) / 18;
      n.push([0, 0.446 + 0.125 * Math.sin(r), 0.109 * (1 - Math.cos(r))]);
    }
    return (i.line(n, 0.023, Be.wood, 8), i.oval(...n[18], 0.026, 0.032, 0.026, ei, 8, 4), i.mesh(t, e));
  }
  function rg(t, e, i, n) {
    let a = new Re(),
      r = new Re(),
      s = new Re(),
      o = new Re(),
      d = new Re(),
      c = new Re();
    (a.lathe(
      [
        [-1.095, 0.061, 0.062],
        [-0.976, 0.074, 0.074],
        [-0.782, 0.068, 0.069],
        [-0.571, 0.079, 0.081],
        [-0.247, 0.099, 0.093],
        [-0.098, 0.094, 0.088],
        [0.085, 0.073, 0.073],
        [0.202, 0.039, 0.039],
      ],
      [15250311, Ur, ci, Ur, ci, Ur, ci],
      12,
    ),
      r.lathe(
        [
          [-1.035, 0.044],
          [-0.982, 0.056],
          [-0.902, 0.061],
          [-0.841, 0.06],
          [-0.729, 0.062],
          [-0.67, 0.063],
          [-0.602, 0.072],
          [-0.236, 0.08],
          [-0.115, 0.077],
          [0.052, 0.058],
          [0.109, 0.037],
        ],
        [ei, Gi, ei, on, ei, 14197892, ci, Ur, ci, Ur],
        12,
      ),
      s.oval(0, -0.012, 0, 0.052, 0.061, 0.057, _r, 10, 5),
      s.oval(-i * 0.022, 0.016, 0.041, 0.034, 0.032, 0.027, 15634532, 8, 4));
    for (let l = 0; l < 3; l++)
      s.oval(i * 0.016, -0.032 + l * 0.021, 0.034, 0.041, 0.014, 0.027, _r, 6, 3);
    (n ||
      o.lathe(
        [
          [-1.14, 0.071],
          [-0.858, 0.098],
          [-0.387, 0.122],
          [-0.135, 0.116],
          [0.084, 0.089],
        ],
        ga,
        10,
      ),
      d.lathe(
        [
          [-1.053, 0.051],
          [-0.915, 0.064],
          [-0.782, 0.061],
          [-0.471, 0.083],
          [-0.345, 0.092],
          [-0.284, 0.093],
          [-0.161, 0.083],
          [0.014, 0.078],
          [0.109, 0.07],
        ],
        [di, ba, ba, 9454635, ei, ba, ga, ga],
        10,
      ),
      c.lathe(
        [
          [-0.087, 0.072, 0.128, 0, 0.049],
          [-0.069, 0.083, 0.149, 0, 0.06],
          [-0.042, 0.082, 0.145, 0, 0.061],
          [-0.004, 0.079, 0.123, 0, 0.034],
          [0.043, 0.065, 0.078, 0, 0.012],
          [0.076, 0.062, 0.071],
        ],
        [di, 4991281, 9718065, ba, 6564391],
        12,
      ));
    for (let l = 0; l < 3; l++)
      c.line(
        [
          [-0.061, 0.004 - l * 0.013, 0.048 + l * 0.04],
          [0, 0.047 - l * 0.014, 0.054 + l * 0.04],
          [0.06, 0.004 - l * 0.013, 0.048 + l * 0.04],
        ],
        0.006,
        15309127,
        5,
      );
    return {
      upper: a.mesh(t, e),
      lower: r.mesh(t, e),
      palm: s.mesh(t, e),
      thigh: n ? null : o.mesh(t, e),
      shin: d.mesh(t, e),
      foot: c.mesh(t, e),
    };
  }
  function sg(t, e) {
    let i = new Re(),
      a = [
        [-0.665, 0.339, 0.296],
        [-0.576, 0.33, 0.294],
        [-0.487, 0.32, 0.283],
        [-0.368, 0.297, 0.252],
        [-0.213, 0.254, 0.209],
        [-0.087, 0.22, 0.172],
        [0.013, 0.2, 0.157],
        [0.056, 0.177, 0.144],
      ].map(([f, m, g]) =>
        i.ring(f, m, g, 0, 0, 0, 48).map(([b, p, u], v) => {
          let M = 1 + (v % 3 === 0 ? -0.075 : 0.013) * tt(-f * 6);
          return [b * M, p, u * M];
        }),
      );
    (i.surface(a, (f, m, g) => (f === 0 && !g ? 15119483 : m % 3 === 0 && f !== 6 ? 15910048 : ci)),
      H0(i, -0.665, 0.078, 0.342, 0.305, 23),
      H0(i, -0.568, 0.018, 0.337, 0.298, 20, on, ei),
      i.cap(a[0], 5317432));
    let r = i.mesh(t, e),
      s = r.geometry.getAttribute('position');
    'setUsage' in s && s.setUsage(Nu);
    let o = s.array.slice(),
      d = new Map();
    for (let f = 0; f < o.length; f += 3) {
      let m = o[f + 1];
      (d.has(m) || d.set(m, []), d.get(m).push(f));
    }
    let c = [...d].map(([f, m]) => ({
        y: f,
        indices: m,
        weight: tt((0.038 - f) / 0.398),
        hem: tt((0.02 - f) / 0.69),
      })),
      l = (f, m) => {
        let [g, b] = m > f.knee[1] ? [f.hip, f.knee] : [f.knee, f.ankle];
        return he(g[2], b[2], Math.max(0, Math.min(1, (g[1] - m) / (g[1] - b[1] || 1e-4))));
      },
      h = s.array;
    return (
      (r.geometry.boundingSphere.radius += 0.54),
      (f, m, g, b, p) => {
        r.position.copy(f);
        for (let { y: u, indices: v, weight: M, hem: S } of c) {
          let T = Math.min(1, -u / 0.612) * p,
            P = l(m[0], f.y + u + T),
            y = l(m[1], f.y + u + T),
            I = Math.max(m[0].ankle[2], m[1].ankle[2]),
            E = Math.min(m[0].ankle[2], m[1].ankle[2]),
            A = Math.max(P, y),
            _ = Math.min(P, y),
            $ = 0.72 * A + 0.28 * I,
            k = 0.72 * _ + 0.28 * E,
            J = 0.244 * Math.tanh(Math.max(0, $ - 0.045) * 3.5),
            F = 0.226 * Math.tanh(Math.max(0, -k - 0.022) * 3.3);
          for (let j of v) {
            let Z = o[j],
              X = o[j + 2],
              O = tt((X + 0.219) / 0.438);
            ((h[j] = Z + S * g + b * X),
              (h[j + 1] = u + T + S * (g * Z + 0.021 * b * X)),
              (h[j + 2] = X + M * ((J + F) * O - F) - Z * b));
          }
        }
        s.needsUpdate = !0;
      }
    );
  }
  function Hl(t) {
    return 1.38 + 0.98 * tt((t - 1) / 3.1) + 1.04 * tt((t - 4) / 2.69);
  }
  function Cl(t, e, i) {
    let n = t - Math.floor(t),
      a = Ce((n - e) / (1 - e)),
      r = tt(a),
      s = i * (e * 0.5 - n + r + 0.043 * Math.sin(st * a) * Math.sin(Math.PI * a)),
      o = Math.sin(Math.PI * a);
    return { z: s, lift: o * o * (1 + 0.27 * Math.cos(Math.PI * a)), swing: a };
  }
  function Wo(t, e, i, n, a) {
    let r = gs(e, t),
      s = Math.max(1e-4, Math.hypot(...r)),
      o = ja(r),
      d = Ce((n * n - a * a + s * s) / (2 * s), 0.01, s - 0.01),
      c = Math.sqrt(Math.max(17e-5, n * n - d * d)),
      l = Cn(i, o, -(o[0] * i[0] + o[1] * i[1] + o[2] * i[2]));
    return Cn(Cn(t, o, d), ja(l), c);
  }
  var n3 = new w(0, -1, 0),
    C0 = new w();
  function Ma(t, e, i) {
    (C0.set(i[0] - e[0], i[1] - e[1], i[2] - e[2]),
      t.position.set(...e),
      (t.scale.y = C0.length()),
      t.quaternion.setFromUnitVectors(n3, C0.normalize()));
  }
  var Is = class {
    t = NaN;
    x = 0;
    z = 0;
    yaw = 0;
    cycle = 0;
    pace = 0;
    bank = 0;
    stride = 1.38;
    update(e, i, n, a, r = !1, s) {
      let o = i - this.t,
        d = Math.hypot(e.position.x - this.x, e.position.z - this.z) / e.scale.x,
        c = e.rotation.y - this.yaw;
      if (o > 0 && o < 0.25 && d < 1.65) {
        let h = d / o,
          f = Math.atan2(Math.sin(c), Math.cos(c)) / o;
        ((this.bank = he(this.bank, Ce(f * 0.153, -1, 1), 1 - Math.exp(-o * 9))),
          (this.stride =
            s?.stepLength ?? (r ? 0.84 + 0.99 * tt(h / 4) + 0.94 * tt((h - 4) / 3.86) : Hl(h))),
          (this.cycle = s?.cycle ?? this.cycle + d / this.stride));
        let m = s ? a : Ce(h * (r ? 0.78 : 0.617));
        this.pace = he(this.pace, m, 1 - Math.exp(-o * (s ? 32 : 16)));
      } else
        (o !== 0 || d > 0 || s) &&
          ((this.bank = 0),
          (this.cycle = s?.cycle ?? n / (Math.PI * 2)),
          (this.pace = a),
          (this.stride = s?.stepLength ?? (r ? 0.84 : 1.38)));
      ((this.x = e.position.x), (this.z = e.position.z), (this.yaw = e.rotation.y), (this.t = i));
    }
  };
  var wl = [-1, 1];
  function Ya(t, e, i, n, a = !1) {
    let r = Hi(t),
      s = Hi(r, 0, 0.55),
      o = Hi(s, 0, 0.068, 0.348),
      d = i ? 11751713 : 4927808,
      c = [16773848, 16178098, 16769725, 16773087, 15255704][n % 5],
      l = i ? 14187318 : Ue(c, -0.21),
      h = _t(n + 2830),
      f = new Re(),
      m = new Re();
    if (
      (i || (f.finish = ie.fleece),
      f.oval(0, 0, -0.019, i ? 0.185 : 0.294, i ? 0.211 : 0.298, i ? 0.436 : 0.477, i ? d : c, 14, 7),
      i)
    )
      (f.oval(0, 0.082, 0.003, 0.175, 0.154, 0.393, di, 12, 6),
        f.oval(0, -0.021, 0.26, 0.199, 0.226, 0.183, ci, 10, 6),
        f.oval(0, 0.051, 0.268, 0.176, 0.202, 0.153, d, 10, 6));
    else
      for (let P = -2; P <= 2; P++) {
        let y = 0.171 * P - 0.028,
          I = 0.239 * Math.sqrt(1 - (y * y) / 0.25),
          E = (a ? 10 : 8) - Math.abs(P);
        for (let A = 0; A < E; A++) {
          let _ = (st * (A + 0.48 * (P % 2))) / E,
            $ = I * Math.cos(_),
            k = 0.112 + 0.024 * h();
          f.oval(
            Math.sin(_) * I,
            $,
            y + h() * 0.046,
            k,
            k * 0.94,
            0.145,
            Ue(c, $ < -0.072 ? -0.116 : h() * 0.113),
            a ? 8 : 6,
            a ? 5 : 4,
            0.047,
            h,
          );
        }
      }
    f.mesh(s, e);
    let g = new Re();
    i
      ? (g.rod([0, 0, 0], [0, 0.107, -0.17], 0.046, 0.073, d, 8),
        g.oval(0, 0.116, -0.185, 0.076, 0.073, 0.078, d, 10, 5),
        g.rod([0, 0.119, -0.184], [0, 0.163, -0.278], 0.076, 0.081, d, 9),
        g.rod([0, 0.163, -0.278], [0, 0.171, -0.396], 0.082, 0.045, ci, 9),
        g.rod([0, 0.171, -0.394], [0, 0.152, -0.481], 0.046, 0.005, ci, 9))
      : g.oval(0, -0.047, -0.093, 0.078, 0.118, 0.083, c, 9, 5);
    let b = g.mesh(s, e, 0, 0.075, -0.394),
      p = i || n % 3 === 0;
    if (
      (m.rod([0, -0.091, -0.106], [0, 0.12, 0.099], 0.156, 0.137, d, 12),
      m.oval(0, 0.127, 0.113, 0.174, 0.18, 0.176, d, 14, 7),
      m.oval(0, i ? 0.083 : 0.037, 0.232, 0.12, 0.103, 0.137, i ? ci : 7950661, 12, 6),
      m.oval(0, i ? 0.119 : 0.061, 0.345, 0.057, 0.039, 0.039, 2169126, 9, 5),
      m.oval(-0.014, i ? 0.14 : 0.08, 0.368, 0.019, 0.01, 0.008, 7365751, 7, 3),
      i)
    )
      (m.oval(0, 0.008, 0.29, 0.076, 0.047, 0.056, di, 9, 4),
        m.oval(0, -0.023, 0.303, 0.045, 0.059, 0.026, 15886695, 8, 5));
    else {
      m.oval(0, 0.25, 0.105, 0.178, 0.111, 0.171, c, 11, 6);
      for (let P of [-1, 0, 1])
        m.oval(P * 0.089, 0.242, 0.2, 0.083, 0.081, 0.077, Ue(c, P * 0.066), 9, 5);
    }
    let u = wl.map((P) => {
      (i && m.oval(0.095 * P, 0.196, 0.229, 0.041, 0.019, 0.024, 16758347, 8, 4),
        m.oval(0.097 * P, 0.139, 0.246, 0.031, 0.036, 0.028, Be.ink, 10, 5),
        m.oval(0.099 * P, 0.133, 0.266, 0.021, 0.024, 0.011, 3545382, 8, 4),
        m.oval(0.096 * P - 0.006, 0.151, 0.273, 0.012, 0.013, 0.009, ci, 7, 3));
      let y = new Re();
      return (
        i
          ? (y.lathe(
              [
                [-0.023, 0.066, 0.057],
                [0.058, 0.071, 0.054, P * 0.022, -0.008],
                [0.157, 0.029, 0.024, P * 0.044, -0.027],
                [0.19, 0.005, 0.005, P * 0.048, -0.028],
              ],
              [d, di, di],
              9,
            ),
            y.tri([-0.046, 0.033, 0.059], [0.06, 0.033, 0.059], [P * 0.042, 0.157, 0.009], 14252372))
          : (y.rod([0, 0, 0], [0.105 * P, -0.027, 0], 0.049, 0.063, d, 8),
            y.oval(0.121 * P, -0.043, 0, 0.077, 0.059, 0.054, d, 10, 5),
            y.oval(0.126 * P, -0.043, 0.04, 0.054, 0.036, 0.023, 13991013, 9, 4)),
        y.mesh(o, e, P * 0.127, 0.21, 0.105)
      );
    });
    (p &&
      (m.rod([0, -0.027, -0.008], [0, 0.046, 0.06], 0.164, 0.158, on, 12),
      m.rod([0, 0.003, 0.026], [0, 0.013, 0.036], 0.166, 0.164, Gi, 12),
      m.rod([0, -0.065, 0.132], [0, -0.146, 0.146], 0.038, 0.069, ei, 9),
      m.oval(0, -0.153, 0.15, 0.026, 0.026, 0.026, 7877918, 8, 4)),
      m.mesh(o, e));
    let v = wl.flatMap((P) =>
        wl.map((y) => {
          let I = new Re(),
            E = new Re(),
            A = new Re();
          return (
            I.lathe(
              [
                [-1.12, 0.04],
                [-0.96, 0.053],
                [-0.43, 0.077],
                [-0.087, 0.093],
                [0.221, 0.074],
              ],
              l,
              8,
            ),
            E.lathe(
              [
                [-1.044, 0.029],
                [-0.781, 0.034],
                [-0.43, 0.038, 0.039, 0, y * 0.043],
                [-0.263, 0.044, 0.046, 0, y * 0.035],
                [0.011, 0.051],
                [0.118, 0.035],
              ],
              [i ? ci : d, i ? ci : d, d, l, l],
              7,
            ),
            A.oval(0, 0.041, 0.019, i ? 0.059 : 0.049, 0.042, i ? 0.077 : 0.061, i ? ci : Be.ink, 8, 4),
            { s: P, front: y, thigh: I.mesh(r, e), shin: E.mesh(r, e), paw: A.mesh(r, e) }
          );
        }),
      ),
      M = new Is(),
      S = new w();
    function T(P, y, I) {
      M.update(r, P, y, I, !0);
      let { cycle: E, stride: A, bank: _ } = M,
        $ = M.pace,
        k = tt((A - 0.84) / 0.78) * $,
        J = E * st,
        F = i || a ? 0 : tt((Math.sin(P * 0.971 + n * 1.75) + 0.17) / 0.78) * (1 - $),
        j = Math.sin(2.2 * P + n * 2),
        Z = $ * Math.sin(J * 2 - 0.71);
      ((s.position.y = 0.55 + 0.006 * j + 0.037 * Z - 0.021 * $ - 0.026 * F),
        s.rotation.set(
          0.034 * Z + 0.107 * F,
          0.057 * $ * Math.sin(J),
          -0.136 * _ + 0.023 * Math.sin(J) * $,
        ),
        o.position.set(0, 0.064 - 0.149 * F, 0.348 + 0.13 * F));
      let X = i ? 0.11 : 0.159;
      o.rotation.set(
        he(X + 0.054 * j, 1.52 + 0.035 * Math.sin(6 * P), F) + 0.097 * Z,
        0.31 * _ + 0.319 * Math.sin(P * 1.15 + n * 3) * (1 - 0.85 * $),
        0.059 * j,
      );
      for (let O = 0; O < 2; O++) {
        let q = Math.max(0, Math.cos(P * 2.13 + O * 0.31 + n * 7)) ** 21;
        ((u[O].rotation.z = wl[O] * (0.133 * Z + (i ? 0.13 : 0.38) * q)),
          (u[O].rotation.x = 0.083 * $ * Math.sin(J * 2 - 1.25) + 0.119 * q));
      }
      ((b.rotation.y = Math.cos(P * (i ? 11 : 4.1) + n) * (i ? 0.81 : 0.145)),
        (b.rotation.x = i ? 0.107 + 0.174 * Z : 0.09 * j));
      for (let { s: O, front: q, thigh: oe, shin: Pe, paw: je } of v) {
        let We = O * (i ? 0.106 : 0.139),
          ze = q * (i ? 0.257 : 0.272);
        S.set(We, -0.078, ze).applyQuaternion(s.quaternion).add(s.position);
        let N = S.toArray(),
          K = E + (O > 0 ? 0.5 : 0) + (q === 1 ? 0.23 + 0.27 * k : 0),
          de = Cl(K, 0.488 - 0.278 * k, A),
          Ee = [
            We,
            0.047 + $ * de.lift * (0.144 + k * 0.039),
            ze + 0.32 * Math.tanh(de.z / 0.32) * $ + 0.014 * O,
          ],
          ue = Wo(N, Ee, [O * 0.18, 0, -q], 0.218, 0.234);
        (Ma(oe, N, ue),
          Ma(Pe, ue, Ee),
          je.position.set(Ee[0], Ee[1] - 0.047, Ee[2]),
          (je.rotation.x = 0.37 * $ * de.lift));
      }
    }
    return (T(0, 0, 0), { root: r, pose: T });
  }
  function $r(t, e, i = !0, n = !1, a = on, r = !1) {
    let s = Hi(t),
      o = Hi(s, 0, 0.84),
      d = e.mat.actor ?? e.mat.stone,
      c = i && !r,
      { head: l, blink: h } = eg(o, d, i, n || !r),
      f = i ? ng(l, d) : null,
      m = i ? sg(s, d) : null;
    ig(o, d, i, a);
    let g = Oo.map((P) => rg(s, d, P, i)),
      b = [],
      p = c ? ag(s, d) : null,
      u = new Re();
    c && tg(u);
    let v = c ? u.mesh(s, d) : null,
      M = new Is(),
      S = new w();
    function T(P, y, I, E) {
      M.update(s, P, y, I, !1, E);
      let { cycle: A, bank: _, stride: $ } = M,
        k = E?.flight ?? 0,
        J = E?.compression ?? 0,
        F = E?.slope,
        j = tt(($ - 1.49) / 1.86),
        Z = M.pace * (1 - 0.72 * k),
        X = 0.551 - 0.243 * tt(($ - 1.36) / 1.05) - 0.085 * j,
        O = (A - X * 0.5) * st,
        q = Math.sin(O) * Z,
        oe = (0.5 - 0.5 * Math.cos(2 * O)) * Z,
        Pe = Math.sin(1.94 * P),
        je = o.position,
        We = -0.032 * Math.cos(O) * Z;
      (je.set(We, 0.849 + 0.005 * Pe - 0.047 * Z - 0.061 * J + 0.041 * oe - 0.028 * k, 0),
        o.rotation.set(
          0.041 + 0.126 * Z + 0.061 * j + 0.063 * J - 0.053 * k,
          -0.195 * q - 0.032 * _,
          -0.062 * _ + We * 0.83 + 0.009 * Pe,
          'YXZ',
        ),
        l.rotation.set(
          -o.rotation.x * 0.81 + 0.034 * Math.cos(1.32 * P) + 0.017 - 0.023 * oe,
          -o.rotation.y * 0.8 + 0.27 * _ + 0.115 * Math.sin(0.48 * P) + (n ? -0.136 : 0),
          -0.56 * o.rotation.z + 0.021 * Math.cos(0.67 * P),
        ),
        h(P),
        f &&
          f.rotation.set(
            0.091 + 0.107 * Math.sin(3.6 * P) + 0.72 * Z + 0.31 * k + 0.13 * q,
            0.17 * Math.sin(3.11 * P) + 0.47 * _,
            0.082 * Math.cos(P * 2.33) - 0.117 * q,
          ));
      let ze = 0.103 + 0.097 * Z + 0.054 * j + 0.127 * k + 0.051 * J;
      for (let N = 0; N < 2; N++) {
        let K = Oo[N],
          de = g[N],
          Ee = Cl(A + 0.5 * N, X, $),
          ue = Ee.lift * Z,
          Ye = he(0.047 * K * (1 - Z) + Ee.z * Z, N === 0 ? 0.286 : -0.342, k),
          pt = K * (0.117 - 0.032 * Z) + _ * 0.036,
          U = (F?.(pt, Ye) ?? 0) * (1 - k),
          ct = Z * Math.sin(Ee.swing * st) * 0.48 + k * (N === 0 ? -0.04 : 0.76),
          we = Math.max(0, Math.sin(ct)) * 0.136 + Math.max(0, -Math.sin(ct)) * 0.063,
          be = [pt, 0.087 + U + ue * (0.101 + 0.134 * j) + k * (N === 0 ? 0.189 : 0.106) + we, Ye],
          pe = [je.x + 0.101 * K, je.y, 0.044 * K * q],
          Ke = Wo(pe, be, [K * 0.126, 0, 1], 0.41, 0.405);
        if (((b[N] = { hip: pe, knee: Ke, ankle: be }), de.thigh))
          (Ma(de.thigh, pe, Ke), Ma(de.shin, Ke, be));
        else {
          let lt = je.y - 0.665 + ze,
            R = Math.min(1, Math.max(0, (lt + 0.034 - be[1]) / Math.max(0.001, Ke[1] - be[1]))),
            x = he(be[2], Ke[2], R),
            V = [he(be[0], Ke[0], R), he(be[1], Ke[1], R), Math.tanh(x / 0.443) * 0.435];
          ((de.shin.visible = V[1] > be[1] + 0.016), de.shin.visible && Ma(de.shin, V, be));
        }
        (de.foot.position.set(...be),
          de.foot.rotation.set(ct, K * (0.131 - 0.094 * Z), 0, 'YXZ'),
          S.set(0.202 * K, 0.437, 0.002)
            .applyQuaternion(o.quaternion)
            .add(je));
        let ve = S.toArray(),
          ye;
        if (N === 0 && p) {
          let lt = 0.064 + 0.27 * Z + 0.14 * q + 0.35 * k,
            R = 0.35 + 0.118 * q,
            x = (F?.(-0.397, R - 0.065) ?? 0) * (1 - k);
          ((ye = [
            -0.383 + We - 0.083 * k,
            1.091 + x + 0.006 * Pe + 0.069 * oe + 0.042 * Z + 0.127 * k,
            R,
          ]),
            p.position.set(...ye),
            p.rotation.set(lt, -0.71 + 0.13 * q, -0.093 - 0.089 * _, 'ZXY'));
        } else
          N === 1 && v
            ? ((ye = [
                0.446 + We + 0.061 * k,
                0.83 + oe * 0.042 + 0.104 * k + 0.035 * j - 0.023 * J + 0.004 * Pe,
                0.089 - 0.181 * q - 0.063 * Z,
              ]),
              v.position.set(...ye),
              v.rotation.set(
                0.105 + 0.237 * Z * Math.sin(O - 0.91) - k * 0.27,
                0.043 * Math.cos(P) + 0.083 * q,
                0.129 + 0.091 * _ + 0.077 * q,
              ))
            : (ye = [
                K * (0.269 + 0.049 * Z + 0.066 * k) + We,
                0.821 + 0.037 * oe + 0.096 * j + 0.185 * k + 0.008 * Pe,
                0.097 - 0.264 * K * q + 0.098 * j - 0.072 * K * k,
              ]);
        let vt = Wo(ve, ye, [0.48 * K, -0.54, -1], 0.286, 0.285);
        (Ma(de.upper, ve, vt),
          Ma(de.lower, vt, ye),
          de.palm.position.set(...ye),
          (de.palm.rotation.y = -0.4 * K));
      }
      m?.(je, b, 0.018 * Math.sin(O - 0.94) * Z + 0.011 * _, 0.038 * q + 0.044 * _, ze);
    }
    return (T(0, 0, 0), { root: s, pose: T });
  }
  var Sn = (t, e) => Math.hypot(t.x - e.x, t.z - e.z),
    og = (t, e) => Math.atan2(Math.sin(e - t), Math.cos(e - t)),
    Oi = (t, e) => 1 - Math.exp(-t * e),
    Ka = (t, e, i) => t + og(t, e) * i,
    a3 = (t, e, i = 0) => Math.abs(t - Pt(e)) < 2.55 + i && (!Co(t, e) || Math.abs(e - xt) > 1.13 - i);
  function dg(t, e, i = 0.29) {
    let n = (t.x - e.x) / (e.rx + i),
      a = (t.z - e.z) / (e.rz + i);
    return e.box ? Math.abs(n) < 1 && Math.abs(a) < 1 : n * n + a * a < 1;
  }
  var _s = (t, e, i = 0.29) => a3(t.x, t.z, Math.max(0, i - 0.29)) || e.some((n) => dg(t, n, i));
  function kr(t, e, i = 0.29) {
    let n = { x: t.x, z: t.z };
    for (let a = 0; a < 256; a++) {
      if (!_s(n, e, i)) return n;
      let r = 0.51 * Math.sqrt(a + 1),
        s = a * 2.399963229728653;
      ((n.x = t.x + r * Math.sin(s)), (n.z = t.z + r * Math.cos(s)));
    }
    return { x: Pt(xt), z: xt };
  }
  function cg(t, e, i, n, a, r, s, o) {
    for (let d = 0.38; d < o; d += 0.227) {
      let c = { x: i.x + a * d, z: i.z + s * d },
        l = n + r * d;
      if (l < t.walkY(c.x, c.z) + 0.25 || e.some((h) => h.y + 0.21 > l && dg(c, h, 0.19)))
        return Math.max(0.345, d - 0.31);
    }
    return o;
  }
  var w0 = [1.15, 2.15, 3.15],
    Vl = class {
      points = [];
      clear() {
        this.points.length = 0;
      }
      record({ x: e, z: i }) {
        let n = this.points,
          a = n[0],
          r = a ? a.distance + Math.hypot(e - a.x, i - a.z) : 0;
        if (a && r === a.distance) return;
        let s = { x: e, z: i, distance: r };
        n.length > 1 && r - n[1].distance < 0.04 ? (n[0] = s) : n.unshift(s);
        let o = r - w0[w0.length - 1];
        for (; n.length > 2 && n[n.length - 2].distance <= o;) n.pop();
      }
      follow(e, i, n) {
        let a = this.points;
        if (!a.length || n <= 0) return 0;
        let r = a[0].distance - w0[e],
          s = 0;
        for (; s + 1 < a.length && a[s + 1].distance > r;) s++;
        let o = a[s],
          d = a[s + 1] ?? o,
          c = o === d ? 0 : (o.distance - r) / (o.distance - d.distance),
          l = he(o.x, d.x, c) - i.x,
          h = he(o.z, d.z, c) - i.z,
          f = Math.hypot(l, h);
        if (f < 1e-8) return 0;
        let m = Math.min(f, n * 7.9);
        return ((i.x += l * (m / f)), (i.z += h * (m / f)), m);
      }
    },
    Jl = class {
      x = 0;
      z = 0;
      y = 0;
      yaw = pi;
      vx = 0;
      vz = 0;
      distance = 0;
      pace = 0;
      cycle = 0;
      contacts = 0;
      stepLength = Hl(0);
      landed = 1;
      footing(e) {
        let i = Math.sin(this.yaw),
          n = Math.cos(this.yaw),
          a = this.y - this.air,
          r = (s, o) => Ce(e.walkY(this.x + n * s + i * o, this.z + n * o - i * s) - a, -0.134, 0.134);
        return {
          cycle: this.cycle,
          stepLength: this.stepLength,
          flight: tt(this.air / 0.54),
          compression: Math.sin(Math.PI * Ce(this.landed / 0.19)),
          slope: r,
        };
      }
      target = null;
      hops = [];
      stop() {
        ((this.target = null), (this.hops = []), (this.stuck = 0));
      }
      go(e, i) {
        ((this.hops = r3(this, e, i)), (this.target = this.hops.shift() ?? null), (this.stuck = 0));
      }
      stuck = 0;
      ay = 0;
      air = 0;
      ready = !0;
      get grounded() {
        return this.ready;
      }
      jump() {
        this.ready && ((this.ay = 4.48), (this.ready = !1));
      }
      teleport(e, i, n) {
        let a = kr(e, n, 0.426);
        ((this.x = a.x),
          (this.z = a.z),
          (this.y = i.walkY(this.x, this.z)),
          (this.vx = this.vz = this.air = this.ay = this.pace = 0),
          (this.ready = !0),
          (this.landed = 1),
          this.stop());
      }
      step(e, i, n, a, r, s) {
        if (!(e > 0)) return;
        let o = Math.max(1, Math.ceil(e * 90));
        for (let d = 0; d < o; d++) this.move(e / o, i, n, a, r, s);
      }
      move(e, i, n, a, r, s) {
        let o = a ? 6.69 : 3.77;
        this.target &&
          ((i = this.target.x - this.x),
          (n = this.target.z - this.z),
          i * i + n * n < (this.hops.length ? 0.073 : 0.18) &&
            ((this.target = this.hops.shift() ?? null), (i = n = 0)));
        let d = Math.max(1, Math.hypot(i, n)),
          c = Oi(this.ready ? 12.5 : 5.4, e);
        ((this.vx = he(this.vx, (i * o) / d, c)), (this.vz = he(this.vz, (n * o) / d, c)));
        let l = this.x,
          h = this.z;
        ((this.x = Ce(this.x + this.vx * e, -39, 48)),
          _s(this, s) && (this.x = l),
          (this.z = Ce(this.z + this.vz * e, -34, 30)),
          _s(this, s) && (this.z = h));
        let f = Math.hypot(this.x - l, this.z - h);
        if (f > 5e-5) {
          let g = Math.atan2(this.x - l, this.z - h);
          this.yaw += Ce(og(this.yaw, g) * Oi(15, e), -13 * e, 13 * e);
        }
        ((this.stuck = this.target && f < 6e-4 ? this.stuck + e : 0),
          this.stuck > 0.31 && this.stop(),
          (this.landed += e),
          (this.ay -= 13.62 * e),
          (this.air += this.ay * e),
          this.air <= 0 &&
            (this.ready || ((this.landed = 0), this.contacts++),
            (this.air = this.ay = 0),
            (this.ready = !0)),
          (this.stepLength = he(this.stepLength, Hl(f / e), Oi(17, e))));
        let m = this.cycle;
        ((this.cycle += (f / this.stepLength) * (this.ready ? 1 : 0.36)),
          this.ready &&
            this.landed > 0.09 &&
            Math.floor(m * 2) < Math.floor(this.cycle * 2) &&
            this.contacts++,
          (this.distance += f),
          (this.pace = he(this.pace, Ce((f / e) * 0.274), Oi(16, e))),
          (this.y = r.walkY(this.x, this.z) + this.air));
      }
    };
  function Fl(t, e, i) {
    let n = Math.max(1, Math.ceil(Sn(t, e) / 0.21));
    for (let a = 1; a <= n; a++)
      if (_s({ x: he(t.x, e.x, a / n), z: he(t.z, e.z, a / n) }, i, 0.52)) return !1;
    return !0;
  }
  function r3(t, e, i) {
    let n = kr({ x: Ce(e.x, -38.8, 47.8), z: Ce(e.z, -33.8, 29.8) }, i, 0.49);
    if (Fl(t, n, i)) return [n];
    let a = 117,
      r = 86,
      s = a * r,
      o = 0.75,
      d = (v) => ({ x: -39 + (v % a) * o, z: -34 + ((v / a) | 0) * o }),
      c = (v) => Math.round((v.x + 39) / o) + a * Math.round((v.z + 34) / o),
      l = new Int32Array(s),
      h = new Int32Array(s).fill(-1),
      f = 0,
      m = 0,
      g = c(t),
      b = Sn(t, n);
    for (l[m++] = g, h[g] = g; f < m; f++) {
      let v = l[f],
        M = d(v),
        S = Sn(M, n);
      if ((S < b && ((b = S), (g = v)), S < 1.14 && Fl(M, n, i))) {
        g = v;
        break;
      }
      for (let T of [1, -1, a, -a, a + 1, a - 1, -a + 1, -a - 1]) {
        let P = v + T;
        if (P < 0 || P >= s || h[P] !== -1 || Math.abs((P % a) - (v % a)) > 1) continue;
        let y = d(P);
        if (_s(y, i, 0.52)) {
          h[P] = -2;
          continue;
        }
        (Math.abs(T) !== a &&
          Math.abs(T) !== 1 &&
          _s({ x: (M.x + y.x) * 0.5, z: (M.z + y.z) * 0.5 }, i, 0.51)) ||
          ((h[P] = v), (l[m++] = P));
      }
    }
    let p = Fl(d(g), n, i) ? [n] : [];
    for (let v = g; v !== h[v]; v = h[v]) p.push(d(v));
    let u = [];
    for (let v = p.length - 1; v >= 0;) {
      let M = 0;
      for (; M < v && !Fl(u.at(-1) ?? t, p[M], i);) M++;
      (u.push(p[M]), (v = M - 1));
    }
    return u;
  }
  var jl = class {
      plots = new Map();
      l;
      ink;
      eyes;
      s;
      smoke;
      temp = new Kt();
      gain = new Map();
      ring;
      sheds = [];
      constructor(e, i, n) {
        ((this.l = i.l), (this.eyes = i), (this.ink = e), (this.s = n), q1(e, this.l, n));
        let a = new Re();
        (a.oval(0, 0, 0, 0.342, 0.331, 0.342, 14539748, 9, 5, 0.084),
          (this.smoke = new ha(a.geometry(), e.mat.smoke, 112)),
          (this.smoke.frustumCulled = !1),
          e.actors.add(this.smoke));
        let r = new Re();
        (r.join(r.ring(0, 0.965, 0.965, 0, 0, 0, 48), r.ring(0.012, 1, 1, 0, 0, 0, 48), 16767329),
          (this.ring = r.mesh(e.actors, e.mat.flat)),
          (this.ring.visible = !1),
          this.reconcile());
      }
      burst(e) {
        this.gain.set(e, 1);
      }
      reconcile() {
        let { ink: e, s: i, plots: n, l: a } = this,
          r = !1,
          s = nt(i);
        for (let [o, d] of s.entries()) {
          let c = n.get(o),
            l = Ci(i, o),
            h = d?.kind === 'garden' ? Xn(i, o) : void 0,
            f = d
              ? [
                  l.x,
                  l.y,
                  d.kind,
                  d.level,
                  d.kind === 'home' || d.kind === 'hut' ? i.theme : 0,
                  !!d.build,
                  h?.seed,
                  Math.floor((h?.age ?? 0) * 5),
                ].join('/')
              : '';
          if (
            f === (c?.stamp ?? '') ||
            (c && (c.body.removeFromParent(), c.body.geometry.dispose(), n.delete(o)), (r = !0), !d)
          )
            continue;
          let m = wo(i);
          m.rand = _t(1876 + o * 1669 + i.region * 733);
          let { b: g, high: b, rx: p, rz: u, box: v } = Bl(m, d, h);
          if (i.theme && (d.kind === 'home' || d.kind === 'hut')) {
            let $ = parseInt(Ir[i.theme].slice(1), 16);
            (g.rod([1.932, 0, 1.318], [1.932, 4.01, 1.318], 0.046, 0.031, Be.bark),
              g.oval(1.932, 4.01 + 0.084, 1.318, 0.092, 0.092, 0.092, Be.gold, 6, 3));
            let k = (J, F) => [
              1.932 + J,
              4.01 - F - 0.09 - J * 0.127,
              1.318 + 0.118 * Math.sin(J * 5.2),
            ];
            for (let J = 0; J < 6; J++) {
              let F = J / 5;
              (g.quad(k(F, 0), k(F + 0.2, 0), k(F + 0.2, 0.784), k(F, 0.784), $),
                g.line([k(F, 0.71), k(F + 0.2, 0.71)], 0.02, Be.gold, 4));
            }
            g.line(
              [k(0.19, 0.34), k(0.57, 0.073), k(0.932, 0.34), k(0.57, 0.64), k(0.19, 0.34)],
              0.029,
              Be.gold,
              5,
            );
          }
          let M = Mn(l),
            S = vn(l),
            T = a.y(M, S),
            P = kl.includes(d.kind) ? -0.183 + 0.301 * m.rand() : 0,
            y = g.mesh(e.props, e.mat.stone, M, T, S, P),
            I = p
              ? { x: M, y: T + b, z: d.kind === 'pen' ? S - 0.76 : S, rx: p, rz: u, i: o, box: v }
              : void 0;
          ((y.userData.plot = o),
            n.set(o, { x: M, y: T, z: S, k: d.kind, i: o, h: b, body: y, hit: I, stamp: f }));
        }
        if (r) {
          let o = e.ground;
          o.resetPlots();
          for (let { x: l, z: h, k: f, body: m } of n.values())
            if (kl.includes(f)) {
              let g = m.rotation.y;
              (o.pool(l, h, 3.57, 3.29, 1, 0.78),
                o.pool(l + Math.sin(g) * 2, h + Math.cos(g) * 2, 1.77, 1.94, 0.41, 0.91, 0, 0.48));
              for (let b of [-1, 1])
                o.pool(
                  l + b * 1.827 * Math.cos(g),
                  h - b * 1.827 * Math.sin(g),
                  1.414,
                  1.95,
                  0.38,
                  0,
                  0,
                  0.51,
                );
            } else
              f === 'spring' || f === 'fire'
                ? (o.pool(l, h, 2.65, 2.61, 0.86, 1),
                  f === 'fire' && o.pool(l, h, 3.38, 3.38, 0.49, 0, 1))
                : o.pool(l, h, 2.93, 2.49, 0.78, f === 'pen' ? 0.98 : 0);
          ((o.map.needsUpdate = !0),
            e.shade(),
            (this.eyes.hits = a.hits.concat([...n.values()].flatMap((l) => (l.hit ? [l.hit] : [])))),
            (this.sheds = [...n.values()].filter(
              (l) => l.k === 'home' || l.k === 'hut' || l.k === 'dairy' || l.k === 'fire',
            )));
          let d = this.eyes.person,
            c = kr(d, this.eyes.hits);
          (c.x !== d.x || c.z !== d.z) && d.teleport(c, this.l, this.eyes.hits);
        }
        return r;
      }
      update(e, i, n, a) {
        let r = nt(this.s);
        this.ring.visible = !1;
        for (let o of this.plots.values()) {
          let d = r[o.i];
          if (!d) continue;
          let c = d.wait > 0 && Dt(d.kind) && d.kind !== 'pasture',
            l = d.build ? 0.38 : c ? 0.743 : 1,
            h = this.gain.get(o.i),
            f = a || !h ? 0 : Math.sin(h * Math.PI) * 0.14;
          (h && (h > i * 2.47 ? this.gain.set(o.i, h - i * 2.47) : this.gain.delete(o.i)),
            (o.body.scale.y = he(o.body.scale.y, l + f, Oi(12, i))),
            n === o.i &&
              (this.ring.position.set(o.x, o.y + 0.159, o.z),
              this.ring.scale.set(o.k === 'pasture' ? 3.21 : 2.86, 1, o.k === 'pasture' ? 3.21 : 2.5),
              (this.ring.visible = !0)));
        }
        let s = 0;
        for (let o of this.sheds) {
          if (r[o.i]?.build || s > 104) continue;
          let d = o.k === 'fire',
            c = o.body.localToWorld(new w(d ? 0 : 0.826, d ? 1.49 : o.h + 0.31, d ? 0 : -0.722));
          for (let l = 0; l < 7; l++) {
            let h = (e * 0.292 + l / 7 + o.i * 0.636) % 1,
              f = (0.522 + 0.91 * h) * Math.sin(Math.PI * h) ** 0.564;
            (this.temp.position.set(
              c.x + h * h * (this.s.climate === 'wind' ? 2.8 : 1.09) + Math.sin(h * 8 + o.i) * 0.092,
              c.y + h * 2.54,
              c.z + Math.sin(e * 0.63 + h * 7) * 0.099,
            ),
              this.temp.scale.setScalar(f),
              (this.temp.rotation.y = e * 0.613 + h),
              this.temp.updateMatrix(),
              this.smoke.setMatrixAt(s++, this.temp.matrix));
          }
        }
        ((this.smoke.count = s), (this.smoke.instanceMatrix.needsUpdate = !0));
      }
    },
    Xl = class {
      ink;
      eyes;
      s;
      guide;
      hand;
      dog;
      herd = [];
      folks = [];
      relatives = new Map();
      shadows;
      marker = new Kt();
      n = 0;
      constructor(e, i, n) {
        ((this.ink = e),
          (this.eyes = i),
          (this.s = n),
          (this.guide = $r(e.castMembers, e)),
          (this.hand = $r(e.castMembers, e, !1)),
          (this.dog = Ya(e.castMembers, e.mat.actor, !0, 0)));
        let a = new Re();
        (a.oval(0, 0, 0, 0.421, 0.017, 0.558, i.l.winter ? 10400204 : 4351812, 14, 2),
          (this.shadows = new ha(a.geometry(), e.mat.contact, 63)),
          (this.shadows.frustumCulled = !1),
          e.actors.add(this.shadows));
      }
      shadow(e, i) {
        (this.marker.position.copy(e.position),
          (this.marker.position.y = this.eyes.l.walkY(e.position.x, e.position.z) + 0.022));
        let n = e.position.y - this.marker.position.y,
          a = Ce(1 - n * 1.37, 0.17, 1);
        (this.marker.scale.setScalar(i * (this.ink.software ? 0.63 : 1.014) * a),
          (this.marker.rotation.y = e.rotation.y),
          this.marker.updateMatrix(),
          this.shadows.setMatrixAt(this.n++, this.marker.matrix));
      }
      draw(e, i, n, a, r, s = !1) {
        let o = Mn(i),
          d = vn(i),
          c = e.root,
          l = Math.hypot(i.vx, i.vy);
        (c.position.set(o, this.eyes.l.y(o, d), d),
          c.scale.setScalar(r),
          l > 4 && (c.rotation.y = Ka(c.rotation.y, Math.atan2(i.vx, i.vy), Oi(10, a))),
          e.pose(n, i.walk * (s ? 0.191 : 0.314), Ce(l * 0.031)),
          this.shadow(c, r));
      }
      update(e, i, n = e) {
        let { guide: a, hand: r, dog: s, eyes: o, herd: d, s: c, ink: l } = this;
        this.n = 0;
        for (let p = d.length; p < c.sheep.length; p++) d.push(Ya(l.castMembers, l.mat.actor, !1, p));
        for (; d.length > c.sheep.length;) {
          let p = d.pop();
          (p.root.removeFromParent(), wn(p.root));
        }
        let h = o.walking ? 1 : 1 + 0.47 * Ce((o.scale - 14) / 42);
        for (let [p, u] of d.entries()) {
          let v = c.breeding[p]?.born;
          this.draw(
            u,
            c.sheep[p],
            e + p * 0.683,
            i,
            h * (v === c.year && c.year > 1876 ? 0.718 : 1 + ((p % 5) - 2) * 0.043),
          );
        }
        if (
          (this.draw(s, c.dog, e, i, h),
          this.draw(r, c.hand, e, i, h * 0.938, !0),
          (a.root.visible = !o.walking || o.scale > 1.075),
          o.walking)
        ) {
          let p = o.person;
          (a.root.position.set(p.x, p.y, p.z),
            (a.root.rotation.y = p.yaw),
            a.root.scale.setScalar(1),
            a.pose(n, p.distance * 3.167, p.pace, p.footing(o.l)),
            this.shadow(a.root, 0.94));
        } else this.draw(a, c.guide, e, i, h, !0);
        let f = c.kin
            .filter(
              (p) =>
                p.id !== c.leader &&
                p.id !== c.trip?.member &&
                p.partner !== c.leader &&
                ft(c, p) > 3 &&
                ft(c, p) < 68,
            )
            .slice(0, 6),
          m = nt(c).findIndex((p) => p?.kind === (c.season === 1 ? 'hut' : 'home')),
          g = Ci(c, m >= 0 ? m : 8);
        for (let [p, u] of this.relatives) {
          let v = f.find((M) => M.id === p);
          (!v || u.job !== v.job) &&
            (wn(u.model.root), u.model.root.removeFromParent(), this.relatives.delete(p));
        }
        for (let p of f) {
          let u = this.relatives.get(p.id);
          u ||
            ((u = {
              model: $r(l.castMembers, l, p.id % 2 === 0, !1, parseInt(Ir[p.job + 1].slice(1), 16), !0),
              job: p.job,
            }),
            this.relatives.set(p.id, u));
          let v = u.model.root,
            M = e * 0.46 + p.id * 1.73,
            S = 4.35 + (p.id % 4) * 0.679,
            T = Mn(g) + S * Math.cos(M),
            P = vn(g) + 5.15 + Math.sin(M * 1.3) * 1.67,
            y = (ft(c, p) < 14 ? 0.64 : 0.906) * h;
          (v.position.set(T, o.l.y(T, P), P),
            (v.rotation.y = Math.atan2(-Math.sin(M) * S, Math.cos(M * 1.3) * 2.17)),
            v.scale.setScalar(y),
            u.model.pose(e + p.id, e * 6.31, Ce(0.38 + 0.42 * Math.abs(Math.sin(M)))),
            this.shadow(v, y));
        }
        let b = Math.min(8, c.families * 2);
        for (let p = b; p < this.folks.length; p++) this.folks[p].root.visible = !1;
        if (b > 0) {
          let p = nt(c),
            u = p.flatMap((M, S) =>
              M && !M.build && (M.kind === 'home' || M.kind === 'hut') ? [S] : [],
            ),
            v = p.flatMap((M, S) =>
              M &&
              !M.build &&
              ['quarry', 'forest', 'garden', 'dairy', 'sawmill', 'haystack'].includes(M.kind)
                ? [S]
                : [],
            );
          for (let M = this.folks.length; M < b; M++) this.folks.push($r(l.castMembers, l, M % 2 === 0));
          for (let [M, S] of this.folks.entries()) {
            if (((S.root.visible = !!(u.length && v.length && M < b)), !S.root.visible)) continue;
            let T = Ci(c, u[(1 + Math.floor(M / 2)) % u.length]),
              P = Ci(c, v[(M + c.year) % v.length]),
              y = ((e * 53) / (Math.hypot(P.x - T.x, P.y - T.y) + 100) + M * 0.27) % 2,
              I = Ce((1 - Math.abs(1 - y)) * 1.32 - 0.14),
              E = he(Mn(T), Mn(P), I) + Math.sin(M) * 1.53,
              A = he(vn(T), vn(P), I) + 1.87 + 1.1 * Math.sin(I * Math.PI + M);
            S.root.position.set(E, o.l.y(E, A), A);
            let _ = Math.atan2(P.x - T.x, P.y - T.y) + (y > 1 ? Math.PI : 0);
            ((S.root.rotation.y = Ka(S.root.rotation.y, _, Oi(9, i))),
              S.root.scale.setScalar(h * 0.83),
              S.pose(e + M, e * 10, +(I > 0 && I < 1)),
              this.shadow(S.root, h * 0.83));
          }
        }
        ((this.shadows.count = this.n), (this.shadows.instanceMatrix.needsUpdate = !0));
      }
    };
  function Ql(t, e = !1) {
    let i = Hi(t.actors),
      n = [],
      a = _t(256);
    for (let r = 0; r < 7; r++) {
      let s = Hi(i, -r * 0.967, Math.sin(r * 1.6) * 0.412, a() * 3.23);
      for (let o of [-1, 1]) {
        let d = new Re();
        (d.tri([0, 0, 0.108], [o * 0.204, 0.073, 0.04], [0, 0.014, -0.145], Be.ink),
          d.tri([o * 0.204, 0.073, 0.04], [0, 0.014, -0.145], [o * 0.436, 0.045, -0.128], Be.ink),
          n.push(d.mesh(s, t.mat.stone)));
      }
    }
    return (r) => {
      (i.position.set(
        e ? Math.sin(r * 0.085 + 0.22) * 11 + 3.4 : Math.cos(r * 0.093) * 28,
        e ? 4.15 : 11.2 + Math.cos(r * 0.17) * 2.45,
        e ? -21 : -20 + Math.sin(r * 0.093) * 18,
      ),
        (i.rotation.y = e ? 0.15 : -r * 0.093));
      for (let [s, o] of n.entries())
        o.rotation.z = Math.sin(r * 5.816 + Math.floor(s / 2) * 2.01) * 0.576 * (s % 2 ? 1 : -1);
    };
  }
  var Nl = class {
    cloud;
    drop = new Kt();
    points = [];
    constructor(e) {
      let i = new Re(),
        n = _t(2227);
      (i.oval(0, 0, 0, 1, 1, 1, 16776425, 4, 2),
        (this.cloud = new ha(i.geometry(), e.mat.flat, 620)),
        (this.cloud.frustumCulled = !1),
        e.actors.add(this.cloud));
      for (let a = 0; a < 620; a++) this.points.push({ x: n(), y: n(), z: n(), k: n() });
    }
    update(e, i, n) {
      let a = n === 'rain',
        r = n === 'snow',
        s = r || a || n === 'clear' || n === 'hot' || n === 'wind';
      if (((this.cloud.visible = s), !s)) return;
      let o = r || a ? 620 : 97,
        d = e.walking,
        c = d ? 25 : 73;
      for (let l = 0; l < o; l++) {
        let h = this.points[l],
          f = (h.y + i * (r ? 0.088 : a ? 0.71 : 0.051)) % 1,
          m = (h.x - 0.5) * c + e.focus.x + Math.sin(i * 0.794 + h.z * st) * 1.67,
          g = (h.z - 0.5) * c + e.focus.z,
          b = a || r ? (1 - f) * (d ? 12 : 21) : e.l.y(m, g) + 0.4 + f * 3.84,
          p = (0.015 + 0.021 * h.k) * (d ? 0.681 : 1.49);
        (this.drop.position.set(m, b, g),
          this.drop.scale.set(p * (a ? 0.43 : 1), a ? 0.193 : p, p),
          (this.drop.rotation.z = a ? 0.18 : 0),
          this.drop.updateMatrix(),
          this.cloud.setMatrixAt(l, this.drop.matrix));
      }
      ((this.cloud.count = o), (this.cloud.instanceMatrix.needsUpdate = !0));
    }
  };
  function lg() {
    let i = (l, h) => (l & 255) + (h & 255) * 256,
      n = _t(187609),
      a = new Float32Array(256 * 256),
      r = new Float32Array(256 * 256);
    for (let l = 4; l <= 256; l *= 2) {
      let h = Float32Array.from({ length: l * l }, () => n() - 0.5),
        f = 256 / l,
        m = 0.6 * (4 / l) ** 0.41;
      for (let g = 0; g < 256; g++) {
        let b = Math.floor(g / f),
          p = b * l,
          u = ((b + 1) % l) * l,
          v = tt(g / f - b);
        for (let M = 0; M < 256; M++) {
          let S = Math.floor(M / f),
            T = (S + 1) % l,
            P = tt(M / f - S);
          a[i(M, g)] += m * he(he(h[p + S], h[p + T], P), he(h[u + S], h[u + T], P), v);
        }
      }
    }
    for (let l = 0; l < 3650; l++) {
      let h = n() * 256,
        f = n() * 256,
        m = 1 + n() ** 2 * 7,
        g = a[i(h, f)] * 2 + (n() - 0.62) * 1.5,
        b = n() - 0.5;
      for (let p = -Math.floor(m); p <= m; p++) {
        let u = b * (1 - (p / m) ** 2),
          v = f + p * g,
          M = v - Math.floor(v);
        ((r[i(h + p, Math.floor(v))] += u * (1 - M)), (r[i(h + p, Math.floor(v) + 1)] += u * M));
      }
    }
    let s = new Uint8Array(256 * 256 * 4),
      o = (l, h) => a[i(l, h)] + 0.19 * r[i(l, h)],
      d = (l) => Math.round(255 * Ce(0.5 + l));
    for (let l = 0; l < 256; l++)
      for (let h = 0; h < 256; h++) {
        let f = i(h, l);
        ((s[4 * f] = d(a[f])),
          (s[4 * f + 1] = d((o(h - 1, l) - o(h + 1, l)) * 2.2)),
          (s[4 * f + 2] = d((o(h, l - 1) - o(h, l + 1)) * 2.2)),
          (s[4 * f + 3] = d(r[f])));
      }
    let c = new la(s, 256, 256);
    return (
      (c.wrapS = c.wrapT = Ca),
      (c.minFilter = an),
      (c.magFilter = ii),
      (c.generateMipmaps = !0),
      (c.needsUpdate = !0),
      c
    );
  }
  var zl = 176,
    Zl = class {
      size = 768;
      pixels = new Uint8Array(this.size * this.size * 4);
      valley = this.pixels.slice();
      map = new la(this.pixels, this.size, this.size);
      constructor() {
        this.map.magFilter = this.map.minFilter = ii;
      }
      clear() {
        this.pixels.fill(0);
      }
      saveValley() {
        (this.valley.set(this.pixels), (this.map.needsUpdate = !0));
      }
      resetPlots() {
        this.pixels.set(this.valley);
      }
      shadeAt(e, i) {
        let n = this.size,
          a = Math.floor(n * (e / zl + 0.5)),
          r = Math.floor(n * (i / zl + 0.5));
        return a < 0 || r < 0 || a >= n || r >= n ? 0 : this.pixels[(r * n + a) * 4] / 255;
      }
      pool(e, i, n, a, r, s = 0, o = 0, d = 0) {
        let c = this.size,
          l = c / zl,
          h = e * l + c * 0.5 - 0.5,
          f = i * l + c * 0.5 - 0.5,
          m = n * l,
          g = a * l;
        for (let b = Math.max(0, Math.ceil(f - g)); b <= Math.min(c - 1, f + g); b++) {
          let p = ((b - f) / g) ** 2;
          for (let u = Math.max(0, Math.ceil(h - m)); u <= Math.min(c - 1, h + m); u++) {
            let v = ((u - h) / m) ** 2 + p;
            if (v >= 1) continue;
            let M = 255 * (1 - v) ** 2,
              S = 4 * (b * c + u);
            ((this.pixels[S] = Math.max(this.pixels[S], M * r)),
              (this.pixels[S + 1] = Math.max(this.pixels[S + 1], M * s)),
              (this.pixels[S + 2] = Math.max(this.pixels[S + 2], M * o)),
              (this.pixels[S + 3] = Math.max(this.pixels[S + 3], M * d)));
          }
        }
      }
    },
    hg = `
uniform sampler2D wash;
vec4 groundWash(vec2 p){
  return texture2D(wash,p/${zl}.+.5);
}
`,
    ug = `
uniform sampler2D relief;
varying float surface;
varying vec3 objectPoint;
vec4 paint(vec2 uv){ return texture2D(relief,uv); }
bool isSurface(float f){return abs(surface-f)<.25;}
vec3 materialPaint(vec3 base, inout vec3 normal, out float roughness, out float metal, out float glow) {
  roughness=.78; metal=0.; glow=0.;
  vec3 p=objectPoint;
  vec3 a=abs(normal);
  vec2 uv=a.y>max(a.x,a.z) ? p.xz : (a.z>a.x ? p.xy : p.zy);
  float strength=.135;
  float contrast=.25;
  #ifdef ACTOR
    uv=vec2(p.x+p.z*.67,p.y-p.z*.47)*3.6;
    strength=.068;
    contrast=.091;
    roughness=.68;
    if(isSurface(${ie.fleece}.)){
      strength=.19; contrast=.18; roughness=.96;
    }
  #endif
  #if defined(STONE) || defined(WOODLAND)
    if (surface>${ie.plank - 0.5} && surface<${ie.crossbeam + 0.5}) {
      bool post=isSurface(${ie.post}.);
      bool crossbeam=isSurface(${ie.crossbeam}.);
      float u=post?p.y:(crossbeam?p.z:p.x);
      float v=post?p.x+p.z:p.y+(crossbeam?p.x:p.z);
      vec4 burl=paint(vec2(u*.22,v*.51));
      float grainV=v*1.87+burl.r*.097;
      uv=vec2(u*.19,grainV);
      vec4 streak=paint(uv);
      float line=sin(grainV*65.+streak.r*4.+burl.r*3.);
      float filterWidth=1.-smoothstep(.007,.054,fwidth(grainV));
      base*=.93+.18*burl.r-filterWidth*.16*smoothstep(.55,1.,line);
      roughness=.61+.18*burl.r;
      contrast=.43; strength=.21;
    } else if(isSurface(${ie.limestone}.)){
      uv*=.86; roughness=.91; contrast=.46; strength=.38;
      float seam=abs(paint(uv*.47).r-.52);
      base*=.96+.10*smoothstep(.003,.03,seam);
    } else if(isSurface(${ie.tile}.)){
      uv=vec2(p.y*.93,p.z*.86+p.x*.1);
      roughness=.66; contrast=.32; strength=.19;
    } else if(isSurface(${ie.iron}.)){
      metal=.68; roughness=.35; contrast=.45; strength=.18;
    } else if(isSurface(${ie.lamp}.)){
      glow=1.;roughness=.26;
    } else if(isSurface(${ie.embers}.)){
      glow=.78+.21*sin(11.*elapsed+p.x*10.+p.z*7.+sin(elapsed*4.3));
    } else if(isSurface(${ie.needles}.)){
      uv=vec2(p.x+p.z*.79,p.y+p.z*.18)*.53;
      strength=.31;contrast=.52;roughness=.94;
      base*=.90+.19*smoothstep(-.5,.75,normal.y);
    } else if(isSurface(${ie.karst}.)){
      uv=vec2(p.x+.57*p.z,p.y-.49*p.z)*.64;
      vec4 lichen=paint(uv);
      float ledge=smoothstep(.15,.89,normal.y);
      float seam=fract(p.y*3.6+p.x*.54+p.z*.42+lichen.r*.37);
      float ice=smoothstep(.69,.87,base.b);
      base*=.9+.139*smoothstep(.01,.18,seam);
      base=mix(base,base*vec3(.59,.87,.47),smoothstep(.54,.74,lichen.r)*ledge*(1.-ice));
      strength=.43;contrast=.51;roughness=.91;
    }
  #endif
  #ifdef EARTH
    uv=p.xz*.34;
    contrast=.31;strength=.162;roughness=.96;
  #endif
  #ifdef LEAF
    uv=p.xz*.93+p.y*.47;
    strength=.18;contrast=.29;
  #endif
  #ifdef MOUNTAIN
    uv=(p.xz+vec2(.43,-.37)*p.y)*.058;
    strength=.48;contrast=.5;
  #endif
  vec4 brush=paint(uv)-.5;
  float cut=brush.r+brush.a*.86;
  base*=1.+contrast*cut;
  roughness=clamp(roughness+.12*cut,.2,1.);
  // Perturb only the tangent plane. Keeping the derivatives in the local
  // surface frame prevents lighting from jumping at grazing angles.
  vec3 ridge=vec3(brush.g,brush.b*.45,brush.b);
  if(a.y<.61)ridge=vec3(brush.g,brush.b,brush.g*.83);
  normal=normalize(normal+strength*(ridge-normal*dot(normal,ridge)));
  return base;
}

// Cook-Torrance reflection with a GGX distribution and Schlick Fresnel.
// Pigments are display colours. Square them for the linear-light calculation.
vec3 sunlight(vec3 dye,vec3 n,vec3 eye,float rough,float metal,float lit) {
  vec3 halfWay=normalize(lightDir+eye);
  float nl=max(0.,dot(n,lightDir));
  float nv=max(.03,dot(n,eye));
  float nh=max(0.,dot(n,halfWay));
  float vh=max(.0,dot(eye,halfWay));
  float alpha=rough*rough;
  float a2=alpha*alpha;
  float denom=1.+nh*nh*(a2-1.);
  float D=a2/(3.14159265*denom*denom);
  float k=(rough+1.)*(rough+1.)*.125;
  float visibility=.25/(mix(nv,1.,k)*mix(nl,1.,k));
  vec3 albedo=dye*dye;
  vec3 f0=mix(vec3(.035),albedo,metal);
  vec3 fresnel=mix(f0,vec3(1.),pow(max(0.,1.-vh),5.));
  vec3 spec=D*visibility*fresnel*3.14159265;
  float sky=clamp(.5+.5*n.y,0.,1.);
  vec3 indirect=mix(vec3(.205,.135,.115),vec3(.35,.47,.625),sky);
  vec3 key=mix(vec3(1.31,1.075,.76),vec3(.78,.84,.99),cloud);
  float light=lit*(1.-cloud*.68);
  vec3 diffuse=albedo*(1.-.76*metal);
  vec3 color=diffuse*(indirect+key*light*nl)+key*light*min(spec,vec3(1.1))*nl;
  color+=mix(vec3(.007,.003,.002),vec3(.004,.013,.026),sky)*(1.-nl*light);
  vec3 reflected=reflect(-eye,n);
  color+=f0*(.05+.72*metal)*(.6+.4*reflected.y)*vec3(1.,1.08,1.26);
  float rim=pow(1.-min(nv,1.),2.45);
  color+=rim*(.025+light*smoothstep(-.23,.8,dot(n,sunDir))*.38)*vec3(1.,.79,.437);
  #ifdef ACTOR
    color+=albedo*vec3(.157,.095,.07)+rim*vec3(.043,.091,.14);
  #endif
  // A soft shoulder keeps the cream wool, foam and snow from clipping.
  color=max(color,vec3(.0001));
  vec3 high=max(color-.69,vec3(0.));
  return sqrt(min(color,vec3(.69))+.34*high/(high+.34));
}
`,
    fg = `
varying vec2 tex;
uniform mat4 orientation,unproject,lightSpace;
uniform highp sampler2DShadow shadowMap3D;
uniform sampler2D relief,sceneColor,sceneDepth;
uniform vec2 stepPixel;
uniform float elapsed,cloud,dusk;
uniform vec3 lightDir;
void main() {
  vec4 clip=vec4(tex*2.-1.,texture2D(sceneDepth,tex).r*2.-1.,1.);
  vec4 local=unproject*clip;
  vec3 ray=mat3(orientation)*(local.xyz/local.w);
  float d=length(ray);
  vec3 dir=ray/max(d,.001);
  vec3 end=cameraPosition+ray;
  float reach=min(d,11.);
  vec3 origin=(lightSpace*vec4(end,1.)).xyz*.5+.5;
  vec3 stride=(mat3(lightSpace)*dir)*(.5*reach);
  float shafts=0.;
  for(int j=0;j<12;j++) {
    float t=(float(j)+.5)/12.;
    vec3 uv=origin-stride*t;
    float bound=max(abs(uv.x-.5),abs(uv.y-.5));
    vec3 p=end-dir*t*reach;
    float low=1.-smoothstep(1.8,10.4,p.y);
    float lit=texture(shadowMap3D,uv);
    vec2 aperture=p.xz-lightDir.xz*(p.y/lightDir.y);
    float veil=texture2D(relief,aperture*vec2(.053,.027)+vec2(elapsed*.0034,0.)).r;
    shafts+=lit*low*smoothstep(.311,.728,veil)*(1.-smoothstep(.43,.50,bound));
  }
  shafts*=.08333333*(1.-.91*cloud)*(1.-dusk)*smoothstep(.6,7.,d);
  float glow=0.;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) {
    vec2 q=tex+vec2(float(x),float(y))*stepPixel*1.49;
    glow+=1.-texture2D(sceneColor,q).a;
  }
  gl_FragColor=vec4(glow/9.,shafts,0.,1.);
}
`;
  var pg = 0.76,
    mg = `
uniform sampler2D paper;
float grain(vec2 p){return texture2D(paper,p/256.0).r;}
float noise(vec2 p){
 vec2 uv=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
 return mix(mix(grain(uv),grain(uv+vec2(1.,0.)),f.x),mix(grain(uv+vec2(0.,1.)),grain(uv+1.),f.x),f.y);
}
`,
    s3 = `
attribute vec3 pigment;
attribute float finishId;
varying float surface;
varying vec3 objectPoint;
varying vec3 hue,world,softNormal;
#if defined(SMOKE) || defined(CONTACT)
 varying vec3 local;
#endif
varying vec4 sundial;
uniform mat4 lightSpace;
uniform float elapsed,breeze,planningRange;
void main() {
  vec4 p=vec4(position,1.);
  objectPoint=position;
  #ifdef STONE
    if (abs(finishId-${ie.embers}.)<.25) {
      float h=smoothstep(.3,1.72,p.y);
      float phase=p.x*8.1+p.z*6.4+elapsed*8.72;
      p.x+=h*(.181*sin(phase)+.13*sin(3.47*elapsed));
      p.y+=h*(.29*sin(phase*.69)+.095*sin(elapsed*19.51));
      p.z+=h*.11*cos(phase*.9);
    }
  #endif
  surface=finishId;
  #if defined(SMOKE) || defined(CONTACT)
    local=position;
  #endif
  vec3 norm=normal;
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    mat3 m=mat3(instanceMatrix);
    norm=m*(norm/max(vec3(.000001),vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  #endif
  // normalMatrix is inverse-transpose in view space. Return to world space so
  // tapered sleeves and legs stay round as the rig stretches between joints.
  vec3 wn=(vec4(normalMatrix*norm,0.)*viewMatrix).xyz;
  softNormal=wn*inversesqrt(max(1.e-10,dot(wn,wn)));
  p=modelMatrix*p;
  #ifdef WOODLAND
    // Looking across the board from low altitude can put a distant fir
    // between the camera and the farm. Only recede the near camera fringe.
    if(planningRange>1.){
      float toward=-(viewMatrix*p).z/planningRange;
      p.y-=18.*(1.-smoothstep(.15,.52,toward));
    }
  #endif
  #ifdef LEAF
    float factor=.021+.021*breeze;
    p.x+=factor*sin(p.x*3.4+elapsed*3.4+p.z*0.55)*sin(elapsed*1.14+p.z*0.8)*max(0.,min(1.,p.y*.62+.5));
    p.z+=factor*.47*sin(elapsed*1.29+p.x);
  #endif
  #ifdef STREAM
    p.y+=0.016*cos(p.z*3.5-elapsed*5.+p.x*2.8);
  #endif
  world=p.xyz;
  hue=pigment;
  sundial=lightSpace*p;
  gl_Position=projectionMatrix*viewMatrix*p;
}
`,
    o3 = `
varying vec3 hue,world,softNormal;
#if defined(SMOKE) || defined(CONTACT)
 varying vec3 local;
#endif
varying vec4 sundial;
uniform highp sampler2DShadow shadowMap3D,movingMap;
uniform mat4 actorsSpace;
uniform vec3 lightDir,sunDir,haze;
uniform float shadowTexel,cloud,elapsed,fogFalloff,dusk,planningRange,cover;
${ug}
${mg}
${hg}
#ifdef EARTH
${o1}
#endif
// Linear comparison samplers perform four depth comparisons per tap on
// WebGL 2 hardware. A rotated four-tap kernel softens the static shadows.
float occlusion(vec3 p,float bias){
  if(any(greaterThan(abs(p),vec3(.995)))) return 1.;
  p=p*.5+.5;
  vec2 a=vec2(.79,.36)*shadowTexel;
  vec2 b=vec2(a.y,-a.x);
  float exposed=.25*(texture(shadowMap3D,vec3(p.xy-a,p.z-bias))
    +texture(shadowMap3D,vec3(p.xy+a,p.z-bias))
    +texture(shadowMap3D,vec3(p.xy-b,p.z-bias))
    +texture(shadowMap3D,vec3(p.xy+b,p.z-bias)));
  return mix(1.,exposed,smoothstep(.0,.02,.5-max(abs(p.x-.5),abs(p.y-.5))));
}
void main(){
 vec3 v=world-cameraPosition;
 float dist=length(v);
 v/=max(.0001,dist);
 #ifdef CONTACT
   vec2 q=local.xz*vec2(2.39,1.81);
   float strength=1.-smoothstep(.016,1.,dot(q,q));
   gl_FragColor=vec4(.034,.048,.093,strength*.245);
   return;
 #endif
 #ifdef SMOKE
   float opacity=clamp(-dot(v,softNormal),0.,1.);
   float cloudlet=noise(world.xz*4.+world.y*3.3-vec2(elapsed*.67,0.));
   gl_FragColor=vec4(mix(vec3(.91,.905,.87),vec3(.56,.663,.845),dusk),opacity*opacity*(.265+.42*cloudlet));
   return;
 #endif
 vec3 plane=normalize(cross(dFdx(world),dFdy(world)));
 vec3 n=plane;
 if(dot(softNormal,softNormal)>.02){
   vec3 curve=normalize(softNormal);
   n=normalize(mix(dot(curve,v)>.12 ? -curve : curve,plane,.07));
 }
 float direct=max(0.,dot(n,lightDir));
 float lit=occlusion(sundial.xyz,.000172+shadowTexel*(.24+.78*(1.-direct)));
 vec3 st=(actorsSpace*vec4(world,1.)).xyz*.5+.5;
 if(all(greaterThan(st,vec3(.0)))&&all(lessThan(st,vec3(1.)))){
   float castShade=texture(movingMap,vec3(st.xy,st.z-.00025-.00036*(1.-direct)));
   lit=min(lit,.11+.89*castShade);
 }
 float rough,metal,glow;
 vec3 base=materialPaint(hue,n,rough,metal,glow);
 vec4 ground=groundWash(world.xz);
 #ifdef EARTH
   vec2 q=world.xz;
   vec4 grass=paint(q*.117);
   float growth=grass.r*1.17+paint(q*.024).r*.53+grass.a*.47-1.03;
   float winter=smoothstep(.57,.81,hue.b);
   vec3 grassTone=mix(vec3(.72,.84,.86),vec3(1.045,.993,.83),smoothstep(-.42,.57,growth));
   base*=mix(grassTone,vec3(.985,1.,1.028),winter);
   base+=vec3(.054,.031,.014)*smoothstep(.34,.65,growth);
   float worn=smoothstep(.054,.47,ground.g+(.59-grass.r)*.12);
   vec3 yard=mix(vec3(.57,.407,.245),vec3(.84,.739,.613),winter);
   base=mix(base,yard*(.79+.42*grass.r+.21*(grass.a-.5)),worn*.84);
   float bank=abs(q.x-${Pt(xt)});
   float shoulder=distanceToRoad(q);
   if(cover<.5 && abs(shoulder)<2.3){
     vec4 grit=paint(q*.82);
     vec4 scratches=paint(q*vec2(.18,1.32));
     float grain=grit.r*.51+grit.a*.23+grass.r*.49-.598;
     float width=abs(shoulder)+grain*.66+scratches.r*.18-.061;
     float rut=abs(abs(shoulder)-.55+(scratches.r-.5)*.095);
     float track=1.-smoothstep(.04,.29,rut);
     float border=1.-smoothstep(.84,1.25,width);
     float shade=.73+.35*grass.r+.26*grain+.136*scratches.r;
     vec3 gravel=mix(vec3(.739,.553,.372),vec3(.851,.711,.527),track*.42+grit.r*.46);
     gravel=mix(gravel,vec3(.673,.655,.599),winter);
     gravel*=shade*(.86+.16*border-.17*smoothstep(.24,.35,rut)*scratches.r);
     gravel+=vec3(.19,.14,.073)*smoothstep(.70,.89,grit.a);
     float grassTufts=(1.-smoothstep(.035,.34,abs(shoulder)))*smoothstep(.41,.72,grass.r);
     base=mix(base,gravel,border*(1.-grassTufts*.44)*smoothstep(3.43,4.47,bank)
       *(1.-smoothstep(52.,59.,abs(q.x))));
   }
 #endif
 #ifdef MOUNTAIN
   vec4 fleck=paint(world.xz*.024+world.y*.023);
   base*=.8+fleck.r*.39;
   base=mix(base,vec3(.85,.846,.87),smoothstep(29.,45.,world.y+fleck.r*15.)*smoothstep(.32,.73,n.y));
 #endif
 #ifdef STREAM
   vec2 q=vec2(world.x,world.z);
   vec4 wave=paint(q*vec2(.26,.15)+vec2(.02,-.14)*elapsed);
   vec4 foam=paint(q*vec2(.58,.41)-vec2(.017,.25)*elapsed+wave.r*.13);
   n=normalize(vec3((wave.g-.5)*.61+(foam.b-.5)*.18,1.,(wave.b+foam.g-1.)*.21));
   float channel=abs(q.x-36.6-sin(.161*q.y)*1.5-cos(.31*q.y)*1.27);
   float shallows=smoothstep(.15,2.32,channel+wave.r*.52);
   base=mix(vec3(.061,.29,.352),vec3(.317,.69,.594),shallows)*(.83+wave.r*.35);
   rough=.22;
 #endif
 float clouds=paint(world.xz*vec2(.021,.013)+vec2(elapsed*.0034,0.)).r;
 lit*=mix(.73,1.,smoothstep(.27,.66,clouds));
 vec3 color=sunlight(base,n,-v,rough,metal,lit);
 #if defined(EARTH) || defined(STREAM) || defined(LEAF)
   color*=1.-ground.r*vec3(.6,.55,.41);
 #endif
 #ifdef STONE
   color*=1.-ground.r*vec3(.56,.52,.44)*(1.-smoothstep(-.04,.93,world.y));
 #endif
 #ifdef STREAM
   float fresnel=pow(1.-abs(dot(v,n)),3.);
   color=mix(color,vec3(.641,.813,.848),.08+.63*fresnel);
   color+=vec3(.682,.808,.797)*smoothstep(1.31,1.55,wave.r+foam.r)*(.32+shallows);
   color+=vec3(.69,.64,.41)*smoothstep(.67,.89,foam.a)*(.21+fresnel);
 #endif
 #if defined(LEAF) || defined(WOODLAND)
   float through=pow(max(dot(v,lightDir),0.),2.);
   color+=base*vec3(.56,.45,.14)*through*lit;
 #endif
 #ifdef FLAT
   color=hue;
 #endif
 float away=max(0.,dist-11.-${pg}*planningRange);
 float fog=1.-exp(-away*fogFalloff);
 float towardSun=pow(max(.0,dot(v,sunDir)),8.);
 fog*=.68+.32*smoothstep(-.13,.18,v.y);
 fog=clamp(fog+cloud*.067,.0,.88);
 #ifdef MOUNTAIN
   fog*=.77;
 #endif
 vec3 mist=mix(haze,vec3(1.,.796,.536),.49*towardSun);
 color=mix(color,mist,fog);
 color=mix(color,color*vec3(.79,.91,1.03)+vec3(.022,.035,.06),cloud*.63);
 color+=vec3(.093,.056,.022)*towardSun*smoothstep(3.,23.,dist)*(1.-cloud);
 vec3 blueNight=color*vec3(.393,.511,.744)+vec3(.013,.024,.082);
 color=mix(color,blueNight,dusk);
 color+=vec3(.105,.047,.013)*sin(3.14159*dusk)*lit*direct;
 float flicker=.914+.06*sin(10.6*elapsed)+.024*cos(29.*elapsed);
 float shine=ground.b*flicker*.83+ground.a*.72;
 color+=shine*(.43+dusk*.68)*vec3(.92,.424,.094)*(1.-smoothstep(.72,3.6,world.y));
 vec3 lightColor=vec3(1.,.45+.426*base.g,.085+.401*base.b);
 #ifdef STONE
   if(isSurface(${ie.lamp}.)) {
     float panes=1.-smoothstep(.04,.39,abs(objectPoint.y-1.18));
     lightColor*=vec3(1.,.92+.123*panes,.77+.394*panes);
     glow*=.832+.13*dusk+.037*sin(3.83*elapsed+world.z*1.12);
   }
 #endif
 #ifdef STONE
   if(isSurface(${ie.embers}.)) lightColor=vec3(1.,.038+.95*base.g,base.b*.74);
 #endif
 color=mix(color,lightColor,glow);
 gl_FragColor=vec4(color,1.-glow);
}
`,
    d3 = `
varying vec2 tex;
void main(){
 tex=uv;
 gl_Position=vec4(position.xy,1.,1.);
}
`,
    c3 = `
varying vec2 tex;
uniform vec3 sunDir,haze;
uniform float solarRadius,cloud,elapsed,cover,dusk;
uniform mat4 unproject,orientation;
${mg}
void main(){
  vec3 v=normalize(mat3(orientation)*(unproject*vec4(tex*2.-1.,1.,1.)).xyz);
  vec2 p=v.xz/max(.035,v.y+.18);
  p+=elapsed*vec2(.005,.001);
  float horizontal=noise(p*vec2(1.15,2.)+.21*noise(p*3.))*.5+noise(p*vec2(2.7,4.1))*.26+noise(p*vec2(5.,8.))*.14+noise(p*16.)*.1;
  float streak=noise(vec2(atan(v.x,-v.z)*2.04+elapsed*.007,v.y*59.+.055*noise(p*1.7)));
  float y=clamp(v.y+.012*(streak-.5),0.,1.);
  float d=length(v-sunDir);
  float light=pow(max(0.,1.-d*.88),3.);
  vec3 horizon=mix(haze,vec3(1.,.796,.548),smoothstep(-.08,.17,y)*(.36+.64*light));
  vec3 c=mix(horizon,vec3(.334,.656,.803),smoothstep(.018,.39,y));
  c=mix(c,vec3(.144,.363,.625),smoothstep(.29,.88,y));
  float cloudbank=smoothstep(.471,.568,horizontal+streak*.028)*smoothstep(.035,.173,y);
  vec3 cotton=mix(vec3(.613,.733,.831),vec3(1.,.923,.807),smoothstep(.475,.67,horizontal+.074*streak));
  c=mix(c,cotton,cloudbank*.927);
  c+=vec3(.037,.028,.022)*(streak-.46);
  c+=vec3(.227,.117,.037)*light+vec3(.27,.177,.093)*exp(-d*11.);
  c=mix(c,vec3(1.,.877,.631),.37*light);
  c=mix(c,vec3(1.,.998,.912),1.-smoothstep(solarRadius-.0012,solarRadius+.0012,d));
  c=mix(c,mix(vec3(.86,.84,.736),vec3(.28,.384,.455),smoothstep(-.09,.61,y))+vec3(.31)*(horizontal-.4),cloud*.91);
  vec3 night=mix(vec3(.41,.465,.575),vec3(.032,.114,.224),smoothstep(.0,.62,y));
 float stars=step(.996,grain(floor(v.xz*253.+v.y*193.)))*smoothstep(.15,.49,y);
 night+=stars*.72+max(0.,horizontal-.42)*.155;
 night=mix(night,vec3(.913,.951,.96),1.-smoothstep(.043,.045,d));
  c=mix(c,vec3(1.,.755,.415),dusk*.52*(1.-smoothstep(.08,.143,d)));
 c=mix(c,night,dusk)+vec3(.083,-.089,-.13)*sin(3.14159*dusk);
 gl_FragColor=vec4(c,1.);
}
`,
    l3 = `
varying vec2 tex;
uniform sampler2D sceneColor,sceneDepth,scattering;
uniform float dusk;
uniform vec2 stepPixel;
uniform float lineWidth,nearClip,farClip,cover;
uniform sampler2D paper;
float depth(vec2 p){
 float d=texture2D(sceneDepth,p).r;
 return nearClip*farClip/(farClip+d*(nearClip-farClip));
}
void main(){
  vec3 c=texture2D(sceneColor,tex).rgb;
  vec2 a=stepPixel*.67;
  vec3 nw=texture2D(sceneColor,tex-a).rgb, se=texture2D(sceneColor,tex+a).rgb;
  vec3 sw=texture2D(sceneColor,tex-a*vec2(1.,-1.)).rgb, ne=texture2D(sceneColor,tex+a*vec2(1.,-1.)).rgb;
  vec3 luminance=vec3(.27,.61,.12);
  vec4 l=vec4(dot(nw,luminance),dot(ne,luminance),dot(sw,luminance),dot(se,luminance));
  float hi=max(max(l.x,l.y),max(l.z,l.w)),lo=min(min(l.x,l.y),min(l.z,l.w));
  if(hi-lo>.054){
    vec2 tangent=vec2(l.z+l.w-l.x-l.y,l.x+l.z-l.y-l.w);
    vec2 axis=stepPixel*.48*tangent/(max(abs(tangent.x),abs(tangent.y))+.0075);
    vec3 aa=.5*(texture2D(sceneColor,tex+axis).rgb+texture2D(sceneColor,tex-axis).rgb);
    c=mix(c,mix(aa,(nw+ne+sw+se)*.25,.224),.88*smoothstep(.054,.26,hi-lo));
  }
  float z=depth(tex);
  vec2 d=stepPixel*lineWidth*1.92;
  vec4 around=vec4(depth(tex+vec2(0.,d.y)),depth(tex+vec2(d.x,0.)),depth(tex-vec2(0.,d.y)),depth(tex-vec2(d.x,0.)));
  vec4 diff=(z-around)/max(z,.4);
  vec4 nearby=smoothstep(vec4(.001),vec4(.018),diff)*(1.-smoothstep(vec4(.038),vec4(.16),diff));
  float contact=dot(nearby,vec4(.098))*(1.-smoothstep(21.,72.,z));
  // A wider ring picks up the foot of a wall or a tree, even at farm scale.
  vec2 lobe=d*vec2(2.39,1.63);
  vec2 side=vec2(-d.x*1.63,d.y*2.39);
  vec4 ring=vec4(depth(tex+lobe),depth(tex+side),depth(tex-lobe),depth(tex-side));
  vec4 change=(z-ring)/max(z,.4);
  vec4 cavity=smoothstep(vec4(.009),vec4(.058),change)*(1.-smoothstep(vec4(.07),vec4(.23),change));
  contact+=dot(cavity,vec4(.098));
  c*=vec3(1.)-contact*vec3(1.,.88,.78);
  vec2 p=tex-.5;
  float vignette=dot(p,p);
  float n=texture2D(paper,gl_FragCoord.xy/256.).r-.5;
  c=(c-.39)*1.096+.375;
  c+=vec3(.009,.011,.034)*(1.-smoothstep(.149,.45,dot(c,luminance)));
  c+=vec3(.041,.009,-.024)*smoothstep(.46,.89,dot(c,luminance));
  vec2 soft=textureLod(scattering,tex,.43).rg;
  vec2 wide=textureLod(scattering,tex,1.96).rg;
  float aura=soft.r*.16+wide.r*.49+textureLod(scattering,tex,3.36).r*.51;
  c+=vec3(1.,.53,.125)*aura*(.86+.84*dusk)*(1.-c*.62);
  float beam=soft.g*.46+wide.g*.54;
  c+=beam*vec3(.131,.084,.037)*(1.-.62*c);
  c=c*(1.-.44*vignette*vignette)+n*.007;
  gl_FragColor=vec4(c,1.);
}
`,
    h3 = [
      'stone',
      'earth',
      'mountain',
      'stream',
      'leaf',
      'flat',
      'actor',
      'contact',
      'smoke',
      'woodland',
    ];
  function F0(t, e = !1) {
    let i = new Ni(t, t, { magFilter: ii, minFilter: ii });
    return (
      (i.depthTexture = new pr(t, t)),
      e &&
        ((i.depthTexture.compareFunction = ko),
        (i.depthTexture.magFilter = i.depthTexture.minFilter = ii)),
      i
    );
  }
  function u3() {
    let t = _t(1876),
      e = Uint8Array.from({ length: 256 * 256 }, () => Math.floor(t() * 256)),
      i = new la(e, 256, 256, hs);
    return ((i.wrapS = i.wrapT = Ca), (i.minFilter = i.magFilter = Ti), (i.needsUpdate = !0), i);
  }
  var V0 = (t, e) => {
      let i = new fi({
          uniforms: e,
          vertexShader: d3,
          fragmentShader: t,
          depthTest: !1,
          depthWrite: !1,
        }),
        n = new Gt(new mr(2, 2), i);
      return ((n.frustumCulled = !1), n);
    },
    Kl = class {
      canvas = document.createElement('canvas');
      camera = new Si(46, 1, 0.08, 420);
      scene = new ur();
      props = new ur();
      actors = new Kt();
      env = new Kt();
      mat = {};
      gpu;
      software;
      castMembers = new ur();
      sunCam = new br(-44, 44, 44, -44, 0.5, 192);
      depthMat = new hr({ side: zi });
      cast = F0(2048, !0);
      moving = F0(1024, !0);
      followCam = new br(-40, 40, 40, -40, 0.1, 152);
      aim = new w();
      picture = F0(32);
      scatter = new Ni(16, 16, { minFilter: an, magFilter: ii, generateMipmaps: !0, depthBuffer: !1 });
      air;
      night;
      print;
      needsSun = !0;
      ratio = 1;
      width = 0;
      height = 0;
      cap = 1.6;
      queuedFit = !1;
      frames = 0;
      last = 0;
      budget = 0;
      lastAdjust = 0;
      wasCover = !1;
      ground = new Zl();
      uniforms = {
        wash: { value: this.ground.map },
        lightDir: { value: new w(-0.67, 0.94, 0.36).normalize() },
        sunDir: { value: new w(0.23, 0.21, -1).normalize() },
        haze: { value: new w(0.702, 0.865, 0.943) },
        lightSpace: { value: new St() },
        shadowMap3D: { value: this.cast.depthTexture },
        movingMap: { value: this.moving.depthTexture },
        actorsSpace: { value: new St() },
        paper: { value: u3() },
        relief: { value: lg() },
        shadowTexel: { value: 1 / this.cast.width },
        elapsed: { value: 0 },
        planningRange: { value: 0 },
        breeze: { value: 0 },
        cloud: { value: 0 },
        dusk: { value: 0 },
        fogFalloff: { value: 0.0051 },
        solarRadius: { value: 0.087 },
        cover: { value: 0 },
        orientation: { value: this.camera.matrixWorld },
        unproject: { value: this.camera.projectionMatrixInverse },
        scattering: { value: this.scatter.texture },
        sceneColor: { value: this.picture.texture },
        sceneDepth: { value: this.picture.depthTexture },
        stepPixel: { value: new gt() },
        nearClip: { value: 0.08 },
        farClip: { value: 420 },
        lineWidth: { value: 1.1 },
      };
      constructor() {
        this.canvas.id = 'k-world';
        let e = this.canvas.getContext('webgl2', {
          alpha: !1,
          antialias: !1,
          powerPreference: 'high-performance',
          stencil: !1,
        });
        (e
          ? ((this.gpu = new il({
              canvas: this.canvas,
              context: e,
              antialias: !1,
              alpha: !1,
              powerPreference: 'high-performance',
              stencil: !1,
            })),
            (this.gpu.autoClear = !1))
          : (this.software = new Yl(this.canvas, this.ground)),
          (this.canvas.dataset.renderer = this.software ? 'software' : 'webgl2'));
        for (let i of h3)
          this.mat[i] = new fi({
            side: zi,
            transparent: i === 'contact' || i === 'smoke',
            depthWrite: i !== 'contact' && i !== 'smoke',
            forceSinglePass: !0,
            uniforms: this.uniforms,
            vertexShader: s3,
            fragmentShader: o3,
            defines: { [i.toUpperCase()]: 1 },
          });
        (this.scene.add(this.env, this.actors),
          (this.night = V0(c3, this.uniforms)),
          (this.night.material.depthTest = !0),
          (this.night.renderOrder = 800),
          this.scene.add(this.night),
          (this.air = V0(fg, this.uniforms)),
          (this.print = V0(l3, this.uniforms)),
          this.canvas.addEventListener('webglcontextrestored', () => {
            ((this.needsSun = !0), this.draw());
          }));
      }
      setSun(e, i, n, a) {
        (this.uniforms.sunDir.value.set(e, i, n).normalize(), (this.uniforms.solarRadius.value = a));
      }
      begin(e) {
        (wn(this.env),
          wn(this.props),
          wn(this.actors),
          wn(this.castMembers),
          (this.needsSun = !0),
          (this.wasCover = e),
          this.ground.clear(),
          (this.uniforms.cover.value = +e),
          this.uniforms.lightDir.value.set(-0.84, 0.96, e ? 0.16 : -0.39).normalize());
        let i = e ? 14 : 48;
        (Object.assign(this.sunCam, { left: -i, right: i, top: i, bottom: -i }),
          this.sunCam.updateProjectionMatrix(),
          (this.camera.near = this.uniforms.nearClip.value = e ? 0.12 : 0.09),
          this.setSun(0.29, 0.26, -1, 0.063),
          this.climate('clear', !0),
          (this.last = 0),
          (this.frames = 0),
          (this.budget = 0));
      }
      climate(e, i = !1) {
        let n = this.uniforms,
          a = i ? 1 : 0.043,
          r =
            e === 'clear'
              ? 0
              : e === 'hot'
                ? 0.03
                : e === 'wind'
                  ? 0.26
                  : e === 'mist'
                    ? 0.64
                    : e === 'rain'
                      ? 0.92
                      : 0.78;
        ((n.cloud.value += (r - n.cloud.value) * a),
          (n.fogFalloff.value +=
            ((e === 'mist' ? 0.025 : e === 'snow' ? 0.011 : this.wasCover ? 0.0062 : 0.0066) -
              n.fogFalloff.value) *
            a),
          (n.breeze.value = e === 'wind' ? 3.1 : e === 'rain' ? 2 : 0));
        let s = n.haze.value,
          o = n.cloud.value;
        s.set(0.678 + o * 0.104, 0.802 + o * 0.02, 0.873 + o * 0.017);
      }
      shade() {
        this.needsSun = !0;
      }
      fit(e, i) {
        if (!(e > 0 && i > 0)) return;
        let n = Math.min(
          this.software ? devicePixelRatio : Math.max(1.12, devicePixelRatio),
          this.cap,
          Math.sqrt((this.software ? (this.wasCover ? 585e3 : 307200) : 256e4) / (e * i)),
        );
        if (e === this.width && i === this.height && n === this.ratio) return;
        ((this.width = e), (this.height = i), (this.ratio = n));
        let a = Math.round(e * n),
          r = Math.round(i * n);
        (this.gpu ? this.gpu.setSize(a, r, !1) : this.software.size(a, r),
          this.picture.setSize(a, r),
          this.scatter.setSize(Math.ceil(a * 0.25), Math.ceil(r * 0.25)),
          this.uniforms.stepPixel.value.set(1 / a, 1 / r),
          (this.uniforms.lineWidth.value = Ce(r * (this.wasCover ? 0.0019 : 0.00115), 1, 2.1)),
          (this.camera.aspect = e / i),
          this.camera.updateProjectionMatrix());
      }
      draw(e = this.uniforms.elapsed.value, i = 0) {
        this.uniforms.planningRange.value = i;
        let { gpu: n, camera: a, uniforms: r } = this;
        if (
          (this.queuedFit && ((this.queuedFit = !1), this.fit(this.width, this.height)),
          (r.elapsed.value = e),
          (r.dusk.value = this.wasCover ? 0 : Ce((Math.sin(e / 14 - 1.9) - 0.15) * 1.19)),
          a.updateMatrixWorld(),
          !n)
        ) {
          (this.software.draw(
            a,
            this.env,
            this.props,
            this.actors,
            this.castMembers,
            r.lightDir.value,
            r.sunDir.value,
            r.solarRadius.value,
            r.cloud.value,
            r.fogFalloff.value,
            pg * i,
            this.needsSun,
            r.dusk.value,
          ),
            (this.needsSun = !1));
          return;
        }
        this.needsSun &&
          ((this.needsSun = !1),
          this.sunCam.position.copy(r.lightDir.value).multiplyScalar(81),
          this.sunCam.lookAt(0, 0, 0),
          this.sunCam.updateMatrixWorld(),
          r.lightSpace.value.multiplyMatrices(
            this.sunCam.projectionMatrix,
            this.sunCam.matrixWorldInverse,
          ),
          (this.props.overrideMaterial = this.depthMat),
          n.setRenderTarget(this.cast),
          n.clear(),
          n.render(this.props, this.sunCam),
          (this.props.overrideMaterial = null));
        let s = this.aim,
          o = this.followCam,
          d = this.wasCover ? 3.32 : a.position.y < 11 ? 15 : 37;
        (s.set(0, 0, 0),
          !this.wasCover &&
            d < 37 &&
            (a.getWorldDirection(s),
            s.multiplyScalar(5.8).add(a.position),
            (s.x = Math.round(s.x * 8) / 8),
            (s.y = 0),
            (s.z = Math.round(s.z * 8) / 8)),
          o.top !== d &&
            (Object.assign(o, { top: d, bottom: -d, left: -d, right: d }), o.updateProjectionMatrix()),
          o.position.copy(r.lightDir.value).multiplyScalar(77).add(s),
          o.lookAt(s),
          o.updateMatrixWorld(),
          r.actorsSpace.value.multiplyMatrices(o.projectionMatrix, o.matrixWorldInverse),
          (this.castMembers.overrideMaterial = this.depthMat),
          n.setRenderTarget(this.moving),
          n.clear(),
          n.render(this.castMembers, o),
          (this.castMembers.overrideMaterial = null),
          n.setRenderTarget(this.picture),
          n.clear(),
          n.render(this.scene, a),
          n.render(this.props, a),
          n.render(this.castMembers, a),
          n.setRenderTarget(this.scatter),
          n.render(this.air, a),
          n.setRenderTarget(null),
          n.render(this.print, a));
        let c = performance.now(),
          l = c - this.last;
        if (
          ((this.last = c),
          l > 0 && l < 450 && c - this.lastAdjust > 1200 && ((this.budget += l), ++this.frames >= 40))
        ) {
          let h = this.budget / this.frames,
            f =
              h > (this.wasCover ? 56 : 33)
                ? Math.max(0.62, this.ratio * 0.82)
                : h < (this.wasCover ? 35 : 19)
                  ? Math.min(1.6, this.cap + 0.09)
                  : this.cap;
          (f !== this.cap && ((this.lastAdjust = c), (this.cap = f), (this.queuedFit = !0)),
            (this.budget = 0),
            (this.frames = 0));
        }
      }
    };
  var tf = -0.57,
    af = 27,
    nf = 0.741,
    P3 = Math.tan((35 * pi) / 360) / Math.tan((af * pi) / 360),
    hh = class {
      cam;
      l;
      person = new Jl();
      walking = !1;
      speed = !1;
      hits = [];
      keys = new Set();
      stick = { x: 0, z: 0 };
      x = 0;
      z = 0;
      yaw = tf;
      tilt = nf;
      zoom = 1;
      back = 5.11;
      look = 0.096;
      heading = 0.162;
      focus = new w();
      aim = new w();
      position = new w();
      scale = 60;
      temp = new w();
      aimYaw = tf;
      aimPitch = nf;
      arm = 5.11;
      fov = af;
      lastMode = !1;
      upright = !1;
      constructor(e, i) {
        ((this.cam = e), (this.l = i));
      }
      fit() {
        ((this.x = this.upright ? 0.5 : 0),
          (this.z = this.upright ? -1.2 : 0),
          (this.yaw = this.upright ? 1.4 : tf),
          (this.tilt = nf),
          (this.zoom = 1));
      }
      get maxRange() {
        return this.upright
          ? Math.max(19.53 / this.cam.aspect, 25.19) / Math.tan((35 * pi) / 360) + 14.1
          : Math.max(28.8 / this.cam.aspect, 16.2) / Math.tan((35 * pi) / 360) + 10.8;
      }
      get distance() {
        return this.walking ? this.scale : this.scale * P3;
      }
      get direction() {
        return this.walking ? this.heading : this.yaw;
      }
      resize() {
        let e = this.cam.aspect < 0.978;
        (this.upright !== e && ((this.upright = e), this.fit()),
          (this.scale = this.maxRange / this.zoom));
      }
      release() {
        (this.keys.clear(), (this.stick.x = this.stick.z = 0), (this.speed = !1), this.person.stop());
      }
      rotate(e, i) {
        this.walking
          ? ((this.heading -= e * 0.006), (this.look = Ce(this.look + i * 0.004, -0.193, 1.112)))
          : ((this.yaw -= e * 0.006), (this.tilt = Ce(this.tilt + i * 0.0045, 0.233, 1.466)));
      }
      move(e, i) {
        let n = this.yaw;
        ((this.x = Ce(this.x + Math.cos(n) * e + Math.sin(n) * i, -38, 44)),
          (this.z = Ce(this.z + Math.cos(n) * i - Math.sin(n) * e, -29, 26)));
      }
      dolly(e) {
        this.walking
          ? (this.back = Ce(this.back / e, 1.6, 10))
          : (this.zoom = Ce(this.zoom * e, 0.763, this.maxRange / 5.7));
      }
      toggle(e) {
        e !== this.walking &&
          ((this.walking = e), this.release(), e && ((this.heading = -0.11), (this.look = 0.096)));
      }
      update(e, i = !1) {
        let { cam: n, person: a, keys: r } = this,
          { sin: s, cos: o } = Math,
          d = (P) => Number(r.has(P)),
          c = d('KeyD') + d('ArrowRight') - d('KeyA') - d('ArrowLeft') + this.stick.x,
          l = d('KeyS') + d('ArrowDown') - d('KeyW') - d('ArrowUp') + this.stick.z,
          h = d('KeyQ') - d('KeyE'),
          f = this.direction,
          m = d('ShiftLeft') || d('ShiftRight') || this.speed;
        this.walking
          ? ((this.heading += h * e * 2.21),
            (c || l) && a.stop(),
            a.step(e, c * o(f) + l * s(f), l * o(f) - c * s(f), !!m, this.l, this.hits))
          : ((this.yaw += h * e * 1.731),
            this.move(
              c * e * this.scale * (m ? 0.994 : 0.533),
              l * e * this.scale * (m ? 0.994 : 0.533),
            ));
        let g = this.walking,
          b = i || this.lastMode !== g;
        this.lastMode = g;
        let p = b ? 1 : Oi(17.2, e);
        ((this.aimYaw = Ka(this.aimYaw, this.direction, p)),
          (this.aimPitch = he(this.aimPitch, g ? this.look : this.tilt, p)));
        let u = this.aimYaw,
          v = this.aimPitch;
        ((this.fov = he(this.fov, g ? (m && a.pace > 0.51 ? 60 : 53) : af, p)),
          Math.abs(n.fov - this.fov) > 0.001 && ((n.fov = this.fov), n.updateProjectionMatrix()));
        let M = s(u) * o(v),
          S = s(v),
          T = o(u) * o(v);
        if (g) {
          let P = a.y + 1.61,
            y = cg(this.l, this.hits, a, P, M, S, T, this.back);
          ((this.arm = y < this.arm ? y : he(this.arm, y, p)),
            this.focus.set(a.x, P, a.z),
            (this.scale = this.arm));
        } else
          (this.aim.set(this.x, this.l.y(this.x, this.z) + 0.66, this.z),
            this.focus.lerp(this.aim, p),
            (this.scale = he(this.scale, this.maxRange / this.zoom, p)));
        (this.position.set(M, S, T).multiplyScalar(this.distance).add(this.focus),
          g ||
            (this.position.y = Math.max(
              this.position.y,
              this.l.y(this.position.x, this.position.z) + 1.2,
            )),
          n.position.copy(this.position),
          n.lookAt(this.focus),
          n.updateMatrixWorld());
      }
      project(e, i, n, a, r) {
        let s = this.temp.set(e, i, n).project(this.cam);
        return {
          x: (s.x + 1) * a * 0.5,
          y: (1 - s.y) * r * 0.5,
          visible: s.z <= 1 && s.z >= -1 && Math.abs(s.x) < 1 && Math.abs(s.y) < 1,
        };
      }
      ground(e, i) {
        let n = this.cam.position,
          a = this.temp
            .set(e * 2 - 1, 1 - i * 2, 0.45)
            .unproject(this.cam)
            .sub(n)
            .normalize();
        if (a.y > 0.108) return null;
        let r = 0;
        for (let s = 0.16; s < this.cam.far; s += Math.min(1.086, 0.21 + s * 0.061)) {
          let o = n.x + s * a.x,
            d = n.z + s * a.z;
          if (n.y + s * a.y <= this.l.walkY(o, d)) {
            let c = r,
              l = s;
            for (let h = 0; h < 9; h++) {
              let f = (c + l) * 0.5;
              n.y + f * a.y <= this.l.walkY(n.x + f * a.x, n.z + f * a.z) ? (l = f) : (c = f);
            }
            return { x: n.x + l * a.x, z: n.z + l * a.z };
          }
          r = s;
        }
        return null;
      }
    };
export { st as TAU, st, Ce as clamp, Ce, he as lerp, he, tt as smooth01, tt, _t as lcg, _t, zt as pick, zt, qt as mixColor, qt, Ue as tint, Ue, Be as PALETTE, Be, ie as FINISH, ie, Re as MeshBuilder, Re, Hi as group, Hi, wn as disposeTree, wn, al as MAP_SCALE, al, Mn as mapToX, Mn, vn as mapToZ, vn, Ms as worldToMap, Ms, Pt as riverX, Pt, xt as BRIDGE_Z, xt, Er as WATER_Y, Er, ma as roadZ, ma, g0 as makeLand, g0, Co as onBridge, Co, wo as landFor, wo, Fo as addFir, Fo, b0 as addBroadleaf, b0, bn as addRock, bn, A4 as buildMountains, A4, bs as addFlower, bs, vs as addGrassTuft, vs, rl as addFern, rl, E4 as scatterDetail, E4, sl as buildValley, sl, Ir as FLAG_COLOURS, Ir, I0 as addLantern, I0, _0 as addBarrel, _0, G1 as addBridge, G1, zn as addFence, zn, B0 as addRoof, B0, U0 as addWindow, U0, Go as addHouse, Go, W1 as addHaystack, W1, i3 as addFountain, i3, k0 as addPaving, k0, Bl as plotMesh, Bl, q1 as buildVillageBackdrop, q1, Hl as strideFor, Hl, Cl as footCycle, Cl, Wo as twoBoneIK, Wo, Ma as stretchBetween, Ma, Is as Gait, Is, Ya as makeAnimal, Ya, $r as makePerson, $r, Sn as dist, Sn, Oi as damp, Oi, Ka as lerpAngle, Ka, a3 as inRiver, a3, dg as hits, dg, _s as blocked, _s, kr as nearestFree, kr, cg as cameraRay, cg, Vl as Trail, Vl, Jl as Walker, Jl, Fl as lineClear, Fl, r3 as findPath, r3, jl as PlotsView, jl, Xl as CastView, Xl, Ql as makeBirds, Ql, Nl as Weather, Nl, lg as reliefTexture, lg, Zl as GroundMask, Zl, u3 as paperTexture, u3, V0 as screenQuad, V0, F0 as depthTarget, F0, Kl as Renderer, Kl, hh as CameraRig, hh, s3 as WORLD_VERT, s3, o3 as WORLD_FRAG, o3, c3 as SKY_FRAG, c3, l3 as POST_FRAG, l3, fg as SCATTER_FRAG, fg, h3 as MATERIAL_IDS, h3 };
