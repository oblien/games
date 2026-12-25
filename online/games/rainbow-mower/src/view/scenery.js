// What stands around the arena: a hero on the horizon, trees, houses, fields, hills and clouds. Merged by side of the lawn, so the
// camera only draws what it sees. Nothing here moves except the hero and the clouds. OWNER: world.
import * as THREE from 'three';
import { Batch } from './world/kit.js';
import { planScenery } from './world/plan.js';
import { themeOf } from './world/themes.js';
import { DAYLIGHT } from './world/shade.js';

const of = (list, k) => list[k % list.length];
const TRUNK = '#8a5a34', ROOFS = ['#ff6a5a', '#4a8cff', '#ffb52e', '#9a5cff', '#2fbf8a'], WALLS = ['#fff6e6', '#ffe9c8', '#e6f3ff', '#ffe6ee'];

/** Models 1 : 1 in metres, base at y 0, front at +z. k: random number of the item. */
export const MODELS = {
  oak(b, k, T) {
    const c = of(T.leaf, k), d = of(T.leaf, k + 1), h = 1.9 + (k % 5) * 0.14;
    b.part('taper', TRUNK, 0, h / 2, 0, 0.62, h, 0.62, null, 0.045, 0.3);
    b.part('low', c, 0, h + 0.95, 0, 1.75, 1.45, 1.7, [0, k, 0], 0.06, 0.36);
    b.part('low', d, 0.95, h + 0.42, 0.5, 1.05, 0.92, 1, [0, k * 2, 0], 0.055, 0.34);
    b.part('low', c, -0.92, h + 0.5, 0.35, 1.1, 0.95, 1.05, [0, k * 3, 0], 0.055, 0.34);
    if (k % 3 === 0) for (let i = 0; i < 5; i++) b.part('bead', T.fence.kind === 'hedge' ? '#ffffff' : '#ff5a4a', Math.sin(i * 2.4) * 1.2, h + 0.5 + (i % 3) * 0.55, 0.9 + Math.cos(i * 2.4) * 0.5, 0.15, 0.15, 0.15, null, 0.024, 0);
  },
  blossom(b, k) {
    const c = of(['#ff9fc6', '#ffb7d5', '#ff8ab8'], k);
    b.part('taper', '#7a4a3a', 0, 1, 0, 0.5, 2, 0.5, [0, 0, 0.08], 0.045, 0.3);
    b.part('low', c, 0, 2.7, 0, 1.6, 1.25, 1.55, [0, k, 0], 0.06, 0.3);
    b.part('low', '#ffd0e4', 0.9, 2.3, 0.55, 0.95, 0.8, 0.9, null, 0.05, 0.26);
    b.part('low', c, -0.95, 2.2, 0.3, 0.9, 0.78, 0.9, null, 0.05, 0.3);
  },
  pine(b, k, T) {
    const c = of(T.leaf, k), snow = T.fence.snow;
    b.part('taper', TRUNK, 0, 0.5, 0, 0.5, 1, 0.5, null, 0.04, 0.3);
    for (const [y, w, h] of [[1.55, 2.9, 1.7], [2.55, 2.25, 1.5], [3.45, 1.5, 1.35]]) {
      b.part('cone', c, 0, y, 0, w, h, w, [0, k + y, 0], 0.055, 0.42);
      if (snow) b.part('cone', '#ffffff', 0, y + h * 0.24, 0, w * 0.6, h * 0.56, w * 0.6, [0, k + y, 0], 0.03, 0);
    }
  },
  dead(b, k) {
    const c = '#4a3a3a';
    b.rod(c, 0, 0, 0, 0.15, 1.7, 0, 0.17, 'taper');
    b.rod(c, 0.12, 1.3, 0, 0.95, 2.4, 0.2, 0.08);
    b.rod(c, 0.12, 1.5, 0, -0.65, 2.6, -0.1, 0.075);
    b.rod(c, 0.6, 1.95, 0.1, 0.65, 2.8, 0.2, 0.05);
    if (k % 2) for (const [x, y] of [[0.95, 2.45], [-0.65, 2.62]]) b.part('low', '#ff8a2e', x, y, 0.1, 0.2, 0.2, 0.2, null, 0.03, 0);
  },
  bush(b, k, T) {
    const c = of(T.leaf, k), d = of(T.leaf, k + 1);
    b.part('low', c, 0, 0.42, 0, 0.95, 0.72, 0.8, [0, k, 0], 0.05, 0.36);
    b.part('low', d, 0.72, 0.28, 0.24, 0.58, 0.46, 0.52, [0, k * 2, 0], 0.045, 0.34);
    if (T.fence.snow) b.part('dome', '#ffffff', 0, 0.78, 0, 0.66, 0.4, 0.58, null, 0.03, 0);
    else if (k % 3 && T.fence.kind !== 'stone') for (let i = 0; i < 4; i++) b.part('bead', of(T.flower, k), Math.sin(i * 1.9) * 0.7, 0.55 + (i % 2) * 0.32, 0.5 + Math.cos(i * 1.9) * 0.2, 0.11, 0.11, 0.11, null, 0.02, 0);
  },
  flowers(b, k, T) {
    for (let i = 0; i < 7; i++) {
      const t = i * 2.4 + k, r = 0.18 + (i / 7) * 0.62, x = Math.sin(t) * r, z = Math.cos(t) * r * 0.8, h = 0.42 + ((i * 7 + k) % 5) * 0.06, c = of(T.flower, k + (i % 3 === 0 ? 1 : 0));
      b.part('box', '#3aa83e', x, h / 2, z, 0.05, h, 0.05, null, 0, 0.3);
      b.part('bead', c, x, h, z, 0.17, 0.11, 0.17, null, 0.026, 0);
      b.part('bead', '#ffd23f', x, h + 0.08, z + 0.03, 0.07, 0.05, 0.07, null, 0, 0);
    }
  },
  rock(b, k, T) {
    b.part(k % 2 ? 'rock' : 'rock2', T.rock, 0, 0.36, 0, 1, 0.72, 0.8, [0, k, 0], 0.045, 0.34);
    b.part('rock', T.rock, 0.85, 0.18, 0.3, 0.45, 0.36, 0.4, [0, k * 2, 0], 0.04, 0.3);
    if (T.fence.snow) b.part('dome', '#ffffff', 0, 0.74, 0, 0.72, 0.38, 0.58, null, 0.03, 0);
  },
  house(b, k, T) {
    const roof = T.fence.snow ? '#ffffff' : of(ROOFS, k), wall = of(WALLS, k), w = 6.4, d = 5;
    b.part('box', '#a9b0c2', 0, 0.15, 0, w + 0.4, 0.3, d + 0.4);
    b.part('box', wall, 0, 1.75, 0, w, 3, d, null, 0.05);
    b.part('roof', wall, 0, 3.24, 0, w, 2.3, d - 0.05, null, 0.05, 0);
    for (const x of [-1, 1]) b.part('box', roof, x * 1.86, 4.28, 0, 4.5, 0.26, d + 0.9, [0, 0, -x * 0.625], 0.055, 0);
    b.part('box', of(ROOFS, k + 1), 0, 1.25, d / 2 + 0.04, 1.15, 2.1, 0.12, null, 0.04, 0);
    b.part('box', '#c98a4a', 0, 0.2, d / 2 + 0.8, 1.9, 0.3, 1.4);
    for (const x of [-1.95, 1.95]) {
      b.part('box', '#ffffff', x, 1.95, d / 2 + 0.03, 1.3, 1.3, 0.1, null, 0.04, 0);
      b.part('box', '#7fd4ff', x, 1.95, d / 2 + 0.07, 1.02, 1.02, 0.1, null, 0, 0.2);
      b.part('box', '#ffffff', x, 1.95, d / 2 + 0.1, 0.1, 1.05, 0.1, null, 0, 0);
      b.part('pill', of(T.flower, k + 2), x, 1.2, d / 2 + 0.22, 1.36, 0.3, 0.34, null, 0.03, 0.2);
    }
    b.part('round', '#7fd4ff', 0, 3.95, d / 2, 0.8, 0.1, 0.8, [Math.PI / 2, 0, 0], 0.07, 0);
    b.part('box', '#d9886a', 1.9, 5.1, -1, 0.7, 1.7, 0.7);
  },
  bench(b) {
    for (const y of [0.52, 0.86, 1.12]) b.part('box', '#c98a4a', 0, y, y > 0.6 ? -0.26 : 0, 2, y > 0.6 ? 0.18 : 0.12, y > 0.6 ? 0.09 : 0.6, null, 0.03, 0);
    for (const x of [-0.8, 0.8]) (b.part('box', '#4d5468', x, 0.26, 0, 0.13, 0.52, 0.52), b.part('box', '#4d5468', x, 0.8, -0.32, 0.12, 0.7, 0.1));
  },
  lamp(b) {
    b.part('cyl', '#3b4a6a', 0, 1.6, 0, 0.13, 3.2, 0.13);
    b.part('soft', '#3b4a6a', 0, 0.14, 0, 0.46, 0.3, 0.46);
    b.part('ball', '#fff2b0', 0, 3.4, 0, 0.3, 0.32, 0.3, null, 0.04, 0);
    b.part('cone', '#3b4a6a', 0, 3.78, 0, 0.62, 0.26, 0.62);
  },
  umbrella(b, k, T) {
    const c = of(ROOFS, k);
    b.part('cyl', '#ffffff', 0, 1.2, 0, 0.1, 2.4, 0.1);
    for (let i = 0; i < 8; i++) b.sub(0, 2.45, 0, [0, (i / 8) * Math.PI * 2, 0], () => b.part('spike', i % 2 ? '#ffffff' : c, 0, 0.02, 0.72, 1.16, 0.72, 0.9, [-1.32, 0, 0], 0.03, 0));
    b.part('ball', '#ffd93a', 0, 2.72, 0, 0.12);
    if (!T.fence.snow) for (const x of [-1.3, 1.3]) (b.part('box', of(ROOFS, k + 2), x, 0.34, 0.5, 0.7, 0.12, 1.5, null, 0.03, 0), b.part('box', of(ROOFS, k + 2), x, 0.62, -0.38, 0.7, 0.12, 0.8, [0.85, 0, 0], 0.03, 0));
  },
  pool(b) {
    for (let i = 0; i < 30; i++) { const t = (i / 30) * Math.PI * 2; b.part('pill', '#ffffff', Math.cos(t) * 3.75, 0.06, Math.sin(t) * 2.5, 0.72, 0.2, 0.5, [0, -t + Math.PI / 2, 0], 0.03, 0); }
    b.part('ring', '#ff5a8a', -1.1, 0.16, 0.5, 0.66, 1.4, 0.66, null, 0.03, 0);
    b.part('low', '#ffd23f', 1.4, 0.32, -0.4, 0.36, 0.34, 0.36, null, 0.035, 0);
    b.part('low', '#ffd23f', 1.64, 0.68, -0.34, 0.22, 0.22, 0.22, null, 0.03, 0);
    b.part('cone', '#ff8a2e', 1.9, 0.66, -0.3, 0.12, 0.2, 0.12, [0, 0, -1.57], 0.02, 0);
    for (const x of [-0.3, 0.3]) b.rod('#c9d2e2', x, 0, -2.75, x, 1.1, -2.5, 0.05);
    for (const y of [0.4, 0.75]) b.rod('#c9d2e2', -0.3, y, -2.65, 0.3, y, -2.65, 0.04);
  },
  dog(b, k) {
    const c = of(ROOFS, k + 3);
    b.part('box', '#f6d9a8', 0, 0.5, 0, 1.25, 1, 1.4);
    b.part('roof', '#f6d9a8', 0, 0.99, 0, 1.25, 0.62, 1.38, null, 0.04, 0);
    for (const x of [-1, 1]) b.part('box', c, x * 0.41, 1.3, 0, 1.02, 0.12, 1.75, [0, 0, -x * 0.78], 0.04, 0);
    b.part('round', '#5a3a2a', 0, 0.5, 0.7, 0.72, 0.06, 0.86, [Math.PI / 2, 0, 0], 0.02, 0);
    b.part('round', '#ff5a5a', 1.05, 0.1, 0.8, 0.5, 0.18, 0.5);
  },
  trampoline(b) {
    b.part('round', '#3b4a6a', 0, 0.72, 0, 3, 0.1, 3, null, 0.04, 0);
    b.part('ring', '#3f8cff', 0, 0.76, 0, 1.45, 1, 1.45, null, 0.035, 0);
    for (let i = 0; i < 6; i++) { const t = (i / 6) * 6.283; b.part('cyl', '#c9d2e2', Math.cos(t) * 1.4, 0.36, Math.sin(t) * 1.4, 0.1, 0.74, 0.1); }
  },
  wash(b) {
    for (const x of [-1.8, 1.8]) (b.part('cyl', TRUNK, x, 0.95, 0, 0.12, 1.9, 0.12), b.part('box', TRUNK, x, 1.85, 0, 0.12, 0.12, 0.9));
    b.rod('#ffffff', -1.8, 1.88, 0, 1.8, 1.88, 0, 0.02, 'thin', 0.015);
    ['#ff5a8a', '#ffffff', '#4a8cff', '#ffd23f'].forEach((c, i) => b.part('box', c, -1.2 + i * 0.8, 1.42, 0, 0.62, 0.86 - (i % 2) * 0.24, 0.05, [0.08 * (i - 1.5), 0, 0], 0.03, 0));
  },
  grill(b) {
    for (let i = 0; i < 3; i++) { const t = (i / 3) * 6.283; b.rod('#4d5468', Math.cos(t) * 0.36, 0, Math.sin(t) * 0.36, Math.cos(t) * 0.2, 0.75, Math.sin(t) * 0.2, 0.04); }
    b.part('ball', '#e8453c', 0, 0.86, 0, 0.44, 0.3, 0.44, null, 0.035, 0.2);
    b.part('dome', '#3b3557', 0, 0.9, 0, 0.45, 0.38, 0.45, null, 0.035, 0);
    b.part('bead', '#ffffff', 0, 1.33, 0, 0.07);
  },
  fountain(b) {
    b.part('round', '#d5dbe6', 0, 0.3, 0, 4.4, 0.6, 4.4, null, 0.05);
    b.part('round', '#4fc8f0', 0, 0.56, 0, 3.8, 0.12, 3.8, null, 0, 0);
    b.part('cyl', '#d5dbe6', 0, 1, 0, 0.6, 1.4, 0.6);
    b.part('round', '#e6ebf4', 0, 1.7, 0, 2, 0.24, 2);
    b.part('round', '#8fe6ff', 0, 1.82, 0, 1.7, 0.1, 1.7, null, 0, 0);
    b.part('cyl', '#d5dbe6', 0, 2.1, 0, 0.32, 0.7, 0.32);
    b.part('cone', '#c9f4ff', 0, 2.75, 0, 0.5, 0.9, 0.5, null, 0.03, 0);
    for (let i = 0; i < 6; i++) { const t = (i / 6) * 6.283; b.rod('#c9f4ff', Math.cos(t) * 0.95, 1.8, Math.sin(t) * 0.95, Math.cos(t) * 1.35, 0.62, Math.sin(t) * 1.35, 0.07, 'thin', 0.02); }
  },
  slide(b) {
    for (const x of [-0.6, 0.6]) for (const z of [-1.5, -0.4]) b.part('cyl', '#ffd23f', x, 1.3, z, 0.14, 2.6, 0.14);
    b.part('box', '#4a8cff', 0, 1.65, -0.95, 1.3, 0.14, 1.2);
    b.part('box', '#ff5a5a', 0, 1.02, 1.05, 1, 0.12, 3, [0.5, 0, 0]);
    for (const x of [-0.52, 0.52]) b.part('box', '#ff8a7a', x, 1.16, 1.05, 0.1, 0.32, 3, [0.5, 0, 0]);
    b.part('roof', '#ff5a5a', 0, 2.6, -0.95, 1.8, 0.8, 1.6);
    for (let i = 0; i < 5; i++) b.part('box', '#ffd23f', 0, 0.3 + i * 0.32, -1.62, 1.1, 0.09, 0.09, null, 0.025, 0);
  },
  cart(b, k) {
    const c = of(['#ffffff', '#ffd23f', '#7fe0c0'], k);
    b.part('soft', c, 0, 0.55, 0.1, 1.3, 0.5, 2.3);
    b.part('soft', c, 0, 0.75, 0.85, 1.2, 0.5, 0.7);
    b.part('soft', '#5a3a2a', 0, 0.95, -0.25, 1.1, 0.22, 0.6);
    b.part('soft', '#5a3a2a', 0, 1.3, -0.56, 1.1, 0.6, 0.2);
    for (const x of [-0.58, 0.58]) for (const z of [-0.8, 0.75]) (b.rod('#c9d2e2', x, 0.8, z * 0.85, x, 2.05, z * 0.6, 0.04), b.part('wheel', '#3b3557', x * 1.12, 0.3, z, 0.24, 0.24, 0.6, [0, Math.PI / 2, 0]));
    b.part('soft', c, 0, 2.1, 0, 1.45, 0.16, 1.7);
  },
  green(b, k) {
    b.part('cyl', '#ffffff', 0, 1.3, 0, 0.09, 2.6, 0.09);
    b.part('cone', of(['#ff3f6a', '#ffd23f', '#3f8cff'], k), 0.52, 2.3, 0, 0.66, 1, 0.07, [0, 0, -Math.PI / 2], 0.03, 0);
    b.part('round', '#2a1840', 0, 0.03, 0, 0.5, 0.04, 0.5, null, 0, 0);
    for (const [x, z] of [[1.3, 0.7], [-1.6, 0.2]]) b.part('bead', '#ffffff', x, 0.12, z, 0.12, 0.12, 0.12, null, 0.022, 0);
  },
  sunflower(b, k) {
    const h = 1.35 + (k % 4) * 0.14;
    b.part('box', '#4fa83a', 0, h / 2, 0, 0.09, h, 0.09, null, 0.02, 0.3);
    b.part('low', '#6fbf3a', 0.2, h * 0.45, 0.05, 0.24, 0.07, 0.14, [0, 0, 0.5], 0.02, 0);
    b.part('round', '#ffc81e', 0, h, 0.1, 0.72, 0.08, 0.72, [1.05, 0, 0], 0.03, 0);
    b.part('round', '#7a4a20', 0, h + 0.03, 0.14, 0.36, 0.1, 0.36, [1.05, 0, 0], 0, 0);
  },
  crops(b, k) {
    const kind = k % 3, turn = (k % 2) * 0.2 - 0.1;
    b.sub(0, 0, 0, [0, turn, 0], () => {
      for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) {
        const x = -4 + i, z = -2.5 + j + ((i * 7 + j * 3) % 5) * 0.06;
        if (kind === 0) (b.part('low', '#ff8a2e', x, 0.26, z, 0.32, 0.26, 0.32, null, 0.035, 0.24), b.part('box', '#3f8a3a', x, 0.54, z, 0.07, 0.14, 0.07, null, 0, 0));
        else if (kind === 1) b.part('low', of(['#7fd04a', '#a4e06a', '#c95ac0'], i + j * 2), x, 0.22, z, 0.36, 0.26, 0.36, null, 0.035, 0.34);
        else b.part('spike', '#ffd35a', x, 0.55, z, 0.42, 1.1, 0.42, null, 0.03, 0.4);
      }
    });
  },
  tractor(b) {
    b.part('soft', '#e8453c', 0, 1.15, 0.75, 1.1, 0.85, 1.9);
    b.part('soft', '#e8453c', 0, 1.1, -0.6, 1.3, 0.6, 1.1);
    b.part('box', '#ffd23f', 0, 1.2, 1.72, 0.8, 0.5, 0.08, null, 0.03, 0);
    for (const x of [-0.95, 0.95]) (b.part('wheel', '#3b3557', x, 0.9, -0.65, 0.78, 0.78, 1.5, [0, Math.PI / 2, 0]), b.part('round', '#ffd23f', x, 0.9, -0.65, 0.95, 0.2, 0.95, [0, 0, Math.PI / 2]), b.part('wheel', '#3b3557', x * 0.75, 0.46, 1.25, 0.4, 0.4, 1, [0, Math.PI / 2, 0]));
    for (const x of [-0.6, 0.6]) for (const z of [-1.1, 0.05]) b.part('cyl', '#3b3557', x, 1.95, z, 0.08, 1.3, 0.08);
    b.part('soft', '#ffffff', 0, 2.62, -0.52, 1.6, 0.16, 1.6);
    b.part('cyl', '#3b3557', 0.32, 1.95, 1.1, 0.13, 0.9, 0.13);
  },
  crow(b) {
    b.part('box', TRUNK, 0, 1, 0, 0.13, 2, 0.13);
    b.part('box', TRUNK, 0, 1.45, 0, 1.9, 0.12, 0.12);
    b.part('soft', '#4a8cff', 0, 1.3, 0, 0.8, 0.85, 0.5);
    for (const x of [-0.65, 0.65]) b.part('soft', '#4a8cff', x, 1.45, 0, 0.7, 0.26, 0.28);
    b.part('ball', '#f6d9a8', 0, 1.98, 0, 0.32);
    b.part('round', '#d9a441', 0, 2.2, 0, 0.98, 0.07, 0.98);
    b.part('cone', '#d9a441', 0, 2.45, 0, 0.6, 0.5, 0.6);
  },
  hayroll(b, k) {
    b.part('round', '#f2c14a', 0, 0.75, 0, 1.5, 1.3, 1.5, [0, 0, Math.PI / 2], 0.05, 0.3);
    for (const x of [-0.67, 0.67]) b.part('round', '#d9a030', x, 0.75, 0, 0.9, 0.02, 0.9, [0, 0, Math.PI / 2], 0, 0);
    if (k % 3 === 0) b.part('round', '#ffd35a', 0.2, 2, 0.1, 1.3, 1.2, 1.3, [0, 0.4, Math.PI / 2], 0.05, 0.2);
  },
  igloo(b) {
    b.part('dome', '#f6fbff', 0, 0, 0, 2.2, 2, 2.2, null, 0.05, 0.16);
    for (const [y, r] of [[0.62, 2.08], [1.2, 1.76]]) b.part('ring', '#b9d6ea', 0, y, 0, r, 0.3, r, null, 0, 0);
    b.part('round', '#f6fbff', 0, 0.62, 2, 1.5, 1, 1.5, [Math.PI / 2, 0, 0], 0.05, 0.1);
    b.part('round', '#2f5a86', 0, 0.55, 2.47, 1, 0.1, 1.05, [Math.PI / 2, 0, 0], 0, 0);
  },
  sled(b, k) {
    const c = of(ROOFS, k);
    for (const x of [-0.32, 0.32]) (b.rod('#8a5a34', x, 0.08, -0.8, x, 0.08, 0.7, 0.05), b.rod('#8a5a34', x, 0.08, 0.7, x, 0.42, 1, 0.05));
    for (const x of [-0.24, 0, 0.24]) b.part('box', c, x, 0.34, -0.05, 0.2, 0.07, 1.5, null, 0.03, 0);
    b.part('soft', '#ffffff', 0, 0.55, -0.3, 0.6, 0.36, 0.6);
  },
  crystal(b, k, T) {
    const hot = T.fence.kind === 'stone', c = hot ? of(['#ff8a2e', '#ffb52e', '#ff5a3a'], k) : of(['#8fe6ff', '#b8c8ff', '#c9f4ff'], k);
    for (const [x, z, h, a, w] of [[0, 0, 1.7, 0, 0.62], [0.42, 0.2, 1.1, -0.42, 0.44], [-0.42, 0.12, 1.2, 0.4, 0.46], [0.05, 0.45, 0.75, 0.1, 0.36]]) b.part('crystal', c, x, -0.05, z, w, h, w, [z * 0.7, k, a], 0.04, 0.3);
  },
  basalt(b, k) {
    for (let i = 0; i < 7; i++) {
      const t = i * 1.05 + k, r = i ? 0.72 : 0, h = 1 + ((i * 5 + k) % 7) * 0.34 + (i ? 0 : 1.1);
      b.part('thin', of(['#5a4e54', '#6b5e64', '#4c4248'], i + k), Math.sin(t) * r, h / 2, Math.cos(t) * r, 0.86, h, 0.86, null, 0.045, 0.36);
    }
  },
  vent(b, k, T) {
    for (let i = 0; i < 11; i++) { const t = (i / 11) * 6.283, s = 0.34 + ((i * 3 + k) % 4) * 0.09; b.part(i % 2 ? 'rock' : 'rock2', T.rock, Math.cos(t) * 2.15, 0.12, Math.sin(t) * 1.5, s, s * 0.9, s, [0, i, 0], 0.04, 0.3); }
  },
};

