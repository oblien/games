// The skeleton of the original kid mesh, found by solving the pivots of recorded skin matrices (docs/PLAN.md 7.1).
// Bind pose: faces +x, y up, left is -z, feet at 0, crown at 2.50. Drawn at scale 0.7 that is a kid of 1.75 m with hair, 1.65 m without.
//
// A Pose is 14 local rotations plus the place of the hips. Layers of a character: clip or key poses -> additive offsets -> compose() -> CastBuffers.
import { BONES } from './buffers.js';

export const PARENT = [-1, 0, 1, 2, 0, 4, 5, 0, 7, 8, 2, 10, 2, 12];
export const PIVOT = [
  [0, 1.31, 0], [0, 1.31, 0], [0, 1.38, 0], [0.005, 2.107, 0.0],
  [0, 1.312, -0.15], [0, 0.72, -0.15], [0, 0.13, -0.147], [0, 1.312, 0.153], [0, 0.72, 0.15], [0, 0.13, 0.147],
  [0.007, 1.945, -0.319], [0, 1.482, -0.317], [0.004, 1.953, 0.342], [0, 1.482, 0.317],
];
export const SCALE = 0.7;
/** Height of the hips pivot above the ground when a kid stands, at scale 0.7. */
export const HIP = 1.31 * SCALE;

/** @typedef {{ x:number, y:number, z:number, q:Float32Array, p:Float32Array }} Pose  hips offset from the ground point in the kid's own frame (metres), 14 local quaternions xyzw, 16 shape parameters */
/** @returns {Pose} */
export function createPose() {
  const q = new Float32Array(BONES * 4);
  for (let i = 0; i < BONES; i++) q[i * 4 + 3] = 1;
  return { x: 0, y: HIP, z: 0, q, p: new Float32Array(16) };
}
export function copyPose(a, out) { out.x = a.x; out.y = a.y; out.z = a.z; out.q.set(a.q); out.p.set(a.p); return out; }
/** Shortest-path nlerp of every bone, t = 0 gives a. */
export function blendPose(a, b, t, out) {
  const s = 1 - t;
  out.x = a.x * s + b.x * t; out.y = a.y * s + b.y * t; out.z = a.z * s + b.z * t;
  for (let i = 0; i < 16; i++) out.p[i] = a.p[i] * s + b.p[i] * t;
  for (let i = 0; i < BONES * 4; i += 4) {
    const d = a.q[i] * b.q[i] + a.q[i + 1] * b.q[i + 1] + a.q[i + 2] * b.q[i + 2] + a.q[i + 3] * b.q[i + 3], k = d < 0 ? -t : t;
    let n = 0;
    for (let c = 0; c < 4; c++) { const v = a.q[i + c] * s + b.q[i + c] * k; out.q[i + c] = v; n += v * v; }
    n = 1 / Math.sqrt(n || 1);
    for (let c = 0; c < 4; c++) out.q[i + c] *= n;
  }
  return out;
}
/** Rotate one bone: pitch around z (positive bends backwards: head to -x), yaw around y, roll around x. Radians, applied after the bone's current rotation. */
export function turn(pose, bone, pitch = 0, yaw = 0, roll = 0) {
  const o = bone * 4, q = pose.q, sp = Math.sin(pitch / 2), cp = Math.cos(pitch / 2), sy = Math.sin(yaw / 2), cy = Math.cos(yaw / 2), sr = Math.sin(roll / 2), cr = Math.cos(roll / 2);
  // b = yaw * pitch * roll
  const ax = sy * sp, ay = sy * cp, az = cy * sp, aw = cy * cp; // y then z
  const bx = aw * sr + ax * cr, by = ay * cr + az * sr, bz = az * cr - ay * sr, bw = aw * cr - ax * sr;
  const x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3];
  q[o] = w * bx + x * bw + y * bz - z * by;
  q[o + 1] = w * by - x * bz + y * bw + z * bx;
  q[o + 2] = w * bz + x * by - y * bx + z * bw;
  q[o + 3] = w * bw - x * bx - y * by - z * bz;
  return pose;
}
const R = new Float32Array(BONES * 9), T = new Float32Array(BONES * 3);
/**
 * Writes the 14 skin matrices and the shape parameters of one body.
 * @param {ReturnType<import('./buffers.js').createCast>} cast
 * @param {number} body   slot 0..15
 * @param {Pose} pose
 * @param {{x:number,y:number,z:number,yaw:number,scale?:number,head?:number}} at  ground point in the WORLD, yaw: heading, x axis = (cos yaw, sin yaw) in (x, z).
 *   scale 1 = a normal kid, head = extra size of the head
 */
