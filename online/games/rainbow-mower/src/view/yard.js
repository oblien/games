// Everything on and around the lawn that belongs to the match: stalls, workshop, porches, hedges, hay walls, gates, rocks, bridges, ponds,
// the fence and the light over a golden patch. Reads arena.props, stalls, shop, fence. OWNER: world.
import * as THREE from 'three';
import { LAWN } from '../content.js';
import { GRASS, BEDS } from '../content-garden.js';
import { Batch } from './world/kit.js';
import { Flock } from './world/flock.js';
import { createSigns } from './world/signs.js';
import { createLiquid } from './world/liquid.js';
import { themeOf } from './world/themes.js';
import { insideArena } from './world/paint.js';
import { SLEEPERS } from './world/state.js';

const RED = '#ff3f6a', CREAM = '#fff8ea', WOOD = '#b8743a', DARK = '#3a3f5c', GOLD = '#ffc81e';
const TEAMS = [[LAWN[2].tip, LAWN[2].root], [LAWN[5].tip, LAWN[5].root]];
const pick = (list, k) => list[Math.floor((((Math.sin(k * 12.9898) * 43758.5453) % 1) + 1) * 1000) % list.length];
const wobble = (k) => ((Math.sin(k * 78.233) * 43758.5453) % 1 + 1) % 1;

// ---- models