const HEROES = {
  windmill(b) {
    b.part('cone', '#fff6e6', 0, 6, 0, 8.4, 13, 8.4, [0, 0.3, 0], 0.1, 0.24);
    b.part('round', '#ff6a5a', 0, 1.2, 0, 7.7, 0.6, 7.7, null, 0.09, 0);
    b.part('box', '#a8602f', 0, 1.6, 3.6, 1.6, 2.8, 0.6, null, 0.07);
    for (const [y, z] of [[5, 2.45], [7.6, 1.6]]) b.part('round', '#7fd4ff', 0, y, z, 1.1, 0.4, 1.1, [1.3, 0, 0], 0.1, 0);
    b.part('dome', '#ff6a5a', 0, 10.4, 0, 2.5, 2.6, 2.5, null, 0.09, 0);
    b.part('cyl', '#8a5a34', 0, 11, 1.8, 0.5, 2.4, 0.5, [Math.PI / 2, 0, 0], 0.07);
  },
  bandstand(b) {
    b.part('round', '#e6cfa2', 0, 0.4, 0, 12, 0.8, 12, null, 0.09);
    b.part('round', '#fff6e6', 0, 1, 0, 10.5, 0.6, 10.5, null, 0.09, 0);
    for (let i = 0; i < 8; i++) { const t = (i / 8) * 6.283 + 0.39; b.part('cyl', '#ffffff', Math.cos(t) * 4.7, 3.7, Math.sin(t) * 4.7, 0.42, 5, 0.42, null, 0.07); b.rod('#ffffff', Math.cos(t) * 4.7, 2, Math.sin(t) * 4.7, Math.cos(t + 0.785) * 4.7, 2, Math.sin(t + 0.785) * 4.7, 0.1); }
    b.part('cone', '#ff6f9f', 0, 7.9, 0, 12.6, 3.6, 12.6, null, 0.1, 0.12);
    b.part('round', '#ffffff', 0, 6.15, 0, 11.6, 0.5, 11.6, null, 0.08, 0);
    b.part('round', '#ffffff', 0, 9.9, 0, 2, 1.3, 2, null, 0.08);
    b.part('cone', '#ff6f9f', 0, 11.2, 0, 3, 1.6, 3, null, 0.08, 0);
    b.part('ball', '#ffd93a', 0, 12.3, 0, 0.45, 0.45, 0.45, null, 0.06);
  },
  clubhouse(b) {
    b.part('box', '#fff6e6', 0, 2.2, 0, 17, 4.4, 8, null, 0.09);
    for (const x of [-1, 1]) b.part('box', '#2fa06a', 0, 5.4, x * 2.5, 18.4, 0.5, 6, [x * 0.5, 0, 0], 0.09, 0);
    b.part('box', '#fff6e6', 0, 4.4, 2, 6, 8.6, 6, null, 0.09);
    b.part('roof', '#fff6e6', 0, 8.6, 2, 6, 2.6, 5.9, null, 0.09, 0);
    for (const x of [-1, 1]) b.part('box', '#2fa06a', x * 1.75, 9.9, 2, 4.8, 0.4, 7, [0, 0, -x * 0.7], 0.09, 0);
    b.part('round', '#ffffff', 0, 7.6, 5.05, 2.2, 0.2, 2.2, [Math.PI / 2, 0, 0], 0.1, 0);
    b.rod('#2a1840', 0, 7.6, 5.2, 0, 8.3, 5.2, 0.08, 'thin', 0);
    b.rod('#2a1840', 0, 7.6, 5.2, 0.5, 7.4, 5.2, 0.08, 'thin', 0);
    b.part('box', '#ff6a5a', 0, 1.6, 5.05, 2, 3.2, 0.2, null, 0.07);
    for (const x of [-7, -5, 5, 7]) (b.part('box', '#ffffff', x, 2.4, 4.05, 1.3, 2, 0.1, null, 0.06, 0), b.part('box', '#7fd4ff', x, 2.4, 4.12, 1, 1.7, 0.1, null, 0, 0.2));
    for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) b.part('cyl', '#ffffff', -8 + i * 2, 1.7, 6.2, 0.28, 3.4, 0.28, null, 0.05);
    b.part('box', '#2fa06a', -5.6, 3.5, 5.6, 6.2, 0.25, 3.2, [0.15, 0, 0], 0.07, 0);
    b.part('box', '#2fa06a', 5.6, 3.5, 5.6, 6.2, 0.25, 3.2, [0.15, 0, 0], 0.07, 0);
    b.part('cyl', '#ffffff', 0, 13.4, 2, 0.2, 4.4, 0.2, null, 0.05);
    b.part('box', '#ff3f6a', 1.3, 14.7, 2, 2.4, 1.4, 0.1, null, 0.06, 0);
  },
  barn(b) {
    b.part('box', '#d9483a', 0, 3.2, 0, 11, 6.4, 13, null, 0.1);
    for (const x of [-1, 1]) {
      b.part('box', '#fff6e6', x * 5.3, 3.2, 6.45, 0.6, 6.4, 0.3, null, 0.06, 0);
      b.part('box', '#5a4a5e', x * 4.6, 7.5, 0, 3.6, 0.5, 14, [0, 0, -x * 0.95], 0.09, 0);
      b.part('box', '#6f5d74', x * 1.75, 9.6, 0, 4, 0.5, 14, [0, 0, -x * 0.42], 0.09, 0);
    }
    b.part('roof', '#d9483a', 0, 6.3, 0, 10.6, 3.9, 12.9, null, 0.05, 0);
    b.part('box', '#d9483a', 0, 7.4, 0, 6.6, 3, 12.8, null, 0, 0);
    b.part('box', '#fff6e6', 0, 2.2, 6.5, 4.4, 4.4, 0.24, null, 0.07, 0);
    b.part('box', '#b8352a', 0, 2.2, 6.62, 3.8, 3.9, 0.16, null, 0, 0);
    for (const s of [-1, 1]) b.part('box', '#fff6e6', 0, 2.2, 6.74, 0.4, 5, 0.1, [0, 0, s * 0.77], 0, 0);
    b.part('round', '#ffd35a', 0, 7.6, 6.4, 1.8, 0.3, 1.8, [Math.PI / 2, 0, 0], 0.12, 0);
    b.part('round', '#c9d2e2', 10, 6, -1, 5, 12, 5, null, 0.1, 0.2);
    b.part('dome', '#e8453c', 10, 12, -1, 2.6, 2.2, 2.6, null, 0.09, 0);
    for (const y of [3, 6, 9]) b.part('ring', '#aab4c8', 10, y, -1, 2.52, 0.8, 2.52, null, 0, 0);
  },
  icePalace(b) {
    const c = ['#c9efff', '#a8dcff', '#e6f8ff'];
    b.part('box', c[1], 0, 2.4, 0, 13, 4.8, 6, null, 0.09, 0.2);
    for (let i = 0; i < 7; i++) b.part('box', c[2], -5.6 + i * 1.87, 5.2, 2.6, 0.9, 1, 0.8, null, 0.06, 0);
    for (const [x, z, h, w] of [[-6.8, 1.5, 9, 3], [6.8, 1.5, 9, 3], [0, -1, 13, 4.2], [-3.5, -1.5, 10, 2.4], [3.5, -1.5, 10, 2.4]]) {
      b.part('cyl', c[0], x, h / 2, z, w, h, w, null, 0.09, 0.24);
      b.part('spike', x ? '#6fb8ff' : '#ff8fd2', x, h + w * 0.9, z, w * 1.25, w * 1.9, w * 1.25, null, 0.08, 0.1);
      b.part('ball', '#ffffff', x, h + w * 1.9, z, 0.3, 0.3, 0.3, null, 0.05);
    }
    b.part('round', '#4a8ccc', 0, 1.9, 3.05, 2.8, 0.1, 3.6, [Math.PI / 2, 0, 0], 0.12, 0);
    b.part('round', '#ffd93a', 0, 8.8, 1.1, 1.5, 0.2, 1.5, [Math.PI / 2, 0, 0], 0.09, 0);
  },
  volcano(b) {
    b.part('cone', '#5f4a4c', 0, 8, 0, 40, 18, 34, [0, 0.2, 0], 0.12, 0.3);
    b.part('cone', '#6f5658', 9, 4, 5, 20, 9, 18, [0, 1, 0], 0.1, 0.3);
    b.part('cone', '#54434a', -11, 4.6, 4, 21, 10, 20, [0, 2, 0], 0.1, 0.3);
    b.part('round', '#ffb02e', 0, 13.95, 0, 7.6, 1.2, 7, null, 0, 0);
    for (let i = 0; i < 12; i++) { const t = (i / 12) * 6.283; b.part(i % 2 ? 'rock' : 'rock2', '#4c3a3e', Math.cos(t) * 3.9, 13.9 + (i % 3) * 0.3, Math.sin(t) * 3.5, 1.3, 1.3, 1.2, [0, i, 0], 0.08, 0); }
    for (const [x, w, l, z] of [[0.4, 2.1, 11.5, 7.6], [-3.4, 1.2, 8, 6.4], [4, 1.3, 7, 6]]) b.part('soft', '#ff7a1e', x * 1.35, 14 - l * 0.42, z * 1.02 - 0.7, w, l, 0.7, [-0.76, 0, x * 0.055], 0, 0);
  },
};
/** Parts of the hero that turn: only the wings of the windmill. */
function wings(b) {
  for (let i = 0; i < 4; i++) b.sub(0, 0, 0, [0, 0, (i * Math.PI) / 2], () => {
    b.part('box', '#8a5a34', 0, 3.1, 0, 0.3, 6.4, 0.2, null, 0.06, 0);
    b.part('box', i % 2 ? '#ffffff' : '#ffe08a', 0.75, 3.7, -0.02, 1.3, 4.6, 0.1, null, 0.06, 0);
  });
  b.part('ball', '#ffd93a', 0, 0, 0.1, 0.55, 0.55, 0.45, null, 0.07);
}

