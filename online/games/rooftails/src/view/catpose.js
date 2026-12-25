// How cats move: pure functions from a small state to a list of [part, matrix]. No three.js, so tests can run every pose in Node.
// Matrices are 12 numbers: three columns of a 3x3 and the position. Everything faces -z, limbs and tail pieces hang down along -y.
import { smooth } from '../core/math.js';

const pool = [];
let used = 0;
/** Call once per picture. Matrices of the last picture are reused. */
export const recycle = () => (used = 0);
const take = () => pool[used++] ?? (pool[used - 1] = new Float64Array(12));

/** Child of p: move, then yaw, pitch, roll, then scale */
export function node(p, x, y, z, yaw = 0, pitch = 0, roll = 0, sx = 1, sy = sx, sz = sx) {
  const cy = Math.cos(yaw), wy = Math.sin(yaw), cx = Math.cos(pitch), wx = Math.sin(pitch), cz = Math.cos(roll), wz = Math.sin(roll);
  return join(p, (cy * cz + wy * wx * wz) * sx, cx * wz * sx, (cy * wx * wz - wy * cz) * sx, (wy * wx * cz - cy * wz) * sy, cx * cz * sy, (wy * wz + cy * wx * cz) * sy, wy * cx * sz, -wx * sz, cy * cx * sz, x, y, z);
}
function join(p, a, b, c, d, e, f, g, h, i, x, y, z) {
  const m = take();
  for (let r = 0; r < 3; r++) {
    const u = p[r], v = p[r + 3], w = p[r + 6];
    m[r] = u * a + v * b + w * c;
    m[r + 3] = u * d + v * e + w * f;
    m[r + 6] = u * g + v * h + w * i;
    m[r + 9] = u * x + v * y + w * z + p[r + 9];
  }
  return m;
}
export const root = (x, y, z, yaw, scale = 1) => node([1, 0, 0, 0, 1, 0, 0, 0, 1, x, y, z], 0, 0, 0, yaw, 0, 0, scale);
/** Point in the space of m to the world */
export const point = (m, x, y, z) => [m[0] * x + m[3] * y + m[6] * z + m[9], m[1] * x + m[4] * y + m[7] * z + m[10], m[2] * x + m[5] * y + m[8] * z + m[11]];

/** Bone from a to b: the part hangs along -y, its front stays near -z. */
function bone(p, ax, ay, az, bx, by, bz, scale = 1) {
  let yx = ax - bx, yy = ay - by, yz = az - bz, l = Math.hypot(yx, yy, yz) || 1;
  yx /= l;
  yy /= l;
  yz /= l;
  // x = y cross back
  let xx = yy, xy = -yx, xz = 0;
  if (Math.abs(yy) < 0.2) [xx, xy, xz] = [1 - yx * yx, -yx * yy, -yx * yz];
  l = Math.hypot(xx, xy, xz) || 1;
  xx = (xx / l) * (yy < -0.2 ? -1 : 1);
  xy = (xy / l) * (yy < -0.2 ? -1 : 1);
  xz = (xz / l) * (yy < -0.2 ? -1 : 1);
  const zx = xy * yz - xz * yy, zy = xz * yx - xx * yz, zz = xx * yy - xy * yx, s = scale;
  return join(p, xx * s, xy * s, xz * s, yx * s, yy * s, yz * s, zx * s, zy * s, zz * s, ax, ay, az);
}
/** Two bones to a target. (hx, hy, hz) = where the knee wants to go. Returns the matrices of both parts and the reached end. */
function limb(p, j, t, a, b, hint, scale = 1) {
  let dx = t[0] - j[0], dy = t[1] - j[1], dz = t[2] - j[2], l = Math.hypot(dx, dy, dz) || 1e-4;
  const reach = Math.min(a + b - 0.004, Math.max(Math.abs(a - b) + 0.02, l));
  dx /= l;
  dy /= l;
  dz /= l;
  const along = (a * a + reach * reach - b * b) / (2 * reach), away = Math.sqrt(Math.max(0, a * a - along * along)), dot = hint[0] * dx + hint[1] * dy + hint[2] * dz;
  let hx = hint[0] - dot * dx, hy = hint[1] - dot * dy, hz = hint[2] - dot * dz;
  l = Math.hypot(hx, hy, hz) || 1;
  hx /= l;
  hy /= l;
  hz /= l;
  const kx = j[0] + dx * along + hx * away, ky = j[1] + dy * along + hy * away, kz = j[2] + dz * along + hz * away;
  return [bone(p, j[0], j[1], j[2], kx, ky, kz, scale), bone(p, kx, ky, kz, j[0] + dx * reach, j[1] + dy * reach, j[2] + dz * reach, scale)];
}
const frac = (x) => x - Math.floor(x);
/** Position of a paw in its step: back and forth along z, and lifted while it swings */
export function footfall(phase, duty, stride, lift) {
  const p = frac(phase);
  if (p < duty) return [-stride / 2 + (stride * p) / duty, 0];
  const u = (p - duty) / (1 - duty);
  return [stride / 2 - stride * smooth(u), lift * Math.sin(u * Math.PI)];
}

