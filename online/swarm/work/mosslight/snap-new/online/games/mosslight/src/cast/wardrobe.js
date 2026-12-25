// Everything a traveller can wear, hold, become or take along. Shapes only, in the bind pose of rig.js. No DOM.
// Keys are the ids of COSMETICS in core/content.js. A missing id falls back to the first of its slot, never to nothing.
import { B, INK, Sculpt, sculptBody, sculptPack, sculptLamp, sculptTools } from './rig.js';
import { COSMETICS, readLook } from '../core/content.js';

const { sin, cos, PI, abs, min, max } = Math;
const W = '#ffffff';

/* ------------------------------------------------------------------ hats */

/** top: where a crown or a hot duck sits. body: changes below the neck. */
export const HATS = {
  sprout: {
    top: 1.96,
    make(s) {
      s.on(B.hat).push(0, 1.5, 0.03, 0.09, 0, 0);
      s.turn(0, 0, 0, [[0.4, 0.05], [0.56, 0.015], [0.72, -0.045], [0.745, -0.02], [0.73, 0.012], [0.56, 0.075], [0.42, 0.11]], W, { seg: 26, tint: 1, cloth: 1, ripple: [3, 0.03] });
      s.turn(0, 0, 0, [[0.41, -0.015], [0.55, -0.02], [0.71, -0.07], [0.72, -0.055]], INK.bone, { seg: 26, cloth: 1, ripple: [3, 0.03], shade: 0.92 });
      s.turn(0, 0, 0, [[0.455, 0.03], [0.462, 0.13], [0.42, 0.26], [0.3, 0.38], [0.14, 0.43], [0.001, 0.44]], W, { seg: 20, tint: 1, cloth: 1 });
      s.hoop(0, 0.1, 0, 0.45, 0.042, '#e8432c', { seg: 22, sides: 6, cloth: 1 });
      s.ball(-0.34, 0.12, -0.32, 0.085, 0.06, 0.05, '#e8432c', { seg: 8, rot: [0, 0.8, 0.3] });
      s.pop();
      s.on(B.sprout).rope([[0, 1.9, 0.04], [0.02, 2.0, 0.04], [0.0, 2.11, 0.05]], [0.028, 0.024, 0.02], '#4f9440', { seg: 6 });
      s.leaf(0, 2.1, 0.05, 0.31, 0.2, '#b2e03e', { rot: [0, 0.2, 0.42], bend: 0.3, thick: 0.035 });
      s.leaf(0, 2.1, 0.05, 0.27, 0.18, '#6cbb45', { rot: [0, PI - 0.3, 0.55], bend: 0.3, thick: 0.035 });
    },
  },
  frog: {
    top: 1.88,
    make(s) {
      s.on(B.hat).ball(0, 1.44, 0.07, 0.52, 0.42, 0.47, '#6fc24a', { seg: 20, rows: 12, top: '#8fdc5e', cloth: 1 });
      s.ball(0, 1.02, 0.15, 0.36, 0.2, 0.32, '#6fc24a', { seg: 14, cloth: 1 });
      s.hoop(0, 1.42, -0.1, 0.43, 0.05, '#e6ffb0', { seg: 20, sides: 6, rot: [-1.42, 0, 0], arc: PI * 2 });
      s.both((k) => {
        s.ball(k * 0.25, 1.84, -0.1, 0.16, 0.16, 0.15, '#7fce54', { seg: 12 });
        s.ball(k * 0.255, 1.86, -0.17, 0.115, 0.115, 0.1, W, { seg: 12, gloss: 0.8 });
        s.ball(k * 0.25, 1.86, -0.25, 0.055, 0.065, 0.03, '#241a2c', { seg: 8, gloss: 1 });
        s.ball(k * 0.42, 1.52, -0.22, 0.06, 0.04, 0.05, '#ff9fae', { seg: 8 });
      });
      s.rope([[-0.17, 1.74, -0.33], [0, 1.69, -0.38], [0.17, 1.74, -0.33]], 0.016, '#3e8a34', { seg: 5 });
    },
  },
  mushroom: {
    top: 2.14,
    make(s) {
      s.on(B.hat).turn(0, 1.5, 0.03, [[0.44, -0.02], [0.7, -0.09], [0.78, -0.04], [0.74, 0.12], [0.56, 0.36], [0.3, 0.53], [0.12, 0.59], [0.001, 0.6]], '#e8452f', { seg: 24, top: '#ff6a45', gloss: 0.4 });
      s.turn(0, 1.5, 0.03, [[0.38, 0.02], [0.6, -0.06], [0.72, -0.085]], '#ffe9cf', { seg: 24, shade: 0.95 });
      for (const [a, r, y, k] of [[0.3, 0.6, 0.27, 0.13], [1.7, 0.63, 0.22, 0.1], [2.9, 0.58, 0.3, 0.14], [4.1, 0.64, 0.2, 0.11], [5.2, 0.6, 0.28, 0.12], [0.9, 0.3, 0.5, 0.1], [3.6, 0.28, 0.52, 0.11]])
        s.ball(cos(a) * r, 1.5 + y, 0.03 + sin(a) * r, k, k * 0.62, k, '#fff6e4', { seg: 9, rot: [sin(a) * r * 1.5, 0, -cos(a) * r * 1.5] });
    },
  },
  chef: {
    top: 2.3,
    make(s) {
      s.on(B.hat).turn(0, 1.5, 0.03, [[0.455, -0.02], [0.47, 0.03], [0.46, 0.22], [0.44, 0.24]], '#fffdf6', { seg: 20, cloth: 1 });
      s.on(B.sprout);
      for (let i = 0; i < 6; i++) s.ball(cos(i * 1.047) * 0.27, 1.92 + (i % 2) * 0.05, 0.03 + sin(i * 1.047) * 0.27, 0.27, 0.23, 0.27, '#ffffff', { seg: 12, cloth: 1 });
      s.ball(0, 2.06, 0.03, 0.31, 0.25, 0.31, '#ffffff', { seg: 14, cloth: 1 });
      s.on(B.hat).ball(0.0, 1.63, -0.44, 0.07, 0.07, 0.03, '#ffb52e', { seg: 8, gloss: 0.6 });
      s.on(B.head).both((k) => s.rope([[k * 0.02, 1.185, -0.46], [k * 0.12, 1.2, -0.46], [k * 0.2, 1.25, -0.42]], [0.03, 0.036, 0.008], INK.hair, { seg: 6 }));
    },
  },
  cone: {
    top: 2.42,
    make(s) {
      s.on(B.hat).push(0, 1.5, 0.03, 0.05, 0, 0.1);
      s.box(0, 0.0, 0, 1.0, 0.09, 1.0, '#ff7a2e', { seg: 16, rows: 6, box: 0.3 });
      s.turn(0, 0, 0, [[0.42, 0.03], [0.34, 0.24]], '#ff7a2e', { seg: 18 }).turn(0, 0, 0, [[0.345, 0.24], [0.27, 0.44]], '#ffffff', { seg: 18, gloss: 0.6 });
      s.turn(0, 0, 0, [[0.268, 0.44], [0.19, 0.64]], '#ff7a2e', { seg: 18 }).turn(0, 0, 0, [[0.193, 0.64], [0.13, 0.79]], '#ffffff', { seg: 18, gloss: 0.6 });
      s.turn(0, 0, 0, [[0.128, 0.79], [0.08, 0.92], [0.03, 0.945], [0.001, 0.945]], '#ff7a2e', { seg: 18 });
      s.pop();
    },
  },
  beehive: {
    top: 2.24,
    make(s) {
      s.on(B.hat);
      [[0.47, 0.03], [0.5, 0.16], [0.44, 0.31], [0.34, 0.45], [0.21, 0.57]].forEach(([r, y], i) => s.hoop(0, 1.52 + y, 0.03, r - 0.09, 0.105, i % 2 ? '#e8a53a' : '#f5bd52', { seg: 20, sides: 8 }));
      s.ball(0, 1.72, 0.03, 0.4, 0.42, 0.4, '#e0982f', { seg: 14 }).ball(0, 1.66, -0.44, 0.1, 0.11, 0.05, '#4a2a22', { seg: 10 });
      s.on(B.sprout);
      for (let i = 0; i < 3; i++) bee(s, cos(i * 2.1 + 0.4) * 0.66, 2.05 + i * 0.1, 0.03 + sin(i * 2.1 + 0.4) * 0.6, 0.085, i * 2.1);
    },
  },
  lighthouse: {
    top: 2.62,
    make(s) {
      s.on(B.hat).turn(0, 1.5, 0.03, [[0.52, -0.03], [0.55, 0.03], [0.46, 0.1]], '#8a93a5', { seg: 18 });
      for (let i = 0; i < 4; i++) s.turn(0, 1.58 + i * 0.15, 0.03, [[0.37 - i * 0.035, 0], [0.335 - i * 0.035, 0.15]], i % 2 ? '#ffffff' : '#e8402f', { seg: 18, gloss: 0.4 });
      s.turn(0, 2.18, 0.03, [[0.24, 0], [0.34, 0.02], [0.34, 0.06], [0.2, 0.07]], '#fff0cd', { seg: 16 });
      s.ball(0, 2.35, 0.03, 0.16, 0.13, 0.16, '#ffe9a0', { seg: 12, glow: 1 }).turn(0, 2.47, 0.03, [[0.24, 0], [0.12, 0.12], [0.001, 0.17]], '#e8402f', { seg: 14 });
      s.on(B.sprout).push(0, 2.35, 0.03, 0, 0, 0);
      s.both((k) => s.rope([[k * 0.12, 0, 0], [k * 0.75, 0.02, 0]], [0.05, 0.17], '#fff2b8', { glow: 1, seg: 8, caps: 1 }));
      s.pop();
    },
  },
  champion: {
    top: 2.34,
    make(s) {
      s.on(B.hat).turn(0, 1.5, 0.03, [[0.47, -0.02], [0.52, 0.03], [0.44, 0.1], [0.3, 0.14]], '#ffc83a', { seg: 20, gloss: 1 });
      s.ball(0, 1.86, 0.03, 0.27, 0.27, 0.27, '#fff0a8', { seg: 14, glow: 1 });
      for (let i = 0; i < 6; i++) s.rope([[cos(i * 1.047) * 0.29, 1.62, 0.03 + sin(i * 1.047) * 0.29], [cos(i * 1.047) * 0.33, 1.86, 0.03 + sin(i * 1.047) * 0.33], [cos(i * 1.047) * 0.2, 2.1, 0.03 + sin(i * 1.047) * 0.2]], 0.025, '#e09a1e', { seg: 5, gloss: 1 });
      s.turn(0, 2.08, 0.03, [[0.3, 0], [0.16, 0.12], [0.05, 0.17], [0.001, 0.24]], '#ffc83a', { seg: 16, gloss: 1 });
    },
  },
  sheepwig: {
    top: 1.98,
    make(s) {
      s.on(B.hat);
      for (let i = 0; i < 17; i++) {
        const a = i * 2.399, y = 1 - (i / 16) * 1.15, r = Math.sqrt(max(0, 1 - y * y * 0.8));
        const z = sin(a) * r * 0.42 + 0.1;
        if (z < -0.26 && y < 0.35) continue;
        s.ball(cos(a) * r * 0.44, 1.47 + y * 0.32, z, 0.2, 0.18, 0.19, '#fff8ea', { seg: 9, top: '#ffffff' });
      }
      s.both((k) => s.ball(k * 0.56, 1.42, 0.02, 0.17, 0.07, 0.1, '#4b3a48', { seg: 9, rot: [0, 0, k * -0.45] }));
    },
  },
  chest: {
    top: 2.08,
    make(s) {
      s.on(B.hat).box(0, 1.6, 0.03, 0.98, 0.34, 0.8, '#9a5a2c', { seg: 16, rows: 8 });
      s.push(0, 1.76, 0.03, 0, 0, PI / 2).turn(0, 0, 0, [[0.001, -0.49], [0.38, -0.49], [0.4, -0.46], [0.4, 0.46], [0.38, 0.49], [0.001, 0.49]], '#b36a33', { seg: 18 }).pop();
      for (const x of [-0.38, 0, 0.38]) s.hoop(x, 1.76, 0.03, 0.4, 0.03, '#ffc83a', { seg: 18, sides: 5, rot: [0, 0, PI / 2], gloss: 1 });
      s.box(0, 1.66, -0.4, 0.17, 0.2, 0.06, '#ffc83a', { seg: 10, rows: 6, gloss: 1 }).ball(0, 1.65, -0.44, 0.03, 0.04, 0.02, '#4a2a22', { seg: 6 });
    },
  },
  /* the Locals */
  straw: {
    top: 1.94, nose: 2.3, ink: { coat: '#c8763a', coatLow: '#9a4e22', scarf: '#d8432c', hair: '#c9893c', hairTop: '#e0a852', trousers: '#4a5f8a' },
    make(s) {
      s.on(B.hat).push(0, 1.52, 0.03, 0.05, 0, -0.06);
      s.turn(0, 0, 0, [[0.4, 0.03], [0.62, 0.02], [0.86, -0.03], [0.88, 0.0], [0.62, 0.065], [0.42, 0.08]], '#f0cf6e', { seg: 26, ripple: [9, 0.025], cloth: 1, top: '#ffe08a' });
      s.turn(0, 0, 0, [[0.44, 0.03], [0.43, 0.2], [0.33, 0.33], [0.12, 0.36], [0.001, 0.36]], '#f0cf6e', { seg: 20, top: '#ffe392' }).hoop(0, 0.1, 0, 0.435, 0.035, '#b5452c', { seg: 20, sides: 6 });
      s.rope([[0.3, 0.12, -0.35], [0.45, 0.3, -0.42], [0.62, 0.36, -0.44]], [0.012, 0.012, 0.03], '#e8b84a', { seg: 5 });
      s.pop();
      s.on(B.head).ball(0, 1.14, -0.43, 0.15, 0.06, 0.06, '#c9893c', { seg: 9 });
    },
  },
  hood: {
    top: 1.94, ink: { coat: '#4c9a4a', coatLow: '#2f6e38', scarf: '#2f7a3f', scarf2: '#5fae54', hair: '#2f3b2a', hairTop: '#48583a', trousers: '#3a4a3a' },
    make(s) {
      s.on(B.hat).ball(0, 1.4, 0.09, 0.53, 0.46, 0.47, '#4f9e4c', { seg: 20, rows: 12, top: '#6cbb5a', cloth: 1 });
      s.rope([[0, 1.78, 0.15], [0, 1.9, 0.34], [0.03, 1.8, 0.56], [0.06, 1.62, 0.62]], [0.22, 0.15, 0.09, 0.05], '#5bab52', { seg: 9, cloth: 1 });
      s.hoop(0, 1.36, -0.13, 0.45, 0.05, '#2f7a3f', { seg: 22, sides: 6, rot: [-1.45, 0, 0], cloth: 1 });
      s.leaf(-0.3, 1.72, -0.2, 0.3, 0.17, '#b2e03e', { rot: [0.3, 2.3, 0.5] });
    },
  },
  otter: {
    top: 1.86, ink: { coat: '#4f86c4', coatLow: '#2f5f9a', scarf: '#ffd23f', scarf2: '#ffe27a', hair: '#7a4a32', hairTop: '#93603f' }, pack: false,
    make(s) {
      s.on(B.hat).ball(0, 1.44, 0.08, 0.51, 0.4, 0.45, '#8a5a3c', { seg: 20, rows: 12, top: '#a87350', gloss: 0.3 });
      s.both((k) => {
        s.ball(k * 0.36, 1.77, 0.03, 0.1, 0.1, 0.06, '#7a4a32', { seg: 9 }).ball(k * 0.355, 1.77, -0.02, 0.055, 0.055, 0.03, '#d9a27a', { seg: 7 });
        s.ball(k * 0.16, 1.74, -0.3, 0.045, 0.055, 0.03, '#241a2c', { seg: 7, gloss: 1 });
        s.ball(k * 0.07, 1.63, -0.42, 0.09, 0.07, 0.06, '#ead0b0', { seg: 8 });
      });
      s.ball(0, 1.68, -0.45, 0.055, 0.04, 0.04, '#241a2c', { seg: 7, gloss: 1 });
      s.on(B.hips).hoop(0, 0.5, 0, 0.42, 0.13, '#ffffff', { seg: 24, sides: 9, gloss: 0.7, stripes: ['#ff5a4f', '#ffffff'], count: 8 });
    },
  },
  backpack: {
    top: 1.86, size: 0.84, pack: false, ink: { coat: '#ff9fb8', coatLow: '#d86a8c', scarf: '#6ad0c0', scarf2: '#9fe8da', hair: '#ffcf6e', hairTop: '#ffe39a', trousers: '#7a5aa8' },
    make(s) {
      s.on(B.hat).push(0, 1.52, 0.06, 0.1, 0, 0).turn(0, 0, 0, [[0.47, -0.04], [0.49, 0.03], [0.43, 0.2], [0.26, 0.32], [0.001, 0.36]], '#ffd23f', { seg: 18, cloth: 1 });
      s.ball(0, 0.02, -0.46, 0.26, 0.035, 0.2, '#ffb52e', { seg: 12 }).ball(0, 0.38, 0, 0.09, 0.09, 0.09, '#ff658c', { seg: 9 }).pop();
      // A rucksack larger than its owner, with everything in it.
      s.on(B.pack).box(0, 0.98, 0.52, 0.94, 1.24, 0.6, '#c45a86', { seg: 16, rows: 10, box: 0.4, cloth: 1, top: '#e07aa4' });
      s.box(0, 0.72, 0.84, 0.66, 0.48, 0.24, '#8a5ac4', { seg: 12, rows: 7, box: 0.4 }).box(0, 1.62, 0.5, 0.98, 0.2, 0.64, '#ffb52e', { seg: 14, rows: 7, box: 0.5 });
      s.rope([[-0.55, 1.8, 0.5], [0.55, 1.8, 0.5]], 0.14, '#8fe0c3', { seg: 10, stripes: ['#8fe0c3', '#e4fff4'], bands: 9 });
      s.push(0.5, 0.7, 0.62, 0, 0, -0.2).turn(0, 0, 0, [[0.14, 0], [0.16, 0.1], [0.13, 0.12]], '#9aa7b8', { seg: 12, gloss: 0.9 }).rope([[0, 0.12, 0], [0, 0.42, 0]], 0.02, '#8d4527', { seg: 5 }).pop();
      s.ball(-0.52, 1.3, 0.6, 0.12, 0.17, 0.12, '#ff7041', { seg: 9 }).leaf(-0.52, 1.46, 0.6, 0.24, 0.12, '#6cbb45', { rot: [0, 0.6, 1.2] });
    },
  },
  shawl: {
    top: 1.96, ink: { coat: '#9a78c8', coatLow: '#7354a4', scarf: '#e8c8ff', scarf2: '#c79be8', hair: '#e8e4ee', hairTop: '#ffffff', trousers: '#5a4a7a' }, pack: false,
    make(s) {
      s.on(B.hat).ball(0, 1.82, 0.14, 0.2, 0.17, 0.2, '#f4f0f8', { seg: 12 }).rope([[-0.3, 1.92, 0.2], [0.3, 1.78, 0.1]], [0.02, 0.02], '#ff9f24', { seg: 5 }).ball(0.32, 1.775, 0.1, 0.045, 0.045, 0.045, '#ff658c', { seg: 7 });
      // Round glasses.
      s.on(B.head).both((k) => s.hoop(k * 0.155, 1.27, -0.42, 0.1, 0.014, '#ffcf5a', { seg: 14, sides: 5, rot: [PI / 2, 0, k * -0.25], gloss: 1 })).rope([[-0.06, 1.28, -0.44], [0.06, 1.28, -0.44]], 0.012, '#ffcf5a', { seg: 5 });
      s.on(B.chest).turn(0, 0, 0, [[0.46, 0.5], [0.44, 0.56], [0.36, 0.76], [0.25, 0.9]], '#c79be8', { seg: 20, ripple: [10, 0.05], cloth: 1, top: '#e6ccff' });
      for (let i = 0; i < 12; i++) s.ball(cos((i / 12) * PI * 2) * 0.46, 0.47, sin((i / 12) * PI * 2) * 0.46, 0.028, 0.045, 0.028, '#fff0cd', { seg: 6 });
    },
  },
  cape: {
    top: 2.0, ink: { coat: '#8a2f4a', coatLow: '#5f1c33', scarf: '#fff0cd', scarf2: '#ffffff', hair: '#2c1c24', hairTop: '#4a3038', trousers: '#33233a' }, pack: false,
    make(s) {
      s.on(B.hat).push(0, 1.51, 0.03, 0.06, 0, 0.16);
      s.turn(0, 0, 0, [[0.42, 0.03], [0.62, 0.03], [0.8, 0.12], [0.82, 0.15], [0.62, 0.085], [0.42, 0.1]], '#7a2440', { seg: 24, ripple: [3, 0.09], cloth: 1 }).turn(0, 0, 0, [[0.44, 0.03], [0.42, 0.22], [0.36, 0.3], [0.001, 0.31]], '#8f2d4c', { seg: 18, cloth: 1 });
      s.hoop(0, 0.1, 0, 0.44, 0.035, '#ffc83a', { seg: 18, sides: 6, gloss: 1 });
      s.pop();
      s.on(B.sprout).rope([[-0.42, 1.68, 0.05], [-0.62, 1.98, 0.2], [-0.52, 2.16, 0.5], [-0.28, 2.14, 0.72]], [0.05, 0.11, 0.12, 0.05], '#fff6e4', { flat: 1.5, seg: 8 });
      s.on(B.head).both((k) => s.rope([[k * 0.02, 1.175, -0.455], [k * 0.13, 1.16, -0.45], [k * 0.24, 1.2, -0.42], [k * 0.29, 1.3, -0.4]], [0.036, 0.042, 0.026, 0.008], '#2c1c24', { seg: 6 }));
      const at = (u, v) => [(u - 0.5) * (0.5 + v * 0.75), 0.92 - v * 0.62, 0.23 + v * 0.2 + sin(u * PI * 5) * 0.035 * v];
      s.on(B.chest).sheet(at, (u, v) => (v > 0.86 ? '#ffc83a' : (Math.floor(u * 6) % 2 ? '#d9563f' : '#c4452f')), 10, 5, { cloth: 1 });
    },
  },
};
export const hatOf = (id) => HATS[id] ?? HATS.sprout;

