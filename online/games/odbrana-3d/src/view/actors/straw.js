// The straw army: seven kinds and six bosses. Each kind is one geometry with a few joints, see rig.js. Sizes in map units, a Pike is about 48 u high.
import { C, CROWS, DYE, DYE_DARK, DYE_LIGHT, M, sender } from './looks.js';
import { STEP, shade } from './rig.js';
import { bone, clamp, ease, lerp, pop, smooth, stroke, turn } from './pose.js';

const TORSO = 0, HEAD = 1, ARM_R = 2, ARM_L = 3, LEG_R = 4, LEG_L = 5, X = 6, Y = 7;

// ---- models ------------------------------------------------------------------------------------------------------------------
/** Sack with button eyes, carrot nose and a stitched smile. mood: 1 smile, -1 angry */
function sackHead(g, r = 7.4, mood = 1, nose = true) {
  const k = r / 7.4;
  g.round(0, 7.1 * k, 0, 7.6 * k, 7.4 * k, 7.1 * k, C.sack, M.cloth, 10, 6);
  g.sculpt([[-0.8, 4.4 * k, 4.2 * k], [1, 3.9 * k, 3.7 * k]], C.rope, M.cloth, 8, null, 0);
  for (const s of [-1, 1]) {
    g.round(s * 2.9 * k, 8.8 * k, 6.1 * k, 1.75 * k, 2 * k, 1.1 * k, C.dark, M.paint, 7, 3);
    if (mood < 0) g.face([s * 0.9 * k, 10.1 * k, 7.6 * k], [s * 4.9 * k, 12.2 * k, 6 * k], [s * 4.9 * k, 13.4 * k, 5.6 * k], [s * 0.9 * k, 11.4 * k, 7.3 * k], C.dark, M.paint, [0, 0.3, 1]);
  }
  if (nose) g.rod([0, 7 * k, 6.4 * k], [0, 6.2 * k, 12.6 * k], 1.5 * k, C.carrot, M.paint, 0.25, 5);
  for (let i = -2; i <= 2; i++) {
    const x = i * 1.75 * k, y = (3.6 + mood * 0.36 * i * i) * k, z = (6.6 - 0.24 * i * i) * k;
    g.face([x - 1 * k, y - 0.4 * k, z], [x + 1 * k, y - 0.4 * k, z], [x + 1 * k, y + 0.5 * k, z + 0.1], [x - 1 * k, y + 0.5 * k, z + 0.1], C.dark, M.paint, [0, 0, 1]);
    if (i % 2 === 0) g.face([x - 0.3 * k, y - 1.3 * k, z + 0.1], [x + 0.3 * k, y - 1.3 * k, z + 0.1], [x + 0.3 * k, y + 1.4 * k, z + 0.2], [x - 0.3 * k, y + 1.4 * k, z + 0.2], C.dark, M.paint, [0, 0, 1]);
  }
}
/** Wide straw hat, pushed back so that the face stays visible from above */
function strawHat(g, k = 1, band = 1) {
  g.at(g_tilt(0, 11.4 * k, -1.6 * k, -0.34), () => {
    g.sculpt([[-0.4, 13.2 * k, 12.2 * k, 0, 0, 0.72], [0.7, 12.9 * k, 12 * k], [1.6, 7 * k, 6.8 * k, 0, 0, 1.06], [6.2 * k, 5.9 * k, 5.7 * k], [8.2 * k, 3.4 * k, 3.3 * k, 0, 0, 1.12]], C.straw, M.hair, 12, (p, a, i) => {
      if (i < 2) {
        const q = 1 + 0.07 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 11);
        p[0] *= q;
        p[2] *= q;
        p[1] += Math.cos(a * 2) * 0.9;
      }
    });
    if (band) g.dyed(band, () => g.sculpt([[1.7, 7.3 * k, 7.1 * k], [4 * k, 6.8 * k, 6.6 * k]], DYE, M.cloth, 10, null, 0));
  });
}
let tilt = null;
const g_tilt = (x, y, z, pitch, yaw = 0, roll = 0, s = 1) => tilt(x, y, z, yaw, pitch, roll, s);
export const useMatrix = (De) => (tilt = De);

