// Two generated textures: brush relief and paper grain. Built once at start-up.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, NearestFilter, RedFormat, RepeatWrapping } from 'three';
import { clamp, lcg, lerp, smooth } from './kit.js';

export function reliefTexture() {
  let i = (l, h) => (l & 255) + (h & 255) * 256,
    n = lcg(187609),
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
        v = smooth(g / f - b);
      for (let M = 0; M < 256; M++) {
        let S = Math.floor(M / f),
          T = (S + 1) % l,
          P = smooth(M / f - S);
        a[i(M, g)] += m * lerp(lerp(h[p + S], h[p + T], P), lerp(h[u + S], h[u + T], P), v);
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
      r[i(h + p, Math.floor(v))] += u * (1 - M);
      r[i(h + p, Math.floor(v) + 1)] += u * M;
    }
  }
  let s = new Uint8Array(256 * 256 * 4),
    o = (l, h) => a[i(l, h)] + 0.19 * r[i(l, h)],
    d = (l) => Math.round(255 * clamp(0.5 + l));
  for (let l = 0; l < 256; l++)
    for (let h = 0; h < 256; h++) {
      let f = i(h, l);
      s[4 * f] = d(a[f]);
      s[4 * f + 1] = d((o(h - 1, l) - o(h + 1, l)) * 2.2);
      s[4 * f + 2] = d((o(h, l - 1) - o(h, l + 1)) * 2.2);
      s[4 * f + 3] = d(r[f]);
    }
  let c = new DataTexture(s, 256, 256);
  c.wrapS = c.wrapT = RepeatWrapping;
  c.minFilter = LinearMipmapLinearFilter;
  c.magFilter = LinearFilter;
  c.generateMipmaps = true;
  c.needsUpdate = true;
  return c;
}

export function paperTexture() {
  let t = lcg(1876),
    e = Uint8Array.from({ length: 256 * 256 }, () => Math.floor(t() * 256)),
    i = new DataTexture(e, 256, 256, RedFormat);
  i.wrapS = i.wrapT = RepeatWrapping;
  i.minFilter = i.magFilter = NearestFilter;
  i.needsUpdate = true;
  return i;
}