/* ----------------------------------------------------------------- wings */

/** Two cloth panels per side. The fold is the tip bone. pal: colours by patch, edge: colour of the bones, scallop: depth of the hem. */
const WINGS = {
  patch: { pal: (u, v, k) => ['#ff713b', '#ffae38', '#ffe69b', '#21b7ad', '#117589'][(Math.floor(u * 5) + Math.floor(v * 3) * 2 + k * 2) % 5], bone: '#b5552b', scallop: 0.16 },
  monarch: { pal: (u, v, k) => (v > 0.78 || u > 0.9 * (k ? 1 : 2) ? (Math.floor(u * 10) % 2 ? '#fff6e4' : '#2a1a24') : (Math.floor(u * 5) + Math.floor(v * 3)) % 3 ? '#ff8a1f' : '#ffb52e'), bone: '#2a1a24', scallop: 0.1 },
  owl: { pal: (u, v) => (v < 0.3 ? '#d9a866' : v < 0.62 ? (Math.floor(u * 10) % 2 ? '#fff4dc' : '#e8c992') : Math.floor(u * 10) % 2 ? '#a5744a' : '#f2dcb4'), bone: '#8a5a34', scallop: 0.3 },
  glass: { pal: (u, v, k) => ['#ff4f6d', '#ffc83a', '#3bceac', '#4d8dff', '#b86bff', '#ff8c42'][(Math.floor(u * 5) * 2 + Math.floor(v * 3) + k) % 6], bone: '#2a2038', scallop: 0.12, glow: 0.55 },
  aurora: { pal: (u, v, k) => ['#5cffc8', '#5cc8ff', '#a08cff', '#ff8cf0'][Math.min(3, Math.floor((u * 0.5 + k * 0.5) * 2 + v * 2.2))], bone: '#e4fbff', scallop: 0.2, glow: 0.9 },
  dragon: { pal: (u, v) => (Math.floor(u * 10) % 2 ? '#c4382c' : '#e0503a'), bone: '#5f1c24', scallop: 0.34 },
};
export function sculptWings(s, id) {
  const o = WINGS[id] ?? WINGS.patch;
  s.both((k) => {
    // Straight out to the side in the bind pose, like a kite.
    const place = (k0, k1, x0, x1, chord) => (u, v) => {
      const x = x0 + (x1 - x0) * u, hem = 1 - o.scallop * abs(sin(u * PI * 3)) ** 0.7 * (v > 0.99 ? 1 : 0), c = chord(u);
      return [k * x, 0.86 + 0.1 * sin(PI * u) * (1 - v) - v * v * 0.1, 0.24 + c * v * hem + (k0 + (k1 - k0) * u)];
    };
    s.on(k < 0 ? B.wingL : B.wingR).sheet(place(0, 0.02, 0.1, 1.3, (u) => 0.85 + 0.35 * sin(u * 1.5)), (u, v) => o.pal(u, v, 0), 5, 4, { glow: o.glow ?? 0, cloth: 1 });
    s.rope([[k * 0.08, 0.86, 0.25], [k * 0.7, 0.965, 0.25], [k * 1.3, 0.87, 0.26]], [0.05, 0.045, 0.04], o.bone, { seg: 6 });
    s.on(k < 0 ? B.tipL : B.tipR).sheet(place(0.02, 0.45, 1.3, 2.7, (u) => 1.2 * (1 - u) ** 0.7 + 0.06), (u, v) => o.pal(u, v, 1), 6, 4, { glow: o.glow ?? 0, cloth: 1 });
    s.rope([[k * 1.3, 0.87, 0.26], [k * 2.05, 0.95, 0.42], [k * 2.74, 0.86, 0.72]], [0.045, 0.035, 0.012], o.bone, { seg: 6 });
    if (id === 'owl') for (let i = 0; i < 4; i++) s.leaf(k * (1.45 + i * 0.32), 0.86, 0.75 - i * 0.03, 0.6, 0.22, i % 2 ? '#a5744a' : '#fff4dc', { rot: [0, -PI / 2 + k * (0.1 + i * 0.12), 0] });
  });
  return s;
}

