/**
 * V22 Unified Cross-Platform Humanoid Motion Blender (Desktop + Mobile. ZERO ONNX!).
 *
 * Replaces live 195 MB browser ONNX inference with our compact pre-generated
 * 19-clip neural & athletic SOMA pack (`assets/soma_clips_v22.json`, ~31 KB gz):
 * - True shortest-arc quaternion SLERP cross-fading (0.14s-0.22s smooth transitions)
 * - Phase-matched 0..1 foot-cycle blending across idle <-> walk <-> run <-> sprint
 *   (+ strafe_left / strafe_right) so legs NEVER snap, pop, or freeze
 * - Zero-latency action blending (slide_tackle, kick_power/pass/loft, jump_header,
 *   knockdown_fall/recover, ult_blast, gk_ready/dive_left/dive_right/catch/throw)
 * - Exact API drop-in for MotionBricksCharacter & MobileSomaCharacter.
 */
import * as THREE from 'three';
import {
  G1Robot,
  SAMPLE_RATE,
  SOMA_BRICKS,
  SOMA_RIG,
  SOMA_SKELETON_INFO,
} from 'three-motionbricks';

const JOINT_COUNT = SOMA_SKELETON_INFO.J;
const POSE_SIZE = SOMA_RIG.poseSize;

const _tmpA = new THREE.Vector3();
const _tmpB = new THREE.Vector3();

function wrapAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function rotateYQuat(src, srcOff, angle, out, outOff) {
  const s = Math.sin(angle * 0.5);
  const c = Math.cos(angle * 0.5);
  const x = src[srcOff];
  const y = src[srcOff + 1];
  const z = src[srcOff + 2];
  const w = src[srcOff + 3];
  out[outOff] = c * x + s * z;
  out[outOff + 1] = c * y + s * w;
  out[outOff + 2] = c * z - s * x;
  out[outOff + 3] = c * w - s * y;
}

export function placeSomaPose(src, x, y, angle, out = new Float32Array(POSE_SIZE)) {
  out.set(src);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  out[0] = src[0] * c + src[2] * s + x;
  out[2] = -src[0] * s + src[2] * c - y;
  rotateYQuat(src, 3, angle, out, 3);
  return out;
}

/**
 * True shortest-arc quaternion SLERP across all 77 SOMA joints + linear root translation.
 */
export function slerpSomaPose(a, b, t, out = new Float32Array(POSE_SIZE)) {
  const u = Math.max(0, Math.min(1, t));
  const invU = 1 - u;
  for (let j = 0; j < JOINT_COUNT; j++) {
    const o = j * 7;
    out[o] = a[o] * invU + b[o] * u;
    out[o + 1] = a[o + 1] * invU + b[o + 1] * u;
    out[o + 2] = a[o + 2] * invU + b[o + 2] * u;

    const ax = a[o + 3], ay = a[o + 4], az = a[o + 5], aw = a[o + 6];
    let bx = b[o + 3], by = b[o + 4], bz = b[o + 5], bw = b[o + 6];
    let dot = ax * bx + ay * by + az * bz + aw * bw;
    if (dot < 0) {
      dot = -dot;
      bx = -bx; by = -by; bz = -bz; bw = -bw;
    }

    let qx, qy, qz, qw;
    if (dot > 0.96) {
      qx = ax * invU + bx * u;
      qy = ay * invU + by * u;
      qz = az * invU + bz * u;
      qw = aw * invU + bw * u;
    } else {
      const clampedDot = Math.min(1, Math.max(-1, dot));
      const theta = Math.acos(clampedDot);
      const sinT = Math.sin(theta) || 1;
      const w0 = Math.sin(invU * theta) / sinT;
      const w1 = Math.sin(u * theta) / sinT;
      qx = ax * w0 + bx * w1;
      qy = ay * w0 + by * w1;
      qz = az * w0 + bz * w1;
      qw = aw * w0 + bw * w1;
    }

    const len = Math.sqrt(qx * qx + qy * qy + qz * qz + qw * qw) || 1;
    const invLen = 1 / len;
    out[o + 3] = qx * invLen;
    out[o + 4] = qy * invLen;
    out[o + 5] = qz * invLen;
    out[o + 6] = qw * invLen;
  }
  return out;
}

