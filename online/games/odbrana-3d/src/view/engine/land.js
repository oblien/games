// Ground painter, river, bridges, gates and all scenery of a map.
// From the original 3D client of "Odbrana" (MIT, (c) 2026 Stevan Bogosavljevic). Names are minified, docs/PLAN.md section "View" has the dictionary.
import { BufferGeometry as Hi, Uint8BufferAttribute as Vs, Float32BufferAttribute as li } from 'three';
import { $3, $d, Bd, H3, Hd, Hr, Lo, Nh, dr, fs, hn, ia, jt, na, un, us } from './props.js';
import { $e, $r, $t, Bf, Br, De, Gt, N, Ne, Oe, Oi, Qe, Rn, Se, Z, a3, c3, cn, d3, dt, ee, fe, ie, l3, me, pi, te, vi, y3, yf, yt, zt } from './core.js';
import { Yf, xo } from './figures.js';
const En = () => {}; // set-up of removed modules
var n4, qf, r4, s4, a4, In, ep, iu, tp, ru, ST, Qd, xT, jd, Xd, TT, AT, Nd, h4, u4, Un, op, dp, b4, su;
function vT(i, e, t, n, r, s, a, o = !1) {
  let d = s >> 16,
    l = (s >> 8) & 255,
    c = (s & 255) > l ? c3 : d > l * 1.02 || o ? l3 : d3,
    h = a() * fe,
    u = 0.72 + a() * 0.5;
  for (let f = 0; f < 2; f++) {
    let m = h + 1.49 * f,
      b = Math.cos(m) * r * 0.742,
      g = Math.sin(m) * r * 0.742,
      p = r * 0.267;
    i.frond(
      [e - b, t, n - g],
      [e - b + p, t + r, n - g],
      [e + b + p, t + r, n + g],
      [e + b, t, n + g],
      [Math.sin(m) * 0.51, 0.78, -Math.cos(m) * 0.51],
      c,
      u,
    );
  }
}
var o4 = ie(() => {
    'use strict';
    En();
    $t();
    ((n4 = {
      field: 5539655,
      grass: 8503107,
      trail: 13011283,
      loam: 7816247,
      flagstone: 11510674,
      accent: 15316293,
    }),
      (qf = {
        field: 4687443,
        grass: 7712075,
        trail: 11829083,
        loam: 6837057,
        flagstone: 12298632,
        accent: 15575109,
      }),
      (r4 = {
        field: 3699295,
        grass: 4560242,
        trail: 11108704,
        loam: 5982015,
        flagstone: 10459538,
        accent: 13004597,
      }),
      (s4 = {
        field: 13690355,
        grass: 11061481,
        trail: 11773591,
        loam: 8221291,
        flagstone: 11511453,
        accent: 10379304,
      }),
      (a4 = {
        field: 11891756,
        grass: 14388260,
        trail: 13143900,
        loam: 7558968,
        flagstone: 12100230,
        accent: 16238665,
      }),
      (In = (i) => '#' + (i & 16777215).toString(16).padStart(6, '0')),
      (ep = (i, e, t) => {
        let n = 1 / 0;
        for (let r = 1; r < t.length; r++) {
          let s = t[r - 1],
            a = t[r],
            o = a.x - s.x,
            d = a.y - s.y,
            l = N(((i - s.x) * o + (e - s.y) * d) / (o * o + d * d || 1));
          n = Math.min(n, (i - s.x - l * o) ** 2 + (e - s.y - l * d) ** 2);
        }
        return Math.sqrt(n);
      }),
      (iu = class {
        paper = document.createElement('canvas');
        c = this.paper.getContext('2d', { alpha: !1 });
        rand;
        world;
        dy;
        bounds;
        y;
        constructor(e, t, n, r, s = 2048) {
          ((this.world = e),
            (this.bounds = t),
            (this.y = e.groundY),
            (this.rand = Qe(r)),
            (this.dy = n));
          let [a, o, d, l] = t;
          ((this.paper.width = s), (this.paper.height = Math.round((l * s) / d)));
          let c = this.c;
          (c.scale(this.paper.width / d, this.paper.height / l),
            c.translate(-a, -o),
            (c.fillStyle = In(n.field)),
            c.fillRect(a, o, d, l));
        }
        meadow(e = 1) {
          let [t, n, r, s] = this.bounds,
            { c: a, rand: o, dy: d } = this;
          for (let l = 0; l < 1050 * e; l++) {
            let c = t + o() * r,
              h = n + o() * s,
              u = 29 + o() * 106,
              f = te(o() < 0.47 ? d.grass : o() < 0.6 ? d.loam : d.field, 0.6 + o() * 0.68);
            a.fillStyle = In(f);
            for (let m = 0; m < 8; m++) {
              let b = o() * u,
                g = o() * fe;
              ((a.globalAlpha = 0.037 + o() * 0.11),
                this.ellipse(
                  c + Math.cos(g) * b,
                  h + Math.sin(g) * b,
                  (0.21 + o() * 0.52) * u,
                  (0.16 + o() * 0.3) * u,
                  g * 0.22,
                ));
            }
          }
          for (let l = 0; l < 14500 * e; l++) {
            ((a.fillStyle = In(te(o() < 0.6 ? d.grass : d.field, 0.55 + o() * 0.94))),
              (a.globalAlpha = 0.12 + o() * 0.24));
            let c = t + o() * r,
              h = n + o() * s;
            this.ellipse(c, h, 1.4 + o() * 8, 1 + o() * 3, o() * 2 - 1);
          }
          return ((a.globalAlpha = 1), this);
        }
        ellipse(e, t, n, r = n, s = 0) {
          let a = this.c;
          (a.beginPath(), a.ellipse(e, t, n, r, s, 0, fe), a.fill());
        }
        shade(e, t, n, r = n, s = 0.74, a = 1971220) {
          let o = this.c;
          (o.save(), o.translate(e, t), o.scale(n, r));
          let d = o.createRadialGradient(0, 0, 0, 0, 0, 1);
          (d.addColorStop(0, In(a)),
            d.addColorStop(0.44, In(a) + 'b0'),
            d.addColorStop(1, In(a) + '00'),
            (o.globalAlpha = s),
            (o.fillStyle = d),
            o.fillRect(-1, -1, 2, 2),
            o.restore());
        }
        stroke(e, t, n, r = 1) {
          let s = this.c;
          ((s.lineJoin = 'round'),
            (s.lineCap = 'round'),
            (s.globalAlpha = r),
            (s.strokeStyle = In(n)),
            (s.lineWidth = t),
            s.beginPath());
          for (let a of e) s.lineTo(a.x, a.y);
          (s.stroke(), (s.globalAlpha = 1));
        }
        road(e, t, n = 0.25) {
          let { c: r, rand: s, dy: a } = this;
          (this.stroke(e, t * 1.68, a.loam, 0.16),
            this.stroke(e, t * 1.36, a.trail, 0.23),
            this.stroke(e, t * 1.03, a.loam, 0.47),
            this.stroke(e, t * 0.91, a.trail, 0.82));
          for (let o = 1; o < e.length; o++) {
            let d = e[o - 1],
              l = e[o],
              c = Math.hypot(d.x - l.x, d.y - l.y),
              h = Math.atan2(l.y - d.y, l.x - d.x);
            (r.save(), r.translate(d.x, d.y), r.rotate(h));
            for (let u = 0; u < c * 0.45; u++) {
              let f = s() * c,
                m = s() - 0.5;
              ((r.globalAlpha = 0.09 + 0.28 * s()),
                (r.fillStyle = In(te(s() > 0.23 ? a.trail : a.loam, 0.74 + s() * 0.52))),
                this.ellipse(f, m * t * 1.19, 5 + s() * 21, 2 + s() * t * 0.166, s() - 0.5));
            }
            for (let u = 0; u < c * 0.48; u++) {
              let f = s() * c,
                m = (s() - 0.5) * 1.41;
              ((r.globalAlpha = 0.13 + 0.39 * s()),
                (r.fillStyle = In(te(s() > 0.36 ? a.loam : a.flagstone, 0.78 + s() * 0.72))),
                this.ellipse(f, t * m, 0.5 + s() * 3, 0.43 + s() * 1.33, s() - 0.5));
            }
            for (let u = 4; u < c - 5; u += 8 + s() * 6)
              if (!(s() > n))
                for (let f = -t * 0.41 + s() * 6; f < t * 0.36; f += t * (0.2 + s() * 0.14))
                  s() < 0.28 ||
                    this.flagstone(
                      u,
                      f,
                      6 + s() * 5,
                      t * (0.14 + s() * 0.16),
                      te(a.flagstone, 0.81 + 0.31 * s()),
                      0.39 + s() * 0.37,
                    );
            r.restore();
          }
        }
        flagstone(e, t, n, r, s, a = 1) {
          let { c: o, rand: d } = this;
          (o.save(),
            o.translate(e, t),
            o.rotate(d() * 0.3 - 0.15),
            o.scale(n, r),
            (o.globalAlpha = a));
          let l = () => {
            (o.beginPath(),
              o.moveTo(-0.47, -0.22),
              o.lineTo(-0.29, -0.45),
              o.lineTo(0.33, -0.43),
              o.lineTo(0.49, -0.13),
              o.lineTo(0.42, 0.28),
              o.lineTo(0.18, 0.45),
              o.lineTo(-0.28, 0.39),
              o.lineTo(-0.46, 0.15),
              o.closePath(),
              o.fill());
          };
          (o.translate(0.05, 0.09),
            (o.fillStyle = In(te(s, 0.51))),
            l(),
            o.translate(-0.07, -0.16),
            (o.fillStyle = In(te(s, 1.19))),
            l(),
            o.translate(0.02, 0.08),
            (o.fillStyle = In(s)),
            l(),
            o.restore());
        }
        finish(e = 14, t) {
          let {
            bounds: [n, r, s, a],
            world: o,
            y: d,
          } = this;
          o.landscape(this.paper, n, r, s, a);
          let l = Math.ceil(s / e),
            c = Math.ceil(a / e),
            h = [],
            u = [],
            f = [],
            m = [];
          for (let g = 0; g <= c; g++)
            for (let p = 0; p <= l; p++) {
              let L = n + (s * p) / l,
                M = r + (a * g) / c,
                v = g * (l + 1) + p,
                A = d(L - 2, M) - d(L + 2, M),
                P = d(L, M - 2) - d(L, M + 2),
                E = Math.hypot(4, A, P);
              (h.push(L, d(L, M) - (t?.(L, M) ?? 0), M),
                u.push(A / E, 4 / E, P / E),
                f.push(255, 255, 255, a3),
                p < l && g < c && m.push(v, v + l + 1, v + 1, v + 1, v + l + 1, v + l + 2));
            }
          let b = new Hi();
          (b.setAttribute('position', new li(h, 3)),
            b.setAttribute('normal', new li(u, 3)),
            b.setAttribute('paint', new Vs(f, 4, !0)),
            b.setIndex(m),
            o.fixed(b));
        }
        sow(e, t = 1) {
          let {
            bounds: [n, r, s, a],
            world: o,
            y: d,
            rand: l,
            dy: c,
          } = this;
          for (let h = n; h < n + s; h += 320)
            for (let u = r; u < r + a; u += 320)
              o.fixed((f) => {
                for (let m = 0; m < 46 * t; m++) {
                  let b = h + l() * 320,
                    g = u + l() * 320;
                  if (!e(b, g)) continue;
                  let p = te(l() < 0.27 ? c.accent : c.grass, 0.65 + l() * 0.55),
                    L = l() < 0.17,
                    M = 9 + l() * 26;
                  this.shade(b, g, M * 1.5, M, 0.18);
                  for (let v = 0; v < 4 + l() * 7; v++) {
                    let A = fe * l(),
                      P = M * l(),
                      E = b + P * Math.cos(A),
                      _ = g + P * Math.sin(A);
                    vT(f, E, d(E, _) - 0.9, _, 5.2 + l() * 8, p, l, v === 0 && L);
                  }
                }
                for (let m = 0; m < 23 * t; m++) {
                  let b = h + l() * 320,
                    g = u + l() * 320;
                  if (!e(b, g)) continue;
                  let p = 1.2 + l() ** 3 * 6;
                  (this.shade(b, g, p * 2.5, p * 2, 0.44),
                    f.loft(
                      b,
                      g,
                      [
                        [d(b, g) - p * 0.74, p * 1.3, p],
                        [d(b, g) + p * 0.54, p * 0.82, p * 0.6, p * 0.3],
                      ],
                      te(c.flagstone, 0.57 + l() * 0.64),
                      ee,
                      5,
                      l() * 4,
                      2,
                    ));
                }
              });
        }
      }));
  });
