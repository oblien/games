// How wolves sneak, bears sit at the table and Šarko is happy. One pose for every entry of BEAST_MODES.
import { Euler, Vector3 } from 'three';
import { footCycle } from '../../engine/gait.js';
import { TAU, clamp, lerp, smooth } from '../../engine/kit.js';

const KEYS = ['y', 'z', 'pitch', 'yaw', 'roll', 'sy', 'tp', 'tr', 'ty', 'th', 'hp', 'hw', 'hr', 'hy', 'hz', 'jaw', 'lid', 'ears', 'tail', 'wag', 'gait', 'free', 'brow', 'high', 'shrink', 'fx', 'fy', 'fz', 'gx', 'gy', 'gz', 'bz'];
const blank = () => Object.fromEntries(KEYS.map((k) => [k, ['sy', 'lid', 'gait', 'shrink'].includes(k) ? 1 : 0]));

/** Sitting on the haunches: chest up, hind paws in front. f: how upright */
const haunches = (p, F, f = 0.75) => Object.assign(p, { gait: 0, pitch: -f, y: -F.tall * 0.3, z: -0.06, hp: f * 0.92, bz: 0.55 });
const MODES = {
  run(p, { cycle, r }) {
    const s = Math.sin(cycle * TAU);
    Object.assign(p, { pitch: 0.13 * s * r, y: p.y + 0.05 * r * Math.cos(cycle * TAU), hp: 0.1 - 0.1 * s * r, jaw: 0.35, ears: 0.5, tail: 0.15 });
  },
  sneak(p, { k, F, cycle }) {
    // Belly to the ground, paws lifted much too high, looks left and right
    Object.assign(p, { y: -F.tall * 0.3 + 0.015 * Math.sin(cycle * TAU * 2), pitch: 0.1, hp: 0.12, hy: -0.12, hz: 0.06, hw: 0.55 * Math.sin(k * 1.9) ** 3, high: 1.4, lid: 0.55, ears: -0.4, tail: -0.35, wag: 0.12 * Math.sin(k * 3), jaw: 0.12 });
  },
  grab(p, { k, F }) {
    const s = Math.sin(k * 16);
    Object.assign(p, { y: -F.tall * 0.16, pitch: 0.24, z: 0.08 * s, hp: 0.15, hw: 0.38 * s, jaw: 0.5 + 0.5 * Math.abs(s), lid: 0.8, ears: 0.9, tail: 0.5, wag: 0.4 * s, brow: 1 });
  },
  drag(p, { k, F }) {
    const s = Math.sin(k * 7);
    Object.assign(p, { y: -F.tall * 0.14, pitch: 0.3, z: -0.04 - 0.05 * s, hp: 0.3, hy: -0.08, hw: 0.14 * s, jaw: 0.35, lid: 0.7, ears: 0.7, tail: 0.55, wag: 0.3 * Math.sin(k * 11), roll: 0.05 * s, brow: 1 });
  },
  flinch(p, { t, k, F }) {
    const s = Math.exp(-t * 4);
    Object.assign(p, { gait: 0.3, pitch: -0.38 * s - 0.08, y: -F.tall * 0.24, z: -0.16, hp: 0.4, hw: 0.8, hy: -0.08, lid: 0.12, ears: 1.3, jaw: 0.3, tail: -0.9, roll: 0.03 * Math.sin(k * 40), fy: 0.24 * s, fz: 0.1 });
  },
  flee(p, { cycle, r, k }) {
    const s = Math.sin(cycle * TAU);
    Object.assign(p, { pitch: 0.16 * s * r, y: p.y + 0.06 * r * Math.cos(cycle * TAU), hp: -0.12, hw: 0.35 * Math.sin(k * 3), jaw: 0.9, lid: 1.35, ears: 1.4, tail: -1.15, brow: -1 });
  },
  sit(p, { k, F }) {
    haunches(p, F);
    Object.assign(p, { hw: 0.35 * Math.sin(k * 0.9), jaw: 0.25 + 0.1 * Math.sin(k * 6), tail: 0.1, wag: 0.5 * Math.sin(k * 6) });
  },
  swat(p, c) {
    MODES.sit(p, c);
    const s = smooth(c.t / 0.14), b = smooth((c.t - 0.25) / 0.3), q = s * (1 - b);
    Object.assign(p, { yaw: lerp(0.45, -0.7, s) * (1 - b * 0.7), jaw: 1, brow: 1, lid: 0.8, fx: lerp(-0.25, 0.55, s) * (1 - b), fy: lerp(0.35, 0.15, s), fz: 0.35 + 0.35 * q, ears: 0.8 });
  },
  eat(p, c) {
    MODES.sit(p, c);
    const s = Math.abs(Math.sin(c.k * 8));
    Object.assign(p, { hp: p.hp + 0.28 + 0.06 * s, hw: 0.08 * Math.sin(c.k * 4), jaw: 0.75 * s, lid: 0.45, brow: -0.5 });
  },
  star(p, { t, k }) {
    Object.assign(p, { gait: 0, free: 1, tp: -k * 13, ty: k * 4, th: 24 * t * t + 5 * t, jaw: 1, lid: 1.4, ears: -0.6, tail: 1, shrink: clamp(1.25 - t * 0.95, 0.02, 1), brow: -1 });
  },
  bark(p, { k, F }) {
    const s = Math.max(0, Math.sin(k * 13));
    Object.assign(p, { y: 0.03 * s, pitch: -0.14 * s + 0.08, z: 0.05 * s, hp: -0.18 - 0.16 * s, jaw: 1.1 * s, ears: -0.3, tail: 0.95, wag: 0.5 * Math.sin(k * 21), lid: 1, brow: 0.7, gait: 0.6 });
    void F;
  },
  idle(p, { k }) {
    Object.assign(p, { hw: 0.4 * Math.sin(k * 0.8), hp: -0.05 + 0.05 * Math.sin(k * 1.7), jaw: 0.3 + 0.1 * Math.sin(k * 7), tail: 0.5, wag: 0.7 * Math.sin(k * 9), y: 0.006 * Math.sin(k * 3) });
  },
  wave(p, c) {
    haunches(p, c.F, 1.1);
    const s = Math.sin(c.k * 9);
    Object.assign(p, { hw: 0.2, hr: 0.12, jaw: 0.5, brow: -0.8, fx: -0.12 + 0.2 * s, fy: 0.75, fz: 0.15, lid: 0.75, wag: 0.5 * s });
  },
  howl(p, { k, F, t }) {
    haunches(p, F, 0.82);
    Object.assign(p, { hp: lerp(0.6, -0.55, smooth(t / 0.35)), jaw: 0.75 + 0.15 * Math.sin(k * 5), lid: 0.08, ears: 0.9, tail: -0.2, sy: 1.04 });
  },
};