/** @returns the memory of one cat between pictures */
export const createGait = (seed = 0) => ({ seed, phase: 0, speed: 0, turn: 0, yaw: null, pose: '', since: 0, was: '', x: 0, y: 0, z: 0, vy: 0, land: -9, shot: -9, blow: -9, hurt: -9, stomp: -9, sway: new Float64Array(8), lift: new Float64Array(8), lean: 0 });
const PATROL_STRIDE = { walk: 0.62, run: 1.05 }, CAT_STRIDE = { walk: 0.52, run: 1.2 };
/** Follow an actor: speed from real movement, so the paws never slide. dt = 0 leaves everything as it is. */
export function advance(g, a, clock, dt) {
  if (g.yaw === null) Object.assign(g, { yaw: a.yaw, x: a.x, y: a.y, z: a.z, pose: a.pose, since: clock - 9 });
  if (a.pose !== g.pose) {
    if ((g.pose === 'fall' || g.pose === 'jump' || g.pose === 'glide') && !['fall', 'jump', 'glide'].includes(a.pose)) g.land = clock;
    Object.assign(g, { was: g.pose, pose: a.pose, since: clock });
  }
  if (dt <= 0) return g;
  const k = (rate) => 1 - Math.exp(-rate * dt), far = Math.hypot(a.x - g.x, a.z - g.z), moved = far > 3 ? 0 : far / dt, d = Math.atan2(Math.sin(a.yaw - g.yaw), Math.cos(a.yaw - g.yaw)) / dt;
  g.speed += (Math.min(9, a.speed > 0 ? a.speed : moved) - g.speed) * k(14);
  g.vy += ((Math.abs(a.y - g.y) > 2 ? 0 : (a.y - g.y) / dt) - g.vy) * k(18);
  g.turn += (Math.max(-9, Math.min(9, d)) - g.turn) * k(9);
  g.lean += (Math.min(1, g.speed / 6) - g.lean) * k(7);
  const run = g.speed > (a.form === 'patrol' ? 5 : 4.6), stride = (a.form === 'patrol' ? PATROL_STRIDE : CAT_STRIDE)[run ? 'run' : 'walk'];
  if (g.speed > 0.15) g.phase = (g.phase + (g.speed / stride) * dt) % 4096;
  g.sway[0] += (-g.turn * 0.11 - g.sway[0]) * k(9);
  g.lift[0] += (Math.max(-0.5, Math.min(0.5, -g.vy * 0.09)) - g.lift[0]) * k(9);
  for (let i = 1; i < 8; i++) {
    g.sway[i] += (g.sway[i - 1] - g.sway[i]) * k(17 - i);
    g.lift[i] += (g.lift[i - 1] - g.lift[i]) * k(17 - i);
  }
  [g.yaw, g.x, g.y, g.z] = [a.yaw, a.x, a.y, a.z];
  return g;
}
const landing = (g, t) => {
  const u = t - g.land;
  return u < 0 || u > 0.34 ? 1 : 1 - 0.2 * Math.sin((u / 0.34) * Math.PI) * (1 - u * 1.4);
};
const blink = (t, seed) => {
  const p = frac(t * 0.27 + seed * 0.37), q = (c, w) => Math.max(0, 1 - Math.abs(p - c) / w);
  return 1 - 0.93 * Math.min(1, Math.max(q(0.5, 0.022), seed % 3 === 1 ? q(0.56, 0.02) : 0) * 1.6);
};