/** Stuffed coat in the colour of the sender, tied with a rope, straw at both ends */
function coat(g, w = 1, patched = true) {
  g.straw(0, 1.6, 0, 6.4 * w, -7, 10.4 * w, C.strawDark, 11);
  g.straw(0, 2.6, 0, 5.8 * w, -4.4, 9.4 * w, C.straw, 10);
  g.dyed(1, () => g.sculpt([[-1.6, 8.7 * w, 7.7 * w, 0, 0, 0.8], [3.4, 6 * w, 5.4 * w], [9, 7.6 * w, 6.4 * w], [14.4, 8 * w, 6 * w, 0, 0, 1.1], [17.6, 3.2, 3]], DYE, M.cloth, 10, (p, a, i) => {
    if (i === 0) p[1] += 1.5 * Math.sin(a * 4);
  }));
  g.sculpt([[2.4, 6.7 * w, 6.1 * w], [4.9, 6.6 * w, 6 * w]], C.rope, M.cloth, 9, null, 0);
  if (patched) {
    g.face([1.4 * w, 7.2, 6.6 * w], [5.4 * w, 7.8, 5.5 * w], [5 * w, 12, 5.7 * w], [1.2 * w, 11.4, 6.7 * w], C.cream, M.cloth, [0.3, 0, 1]);
    g.face([-5.6 * w, 8.4, -5.4 * w], [-0.6 * w, 8, -7 * w], [-1 * w, 13, -6.7 * w], [-5.8 * w, 13.4, -5.2 * w], C.straw, M.cloth, [-0.2, 0, -1]);
  }
  g.straw(0, 16.2, 0, 3.6, 20.4, 7, C.straw, 8);
}
/** Arm that hangs from the shoulder, straw instead of a hand */
function arm(g, length = 12, w = 1, dye = 1) {
  g.dyed(dye, () => g.sculpt([[1.2, 2.2 * w, 2.2 * w], [0, 3 * w, 3 * w], [-length * 0.5, 2.6 * w, 2.6 * w], [-length * 0.86, 3.5 * w, 3.5 * w]], DYE, M.cloth, 7));
  g.straw(0, -length * 0.8, 0, 2.5 * w, -length - 3.4, 4 * w, C.straw, 7, 1);
}
function leg(g, length = 14, w = 1, colour = 0x7a5634) {
  g.sculpt([[1.4, 3 * w, 3 * w], [-length * 0.4, 3.3 * w, 3.3 * w], [-length * 0.78, 3.6 * w, 3.6 * w]], colour, M.cloth, 7);
  g.sculpt([[-length * 0.74, 3.9 * w, 3.9 * w], [-length * 0.66, 3.8 * w, 3.8 * w]], C.rope, M.cloth, 7, null, 0);
  g.straw(0, -length * 0.7, 0.6, 2.8 * w, -length + 0.2, 5.4 * w, C.straw, 8, 1.15, 0.3);
}
function pitchfork(g, low = -17, high = 25) {
  g.rod([0, low, 0], [0, high, 0], 1.15, C.wood, M.wood, 1, 5);
  g.rod([-4.6, high, 0], [4.6, high, 0], 1, C.iron, M.iron, 1, 5);
  for (const x of [-4.6, 0, 4.6]) g.rod([x, high, 0], [x * 0.92, high + 11.5, 1.3], 0.95, C.ironLight, M.iron, 0.2, 4);
}
function pair(g, fn) {
  g.part(LEG_R, fn);
  g.part(LEG_L, fn);
}
function pike(g) {
  g.part(TORSO, () => coat(g));
  g.part(HEAD, () => {
    sackHead(g);
    g.straw(0, 12, -1, 6.4, 7, 9.4, C.straw, 10, 0.9);
    strawHat(g);
  });
  g.part(ARM_R, () => arm(g));
  g.part(ARM_L, () => arm(g));
  pair(g, () => leg(g));
  g.part(X, () => pitchfork(g));
}
function runner(g) {
  g.part(TORSO, () => {
    g.straw(0, 1.4, 0, 4.2, -5, 7, C.straw, 9);
    g.dyed(1, () => g.sculpt([[-0.6, 5.2, 4.6, 0, 0, 0.8], [5, 4.4, 4], [12, 5.8, 4.6], [16.6, 2.6, 2.6]], DYE, M.cloth, 8));
    g.sculpt([[2.6, 5.2, 4.6], [4.4, 5, 4.4]], C.rope, M.cloth, 8, null, 0);
    // number of the race on the chest
    g.face([-2.6, 7.4, 4.7], [2.6, 7.4, 4.7], [2.8, 12, 4.8], [-2.8, 12, 4.8], C.cream, M.cloth, [0, 0.2, 1]);
    g.face([-0.6, 8.2, 4.95], [0.6, 8.2, 4.95], [0.6, 11.2, 5.05], [-0.6, 11.2, 5.05], C.dark, M.paint, [0, 0.2, 1]);
    g.dyed(1, () => g.sculpt([[14.6, 4.6, 4.6, 0, 0, 1.2], [17.6, 4.4, 4.4, 0, 0, 1.3]], DYE_LIGHT, M.cloth, 8));
  });
  g.part(HEAD, () => {
    g.round(0, 6.6, 0, 6.2, 6.8, 6.4, C.sack, M.cloth, 9, 6);
    for (const s of [-1, 1]) {
      g.round(s * 2.8, 8.2, 5, 2.5, 2.9, 1.7, 0xfffaf0, M.paint, 8, 4);
      g.round(s * 2.6, 8, 6.6, 1.05, 1.25, 0.6, C.dark, M.paint, 6, 3);
    }
    g.round(0, 3.4, 5.6, 1.7, 1.5, 0.9, 0x7c2a20, M.paint, 7, 3); // open mouth
    // a broom for hair, blown back
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, s = 2.6 + 2.2 * ((i * 0.618) % 1);
      g.rod([Math.cos(a) * 1.8, 11.4, Math.sin(a) * 1.8 - 1], [Math.cos(a) * s, 21 + 3 * ((i * 0.37) % 1), Math.sin(a) * s - 6.5], 1.25, shade(C.straw, 0.8 + 0.4 * ((i * 0.37) % 1)), M.hair, 0.25, 3);
    }
    g.sculpt([[11.2, 4, 4, 0, -0.6], [13.4, 3.5, 3.5, 0, -1.2]], C.rope, M.cloth, 8, null, 0);
  });
  g.part(ARM_R, () => arm(g, 11, 0.8));
  g.part(ARM_L, () => arm(g, 11, 0.8));
  pair(g, () => leg(g, 17, 0.78, 0x8a6a48));
  // the scarf flies: two pieces, one behind the other
  g.dyed(1, () => {
    g.part(X, () => ribbon(g, 4.4, 3.6, 13));
    g.part(Y, () => ribbon(g, 3.6, 5, 13, true));
  });
}
/** Flat cloth from the origin towards -z */
function ribbon(g, a, b, length, end = false) {
  for (let i = 0; i < 3; i++) {
    const k = i / 3, l = (i + 1) / 3, p = lerp(a, b, k), q = lerp(a, b, l), y = Math.sin(k * 3) * 0.8, y2 = Math.sin(l * 3) * 0.8, c = i % 2 ? DYE_LIGHT : DYE;
    if (end && i === 2) {
      g.tri([-p, y, -length * k], [0, y, -length * k], [-q, y2, -length * l], c, M.cloth, [0, 1, 0]);
      g.tri([0, y, -length * k], [p, y, -length * k], [q, y2, -length * l], c, M.cloth, [0, 1, 0]);
    } else g.face([-p, y, -length * k], [p, y, -length * k], [q, y2, -length * l], [-q, y2, -length * l], c, M.cloth, [0, 1, 0.1]);
  }
}
function bruiser(g) {
  g.part(TORSO, () => {
    g.straw(0, 0, 0, 7.6, -6, 11, C.straw, 11);
    // a barrel with straps
    g.sculpt([[-1.4, 9.6, 9, 0, 0, 0.72], [3, 12.2, 11.6], [8.4, 13.4, 12.8, 0, 0, 1.08], [14, 12.4, 11.8], [18.6, 9.4, 8.9, 0, 0, 1.12]], 0xa9713a, M.wood, 13, (p, a) => {
      const k = 1 + 0.018 * Math.cos(a * 13);
      p[0] *= k;
      p[2] *= k;
    });
    for (const [y, r] of [[1.4, 11.7], [8.2, 13.9], [15.2, 12.1]]) g.sculpt([[y - 1.1, r, r * 0.955], [y + 1.1, r, r * 0.955]], C.iron, M.iron, 13, null, 0);
    g.dyed(1, () => {
      for (const s of [-1, 1]) {
        g.face([s * 4, 2, 12.4], [s * 7.4, 2, 11.2], [s * 7.6, 18.6, 7.4], [s * 4.2, 18.6, 8.4], DYE, M.cloth, [0, 0.2, 1]);
        g.face([s * 4, 2, -12.4], [s * 7.4, 2, -11.2], [s * 7.6, 18.6, -7.4], [s * 4.2, 18.6, -8.4], DYE, M.cloth, [0, 0.2, -1]);
        g.face([s * 4.2, 18.8, -8.4], [s * 7.6, 18.8, -7.4], [s * 7.6, 18.8, 7.4], [s * 4.2, 18.8, 8.4], DYE_LIGHT, M.cloth, [0, 1, 0]);
      }
    });
    g.straw(0, 17.8, 0, 7.4, 22.4, 11.4, C.straw, 11);
  });
  g.part(HEAD, () => {
    sackHead(g, 6.9, -1, false);
    g.round(0, 6, 7, 2.1, 1.9, 1.7, 0xd6573a, M.paint, 7, 4);
    // moustache of straw
    for (const s of [-1, 1]) g.rod([s * 0.6, 4.2, 7.4], [s * 7.2, 2.6, 5.4], 1.7, C.strawDark, M.hair, 0.3, 5);
    // cooking pot for a helmet
    g.at(g_tilt(0, 10.4, -1, -0.2), () => {
      g.sculpt([[-1, 8.8, 8.6, 0, 0, 0.7], [0.6, 8.9, 8.7, 0, 0, 1.2], [1.4, 8.1, 7.9], [6.4, 7.6, 7.4, 0, 0, 1.15], [8, 5.6, 5.4]], C.iron, M.iron, 12);
      for (const s of [-1, 1]) g.rod([s * 8, 3.4, 0], [s * 12.2, 5.2, 0], 1.3, C.woodDark, M.wood, 1.5, 5);
    });
  });
  g.part(ARM_R, () => {
    arm(g, 12, 1.5);
    // rolling pin
    g.rod([0, -13, -6], [0, -13, 1.5], 1.5, C.woodDark, M.wood, 1.5, 6);
    g.rod([0, -13, 1.5], [0, -13, 19], 3.6, 0xc99a60, M.wood, 4, 8);
    g.rod([0, -13, 19], [0, -13, 23], 1.5, C.woodDark, M.wood, 1.6, 6);
  });
  g.part(ARM_L, () => {
    arm(g, 11, 1.5);
    // pot lid
    g.at(g_tilt(1.5, -11, 6.4, Math.PI / 2), () => {
      g.cone(0, -1, 0, 11.4, 1.4, 11.2, C.iron, M.iron, 14);
      g.cone(0, 0.4, 0, 10, 1.5, 5, C.ironLight, M.iron, 14);
      g.dyed(1, () => g.cone(0, 1.5, 0, 6.6, 0.5, 5.4, DYE, M.paint, 12));
      g.round(0, 3, 0, 1.9, 1.6, 1.9, C.brass, M.brass, 7, 4);
    });
  });
  pair(g, () => leg(g, 9.5, 1.45, 0x6a4a2c));
}
function rider(g) {
  g.part(TORSO, () => coat(g, 0.95));
  g.part(HEAD, () => {
    sackHead(g, 7.2);
    g.straw(0, 11.6, -1, 6, 7, 9, C.straw, 10, 0.9);
    // pointed cap with a feather
    g.dyed(1, () => g.sculpt([[10.6, 8.2, 8, 0, -0.8, 0.8], [12.6, 7.4, 7.2, 0, -1], [17, 4.4, 4.2, 0, -3], [20.4, 1.2, 1.2, 0, -6.4]], DYE, M.cloth, 9));
    g.rod([5.6, 12.6, -2], [10.5, 23, -8], 1.6, C.cream, M.hair, 0.3, 4);
  });
  g.part(ARM_R, () => {
    arm(g, 11);
    // broom as a lance
    g.rod([0, -12, -13], [0, -12, 23], 1.05, C.wood, M.wood, 1, 5);
    g.tuft(0, -12, 21, 0, 0, 1, 11, 4.2, 9, C.straw);
    g.rod([0, -12, 21], [0, -12, 24.5], 2.4, C.rope, M.cloth, 2.7, 6);
  });
  g.part(ARM_L, () => arm(g, 11));
  pair(g, () => leg(g, 14, 0.95));
  g.part(X, () => {
    // hobby horse: stick, wheel, head of a sock, mane of wool
    g.rod([0, -4, -19], [0, 6, 15], 1.5, C.wood, M.wood, 1.7, 6);
    g.at(g_tilt(0, -7.6, -19, 0, 0, Math.PI / 2), () => {
      g.cone(0, -1.1, 0, 5, 2.2, 5, C.woodDark, M.wood, 10);
      g.cone(0, -1.5, 0, 1.7, 3, 1.7, C.brass, M.brass, 6);
    });
    g.sculpt([[3, 3, 3.8, 0, 12.6], [9, 4, 5.4, 0, 15], [15, 4.4, 6.4, 0, 18.6], [19.4, 4.2, 6, 0, 21], [22, 2.4, 3.8, 0, 20.6]], 0xb87a45, M.cloth, 9);
    g.at(g_tilt(0, 15.4, 22, 1.92), () => g.sculpt([[0, 4.1, 4.4], [6, 3.4, 3.8], [10.6, 3.7, 3.5, 0, 0, 1.18], [12.4, 2, 1.9]], 0xc98d55, M.cloth, 8));
    for (const s of [-1, 1]) {
      g.round(s * 4, 17.6, 23.6, 1.2, 1.6, 1.6, 0xfffaf0, M.paint, 6, 3);
      g.round(s * 4.7, 17.6, 24.2, 0.8, 1, 1, C.dark, M.paint, 5, 3);
      g.rod([s * 2.4, 21.5, 19.4], [s * 3.6, 27.4, 18.4], 1.7, 0xb87a45, M.cloth, 0.4, 5);
      g.rod([s * 4, 12, 28], [s * 5.4, 11.5, 6], 0.55, C.woodDark, M.leather, 0.55, 3);
    }
    for (let i = 0; i < 7; i++) g.rod([0, 7 + i * 2.5, 10 + i * 1.35], [(i % 2 ? 2.6 : -2.6), 6 + i * 2.5, 5.4 + i * 1.2], 2, i % 2 ? C.cream : C.strawDark, M.hair, 0.7, 4);
    g.dyed(1, () => g.sculpt([[8.6, 4.8, 6.2, 0, 14.9], [11.2, 5, 6.6, 0, 16.4]], DYE, M.cloth, 9, null, 0));
  });
}
/** The crow of the straw army on hanging cloth. Origin at the cross bar, cloth hangs along -y so that the wind of the shader moves its lower end */
function crowCloth(g, w = 13, h = 27, dye = 1) {
  const col = (c) => (dye ? c : 0x2f2b38);
  g.dyed(dye || 0, () => {
    for (let i = 0; i < 4; i++) {
      const a = -h * (i / 4) - 0.6, b = -h * ((i + 1) / 4) - 0.6, c = col(i % 2 ? DYE : DYE_LIGHT);
      if (i < 3) g.face([-w, a, 0], [-w, b, 0], [w, b, 0], [w, a, 0], c, M.flag, [0, 0, 1]);
      else for (let j = -2; j < 2; j++) g.tri([(j * w) / 2, a, 0], [((j + 0.5) * w) / 2, b, 0], [((j + 1) * w) / 2, a, 0], c, M.flag, [0, 0, 1]);
    }
  });
  for (const z of [0.5, -0.5]) {
    const q = (pts, c = C.crow) => {
      for (let i = 1; i < pts.length - 1; i++) g.tri([pts[0][0], pts[0][1], z], [pts[i][0], pts[i][1], z], [pts[i + 1][0], pts[i + 1][1], z], c, M.flag, [0, 0, Math.sign(z)]);
    };
    const s = w / 13;
    g.round(0, -h * 0.4, z * 0.2, 9.2 * s, 9.2 * s, 0.5, C.cream, M.flag, 14, 2);
    q([[-6, -13], [-2, -16.5], [3, -15.6], [5.4, -11], [3.8, -7.4], [0, -8.4]].map(([x, y]) => [x * s, y * s + 0.4])); // body
    q([[2.4, -9], [4, -5.2], [6.6, -5], [7.4, -7.4], [5.2, -10]].map(([x, y]) => [x * s, y * s + 0.4])); // head
    q([[6.8, -5.8], [10.6, -7.4], [7, -7.8]].map(([x, y]) => [x * s, y * s + 0.4]), C.carrot); // beak
    q([[-5, -13], [-9.4, -17.4], [-7, -18.4], [-2, -15.6]].map(([x, y]) => [x * s, y * s + 0.4])); // tail
    q([[1.6, -9.4], [-4.6, -5], [-6.6, -7.6], [-3.6, -13]].map(([x, y]) => [x * s, y * s + 0.4]), 0x3a3850); // wing
  }
}
function bannerPole(g, top = 44, w = 13) {
  g.rod([0, -16, 0], [0, top + 4, 0], 1.3, C.wood, M.wood, 1, 5);
  g.rod([-w - 1.5, top, 1.4], [w + 1.5, top, 1.4], 1.05, C.woodDark, M.wood, 1.05, 5);
  g.round(0, top + 6.4, 0, 2.9, 2.7, 2.9, C.pumpkin, M.paint, 8, 4);
  g.rod([0, top + 8.4, 0], [0.8, top + 11.4, 0], 0.8, C.green, M.cloth, 0.4, 4);
  g.at(g_tilt(0, top, 1.6, 0), () => crowCloth(g, w));
}
function banner(g) {
  g.part(TORSO, () => coat(g, 1.05));
  g.part(HEAD, () => {
    sackHead(g);
    g.straw(0, 12, -1, 6.4, 7, 9.4, C.straw, 10, 0.9);
    // tall hat with a crow feather
    g.dyed(1, () => g.sculpt([[10.8, 9.6, 9.2, 0, -1, 0.75], [12, 9.4, 9, 0, -1.2], [12.6, 6.4, 6.2, 0, -1.4], [19, 6.8, 6.5, 0, -3, 1.1], [19.6, 5, 4.8, 0, -3]], DYE, M.cloth, 10));
    g.sculpt([[12.8, 6.8, 6.6, 0, -1.5], [15, 6.8, 6.6, 0, -2]], C.cream, M.cloth, 9, null, 0);
    g.rod([-5.8, 13, 0], [-8.6, 24, -5], 1.7, C.crow, M.hair, 0.3, 4);
  });
  g.part(ARM_R, () => arm(g));
  g.part(ARM_L, () => arm(g));
  pair(g, () => leg(g));
  g.part(X, () => bannerPole(g));
}
/** Pumpkin with a carved face. lit: a candle inside, else only painted (Decoy) */
function pumpkin(g, r = 15, lit = true) {
  g.sculpt([[0.6, r * 0.42, r * 0.4, 0, 0, 0.72], [r * 0.2, r * 0.82, r * 0.78, 0, 0, 0.88], [r * 0.62, r * 1.06, r * 1.02], [r * 1.05, r * 1.02, r * 0.98], [r * 1.42, r * 0.7, r * 0.67, 0, 0, 1.08], [r * 1.5, r * 0.3, r * 0.3, 0, 0, 0.8]], C.pumpkin, M.paint, 20, (p, a) => {
    const k = 1 - 0.09 * Math.abs(Math.sin(a * 5));
    p[0] *= k;
    p[2] *= k;
  });
  g.rod([0, r * 1.44, 0], [1.6, r * 1.78, -1.6], 2.1, C.green, M.cloth, 1.5, 5);
  const c = lit ? 0xffd25a : 0x2b1a10, m = lit ? M.glow : M.paint, k = r / 15, on = (x, y) => [x * k, y * k, (15.5 - x * x * 0.034 - (y - 12) * (y - 12) * 0.03) * k];
  for (const s of [-1, 1]) g.tri(on(s * 2.6, 13.4), on(s * 8.4, 12.6), on(s * 6.6, 19), c, m, [0, 0.2, 1]);
  g.tri(on(-1.5, 9.8), on(1.5, 9.8), on(0, 12.8), c, m, [0, 0.2, 1]);
  // zigzag grin
  const up = [[-9, 8.6], [-5.6, 6.2], [-2.8, 7.8], [0, 5.8], [2.8, 7.8], [5.6, 6.2], [9, 8.6]], down = [[-7.4, 5], [-4.6, 3.2], [-2, 4.4], [0, 2.4], [2, 4.4], [4.6, 3.2], [7.4, 5]];
  for (let i = 0; i < 6; i++) g.face(on(...down[i]), on(...down[i + 1]), on(...up[i + 1]), on(...up[i]), c, m, [0, 0, 1]);
}
function bale(g, x, y, z, w, h, d) {
  g.block(x, y, z, w, h, d, C.straw, M.hair, 1.6);
  for (const s of [-0.26, 0.26]) g.block(x + s * w, y, z, 1.6, h + 0.9, d + 0.9, C.rope, M.cloth, 0);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    g.tuft(x + Math.cos(a) * w * 0.42, y + ((i % 3) - 1) * h * 0.33, z + Math.sin(a) * d * 0.44, Math.cos(a) * 0.7, 0.35, Math.sin(a), 5, 2.4, 2, C.straw);
  }
}
/** Ragged cloak, open in front. Origin at the neck, hangs down */
function cloak(g, r0, r1, length, colour = DYE, dye = 1, open = 0.62) {
  const n = 11, rows = 5, at = (i, j) => {
    const k = j / rows, a = Math.PI / 2 + open + ((i / n) * (Math.PI * 2 - open * 2)), r = lerp(r0, r1, k ** 0.8) * (1 + (j ? 0.07 * Math.sin(i * 2.6 + j) : 0));
    return [r * Math.cos(a), -length * k - (j === rows ? (i % 2) * 5 : 0), r * 0.86 * Math.sin(a)];
  };
  g.dyed(dye, () => {
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + open + (((i + 0.5) / n) * (Math.PI * 2 - open * 2));
      g.face(at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), shade(colour, 0.78 + 0.3 * ((i * 0.618 + j * 0.2) % 1)), M.cloth, [Math.cos(a), 0.25, Math.sin(a)]);
    }
  });
}
function kettleHat(g, y, r, crowned = true) {
  g.at(g_tilt(0, y, -2, -0.16), () => {
    g.sculpt([[-1.4, r * 1.55, r * 1.5, 0, 0, 0.66], [0, r * 1.52, r * 1.47], [1.2, r * 0.94, r * 0.92, 0, 0, 1.15], [r * 0.55, r * 0.8, r * 0.78], [r * 0.86, r * 0.42, r * 0.4, 0, 0, 1.2]], C.iron, M.iron, 14);
    if (crowned) g.dyed(1, () => g.sculpt([[1.2, r, r * 0.98], [r * 0.34, r * 0.92, r * 0.9]], DYE, M.cloth, 12, null, 0));
  });
}
/** Three times a Pike: bales on stilts, a pumpkin for a head */
function giantBody(g, more = {}) {
  g.part(TORSO, () => {
    bale(g, 0, 9, 0, 34, 20, 25);
    bale(g, 0, 30, 0, 39, 22, 27);
    g.sculpt([[17, 15.5, 12.5], [21, 15.5, 12.5]], C.rope, M.cloth, 12, null, 0);
    g.straw(0, 1, 0, 13, -13, 20, C.strawDark, 14);
    if (!more.bare) {
      g.dyed(1, () => {
        g.face([-7, 41, 14.4], [7, 41, 14.4], [8, 4, 14.2], [-8, 4, 14.2], DYE, M.cloth, [0, 0.1, 1]);
        g.tri([-8, 4, 14.2], [8, 4, 14.2], [0, -5, 14.4], DYE_DARK, M.cloth, [0, 0.1, 1]);
      });
      g.at(g_tilt(0, 33, 14.7, 0, 0, 0, 0.9), () => crowBadge(g));
    }
  });
  g.part(HEAD, () => {
    pumpkin(g, 15);
    if (!more.hat) kettleHat(g, 22.5, 11.5);
  });
  g.part(ARM_R, () => giantArm(g, more.right ?? 'rake'));
  g.part(ARM_L, () => giantArm(g, more.left ?? 'rake'));
  pair(g, () => {
    g.rod([0, 2, 0], [0, -31, 0], 4.2, C.wood, M.wood, 3.6, 7);
    g.sculpt([[-13, 5.4, 5.4], [-10, 5.4, 5.4]], C.rope, M.cloth, 8, null, 0);
    g.straw(0, -20, 0, 5.4, -36, 10.6, C.straw, 11, 1.1, 0.25);
    g.straw(0, -24, 0, 5, -36.2, 9.4, C.strawDark, 9, 1.1, 0.2);
  });
  if (!more.noCloak) g.part(X, () => cloak(g, 17, 27, 52));
}
function crowBadge(g) {
  g.round(0, 0, 0, 7.4, 7.4, 0.6, C.cream, M.cloth, 14, 2);
  const q = (pts, c = C.crow) => {
    for (let i = 1; i < pts.length - 1; i++) g.tri([pts[0][0], pts[0][1], 0.8], [pts[i][0], pts[i][1], 0.8], [pts[i + 1][0], pts[i + 1][1], 0.8], c, M.cloth, [0, 0, 1]);
  };
  q([[-5, -2], [-1, -5], [3.4, -3], [3.6, 1.6], [0, 1]]);
  q([[1.8, 0], [2.4, 3.6], [4.8, 3.6], [5, 0.8]]);
  q([[4.6, 3], [7.4, 1.4], [4.8, 1]], C.carrot);
}
function giantArm(g, tool) {
  g.dyed(1, () => g.sculpt([[4, 5, 5], [0, 7.6, 7.6, 0, 0, 1.1], [-12, 6.4, 6.4], [-21, 8.2, 8.2, 0, 0, 0.9]], DYE, M.cloth, 9));
  g.straw(0, -19, 0, 6, -29, 9, C.straw, 9, 1);
  if (tool === 'rake') {
    g.rod([0, -24, 0], [0, -34, 5], 2.2, C.wood, M.wood, 2, 6);
    g.rod([-8, -34, 5], [8, -34, 5], 1.7, C.iron, M.iron, 1.7, 5);
    for (let i = -2; i <= 2; i++) g.rod([i * 3.8, -34, 5], [i * 4.4, -41, 12], 1.4, C.ironLight, M.iron, 0.3, 4);
  } else if (tool === 'club') {
    g.rod([0, -27, -8], [0, -27, 12], 2.4, C.woodDark, M.wood, 2.6, 6);
    g.rod([0, -27, 12], [0, -27, 36], 5, C.wood, M.wood, 7.4, 9);
    for (let i = 0; i < 6; i++) g.rod([Math.cos(i * 1.05) * 6, -27 + Math.sin(i * 1.05) * 6, 24 + (i % 2) * 6], [Math.cos(i * 1.05) * 11, -27 + Math.sin(i * 1.05) * 11, 25 + (i % 2) * 6], 1.5, C.ironLight, M.iron, 0.2, 4);
  } else if (tool === 'stick') {
    g.rod([0, -26, -5], [0, -26, 15], 1.5, 0xd9b27a, M.wood, 1.5, 6);
    g.round(0, -26, 17, 3.4, 3.4, 3.4, C.cream, M.cloth, 8, 5);
  } else if (tool === 'baton') {
    g.rod([0, -27, -6], [0, -27, 26], 1.8, C.woodDark, M.wood, 1.8, 6);
    g.round(0, -27, 30, 4.6, 2, 5.6, C.ironLight, M.iron, 9, 4);
  }
}
const giant = (g) => giantBody(g);
/** Looks like a Giant for one second. Then you see the crow, the painted face and the eight little feet */
function decoy(g) {
  g.part(TORSO, () => {
    bale(g, 0, 27, 0, 39, 24, 27);
    g.straw(0, 16, 0, 17, 4, 22, C.straw, 15);
    g.at(g_tilt(0, 45, 0, 0), () => cloak(g, 17, 28, 42, DYE, 1, 0.5));
    g.dyed(1, () => {
      g.face([-7, 41, 14.6], [7, 41, 14.6], [8, 6, 15.6], [-8, 6, 15.6], DYE, M.cloth, [0, 0.1, 1]);
      g.tri([-8, 6, 15.6], [8, 6, 15.6], [0, -3, 16], DYE_DARK, M.cloth, [0, 0.1, 1]);
    });
    g.at(g_tilt(0, 33, 15, 0, 0, 0, 0.9), () => crowBadge(g));
    // arms: a broom stick through both sleeves
    g.rod([-39, 37, 0], [39, 40, 0], 1.6, C.wood, M.wood, 1.6, 5);
    for (const s of [-1, 1]) {
      g.at(g_tilt(s * 17, 38, 0, 0, 0, s * 1.45), () => {
        g.dyed(1, () => g.sculpt([[2, 5, 5], [0, 7.4, 7.4], [-12, 6.2, 6.2], [-19, 7.6, 7.6]], DYE, M.cloth, 9));
        g.straw(0, -17, 0, 5.4, -26, 8.4, C.straw, 9, 1);
      });
    }
  });
  g.part(HEAD, () => {
    pumpkin(g, 15, false);
    kettleHat(g, 22.5, 11.5);
  });
  g.part(ARM_R, () => crowModel(g, 1.5)); // the crow that tells
  const feet = (list) => {
    for (const [x, z] of list) {
      g.rod([x, 10, z], [x, 2.4, z], 2, 0x8a6a48, M.cloth, 1.8, 5);
      g.straw(x, 4, z + 0.8, 1.8, 0, 3.8, C.straw, 6, 1.2, 0.2);
    }
  };
  g.part(LEG_R, () => feet([[-14, 8], [12, -8], [-4, -10], [8, 9]]));
  g.part(LEG_L, () => feet([[14, 4], [-12, -6], [3, 11], [2, -3]]));
}
export function crowModel(g, s = 1) {
  g.at(g_tilt(0, 0, 0, 0, 0, 0, s), () => {
    g.at(g_tilt(0, 5.2, 0, 0.35), () => g.round(0, 0, 0, 3.4, 3.5, 5.4, C.crow, M.hair, 8, 5));
    g.round(0, 9.6, 4.4, 2.7, 2.6, 2.9, C.crow, M.hair, 8, 4);
    g.rod([0, 9.4, 6.6], [0, 8.8, 11], 1.2, C.carrot, M.paint, 0.2, 4);
    for (const q of [-1, 1]) {
      g.round(q * 1.9, 10.4, 5.8, 0.8, 0.9, 0.7, 0xfffaf0, M.paint, 5, 3);
      g.rod([q * 1.4, 3, 0.4], [q * 1.6, 0, 1], 0.45, C.carrot, M.paint, 0.4, 3);
      g.face([q * 3.2, 7, 3], [q * 3.9, 3.4, 1], [q * 2.6, 2.6, -8], [q * 2.6, 6, -5], 0x34323f, M.hair, [q, 0.4, 0]);
    }
    g.face([-1.8, 3.6, -4.4], [1.8, 3.6, -4.4], [2.6, 1.6, -10.4], [-2.6, 1.6, -10.4], C.crow, M.hair, [0, 1, 0]);
  });
}
// ---- the six bosses: a Giant with something to talk about ---------------------------------------------------------------------
const BOSS = {
  /** Ironclad: the whole kitchen as armour */
  ram(g) {
    giantBody(g, { hat: true, right: 'club', bare: true });
    g.part(TORSO, () => {
      for (const [x, y, z, r, yaw] of [[0, 30, 14.6, 11.5, 0], [-15, 14, 13, 7.6, -0.3], [14, 13, 13, 8, 0.3], [0, 30, -14.6, 11, Math.PI], [20.6, 30, 0, 9, Math.PI / 2], [-20.6, 30, 0, 9, -Math.PI / 2]])
        g.at(tilt(x, y, z, yaw, Math.PI / 2, 0, 1), () => {
          g.cone(0, -0.6, 0, r, 1.6, r * 0.96, C.iron, M.iron, 14);
          g.cone(0, 1, 0, r * 0.84, 1.8, r * 0.3, C.ironLight, M.iron, 14);
          g.round(0, 3.4, 0, 1.7, 1.4, 1.7, C.brass, M.brass, 6, 4);
        });
    });
    g.part(HEAD, () => {
      g.at(g_tilt(0, 17, -1.5, -0.12), () => g.sculpt([[-2, 16.6, 16.2, 0, 0, 0.7], [0, 16.8, 16.4, 0, 0, 1.2], [1.4, 15.4, 15], [9, 13.4, 13], [13, 7, 6.8, 0, 0, 1.2]], C.iron, M.iron, 16));
      for (const s of [-1, 1]) {
        let p = [s * 13, 24, -1];
        for (let i = 0; i < 7; i++) {
          const a = i * 0.72, q = [s * (17 + 5.4 * Math.sin(a) + i * 0.7), 25 + 6.4 * Math.cos(a) - 5, -5 + i * 1.5];
          g.rod(p, q, 3.6 - i * 0.36, shade(0xe8d8b4, 1 - (i % 2) * 0.14), M.stone, 3.4 - i * 0.4, 6);
          p = q;
        }
      }
    });
  },
  drummer(g) {
    giantBody(g, { left: 'stick', right: 'stick', bare: true });
    g.part(Y, () => {
      g.at(g_tilt(0, 0, 0, 0.5), () => {
        g.dyed(1, () => g.cone(0, -9, 0, 17, 18, 17, DYE, M.wood, 16));
        g.cone(0, 9, 0, 17.4, 0.7, 17.4, 0xf4e4c2, M.cloth, 16);
        for (const y of [-9, 8]) g.sculpt([[y - 1.4, 18, 18], [y + 1.4, 18, 18]], C.brass, M.brass, 16, null, 0);
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6, b = a + Math.PI / 6, y = i % 2 ? 7.4 : -7.4;
          g.rod([Math.cos(a) * 17.6, y, Math.sin(a) * 17.6], [Math.cos(b) * 17.6, -y, Math.sin(b) * 17.6], 0.8, C.cream, M.cloth, 0.8, 3);
        }
      });
    });
  },
  shade(g) {
    giantBody(g, { hat: true, bare: true, noCloak: true });
    g.part(X, () => cloak(g, 18, 33, 68, 0x35405e, 0, 0.42));
    g.part(HEAD, () => {
      // hood
      g.sculpt([[2, 18.5, 17.5, 0, -4, 0.8], [12, 19.5, 18, 0, -4], [24, 15, 14, 0, -5, 1.1], [31, 5, 5, 0, -9], [35, 1, 1, 0, -13]], 0x35405e, M.cloth, 14, (p, a, i) => {
        if (Math.sin(a) > 0.55 && i < 3) p[2] = 6;
      });
    });
    g.part(Y, () => cloak(g, 12, 25, 40, 0x4a5a86, 0, 0.9));
  },
  rider(g) {
    giantBody(g, { right: 'club' });
    g.part(Y, () => {
      // a toy horse on wheels, big enough for a Giant
      g.at(g_tilt(0, 0, 0, 0, 0, 0, 1.25), () => {
        g.round(0, 21, 0, 11, 10, 23, 0xa8642f, M.wood, 12, 7);
        g.sculpt([[24, 6, 8, 0, 16], [36, 6, 8.5, 0, 22], [46, 6.4, 9, 0, 27], [50, 4, 6, 0, 27]], 0xa8642f, M.wood, 10);
        g.at(g_tilt(0, 43, 30, 1.85), () => g.sculpt([[0, 6, 6.4], [12, 4.8, 5.2], [18, 5, 4.8, 0, 0, 1.2], [20, 3, 3]], 0xb87440, M.wood, 9));
        for (const s of [-1, 1]) {
          g.round(s * 5.8, 46, 32, 1.6, 2.2, 2.2, 0xfffaf0, M.paint, 7, 4);
          g.round(s * 6.8, 46, 33, 1, 1.4, 1.4, C.dark, M.paint, 6, 3);
          g.rod([s * 3.6, 51, 25], [s * 5, 58, 24], 2.2, 0xa8642f, M.wood, 0.6, 5);
          for (const z of [-15, 15]) {
            g.rod([s * 8, 16, z], [s * 12, 5, z], 3, C.woodDark, M.wood, 2.6, 6);
            g.rod([s * 12, 6, z], [s * 15.4, 6, z], 6.4, C.woodDark, M.wood, 6.4, 12);
            g.rod([s * 15.4, 6, z], [s * 16.6, 6, z], 2.4, C.brass, M.brass, 2, 7);
          }
        }
        for (let i = 0; i < 8; i++) g.rod([0, 30 + i * 2.8, 12 + i * 1.7], [(i % 2 ? 4 : -4), 27 + i * 2.8, 5 + i * 1.5], 3.2, C.cream, M.hair, 1, 5);
        g.tuft(0, 24, -22, 0, -0.5, -0.8, 17, 5, 7, C.cream);
        g.dyed(1, () => g.sculpt([[24, 11.6, 11, 0, -1], [31.4, 7, 9, 0, -1]], DYE, M.cloth, 12));
      });
    });
  },
  banner(g) {
    giantBody(g, { hat: true });
    g.part(HEAD, () => kettleHat(g, 22.5, 11.5, false));
    g.part(Y, () => {
      for (const s of [-1, 1]) g.at(g_tilt(s * 17, 12, 0, -0.12, 0, -s * 0.2), () => {
        g.rod([0, -18, 0], [0, 52, 0], 1.9, C.woodDark, M.wood, 1.5, 6);
        g.rod([-14, 47, 1.6], [14, 47, 1.6], 1.5, C.woodDark, M.wood, 1.5, 5);
        g.at(g_tilt(0, 47, 2, 0), () => crowCloth(g, 13, 30, 0));
        g.at(g_tilt(0, 52, 0, 0, s * 0.8), () => crowModel(g, 0.9));
      });
    });
  },
  marshal(g) {
    giantBody(g, { hat: true, right: 'baton', left: 'club' });
    g.part(TORSO, () => {
      // medals: lids and spoons. Epaulettes: two brushes
      for (let i = 0; i < 5; i++) {
        g.dyed(1, () => g.block(-13 + i * 4.6, 33, 14.6, 3, 5, 0.8, DYE_LIGHT, M.cloth));
        g.at(g_tilt(-13 + i * 4.6, 28, 14.8, Math.PI / 2), () => g.cone(0, -0.4, 0, 2.4, 1, 2, i % 2 ? C.ironLight : C.gold, M.brass, 8));
      }
      for (const s of [-1, 1]) {
        g.block(s * 19, 42, 0, 14, 3, 13, C.gold, M.brass, 0.8);
        for (let i = 0; i < 6; i++) g.rod([s * 25, 42, -5 + i * 2], [s * 28, 35, -5.6 + i * 2.2], 1.2, C.gold, M.brass, 0.7, 4);
      }
      g.timber([-15, 40, 14.4], [15, 4, 14.6], 6, 0.9, C.gold, M.cloth);
    });
    g.part(HEAD, () => {
      // hat like a boat with a plume
      g.at(g_tilt(0, 22, -1, -0.14), () => {
        g.sculpt([[-1, 20, 9, 0, 0, 0.7], [1, 20.4, 9.2], [9, 14, 6.4, 0, 0, 1.1], [14, 5, 3]], 0x3a3f5c, M.cloth, 16, (p, a, i) => {
          if (i < 2) p[1] += Math.abs(Math.cos(a)) * 6;
        });
        g.sculpt([[0, 20.8, 9.6], [2.4, 20.4, 9.3]], C.gold, M.brass, 16, (p, a) => {
          p[1] += Math.abs(Math.cos(a)) * 6;
        }, 0);
        for (let i = 0; i < 9; i++) g.rod([0, 13, 0], [-4 + i * 1.3, 30 - Math.abs(i - 4) * 1.5, -9 + (i % 3) * 3], 2.2, i % 2 ? C.cream : C.red, M.hair, 0.7, 4);
      });
    });
  },
};
export const BUILD = { line: pike, scout: runner, guard: bruiser, horse: rider, standard: banner, chief: giant, decoy, ...Object.fromEntries(Object.entries(BOSS).map(([k, f]) => ['boss-' + k, f])) };
/** Height in map units (bars, stars, numbers), hip, length of a double step, walk scale */
export const SHAPE = {
  line: { tall: 50, hip: 14, step: 34, bones: 7 }, scout: { tall: 50, hip: 17, step: 58, bones: 8 }, guard: { tall: 47, hip: 9.5, step: 26, bones: 6 }, horse: { tall: 56, hip: 15, step: 62, bones: 7 },
  standard: { tall: 54, hip: 14, step: 34, bones: 7 }, chief: { tall: 122, hip: 36, step: 86, bones: 8 }, decoy: { tall: 122, hip: 0, step: 20, bones: 6 },
};

