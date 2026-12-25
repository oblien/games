// Paints the leaf and grass atlas.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { CanvasTexture, ClampToEdgeWrapping } from 'three';
import { clamp, seeded } from '../kit/original.js';

export function paintFoliage() {
  let t = seeded(16751),
    e = document.createElement('canvas');
  ((e.width = 1024), (e.height = 1024));
  let n = e.getContext('2d');
  n.lineCap = 'round';
  let i = (o) => 'rgb(' + Math.round(clamp(o) * 255) + ' 0 0)',
    r = (o, l, d, c, h, u) => {
      ((n.strokeStyle = i(u)),
        (n.lineWidth = h),
        n.beginPath(),
        n.moveTo(o, l),
        n.lineTo(d, c),
        n.stroke());
    };
  r(256, 2, 251, 482, 8.3, 0.28);
  for (let o = 0; o < 22; o++) {
    let l = 18 + o * 20.88;
    for (let d of [-1, 1]) {
      let c = Math.min(479 - l, (1 - l / 608) * 292 * (0.67 + 0.37 * t())),
        h = d * c * (0.57 + t() * 0.23),
        u = c * (0.41 + t() * 0.24);
      r(256, l, 256 + h, l + u, 5.94 - o * 0.19, 0.34);
      for (let f = 0; f < 9; f++) {
        let g = 0.112 + f * 0.105,
          b = 256 + h * g,
          p = l + u * g,
          m = 0.37 * c * (1 - g * 0.54);
        for (let M of [-1, 1]) {
          let x = Math.atan2(u, h) + (0.46 + 0.4 * t()) * M,
            v = b + m * Math.cos(x),
            T = p + m * Math.sin(x);
          r(b, p, v, T, 3.94 - o * 0.13, 0.41 + 0.21 * g);
          let A = 0.341 + t() * 0.31;
          for (let _ = 0; _ < 13; _++) {
            let E = b + ((v - b) * _) / 13,
              L = p + ((T - p) * _) / 13,
              y = 9 + t() * 18,
              R = x + (0.26 + t() * 0.739) * (_ % 2 ? 1 : -1);
            r(E, L, E + Math.cos(R) * y, L + Math.sin(R) * y, 2.57 + t() * 2.85, A + t() * 0.27);
          }
        }
      }
    }
  }
  (n.save(), n.translate(512, 0));
  let a = (o, l, d, c, h, u) => {
    (n.save(),
      n.translate(o, l),
      n.rotate(d),
      (n.fillStyle = i(u)),
      n.beginPath(),
      n.moveTo(0, 0),
      n.bezierCurveTo(c * 0.44, -h, c * 0.82, -h * 0.33, c, 0),
      n.bezierCurveTo(c * 0.52, h * 0.51, c * 0.36, h * 0.76, 0, 0),
      n.fill(),
      r(0, 0, c * 0.82, 0, 1.87, u * 0.64),
      n.restore());
  };
  for (let o = 0; o < 14; o++) {
    let l = Math.PI * 0.19 + t() * Math.PI * 0.62,
      d = 226 + t() * 147,
      c = 256 + d * Math.cos(l) * 0.74,
      h = 24 + d * Math.sin(l) * 1.08;
    r(256, 0, c, h, 2.85, 0.31);
    for (let u = 0; u < 12; u++) {
      let f = 0.35 + (0.67 * u) / 12,
        g = 32 + t() * 48,
        b = 256 + f * (c - 256),
        p = h * f;
      a(
        b,
        p,
        l + (u % 2 ? -1 : 1) * (0.34 + t() * 0.91),
        g,
        g * (0.45 + t() * 0.29),
        0.39 + t() * 0.36 + f * 0.17,
      );
    }
  }
  n.restore();
  for (let o of [0, 1]) {
    (n.save(), n.translate(o * 512, 512));
    for (let l = 0; l < 65; l++) {
      let d = 256 + (t() - 0.5) * 218,
        c = (d - 256) * 1.18 + (t() - 0.5) * 154,
        h = (0.28 + t() * 0.69) * (477 - 0.91 * Math.abs(c)),
        u = 5.3 + t() * 12.1,
        f = 0.38 + t() * 0.56;
      if (
        ((n.fillStyle = i(f)),
        n.beginPath(),
        n.moveTo(d - u, 0),
        n.quadraticCurveTo(d + c * 0.18 - u * 0.5, h * 0.67, d + c, h),
        n.quadraticCurveTo(d + c * 0.21 + u * 0.5, h * 0.67, d + u, 0),
        n.fill(),
        o && l % 4 === 2)
      )
        for (let g = 0; g < 6; g++)
          a(
            d + c * (1 - g * 0.089),
            h - g * 7.34,
            Math.atan2(h, c) + (g % 2 ? 1 : -1) * 0.37,
            21.66,
            11.9,
            0.961,
          );
    }
    n.restore();
  }
  let s = new CanvasTexture(e);
  return ((s.flipY = !1), (s.anisotropy = 2), (s.wrapS = s.wrapT = ClampToEdgeWrapping), s);
}
