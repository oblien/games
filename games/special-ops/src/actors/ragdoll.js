// ragdoll.js: a body that has let go. A light position-based ragdoll for soldier.js: 23 points (the 17
// joints plus the middle of the head, the face, the toes and the finger tips) held by rigid links for the
// bones, softer braces for the trunk, limits for knees, elbows and the neck; and three more points for the
// dropped gun. Verlet steps at 120 Hz, gravity, friction where it lies, collision with the ground plane and
// with the map's solids (sim/world.js). It settles within about two seconds and is frozen after that.
//
// Exported API
//   RAG_POINTS                           how many points (26: the body's 23 and the gun's 3)
//   RP                                   point names: PELVIS ... FOOT_R (the bone indices of soldier.js), HEADC,
//                                        NOSE, TOE_L, TOE_R, TIP_L, TIP_R, GUN_B, GUN_M, GUN_F
//   createRagdoll() -> rag
//     rag.p                              Float32Array(RAG_POINTS * 3): positions now (world metres)
//     rag.start(pos, vel, o)             pos, vel: Float32Array(RAG_POINTS * 3), the pose and the velocities
//                                        at the moment of death; o: { world (sim world or null), floorY (used
//                                        without a world), gun: true when the gun points are in use,
//                                        radii: { point: metres } this body's own (the trunk in its kit) }
//     rag.step(dt) -> boolean            advances; false once frozen
//     rag.frozen, rag.t                  frozen for good; seconds since start
//
// The links take their lengths from the pose at death, so a crouched or leaning body keeps its own bones.

import { worldNear, worldProbe } from '../sim/world.js';

export const RP = {
  PELVIS: 0, SPINE: 1, CHEST: 2, NECK: 3, HEAD: 4, SH_L: 5, EL_L: 6, WR_L: 7, SH_R: 8, EL_R: 9, WR_R: 10,
  HIP_L: 11, KN_L: 12, AN_L: 13, HIP_R: 14, KN_R: 15, AN_R: 16, HEADC: 17, NOSE: 18, TOE_L: 19, TOE_R: 20,
  TIP_L: 21, TIP_R: 22, GUN_B: 23, GUN_M: 24, GUN_F: 25,
};
export const RAG_POINTS = 26;
const BODY_POINTS = 23;

const H = 1 / 120;                 // seconds per step
const MAX_STEPS = 8;               // per call: a long frame is not caught up beyond this
const ITER = 6;                    // constraint passes per step
const G = 9.81;
const SETTLE_AT = 1.15;            // seconds: from here the air thickens until the body lies still
const FREEZE_AT = 2.3;             // seconds: frozen whatever happens
const REST_SPEED = 0.04;           // metres a second: slower than this everywhere counts as still

// radius, mass (the radii fit soldier.js's build; each body may bring its trunk's own: it lies on its plates or its
// chest rig, not in the ground)
const R = [0.125, 0.135, 0.145, 0.06, 0.05, 0.062, 0.048, 0.04, 0.062, 0.048, 0.04, 0.092, 0.058, 0.055, 0.092, 0.058, 0.055,
  0.1, 0.032, 0.035, 0.035, 0.035, 0.035, 0.03, 0.035, 0.022];
const MASS = [3, 3, 3.2, 1, 1, 1.3, 0.8, 0.5, 1.3, 0.8, 0.5, 2, 1.3, 0.8, 2, 1.3, 0.8, 1.8, 0.3, 0.3, 0.3, 0.3, 0.3, 0.6, 0.8, 0.5];

