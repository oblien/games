// Hand and sabre, and the path of the blade.
// From the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic), split into modules.
import { Matrix4, Quaternion, Vector3 } from 'three';
import { BRASS, LEATHER, METAL, SKIN, shadeColor } from '../kit/matter.js';
import { clamp } from '../kit/original.js';
import { GOLD } from '../kit/props.js';

export function gripHand(t, e, n) {
  if (!n) {
    t.round(0, 0, 0, 1.62, 2.04, 1.86, e, SKIN, 7, 4);
    return;
  }
  t.sculpt(
    [
      [-1.76, 0.65, 0.82, -0.44, -0.48],
      [-1.26, 1.21, 1.28, -0.31, -0.47],
      [-0.36, 1.45, 1.56, -0.24, -0.5],
      [0.98, 1.34, 1.35, -0.31, -0.34],
      [1.54, 1.02, 1.05, -0.28, -0.22],
    ],
    e,
    SKIN,
    10,
  );
  for (let i = 0; i < 4; i++) {
    let r = 1.28 - i * 0.802,
      a = 0.524 - 0.028 * i,
      s = shadeColor(e, 1.06 - i * 0.04);
    (t.round(-0.86, r, 0.49, 0.83 - i * 0.051, a, 1.01, s, SKIN, 8, 4),
      t.round(0, r - 0.08, 1.14 - i * 0.054, 1.26 - i * 0.065, a, 0.656, s, SKIN, 8, 4),
      t.round(0.9, r - 0.18, 0.64, 0.59, a, 0.79, shadeColor(s, 0.88), SKIN, 7, 4));
  }
  (t.round(0.96, 0.87, -0.56, 0.84, 1.08, 1.16, e, SKIN, 8, 5),
    t.rod([1.29, 1.35, 0.18], [1.37, 0.36, 1.21], 0.57, e, SKIN, 0.53, 9),
    t.round(1.37, 0.36, 1.21, 0.54, 0.63, 0.61, e, SKIN, 8, 5));
}

export function sabre(t, e = !1) {
  if (
    (t.cone(0, -3.02, 0, 0.74, 5.56, 0.68, 4992289, LEATHER, e ? 5 : 10),
    t.rod([0, 2.44, -2.51], [0, 2.44, 2.57], 0.44, GOLD, BRASS, 0.396),
    t.round(0, -3.05, 0.46, 0.79, 0.63, 0.77, GOLD, BRASS, e ? 5 : 9, 4),
    !e)
  ) {
    for (let s of [-2.72, -2.23, 1.86]) t.cone(0, s, 0, 0.81, 0.19, 0.86, GOLD, BRASS, 10);
    (t.round(0, 2.44, -2.56, 0.49, 0.51, 0.47, GOLD, BRASS, 7, 4),
      t.round(0, 2.44, 0, 0.96, 0.64, 1.41, GOLD, BRASS, 9, 5),
      t.cone(0, 2.44, 0, 0.63, 0.97, 0.56, 9263396, BRASS));
    let a = [
      [0, 2.44, 2.47],
      [0, 1.91, 2.94],
      [0, -1.57, 2.76],
      [0, -2.52, 2.13],
      [0, -3.02, 0.32],
    ];
    for (let s = 1; s < a.length; s++) t.rod(a[s - 1], a[s], 0.228, GOLD, BRASS, 0.237);
  }
  let i = e ? 6 : 12,
    r = (a, s, o) => {
      if (a === 1) return BLADE_TIP;
      let l = 1 - 0.28 * a * a - 0.32 * Math.max(0, (a - 0.82) / 0.18),
        d = BLADE_TIP[2] * a * a * (0.48 + 0.52 * a);
      return [
        s * 0.52 * l,
        2.44 + 0.35 + a * (BLADE_TIP[1] - 2.44 - 0.35),
        d + (o * (e ? 1.42 : 1.28) - 0.15) * l,
      ];
    };
  for (let a = 0; a < i; a++) {
    let s = a / i,
      o = (a + 1) / i;
    for (let l of [-1, 1]) {
      let d = r(s, l, 0),
        c = r(o, l, 0);
      for (let h of [-1, 1]) {
        let u = r(s, 0, h),
          f = o === 1 ? null : r(o, 0, h),
          g = h === 1 ? 15924479 : 6388116,
          b = [l, 0.106 * h * o, 0.42 * h];
        l === h ? t.face(d, c, f ?? u, f && u, g, METAL, b) : t.face(d, u, f ?? c, f && c, g, METAL, b);
      }
    }
  }
}

export function bladePath(t, e, n, i, r, a, s, o, l, d) {
  (bladeBase.fromArray(r).applyMatrix4(n), bladeEdge.fromArray(i).applyMatrix4(n).sub(bladeBase).normalize().negate());
  let c = e
    .clone()
    .multiply(gripMatrix.makeRotationY(a))
    .multiply(gripMatrix.makeRotationX(s))
    .multiply(gripMatrix.makeRotationY(o));
  (bladeSide.setFromMatrixColumn(c, 0).normalize(),
    gripPoint.setFromMatrixColumn(c, 1).normalize(),
    gripSide.setFromMatrixColumn(c, 2).normalize());
  let h = clamp(bladeEdge.dot(bladeSide), -0.37, 0.37),
    u = clamp(Math.atan2(Math.max(0, bladeEdge.dot(gripSide)), bladeEdge.dot(gripPoint)), 0.69, 1.65),
    f = Math.sqrt(1 - h * h);
  if (
    (bladePoint
      .copy(bladeSide)
      .multiplyScalar(h)
      .addScaledVector(gripPoint, f * Math.cos(u))
      .addScaledVector(gripSide, f * Math.sin(u)),
    gripTurn.setFromUnitVectors(bladePoint, bladeEdge),
    c.premultiply(gripMatrix.makeRotationFromQuaternion(gripTurn)).setPosition(bladeBase),
    c.scale(bladePoint.set(1, l, 1)),
    d > 0)
  ) {
    gripPoint.fromArray(BLADE_TIP).applyMatrix4(c);
    let g = t.groundY(gripPoint.x, gripPoint.z) + d;
    if (gripPoint.y < g) {
      let b = gripPoint.sub(bladeBase).length();
      gripPoint.normalize();
      let p = clamp((g - bladeBase.y) / b, -0.97, 0.36);
      (bladePoint.set(gripPoint.x, 0, gripPoint.z).setLength(Math.sqrt(1 - p * p)),
        (bladePoint.y = p),
        gripTurn.setFromUnitVectors(gripPoint, bladePoint),
        c.premultiply(gripMatrix.makeRotationFromQuaternion(gripTurn)).setPosition(bladeBase));
    }
  }
  return c;
}

export const BLADE_TIP = [0, 38.4, -3.8];
export const bladeBase = new Vector3();
export const bladeEdge = new Vector3();
export const bladePoint = new Vector3();
export const bladeSide = new Vector3();
export const gripPoint = new Vector3();
export const gripSide = new Vector3();
export const gripMatrix = new Matrix4();
export const gripTurn = new Quaternion();

export const reachPoint = new Vector3();

export const BOTH_SIDES = [-1, 1];

export const headPoint = new Vector3();

export const handPoint = new Vector3();
