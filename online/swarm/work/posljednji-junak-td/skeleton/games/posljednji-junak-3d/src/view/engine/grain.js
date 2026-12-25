// Paper grain texture.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';
import { mix } from '../kit/matter.js';
import { clamp, seeded } from '../kit/original.js';

export function paintGrain() {
  let t = seeded(701),
    e = 256,
    n = new Uint8Array(e * e * 4),
    i = (s) => {
      let o = Float32Array.from({ length: s * s }, () => t() - 0.5);
      return (l, d) => {
        ((l = (l * s) / e), (d = (d * s) / e));
        let c = l | 0,
          h = d | 0,
          u = (c + 1) % s,
          f = (h + 1) % s,
          g = l - c,
          b = d - h;
        return (
          (g = g * g * (3 - 2 * g)),
          (b = b * b * (3 - 2 * b)),
          mix(mix(o[c + h * s], o[u + h * s], g), mix(o[c + f * s], o[u + f * s], g), b)
        );
      };
    },
    r = [5, 11, 23, 58, 93, 188].map(i);
  for (let s = 0; s < e; s++)
    for (let o = 0; o < e; o++) {
      let l = (s * e + o) * 4,
        [d, c, h, u, f, g] = r.map((b) => b(o, s));
      ((n[l] = 255 * clamp(0.5 + 0.48 * d + 0.31 * c + 0.26 * h + 0.24 * u + 0.22 * f + 0.09 * g)),
        (n[l + 1] = 255 * clamp(0.5 + 0.56 * f + 0.34 * h + 0.25 * u + 0.16 * g)),
        (n[l + 2] = 255 * clamp(0.5 + 0.6 * c + 0.35 * d + 0.25 * g)),
        (n[l + 3] = 255));
    }
  let a = new DataTexture(n, e, e);
  return (
    (a.generateMipmaps = !0),
    (a.wrapS = a.wrapT = RepeatWrapping),
    (a.magFilter = LinearFilter),
    (a.minFilter = LinearMipmapLinearFilter),
    (a.needsUpdate = !0),
    a
  );
}