/** Head with ears, eyes and lids. mood: { ears 0 up .. 1 flat, eyes 0 closed .. 1 open, wide, wink } */
function face(out, h, name, t, seed, { ears = 0, eyes = 1, wide = 0, wink = 0, twitch = 1, tall = 1 } = {}) {
  out(name, h);
  const flick = twitch * Math.max(0, Math.sin(t * 0.8 + seed * 2.1) - 0.93) * 6 * Math.sin(t * 34);
  for (const s of [-1, 1]) {
    out('ear', node(h, s * (0.071 + ears * 0.014), 0.074 - ears * 0.012, 0.012 + ears * 0.012, s * (-0.32 - ears * 0.9), -0.1 + ears * 0.85, s * (-0.27 - ears * 0.62) + (s > 0 ? flick : 0) * 0.16, 1, tall * (1 - ears * 0.12), 1));
    const open = s > 0 ? eyes * (1 - wink) : eyes, big = 1 + wide * 0.22;
    if (open > 0.24) out('eye', node(h, s * 0.0535, 0.021, -0.0985, s * -0.34, 0.05, 0, big, big * open, big));
    else out('lid', node(h, s * 0.0535, 0.017, -0.1005, s * -0.34, 0.05, 0, 1.12));
  }
}
function tail(out, p, x, y, z, t, g, { up = 1, wave = 1, scale = 1, side = 0, fluff = 1, name = 'tail', count = 8 } = {}) {
  // The first piece points back and a little up, the others curl upwards.
  let m = node(p, x, y, z, side, -1.36 - up * 0.34, 0, scale);
  for (let i = 0; i < count; i++) {
    const u = i / (count - 1), swing = Math.sin(t * (1.9 + wave * 0.5) - i * 0.62 + g.seed) * 0.1 * wave * (0.35 + u), curl = up * (i === 0 ? 0 : 0.44 - 0.5 * u) - (i > 0 ? g.lift[i % 8] * 0.5 : 0);
    const q = node(m, 0, 0, 0, 0, -curl, swing + g.sway[i % 8] * 0.42 - side * 0.12, fluff);
    out(name + i, q);
    m = node(q, 0, -0.082, 0, 0, 0, 0, 1 / fluff);
  }
}

/**
 * Cat on four legs. o = { x, y, z, yaw, pitch (look), look (yaw of the head), t, wings, clock }
 * @param {(part:string, m:Float64Array)=>void} out
 */