/** Rug 6 x 4 m, awning at the far edge, scale. */
export function stallModel(b, s) {
  const [main, dark] = s.team >= 0 ? TEAMS[s.team] : s.pay > 1 ? ['#ff9a1e', '#d96a00'] : [RED, '#c81f4c'], w = s.rx * 2, d = s.rz * 2, back = -s.rz - 0.05;
  b.at(s.x, 0, s.z);
  b.part('box', DARK, 0, 0.05, 0, w + 0.5, 0.1, d + 0.5);
  b.part('box', '#ffd93a', 0, 0.1, 0, w + 0.18, 0.1, d + 0.18, null, 0);
  for (let k = 0; k < 7; k++) b.part('box', k % 2 ? CREAM : main, ((k + 0.5) / 7 - 0.5) * (w - 0.3), 0.115, 0, (w - 0.3) / 7, 0.1, d - 0.3, null, 0, 0);
  // Two arrows say: over here.
  for (const x of [-1.72, 1.72]) for (const side of [-1, 1]) b.part('box', DARK, x + side * 0.23, 0.13, 0.35, 0.2, 0.1, 0.86, [0, side * 0.78, 0], 0, 0);
  for (const x of [-1, 1]) {
    b.part('cyl', '#ffffff', x * (s.rx - 0.05), 1.35, back, 0.17, 2.7, 0.17);
    b.part('ball', GOLD, x * (s.rx - 0.05), 2.78, back, 0.16);
    b.part('soft', DARK, x * (s.rx - 0.05), 0.12, back, 0.5, 0.26, 0.5);
  }
  const part = (w + 0.7) / 7;
  for (let k = 0; k < 7; k++) {
    const x = -(w + 0.7) / 2 + (k + 0.5) * part, tint = k % 2 ? '#ffffff' : main;
    b.part('box', tint, x, 2.72, back + 0.5, part, 0.1, 1.36, [0.32, 0, 0], 0.035, 0);
    b.part('round', k % 2 ? '#e9e4f2' : dark, x, 2.44, back + 1.13, part, 0.07, 0.42, [Math.PI / 2, 0, 0], 0.035, 0);
  }
  // The scale: a brass plate, a post, the dial comes with the signs.
  b.part('soft', '#8f98ad', s.rx + 0.05, 0.16, back + 0.95, 0.72, 0.24, 0.8);
  b.part('cyl', '#d9dfea', s.rx + 0.25, 0.8, back + 0.62, 0.13, 1.3, 0.13);
  b.part('round', GOLD, s.rx + 0.25, 1.62, back + 0.6, 0.98, 0.16, 0.98, [Math.PI / 2 - 0.45, 0, 0]);
  // Sold hay on the other side.
  for (const [x, y, z, t] of [[-0.12, 0.2, 0.5, 0.2], [-0.3, 0.2, 1.05, -0.3], [-0.2, 0.56, 0.75, 0.5]]) {
    b.part('soft', '#ffd35a', -s.rx + x, y, back + z, 0.7, 0.38, 0.46, [0, t, 0]);
    b.part('box', '#e2574a', -s.rx + x, y, back + z, 0.09, 0.4, 0.48, [0, t, 0], 0, 0);
  }
}
function workshopModel(b, m) {
  const back = -m.rz - 0.1;
  b.at(m.x, 0, m.z);
  b.part('box', DARK, 0, 0.05, 0, m.rx * 2 + 0.5, 0.1, m.rz * 2 + 0.5);
  b.part('box', '#7b5cff', 0, 0.1, 0, m.rx * 2 + 0.16, 0.1, m.rz * 2 + 0.16, null, 0);
  b.part('box', '#4a35b0', 0, 0.115, 0, m.rx * 2 - 0.3, 0.1, m.rz * 2 - 0.3, null, 0, 0);
  for (let k = 0; k < 8; k++) b.part('box', '#a48bff', Math.cos((k / 8) * 6.283) * 0.95, 0.13, 0.2 + Math.sin((k / 8) * 6.283) * 0.95, 0.34, 0.1, 0.34, [0, (-k / 8) * 6.283, 0], 0, 0); // a gear
  b.part('round', '#a48bff', 0, 0.13, 0.2, 1.75, 0.1, 1.75, null, 0, 0);
  b.part('round', '#4a35b0', 0, 0.14, 0.2, 0.8, 0.1, 0.8, null, 0, 0);
  for (const x of [-1, 1]) b.part('box', WOOD, x * (m.rx + 0.05), 1.25, back, 0.22, 2.5, 0.22);
  b.part('box', '#5b3fd0', 0, 2.5, back + 0.3, m.rx * 2 + 0.9, 0.14, 1.3, [0.26, 0, 0]);
  b.part('box', '#ffd93a', 0, 2.36, back + 0.93, m.rx * 2 + 0.9, 0.26, 0.1);
  // Work bench with an anvil, a grindstone and a jerry can.
  b.part('soft', '#4d5468', -m.rx - 0.35, 0.3, back + 1, 0.4, 0.6, 0.5);
  b.part('soft', '#6b7389', -m.rx - 0.35, 0.66, back + 1, 0.5, 0.24, 1.05);
  b.part('round', '#b9c2d2', m.rx + 0.4, 0.62, back + 0.9, 0.95, 0.24, 0.95, [0, 0, Math.PI / 2]);
  b.part('box', WOOD, m.rx + 0.4, 0.3, back + 0.9, 0.56, 0.5, 0.5);
  b.part('soft', '#e8453c', m.rx + 0.5, 0.35, back + 2, 0.5, 0.62, 0.34);
}
/** A garden shed in the colour of its owner, behind the fence at the back of the porch. Faces +z. */
export function shedModel(b, color) {
  const { tip, root } = LAWN[color], pale = '#fff6e8';
  b.part('box', '#8d93a8', 0, 0.08, 0, 2.7, 0.16, 2.2);
  b.part('box', pale, 0, 0.95, 0, 2.3, 1.6, 1.8);
  for (const x of [-1.1, 1.1]) b.part('box', tip, x, 0.95, 0.88, 0.16, 1.62, 0.12, null, 0.02);
  b.part('roof', pale, 0, 1.72, 0, 2.3, 0.95, 1.78, null, 0.03, 0);
  for (const x of [-1, 1]) b.part('box', tip, x * 0.72, 2.16, 0, 1.72, 0.14, 2.3, [0, 0, -x * 0.69], 0.035, 0);
  b.part('box', root, 0, 2.68, 0, 0.26, 0.16, 2.34);
  b.part('box', root, 0, 0.74, 0.9, 0.86, 1.18, 0.1);
  b.part('ball', GOLD, 0.28, 0.74, 0.98, 0.06, 0.06, 0.06, null, 0);
  b.part('round', tip, 0, 2.02, 0.92, 0.46, 0.1, 0.46, [Math.PI / 2, 0, 0], 0.03);
  // Letter box and a pennant.
  b.part('cyl', WOOD, 1.75, 0.45, 0.8, 0.12, 0.9, 0.12);
  b.part('soft', tip, 1.75, 1.02, 0.85, 0.42, 0.38, 0.62);
  b.part('cyl', '#ffffff', -1.5, 1.9, 0.75, 0.1, 3.8, 0.1);
  b.part('ball', GOLD, -1.5, 3.86, 0.75, 0.13);
  b.part('cone', tip, -0.92, 3.4, 0.75, 0.72, 1.1, 0.07, [0, 0, -Math.PI / 2], 0.03, 0);
}
function hedgeModel(b, p, T, garden, stone) {
  const long = Math.max(p.rx, p.rz), wide = Math.min(p.rx, p.rz), along = p.rx >= p.rz, n = Math.max(1, Math.round((long * 2) / (garden ? 1.7 : 1.25))), step = (long * 2) / n, tints = stone ? ['#6f6468', '#7d7176', '#5f5458'] : T.leaf.slice(0, 3);
  b.at(p.x, 0, p.z, along ? 0 : Math.PI / 2);
  for (let k = 0; k < n; k++) {
    const x = -long + (k + 0.5) * step, r = wobble(k + p.x * 3 + p.z), high = stone ? 0.8 + r * 0.45 : 1.05 + r * 0.22;
    b.part('pill', pick(tints, k + p.z * 7 + p.x), x, high / 2 - 0.04, 0, step * 1.1, high, wide * 2 + 0.34, [0, (r - 0.5) * 0.2, 0], 0.04, 0.3);
    if (stone && r > 0.72) b.part('crystal', '#ffa52e', x, high - 0.2, 0.1, 0.34, 0.75, 0.34, [0.3, r * 6, 0.2]);
    else if (!stone && !garden) b.part('low', pick(tints, k * 3 + 1), x + step * 0.34, high * 0.86, wide * 0.5, 0.36, 0.3, 0.36, null, 0.035, 0.2);
    if (!stone && r > 0.55) for (const [u, v] of [[-0.25, 0.32], [0.3, 0.1]]) b.part('low', pick(T.flower, k + u * 10), x + u * step, high * (0.72 + v * 0.4), wide + 0.12 - v * 0.4, 0.12, 0.12, 0.12, null, 0.022, 0);
  }
}
function rockModel(b, p, T, k) {
  const glow = T.fence.kind === 'stone', snow = T.fence.snow;
  b.at(p.x, 0, p.z, k * 1.7);
  b.part(k % 2 ? 'rock' : 'rock2', T.rock, 0, 0.42, 0, p.rx * 1.08, 1.15, p.rz * 1.08, null, 0.045, 0.35);
  b.part('rock2', T.rock, p.rx * 0.62, 0.22, p.rz * 0.6, 0.55, 0.5, 0.5, [0, 1, 0], 0.04, 0.3);
  if (snow) b.part('dome', '#ffffff', 0, 0.98, 0, p.rx * 0.8, 0.62, p.rz * 0.8, null, 0.03, 0);
  if (glow) for (const [x, z, h, t] of [[-0.5, 0.55, 1.1, 0.5], [-0.15, 0.85, 0.75, 0.7], [0.45, 0.75, 0.9, 0.55]]) b.part('crystal', h > 1 ? '#ffd23a' : '#ff8a2e', x * p.rx, 0.55, z * p.rz, 0.44, h, 0.44, [t, 0, -x * 0.8]);
  else if (!snow) for (const [x, z] of [[-0.8, 0.8], [0.2, 1.05]]) b.part('low', pick(T.leaf, x * 9 + k), x * p.rx, 0.2, z * p.rz, 0.42, 0.34, 0.4, null, 0.035, 0.2);
}
function bridgeModel(b, p, over) {
  const along = p.rx >= p.rz, long = along ? p.rx : p.rz, wide = along ? p.rz : p.rx, n = Math.round((long * 2) / 0.62), step = (long * 2) / n;
  b.at(p.x, over ? 0.012 : 0, p.z, along ? 0 : Math.PI / 2);
  for (let k = 0; k < n; k++) b.part('box', pick(['#d79a58', '#c98a4a', '#e0a866'], k + long), -long + (k + 0.5) * step, 0.05, 0, step - 0.07, 0.12, wide * 2 - 0.1 + (wobble(k) - 0.5) * 0.14, null, 0.022, 0);
  // Rails only over the water, open in the middle where the bridges cross.
  for (const side of [-1, 1])
    for (const [from, to] of [[-long + 0.7, -2.3], [2.3, long - 0.7]]) {
      if (to - from < 1) continue;
      const posts = Math.max(1, Math.round((to - from) / 1.7));
      b.rod('#ffffff', from, 0.78, side * wide, to, 0.78, side * wide, 0.055);
      for (let k = 0; k <= posts; k++) {
        const x = from + ((to - from) * k) / posts;
        b.part('box', '#a8602f', x, 0.45, side * wide, 0.15, 0.9, 0.15);
        b.part('ball', '#ffd93a', x, 0.94, side * wide, 0.11, 0.11, 0.11, null, 0.025);
      }
    }
}
function baleModel() {
  const b = new Batch();
  b.part('soft', '#ffffff', 0, 0.28, 0, 0.98, 0.56, 0.86, null, 0.035, 0.24);
  for (const x of [-0.24, 0.24]) b.part('box', '#c8553a', x, 0.28, 0, 0.07, 0.575, 0.88, null, 0, 0);
  return b;
}
/** Half a gate, 1 m wide, hinge at x = 0. White wood: every bed tints its own. */
function leafModel() {
  const b = new Batch();
  for (let k = 0; k < 4; k++) b.part('box', '#ffffff', 0.13 + k * 0.245, 0.72, 0, 0.21, 1.24 + (k % 2) * 0.12, 0.12, null, 0.03, 0.12);
  for (const y of [0.42, 1.02]) b.part('box', '#d9cfe6', 0.5, y, 0.09, 0.96, 0.15, 0.08, null, 0.02, 0);
  return b;
}
function lockModel() {
  const b = new Batch();
  b.part('wheel', '#c9d2e2', 0, 0.3, 0, 0.19, 0.24, 0.5);
  b.part('soft', GOLD, 0, 0, 0, 0.62, 0.5, 0.3);
  b.part('ball', '#5a3a10', 0, 0.02, 0.15, 0.075, 0.09, 0.04, null, 0);
  return b;
}
function picketModel() {
  const b = new Batch();
  b.part('box', '#ffffff', 0, 0.56, 0, 0.1, 1.12, 0.32, null, 0.028, 0.14);
  b.part('roof', '#ffffff', 0, 1.12, 0, 0.32, 0.22, 0.1, [0, Math.PI / 2, 0], 0.028, 0);
  for (const y of [0.36, 0.84]) b.part('box', '#e4e8f4', -0.07, y, 0, 0.07, 0.13, 0.56, null, 0.02, 0);
  return b;
}
function snowModel() {
  const b = new Batch();
  b.part('ball', '#ffffff', 0, 0.62, 0, 0.86, 0.74, 0.86, null, 0.04, 0.2);
  b.part('ball', '#ffffff', 0, 1.5, 0, 0.58, 0.54, 0.58, null, 0.04, 0.12);
  b.part('cyl', '#e8453c', 0, 1.13, 0, 1.0, 0.18, 1.0, null, 0.03, 0);
  b.part('box', '#e8453c', 0.24, 0.86, 0.72, 0.2, 0.5, 0.1, [0.2, 0, 0.1], 0.02, 0);
  b.part('cone', '#ff8a2e', 0, 1.5, 0.72, 0.17, 0.52, 0.17, [Math.PI / 2, 0, 0], 0.025, 0);
  for (const [x, y, z] of [[-0.2, 1.66, 0.5], [0.2, 1.66, 0.5], [0, 0.98, 0.8], [0, 0.6, 0.87]]) b.part('ball', '#2a1840', x, y, z, 0.07, 0.07, 0.07, null, 0);
  b.part('round', '#3b3557', 0, 1.98, 0, 0.98, 0.09, 0.98);
  b.part('round', '#3b3557', 0, 2.26, 0, 0.62, 0.52, 0.62);
  b.part('round', '#ffd93a', 0, 2.08, 0, 0.65, 0.12, 0.65, null, 0);
  for (const x of [-1, 1]) b.rod('#8a5a34', x * 0.5, 1, 0, x * 1.15, 1.45, 0.1, 0.04);
  return b;
}
function coinModel() {
  const b = new Batch();
  b.part('round', '#e29a12', 0, 0, 0, 0.92, 0.12, 0.92, [Math.PI / 2, 0, 0], 0.04, 0);
  b.part('round', '#ffd93a', 0, 0, 0, 0.72, 0.17, 0.72, [Math.PI / 2, 0, 0], 0, 0);
  b.part('box', '#fff6b0', -0.06, 0.02, 0, 0.13, 0.4, 0.2, null, 0, 0);
  return b;
}
/** Fence pieces between two points, in the style of the theme. */
function fenceRun(b, T, x1, z1, x2, z2, seed) {
  const f = T.fence, l = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.round(l / f.gap)), turn = Math.atan2(-(z2 - z1), x2 - x1), step = l / n;
  b.at(x1, 0, z1, turn);
  for (let k = 0; k < n; k++) {
    const x = k * step, r = wobble(seed + k);
    if (f.kind === 'wood') {
      const high = 1.12 + r * 0.1;
      b.part('box', f.post, x, high / 2, 0, 0.21, high, 0.21, null, 0.032, 0.22);
      b.part('bead', f.cap, x, high + 0.07, 0, f.snow ? 0.21 : 0.16, 0.15, f.snow ? 0.21 : 0.16, null, 0.028, 0.1);
      for (const y of [0.46, 0.86]) b.part('box', f.rail, x + step / 2, y + (r - 0.5) * 0.05, 0, step - 0.12, 0.13, 0.09, [0, 0, (r - 0.5) * 0.04], 0.026, 0);
      if (f.snow) b.part('box', '#ffffff', x + step / 2, 0.95, 0, step - 0.24, 0.09, 0.15, null, 0, 0);
    } else if (f.kind === 'hedge') {
      b.part('pill', pick(T.leaf.slice(0, 3), seed + k), x + step / 2, 0.5, 0, step * 1.16, 1.02 + r * 0.18, 0.86, [0, (r - 0.5) * 0.3, 0], 0.04, 0.32);
      if (r > 0.62) b.part('bead', pick(T.flower, k), x + step * (0.3 + r * 0.4), 0.92, 0.3, 0.13, 0.13, 0.13, null, 0.024, 0);
    } else {
      b.part('pill', pick(['#6f6468', '#80747a', '#5c5156'], seed + k), x + step / 2, 0.42, 0, step * (0.96 + r * 0.14), 0.8 + r * 0.34, 0.72, [0, (r - 0.5) * 0.4, (r - 0.5) * 0.16], 0.04, 0.32);
      if (r > 0.8) b.part('crystal', '#ff9a2e', x + step / 2, 0.7, 0.1, 0.32, 0.85, 0.32, [0.25, r * 5, 0.25]);
    }
  }
}