// [a, b, stiffness]: rigid bones first, then braces that give
const LINKS = [
  [0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 17, 1], [4, 18, 1], [17, 18, 1], [3, 17, 1], [3, 18, 0.8],
  [2, 5, 1], [2, 8, 1], [3, 5, 1], [3, 8, 1], [5, 8, 1], [1, 5, 0.9], [1, 8, 0.9],
  [5, 6, 1], [6, 7, 1], [7, 21, 1], [8, 9, 1], [9, 10, 1], [10, 22, 1], [6, 21, 0.35], [9, 22, 0.35],
  [0, 11, 1], [0, 14, 1], [11, 14, 1], [1, 11, 0.9], [1, 14, 0.9],
  [11, 12, 1], [12, 13, 1], [13, 19, 1], [14, 15, 1], [15, 16, 1], [16, 20, 1], [12, 19, 0.6], [15, 20, 0.6],
  [2, 11, 0.3], [2, 14, 0.3], [5, 11, 0.25], [8, 14, 0.25], [5, 14, 0.2], [8, 11, 0.2], [0, 2, 0.35], [0, 3, 0.3],
  [2, 4, 0.35], [2, 17, 0.3],
  [23, 24, 1], [24, 25, 1], [23, 25, 1],
];
// [a, b, least share of the length at death, most share]: how far a joint may fold or a trunk stretch
const LIMITS = [
  [11, 13, 0.3, 1.0], [14, 16, 0.3, 1.0], [5, 7, 0.3, 1.0], [8, 10, 0.3, 1.0],
  [17, 0, 0.82, 1.06], [17, 2, 0.82, 1.08], [3, 0, 0.85, 1.05], [5, 11, 0.75, 1.12], [8, 14, 0.75, 1.12],
  [7, 17, 0.0, 99], [10, 17, 0.0, 99],
];
// [a, b, least metres, most metres]: the legs do not do the splits, the knees do not pass through each other
const SPANS = [[12, 15, 0.13, 0.52], [13, 16, 0.14, 0.78], [11, 15, 0.12, 9], [14, 12, 0.12, 9]];

