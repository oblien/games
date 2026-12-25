// Models of the eight heroes, the fighters of the Company, recruits and the archers on the towers.
// One body plan with 15 joints. A hero is about 56 u high without the hat. Grey = colour of the village (dye 1) or of the sash (dye 2).
import { C, DYE, DYE_DARK, DYE_LIGHT, M } from './looks.js';
import { shade } from './rig.js';

export const HIPS = 0, CHEST = 1, HEAD = 2, ARM_R = 3, HAND_R = 4, ARM_L = 5, HAND_L = 6, THIGH_R = 7, SHIN_R = 8, THIGH_L = 9, SHIN_L = 10, TOOL = 11, PROP = 12, HAT = 13, MORE = 14, JOINTS = 15;
/** Lengths of the body plan */
export const BODY = { hip: 20.5, thigh: 10, shin: 10.5, neck: 18.6, shoulder: 16.2, arm: 8.6, hand: 8.6 };

let De = null;
export const useMatrix = (f) => (De = f);
const tilted = (x, y, z, pitch = 0, yaw = 0, roll = 0, s = 1) => De(x, y, z, yaw, pitch, roll, s);
const both = (fn) => {
  fn(-1);
  fn(1);
};

/** o: { w, belly, skin, coat, sleeve, cuff, legs, boots, skirt: [colour, dye, length, radius], sash, bare, chestFront } colours with dye: [grey, slot] */
function body(g, o) {
  const w = o.w ?? 1, col = (c, fn) => (Array.isArray(c) ? g.dyed(c[1], () => fn(c[0])) : fn(c)), belly = o.belly ?? 1;
  g.part(HIPS, () => {
    if (o.skirt) {
      const [c, dye, length, r] = o.skirt;
      col(dye ? [c, dye] : c, (k) => g.sculpt([[-length, r, r * 0.92, 0, 0, 0.74], [-length * 0.55, r * 0.86, r * 0.8, 0, 0, 0.94], [0, 8.4 * w, 7 * w]], k, M.cloth, 14, (p, a, i) => {
        const q = i < 2 ? 1 + 0.055 * Math.sin(a * 7) : 1;
        p[0] *= q;
        p[2] *= q;
      }));
    } else col(o.legs, (k) => g.sculpt([[-4.4, 5.6 * w, 5.4 * w, 0, 0, 0.8], [-1, 7.9 * w, 6.6 * w], [2, 7.6 * w, 6.2 * w]], k, M.cloth, 10));
    if (o.tails) col(o.tails, (k) => g.sculpt([[-10.5, 10.4 * w, 9 * w, 0, 0, 0.76], [-5, 9.2 * w, 7.9 * w], [0.6, 8.2 * w, 6.9 * w]], k, M.cloth, 12, (p, a) => {
      if (Math.sin(a) > 0.86) p[2] -= 2.4; // open in front
    }, 0));
    // sash with a hanging end
    g.dyed(2, () => {
      g.sculpt([[-1.7, 8.8 * w, 7.5 * w * belly, 0, 0, 0.84], [0.6, 9.2 * w, 7.9 * w * belly], [3.2, 8.7 * w, 7.4 * w * belly, 0, 0, 1.1]], DYE, M.cloth, 12, (p, a, i) => {
        p[1] += Math.sin(a * 2 + i) * 0.35;
      }, 0);
      g.face([5.2 * w, 1, 6.6 * w], [8.6 * w, 1, 4.6 * w], [9.8 * w, -9.6, 6.6 * w], [6 * w, -10.6, 8.6 * w], DYE_LIGHT, M.cloth, [0.5, 0, 1]);
    });
  });
  g.part(CHEST, () => {
    col(o.coat, (k) => g.sculpt([[-0.4, 8.2 * w, 6.8 * w * belly, 0, 0, 0.84], [5, 8.7 * w, 7.3 * w * belly], [11, 9.4 * w, 7.2 * w, 0, 0.3, 1.06], [15.6, 9.7 * w, 6.4 * w, 0, 0, 1.12], [18, 6.8 * w, 4.8 * w], [19.4, 3.4, 3.2]], k, M.cloth, 12));
    if (o.shirt !== undefined) {
      // open waistcoat: the shirt shows in front, brass seams
      for (let i = 0; i < 3; i++) {
        const y0 = 3 + i * 5, y1 = 8 + i * 5, a = 1.6 + i * 1.1, b = 2.7 + i * 1.1, z = (y) => (7.35 * w * (y < 9 ? belly : 1) + (y > 14 ? -0.9 : 0.35));
        g.face([-a * w, y0, z(y0)], [a * w, y0, z(y0)], [b * w, y1, z(y1)], [-b * w, y1, z(y1)], o.shirt, M.cloth, [0, 0.2, 1]);
        both((s) => g.rod([s * a * w, y0, z(y0)], [s * b * w, y1, z(y1)], 0.55, C.brass, M.brass, 0.55, 4));
      }
    }
    g.sculpt([[17.4, 3.6, 3.4], [20.6, 3.2, 3.1]], o.skin, M.skin, 9);
  });
  const limb = (up, low, s) => {
    const k = o.arms ?? 1;
    g.part(up, () => col(o.sleeve, (c) => g.sculpt([[2, 2.6 * k, 2.8 * k], [0.4, 3.7 * k, 3.9 * k, 0, 0, 1.08], [-4, 3.4 * k, 3.5 * k], [-9, 2.9 * k, 3 * k, 0, 0, 0.92]], c, o.bare ? M.skin : M.cloth, 9)));
    g.part(low, () => {
      col(o.cuff ?? o.sleeve, (c) => g.sculpt([[1, 2.8 * k, 2.9 * k], [-3.4, 3.4 * k, 3.4 * k], [-6.6, 3.1 * k, 3.1 * k, 0, 0, 0.9]], c, o.bare ? M.skin : M.cloth, 9));
      if (o.bare) g.sculpt([[-6.8, 3.6 * k, 3.6 * k], [-4.4, 3.7 * k, 3.7 * k]], C.woodDark, M.leather, 9);
      g.round(0, -8.4, 0.3, 2.5 * Math.sqrt(k), 2.7 * Math.sqrt(k), 2.7 * Math.sqrt(k), o.skin, M.skin, 8, 4);
      g.round(-s * 1.6, -8, 1.8, 1, 1.5, 1.1, o.skin, M.skin, 5, 3); // thumb
    });
  };
  limb(ARM_R, HAND_R, -1);
  limb(ARM_L, HAND_L, 1);
  for (const [up, low] of [[THIGH_R, SHIN_R], [THIGH_L, SHIN_L]]) {
    g.part(up, () => col(o.legs, (c) => g.sculpt([[1.6, 3.8 * w, 4 * w], [-3, 4.3 * w, 4.4 * w], [-8, 3.7 * w, 3.8 * w], [-11.2, 3.1 * w, 3.2 * w, 0, 0, 0.86]], c, M.cloth, 8)));
    g.part(low, () => {
      if (o.barefoot) {
        g.sculpt([[1, 2.6, 2.7], [-8.4, 2, 2.1]], o.skin, M.skin, 7);
        g.sculpt([[-10.4, 2.4, 4.2, 0, 1.8, 0.8], [-9, 2.5, 4.3, 0, 1.8], [-7.4, 1.9, 2.2, 0, 0.2]], o.skin, M.skin, 7);
      } else {
        g.sculpt([[1.2, 3.2, 3.4], [-1.4, 3.5, 3.6, 0, 0, 1.15], [-7.4, 2.7, 2.9]], o.boots, M.leather, 8);
        g.sculpt([[-10.5, 3.1, 5.4, 0, 2, 0.7], [-9, 3.2, 5.5, 0, 2], [-7, 2.8, 3.4, 0, 0.6, 1.1]], o.boots, M.leather, 9);
      }
    });
  }
}
/** Big readable face. o: { skin, r, eye, nose: [size, colour], cheeks } */
function face(g, o = {}) {
  const r = o.r ?? 8, k = r / 8, skin = o.skin ?? C.skin;
  g.round(0, 7.6 * k, 0, 8 * k, 8.3 * k, 7.8 * k, skin, M.skin, 12, 8);
  both((s) => {
    g.round(s * 7.9 * k, 7 * k, 0, 1.2 * k, 2 * k, 1.7 * k, shade(skin, 0.94), M.skin, 6, 4);
    if (o.eye !== 'shut') {
      g.round(s * 2.9 * k, 8.8 * k, 6.7 * k, 1.95 * k, 2.3 * k, 1.1 * k, 0xfffaf2, M.paint, 8, 4);
      g.round(s * 2.6 * k, 8.7 * k, 7.6 * k, 1.05 * k, 1.35 * k, 0.6 * k, 0x2a1a18, M.paint, 7, 3);
    }
  });
  const [size, c] = o.nose ?? [1, shade(skin, 0.92)];
  g.round(0, 6.4 * k, 7.9 * k, 1.5 * size * k, 1.5 * size * k, 1.8 * size * k, c, M.skin, 7, 4);
  if (o.cheeks) both((s) => g.round(s * 5 * k, 5.4 * k, 5.6 * k, 1.8 * k, 1.4 * k, 0.8 * k, 0xe8876a, M.skin, 6, 3));
}
const brows = (g, c, lift = 0, size = 1) => both((s) => g.rod([s * 1.2, 11.2 + lift, 7.4], [s * 5.2, 12 - lift, 5.9], 0.85 * size, c, M.hair, 0.5 * size, 4));
const moustache = (g, c, long, up, thick = 1.7) => both((s) => {
  g.rod([s * 0.3, 4.6, 8], [s * long * 0.55, 3.7, 7.4], thick, c, M.hair, thick * 0.92, 6);
  g.rod([s * long * 0.55, 3.7, 7.4], [s * long, 3.9 + up, 5.2], thick * 0.92, c, M.hair, 0.22, 6);
});
const mouth = (g, y = 3.4, w = 2.2) => g.round(0, y, 7, w, 0.7, 0.8, 0x8c3b30, M.skin, 7, 3);