function buildFallbackCycle(cycleSpec) {
  const frames = cycleSpec.frames;
  const n = frames.length;
  const travelX = cycleSpec.travel[0] || 0;
  const travelY = cycleSpec.travel[1] || 0;
  const inPlace = frames.map((src, i) => {
    const p = Float32Array.from(src);
    const frac = i / n;
    p[0] -= travelX * frac;
    p[2] += travelY * frac;
    return p;
  });
  const dist = Math.hypot(travelX, travelY);
  const baseSpeed = dist > 1e-3 ? (dist * SAMPLE_RATE) / n : 1.5;
  return { loop: true, fps: SAMPLE_RATE, baseSpeed, frames: inPlace, n };
}

let _clipBank = null;
let _clipLoadPromise = null;

function buildSyncFallbackBank() {
  const rest = Float32Array.from(SOMA_BRICKS.rest[0]);
  const walk = buildFallbackCycle(SOMA_BRICKS.cycles.walk);
  const run = buildFallbackCycle(SOMA_BRICKS.cycles.run);
  return {
    loadedFromPack: false,
    rest,
    clips: {
      idle: { loop: true, fps: 18, baseSpeed: 0, frames: [rest], n: 1 },
      walk,
      run,
      sprint: { ...run, baseSpeed: run.baseSpeed * 1.28 },
    },
  };
}

export function unpackBakedClipsJson(payload) {
  const rest = Float32Array.from(SOMA_BRICKS.rest[0]);
  const joints = payload.joints || [];
  const pScale = payload.pScale || 1000;
  const qScale = payload.qScale || 10000;
  const clips = {};

  for (const [name, spec] of Object.entries(payload.clips || {})) {
    const unpacked = spec.frames.map((packed) => {
      const pose = Float32Array.from(rest);
      pose[0] = packed[0] / pScale;
      pose[1] = packed[1] / pScale;
      pose[2] = packed[2] / pScale;
      let idx = 3;
      for (let i = 0; i < joints.length; i++) {
        const j = joints[i];
        const o = j * 7 + 3;
        const qx = packed[idx++] / qScale;
        const qy = packed[idx++] / qScale;
        const qz = packed[idx++] / qScale;
        const qw = packed[idx++] / qScale;
        const len = Math.hypot(qx, qy, qz, qw) || 1;
        pose[o] = qx / len;
        pose[o + 1] = qy / len;
        pose[o + 2] = qz / len;
        pose[o + 3] = qw / len;
      }
      return pose;
    });
    clips[name] = {
      loop: !!spec.loop,
      fps: spec.fps || SAMPLE_RATE,
      baseSpeed: spec.baseSpeed ?? 0,
      duration: spec.duration ?? (unpacked.length / (spec.fps || SAMPLE_RATE)),
      frames: unpacked,
      n: unpacked.length,
    };
  }
  return { loadedFromPack: true, rest, clips };
}

export async function loadBakedSomaClips(url = './assets/soma_clips_v22.json') {
  if (_clipBank?.loadedFromPack) return _clipBank;
  if (_clipLoadPromise) return _clipLoadPromise;
  _clipLoadPromise = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      _clipBank = unpackBakedClipsJson(payload);
    } catch (err) {
      console.warn('V22 baked clip pack load fallback:', err?.message || err);
      if (!_clipBank) _clipBank = buildSyncFallbackBank();
    }
    return _clipBank;
  })();
  return _clipLoadPromise;
}

export function getBakedClipBank() {
  if (!_clipBank) _clipBank = buildSyncFallbackBank();
  return _clipBank;
}

function sampleClipAtNormPhase(clip, normPhase, out) {
  if (!clip || !clip.n) return out;
  if (clip.n === 1) {
    out.set(clip.frames[0]);
    return out;
  }
  if (clip.loop) {
    const p = ((normPhase % 1) + 1) % 1;
    const f = p * clip.n;
    const i0 = Math.floor(f) % clip.n;
    const i1 = (i0 + 1) % clip.n;
    return slerpSomaPose(clip.frames[i0], clip.frames[i1], f - Math.floor(f), out);
  }
  const u = Math.max(0, Math.min(1, normPhase));
  const f = u * (clip.n - 1);
  const i0 = Math.min(clip.n - 1, Math.floor(f));
  const i1 = Math.min(clip.n - 1, i0 + 1);
  return slerpSomaPose(clip.frames[i0], clip.frames[i1], f - i0, out);
}

