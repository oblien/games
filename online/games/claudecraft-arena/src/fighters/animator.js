// Turns "where is the body, what is it doing" into a pose. No three.js, no DOM.
//
// Readable port of the animator of the captured original (characters-BtbWIVTV.js, class li). It gives us for free what makes the
// original feel solid: movement blended from walk, run, sprint and strafes by real speed and direction, feet that stay where they
// stand, an upper body that strikes while the legs keep running, transitions without pops (the difference between old and new pose
// decays like a spring), leaning into turns, flinching, looking at the target, and a left hand that stays on the axe shaft.
//
//   const body = new Animator('orc-warrior', clips, rig);
//   body.play('attack_1', { hitIn: 0.1 });              the blow of the clip lands in 0.1 s
//   body.update(dt, { x, y, z, yaw, grounded, dead, stunned, stealth, window, fly }, lookAt);
//   body.pose.wp / .wq                                   every bone in model space
import { feetAt, POSE_SIZE, samplePose, trackAt } from './clips.js';
import { addRotated, below, clamp, clamp01, ease, eulerQuat, mul, mulInverse, nlerp, RAD, reach, setWorld, smooth, solve, toVector, turnWorld, wrap, yawOf, yawQuat } from './rig.js';

const { abs, atan2, cos, exp, floor, hypot, max, min, sin, sqrt } = Math;
const LN2 = Math.LN2, SIDES = ['l', 'r'];
/** Spine and head share of leaning (l) and flinching (h). */
const BEND = [['spine_01', 0.2, 0.35], ['spine_02', 0.15, 0.4], ['spine_03', 0.1, 0.45], ['head', -0.35, -0.7]];
/** bone, share of looking sideways, share of looking up and down, share of facing back while the hips turn */
const LOOK = [['spine_03', 0.18, 0.12, 1], ['neck_01', 0.32, 0.35, 0], ['head', 0.5, 0.53, 0]];
/** How fast a bone settles after a change. Heavy parts faster, head and hands a little later. */
const settle = (name) => (name === 'pelvis' ? 0.85 : /spine/.test(name) ? 0.95 : /head|neck/.test(name) ? 1.3 : /hand/.test(name) ? 1.2 : /lowerarm/.test(name) ? 1.1 : /thumb|index|middle/.test(name) ? 0.8 : 1);
const Q = new Float64Array(72); // scratch

const newFoot = () => ({
  locked: false, x: 0, y: 0, z: 0, ox: 0, oy: 0, oz: 0, ux: 0, uy: 0, uz: 0, tx: 0, tz: 0, vx: 0, vz: 0, lx: 0, lz: 0, lyaw: 0, li: 0,
  step: -1, sd: 0.2, sl: 0.1, fx: 0, fy: 0, fz: 0, q: new Float32Array([0, 0, 0, 1]), last: null, r: new Float32Array(3), rv: new Float32Array(3), contact: false,
});

export class Animator {
  /** @param {string} cls folder name, 'orc-warrior' @param {ReturnType<import('./clips.js').decodeClips>} lib @param {import('./rig.js').Rig} rig */
  constructor(cls, lib, rig) {
    this.cls = cls;
    this.lib = lib;
    this.rig = rig;
    this.pose = rig.pose();
    const at = (this.at = rig.index), bones = lib.bones;
    this.names = bones;
    this.map = Int16Array.from(bones, (name) => at[name]);
    this.upperBone = bones.map((name) => !/pelvis|thigh|calf|foot|ball/.test(name));
    this.soft = bones.map(settle);
    this.PEL = 3 + bones.indexOf('pelvis') * 4;
    this.SPI = 3 + bones.indexOf('spine_01') * 4;
    this.spineIndex = bones.indexOf('spine_01');
    this.legLength = rig.legLength;
    this.size = rig.legLength / 0.95; // 1 = a human of 1.8 m
    const buffer = () => new Float32Array(POSE_SIZE);
    this.target = buffer(); // the pose we want
    this.action = buffer();
    this.temp = buffer();
    this.probe = buffer();
    this.out = buffer(); // the pose we show: target plus what is left of the last change
    this.before = buffer();
    this.rest = new Float32Array(bones.length * 3);
    this.restV = new Float32Array(bones.length * 3);
    this.hipO = new Float32Array(3);
    this.hipV = new Float32Array(3);
    this.half = 0.08;
    this.live = false;
    this.kicked = null;
    this.seen = false;
    this.lastDt = 0;
    this.legs = SIDES.map((s) => ({
      thigh: at['thigh_' + s] * 3, calf: at['calf_' + s] * 3, foot: at['foot_' + s] * 3, ball: at['ball_' + s] * 3,
      cThigh: 3 + bones.indexOf('thigh_' + s) * 4, cCalf: 3 + bones.indexOf('calf_' + s) * 4, cFoot: 3 + bones.indexOf('foot_' + s) * 4,
      limb: rig.limbs['leg_' + s], footBone: at['foot_' + s], ballBone: at['ball_' + s],
    }));
    this.F = new Float32Array(14); // both feet: x y z of the ball, rotation of the foot, in model space
    this.FA = new Float32Array(14);
    this.FT = new Float32Array(14);
    this.feet = [newFoot(), newFoot()];
    this.x = this.y = this.z = this.yaw = 0;
    this.sn = 0;
    this.cs = 1;
    this.vx = this.vz = 0;
    this.vs = 0;
    this.raw = 0;
    this.speed = 0;
    this.first = true;
    this.mode = 'stand';
    this.style = 'run';
    this.modeT = 0;
    this.set = 'F'; // running forwards or backwards
    this.phase = 0;
    this.dir = 0;
    this.stride = 1;
    this.base = null;
    this.baseName = '';
    this.baseT = 0;
    this.stillT = 0;
    this.act = null;
    this.lower = 1; // how much the legs follow the action
    this.combatT = 0;
    this.stop = 0; // hit-stop, seconds
    this.shake = 0;
    this.knock = null;
    this.chargeT = 0;
    this.landK = 0;
    this.calm = false;
    this.window = null;
    this.windowRun = null;
    this.windowFly = null;
    this.lean = { x: 0, z: 0, vx: 0, vz: 0 };
    this.leanF = this.leanS = this.turnLean = 0;
    this.hit = { p: 0, y: 0, r: 0, vp: 0, vy: 0, vr: 0 };
    this.dip = this.dipV = 0;
    this.drop = 0;
    this.look = { y: 0, p: 0, vy: 0, vp: 0 };
    this.grip = this.gripV = 0;
    this.gl = 0.8;
    this.sx = this.sz = 0;
    this.time = 0;
    this.gait = new Map();
    this.jumped = null;
    this.jumpBuffer = [0, 0, 0];
    this.slip = 0; // metres a standing foot moved this frame, for tests
    this.back = 0;
    this.warp = 0;
    this.airLean = 0;
    this.free = false;
    this.restep = false;
    this.smoothT = 0;
    this.warriors = lib.get('orc-warrior', 'idle_combat') ? 'orc-warrior' : cls;
    this.handChildren = below(rig, at.hand_l);
  }

