// The pose of one figure as 48 numbers, how the walk and the sabre fill them, and how pose sheets (acts.js) change them. No drawing here.
//
// Figure space: feet on y = 0, looks along +z, its right hand (the sword hand) is at -x. Standing hip height 35, shoulder 18.4 above the hip, arm 23.8 long.
// Hands and head are given in the frame of the coat (origin at the hip), feet and blade in the frame of the figure.
// Formulas of the walk and the sword from the original 3D edition (MIT, (c) 2026 Stevan Bogosavljevic).
import { TAU, mix } from '../kit/matter.js';
import { clamp, smooth } from '../kit/original.js';
import { turnTo } from './gait.js';

export const J = { root: 0, hip: 7, body: 10, head: 13, footR: 16, footL: 21, handR: 26, elbowR: 29, handL: 32, elbowL: 35, blade: 38, cape: 41, knees: 44, squash: 46, width: 47 };
export const JOINTS = 48;
/** Length of every field, root = x, y, z, spin, pitch, roll, height of the pivot */
const SIZE = { root: 7, hip: 3, body: 3, head: 3, footR: 5, footL: 5, handR: 3, elbowR: 3, handL: 3, elbowL: 3, blade: 3, cape: 3, knees: 2, squash: 1, width: 1 };
export const createJoints = () => new Float64Array(JOINTS);

/**
 * Walk, run, stand, strikes, guard, dash, guns: the original movement.
 * @param {Float64Array} out @param {object} e description of drawFighter @param {import('./gait.js').Gait} p @param {number} time s, for breathing
 * @returns {{active:number, run:number, step:number, dash:number, brace:number, air:number[], plant:number}} what the painter needs besides
 */