// ---- movement ----------------------------------------------------------------------------------------------------------------
const F = new Float32Array(12), hit = [0, 0];
/**
 * Bones of one straw man. s: { yaw, time, phase (radians), run, swing, hurt, stun, still (frozen), slow, down 0..1 (tipping over), size }
 */
export function poseStraw(D, at, kind, x, y, z, s) {
  const S = SHAPE[kind], big = kind === 'chief', b = (i) => at + i * STEP, t = s.time, ph = s.phase, run = s.run, k = s.size, [wind, strike] = stroke(s.swing, hit), act = Math.max(wind, strike);
  const dizzy = s.stun && !s.still ? 1 : 0, step = Math.sin(ph) * run, hop = Math.abs(Math.sin(ph)) * run, breathe = Math.sin(t * 2.4 + ph) * (1 - run) * 0.02;
  const back = s.hurt * (big ? 0.12 : 0.42) + dizzy * 0.26, sway = dizzy * Math.sin(t * 5 + ph) * 0.22;
  bone(F, 0, null, 0, x, y, z, s.yaw + dizzy * Math.sin(t * 2.2) * 0.3, -s.down * 1.5, 0, k * (1 + s.hurt * 0.07), k * (1 - s.hurt * 0.08), k * (1 + s.hurt * 0.07));
  if (kind === 'decoy') {
    const bob = Math.abs(Math.sin(ph * 2)) * 2.4 * run, roll = Math.sin(ph) * 0.1 * run + sway;
    bone(D, b(TORSO), F, 0, 0, 2 + bob, 0, 0, 0.03 - back * 0.5, roll);
    bone(D, b(HEAD), D, b(TORSO), 0, 44, 1, Math.sin(ph * 0.5) * 0.16, 0.05 * Math.sin(ph * 2) * run, -roll * 2.2 + Math.sin(t * 3 + ph) * 0.05);
    // the crow hops when the thing shakes
    bone(D, b(ARM_R), D, b(HEAD), 3, 32 + Math.max(0, Math.sin(ph * 2)) * 2 * run, -3, 0.9 + Math.sin(t * 1.3) * 0.6, Math.sin(t * 6) * 0.08);
    bone(D, b(ARM_L), null, 0, 0, -900, 0, 0, 0, 0, 0);
    for (const [i, q] of [[LEG_R, 0], [LEG_L, Math.PI]]) bone(D, b(i), F, 0, 0, Math.max(0, Math.sin(ph * 2 + q)) * 3.4 * run, Math.cos(ph * 2 + q) * 4.6 * run);
    return;
  }
  const amp = kind === 'scout' ? 1.02 : big ? 0.42 : kind === 'guard' ? 0.62 : 0.66, horse = kind === 'horse';
  const lift = horse ? Math.abs(Math.sin(ph)) * 8.5 * run : hop * (big ? 3 : kind === 'scout' ? 3.6 : 2.2);
  const lean = kind === 'scout' ? 0.5 * run : horse ? 0.12 + Math.cos(ph * 2) * 0.1 * run : big ? 0.05 : 0.1 * run + 0.04;
  const roll = (horse ? 0.05 : big ? 0.085 : kind === 'guard' ? 0.17 : 0.12) * step + sway;
  bone(D, b(TORSO), F, 0, 0, S.hip + lift, big ? 0 : wind * -1.6 + strike * 3, step * (big ? 0.12 : 0.16) + act * 0.3, lean - back - wind * 0.16 + strike * 0.3, roll);
  // the head sits loose: it always comes a little late
  const neck = { line: 17, scout: 16.4, guard: 19, horse: 17, standard: 17, chief: 42 }[kind];
  bone(D, b(HEAD), D, b(TORSO), 0, neck, 0.8, Math.sin(ph * 0.5 + 1) * 0.14 - step * 0.1 + dizzy * Math.sin(t * 4) * 0.5, -lean * 0.8 + back * 0.7 + Math.cos(ph * 2) * 0.1 * run + breathe + dizzy * Math.cos(t * 4) * 0.25, -roll * 1.7 + Math.sin(ph + 0.9) * 0.08 * run);
  // legs like two sticks
  if (horse) {
    const tuck = Math.sin(ph) * 0.35 * run;
    bone(D, b(LEG_R), D, b(TORSO), -5, 0.6, 0, 0, -0.42 + tuck, -0.24);
    bone(D, b(LEG_L), D, b(TORSO), 5, 0.6, 0, 0, -0.3 + tuck, 0.24);
  } else {
    const w = big ? 9.4 : kind === 'guard' ? 6 : 3.7, up = big ? 5 : 3;
    bone(D, b(LEG_R), F, 0, -w, S.hip + Math.max(0, -Math.cos(ph)) * up * run, 0, -0.08, Math.sin(ph) * amp * run, 0);
    bone(D, b(LEG_L), F, 0, w, S.hip + Math.max(0, Math.cos(ph)) * up * run, 0, 0.08, -Math.sin(ph) * amp * run, 0);
  }
  const wide = { line: 8, scout: 6, guard: 13, horse: 7.8, standard: 8.2, chief: 21 }[kind], high = { line: 14.6, scout: 14, guard: 14, horse: 14.6, standard: 14.6, chief: 37 }[kind];
  const flop = dizzy * 0.5;
  if (kind === 'scout') {
    // arms straight back, scarf behind
    bone(D, b(ARM_R), D, b(TORSO), -wide, high, 0, 0, lerp(0.15, 1.3, run) + step * 0.16 - strike * 2.9, -0.28 - flop);
    bone(D, b(ARM_L), D, b(TORSO), wide, high, 0, 0, lerp(0.15, 1.3, run) - step * 0.16 - strike * 2.6, 0.28 + flop);
    const wave = Math.sin(t * 11 + ph), hang = lerp(-1.15, 0.42, run);
    bone(D, b(X), D, b(TORSO), 1.5, 16, -4, wave * 0.16, hang + Math.cos(t * 9 + ph) * 0.1, wave * 0.3);
    bone(D, b(Y), D, b(X), 0, 0, -13, Math.sin(t * 11 + ph - 1.1) * 0.34, 0.1 + Math.cos(t * 9 + ph - 1) * 0.22, wave * 0.2);
    return;
  }
  if (kind === 'guard') {
    bone(D, b(ARM_R), D, b(TORSO), -wide, high, 1, 0, -0.5 - step * 0.34 - wind * 2.2 + strike * 0.5, -0.36 - flop);
    bone(D, b(ARM_L), D, b(TORSO), wide, high, 2, 0.1, -0.86 + step * 0.12 - act * 0.2, 0.3 + flop);
    return;
  }
  if (horse) {
    bone(D, b(ARM_R), D, b(TORSO), -wide, high, 0, 0, -0.55 + Math.cos(ph * 2) * 0.12 * run - wind * 0.3 - strike * 0.75, -0.26 - flop);
    bone(D, b(ARM_L), D, b(TORSO), wide, high, 0, -0.5, -1.02 + Math.cos(ph * 2) * 0.1 * run, 0.2);
    bone(D, b(X), D, b(TORSO), 0, 0.6, 1.5, step * 0.1, -0.1 - Math.cos(ph * 2) * 0.12 * run + strike * 0.14, 0);
    return;
  }
  if (big) {
    bone(D, b(ARM_R), D, b(TORSO), -wide, high, 0, 0, -0.34 - step * 0.5 - wind * 2 + strike * 0.7, -0.24 - flop * 0.5);
    bone(D, b(ARM_L), D, b(TORSO), wide, high, 0, 0, -0.34 + step * 0.5 - wind * 1.7 + strike * 0.6, 0.24 + flop * 0.5);
    bone(D, b(X), D, b(TORSO), 0, 43, -1, step * 0.08, 0.1 + 0.05 * Math.sin(t * 1.9) + run * 0.1 - strike * 0.2, -roll * 0.6);
    if (s.boss) bossBones(D, at, s, ph, step, act);
    else bone(D, b(Y), null, 0, 0, -900, 0, 0, 0, 0, 0);
    return;
  }
  // Pike and Banner carry a pole in front of the right shoulder
  const flag = kind === 'standard', reach = flag ? act * 0.3 : act;
  bone(D, b(ARM_R), D, b(TORSO), -wide, high, 0, 0.12, -0.92 - reach * 0.35 + step * 0.08, -0.12 - flop);
  bone(D, b(ARM_L), D, b(TORSO), wide, high, 0, 0, flag ? -0.96 : -step * 0.8 - act * 1.05, flag ? -0.3 : 0.2 + flop);
  if (flag) bone(D, b(X), D, b(TORSO), -4.6, 6, 11.6, 0, -0.02 - lean * 0.6 + step * 0.05, -roll * 0.5 + Math.sin(t * 2 + ph) * 0.03);
  else bone(D, b(X), D, b(TORSO), -8.4, 6.6 + act * 2.6, 10 - wind * 7 + strike * 9, 0, lerp(-0.06 + step * 0.1, 1.42, act), lerp(-0.08, 0, act) + sway);
}
function bossBones(D, at, s, ph, step, act) {
  const b = (i) => at + i * STEP, t = s.time;
  if (s.boss === 'drummer') {
    const beat = Math.sin(t * 7.4);
    bone(D, b(ARM_R), D, b(TORSO), -21, 37, 2, 0.35, -0.9 + Math.max(0, beat) * 0.7, 0.1);
    bone(D, b(ARM_L), D, b(TORSO), 21, 37, 2, -0.35, -0.9 + Math.max(0, -beat) * 0.7, -0.1);
    bone(D, b(Y), D, b(TORSO), 0, 14, 28, 0, 0.1 + step * 0.05, 0);
  } else if (s.boss === 'rider') {
    const rock = Math.sin(ph * 1.5) * 0.06 * s.run;
    bone(D, b(LEG_R), D, b(TORSO), -13, 0, 2, 0, -0.8, -0.42, 0.72);
    bone(D, b(LEG_L), D, b(TORSO), 13, 0, 2, 0, -0.8, 0.42, 0.72);
    bone(D, b(Y), F, 0, 0, 1, 4, 0, rock, 0);
  } else if (s.boss === 'shade') bone(D, b(Y), D, b(X), 0, -34, -4, Math.sin(t * 2) * 0.1, 0.14 + 0.08 * Math.sin(t * 2.6), 0);
  else if (s.boss === 'banner') bone(D, b(Y), D, b(TORSO), 0, 38, -15, 0, -0.06 + Math.sin(t * 1.7) * 0.02, -step * 0.05);
  else bone(D, b(Y), null, 0, 0, -900, 0, 0, 0, 0, 0);
}