const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), pole = new Vector3(), e = new Euler(), down = new Vector3(0, -1, 0);
export const newBeastState = (seed) => ({ seed, mode: '', since: 0, fade: 9, from: blank(), pose: blank(), shown: null, cycle: seed, pace: 0, run: 0, turn: 0, speed: 0, x: NaN, z: 0, yaw: 0, back: 0 });

export function followBeast(o, row, F, size, yaw, dt) {
  if (dt <= 0) return;
  const dx = row.x - o.x, dz = row.z - o.z, far = Math.hypot(dx, dz);
  if (!(far < 2.5)) o.speed = 0;
  else {
    const spin = Math.atan2(Math.sin(yaw - o.yaw), Math.cos(yaw - o.yaw)) / dt, ahead = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    o.speed = lerp(o.speed, far / dt, 1 - Math.exp(-dt * 14));
    o.turn = lerp(o.turn, clamp(spin, -7, 7), 1 - Math.exp(-dt * 8));
    o.pace = lerp(o.pace, clamp(o.speed / 0.9), 1 - Math.exp(-dt * 13));
    o.run = lerp(o.run, smooth((o.speed - 2.3) / 2), 1 - Math.exp(-dt * 9));
    // Backwards while dragging: the legs know
    o.cycle += (ahead < 0 ? -1 : 1) * (far / (F.stride * size * lerp(0.6, 1.5, smooth(o.speed / 6))));
  }
  o.x = row.x;
  o.z = row.z;
  o.yaw = yaw;
}
function joint(from, to, l1, l2, out) {
  d.subVectors(to, from);
  let len = Math.max(1e-3, d.length());
  const full = l1 + l2 - 0.004;
  if (len > full) {
    to.copy(from).addScaledVector(d, full / len);
    len = full;
  }
  d.multiplyScalar(1 / Math.max(1e-3, d.length()));
  const k = clamp((l1 * l1 - l2 * l2 + len * len) / (2 * len), 0.01, l1), h = Math.sqrt(Math.max(1e-6, l1 * l1 - k * k));
  pole.addScaledVector(d, -pole.dot(d)).normalize();
  return out.copy(from).addScaledVector(d, k).addScaledVector(pole, h);
}
function stretch(part, from, to) {
  d.subVectors(to, from);
  const l = Math.max(1e-3, d.length());
  part.position.copy(from);
  part.scale.y = l;
  part.quaternion.setFromUnitVectors(down, d.multiplyScalar(1 / l));
}