export function solve(out, e, p, time, woman) {
  const gun = e.gun ?? 0, lookout = e.pose === 'lookout', kneel = e.pose === 'kneel', fallen = e.pose === 'fallen', saddle = e.pose === 'saddle', posed = lookout || kneel || fallen || saddle;
  const { phase, yaw, strike } = p, power = strike.power, hurt = p.hurt * (1 - 0.46 * power), armed = !gun && !e.drum, lunge = p.lunge, brace = gun ? 0 : p.brace * (1 - power), off = turnTo(yaw, p.stride);
  const active = posed ? 0 : p.activity, stand = armed && !posed ? 1 - active : 0, run = p.run * active, dash = e.charging ? 0 : lunge, step = active * (1 - 0.93 * dash);
  const swing = Math.cos((phase + 0.068) * TAU) * step * (1 - 0.39 * power), hipTurn = 0.34 * Math.sin(off * 2) * step - 0.128 * swing * Math.cos(off);
  const sway = Math.sin((phase + 0.04) * TAU) * step * (1.63 - 0.82 * run) - p.bank * 1.35 - stand * strike.shift * 0.23, breath = Math.sin(time * 2.31) * (0.34 - 0.17 * active);
  const fall = e.fall ?? (fallen ? 1 : 0), lying = smooth((fall - 0.07) / 0.66), kick = gun ? smooth(p.kick) : 0, across = gun || lookout || fallen ? 0 : p.across * (1 - brace) * (1 - dash);
  const crouch = kneel ? 17 : fallen ? 5 + lying * 4 : stand * 1.83 + active * (1.67 + p.run * 2.13) + 4.8 * lunge + brace * 2.62 + strike.lower + hurt * 1.19;
  const leap = dash * Math.sin(Math.PI * (e.dash ?? 0)), hip = 36.75 - crouch + Math.cos((phase - 0.406) * TAU * 2) * (0.78 + 1.02 * p.run) * step + leap * 2.48;
  const shift = strike.shift + lunge * 3.22 - hurt * 2.42, tense = Math.max(power, brace), sin = Math.sin(off), cos = Math.cos(off), air = [0, 0];
  set(out, J.root, 0, lying * 7.5 + leap * 3.1, 0, 0, -lying * 1.46, -lying * 0.37, 0);
  set(out, J.hip, sway, hip, shift);
  for (const side of [-1, 1]) {
    const right = side < 0, d = p.foot(right), lift = d.air * step, along = d.along * step, wide = lookout ? 7.01 : 5.42 + 1.23 * mix(tense, 1, stand) - step * (1.47 + 0.56 * p.run), i = right ? J.footR : J.footL;
    const flex = d.flex * step + (right ? -0.18 : 1.02) * dash + (kneel && right ? 1.32 : 0);
    air[right ? 0 : 1] = lift;
    if (saddle) set(out, i, side * 13.46, hip - 21.61, 7.91);
    else if (kneel) set(out, i, side * 6.24, 2.79, right ? -17.43 : 17.87);
    else {
      set(out, i, side * wide + sin * along * 0.82 + side * Math.abs(sin) * (2.95 * step + 2.7 * lift), 2.81 + d.lift * step + (right ? 5.08 : 9.1) * dash + (right ? 0 : 4.7) * lying,
        cos * along + (lookout ? -side * 5.8 : -side * (3.2 + 4.6 * mix(tense, 1, stand)) * (1 - active)) - side * (right ? 10.4 : 16.8) * dash + side * 7.8 * lying + 0.81 * strike.shift * (1 - stand));
      if (!fallen) out[i + 1] = Math.max(out[i + 1], 2.76 * Math.cos(flex) + (flex > 0 ? 6.3 : -2.1) * Math.sin(flex));
    }
    out[i + 3] = mix(side * (0.144 + tense * 0.19), right ? -0.1 : 0.58, stand) + hipTurn + 0.24 * sin * step;
    out[i + 4] = flex;
    out[J.knees + (right ? 0 : 1)] = side * (0.242 + tense * 0.174) + hipTurn;
  }
  const twist = (0.28 * across + 0.158 * stand * (1 - p.brace) * (1 - across)) * (1 - power) + (gun === 2 ? -0.344 : gun ? -0.135 : 0.26 * brace + strike.twist) + (gun ? 0.068 : 0.176) * swing * cos - 0.104 * p.bank - 0.16 * hurt;
  const tilt = (e.lean ?? 0) + (0.092 * active + run * 0.148) * cos * (1 - power) + lunge * 0.58 * (1 - 0.74 * power) - hurt * 0.36 + (kneel ? 0.38 : saddle ? 0.18 : 0) + 0.112 * brace + strike.tilt - kick * 0.063;
  const roll = strike.roll + hurt * 0.223 + swing * 0.041 - 0.17 * p.bank - sin * step * 0.13 - dash * 0.14;
  out[J.hip + 1] = hip + breath;
  set(out, J.body, twist, tilt + 0.079, roll);
  set(out, J.head, lookout ? -0.19 + 0.16 * Math.sin(time * 0.69) : -twist * 0.8 + p.bank * 0.33 + 0.067 * Math.sin(time * 1.4) * (1 - active),
    lookout ? -0.086 + 0.062 * Math.cos(0.97 * time) : -0.122 - 0.72 * tilt - 0.32 * hurt + 0.034 * breath, lookout ? 0.041 : -0.62 * roll);
  set(out, J.cape, -twist * 0.29 - p.bank * 0.32, 0.17 + p.drive * 0.64 + lunge * 0.3 + 0.068 * Math.sin(time * 3.3) + swing * 0.067 - tilt * 0.21, 0.034 + 0.205 * p.bank - 0.047 * swing);
  // hands
  const butt = [-7.23, 16.72 + 1.24 * kick + swing * 0.58, 10.97 - 2.97 * kick], level = -0.019 - kick * 0.21 - tilt + swing * 0.049;
  for (const side of [-1, 1]) {
    const right = side < 0, i = right ? J.handR : J.handL;
    let k = [side * (11.74 + step * 1.72), -3.24 + step * 6.72 + run * 4.86 - side * 4.14 * swing, 2.1 + step * 3.21 - side * 12.57 * swing * cos];
    if (saddle && !right) k = [4.52, 7.22 + breath, 16.42];
    else if (e.drum) k = [side * 7.8, 10.23 + side * Math.sin(time * 16) * 4.67, 12.61];
    else if (lookout) k = right ? [-12.16, -3.76, 7.81 + breath] : [11.98, -2.94, 1.29 - 2 * breath];
    else if (gun === 2) k = right ? butt : [butt[0] + Math.sin(0.343) * 10.12 * Math.cos(level), butt[1] - 0.44 - 10.12 * Math.sin(level), butt[2] + Math.cos(0.343) * 10.12 * Math.cos(level)];
    else if (gun === 1 && right) k = [-7.44, 11.8 + kick * 5.81, 18.88 - 2.84 * kick];
    else if (e.shield && !right) k = [9.42, 10.71 + 1.49 * swing, 13.4];
    else if (right) {
      k = saddle ? [-14.8, 10.4 + breath, 13.64] : [-11.98 - 0.84 * step, 7.68 + 0.48 * breath + 1.41 * run + 1.91 * swing, 13.11 - 2.62 * step + swing * 3.06 * cos];
      k = blend(k, [1.23, 12.91, 15.32], across); k = blend(k, [-15.67, 4.12, 7.06], dash); k = blend(k, [-14.6, 9.04, 16.47 - 8.4 * p.inside], p.brace); k = blend(k, [strike.x, strike.y, strike.z], power);
    } else if (armed) {
      k = blend(k, [10.88, 6.31 + breath, 8.34], 1 - step); k = blend(k, [13.87, 12.41, 3.57], across); k = blend(k, [9.65, 12.55, 15.16], dash); k = blend(k, [7.62, 13.37, 10.91], p.brace);
      k = blend(k, [14.08, 8.34 + strike.shift * 0.59, 4.62 - strike.shift * 1.52], power);
    }
    if (!gun) k = blend(k, [side * 16.7, 6.39, 1.8], 0.54 * hurt * (1 - power) + 0.42 * lying);
    set(out, i, k[0], k[1], k[2]);
    const elbow = mix(-0.46 + 0.21 * across, strike.elbow, power);
    if (right && armed) set(out, J.elbowR, Math.sin(elbow), -Math.cos(elbow), -0.43); else set(out, right ? J.elbowR : J.elbowL, side * (gun ? 0.37 : 0.61), -0.94, -0.78);
  }
  const by = (rest, a, d, b, s) => mix(mix(mix(mix(rest, a, across), d, dash), b, p.brace), s, power);
  set(out, J.blade, by(lookout ? -0.42 : saddle ? -0.51 : -0.37 - 0.062 * swing + 0.06 * p.bank, 1.03, -0.63, 1.29, strike.yaw), by(lookout ? 2.35 + breath * 0.031 : saddle ? 0.51 : 0.61 + 0.34 * run - 0.046 * swing + 0.04 * breath, 1.19, 1.61, 1.18, strike.pitch), by(0.31, -0.55, 0.32, -0.43, strike.edge));
  out[J.squash] = 1; out[J.width] = woman ? 0.945 : 1.035;
  return { active, run, step, dash, brace, air, level, lying, kick, leap };
}
const set = (out, i, a, b, c, d, e, f, g) => { out[i] = a; out[i + 1] = b; if (c !== undefined) out[i + 2] = c; if (d !== undefined) out[i + 3] = d; if (e !== undefined) out[i + 4] = e; if (f !== undefined) out[i + 5] = f; if (g !== undefined) out[i + 6] = g; };
const blend = (a, b, n) => (n <= 0 ? a : [a[0] + (b[0] - a[0]) * n, a[1] + (b[1] - a[1]) * n, a[2] + (b[2] - a[2]) * n]);

