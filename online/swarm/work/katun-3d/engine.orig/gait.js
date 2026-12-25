// Walking for two and four legs: stride length, foot path, two-bone IK. Feet stay planted because the cycle follows the distance walked.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { Vector3 } from 'three';
import { TAU, add3, clamp, lerp, smooth, sub3, unit3 } from './kit.js';

export function strideFor(t) {
  return 1.38 + 0.98 * smooth((t - 1) / 3.1) + 1.04 * smooth((t - 4) / 2.69);
}

export function footCycle(t, e, i) {
  let n = t - Math.floor(t),
    a = clamp((n - e) / (1 - e)),
    r = smooth(a),
    s = i * (e * 0.5 - n + r + 0.043 * Math.sin(TAU * a) * Math.sin(Math.PI * a)),
    o = Math.sin(Math.PI * a);
  return { z: s, lift: o * o * (1 + 0.27 * Math.cos(Math.PI * a)), swing: a };
}

export function twoBoneIK(t, e, i, n, a) {
  let r = sub3(e, t),
    s = Math.max(1e-4, Math.hypot(...r)),
    o = unit3(r),
    d = clamp((n * n - a * a + s * s) / (2 * s), 0.01, s - 0.01),
    c = Math.sqrt(Math.max(17e-5, n * n - d * d)),
    l = add3(i, o, -(o[0] * i[0] + o[1] * i[1] + o[2] * i[2]));
  return add3(add3(t, o, d), unit3(l), c);
}

export const DOWN = new Vector3(0, -1, 0);

export const span = new Vector3();

export function stretchBetween(t, e, i) {
  span.set(i[0] - e[0], i[1] - e[1], i[2] - e[2]);
  t.position.set(...e);
  t.scale.y = span.length();
  t.quaternion.setFromUnitVectors(DOWN, span.normalize());
}

export class Gait {
  t = NaN;
  x = 0;
  z = 0;
  yaw = 0;
  cycle = 0;
  pace = 0;
  bank = 0;
  stride = 1.38;
  update(e, i, n, a, r = false, s) {
    let o = i - this.t,
      d = Math.hypot(e.position.x - this.x, e.position.z - this.z) / e.scale.x,
      c = e.rotation.y - this.yaw;
    if (o > 0 && o < 0.25 && d < 1.65) {
      let h = d / o,
        f = Math.atan2(Math.sin(c), Math.cos(c)) / o;
      this.bank = lerp(this.bank, clamp(f * 0.153, -1, 1), 1 - Math.exp(-o * 9));
      this.stride =
        s?.stepLength ?? (r ? 0.84 + 0.99 * smooth(h / 4) + 0.94 * smooth((h - 4) / 3.86) : strideFor(h));
      this.cycle = s?.cycle ?? this.cycle + d / this.stride;
      let m = s ? a : clamp(h * (r ? 0.78 : 0.617));
      this.pace = lerp(this.pace, m, 1 - Math.exp(-o * (s ? 32 : 16)));
    } else {
      if (o !== 0 || d > 0 || s) {
        this.bank = 0;
        this.cycle = s?.cycle ?? n / (Math.PI * 2);
        this.pace = a;
        this.stride = s?.stepLength ?? (r ? 0.84 : 1.38);
      }
    }
    this.x = e.position.x;
    this.z = e.position.z;
    this.yaw = e.rotation.y;
    this.t = i;
  }
}
