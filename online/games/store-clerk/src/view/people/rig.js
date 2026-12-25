// Bones, springs and matrices of the toy people. Pure numbers: no three.js, no DOM, runs in Node.
//
// A person is ten rigid bones. Their world matrices (3 x 4, row by row) and a few colours and face values fill one row of a float
// texture, so the graphics card can draw a whole crowd of one kind in a single call (see crowd.js).
//
//   pivot (place, yaw, falling over, squash) > BODY > HEAD > HAT        pivot > LEG_L, LEG_R
//                                                   > ARM_L > HAND_L (a stretchy arm from the shoulder to where the hand wants to be)
//                                                   > AUX (basket, sack, moustache, tail)
// The model faces +z with its feet at y 0. _R is the character's right side, x below 0.

export const B = { BODY: 0, HEAD: 1, ARM_L: 2, ARM_R: 3, HAND_L: 4, HAND_R: 5, LEG_L: 6, LEG_R: 7, HAT: 8, AUX: 9 };
export const BONES = 10;
/** Texels per row: 3 per bone, then colours and face. ROWS: most people alive at once, the last one is kept for portraits */
export const TEXELS = 40, ROWS = 64, FLOATS = TEXELS * 4;
/** First texel of each block behind the bones */
export const COL = { BODY: 30, ACCENT: 31, APRON: 32, TRIM: 33, LINE: 34, FACE_A: 35, FACE_B: 36, FACE_C: 37, FX: 38, SPARE: 39 };

/** Everything that moves is a spring. The number is the index in Puppet.x, v and T */
export const C = {
  LX: 0, LY: 1, LZ: 2, RX: 3, RY: 4, RZ: 5, // hands, metres in the space of the body
  LEG_LX: 6, LEG_LZ: 7, LEG_RX: 8, LEG_RZ: 9,
  LIFT: 10, LEAN: 11, TWIST: 12, SWAY: 13, // body: up, forward, around, sideways
  HX: 14, HY: 15, HZ: 16, // head
  TIP: 17, ROLL: 18, // whole person: 1.57 on the belly, -1.57 on the back
  SQ: 19, SIZE: 20, // squash of the whole person (0 none, below 0 flat), size
  HOP: 21, HATX: 22, HATZ: 23, // hat above the head, tilt
  AUXX: 24, AUXZ: 25,
  HANDL: 26, HANDR: 27, // size of the gloves
  LID_L: 28, LID_R: 29, BROW_A: 30, BROW_Y: 31, OPEN: 32, CURVE: 33, WIDE: 34, PX: 35, PY: 36, PUPIL: 37, BLUSH: 38,
  PUSH: 39, // body forward, metres
};
export const CHANNELS = 40;

/** Measures of the skeletons. mid: height of the point a person tips over. big: size of the head, back: how far hats sit back so that the face shows from above */
export const SPEC = {
  doll: { hip: 0.25, hipX: 0.108, neck: 0.71, big: 1.14, back: 0.2, shX: 0.2, shY: 0.62, head: 0.25, mid: 0.5, low: 0.27, aux: [0, 0.5, -0.24] },
  boss: { hip: 0.22, hipX: 0.15, neck: 1.1, shX: 0.4, shY: 0.98, head: 0.24, mid: 0.7, low: 0.46, aux: [0, 0, 0] },
  hen: { hip: 0.3, hipX: 0.2, neck: 1.02, shX: 0.46, shY: 0.72, head: 0.26, mid: 0.62, low: 0.5, aux: [0, 0.66, -0.5] },
  goat: { hip: 0.36, hipX: 0.13, neck: 0.62, shX: 0.13, shY: 0.36, head: 0.12, mid: 0.5, low: 0.26, aux: [0, 0.66, -0.36] },
  raccoon: { hip: 0.24, hipX: 0.12, neck: 0.44, shX: 0.12, shY: 0.24, head: 0.1, mid: 0.34, low: 0.2, aux: [0, 0.42, -0.3] },
  goose: { hip: 0.26, hipX: 0.09, neck: 0.5, shX: 0.17, shY: 0.46, head: 0.42, mid: 0.4, low: 0.2, aux: [0, 0.44, -0.3] },
};