// ---- light over a golden patch

const GOLD_VERT = /* glsl */ `
attribute float aBeam; // 0: on the ground, 1: light column
uniform vec4 uGold; // x, z, radius, 0..1 there
varying vec3 vUv;
void main() {
  vec3 p = position;
  p.xz *= uGold.z * uGold.w;
  if (aBeam > 0.5) p.y *= uGold.w; else p.y = 0.62;
  vUv = vec3(uv, aBeam);
  gl_Position = projectionMatrix * viewMatrix * vec4(p + vec3(uGold.x, 0.0, uGold.y), 1.0);
}
`;
const GOLD_FRAG = /* glsl */ `
uniform float uTime;
uniform vec4 uGold;
uniform float uGrown;
varying vec3 vUv;
void main() {
  float a;
  vec3 col = mix(vec3(1.0, 0.62, 0.08), vec3(1.0, 0.95, 0.6), vUv.y);
  if (vUv.z > 0.5) {
    float bars = 0.55 + 0.45 * sin(vUv.x * 44.0 + uTime * 0.9) * sin(vUv.x * 19.0 - uTime * 0.6);
    a = pow(1.0 - vUv.y, 1.6) * (0.3 + 0.32 * bars) * mix(0.7 + 0.3 * sin(uTime * 6.0), 1.0, uGrown) * mix(1.0, 0.6, uGrown);
  } else {
    float dash = smoothstep(0.42, 0.46, abs(fract(vUv.x * 14.0 + uTime * 0.35) - 0.5) + 0.12);
    a = mix(1.0 - dash, 0.0, uGrown) * smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
    col = vec3(1.0, 0.97, 0.75);
  }
  gl_FragColor = vec4(col * a, a);
  #include <colorspace_fragment>
}
`;
function goldMesh(stage) {
  const g = new THREE.BufferGeometry(), position = [], uv = [], beam = [], index = [], N = 40;
  const strip = (kind, at) => {
    const first = position.length / 3;
    for (let k = 0; k <= N; k++) for (const v of [0, 1]) { const t = (k / N) * Math.PI * 2; position.push(...at(t, v)); uv.push(k / N, v); beam.push(kind); }
    for (let k = 0; k < N; k++) { const a = first + k * 2; index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  };
  strip(1, (t, v) => [Math.cos(t) * (0.92 + v * 0.1), v * 11, Math.sin(t) * (0.92 + v * 0.1)]);
  strip(0, (t, v) => [Math.cos(t) * (0.96 + v * 0.11), 0, Math.sin(t) * (0.96 + v * 0.11)]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aBeam', new THREE.Float32BufferAttribute(beam, 1));
  g.setIndex(index);
  const material = new THREE.ShaderMaterial({ name: 'Gold', uniforms: { uTime: stage.uniforms.uTime, uGold: { value: new THREE.Vector4() }, uGrown: { value: 0 } }, vertexShader: GOLD_VERT, fragmentShader: GOLD_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 12;
  return mesh;
}

/** @param {import('./index.js').Stage3D} stage @returns {import('./index.js').Part} */
export function createYard(stage) {
  const { scene } = stage, signs = createSigns(stage), gold = goldMesh(stage);
  scene.add(gold);
  /** @type {{dispose:()=>void}[]} */
  let built = [], flocks = [], live = [], coins = null, arena = null, sheds = null, shown = 0, warn = 0, first = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);

  function clear() {
    for (const b of [...built, ...flocks]) b.dispose();
    sheds?.dispose();
    sheds = null;
    built = [];
    flocks = [];
    live = [];
    coins = null;
    signs.clear();
  }
  const add = (batch, options) => {
    if (!batch.count) return null;
    const made = batch.mesh(stage, options);
    scene.add(made.group);
    built.push(made);
    return made;
  };
  function fence(a, T) {
    // Four parts, so the camera only draws the sides it sees.
    const n = a.fence.length, part = Math.ceil(n / 4);
    for (let k = 0; k < 4; k++) {
      const b = new Batch();
      for (let i = k * part; i < Math.min(n, (k + 1) * part); i++) { const p = a.fence[i], r = a.fence[(i + 1) % n]; fenceRun(b, T, p.x, p.z, r.x, r.z, i * 31); }
      add(b);
    }
  }
  /** A shed for everyone, behind the fence at the back of the porch. Again when somebody joined at a new porch. */
  function porches(f) {
    sheds?.dispose();
    sheds = null;
    const homes = f.shared.world?.homes ?? [];
    shown = homes.length;
    if (f.mode !== 'rumble' && f.mode !== 'feud') return;
    const batch = new Batch(), inside = insideArena(f.arena);
    for (const [x, z, value] of homes) {
      // The nearest side of the fence.
      let best = null;
      for (let k = 0; k < 48; k++) {
        const t = (k / 48) * Math.PI * 2, s = Math.sin(t), c = Math.cos(t);
        for (let r = 2; r < 14; r += 0.25) if (inside(x + s * r, z + c * r) < -1.55) { if (!best || r < best.r - 0.05) best = { r, s, c }; break; }
      }
      if (!best) continue;
      batch.at(x + best.s * best.r, 0, z + best.c * best.r, Math.atan2(-best.s, -best.c));
      shedModel(batch, value - 1);
    }
    if (!batch.count) return;
    sheds = batch.mesh(stage);
    scene.add(sheds.group);
  }
  /** Lava river and growing ice: the state of the props decides, the event only announces it. */
  function sleepers(f, now) {
    const s = stage.uniforms.uSleep.value, on = arena.props.some((p) => p.solid && SLEEPERS.has(p.kind)), ice = arena.theme === 'frost';
    warn = Math.max(0, warn - f.dt);
    s.z = ice ? 1 : 0;
    s.x = now ? +on : Math.min(1, Math.max(0, s.x + (on ? f.dt / (ice ? 1.6 : 0.7) : -f.dt / (ice ? 2.2 : 1.3))));
    const soon = warn > 0 && !on ? 1 : 0;
    s.y = now ? 0 : s.y + (soon - s.y) * Math.min(1, f.dt * (soon ? 1.6 : 5));
    if (s.y < 0.004 && !soon) s.y = 0;
  }
  /** Standing pieces for walls that can break, gates, snowmen and the picket fence. */
  function pieces(a, T) {
    const bales = [], leaves = [], locks = [], snow = [], pickets = [];
    a.props.forEach((p, index) => {
      const mine = [], put = (list, piece) => (list.push(piece), mine.push(piece)), on = p.solid;
      if (p.kind === 'hay') {
        const along = p.rx >= p.rz, long = along ? p.rx : p.rz, n = Math.max(1, Math.round(long * 2)), step = (long * 2) / n;
        for (let row = 0; row < 2; row++)
          for (let k = 0; k < n - row; k++) {
            const u = -long + (k + 0.5 + row * 0.5) * step, r = wobble(k * 3 + row + index * 7);
            put(bales, { x: p.x + (along ? u : 0), z: p.z + (along ? 0 : u), y: row * 0.55, turn: (along ? 0 : Math.PI / 2) + (r - 0.5) * 0.24, size: [step * 0.98, 1, 1.1], tint: pick(['#ffd35a', '#f7c03e', '#ffdf7e'], k + row * 5 + index), move: 'burst', on });
          }
      } else if (p.kind === 'gate') {
        const along = p.rx >= p.rz, long = along ? p.rx : p.rz, g = GRASS[BEDS[(p.bed ?? 1) - 1]?.grass ?? 0], tint = g.id === 'prism' ? '#ffc0f0' : g.tip;
        for (const side of [-1, 1]) {
          const x = p.x + (along ? side * long : 0), z = p.z + (along ? 0 : -side * long);
          put(leaves, { x, z, turn: (along ? 0 : Math.PI / 2) + (side > 0 ? Math.PI : 0), size: [long * 0.98, 1, 1], tint, move: 'swing', open: side * 1.95, on });
        }
        put(locks, { x: p.x, z: p.z + 0.24, y: 0.72, turn: 0, tilt: -0.3, move: 'burst', on });
      } else if (p.kind === 'snowman') put(snow, { x: p.x, z: p.z, turn: Math.atan2(-p.x, 14 - p.z) * 0.6, size: [p.rx / 0.9, p.rx / 0.9, p.rx / 0.9], move: 'burst', on });
      else if (p.kind === 'picket') {
        const n = Math.round((p.rz * 2) / 0.56), step = (p.rz * 2) / n;
        for (let k = 0; k < n; k++) { const z = p.z - p.rz + (k + 0.5) * step; put(pickets, { x: p.x, z, size: [1, 1 + (wobble(k) - 0.5) * 0.08, step / 0.56], move: 'fall', delay: Math.abs(z) * 0.022 + wobble(k) * 0.05, on }); }
      }
      live[index] = mine.length ? { solid: on, pieces: mine } : null;
    });
    const flock = (list, model) => { if (list.length) flocks.push(Object.assign(new Flock(stage, model(), list), { list })); };
    flock(bales, baleModel);
    flock(leaves, leafModel);
    flock(locks, lockModel);
    flock(snow, snowModel);
    flock(pickets, picketModel);
  }
  const change = (index, solid, now, push) => {
    const p = live[index];
    if (!p || p.solid === solid) return;
    p.solid = solid;
    const at = flocks.reduce((map, f) => (f.list.forEach((x) => map.set(x, f)), map), new Map());
    for (const piece of p.pieces) at.get(piece)?.set(piece, solid, now, push);
  };

  return {
    arena(f) {
      clear();
      const a = (arena = f.arena), T = themeOf(a), b = new Batch(), garden = f.mode === 'garden', stone = a.theme === 'volcano';
      let bridges = 0;
      a.props.forEach((p, k) => {
        if (p.kind === 'hedge') hedgeModel(b, p, T, garden, stone);
        else if (p.kind === 'rock') rockModel(b, p, T, k);
        else if (p.kind === 'bridge') bridgeModel(b, p, bridges++ > 0);
        else if (p.kind === 'sand' && p.rx > 2) {
          b.at(p.x, 0, p.z); // flag and rake
          b.part('cyl', '#ffffff', p.rx * 0.2, 1.3, -p.rz * 0.35, 0.09, 2.6, 0.09);
          b.part('cone', pick([RED, '#ffd23f', '#3f8cff'], k), p.rx * 0.2 + 0.52, 2.25, -p.rz * 0.35, 0.66, 1, 0.07, [0, 0, -Math.PI / 2], 0.03, 0);
          b.rod(WOOD, -p.rx * 0.5, 0.08, p.rz * 0.1, -p.rx * 0.5 + 1.5, 0.08, p.rz * 0.42, 0.045);
          b.part('box', '#4d5468', -p.rx * 0.5, 0.08, p.rz * 0.1, 0.12, 0.1, 0.8, [0, 0.2, 0], 0.02, 0);
        }
        if (p.kind === 'gate') {
          const along = p.rx >= p.rz, long = (along ? p.rx : p.rz) + 0.2, tint = GRASS[BEDS[p.bed - 1].grass].tip;
          b.at(p.x, 0, p.z, along ? 0 : Math.PI / 2);
          for (const side of [-1, 1]) (b.part('box', '#ffffff', side * long, 1.2, 0, 0.32, 2.4, 0.32), b.part('ball', tint, side * long, 2.52, 0, 0.26));
          if (along) b.part('box', tint, 0, 2.3, 0, long * 2, 0.26, 0.24);
          else b.part('box', tint, 0, 2.2, 0, long * 2, 0.16, 0.16);
          signs.put('bed' + p.bed, p.x, along ? 2.85 : 2.75, along ? p.z + 0.16 : p.z + long + 0.2, along ? 3 : 2.5, { tilt: -0.5 });
        }
      });
      for (const s of a.stalls) {
        stallModel(b, s);
        const name = s.team >= 0 ? 'team' + s.team : s.pay > 1 ? 'market' : 'sell';
        signs.put(name, s.x, 3.35, s.z - s.rz + 0.35, s.pay > 1 ? 3.9 : 3.3, { tilt: -0.42 });
        signs.put('dial', s.x + s.rx + 0.25, 1.655, s.z - s.rz + 0.63, 0.86, { tilt: -0.45, square: true });
      }
      if (a.shop) {
        workshopModel(b, a.shop);
        signs.put('workshop', a.shop.x, 3.05, a.shop.z - a.shop.rz + 0.2, 3.3, { tilt: -0.42 });
      }
      add(b);
      porches(f);
      fence(a, T);
      pieces(a, T);
      const wet = createLiquid(stage, T, a);
      if (wet) built.push(wet);
      signs.mesh();
      if (a.stalls.length) {
        coins = coinModel().mesh(stage, { count: a.stalls.length });
        coins.meshes[0].instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        scene.add(coins.group);
        built.push(coins);
      }
      gold.visible = false;
      gold.material.uniforms.uGold.value.w = 0;
      warn = 0;
      first = true;
    },
    frame(f) {
      if (!arena) return;
      if ((f.shared.world?.homes?.length ?? 0) !== shown) porches(f);
      sleepers(f, first);
      first = false;
      // The state decides, for players who came late too. The event below only adds the direction and comes first.
      for (let i = 0; i < live.length; i++) if (live[i] && live[i].solid !== arena.props[i].solid) change(i, arena.props[i].solid, f.link === 'late', null);
      for (const k of flocks) k.frame(f.dt);
      if (coins) {
        const mesh = coins.meshes[0];
        arena.stalls.forEach((s, i) => mesh.setMatrixAt(i, m.compose(v.set(s.x, 4.25 + Math.sin(f.time * 3.2 + i) * 0.14, s.z - s.rz + 0.2), q.setFromAxisAngle(up, f.time * 2.2 + i), one)));
        mesh.instanceMatrix.needsUpdate = true;
      }
      const g = f.shared.gold, u = gold.material.uniforms;
      if (g) {
        const i = Math.floor((g.z + arena.h / 2) * 2) * arena.W + Math.floor((g.x + arena.w / 2) * 2);
        u.uGold.value.x = g.x;
        u.uGold.value.y = g.z;
        u.uGold.value.z = g.r;
        u.uGrown.value += ((f.lawn.own[i] === 9 ? 1 : 0) - u.uGrown.value) * Math.min(1, f.dt * 5);
      } else if (u.uGold.value.w < 0.02) u.uGrown.value = 0;
      u.uGold.value.w += ((g ? 1 : 0) - u.uGold.value.w) * Math.min(1, f.dt * 5);
      gold.visible = u.uGold.value.w > 0.01;
    },
    event(e, f) {
      if (e.type === 'prop') change(e.index, !!e.solid, false, f.mowers[e.by] ?? null);
      else if (e.type === 'arena' && e.state === 0) warn = e.name === 'river' ? e.data + 0.6 : e.name === 'blizzard' ? 2.6 : 0;
    },
    dispose() {
      clear();
      signs.dispose();
      gold.geometry.dispose();
      gold.material.dispose();
      gold.removeFromParent();
    },
  };
}