// ---- drawing -----------------------------------------------------------------------------------------------------------------
/** The bag of gold on a back */
function bag(g) {
  g.sculpt([[-5, 3, 3, 0, 0, 0.8], [-2.4, 5.6, 4.8], [1.6, 5.2, 4.6], [4.6, 2, 2], [6.8, 3.4, 3, 0, 0, 1.1]], 0x9c6a35, M.leather, 9);
  g.sculpt([[4, 2.5, 2.5], [5.2, 2.5, 2.5]], C.gold, M.brass, 8, null, 0);
  g.at(g_tilt(0, -0.6, -4.6, Math.PI / 2), () => g.cone(0, -0.8, 0, 3.3, 1.2, 3, C.gold, M.brass, 9));
}
const SIZE = { line: 1, scout: 0.96, guard: 1.04, horse: 1, standard: 1.02, chief: 1.05, decoy: 1.05 };
/**
 * @param {import('./stage.js').Stage} st @param {object} e straw man of the battle
 */
export function drawStraw(st, e) {
  const { f, v, R } = st, p = f.place(e), [x, y, z] = f.a.at(p), S = SHAPE[e.kind], chief = e.kind === 'chief' || e.kind === 'decoy';
  if (!v.visible(x, y, z, chief ? 170 : 80)) return;
  const m = st.memory(e), t = st.clock, dt = st.dt, target = f.a.direction(e.faceX, e.faceY);
  if (m.new) {
    m.yaw = target;
    m.new = false;
    m.from = t;
  }
  m.yaw += turn(m.yaw, target) * ease(e.fighting ? 16 : 9, dt);
  const s = st.strawState;
  s.yaw = m.yaw;
  s.time = f.reduced ? 0 : t + (e.id % 7) * 0.37;
  s.phase = (e.stride / S.step) * 6.2832 + e.id * 1.7;
  m.run += (clamp(e.run) - m.run) * ease(14, dt);
  s.run = m.run;
  s.swing = e.swing;
  s.hurt = clamp(e.hurt / 0.15);
  s.stun = e.stun > 0;
  s.still = m.ice > t;
  s.down = 0;
  s.boss = e.boss;
  s.size = SIZE[e.kind] * (chief ? 1 : 0.95 + ((e.id * 0.618) % 1) * 0.12) * (e.boss === 'marshal' ? 1.08 : 1);
  if (s.still) {
    s.time = m.ice;
    s.run *= 0.4;
  }
  const height = S.tall * s.size, low = f.low ? LOW : FULL, key = e.boss ? 'straw:boss-' + e.boss : f.low ? KEYS_LOW[e.kind] : KEYS[e.kind], at = R.add(key, S.bones, e.boss ? BUILD['boss-' + e.boss] : BUILD[e.kind], low);
  if (at < 0) return;
  poseStraw(R.data, at, e.kind, x, y + (e.boss === 'rider' ? 12 : 0), z, s);
  const veil = e.veil ? 0.9 : 0, ice = s.still ? 1 : e.slow > 0 ? 0.24 : 0;
  R.dye(e.boss ? st.b.duel ? sender(st.b, e.side) : CROWS : sender(st.b, e.side), 0xffffff, 0xffffff, s.hurt * (chief ? 0.5 : 0.8), Math.max(ice, veil));
  v.contact(x, y, z, chief ? 30 : e.kind === 'guard' ? 15 : e.kind === 'horse' ? 17 : 11.5, 0.8, 0.6);
  if (chief) v.guard(x, y, z, 1);
  if (e.purse) {
    const q = R.add('straw:bag', 1, bag, low);
    if (q >= 0) bone(R.data, q, R.data, at, 0, 10, e.kind === 'guard' ? -15 : -10, 0, 0.2, Math.sin(s.phase) * 0.2);
    if ((st.tick + e.id) % 3 === 0 && !f.reduced) st.juice.glint(x, y + 26, z);
  }
  if (s.stun && !s.still && !f.reduced) st.juice.stars(x, y + height + 2, z, chief ? 20 : 9, t);
  if (e.burning > 0 && !f.reduced) st.juice.flame(x, y + height * 0.4, z, chief ? 26 : 11, e.id);
  if (e.inspired && !f.low) v.sparks.add(x, y + 7, z, 17, 9, 0xffb050, 0.3);
  if (e.kind === 'decoy' && e.run > 0.5 && !f.reduced) st.juice.trail(e, x, y, z);
  if (e.kind === 'chief' && e.run > 0.5 && !e.boss) st.juice.stomp(e, m, s.phase, x, y, z);
  // health only after damage
  if (e.hp < m.hp - 0.5) m.bar = t + (chief ? 6 : 2.4);
  m.hp = e.hp;
  if ((m.bar > t || (chief && e.kind === 'chief' && e.hp < e.max)) && e.hp < e.max) st.meter(p, height + 8, e.hp / e.max, chief ? 46 : 22, '#ff8a4a', clamp((m.bar - t) * 3, chief ? 1 : 0, 1));
}
const FULL = { figure: true }, LOW = { figure: true, fine: 0.6, least: 1.9 };
const KEYS = Object.fromEntries(Object.keys(SHAPE).map((k) => [k, 'straw:' + k])), KEYS_LOW = Object.fromEntries(Object.keys(SHAPE).map((k) => [k, 'straw-:' + k]));
export { TORSO, HEAD, ARM_R, ARM_L, LEG_R, LEG_L, X, Y, bag, coat, sackHead, strawHat, leg, arm, bale, pumpkin, cloak, kettleHat, pop, smooth };