/* ------------------------------------------------------------- splashers */

/** In the right hand, muzzle to -z when the arm points forward. The arm hangs down in the bind pose, so forward is -y here. */
export function sculptGun(s, id, kind = 0) {
  s.on(B.gun).push(0.27, 0.41, 0.01, -PI / 2, 0, 0); // now -z is along the arm
  if (kind === 1) {
    // Bucket, held by its rim with the opening forward.
    s.push(0, 0.02, -0.28, -PI / 2 + 0.25, 0, 0).turn(0, 0, 0, [[0.001, -0.2], [0.19, -0.2], [0.2, -0.17], [0.27, 0.2], [0.29, 0.21], [0.27, 0.225], [0.25, 0.2], [0.18, -0.13], [0.001, -0.14]], '#7f9ab8', { seg: 18, gloss: 0.8, top: '#a9c2dc' });
    s.turn(0, 0.1, 0, [[0.001, 0.03], [0.12, 0.035], [0.225, 0.02]], '#7fe3f5', { seg: 16, gloss: 1, glow: 0.25 }).hoop(0, 0.03, 0, 0.245, 0.02, '#5f7a98', { seg: 18, sides: 5 }).pop();
  } else if (kind === 2) {
    s.rope([[0, 0.12, 0], [0, -0.12, -0.02], [0, -0.05, -0.12]], 0.04, '#8d4527', { seg: 7 }).both((k) => s.rope([[0, 0.02, -0.12], [k * 0.12, 0.1, -0.22], [k * 0.15, 0.26, -0.24]], 0.035, '#a5673a', { seg: 7 }));
    s.ball(0, 0.2, -0.08, 0.13, 0.13, 0.13, '#ff658c', { seg: 12, gloss: 0.9 });
  } else if (kind === 3) {
    s.rope([[0, 0.05, 0.3], [0, 0.05, -0.9]], [0.045, 0.055], '#b2d96a', { seg: 9, stripes: ['#b2d96a', '#8fbf4a'], bands: 12 }).hoop(0, 0.05, -0.9, 0.055, 0.02, '#ffd479', { seg: 12, sides: 5, rot: [PI / 2, 0, 0] });
  } else if (id === 'can') {
    s.push(0, 0.08, -0.12).turn(0, -0.17, 0, [[0.001, 0], [0.17, 0], [0.18, 0.04], [0.16, 0.3], [0.1, 0.33]], '#4fb7a4', { seg: 16, gloss: 0.7, top: '#7fdcc8' });
    s.rope([[0, -0.08, -0.14], [0, 0.0, -0.32], [0, 0.16, -0.5]], [0.05, 0.036, 0.034], '#4fb7a4', { seg: 8, gloss: 0.7 }).push(0, 0.18, -0.52, -0.9, 0, 0).turn(0, 0, 0, [[0.03, -0.03], [0.1, 0.03], [0.105, 0.045], [0.001, 0.05]], '#ffd479', { seg: 14, gloss: 1 }).pop();
    s.hoop(0, 0.14, 0.08, 0.14, 0.024, '#ffd479', { seg: 14, sides: 6, rot: [0, 0, PI / 2], gloss: 1 }).pop();
  } else if (id === 'fish' || id === 'koi') {
    const koi = id === 'koi', main = koi ? '#fff6f0' : '#5f9ad8', low = koi ? '#ff7a4a' : '#ffb347';
    s.ball(0, 0.08, -0.22, 0.13, 0.16, 0.32, main, { seg: 14, gloss: 0.8, top: koi ? '#ffffff' : '#7fb8f0', glow: koi ? 0.25 : 0 });
    s.ball(0, 0.02, -0.52, 0.1, 0.1, 0.07, low, { seg: 10 }).ball(0, 0.02, -0.57, 0.06, 0.055, 0.04, '#5a1c30', { seg: 8 });
    s.both((k) => s.ball(k * 0.1, 0.15, -0.4, 0.055, 0.06, 0.045, W, { seg: 8, gloss: 1 }).ball(k * 0.13, 0.15, -0.425, 0.025, 0.035, 0.025, '#1c1424', { seg: 6 }).rope([[k * 0.05, 0.245, -0.44], [k * 0.15, 0.2, -0.4]], 0.018, '#2f4a78', { seg: 5 }).leaf(k * 0.1, 0.06, -0.18, 0.22, 0.14, low, { rot: [0, k > 0 ? -0.7 : PI + 0.7, 0.2] }));
    s.leaf(0, 0.1, 0.06, 0.3, 0.2, low, { rot: [PI / 2, -PI / 2, 0.5] }).leaf(0, 0.1, 0.06, 0.28, 0.18, low, { rot: [PI / 2, -PI / 2, -0.5] }).leaf(0, 0.2, -0.3, 0.26, 0.16, low, { rot: [PI / 2, -PI / 2, 0.4] });
    if (koi) s.ball(0.05, 0.19, -0.25, 0.08, 0.06, 0.1, '#ff5a3a', { seg: 8 }).ball(-0.06, 0.14, -0.08, 0.07, 0.07, 0.08, '#ff5a3a', { seg: 8 });
  } else if (id === 'trumpet') {
    s.rope([[0, 0.08, 0.16], [0, 0.08, -0.3]], 0.03, '#ffc83a', { seg: 8, gloss: 1 }).push(0, 0.08, -0.3, -PI / 2, 0, 0).turn(0, 0, 0, [[0.03, 0], [0.045, 0.12], [0.09, 0.22], [0.19, 0.29], [0.2, 0.3], [0.17, 0.295], [0.05, 0.2]], '#ffc83a', { seg: 18, gloss: 1, top: '#ffe08a' }).pop();
    s.hoop(0, 0.0, -0.06, 0.085, 0.024, '#ffc83a', { seg: 16, sides: 6, rot: [0, 0, PI / 2], gloss: 1 });
    for (const z of [-0.13, -0.06, 0.01]) s.rope([[0, 0.09, z], [0, 0.2, z]], [0.028, 0.032], '#fff0cd', { seg: 7, gloss: 1 });
  } else {
    // Pocket Squirter: a fat toy pump with a tank of water on top.
    s.box(0, 0.05, -0.12, 0.15, 0.17, 0.42, '#26b9e8', { seg: 14, rows: 8, box: 0.45, gloss: 0.6 });
    s.box(0, -0.05, 0.02, 0.11, 0.24, 0.13, '#ffcb27', { seg: 10, rows: 7, box: 0.5 });
    s.rope([[0, 0.07, -0.3], [0, 0.07, -0.46]], [0.06, 0.048], '#ff7041', { seg: 10 }).hoop(0, 0.07, -0.46, 0.05, 0.022, '#ff7041', { seg: 12, sides: 6, rot: [PI / 2, 0, 0] });
    s.ball(0, 0.22, -0.08, 0.105, 0.115, 0.16, '#a6f0ff', { seg: 14, gloss: 1, glow: 0.35, top: '#dffbff' }).rope([[0, 0.31, -0.08], [0, 0.36, -0.08]], 0.05, '#ff7041', { seg: 9 });
    s.rope([[0, -0.035, -0.22], [0, -0.035, -0.4]], 0.045, '#ffcb27', { seg: 8 });
  }
  s.pop();
  return s;
}