const CLOUD_VERT = /* glsl */ `
attribute vec4 aDrift; // centre x, y, z, speed
uniform float uTime;
varying vec3 vN;
varying float vFar;
void main() {
  vec3 c = aDrift.xyz;
  c.x = mod(c.x + uTime * aDrift.w + 150.0, 300.0) - 150.0;
  vN = normal;
  vec3 world = c + position;
  vFar = smoothstep(150.0, 118.0, abs(c.x));
  gl_Position = projectionMatrix * viewMatrix * vec4(c + position * vFar, 1.0);
}
`;
const CLOUD_FRAG = /* glsl */ `
uniform vec3 uCloud, uHorizon, uTint, uSun;
varying vec3 vN;
varying float vFar;
void main() {
  vec3 n = normalize(vN);
  float light = smoothstep(-0.25, 0.1, dot(n, uSun)) * 0.55 + smoothstep(0.3, 0.36, dot(n, uSun)) * 0.45;
  vec3 col = mix(mix(uHorizon, uCloud, 0.35) * 0.93, uCloud, light) * mix(vec3(1.0), uTint, 0.8);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}
`;
function clouds(stage, T) {
  const ball = new THREE.IcosahedronGeometry(1, 2), p = ball.attributes.position, position = [], normal = [], drift = [];
  for (let k = 0; k < 11; k++) {
    const x = -140 + k * 28 + ((k * 37) % 13), y = 30 + ((k * 7) % 5) * 5.5, z = -88 - ((k * 53) % 60), s = 3.4 + ((k * 11) % 7) * 0.5;
    for (const [dx, dy, dz, r] of [[0, 0, 0, 1.25], [1.35, -0.25, 0.1, 0.9], [-1.3, -0.3, 0, 0.95], [0.6, 0.5, -0.1, 0.85], [-0.55, 0.35, 0.2, 0.8], [2.2, -0.5, 0, 0.55], [-2.1, -0.5, 0, 0.55]])
      for (let i = 0; i < p.count; i++) {
        position.push((dx + p.getX(i) * r) * s, Math.max(-0.62, dy + p.getY(i) * r * 0.82) * s, (dz + p.getZ(i) * r * 0.7) * s);
        normal.push(p.getX(i), p.getY(i), p.getZ(i));
        drift.push(x, y, z, 0.55 + (k % 3) * 0.22);
      }
  }
  ball.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('aDrift', new THREE.Float32BufferAttribute(drift, 4));
  const { uTime, uTint, uSun } = stage.uniforms;
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'Clouds', uniforms: { uTime, uTint, uSun, uCloud: { value: new THREE.Color(T.cloud) }, uHorizon: { value: new THREE.Color(T.noon.top) } }, vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  return mesh;
}
const HILL_VERT = /* glsl */ `
attribute vec3 color;
varying vec3 vCol;
varying vec3 vWorld;
varying vec3 vN;
void main() { vCol = color; vWorld = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }
`;
const HILL_FRAG = /* glsl */ `
${DAYLIGHT}
uniform vec3 uSun;
varying vec3 vCol;
varying vec3 vWorld;
varying vec3 vN;
void main() {
  vec3 n = normalize(vN);
  float light = 0.8 + 0.12 * smoothstep(0.25, 0.32, dot(n, uSun)) + 0.12 * smoothstep(0.6, 0.67, dot(n, uSun));
  float band = 0.97 + 0.05 * step(0.0, sin(vWorld.x * 0.42 + vWorld.y * 0.8));
  vec3 col = vCol * light * band * uTint * mix(vec3(1.0), vec3(0.55, 0.55, 0.82), uEvening);
  gl_FragColor = vec4(mix(col, uFogColor, fogAt(vWorld) * 0.62), 1.0);
  #include <colorspace_fragment>
}
`;
function hills(stage, T, list) {
  const unit = new THREE.SphereGeometry(1, 28, 9, 0, Math.PI * 2, 0, Math.PI / 2), p = unit.attributes.position, position = [], normal = [], color = [], index = [], c = new THREE.Color(), n = new THREE.Vector3();
  for (const h of list) {
    const first = position.length / 3;
    c.set(T.hill[h.back]);
    for (let i = 0; i < p.count; i++) {
      const t = Math.atan2(p.getZ(i), p.getX(i)), w = 1 + Math.hypot(p.getX(i), p.getZ(i)) * (0.09 * Math.sin(t * 3 + h.x) + 0.05 * Math.sin(t * 5 + h.z)); // round at the top
      position.push(h.x + p.getX(i) * h.rx * w, p.getY(i) * h.h * w - 0.6, h.z + p.getZ(i) * h.rz * w);
      n.set(p.getX(i) / h.rx, p.getY(i) / h.h, p.getZ(i) / h.rz).normalize();
      normal.push(n.x, n.y, n.z);
      color.push(c.r, c.g, c.b);
    }
    for (const i of unit.index.array) index.push(first + i);
  }
  unit.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  g.setIndex(index);
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'Hills', uniforms: stage.uniforms, vertexShader: HILL_VERT, fragmentShader: HILL_FRAG }));
  mesh.renderOrder = 2;
  return mesh;
}
/** All models of a plan by side: 0 north, 1 east, 2 south, 3 west. Works in Node. */
export function sceneryBatches(arena) {
  const T = themeOf(arena), plan = planScenery(arena), sides = [0, 1, 2, 3].map(() => new Batch());
  plan.items.forEach((o) => {
    const side = Math.abs(o.x) / arena.w > Math.abs(o.z) / arena.h ? (o.x > 0 ? 1 : 3) : o.z > 0 ? 2 : 0;
    MODELS[o.model](sides[side].at(o.x, 0, o.z, o.turn, o.size), o.k, T);
  });
  return sides;
}
export function heroBatch(arena) {
  const b = new Batch(), { hero } = planScenery(arena);
  (HEROES[arena.hero] ?? HEROES.windmill)(b.at(hero.x, 0, hero.z, -hero.x * 0.012, 1.15));
  return b;
}