function bs(i, e, t, n, r, s = 1) {
  for (let a = 0; a < t; a++) {
    let o = (0.61 + 3.61 * e() ** 3) * s,
      d = (e() - 0.5) * n,
      l = (e() - 0.5) * r;
    i.loft(
      d,
      l,
      [
        [-o * 0.21, o * 1.31, o],
        [o * 0.61, o * 0.83, o * 0.71, o * 0.42],
        [o, o * 0.47, o * 0.3],
      ],
      te(8812129, 0.57 + e() * 0.73),
      ee,
      5,
      e() * 6.28,
      2,
    );
  }
}
var nu = ie(() => {
  'use strict';
  $t();
});
var d4 = ie(() => {
    'use strict';
    $t();
    Nh();
    nu();
    Oi();
    ((tp = -3.69),
      (ru = (i) => ((i = N(i)), i * i * (3 - 2 * i))),
      (ST = 9866363),
      (Qd = class {
        crossings = [];
        line;
        height;
        r;
        seed;
        swap;
        icy;
        foam = [];
        footprints = new WeakMap();
        wakes = [];
        constructor(e) {
          ((this.line = e.line),
            (this.height = e.height),
            (this.seed = e.seed),
            (this.r = e.radius),
            (this.swap = !!e.horizontal),
            (this.icy = !!e.icy));
        }
        at(e, t, n = 0) {
          let r = this.line(t) + e;
          return this.swap ? [t, this.height(t) + n, r] : [r, this.height(t) + n, t];
        }
        road(e, t, n = !1) {
          let r = (s) => (this.swap ? { x: e[s].y, y: e[s].x } : e[s]);
          for (let s = 1; s < e.length; s++) {
            let a = r(s - 1),
              o = r(s),
              d = a.x - this.line(a.y),
              l = o.x - this.line(o.y);
            if (d < 0 == l < 0 || Math.abs(l - d) < 0.03) continue;
            let c = 0,
              h = 1;
            for (let p = 0; p < 13; p++) {
              let L = (c + h) / 2;
              a.x + (o.x - a.x) * L - this.line(a.y + (o.y - a.y) * L) < 0 == l < 0
                ? (h = L)
                : (c = L);
            }
            let u = a.y + (o.y - a.y) * ((c + h) / 2),
              f = N((o.y - a.y) / (l - d), -1.14, 1.14);
            if (this.crossings.some((p) => Math.abs(p.t - u) <= (t + p.span) * 0.66 + 17)) continue;
            let m = this.at(-this.r, u - this.r * f),
              b = this.at(this.r, u + this.r * f),
              g = Math.hypot(b[0] - m[0], b[2] - m[2]);
            this.crossings.push({
              t: u,
              center: this.at(0, u),
              cos: (b[0] - m[0]) / g,
              sin: (b[2] - m[2]) / g,
              grade: (b[1] - m[1]) / g,
              length: g + 33,
              span: t,
              stone: n,
            });
          }
          return this;
        }
        deck(e, t, n) {
          let r = t - e.center[0],
            s = n - e.center[2],
            a = Math.abs(r * e.cos + s * e.sin) - 0.5 * e.length,
            o = Math.abs(s * e.cos - r * e.sin) - 0.5 * e.span;
          return ru(1 - Math.max(a, o) / 35);
        }
        near(e, t, n = 18) {
          let r = this.swap ? t : e,
            s = this.swap ? e : t;
          return Math.abs(r - this.line(s)) < this.r + n;
        }
        terrain(e) {
          return (t, n) => {
            let r = this.swap ? n : t,
              s = this.swap ? t : n,
              a = r - this.line(s),
              o = Math.abs(a),
              d = ru((this.r + 129 - o) / 112),
              l = e(t, n);
            if (!d) return l;
            let c = this.height(s) + 1.2 - (this.icy ? 4.1 : 10.7) * ru((this.r + 16 - o) / 45);
            for (let h of this.crossings) {
              let u = this.deck(h, t, n);
              if (!u) continue;
              let f = (t - h.center[0]) * h.cos + (n - h.center[2]) * h.sin,
                m = h.center[1] + 2 + f * h.grade;
              c += (m - c) * u;
            }
            return l + (c - l) * d;
          };
        }
        bed = (e, t) => {
          let n = this.swap ? t : e,
            r = this.swap ? e : t,
            s = 4.92 * Math.sin(r * 0.064) + 1.77 * Math.sin(r * 0.217) + 2.31 * Math.cos(n * 0.11);
          return 21 * ru((this.r + 12 - Math.abs(n - this.line(r)) + s) / 27);
        };
        bridge(e, t, n, r) {
          let [s, a, o] = t.center,
            { length: d, span: l } = t,
            c = Math.atan2(-t.sin, t.cos),
            h = Math.ceil(d / (t.stone ? 17 : 8.3)),
            u = d / h;
          e.at(De(s, a + 1.9, o, c, 0, Math.atan(t.grade)), () => {
            for (let f of [-1, 1]) {
              e.block(
                0,
                -6.89,
                f * (l * 0.5 - 5),
                d,
                7,
                5.93,
                t.stone ? 7365198 : 6176041,
                t.stone ? ee : Z,
                1.01,
              );
              for (let m of [-1, 1]) {
                let b = m * (d * 0.5 - 16);
                (e.block(b, -14, f * (l * 0.5 - 6), 22, 22, 19, ST, ee, 1.49),
                  t.stone
                    ? (e.block(b, -1, f * l * 0.5, 18, 24, 13, 9273970, ee, 1.54),
                      e.block(b, 12, f * l * 0.5, 22, 5, 17, 11707791, ee, 1.43))
                    : (e.block(b, 1, f * (l * 0.5 - 2), 5.11, 38.01, 5.11, 7491902, Z, 0.62),
                      e.block(b, 16, f * (l * 0.5 - 2), 5.47, 2.73, 5.44, 5194038, me, 0.17)));
              }
              if (!t.stone) {
                (e.block(0, 13, f * (l * 0.5 - 2), d - 26, 3.26, 3.41, 9069117, Z, 0.47),
                  e.block(0, 5.71, f * (l * 0.5 - 2), d - 26, 2.41, 2.47, 7422758, Z, 0.41));
                for (let m = -1; m <= 1; m++)
                  e.block(m * d * 0.246, 1, f * (l * 0.5 - 2), 4.14, 32.06, 4.1, 6833966, Z, 0.71);
              }
            }
            for (let f = 0; f < h; f++) {
              let m = (f + 0.5) * u - d * 0.5;
              if (t.stone) {
                for (let b = 0; b < 3; b++)
                  e.block(
                    m,
                    -4.24,
                    ((b - 1) * l) / 3,
                    u - 0.26,
                    8.64,
                    l / 3 - 0.14,
                    te(11971480, 0.83 + r() * 0.22),
                    ee,
                    0.94,
                  );
                for (let b of [-1, 1])
                  e.block(
                    m,
                    1.43,
                    b * l * 0.5,
                    u - 0.41,
                    9,
                    10.18,
                    te(10260602, 0.86 + r() * 0.18),
                    ee,
                    0.86,
                  );
              } else {
                e.block(
                  m,
                  -1.93,
                  r() - 0.5,
                  u - 0.31,
                  4 + r() * 0.7,
                  l + 2.43 + r() * 4,
                  te(8804919, 0.73 + r() * 0.51),
                  Z,
                  0.64,
                );
                for (let b of [-1, 1])
                  e.cone(m, 0.12, b * (l * 0.5 - 6.32), 0.79, 0.42, 0.76, 5128504, me, 6);
              }
            }
            t.stone && Gt(e, 15 - d * 0.5, 21, -l * 0.5, n, 0.78);
          });
        }
        build(e, t, n, r, s = () => !0) {
          let a = Qe(this.seed),
            o = e.world;
          this.foam = [];
          for (let d = n; d < r; d += 249)
            o.fixed((l) => {
              for (let c = 0; c < 21; c++) {
                let h = d + (c * 249) / 21,
                  u = h + 249 / 21;
                for (let f = 0; f < 5; f++) {
                  let m = (f * 0.4 - 1) * (this.r + 24),
                    b = m + 0.4 * (this.r + 24),
                    g = this.icy ? 7967382 : f === 0 || f === 4 ? 4744279 : 2577241,
                    p = this.icy ? -2.77 : tp;
                  l.face(
                    this.at(m, h, p),
                    this.at(m, u, p),
                    this.at(b, u, p),
                    this.at(b, h, p),
                    g,
                    Br,
                    [0, 1, 0],
                  );
                }
              }
              for (let c = 0; c < 58; c++) {
                let h = c % 2 ? 1 : -1,
                  u = d + a() * 249,
                  f = h * (this.r + 26 * a() - 4),
                  [m, b, g] = this.at(f, u);
                if (this.crossings.some((L) => this.deck(L, m, g) > 0.02) || !s(m, g)) continue;
                let p = 2.74 + a() ** 2 * 10.71;
                (l.atPoint(m, b - 4.24, g, a() * fe, () => {
                  (hn(
                    l,
                    a,
                    p,
                    p * (0.64 + a() * 0.84),
                    p * 1.21,
                    te(8486e3, 0.62 + a() * 0.43),
                    0,
                    this.icy,
                  ),
                    f * h > this.r + 4 &&
                      a() < 0.52 &&
                      l.atPoint(0, 3.75, 0, 0, () =>
                        un(l, a, 6.56 + a() * 7.12, this.icy ? 9069892 : 6452022),
                      ),
                    a() < 0.23 && bs(l, a, 6, 13, 16));
                }),
                  e.shade(m, g, 17, 15, 0.45),
                  f * h < this.r && !this.icy && this.foam.push(this.at(f * 0.97, u, -2.51)));
              }
            });
          for (let d of this.crossings) o.fixed((l) => this.bridge(l, d, t, a));
        }
        plant(e, t, n, r, s, a, o) {
          if (this.icy || o < 0.15 || this.footprints.get(t) === n) return;
          this.footprints.set(t, n);
          let d = this.swap ? r : s;
          !this.near(r, s, 0) ||
            this.height(d) + tp - e.groundY(r, s) < 0.22 ||
            (this.wakes.length < 112 &&
              this.wakes.push({ x: r, z: s, time: e.time, size: a, force: o }));
        }
        ripples(e) {
          let t = 0;
          for (let n of this.wakes) {
            let { x: r, z: s, time: a, size: o, force: d } = n,
              l = e.time - a;
            if (l < 0 || l > 0.57) continue;
            this.wakes[t++] = n;
            let c = this.height(this.swap ? r : s) + tp + 1.04;
            if (!e.visible(r, c, s, 24)) continue;
            let h = l / 0.57,
              u = (1 - h) ** 2 * d,
              f = o * (4 + 22 * (1 - (1 - h) ** 1.6)),
              m = this.swap ? l * 6 : 0,
              b = this.swap ? 0 : l * 6;
            (e.dust.add(r + m, c, s + b, f, f * 0.94, 13957631, 0.76 * u, 0.65 + 0.22 * h, 0, !0),
              e.dust.add(r + m, c + 0.04, s + b, f * 0.82, f * 0.78, 11532799, 0.33 * u, -1.6, 0, !0));
            for (let g = 0; g < 5; g++) {
              let p = g * 2.4 + r + s,
                L = l / (0.177 + 0.031 * g);
              if (L > 1) continue;
              let M = o * (0.86 + 0.26 * (g % 2)),
                v = o * (2 + L * (4 + g * 2));
              e.dust.add(
                r + Math.cos(p) * v,
                c + o * d * L * (1 - L) * (12 + 7 * g),
                s + Math.sin(p) * v,
                M,
                M * (1.86 - L),
                14743807,
                0.94 * d * (1 - L * L),
                -0.45,
                Math.cos(p) * 0.65,
              );
            }
          }
          this.wakes.length = t;
        }
        animate(e) {
          !this.icy && e.time > 0
            ? ((e.brook = this), this.ripples(e))
            : this.wakes.length && (this.wakes.length = 0);
          let t = 0;
          for (let [n, r, s] of this.foam) {
            let a = (e.time * 0.74 + t++ * 0.286) % 1;
            if (!e.visible(n, r, s, 16)) continue;
            let o = Math.sin(Math.PI * a);
            e.dust.add(
              n + (this.swap ? 14 * a : 0),
              r,
              s + (this.swap ? 0 : 14 * a),
              3 + 3 * a,
              2,
              14209708,
              o * 0.67,
              -1.6,
              a,
              !0,
            );
          }
        }
      }));
  });