/* ------------------------------------------------------- the whole person */

export function bodyKey(look, gun = 0) {
  const l = typeof look === 'string' ? readLook(look) : look;
  return l.hat + '|' + l.wings + '|' + (gun ? gun : l.splasher);
}
/** @returns {Sculpt} everything one traveller can show, ready for build({ skin: true }) */
export function sculptTraveller(look, gun = 0) {
  const l = typeof look === 'string' ? readLook(look) : look, hat = hatOf(l.hat), s = new Sculpt();
  sculptBody(s, hat);
  if (hat.pack !== false) sculptPack(s, hat);
  sculptLamp(s);
  sculptTools(s);
  hat.make(s);
  sculptWings(s, l.wings);
  sculptGun(s, l.splasher, gun);
  return s;
}

/* ----------------------------------------------------------------- ducks */

/** Bones of a duck. Same trick as the traveller: one skinned mesh. */
export const DUCK_TABLE = [
  ['root', null, 0, 0, 0], ['body', 'root', 0, 0.3, 0], ['head', 'body', 0, 0.56, -0.14], ['wingL', 'body', -0.27, 0.42, 0.02], ['wingR', 'body', 0.27, 0.42, 0.02],
  ['footL', 'root', -0.12, 0.14, 0], ['footR', 'root', 0.12, 0.14, 0], ['tail', 'body', 0, 0.42, 0.3], ['jaw', 'head', 0, 0.62, -0.36], ['tuft', 'head', 0, 0.94, -0.12],
];
export const D = Object.fromEntries(DUCK_TABLE.map((r, i) => [r[0], i]));
const DUCKS = {
  yellow: { a: '#ffd23f', b: '#ffe884', beak: '#ff8a2b', gloss: 0 },
  rubber: { a: '#ffcf1f', b: '#ffdf3f', beak: '#ff5a2b', gloss: 1, more: (s) => s.on(D.body).hoop(0, 0.5, -0.1, 0.17, 0.035, '#ff3f5a', { seg: 14, sides: 6, gloss: 1 }).on(D.head).both((k) => s.ball(k * 0.19, 0.78, -0.32, 0.05, 0.065, 0.02, '#ffffff', { seg: 7, gloss: 1 })) },
  pirate: { a: '#f4f0e4', b: '#ffffff', beak: '#ffb02e', gloss: 0, more: (s) => {
    s.on(D.tuft).push(0, 0.93, -0.12, 0.05, 0, 0).turn(0, 0, 0, [[0.2, -0.02], [0.34, 0.0], [0.38, 0.1], [0.3, 0.1], [0.24, 0.14], [0.16, 0.2], [0.001, 0.22]], '#33233a', { seg: 18, ripple: [2, 0.16] }).ball(0, 0.1, -0.33, 0.05, 0.05, 0.02, '#ffffff', { seg: 8 }).pop();
    s.on(D.head).ball(-0.14, 0.77, -0.345, 0.075, 0.075, 0.03, '#33233a', { seg: 9 }).rope([[-0.26, 0.86, -0.16], [-0.1, 0.82, -0.36], [0.2, 0.88, -0.28]], 0.012, '#33233a', { seg: 5 });
    s.on(D.body).ball(0.0, 0.4, -0.28, 0.1, 0.07, 0.04, '#e8402f', { seg: 8 });
  } },
  disco: { a: '#b86bff', b: '#ff8cf0', beak: '#ffe14a', gloss: 1, glow: 0.35, more: (s) => {
    s.on(D.tuft).ball(0, 1.02, -0.1, 0.3, 0.24, 0.27, '#3a2050', { seg: 14, top: '#6a3a90' });
    s.on(D.head).both((k) => s.ball(k * 0.13, 0.78, -0.36, 0.1, 0.075, 0.03, '#ffe14a', { seg: 9, gloss: 1, box: 0.6 })).rope([[-0.05, 0.79, -0.38], [0.05, 0.79, -0.38]], 0.015, '#ffe14a', { seg: 5 });
    s.on(D.body).hoop(0, 0.5, -0.1, 0.18, 0.022, '#ffd23f', { seg: 14, sides: 5, gloss: 1 }).ball(0, 0.38, -0.3, 0.06, 0.06, 0.025, '#ffd23f', { seg: 8, gloss: 1 });
  } },
  swan: { a: '#fbfdff', b: '#ffffff', beak: '#ff8a2b', gloss: 0.2, neck: 0.34, more: (s) => s.on(D.tuft).turn(0, 1.27, -0.12, [[0.09, 0], [0.12, 0.08], [0.1, 0.05]], '#ffcf3f', { seg: 12, gloss: 1, ripple: [5, 0.2] }) },
  goose: { a: '#ffc21f', b: '#ffe27a', beak: '#ff7a1f', gloss: 1, glow: 0.22, neck: 0.3, more: (s) => s.on(D.body).both((k) => s.ball(k * 0.1, 0.36, -0.29, 0.06, 0.045, 0.03, '#e8402f', { seg: 8 })) },
  soggy: { a: '#a9b89a', b: '#c8d2b0', beak: '#d98a4a', gloss: 0.8, more: (s) => {
    s.on(D.head).push(0.13, 0.9, -0.24, 0.4, -0.2, 0.6).box(0, 0, 0, 0.22, 0.075, 0.04, '#ffd9b0', { seg: 10, rows: 6 }).pop().push(0.13, 0.9, -0.24, 0.4, -0.2, -0.6).box(0, 0, 0, 0.22, 0.075, 0.045, '#ffe4c4', { seg: 10, rows: 6 }).pop();
    s.on(D.tuft).leaf(0, 0.94, -0.1, 0.24, 0.1, '#5f8a4a', { rot: [0, 0.6, 0.1], bend: -0.5 });
  } },
};
/** A round duckling with big eyes, as large as a football. */
export function sculptDuck(id, { ring = true } = {}) {
  const c = DUCKS[id] ?? DUCKS.yellow, s = new Sculpt(), up = c.neck ?? 0, o = { gloss: c.gloss, glow: c.glow ?? 0 };
  s.on(D.body).ball(0, 0.33, 0.03, 0.3, 0.255, 0.34, c.a, { seg: 18, rows: 12, top: c.b, ...o }).ball(0, 0.3, -0.1, 0.23, 0.2, 0.24, c.b, { seg: 12, ...o });
  s.on(D.tail).ball(0, 0.46, 0.34, 0.1, 0.07, 0.14, c.a, { seg: 9, rot: [-0.7, 0, 0], ...o }).ball(0, 0.5, 0.3, 0.07, 0.06, 0.12, c.b, { seg: 8, rot: [-1, 0, 0], ...o });
  if (up) s.on(D.body).rope([[0, 0.42, -0.12], [0, 0.6, -0.2], [0, 0.72 + up * 0.5, -0.13], [0, 0.72 + up, -0.13]], [0.14, 0.1, 0.09, 0.1], c.a, { seg: 9, ...o });
  s.on(D.head).push(0, up, 0);
  s.ball(0, 0.74, -0.14, 0.25, 0.235, 0.235, c.a, { seg: 18, rows: 12, top: c.b, ...o });
  s.both((k) => {
    s.ball(k * 0.14, 0.775, -0.315, 0.062, 0.078, 0.045, '#241a2c', { seg: 10, gloss: 1 }).ball(k * 0.12, 0.805, -0.352, 0.024, 0.026, 0.014, '#ffffff', { seg: 7, glow: 0.5 });
    s.ball(k * 0.185, 0.69, -0.29, 0.045, 0.03, 0.03, '#ff9a5a', { seg: 7 });
  });
  s.ball(0, 0.705, -0.41, 0.115, 0.032, 0.115, c.beak, { seg: 12, gloss: 0.6, top: c.beak }).ball(0, 0.73, -0.36, 0.075, 0.04, 0.07, c.beak, { seg: 9, gloss: 0.6 });
  s.on(D.jaw).ball(0, 0.668, -0.395, 0.088, 0.022, 0.09, '#e0641c', { seg: 10, gloss: 0.6 });
  if (!['pirate', 'disco', 'swan'].includes(id)) s.on(D.tuft).rope([[0, 0.95, -0.12], [0.01, 1.03, -0.1], [0.05, 1.08, -0.05]], [0.035, 0.028, 0.012], c.b, { seg: 6 }).rope([[-0.02, 0.95, -0.11], [-0.05, 1.01, -0.07], [-0.07, 1.03, -0.01]], [0.03, 0.022, 0.01], c.a, { seg: 6 });
  s.pop();
  s.both((k) => {
    s.on(k < 0 ? D.wingL : D.wingR).ball(k * 0.3, 0.36, 0.05, 0.055, 0.135, 0.2, c.a, { seg: 10, rot: [0.35, 0, k * 0.12], top: c.b, ...o }).ball(k * 0.32, 0.3, 0.2, 0.035, 0.07, 0.1, c.b, { seg: 7, rot: [0.6, 0, 0], ...o });
    s.on(k < 0 ? D.footL : D.footR).rope([[k * 0.12, 0.16, 0], [k * 0.12, 0.04, 0]], 0.026, c.beak, { seg: 6 }).ball(k * 0.13, 0.026, -0.06, 0.075, 0.024, 0.1, c.beak, { seg: 9 });
  });
  // The swim ring in the owner's colour says who this duck is.
  if (ring) s.on(D.body).hoop(0, 0.31, 0.03, 0.315, 0.075, W, { seg: 22, sides: 8, tint: 1, gloss: 0.7, stripes: [W, W, W, '#ffffff'], count: 12 }).hoop(0, 0.31, 0.03, 0.325, 0.079, INK.bone, { seg: 3, sides: 8, arc: 0.5, gloss: 0.7, rot: [0, -PI / 2 + 0.25, 0] });
  c.more?.(s);
  return s;
}