function estimateStepDuration(step) {
  if (typeof step?.mobileDuration === 'number' && step.mobileDuration > 0.05) {
    return step.mobileDuration;
  }
  const tokens = Array.isArray(step?.tokens) && step.tokens.length ? step.tokens : [7];
  const avgTokens = tokens.reduce((acc, v) => acc + v, 0) / tokens.length;
  return Math.max(0.14, Math.min(0.32, (avgTokens * 4) / SAMPLE_RATE * 0.24));
}

export class HumanoidMotionController {
  constructor(x = 0, y = 0, headingAngle = 0) {
    this.rig = SOMA_RIG;
    this.bricks = SOMA_BRICKS;
    this.x = x;
    this.y = y;
    this.headingAngle = headingAngle;
    this.gait = 'walk';
    this.goal = null;
    this.lead = 0.25;
    this.seat = null;
    this.obstacles = [];
    this.onError = null;
    this.stats = {
      generations: 0,
      lastInferenceMs: 0,
      averageInferenceMs: 0,
    };

    // Unified phase-matched 0..1 locomotion cycle state
    this._cyclePhase = Math.random(); // stagger NPC stride phases naturally
    this._idlePhase = Math.random();
    this._speedSmooth = 0; // actual ground speed in m/s (fed from physics or goal drive)
    this._externalSpeed = null; // optional explicit ground speed override (> 0.25 m/s = real stride!)
    this._externalLateral = 0; // -1..+1 lateral velocity ratio for strafe blending
    this._isGoalkeeper = false;

    // Cross-fade & action clip playback state (0.14s - 0.22s smooth transitions)
    this._activeClip = null; // { name, elapsed, duration, blendIn, blendOut, hold, holding, fromPose }
    this._seq = null; // legacy perform(steps) fallback
    this._exitBlendTime = 0;
    this._exitBlendDur = 0.18;

    const rest = getBakedClipBank().rest;
    this.pose = placeSomaPose(rest, x, y, headingAngle, new Float32Array(POSE_SIZE));
    this._tmpIdle = new Float32Array(POSE_SIZE);
    this._tmpWalk = new Float32Array(POSE_SIZE);
    this._tmpRun = new Float32Array(POSE_SIZE);
    this._tmpSprint = new Float32Array(POSE_SIZE);
    this._tmpStrafe = new Float32Array(POSE_SIZE);
    this._tmpLocoLocal = new Float32Array(POSE_SIZE);
    this._tmpLocoPlaced = new Float32Array(POSE_SIZE);
    this._tmpActionLocal = new Float32Array(POSE_SIZE);
    this._tmpActionPlaced = new Float32Array(POSE_SIZE);
    this._exitFromPose = new Float32Array(POSE_SIZE);
  }

  speedOf(gait = this.gait) {
    if (gait === 'sprint') return 5.2;
    return SOMA_BRICKS.speeds[gait] ?? SOMA_BRICKS.speeds.run;
  }

  get moving() {
    return (
      this.goal !== null ||
      this._speedSmooth > 0.25 ||
      (this._activeClip !== null && !this._activeClip.holding) ||
      (this._seq !== null && !this._seq.holding)
    );
  }

  get generating() {
    return false;
  }

  get action() {
    if (this._activeClip) {
      return {
        name: this._activeClip.name,
        primitive: this._activeClip.name,
        step: this._activeClip.name,
        index: 0,
      };
    }
    const s = this._seq;
    if (!s) return null;
    const idx = Math.min(s.index, s.steps.length - 1);
    return {
      name: s.name || '',
      primitive: null,
      step: s.steps[idx]?.name ?? '',
      index: idx,
    };
  }

  get busy() {
    if (this._activeClip && !this._activeClip.holding) return true;
    return this._seq !== null && !this._seq.holding;
  }