/** Mix a pose sheet into the joints. A sheet only names what it changes, for example { hip: [0, 28, 0], handR: [-9, 13, 17], w: 1 }. `foo+` adds instead of replacing. */
export function applySheet(out, sheet) {
  const w = clamp(sheet.w ?? 1);
  if (w <= 0) return;
  for (const name in sheet) {
    const add = name.endsWith('+'), at = J[add ? name.slice(0, -1) : name];
    if (at === undefined) continue;
    const v = sheet[name], n = Math.min(SIZE[add ? name.slice(0, -1) : name], v.length ?? 1);
    if (v.length === undefined) out[at] = add ? out[at] + v * w : mix(out[at], v, w);
    else for (let i = 0; i < n; i++) if (v[i] !== null && v[i] !== undefined) out[at + i] = add ? out[at + i] + v[i] * w : mix(out[at + i], v[i], w);
  }
}

/** Cross-fade memory: a new act starts from the pose on screen and reaches its own pose after `fade` ms. */
export class Fader {
  last = createJoints(); from = createJoints(); name = ''; at = -1e9; fade = 0; ready = false;
  /** @param {number} now ms on the clock of this figure */
  blend(out, name, fade, now) {
    if (name !== this.name) { if (this.ready && fade > 0) { this.from.set(this.last); this.at = now; this.fade = fade; } else this.fade = 0; this.name = name; }
    const k = this.fade ? clamp((now - this.at) / this.fade) : 1;
    if (k < 1) {
      const s = smooth(k), spin = J.root + 3;
      for (let i = 0; i < JOINTS; i++) out[i] = i >= spin && i < spin + 3 ? out[i] + turnTo(out[i], this.from[i]) * (1 - s) : this.from[i] + (out[i] - this.from[i]) * s;
    }
    this.last.set(out); this.ready = true;
  }
  reset() { this.ready = false; this.fade = 0; this.name = ''; }
}
