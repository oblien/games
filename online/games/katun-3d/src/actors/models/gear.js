// Tools and head wear. One rig batch each: a member shows one part and follows a hand or a head, so all tools together are one draw call.
import { TAU, tint } from '../../engine/kit.js';
import { grey, node, partKit } from '../sculpt.js';

const WOOD = 0x9b6b3c, DARKWOOD = 0x6d4526, STEEL = 0xc9d3da, EDGE = 0xf2f6f8, IRON = 0x59626b, GOLD = 0xf2b93b, STRAW = 0xe8c263;

/** The grip is at 0, the shaft runs along +y, blades look to +z. */
export const TOOLS = {
  scythe(s) {
    s.rod([0, -0.5, 0], [0, 1.15, 0], 0.026, 0.024, WOOD, 6);
    s.rod([0, 0.35, 0], [0, 0.35, 0.17], 0.02, 0.02, DARKWOOD, 5);
    const arc = [...Array(8)].map((_, i) => { const q = i / 7; return [-0.05 - 0.95 * q, 1.15 - 0.34 * q * q, 0.02 + 0.1 * Math.sin(q * 3.1)]; });
    for (let i = 1; i < arc.length; i++) {
      const w = 0.13 * (1 - (i - 1) / 7.2), v = 0.13 * (1 - i / 7.2), p = arc[i - 1], q = arc[i];
      s.quad(p, q, [q[0], q[1] - v, q[2]], [p[0], p[1] - w, p[2]], STEEL, STEEL, EDGE, EDGE);
      s.quad([p[0], p[1] + 0.02, p[2] - 0.02], [q[0], q[1] + 0.02, q[2] - 0.02], q, p, IRON);
    }
  },
  axe(s) {
    s.rod([0, -0.28, 0], [0, 0.72, 0], 0.028, 0.026, WOOD, 6);
    s.box(0, 0.64, 0.02, 0.07, 0.17, 0.14, IRON);
    for (const d of [-1, 1]) s.quad([d * 0.034, 0.72, 0.08], [d * 0.034, 0.56, 0.08], [0.002 * d, 0.48, 0.29], [0.002 * d, 0.8, 0.29], STEEL, STEEL, EDGE, EDGE);
  },
  pick(s) {
    s.rod([0, -0.28, 0], [0, 0.72, 0], 0.028, 0.026, WOOD, 6);
    s.tube([[0, 0.56, 0.42], [0, 0.69, 0.2], [0, 0.72, 0], [0, 0.69, -0.2], [0, 0.56, -0.4]], [0.006, 0.038, 0.05, 0.038, 0.012], IRON, 5);
  },
  hammer(s) {
    s.rod([0, -0.14, 0], [0, 0.42, 0], 0.024, 0.024, WOOD, 6);
    s.box(0, 0.44, 0, 0.13, 0.14, 0.32, IRON, 0, STEEL);
  },
  saw(s) {
    s.rod([0, 0, 0], [0, 0.18, 0], 0.024, 0.024, WOOD, 5);
    for (let i = 0; i < 6; i++) { const y = 0.12 + i * 0.22; s.quad([0, y, -0.07], [0, y + 0.22, -0.07], [0, y + 0.22, 0.06], [0, y, 0.06], STEEL); s.tri([0, y, 0.06], [0, y + 0.22, 0.06], [0, y + 0.11, 0.12], EDGE); }
    s.rod([0, 1.4, -0.12], [0, 1.4, 0.14], 0.024, 0.024, WOOD, 5);
  },
  shears(s) {
    for (const d of [-1, 1]) {
      s.tube([[0, -0.1, 0], [d * 0.07, 0.0, 0], [d * 0.045, 0.12, 0]], [0.018, 0.02, 0.018], IRON, 5);
      s.tri([d * 0.07, 0.1, 0], [d * 0.0, 0.12, 0.012 * d], [d * 0.05, 0.48, 0], STEEL, STEEL, EDGE);
      s.tri([d * 0.07, 0.1, 0.02], [d * 0.0, 0.12, 0.02], [d * 0.05, 0.48, 0], STEEL, STEEL, EDGE);
    }
  },
  flute(s) {
    s.rod([0, -0.32, 0], [0, 0.34, 0], 0.022, 0.026, 0xc98d4a, 7);
    s.with({ fine: true }, () => { for (let i = 0; i < 5; i++) s.oval(0, -0.05 - i * 0.05, 0.024, 0.008, 0.01, 0.006, 0x3a2418, 4, 2); });
    for (const y of [-0.3, 0.2, 0.33]) s.rod([0, y, 0], [0, y + 0.02, 0], 0.03, 0.03, GOLD, 7);
  },
  /** Held in the left arm, upright in front of the belly. The bow is the next part. */
  gusle(s) {
    s.oval(0, -0.28, 0, 0.15, 0.2, 0.09, 0xa8632c, 10, 5);
    s.oval(0, -0.28, 0.07, 0.115, 0.155, 0.035, 0xf0dcb0, 10, 3);
    s.tube([[0, -0.1, 0.02], [0, 0.34, 0.05], [0, 0.46, 0.02]], [0.034, 0.028, 0.03], DARKWOOD, 6);
    s.oval(0, 0.53, 0.05, 0.05, 0.065, 0.1, 0x8a5226, 7, 4);
    for (const d of [-1, 1]) s.tube([[d * 0.03, 0.57, 0.0], [d * 0.08, 0.66, -0.05], [d * 0.11, 0.62, -0.11]], [0.022, 0.018, 0.005], STRAW, 4);
    s.with({ fine: true }, () => s.line([[0, -0.42, 0.115], [0, 0.4, 0.09]], 0.005, 0x2a1f1a, 3));
  },
  bow(s) {
    s.tube([[-0.36, 0, 0.0], [0, 0.0, 0.09], [0.36, 0, 0.0]], [0.014, 0.018, 0.014], WOOD, 5);
    s.with({ fine: true }, () => s.rod([-0.36, 0, 0], [0.36, 0, 0], 0.006, 0.006, 0xfaf4e6, 3));
  },
  tray(s) {
    s.lathe([[0.04, 0.08, 0.08], [0.06, 0.33, 0.33], [0.1, 0.35, 0.35], [0.075, 0.31, 0.31], [0.07, 0.05, 0.05]], [WOOD, 0xb9854e, 0xcf9d62, WOOD], 14);
    s.oval(-0.12, 0.15, 0.05, 0.13, 0.08, 0.1, 0xc88a45, 9, 5); // roast
    s.lathe([[0.08, 0.09, 0.09, 0.13, -0.08], [0.17, 0.1, 0.1, 0.13, -0.08], [0.18, 0.02, 0.02, 0.13, -0.08]], [0xe9bd55, 0xf7dd94], 9);
    s.lathe([[0.08, 0.045, 0.045, 0.1, 0.14], [0.2, 0.055, 0.055, 0.1, 0.14]], [0x7d3b2c, 0xf5ecd8], 8);
  },
  rock(s) {
    s.finish = 0;
    s.oval(0, 0.1, 0, 0.25, 0.21, 0.23, 0xa9a69c, 8, 5, 0.12);
  },
  torch(s) {
    s.rod([0, -0.2, 0], [0, 0.45, 0], 0.03, 0.035, DARKWOOD, 6);
    s.oval(0, 0.5, 0, 0.075, 0.1, 0.075, 0x4a3020, 7, 4);
  },
  slipper(s) {
    s.oval(0, 0.05, 0.05, 0.1, 0.075, 0.18, 0xc2413a, 8, 5);
    s.oval(0, 0.12, 0.15, 0.05, 0.045, 0.05, 0xfaf3e2, 6, 4);
  },
  ball(s) {
    s.oval(0, 0.05, 0, 0.17, 0.16, 0.17, 0xf4f8fb, 8, 5, 0.06);
  },
};
export const TOOL_NAMES = Object.keys(TOOLS);