  get playback() {
    if (this._activeClip) {
      const a = this._activeClip;
      const frames = Math.max(1, Math.round(a.duration * SAMPLE_RATE));
      const frame = Math.min(frames - 1, Math.floor(a.elapsed * SAMPLE_RATE));
      return { frames, frame, transition: Math.max(0, frames - 3), stopping: !a.hold };
    }
    const s = this._seq;
    if (!s) return null;
    const frames = Math.max(1, Math.round(s.totalDur * SAMPLE_RATE));
    const frame = Math.min(frames - 1, Math.floor(s.elapsed * SAMPLE_RATE));
    return {
      frames,
      frame,
      transition: Math.max(0, frames - 3),
      stopping: !s.hold && s.index >= s.steps.length - 1,
    };
  }

  setLocomotionVelocity(speedMps, lateralRatio = 0, isGoalkeeper = false) {
    this._externalSpeed = Math.max(0, speedMps || 0);
    this._externalLateral = Math.max(-1, Math.min(1, lateralRatio || 0));
    this._isGoalkeeper = !!isGoalkeeper;
  }

  moveTo(x, y, gait = this.gait) {
    if (this._activeClip?.holding) {
      this._exitFromPose.set(this.pose);
      this._exitBlendTime = this._exitBlendDur;
      this._activeClip = null;
    }
    if (this._seq?.holding) {
      this._exitFromPose.set(this.pose);
      this._exitBlendTime = this._exitBlendDur;
      this._seq = null;
    }
    this.goal = [x, y];
    this.gait = gait === 'walk' ? 'walk' : gait === 'sprint' ? 'sprint' : 'run';
  }

  stop() {
    this.goal = null;
  }

  standUp() {
    if (this._activeClip?.holding) {
      this._exitFromPose.set(this.pose);
      this._exitBlendTime = this._exitBlendDur;
      this._activeClip = null;
    }
    if (this._seq?.holding) {
      this._exitFromPose.set(this.pose);
      this._exitBlendTime = this._exitBlendDur;
      this._seq = null;
    }
    this.seat = null;
  }

  /**
   * Zero-latency baked action clip trigger with smooth damped quaternion SLERP cross-fade.
   */
  playAction(clipName, {
    duration = null,
    blendIn = 0.10,
    blendOut = 0.16,
    hold = false,
  } = {}) {
    const bank = getBakedClipBank();
    const clip = bank.clips[clipName];
    if (!clip) return false;
    this._seq = null;
    this._activeClip = {
      name: clipName,
      clip,
      elapsed: 0,
      duration: duration ?? clip.duration ?? 0.45,
      blendIn: Math.max(0.04, Math.min(0.22, blendIn)),
      blendOut: Math.max(0.10, Math.min(0.24, blendOut)),
      hold: !!hold,
      holding: false,
      fromPose: Float32Array.from(this.pose),
    };
    return true;
  }

  /**
   * Maps legacy perform(steps, { name }) calls directly to our crisp baked clips
   * when available (e.g. tackle -> slide_tackle, hyper_jump -> jump_header, knockdown -> knockdown_fall),
   * or plays authored step poses smoothly with quaternion SLERP.
   */
  perform(steps, { name = '', hold = false } = {}) {
    const bank = getBakedClipBank();
    if (name === 'tackle' && bank.clips.slide_tackle) {
      this.playAction('slide_tackle', { duration: 0.52, blendIn: 0.08, blendOut: 0.18, hold });
      return;
    }
    if (name === 'hyper_jump' && bank.clips.jump_header) {
      this.playAction('jump_header', { duration: 0.56, blendIn: 0.08, blendOut: 0.16, hold });
      return;
    }
    if (name === 'knockdown' && bank.clips.knockdown_fall) {
      this.playAction('knockdown_fall', { duration: 0.58, blendIn: 0.08, blendOut: 0.20, hold: true });
      return;
    }
    if (name === 'ult_blast' && bank.clips.ult_blast) {
      this.playAction('ult_blast', { duration: 0.54, blendIn: 0.08, blendOut: 0.18, hold });
      return;
    }

    if (!Array.isArray(steps) || !steps.length) return;
    this.goal = null;
    this._activeClip = null;
    const prepared = [];
    for (let i = 0; i < steps.length; i++) {
      const st = steps[i];
      const win = Array.isArray(st?.window) && st.window.length ? st.window : [this.pose];
      prepared.push({
        name: st?.name ?? `Step${i}`,
        midPose: win.length > 1 ? Float32Array.from(win[0]) : null,
        targetPose: Float32Array.from(win[win.length - 1]),
        duration: estimateStepDuration(st),
      });
    }
    const totalDur = prepared.reduce((acc, s) => acc + s.duration, 0);
    this._seq = {
      name,
      hold: !!hold,
      holding: false,
      steps: prepared,
      index: 0,
      stepElapsed: 0,
      elapsed: 0,
      totalDur,
      fromPose: Float32Array.from(this.pose),
    };
  }