// ---- tools: grip at the origin, they point along +y ----------------------------------------------------------------------------
function sabre(g) {
  g.rod([0, -3.4, 0], [0, 2.6, 0], 1.1, C.woodDark, M.leather, 1.1, 6);
  g.rod([-3.4, 2.8, 0], [3.4, 2.8, 0], 0.95, C.gold, M.brass, 0.95, 5);
  g.round(0, -4, 0, 1.6, 1.4, 1.6, C.gold, M.brass, 6, 3);
  let p = [0, 3, 0];
  for (let i = 1; i <= 5; i++) {
    const k = i / 5, q = [0, 3 + 30 * k, -7 * k * k], a = 2.4 * (1 - 0.12 * i), b = i === 5 ? 0.1 : 2.4 * (1 - 0.12 * (i + 1));
    both((s) => {
      g.face([s * 0.5, p[1], p[2] - a], [s * 0.5, p[1], p[2] + a], [s * 0.35, q[1], q[2] + b], [s * 0.35, q[1], q[2] - b], s > 0 ? 0xeef4fa : 0xaebccb, M.iron, [s, 0.2, 0.2]);
    });
    g.face([-0.5, p[1], p[2] + a], [0.5, p[1], p[2] + a], [0.35, q[1], q[2] + b], [-0.35, q[1], q[2] + b], 0xffffff, M.iron, [0, 0, 1]);
    p = q;
  }
}
function staff(g, top = 30, low = -24, c = C.wood) {
  g.rod([0, low, 0], [0, top, 0], 1.25, c, M.wood, 1.35, 6);
}
function hammer(g) {
  staff(g, 24, -6, C.wood);
  g.block(0, 25, 0, 9, 9, 15, C.iron, M.iron, 1.3);
  g.block(0, 25, 8, 10, 10, 2.4, C.ironLight, M.iron, 0.6);
  g.block(0, 25, -8, 10, 10, 2.4, C.ironLight, M.iron, 0.6);
}
function ladle(g) {
  g.rod([0, -16, 0], [0, 40, 0], 1.5, 0xb98248, M.wood, 1.7, 7);
  g.rod([0, -16, 0], [0, -19, 2], 1.6, 0xb98248, M.wood, 1.2, 6);
  g.at(tilted(0, 45, 3.4, 0.5), () => {
    g.sculpt([[-5.4, 2.6, 2.6, 0, 0, 0.8], [-3.4, 6.6, 6.6, 0, 0, 0.9], [0.6, 8.6, 8.6, 0, 0, 1.08]], 0xb98248, M.wood, 12, null, 1);
    g.cone(0, -0.4, 0, 7.6, 0.4, 7.6, 0xf6dc8a, M.cloth, 11); // kačamak
  });
}
function crook(g) {
  staff(g, 30, -25);
  let p = [0, 30, 0];
  for (let i = 1; i <= 7; i++) {
    const a = i * 0.62, q = [0, 30 + 5.6 * Math.sin(a), 5.6 - 5.6 * Math.cos(a)];
    g.rod(p, q, 1.35, C.wood, M.wood, 1.3 - i * 0.05, 6);
    p = q;
  }
}
/** Gusle: one string, a bowl of a body and a carved ram on top. Points along +y, the string looks to +z */
export function gusle(g) {
  g.sculpt([[-10, 2.4, 1.8, 0, 0, 0.8], [-6, 6.6, 4], [0, 7.8, 4.6], [6, 4.8, 3.4], [10, 1.7, 1.7]], 0xa8662e, M.wood, 12);
  g.sculpt([[-7, 4.6, 1, 0, 3.4], [0, 6.2, 1, 0, 4], [5.4, 3.6, 1, 0, 3.2]], 0xf0dcb4, M.cloth, 10);
  g.rod([0, 9, 0], [0, 28, 0], 1.4, 0x8a4f22, M.wood, 1.1, 6);
  g.rod([0, -8, 4], [0, 27, 2], 0.4, C.cream, M.hair, 0.4, 3);
  g.round(0, 30, 1, 2.4, 2.6, 3.4, 0x8a4f22, M.wood, 8, 5);
  both((s) => g.rod([s * 1.6, 31.6, 0], [s * 4.4, 30.6, -2.6], 1.1, 0xe8d8b4, M.stone, 0.4, 5));
}
export function jug(g) {
  g.sculpt([[-7, 3.6, 3.6, 0, 0, 0.8], [-4, 6.6, 6.6], [1, 7.6, 7.6, 0, 0, 1.05], [5, 5.2, 5.2], [7.4, 2.8, 2.8], [10, 3.8, 3.8, 0, 0, 1.12]], 0xc8713c, M.stone, 13);
  g.sculpt([[-1.4, 7.6, 7.6], [1.8, 7.8, 7.8]], 0x2f9fa6, M.paint, 13, null, 0);
  g.cone(0, 9.2, 0, 3, 0.4, 3, 0x7cd8f0, M.paint, 9);
  g.rod([5, 6, 0], [9.6, 4, 0], 1.1, 0xb5602f, M.stone, 1.1, 5);
  g.rod([9.6, 4, 0], [7, -1.6, 0], 1.1, 0xb5602f, M.stone, 1, 5);
}
/** Hawk that sits. Origin at its feet */
export function hawk(g, s = 1) {
  g.at(tilted(0, 0, 0, 0, 0, 0, s), () => {
    g.at(tilted(0, 6.4, -0.4, 0.42), () => g.sculpt([[-7, 1.1, 0.9, 0, -2.6], [-3.6, 2.8, 2.5, 0, -0.8], [0.6, 3.9, 3.6], [4.4, 3, 3], [6.4, 1.6, 1.6]], 0x8c5a34, M.hair, 9));
    g.round(0, 6.4, 2, 2.9, 4, 1.9, 0xf0d9ae, M.hair, 7, 4);
    g.round(0, 12.2, 2, 2.9, 2.9, 3, 0x7a4c2c, M.hair, 8, 5);
    g.rod([0, 12, 4.4], [0, 10.6, 7.6], 1.3, 0xf2b53a, M.paint, 0.2, 5);
    both((q) => {
      g.round(q * 1.9, 13, 3.9, 0.9, 0.9, 0.7, 0xffd23f, M.paint, 6, 3);
      g.round(q * 2.1, 13, 4.5, 0.45, 0.45, 0.35, C.dark, M.paint, 5, 3);
      g.at(tilted(q * 3.6, 6.4, -1.6, 0.46, 0, q * -0.08), () => g.round(0, 0, 0, 1.1, 5.4, 3.2, 0x6a4026, M.hair, 7, 4));
      g.rod([q * 1.3, 2.6, 0.6], [q * 1.4, 0, 1.4], 0.7, 0xf2b53a, M.paint, 0.6, 4);
    });
  });
}
/** Scarf over the hair, tied under the chin */
function headscarf(g, c, dots) {
  g.sculpt([[1.4, 6.2, 5.8, 0, -3.2, 0.78], [5, 8.7, 7.6, 0, -2.2, 0.92], [10, 9.2, 8.6, 0, -1.4], [14.6, 7.6, 7.4, 0, -1.2, 1.1], [17.2, 3.4, 3.4, 0, -1.4, 1.14]], c, M.cloth, 14, (p, a, i) => {
    if (Math.sin(a) > 0.5 && i < 3) p[2] = Math.min(p[2], i === 2 ? 5.4 : 2.4);
  });
  g.round(0, 0.4, 5, 2, 1.7, 1.6, c, M.cloth, 6, 3);
  both((s) => g.face([s * 0.4, 0.6, 5.8], [s * 3, -0.4, 5.6], [s * 4.4, -5.6, 7.4], [s * 1.6, -6, 7.8], shade(c, 1.12), M.cloth, [0, 0.2, 1]));
  g.tri([-6, 3.4, -8.6], [6, 3.4, -8.6], [0, -6.6, -10], shade(c, 0.9), M.cloth, [0, 0.3, -1]);
  if (dots) for (let i = 0; i < 12; i++) {
    const a = i * 2.4, y = 7.4 + (i % 4) * 2.7, r = y > 13 ? 7.4 : 9.2;
    if (Math.sin(a) < 0.45) g.round(Math.cos(a) * r, y, Math.sin(a) * r * 0.93 - 1.4, 0.95, 0.95, 0.95, dots, M.cloth, 5, 3);
  }
}
function cape(g, c, length, slot = 0) {
  const n = 7, rows = 4, at = (i, j) => {
    const k = j / rows, x = (i / n - 0.5) * 2;
    return [x * (7.4 + 5.6 * k), -length * k - (1 - x * x) * 1.4 * k, -(1 - x * x) * (3.2 + 1.4 * k) + Math.sin(i * 2.4 + j) * 0.7 * k];
  };
  g.dyed(slot, () => {
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) g.face(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), shade(c, 0.82 + 0.26 * ((i * 0.618) % 1)), M.cloth, [(i / n - 0.5) * 0.8, 0.2, -1]);
  });
}