/** Hats sit on the crown of the head, 0 is about the height of the brow band + 0.13. Same order as HATS in data/villagers.js, then the nightcap. */
const HATS = {
  straw(s) {
    s.lathe([[-0.17, 0.48, 0.48], [-0.155, 0.48, 0.48], [-0.12, 0.29, 0.29], [-0.03, 0.27, 0.27], [0.08, 0.23, 0.23], [0.12, 0.05, 0.05]], [tint(STRAW, -0.2), STRAW, 0xb5493a, STRAW, tint(STRAW, 0.15)], 16);
  },
  flowers(s) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU, x = Math.sin(a) * 0.3, z = Math.cos(a) * 0.29, c = [0xe5536a, 0xfff2d8, 0xf2b93b, 0x8a6fd0][i % 4];
      s.oval(x, -0.12, z, 0.085, 0.07, 0.085, c, 6, 4);
      s.with({ fine: true }, () => s.oval(x * 1.12, -0.08, z * 1.12, 0.03, 0.03, 0.03, i % 4 === 2 ? 0x9a5a20 : GOLD, 5, 3));
      s.oval(Math.sin(a + 0.26) * 0.29, -0.16, Math.cos(a + 0.26) * 0.28, 0.06, 0.03, 0.06, 0x4f9a50, 5, 3);
    }
  },
  redcap(s) {
    s.lathe([[-0.2, 0.3, 0.29], [-0.08, 0.31, 0.3], [0.04, 0.27, 0.26], [0.1, 0.12, 0.12], [0.11, 0.02, 0.02]], [0xf5ecd8, 0xc4322c, 0xd8433a, 0xe25a4c], 12);
    s.oval(0, 0.13, 0, 0.075, 0.075, 0.075, 0xfaf4e6, 7, 5);
  },
  bell(s) {
    s.lathe([[-0.2, 0.36, 0.36], [-0.15, 0.34, 0.34], [0.05, 0.27, 0.27], [0.2, 0.2, 0.2], [0.27, 0.07, 0.07]], [0xb8791f, GOLD, 0xffd468, 0xffe08a], 14);
    s.tube([[-0.07, 0.25, 0], [-0.06, 0.38, 0], [0.06, 0.38, 0], [0.07, 0.25, 0]], [0.025, 0.025, 0.025, 0.025], 0x8a5a1c, 5);
    s.lathe([[-0.17, 0.365, 0.365], [-0.13, 0.352, 0.352]], 0x9c5f16, 14);
  },
  wolf(s) {
    s.oval(0, -0.05, -0.03, 0.33, 0.2, 0.33, 0x6f7680, 11, 6);
    s.oval(0, -0.02, 0.27, 0.12, 0.08, 0.16, 0x8d949c, 8, 4);
    s.oval(0, 0.0, 0.42, 0.045, 0.035, 0.035, 0x22242c, 6, 3);
    for (const d of [-1, 1]) {
      s.tube([[d * 0.17, 0.08, -0.02], [d * 0.21, 0.29, -0.05]], [0.085, 0.008], 0x59606a, 5);
      s.oval(d * 0.1, 0.06, 0.2, 0.03, 0.035, 0.02, 0xf0d060, 5, 3);
    }
    s.tube([[0, -0.1, -0.3], [0.03, -0.3, -0.42], [0.06, -0.5, -0.4]], [0.12, 0.1, 0.015], 0x7d848d, 6);
  },
  cheese(s) {
    s.lathe([[-0.17, 0.4, 0.4], [-0.15, 0.42, 0.42], [0.04, 0.42, 0.42], [0.07, 0.39, 0.39], [0.075, 0.03, 0.03]], [0xd99a35, 0xe9bd55, 0xf4d98a, 0xf8e4a4], 16);
    for (const [x, z, r] of [[0.15, 0.1, 0.06], [-0.18, -0.05, 0.075], [0.02, -0.22, 0.05], [-0.06, 0.2, 0.045]]) s.oval(x, 0.072, z, r, 0.012, r, 0xc98a30, 7, 3);
  },
  crown(s) {
    s.lathe([[-0.18, 0.3, 0.29], [-0.05, 0.31, 0.3]], [GOLD, 0xffd468], 14);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU, x = Math.sin(a), z = Math.cos(a);
      s.tube([[x * 0.305, -0.07, z * 0.295], [x * 0.33, 0.16, z * 0.32]], [0.07, 0.012], GOLD, 4);
      s.oval(x * 0.333, 0.18, z * 0.323, 0.035, 0.035, 0.035, i % 2 ? 0xd4483c : 0x3f8ac0, 6, 4);
    }
    s.tube([[0.0, -0.05, -0.3], [0.0, 0.42, -0.3], [0.08, 0.52, -0.28], [0.17, 0.44, -0.26]], [0.025, 0.025, 0.025, 0.02], 0xffd468, 5);
  },
  nightcap(s) {
    s.lathe([[-0.2, 0.31, 0.3], [-0.13, 0.32, 0.31]], 0xfaf6ea, 12);
    s.tube([[0, -0.12, 0], [0.02, 0.1, -0.05], [0.14, 0.24, -0.12], [0.3, 0.2, -0.16], [0.4, 0.04, -0.16]], [0.3, 0.23, 0.14, 0.075, 0.03], 0x5f86c4, 9);
    s.oval(0.41, -0.01, -0.16, 0.08, 0.08, 0.08, 0xfaf6ea, 7, 5);
    s.with({ fine: true }, () => { for (const [x, y, z] of [[0.18, 0.02, 0.2], [-0.12, 0.05, 0.22], [0.05, 0.16, 0.12], [-0.2, -0.02, 0.1]]) s.oval(x, y, z, 0.03, 0.03, 0.02, 0xffe08a, 5, 3); });
  },
};
export const HAT_NAMES = Object.keys(HATS);

/** A rig whose parts are alternatives: show(name) picks one, or several with show(a, b). `at(matrix)` puts it into the world. */
function choice(all, cache) {
  const root = node({ add() {} }), part = partKit(cache), parts = {};
  root.matrixAutoUpdate = false;
  for (const [name, draw] of Object.entries(all)) (parts[name] = part(root, name, draw)).visible = false;
  let now = '';
  return {
    root, parts,
    pick(name) {
      if (name === now) return;
      for (const [n, p] of Object.entries(parts)) p.visible = n === name;
      now = name;
    },
    at(matrix) {
      root.matrix.copy(matrix);
    },
  };
}
export const makeTool = (cache) => choice(TOOLS, cache);
export const makeHat = (cache) => choice(HATS, cache);
export { grey };
