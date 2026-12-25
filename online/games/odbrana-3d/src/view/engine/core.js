// Helpers, geometry builder, foliage, shaders, textures, adaptive resolution, sprites, trails and the one renderer world().
// From the original 3D client of "Odbrana" (MIT, (c) 2026 Stevan Bogosavljevic). Names are minified, docs/PLAN.md section "View" has the dictionary.
import { Vector3 as $, WebGLRenderer as Bh, BufferGeometry as Hi, InstancedBufferAttribute as Ns, Scene as Qs, Matrix4 as Rt, Vector2 as St, Euler as Tn, Uint8BufferAttribute as Vs, Vector4 as Vt, DepthTexture as Xs, Quaternion as Zi, PlaneGeometry as Zs, InstancedBufferGeometry as bd, ShaderMaterial as ci, Mesh as ii, CanvasTexture as js, Float32BufferAttribute as li, OrthographicCamera as os, InstancedMesh as qa, DataTexture as rs, WebGLRenderTarget as xn } from 'three';
import { N1, j1, vt } from './tables.js';
import { FIGURE, GLOW, HERD_GLSL, Herd, MOVER, STILL } from '../world/herd.js';
import { Budget } from '../world/budget.js';
import { drawCrests } from '../world/crest.js';
const Dr = 1, Ld = 2, Mi = 2, Pd = 515, Pn = 1008, is = 1000, ls = 35048, nr = 1001, xi = 1006; // three.js constants
const En = () => {}, Kn = () => {}; // set-up of removed modules
var Hu, $o, bi, N, pe, et, rn, Da, ee, Z, me, Se, $e, r3, cn, s3, Br, Pt, _d, a3, co, Zx, Oe, Nt, yf, Ef, o3, Rf, _f, d3, l3, c3, Gx, fe, Bt, Df, u3, zx, Ox, Hh, Af, Pf, n3, Gi, lo, Yx, Rd, If, p3, m3, Cf, g3, b3, L3, M3, v3, zi, Dd, cs, wf, kh, Fh, dt, Ne, vi, yt, $r, fo, ho, Ud, uo, $f, _n, Hf, Cd, Jh, D3, _3, Qh, qx, eT, kf, po, mo, tT, Vf, Ff, Jf, iT, Qf, Lite;
var ie = (i, e, t) => () => {
  if (t) throw t[0];
  try {
    return (i && (e = i((i = 0))), e);
  } catch (n) {
    throw ((t = [n]), n);
  }
};
function ku(i) {
  let e = i.getExtension('WEBGL_debug_renderer_info'),
    t = e ? String(i.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '';
  return /swiftshader|llvmpipe|software rasterizer|softpipe/i.test(t);
}
var El = ie(() => {
    'use strict';
    ((Hu = document.createElement('canvas')), ($o = !1));
  });
function Qe(i) {
  let e = () => {
    i = (i + 1831565813) | 0;
    let t = Math.imul(i ^ (i >>> 15), i | 1);
    return ((t ^= t + Math.imul(t ^ (t >>> 7), t | 61)), ((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
  return ((e.state = () => i), e);
}
var Ut = ie(() => {
    'use strict';
    ((bi = Math.PI * 2),
      (N = (i, e = 0, t = 1) => Math.min(t, Math.max(e, i))),
      (pe = (i, e, t) => i + (e - i) * t),
      (et = (i) => ((i = N(i)), i * i * (3 - 2 * i))),
      (rn = (i, e) => ((i % e) + e) % e));
  });
var d0 = ie(() => {
    'use strict';
    Ut();
    Kn();
    Da = class {
      width;
      height;
      portrait;
      left;
      top;
      sx;
      sy;
      u;
      constructor(e, t, n) {
        ((this.width = e), (this.height = t));
        let r = (this.portrait = e / t < 0.91),
          s = r ? N(e * 0.025, 7, 24) : N(e * 0.036, 18, 86);
        ((this.left = n.left + s),
          (this.top = n.top + (r ? N(t * 0.04, 22, 46) : -Math.min(12, t * 0.022))));
        let a = n.bottom + (r ? N(t * 0.029, 14, 36) : 0),
          { width: o, height: d } = n.world ?? { width: N1, height: j1 };
        ((this.sx = Math.max(0.1, (e - n.left - n.right - 2 * s) / (r ? d : o))),
          (this.sy = Math.max(0.1, (t - this.top - a) / (r ? o : d))),
          (this.u = N(Math.sqrt(this.sx * this.sy), 0.49, Math.min(this.sx, this.sy) * 1.31 + 0.06)));
      }
      screen(e) {
        return vt(
          this.left + this.sx * (this.portrait ? e.y : e.x),
          this.top + this.sy * (this.portrait ? e.x : e.y),
        );
      }
      world(e) {
        let t = (e.x - this.left) / this.sx,
          n = (e.y - this.top) / this.sy;
        return this.portrait ? vt(n, t) : vt(t, n);
      }
      facing(e) {
        let t = this.portrait ? e.faceY : e.faceX,
          n = this.portrait ? e.faceX : e.faceY;
        return Math.abs(t) > 0.13 ? Math.sign(t) : Math.sign(n) || 1;
      }
      get touch() {
        return Math.max(43, 58 * this.u);
      }
    };
  });
function te(i, e) {
  return (
    (Math.min(255, Math.max(0, (i >> 16) * e)) << 16) |
    (Math.min(255, Math.max(0, ((i >> 8) & 255) * e)) << 8) |
    Math.min(255, Math.max(0, (i & 255) * e))
  );
}
function h3(i, e, t) {
  return (
    (Bt(i >> 16, e >> 16, t) << 16) |
    (Bt((i >> 8) & 255, (e >> 8) & 255, t) << 8) |
    Bt(i & 255, e & 255, t)
  );
}
function De(i = 0, e = 0, t = 0, n = 0, r = 0, s = 0, a = 1, o = a, d = a) {
  return new Rt().compose(Df.set(i, e, t), Ox.setFromEuler(zx.set(r, n, s, 'YXZ')), u3.set(a, o, d));
}
function Yt(i, ...e) {
  return De(...e).premultiply(i);
}
function ta(i, e) {
  let t = new $(e[0] - i[0], e[1] - i[1], e[2] - i[2]),
    n = t.length(),
    r = new Zi().setFromUnitVectors(new $(0, 1, 0), t.normalize());
  return new Rt().compose(
    Df.set((i[0] + e[0]) * 0.5, (i[1] + e[1]) * 0.5, (i[2] + e[2]) * 0.5),
    r,
    u3.set(1, n, 1),
  );
}
var $t = ie(() => {
    'use strict';
    En();
    Ut();
    ((ee = 0),
      (Z = 1),
      (me = 2),
      (Se = 3),
      ($e = 4),
      (r3 = 7),
      (cn = 8),
      (s3 = 9),
      (Br = 10),
      (Pt = 11),
      (_d = 12),
      (a3 = 13),
      (co = 15),
      (Zx = 18),
      (Oe = 19),
      (Nt = 20),
      (yf = 21),
      (Ef = 22),
      (o3 = 23),
      (Rf = 24),
      (_f = 25),
      (d3 = 26),
      (l3 = 27),
      (c3 = 28),
      (Gx = Math.PI),
      (fe = Gx * 2),
      (Bt = (i, e, t) => i + (e - i) * t));
    ((Df = new $()), (u3 = new $()), (zx = new Tn()), (Ox = new Zi()));
    ((Hh = new $()),
      (Af = new $()),
      (Pf = new $()),
      (n3 = new $()),
      (Gi = new $()),
      (lo = new $()),
      (Yx = new Rt()),
      (Rd = class {
        vertices = [];
        normals = [];
        colors = [];
        order = [];
        cutouts = [];
        matrix = Yx;
        surface = ee;
        get count() {
          return (this.order.length + this.cutouts.length) / 3;
        }
        at(e, t) {
          let n = this.matrix;
          ((this.matrix = e.premultiply(n)), t(), (this.matrix = n));
        }
        atPoint(e, t, n, r, s, a = 1) {
          this.at(De(e, t, n, r, 0, 0, a), s);
        }
        point(e, t, n) {
          return Df.set(e, t, n).applyMatrix4(this.matrix).toArray();
        }
        get vertexStart() {
          return this.vertices.length;
        }
        soften(e, t, n, r, s, a, o, d) {
          let [l, c, h] = this.point(t, n, r),
            u = Math.max(s, a, o),
            f = Math.max(s, u * 0.29),
            m = Math.max(a, u * 0.29),
            b = Math.max(o, u * 0.29);
          for (let g = e; g < this.vertices.length; g += 3) {
            (lo
              .set(
                (this.vertices[g] - l) / f,
                (this.vertices[g + 1] - c) / m,
                (this.vertices[g + 2] - h) / b,
              )
              .normalize(),
              Gi.fromArray(this.normals, g));
            let p = Gi.dot(lo);
            p < 0.01 ||
              Gi.lerp(lo, d * Math.min(1, p * 3.6))
                .normalize()
                .toArray(this.normals, g);
          }
        }
        vertex(e, t, n, r) {
          (this.vertices.push(e.x, e.y, e.z),
            this.normals.push(t.x, t.y, t.z),
            this.colors.push(n >> 16, (n >> 8) & 255, n & 255, r));
        }
        face(e, t, n, r, s, a = this.surface, o) {
          (Hh.fromArray(e).applyMatrix4(this.matrix),
            Af.fromArray(t).applyMatrix4(this.matrix),
            Pf.fromArray(n).applyMatrix4(this.matrix),
            o
              ? Gi.fromArray(o).transformDirection(this.matrix)
              : Gi.subVectors(Af, Hh).cross(lo.subVectors(Pf, Hh)).normalize());
          let d = this.vertices.length / 3;
          (this.vertex(Hh, Gi, s, a),
            this.vertex(Af, Gi, s, a),
            this.vertex(Pf, Gi, s, a),
            this.order.push(d, d + 1, d + 2),
            r &&
              (n3.fromArray(r).applyMatrix4(this.matrix),
              this.vertex(n3, Gi, s, a),
              this.order.push(d, d + 2, d + 3)));
        }
        frond(e, t, n, r, s, a, o, d = 0, l = 1, c = 0, h = 1) {
          let u = this.colors.length;
          this.face(e, t, n, r, 0, a, s);
          let f = this.order.length - 6;
          for (let m = f; m < this.order.length; m++) this.cutouts.push(this.order[m]);
          this.order.length = f;
          for (let [m, b, g] of [
            [0, d, c],
            [1, d, h],
            [2, l, h],
            [3, l, c],
          ])
            ((this.colors[u + m * 4] = Math.round(b * 255)),
              (this.colors[u + m * 4 + 1] = Math.round(g * 255)),
              (this.colors[u + m * 4 + 2] = Math.round(Math.min(255, o * 185))));
        }
        fabric(e, t, n, r, s, a, o, d, l) {
          let c = this.colors.length;
          this.face(e, t, n, r, 0, Zx);
          for (let [h, u, f] of [
            [0, s, o],
            [1, s, d],
            [2, a, d],
            [3, a, o],
          ])
            ((this.colors[c + h * 4] = Math.round(u * 255)),
              (this.colors[c + h * 4 + 1] = Math.round(f * 255)),
              (this.colors[c + h * 4 + 2] = l >> 16));
        }
        tri(e, t, n, r, s = this.surface, a) {
          this.face(e, t, n, null, r, s, a);
        }
        cap(e, t, n = this.surface, r = !0) {
          for (let s = 1; s < e.length - 1; s++)
            this.tri(e[0], e[r ? s + 1 : s], e[r ? s : s + 1], t, n);
        }
        connect(e, t, n, r = this.surface) {
          for (let s = 0; s < e.length; s++) {
            let a = (s + 1) % e.length;
            t[s] === t[a] ? this.tri(e[s], t[s], e[a], n, r) : this.face(e[s], t[s], t[a], e[a], n, r);
          }
        }
        sculpt(e, t, n, r = 12, s, a = 3) {
          let o = [],
            d = this.vertices.length / 3;
          for (let [c, [h, u, f, m = 0, b = 0]] of e.entries()) {
            let g = [];
            for (let p = 0; p < r; p++) {
              let L = (fe * p) / r,
                M = [m + u * Math.cos(L), h, b + f * Math.sin(L)];
              (s && s(M, L, c), g.push(new $(...M).applyMatrix4(this.matrix)));
            }
            if ((o.push(g), (c === 0 && a & 1) || (c === e.length - 1 && a & 2))) {
              (Gi.subVectors(g[2], g[0]).cross(lo.subVectors(g[1], g[0])).normalize(),
                c || Gi.negate());
              for (let L of g) this.vertex(L, Gi, te(t, e[c][5] ?? 1), n);
              let p = this.vertices.length / 3 - r;
              for (let L = 1; L < r - 1; L++)
                this.order.push(p, p + (c ? L + 1 : L), p + (c ? L : L + 1));
            }
          }
          let l = d + (a & 1 ? r : 0) + (a & 2 ? r : 0);
          for (let c = 0; c < o.length; c++) {
            let h = o[c],
              u = o[Math.min(o.length - 1, c + 1)],
              f = o[Math.max(0, c - 1)],
              m = te(t, e[c][5] ?? 1);
            for (let b = 0; b < r; b++) {
              let g = (b + 1) % r,
                p = (b + r - 1) % r;
              if (
                (Gi.subVectors(u[b], f[b]).cross(lo.subVectors(h[g], h[p])).normalize(),
                this.vertex(h[b], Gi, m, n),
                c === 0)
              )
                continue;
              let L = l + c * r;
              this.order.push(L + b - r, L + b, L + g, L + b - r, L + g, L + g - r);
            }
          }
        }
        round(e, t, n, r, s, a, o, d = Pt, l = 10, c = 6) {
          let h = [];
          for (let u = 0; u <= c; u++) {
            let f = (u / c - 0.5) * 3.04;
            h.push([t + s * Math.sin(f), r * Math.cos(f), a * Math.cos(f), e, n]);
          }
          this.sculpt(h, o, d, l);
        }
        loft(e, t, n, r, s = ee, a = 8, o = 0, d = 3) {
          let l;
          for (let c = 0; c < n.length; c++) {
            let [h, u, f, m = 0, b = 0] = n[c],
              g = [],
              p = [e + m, h, t + b];
            for (let L = 0; L < a; L++) {
              let M = (L * fe) / a + o;
              g.push(u === 0 && f === 0 ? p : [e + m + u * Math.cos(M), h, t + b + f * Math.sin(M)]);
            }
            (l ? this.connect(l, g, r, s) : d & 1 && this.cap(g, r, s, !1),
              c === n.length - 1 && d & 2 && u * f && this.cap(g, r, s),
              (l = g));
          }
        }
        cone(e, t, n, r, s, a, o, d = ee, l = 8, c = 3) {
          this.loft(
            e,
            n,
            [
              [t, r, r],
              [t + s, a, a],
            ],
            o,
            d,
            l,
            0,
            c,
          );
        }
        oval(e, t, n, r, s, a, o, d = ee, l = 9) {
          this.loft(
            e,
            n,
            [
              [-0.96, 0.32],
              [-0.49, 0.88],
              [0.18, 1],
              [0.75, 0.7],
              [1, 0.21],
            ].map(([c, h]) => [t + s * c, h * r, h * a]),
            o,
            d,
            l,
          );
        }
        hewn(e, t, n, r, s, a, o, d) {
          let l = this.point(e, t, n),
            c = ((l[0] * 3779 + l[1] * 37199 + l[2] * 9277 + r * 569 + a * 113) | 0) ^ 95817,
            h = () => ((c = (Math.imul(c, 1664525) + 1013904223) | 0), (c >>> 0) / 4294967296),
            u = r * 0.5,
            f = a * 0.5,
            m = s * 0.5,
            b = t + m,
            g = t - m,
            p = this.vertexStart,
            L = Math.min(u * 0.285, f * 0.285, m * 0.49, d * 1.24),
            M = [],
            v = [],
            A = [],
            P = [];
          for (let [E, _] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ]) {
            let S = h() < 0.194,
              x = S ? 2.34 + h() * 1.77 : 0.49 + h() * 1.12,
              I = Math.min(u * 0.63, L * (x + 0.58 * h())),
              C = Math.min(f * 0.62, L * (x + 0.49 * h()));
            for (let F = 0; F < 2; F++) {
              let J = (E === _) == (F === 1),
                j = J ? I : 0,
                V = J ? 0 : C,
                z = L * (0.31 + h() * 0.54),
                Q = L * (S ? 1.34 + h() * 0.58 : 0.37 + h() * 0.65);
              (M.push([e + E * (u - j - z), g, n + _ * (f - V - z)]),
                v.push([e + E * (u - j), g + z, n + _ * (f - V)]),
                A.push([e + E * (u - j - h() * 0.13), b - Q, n + _ * (f - V - h() * 0.13)]),
                P.push([e + E * (u - j - Q * 0.739), b, n + _ * (f - V - Q * 0.739)]));
            }
          }
          (this.cap(M, te(o, 0.61), ee, !1),
            this.connect(M, v, te(o, 0.69), ee),
            this.connect(v, A, te(o, 0.948), ee),
            this.connect(A, P, te(o, 1.09), ee),
            this.cap(P, o, ee),
            this.soften(p, e, t, n, u, m, f, 0.27));
        }
        block(e, t, n, r, s, a, o, d = ee, l = 0) {
          if (d === ee && l > 0.19 && r > 5 && s > 2.71 && a > 4)
            return this.hewn(e, t, n, r, s, a, o, l);
          let c = r * 0.5,
            h = a * 0.5,
            u = s * 0.5,
            f = Math.min(l * 1.23, c * 0.64, h * 0.64, u * 0.82),
            m = (p, L, M, v) =>
              v
                ? [
                    [e - p + v, L, n - M],
                    [e + p - v, L, n - M],
                    [e + p, L, n - M + v],
                    [e + p, L, n + M - v],
                    [e + p - v, L, n + M],
                    [e - p + v, L, n + M],
                    [e - p, L, n + M - v],
                    [e - p, L, n - M + v],
                  ]
                : [
                    [e - p, L, n - M],
                    [e + p, L, n - M],
                    [e + p, L, n + M],
                    [e - p, L, n + M],
                  ],
            b = m(c, t - u, h, f),
            g = m(c, t + u - f, h, f);
          if ((this.cap(b, o, d, !1), this.connect(b, g, o, d), f)) {
            let p = m(c - f * 0.8, t + u, h - f * 0.8, f * 0.48);
            (this.connect(g, p, te(o, 1.05), d), this.cap(p, o, d));
          } else this.cap(g, o, d);
        }
        timber(e, t, n, r, s, a = Z) {
          this.at(ta(e, t), () => this.block(0, 0, 0, n, 1, r, s, a));
        }
        rod(e, t, n, r, s = Z, a = n, o = 6) {
          this.at(ta(e, t), () => this.cone(0, -0.5, 0, n, 1, a, r, s, o));
        }
        done() {
          let e = new Hi();
          return (
            e.setAttribute('position', new li(this.vertices, 3)),
            e.setAttribute('normal', new li(this.normals, 3)),
            e.setAttribute('paint', new Vs(this.colors, 4, !0)),
            this.cutouts.length
              ? (this.order.length && e.addGroup(0, this.order.length, 0),
                e.addGroup(this.order.length, this.cutouts.length, 1),
                e.setIndex(this.order.concat(this.cutouts)),
                (this.cutouts = []))
              : e.setIndex(this.order),
            e.computeBoundingSphere(),
            (this.vertices = []),
            (this.colors = []),
            (this.order = []),
            (this.normals = []),
            e
          );
        }
      }));
    /** The same models with a third of the triangles, for phones. On a small screen nobody can count the sides of a post */
    Lite = class extends Rd {
      block(e, t, n, r, s, a, o, d = ee, l = 0) {
        super.block(e, t, n, r, s, a, o, d, Math.max(r, s, a) > 42 && d !== ee ? l : 0);
      }
      sculpt(e, t, n, r = 12, s, a = 3) {
        super.sculpt(e, t, n, r > 6 ? Math.max(6, Math.round(r * 0.55)) : r, s, a);
      }
      round(e, t, n, r, s, a, o, d = Pt, l = 10, c = 6) {
        super.round(e, t, n, r, s, a, o, d, l, Math.min(c, Math.max(r, s, a) > 6 ? 5 : 3));
      }
      loft(e, t, n, r, s = ee, a = 8, o = 0, d = 3) {
        let l = 0;
        for (let c of n) l = Math.max(l, c[1], c[2]);
        super.loft(e, t, n, r, s, Math.min(a, l < 1.6 ? 3 : l < 6 ? 5 : l < 16 ? 7 : 11), o, d);
      }
    };
  });
function f3() {
  let i = Qe(16751),
    e = document.createElement('canvas');
  ((e.width = 1024), (e.height = 1024));
  let t = e.getContext('2d');
  t.lineCap = 'round';
  let n = (o) => 'rgb(' + Math.round(N(o) * 255) + ' 0 0)',
    r = (o, d, l, c, h, u) => {
      ((t.strokeStyle = n(u)),
        (t.lineWidth = h),
        t.beginPath(),
        t.moveTo(o, d),
        t.lineTo(l, c),
        t.stroke());
    };
  r(256, 2, 251, 482, 8.3, 0.28);
  for (let o = 0; o < 22; o++) {
    let d = 18 + o * 20.88;
    for (let l of [-1, 1]) {
      let c = Math.min(479 - d, (1 - d / 608) * 292 * (0.67 + 0.37 * i())),
        h = l * c * (0.57 + i() * 0.23),
        u = c * (0.41 + i() * 0.24);
      r(256, d, 256 + h, d + u, 5.94 - o * 0.19, 0.34);
      for (let f = 0; f < 9; f++) {
        let m = 0.112 + f * 0.105,
          b = 256 + h * m,
          g = d + u * m,
          p = 0.37 * c * (1 - m * 0.54);
        for (let L of [-1, 1]) {
          let M = Math.atan2(u, h) + (0.46 + 0.4 * i()) * L,
            v = b + p * Math.cos(M),
            A = g + p * Math.sin(M);
          r(b, g, v, A, 3.94 - o * 0.13, 0.41 + 0.21 * m);
          let P = 0.341 + i() * 0.31;
          for (let E = 0; E < 13; E++) {
            let _ = b + ((v - b) * E) / 13,
              S = g + ((A - g) * E) / 13,
              x = 9 + i() * 18,
              I = M + (0.26 + i() * 0.739) * (E % 2 ? 1 : -1);
            r(_, S, _ + Math.cos(I) * x, S + Math.sin(I) * x, 2.57 + i() * 2.85, P + i() * 0.27);
          }
        }
      }
    }
  }
  (t.save(), t.translate(512, 0));
  let s = (o, d, l, c, h, u) => {
    (t.save(),
      t.translate(o, d),
      t.rotate(l),
      (t.fillStyle = n(u)),
      t.beginPath(),
      t.moveTo(0, 0),
      t.bezierCurveTo(c * 0.44, -h, c * 0.82, -h * 0.33, c, 0),
      t.bezierCurveTo(c * 0.52, h * 0.51, c * 0.36, h * 0.76, 0, 0),
      t.fill(),
      r(0, 0, c * 0.82, 0, 1.87, u * 0.64),
      t.restore());
  };
  for (let o = 0; o < 14; o++) {
    let d = Math.PI * 0.19 + i() * Math.PI * 0.62,
      l = 226 + i() * 147,
      c = 256 + l * Math.cos(d) * 0.74,
      h = 24 + l * Math.sin(d) * 1.08;
    r(256, 0, c, h, 2.85, 0.31);
    for (let u = 0; u < 12; u++) {
      let f = 0.35 + (0.67 * u) / 12,
        m = 32 + i() * 48,
        b = 256 + f * (c - 256),
        g = h * f;
      s(
        b,
        g,
        d + (u % 2 ? -1 : 1) * (0.34 + i() * 0.91),
        m,
        m * (0.45 + i() * 0.29),
        0.39 + i() * 0.36 + f * 0.17,
      );
    }
  }
  t.restore();
  for (let o of [0, 1]) {
    (t.save(), t.translate(o * 512, 512));
    for (let d = 0; d < 65; d++) {
      let l = 256 + (i() - 0.5) * 218,
        c = (l - 256) * 1.18 + (i() - 0.5) * 154,
        h = (0.28 + i() * 0.69) * (477 - 0.91 * Math.abs(c)),
        u = 5.3 + i() * 12.1,
        f = 0.38 + i() * 0.56;
      if (
        ((t.fillStyle = n(f)),
        t.beginPath(),
        t.moveTo(l - u, 0),
        t.quadraticCurveTo(l + c * 0.18 - u * 0.5, h * 0.67, l + c, h),
        t.quadraticCurveTo(l + c * 0.21 + u * 0.5, h * 0.67, l + u, 0),
        t.fill(),
        o && d % 4 === 2)
      )
        for (let m = 0; m < 6; m++)
          s(
            l + c * (1 - m * 0.089),
            h - m * 7.34,
            Math.atan2(h, c) + (m % 2 ? 1 : -1) * 0.37,
            21.66,
            11.9,
            0.961,
          );
    }
    t.restore();
  }
  let a = new js(e);
  return ((a.flipY = !1), (a.anisotropy = 2), (a.wrapS = a.wrapT = nr), a);
}
var Uf = ie(() => {
    'use strict';
    En();
    $t();
    ((If = `
vec2 branchUV(float id,vec2 p){
 vec2 page=id<24.?vec2(0.,0.):id<26.?vec2(1.,0.):vec2(id==27.?1.:0.,1.);
 return (.496*p)+.002+.5*page;
}
`),
      (p3 = `
attribute vec4 paint;
varying vec3 card;
${HERD_GLSL}
void main(){
 card=vec3(paint.xy,floor(255.*paint.w+.5));
 vec4 p=vec4(position,1.);
 #ifdef HERD
 p=herdMatrix()*p;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*p;
}`),
      (m3 = `
uniform sampler2D foliage;
varying vec3 card;
${If}
void main(){
 if(card.z>21.5&&card.z<28.5&&texture2D(foliage,branchUV(floor(card.z+.5),card.xy)).a<.366)discard;
 gl_FragColor=vec4(1.);
}`));
  });
var S3 = ie(() => {
    'use strict';
    Uf();
    ((Cf = `
attribute vec4 paint;
varying vec3 world, N, base;
varying float kind,scenery;
varying vec3 modelPoint;
varying vec4 lightSpace,castSpace;
uniform mat4 sunMatrix, castMatrix;
uniform float t, wind;
${HERD_GLSL}
void main(){
 vec4 pos=vec4(position,1.);
 vec3 norm=normal;
 scenery=1.;
 modelPoint=position;
 #ifdef HERD
scenery=0.;
mat4 placed=herdMatrix();
pos=placed*pos;
mat3 i=mat3(placed);
modelPoint*=vec3(length(i[0]),length(i[1]),length(i[2]));
norm=i*(norm/vec3(dot(i[0],i[0]),dot(i[1],i[1]),dot(i[2],i[2])));
 #endif
 pos=modelMatrix*pos;
 kind=floor(255.*paint.a+.5);
 world=pos.xyz;
 base=paint.rgb;
 N=normalize(mat3(modelMatrix)*norm);
 if(kind==18.) {
 float a=base.r*8.31-t*4.66+base.g*1.2;
 world.z+=base.r*wind*2.83*sin(a);
 world.y+=cos(a+t*.7)*wind*base.r*1.73;
 N=normalize(N+vec3(.45*cos(a),.24*sin(a),0.));
 }else if(kind==15.) {
 float loose=smoothstep(1.,28.,-position.y);
 float a=position.y*.243+position.x*.137+t*6.67;
 float ripple=wind*loose;
 // Ripple along the local cape normal even if the fighter turns.
 vec3 billow = vec3(0.,cos(a+t)*1.31+.51*sin(a*1.3),sin(a)*2.42+sin(a*1.71+t)*1.25);
 #ifdef HERD
  billow = mat3(placed)*billow;
 #endif
 world+=billow*ripple;
 N=normalize(N+vec3(.45*cos(a),.24*sin(a),0.)*.41*ripple);
 }else if(kind>21.5&&kind<28.5){
 float a=world.x*.039+world.z*.021+t*2.13;
 world.x+=base.g*wind*(sin(a)+.36*sin(a*1.41-t*.39))*(kind>25.5?1.11:1.62);
 world.z+=base.g*wind*cos(a)*.79;
 }else if(kind==5.||kind==6.||kind==16.){
 float a=world.x*.011+world.z*.023+t*1.86;
 world.x+=wind*(sin(a)+.4*sin(world.z*.088+t*2.))*(kind==6.?.53:1.24);
 }else if(kind==9.){
  float a=position.y*.53-t*8.+position.z*.57;
  float lift=max(0.,position.y*.055);
  world.x+=lift*(1.83*sin(a*.72)+.88*cos(a)+.82);
  world.y+=lift*1.71*sin(a+position.x);
  world.z+=lift*1.31*cos(a*.74-world.x*.061);
 }else if(kind==10.){
  world.y+=.52*sin(.05*world.z-t)+.33*sin(.08*world.x+t);
 }
 lightSpace=sunMatrix*vec4(world,1.);
 castSpace=castMatrix*vec4(world,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`),
      (g3 = `
varying vec3 world,N,base;
varying float kind,scenery;
varying vec3 modelPoint;
varying vec4 lightSpace,castSpace;
uniform vec3 sun, sky, bounce, sunlight, haze, eye, focus;
uniform float t, dark, rain, fog, falloff;
uniform highp sampler2DShadow shade, castMap;
uniform sampler2D grain, land, limestone, timber, crest;
uniform float castBias,castWeight;
uniform vec4 slab;
uniform float texel;
uniform vec4 fires[8];


float sat(float v){return clamp(v,0.,1.);}
// Perturb the geometric normal in the coordinate system of the projection.
vec3 bump(vec3 n,vec3 axis,vec2 slope){
 vec3 t0=axis.x>.5?vec3(0.,0.,1.):vec3(1.,0.,0.);
 vec3 t1=axis.y>.5?vec3(0.,0.,1.):vec3(0.,1.,0.);
 vec3 s=(t0*slope.x+t1*slope.y);
 return normalize(n+s-n*dot(n,s));
}
// Hardware PCF performs the four depth comparisons for each bilinear
// sample. The rotated pairs soften the penumbra without a full filter pass.
float shadow(vec3 n){
 vec3 p=lightSpace.xyz*.5+.5;
 if(any(lessThan(p,vec3(.002)))||any(greaterThan(p,vec3(.998))))return 1.;
 p.z-=texel*(.41+.99*(1.-sat(dot(n,sun))));
 vec3 a=texel*vec3(.86,.41,0.), b=vec3(-a.y,a.x,0.);
 #ifdef LITE
 return .5*(texture(shade,p+a)+texture(shade,p-a));
 #endif
 return .25*(texture(shade,p+a)+texture(shade,p-a)+texture(shade,p+b)+texture(shade,p-b));
}
float actors(vec3 n){
 #ifdef LITE
 return 1.;
 #endif
 if(castWeight<.1)return 1.;
 vec3 p=castSpace.xyz*.5+.5;
 if(any(lessThan(p,vec3(.003)))||any(greaterThan(p,vec3(.997))))return 1.;
 p.z-=castBias*(.59+1.57*(1.-sat(dot(n,sun))));
 vec3 d=vec3(.421,-.32,0.)/1024.;
 return .36+.32*(texture(castMap,p+d)+texture(castMap,p-d));
}
vec3 spec(vec3 n,vec3 l,vec3 v,float rough,vec3 f0) {
 vec3 h=normalize(v+l);
 float nl=sat(dot(n,l)),nh=sat(dot(n,h)),nv=max(.06,dot(n,v)),hv=sat(dot(h,v));
 float a=rough*rough, a2=a*a, f=(nh*a2-nh)*nh+1.;
 float D=a2/max(.0001,3.14159*f*f);
 float k=(rough+1.)*(rough+1.)*.125;
 float G=.25/max(.0001,(nl*(1.-k)+k)*(nv*(1.-k)+k));
 vec3 F=f0+(1.-f0)*pow(1.-hv,5.);
 return min(vec3(3.4),D*G*F*nl);
}
vec3 tone(vec3 c){
c=max(vec3(.0),c);
c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
return pow(sat(1.)*clamp(c,0.,1.),vec3(.48));
}
void main(){
 vec3 n=normalize(N);
 float id=floor(kind+.5);
 vec3 v=eye;
 vec3 m=modelPoint;
 vec3 k=abs(n);
 vec3 axis=k.y>max(k.x,k.z)?vec3(0.,1.,0.):k.x>k.z?vec3(1.,0.,0.):vec3(0.,0.,1.);
 vec2 tuv=axis.y>.5?m.xz:axis.x>.5?m.zy:m.xy;
 vec2 uv=(m.xz+vec2(.79,1.61)*m.y)*.0094;
 vec3 brush=texture2D(grain,uv).rgb;
 vec3 detail=texture2D(grain,uv*4.2).rgb;
 float patina=(brush.r-.5)*.205+(brush.b-.5)*.137+(detail.r-.5)*.145;
 float rough=.81;
 float metalness=0.;
 vec3 c=base;
 float wet=rain;
 float glow=0.;
 if(id==18.){
 // Village flags, the red byte of the colour says whose: teal = goat with a swallow tail, red = ram, straw yellow (above 236) = crow.
 vec2 uv=base.xy;
 vec2 a=abs(uv-.5);
 float who=base.b<.35?1.:base.b>.925?2.:0.;
 float notch=who==1.?.3*(1.-2.*a.y):0.;
 if(uv.x>1.-notch)discard;
 vec2 at=vec2((uv.x-(who==1.?.42:.5))/.56+.5,(uv.y-.5)/.8+.5);
 vec4 mark=texture2D(crest,vec2((clamp(at.x,.01,.99)+who)*.25,clamp(at.y,.01,.99)));
 bool inset=a.y<.47&&uv.x>.03&&uv.x<.97-notch&&(a.y>.41||uv.x<.07||uv.x>.925-notch);
 c=who==1.?vec3(.13,.47,.53):who==2.?vec3(.84,.68,.42):vec3(.35+base.b*.65,.135,.095);
 vec3 thread=who==2.?vec3(.16,.13,.15):vec3(1.,.907,.707);
 if(inset)c=mix(c,thread,.86);
 c=mix(c,thread,mark.r);
 c=mix(c,who==1.?vec3(.04,.24,.29):who==2.?vec3(.93,.42,.12):vec3(.52,.05,.04),mark.g);
 patina*=.35;
 if(dot(n,v)<0.)n=-n;
 glow=.043;
 c*=.91+.085*cos(uv.x*29.-t*2.+uv.y);
 }else if(id==13.){
 vec2 st=(world.xz-slab.xy)*slab.zw;
 vec4 tex=texture2D(land,st);
 c=tex.rgb*base;
 float dirt=tex.a;
 vec4 gravel=texture2D(limestone,m.xz*.0097);
 rough=.91-.34*wet+.16*(gravel.a-.5);
 n=bump(n,axis,(gravel.rg-.5)*.32);
 float worn=smoothstep(.62,.86,gravel.a+.21*(brush.b-.5));
 c=mix(c,vec3(.458,.371,.269),worn*.31);
 patina+=.599*(gravel.b-.5)+.071*(gravel.a-.5);
 } else if(id==0.||id==12.){
 vec4 grit=texture2D(limestone,tuv*.0123);
 vec4 seam=texture2D(limestone,tuv.yx*vec2(.0061,.0056)+.38);
 n=bump(n,axis,(grit.rg-.5)*.285+(seam.gr-.5)*.095);
 float powder=smoothstep(.61,.91,grit.a+.36*(brush.b-.54)+.25*(seam.a-.5));
 float stain=smoothstep(.4,.91,1.-seam.a+.27*(grit.a-.5));
 patina+=.41*(grit.b-.5)+.245*(seam.b-.5)+.061*powder-.136*stain;
 c*=mix(vec3(1.),vec3(1.056,.967,.807),powder*.81+stain*.29);
 rough=(id==0.?.759:.571)-.29*wet+.23*(grit.a-.5);
 }else if(id==1.) {
 vec2 cut=axis.y>.5?tuv:tuv.yx;
 vec4 oak=texture2D(timber,cut*vec2(.00687,.0187));
 vec4 stain=texture2D(limestone,tuv*.0127);
 vec2 slope=axis.y>.5?oak.rg:oak.gr;
 n=bump(n,axis,(slope-.5)*.402+(stain.rg-.5)*.09);
 c=mix(c,vec3(.564,.508,.433),smoothstep(.43,1.,oak.a+.21*(brush.b-.5))*.537);
 patina+=.676*(oak.b-.5)+.133*(stain.b-.5);
 rough=.69-.27*wet+.17*(oak.a-.5);
 }else if(id==2.||id==3.) {
 vec4 scar=texture2D(limestone,tuv*.0159);
 vec4 mill=texture2D(timber,tuv*vec2(.0091,.0179));
 float oxide=smoothstep(.517,.824,scar.a+.28*(mill.a-.5)+.145*(brush.r-.5));
 float rust=oxide*(id==2.?.72:.24)*mix(.97,.18,smoothstep(.47,.7,c.b));
 c=mix(c,id==2.?vec3(.463,.238,.132):vec3(.227,.181,.073),rust);
 n=bump(n,axis,(scar.rg-.5)*(.19+.31*rust)+(mill.rg-.5)*.086);
 metalness=(id==2.?.867:.69)*(1.-rust);
 rough=.308+.446*rust+.127*(scar.b-.5)+.16*(mill.a-.5);
 patina=.27*patina+.252*(mill.b-.5)+.319*(scar.b-.5);
 }else if(id==4.||id==15.) {
 vec4 thread=texture2D(timber,(m.xz+vec2(-.33,.82)*m.y)*.032);
 patina+=.367*(thread.b-.5);
 n=bump(n,axis,(thread.rg-.5)*.11);
 rough=.784+.18*(thread.a-.5);
 if(id==15.&&dot(n,v)<0.)n=-n;
 }else if(id==19.||id==20.){
 vec4 grainy=texture2D(timber,tuv.yx*.043);
 n=bump(n,axis,(grainy.gr-.5)*.291);
 patina+=.61*(grainy.b-.5);
 rough=id==19.?.523:.657;
 }else if(id==5.||id==6.||id==16.) {
 if(n.y<0.)n=-n;
 n=normalize(n+vec3(0.,.46,0.));
 patina*=.85;
 }else if(id==7.) {rough=.51;patina*=.19;}
 else if(id==8.) {glow=1.73;patina=0.;}
 else if(id==21.){
 vec4 crust=texture2D(limestone,tuv*.052);
 float heat=clamp(crust.a*.51+.31*crust.b+.29*detail.g+.085*cos(t*4.+m.x),0.,1.);
 c=mix(vec3(.139,.074,.054),vec3(.937,.35,.046),smoothstep(.37,.61,heat));
 glow=.171+1.56*smoothstep(.49,.89,heat);
 patina=0.;
 }
 else if(id==9.) {
 float pulse=.7*texture2D(grain,m.xy*.059+vec2(0.,-t*1.81)).r+.3*detail.g;
 float f=clamp(m.y*.041+.51*(pulse-.5),0.,1.);
 c=mix(vec3(1.,.586,.129),vec3(.932,.132,.012),f);glow=3.12-1.49*f;patina=0.;
 }
 else if(id==10.) {
  vec3 flow=texture2D(grain,vec2(uv.x*1.65-t*.065,uv.y*3.+t*.12)).rgb;
  n=normalize(vec3((flow.x-.5)*.25,1.,(flow.b-.5)*.617));
  c=mix(c,vec3(.67,.89,.95),smoothstep(.60,.85,flow.g)*.44);
  rough=.237;
  patina*=.36;
 }else if(id==11.) {patina*=.24;rough=.63;}
 else if(id==14.) {glow=.55;patina*=.12;}
 // Read broad brush planes at play distance. Reserve fine contrast
 // for the metal trim, faces and the edge of the blade.
 if(id==0.)c=mix(c,c*vec3(.85,.96,1.12),.61-.31*n.y);
 if(id==12.)c=mix(c,c*vec3(1.21,.861,.86),.63);
 if(id==1.)c*=vec3(1.088,.945,.897);
 c*=max(.1,1.+patina*(id==13.?.43:.58));
 c*=c;
 float lit=min(shadow(n),actors(n));
 float nl=dot(n,sun);
 float diffuse=mix(sat(nl*.813+.187),smoothstep(-.145,.85,nl),.38);
 float hemi=n.y*.48+.52;
 vec3 ambient=mix(bounce,sky,hemi);
 float clouds=texture2D(grain,vec2((world.x-world.y*.51+world.z*.46)*.00097,(world.z+world.y*.37)*.00066)).r;
 float direct=.79+.28*smoothstep(.23,.64,clouds);
 vec3 radiance=ambient+sunlight*lit*diffuse*direct;
 if(id==11.||id==4.||id==20.)radiance+=sunlight*(.107+.28*max(-nl,0.))*lit;
 if(id==11.)radiance+=vec3(.227,.122,.094);
 // Sky wrap and a narrow warm kicker keep the moving contours readable
 // against both the sunlit road and the deep blue mountain shadow.
 if(scenery<.5){
 float wrap=sat(.44+.46*n.y+.2*dot(n,v));
 radiance+=vec3(.061,.086,.147)*wrap;
 }

 float rim=pow(1.-max(0.,dot(n,v)),3.);
 vec3 f0=mix(vec3(.036),c,metalness);
 vec3 glint=spec(n,sun,v,rough,f0)*sunlight*lit;
 if(metalness>0.) {
 vec3 reflected=reflect(-v,n);
 float stripe=1.-smoothstep(.0,.17+rough*.21,abs(reflected.y-.28+reflected.x*.25));
 float shine=smoothstep(.03,.14,reflected.y)*.68+.17+.87*stripe;

 glint+=mix(haze,sky,.45)*f0*(shine+1.2*pow(sat(dot(reflected,sun)),8.));
 // A polished cutting edge reflects the sky even on the shaded side.
 if(scenery<.5 && id==2.)glint+=vec3(.28,.36,.48)*smoothstep(.64,.89,c.b)*(1.-.5*dark);
 }
 vec3 bloom=vec3(0.);
 #ifdef LITE
 const int LAMPS=5;
 #else
 const int LAMPS=8;
 #endif
 for(int i=0;i<LAMPS;i++){
  vec4 lamp=fires[i];
  vec3 delta=lamp.xyz-world;
  float d2=dot(delta,delta);
  float r=abs(lamp.w);
  if(d2>=r*r)continue;
  float q=d2/(r*r);
  vec3 l=delta*inversesqrt(d2+.00001);
  vec3 tint=lamp.w>0.?vec3(1.,.218,.035):vec3(.142,.78,1.);
  vec3 light=tint*(1.-q)*(1.-q)*(.128/(q+.057))*(.98+.04*sin(t*8.+lamp.x));
  radiance+=light*sat(dot(l,n)*.89+.131);
  if(metalness>.1||rough<.57)glint+=light*spec(n,l,v,rough,f0);
  bloom+=light*(.0013+.002*dark);
 }
 vec3 outC=c*(1.-metalness*.72)*radiance+glint + c*glow+bloom;
 outC+=rim*(.02+.041*dark)*vec3(.29,.55,1.)*(.18+hemi);
 if(scenery<.5 && (id==4.||id==11.||id==15.||id==19.||id==20.)){
 float kick=smoothstep(.38,.93,1.-sat(dot(v,n)))*smoothstep(-.36,.77,n.y+dot(n,sun)*.58);
 outC+=kick*mix(vec3(.153,.09,.043),vec3(.043,.127,.29),dark);
 outC+=c*(.137+.105*hemi);
 }
 if(id==10.){
  vec3 scatter=vec3(.0017,.068,.081);
  float glancing=pow(1.-sat(dot(n,v)),4.);
  vec3 sheen=haze*(.018+.41*glancing)*(.34+.66*lit);
  outC=c*vec3(.394,.864,1.027)*radiance+glint*.72+scatter*(.38+.53*lit)+sheen;
 }
 if(id==11.||id==4.)outC+=c*vec3(.12,.093,.059);
 if(id==5.||id==6.||(id>21.5&&id<28.5))outC+=c*sunlight*.141*lit;
 float range=dot(focus-world,eye);
 float air=clamp((range-45.)*falloff,0.,1.);
 float mist=clamp(fog*air*(.91+.09*brush.b)+.044*dark+.018,0.,.97);
 vec3 rgb=tone(outC);
 if(id==9.){
 // A hot inner core gives way to a thin orange edge on the outside.
 // Light from one flame must not clip its neighbour to white.
 float heat=smoothstep(.04,.63,c.g*1.79+.071*brush.r);
 rgb=mix(vec3(.995,.191,.013),vec3(1.,.659,.139),heat);
 }
 if(id==21.)rgb=mix(rgb,vec3(1.,.364,.063),smoothstep(.76,1.6,glow)*.58);
 gl_FragColor=vec4(mix(rgb,haze,mist),1.);
}`),
      (b3 = `
varying vec3 world,N,base;
varying float kind;
varying vec4 lightSpace;
uniform vec3 sun,sky,bounce,sunlight,haze,eye,focus;
uniform sampler2D foliage;
uniform highp sampler2DShadow shade;
uniform float fog,falloff,dark;
uniform vec4 fires[8];
${If}
void main(){
float id=floor(kind+.5);
vec4 sil=texture2D(foliage,branchUV(id,base.xy));
if(sil.a<.273)discard;
float blade=clamp(sil.r/max(.163,sil.a),0.,1.);
vec3 colour=id==22.?vec3(.143,.343,.268):id==23.?vec3(.709,.819,.925):id==24.?vec3(.294,.484,.137):id==25.?vec3(.75,.319,.073):id==26.?vec3(.334,.503,.171):id==27.?vec3(.58,.469,.231):vec3(.527,.665,.747);
float fade=smoothstep(.08,.76,base.g);
vec3 c=colour*(base.b*(.957+blade*.69)*(.722+.425*fade));
if(id==22.||id==24.||id==26.) c=mix(c*vec3(.64,.91,1.21),c*vec3(1.41,1.07,.845),fade*fade);
vec3 n=normalize(N+vec3(.23*(sil.r-.5),.19+.31*blade,.0));
vec3 q=lightSpace.xyz*.5+.5;
float lit=texture(shade,vec3(q.xy,q.z-.00092));
vec3 light=mix(bounce,sky,n.y*.49+.5)+sunlight*lit*max(.13,.19+dot(n,sun)*.84);
for(int i=0;i<3;i++){
  vec4 lamp=fires[i]; vec3 a=lamp.xyz-world;
  float k=max(0.,1.-dot(a,a)/max(1.,lamp.w*lamp.w));
  light+=k*k*(lamp.w>0.?vec3(.65,.18,.03):vec3(.07,.3,.49));
}
vec3 radiance=c*c*(light+vec3(.073,.171,.207)*(.51+.49*fade));
if(id==22.||id==24.) radiance+=vec3(.012,.03,.025)*fade*lit;
vec3 rgb=sqrt(clamp((radiance*(2.51*radiance+.03))/(radiance*(2.43*radiance+.59)+.14),0.,1.));
float mist=clamp(fog*clamp((dot(focus-world,eye)-45.)*falloff,0.,1.)+.044*dark+.018,0.,.97);
gl_FragColor=vec4(mix(rgb,haze,mist),1.);
}`),
      (L3 = `
varying vec2 st;
void main() {st=uv;gl_Position=vec4(position.xy,0.,1.);}
`),
      (M3 = `
uniform sampler2D image;
uniform vec2 offset;
uniform bool bright;
uniform sampler2D depthMap,density;
uniform highp sampler2DShadow shade;
uniform mat4 viewToLight;
uniform vec4 clouds;
uniform float rayTime;
varying vec2 st;
float scatter(){
 float z=texture2D(depthMap,st).r;
 if(z>.993)return .13;
 vec3 q=(viewToLight*vec4(st*2.-1.,z*2.-1.,1.)).xyz*.5+.5;
 vec3 path=-viewToLight[2].xyz/9000.;
 vec2 dir=normalize(path.xy);
 // The height of the visible surface in camera space. Shorter rays
 // above high parapets keep distant sky separate from the lower haze.
 float height=clouds.y + clouds.z*(4199.-z*9000.);
 float span=mix(213.,143.,clouds.w);
 float dz=span/8.;
 // Interleaved steps break up banding at the edge of a long cast shadow.
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec3 a=q+path*(jitter+.21)*dz;
 float sum=0.;
 for(int k=0;k<8;k++){
 sum+=texture(shade,a)*(.183-.016*float(k));
 a+=path*dz;
 }
 vec2 sun=(q.xy-.5)*clouds.x;
 float u=dot(sun,vec2(dir.y,-dir.x));
 vec2 uv=vec2(u*.00211,rayTime*.0063);
 vec3 bank=texture2D(density,uv).rgb;
 float strands=texture2D(density,uv*vec2(1.367,.61)+.265).b;
 float dust=mix(.11,1.,smoothstep(.378,.756,.63*bank.r+.37*strands));
 return dust*(.157+.843*sum*sum)*mix(1.,.38,smoothstep(103.,317.,height));
}
vec3 readTap(vec2 p) {
 vec3 c=texture2D(image,p).rgb;
 if (bright)c*=smoothstep(.74,.99,max(max(c.r,c.g),c.b))*.90+smoothstep(.71,.96,dot(c,vec3(.27,.62,.11)))*.34;
 return c;
}
void main(){
 vec2 d=offset;
 vec3 sum=readTap(st)*.23;
 sum+=(readTap(st+d*1.27)+readTap(st-d*1.27))*.28;
 sum+=(readTap(st+d*3.14)+readTap(st-d*3.14))*.105;
 float haze;
 #ifdef LITE
 haze=0.;
 #else
 if(bright)haze=scatter();
 else haze=texture2D(image,st).a*.54+(texture2D(image,st+d*.81).a+texture2D(image,st-d*.81).a)*.23;
 #endif
 gl_FragColor=vec4(sum,haze);
}
`),
      (v3 = `
uniform sampler2D image,glow,depthMap,grain,bodies,fighters;
uniform vec2 watch[2];
uniform vec2 delta;
uniform float time,night,portrait,film,veil,hurt,scale,upscale,shafts;
uniform vec3 tint;
varying vec2 st;
// Orthographic horizon pairs cancel on a plane, including a tilted
// staircase or roof. Near contact with a step, one side remains open.
float horizon(vec2 dir,float z,float r){
 vec2 shift=dir*delta*scale*r;
 float a=(z-texture2D(depthMap,st+shift).x)*9000.;
 float b=(z-texture2D(depthMap,st-shift).x)*9000.;
 vec2 s=vec2(a,b);
 vec2 h=s*inversesqrt(s*s+vec2(r*r));
 h*=1.-smoothstep(vec2(19.),vec2(69.),abs(s));
 return max(.0,h.x+h.y-.087);
}
// Reconstruct only high-contrast edges. Smooth sub-pixel wires and blades
// along their tangent without washing gravel or the separate vector HUD.
float lum(vec3 c){return dot(c,vec3(.25,.63,.12));}
vec3 aa(vec3 c){
 vec2 q=delta*.662;
 float nw=lum(texture2D(image,st+vec2(-q.x,q.y)).rgb);
 float se=lum(texture2D(image,st+vec2(q.x,-q.y)).rgb);
 float ne=lum(texture2D(image,st+q).rgb);
 float sw=lum(texture2D(image,st-q).rgb);
 float light=lum(c),hi=max(light,max(max(nw,ne),max(sw,se))),lo=min(light,min(min(nw,ne),min(sw,se)));
 float amount=smoothstep(.043,.14,hi-lo);
 // Bring back the midtone contrast lost to bilinear upscaling, using the
 // existing four samples. Limit the luma change at bright silhouettes.
 float detail=light-.25*(nw+se+ne+sw);
 float lift=upscale*clamp(.46*detail,-.043,.043);
 if(amount<.021)return c+lift;
 vec2 line=vec2(nw+ne-sw-se,nw+sw-ne-se);
 line*=delta/(max(abs(line.x),abs(line.y))+.022);
 vec3 near=.5*(texture2D(image,st-line*.521).rgb+texture2D(image,st+line*.521).rgb);
 return mix(c,near,amount*.809)+lift;
}
void main(){
 vec3 c=aa(texture2D(image,st).rgb);
 vec3 bleed=texture2D(glow,st).rgb;
 vec2 p=st-.5;
 #ifndef LITE
 float z=texture2D(depthMap,st).x;
 vec2 a=vec2(.949,.316),b=vec2(-a.y,a.x),l=vec2(.463,.886),r=vec2(-l.y,l.x);
 float shade=(horizon(a,z,1.38)+horizon(b,z,1.38))*.078;
 shade+=(horizon(l,z,3.43)+horizon(r,z,3.43))*.097;
 shade+=(horizon(a,z,7.54)+horizon(b,z,7.54))*.084;
 shade+=(horizon(l,z,15.69)+horizon(r,z,15.69))*.051;
 c*=1.-min(shade,.54)*vec3(.97,.83,.65);
 if(portrait>.1){
 float dof=smoothstep(125.,430.,abs(z*9000.-4146.));
 vec2 radius=(.43+2.68*dof)*delta;
 vec3 blurred=2.*c;
 for(int i=0;i<9;i++){
   float alpha=float(i)*2.399963;
   vec2 h=vec2(cos(alpha),sin(alpha))*radius*(1.-float(i)*.065);
   blurred+=texture2D(image,st+h).rgb;
 }
 c=mix(c,blurred/11.,smoothstep(.0,.32,dof));
 }
 #endif
 c+=bleed*(.061+.08*night)*(1.0-c*.63);
 #ifndef LITE
 float beams=texture2D(glow,st).a*shafts;
 float light=beams*(.14+.86*smoothstep(.16,.995,st.y));
 light*=.69+.61*smoothstep(.0,.56,st.x);
 light*=mix(1.26,.81,smoothstep(.04,.61,dot(c,vec3(.22,.57,.21))));
 c+=mix(vec3(.99,.844,.569),vec3(.871,.826,.768),night*.63)*light*(.189+portrait*.038)*(1.-night*.132);
 #endif
 c*=tint;
 c=(c-.42)*vec3(1.033,1.016,1.009)+.42;
 // Low-amplitude advection through the same noise tile as the stone wear.
 // Compositing mist here avoids re-rasterising large transparent canvas gradients.
 if(veil>.01){
  vec2 drift=vec2(st.x*.63-time*.012,st.y*1.64+time*.006);
  float layer=texture2D(grain,drift).r*.62+texture2D(grain,drift*vec2(1.83,1.24)+time*.007).b*.38;
  float strength=veil*smoothstep(.31,.82,layer)*(.25+.75*smoothstep(.34,1.,st.y));
  c=mix(c,vec3(.57,.76,.86),strength);
 }
 c*=1.-(.212+portrait*.203)*smoothstep(.04,.48,dot(p,p));
 #ifndef LITE
 float behind=texture2D(bodies,st).r;
 float mask=smoothstep(6.,16.,(behind-z)*9000.)*step(behind,.975);
 if(mask>.01){
 // Only the exact pixels that hide a fighter become translucent. A tree
 // remains intact around the limbs. This also works for bridges and roofs.
 float r=min(length((st-watch[0])/delta),length((st-watch[1])/delta))/scale;
 float closeup=1.-smoothstep(48.,97.,r);
 vec2 w=delta*1.23;
 float farthest=max(max(texture2D(bodies,st+w).r,texture2D(bodies,st-w).r),
  max(texture2D(bodies,st+vec2(w.x,-w.y)).r,texture2D(bodies,st+vec2(-w.x,w.y)).r));
 float line=smoothstep(.06,.13,farthest-behind);
 vec3 reveal=texture2D(fighters,st).rgb;
 vec3 rim=mix(vec3(.718,.802,.95),vec3(1.,.776,.408),closeup);
 c=mix(c,mix(reveal,rim,line*.59),mask*(.533+.38*closeup));
 }
 #endif
 c=mix(c,vec3(1.,.098,.065),hurt*.57*smoothstep(.06,.52,dot(p,p)));
 float value=dot(c,vec3(.242,.651,.107));
 c=mix(vec3(value),c,1.083);
 c+=mix(vec3(.024,.041,.092),vec3(.052,.023,.01),smoothstep(.15,.74,value))*(1.-c);
 c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*film;
 gl_FragColor=vec4(c,1.);
}`));
  });
function x3(i, e, t, n) {
  let r = new Uint8Array(cs * 4);
  for (let a = 0; a < cs; a++) {
    let o = a & Dd,
      d = a >> 9,
      l = i[kh(o - 1, d)] - i[kh(o + 1, d)],
      c = i[kh(o, d - 1)] - i[kh(o, d + 1)];
    ((r[a * 4] = 255 * N(0.5 + l * n)),
      (r[a * 4 + 1] = 255 * N(0.5 + c * n)),
      (r[a * 4 + 2] = 255 * N(e[a])),
      (r[a * 4 + 3] = 255 * N(t[a])));
  }
  let s = new rs(r, zi, zi);
  return (
    (s.generateMipmaps = !0),
    (s.wrapS = s.wrapT = is),
    (s.magFilter = xi),
    (s.minFilter = Pn),
    (s.needsUpdate = !0),
    s
  );
}
function T3() {
  let i = Qe(15822),
    e = Float32Array.from({ length: cs }, () => i() - 0.5),
    t = (h, u, f, m = f) => {
      let b = (h * f) / zi,
        g = (u * m) / zi,
        p = Math.floor(b),
        L = Math.floor(g),
        M = wf(b - p),
        v = wf(g - L),
        A = (p + f) % f,
        P = (A + 1) % f,
        E = ((L + m) % m) * zi,
        _ = ((((L + m) % m) + 1) % m) * zi;
      return Bt(Bt(e[A + E], e[P + E], M), Bt(e[A + _], e[P + _], M), v);
    },
    n = new Float32Array(cs),
    r = new Float32Array(cs),
    s = new Float32Array(cs),
    a = 7,
    o = () => Float32Array.from({ length: a * a }, () => i()),
    d = o(),
    l = o();
  for (let h = 0; h < cs; h++) {
    let u = h & Dd,
      f = h >> 9,
      m = t(u, f, 6),
      b = t(u + 41, f, 16),
      g = t(u, f, 27),
      p = t(u, f + 24, 70),
      L = t(u, f, 124),
      M = t(u, f, 292),
      v = ((u + 21 * m + 6 * g + 3 * p + 2 * L + M) * a) / zi,
      A = ((f + 18 * b + 5 * p + 4 * L + M) * a) / zi,
      P = 8,
      E = 8;
    for (let j = Math.floor(A) - 1; j <= Math.floor(A) + 1; j++)
      for (let V = Math.floor(v) - 1; V <= Math.floor(v) + 1; V++) {
        let z = ((j + a) % a) * a + ((V + a) % a),
          Q = v - V - d[z],
          be = A - j - l[z],
          Le = Q * Q + be * be;
        Le < P ? ((E = P), (P = Le)) : Le < E && (E = Le);
      }
    let _ = Math.sqrt(E) - Math.sqrt(P),
      S = e[h],
      x = N(1 - 14 * _) * N(0.32 - 2.6 * b + 1.2 * p),
      I = x * x,
      C = N(-(M + 0.24 * S + L * 0.61 + 0.15) * 4),
      F = 0.105 * Math.tanh(19 * (g + 0.23 * L + 0.24 * b)),
      J = N(2.36 * (b * 0.36 + g * 0.21 + p * 0.47 + L * 0.68 + M * 0.76 + 0.33 * S - 0.16));
    ((n[h] =
      0.37 * m +
      0.32 * b +
      F +
      0.197 * g +
      0.15 * p +
      0.102 * L +
      0.064 * M -
      0.3 * x -
      0.12 * C -
      0.23 * I +
      0.022 * S),
      (r[h] =
        0.502 +
        0.15 * m +
        0.164 * b +
        0.141 * g +
        0.133 * p +
        0.143 * L +
        0.146 * M +
        0.225 * S -
        0.25 * x -
        0.42 * I +
        0.48 * F -
        0.194 * C +
        0.123 * J),
      (s[h] = N(0.49 + 0.45 * m + 0.41 * b + 0.46 * g + 0.38 * p + 0.22 * L + 0.14 * S - 0.48 * x)));
  }
  let c = x3(n, r, s, 1.26);
  for (let h = 0; h < cs; h++) {
    let u = h & Dd,
      f = h >> 9,
      m = t(u, f, 5, 8),
      b = t(u, f, 7, 19),
      g = (u + 37 * Math.sin((6.283185 * f) / zi)) / zi,
      p = t(u + 21, f, 5, 13),
      L = 14 * m + 6 * b + 1.85 * t(u, f, 11, 54) + 2.03 * Math.sin(6.283185 * g),
      M = f + L + 25 * wf(N(6 * (p - 0.27))),
      v = t(u, M, 7, 49),
      A = t(u, M, 11, 122),
      P = t(u, M, 26, 236),
      E = t(u, M, 58, 497),
      _ = Math.sin(M * 0.5645 + 1.14 * v + 0.72 * A),
      S = N(2.4 * (_ - 0.56)),
      x = N((-0.282 - A - 0.34 * v - 0.4 * E) * 4.2),
      I = N((p - 0.39) * 13.01),
      C = e[h];
    ((n[h] =
      0.12 * m +
      0.19 * v +
      0.15 * A +
      0.13 * P +
      0.058 * E +
      0.033 * C -
      0.158 * S -
      0.33 * x -
      0.25 * I),
      (r[h] =
        0.53 +
        0.226 * m +
        0.227 * v +
        0.213 * A +
        0.181 * P +
        0.161 * E +
        0.192 * C -
        0.128 * S -
        0.36 * x -
        0.43 * I),
      (s[h] = 0.55 + 0.43 * m + 0.41 * b + 0.23 * E + 0.25 * C - 0.26 * x));
  }
  return { limestone: c, timber: x3(n, r, s, 0.794) };
}
var A3 = ie(() => {
    'use strict';
    En();
    $t();
    ((zi = 512),
      (Dd = zi - 1),
      (cs = zi * zi),
      (wf = (i) => i * i * (3 - 2 * i)),
      (kh = (i, e) => (i & Dd) + (e & Dd) * zi));
  });
var P3 = ie(() => {
    'use strict';
    Fh = class {
      area;
      time = 0;
      count = 0;
      misses = 0;
      warmup = 3;
      software;
      constructor(e = !1) {
        ((this.software = e), (this.area = e ? 615e3 : 412e4));
      }
      scale(e, t, n) {
        let r = this.software ? 0.74 : Math.min(1.5, n || 1);
        return Math.min(r, Math.sqrt(this.area / (e * t)));
      }
      observe(e, t, n) {
        if (e <= 0 || !Number.isFinite(e)) return !1;
        if (this.warmup > 0) return (this.warmup--, !1);
        if (((this.time += Math.min(e, 0.067)), e > 1 / 49 && this.misses++, ++this.count < 24))
          return !1;
        let r = this.count / this.time,
          s = this.misses >= 3 && r < 56;
        if (((this.time = this.count = this.misses = 0), !s)) return !1;
        let a = t * n,
          o = Math.max(this.software ? 278e3 : 112e4, a * Math.max(0.56, (0.86 * r) / 60));
        return o >= Math.min(this.area, a) * 0.97 ? !1 : ((this.area = o), (this.warmup = 3), !0);
      }
    };
  });
function Wx(i, e, t, n, r = 1) {
  for (let s = 0; s < 12; s++) {
    let o = (((i.time * 0.24 + s / 12 + e * 0.11) % 1) + 1) % 1,
      d = r * (6 + o * 31);
    i.dust.add(
      e + r * o * (44 + 10 * Math.sin(e + o * 9 - i.time * 0.6)),
      t + r * o * 95,
      n + o * 8,
      d,
      d * 0.82,
      12763066,
      0.19 * (1 - o),
      -2.3,
    );
  }
}
function Kx(i) {
  for (let e = 0; e < 7; e++) {
    let t = (fe * e) / 7,
      n = e ? 4.8 * Math.cos(t) : 0,
      r = e ? 4.77 * Math.sin(t) : 0,
      s = e ? 10.4 + 2.6 * (e % 4) : 25;
    i.sculpt(
      [
        [-1, 1.72, 1.69, n, r],
        [2, 2.88, 2.88, n, r],
        [s * 0.29, 2.54, 2.22, n * 0.81, r * 1.04],
        [s * 0.57, 1.93, 1.81, 0.91 * n - 1.17, r * 0.67],
        [s * 0.88, 0.54, 0.61, 0.68 * n + 0.27, r * 0.63],
        [s, 0.078, 0.081, n * 0.86 + 1.18, 0.77 * r],
      ],
      16744763,
      s3,
      7,
    );
  }
}
function Id(i, e, t, n, r = 1, s = 129 * r) {
  let a = i.time + n * 33,
    o = 1 + 0.21 * Math.sin(a * 11) + 0.13 * Math.sin(a * 6.3);
  (i.lamp(e, t + 12 * r, n, s, !1, 1.5),
    i.put(
      'fire',
      De(e, t, n, a * 1.4, 0.09 * Math.sin(a * 5), -0.14 * Math.cos(a * 8), r, o * r, r),
      Kx,
    ),
    i.sparks.add(e, t + 9 * r, n + 3 * r, 47 * r, 48 * r, 16734995, 0.367, -3.1),
    i.sparks.add(e, t + 6 * r, n + 7 * r, 12 * r, 17 * r * o, 16745764, 0.41, -1.5));
  for (let d = 0; d < 6; d++) {
    let l = (a * 0.76 + d * 0.17 + 1e6) % 1;
    i.sparks.add(
      e + r * l * (9 + 12 * Math.cos(d * 7 + l * 8)),
      t + r * (9 + 42 * l),
      n + r * (6 - d),
      r * 0.96,
      r * 2.3,
      16759374,
      0.95 * (1 - l * l),
      0,
      -0.41,
    );
  }
}
function Gt(i, e, t, n, r, s = 1) {
  i.at(De(e, t, n, 0, 0, 0, s), () => {
    (i.cone(0, -7, 0, 5, 2.8, 5.6, dt, me, 6),
      i.cone(0, -4.5, 0, 4.1, 9, 4.4, 16756030, cn, 6),
      i.cone(0, 4.5, 0, 6.1, 4, 2, 6175271, me, 6),
      i.cone(0, 8.5, 0, 1.1, 2, 1, Ne, Se));
    for (let a = 0; a < 6; a++) {
      let o = (fe * a) / 6;
      i.cone(Math.cos(o) * 4.6, -5, Math.sin(o) * 4.6, 0.48, 10, 0.51, dt, me, 4);
    }
    r.at(i, 0, 0, 3, 'window', s * 1.22);
  });
}
function y3(i, e, t = 55) {
  (i.block(0, t / 2 - 3, 0, 5, t + 8, 5, yt, Z, 0.7),
    i.block(6, t - 4, 0, 24, 4, 4, vi, Z, 0.67),
    i.timber([1, t - 17, 0], [11, t - 4, 0], 2.2, 3, yt),
    i.block(0, t - 8, 0, 5.8, 3, 5.8, dt, me),
    i.block(0, 4, 0, 8.8, 10, 8.8, 8419180, ee, 1.3),
    i.rod([16, t - 4, 0], [16, t - 12, 0], 0.52, dt, me),
    Gt(i, 16, t - 20, 0, e));
}
function Bf(i, e) {
  let t = Qe(513);
  i.cone(0, -2, 0, 20, 4, 17, 2893349);
  for (let n = 0; n < 11; n++) {
    let r = (n * fe) / 11;
    i.atPoint(16 * Math.cos(r), 0, 16 * Math.sin(r), -r, () =>
      i.block(0, 1, 0, 6, 5 + t() * 3, 9, te(6905947, 0.72 + t() * 0.57), ee, 1.8),
    );
  }
  for (let n = 0; n < 8; n++) {
    let r = (n * fe) / 8;
    i.rod(
      [11 * Math.cos(r), 2, 11 * Math.sin(r)],
      [3 * Math.cos(r + 1), 14, 3 * Math.sin(r + 1)],
      2.5,
      7550492,
    );
  }
  (e.at(i, 0, 5, 0, 'torch', 1.29), e.at(i, 0, 19, 0, 'smoke', 0.49));
}
function Rn(i, e = 80, t = 12590369, n = 37) {
  (i.cone(0, -4, 0, 1.72, e + 5, 1.16, yt, Z, 7),
    i.cone(0, e - 1, 0, 2.23, 7, 0, Ne, Se),
    i.cone(0, e - 4, 0, 2.16, 2, 2.16, Ne, Se));
  let r = (s, a) => [
    1.49 + s * n,
    e - 5 - (a * 0.665 + 0.062 * Math.sin(5 * s) * s) * n,
    Math.sin(s * 7 + a * 0.66) * n * 0.077 * s,
  ];
  for (let s = 0; s < 18; s++)
    for (let a = 0; a < 5; a++) {
      let o = s / 18,
        d = (s + 1) / 18,
        l = a / 5,
        c = (a + 1) / 5;
      i.fabric(r(o, l), r(o, c), r(d, c), r(d, l), o, d, l, c, t);
    }
}
function zt(i, e = 22) {
  let t = e * 0.363;
  for (let n = 0; n < 10; n++) {
    let r = (fe * n) / 10,
      s = r + fe * 0.096,
      a = (d, l, c) => [Math.cos(d) * t * c, l * e, Math.sin(d) * t * c],
      o = te(10313008, 0.81 + ((n * 13) % 5) * 0.069);
    for (let d = 0; d < 2; d++) {
      let l = d * 0.5,
        c = d ? 0.99 : 0.87,
        h = d ? 0.87 : 0.99;
      i.face(a(r, l, c), a(r, l + 0.5, h), a(s, l + 0.5, h), a(s, l, c), o, Z);
    }
  }
  for (let n of [0.09, 0.47, 0.83])
    i.cone(
      0,
      e * n,
      0,
      t * (n === 0.47 ? 1.02 : 0.93),
      e * 0.084,
      t * (n === 0.47 ? 1.02 : 0.93),
      5392454,
      me,
      10,
    );
  i.cone(0, e * 0.93, 0, t * 0.85, e * 0.06, t * 0.836, 8934193, Z, 10);
}
function pi(i, e = 17) {
  i.block(0, e * 0.5, 0, e, e, e, 9195820, Z, 1.17);
  for (let t = 0; t < 4; t++)
    i.at(De(0, 0, 0, (t * fe) / 4), () => {
      (i.block(-e * 0.44, e * 0.5, e * 0.51, e * 0.13, e, e * 0.108, 11565379, Z),
        i.timber(
          [-e * 0.39, e * 0.1, e * 0.52],
          [e * 0.39, e * 0.9, e * 0.52],
          e * 0.12,
          e * 0.079,
          10511672,
        ),
        i.block(0, e * 0.92, e * 0.52, e, e * 0.15, e * 0.114, 13012308, Z));
    });
}
var Oi = ie(() => {
    'use strict';
    $t();
    ((dt = 4539731),
      (Ne = 14194742),
      (vi = 9917227),
      (yt = 5977122),
      ($r = class {
        vents = [];
        at(e, t, n, r, s, a = 1) {
          this.vents.push({ p: e.point(t, n, r), kind: s, scale: a });
        }
        light(e) {
          for (let {
            p: [t, n, r],
            kind: s,
            scale: a,
          } of this.vents)
            e.visible(t, n, r, 125 * a) &&
              (s === 'torch' || s === 'embers'
                ? Id(e, t, n, r, s === 'torch' ? a : 0.5 * a)
                : s === 'smoke'
                  ? Wx(e, t, n, r, a)
                  : (e.lamp(t, n, r, 80 * a, !1, 0.71),
                    e.sparks.add(t, n, r, 39 * a, 34 * a, 16745759, 0.41, -3.1),
                    e.sparks.add(t, n, r, 14 * a, 13 * a, 16755774, 0.23, -2.6)));
        }
      }));
  });
function E3(i, e, t) {
  if (!t) {
    i.round(0, 0, 0, 1.62, 2.04, 1.86, e, Pt, 7, 4);
    return;
  }
  i.sculpt(
    [
      [-1.76, 0.65, 0.82, -0.44, -0.48],
      [-1.26, 1.21, 1.28, -0.31, -0.47],
      [-0.36, 1.45, 1.56, -0.24, -0.5],
      [0.98, 1.34, 1.35, -0.31, -0.34],
      [1.54, 1.02, 1.05, -0.28, -0.22],
    ],
    e,
    Pt,
    10,
  );
  for (let n = 0; n < 4; n++) {
    let r = 1.28 - n * 0.802,
      s = 0.524 - 0.028 * n,
      a = te(e, 1.06 - n * 0.04);
    (i.round(-0.86, r, 0.49, 0.83 - n * 0.051, s, 1.01, a, Pt, 8, 4),
      i.round(0, r - 0.08, 1.14 - n * 0.054, 1.26 - n * 0.065, s, 0.656, a, Pt, 8, 4),
      i.round(0.9, r - 0.18, 0.64, 0.59, s, 0.79, te(a, 0.88), Pt, 7, 4));
  }
  (i.round(0.96, 0.87, -0.56, 0.84, 1.08, 1.16, e, Pt, 8, 5),
    i.rod([1.29, 1.35, 0.18], [1.37, 0.36, 1.21], 0.57, e, Pt, 0.53, 9),
    i.round(1.37, 0.36, 1.21, 0.54, 0.63, 0.61, e, Pt, 8, 5));
}
function Vh(i, e = !1) {
  if (
    (i.cone(0, -3.02, 0, 0.74, 5.56, 0.68, 4992289, Oe, e ? 5 : 10),
    i.rod([0, 2.44, -2.51], [0, 2.44, 2.57], 0.44, Ne, Se, 0.396),
    i.round(0, -3.05, 0.46, 0.79, 0.63, 0.77, Ne, Se, e ? 5 : 9, 4),
    !e)
  ) {
    for (let a of [-2.72, -2.23, 1.86]) i.cone(0, a, 0, 0.81, 0.19, 0.86, Ne, Se, 10);
    (i.round(0, 2.44, -2.56, 0.49, 0.51, 0.47, Ne, Se, 7, 4),
      i.round(0, 2.44, 0, 0.96, 0.64, 1.41, Ne, Se, 9, 5),
      i.cone(0, 2.44, 0, 0.63, 0.97, 0.56, 9263396, Se));
    let s = [
      [0, 2.44, 2.47],
      [0, 1.91, 2.94],
      [0, -1.57, 2.76],
      [0, -2.52, 2.13],
      [0, -3.02, 0.32],
    ];
    for (let a = 1; a < s.length; a++) i.rod(s[a - 1], s[a], 0.228, Ne, Se, 0.237);
  }
  let n = e ? 6 : 12,
    r = (s, a, o) => {
      if (s === 1) return fo;
      let d = 1 - 0.28 * s * s - 0.32 * Math.max(0, (s - 0.82) / 0.18),
        l = fo[2] * s * s * (0.48 + 0.52 * s);
      return [
        a * 0.52 * d,
        2.44 + 0.35 + s * (fo[1] - 2.44 - 0.35),
        l + (o * (e ? 1.42 : 1.28) - 0.15) * d,
      ];
    };
  for (let s = 0; s < n; s++) {
    let a = s / n,
      o = (s + 1) / n;
    for (let d of [-1, 1]) {
      let l = r(a, d, 0),
        c = r(o, d, 0);
      for (let h of [-1, 1]) {
        let u = r(a, 0, h),
          f = o === 1 ? null : r(o, 0, h),
          m = h === 1 ? 15924479 : 6388116,
          b = [d, 0.106 * h * o, 0.42 * h];
        d === h ? i.face(l, c, f ?? u, f && u, m, me, b) : i.face(l, u, f ?? c, f && c, m, me, b);
      }
    }
  }
}
function R3(i, e, t, n, r, s, a, o, d, l) {
  (ho.fromArray(r).applyMatrix4(t), Ud.fromArray(n).applyMatrix4(t).sub(ho).normalize().negate());
  let c = e
    .clone()
    .multiply(Cd.makeRotationY(s))
    .multiply(Cd.makeRotationX(a))
    .multiply(Cd.makeRotationY(o));
  ($f.setFromMatrixColumn(c, 0).normalize(),
    _n.setFromMatrixColumn(c, 1).normalize(),
    Hf.setFromMatrixColumn(c, 2).normalize());
  let h = N(Ud.dot($f), -0.37, 0.37),
    u = N(Math.atan2(Math.max(0, Ud.dot(Hf)), Ud.dot(_n)), 0.69, 1.65),
    f = Math.sqrt(1 - h * h);
  if (
    (uo
      .copy($f)
      .multiplyScalar(h)
      .addScaledVector(_n, f * Math.cos(u))
      .addScaledVector(Hf, f * Math.sin(u)),
    Jh.setFromUnitVectors(uo, Ud),
    c.premultiply(Cd.makeRotationFromQuaternion(Jh)).setPosition(ho),
    c.scale(uo.set(1, d, 1)),
    l > 0)
  ) {
    _n.fromArray(fo).applyMatrix4(c);
    let m = i.groundY(_n.x, _n.z) + l;
    if (_n.y < m) {
      let b = _n.sub(ho).length();
      _n.normalize();
      let g = N((m - ho.y) / b, -0.97, 0.36);
      (uo.set(_n.x, 0, _n.z).setLength(Math.sqrt(1 - g * g)),
        (uo.y = g),
        Jh.setFromUnitVectors(_n, uo),
        c.premultiply(Cd.makeRotationFromQuaternion(Jh)).setPosition(ho));
    }
  }
  return c;
}
var wd = ie(() => {
    'use strict';
    En();
    $t();
    Oi();
    fo = [0, 38.4, -3.8];
    ((ho = new $()),
      (Ud = new $()),
      (uo = new $()),
      ($f = new $()),
      (_n = new $()),
      (Hf = new $()),
      (Cd = new Rt()),
      (Jh = new Zi()));
  });
var I3 = ie(() => {
    'use strict';
    En();
    wd();
    Ut();
    ((D3 = 12288),
      (_3 = (i) => new li(new Float32Array(D3 * i), i).setUsage(ls)),
      (Qh = class {
        vertices = _3(3);
        dye = _3(4);
        paths = new WeakMap();
        count = 0;
        mesh = new ii(
          new Hi(),
          new ci({
            transparent: !0,
            depthWrite: !1,
            side: Mi,
            vertexShader: `
    attribute vec4 dye;
    varying vec4 shade;
    void main(){
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      shade = dye;
    }`,
            fragmentShader: `
    varying vec4 shade;
    void main(){
      gl_FragColor = shade;
    }`,
          }),
        );
        constructor() {
          (this.mesh.geometry.setAttribute('position', this.vertices),
            this.mesh.geometry.setAttribute('dye', this.dye),
            (this.mesh.material.forceSinglePass = !0),
            (this.mesh.frustumCulled = !1),
            (this.mesh.renderOrder = 3));
        }
        clear() {
          this.count = 0;
        }
        finish() {
          if (((this.mesh.visible = this.count > 0), !!this.count)) {
            for (let e of [this.vertices, this.dye])
              (e.clearUpdateRanges(),
                e.addUpdateRange(0, this.count * e.itemSize),
                (e.needsUpdate = !0));
            this.mesh.geometry.setDrawRange(0, this.count);
          }
        }
        record(e, t, n, r, s, a) {
          let o = this.paths.get(e);
          if (!o) {
            if (!r) return;
            this.paths.set(e, (o = []));
          }
          let d = s ? 0.115 : 0.078;
          for (; o.length && (n - o[0].t >= d || o[0].t > n);) o.shift();
          let l = o[o.length - 1];
          if (r > 0.01 && l?.t !== n) {
            let u = new $(...fo).applyMatrix4(t);
            l && (n - l.t > 0.071 || l.tip.distanceToSquared(u) > 102 ** 2) && (o.length = 0);
            let f = new $(0, 5, 0).applyMatrix4(t);
            if (l && o.length) {
              let m = l.tip.clone().sub(l.grip),
                b = u.clone().sub(f),
                g = m.angleTo(b),
                p = Math.min(6, Math.ceil(g / 0.29));
              if (p > 1 && g < Math.PI - 0.04) {
                let L = 1 / Math.sin(g);
                for (let M = 1; M < p; M++) {
                  let v = M / p,
                    A = l.grip.clone().lerp(f, v),
                    P = A.clone()
                      .addScaledVector(m, Math.sin(g * (1 - v)) * L)
                      .addScaledVector(b, Math.sin(g * v) * L);
                  o.push({ t: pe(l.t, n, v), tip: P, grip: A, energy: pe(l.energy, r, v) });
                }
              }
            }
            o.push({ t: n, tip: u, grip: f, energy: r });
          }
          if (o.length < 2) return;
          let c = s ? 0.92 : 0.6,
            h = (u, f) => {
              let m = N(1 - (n - u.t) / d),
                b = f === 2 ? 0 : (f === 1 ? 0.077 : 0.88) * (0.3 + m * 0.7),
                { tip: g, grip: p } = u;
              (this.vertices.setXYZ(this.count, pe(g.x, p.x, b), pe(g.y, p.y, b), pe(g.z, p.z, b)),
                this.dye.setXYZW(
                  this.count++,
                  1,
                  f === 2 ? 1 : a ? 0.72 : 0.38,
                  f === 2 ? 0.82 : a ? 0.24 : 0.14,
                  m * m * c * u.energy * (f === 2 ? 1 : f === 1 ? 0.64 : 0),
                ));
            };
          for (let u = 1; u < o.length && this.count + 12 <= D3; u++) {
            let f = o[u - 1],
              m = o[u];
            for (let b = 0; b < 2; b++)
              (h(f, b), h(m, b), h(f, b + 1), h(f, b + 1), h(m, b), h(m, b + 1));
          }
        }
      }));
  });
function U3() {
  let i = Qe(701),
    e = 256,
    t = new Uint8Array(e * e * 4),
    n = (a) => {
      let o = Float32Array.from({ length: a * a }, () => i() - 0.5);
      return (d, l) => {
        ((d = (d * a) / e), (l = (l * a) / e));
        let c = d | 0,
          h = l | 0,
          u = (c + 1) % a,
          f = (h + 1) % a,
          m = d - c,
          b = l - h;
        return (
          (m = m * m * (3 - 2 * m)),
          (b = b * b * (3 - 2 * b)),
          Bt(Bt(o[c + h * a], o[u + h * a], m), Bt(o[c + f * a], o[u + f * a], m), b)
        );
      };
    },
    r = [5, 11, 23, 58, 93, 188].map(n);
  for (let a = 0; a < e; a++)
    for (let o = 0; o < e; o++) {
      let d = (a * e + o) * 4,
        [l, c, h, u, f, m] = r.map((b) => b(o, a));
      ((t[d] = 255 * N(0.5 + 0.48 * l + 0.31 * c + 0.26 * h + 0.24 * u + 0.22 * f + 0.09 * m)),
        (t[d + 1] = 255 * N(0.5 + 0.56 * f + 0.34 * h + 0.25 * u + 0.16 * m)),
        (t[d + 2] = 255 * N(0.5 + 0.6 * c + 0.35 * l + 0.25 * m)),
        (t[d + 3] = 255));
    }
  let s = new rs(t, e, e);
  return (
    (s.generateMipmaps = !0),
    (s.wrapS = s.wrapT = is),
    (s.magFilter = xi),
    (s.minFilter = Pn),
    (s.needsUpdate = !0),
    s
  );
}
var C3 = ie(() => {
  'use strict';
  En();
  $t();
});
var w3 = ie(() => {
    'use strict';
    En();
    ((qx = `
attribute vec4 center, extent, dye;
varying vec2 coord;
varying vec4 tint;
varying float inner;
void main(){
coord=position.xy;
inner=extent.w;
float s=sin(extent.z), c=cos(extent.z);
vec2 offset=mat2(c,s,-s,c)*(coord*extent.xy);
vec4 pos=modelViewMatrix*vec4(center.xyz,1.);
if(center.w==1.)pos+=viewMatrix*vec4(offset.x,0.,offset.y,0.);
else pos.xy+=offset;
gl_Position=projectionMatrix*pos;
tint=dye;
}`),
      (eT = `
varying vec2 coord;
varying vec4 tint;
varying float inner;
void main(){
float r=dot(coord,coord);
if(r>1.)discard;
float strength;
if(inner<0.)strength=pow(max(0.,1.-r),-inner);
else if(inner>.0)strength=smoothstep(inner-.05,inner+.05,r)*(1.-smoothstep(.925,1.,r));
else strength=1.-smoothstep(.64,1.,r);
gl_FragColor=vec4(tint.rgb,tint.a*strength);
}
`),
      (kf = (i) => new Ns(new Float32Array(i * 4), 4).setUsage(ls)),
      (po = class {
        mesh;
        centers = kf(4096);
        extents = kf(4096);
        dyes = kf(4096);
        number = 0;
        limit = 4096;
        constructor(e = !1, t = 1) {
          let n = new bd();
          (n.setAttribute('position', new li([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)),
            n.setAttribute('center', this.centers),
            n.setAttribute('extent', this.extents),
            n.setAttribute('dye', this.dyes),
            n.setIndex([0, 1, 2, 0, 2, 3]),
            (n.instanceCount = 0),
            (this.mesh = new ii(
              n,
              new ci({
                vertexShader: qx,
                fragmentShader: eT,
                transparent: !0,
                depthWrite: !1,
                side: Mi,
                forceSinglePass: !0,
                blending: e ? Ld : Dr,
              }),
            )),
            (this.mesh.frustumCulled = !1),
            (this.mesh.renderOrder = t));
        }
        add(e, t, n, r, s, a, o, d = -2.2, l = 0, c = !1) {
          if (this.number >= this.limit || o <= 0 || r <= 0 || s <= 0) return;
          let h = this.number++;
          (this.centers.setXYZW(h, e, t, n, c ? 1 : 0),
            this.extents.setXYZW(h, r, s, l, d),
            this.dyes.setXYZW(h, (a >> 16) / 255, ((a >> 8) & 255) / 255, (a & 255) / 255, o));
        }
        draw() {
          ((this.mesh.geometry.instanceCount = this.number), (this.mesh.visible = this.number > 0));
          for (let e of [this.centers, this.extents, this.dyes])
            (e.clearUpdateRanges(), e.addUpdateRange(0, this.number * 4), (e.needsUpdate = !0));
        }
        dispose() {
          (this.mesh.geometry.dispose(), this.mesh.material.dispose());
        }
      }));
  });
function go() {
  return (iT ??= new Qf());
}
var Nf = ie(() => {
    'use strict';
    En();
    $t();
    S3();
    El();
    A3();
    P3();
    I3();
    C3();
    Uf();
    w3();
    ((mo = (i, e, t = !1) =>
      new xn(i, e, { depthBuffer: t, depthTexture: t ? new Xs(i, e) : null, stencilBuffer: !1 })),
      (tT = `
uniform vec3 haze;
uniform float dark;
varying vec2 st;
void main(){
vec3 sky=mix(vec3(.62,.74,.86),vec3(.048,.090,.175),dark);
float sun=length((st-vec2(.6,.91))*vec2(2.,1.));
vec3 c=mix(haze,sky,smoothstep(.6,1.,st.y));
gl_FragColor=vec4(c+vec3(.63,.31,.12)*exp(-sun*4.2)*(1.-.93*dark),1.);
}`),
      (Vf = (i) => Object.fromEntries(Object.entries(i).map(([e, t]) => [e, { value: t }]))),
      (Ff = (i, e) =>
        new ci({
          vertexShader: L3,
          fragmentShader: i,
          uniforms: Vf(e),
          depthTest: !1,
          depthWrite: !1,
        })),
      (Jf = 2048));
    // The one renderer. Passes of a frame:
    //   sun shadow of scenery and buildings (only when the sun or a building moved) -> shadow of the people -> silhouettes of the people
    //   -> picture -> bright parts and light shafts at a quarter -> final picture. Low picture: no people shadow, no silhouettes, no shafts.
    Qf = class {
      gl = new Bh({
        canvas: Hu,
        alpha: !1,
        antialias: !1,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: !1,
      });
      scene = new Qs();
      sunScene = new Qs();
      castScene = new Qs();
      bodyScene = new Qs();
      camera = new os(-1, 1, 1, -1, 1, 9001);
      shadowCamera = new os(-1, 1, 1, -1, 1, 6400);
      castCamera = new os(-1, 1, 1, -1, 1, 5e3);
      foliage = f3();
      grain = U3();
      patina = T3();
      crest = drawCrests();
      shade = mo(Jf, Jf, !0);
      cast = mo(1024, 1024, !0);
      image = mo(2, 2, !0);
      silhouettes = mo(2, 2, !0);
      drawingFigure = !1;
      small = mo(2, 2);
      bloom = mo(2, 2);
      quad = new ii(
        new Zs(2, 2),
        Ff(M3, {
          image: null,
          bright: !0,
          offset: new St(),
          depthMap: this.image.depthTexture,
          density: this.grain,
          shade: this.shade.depthTexture,
          viewToLight: new Rt(),
          clouds: new Vt(),
          rayTime: 0,
        }),
      );
      filter = this.quad.material;
      post = Ff(v3, {
        image: this.image.texture,
        depthMap: this.image.depthTexture,
        bodies: this.silhouettes.depthTexture,
        fighters: this.silhouettes.texture,
        watch: [new St(), new St()],
        glow: this.bloom.texture,
        grain: this.grain,
        delta: new St(1, 1),
        time: 0,
        night: 0,
        portrait: 0,
        veil: 0,
        hurt: 0,
        film: 0.006,
        scale: 1,
        upscale: 0,
        shafts: 1,
        tint: new $(1, 1, 1),
      });
      sky = Ff(tT, { haze: new $(), dark: 0 });
      background = new ii(this.quad.geometry, this.sky);
      scenery = new Qs();
      sunScenery = new Qs();
      trails = new Qh();
      shadow = new po(!1, 1);
      dust = new po(!1, 2);
      sparks = new po(!0, 3);
      lamps = [];
      staticLamps = [];
      /** @type {object|null} the land on show: see world/kit.js */
      land = null;
      /** Something in the static shadow map moved */
      dirty = !0;
      budget;
      available = !0;
      low = !1;
      sun = new $();
      lens = new $();
      focus = new $();
      haze = new $();
      watch = [new $(), new $()];
      fires = Array.from({ length: 8 }, () => new Vt());
      settings = Vf({
        t: 0,
        wind: 0,
        dark: 0,
        rain: 0,
        fog: 0,
        falloff: 0.0015,
        sun: this.sun,
        sky: new $(),
        bounce: new $(),
        sunlight: new $(),
        haze: this.haze,
        eye: this.lens,
        focus: this.focus,
        fires: this.fires,
        slab: new Vt(),
        foliage: this.foliage,
        limestone: this.patina.limestone,
        timber: this.patina.timber,
        grain: this.grain,
        crest: this.crest,
        land: null,
        shade: this.shade.depthTexture,
        texel: 1 / Jf,
        sunMatrix: new Rt(),
        castMatrix: new Rt(),
        castMap: this.cast.depthTexture,
        castWeight: 1,
        castBias: 0,
        herd: null,
      });
      material = new ci({ vertexShader: Cf, fragmentShader: g3, uniforms: this.settings, side: Mi });
      vegetation = new ci({ vertexShader: Cf, fragmentShader: b3, uniforms: this.settings, side: Mi });
      sunMaterial = new ci({ vertexShader: p3, fragmentShader: m3, uniforms: this.settings, side: Mi, colorWrite: !1 });
      software = !1;
      canvas = this.gl.domElement;
      cosPitch = () => Math.cos(this.pitch);
      sinPitch = () => Math.sin(this.pitch);
      pitch = 0.81;
      scale = 1;
      w = 0;
      h = 0;
      brook;
      time = 0;
      hurt = 0;
      groundY = () => 0;
      settingsNow = { night: 0, wind: 1 };
      shadeClock = -9;
      stills = 0;
      constructor() {
        let e = this.gl.getContext();
        ((this.software = ku(e)), (this.budget = new Budget(this.software)));
        for (let t of [this.shade, this.cast]) {
          let n = t.depthTexture;
          ((n.compareFunction = Pd), (n.magFilter = n.minFilter = xi));
        }
        this.herd = new Herd({ builder: () => new (this.low ? Lite : Rd)(), uniform: this.settings.herd, ext: this.software ? null : e.getExtension('WEBGL_multi_draw') });
        let t = !!this.herd.ext,
          n = { uniforms: this.settings, side: Mi, defines: { HERD: 1, ...(t && { MULTI: 1 }) }, extensions: { multiDraw: t } };
        this.herdMaterial = new ci({ ...n, defines: { ...n.defines }, vertexShader: Cf, fragmentShader: g3 });
        this.herdShade = new ci({ ...n, vertexShader: p3, fragmentShader: m3, colorWrite: !1 });
        (this.scene.add(this.scenery, this.herd.view('all', this.herdMaterial), this.shadow.mesh, this.trails.mesh, this.dust.mesh, this.sparks.mesh, this.background),
          this.sunScene.add(this.sunScenery, this.herd.view('stills', this.herdShade)),
          this.castScene.add(this.herd.view('casters', this.herdShade)),
          this.bodyScene.add(this.herd.view('figures', this.herdMaterial)));
        ((this.canvas.className = 'd-stage'),
          (this.canvas.ariaHidden = 'true'),
          (this.quad.frustumCulled = this.background.frustumCulled = !1),
          (this.background.renderOrder = -100),
          this.canvas.addEventListener('webglcontextlost', (r) => {
            (r.preventDefault(), (this.available = !1), window.dispatchEvent(new Event('diorama-lost')));
          }),
          this.canvas.addEventListener('webglcontextrestored', () => {
            // three.js uploads textures, buffers and programs again by itself, all sources are still in memory
            (this.herd.revive(t ? this.gl.getContext().getExtension('WEBGL_multi_draw') : null),
              (this.dirty = this.available = !0),
              (this.shadeClock = -9),
              this.budget.rest(60),
              window.dispatchEvent(new Event('resize')));
          }),
          this.simple(this.software, !0));
      }
      /** Low picture: phones, weak GPUs, ONVO graphics "low" */
      simple(e, t = !1) {
        if (e === this.low && !t) return;
        this.low = e;
        this.herd.clear();
        let n = e ? 1536 : 2048;
        this.shade.width !== n && this.shade.setSize(n, n);
        ((this.settings.texel.value = 1 / n),
          (this.settings.castMap.value = (e ? this.shade : this.cast).depthTexture),
          (this.settings.castWeight.value = e ? 0 : 1),
          (this.shadow.limit = e ? 380 : 900),
          (this.dust.limit = e ? 110 : 420),
          (this.sparks.limit = e ? 130 : 480));
        for (let r of [this.material, this.vegetation, this.herdMaterial, this.filter, this.post]) {
          e ? (r.defines = { ...r.defines, LITE: 1 }) : delete r.defines.LITE;
          r.needsUpdate = !0;
        }
        ((this.dirty = !0), (this.shadeClock = -9), this.budget.rest(60), this.w && this.resize(this.w, this.h, !0));
      }
      /** Put the canvas into the page */
      attach(e, t, n) {
        (this.canvas.parentElement !== e && e.prepend(this.canvas), this.resize(t, n));
      }
      /** Show a finished land (world/kit.js) or null. The caller keeps the land and may show it again */
      place(e) {
        if (this.land === e) return;
        ((this.land = e), this.scenery.clear(), this.sunScenery.clear(), (this.staticLamps.length = this.lamps.length = 0));
        if (!e) return void ((this.settings.land.value = null), (this.groundY = () => 0));
        this.groundY = e.groundY;
        for (let { picture: t, shade: n } of e.tiles) {
          let r = new ii(t, t.groups.length > 1 ? [this.material, this.vegetation] : [this.material]),
            s = new ii(n, this.sunMaterial);
          for (let a of [r, s]) a.matrixAutoUpdate = !1;
          (this.scenery.add(r), this.sunScenery.add(s));
        }
        if (e.ground) {
          let t = new ii(e.ground, this.material),
            n = new ii(e.ground, this.sunMaterial);
          // the ground comes last: most of it is hidden, and hidden pixels cost nothing then
          ((t.renderOrder = 5), (t.matrixAutoUpdate = n.matrixAutoUpdate = !1), this.scenery.add(t), this.sunScenery.add(n));
        }
        (this.settings.land.value = e.texture, this.settings.slab.value.set(...e.slab), this.staticLamps.push(...e.lamps), (this.box = e.box), this.aimSun(), (this.dirty = !0), (this.shadeClock = -9), this.budget.rest(45));
      }
      clear() {
        this.place(null);
      }
      resize(e, t, r0 = !1) {
        ((this.w = e), (this.h = t));
        let n = this.budget.scale(e, t, window.devicePixelRatio),
          r = Math.max(2, Math.round(e * n)),
          s = Math.max(2, Math.round(t * n));
        if (this.image.width === r && this.image.height === s && !r0) return;
        (this.gl.setSize(r, s, !1), this.image.setSize(r, s));
        this.low ? this.silhouettes.setSize(2, 2) : this.silhouettes.setSize(Math.ceil(r * 0.75), Math.ceil(s * 0.75));
        let a = Math.max(1, r >> 2),
          o = Math.max(1, s >> 2);
        (this.bloom.setSize(a, o),
          this.small.setSize(a, o),
          this.post.uniforms.delta.value.set(1 / r, 1 / s),
          (this.post.uniforms.upscale.value = N((1 - r / e) * 2.1)));
      }
      /** The original light of a map: two moods, night = 0..1 between them */
      setLight(e) {
        let n = N(e.night),
          r = (s, a) => s.map((o, d) => o + (a[d] - o) * n);
        this.glow({
          ...e,
          sun: e.sun ?? [0.73, 1, -0.54],
          sky: r([0.208, 0.325, 0.535], [0.09, 0.153, 0.315]),
          bounce: r([0.221, 0.156, 0.181], [0.105, 0.081, 0.126]),
          sunlight: r([1.34, 1.039, 0.698], [0.4, 0.579, 0.945]),
          haze: r([0.81, 0.813, 0.872], [0.239, 0.355, 0.562]),
        });
      }
      /** Free light, see world/sky.js. Only uniforms: may change every frame. The sun shadow follows by itself, a few times a minute */
      glow(e, now = !1) {
        let t = this.settings,
          n = N(e.night);
        this.settingsNow = e;
        for (let r of ['sky', 'bounce', 'sunlight']) t[r].value.set(...e[r]);
        (this.haze.set(...e.haze),
          (this.sky.uniforms.haze.value = this.haze),
          (this.sky.uniforms.dark.value = n),
          (t.dark.value = n),
          (t.wind.value = e.wind ?? 1),
          (t.rain.value = e.wet ?? 0),
          (t.fog.value = e.mist ?? 0.35),
          (t.falloff.value = e.falloff ?? (e.portrait ? 0.0021 : 0.00117)),
          (this.post.uniforms.veil.value = e.veil ?? 0),
          (this.post.uniforms.night.value = n),
          (this.post.uniforms.shafts.value = e.shafts ?? 1),
          this.post.uniforms.tint.value.set(...(e.tint ?? [1, 1, 1])),
          (this.post.uniforms.portrait.value = e.portrait ? 1 : 0));
        // Turn the sun only in visible steps: every step costs one drawing of the static shadow
        let r = Hh.set(...e.sun).normalize(),
          s = this.low ? 0.9985 : 0.99985;
        if (now || this.sun.lengthSq() < 0.5 || (r.dot(this.sun) < s && performance.now() / 1000 - this.shadeClock > (this.low ? 9 : 2.6))) (this.sun.copy(r), this.aimSun());
      }
      aimSun() {
        if (!this.box) return;
        let [e, t, n, r] = this.box,
          s = this.shadowCamera;
        (s.position.copy(this.sun).multiplyScalar(3100).add(Af.set(e, t, n)),
          s.lookAt(e, t, n),
          (s.top = s.right = r),
          (s.bottom = s.left = -r),
          s.updateProjectionMatrix(),
          s.updateMatrixWorld(),
          this.settings.sunMatrix.value.multiplyMatrices(s.projectionMatrix, s.matrixWorldInverse),
          (this.dirty = !0));
      }
      /**
       * Add one instance of the model `key`, `n` builds it on first use. Everything together is one draw call.
       * order: MOVER (default: moves, has a shadow), STILL (building, scenery: shadow in the static map), GLOW (no shadow). People drawn by So() are FIGURE by themselves
       */
      put(e, t, n, r) {
        this.herd.put(e, t, n, this.drawingFigure ? FIGURE : (r ?? (/^(keep:|base\+|pad)/.test(e) ? STILL : /^(fire|tracer|cut|gold|sluice|lake)/.test(e) ? GLOW : MOVER)));
      }
      /** Something that stands still, e.g. a building */
      still(e, t, n) {
        this.herd.put(e, t, n, STILL);
      }
      /** Build a model in a quiet moment. figure = true for parts of people */
      bake(e, t, n) {
        this.herd.bake(e, t, n ?? (/^(keep:|base\+|pad)/.test(e) ? STILL : MOVER));
      }
      lamp(e, t, n, r, s = !1, a = 1) {
        (s ? this.staticLamps : this.lamps).push({ v: new Vt(e, t, n, r), weight: a });
      }
      guard(e, t, n, r = 0) {
        this.watch[r].set(e, t, n);
      }
      contact(e, t, n, r, s = 0.8, a = 0.64) {
        (this.shadow.add(e, t + 1.8, n, r * 1.19, r * s, 657424, a, -1.7, 0, !0),
          this.shadow.add(
            e + r * 0.32,
            t + 2,
            n + r * 0.35,
            r * 1.7,
            r * 0.8,
            921627,
            a * (this.low ? 0.8 : 0.54),
            -2,
            0.61,
            !0,
          ));
      }
      start(e, t, n, r, s, a, o = !1) {
        ((this.time = e),
          (this.brook = void 0),
          this.trails.clear(),
          (this.hurt = 0),
          (this.settings.t.value = e),
          (this.post.uniforms.time.value = e),
          (this.settings.wind.value = o ? 0 : (this.settingsNow.wind ?? 1)),
          (this.scale = s),
          (this.pitch = a),
          this.focus.set(t, n, r),
          this.lens.set(0, Math.sin(a), Math.cos(a)),
          this.camera.position.copy(this.lens).multiplyScalar(4200).add(this.focus),
          this.camera.lookAt(this.focus),
          (this.camera.top = (this.h * 0.5) / s),
          (this.camera.right = (this.w * 0.5) / s),
          (this.camera.bottom = -this.camera.top),
          (this.camera.left = -this.camera.right),
          this.camera.updateProjectionMatrix(),
          this.watch.forEach((d) => d.set(-1e4, -1e4, -1e4)));
        this.herd.clearFrame();
        ((this.shadow.number = this.dust.number = this.sparks.number = 0), (this.lamps.length = 0));
      }
      xy(e, t, n) {
        return {
          x: this.w * 0.5 + (e - this.focus.x) * this.scale,
          y:
            this.h * 0.5 +
            ((n - this.focus.z) * this.lens.y - (t - this.focus.y) * this.lens.z) * this.scale,
        };
      }
      pick(e, t) {
        let n = this.focus.x + (e - this.w * 0.5) / this.scale,
          r = this.focus.z + (t - this.h * 0.5) / this.scale / this.lens.y,
          s = r,
          a = this.lens.z / this.lens.y;
        for (let o = 0; o < 14; o++) {
          let d = this.groundY(n, s),
            l = s - r - (d - this.focus.y) * a;
          if (Math.abs(l) < 3e-4) break;
          let c = (this.groundY(n, s + 0.25) - d) * 4;
          s -= l / Math.max(0.51, 1 - c * a);
        }
        return { x: n, y: s };
      }
      visible(e, t, n, r) {
        let s = this.xy(e, t, n);
        return ((r *= this.scale), s.x >= -r && s.x <= this.w + r && s.y >= -r && s.y <= this.h + r);
      }
      end(e = 0) {
        if ((this.trails.finish(), !this.available)) return;
        this.budget.observe(e, this.image.width, this.image.height) && this.resize(this.w, this.h);
        let t = this.gl,
          a0 = this.herd.pack(),
          clock = performance.now() / 1000;
        // a building that is just popping up changes for half a second: follow it a few times a second, not every frame
        (a0 !== this.stills && ((this.stills = a0), (this.waiting = !0)), this.waiting && clock - this.shadeClock > 0.22 && (this.dirty = !0));
        this.dirty && (t.setRenderTarget(this.shade), t.render(this.sunScene, this.shadowCamera), (this.dirty = this.waiting = !1), (this.shadeClock = clock));
        if (!this.low) {
          let a = this.castCamera,
            o = (Math.max(this.w, 1.31 * this.h) * 0.72) / this.scale,
            d = (2 * o) / this.cast.width,
            l = this.focus.clone().divideScalar(d).round().multiplyScalar(d);
          (a.position.copy(this.sun).multiplyScalar(2250).add(l),
            a.lookAt(l),
            (a.top = a.right = o),
            (a.bottom = a.left = -o),
            a.updateProjectionMatrix(),
            a.updateMatrixWorld(),
            this.settings.castMatrix.value.multiplyMatrices(a.projectionMatrix, a.matrixWorldInverse),
            (this.settings.castBias.value = d / 5e3),
            t.setRenderTarget(this.cast),
            t.render(this.castScene, a));
        }
        (this.shadow.draw(), this.dust.draw(), this.sparks.draw());
        let n = this.lamps.concat(this.staticLamps),
          r = ({ v: a, weight: o }) => {
            let d = Math.hypot(a.x - this.focus.x, (a.z - this.focus.z) * 0.85);
            return (Math.abs(a.w) * o) / (170 + d);
          };
        n.sort((a, o) => r(o) - r(a));
        for (let a = 0; a < this.fires.length; a++)
          n[a]
            ? (this.fires[a].copy(n[a].v),
              n[a].weight < 1.1 && (this.fires[a].w *= 0.5 + 0.5 * this.settingsNow.night))
            : this.fires[a].set(0, 0, 0, 0);
        this.low || (t.setRenderTarget(this.silhouettes), t.render(this.bodyScene, this.camera));
        for (let [a, o] of this.watch.entries()) {
          let d = this.xy(o.x, o.y, o.z);
          this.post.uniforms.watch.value[a].set(d.x / this.w, 1 - d.y / this.h);
        }
        (t.setRenderTarget(this.image),
          t.render(this.scene, this.camera),
          (this.quad.material = this.filter));
        let s = this.filter.uniforms;
        (s.viewToLight.value
          .copy(this.settings.sunMatrix.value)
          .multiply(this.camera.matrixWorld)
          .multiply(this.camera.projectionMatrixInverse),
          s.clouds.value.set(
            this.shadowCamera.right * 2,
            this.focus.y,
            this.lens.y,
            this.settingsNow.portrait ? 1 : 0,
          ),
          (s.rayTime.value = this.time),
          (s.bright.value = !0),
          (s.image.value = this.image.texture),
          s.offset.value.set(1 / this.small.width, 0),
          t.setRenderTarget(this.small),
          t.render(this.quad, this.camera),
          (s.bright.value = !1),
          (s.image.value = this.small.texture),
          s.offset.value.set(0, 1 / this.small.height),
          t.setRenderTarget(this.bloom),
          t.render(this.quad, this.camera),
          (this.quad.material = this.post),
          (this.post.uniforms.hurt.value = this.hurt),
          (this.post.uniforms.scale.value = (this.scale * this.image.width) / this.w),
          t.setRenderTarget(null),
          t.render(this.quad, this.camera));
      }
    };
  });
export { $e, $f, $o, $r, $t, A3, Af, Bf, Br, Bt, C3, Cd, Cf, D3, Da, Dd, De, Df, E3, Ef, El, Ff, Fh, Gi, Gt, Gx, Hf, Hh, Hu, I3, Id, If, Jf, Jh, Kx, L3, M3, N, Ne, Nf, Nt, Oe, Oi, Ox, P3, Pf, Pt, Qe, Qf, Qh, R3, Rd, Lite, Rf, Rn, S3, Se, T3, U3, Ud, Uf, Ut, Vf, Vh, Wx, Yt, Yx, Z, Zx, _3, _d, _f, _n, a3, b3, bi, c3, cn, co, cs, d0, d3, dt, eT, ee, et, f3, fe, fo, g3, go, h3, ho, iT, ie, kf, kh, ku, l3, lo, m3, me, mo, n3, o3, p3, pe, pi, po, qx, r3, rn, s3, tT, ta, te, u3, uo, v3, vi, w3, wd, wf, x3, y3, yf, yt, zi, zt, zx };
