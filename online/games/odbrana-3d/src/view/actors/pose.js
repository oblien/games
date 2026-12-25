// Joints: small exact matrix tools and the movements that people, straw men and animals share. No three.js, no DOM.
// Model space: +z is forward, +y up, the right hand is at -x. A limb hangs down along -y. Positive pitch: the top leans forward, a hanging limb swings back.

/**
 * World matrix (3 rows of 4) of one bone: parent * T(x, y, z) * Ry(yaw) * Rx(pitch) * Rz(roll) * S.
 * out and P may be the same array. P = null: no parent. Children of a stretched bone are stretched too.
 */
export function bone(out, o, P, p, x, y, z, yaw = 0, pitch = 0, roll = 0, sx = 1, sy = sx, sz = sx) {
  const cy = Math.cos(yaw), wy = Math.sin(yaw), cx = Math.cos(pitch), wx = Math.sin(pitch), cz = Math.cos(roll), wz = Math.sin(roll);
  const a = (cy * cz + wy * wx * wz) * sx, b = (wy * wx * cz - cy * wz) * sy, c = wy * cx * sz;
  const d = cx * wz * sx, e = cx * cz * sy, f = -wx * sz;
  const g = (cy * wx * wz - wy * cz) * sx, h = (wy * wz + cy * wx * cz) * sy, i = cy * cx * sz;
  if (!P) {
    out[o] = a; out[o + 1] = b; out[o + 2] = c; out[o + 3] = x;
    out[o + 4] = d; out[o + 5] = e; out[o + 6] = f; out[o + 7] = y;
    out[o + 8] = g; out[o + 9] = h; out[o + 10] = i; out[o + 11] = z;
    return o;
  }
  for (let r = 0; r < 12; r += 4) {
    const k = P[p + r], l = P[p + r + 1], m = P[p + r + 2], t = P[p + r + 3];
    out[o + r] = k * a + l * d + m * g;
    out[o + r + 1] = k * b + l * e + m * h;
    out[o + r + 2] = k * c + l * f + m * i;
    out[o + r + 3] = k * x + l * y + m * z + t;
  }
  return o;
}
/** Point (x, y, z) of a bone in the world -> into[0..2] */
export function point(M, o, x, y, z, into) {
  into[0] = M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3];
  into[1] = M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7];
  into[2] = M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11];
  return into;
}
/** A bone that is not there */
export function hide(out, o) {
  out.fill(0, o, o + 12);
  return o;
}
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));
/** 0 -> 1 with a small overshoot, for things that pop up */
export const pop = (k) => (k >= 1 ? 1 : k <= 0 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);
/** Shortest turn from a to b */
export const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/** Share of the way that is left after dt at this rate */
export const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
/** Swing 0.405 -> 0, the hit lands at 0.255: wind up 0..1, then strike 1..0. Returns [wind, strike] in out */
export function stroke(swing, out) {
  const t = 1 - clamp(swing / 0.405);
  if (swing <= 0) out[0] = out[1] = 0;
  else if (t < 0.37) {
    out[0] = smooth(t / 0.26);
    out[1] = 0;
  } else {
    const k = (t - 0.37) / 0.63;
    out[0] = 1 - smooth(k * 4);
    out[1] = k < 0.12 ? smooth(k / 0.12) : 1 - smooth((k - 0.3) / 0.7);
  }
  return out;
}
/** Colour '#rrggbb' -> 0xrrggbb */
export const hex = (s) => parseInt(s.slice(1), 16);
