// The skeleton as plain numbers: baked clips, forward kinematics, aiming, two-bone reach, layers. No three.js, so Node can test and draw it. Owner: heroes.
// Space of a pose: centimetres and quaternions, y up, the character looks along +z, its LEFT hand is on +x. Tables only, nothing is allocated per frame.

export const JOINTS = ['Hips', 'Spine02', 'Spine01', 'Spine', 'neck', 'Head', 'head_end', 'headfront', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase'];
/** Joint numbers by short name. */
export const B = Object.freeze({ hips: 0, low: 1, mid: 2, chest: 3, neck: 4, head: 5, crown: 6, face: 7, collarL: 8, armL: 9, foreL: 10, handL: 11, collarR: 12, armR: 13, foreR: 14, handR: 15, legL: 16, shinL: 17, footL: 18, toeL: 19, legR: 20, shinR: 21, footR: 22, toeR: 23 });
export const PARENTS = [-1, 0, 1, 2, 3, 4, 5, 5, 3, 8, 9, 10, 3, 12, 13, 14, 0, 16, 17, 18, 0, 20, 21, 22];
const N = JOINTS.length, WIDTH = 3 + N * 4;
const UPPER = JOINTS.map((n) => /^(Spine01|Spine|neck|Head|head_end|headfront|Left(Shoulder|Arm|ForeArm|Hand)|Right(Shoulder|Arm|ForeArm|Hand))$/.test(n));
const ARMS = JOINTS.map((n) => /(Shoulder|Arm|ForeArm|Hand)$/.test(n)), LEG_L = JOINTS.map((n) => /^Left(UpLeg|Leg|Foot|ToeBase)$/.test(n)), LEG_R = JOINTS.map((n) => /^Right(UpLeg|Leg|Foot|ToeBase)$/.test(n));
/** Parts of the body a clip may drive. 'trunk' = everything except the legs, it also moves the hips. */
const MASKS = { upper: UPPER, arms: ARMS, legL: LEG_L, legR: LEG_R, trunk: JOINTS.map((n, i) => !LEG_L[i] && !LEG_R[i]) };

/** @returns {{fps:number,joints:string[],heroes:Record<string,{clips:Record<string,{at:number,n:number,seconds:number,loop:boolean,speed:number}>}>,data:Int16Array}} */
export const parseClips = (head, buffer) => ({ ...head, data: new Int16Array(buffer) });

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** 0 before a, 1 after b, smooth. */
export const ramp = (t, a, b) => ease((t - a) / (b - a));
/** Up between a and b, down between c and d. */
export const bump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));

/**
 * @param {{rest:ArrayLike<number>[]}} skeleton rest: position of every joint relative to its parent, in cm
 * @param {ReturnType<typeof parseClips>} bank
 * @param {string} set whose clips fit this skeleton: 'kira' | 'nova' | 'zane'
 * @param {number} hip height of the hips compared with the skeleton the clips were made for
 */