/* ------------------------------------------------------------------ pets */

export const PETS = { dot: 1, biscuit: 1, baarbara: 1, ember: 1, triplets: 3 };

/** A fox kit in three parts: body, head, leg, tail. Each is its own little model for the pools. Origin at the joint. */
export const foxParts = {
  body: () => new Sculpt().ball(0, 0, 0, 0.13, 0.13, 0.24, '#f0803a', { seg: 12, top: '#ff9a4f' }).ball(0, -0.04, -0.14, 0.1, 0.1, 0.1, '#fff4e0', { seg: 9 }).hoop(0, 0.05, -0.2, 0.1, 0.03, W, { seg: 12, sides: 6, tint: 1, rot: [0.9, 0, 0] }),
  head: () => {
    const s = new Sculpt().ball(0, 0, 0, 0.19, 0.165, 0.165, '#f0803a', { seg: 14, top: '#ff9a4f' }).ball(0, -0.05, -0.14, 0.09, 0.07, 0.12, '#fff4e0', { seg: 9 }).ball(0, -0.02, -0.255, 0.032, 0.026, 0.024, '#2a1a24', { seg: 7, gloss: 1 });
    return s.both((k) => s.ball(k * 0.13, 0.17, 0.02, 0.075, 0.13, 0.05, '#f0803a', { seg: 8, rot: [0, 0, k * -0.25] }).ball(k * 0.13, 0.17, -0.02, 0.04, 0.085, 0.03, '#4a2a24', { seg: 7, rot: [0, 0, k * -0.25] }).ball(k * 0.085, 0.015, -0.145, 0.03, 0.042, 0.022, '#2a1a24', { seg: 7, gloss: 1 }).ball(k * 0.14, -0.05, -0.08, 0.06, 0.07, 0.07, '#fff4e0', { seg: 7 }));
  },
  leg: () => new Sculpt().rope([[0, 0, 0], [0, -0.13, 0]], [0.045, 0.035], '#f0803a', { seg: 7 }).ball(0, -0.15, -0.015, 0.042, 0.03, 0.055, '#4a2a24', { seg: 7 }),
  tail: () => new Sculpt().rope([[0, 0, 0], [0, 0.07, 0.14], [0, 0.17, 0.26]], [0.05, 0.105, 0.1], '#f0803a', { seg: 9 }).ball(0, 0.22, 0.32, 0.085, 0.085, 0.1, '#fff4e0', { seg: 9 }),
};
/** Ember: a dragonling in the same four parts plus wings. */
export const emberParts = {
  body: () => new Sculpt().ball(0, 0, 0, 0.15, 0.16, 0.22, '#e0503a', { seg: 12, top: '#ff7a4a' }).ball(0, -0.05, -0.08, 0.11, 0.12, 0.14, '#ffd98a', { seg: 9 }).ball(0, 0.16, 0, 0.03, 0.07, 0.05, '#ffb52e', { seg: 6 }).ball(0, 0.13, 0.12, 0.025, 0.06, 0.045, '#ffb52e', { seg: 6 }),
  head: () => {
    const s = new Sculpt().ball(0, 0, 0, 0.18, 0.165, 0.17, '#e0503a', { seg: 14, top: '#ff7a4a' }).ball(0, -0.05, -0.14, 0.12, 0.085, 0.12, '#ff8a5a', { seg: 9 });
    return s.both((k) => s.rope([[k * 0.1, 0.12, 0.05], [k * 0.15, 0.23, 0.1]], [0.035, 0.01], '#fff0cd', { seg: 6 }).ball(k * 0.1, 0.045, -0.125, 0.045, 0.058, 0.03, '#ffe14a', { seg: 8, glow: 0.4 }).ball(k * 0.1, 0.045, -0.15, 0.018, 0.045, 0.014, '#2a1a24', { seg: 6 }).ball(k * 0.045, -0.02, -0.25, 0.014, 0.014, 0.01, '#5f1c24', { seg: 5 }));
  },
  leg: () => new Sculpt().rope([[0, 0, 0], [0, -0.12, 0]], [0.055, 0.045], '#c4402e', { seg: 7 }).ball(0, -0.145, -0.02, 0.055, 0.03, 0.07, '#c4402e', { seg: 7 }),
  tail: () => new Sculpt().rope([[0, 0, 0], [0, -0.03, 0.15], [0, 0.06, 0.3]], [0.075, 0.045, 0.02], '#e0503a', { seg: 8 }).ball(0, 0.09, 0.33, 0.03, 0.07, 0.05, '#ffb52e', { seg: 6, glow: 0.5 }),
  wing: () => new Sculpt().sheet((u, v) => [u * 0.34, 0.12 * sin(u * 2) - v * 0.02, v * (0.22 - u * 0.16) * (1 - 0.25 * abs(sin(u * PI * 2)))], () => '#ffb52e', 3, 2, {}),
};