  _evalLocomotionPose(stepDt, activeSpeed) {
    const bank = getBakedClipBank();
    const idleClip = this._isGoalkeeper && bank.clips.gk_ready ? bank.clips.gk_ready : (bank.clips.idle || { loop: true, n: 1, frames: [bank.rest] });
    const walkClip = bank.clips.walk;
    const runClip = bank.clips.run;
    const sprintClip = bank.clips.sprint || runClip;

    // Smoothly damp locomotion speed (0.16s response) so transitions never snap!
    const alpha = 1 - Math.exp(-stepDt * 9.5);
    this._speedSmooth += (activeSpeed - this._speedSmooth) * alpha;
    if (activeSpeed < 0.05 && this._speedSmooth < 0.04) this._speedSmooth = 0;

    const spd = this._speedSmooth;
    this._idlePhase = (this._idlePhase + stepDt * 0.55) % 1;

    // Phase-matched 0..1 cycle frequency across walk <-> run <-> sprint
    if (spd > 0.20) {
      const cycleFreq =
        spd < 2.4
          ? (spd / Math.max(walkClip.baseSpeed, 0.85)) * (walkClip.fps / walkClip.n)
          : spd < 5.8
            ? (spd / Math.max(runClip.baseSpeed, 2.2)) * (runClip.fps / runClip.n)
            : (spd / Math.max(sprintClip.baseSpeed, 3.0)) * (sprintClip.fps / sprintClip.n);
      const clampedFreq = Math.max(0.65, Math.min(2.65, cycleFreq));
      this._cyclePhase = (this._cyclePhase + stepDt * clampedFreq) % 1;
    }

    sampleClipAtNormPhase(idleClip, this._idlePhase, this._tmpIdle);

    if (spd <= 0.12) {
      this._tmpLocoLocal.set(this._tmpIdle);
    } else if (spd < 2.2) {
      // Smooth idle <-> walk blend
      sampleClipAtNormPhase(walkClip, this._cyclePhase, this._tmpWalk);
      const w = Math.max(0, Math.min(1, (spd - 0.12) / 1.15));
      const sw = w * w * (3 - 2 * w);
      slerpSomaPose(this._tmpIdle, this._tmpWalk, sw, this._tmpLocoLocal);
    } else if (spd < 5.6) {
      // Phase-matched walk <-> run blend
      sampleClipAtNormPhase(walkClip, this._cyclePhase, this._tmpWalk);
      sampleClipAtNormPhase(runClip, this._cyclePhase, this._tmpRun);
      const w = Math.max(0, Math.min(1, (spd - 2.2) / 2.6));
      const sw = w * w * (3 - 2 * w);
      slerpSomaPose(this._tmpWalk, this._tmpRun, sw, this._tmpLocoLocal);
    } else {
      // Phase-matched run <-> sprint blend
      sampleClipAtNormPhase(runClip, this._cyclePhase, this._tmpRun);
      sampleClipAtNormPhase(sprintClip, this._cyclePhase, this._tmpSprint);
      const w = Math.max(0, Math.min(1, (spd - 5.6) / 2.2));
      const sw = w * w * (3 - 2 * w);
      slerpSomaPose(this._tmpRun, this._tmpSprint, sw, this._tmpLocoLocal);
    }

    // Subtle lateral strafe blend when shuffling sideways at moderate speed
    const latAbs = Math.abs(this._externalLateral);
    if (latAbs > 0.45 && spd > 0.35 && spd < 5.2) {
      const strafeClip = this._externalLateral < 0 ? bank.clips.strafe_left : bank.clips.strafe_right;
      if (strafeClip) {
        sampleClipAtNormPhase(strafeClip, this._cyclePhase, this._tmpStrafe);
        const sw = Math.min(0.75, (latAbs - 0.45) / 0.45);
        slerpSomaPose(this._tmpLocoLocal, this._tmpStrafe, sw, this._tmpLocoLocal);
      }
    }

    return placeSomaPose(this._tmpLocoLocal, this.x, this.y, this.headingAngle, this._tmpLocoPlaced);
  }