/** Sizes per hero: scale, hips and head */
export const LOOK = [
  { scale: 1.02 }, { scale: 0.97 }, { scale: 1.06 }, { scale: 0.98 }, { scale: 0.93 }, { scale: 1 }, { scale: 1.1 }, { scale: 0.84 },
];
const TEAM = [DYE, 1], TEAM_DARK = [DYE_DARK, 1];
export const HEROES = [
  function vuk(g) {
    body(g, { coat: TEAM, shirt: C.cream, sleeve: 0xf3ead6, cuff: TEAM_DARK, legs: 0x2f3e66, boots: 0x4a3020, skin: C.skin });
    g.part(HEAD, () => {
      face(g, { nose: [1.25] });
      brows(g, 0x2a1a14, 0.5, 1.5);
      moustache(g, 0x2a1a14, 10.5, 4.4, 2.1);
      g.sculpt([[2, 7.2, 6.4, 0, -2.2], [7, 8.5, 7.4, 0, -1.9], [12, 8.3, 7.4, 0, -1.4]], 0x2a1a14, M.hair, 11, (p, a) => {
        if (Math.sin(a) > 0.1) p[2] = Math.min(p[2], 1.2);
      });
    });
    g.part(HAT, () => {
      // red cap, black band, eagle feather
      g.sculpt([[10.6, 8.7, 8.5, 0, -0.6, 0.8], [13.4, 8.9, 8.7, 0, -0.7]], 0x231a20, M.cloth, 14);
      g.sculpt([[13.2, 8.9, 8.7, 0, -0.7, 0.9], [18.6, 9, 8.7, 0, -1], [20.6, 7, 6.8, 0, -1.2, 1.12]], 0xe2352a, M.cloth, 14);
      g.sculpt([[13, 9.1, 8.9, 0, -0.7], [14, 9.1, 8.9, 0, -0.7]], C.gold, M.brass, 14, null, 0);
      g.rod([7.6, 13.6, -1], [13, 28, -8], 1.9, 0xf4efe2, M.hair, 0.3, 4);
    });
    g.part(TOOL, () => sabre(g));
    g.part(PROP, () => cape(g, DYE_DARK, 22, 1));
  },
  function jela(g) {
    body(g, { coat: TEAM, shirt: 0xfdf4e2, sleeve: 0xfdf4e2, legs: 0xd8c39a, boots: 0x7a4a2c, skin: 0xefbf95, skirt: [0xf4e6c8, 0, 17.5, 12.5] });
    g.part(HIPS, () => {
      g.sculpt([[-17.8, 12.9, 11.9], [-14.6, 12.5, 11.5]], 0x2f9fa6, M.cloth, 14, null, 0);
      g.dyed(1, () => g.face([-5, -0.6, 7.4], [5, -0.6, 7.4], [6.4, -15, 11.4], [-6.4, -15, 11.4], DYE_LIGHT, M.cloth, [0, 0.2, 1]));
    });
    g.part(HEAD, () => {
      face(g, { skin: 0xefbf95, nose: [0.8], cheeks: true });
      brows(g, 0x5a3420, 0.2, 0.9);
      mouth(g, 3.6, 2);
      g.sculpt([[9.4, 7.7, 7.6, 0, 0.4], [13, 7, 7, 0, 0.6]], 0x6a3c22, M.hair, 12);
    });
    g.part(HAT, () => headscarf(g, 0x18a5a8, 0xfdf4e2));
    g.part(TOOL, () => {
      // washing paddle
      g.rod([0, -5, 0], [0, 12, 0], 1.2, C.wood, M.wood, 1.4, 6);
      g.block(0, 22, 0, 9.4, 21, 2.6, 0xb98248, M.wood, 0.9);
    });
    g.part(PROP, () => jug(g));
  },
  function novak(g) {
    body(g, { coat: [DYE, 1], sleeve: 0x3f5590, cuff: 0x32457a, legs: 0x2a3050, boots: 0x20202c, skin: 0xe6c0a0, tails: 0x3f5590 });
    g.part(HIPS, () => g.sculpt([[-19.5, 11.4, 10, 0, 0, 0.7], [-10, 10.4, 9, 0, 0, 0.9], [-4, 9.6, 8.2]], 0x3f5590, M.cloth, 13, (p, a) => {
      if (Math.sin(a) > 0.84) p[2] -= 3;
    }, 0));
    g.part(CHEST, () => {
      g.sculpt([[14, 10.8, 7.6, 0, 0, 0.9], [17.6, 9.4, 6.9], [20, 6.2, 5.6, 0, 0, 1.1]], 0xe8eef8, M.hair, 12, (p, a, i) => {
        const q = 1 + 0.05 * Math.sin(a * 9 + i);
        p[0] *= q;
        p[2] *= q;
      });
      for (let i = 0; i < 3; i++) both((s) => g.round(s * 2.6, 4 + i * 4, 7.5, 0.9, 0.9, 0.6, C.ironLight, M.iron, 6, 3));
    });
    g.part(HEAD, () => {
      face(g, { skin: 0xe6c0a0, nose: [1.1, 0xc9a596] });
      brows(g, 0xb8c0cc, -0.9, 1.4);
      // frosty pointed beard
      g.sculpt([[-5.4, 0.6, 0.6, 0, 6.6, 1.15], [-1, 3, 2.2, 0, 5.4], [3.4, 5.4, 3, 0, 4]], 0xd6dee8, M.hair, 9);
      moustache(g, 0xd6dee8, 6, -1.6, 1.4);
    });
    g.part(HAT, () => {
      // as tall as a chimney
      g.sculpt([[9.8, 10.6, 10.2, 0, -0.8, 0.7], [11.2, 10.4, 10, 0, -0.8], [12, 8.2, 8, 0, -0.8]], 0x2a3358, M.cloth, 14);
      g.sculpt([[11.6, 8, 7.8, 0, -0.8], [22, 7.2, 7, 0, -1.6], [32, 8, 7.8, 0, -2.6, 1.1], [33, 6.6, 6.4, 0, -2.7, 1.2]], 0x2a3358, M.cloth, 14);
      g.sculpt([[12, 8.6, 8.4, 0, -0.8], [15.4, 8.4, 8.2, 0, -1]], 0xe8eef8, M.hair, 13, null, 0);
    });
    g.part(TOOL, () => {
      staff(g, 32, -25, 0x55618c);
      for (const [x, z, h] of [[0, 0, 13], [2.6, 1, 8], [-2.4, -1, 8.6], [0.4, -2.6, 7]]) g.loft(x, z, [[29, 1, 1], [32, 2.1, 2.1], [32 + h, 0.1, 0.1]], 0xb8ecff, M.glow, 5);
    });
    g.part(PROP, () => cape(g, DYE, 27, 1));
  },
  function milica(g) {
    body(g, { coat: 0xe0a032, sleeve: 0xfdf4e2, cuff: 0x8a5a2c, legs: 0xc98a28, boots: 0x6a3c22, skin: 0xefbf95, skirt: [0xe0a032, 0, 17, 12] });
    g.part(CHEST, () => {
      // short jacket in the colour of the village
      g.dyed(1, () => {
        g.sculpt([[6, 9.6, 7.9, 0, -0.3, 0.86], [11, 10, 7.7, 0, -0.2], [15.8, 10.2, 6.9, 0, -0.2, 1.1], [18.4, 7.2, 5.2, 0, -0.4]], DYE, M.cloth, 13, (p, a) => {
          if (Math.sin(a) > 0.8) p[2] -= 2;
        });
      });
      both((s) => g.rod([s * 3.4, 6.4, 6.9], [s * 3.8, 16.6, 5.6], 0.6, C.gold, M.brass, 0.6, 4));
    });
    g.part(HIPS, () => g.sculpt([[-17.4, 12.4, 11.4], [-15, 12.1, 11.1]], 0xa5421f, M.cloth, 14, null, 0));
    g.part(HEAD, () => {
      face(g, { skin: 0xefbf95, nose: [0.8], cheeks: true });
      brows(g, 0x6b2f16, 0.4, 1);
      mouth(g, 3.5, 1.9);
      const hair = 0x9a4a1e;
      g.sculpt([[1, 6.8, 5, 0, -3.4, 0.8], [6, 8.8, 7.4, 0, -2.2], [12, 8.9, 8.6, 0, -0.8], [16, 5.8, 5.8, 0, -0.6, 1.14]], hair, M.hair, 14, (p, a, i) => {
        if (Math.sin(a) > 0.36 && i < 2) p[2] = Math.min(p[2], 1.6);
      });
      for (let i = 0; i < 7; i++) g.round(5.6 + Math.sin(i * 1.4) * 0.5, 1 - i * 2.9, 1.6 - i * 0.2, 2.3 - i * 0.16, 1.9, 2.1 - i * 0.14, shade(hair, i % 2 ? 0.88 : 1.1), M.hair, 7, 4);
      g.dyed(2, () => g.round(5.2, -19.4, 0.4, 2, 1.6, 2, DYE, M.cloth, 7, 4));
      // band with a flower
      g.sculpt([[11.4, 9.2, 8.9, 0, -0.8], [13.4, 8.8, 8.5, 0, -0.8]], 0xfdf4e2, M.cloth, 14, null, 0);
      for (let i = 0; i < 5; i++) g.round(-7 + Math.cos(i * 1.257) * 1.8, 13 + Math.sin(i * 1.257) * 1.8, 5, 1.3, 1.3, 0.9, 0xe2352a, M.paint, 6, 3);
      g.round(-7, 13, 5.8, 1.1, 1.1, 0.8, C.gold, M.paint, 6, 3);
    });
    g.part(HAT, () => {});
    g.part(TOOL, () => {
      // hunting spear with ribbons
      staff(g, 30, -20);
      g.loft(0, 0, [[29, 1.4, 1.4], [33, 3.2, 1], [42, 0.1, 0.1]], C.ironLight, M.iron, 6);
      g.dyed(1, () => both((s) => g.face([0, 28, 0], [s * 1, 27, 0], [s * 5.4, 18, -2], [s * 3, 17, -2], DYE, M.cloth, [0, 0, 1])));
    });
    g.part(HAND_L, () => g.sculpt([[-1.4, 4, 4], [-7, 4.2, 4.2, 0, 0, 0.9]], 0x7a4a2c, M.leather, 9)); // glove
    g.part(PROP, () => hawk(g, 1));
  },
  function stana(g) {
    body(g, { w: 1.16, belly: 1.22, coat: TEAM, sleeve: TEAM, cuff: 0xf3ead6, legs: 0x5a4a5c, boots: 0x3c2a24, skin: 0xedbd98, skirt: [0x7c3f66, 0, 17.5, 14.6] });
    g.part(HIPS, () => {
      // apron with a pocket
      g.face([-7.4, 0.4, 9.2], [7.4, 0.4, 9.2], [9.4, -15.4, 13.6], [-9.4, -15.4, 13.6], 0xfdf6e6, M.cloth, [0, 0.25, 1]);
      g.face([-4, -5, 11.2], [4, -5, 11.2], [4.2, -10.4, 12.7], [-4.2, -10.4, 12.7], 0xe6d6ba, M.cloth, [0, 0.25, 1]);
      g.dyed(2, () => g.face([-9.4, -13.6, 13.3], [9.4, -13.6, 13.3], [9.6, -15.6, 13.9], [-9.6, -15.6, 13.9], DYE, M.cloth, [0, 0.25, 1]));
    });
    g.part(CHEST, () => {
      // shawl with fringes
      g.sculpt([[8.4, 12.8, 10, 0, -0.4, 0.8], [13, 12.2, 8.8, 0, -0.4], [17.6, 8.6, 6.4, 0, -0.4, 1.1], [20, 5, 4.6, 0, -0.4]], 0xf0dfc0, M.cloth, 14, (p, a, i) => {
        if (i === 0) p[1] += -2.4 * Math.abs(Math.sin(a * 4)) + (Math.sin(a) < -0.5 ? -4 : 0);
      });
      g.face([-7.2, 3, 9], [7.2, 3, 9], [5.6, 10.4, 8.9], [-5.6, 10.4, 8.9], 0xfdf6e6, M.cloth, [0, 0.1, 1]);
    });
    g.part(HEAD, () => {
      face(g, { skin: 0xedbd98, r: 8.4, nose: [1.35, 0xdf9f80], cheeks: true });
      mouth(g, 3.2, 2.6);
      brows(g, 0xe4e0dc, 1, 1.2);
      // round glasses
      both((s) => {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4, b = a + Math.PI / 4;
          g.rod([s * 3.4 + Math.cos(a) * 3, 9 + Math.sin(a) * 3, 8.7], [s * 3.4 + Math.cos(b) * 3, 9 + Math.sin(b) * 3, 8.7], 0.5, C.brass, M.brass, 0.5, 3);
        }
      });
      g.sculpt([[10.6, 8, 7.6, 0, 0.6], [14, 7, 6.8, 0, 0.6]], 0xe4e0dc, M.hair, 12);
    });
    g.part(HAT, () => headscarf(g, 0x8e3b6b, 0xf7c8d8));
    g.part(TOOL, () => ladle(g));
  },
  function mirko(g) {
    body(g, { coat: TEAM, sleeve: 0x74854a, cuff: 0x62713e, legs: 0x4c4634, boots: 0x3c2c22, skin: 0xe2ae88, tails: 0x74854a, shirt: 0xf3ead6 });
    g.part(HEAD, () => {
      face(g, { skin: 0xe2ae88, nose: [1.5, 0xd48e6e] });
      brows(g, 0xc9ccd0, 0.7, 1.7);
      moustache(g, 0xc9ccd0, 11, -5.6, 2.5);
      both((s) => g.rod([s * 11, -1.7, 5.2], [s * 11.8, -5.4, 5.6], 0.9, 0xc9ccd0, M.hair, 0.15, 5));
      g.sculpt([[2, 7.4, 6, 0, -2.6], [7, 8.7, 7.2, 0, -2], [11.4, 8.4, 7.4, 0, -1.6]], 0xc9ccd0, M.hair, 12, (p, a) => {
        if (Math.sin(a) > 0.1) p[2] = Math.min(p[2], 1.2);
      });
    });
    g.part(HAT, () => {
      // round felt hat with a sprig of basil
      g.sculpt([[10.8, 13.4, 13, 0, -1.4, 0.7], [12, 13.2, 12.8, 0, -1.4], [12.8, 8.4, 8.2, 0, -1.4, 1.1], [17.6, 7.4, 7.2, 0, -2], [19.6, 4.4, 4.2, 0, -2.2, 1.15]], 0x6a5a48, M.cloth, 15);
      g.dyed(2, () => g.sculpt([[12.8, 8.8, 8.6, 0, -1.4], [15, 8.4, 8.2, 0, -1.7]], DYE, M.cloth, 13, null, 0));
      g.tuft(-7.6, 14, 2, -0.5, 0.8, 0, 8, 2.6, 6, C.green);
    });
    g.part(TOOL, () => {
      // the bow of the gusle, good for pointing at people
      let p = [0, -4, 0];
      for (let i = 1; i <= 5; i++) {
        const k = i / 5, q = [0, -4 + 30 * k, 5.4 * Math.sin(k * Math.PI)];
        g.rod(p, q, 1.1, 0x8a4f22, M.wood, 1, 5);
        p = q;
      }
      g.rod([0, -3, 0], [0, 25, 0], 0.5, C.cream, M.hair, 0.5, 3);
    });
    g.part(PROP, () => gusle(g));
  },
  function bogdan(g) {
    body(g, { w: 1.22, coat: TEAM, sleeve: 0xdc9f72, bare: true, arms: 1.62, legs: 0x4a4038, boots: 0x33261e, skin: 0xdc9f72 });
    g.part(CHEST, () => {
      // leather apron and straps
      g.sculpt([[-0.6, 9.4, 3, 0, 6.2, 0.8], [6, 9.2, 3, 0, 6.6], [13, 6.6, 2.4, 0, 6.2, 1.1]], 0x8a5530, M.leather, 10);
      both((s) => g.rod([s * 5.6, 13, 7.6], [s * 6, 18.6, 1], 1, 0x5e3a20, M.leather, 1, 4));
    });
    g.part(HIPS, () => {
      g.face([-9, -0.6, 9.4], [9, -0.6, 9.4], [9.8, -14.6, 11.2], [-9.8, -14.6, 11.2], 0x8a5530, M.leather, [0, 0.2, 1]);
      g.face([-9.4, -0.6, 9], [-9, -0.6, 9.4], [-9.8, -14.6, 11.2], [-10.2, -14.6, 10.2], 0x6b4124, M.leather, [-1, 0, 0]);
      g.rod([-6, -5, 11], [-6, -11.6, 11.6], 1.1, C.ironLight, M.iron, 0.8, 5);
      g.rod([-3.6, -5, 11], [-3.6, -10, 11.6], 0.9, C.wood, M.wood, 0.9, 5);
    });
    g.part(HEAD, () => {
      face(g, { skin: 0xdc9f72, r: 8.6, nose: [1.5] });
      brows(g, 0x201814, -0.6, 2);
      // beard like a bush
      g.sculpt([[-6.6, 3.2, 2.4, 0, 5.6, 0.8], [-3, 6.4, 4.2, 0, 4.6], [1.6, 8.6, 6, 0, 2.4], [6, 9, 6.2, 0, 0.4, 1.1]], 0x2a201a, M.hair, 13, (p, a, i) => {
        const q = 1 + 0.07 * Math.sin(a * 6 + i * 2);
        p[0] *= q;
        p[2] *= q;
        if (i === 3 && Math.sin(a) > 0) p[2] = Math.min(p[2], 3);
      });
      mouth(g, 2.6, 2);
    });
    g.part(HAT, () => {
      // knotted cloth on a bald head
      g.dyed(2, () => {
        g.sculpt([[11, 9, 8.8, 0, -0.6, 0.86], [14, 8.6, 8.4, 0, -0.7], [17, 5.4, 5.2, 0, -0.8, 1.1]], DYE, M.cloth, 13);
        both((s) => g.rod([0, 12, -8.6], [s * 6, 9 + s, -12], 1.5, DYE_LIGHT, M.cloth, 0.6, 5));
      });
    });
    g.part(TOOL, () => hammer(g));
  },
  function luka(g) {
    body(g, { w: 0.94, coat: TEAM, sleeve: 0xf6ecd6, legs: 0x4d7a96, skin: 0xf0c096, barefoot: true });
    g.part(CHEST, () => g.sculpt([[4, 10.2, 8.4, 0, 0, 0.9], [10, 10.8, 8.2, 0, 0.2], [15.4, 10.6, 7.2, 0, 0, 1.06], [18, 7, 5]], C.wool, M.hair, 12, (p, a, i) => {
      const q = 1 + 0.06 * Math.sin(a * 7 + i * 2);
      p[0] *= q;
      p[2] = p[2] * q - (Math.sin(a) > 0.75 ? 2.4 : 0);
    }));
    g.part(HEAD, () => {
      face(g, { skin: 0xf0c096, r: 8.4, nose: [0.9], cheeks: true });
      mouth(g, 3.6, 2.4);
      both((s) => g.round(s * 5.4, 6.6, 6.2, 0.4, 0.4, 0.3, 0xb06a40, M.skin, 4, 3));
      for (let i = 0; i < 9; i++) g.rod([-7 + i * 1.75, 11.6, 5.4 - Math.abs(i - 4) * 0.7], [-7.8 + i * 1.95, 8.6 + (i % 2), 7.8 - Math.abs(i - 4) * 0.7], 1.3, 0xc98a34, M.hair, 0.4, 4);
      g.sculpt([[3, 7.4, 6, 0, -2.4], [9, 8.8, 7.6, 0, -1.4], [13, 8, 7.4, 0, -0.8]], 0xc98a34, M.hair, 12, (p, a) => {
        if (Math.sin(a) > 0.1) p[2] = Math.min(p[2], 1);
      });
    });
    g.part(HAT, () => {
      // two sizes too big
      g.sculpt([[10.6, 18.6, 17.6, 0, -1.6, 0.74], [12, 18.2, 17.2, 0, -1.6], [13, 11.4, 11, 0, -1.8, 1.08], [20.4, 10, 9.6, 0, -2.6], [24, 6.4, 6.2, 0, -3, 1.12]], 0xf0c64e, M.hair, 15, (p, a, i) => {
        if (i < 2) p[1] += Math.cos(a * 2) * 1.5 - 0.6;
      });
      g.dyed(1, () => g.sculpt([[13, 11.8, 11.4, 0, -1.8], [16.4, 11.2, 10.8, 0, -2.1]], DYE, M.cloth, 14, null, 0));
      g.tuft(9.6, 15, -2, 0.7, 0.5, -0.2, 10, 3, 5, C.straw);
    });
    g.part(TOOL, () => crook(g));
    g.part(PROP, () => {
      g.sculpt([[-4, 4, 2.4, 0, 0, 0.8], [0, 5, 3], [3.4, 4.4, 2.6]], 0x9c6a35, M.leather, 9); // satchel
      g.face([-4.6, 2.6, 2.4], [4.6, 2.6, 2.4], [3.8, -1.6, 3.4], [-3.8, -1.6, 3.4], 0x7a5028, M.leather, [0, 0.2, 1]);
    });
  },
];
/** Villager with a pole, member of a Company. Same body, fewer details */
export function fighter(g) {
  body(g, { w: 0.98, coat: TEAM, shirt: C.cream, sleeve: 0xf0e4cc, legs: 0x5a5040, boots: 0x4a3426, skin: C.skin });
  g.part(HEAD, () => {
    face(g, { nose: [1.2] });
    moustache(g, 0x5a3a20, 6.4, 0.6, 1.6);
    g.sculpt([[3, 7.4, 6, 0, -2.4], [8, 8.6, 7.4, 0, -1.8], [11.6, 8.2, 7.4, 0, -1.2]], 0x5a3a20, M.hair, 10, (p, a) => {
      if (Math.sin(a) > 0.1) p[2] = Math.min(p[2], 1);
    });
  });
  g.part(HAT, () => g.dyed(1, () => {
    g.sculpt([[10.6, 8.9, 8.6, 0, -0.8, 0.8], [13, 9, 8.7, 0, -0.9], [17.4, 7.2, 7, 0, -1.6, 1.12], [18.8, 4, 4, 0, -1.8, 1.15]], DYE, M.cloth, 11);
    g.sculpt([[10.4, 9.4, 9.1, 0, -0.8], [12.6, 9.5, 9.2, 0, -0.8]], DYE_LIGHT, M.cloth, 11, null, 0);
  }));
  g.part(TOOL, () => {
    // quarterstaff with iron ends, and a pot lid on the left arm
    staff(g, 26, -20);
    for (const y of [-19, 23]) g.rod([0, y, 0], [0, y + 3.4, 0], 1.9, C.iron, M.iron, 1.9, 6);
  });
  g.part(HAND_L, () => g.at(tilted(2.4, -7, 2, Math.PI / 2, 0.4), () => {
    g.cone(0, -0.8, 0, 8.4, 1.4, 8.4, 0x9a6a3a, M.wood, 12);
    g.dyed(1, () => g.cone(0, 0.8, 0, 6.6, 0.6, 5.6, DYE, M.paint, 11));
    g.round(0, 1.8, 0, 1.8, 1.4, 1.8, C.ironLight, M.iron, 7, 4);
  }));
}
/** Archer on a tower. The bow is in the left hand, string towards him */
export function archer(g) {
  body(g, { w: 0.96, coat: TEAM, sleeve: 0xf0e4cc, legs: 0x5a5040, boots: 0x4a3426, skin: C.skin });
  g.part(HEAD, () => {
    face(g, { nose: [1.1] });
    moustache(g, 0x7a4a24, 5.4, -1, 1.5);
  });
  g.part(HAT, () => {
    g.dyed(1, () => g.sculpt([[9.6, 10.6, 11.6, 0, 0.6, 0.72], [11.4, 9.4, 9.6, 0, 0, 1.05], [16.6, 6.4, 6.4, 0, -1.6], [20, 1.4, 1.6, 0, -4.4, 1.12]], DYE, M.cloth, 11));
    g.rod([5.4, 12.6, -1], [9, 22, -8], 1.5, C.cream, M.hair, 0.3, 4);
  });
  g.part(TOOL, () => {
    let p = [0, -17, -3.4];
    for (let i = 1; i <= 6; i++) {
      const k = i / 6, q = [0, -17 + 34 * k, -3.4 + 7.4 * Math.sin(k * Math.PI)];
      g.rod(p, q, 1.25, 0x8a4f22, M.wood, 1.25, 5);
      p = q;
    }
    g.rod([0, -17, -3.4], [0, 17, -3.4], 0.45, C.cream, M.hair, 0.45, 3);
  });
  g.part(PROP, () => {
    g.sculpt([[-7, 2.6, 2.6, 0, 0, 0.8], [6, 3.4, 3.4]], 0x7a4a2c, M.leather, 8);
    for (let i = 0; i < 4; i++) g.rod([(i % 2) * 2 - 1, 5, i - 1.4], [(i % 2) * 2.6 - 1.3, 11.6, i - 1.8], 0.55, C.cream, M.hair, 1, 3);
  });
}
/** Sheep skin over the shoulders, with a hood that has a face */
export function costume(g) {
  g.round(0, 7, -1.4, 13, 14, 11.6, C.wool, M.hair, 12, 7);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, y = -4 + 22 * ((i * 0.618) % 1), r = 12.6 * Math.sqrt(Math.max(0.1, 1 - ((y - 7) / 14.4) ** 2));
    g.round(Math.cos(a) * r, y, Math.sin(a) * r * 0.9 - 1.4, 3.6, 3.3, 3.6, shade(C.wool, 0.92 + 0.1 * (i % 2)), M.hair, 6, 4);
  }
}
export { face, body, brows, moustache, headscarf, cape, sabre, staff, both, tilted };
