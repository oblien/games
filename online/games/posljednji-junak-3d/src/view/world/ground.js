// Ground painter: colours, roads, puddles, grass, ground mesh.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { BufferGeometry, Float32BufferAttribute, Uint8BufferAttribute } from 'three';
import { GRASS, GRASS_DRY, GRASS_FLOWER, GROUND, STONE, TAU, shadeColor } from '../kit/matter.js';
import { clamp, seeded } from '../kit/original.js';

export function grassCards(t, e, n, i, r, a, s, o = !1) {
  let l = a >> 16,
    d = (a >> 8) & 255,
    c = (a & 255) > d ? GRASS_FLOWER : l > d * 1.02 || o ? GRASS_DRY : GRASS,
    h = s() * TAU,
    u = 0.72 + s() * 0.5;
  for (let f = 0; f < 2; f++) {
    let g = h + 1.49 * f,
      b = Math.cos(g) * r * 0.742,
      p = Math.sin(g) * r * 0.742,
      m = r * 0.267;
    t.frond(
      [e - b, n, i - p],
      [e - b + m, n + r, i - p],
      [e + b + m, n + r, i + p],
      [e + b, n, i + p],
      [Math.sin(g) * 0.51, 0.78, -Math.cos(g) * 0.51],
      c,
      u,
    );
  }
}