function np(i, e, t, n, r, s, a, o = 20) {
  for (let d = 0; d < o; d++) {
    let l = (fe * d) / o,
      c = (fe * (d + 1)) / o;
    i.rod(
      [e + Math.cos(l) * r, t + Math.sin(l) * r, n],
      [e + Math.cos(c) * r, t + Math.sin(c) * r, n],
      s,
      a,
      me,
      s,
      6,
    );
  }
}
function l4(i, e, t, n, r, s = 1) {
  for (let a = 0; a < r; a++)
    i.at(De(e, t - a * 3.54 * s, n, a % 2 ? 0.97 : -0.25, 0, 0, s, 1.54 * s, s), () =>
      np(i, 0, 0, 0, 1.34, 0.34, 4997689, 7),
    );
}
function PT(i) {
  (i.sculpt(
    [
      [-3, 12, 10],
      [3, 11, 11],
      [13, 9.6, 10.1],
      [19, 10.1, 10.3],
    ],
    4730142,
    Z,
    13,
    (t, n) => {
      ((t[0] *= 1 + 0.053 * Math.sin(5 * n)), (t[2] *= 1 + 0.06 * Math.cos(7 * n)));
    },
  ),
    i.cone(0, 18.66, 0, 9.66, 0.69, 9.66, 9924683, Z, 12));
  for (let t of [3.6, 14.6]) i.cone(0, t, 0, 10.91, 2.32, 10.86, dt, me, 13);
  (i.block(0, 20, 0, 18, 2, 10, AT, me, 0.64),
    i.sculpt(
      [
        [20, 8, 4.81],
        [22, 6.09, 3.52],
        [24, 5.44, 3.27],
        [26, 7.47, 4],
      ],
      dt,
      me,
      10,
    ),
    i.block(0, 27, 0, 21, 3.78, 8.34, 7829107, me, 0.72),
    i.rod([10, 27, 0], [20.78, 28.27, 0], 3.17, 8025459, me, 0.32, 9),
    i.block(-6, 28.98, 0, 1.65, 0.04, 1.65, TT, me),
    i.rod([-8, 29.39, 11], [4, 30.12, 2.08], 0.84, Xd, Z),
    i.timber([1, 30.75, 0.03], [6.17, 30.75, 6.86], 3.08, 2.94, 5327172, me),
    i.rod([8, 19, 4], [16, 0, 14], 1.34, jd, Z),
    i.timber([11, 2, 18.67], [19, 2, 9.27], 4.03, 4.01, dt, me));
}
function Zd(i, e, t = 33) {
  for (let n = 0; n < 4; n++)
    for (let r = 0; r < 5 - n; r++) {
      let s = (r - 2 + n * 0.5) * 6.31,
        a = 2.9 + 5.47 * n,
        o = e() * 3.15;
      (i.rod([s, a, o - t * 0.5], [s, a, o + t * 0.5], 3.22, te(jd, 0.52 + 0.54 * e()), Z, 3.18, 8),
        i.rod(
          [s, a, o + t * 0.5],
          [s, a, o + t * 0.5 + 0.14],
          2.83,
          te(12421464, 0.74 + e() * 0.37),
          Z,
          2.81,
          8,
        ),
        i.rod([s, a, o + t * 0.5 + 0.13], [s, a, o + t * 0.5 + 0.19], 1.56, Xd, Z, 1.61, 7));
    }
}
function la(i, e) {
  for (let t = 0; t < 4; t++) {
    let n = (t * fe) / 3,
      r = t === 3 ? 0 : 7.87;
    i.at(De(Math.sin(n) * r, t === 3 ? 13.52 : -0.5, Math.cos(n) * r, n, 0.14 * e(), -0.12), () => {
      (i.sculpt(
        [
          [0, 4.9, 4.51],
          [2.87, 8.92, 6.78],
          [7.87, 9.29, 6.54],
          [12.46, 7.26, 5.87],
          [15, 1.67, 1.49],
          [18.27, 2.94, 2.12],
        ],
        te(12097132, 0.76 + e() * 0.34),
        $e,
        11,
        (s, a, o) => (s[2] += 0.42 * Math.sin(a * 4 + o)),
      ),
        i.cone(0, 14.75, 0, 2.22, 1.13, 2.03, yt, Oe, 8));
    });
  }
}
function ip(i, e, t, n, r) {
  i.cone(0, e, 0, t, n, t + 0.06, te(Nd, 0.67), me, 28);
  for (let s = 0; s < r; s++) {
    let a = (s * fe) / r;
    i.round(Math.cos(a) * t, e + n * 0.5, Math.sin(a) * t, 0.81, 0.82, 0.84, 9467229, me, 6, 3);
  }
}
function yT(i, e, t) {
  (i.atPoint(0, -8, 0, 0, () => jt(i, t, 61, 24, 3, 47, 8615015)),
    i.block(0, 16, 5, 64, 6.47, 59, 6444361, ee, 0.99),
    i.block(0, 36, -5, 54, 39.8, 32, 4338219, ee, 1.77));
  for (let n of [-1, 1]) {
    i.atPoint(n * 21, 19, 17, Math.PI * 0.5, () => jt(i, t, 30, 31, 5, 11, 9589561, 0.47));
    for (let r = 0; r < 2; r++) i.block(n * 28, 29 + r * 18, 16, 1.47, 4, 27, dt, me, 0.62);
  }
  (i.atPoint(0, 17, 20, 0, () => ia(i, t, 31, 14, 16), 0.921),
    i.block(0, 29, 13.39, 29, 21, 2.1, 16745755, cn, 1.31),
    i.block(0, 42, 13.52, 22, 5, 2.2, 12730637, cn, 0.87));
  for (let n = 0; n < 64; n++) {
    let r = t() * 30 - 15,
      s = t() * 21 + 11;
    i.at(De(r, 19 + t() * 3.11, s, t() * 1.44, t() * 0.54, t() * 0.62), () => {
      i.block(
        0,
        0,
        0,
        2.8 + t() * 4,
        2.33 + t() * 3,
        4.1,
        s < 27 ? 12661777 : 2826263,
        s < 27 || t() > 0.74 ? yf : ee,
        0.65,
      );
    });
  }
  for (let n of [-9, 1, 8]) e.at(i, n, 22, 26, 'torch', n === 1 ? 1.18 : 0.81);
  (i.sculpt(
    [
      [46, 32, 28],
      [53, 32, 28],
      [60, 31, 27],
      [80, 14.5, 14.5],
      [87, 14.4, 14.4],
      [127, 13.22, 13.22],
      [131, 13, 13],
    ],
    7492418,
    me,
    28,
  ),
    ip(i, 48.3, 32, 4.7, 22),
    ip(i, 57, 31.45, 2.15, 26));
  for (let n of [81, 103, 124]) ip(i, n, n < 105 ? 14.93 : 14.51, 3.31, 14);
  (i.cone(0, 128, 0, 16.6, 4.94, 16.91, 5849656, me, 26),
    i.cone(0, 132.9, 0, 13.61, 0.23, 13.6, 2563610, ee, 23),
    i.block(0, 73, 21, 14.87, 8.37, 1.48, Nd, me, 0.69));
  for (let n of [-1, 1]) i.rod([n * 6, 73, 21], [n * 6, 73, 22.33], 0.89, Ne, me);
  e.at(i, 0, 131.3, 0, 'smoke', 1.69);
  for (let n of [-1, 1]) {
    (i.rod([n * 11, 91, 0], [n * 32, 91, 0], 3.73, Nd, me, 3.32, 12),
      i.rod([n * 32, 91, 0], [n * 39, 83, 0], 3.58, Nd, me, 3.36, 12),
      i.rod([n * 39, 83, 0], [n * 39, 16, 0], 3.37, Nd, me, 3.81, 12));
    for (let r of [22, 68, 76]) i.cone(n * 39, r, 0, 4.54, 2.39, 4.5, dt, me, 12);
  }
  for (let n of [-1, 1]) i.atPoint(n * 18, 0, 35, 0, () => zt(i, 15));
  (i.rod([-4, 22, 21], [22, 22, 38], 0.81, 9331781, me),
    i.rod([-9, 22, 21], [-4, 22, 42], 1, dt, me),
    i.rod([-8, 22, 26], [10, 22.44, 31], 1.09, 16742169, cn));
}
function c4(i, e, t) {
  (i.atPoint(0, 0, 0, 0, () => yT(i, e, t)),
    i.atPoint(1, -6, -26, 0, () => jt(i, t, 164, 71, 9, 16, 7825745)));
  for (let n of [-1, 1]) {
    (i.atPoint(n * 57, -7, 1, Math.PI * 0.5, () => jt(i, t, 71, 22, 3, 43, xT)),
      i.block(n * 57, 15, 4, 43, 4, 64, jd, Z, 0.78));
    for (let r of [-24, 21])
      (i.block(n * 76, 42, r, 6.63, 89, 6.41, yt, Z, 0.99),
        i.block(n * 76, 20, r, 7.82, 3.06, 7.92, dt, me, 0.621),
        i.timber([n * 76, 55, r], [n * 46, 83, r], 4.02, 4.32, Xd));
    i.block(n * 58, 78, -5, 52, 7, 6, jd, Z, 0.83);
    for (let r = 0; r < 6; r++)
      i.at(De(n * (39 + r * 8), 82, -5, 0, 0.23), () =>
        i.block(0, 0, 0, 7.82, 3.39, 77 + t() * 4, te(Xd, 0.77 + t() * 0.33), Z, 0.62),
      );
    for (let r = 0; r < 3; r++)
      i.timber([n * (36 + r * 19), 72, 33], [n * (36 + r * 19), 86, -39], 3.22, 4.14, yt);
    for (let r = 0; r < 6; r++)
      i.block(n * 57, 27 + r * 8, -17, 41, 7.41, 2.1, te(6771003, 0.78 + t() * 0.33), Z, 0.59);
    i.block(n * 57, 56, -14, 43, 4, 3, jd, Z, 0.48);
    for (let r = 0; r < 5; r++) {
      let s = n * (42 + 7 * r);
      (i.rod([s, 58, -11], [s, 33 + t() * 12, -11], 0.83, Xd, Z),
        i.block(s, 54, -11, 6, 3.39, 2.21, 4209461, me, 0.79));
    }
  }
  (i.atPoint(-60, 17, 10, 0.18, () => Zd(i, t, 24)),
    i.atPoint(57, 16, 14, -0.2, () => la(i, t), 0.82),
    i.atPoint(65, 0, 33, -0.36, () => zt(i, 32)),
    i.atPoint(-59, 1, 32, 0.26, () => pi(i, 19)),
    l4(i, 46, 71, 28, 8, 1.13),
    Gt(i, 74, 54, 26, e, 0.85),
    i.atPoint(-69, 3, 12, 0.25, () => PT(i), 0.84));
}
var rp = ie(() => {
    'use strict';
    $t();
    Oi();
    na();
    ((xT = 9865334), (jd = 6898475), (Xd = 8871229), (TT = 3679516), (AT = 5855318), (Nd = 10115902));
  });