  clip(name) {
    return this.lib.get(this.cls, name) ?? this.lib.get(this.warriors, name);
  }
  has(name) {
    return !!this.lib.get(this.cls, name);
  }
  /** Something changes: keep the difference to the last shown pose and let it fade with this half-life. */
  kick(half) {
    half = max(half, this.smoothT > 0 ? 0.05 : 0.004);
    this.kicked = this.kicked === null ? half : min(this.kicked, half);
    this.restep = true;
  }
  /**
   * Start an action.
   * @param {string} name clip @param {object} [o]
   * @param {number} [o.hitIn] seconds until the blow. The clip is sped up, slowed down or started later to meet it
   * @param {boolean} [o.loop] @param {boolean} [o.hold] keep the last frame @param {number} [o.half] blend half-life
   * @param {number} [o.prio] @param {boolean} [o.full] whole body, legs included @param {number} [o.look] 0..1 look at the target meanwhile
   * @param {number} [o.rate] @param {string} [o.id] @param {number} [o.from] start at this second
   */
  play(name, { hitIn, loop, hold = false, half, prio = 1, full = false, look = 1, rate = 1, id, from = 0 } = {}) {
    const clip = this.clip(name);
    if (!clip) return null;
    const hit = clip.hitAt;
    let t = from, r = rate;
    if (hitIn !== undefined && hit > 0) {
      if (hitIn >= hit) r = max(0.34, hit / hitIn); // a long wind-up is slow motion, the rest runs at normal speed
      else {
        r = min(1.55, hit / max(hitIn, 0.001));
        t = max(0, hit - max(hitIn, 0.03) * r);
      }
    }
    this.act = { clip, name, t, rate: r, hit, loop: loop ?? clip.loop, hold, prio, full: full || clip.noLock, look, id, spin: 0 };
    this.lower = this.speed < 0.7 || clip.noLock || (full && this.speed < 1.6) ? 1 : 0;
    this.kick(half ?? (hitIn === undefined ? 0.07 : clamp(hitIn * 0.24, 0.028, 0.065)));
    return this.act;
  }
  end(half = 0.11) {
    if (!this.act) return;
    this.act = null;
    this.kick(half);
  }
  /** A blow travelling in direction `yaw` hits the body: bend, twist, dip. */
  impulse(yaw, k) {
    const a = yaw - this.yaw, h = this.hit;
    h.vp += cos(a) * 9 * k;
    h.vr -= sin(a) * 7 * k;
    h.vy += (sin(a) * 5 + (Math.random() - 0.5) * 4) * k;
    this.dipV -= 0.5 * k * this.size;
  }
  /**
   * Thrown into the air for `seconds`. Whoever is free when he lands (view.stunned is false) lands on his feet and goes on.
   * Everybody else falls on his back, lies there as long as he is held, and gets up. A second blow keeps him down.
   */
  fly(seconds) {
    const old = this.knock;
    this.act = null;
    this.knock = { t: 0, dur: max(0.12, seconds), landed: false, clip: old ? old.clip : 0 };
    if (old) this.kick(0.05);
    this.combatT = 6;
  }
  /** The clip of a knock: falling back until 0.3, on the ground until 0.8, on his feet again at 1.6. @returns {boolean} over */
  tumble(k, dt, air, held) {
    k.t += dt;
    if (!k.landed) {
      const most = held ? 0.3 : 0.17;
      if (k.clip < most) k.clip = min(most, max(k.clip, (most * k.t) / (k.dur * 0.85)));
      if (k.t > min(0.12, k.dur) && !air) k.landed = true;
      else return false;
    }
    if (k.clip < 0.24 && !held) return (this.dipV -= 2.4 * this.size), true;
    if (held) k.clip = min(0.8, k.clip + dt * 1.4);
    else k.clip = max(k.clip, 0.8) + dt * (this.speed > 1.2 ? 3.4 : 1.7);
    return !held && k.clip >= (this.speed > 1.2 ? 1.25 : 1.6);
  }
  /** Nobody looks: only the clocks run on. The next update() starts from what is true then. */
  skip(dt) {
    const { act } = this;
    this.time += dt;
    this.first = true;
    this.chargeT = max(0, this.chargeT - dt);
    this.combatT = max(0, this.combatT - dt);
    if (act) {
      act.t += dt * (act.t < act.hit ? act.rate : 1);
      if (!act.loop && !act.hold && act.t >= act.clip.dur) this.act = null;
    }
    if (this.knock && this.tumble(this.knock, dt, false, false)) this.knock = null;
  }
  /** The body moved without walking there. Feet and cloth come along. */
  shift(dx, dy, dz) {
    for (const f of this.feet) (f.x += dx), (f.z += dz), (f.fx += dx), (f.fz += dz), (f.lx += dx), (f.lz += dz);
    this.jumpBuffer[0] = dx;
    this.jumpBuffer[1] = dy;
    this.jumpBuffer[2] = dz;
    this.jumped = this.jumpBuffer;
  }

  // -------------------------------------------------------------- feet of a pose

  /** Balls of both feet and rotation of the feet, straight from a clip pose. */
  feetOf(pose, out) {
    const { offset } = this.rig;
    for (let i = 0; i < 2; i++) {
      const leg = this.legs[i], o = i * 7;
      out[o] = pose[0];
      out[o + 1] = pose[1];
      out[o + 2] = pose[2];
      addRotated(out, o, pose, this.PEL, offset, leg.thigh);
      mul(Q, 0, pose, this.PEL, pose, leg.cThigh);
      addRotated(out, o, Q, 0, offset, leg.calf);
      mul(Q, 4, Q, 0, pose, leg.cCalf);
      addRotated(out, o, Q, 4, offset, leg.foot);
      mul(Q, 8, Q, 4, pose, leg.cFoot);
      addRotated(out, o, Q, 8, offset, leg.ball);
      for (let e = 0; e < 4; e++) out[o + 3 + e] = Q[8 + e];
    }
  }
  /** Where the feet are in the middle of their stance. */
  stance(clip) {
    let info = this.gait.get(clip);
    if (info) return info;
    info = new Float32Array(6);
    for (let i = 0; i < 2; i++) {
      samplePose(clip, ((clip.phase + i * 0.5 + clip.duty * 0.5) % 1) * clip.dur, this.probe);
      this.feetOf(this.probe, this.F);
      info.set(this.F.subarray(i * 7, i * 7 + 3), i * 3);
    }
    this.gait.set(clip, info);
    return info;
  }
  standToe() {
    samplePose(this.clip('idle_combat'), 0, this.probe);
    this.feetOf(this.probe, this.F);
    this.flat = Float32Array.from(this.F);
    return min(this.F[1], this.F[8]);
  }
  /** Find the moment of the new gait whose feet are closest to where the feet are now. */
  matchPhase(dir) {
    const clip = this.clip(this.set === 'B' ? 'run_b' : abs(dir) < 45 * RAD ? 'run_f' : dir > 0 ? 'strafe_l' : 'strafe_r');
    const turn = clamp(wrap(dir - clip.dir * RAD), -1, 1), c = cos(turn), s = sin(turn), { F, temp } = this;
    let best = Infinity, phase = this.phase;
    for (let k = 0; k < 24; k++) {
      samplePose(clip, ((k / 24 + clip.phase) % 1) * clip.dur, temp);
      this.feetOf(temp, F);
      let error = 0;
      for (let i = 0; i < 2; i++) {
        const f = this.feet[i], o = i * 7, dx = f.x - this.x, dz = f.z - this.z, lx = dx * this.cs - dz * this.sn, lz = dx * this.sn + dz * this.cs;
        error += (F[o] * c + F[o + 2] * s - lx) ** 2 + (F[o + 2] * c - F[o] * s - lz) ** 2 + (F[o + 1] + this.y - f.y) ** 2;
        if (f.locked !== (k / 24 + i * 0.5) % 1 < clip.duty) error += 0.03 * this.size * this.size;
      }
      if (error < best) (best = error), (phase = k / 24);
    }
    this.phase = phase;
  }
  blendInto(a, b, t) {
    for (let e = 0; e < 3; e++) a[e] += (b[e] - a[e]) * t;
    for (let e = 3; e < POSE_SIZE; e += 4) nlerp(a, e, a, e, b, e, t);
  }