export const LAND_WARM = {
field: 5539655,
grass: 8503107,
trail: 13011283,
loam: 7816247,
flagstone: 11510674,
accent: 15316293,
};
export const LAND_GREEN = {
  field: 4687443,
  grass: 7712075,
  trail: 11829083,
  loam: 6837057,
  flagstone: 12298632,
  accent: 15575109,
};
export const LAND_WET = {
  field: 3699295,
  grass: 4560242,
  trail: 11108704,
  loam: 5982015,
  flagstone: 10459538,
  accent: 13004597,
};
export const LAND_SNOW = {
  field: 13690355,
  grass: 11061481,
  trail: 11773591,
  loam: 8221291,
  flagstone: 11511453,
  accent: 10379304,
};
export const LAND_AUTUMN = {
  field: 11891756,
  grass: 14388260,
  trail: 13143900,
  loam: 7558968,
  flagstone: 12100230,
  accent: 16238665,
};
export const cssColor = (t) => '#' + (t & 16777215).toString(16).padStart(6, '0');
export const roadDistance = (t, e, n) => {
  let i = 1 / 0;
  for (let r = 1; r < n.length; r++) {
    let a = n[r - 1],
      s = n[r],
      o = s.x - a.x,
      l = s.y - a.y,
      d = clamp(((t - a.x) * o + (e - a.y) * l) / (o * o + l * l || 1));
    i = Math.min(i, (t - a.x - d * o) ** 2 + (e - a.y - d * l) ** 2);
  }
  return Math.sqrt(i);
};
export class GroundPainter {
  paper = document.createElement('canvas');
  c = this.paper.getContext('2d', { alpha: !1 });
  rand;
  world;
  dy;
  bounds;
  y;
  constructor(e, n, i, r, a = 2048) {
    ((this.world = e),
      (this.bounds = n),
      (this.y = e.groundY),
      (this.rand = seeded(r)),
      (this.dy = i));
    let [s, o, l, d] = n;
    ((this.paper.width = a), (this.paper.height = Math.round((d * a) / l)));
    let c = this.c;
    (c.scale(this.paper.width / l, this.paper.height / d),
      c.translate(-s, -o),
      (c.fillStyle = cssColor(i.field)),
      c.fillRect(s, o, l, d));
  }
  meadow(e = 1) {
    let [n, i, r, a] = this.bounds,
      { c: s, rand: o, dy: l } = this;
    for (let d = 0; d < 1050 * e; d++) {
      let c = n + o() * r,
        h = i + o() * a,
        u = 29 + o() * 106,
        f = shadeColor(o() < 0.47 ? l.grass : o() < 0.6 ? l.loam : l.field, 0.6 + o() * 0.68);
      s.fillStyle = cssColor(f);
      for (let g = 0; g < 8; g++) {
        let b = o() * u,
          p = o() * TAU;
        ((s.globalAlpha = 0.037 + o() * 0.11),
          this.ellipse(
            c + Math.cos(p) * b,
            h + Math.sin(p) * b,
            (0.21 + o() * 0.52) * u,
            (0.16 + o() * 0.3) * u,
            p * 0.22,
          ));
      }
    }
    for (let d = 0; d < 14500 * e; d++) {
      ((s.fillStyle = cssColor(shadeColor(o() < 0.6 ? l.grass : l.field, 0.55 + o() * 0.94))),
        (s.globalAlpha = 0.12 + o() * 0.24));
      let c = n + o() * r,
        h = i + o() * a;
      this.ellipse(c, h, 1.4 + o() * 8, 1 + o() * 3, o() * 2 - 1);
    }
    return ((s.globalAlpha = 1), this);
  }
  ellipse(e, n, i, r = i, a = 0) {
    let s = this.c;
    (s.beginPath(), s.ellipse(e, n, i, r, a, 0, TAU), s.fill());
  }
  shade(e, n, i, r = i, a = 0.74, s = 1971220) {
    let o = this.c;
    (o.save(), o.translate(e, n), o.scale(i, r));
    let l = o.createRadialGradient(0, 0, 0, 0, 0, 1);
    (l.addColorStop(0, cssColor(s)),
      l.addColorStop(0.44, cssColor(s) + 'b0'),
      l.addColorStop(1, cssColor(s) + '00'),
      (o.globalAlpha = a),
      (o.fillStyle = l),
      o.fillRect(-1, -1, 2, 2),
      o.restore());
  }
  stroke(e, n, i, r = 1) {
    let a = this.c;
    ((a.lineJoin = 'round'),
      (a.lineCap = 'round'),
      (a.globalAlpha = r),
      (a.strokeStyle = cssColor(i)),
      (a.lineWidth = n),
      a.beginPath());
    for (let s of e) a.lineTo(s.x, s.y);
    (a.stroke(), (a.globalAlpha = 1));
  }
  road(e, n, i = 0.25) {
    let { c: r, rand: a, dy: s } = this;
    (this.stroke(e, n * 1.68, s.loam, 0.16),
      this.stroke(e, n * 1.36, s.trail, 0.23),
      this.stroke(e, n * 1.03, s.loam, 0.47),
      this.stroke(e, n * 0.91, s.trail, 0.82));
    for (let o = 1; o < e.length; o++) {
      let l = e[o - 1],
        d = e[o],
        c = Math.hypot(l.x - d.x, l.y - d.y),
        h = Math.atan2(d.y - l.y, d.x - l.x);
      (r.save(), r.translate(l.x, l.y), r.rotate(h));
      for (let u = 0; u < c * 0.45; u++) {
        let f = a() * c,
          g = a() - 0.5;
        ((r.globalAlpha = 0.09 + 0.28 * a()),
          (r.fillStyle = cssColor(shadeColor(a() > 0.23 ? s.trail : s.loam, 0.74 + a() * 0.52))),
          this.ellipse(f, g * n * 1.19, 5 + a() * 21, 2 + a() * n * 0.166, a() - 0.5));
      }
      for (let u = 0; u < c * 0.48; u++) {
        let f = a() * c,
          g = (a() - 0.5) * 1.41;
        ((r.globalAlpha = 0.13 + 0.39 * a()),
          (r.fillStyle = cssColor(shadeColor(a() > 0.36 ? s.loam : s.flagstone, 0.78 + a() * 0.72))),
          this.ellipse(f, n * g, 0.5 + a() * 3, 0.43 + a() * 1.33, a() - 0.5));
      }
      for (let u = 4; u < c - 5; u += 8 + a() * 6)
        if (!(a() > i))
          for (let f = -n * 0.41 + a() * 6; f < n * 0.36; f += n * (0.2 + a() * 0.14))
            a() < 0.28 ||
              this.flagstone(
                u,
                f,
                6 + a() * 5,
                n * (0.14 + a() * 0.16),
                shadeColor(s.flagstone, 0.81 + 0.31 * a()),
                0.39 + a() * 0.37,
              );
      r.restore();
    }
  }
  flagstone(e, n, i, r, a, s = 1) {
    let { c: o, rand: l } = this;
    (o.save(),
      o.translate(e, n),
      o.rotate(l() * 0.3 - 0.15),
      o.scale(i, r),
      (o.globalAlpha = s));
    let d = () => {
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
      (o.fillStyle = cssColor(shadeColor(a, 0.51))),
      d(),
      o.translate(-0.07, -0.16),
      (o.fillStyle = cssColor(shadeColor(a, 1.19))),
      d(),
      o.translate(0.02, 0.08),
      (o.fillStyle = cssColor(a)),
      d(),
      o.restore());
  }
  finish(e = 14, n) {
    let {
      bounds: [i, r, a, s],
      world: o,
      y: l,
    } = this;
    o.landscape(this.paper, i, r, a, s);
    let d = Math.ceil(a / e),
      c = Math.ceil(s / e),
      h = [],
      u = [],
      f = [],
      g = [];
    for (let p = 0; p <= c; p++)
      for (let m = 0; m <= d; m++) {
        let M = i + (a * m) / d,
          x = r + (s * p) / c,
          v = p * (d + 1) + m,
          T = l(M - 2, x) - l(M + 2, x),
          A = l(M, x - 2) - l(M, x + 2),
          _ = Math.hypot(4, T, A);
        (h.push(M, l(M, x) - (n?.(M, x) ?? 0), x),
          u.push(T / _, 4 / _, A / _),
          f.push(255, 255, 255, GROUND),
          m < d && p < c && g.push(v, v + d + 1, v + 1, v + 1, v + d + 1, v + d + 2));
      }
    let b = new BufferGeometry();
    (b.setAttribute('position', new Float32BufferAttribute(h, 3)),
      b.setAttribute('normal', new Float32BufferAttribute(u, 3)),
      b.setAttribute('paint', new Uint8BufferAttribute(f, 4, !0)),
      b.setIndex(g),
      o.fixed(b));
  }
  sow(e, n = 1) {
    let {
      bounds: [i, r, a, s],
      world: o,
      y: l,
      rand: d,
      dy: c,
    } = this;
    for (let h = i; h < i + a; h += 320)
      for (let u = r; u < r + s; u += 320)
        o.fixed((f) => {
          for (let g = 0; g < 46 * n; g++) {
            let b = h + d() * 320,
              p = u + d() * 320;
            if (!e(b, p)) continue;
            let m = shadeColor(d() < 0.27 ? c.accent : c.grass, 0.65 + d() * 0.55),
              M = d() < 0.17,
              x = 9 + d() * 26;
            this.shade(b, p, x * 1.5, x, 0.18);
            for (let v = 0; v < 4 + d() * 7; v++) {
              let T = TAU * d(),
                A = x * d(),
                _ = b + A * Math.cos(T),
                E = p + A * Math.sin(T);
              grassCards(f, _, l(_, E) - 0.9, E, 5.2 + d() * 8, m, d, v === 0 && M);
            }
          }
          for (let g = 0; g < 23 * n; g++) {
            let b = h + d() * 320,
              p = u + d() * 320;
            if (!e(b, p)) continue;
            let m = 1.2 + d() ** 3 * 6;
            (this.shade(b, p, m * 2.5, m * 2, 0.44),
              f.loft(
                b,
                p,
                [
                  [l(b, p) - m * 0.74, m * 1.3, m],
                  [l(b, p) + m * 0.54, m * 0.82, m * 0.6, m * 0.3],
                ],
                shadeColor(c.flagstone, 0.57 + d() * 0.64),
                STONE,
                5,
                d() * 4,
                2,
              ));
          }
        });
  }
}