export function poseCat(out, g, o) {
  const { t, pose } = o, since = t - g.since, seed = g.seed, land = landing(g, t), run = g.speed > 4.6, moving = Math.min(1, g.speed / 1.2), breathe = Math.sin(t * 2.1 + seed) * 0.004;
  let height = 0.262, pitch = 0, roll = 0, shake = 0, headUp = 0, headPitch = Math.max(-0.5, Math.min(0.5, (o.pitch ?? 0) * 0.6)), headYaw = o.look ?? 0, headRoll = 0, up = 0.7, wave = 1, wings = 0, flap = 0, rest = null;
  const mood = { ears: 0, eyes: o.eyes ?? blink(t, seed), wide: 0, wink: o.wink ?? 0 };
  const gait = run ? { off: [0.5, 0.6, 0, 0.1], duty: 0.36, stride: 0.3, lift: 0.085 } : { off: [0.25, 0.75, 0, 0.5], duty: 0.6, stride: 0.05 + 0.19 * Math.min(1, g.speed / 3.9), lift: 0.055 };
  // Front left, front right, back left, back right: joint and target in body space (height 0 = sole on the ground)
  const joints = [[-0.066, -0.035, -0.165], [0.066, -0.035, -0.165], [-0.072, -0.02, 0.165], [0.072, -0.02, 0.165]], feet = joints.map(([x, , z], i) => {
    const [dz, dy] = moving > 0.12 ? footfall(g.phase + gait.off[i], gait.duty, gait.stride * moving, gait.lift * moving) : [0, 0];
    return [x * 1.05, dy, z + dz + (i > 1 ? 0.02 : -0.01)];
  });
  if (moving > 0.12) {
    const w = g.phase * Math.PI * 2;
    if (run) {
      pitch = Math.sin(w + 0.6) * 0.17;
      height += Math.sin(w * 1 - 0.7) * 0.03 + 0.01;
      up = 0.15;
      wave = 2;
      headPitch -= pitch * 0.7;
    } else {
      roll = Math.sin(w) * 0.035;
      height += Math.abs(Math.sin(w)) * 0.012 - 0.005;
      headUp = Math.sin(w * 2) * 0.006;
      up = 1;
    }
  }
  const air = pose === 'jump' || pose === 'fall' || pose === 'glide';
  if (air || o.fly) {
    const f = o.fly ? 0.5 : pose === 'jump' ? 1 : pose === 'fall' ? -0.7 : 0.05, spread = pose === 'glide' || o.fly ? 1 : 0;
    pitch = f * 0.36;
    rest = [[-0.07 - spread * 0.1, 0.05 + spread * 0.02, -0.29], [0.07 + spread * 0.1, 0.05 + spread * 0.02, -0.29], [-0.075 - spread * 0.09, 0.06, 0.31], [0.075 + spread * 0.09, 0.06, 0.31]].map((p, i) => [p[0], p[1] + Math.sin(t * 9 + i * 1.7) * 0.014 + (pose === 'fall' ? -0.05 : 0), p[2] * (pose === 'fall' ? 0.78 : 1)]);
    up = pose === 'jump' ? -0.2 : 1.2;
    wave = 2.4;
    mood.wide = pose === 'fall' ? 1 : 0.4;
    mood.ears = pose === 'fall' ? 0.35 : 0;
    if (pose === 'glide' || o.fly) {
      wings = 1;
      flap = o.fly ? Math.sin(t * 7.5 + seed) * 0.62 + 0.16 : 0.24 + Math.sin(t * 24) * 0.1;
    }
  } else if (pose === 'sit' || (pose === 'idle' && since > 5 && moving < 0.12)) {
    const u = pose === 'sit' ? smooth(since / 0.3) : smooth((since - 5) / 0.45);
    pitch = 0.62 * u;
    height -= 0.02 * u;
    feet[0] = [-0.045, 0, -0.165 + 0.06 * u];
    feet[1] = [0.045, 0, -0.165 + 0.06 * u];
    feet[2] = [-0.1, 0, 0.18 - 0.09 * u];
    feet[3] = [0.1, 0, 0.18 - 0.09 * u];
    height -= 0.045 * u;
    headPitch -= 0.55 * u;
    up = 0.7 - 1.1 * u;
    headYaw += Math.sin(t * 0.55 + seed) * 0.42 * u;
    headRoll = Math.sin(t * 0.37 + seed) * 0.1 * u;
  } else if (pose === 'sneak') {
    height -= 0.075;
    up = -0.3;
    mood.ears = 0.25;
    headUp = -0.03;
  } else if (pose === 'idle' && moving < 0.12) {
    headYaw += Math.sin(t * 0.7 + seed * 2) * 0.24;
    headUp = breathe;
  }
  const wet = o.wet || pose === 'soaked';
  if (wet) {
    shake = Math.sin(t * 47) * 0.05;
    mood.ears = 0.9;
    up = -1;
    wave = 0.2;
    headUp -= 0.035;
    height -= 0.03;
    if (pose === 'soaked') mood.eyes = frac(t * 0.9) < 0.72 ? Math.min(mood.eyes, 0.62) : 0;
  }
  if (pose === 'gag') {
    const u = Math.sin(Math.min(1, since / 0.55) * Math.PI * 3);
    headPitch = -0.35 + u * 0.45;
    pitch += u * 0.08;
    headUp -= 0.02;
    mood.eyes = 0;
    mood.ears = 0.6;
  } else if (pose === 'flinch') {
    const u = Math.exp(-since * 6);
    mood.ears = 1;
    mood.wide = 1;
    height += 0.06 * u * Math.sin(Math.min(1, since * 6) * Math.PI);
    pitch += 0.28 * u;
    up = 1.5;
  } else if (pose === 'laugh') {
    pitch += 0.28 + Math.sin(t * 19) * 0.05;
    headPitch = 0.42 + Math.sin(t * 19 + 1) * 0.1;
    mood.eyes = 0;
    wave = 3;
  }
  if (o.happy) {
    height += Math.abs(Math.sin(t * 6 + seed)) * 0.07;
    mood.eyes = frac(t * 0.5 + seed * 0.3) < 0.55 ? 0 : 1;
    up = 1.4;
    wave = 3;
  }
  const base = root(o.x, o.y + (o.lift ?? 0), o.z, o.yaw, o.scale ?? 1), squash = land * (o.squash ?? 1), body = node(base, shake * 0.12, height * squash + breathe, 0, shake * 0.5, pitch, roll + shake - g.turn * 0.028 * g.lean, 1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
  if (o.sheet) {
    out('sheet', node(body, 0, 0.13, -0.05, 0, -pitch * 0.5, 0, 1.12 + Math.sin(t * 3 + seed) * 0.02));
    face((name, m) => name !== 'head' && out(name, m), node(body, 0, 0.145, -0.1, headYaw, headPitch * 0.5, 0, 1.18), 'head', t, seed, mood);
  } else {
    const hump = run && moving > 0.12 ? Math.sin(g.phase * Math.PI * 2 + 0.6) * 0.16 : 0;
    out('chest', node(body, 0, 0.004, -0.1, 0, -hump, 0, 1, 1 + breathe * 3, 1));
    out('hips', node(body, 0, hump * 0.09, 0.105, g.sway[0] * 0.2, hump, 0));
    // Back into body space: soles stay on the ground while the body pitches
    const cp = Math.cos(pitch), sp = Math.sin(pitch), h = height * squash;
    for (let i = 0; i < 4; i++) {
      const f = rest ? [rest[i][0], rest[i][1] - 0.2, rest[i][2]] : (([x, y, z]) => {
        const ry = (y - h) / squash;
        return [x, cp * ry + sp * z, -sp * ry + cp * z];
      })(feet[i]);
      const front = i < 2, [a, b] = limb(body, joints[i], [f[0], f[1] + 0.016, f[2]], 0.125, 0.137, front ? [0, 0.1, 1] : [0, 0.2, -1]);
      out(front ? 'arm' : 'thigh', a);
      out('shin', b);
    }
    const head = node(body, 0, 0.148 + headUp, -0.262, headYaw - g.turn * 0.035, headPitch - pitch * 0.55, headRoll + shake * 1.6);
    face(out, head, 'head', t, seed, mood);
    if (o.collar) out('collar' + o.collar, node(body, 0, 0.078 + headUp * 0.5, -0.215, 0, -0.62 - pitch * 0.3, 0));
    tail(out, body, 0, 0.055, 0.262, t, g, { up: up + pitch * 0.4, wave, fluff: mood.wide > 0.8 ? 1.32 : 1 });
  }
  if (wings) for (const s of [1, -1]) {
    const w = node(body, s * 0.07, 0.092, -0.09, 0, 0, s > 0 ? flap : Math.PI - flap, 1.12);
    out('wing' + (o.wings ?? 0), w);
    out('tip' + (o.wings ?? 0), node(w, 0.245, 0, 0, -0.12, 0, s * Math.sin(t * (o.fly ? 7.5 : 24) + seed - 0.9) * 0.42));
  }
  return body;
}

/**
 * Patrol cat: upright, raincoat, rubber boots, tank on the back, blaster in both paws. Returns { body, gun } matrices.
 * o = { x, y, z, yaw, pitch, t, tank 0..1, blaster, market, aiming 0..1 }
 */
export function posePatrol(out, g, o) {
  const { t, pose } = o, since = t - g.since, seed = g.seed, land = landing(g, t), run = g.speed > 5, moving = Math.min(1, g.speed / 1.4), w = g.phase * Math.PI * 2, breathe = Math.sin(t * 2 + seed) * 0.004;
  let lean = -0.05 - 0.17 * g.lean, roll = 0, bob = 0, shake = 0, crouch = 0, gunPitch = -0.28, gunBack = 0, gunUp = -0.05, headPitch = Math.max(-0.6, Math.min(0.6, (o.pitch ?? 0) * 0.75)), headYaw = 0, headRoll = 0, up = 0.42, wave = 1, left = null, right = null, fat = 1;
  const mood = { ears: 0, eyes: o.eyes ?? blink(t, seed), wide: 0, wink: 0, tall: 1.12 };
  const aim = Math.max(pose === 'aim' ? smooth(since / 0.12) : 0, o.aiming ?? 0, t - g.shot < 0.7 ? 1 - smooth((t - g.shot - 0.35) / 0.35) : 0), stride = run ? 0.3 : 0.07 + 0.19 * Math.min(1, g.speed / 4.1);
  const boots = [-1, 1].map((s, i) => {
    const [dz, dy] = moving > 0.1 ? footfall(g.phase + i * 0.5, run ? 0.42 : 0.56, stride * moving, (run ? 0.11 : 0.06) * moving) : [0, 0];
    return { x: s * 0.064, y: dy, z: dz, pitch: dy > 0 ? -dy * 3.4 : 0, yaw: s * -0.14 };
  });
  if (moving > 0.1) {
    bob = Math.abs(Math.cos(w)) * (run ? 0.034 : 0.018) * moving;
    roll = Math.sin(w) * 0.07 * moving;
    headRoll = -roll * 0.8;
  } else headYaw = (1 - aim) * Math.sin(t * 0.6 + seed) * 0.26;
  gunPitch = gunPitch * (1 - aim) + (o.pitch ?? 0) * aim * 0.92;
  gunUp = gunUp * (1 - aim) + 0.005 * aim;
  lean -= 0.05 * aim;
  const kick = t - g.shot;
  if (kick >= 0 && kick < 0.35) {
    const k = Math.exp(-kick * 15);
    gunBack += 0.055 * k;
    gunPitch += 0.24 * k;
    lean += 0.06 * k;
  }
  // Backfire: the nozzle swells up, then the water comes back.
  const blow = t - g.blow;
  if (blow >= 0 && blow < 0.8) {
    fat = blow < 0.12 ? 1 + 0.75 * smooth(blow / 0.12) : 1 + 0.75 * Math.exp(-(blow - 0.12) * 13) * Math.cos((blow - 0.12) * 38);
    if (blow > 0.1) {
      const k = Math.exp(-(blow - 0.1) * 5);
      mood.ears = Math.max(mood.ears, Math.min(1, k * 1.6));
      mood.eyes = blow < 0.42 ? 0 : 1;
      headPitch += 0.42 * k;
      lean += 0.2 * k;
      shake += Math.sin(t * 60) * 0.05 * k;
    }
  }
  if (pose === 'jump' || pose === 'fall' || pose === 'glide') {
    const f = pose === 'jump';
    boots[0] = { ...boots[0], y: 0.05, z: f ? -0.09 : -0.05, pitch: f ? 0.2 : 0.5 };
    boots[1] = { ...boots[1], y: 0.0, z: f ? 0.1 : 0.05, pitch: f ? -0.7 : 0.3 };
    lean += f ? -0.12 : 0.1;
    mood.wide = f ? 0.3 : 0.9;
    up = f ? -0.1 : 1.4;
  } else if (pose === 'reload') {
    const pump = Math.sin(since * 21);
    gunPitch = -0.62;
    gunUp = -0.03 + pump * 0.008;
    left = [0.035, 0.03 + pump * 0.022, -0.1];
    headPitch = -0.42;
    crouch = 0.012 + Math.abs(pump) * 0.01;
    mood.eyes = Math.min(mood.eyes, 0.75);
  } else if (pose === 'stomp' || t - g.stomp < 0.45) {
    // The boot comes down exactly when the ring starts.
    const to = g.stomp > -9 ? t - g.stomp : since - 0.3, raise = to < 0 ? smooth(1 + to / 0.5) : 1 - smooth(to / 0.07), slam = to > 0 ? Math.exp(-to * 8) : 0;
    boots[1] = { x: 0.075, y: 0.2 * raise, z: -0.1 * raise - 0.02, pitch: 0.55 * raise, yaw: -0.14 };
    lean += 0.16 * raise - 0.2 * slam;
    roll += 0.17 * raise;
    crouch = 0.06 * slam;
    gunPitch = 0.45 * raise - 0.3;
    mood.eyes = 1;
    mood.ears = 0.35 * raise;
    up = 1.3;
  } else if (pose === 'swat') {
    const u = Math.min(1, since / 0.3), s = Math.sin(u * Math.PI);
    right = [0.17 - 0.3 * u, 0.36 + 0.12 * Math.sin(u * 5), -0.12 - 0.17 * s];
    lean -= 0.22 * s;
    headYaw = 0.35 - 0.7 * u;
  } else if (pose === 'soaked') {
    shake = Math.sin(t * 50) * 0.055;
    lean = -0.18 + Math.sin(t * 2.2) * 0.03;
    crouch = 0.05;
    headPitch = -0.34;
    gunPitch = -1.15;
    gunUp = -0.08;
    mood.ears = 0.95;
    mood.eyes = frac(t * 0.8) < 0.7 ? 0.55 : 0;
    up = -1.1;
    wave = 0.1;
  } else if (pose === 'gag') {
    const u = Math.sin(Math.min(1, since / 0.6) * Math.PI * 4);
    headPitch = -0.3 + u * 0.4;
    left = [-0.02, 0.45, -0.18];
    mood.eyes = 0;
    mood.ears = 0.8;
    lean -= 0.12;
  } else if (pose === 'flinch') {
    const k = Math.exp(-since * 5);
    lean += 0.32 * k;
    headPitch += 0.3 * k;
    mood.ears = 1;
    mood.wide = 1;
    mood.eyes = since < 0.18 ? 0 : 1;
  } else if (pose === 'laugh') {
    lean = 0.16 + Math.sin(t * 18) * 0.04;
    headPitch = 0.45;
    mood.eyes = 0;
    wave = 3;
    left = [-0.09, 0.27, -0.13];
  } else if (pose === 'sit') crouch = 0.09;
  else if (pose === 'sneak') {
    crouch = 0.045;
    lean -= 0.16;
  }
  if (o.wet && pose !== 'soaked') {
    shake += Math.sin(t * 44) * 0.018;
    mood.ears = Math.max(mood.ears, 0.7);
    up = -0.6;
  }
  if (o.happy) {
    bob += Math.abs(Math.sin(t * 6 + seed)) * 0.07;
    mood.eyes = frac(t * 0.5 + seed * 0.3) < 0.55 ? 0 : 1;
    left = [-0.13, 0.56 + Math.sin(t * 12) * 0.03, -0.05];
    up = 1.3;
  }
  const base = root(o.x, o.y + (o.lift ?? 0), o.z, o.yaw, o.scale ?? 1), squash = land;
  for (const b of boots) out('boot', node(base, b.x, 0.147 + b.y * (o.happy ? 0.5 : 1) + (o.happy ? bob * 0.8 : 0), b.z, b.yaw, b.pitch, 0));
  const body = node(base, 0, (0.138 - crouch + bob) * (0.6 + 0.4 * squash), 0, shake * 0.6, lean, roll + shake - g.turn * 0.022 * g.lean, 1 / Math.sqrt(squash), squash * (1 + breathe), 1 / Math.sqrt(squash));
  out('coat', node(body, 0, 0, 0, 0, -lean * 0.35, -roll * 0.5));
  tail(out, body, 0.03, 0.045, 0.125, t, g, { up, wave, scale: 0.92, side: 0.62 });
  // Tank: glass, water at the real level, caps and straps
  const back = node(body, 0, 0.178, 0.172, 0, 0.03, 0);
  out(o.market ? 'tank0' : 'tank1', back);
  const level = Math.max(0.03, Math.min(1, o.tank ?? 1));
  out('water', node(back, 0, -0.076, 0, 0, 0, Math.max(-0.16, Math.min(0.16, g.turn * 0.03 + Math.sin(w) * 0.05 * moving)), 1, 0.155 * level, 1));
  out('glass', back);
  // Blaster in front of the right shoulder. The left paw holds the barrel or does something else.
  const arms = node(body, 0, 0.27, 0, 0, gunPitch - lean, 0), gun = node(arms, 0.052, -0.03 + gunUp, -0.158 + gunBack, 0.02, 0, -0.04, fat, fat, 1 + (fat - 1) * 0.35);
  out('gun' + (o.market ? '0' : '1') + (o.blaster ?? 0), gun);
  const inBody = (m, x, y, z) => {
    // Point of the gun in the space of the body (rigid part only, that is enough for paws)
    const p = point(m, x, y, z), dx = p[0] - body[9], dy = p[1] - body[10], dz = p[2] - body[11], s2 = (i) => body[i] ** 2 + body[i + 1] ** 2 + body[i + 2] ** 2;
    return [0, 3, 6].map((i) => (dx * body[i] + dy * body[i + 1] + dz * body[i + 2]) / s2(i));
  };
  const hands = [left ?? inBody(gun, -0.022, 0.012, -0.092), right ?? inBody(gun, 0.004, -0.018, 0.02)];
  [-1, 1].forEach((s, i) => {
    const [a, b] = limb(body, [s * 0.104, 0.262, -0.012], hands[i], 0.1, 0.112, [s * 0.9, -0.7, 0.3]);
    out('sleeve', a);
    out('cuff', b);
  });
  const head = node(body, 0, 0.425, -0.022, headYaw - g.turn * 0.03, headPitch - lean * 0.8, headRoll + shake * 1.7);
  face(out, head, 'hooded', t, seed, mood);
  if (o.collar) out('collar' + o.collar, node(body, 0, 0.312, -0.004, 0, -0.16, 0, 1.2));
  return { body, gun, head };
}

/** Paws and tail below a piece of furniture that walks. All the same for everybody: they say "alive", never who. */
export function posePaws(out, o) {
  const { k, amount, step } = o, small = k.cls === 'tiny' ? 0.72 : k.cls === 'huge' ? 1.45 : k.cls === 'large' ? 1.2 : 1, s = small * (0.4 + 0.6 * amount), base = root(o.x, o.y, o.z, o.yaw), inset = k.round ? 0.62 : 0.8, hx = Math.max(0.055 * small, (k.w / 2) * inset - 0.02), hz = Math.max(0.055 * small, (k.d / 2) * inset - 0.02), quick = o.act === 'run' ? 1.5 : 1;
  [[-1, -1, 0], [1, 1, 0], [1, -1, 0.5], [-1, 1, 0.5]].forEach(([sx, sz, off]) => {
    const [dz, dy] = o.act === 'air' ? [sz * 0.05, 0.02 + Math.sin(o.t * 22 + off * 6) * 0.02] : footfall(step / 2 + off, 0.5, 0.1 * small * quick * amount, 0.055 * small * amount);
    out('sock', node(base, sx * hx, 0.052 * small + dy - (1 - amount) * 0.02, sz * hz + dz, 0, dy * -4, 0, s));
  });
  const g = { seed: o.id, sway: ZERO, lift: ZERO };
  tail(out, base, 0, Math.min(k.h * 0.3, 0.2) + 0.05, (k.round ? k.w : k.d) / 2 - 0.01, o.t, g, { up: 1.1, wave: 2.2, scale: s, name: 'stub', count: 6 });
}
const ZERO = new Float64Array(8);