function sp(i, e) {
  i.at(De(0, 0, 0, 0, 0, 0, e), () => {
    i.sculpt(
      [
        [-0.96, 0.93, 0.93],
        [-0.89, 1, 1],
        [-0.82, 1, 1],
        [-0.71, 0.87, 0.87],
        [-0.32, 0.67, 0.67],
        [0.11, 0.61, 0.61],
        [0.36, 0.49, 0.49],
        [0.54, 0.33, 0.33],
        [0.56, 0.12, 0.12],
      ],
      10055751,
      Se,
      19,
      void 0,
      2,
    );
    for (let [t, n] of [
      [-0.76, 0.99],
      [-0.64, 0.856],
      [0.172, 0.63],
      [0.26, 0.583],
    ])
      i.cone(0, t, 0, n, 0.049, n, Ne, Se, 19);
    (i.rod([0, -1.23, 0], [0, 1.31, 0], 0.102, dt, me),
      i.round(0, -1.12, 0, 0.21, 0.23, 0.21, 5457208, me, 9),
      i.cone(0, -0.95, 0, 0.88, 0.022, 0.86, 3548185, me, 16));
  });
}
function f4(i, e, t, n = h4) {
  (i.cone(0, -7, 0, 24 + 5.8, 10, 24 + 5.8, te(n, 0.67), ee, 16),
    i.cone(0, 0, 0, 25, 20, 25, 3945514, ee, 16));
  for (let s = 0; s < 4; s++)
    for (let a = 0; a < 12; a++) {
      let o = (fe * (a + (s % 2) * 0.5)) / 12;
      i.at(De(0, 0, 0, o), () =>
        i.block(
          0,
          s * 6.47 + 3,
          24,
          12.18,
          6.22,
          s === 3 ? 11.51 : 8.69,
          te(n, 0.77 + t() * 0.38),
          ee,
          0.71,
        ),
      );
    }
  i.cone(0, 20.2, 0, 20.4, 0.42, 20.4, 1851719, Br, 20);
  for (let s of [-1, 1])
    (i.block(s * 24, 40, 0, 5.19, 58, 6.6, yt, Z, 0.79),
      i.block(s * 24, 23, 0, 6.38, 5.63, 7.44, dt, me, 0.42),
      i.timber([s * 23, 48, 0], [s * 29, 65, 0], 3.61, 2.28, vi));
  (i.rod([-33, 51, 0], [34, 51, 0], 3.75, Un, Z, 4.37, 9),
    i.rod([0, 51, 4], [0, 20, 4], 0.672, 11571812, $e));
  for (let s = 0; s < 8; s++) i.rod([s * 1.11 - 6, 51, 0], [s * 1.11 - 5, 51, 0], 4.57, 11966307, $e);
  (i.block(34, 46, 0, 2.1, 14, 2.41, dt, me, 0.32),
    i.rod([34, 40, 0], [42, 40, 0], 1.19, 9856069, Z),
    fs(i, t, 71, 53, 14, 63, us),
    Gt(i, -24, 43, 11, e, 0.73),
    i.atPoint(5, 25, 23, 0, () => zt(i, 13)),
    i.atPoint(13, 0, -22, 0.22, () => zt(i, 21)));
}
function p4(i, e, t, n = !0) {
  for (let r = 0; r < 4; r++)
    i.at(De(0, 0, 0, r * fe * 0.25), () => {
      (i.timber([22, -4, 22], [18, 88, 18], 6.61, 6.61, u4),
        i.block(0, 28, 21, 44, 4.01, 4.06, Un, Z, 0.63),
        i.timber([-22, 3, 22], [19, 71, 19], 4.02, 4.32, Un),
        i.timber([-18, 75, 20], [20, 27, 21], 3.51, 3.24, Un),
        i.block(0, 68, 22, 54, 5.24, 7.11, yt, Z, 0.43));
      for (let s = 0; s < 3; s++)
        i.block(0, 73 + 5.31 * s, 24, 51, 4.93, 3.5, te(Un, 0.78 + 0.31 * t()), Z, 0.48);
      (i.block(20, 89, 20, 5.11, 51.7, 6, Un, Z, 0.41),
        i.block(0, 107, 20, 57, 6, 6, yt, Z, 0.52),
        i.block(0, 3, 21, 54, 14, 9, 7562832, ee, 1.1));
      for (let s of [68, 83, 105]) i.rod([20, s, 25], [20, s, 26.14], 0.877, dt, me);
    });
  for (let r = -3; r <= 3; r++) i.block(r * 7.16, 71, 0, 6.93, 4.1, 57, Un, Z);
  (fs(i, t, 66, 64, 17, 109, 5654072),
    n && i.atPoint(20, 111, 20, 0.091, () => Rn(i, 69, 10754077, 37)));
  for (let r of [-7, 7]) i.timber([r, 0, 31], [r, 75, 24], 1.86, 2.22, 10845266);
  for (let r = 0; r < 10; r++) i.block(0, r * 7.42 + 4, 31 - r * 0.69, 17, 1.81, 2.04, 8410161, Z);
  (i.atPoint(-21, 85, 22, 0, () => Gt(i, 1, 9, 0, e)), i.atPoint(-31, 0, 4, 0, () => zt(i, 22)));
}
function m4(i, e, t, n) {
  if (n) {
    jt(i, t, 96, 37, 5, 18, h4);
    for (let r = 0; r < 5; r++)
      i.block((r - 2) * 19, 38, 0, 18.74, 6, 21, te(12234905, 0.82 + t() * 0.27), ee, 1.22);
    for (let r of [-39, 39]) i.block(r, 44, 0, 16, 16, 22, 9602679, ee, 1.55);
    (i.atPoint(17, 0, 10, 0, () => zt(i, 20)),
      i.atPoint(-21, 0, 17, 0, () => la(i, t), 1.11),
      i.atPoint(-41, 40, 0, -0.27, () => Rn(i, 76, 10688791, 35)));
  } else {
    for (let r of [-42, 0, 42])
      (i.block(r, 13, 0, 5.24, 36, 5.76, yt, Z, 0.82), i.block(r, 27, 0, 5.74, 2.58, 6.28, dt, me));
    for (let r of [11, 24]) i.block(0, r, 3, 94, 6.78, 2.75, Un, Z, 0.37);
    (i.timber([-43, 24, 3], [0, 11, 3], 3.42, 4.55, u4),
      i.atPoint(31, 0, 8, 0.81, () => Zd(i, t, 26)),
      i.atPoint(-16, 0, 4, -0.19, () => pi(i, 17)),
      i.atPoint(-29, 2, 9, 0.33, () => np(i, 0, 12, 0, 12, 0.88, dt)));
  }
  (i.atPoint(44, n ? 59.64 : 37, 0, 0, () => Gt(i, 0, 0, 0, e, 0.77)),
    i.atPoint(0, 0, 13, 0, () => bs(i, t, 32, 107, 18)));
}
function g4(i, e, t, n = 8268834) {
  for (let r of [-1, 1])
    (i.block(r * 29, 36, -16, 3.91, 81, 4.12, Un, Z, 0.41),
      i.block(r * 29, 31, 17, 4.01, 64, 3.93, Un, Z, 0.71),
      i.timber([r * 29, 73, -16], [r * 29, 60, 19], 2.93, 3.53, Un),
      i.block(0, r === 1 ? 61 : 74, r * 17, 72, 4.61, 3.68, yt, Z, 0.63));
  for (let r = 0; r < 9; r++) {
    let s = (o, d) => [-36 + o * 8, 68 - d * 0.351 - 2.12 * Math.cos(d * 0.06), d],
      a = r % 2 ? 12822142 : n;
    for (let o = -2; o < 2; o++)
      i.face(
        s(r, o * 11),
        s(r, (o + 1) * 11),
        s(r + 1, (o + 1) * 11),
        s(r + 1, o * 11),
        a,
        $e,
        [0, 1, 0.27],
      );
    i.face(
      s(r, 22),
      [-36 + r * 8, 53, 22],
      [-28 + r * 8, 53, 22],
      s(r + 1, 22),
      te(a, 0.87),
      $e,
      [0, 0, 1],
    );
  }
  i.block(0, 13, 11, 62, 23, 14, 5584676, Z, 1.11);
  for (let r = 0; r < 13; r++)
    i.block((r - 6) * 4.61, 12, 18, 4.41, 25, 2.37, te(Un, 0.76 + t() * 0.36), Z, 0.41);
  i.block(0, 25, 12, 65, 3.43, 19, 9134145, Z, 0.61);
  for (let r = 0; r < 4; r++) {
    let s = (r - 1.5) * 14;
    i.block(s, 28, 11, 13, 4.64, 14, 10121545, Z, 0.44);
    for (let a = 0; a < 9; a++)
      i.round(
        s + ((a % 3) - 1) * 3.63,
        30 + t() * 2,
        11 + (Math.floor(a / 3) - 1) * 3.42,
        1.94,
        1.93,
        1.92,
        te([9778717, 8946496, 13144892, 7878429][r], 0.76 + t() * 0.37),
        $e,
        6,
        3,
      );
  }
  (Gt(i, -28, 42, 21, e, 0.73),
    i.atPoint(-31, 0, 25, 0, () => la(i, t)),
    i.atPoint(34, 0, 19, 0.22, () => zt(i, 26)));
}
var ap = ie(() => {
    'use strict';
    $t();
    Oi();
    rp();
    na();
    nu();
    ((h4 = 10457467), (u4 = 5850418), (Un = 8477756));
  });