  update(dt) {
    const stepDt = Math.min(Math.max(dt || 0, 0), 0.1);
    if (stepDt <= 0) return;

    // 1. Baked action clip playback (zero-latency entry + damped SLERP cross-fade)
    if (this._activeClip) {
      const a = this._activeClip;
      if (!a.holding) a.elapsed += stepDt;
      const u = Math.min(1, a.elapsed / Math.max(a.duration, 1e-4));
      sampleClipAtNormPhase(a.clip, u, this._tmpActionLocal);
      placeSomaPose(this._tmpActionLocal, this.x, this.y, this.headingAngle, this._tmpActionPlaced);

      if (a.elapsed < a.blendIn) {
        const bw = a.elapsed / a.blendIn;
        const sb = bw * bw * (3 - 2 * bw);
        slerpSomaPose(a.fromPose, this._tmpActionPlaced, sb, this.pose);
      } else {
        this.pose.set(this._tmpActionPlaced);
      }

      if (a.elapsed >= a.duration) {
        if (a.hold) {
          a.holding = true;
        } else {
          this._exitFromPose.set(this.pose);
          this._exitBlendDur = a.blendOut;
          this._exitBlendTime = a.blendOut;
          this._activeClip = null;
        }
      }
      return;
    }

    // 2. Legacy perform(steps) sequence fallback
    if (this._seq) {
      const s = this._seq;
      if (s.holding) return;
      s.elapsed += stepDt;
      s.stepElapsed += stepDt;
      while (s.index < s.steps.length && s.stepElapsed >= s.steps[s.index].duration) {
        s.stepElapsed -= s.steps[s.index].duration;
        s.fromPose.set(s.steps[s.index].targetPose);
        s.index += 1;
      }
      if (s.index >= s.steps.length) {
        this.pose.set(s.steps[s.steps.length - 1].targetPose);
        const [gx, gy] = SOMA_RIG.ground(this.pose);
        this.x = gx; this.y = gy;
        this.headingAngle = SOMA_RIG.heading(this.pose);
        if (s.hold) s.holding = true;
        else {
          this._exitFromPose.set(this.pose);
          this._exitBlendDur = 0.16;
          this._exitBlendTime = 0.16;
          this._seq = null;
        }
        return;
      }
      const cur = s.steps[s.index];
      const rawT = Math.min(1, Math.max(0, s.stepElapsed / Math.max(cur.duration, 1e-4)));
      const smoothT = rawT * rawT * (3 - 2 * rawT);
      if (cur.midPose) {
        if (smoothT < 0.55) slerpSomaPose(s.fromPose, cur.midPose, smoothT / 0.55, this.pose);
        else slerpSomaPose(cur.midPose, cur.targetPose, (smoothT - 0.55) / 0.45, this.pose);
      } else {
        slerpSomaPose(s.fromPose, cur.targetPose, smoothT, this.pose);
      }
      const [gx, gy] = SOMA_RIG.ground(this.pose);
      this.x = gx; this.y = gy;
      this.headingAngle = SOMA_RIG.heading(this.pose);
      return;
    }

    // 3. Goal-driven heading + position advance + phase-matched locomotion
    let goalSpeed = 0;
    const nativeGaitSpeed = this.gait === 'walk' ? 1.45 : this.gait === 'sprint' ? 6.8 : 4.0;
    if (this.goal !== null) {
      const dx = this.goal[0] - this.x;
      const dy = this.goal[1] - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 0.08) {
        this.goal = null;
      } else {
        const wantAngle = Math.atan2(dy, dx);
        const angleErr = wrapAngle(wantAngle - this.headingAngle);
        const maxTurn = 12.5 * stepDt;
        const turnStep = Math.max(-maxTurn, Math.min(maxTurn, angleErr * (1 - Math.exp(-stepDt * 16))));
        this.headingAngle = wrapAngle(this.headingAngle + turnStep);
        const moveDist = Math.min(dist, nativeGaitSpeed * stepDt);
        this.x += (dx / dist) * moveDist;
        this.y += (dy / dist) * moveDist;
        goalSpeed = nativeGaitSpeed;
      }
    }

