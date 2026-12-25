// The falcon and spark bursts.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { BRASS, CLOTH, FEATHER, mix, place } from '../kit/matter.js';

export function falconBody(t) {
  (t.oval(0, 0, 0, 4, 3, 10, 7684652, FEATHER),
    t.oval(0, 1, 7, 3.6, 3.4, 4.32, 14996657, FEATHER),
    t.rod([0, 1, 8], [0, 0.28, 14], 1.83, 16757297, BRASS, 0.17));
  for (let e = -1; e <= 1; e++) t.rod([0, 0, -4], [5 * e, -0.62, -17], 1.26, 4994086, CLOTH, 2.2);
}

export function falconWing(t) {
  t.face([0, 0, -4], [14, 2, -7], [11, 3, 6], [1, 0, 6], 8868144, FEATHER, [0, 1, 0]);
  for (let e = 0; e < 6; e++)
    t.tri(
      [9 + e * 0.46, 2.21, 4 - e * 2],
      [24 - e * 0.86, 1, 3 - e * 3],
      [10 + e * 0.48, 2.21, -e * 2],
      e % 2 ? 5714982 : 7095342,
      FEATHER,
      [0, 1, 0],
    );
}

export function drawFalcon(t, e, n) {
  let { v: i } = t,
    r = e.to,
    a = mix(e.x, r.x, n),
    s = mix(e.y, r.y, n),
    o = i.groundY(a, s) + 30 + Math.sin(Math.PI * n) * 64,
    l = Math.atan2(r.x - e.x, r.y - e.y);
  i.put('hawk', place(a, o, s, l, -0.52 * Math.cos(n * Math.PI)), falconBody);
  for (let d of [-1, 1])
    i.put('wing', place(a, o, s, l, 0, d * Math.sin(i.time * 31) * 0.65, d, 1, 1), falconWing);
  i.contact(a, i.groundY(a, s), s, 18, 0.53, 0.36);
}

export function sparkBurst(t, e, n, i, r, a, s, o) {
  for (let l = 0; l < o; l++) {
    let d = a + Math.sin(l * 4.02) * 1.94,
      c = (17 + ((l * 37) % 39)) * r,
      h = e + c * Math.cos(d),
      u = i + c * Math.sin(d),
      f = n + r * (28 + ((l * 167) % 59)) - 68 * r * r;
    t.sparks.add(h, f, u, 1.36, 4.21 * (1 - r) + 1, s, 1 - r, -0.41, d + r);
  }
}