/** @param {import('./index.js').Stage3D} stage @returns {import('./index.js').Part} */
export function createScenery(stage) {
  const { scene } = stage;
  let built = [], turning = null, ink = true, shown = null;
  function clear() {
    for (const b of built) b.dispose();
    built = [];
    turning = null;
  }
  const add = (batch, options) => {
    if (!batch.count) return null;
    const made = batch.mesh(stage, options);
    scene.add(made.group);
    built.push(made);
    return made;
  };
  const own = (mesh) => {
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
    built.push({ dispose: () => (mesh.removeFromParent(), mesh.geometry.dispose(), mesh.material.dispose()) });
  };
  function build(a) {
    clear();
    shown = a;
    const T = themeOf(a), plan = planScenery(a);
    for (const b of sceneryBatches(a)) add(b, { order: 1, ink });
    add(heroBatch(a), { order: 1.5 });
    if ((a.hero ?? 'windmill') === 'windmill') {
      const b = new Batch();
      wings(b);
      const w = add(b, { order: 1.6 });
      turning = { x: plan.hero.x + 0.1, y: 12.65, z: plan.hero.z + 3.6, meshes: w.meshes };
    }
    own(hills(stage, T, plan.hills));
    own(clouds(stage, T));
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(1.15, 1.15, 1.15), axis = new THREE.Vector3(0, 0, 1);
  return {
    arena: (f) => build(f.arena),
    frame(f) {
      if (!turning) return;
      m.compose(p.set(turning.x, turning.y, turning.z), q.setFromAxisAngle(axis, -f.time * 0.55), s);
      for (const mesh of turning.meshes) (mesh.matrix.copy(m), (mesh.matrixWorldNeedsUpdate = true));
    },
    quality(level) {
      // Weak devices: no outlines out there, that is half of the triangles.
      if (ink === (level.name !== 'low')) return;
      ink = !ink;
      if (shown) build(shown);
    },
    dispose: clear,
  };
}