function L4(i) {
  let e = i.weather === 'rain',
    t = i.weather === 'mist',
    n = i.weather === 'frost',
    r = i.weather === 'night' || i.terrain === 2;
  return {
    night: r ? 0.99 : e ? 0.53 : t ? 0.44 : i.weather === 'heat' ? 0.088 : n ? 0.22 : 0.282,
    mist: t ? 0.86 : e ? 0.68 : r ? 0.56 : 0.44,
    veil: t ? 0.327 : e ? 0.11 : n ? 0.123 : 0,
    wind: e ? 1.49 : i.weather === 'wind' ? 1.83 : 0.81,
    wet: e ? 0.87 : t ? 0.46 : 0.13,
    snow: n,
    sun: r ? [0.72, 1, -0.79] : i.id % 3 === 2 ? [-0.787, 1, -0.51] : [0.77, 1, -0.83],
  };
}
function ET(i) {
  return i.weather === 'frost'
    ? s4
    : i.weather === 'heat'
      ? { ...a4, field: 10324044, trail: 14135672 }
      : i.terrain === 3
        ? { ...qf, field: 9010785, grass: 7508034, trail: 13349518 }
        : i.terrain === 2 || i.size?.width === 1600
          ? { ...r4, trail: 13675644 }
          : i.terrain === 1
            ? { ...qf, field: 4684105, trail: 13806715 }
            : {
                ...n4,
                field: 4356425,
                grass: 8961604,
                loam: 6897449,
                trail: 12355161,
                accent: 13013571,
              };
}
function RT(i, e) {
  for (let t of [-1, 1])
    for (let n = -3; n < 4; n++)
      i.block(n * 8, 0.2, t * 27, 8.04, 3.6, 6, te(7754802, 0.8 + e() * 0.36), ee, 0.86);
  for (let t = -2; t < 3; t++)
    for (let n = -2; n < 3; n++) {
      let r = t * 11,
        s = n * 10,
        a = 10 + 7 * e();
      (i.cone(r, 0, s, 5.62, a, 2.71, te(13998653, 0.85 + e() * 0.32), Z, 6),
        i.cone(r, a * 0.65, s, 3.97, a * 0.096, 3.87, 8276514, Z, 6, 0));
      for (let o = -1; o < 2; o++)
        i.rod(
          [r + o * 2, a * 0.56, s],
          [r + 3.1 * o, a + 2 * e(), s + 2.4 * e()],
          1.04,
          15185489,
          Z,
          0.56,
          4,
        );
    }
}
function _T(i) {
  for (let e of [-1, 1]) {
    for (let t = 0; t < 10; t++) {
      let n = (r, s) => {
        let a = r / 10,
          o = 1 - (2 * a - 1) ** 2;
        return [e * (1 + o * (11 + s * 0.23)), s + (1 - o) * 6, (a - 0.5) * 81];
      };
      for (let r of [-4, 1, 6])
        i.face(
          n(t, r),
          n(t + 1, r),
          n(t + 1, r + 4.76),
          n(t, r + 4.76),
          te(8738100, 1 + r * 0.022),
          Z,
          [e, 0.21, 0.1],
        );
      (i.rod(n(t, 11), n(t + 1, 11), 0.97, 14594420, Z),
        i.face(
          [0, 0, n(t, 0)[2]],
          n(t, 0),
          n(t + 1, 0),
          [0, 0, n(t + 1, 0)[2]],
          5451548,
          Z,
          [0, 1, 0],
        ));
    }
    if (e === 1)
      for (let t of [-2, -1, 0, 1, 2])
        i.block(0, 8, t * 12, 22 - 2.87 * Math.abs(t), 2, 5.14, vi, Z, 0.33);
    i.rod([e * 6, 9, -24], [e * 19, 10, 21], 1.27, 11501649, Z);
  }
}
var M4 = ie(() => {
    'use strict';
    $t();
    o4();
    d4();
    Nh();
    Oi();
    na();
    ap();
    nu();
    Yf();
    ((op = (i) => i * i),
      (dp = (i, e, t, n) => op(i - t.x) + op(e - t.y) < op(n)),
      (b4 = (i, e, t) => N((i - e) / (t - e))));
    su = class {
      walk;
      lights = new $r();
      paths;
      river;
      mill;
      port;
      field;
      atlas;
      occupied = [];
      sites;
      edge;
      mountain;
      constructor(e, t) {
        ((this.field = t),
          (this.atlas = e),
          (this.paths = t.roads.map((d) => d.dots.map((l) => e.ground(l)))),
          (this.sites = t.sites.map((d) => e.ground(d))),
          (this.port = t.size?.width === 1440),
          (this.mountain = t.size?.width === 1600));
        let { span: n, depth: r } = e,
          s = t.id;
        this.edge = (d, l) => Math.max(-d, -l, d - n, l - r);
        let a = (d, l) => {
            let c = this.edge(d, l);
            return (
              5.22 * Math.sin(d * 0.016 + s) * Math.cos(l * 0.0142) +
              8.51 * Math.sin(d * 0.006 + l * 0.0082 + s * 0.451) +
              3.11 * Math.sin(d * 0.021 - l * 0.0161) +
              10.08 * (0.5 - l / r) +
              (this.mountain ? 51 : 24) * b4(-l, -112, 46) ** 2 -
              58 * b4(c, 72, 283) ** 1.82
            );
          },
          o = t.name === 'Stari mlin';
        if (t.terrain === 1 || o || t.river) {
          let d = e.portrait ? e.stretch : 1,
            l = (u) => {
              let f = e.portrait ? u : u / e.stretch;
              return (
                (o
                  ? 627 + 21 * Math.cos((f - 89) * 0.01) + 9 * Math.sin(f * 0.021)
                  : (t.river || 530) + 9 * Math.cos(f * 0.013 + s) + 5 * Math.sin(f * 0.027)) * d
              );
            },
            c = (u) => -8 - u * 0.008 - 1.24 * Math.sin(u * 0.011),
            h = (this.river = new Qd({
              line: l,
              height: c,
              radius: (o ? 36 : 44) * d,
              seed: 5671 + s,
              horizontal: e.portrait,
              icy: t.weather === 'frost',
            }));
          for (let u of this.paths) h.road(u, 75, s % 2 !== 0 || t.name === 'Kameni most');
          if (o) {
            let u = e.portrait ? 72 : l(127) + 23,
              f = e.portrait ? l(72) - 47 : 94;
            ((this.mill = new xo(
              u,
              c(e.portrait ? u : f) + 6.25,
              f,
              e.portrait ? -0.138 : -0.272,
              0.768,
            )),
              this.occupied.push({ p: { x: u, y: f }, r: 86 }));
          }
        } else if (this.port) {
          let l = (c) =>
            t.size.height * (e.portrait ? 1 : e.stretch) -
            31 +
            149 +
            23 * Math.cos(c * 0.009 + s) +
            9 * Math.cos(c * 0.023);
          this.river = new Qd({
            line: l,
            height: () => -14,
            radius: 149,
            seed: 5e3 + s,
            horizontal: !e.portrait,
          });
        }
        this.walk = this.river ? this.river.terrain(a) : a;
      }
      clear(e, t, n, r = !1) {
        return (
          (r || !this.river?.near(e, t, n + 6)) &&
          !this.sites.some((s) => dp(e, t, s, n + 52)) &&
          !this.occupied.some((s) => dp(e, t, s.p, n + s.r)) &&
          this.paths.every((s) => ep(e, t, s) > n + 32)
        );
      }
      build(e) {
        let t = this.field,
          n = this.atlas,
          { span: r, depth: s } = n,
          a = ET(t);
        e.lightBox(r * 0.5, 22, s * 0.5, Math.hypot(r, s) * 0.57 + 131);
        let o = new iu(
          e,
          [-476, -453, r + 952, s + 906],
          a,
          t.id * 4423 + 13571,
          r > 1300 ? 2496 : 2048,
        );
        o.meadow(0.91);
        let d = new Set();
        for (let m of this.paths) {
          let b = [m[0]],
            g = () => {
              b.length < 2 ||
                (o.road(b, 70, t.terrain === 3 ? 0.54 : 0.31), o.stroke(b, 31, a.trail, 0.23));
            };
          for (let p = 1; p < m.length; p++) {
            let L = m[p - 1],
              M = m[p],
              v = [L.x, L.y, M.x, M.y].join('/');
            d.has(v) ? (g(), (b = [M])) : (d.add(v), b.push(M));
          }
          g();
        }
        let l = this.river,
          c = this.lights,
          h = o.rand;
        if (l) {
          let m = this.port ? (n.portrait ? s : r) : n.portrait ? r : s;
          (l.build(o, c, -510, m + 480, (b, g) => this.edge(b, g) < 105 && this.clear(b, g, 5, !0)),
            this.port && this.docks(o));
        }
        let u = this.mill;
        if (u) {
          let [m, b, g] = u.at(0, 0, 0);
          (o.shade(m, g, 109, 88, 0.73),
            e.fixed((p) => {
              (u.build(p, c, h),
                p.at(u.frame.clone(), () => {
                  for (let L = 0; L < 2; L++)
                    p.atPoint(-56 + L * 106, -31, -3, 0, () => jt(p, h, 35, 35, 4, 96, 7693903));
                  p.atPoint(53, 0, 87, 0, () => bs(p, h, 27, 71, 22));
                }),
                p.atPoint(m + 61, b - 4, g + 33, 0.32, () => dr(p, h, 19, 17, a.grass)));
            }));
        }
        for (let m of this.sites) o.shade(m.x, m.y, 57, 53, 0.78);
        (t.gates.forEach((road, side) => this.hold(o, road, side)), this.crest(o), this.surround(o));
        let f = (m, b) => this.edge(m, b) < 91 && this.clear(m, b, -12);
        (o.sow(f, this.mountain ? 1.39 : 1.01), o.finish(this.mountain ? 14 : 11, l?.bed));
      }
      animate(e) {
        (this.lights.light(e),
          this.river?.animate(e),
          this.mill?.turn(e),
          this.port && this.fishing(e));
      }
      hold(e, road = 0, side = 0) {
        let { world: t, rand: n } = e,
          r = this.lights,
          s = this.paths[road],
          a = s.at(-1),
          o = s.at(-2),
          d = a.x,
          l = a.y,
          c = this.walk(d, l),
          h = Math.atan2(o.x - d, o.y - l),
          u = h - Math.sin(h) * 0.492;
        (this.occupied.push({ p: a, r: 91 }),
          e.shade(d, l, 102, 69, 0.74),
          t.fixed((f) =>
            f.atPoint(d, c, l, u, () => {
              ia(f, n, 55, 48, 26);
              for (let m of [-1, 1]) {
                (f.atPoint(m * 54, -13, 0, 0, () => jt(f, n, 31, 66, 9, 29, 11180417)),
                  f.block(m * 54, 54, 0, 34, 7, 32, 12826007, ee, 1.17));
                for (let b of [-1, 1]) f.block(m * 54 + 9 * b, 62, 0, 10, 11, 27, 11574659, ee, 0.96);
                f.atPoint(m * 49, 3, 21, 0, () => zt(f, 19));
                for (let b of [-1, 1]) Gt(f, 34 * m, 44, 16 * b, r, 1.04);
              }
              (f.atPoint(38, 56, 0, 0.62 - u, () => Rn(f, 85, 10755605, 55)),
                f.atPoint(-44, -1, -17, -0.32, () => pi(f, 17)),
                this.field.boss && f.atPoint(-85, -7, -10, 0, () => Hd(f, r, n, !0, !1), 0.81));
            }),
          ));
        if (side) return; // the lanterns at the start of every road are built once
        for (let f of this.field.barns ? [] : this.paths) {
          let m = f[0],
            b = f[1],
            g = Math.atan2(b.x - m.x, b.y - m.y);
          for (let p of [-1, 1]) {
            let L = m.x + p * Math.cos(g) * 41,
              M = m.y - p * Math.sin(g) * 41;
            this.sites.some((v) => dp(L, M, v, 65)) ||
              (this.occupied.push({ p: { x: L, y: M }, r: 18 }),
              t.fixed((v) =>
                v.atPoint(L, this.walk(L, M), M, g * 0.27, () => {
                  (v.atPoint(0, 0, 0, 0, () => y3(v, r, 51)),
                    p === 1 ? pi(v, 14) : v.atPoint(-6, 0, 1, 0, () => zt(v, 21)));
                }),
              ));
          }
        }
      }
      crest(e) {
        let { world: t, rand: n, dy: r } = e,
          { span: s, depth: a } = this.atlas,
          o = this.field.weather === 'frost';
        for (let d = 0; d < 4; d++) {
          let l = d < 2,
            c = d % 2,
            h = l ? s : a;
          for (let u = -111; u < h + 93; u += 257)
            t.fixed((f) => {
              for (let m = 0; m < 13; m++) {
                let b = u + 257 * n(),
                  g = n() * (l && c ? 171 : 227),
                  p = l && !c,
                  L = c ? (l ? a : s) + 31 + g : -18 - g,
                  M = l ? b : L,
                  v = l ? L : b,
                  A = 23 + n() * 51;
                if (!this.clear(M, v, m < 5 ? A * 0.52 : 13)) continue;
                let P = this.walk(M, v);
                e.shade(M, v, A * 1.57, A * 1.37, 0.74);
                let E = c && l ? N(g / 120, 0.17, 1) : 1;
                f.atPoint(M, P - 6, v, fe * n(), () => {
                  if (m < 5 || n() < 0.31) {
                    let _ = (p ? 1.71 : 1.11) * A * (0.64 + 0.91 * n()) * E;
                    hn(f, n, A, _, A * 0.874, te(8618369, 0.62 + n() * 0.46), r.grass, o);
                  } else {
                    let _ = (69 + 87 * n() + 24 * +this.mountain) * E;
                    Hr(f, _, n, o, m % 4 === 0 && g < 70 ? 1 : 0);
                  }
                });
              }
            });
        }
      }
      surround(e) {
        let { world: t, rand: n, dy: r } = e,
          { span: s, depth: a } = this.atlas,
          o = this.field,
          d = this.lights,
          l = o.weather === 'frost',
          c = o.terrain === 3,
          h = o.terrain === 2,
          u = this.mountain || this.port ? 1.8 : 1,
          f = (g, p, L, M, v) => {
            if (!this.clear(g, p, L)) return !1;
            let A = this.walk(g, p);
            return this.sites.some(
              (P) => P.y < p && P.y > p - L * 2.13 - 42 && Math.abs(P.x - g) < L + 36,
            )
              ? !1
              : (this.occupied.push({ p: { x: g, y: p }, r: L }),
                e.shade(g, p, L * 1.91, L * 1.56, 0.76),
                e.shade(g, p, L * 1.23, L * 0.94, 0.73),
                t.fixed((P) => P.atPoint(g, A, p, M, () => v(P))),
                !0);
          },
          m = 0;
        for (let g = 0; g < 179 && m < 5 * u; g++) {
          let p = n() * (s + 67) - 29,
            L = n() * (a + 71) - 39,
            M = (m + o.id) % 5,
            v = M < 3 ? 43 : 34,
            A = 0.24 + n() * 0.43 - n() * 0.95;
          f(p, L, v, A, (P) => {
            if (M >= 3)
              (h || c
                ? P.atPoint(0, -3, 0, 0, () => $3(P, n))
                : P.atPoint(0, -1, 0, 0, () => m4(P, d, n, !1), 0.73),
                h && P.atPoint(-16, 0, 12, 0.04, () => Bf(P, d)));
            else if (h || o.name === 'Vučji do')
              (P.atPoint(0, -2, 0, 0, () => H3(P, d), 0.89),
                P.atPoint(31, 1, 21, 0.9, () => Bf(P, d), 0.71));
            else {
              let E = 0.71 + n() * 0.21;
              (P.atPoint(0, -1, 0, 0, () => Lo(P, d, n, l || n() < 0.52 ? us : $d, m < 2 ? 1 : 0), E),
                P.atPoint(-34, -1, 22, 0.27, () => zt(P, 18)),
                P.atPoint(-26, -1, 29, 0.67, () => pi(P, 14)));
            }
            for (let E = -1; E <= 1; E++)
              P.atPoint(E * 22, 0, 29 + n() * 14, 0.27, () => un(P, n, 9, r.grass));
            P.atPoint(0, 1, 26, 0.16, () => bs(P, n, 14, 84, 27));
          }) && (m++, !h && o.terrain === 0 && f(p + 77, L + 15, 37, A, (P) => RT(P, n)));
        }
        let b = 0;
        for (let g = 0; g < 640 * u && b < 61 * u; g++) {
          let p = n() * s,
            L = n() * a,
            M = b < 11 * u,
            v = M ? 25 + n() * 7 : 8 + n() * 13,
            A = n();
          f(p, L, v, fe * n(), (P) => {
            if (A < (M ? (c ? 0.61 : 0.37) : 0.47)) {
              let E = v * (0.62 + n() * 0.93);
              (dr(P, n, v, E, r.grass, l),
                M && P.atPoint(v * 0.57, 0, -11, 0.6, () => un(P, n, 17, r.grass)));
            } else
              M
                ? (!l && !this.mountain && n() < 0.42
                    ? Bd(P, 76 + 23 * n(), n, b % 3 ? 8029495 : 11820824)
                    : (Hr(P, 81 + 56 * n(), n, l),
                      P.atPoint(-17, 0, 8, 0.3, () => Hr(P, 55 + n() * 29, n, l, 0))),
                  P.atPoint(v * 0.4, 0, v * 0.64, 0.4, () => un(P, n, 11, r.grass, !0)))
                : (P.atPoint(0, 0, 0, 0, () => un(P, n, v, r.grass, !0)),
                  P.atPoint(-7, 0, 11, 0, () => hn(P, n, 9, 7, 8, r.flagstone, 0, l)));
          }) && b++;
        }
        for (let g of o.roads) {
          let p = this.atlas;
          for (let L of [-1, 1]) {
            let M = [];
            for (let v = 0; v < g.length; v += 12) M.push(p.ground(g.at(v, L * 11)));
            e.stroke(M, 2.4, r.loam, 0.31);
          }
          t.fixed((L) => {
            for (let M = 13; M < g.length; M += 16 + n() * 18) {
              let v = n() < 0.5 ? 1 : -1,
                A = p.ground(g.at(M, v * (29 + n() * 6)));
              if (this.river?.near(A.x, A.y, 9) || this.paths.some((_) => ep(A.x, A.y, _) < 19))
                continue;
              let P = p.ground(g.at(M + 2, v * 29)),
                E = Math.atan2(A.y - P.y, P.x - A.x);
              L.atPoint(A.x, this.walk(A.x, A.y), A.y, E, () => {
                n() < 0.34
                  ? L.block(
                      0,
                      0.26,
                      0,
                      7 + n() * 6,
                      4.12,
                      4 + n() * 2,
                      te(r.flagstone, 0.78 + n() * 0.18),
                      ee,
                      0.76,
                    )
                  : n() < 0.57
                    ? bs(L, n, 3, 17, 10, 0.56)
                    : un(L, n, 5.8, r.grass);
              });
            }
          });
        }
      }
      moor(e) {
        let t = this.atlas,
          r =
            (0.114 + 0.238 * e + 0.026 * Math.sin(this.field.id + e * 4)) *
            t.logicalWidth *
            (t.portrait ? t.stretch : 1),
          s =
            t.logicalHeight * (t.portrait ? 1 : t.stretch) -
            31 +
            23 * Math.cos(r * 0.009 + this.field.id) +
            9 * Math.cos(r * 0.023);
        return { x: t.portrait ? s : r, z: t.portrait ? r : s, yaw: t.portrait ? fe * 0.25 : 0 };
      }
      docks(e) {
        let t = e.rand,
          n = this.lights;
        for (let r = 0; r < 4; r++) {
          let { x: s, z: a, yaw: o } = this.moor(r);
          e.world.fixed((d) =>
            d.atPoint(s, -9, a, o, () => {
              for (let l = -3; l < 13; l++)
                d.block(0, 0, l * 8.2, 41 + 2 * t(), 4.31, 7.96, te(vi, 0.71 + t() * 0.39), Z, 0.56);
              for (let l of [-1, 1])
                for (let c of [0, 37, 89])
                  (d.rod([l * 21, -41, c], [l * 21, 18, c], 3.79, 6308392, Z, 3.26),
                    d.cone(l * 21, 13, c, 3.71, 2, 3.72, 2436151, ee));
              (d.atPoint(-12, 2, 45, 0, () => zt(d, 25)),
                d.atPoint(7, 2, 36, 0.34, () => pi(d, 16)),
                Gt(d, -21, 24, 89, n, 0.85));
            }),
          );
        }
      }
      fishing(e) {
        for (let t = 0; t < 4; t++) {
          let { x: n, z: r, yaw: s } = this.moor(t),
            a = e.time * 1.71 + 2.27 * t,
            o = t % 2 ? 1 : -1;
          e.put(
            'lake-skip',
            De(
              n + Math.sin(s) * 69 + Math.cos(s) * o * 46,
              -17.8 + 0.85 * Math.cos(a),
              r + Math.cos(s) * 69 - Math.sin(s) * o * 46,
              s + o * (0.13 + 0.036 * Math.sin(a)),
              0.033 * Math.sin(a),
              0.051 * Math.sin(a + 1.24),
            ),
            _T,
          );
        }
      }
    };
  });
export { AT, ET, In, L4, M4, Nd, PT, Qd, RT, ST, TT, Un, Xd, Zd, _T, a4, ap, b4, bs, c4, d4, dp, ep, f4, g4, h4, ip, iu, jd, l4, la, m4, n4, np, nu, o4, op, p4, qf, r4, rp, ru, s4, sp, su, tp, u4, vT, xT, yT };