export function compose(cast, body, pose, at) {
  const scale = SCALE * (at.scale ?? 1), c = Math.cos(at.yaw), s = Math.sin(at.yaw), { q } = pose;
  for (let b = 0; b < BONES; b++) {
    const o = b * 4, x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3], r = b * 9, t = b * 3;
    const m00 = 1 - 2 * (y * y + z * z), m01 = 2 * (x * y - z * w), m02 = 2 * (x * z + y * w), m10 = 2 * (x * y + z * w), m11 = 1 - 2 * (x * x + z * z), m12 = 2 * (y * z - x * w), m20 = 2 * (x * z - y * w), m21 = 2 * (y * z + x * w), m22 = 1 - 2 * (x * x + y * y);
    const p = PARENT[b];
    let a00, a01, a02, a10, a11, a12, a20, a21, a22;
    if (p < 0) {
      a00 = c; a01 = 0; a02 = -s; a10 = 0; a11 = 1; a12 = 0; a20 = s; a21 = 0; a22 = c;
      const hx = pose.x * (at.scale ?? 1), hz = pose.z * (at.scale ?? 1);
      T[0] = at.x + hx * c - hz * s; T[1] = at.y + pose.y * (at.scale ?? 1); T[2] = at.z + hx * s + hz * c;
    } else {
      const i = p * 9, k = p * 3, dx = (PIVOT[b][0] - PIVOT[p][0]) * scale, dy = (PIVOT[b][1] - PIVOT[p][1]) * scale, dz = (PIVOT[b][2] - PIVOT[p][2]) * scale;
      a00 = R[i]; a01 = R[i + 1]; a02 = R[i + 2]; a10 = R[i + 3]; a11 = R[i + 4]; a12 = R[i + 5]; a20 = R[i + 6]; a21 = R[i + 7]; a22 = R[i + 8];
      T[t] = T[k] + a00 * dx + a01 * dy + a02 * dz; T[t + 1] = T[k + 1] + a10 * dx + a11 * dy + a12 * dz; T[t + 2] = T[k + 2] + a20 * dx + a21 * dy + a22 * dz;
    }
    R[r] = a00 * m00 + a01 * m10 + a02 * m20; R[r + 1] = a00 * m01 + a01 * m11 + a02 * m21; R[r + 2] = a00 * m02 + a01 * m12 + a02 * m22;
    R[r + 3] = a10 * m00 + a11 * m10 + a12 * m20; R[r + 4] = a10 * m01 + a11 * m11 + a12 * m21; R[r + 5] = a10 * m02 + a11 * m12 + a12 * m22;
    R[r + 6] = a20 * m00 + a21 * m10 + a22 * m20; R[r + 7] = a20 * m01 + a21 * m11 + a22 * m21; R[r + 8] = a20 * m02 + a21 * m12 + a22 * m22;
    const e = b === 3 ? scale * (at.head ?? 1) : scale, m = cast.joint(body, b), v = PIVOT[b];
    m[0] = R[r] * e; m[1] = R[r + 3] * e; m[2] = R[r + 6] * e; m[3] = 0;
    m[4] = R[r + 1] * e; m[5] = R[r + 4] * e; m[6] = R[r + 7] * e; m[7] = 0;
    m[8] = R[r + 2] * e; m[9] = R[r + 5] * e; m[10] = R[r + 8] * e; m[11] = 0;
    for (let k = 0; k < 3; k++) m[12 + k] = T[t + k] - (m[k] * v[0] + m[4 + k] * v[1] + m[8 + k] * v[2]);
    m[15] = 1;
  }
  cast.params(body).set(pose.p);
}
/** World place of a point of the bind pose on one bone after compose(): boots, hands, head for rings, bubbles and particles. */
export function pointOn(cast, body, bone, x, y, z, out = {}) {
  const m = cast.joint(body, bone);
  out.x = m[0] * x + m[4] * y + m[8] * z + m[12]; out.y = m[1] * x + m[5] * y + m[9] * z + m[13]; out.z = m[2] * x + m[6] * y + m[10] * z + m[14];
  return out;
}
/** Bind-space points worth asking for. */
export const SPOT = { bootL: [6, 0.1, 0.03, -0.147], bootR: [9, 0.1, 0.03, 0.147], toeL: [6, 0.3, 0.06, -0.147], toeR: [9, 0.3, 0.06, 0.147], handL: [11, 0, 1.12, -0.33], handR: [13, 0, 1.12, 0.33], crown: [3, 0, 2.55, 0], face: [3, 0.2, 2.25, 0] };
