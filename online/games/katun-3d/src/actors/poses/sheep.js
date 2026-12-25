// How sheep move and what they think about it. One pose for every entry of ANIMAL_MODES.
import { Euler, Quaternion, Vector3 } from 'three';
import { footCycle } from '../../engine/gait.js';
import { TAU, clamp, lerp, smooth } from '../../engine/kit.js';

const KEYS = ['y', 'z', 'pitch', 'yaw', 'roll', 'sx', 'sy', 'sz', 'tp', 'tr', 'ty', 'th', 'hx', 'hy', 'hz', 'hp', 'hw', 'hr', 'ears', 'jaw', 'lid', 'tail', 'tuck', 'kick', 'spread', 'gait', 'brow', 'paw'];
const blank = () => Object.fromEntries(KEYS.map((k) => [k, ['sx', 'sy', 'sz', 'lid', 'gait'].includes(k) ? 1 : 0]));
const wave = (t, a, b) => smooth((Math.sin(t) - a) / (b - a));

/** p: pose, k: clock with a personal offset, t: seconds in this mode, w: pace 0..1, r: run 0..1, F: frame */
const MODES = {
  graze(p, { k, F }) {
    // Mostly eating, now and then a look around
    const down = wave(k * 0.55, -0.55, -0.25);
    Object.assign(p, { hp: lerp(0.0, 1.15, down) + 0.06 * Math.sin(k * 9) * down, hy: -down * (F.leg + 0.12), hz: down * 0.06, pitch: 0.1 * down, hw: lerp(0.6 * Math.sin(k * 0.8), 0.18 * Math.sin(k * 1.7), down), jaw: 0.35 * Math.max(0, Math.sin(k * 9)), tail: 0.5 * wave(k * 1.3, 0.7, 0.9) * Math.sin(k * 30) });
  },
  walk(p, { k }) {
    Object.assign(p, { hp: 0.05, tail: 0.15 * Math.sin(k * 8) });
  },
  flee(p, { k, r, cycle }) {
    const s = Math.sin(cycle * TAU);
    Object.assign(p, { hp: -0.25 + 0.12 * s, hy: 0.05, ears: 1, jaw: 0.55 + 0.45 * Math.sin(k * 14), lid: 1.35, pitch: 0.2 * s * r, y: p.y + 0.05 * r, tail: 0.6 * Math.sin(k * 21) });
  },
  carried(p, { k, t }) {
    const pop = 1 + 0.25 * Math.exp(-t * 9) * Math.sin(t * 34);
    Object.assign(p, { gait: 0, kick: 1, tuck: 0.35, hp: -0.18 + 0.1 * Math.sin(k * 5), hw: 0.5 * Math.sin(k * 2.7), hr: 0.12 * Math.sin(k * 4), ears: 0.4, jaw: 0.5 * wave(k * 2.2, 0.2, 0.6), lid: 1.35, roll: 0.06 * Math.sin(k * 11), sy: pop, sx: 1 / Math.sqrt(pop), tail: 0.5 * Math.sin(k * 23) });
  },
  air(p, { k, t }) {
    Object.assign(p, { gait: 0, spread: 1, kick: 0.25, tp: 0.25 - 0.9 * t, tr: 0.25 * Math.sin(k * 5), hp: -0.35, ears: -1.1, jaw: 1, lid: 1.45, sz: 1.08, tail: 1 });
  },
  float(p, { k }) {
    Object.assign(p, { gait: 0, kick: 1.4, tuck: 0.4, hp: -0.55 + 0.1 * Math.sin(k * 4), hy: 0.13, hw: 0.4 * Math.sin(k * 2.2), ears: -0.4, jaw: 0.6 + 0.5 * Math.sin(k * 7), lid: 1.4, pitch: -0.14 + 0.08 * Math.sin(k * 3.1), roll: 0.14 * Math.sin(k * 2.3) });
  },
  drag(p, { k }) {
    // Pulled away by the tail, front hooves plough the ground
    Object.assign(p, { gait: 0, tp: 0.34, th: 0.1, spread: 0.55, kick: 0.75, hp: -0.75, hy: 0.06, hw: 0.45 * Math.sin(k * 6), ears: -0.8, jaw: 0.9 + 0.3 * Math.sin(k * 15), lid: 1.45, roll: 0.16 * Math.sin(k * 9), sz: 1.12, sx: 0.94 });
  },
  hop(p, { k, t }) {
    Object.assign(p, { gait: 0, tuck: 0.8, tp: lerp(-0.42, 0.4, smooth(t / 0.6)), hp: -0.15, ears: -0.9, lid: 1.2, jaw: 0.3, sy: 1.06, sx: 0.96, tail: Math.sin(k * 20) });
  },
  follow(p, { k, cycle, w }) {
    Object.assign(p, { y: p.y + 0.07 * Math.abs(Math.sin(cycle * TAU)) * w, hp: -0.3, ears: 0.3 * Math.sin(k * 6), jaw: 0.6 * wave(k * 3.1, 0.55, 0.8), lid: 1.15, tail: 0.9 * Math.sin(k * 26) });
  },
  stare(p, { k }) {
    // Looks straight at you. Chews. Judges.
    Object.assign(p, { hp: -0.22, hy: 0.05, hr: 0.2 * wave(k * 0.7, 0.3, 0.6) - 0.1, hw: 0, jaw: 0.3 * Math.max(0, Math.sin(k * 7)), lid: 1.1, ears: 0.25 * Math.sin(k * 0.9) });
  },
  sleep(p, { k, F }) {
    const b = Math.sin(k * 1.6);
    Object.assign(p, { gait: 0, y: -F.leg * 0.86, tuck: 1, hp: 0.5, hy: -0.18, hw: 0.75, hz: -0.05, lid: 0.05, ears: 0.6, sy: 1 + 0.035 * b, sx: 1 - 0.015 * b, jaw: 0.12 * Math.max(0, b) });
  },
  scrape(p, { k, t }) {
    const s = (k * 3.4) % 1;
    Object.assign(p, { hp: 0.72, hy: -0.16, hz: 0.05, pitch: 0.16, z: -0.05 + 0.015 * Math.sin(k * 40), paw: s < 0.5 ? smooth(s * 2) : 1 - smooth(s * 2 - 1), ears: 1, jaw: 0.1, lid: 0.75, brow: 1, tail: Math.sin(k * 30) * 0.5, sy: 1 - 0.04 * Math.min(1, t * 3) });
  },
  charge(p, { cycle, r }) {
    Object.assign(p, { hp: 0.86, hy: -0.12, hz: 0.12, pitch: 0.12 + 0.12 * Math.sin(cycle * TAU) * r, ears: 1.2, lid: 0.7, brow: 1.2, tail: 1, sz: 1.06 });
  },
  dazed(p, { k, F }) {
    Object.assign(p, { gait: 0, y: -F.leg * 0.42, pitch: -0.42, spread: 0.45, hp: 0.35 + 0.18 * Math.sin(k * 5), hw: 0.4 * Math.cos(k * 5), hr: 0.35 * Math.sin(k * 5), ears: 0.8, lid: 0.38, jaw: 0.5, roll: 0.09 * Math.sin(k * 5) });
  },
  tug(p, { k }) {
    // Somebody holds each end
    const s = 0.5 + 0.5 * Math.sin(k * 6.5);
    Object.assign(p, { gait: 0, th: 0.55, sz: 1.28 + 0.16 * s, sx: 0.86, sy: 0.86, kick: 1.2, spread: 0.4, hp: -0.1, ears: -1, lid: 1.5, jaw: 1, roll: 0.07 * Math.sin(k * 23) });
  },
  lost() {},
};