// ---------------------------------------------------------------------------------------------- matrices, 12 floats per matrix, row by row

/** out = T(p) * Rx * Ry * Rz * S */
export function compose(m, o, px, py, pz, rx, ry, rz, sx, sy, sz) {
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
  const ae = a * e, af = a * f, be = b * e, bf = b * f;
  m[o] = c * e * sx, m[o + 1] = -c * f * sy, m[o + 2] = d * sz, m[o + 3] = px;
  m[o + 4] = (af + be * d) * sx, m[o + 5] = (ae - bf * d) * sy, m[o + 6] = -b * c * sz, m[o + 7] = py;
  m[o + 8] = (bf - ae * d) * sx, m[o + 9] = (be + af * d) * sy, m[o + 10] = a * c * sz, m[o + 11] = pz;
}
/** out = A * B for 3 x 4 matrices. out must not be A or B */
export function mul(m, o, A, a, M, b) {
  for (let r = 0; r < 3; r++) {
    const i = a + r * 4, x = A[i], y = A[i + 1], z = A[i + 2], k = o + r * 4;
    m[k] = x * M[b] + y * M[b + 4] + z * M[b + 8];
    m[k + 1] = x * M[b + 1] + y * M[b + 5] + z * M[b + 9];
    m[k + 2] = x * M[b + 2] + y * M[b + 6] + z * M[b + 10];
    m[k + 3] = x * M[b + 3] + y * M[b + 7] + z * M[b + 11] + A[i + 3];
  }
}
/** A limb from s to h: the model hangs down from its joint and is one metre long. The hand keeps its shape. */
function limb(m, o, hand, sx, sy, sz, hx, hy, hz, size) {
  let dx = hx - sx, dy = hy - sy, dz = hz - sz;
  const len = Math.max(0.05, Math.hypot(dx, dy, dz));
  dx /= len, dy /= len, dz /= len;
  // Y axis points back to the shoulder, X is square to Y and forward
  const yx = -dx, yy = -dy, yz = -dz;
  let xx = yy, xy = -yx, xz = 0;
  if (Math.hypot(xx, xy) < 0.2) (xx = 1 - yx * yx), (xy = -yx * yy), (xz = -yx * yz);
  const n = Math.hypot(xx, xy, xz);
  xx /= n, xy /= n, xz /= n;
  const zx = xy * yz - xz * yy, zy = xz * yx - xx * yz, zz = xx * yy - xy * yx;
  const thin = Math.min(1.15, Math.max(0.72, 1.12 - (len - 0.3) * 0.55));
  m[o] = xx * thin, m[o + 1] = yx * len, m[o + 2] = zx * thin, m[o + 3] = sx;
  m[o + 4] = xy * thin, m[o + 5] = yy * len, m[o + 6] = zy * thin, m[o + 7] = sy;
  m[o + 8] = xz * thin, m[o + 9] = yz * len, m[o + 10] = zz * thin, m[o + 11] = sz;
  m[hand] = xx * size, m[hand + 1] = yx * size, m[hand + 2] = zx * size, m[hand + 3] = hx;
  m[hand + 4] = xy * size, m[hand + 5] = yy * size, m[hand + 6] = zy * size, m[hand + 7] = hy;
  m[hand + 8] = xz * size, m[hand + 9] = yz * size, m[hand + 10] = zz * size, m[hand + 11] = hz;
}

const A = new Float32Array(12), D = new Float32Array(12), E = new Float32Array(12), A2 = new Float32Array(24);
/**
 * Bone matrices of one person from the springs.
 * @param {Float32Array} out the row texture @param {number} at first float of the row
 * @param {{x:number,y:number,z:number,yaw:number,tip:number}} place @param {Float32Array} s springs @param {typeof SPEC.doll} spec
 */