  // -------------------------------------------------------------- movement

  gaitPose(dt, pose, feet, style) {
    const speed = this.speed, v = (this.vs += (speed - this.vs) * ease(0.05, dt)), dir = this.dir;
    const clips = (this.gaitClips ??= [null, null, null, null]), share = (this.gaitShare ??= new Float64Array(4));
    let n = 0;
    const add = (name, w) => {
      if (w > 0.004) (clips[n] = this.clip(name)), (share[n++] = w);
    };
    if (style === 'fear') add('fear_run', 1);
    else if (style === 'charge') add('charge', 1);
    else if (this.set === 'B') add('run_b', 1);
    else {
      const a = min(abs(dir), Math.PI / 2), side = sin(a) / (sin(a) + cos(a)), ahead = 1 - side;
      if (style === 'stealth') add('stealth_run', ahead);
      else {
        const run = smooth((v - 2.2) / 2.8), sprint = smooth((v - 7.9) / 2);
        add('walk_f', ahead * (1 - run));
        if (this.windowRun) add(this.windowRun, ahead * run);
        else add('run_f', ahead * run * (1 - sprint)), add('sprint', ahead * run * sprint);
      }
      add(dir > 0 ? 'strafe_l' : 'strafe_r', side);
    }
    let total = 0, px = 0, pz = 0, rate = 0, duty = 0, m0 = 0, m1 = 0, m2 = 0, m3 = 0;
    for (let i = 0; i < n; i++) total += share[i];
    for (let i = 0; i < n; i++) {
      const c = clips[i], w = (share[i] /= total), length = c.speed * c.dur, a = c.dir * RAD, s = this.stance(c);
      px += w * length * sin(a);
      pz += w * length * cos(a);
      rate += w / c.dur;
      duty += w * c.duty;
      (m0 += w * s[0]), (m1 += w * s[2]), (m2 += w * s[3]), (m3 += w * s[5]);
    }
    // Faster feet and longer steps share the work, so that the ground under a standing foot never moves.
    const length = hypot(px, pz), need = speed / (rate * length);
    const cadence = rate * (style === 'charge' ? clamp(need, 0.8, 1.6) : clamp(need ** 0.55, 0.78, 1.32));
    const want = clamp(speed / (cadence * length), 0.05, 1.5), stride = (this.stride = want < this.stride ? this.stride + (want - this.stride) * ease(0.035, dt) : want);
    this.phase = (this.phase + cadence * dt) % 1;
    this.cadence = cadence;
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const c = clips[i], to = i ? this.temp : pose;
      samplePose(c, ((this.phase + c.phase) % 1) * c.dur, to);
      sum += share[i];
      this.feetOf(to, this.F);
      const w = share[i] / sum;
      if (i) {
        this.blendInto(pose, to, w);
        for (let o = 0; o < 14; o += 7) {
          for (let e = 0; e < 3; e++) feet[o + e] += (this.F[o + e] - feet[o + e]) * w;
          nlerp(feet, o + 3, feet, o + 3, this.F, o + 3, w);
        }
      } else feet.set(this.F);
    }
    const ux = px / length, uz = pz / length;
    for (let i = 0; i < 2; i++) {
      const o = i * 7, k = ((feet[o] - (i ? m2 : m0)) * ux + (feet[o + 2] - (i ? m3 : m1)) * uz) * (stride - 1);
      feet[o] += ux * k;
      feet[o + 2] += uz * k;
      if (stride < 0.6) feet[o + 1] = this.toe + (feet[o + 1] - this.toe) * (0.3 + 0.7 * clamp01(stride / 0.6));
    }
    // Between two clips the hips turn into the real direction, the chest only a third of it.
    const warp = (this.warp = clamp(wrap(dir - atan2(px, pz)), -1, 1));
    if (abs(warp) > 0.001) {
      const c = cos(warp), s = sin(warp), { PEL, SPI } = this, x = pose[0], z = pose[2];
      yawQuat(Q, 20, warp);
      pose[0] = x * c + z * s;
      pose[2] = z * c - x * s;
      mul(Q, 24, pose, PEL, pose, SPI);
      mul(pose, PEL, Q, 20, pose, PEL);
      yawQuat(Q, 28, warp * 0.3);
      mul(Q, 32, Q, 28, Q, 24);
      mulInverse(pose, SPI, pose, PEL, Q, 32);
      for (let o = 0; o < 14; o += 7) {
        const fx = feet[o], fz = feet[o + 2];
        feet[o] = fx * c + fz * s;
        feet[o + 2] = fz * c - fx * s;
        mul(feet, o + 3, Q, 20, feet, o + 3);
      }
    }
    this.left = this.phase < duty;
    this.right = this.phase >= 0.5 && this.phase < 0.5 + duty;
  }
  /** Hovering ultimates: no steps, the idle pose leans into the flight. */
  hoverPose(dt, pose, feet) {
    this.baseT += dt;
    samplePose(this.clip(this.window + '_idle'), this.baseT, pose);
    const k = smooth(this.speed / 6) * clamp01(cos(this.dir) * 1.2);
    if (k > 0.002 && this.windowFly !== this.window + '_idle') {
      samplePose(this.clip(this.windowFly), this.baseT, this.temp);
      this.blendInto(pose, this.temp, k);
    }
    this.feetOf(pose, feet);
    this.left = this.right = false;
    this.warp = 0;
    this.stride = 1;
  }
  /** Arms and chest from another movement clip in step with the legs (ultimates, no weapon). */
  upperFrom(name) {
    const { target, action, PEL, SPI } = this, clip = this.clip(name);
    samplePose(clip, ((this.phase + clip.phase) % 1) * clip.dur, action);
    mul(Q, 36, action, PEL, action, SPI);
    mulInverse(target, SPI, target, PEL, Q, 36);
    this.copyUpper(target, action);
  }
  copyUpper(to, from) {
    for (let i = 0; i < this.upperBone.length; i++) {
      if (!this.upperBone[i] || i === this.spineIndex) continue;
      const o = 3 + i * 4;
      (to[o] = from[o]), (to[o + 1] = from[o + 1]), (to[o + 2] = from[o + 2]), (to[o + 3] = from[o + 3]);
    }
  }
  /** Legs in the air: tucked on the way up, reaching for the ground on the way down. */
  airLegs(dt, dy, feet) {
    const v = dt > 1e-4 ? clamp(dy / dt, -12, 12) : 0;
    this.vy = (this.vy ?? 0) + (v - (this.vy ?? 0)) * ease(0.02, dt);
    const s = this.size, on = clamp01(this.modeT / 0.1), top = exp(-((this.vy / 3.4) ** 2)) * on, down = smooth(-this.vy / 6) * on;
    this.airLean = 0.1 * top - 0.05 * down;
    const a = feet[2] < feet[9] ? 0 : 7, b = 7 - a;
    feet[a + 1] += s * (0.17 * top - 0.03 * down);
    feet[a + 2] += s * (0.1 * top + 0.16 * down);
    feet[b + 1] += s * (0.12 * top - 0.05 * down);
    feet[b + 2] += s * 0.06 * down;
  }

  // -------------------------------------------------------------- the frame

  /**
   * @param {number} dt seconds
   * @param {{ x: number, y: number, z: number, yaw: number, grounded: boolean, dead: boolean, stunned: boolean, feared?: boolean, stealth?: boolean, window?: string|null, hover?: boolean }} view
   *   window: name of an ultimate or 'avvaepning' (no weapon), it has its own idle and run. hover: does not touch the ground
   * @param {{ x: number, y: number, z: number }|null} lookAt point in the world
   */
  update(dt, view, lookAt = null) {
    this.time += dt;
    const first = this.first;
    this.jumped = null;
    if (first) (this.first = this.seen = this.live = false), (this.x = view.x), (this.y = view.y), (this.z = view.z), (this.yaw = view.yaw);
    const dx = view.x - this.x, dy = view.y - this.y, dz = view.z - this.z, dyaw = wrap(view.yaw - this.yaw);
    this.x = view.x;
    this.y = view.y;
    this.z = view.z;
    this.yaw = view.yaw;
    if (dx * dx + dz * dz > 4.8) this.shift(dx, dy, dz);
    else if (dt > 1e-4) {
      const k = ease(0.022, dt), vx = dx / dt, vz = dz / dt;
      this.raw = hypot(vx, vz);
      this.vx += (vx - this.vx) * k;
      this.vz += (vz - this.vz) * k;
    }
    const sn = (this.sn = sin(this.yaw)), cs = (this.cs = cos(this.yaw));
    const speed = (this.speed = hypot(this.vx, this.vz));
    this.turnV = dt > 0 ? dyaw / dt : 0;
    const side = this.vx * cs - this.vz * sn, ahead = this.vx * sn + this.vz * cs;
    this.smoothT = max(0, this.smoothT - dt);
    this.combatT = max(0, this.combatT - dt);
    this.chargeT = max(0, this.chargeT - dt);
    const stopped = this.stop > 0;
    this.stop = max(0, this.stop - dt);
    const slow = stopped ? dt * 0.04 : dt, air = !view.grounded && !view.hover && view.y > 0.02;
    if (this.knock && this.tumble(this.knock, slow, air, view.stunned)) this.knock = null;
    const mode = view.dead ? 'dead' : this.knock ? 'knock' : view.stunned && !view.feared ? 'stun' : air ? 'air' : speed > (this.mode === 'move' ? 0.25 : 0.45) ? 'move' : 'stand';
    const style = this.chargeT > 0 ? 'charge' : view.feared ? 'fear' : view.stealth && this.has('stealth_run') ? 'stealth' : 'run';
    if (mode !== this.mode || (mode === 'move' && style !== this.style)) this.enter(mode, style, side, ahead);
    const window = view.window && this.has(view.window + '_idle') ? view.window : null;
    const fly = window && view.hover ? (this.has(window + '_fly') ? window + '_fly' : window + '_idle') : null;
    if (window !== this.window || fly !== this.windowFly) {
      this.window = window;
      if (mode === 'stand') this.baseName = '';
      this.windowRun = window && this.has(window + '_run') ? window + '_run' : null;
      this.windowFly = fly;
      this.kick(0.13);
    }
    this.modeT += dt;
    this.stillT = mode === 'stand' ? this.stillT + dt : 0;
    const pose = this.target, feet = this.FT, acting = this.act;
    let look = 1;
    this.toe ??= this.standToe();
    if (mode === 'move') {
      this.dv = this.modeT <= dt ? speed : (this.dv ?? speed) + (speed - (this.dv ?? speed)) * ease(0.08, dt);
      const half = 0.05 * clamp(this.dv / max(speed, 0.1), 0.05, 1), to = atan2(side, ahead), wide = abs(to);
      const set = style === 'fear' || style === 'charge' ? 'F' : this.set === 'F' ? (wide > 112 * RAD ? 'B' : 'F') : wide < 104 * RAD ? 'F' : 'B';
      if (set !== this.set) (this.set = set), (this.dir = to), this.matchPhase(to), this.kick(0.085);
      if (set === 'F') this.dir += (clamp(to, -110 * RAD, 110 * RAD) - this.dir) * ease(half, dt);
      else {
        const a = wrap(to - Math.PI), b = wrap(this.dir - Math.PI);
        this.dir = wrap(b + (a - b) * ease(half, dt) + Math.PI);
      }
      if (this.windowFly && style === 'run') this.hoverPose(dt, pose, feet);
      else {
        this.gaitPose(dt, pose, feet, style);
        if (this.windowRun && style === 'run') this.upperFrom(this.windowRun);
      }
    } else {
      this.baseT += mode === 'dead' ? dt : slow;
      let clip = this.base, t = this.baseT;
      if (mode === 'stand') {
        const name = view.stealth && this.has('stealth_idle') ? 'stealth_idle' : window ? window + '_idle' : this.calm && !acting && this.has('rest') ? 'rest' : this.combatT > 0 || !this.has('idle') ? 'idle_combat' : this.stillT > 3 && !acting && this.has('rest') ? 'rest' : 'idle';
        if (!clip || this.baseName !== name) {
          this.baseName = name;
          clip = this.base = this.clip(name);
          if (name === 'rest') t = this.baseT = this.restFrom ?? 0;
          this.kick(name === 'rest' ? 0.26 : 0.12);
        }
      } else if (mode === 'air') {
        if (this.baseName === 'jump_start' && t >= clip.dur) {
          this.baseName = 'jump_loop';
          clip = this.base = this.clip('jump_loop');
          t = this.baseT = 0;
          this.kick(0.06);
        }
      } else if (mode === 'knock') {
        t = this.knock.clip;
      }
      samplePose(clip, t, pose);
      this.feetOf(pose, feet);
      const stand = feetAt(clip, t);
      this.left = !!(stand & 1);
      this.right = !!(stand & 2);
      if (mode === 'air') (this.left = this.right = false), this.airLegs(dt, dy, feet);
      look = mode === 'stand' || mode === 'air' ? 1 : 0;
      if (clip.away) {
        const e = t % clip.dur;
        look *= 1 - smooth((e - clip.away[0]) / 0.5) * smooth((clip.away[1] - e) / 0.5);
      }
    }
    const act = this.act;
    if (act) {
      act.t += slow * (act.t < act.hit ? act.rate : clamp(act.rate, 0.85, 1));
      // Whoever runs keeps running while the arms strike. Only a body that stands (or spins) gives its legs to the action.
      const slowly = speed < (this.lower > 0.5 ? 1.9 : 1.3), legs = act.clip.noLock || (act.clip.float && this.windowFly) || (act.full && slowly) ? 1 : this.windowFly ? 0 : speed < 0.7 && mode === 'stand' ? 1 : 0;
      this.lower += (legs - this.lower) * ease(0.045, dt);
      let w = this.lower;
      if (mode === 'dead' || mode === 'stun' || mode === 'knock' || (style === 'fear' && mode === 'move')) this.end(0.08), (w = 0);
      else if (!act.loop && act.t >= act.clip.dur - (act.hold ? 0 : 0.02)) {
        if (act.hold) act.t = act.clip.dur;
        else this.end(0.1);
      }
      if (this.act === act) {
        this.layer(act, w);
        if (act.clip.turn) this.spin(act, slow), (look = 0);
      }
    } else this.lower = speed < 0.7 ? 1 : 0;
    if (this.act) look *= this.act.look * 0.85;
    this.settleDown(stopped ? dt * 0.25 : dt);
    this.additive(dt, mode);
    this.solveFeet(dt, mode, first);
    this.finish(dt, lookAt, look, mode);
  }

  enter(mode, style, side, ahead) {
    const old = this.mode;
    this.mode = mode;
    this.style = style;
    this.restep = true;
    this.modeT = 0;
    this.baseT = 0;
    this.baseName = '';
    let half = 0.08;
    const start = (name, h) => ((this.baseName = name), (this.base = this.clip(name)), (half = h));
    if (mode === 'move') {
      half = old === 'move' ? 0.08 : old === 'knock' ? 0.1 : 0.055;
      if (old !== 'move') {
        this.vs = max(this.speed, min(this.raw, 12));
        // Begin with the foot that is further ahead.
        const n = hypot(side, ahead) || 1, f = this.FT, l = (f[0] * side + f[2] * ahead) / n, r = (f[7] * side + f[9] * ahead) / n;
        const left = old === 'air' ? l >= r : this.feet[0].locked && (!this.feet[1].locked || l >= r);
        this.phase = (left ? 0 : 0.5) + 0.03925;
        const to = atan2(side, ahead);
        this.set = abs(to) > 110 * RAD && style !== 'fear' ? 'B' : 'F';
        this.dir = this.set === 'F' ? clamp(to, -110 * RAD, 110 * RAD) : to;
      }
    } else if (mode === 'stand') {
      half = old === 'air' ? 0.05 : old === 'move' ? 0.075 : 0.11;
      if (old === 'move') for (const f of this.feet) if (!f.locked) this.startStep(f, 0.17, 0.05);
    } else if (mode === 'air') {
      start('jump_start', 0.04);
      this.baseT = this.y > 0.3 ? 0.1 : 0;
    } else if (mode === 'stun') start('stun_loop', 0.09);
    else if (mode === 'knock') start('knockdown', 0.045);
    else if (mode === 'dead') start('death', 0.06), (this.act = null);
    if (old === 'air' && mode !== 'dead') this.dipV -= (2.6 + 1.2 * min(1, this.landK)) * this.size;
    if (old === 'dead') {
      this.first = true;
      for (const f of this.feet) f.locked = false;
    }
    this.kick(half);
  }
  /** Whirlwinds turn the whole body. */
  spin(act, dt) {
    const pose = this.target, feet = this.FT, { PEL } = this, a = (act.spin = wrap(act.spin + act.clip.turn * RAD * dt * clamp01(act.t / 0.09))), c = cos(a), s = sin(a);
    yawQuat(Q, 40, a);
    mul(pose, PEL, Q, 40, pose, PEL);
    const x = pose[0];
    pose[0] = x * c + pose[2] * s;
    pose[2] = pose[2] * c - x * s;
    for (let o = 0; o < 14; o += 7) {
      const fx = feet[o];
      feet[o] = fx * c + feet[o + 2] * s;
      feet[o + 2] = feet[o + 2] * c - fx * s;
      mul(feet, o + 3, Q, 40, feet, o + 3);
    }
  }
  /** Lay an action over the movement. w: how much hips and legs take part, the upper body always does. */
  layer(act, w) {
    const pose = this.target, own = this.action, { PEL, SPI } = this;
    samplePose(act.clip, act.t, own);
    mul(Q, 36, own, PEL, own, SPI);
    if (w > 0.002) {
      const feet = this.FT, mine = this.FA;
      this.feetOf(own, mine);
      for (let o = 0; o < 14; o += 7) {
        for (let e = 0; e < 3; e++) feet[o + e] += (mine[o + e] - feet[o + e]) * w;
        nlerp(feet, o + 3, feet, o + 3, mine, o + 3, w);
      }
      for (let e = 0; e < 3; e++) pose[e] += (own[e] - pose[e]) * w;
      for (let i = 0; i < this.upperBone.length; i++) if (!this.upperBone[i]) nlerp(pose, 3 + i * 4, pose, 3 + i * 4, own, 3 + i * 4, w);
      if (w > 0.5) {
        const stand = feetAt(act.clip, act.t);
        this.left = !!(stand & 1);
        this.right = !!(stand & 2);
      }
    }
    if (w < 0.998) {
      nlerp(pose, PEL, pose, PEL, own, PEL, (1 - w) * 0.22);
      pose[1] += (own[1] - this.clip('idle_combat').data[1]) * (1 - w) * 0.4;
    }
    mulInverse(pose, SPI, pose, PEL, Q, 36); // the chest stays level whatever the hips do
    this.copyUpper(pose, own);
  }

  // -------------------------------------------------------------- smoothness

  /** Inertialisation: `out` = target + a rest that decays like a critically damped spring and keeps its speed. */
  settleDown(dt) {
    const { target: T, out, rest, restV } = this, n = this.names.length;
    if (this.kicked !== null) {
      this.half = this.kicked;
      this.kicked = null;
      if (this.seen) {
        const per = this.lastDt > 1e-4 ? 0.6 / this.lastDt : 0;
        this.live = true;
        for (let i = 0; i < n; i++) {
          const o = 3 + i * 4, k = i * 3, s = out[o] * T[o] + out[o + 1] * T[o + 1] + out[o + 2] * T[o + 2] + out[o + 3] * T[o + 3] < 0 ? -1 : 1;
          difference(Q, 0, out, o, T, o);
          toVector(rest, k, s * Q[0], s * Q[1], s * Q[2], s * Q[3]);
          difference(Q, 0, out, o, this.before, o);
          toVector(restV, k, Q[0], Q[1], Q[2], Q[3]);
          for (let e = 0; e < 3; e++) restV[k + e] = clamp(restV[k + e] * per, -9, 9);
        }
        for (let e = 0; e < 3; e++) (this.hipO[e] = out[e] - T[e]), (this.hipV[e] = clamp((out[e] - this.before[e]) * per, -1.5, 1.5));
      }
    }
    this.before.set(out);
    if (this.live) {
      let most = 0;
      for (let i = 0; i < n; i++) {
        const k = i * 3, o = 3 + i * 4, d = (2 * LN2) / (this.half * this.soft[i]), f = exp(-d * dt);
        let sum = 0;
        for (let e = k; e < k + 3; e++) {
          const a = rest[e], b = restV[e] + a * d;
          rest[e] = (a + b * dt) * f;
          restV[e] = (restV[e] - b * d * dt) * f;
          sum += rest[e] * rest[e];
        }
        if (sum > most) most = sum;
        const angle = sqrt(sum), h = angle > 1e-6 ? sin(angle / 2) / angle : 0.5;
        Q[0] = rest[k] * h;
        Q[1] = rest[k + 1] * h;
        Q[2] = rest[k + 2] * h;
        Q[3] = cos(angle / 2);
        mul(out, o, Q, 0, T, o);
      }
      const d = (2 * LN2) / this.half, f = exp(-d * dt);
      for (let e = 0; e < 3; e++) {
        const a = this.hipO[e], v = this.hipV[e], b = v + a * d;
        this.hipO[e] = (a + b * dt) * f;
        this.hipV[e] = (v - b * d * dt) * f;
        out[e] = T[e] + this.hipO[e];
        most = max(most, this.hipO[e] ** 2 * 4);
      }
      if (most < 1e-7) this.live = false;
    } else out.set(T);
    if (dt > 0) this.lastDt = dt;
    this.seen = true;
  }
  /** Leaning into speed changes and turns, flinching after hits, dipping after a landing. */
  additive(dt, mode) {
    const l = this.lean, h = this.hit, steps = dt > 0.017 ? 2 : 1, t = dt / steps, w = 10.5, damp = 2 * 0.62 * w;
    for (let i = 0; i < steps; i++) {
      l.vx += ((this.vx - l.x) * w * w - damp * l.vx) * t;
      l.x += l.vx * t;
      l.vz += ((this.vz - l.z) * w * w - damp * l.vz) * t;
      l.z += l.vz * t;
      h.vp += (-330 * h.p - 15 * h.vp) * t;
      h.p += h.vp * t;
      h.vy += (-330 * h.y - 15 * h.vy) * t;
      h.y += h.vy * t;
      h.vr += (-330 * h.r - 15 * h.vr) * t;
      h.r += h.vr * t;
      this.dipV += (-190 * this.dip - 19 * this.dipV) * t;
      this.dip += this.dipV * t;
    }
    const on = mode === 'dead' ? 0 : 0.03, ax = this.vx - l.x, az = this.vz - l.z;
    this.leanF = clamp((ax * this.sn + az * this.cs) * on, -0.24, 0.26);
    this.leanS = clamp((ax * this.cs - az * this.sn) * on, -0.24, 0.24);
    const turn = on ? clamp(this.turnV, -6, 6) * min(this.speed, 7) * 0.0035 : 0;
    this.turnLean += (turn - this.turnLean) * ease(0.07, dt);
    this.leanS = clamp(this.leanS + this.turnLean, -0.26, 0.26);
    if (this.windowFly && mode === 'move') {
      const k = min(1, this.speed / 7);
      this.leanS = clamp(this.leanS + 0.2 * k * sin(this.dir), -0.32, 0.32);
      this.leanF = clamp(this.leanF + 0.2 * k * max(-0.5, cos(this.dir)), -0.3, 0.34);
    }
    if (mode === 'air') this.leanF += this.airLean;
    this.dip = max(this.dip, -0.22 * this.size);
  }

  // -------------------------------------------------------------- feet that stand

  /** Remember how far the shown foot is from where the animation wants it. */
  drift(f, x, y, z) {
    f.ox = f.x + (f.vx ?? 0) * this.dt - x;
    f.oy = f.y - f.li - y;
    f.oz = f.z + (f.vz ?? 0) * this.dt - z;
    f.ux = f.uy = f.uz = 0;
  }
  startStep(f, seconds, height) {
    f.step = 0;
    f.sd = seconds;
    f.sl = height * this.size;
    f.fx = f.x;
    f.fy = f.y;
    f.fz = f.z;
    f.locked = false;
    f.ox = f.oy = f.oz = 0;
  }
  solveFeet(dt, mode, first) {
    const T = this.FT, { sn, cs, size } = this;
    const walking = mode === 'move' && !(this.act && this.lower > 0.5), loose = this.act?.clip.noLock;
    const free = mode === 'dead' || mode === 'knock' || mode === 'air' || !!this.windowFly || (loose && this.speed < 1);
    yawQuat(Q, 40, this.yaw);
    this.slip = 0;
    this.dt = dt;
    for (let i = 0; i < 2; i++) {
      const f = this.feet[i], other = this.feet[1 - i], o = i * 7, stands = i ? this.right : this.left;
      const wx = this.x + T[o] * cs + T[o + 2] * sn, wz = this.z + T[o + 2] * cs - T[o] * sn, wy = this.y + T[o + 1];
      mul(Q, 44, Q, 40, T, o + 3);
      const heading = yawOf(Q, 44);
      if (first || (this.jumped && !walking)) {
        f.x = f.lx = wx;
        f.y = wy;
        f.z = f.lz = wz;
        f.lyaw = heading;
        f.locked = stands && !free;
        f.step = -1;
        f.ox = f.oy = f.oz = 0;
        f.r.fill(0);
        f.rv.fill(0);
        f.last = null;
      }
      const p = f.last, turned = p ? 1 - abs(p[0] * Q[44] + p[1] * Q[45] + p[2] * Q[46] + p[3] * Q[47]) : 0;
      const changed = p !== null && (this.restep || (walking && turned > 0.02 * max(1, (0.71 * (this.cadence ?? 1.4) * 60 * dt) ** 2)));
      const state = (f.locked ? 1 : 0) + (f.step >= 0 ? 2 : 0), fresh = p === null;
      if (changed && !f.locked && f.step < 0) this.drift(f, wx, wy, wz);
      if (changed && f.step >= 0 && !free && hypot(T[o] - f.tx, T[o + 2] - f.tz) > 0.05 * size) this.startStep(f, max(0.09, f.sd * (1 - f.step)), (f.sl / size) * 0.6);
      f.tx = T[o];
      f.tz = T[o + 2];
      f.last ??= new Float32Array(4);
      for (let e = 0; e < 4; e++) f.last[e] = Q[44 + e];
      let x, y = wy, z, held = false, yaw = heading;
      if (free) {
        f.locked = false;
        if (!this.free || f.step >= 0) this.drift(f, wx, wy, wz);
        f.step = -1;
      }
      if (f.step >= 0) {
        f.step += dt / f.sd;
        const t = f.step;
        if (walking && !stands) (f.step = -1), this.drift(f, wx, wy, wz);
        else if (t >= 1) (f.step = -1), (f.locked = true), (f.lx = wx), (f.lz = wz), (f.lyaw = heading);
        else {
          const k = smooth(t), arc = 4 * t * (1 - t) * (1 - 0.35 * t);
          x = f.fx + (wx - f.fx) * k;
          z = f.fz + (wz - f.fz) * k;
          y = f.fy + (wy - f.fy) * k + f.sl * arc;
        }
      }
      if (f.step < 0) {
        if (stands && !free) {
          if (!f.locked) {
            f.locked = true;
            f.lx = wx + f.ox;
            f.lz = wz + f.oz;
            f.lyaw = heading;
            f.oy = f.y - wy;
            f.li = 0;
            if (hypot(f.lx - f.x, f.lz - f.z) > 0.03 * size) (f.lx = f.x), (f.lz = f.z);
          }
          const ex = f.lx - wx, ez = f.lz - wz, gap = hypot(ex, ez), twist = abs(wrap(f.lyaw - heading));
          if (walking) {
            if (gap > 0.42 * size || twist > 1.1) this.startStep(f, 0.11, 0.05), (x = f.x), (z = f.z), (y = f.y);
          } else {
            const idle = this.stillT > 0.32 && this.speed < 0.3 && !this.act;
            const most = loose ? 0.34 * size : idle ? 0.05 * size : 0.15 * size, angle = loose ? 1.2 : idle ? 0.16 : 0.5, busy = other.step >= 0 && other.step < 0.75;
            if ((gap > most || twist > angle) && (!busy || gap > 0.55 * size)) {
              const k = clamp01(gap / (0.6 * size));
              this.startStep(f, (loose ? 0.12 : 0.17 + 0.07 * k) * sqrt(size), 0.05 + 0.08 * k);
              (x = f.x), (z = f.z), (y = f.y);
            }
          }
          if (f.locked) {
            x = f.lx;
            z = f.lz;
            yaw = f.lyaw;
            held = true;
            f.ox = ex;
            f.oz = ez;
            f.oy *= exp((-LN2 * dt) / 0.03);
            y = max(wy + f.oy, this.y + this.toe);
          }
        } else {
          if (f.locked) {
            f.locked = false;
            this.drift(f, wx, wy, wz);
            f.ox = f.lx - wx;
            f.oz = f.lz - wz;
            f.li = 0;
          }
          const w = (2 * LN2) / 0.045, k = exp(-w * dt);
          let b = f.ux + f.ox * w;
          f.ox = (f.ox + b * dt) * k;
          f.ux = (f.ux - b * w * dt) * k;
          b = f.uz + f.oz * w;
          f.oz = (f.oz + b * dt) * k;
          f.uz = (f.uz - b * w * dt) * k;
          b = f.uy + f.oy * w;
          f.oy = (f.oy + b * dt) * k;
          f.uy = (f.uy - b * w * dt) * k;
          x = wx + f.ox;
          z = wz + f.oz;
          f.li += ((mode === 'move' ? min(0.1 * size, hypot(f.ox, f.oz) * 0.55) : 0) - f.li) * ease(0.018, dt);
          y = max(wy + f.oy, this.y + this.toe) + f.li;
          if (this.windowFly) y = wy + f.oy;
        }
      }
      if (held && !first) this.slip = max(this.slip, hypot(x - f.x, z - f.z));
      if (free && mode !== 'air' && !this.windowFly) y = max(y, this.y + this.toe * 0.6);
      if (dt > 1e-4) (f.vx = held || first ? 0 : (x - f.x) / dt), (f.vz = held || first ? 0 : (z - f.z) / dt);
      f.x = x;
      f.y = y;
      f.z = z;
      f.contact = held;
      yawQuat(Q, 60, wrap(yaw - heading));
      mul(Q, 48, Q, 60, Q, 44);
      if (!fresh && (changed || state !== (f.locked ? 1 : 0) + (f.step >= 0 ? 2 : 0))) {
        const q = f.q, s = q[0] * Q[48] + q[1] * Q[49] + q[2] * Q[50] + q[3] * Q[51] < 0 ? -1 : 1;
        difference(Q, 64, q, 0, Q, 48);
        toVector(f.r, 0, s * Q[64], s * Q[65], s * Q[66], s * Q[67]);
        f.rv.fill(0);
      }
      const w = (2 * LN2) / 0.045, k = exp(-w * dt);
      for (let e = 0; e < 3; e++) {
        const b = f.rv[e] + f.r[e] * w;
        f.r[e] = (f.r[e] + b * dt) * k;
        f.rv[e] = (f.rv[e] - b * w * dt) * k;
      }
      const angle = hypot(f.r[0], f.r[1], f.r[2]), h = angle > 1e-6 ? sin(angle / 2) / angle : 0.5;
      Q[56] = f.r[0] * h;
      Q[57] = f.r[1] * h;
      Q[58] = f.r[2] * h;
      Q[59] = cos(angle / 2);
      mul(f.q, 0, Q, 56, Q, 48);
    }
    this.free = free;
    this.restep = false;
  }

  // -------------------------------------------------------------- put it together

  finish(dt, lookAt, lookShare, mode) {
    const { rig, pose, at, out, map, sn, cs, hit, size } = this, wp = pose.wp;
    for (let i = 0; i < map.length; i++) {
      const o = map[i] * 4, k = 3 + i * 4;
      for (let e = 0; e < 4; e++) pose.q[o + e] = out[k + e];
    }
    const hip = at.pelvis * 4;
    eulerQuat(Q, 0, this.leanF * 0.55 + hit.p * 0.25, 0, -this.leanS * 0.55 + hit.r * 0.25);
    mul(Q, 4, Q, 0, pose.q, hip);
    for (let e = 0; e < 4; e++) pose.q[hip + e] = Q[4 + e];
    // Standing on planted feet: the hips follow the feet a little.
    let gx = 0, gz = 0;
    if (mode === 'stand' && !this.windowFly) {
      for (let i = 0; i < 2; i++) {
        const f = this.feet[i], dx = f.x - this.x, dz = f.z - this.z;
        gx += dx * cs - dz * sn - this.FT[i * 7];
        gz += dx * sn + dz * cs - this.FT[i * 7 + 2];
      }
      gx = clamp(gx * 0.2, -0.13, 0.13) * size;
      gz = clamp(gz * 0.2, -0.13, 0.13) * size;
    }
    const k = ease(0.05, dt);
    this.sx += (gx - this.sx) * k;
    this.sz += (gz - this.sz) * k;
    let x = out[0] + this.sx - this.leanS * 0.1 * size, y = out[1] + this.dip, z = out[2] + this.sz - this.leanF * 0.1 * size;
    if (this.stop > 0 && this.shake > 0) {
      const a = min(0.017 * size, this.shake * this.stop * 0.5);
      x += sin(this.time * 105) * a;
      z += cos(this.time * 88) * a;
    }
    // Lower the hips until both legs reach their feet.
    let need = 0;
    const goal = (this.goal ??= new Float64Array(16)), { offset } = rig;
    yawQuat(Q, 8, -this.yaw);
    for (let i = 0; i < 2; i++) {
      const f = this.feet[i], leg = this.legs[i], o = i * 8, dx = f.x - this.x, dz = f.z - this.z;
      goal[o] = dx * cs - dz * sn;
      goal[o + 1] = f.y - this.y;
      goal[o + 2] = dx * sn + dz * cs;
      mul(goal, o + 4, Q, 8, f.q, 0);
      Q[12] = Q[13] = Q[14] = 0;
      addRotated(Q, 12, goal, o + 4, offset, leg.ball);
      goal[o] -= Q[12];
      goal[o + 1] -= Q[13];
      goal[o + 2] -= Q[14];
      Q[12] = x;
      Q[13] = y;
      Q[14] = z;
      addRotated(Q, 12, pose.q, hip, offset, leg.thigh);
      const flat = (goal[o] - Q[12]) ** 2 + (goal[o + 2] - Q[14]) ** 2, long = this.legLength * 0.985, up = Q[13] - goal[o + 1], can = flat < long * long ? sqrt(long * long - flat) : 0.3 * long;
      if (up > can) need = max(need, (up - can) * (f.contact || f.step >= 0 ? 1 : 0.5));
    }
    need = min(need, 0.3 * this.legLength);
    this.drop += min((need - this.drop) * ease(need > this.drop ? 0.012 : 0.06, dt), (0.8 + 2.2 * clamp01((7 - this.speed) * 0.4)) * size * dt);
    if (mode !== 'dead' && mode !== 'knock') y -= this.drop;
    pose.p[0] = x;
    pose.p[1] = y;
    pose.p[2] = z;
    for (const [name, lean, flinch] of BEND) {
      const o = at[name] * 4;
      eulerQuat(Q, 0, this.leanF * lean + hit.p * flinch, hit.y * flinch, -this.leanS * lean + hit.r * flinch);
      mul(Q, 4, pose.q, o, Q, 0);
      for (let e = 0; e < 4; e++) pose.q[o + e] = Q[4 + e];
    }
    solve(rig, pose, 0, at.head + 1);
    // Eyes on the target.
    const L = this.look;
    let ly = 0, lp = 0;
    if (lookAt && lookShare > 0.01) {
      const dx = lookAt.x - this.x, dz = lookAt.z - this.z, d = hypot(dx, dz);
      if (d > 0.4) {
        const a = wrap(atan2(dx, dz) - this.yaw);
        ly = abs(a) < 2.3 ? clamp(a, -1.15, 1.15) : 0;
        lp = clamp(-atan2(lookAt.y - (this.y + wp[at.head * 3 + 1]), d), -0.6, 0.6);
      }
    }
    ly *= lookShare;
    lp *= lookShare;
    const w = (2 * LN2) / 0.085, f = exp(-w * dt);
    let b = L.vy + (L.y - ly) * w;
    L.y = ly + (L.y - ly + b * dt) * f;
    L.vy = (L.vy - b * w * dt) * f;
    b = L.vp + (L.p - lp) * w;
    L.p = lp + (L.p - lp + b * dt) * f;
    L.vp = (L.vp - b * w * dt) * f;
    this.back += ((mode === 'move' && !this.act ? this.warp * 0.3 : 0) - this.back) * ease(0.05, dt);
    if (abs(L.y) + abs(L.p) + abs(this.back) > 0.001)
      for (const [name, sideways, up, chest] of LOOK) {
        const i = at[name];
        eulerQuat(Q, 0, L.p * up, L.y * sideways - this.back * chest, 0);
        turnWorld(rig, pose, i, Q[0], Q[1], Q[2], Q[3]);
        solve(rig, pose, i + 1, at.head + 1);
      }
    solve(rig, pose, at.head + 1);
    for (let i = 0; i < 2; i++) {
      const leg = this.legs[i], o = i * 8;
      reach(rig, pose, leg.limb, goal[o], goal[o + 1], goal[o + 2], 0.02);
      setWorld(rig, pose, leg.footBone, goal[o + 4], goal[o + 5], goal[o + 6], goal[o + 7]);
      solve(rig, pose, leg.ballBone, leg.ballBone + 1);
    }
    this.twoHands(dt, mode);
  }
  /** The left hand of the warrior and the mage holds the shaft where the clip says. */
  twoHands(dt, mode) {
    const clip = this.act ? this.act.clip : mode === 'move' ? this.clip(this.windowRun ?? 'run_f') : this.base;
    let place = 0, firm = 0;
    if (clip && clip.gl !== null && mode !== 'dead' && mode !== 'knock' && !this.handsFree) {
      const t = this.act ? this.act.t : this.baseT;
      place = trackAt(clip, clip.gl, t);
      firm = trackAt(clip, clip.glw, t);
    }
    if (firm < this.grip) (this.grip += (firm - this.grip) * ease(0.01, dt)), (this.gripV = 0);
    else {
      const w = (2 * LN2) / (this.smoothT > 0 ? 0.075 : 0.04), k = exp(-w * dt), a = this.grip - firm, b = this.gripV + a * w;
      this.grip = firm + (a + b * dt) * k;
      this.gripV = (this.gripV - b * w * dt) * k;
    }
    if (firm > 0.05) this.gl += (place - this.gl) * (this.grip < 0.15 ? 1 : ease(0.03, dt));
    if (this.grip < 0.01) return;
    const { rig, pose, at } = this, { wp, wq } = pose, R = at.weapon_r, L = at.weapon_l, H = at.hand_l, along = this.gl * rig.armLength, g = this.grip;
    const U = UP;
    Q[0] = Q[1] = Q[2] = Q[8] = Q[9] = Q[10] = 0;
    addRotated(Q, 0, wq, R * 4, U, 0);
    addRotated(Q, 8, wq, L * 4, U, 0);
    const d = Q[0] * Q[8] + Q[1] * Q[9] + Q[2] * Q[10];
    let x = Q[9] * Q[2] - Q[10] * Q[1], y = Q[10] * Q[0] - Q[8] * Q[2], z = Q[8] * Q[1] - Q[9] * Q[0];
    const n = hypot(x, y, z, 1 + d);
    if (n < 1e-4) return;
    x *= g / n;
    y *= g / n;
    z *= g / n;
    Q[12] = x;
    Q[13] = y;
    Q[14] = z;
    Q[15] = sqrt(max(0, 1 - x * x - y * y - z * z));
    mul(Q, 16, Q, 12, wq, H * 4);
    const m = 1 / hypot(Q[16], Q[17], Q[18], Q[19]);
    for (let e = 16; e < 20; e++) Q[e] *= m;
    Q[20] = Q[21] = Q[22] = 0;
    addRotated(Q, 20, Q, 16, rig.offset, L * 3);
    const tx = wp[R * 3] + Q[0] * along - Q[20], ty = wp[R * 3 + 1] + Q[1] * along - Q[21], tz = wp[R * 3 + 2] + Q[2] * along - Q[22], h = H * 3;
    reach(rig, pose, rig.limbs.arm_l, wp[h] + (tx - wp[h]) * g, wp[h + 1] + (ty - wp[h + 1]) * g, wp[h + 2] + (tz - wp[h + 2]) * g, 0.01);
    setWorld(rig, pose, H, Q[16], Q[17], Q[18], Q[19]);
    for (const i of this.handChildren) solve(rig, pose, i, i + 1);
  }
  /** Seconds of a clip, 0 when this class has none. */
  length(name) {
    return this.lib.get(this.cls, name)?.dur ?? 0;
  }
  cycle() {
    return floor(this.phase * 2); // changes with every step: sounds and dust
  }
}

const UP = new Float32Array([0, 1, 0]);
/** o = a * conjugate(b) */
function difference(o, oi, a, ai, b, bi) {
  const ax = a[ai], ay = a[ai + 1], az = a[ai + 2], aw = a[ai + 3], bx = -b[bi], by = -b[bi + 1], bz = -b[bi + 2], bw = b[bi + 3];
  const x = aw * bx + ax * bw + ay * bz - az * by, y = aw * by - ax * bz + ay * bw + az * bx, z = aw * bz + ax * by - ay * bx + az * bw, w = aw * bw - ax * bx - ay * by - az * bz;
  o[oi] = x;
  o[oi + 1] = y;
  o[oi + 2] = z;
  o[oi + 3] = w;
}
