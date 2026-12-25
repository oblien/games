// Surface relief texture: stone, wood, plaster, cloth grain.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { mix } from '../kit/matter.js';
import { clamp, seeded } from '../kit/original.js';

export function reliefTexture(t, e, n, i) {
  let r = new Uint8Array(PATINA_CELLS * 4);
  for (let s = 0; s < PATINA_CELLS; s++) {
    let o = s & PATINA_MASK,
      l = s >> 9,
      d = t[patinaIndex(o - 1, l)] - t[patinaIndex(o + 1, l)],
      c = t[patinaIndex(o, l - 1)] - t[patinaIndex(o, l + 1)];
    ((r[s * 4] = 255 * clamp(0.5 + d * i)),
      (r[s * 4 + 1] = 255 * clamp(0.5 + c * i)),
      (r[s * 4 + 2] = 255 * clamp(e[s])),
      (r[s * 4 + 3] = 255 * clamp(n[s])));
  }
  let a = new DataTexture(r, PATINA_SIZE, PATINA_SIZE);
  return (
    (a.generateMipmaps = !0),
    (a.wrapS = a.wrapT = RepeatWrapping),
    (a.magFilter = LinearFilter),
    (a.minFilter = LinearMipmapLinearFilter),
    (a.needsUpdate = !0),
    a
  );
}

export function paintPatina() {
  let t = seeded(15822),
    e = Float32Array.from({ length: PATINA_CELLS }, () => t() - 0.5),
    n = (h, u, f, g = f) => {
      let b = (h * f) / PATINA_SIZE,
        p = (u * g) / PATINA_SIZE,
        m = Math.floor(b),
        M = Math.floor(p),
        x = easeCurve(b - m),
        v = easeCurve(p - M),
        T = (m + f) % f,
        A = (T + 1) % f,
        _ = ((M + g) % g) * PATINA_SIZE,
        E = ((((M + g) % g) + 1) % g) * PATINA_SIZE;
      return mix(mix(e[T + _], e[A + _], x), mix(e[T + E], e[A + E], x), v);
    },
    i = new Float32Array(PATINA_CELLS),
    r = new Float32Array(PATINA_CELLS),
    a = new Float32Array(PATINA_CELLS),
    s = 7,
    o = () => Float32Array.from({ length: s * s }, () => t()),
    l = o(),
    d = o();
  for (let h = 0; h < PATINA_CELLS; h++) {
    let u = h & PATINA_MASK,
      f = h >> 9,
      g = n(u, f, 6),
      b = n(u + 41, f, 16),
      p = n(u, f, 27),
      m = n(u, f + 24, 70),
      M = n(u, f, 124),
      x = n(u, f, 292),
      v = ((u + 21 * g + 6 * p + 3 * m + 2 * M + x) * s) / PATINA_SIZE,
      T = ((f + 18 * b + 5 * m + 4 * M + x) * s) / PATINA_SIZE,
      A = 8,
      _ = 8;
    for (let Q = Math.floor(T) - 1; Q <= Math.floor(T) + 1; Q++)
      for (let N = Math.floor(v) - 1; N <= Math.floor(v) + 1; N++) {
        let z = ((Q + s) % s) * s + ((N + s) % s),
          J = v - N - l[z],
          pe = T - Q - d[z],
          me = J * J + pe * pe;
        me < A ? ((_ = A), (A = me)) : me < _ && (_ = me);
      }
    let E = Math.sqrt(_) - Math.sqrt(A),
      L = e[h],
      y = clamp(1 - 14 * E) * clamp(0.32 - 2.6 * b + 1.2 * m),
      R = y * y,
      C = clamp(-(x + 0.24 * L + M * 0.61 + 0.15) * 4),
      $ = 0.105 * Math.tanh(19 * (p + 0.23 * M + 0.24 * b)),
      j = clamp(2.36 * (b * 0.36 + p * 0.21 + m * 0.47 + M * 0.68 + x * 0.76 + 0.33 * L - 0.16));
    ((i[h] =
      0.37 * g +
      0.32 * b +
      $ +
      0.197 * p +
      0.15 * m +
      0.102 * M +
      0.064 * x -
      0.3 * y -
      0.12 * C -
      0.23 * R +
      0.022 * L),
      (r[h] =
        0.502 +
        0.15 * g +
        0.164 * b +
        0.141 * p +
        0.133 * m +
        0.143 * M +
        0.146 * x +
        0.225 * L -
        0.25 * y -
        0.42 * R +
        0.48 * $ -
        0.194 * C +
        0.123 * j),
      (a[h] = clamp(0.49 + 0.45 * g + 0.41 * b + 0.46 * p + 0.38 * m + 0.22 * M + 0.14 * L - 0.48 * y)));
  }
  let c = reliefTexture(i, r, a, 1.26);
  for (let h = 0; h < PATINA_CELLS; h++) {
    let u = h & PATINA_MASK,
      f = h >> 9,
      g = n(u, f, 5, 8),
      b = n(u, f, 7, 19),
      p = (u + 37 * Math.sin((6.283185 * f) / PATINA_SIZE)) / PATINA_SIZE,
      m = n(u + 21, f, 5, 13),
      M = 14 * g + 6 * b + 1.85 * n(u, f, 11, 54) + 2.03 * Math.sin(6.283185 * p),
      x = f + M + 25 * easeCurve(clamp(6 * (m - 0.27))),
      v = n(u, x, 7, 49),
      T = n(u, x, 11, 122),
      A = n(u, x, 26, 236),
      _ = n(u, x, 58, 497),
      E = Math.sin(x * 0.5645 + 1.14 * v + 0.72 * T),
      L = clamp(2.4 * (E - 0.56)),
      y = clamp((-0.282 - T - 0.34 * v - 0.4 * _) * 4.2),
      R = clamp((m - 0.39) * 13.01),
      C = e[h];
    ((i[h] =
      0.12 * g +
      0.19 * v +
      0.15 * T +
      0.13 * A +
      0.058 * _ +
      0.033 * C -
      0.158 * L -
      0.33 * y -
      0.25 * R),
      (r[h] =
        0.53 +
        0.226 * g +
        0.227 * v +
        0.213 * T +
        0.181 * A +
        0.161 * _ +
        0.192 * C -
        0.128 * L -
        0.36 * y -
        0.43 * R),
      (a[h] = 0.55 + 0.43 * g + 0.41 * b + 0.23 * _ + 0.25 * C - 0.26 * y));
  }
  return { limestone: c, timber: reliefTexture(i, r, a, 0.794) };
}

export const PATINA_SIZE = 512;
export const PATINA_MASK = PATINA_SIZE - 1;
export const PATINA_CELLS = PATINA_SIZE * PATINA_SIZE;
export const easeCurve = (t) => t * t * (3 - 2 * t);
export const patinaIndex = (t, e) => (t & PATINA_MASK) + (e & PATINA_MASK) * PATINA_SIZE;