/** Every cosmetic of a slot that has its own model. Used by the tests. */
export const MODELS = { hat: Object.keys(HATS), wings: Object.keys(WINGS), duck: Object.keys(DUCKS), splasher: ['classic', 'can', 'fish', 'trumpet', 'koi'], pet: ['none', ...Object.keys(PETS)] };
export const missing = () => Object.entries(MODELS).flatMap(([slot, ids]) => COSMETICS[slot].filter((c) => !ids.includes(c.id)).map((c) => slot + ':' + c.id));

function bee(s, x, y, z, r, turn = 0) {
  s.push(x, y, z, 0, turn, 0).ball(0, 0, 0, r, r * 0.85, r * 1.25, '#ffc83a', { seg: 9 }).hoop(0, 0, 0, r * 0.93, r * 0.2, '#33233a', { seg: 10, sides: 4, rot: [PI / 2, 0, 0] }).hoop(0, 0, r * 0.6, r * 0.76, r * 0.2, '#33233a', { seg: 10, sides: 4, rot: [PI / 2, 0, 0] });
  s.both((k) => s.ball(k * r * 0.6, r * 0.95, 0, r * 0.7, r * 0.12, r * 0.42, '#e4fbff', { seg: 7, rot: [0, 0, k * 0.5], gloss: 1 }));
  return s.pop();
}
export { bee, min };
