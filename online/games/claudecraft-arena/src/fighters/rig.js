// Skeleton maths without three.js: forward kinematics, two-bone limbs and small quaternion helpers on flat arrays.
// Readable port of the rig of the captured original (characters-BtbWIVTV.js, lines 57-330). Pure, runs in Node.

const { abs, atan2, cos, exp, hypot, max, min, sin, sqrt } = Math;
export const TAU = Math.PI * 2;
export const RAD = Math.PI / 180;

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (v) => ((v = clamp01(v)), v * v * (3 - 2 * v));
export const wrap = (a) => ((a = (a + Math.PI) % TAU) < 0 ? a + TAU : a) - Math.PI;
/** Share of a gap that closes in dt when half of it closes in `half` seconds. */
export const ease = (half, dt) => 1 - exp((-Math.LN2 * dt) / half);

// ---------------------------------------------------------------- quaternions (x, y, z, w) inside flat arrays

/** o = a * b */
export function mul(o, oi, a, ai, b, bi) {
  const ax = a[ai], ay = a[ai + 1], az = a[ai + 2], aw = a[ai + 3], bx = b[bi], by = b[bi + 1], bz = b[bi + 2], bw = b[bi + 3];
  o[oi] = aw * bx + ax * bw + ay * bz - az * by;
  o[oi + 1] = aw * by - ax * bz + ay * bw + az * bx;
  o[oi + 2] = aw * bz + ax * by - ay * bx + az * bw;
  o[oi + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
/** o = conjugate(a) * b */
export function mulInverse(o, oi, a, ai, b, bi) {
  const ax = -a[ai], ay = -a[ai + 1], az = -a[ai + 2], aw = a[ai + 3], bx = b[bi], by = b[bi + 1], bz = b[bi + 2], bw = b[bi + 3];
  o[oi] = aw * bx + ax * bw + ay * bz - az * by;
  o[oi + 1] = aw * by - ax * bz + ay * bw + az * bx;
  o[oi + 2] = aw * bz + ax * by - ay * bx + az * bw;
  o[oi + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
/** o += rotate(q, v) */
export function addRotated(o, oi, q, qi, v, vi) {
  const x = q[qi], y = q[qi + 1], z = q[qi + 2], w = q[qi + 3], vx = v[vi], vy = v[vi + 1], vz = v[vi + 2];
  const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
  o[oi] += vx + w * tx + y * tz - z * ty;
  o[oi + 1] += vy + w * ty + z * tx - x * tz;
  o[oi + 2] += vz + w * tz + x * ty - y * tx;
}
/** o = a towards b by t, short way, normalised */
export function nlerp(o, oi, a, ai, b, bi, t) {
  const s = a[ai] * b[bi] + a[ai + 1] * b[bi + 1] + a[ai + 2] * b[bi + 2] + a[ai + 3] * b[bi + 3] < 0 ? -t : t, r = 1 - t;
  const x = a[ai] * r + b[bi] * s, y = a[ai + 1] * r + b[bi + 1] * s, z = a[ai + 2] * r + b[bi + 2] * s, w = a[ai + 3] * r + b[bi + 3] * s;
  const n = 1 / sqrt(x * x + y * y + z * z + w * w || 1);
  o[oi] = x * n;
  o[oi + 1] = y * n;
  o[oi + 2] = z * n;
  o[oi + 3] = w * n;
}
/** Rotation around the vertical axis. */
export function yawQuat(o, oi, angle) {
  o[oi] = 0;
  o[oi + 1] = sin(angle / 2);
  o[oi + 2] = 0;
  o[oi + 3] = cos(angle / 2);
}
/** Heading of a rotation. */
export const yawOf = (q, i) => atan2(2 * (q[i] * q[i + 2] + q[i + 3] * q[i + 1]), 1 - 2 * (q[i] * q[i] + q[i + 1] * q[i + 1]));
/** yaw * pitch * roll */
export function eulerQuat(o, oi, pitch, yaw, roll) {
  const sp = sin(pitch / 2), cp = cos(pitch / 2), sy = sin(yaw / 2), cy = cos(yaw / 2), sr = sin(roll / 2), cr = cos(roll / 2);
  const x = cy * sp, y = sy * cp, z = -sy * sp, w = cy * cp;
  o[oi] = x * cr + y * sr;
  o[oi + 1] = y * cr - x * sr;
  o[oi + 2] = z * cr + w * sr;
  o[oi + 3] = w * cr - z * sr;
}
/** Quaternion -> rotation vector (axis * angle). */
export function toVector(o, oi, x, y, z, w) {
  if (w < 0) (x = -x), (y = -y), (z = -z), (w = -w);
  const s = sqrt(x * x + y * y + z * z), k = s > 1e-7 ? (2 * atan2(s, w)) / s : 2;
  o[oi] = x * k;
  o[oi + 1] = y * k;
  o[oi + 2] = z * k;
}

// ---------------------------------------------------------------- skeleton

/** One skeleton shape. All fighters of a class share it, each has its own pose. */
export class Rig {
  /** @param {[string, string, ...number[]][]} bones name, parent, rest position x y z, rest rotation x y z w. Parents come first */
  constructor(bones) {
    this.count = bones.length;
    this.names = bones.map((b) => b[0]);
    this.index = Object.fromEntries(this.names.map((name, i) => [name, i]));
    this.parent = Int16Array.from(bones, (b) => (b[1] ? this.index[b[1]] : -1));
    this.offset = new Float32Array(this.count * 3);
    this.rest = new Float32Array(this.count * 4);
    bones.forEach((b, i) => {
      this.offset.set(b.slice(2, 5), i * 3);
      this.rest.set(b.slice(5, 9), i * 4);
    });
    const at = this.index, length = (name) => hypot(...this.offset.subarray(at[name] * 3, at[name] * 3 + 3));
    this.pelvis = at.pelvis;
    this.limbs = {};
    for (const s of ['l', 'r']) {
      this.limbs['leg_' + s] = { a: at['thigh_' + s], b: at['calf_' + s], c: at['foot_' + s], l1: length('calf_' + s), l2: length('foot_' + s) };
      this.limbs['arm_' + s] = { a: at['upperarm_' + s], b: at['lowerarm_' + s], c: at['hand_' + s], l1: length('lowerarm_' + s), l2: length('hand_' + s) };
    }
    this.legLength = this.limbs.leg_l.l1 + this.limbs.leg_l.l2;
    this.armLength = this.limbs.arm_l.l1 + this.limbs.arm_l.l2;
  }
  /** q local rotations, p position of the pelvis, wq and wp rotations and positions in model space */
  pose() {
    return { q: new Float32Array(this.rest), p: this.offset.slice(this.pelvis * 3, this.pelvis * 3 + 3), wq: new Float32Array(this.count * 4), wp: new Float32Array(this.count * 3) };
  }
}

/** Local -> model space for the bones from..to. */
export function solve(rig, pose, from = 0, to = rig.count) {
  const { parent, offset, pelvis } = rig, { q, p, wq, wp } = pose;
  for (let i = from; i < to; i++) {
    const o = i * 4, k = i * 3, up = parent[i];
    if (up < 0) {
      for (let e = 0; e < 4; e++) wq[o + e] = q[o + e];
      for (let e = 0; e < 3; e++) wp[k + e] = offset[k + e];
      continue;
    }
    const n = up * 4, m = up * 3, x = wq[n], y = wq[n + 1], z = wq[n + 2], w = wq[n + 3], own = i === pelvis;
    const vx = own ? p[0] : offset[k], vy = own ? p[1] : offset[k + 1], vz = own ? p[2] : offset[k + 2];
    const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
    wp[k] = wp[m] + vx + w * tx + y * tz - z * ty;
    wp[k + 1] = wp[m + 1] + vy + w * ty + z * tx - x * tz;
    wp[k + 2] = wp[m + 2] + vz + w * tz + x * ty - y * tx;
    mul(wq, o, wq, n, q, o);
  }
}

const S = new Float64Array(16);
/** Give a bone this rotation in model space. */
export function setWorld(rig, pose, bone, x, y, z, w) {
  const o = bone * 4;
  S[0] = x;
  S[1] = y;
  S[2] = z;
  S[3] = w;
  mulInverse(S, 4, pose.wq, rig.parent[bone] * 4, S, 0);
  const n = 1 / sqrt(S[4] * S[4] + S[5] * S[5] + S[6] * S[6] + S[7] * S[7]);
  for (let e = 0; e < 4; e++) {
    pose.q[o + e] = S[4 + e] * n;
    pose.wq[o + e] = S[e];
  }
}
/** Turn a bone by a rotation given in model space. */
export function turnWorld(rig, pose, bone, x, y, z, w) {
  const o = bone * 4;
  S[8] = x;
  S[9] = y;
  S[10] = z;
  S[11] = w;
  mul(S, 12, S, 8, pose.wq, o);
  setWorld(rig, pose, bone, S[12], S[13], S[14], S[15]);
}
/** Turn a bone so that direction a ends up along direction b. */
function aim(rig, pose, bone, ax, ay, az, bx, by, bz) {
  const n = 1 / (sqrt(ax * ax + ay * ay + az * az) || 1), m = 1 / (sqrt(bx * bx + by * by + bz * bz) || 1);
  (ax *= n), (ay *= n), (az *= n), (bx *= m), (by *= m), (bz *= m);
  const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, w = 1 + ax * bx + ay * by + az * bz, l = sqrt(x * x + y * y + z * z + w * w);
  if (l > 1e-7) turnWorld(rig, pose, bone, x / l, y / l, z / l, w / l);
}

/**
 * Two-bone limb: bend knee or elbow so that the end reaches a point in model space. Keeps the plane the animation chose.
 * @param {{ a: number, b: number, c: number, l1: number, l2: number }} limb @param {number} soft share of the length that eases into full stretch
 * @returns {number} metres that could not be reached
 */
export function reach(rig, pose, limb, tx, ty, tz, soft = 0.03) {
  const { wp } = pose, { a, b, c, l1, l2 } = limb, A = a * 3, B = b * 3, C = c * 3;
  const ox = wp[A], oy = wp[A + 1], oz = wp[A + 2];
  let dx = tx - ox, dy = ty - oy, dz = tz - oz, w = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
  const total = l1 + l2, far = w, room = total * soft, edge = total - room;
  if (w > edge && room > 0) w = edge + room * (1 - exp(-(w - edge) / room));
  w = min(w, total * 0.9995);
  const least = abs(l1 - l2) * 1.02 + 0.02 * total;
  if (w < least) w = least;
  (dx /= far), (dy /= far), (dz /= far);
  // where the knee points now
  let kx = wp[B] - ox, ky = wp[B + 1] - oy, kz = wp[B + 2] - oz, nx = wp[C] - ox, ny = wp[C + 1] - oy, nz = wp[C + 2] - oz;
  const nl = sqrt(nx * nx + ny * ny + nz * nz) || 1;
  (nx /= nl), (ny /= nl), (nz /= nl);
  let d = kx * nx + ky * ny + kz * nz;
  (kx -= d * nx), (ky -= d * ny), (kz -= d * nz);
  let k = sqrt(kx * kx + ky * ky + kz * kz);
  if (k > 1e-5) {
    (kx /= k), (ky /= k), (kz /= k);
    let x = ny * dz - nz * dy, y = nz * dx - nx * dz, z = nx * dy - ny * dx, r = 1 + nx * dx + ny * dy + nz * dz;
    const l = sqrt(x * x + y * y + z * z + r * r);
    if (l > 1e-6) {
      (x /= l), (y /= l), (z /= l), (r /= l);
      const ax = 2 * (y * kz - z * ky), ay = 2 * (z * kx - x * kz), az = 2 * (x * ky - y * kx);
      kx += r * ax + y * az - z * ay;
      ky += r * ay + z * ax - x * az;
      kz += r * az + x * ay - y * ax;
    }
  }
  d = kx * dx + ky * dy + kz * dz;
  (kx -= d * dx), (ky -= d * dy), (kz -= d * dz);
  k = sqrt(kx * kx + ky * ky + kz * kz) || 1;
  (kx /= k), (ky /= k), (kz /= k);
  const co = clamp((l1 * l1 + w * w - l2 * l2) / (2 * l1 * w), -1, 1), si = sqrt(1 - co * co);
  const px = ox + (dx * co + kx * si) * l1, py = oy + (dy * co + ky * si) * l1, pz = oz + (dz * co + kz * si) * l1;
  const ex = ox + dx * w, ey = oy + dy * w, ez = oz + dz * w;
  aim(rig, pose, a, wp[B] - ox, wp[B + 1] - oy, wp[B + 2] - oz, px - ox, py - oy, pz - oz);
  solve(rig, pose, b, b + 1);
  solve(rig, pose, c, c + 1);
  aim(rig, pose, b, wp[C] - wp[B], wp[C + 1] - wp[B + 1], wp[C + 2] - wp[B + 2], ex - wp[B], ey - wp[B + 1], ez - wp[B + 2]);
  solve(rig, pose, c, c + 1);
  return max(0, far - w);
}

/** All bones below one bone, in order. */
export function below(rig, bone) {
  const found = new Set([bone]), out = [];
  for (let i = bone + 1; i < rig.count; i++) if (found.has(rig.parent[i])) found.add(i), out.push(i);
  return out;
}