export function poseBeast(rig, o, row, size, k0, dt) {
  const { frame: F } = rig, p = o.pose, k = k0 + o.seed * 5.1, w = o.pace, r = o.run;
  if (row.mode !== o.mode) {
    Object.assign(o.from, o.shown ?? p);
    o.fade = 0;
    o.since = k0;
    o.mode = row.mode;
  }
  for (const key of KEYS) p[key] = 0;
  p.sy = p.lid = p.gait = p.shrink = 1;
  p.y = 0.018 * w * Math.cos(o.cycle * TAU * 2);
  p.roll = -0.05 * o.turn * w;
  p.hw = clamp(o.turn * 0.14, -0.5, 0.5);
  (MODES[row.mode] ?? MODES.run)(p, { k, t: k0 - o.since, w, r, F, cycle: o.cycle });
  // A slow walk in a running mode is a trot with the head up.
  const blink = (k * 0.8) % 3.1;
  if (blink < 0.13) p.lid *= Math.abs(blink - 0.065) / 0.065;
  o.fade += dt;
  const span = row.mode === 'swat' || row.mode === 'flinch' || row.mode === 'star' ? 0.05 : 0.18;
  if (!o.shown) o.shown = { ...p };
  else if (o.fade < span) {
    const f = smooth(o.fade / span);
    for (const key of KEYS) o.shown[key] = lerp(o.from[key], p[key], f);
  } else Object.assign(o.shown, p);
  apply(rig, o, o.shown, size, k);
}
function apply(rig, o, p, size, k) {
  const { frame: F, root, tumble, inner, body, head, eye, brow, ears, jaw, tail, legs, kind } = rig;
  root.scale.set(size * p.shrink, size * p.sy * p.shrink, size * p.shrink);
  tumble.position.set(0, F.tall + p.th / size, 0);
  tumble.rotation.set(p.tp, p.ty, p.tr, 'YXZ');
  inner.position.y = -F.tall;
  body.position.set(0, F.tall + p.y, p.z);
  body.rotation.set(p.pitch, p.yaw, p.roll, 'YXZ');
  head.position.set(0, F.neck[0] + p.hy, F.neck[1] + p.hz);
  head.rotation.set(p.hp, p.hw, p.hr, 'YXZ');
  eye.scale.y = clamp(p.lid, 0.07, 1.4);
  brow.position.y = 0.245 + 0.03 * -p.brow;
  ears.forEach((o2, i) => { const d2 = i ? 1 : -1; if (kind === 'dog') o2.rotation.set(0, 0, d2 * (0.5 * Math.max(0, -p.ears) + 0.35 * o.run + 0.08 * Math.sin(k * 9) * o.pace)); else o2.rotation.set(-0.75 * Math.max(0, p.ears), d2 * 0.4 * Math.max(0, p.ears), -d2 * 0.18 * p.ears); });
  jaw.rotation.x = 0.62 * clamp(p.jaw, 0, 1.2);
  tail[0].rotation.set(0.75 * p.tail * 0.9 - (kind === 'wolf' ? 0.55 : 0), p.wag, 0);
  if (tail[1]) tail[1].rotation.set(0.45 * p.tail, p.wag * 0.8, 0);
  legs.forEach((L, i) => {
    const { side, front } = L, phase = o.run > 0.5 ? (front > 0 ? 0 : 0.45) + (side > 0 ? 0.08 : 0) : front * side > 0 ? 0 : 0.5;
    const f = footCycle(o.cycle + phase, lerp(0.56, 0.34, o.run), F.stride * 0.66), go = o.pace * p.gait, reach = front > 0 ? F.reach : -F.back;
    a.set(side * F.stance * 0.85, -0.04, reach).applyQuaternion(body.quaternion).add(body.position);
    b.set(side * F.stance, 0.05 * (kind === 'bear' ? 1.6 : 1) + f.lift * go * (0.1 + 0.08 * o.run + 0.12 * p.high), reach + 0.3 * Math.tanh(f.z / 0.3) * go);
    if (p.bz && front < 0) b.set(side * F.stance * 1.35, 0.07 * (kind === 'bear' ? 1.8 : 1), reach + p.bz * F.tall * 1.25);
    else if (p.bz) {
      // Front paws of a sitting animal: straight down for wolves, on the belly for the bear
      if (kind === 'bear') b.set(side * 0.24, -0.16, 0.62).applyQuaternion(body.quaternion).add(body.position).add(d.set(0, -0.22, 0.12));
      else b.set(side * F.stance * 0.9, 0.05, F.reach * 0.82);
    }
    if (p.free) {
      e.set(front * -0.9 + Math.sin(k * 21 + i * 1.7) * 0.4, 0, side * 0.7);
      b.set(0, -(F.l1 + F.l2) * 0.85, 0).applyEuler(e).applyQuaternion(body.quaternion).add(a);
    }
    if (front > 0 && side < 0 && (p.fx || p.fy || p.fz)) b.set(side * F.stance + p.fx * -1, a.y + p.fy - 0.1, a.z + p.fz);
    pole.set(side * (kind === 'bear' ? 0.5 : 0.1), 0, front > 0 ? -1 : 1);
    joint(a, b, F.l1, F.l2, c);
    stretch(L.thigh, a, c);
    stretch(L.shin, c, b);
    L.paw.position.copy(b);
    L.paw.rotation.set(p.bz && front < 0 ? -0.75 : 0.5 * f.lift * go, side * 0.1, 0);
  });
}