const a = new Vector3(), b = new Vector3(), d = new Vector3(), e = new Euler(), q = new Quaternion(), down = new Vector3(0, -1, 0);
export const newSheepState = (seed) => ({ seed, mode: '', since: 0, fade: 9, from: blank(), pose: blank(), shown: null, cycle: seed, pace: 0, run: 0, turn: 0, speed: 0, x: NaN, z: 0, yaw: 0, sq: 1, sv: 0, swing: 0, sw: 0 });

export function followSheep(o, row, F, size, dt) {
  if (dt <= 0) return;
  const far = Math.hypot(row.x - o.x, row.z - o.z);
  if (!(far < 2.5)) o.speed = 0;
  else {
    const spin = Math.atan2(Math.sin(row.yaw - o.yaw), Math.cos(row.yaw - o.yaw)) / dt;
    o.speed = lerp(o.speed, far / dt, 1 - Math.exp(-dt * 15));
    o.turn = lerp(o.turn, clamp(spin, -8, 8), 1 - Math.exp(-dt * 9));
    o.pace = lerp(o.pace, clamp(o.speed / 0.8), 1 - Math.exp(-dt * 14));
    o.run = lerp(o.run, smooth((o.speed - 1.9) / 1.6), 1 - Math.exp(-dt * 10));
    o.cycle += far / (F.stride * size * lerp(0.75, 1.9, smooth(o.speed / 5)));
  }
  o.x = row.x;
  o.z = row.z;
  o.yaw = row.yaw;
  o.sv += ((1 - o.sq) * 240 - o.sv * 13) * dt;
  o.sq = clamp(o.sq + o.sv * dt, 0.65, 1.35);
  o.sw += (-o.swing * 90 - o.sw * 4 + o.turn * 3 + Math.sin(o.cycle * TAU * 2) * 26 * o.pace) * dt;
  o.swing = clamp(o.swing + o.sw * dt, -1, 1);
}

