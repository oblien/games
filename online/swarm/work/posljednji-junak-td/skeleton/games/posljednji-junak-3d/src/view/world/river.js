// Rivers with foam, crossings and wakes.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { METAL, STONE, TAU, WATER, WOOD, place, shadeColor } from '../kit/matter.js';
import { clamp, seeded } from '../kit/original.js';
import { lantern } from '../kit/props.js';
import { pebbles } from './bridge.js';
import { boulder, grassTuft } from './scenery.js';

export const WATER_LEVEL = -3.69;
export const softEdge = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
export const RIVER_STONE = 9866363;
export class River {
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
  at(e, n, i = 0) {
    let r = this.line(n) + e;
    return this.swap ? [n, this.height(n) + i, r] : [r, this.height(n) + i, n];
  }
  road(e, n, i = !1) {
    let r = (a) => (this.swap ? { x: e[a].y, y: e[a].x } : e[a]);
    for (let a = 1; a < e.length; a++) {
      let s = r(a - 1),
        o = r(a),
        l = s.x - this.line(s.y),
        d = o.x - this.line(o.y);
      if (l < 0 == d < 0 || Math.abs(d - l) < 0.03) continue;
      let c = 0,
        h = 1;
      for (let m = 0; m < 13; m++) {
        let M = (c + h) / 2;
        s.x + (o.x - s.x) * M - this.line(s.y + (o.y - s.y) * M) < 0 == d < 0
          ? (h = M)
          : (c = M);
      }
      let u = s.y + (o.y - s.y) * ((c + h) / 2),
        f = clamp((o.y - s.y) / (d - l), -1.14, 1.14);
      if (this.crossings.some((m) => Math.abs(m.t - u) <= (n + m.span) * 0.66 + 17)) continue;
      let g = this.at(-this.r, u - this.r * f),
        b = this.at(this.r, u + this.r * f),
        p = Math.hypot(b[0] - g[0], b[2] - g[2]);
      this.crossings.push({
        t: u,
        center: this.at(0, u),
        cos: (b[0] - g[0]) / p,
        sin: (b[2] - g[2]) / p,
        grade: (b[1] - g[1]) / p,
        length: p + 33,
        span: n,
        stone: i,
      });
    }
    return this;
  }
  deck(e, n, i) {
    let r = n - e.center[0],
      a = i - e.center[2],
      s = Math.abs(r * e.cos + a * e.sin) - 0.5 * e.length,
      o = Math.abs(a * e.cos - r * e.sin) - 0.5 * e.span;
    return softEdge(1 - Math.max(s, o) / 35);
  }
  near(e, n, i = 18) {
    let r = this.swap ? n : e,
      a = this.swap ? e : n;
    return Math.abs(r - this.line(a)) < this.r + i;
  }
  terrain(e) {
    return (n, i) => {
      let r = this.swap ? i : n,
        a = this.swap ? n : i,
        s = r - this.line(a),
        o = Math.abs(s),
        l = softEdge((this.r + 129 - o) / 112),
        d = e(n, i);
      if (!l) return d;
      let c = this.height(a) + 1.2 - (this.icy ? 4.1 : 10.7) * softEdge((this.r + 16 - o) / 45);
      for (let h of this.crossings) {
        let u = this.deck(h, n, i);
        if (!u) continue;
        let f = (n - h.center[0]) * h.cos + (i - h.center[2]) * h.sin,
          g = h.center[1] + 2 + f * h.grade;
        c += (g - c) * u;
      }
      return d + (c - d) * l;
    };
  }
  bed = (e, n) => {
    let i = this.swap ? n : e,
      r = this.swap ? e : n,
      a = 4.92 * Math.sin(r * 0.064) + 1.77 * Math.sin(r * 0.217) + 2.31 * Math.cos(i * 0.11);
    return 21 * softEdge((this.r + 12 - Math.abs(i - this.line(r)) + a) / 27);
  };
  bridge(e, n, i, r) {
    let [a, s, o] = n.center,
      { length: l, span: d } = n,
      c = Math.atan2(-n.sin, n.cos),
      h = Math.ceil(l / (n.stone ? 17 : 8.3)),
      u = l / h;
    e.at(place(a, s + 1.9, o, c, 0, Math.atan(n.grade)), () => {
      for (let f of [-1, 1]) {
        e.block(
          0,
          -6.89,
          f * (d * 0.5 - 5),
          l,
          7,
          5.93,
          n.stone ? 7365198 : 6176041,
          n.stone ? STONE : WOOD,
          1.01,
        );
        for (let g of [-1, 1]) {
          let b = g * (l * 0.5 - 16);
          (e.block(b, -14, f * (d * 0.5 - 6), 22, 22, 19, RIVER_STONE, STONE, 1.49),
            n.stone
              ? (e.block(b, -1, f * d * 0.5, 18, 24, 13, 9273970, STONE, 1.54),
                e.block(b, 12, f * d * 0.5, 22, 5, 17, 11707791, STONE, 1.43))
              : (e.block(b, 1, f * (d * 0.5 - 2), 5.11, 38.01, 5.11, 7491902, WOOD, 0.62),
                e.block(b, 16, f * (d * 0.5 - 2), 5.47, 2.73, 5.44, 5194038, METAL, 0.17)));
        }
        if (!n.stone) {
          (e.block(0, 13, f * (d * 0.5 - 2), l - 26, 3.26, 3.41, 9069117, WOOD, 0.47),
            e.block(0, 5.71, f * (d * 0.5 - 2), l - 26, 2.41, 2.47, 7422758, WOOD, 0.41));
          for (let g = -1; g <= 1; g++)
            e.block(g * l * 0.246, 1, f * (d * 0.5 - 2), 4.14, 32.06, 4.1, 6833966, WOOD, 0.71);
        }
      }
      for (let f = 0; f < h; f++) {
        let g = (f + 0.5) * u - l * 0.5;
        if (n.stone) {
          for (let b = 0; b < 3; b++)
            e.block(
              g,
              -4.24,
              ((b - 1) * d) / 3,
              u - 0.26,
              8.64,
              d / 3 - 0.14,
              shadeColor(11971480, 0.83 + r() * 0.22),
              STONE,
              0.94,
            );
          for (let b of [-1, 1])
            e.block(
              g,
              1.43,
              b * d * 0.5,
              u - 0.41,
              9,
              10.18,
              shadeColor(10260602, 0.86 + r() * 0.18),
              STONE,
              0.86,
            );
        } else {
          e.block(
            g,
            -1.93,
            r() - 0.5,
            u - 0.31,
            4 + r() * 0.7,
            d + 2.43 + r() * 4,
            shadeColor(8804919, 0.73 + r() * 0.51),
            WOOD,
            0.64,
          );
          for (let b of [-1, 1])
            e.cone(g, 0.12, b * (d * 0.5 - 6.32), 0.79, 0.42, 0.76, 5128504, METAL, 6);
        }
      }
      n.stone && lantern(e, 15 - l * 0.5, 21, -d * 0.5, i, 0.78);
    });
  }
  build(e, n, i, r, a = () => !0) {
    let s = seeded(this.seed),
      o = e.world;
    this.foam = [];
    for (let l = i; l < r; l += 249)
      o.fixed((d) => {
        for (let c = 0; c < 21; c++) {
          let h = l + (c * 249) / 21,
            u = h + 249 / 21;
          for (let f = 0; f < 5; f++) {
            let g = (f * 0.4 - 1) * (this.r + 24),
              b = g + 0.4 * (this.r + 24),
              p = this.icy ? 7967382 : f === 0 || f === 4 ? 4744279 : 2577241,
              m = this.icy ? -2.77 : WATER_LEVEL;
            d.face(
              this.at(g, h, m),
              this.at(g, u, m),
              this.at(b, u, m),
              this.at(b, h, m),
              p,
              WATER,
              [0, 1, 0],
            );
          }
        }
        for (let c = 0; c < 58; c++) {
          let h = c % 2 ? 1 : -1,
            u = l + s() * 249,
            f = h * (this.r + 26 * s() - 4),
            [g, b, p] = this.at(f, u);
          if (this.crossings.some((M) => this.deck(M, g, p) > 0.02) || !a(g, p)) continue;
          let m = 2.74 + s() ** 2 * 10.71;
          (d.atPoint(g, b - 4.24, p, s() * TAU, () => {
            (boulder(
              d,
              s,
              m,
              m * (0.64 + s() * 0.84),
              m * 1.21,
              shadeColor(8486e3, 0.62 + s() * 0.43),
              0,
              this.icy,
            ),
              f * h > this.r + 4 &&
                s() < 0.52 &&
                d.atPoint(0, 3.75, 0, 0, () =>
                  grassTuft(d, s, 6.56 + s() * 7.12, this.icy ? 9069892 : 6452022),
                ),
              s() < 0.23 && pebbles(d, s, 6, 13, 16));
          }),
            e.shade(g, p, 17, 15, 0.45),
            f * h < this.r && !this.icy && this.foam.push(this.at(f * 0.97, u, -2.51)));
        }
      });
    for (let l of this.crossings) o.fixed((d) => this.bridge(d, l, n, s));
  }
  plant(e, n, i, r, a, s, o) {
    if (this.icy || o < 0.15 || this.footprints.get(n) === i) return;
    this.footprints.set(n, i);
    let l = this.swap ? r : a;
    !this.near(r, a, 0) ||
      this.height(l) + WATER_LEVEL - e.groundY(r, a) < 0.22 ||
      (this.wakes.length < 112 &&
        this.wakes.push({ x: r, z: a, time: e.time, size: s, force: o }));
  }
  ripples(e) {
    let n = 0;
    for (let i of this.wakes) {
      let { x: r, z: a, time: s, size: o, force: l } = i,
        d = e.time - s;
      if (d < 0 || d > 0.57) continue;
      this.wakes[n++] = i;
      let c = this.height(this.swap ? r : a) + WATER_LEVEL + 1.04;
      if (!e.visible(r, c, a, 24)) continue;
      let h = d / 0.57,
        u = (1 - h) ** 2 * l,
        f = o * (4 + 22 * (1 - (1 - h) ** 1.6)),
        g = this.swap ? d * 6 : 0,
        b = this.swap ? 0 : d * 6;
      (e.dust.add(r + g, c, a + b, f, f * 0.94, 13957631, 0.76 * u, 0.65 + 0.22 * h, 0, !0),
        e.dust.add(r + g, c + 0.04, a + b, f * 0.82, f * 0.78, 11532799, 0.33 * u, -1.6, 0, !0));
      for (let p = 0; p < 5; p++) {
        let m = p * 2.4 + r + a,
          M = d / (0.177 + 0.031 * p);
        if (M > 1) continue;
        let x = o * (0.86 + 0.26 * (p % 2)),
          v = o * (2 + M * (4 + p * 2));
        e.dust.add(
          r + Math.cos(m) * v,
          c + o * l * M * (1 - M) * (12 + 7 * p),
          a + Math.sin(m) * v,
          x,
          x * (1.86 - M),
          14743807,
          0.94 * l * (1 - M * M),
          -0.45,
          Math.cos(m) * 0.65,
        );
      }
    }
    this.wakes.length = n;
  }
  animate(e) {
    !this.icy && e.time > 0
      ? ((e.brook = this), this.ripples(e))
      : this.wakes.length && (this.wakes.length = 0);
    let n = 0;
    for (let [i, r, a] of this.foam) {
      let s = (e.time * 0.74 + n++ * 0.286) % 1;
      if (!e.visible(i, r, a, 16)) continue;
      let o = Math.sin(Math.PI * s);
      e.dust.add(
        i + (this.swap ? 14 * s : 0),
        r,
        a + (this.swap ? 0 : 14 * s),
        3 + 3 * s,
        2,
        14209708,
        o * 0.67,
        -1.6,
        s,
        !0,
      );
    }
  }
}

export function riverOf(t, e, n = !1) {
  if (!RIVERS[e.place]) return;
  let [i, r, a, s, o] = RIVERS[e.place],
    l = new River({
      seed: 10249 + t,
      line: (d) => i + a * (0.76 * Math.sin(d * 0.007 + t) + 0.24 * Math.cos(d * 0.0123 - 0.4)),
      height: (d) => -9 - d * 0.015 + 2 * Math.sin(d * 0.017 + t),
      radius: r,
      horizontal: o,
      icy: n,
    });
  for (let d of e.roads) l.road(d, 68, s);
  return l;
}

export const RIVERS = {
Bišina: [-153, 58, 65, !0],
Zeta: [-292, 51, 127],
'Rijeka Crnojevića': [-547, 73, 83, !0],
Morača: [116, 51, 78, !0, !0],
Bjelasica: [2, 43, 77],
'Biogradska gora': [371, 48, 96],
Tara: [-167, 78, 83, !1],
'Ivanova korita': [33, 44, 59, !0],
Vilusi: [-154, 41, 78],
};