    const effectiveSpeed = this._externalSpeed !== null ? this._externalSpeed : goalSpeed;
    const locoPose = this._evalLocomotionPose(stepDt, effectiveSpeed);
    this.pose.set(locoPose);

    // Smooth exit SLERP after an action finishes (0.14s - 0.22s damped transition)
    if (this._exitBlendTime > 0) {
      this._exitBlendTime = Math.max(0, this._exitBlendTime - stepDt);
      const w = this._exitBlendTime / Math.max(this._exitBlendDur, 1e-4);
      if (w > 0.005) {
        const sw = w * w * (3 - 2 * w);
        slerpSomaPose(this.pose, this._exitFromPose, sw, this.pose);
      }
    }
  }
}

export class HumanoidMotionCharacter {
  constructor(options = {}) {
    this.object = new THREE.Group();
    this.object.name = 'HumanoidMotionBlender V22';
    this.options = { rig: 'soma', ...options };
    this.robot = null;
    this.gait = 'walk';
    this.controller = null;
    this.engine = { backend: 'humanoid_baked_v22', waiting: 0 };
    this._pendingGoal = null;
    this._drive = { active: false, angle: 0, gait: 'walk' };
    this._shownWorld = new Float32Array(JOINT_COUNT * 7);
    this._lastWorld = new Float32Array(JOINT_COUNT * 7);
    this._lastDt = 1 / 60;
    this._lastPose = null;
    this.onError = null;
  }

  get _rig() { return SOMA_RIG; }
  get _bricks() { return SOMA_BRICKS; }
  get ready() { return !!this.controller; }
  get backend() { return 'humanoid_baked_v22'; }
  get stats() { return this.controller?.stats; }
  get playback() { return this.controller?.playback ?? null; }
  get moving() { return !!this.controller?.moving; }
  get idle() {
    const c = this.controller;
    return !!c && !c.moving && !c.busy && !c.goal;
  }
  get interaction() { return null; }
  get carrying() { return null; }
  get kicking() { return null; }
  get seated() { return false; }
  get heading() {
    const p = this.controller?.pose;
    return p ? SOMA_RIG.heading(p) : 0;
  }

  async load(onProgress) {
    if (this.controller) return this;
    onProgress?.('runtime', 1, 1);
    await loadBakedSomaClips('./assets/soma_clips_v22.json');
    onProgress?.('model', 1, 1);
    onProgress?.('warmup', 1, 1);
    this._startController();
    return this;
  }

  async loadFrom(other) {
    if (this.controller) return this;
    if (other && !other.ready && typeof other.load === 'function') {
      await other.load();
    } else {
      await loadBakedSomaClips('./assets/soma_clips_v22.json');
    }
    this._startController();
    return this;
  }

  _startController() {
    const p = this._lastPose;
    const c = p
      ? new HumanoidMotionController(...SOMA_RIG.ground(p), SOMA_RIG.heading(p))
      : new HumanoidMotionController(0, 0, 0);
    c.gait = this.gait;
    c.onError = (e) => (this.onError ? this.onError(e) : console.error('HumanoidMotionBlender:', e));
    this.controller = c;
    SOMA_SKELETON_INFO.world(c.pose, this._shownWorld);
    this._lastWorld.set(this._shownWorld);
    this.robot?.setPose(c.pose);
    if (this._pendingGoal) {
      c.moveTo(this._pendingGoal[0], this._pendingGoal[1], this.gait);
      this._pendingGoal = null;
    }
  }

  playAction(clipName, opts) {
    return this.controller?.playAction(clipName, opts) ?? false;
  }

  setLocomotionVelocity(speedMps, lateralRatio = 0, isGoalkeeper = false) {
    this.controller?.setLocomotionVelocity(speedMps, lateralRatio, isGoalkeeper);
  }

  update(dt) {
    const c = this.controller;
    if (!c) return;
    const clampedDt = Math.min(Math.max(dt || 0, 0), 0.1);
    c.update(clampedDt);
    const pose = c.pose;
    this._lastWorld.set(this._shownWorld);
    SOMA_SKELETON_INFO.world(pose, this._shownWorld);
    this._lastDt = clampedDt > 1e-6 ? clampedDt : 1 / 60;
    this.robot?.setPose(pose);
  }