export function createRagdoll() {
  const p = new Float32Array(RAG_POINTS * 3);
  const o = new Float32Array(RAG_POINTS * 3);
  const w = new Float32Array(RAG_POINTS);            // inverse masses
  const len = new Float32Array(LINKS.length);
  const lim = new Float32Array(LIMITS.length * 2);
  const rad = Float32Array.from(R);                  // this body's radii
  let world = null;
  let floorY = 0;
  let gunOn = false;
  let acc = 0;
  let still = 0;

  const rag = { p, frozen: true, t: 0, start, step };

  function dist(a, b) {
    return Math.hypot(p[b * 3] - p[a * 3], p[b * 3 + 1] - p[a * 3 + 1], p[b * 3 + 2] - p[a * 3 + 2]);
  }

  function start(pos, vel, opts) {
    p.set(pos);
    world = opts && opts.world ? opts.world : null;
    floorY = opts && Number.isFinite(opts.floorY) ? opts.floorY : 0;
    gunOn = !!(opts && opts.gun);
    rad.set(R);
    if (opts && opts.radii) for (const k of Object.keys(opts.radii)) rad[+k] = opts.radii[k];
    for (let i = 0; i < RAG_POINTS; i++) {
      w[i] = i >= BODY_POINTS && !gunOn ? 0 : 1 / MASS[i];
      for (let k = 0; k < 3; k++) o[i * 3 + k] = p[i * 3 + k] - vel[i * 3 + k] * H;
    }
    for (let i = 0; i < LINKS.length; i++) len[i] = dist(LINKS[i][0], LINKS[i][1]);
    for (let i = 0; i < LIMITS.length; i++) {
      const L = LIMITS[i];
      let d = dist(L[0], L[1]);
      // a limb's reach is counted from its two bones, not from how bent it was
      if (i < 4) d = dist(L[0], L[0] + 1) + dist(L[0] + 1, L[1]);
      // a hand never inside the head
      if (i >= 9) { lim[i * 2] = 0.13; lim[i * 2 + 1] = 99; continue; }
      lim[i * 2] = d * L[2];
      lim[i * 2 + 1] = d * L[3];
    }
    rag.t = 0;
    rag.frozen = false;
    acc = 0;
    still = 0;
    // nothing starts inside the floor or a wall
    collide(1);
  }

  // moves a and b apart or together toward length L, by their inverse masses, with stiffness k
  function satisfy(a, b, L, k) {
    const ax = a * 3;
    const bx = b * 3;
    const dx = p[bx] - p[ax];
    const dy = p[bx + 1] - p[ax + 1];
    const dz = p[bx + 2] - p[ax + 2];
    const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const ws = w[a] + w[b];
    if (d < 1e-7 || ws <= 0) return;
    const f = (d - L) / d / ws * k;
    p[ax] += dx * f * w[a]; p[ax + 1] += dy * f * w[a]; p[ax + 2] += dz * f * w[a];
    p[bx] -= dx * f * w[b]; p[bx + 1] -= dy * f * w[b]; p[bx + 2] -= dz * f * w[b];
  }

  // A knee bends forward of the line from hip to ankle, an elbow backward of the line from shoulder to wrist,
  // "forward" taken from the trunk (the hips' or the shoulders' frame).
  const fwd = [0, 0, 0];
  function trunkForward(lo, hi, l, r) {
    const ux = p[hi * 3] - p[lo * 3];
    const uy = p[hi * 3 + 1] - p[lo * 3 + 1];
    const uz = p[hi * 3 + 2] - p[lo * 3 + 2];
    const sx = p[r * 3] - p[l * 3];
    const sy = p[r * 3 + 1] - p[l * 3 + 1];
    const sz = p[r * 3 + 2] - p[l * 3 + 2];
    // up x side points forward (the body faces -Z with +X to its right)
    fwd[0] = uy * sz - uz * sy;
    fwd[1] = uz * sx - ux * sz;
    fwd[2] = ux * sy - uy * sx;
    const l2 = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
    fwd[0] /= l2; fwd[1] /= l2; fwd[2] /= l2;
  }
  function hinge(a, m, b, sign, k) {
    const ax = p[a * 3], ay = p[a * 3 + 1], az = p[a * 3 + 2];
    let lx = p[b * 3] - ax;
    let ly = p[b * 3 + 1] - ay;
    let lz = p[b * 3 + 2] - az;
    const ll = Math.sqrt(lx * lx + ly * ly + lz * lz);
    if (ll < 1e-5) return;
    lx /= ll; ly /= ll; lz /= ll;
    // forward made square to the limb's line
    const fd = fwd[0] * lx + fwd[1] * ly + fwd[2] * lz;
    let fx = fwd[0] - lx * fd;
    let fy = fwd[1] - ly * fd;
    let fz = fwd[2] - lz * fd;
    const fl = Math.sqrt(fx * fx + fy * fy + fz * fz);
    if (fl < 1e-4) return;
    fx /= fl; fy /= fl; fz /= fl;
    const mx = p[m * 3] - ax;
    const my = p[m * 3 + 1] - ay;
    const mz = p[m * 3 + 2] - az;
    const t = mx * lx + my * ly + mz * lz;
    const s = ((mx - lx * t) * fx + (my - ly * t) * fy + (mz - lz * t) * fz) * sign;
    const want = 0.012;
    if (s >= want) return;
    const push = (want - s) * k * sign;
    p[m * 3] += fx * push; p[m * 3 + 1] += fy * push; p[m * 3 + 2] += fz * push;
  }

  // the floor, then every solid near the point: out the shortest way, up onto a top when that is shorter
  function collide(fr) {
    for (let i = 0; i < RAG_POINTS; i++) {
      if (w[i] === 0) continue;
      const i3 = i * 3;
      const r = rad[i];
      let x = p[i3];
      let y = p[i3 + 1];
      let z = p[i3 + 2];
      let hitUp = false;
      let hitSide = false;
      const fy = (world ? world.floorY : floorY) + r;
      if (y < fy) { y = fy; hitUp = true; }
      if (world) {
        const n = worldNear(world, x - r, z - r, x + r, z + r);
        const cand = world.cand;
        const sd = world.sd;
        for (let k = 0; k < n; k++) {
          const s = cand[k];
          const y0 = sd[s * 8 + 4];
          if (y + r <= y0) continue;
          const d = worldProbe(world, s, x, z);
          if (d >= r) continue;
          const top = world.q[1];
          if (y - r >= top) continue;
          const up = top + r - y;
          const out = r - d;
          if (up <= out + 0.02) {
            y += up;
            hitUp = true;
          } else {
            x += world.q[2] * out;
            z += world.q[3] * out;
            hitSide = true;
          }
        }
      }
      p[i3] = x;
      p[i3 + 1] = y;
      p[i3 + 2] = z;
      if (fr > 0 && (hitUp || hitSide)) {
        // friction: what touches loses most of its sliding
        const mu = hitUp ? 0.55 * fr : 0.25 * fr;
        o[i3] += (x - o[i3]) * mu;
        o[i3 + 2] += (z - o[i3 + 2]) * mu;
        if (hitSide) o[i3 + 1] += (y - o[i3 + 1]) * mu * 0.5;
        // no bounce off the ground
        if (hitUp && o[i3 + 1] < y) o[i3 + 1] += (y - o[i3 + 1]) * 0.7;
      }
    }
  }

  function substep() {
    rag.t += H;
    const air = rag.t < SETTLE_AT ? 0.999 : Math.max(0.86, 0.999 - (rag.t - SETTLE_AT) * 0.16);
    let fastest = 0;
    for (let i = 0; i < RAG_POINTS; i++) {
      if (w[i] === 0) continue;
      const i3 = i * 3;
      for (let k = 0; k < 3; k++) {
        const v = (p[i3 + k] - o[i3 + k]) * air;
        o[i3 + k] = p[i3 + k];
        p[i3 + k] += v + (k === 1 ? -G * H * H : 0);
        const sp = v < 0 ? -v : v;
        if (sp > fastest) fastest = sp;
      }
    }
    for (let it = 0; it < ITER; it++) {
      for (let i = 0; i < LINKS.length; i++) {
        const L = LINKS[i];
        if (L[0] >= BODY_POINTS && !gunOn) continue;
        satisfy(L[0], L[1], len[i], L[2]);
      }
      for (let i = 0; i < LIMITS.length; i++) {
        const L = LIMITS[i];
        const d = dist(L[0], L[1]);
        const lo = lim[i * 2];
        const hi = lim[i * 2 + 1];
        if (d < lo) satisfy(L[0], L[1], lo, 1);
        else if (d > hi) satisfy(L[0], L[1], hi, 0.6);
      }
      for (let i = 0; i < SPANS.length; i++) {
        const L = SPANS[i];
        const d = dist(L[0], L[1]);
        if (d < L[2]) satisfy(L[0], L[1], L[2], 0.8);
        else if (d > L[3]) satisfy(L[0], L[1], L[3], 0.5);
      }
      trunkForward(RP.PELVIS, RP.SPINE, RP.HIP_L, RP.HIP_R);
      hinge(RP.HIP_L, RP.KN_L, RP.AN_L, 1, 0.8);
      hinge(RP.HIP_R, RP.KN_R, RP.AN_R, 1, 0.8);
      trunkForward(RP.CHEST, RP.NECK, RP.SH_L, RP.SH_R);
      hinge(RP.SH_L, RP.EL_L, RP.WR_L, -1, 0.6);
      hinge(RP.SH_R, RP.EL_R, RP.WR_R, -1, 0.6);
      collide(it === ITER - 1 ? 1 : 0);
    }
    return fastest / H;
  }

  function step(dt) {
    if (rag.frozen) return false;
    acc += Math.min(dt, MAX_STEPS * H);
    while (acc >= H) {
      acc -= H;
      const speed = substep();
      still = speed < REST_SPEED ? still + H : 0;
      if (rag.t >= FREEZE_AT || (rag.t > 0.9 && still > 0.25)) {
        rag.frozen = true;
        return false;
      }
    }
    return true;
  }

  return rag;
}