/** @param {any} rig makeSheep() @param {{full?:boolean, shorn?:boolean, size:number}} look */
export function poseSheep(rig, o, row, look, k0, dt) {
  const { frame: F } = rig, p = o.pose, k = k0 + o.seed * 7.3, w = o.pace, r = o.run;
  if (row.mode !== o.mode) {
    Object.assign(o.from, o.shown ?? p);
    o.fade = 0;
    o.since = k0;
    if (row.mode === 'carried' || row.mode === 'tug') o.sv += 5;
    else if (o.mode === 'air') o.sv -= 6;
    o.mode = row.mode;
  }
  for (const key of KEYS) p[key] = 0;
  p.sx = p.sy = p.sz = p.lid = p.gait = 1;
  p.y = (0.012 + 0.05 * r) * w * Math.cos(o.cycle * TAU * 2 + 0.6);
  p.pitch = 0.05 * w * Math.sin(o.cycle * TAU * 2);
  p.roll = -0.04 * o.turn * w + 0.05 * w * (1 - r) * Math.sin(o.cycle * TAU);
  p.hw = clamp(o.turn * 0.16, -0.5, 0.5);
  p.hp = -0.06;
  p.ears = 0.25 * r + 0.1 * Math.sin(k * 1.3);
  (MODES[row.mode] ?? MODES.walk)(p, { k, t: k0 - o.since, w, r, F, cycle: o.cycle });
  const blink = (k * 0.9) % 3.3;
  if (blink < 0.14) p.lid *= Math.abs(blink - 0.07) / 0.07;
  o.fade += dt;
  const span = row.mode === 'air' || row.mode === 'carried' ? 0.07 : 0.16;
  if (!o.shown) o.shown = { ...p };
  else if (o.fade < span) {
    const f = smooth(o.fade / span);
    for (const key of KEYS) o.shown[key] = lerp(o.from[key], p[key], f);
  } else Object.assign(o.shown, p);
  apply(rig, o, o.shown, look, k);
}
function apply(rig, o, p, look, k) {
  const { frame: F, root, tumble, inner, body, coat, extra, tail, head, eye, ears, jaw, legs, tall } = rig, s = o.sq, fat = look.full ? 1 : 0;
  root.scale.set(look.size / Math.sqrt(s), look.size * s, look.size / Math.sqrt(s));
  tumble.position.set(0, tall + p.th, 0);
  tumble.rotation.set(p.tp, p.ty, p.tr, 'YXZ');
  inner.position.y = -tall;
  body.position.set(0, tall + p.y, p.z);
  body.rotation.set(p.pitch, p.yaw, p.roll, 'YXZ');
  coat.scale.set(p.sx * (1 + 0.24 * fat), p.sy * (1 + 0.12 * fat), p.sz * (1 + 0.05 * fat));
  coat.position.y = -0.045 * fat;
  for (const m of rig.marks) m.scale.set(p.sx * (1 + 0.15 * fat), p.sy * (1 + 0.04 * fat), p.sz);
  if (extra.udder) extra.udder.position.y = -0.1 * fat;
  if (extra.bell) extra.bell.rotation.set(0.25 * Math.sin(k * 5) * o.pace - p.pitch, 0, o.swing * 0.9);
  tail.rotation.set(0.2, p.tail * 0.5, p.tail);
  tail.position.z = -F.body[2] * 1.1 * p.sz;
  head.position.set(p.hx, F.up + p.hy, F.far * p.sz + p.hz);
  head.rotation.set(p.hp, p.hw, p.hr, 'YXZ');
  eye.scale.y = clamp(p.lid, 0.07, 1.4);
  ears.forEach((o2, i) => { const d2 = i ? 1 : -1; o2.rotation.set(0, d2 * 0.35 * Math.max(0, p.ears), -d2 * (0.35 * p.ears + 0.12 - 0.3 * Math.max(0, -p.ears)) - d2 * (p.ears < 0 ? 0.5 * p.ears : 0) * -1.4); });
  jaw.scale.set(1, Math.max(0.05, p.jaw * 1.35), 1);
  jaw.visible = p.jaw > 0.05;
  if (extra.brows) extra.brows.forEach((o2, i) => { o2.rotation.z = (i ? -1 : 1) * -0.3 * p.brow; o2.position.y = 0.115 - 0.022 * p.brow; });
  q.copy(body.quaternion);
  legs.forEach((L, i) => {
    const { side, front } = L, phase = o.run > 0.5 ? (front > 0 ? 0 : 0.42) + (side > 0 ? 0.07 : 0) : front * side > 0 ? 0 : 0.5;
    const f = footCycle(o.cycle + phase, lerp(0.55, 0.34, o.run), F.stride * 0.7), go = o.pace * p.gait;
    a.set(side * F.stance * 0.82, -F.body[1] * 0.5, front * F.reach).applyQuaternion(q).add(body.position);
    const swing = Math.sin(k * 17 + i * 1.7) * p.kick;
    b.set(side * (F.stance + 0.05 * p.spread), 0.025 + f.lift * go * lerp(0.09, 0.16, o.run), front * F.reach + 0.2 * Math.tanh(f.z / 0.2) * go);
    if (p.gait < 1) {
      // Feet off the ground: they belong to the body now
      e.set(front * (p.spread * -0.75) + swing * 0.55 + (front > 0 ? -1 : 1) * p.tuck * 0.9, 0, side * (0.16 + 0.3 * p.spread + p.tuck * 0.18), 'YXZ');
      d.set(0, -F.leg * (1 - 0.45 * p.tuck), 0).applyEuler(e).applyQuaternion(q).add(a);
      b.lerp(d, 1 - p.gait);
      if (b.y < 0.02 && p.th <= 0 && Math.abs(p.tp) < 0.1) b.y = 0.02;
    }
    if (p.paw && front > 0 && side > 0) b.set(side * F.stance, 0.03 + 0.13 * Math.sin(p.paw * Math.PI), F.reach + 0.18 - 0.34 * p.paw);
    d.subVectors(b, a);
    const l = Math.max(0.03, d.length());
    L.bone.position.copy(a);
    L.bone.scale.y = l;
    L.bone.quaternion.setFromUnitVectors(down, d.multiplyScalar(1 / l));
  });
}