export function writeBones(out, at, place, s, spec, scale = 1) {
  const k = scale * (1 + s[C.SIZE]), sq = Math.max(-0.7, Math.min(0.7, s[C.SQ])), wide = 1 / Math.sqrt(1 + sq);
  const tip = s[C.TIP], roll = s[C.ROLL], over = Math.max(Math.abs(Math.sin(tip)), Math.abs(Math.sin(roll)));
  // Falling over turns around the middle of the body, which sinks to the thickness of the body.
  compose(A, 0, place.x, place.y, place.z, 0, place.yaw, 0, k * wide, k * (1 + sq), k * wide);
  compose(D, 0, 0, spec.mid - (spec.mid - spec.low) * over, 0, tip, 0, roll, 1, 1, 1);
  mul(E, 0, A, 0, D, 0);
  compose(D, 0, 0, -spec.mid, 0, 0, 0, 0, 1, 1, 1);
  mul(A, 0, E, 0, D, 0); // A: pivot, origin between the feet
  compose(D, 0, 0, spec.hip + s[C.LIFT], s[C.PUSH], s[C.LEAN], s[C.TWIST], s[C.SWAY], 1, 1, 1);
  mul(E, 0, A, 0, D, 0);
  compose(D, 0, 0, -spec.hip, 0, 0, 0, 0, 1, 1, 1);
  const body = at + B.BODY * 12;
  mul(out, body, E, 0, D, 0);
  const big = spec.big ?? 1;
  compose(D, 0, 0, spec.neck, 0, s[C.HX], s[C.HY], s[C.HZ], big, big, big);
  const head = at + B.HEAD * 12;
  mul(out, head, out, body, D, 0);
  compose(D, 0, 0, spec.head + s[C.HOP], 0, s[C.HATX] - (spec.back ?? 0), 0, s[C.HATZ], 1, 1, 1);
  mul(out, at + B.HAT * 12, out, head, D, 0);
  limb(A2, 0, 12, spec.shX, spec.shY, 0, s[C.LX], s[C.LY], s[C.LZ], 1 + s[C.HANDL]);
  mul(out, at + B.ARM_L * 12, out, body, A2, 0);
  mul(out, at + B.HAND_L * 12, out, body, A2, 12);
  limb(A2, 0, 12, -spec.shX, spec.shY, 0, s[C.RX], s[C.RY], s[C.RZ], 1 + s[C.HANDR]);
  mul(out, at + B.ARM_R * 12, out, body, A2, 0);
  mul(out, at + B.HAND_R * 12, out, body, A2, 12);
  const hop = Math.min(0.12, Math.max(0, s[C.LIFT])) * 0.55;
  compose(D, 0, spec.hipX, spec.hip + hop, s[C.PUSH] * 0.4, s[C.LEG_LX], 0, s[C.LEG_LZ], 1, 1, 1);
  mul(out, at + B.LEG_L * 12, A, 0, D, 0);
  compose(D, 0, -spec.hipX, spec.hip + hop, s[C.PUSH] * 0.4, s[C.LEG_RX], 0, -s[C.LEG_RZ], 1, 1, 1);
  mul(out, at + B.LEG_R * 12, A, 0, D, 0);
}
/** Where the basket, sack, moustache or tail hangs. parent: a bone */
export function writeAux(out, at, parent, px, py, pz, rx, ry, rz, size = 1) {
  compose(D, 0, px, py, pz, rx, ry, rz, size, size, size);
  mul(out, at + B.AUX * 12, out, at + parent * 12, D, 0);
}
/** Local point of a bone in the world. @returns {{x:number,y:number,z:number}} the same object every time */
const P = { x: 0, y: 0, z: 0 };
export function bonePoint(out, at, bone, x, y, z, p = P) {
  const i = at + bone * 12;
  p.x = out[i] * x + out[i + 1] * y + out[i + 2] * z + out[i + 3];
  p.y = out[i + 4] * x + out[i + 5] * y + out[i + 6] * z + out[i + 7];
  p.z = out[i + 8] * x + out[i + 9] * y + out[i + 10] * z + out[i + 11];
  return p;
}