export function createPoser(skeleton, bank, set, hip = 1) {
  const clips = bank.heroes[set].clips, d = bank.data;
  let pose = new Float32Array(WIDTH);
  const stack = [new Float32Array(WIDTH), new Float32Array(WIDTH), new Float32Array(WIDTH)];
  const P = new Float32Array(N * 3), Q = new Float32Array(N * 4), T = new Float32Array(N * 3), length = new Float32Array(N);
  for (let j = 0; j < N; j++) { T.set([skeleton.rest[j][0], skeleton.rest[j][1], skeleton.rest[j][2]], j * 3); length[j] = Math.hypot(T[j * 3], T[j * 3 + 1], T[j * 3 + 2]); }
  let empty = true, dirty = true, depth = 0;
  const base = new Float32Array(N * 4), stand = new Float32Array(N * 3), v = [0, 0, 0];

  function fk() {
    if (!dirty) return;
    dirty = false;
    P[0] = pose[0]; P[1] = pose[1]; P[2] = pose[2];
    Q[0] = pose[3]; Q[1] = pose[4]; Q[2] = pose[5]; Q[3] = pose[6];
    for (let j = 1; j < N; j++) {
      const p = PARENTS[j] * 4, o = 3 + j * 4, ax = Q[p], ay = Q[p + 1], az = Q[p + 2], aw = Q[p + 3], bx = pose[o], by = pose[o + 1], bz = pose[o + 2], bw = pose[o + 3], i = j * 4, k = j * 3, pp = PARENTS[j] * 3;
      Q[i] = aw * bx + ax * bw + ay * bz - az * by; Q[i + 1] = aw * by - ax * bz + ay * bw + az * bx; Q[i + 2] = aw * bz + ax * by - ay * bx + az * bw; Q[i + 3] = aw * bw - ax * bx - ay * by - az * bz;
      const x = T[k], y = T[k + 1], z = T[k + 2], tx = 2 * (ay * z - az * y), ty = 2 * (az * x - ax * z), tz = 2 * (ax * y - ay * x);
      P[k] = P[pp] + x + aw * tx + ay * tz - az * ty; P[k + 1] = P[pp + 1] + y + aw * ty + az * tx - ax * tz; P[k + 2] = P[pp + 2] + z + aw * tz + ax * ty - ay * tx;
    }
  }
  /** Turn joint j by the quaternion r, given in character space. */
  function rotate(j, rx, ry, rz, rw) {
    const o = 3 + j * 4;
    let x = pose[o], y = pose[o + 1], z = pose[o + 2], w = pose[o + 3];
    if (j > 0) {
      fk();
      // local' = parent^-1 * r * parent * local
      const p = PARENTS[j] * 4, a = Q[p], b = Q[p + 1], c = Q[p + 2], e = Q[p + 3];
      const ix = rw * a + rx * e + ry * c - rz * b, iy = rw * b - rx * c + ry * e + rz * a, iz = rw * c + rx * b - ry * a + rz * e, iw = rw * e - rx * a - ry * b - rz * c;
      rx = e * ix - a * iw - b * iz + c * iy; ry = e * iy + a * iz - b * iw - c * ix; rz = e * iz - a * iy + b * ix - c * iw; rw = e * iw + a * ix + b * iy + c * iz;
    }
    const X = rw * x + rx * w + ry * z - rz * y, Y = rw * y - rx * z + ry * w + rz * x, Z = rw * z + rx * y - ry * x + rz * w, W = rw * w - rx * x - ry * y - rz * z, n = 1 / (Math.hypot(X, Y, Z, W) || 1);
    pose[o] = X * n; pose[o + 1] = Y * n; pose[o + 2] = Z * n; pose[o + 3] = W * n;
    dirty = true;
  }
  const api = {
    clips, P, Q, T, base, stand, length,
    get pose() { return pose; },
    start() { empty = true; depth = 0; dirty = true; },
    /** Blend a clip over what is there. Loops run on `seconds`, others hold their last frame. mask 'upper' or 'arms' leaves the rest alone. */
    add(name, seconds, weight = 1, mask = '') {
      const c = clips[name];
      if (c) api.frame(name, c.loop ? seconds / c.seconds : clamp(seconds / c.seconds, 0, 1), weight, mask);
    },
    /** The same with a position 0..1 inside the clip. */
    frame(name, at, weight = 1, mask = '') {
      const c = clips[name];
      if (!c || weight <= 0.001) return;
      let f = c.loop ? at * c.n : at * (c.n - 1);
      if (c.loop) f = ((f % c.n) + c.n) % c.n;
      const i = Math.min(c.n - 1, Math.floor(f)), j = c.loop ? (i + 1) % c.n : Math.min(c.n - 1, i + 1), u = f - i, A = c.at + i * WIDTH, E = c.at + j * WIDTH, w = empty ? 1 : Math.min(1, weight), part = MASKS[mask];
      if (!part || empty || mask === 'trunk') for (let k = 0; k < 3; k++) { const x = ((d[A + k] * (1 - u) + d[E + k] * u) / 100) * (k === 1 ? hip : 1); pose[k] += (x - pose[k]) * w; }
      for (let b = 0; b < N; b++) {
        if (part && !empty && !part[b]) continue;
        const o = 3 + b * 4, s = d[A + o] * d[E + o] + d[A + o + 1] * d[E + o + 1] + d[A + o + 2] * d[E + o + 2] + d[A + o + 3] * d[E + o + 3] < 0 ? -u : u;
        put(o, d[A + o] * (1 - u) + d[E + o] * s, d[A + o + 1] * (1 - u) + d[E + o + 1] * s, d[A + o + 2] * (1 - u) + d[E + o + 2] * s, d[A + o + 3] * (1 - u) + d[E + o + 3] * s, w);
      }
      empty = false; dirty = true;
    },
    fk,
    /** Position of a joint in cm. The same array every time. */
    at(j) { fk(); v[0] = P[j * 3]; v[1] = P[j * 3 + 1]; v[2] = P[j * 3 + 2]; return v; },
    move(x, y, z) { pose[0] += x; pose[1] += y; pose[2] += z; dirty = true; },
    /** Turn a joint and everything below it around an axis of the character. Angles in radians: +x bends forward, +y to his left, +z tips to his right. */
    turn(j, x, y, z) {
      const a = Math.hypot(x, y, z);
      if (a < 1e-5) return;
      const s = Math.sin(a / 2) / a;
      rotate(j, x * s, y * s, z * s, Math.cos(a / 2));
    },
    rotate,
    /** Bend the whole back: spread over three joints so nothing kinks. */
    back(x, y, z) { api.turn(B.low, x * 0.3, y * 0.3, z * 0.3); api.turn(B.mid, x * 0.35, y * 0.35, z * 0.35); api.turn(B.chest, x * 0.35, y * 0.35, z * 0.35); },
    /** Point the bone from joint j to joint c along a direction in character space (need not be normalised). */
    aim(j, c, x, y, z, w = 1) {
      fk();
      const n = Math.hypot(x, y, z) || 1, a = c * 3, b = j * 3;
      let cx = P[a] - P[b], cy = P[a + 1] - P[b + 1], cz = P[a + 2] - P[b + 2]; const m = Math.hypot(cx, cy, cz) || 1;
      cx /= m; cy /= m; cz /= m; x /= n; y /= n; z /= n;
      const dot = clamp(cx * x + cy * y + cz * z, -1, 1);
      let ax = cy * z - cz * y, ay = cz * x - cx * z, az = cx * y - cy * x, s = Math.hypot(ax, ay, az);
      if (s < 1e-5) { if (dot > 0) return; ax = 0; ay = 0; az = 1; s = 1; }
      const half = (Math.atan2(s === 1 && dot < -0.9999 ? 0 : s, dot) * w) / 2, k = Math.sin(half) / s;
      rotate(j, ax * k, ay * k, az * k, Math.cos(half));
    },
    /**
     * Two bones (a, b, c) reach a point in cm. The middle joint bends towards the pole direction.
     */
    reach(a, b, c, x, y, z, px, py, pz, w = 1) {
      fk();
      const ox = P[a * 3], oy = P[a * 3 + 1], oz = P[a * 3 + 2], L1 = length[b], L2 = length[c];
      let dx = x - ox, dy = y - oy, dz = z - oz, D = Math.hypot(dx, dy, dz) || 1;
      dx /= D; dy /= D; dz /= D; D = clamp(D, Math.abs(L1 - L2) + 0.5, (L1 + L2) * 0.997);
      const cos = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), sin = Math.sqrt(1 - cos * cos), dot = px * dx + py * dy + pz * dz;
      let qx = px - dx * dot, qy = py - dy * dot, qz = pz - dz * dot; const n = Math.hypot(qx, qy, qz) || 1; qx /= n; qy /= n; qz /= n;
      api.aim(a, b, dx * cos + qx * sin, dy * cos + qy * sin, dz * cos + qz * sin, w);
      fk();
      api.aim(b, c, ox + dx * D - P[b * 3], oy + dy * D - P[b * 3 + 1], oz + dz * D - P[b * 3 + 2], w);
    },
    /** Give a joint the character-space orientation it has in the idle stance, turned by (x, y, z) radians: flat soles, level head. */
    level(j, x = 0, y = 0, z = 0, w = 1) {
      fk();
      const a = Math.hypot(x, y, z), s = a > 1e-6 ? Math.sin(a / 2) / a : 0, rx = x * s, ry = y * s, rz = z * s, rw = Math.cos(a / 2), i = j * 4, bx = base[i], by = base[i + 1], bz = base[i + 2], bw = base[i + 3];
      const gx = rw * bx + rx * bw + ry * bz - rz * by, gy = rw * by - rx * bz + ry * bw + rz * bx, gz = rw * bz + rx * by - ry * bx + rz * bw, gw = rw * bw - rx * bx - ry * by - rz * bz;
      const p = PARENTS[j] * 4, a0 = -Q[p], b0 = -Q[p + 1], c0 = -Q[p + 2], d0 = Q[p + 3], o = 3 + j * 4;
      put(o, d0 * gx + a0 * gw + b0 * gz - c0 * gy, d0 * gy - a0 * gz + b0 * gw + c0 * gx, d0 * gz + a0 * gy - b0 * gx + c0 * gw, d0 * gw - a0 * gx - b0 * gy - c0 * gz, w);
      dirty = true;
    },
    /** Set a joint to an orientation in character space (quaternion). */
    orient(j, x, y, z, w, k = 1) {
      fk();
      const p = PARENTS[j] * 4, a = -Q[p], b = -Q[p + 1], c = -Q[p + 2], e = Q[p + 3], o = 3 + j * 4;
      put(o, e * x + a * w + b * z - c * y, e * y - a * z + b * w + c * x, e * z + a * y - b * x + c * w, e * w - a * x - b * y - c * z, k);
      dirty = true;
    },
    /** Remember the pose, change it freely, then keep only a share of the change. Up to three levels. */
    hold() { stack[depth++].set(pose); },
    fade(w) {
      const from = stack[--depth];
      if (w >= 0.999) return;
      mix(pose, from, 1 - Math.max(0, w));
      dirty = true;
    },
    /** Copy or blend whole poses: used to glide from one state into the next. */
    save(out) { out.set(pose); },
    blendFrom(from, w) { if (w > 0.001) { mix(pose, from, w); dirty = true; } },
    apply(bones) {
      bones[0].position.set(pose[0], pose[1], pose[2]);
      for (let b = 0; b < N; b++) { const o = 3 + b * 4; bones[b].quaternion.set(pose[o], pose[o + 1], pose[o + 2], pose[o + 3]); }
    },
  };
  /** pose[o..o+3] = slerp-like blend towards (x, y, z, w), any length. */
  function put(o, x, y, z, w, k) {
    const m = 1 / (Math.hypot(x, y, z, w) || 1);
    x *= m; y *= m; z *= m; w *= m;
    if (k < 1) { const s = pose[o] * x + pose[o + 1] * y + pose[o + 2] * z + pose[o + 3] * w < 0 ? -k : k, r = 1 - k; x = pose[o] * r + x * s; y = pose[o + 1] * r + y * s; z = pose[o + 2] * r + z * s; w = pose[o + 3] * r + w * s; const n = 1 / (Math.hypot(x, y, z, w) || 1); x *= n; y *= n; z *= n; w *= n; }
    pose[o] = x; pose[o + 1] = y; pose[o + 2] = z; pose[o + 3] = w;
  }
  function mix(a, b, w) {
    for (let k = 0; k < 3; k++) a[k] += (b[k] - a[k]) * w;
    for (let o = 3; o < WIDTH; o += 4) put(o, b[o], b[o + 1], b[o + 2], b[o + 3], w);
  }
  api.start(); api.frame('idle', 0); fk(); base.set(Q); stand.set(P);
  return api;
}
export const POSE_SIZE = WIDTH;