  _toG1(point) {
    this.object.updateWorldMatrix(true, false);
    return G1Robot.ToG1(this.object.worldToLocal(_tmpA.copy(point)));
  }

  _toG1Direction(direction) {
    this.object.updateWorldMatrix(true, false);
    const o = this.object.worldToLocal(_tmpA.set(0, 0, 0)).clone();
    const d = this.object.worldToLocal(_tmpB.copy(direction)).sub(o);
    return Math.atan2(-d.z, d.x);
  }

  _fromG1Direction(angle) {
    this.object.updateWorldMatrix(true, false);
    const d = new THREE.Vector3(Math.cos(angle), 0, -Math.sin(angle));
    return d.transformDirection(this.object.matrixWorld);
  }

  moveTo(point, gait = this.gait) {
    this.gait = gait;
    this._drive.active = false;
    const g = this._toG1(point);
    if (this.controller) this.controller.moveTo(g[0], g[1], gait);
    else this._pendingGoal = g;
  }

  drive(direction, gait = this.gait) {
    const c = this.controller;
    if (!c) return;
    if (!direction || (direction.x === 0 && direction.z === 0)) {
      if (this._drive.active) c.stop();
      this._drive.active = false;
      return;
    }
    this.object.updateWorldMatrix(true, false);
    const origin = this.object.worldToLocal(_tmpA.set(0, 0, 0));
    const [ox, oy] = G1Robot.ToG1(origin);
    const [dx, dy] = this._toG1(direction);
    const angle = Math.atan2(dy - oy, dx - ox);
    const ahead = c.speedOf(gait) * (2 * c.lead + 0.5) + 3;
    const [gx, gy] = SOMA_RIG.ground(c.pose);
    const goal = [gx + Math.cos(angle) * ahead, gy + Math.sin(angle) * ahead];
    const d = this._drive;
    const turn = Math.abs(wrapAngle(angle - d.angle));
    if (!d.active || gait !== d.gait || turn > 0.20) {
      Object.assign(d, { active: true, angle, gait });
      c.moveTo(goal[0], goal[1], gait);
    } else {
      c.goal = goal;
    }
  }

  stop() {
    this._drive.active = false;
    this._pendingGoal = null;
    this.controller?.stop();
  }

  cancelInteraction() {}
  setObstacles() {}
  standUp() { this.controller?.standUp(); }

  getPosition(target = new THREE.Vector3()) {
    const pose = this.controller?.pose;
    if (pose) G1Robot.FromG1(...SOMA_RIG.ground(pose), 0, target);
    else target.set(0, 0, 0);
    return this.object.localToWorld(target);
  }

  getGoal(target = new THREE.Vector3()) {
    const goal = this.controller?.goal ?? this._pendingGoal;
    if (!goal) return null;
    return this.object.localToWorld(G1Robot.FromG1(goal[0], goal[1], 0, target));
  }

  jointPosition(name, target = new THREE.Vector3()) {
    const j = SOMA_SKELETON_INFO.index(name);
    if (j < 0) return null;
    const w = this._shownWorld;
    return this.object.localToWorld(target.set(w[j * 7], w[j * 7 + 1], w[j * 7 + 2]));
  }

  jointVelocity(name, target = new THREE.Vector3()) {
    const j = SOMA_SKELETON_INFO.index(name);
    if (j < 0) return null;
    const a = this._shownWorld;
    const b = this._lastWorld;
    const o = j * 7;
    const now = this.object.localToWorld(target.set(a[o], a[o + 1], a[o + 2]));
    const before = this.object.localToWorld(_tmpB.set(b[o], b[o + 1], b[o + 2]));
    return now.sub(before).divideScalar(this._lastDt);
  }

  dispose() {
    if (this.controller) this._lastPose = Float32Array.from(this.controller.pose);
    this.controller = null;
  }
}

// Startup helper no longer needed when unified blender runs natively on both desktop & mobile
export function createStartupLocomotionState() {
  return { blend: 0 };
}
export function blendStartupLocomotionPose({ neuralPose }) {
  return neuralPose;
}
export { HumanoidMotionCharacter as MobileSomaCharacter, HumanoidMotionController as MobileSomaController };
