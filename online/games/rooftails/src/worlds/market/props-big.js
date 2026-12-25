// Medium, large and huge kinds of the Lantern Market. Origin = middle of the base, front = -z, metres. (m, colour 0..2)
import { ART, C, MeshBuilder, awning, bottle, card, dot, fish, flat, flatFront, lathe, latheX, letters, mix, paperLantern, paw, pixels, ring, sag, shade, turned } from './shapes.js';

const { arc } = MeshBuilder;
/** The other side of a thing: same drawing, turned around */
const back = (m, fn) => m.at(0, 0, 0, 180, fn);

// ================================================================ medium

/** Folding chair with padded seat. One rubber foot is missing, somebody used a beer mat */
export function chair(m, c) {
  const pad = [0xc8443a, 0x2f8f94, 0xe9b04a][c], tube = [0xb9c0ca, 0xb9c0ca, 0x5a4a48][c];
  m.use('metal');
  for (const s of [-1, 1]) {
    const x = s * 0.195;
    m.line([[x, 0.012, -0.205], [x, 0.4, 0.09], [x, 0.74, 0.205]], 0.0125, tube, { sides: 6 }).rod([x * 0.88, 0.012, 0.205], [x * 0.88, 0.4, -0.12], 0.0125, tube, { sides: 6 });
    m.fine(() => { m.use('plastic').rod([x, 0, -0.213], [x, 0.03, -0.192], 0.0175, C.black, { sides: 6 }); if (s > 0) m.rod([x * 0.88, 0, 0.213], [x * 0.88, 0.03, 0.192], 0.0175, C.black, { sides: 6 }); else m.use('paper').box(x * 0.88, 0, 0.205, 0.075, 0.008, 0.075, 0xe8d6a8, { yaw: 18, bevel: 0 }); m.use('metal'); });
  }
  m.rod([-0.195, 0.755, 0.205], [0.195, 0.755, 0.205], 0.0125, tube, { sides: 6 }).rod([-0.172, 0.1, 0.13], [0.172, 0.1, 0.13], 0.0095, tube, { sides: 5 }).rod([-0.195, 0.1, -0.142], [0.195, 0.1, -0.142], 0.0095, tube, { sides: 5 });
  m.use('cloth').box(0, 0.405, -0.03, 0.38, 0.045, 0.36, pad, { bevel: 0.018, pitch: -3 }).box(0, 0.53, 0.168, 0.36, 0.19, 0.036, pad, { bevel: 0.015, pitch: 16 });
  m.fine(() => {
    m.use('paint').at(0, 0.53, 0.168, { pitch: 16 }, () => m.at(0, 0.095, 0, () => paw(m, 0, 0, -0.0195, 0.1, shade(pad, 0.45), 7)));
    m.use('metal'); for (const s of [-1, 1]) latheX(m, s * 0.195 - 0.018, 0.4, -0.02, [[0, 0.015], [0.036, 0.015]], C.black, { sides: 6 });
    m.use('cloth').box(-0.09, 0.4475, -0.1, 0.07, 0.004, 0.05, shade(pad, -0.28), { yaw: 12, bevel: 0 });
  });
}

/** Fish crate: slats, rope handles, ice up to the rim and two tails that did not fit */
export function crate(m, c) {
  const wood = [0xc4874a, 0x3d8fc4, 0xe07a3a][c], dark = shade(wood, -0.32), finish = c ? 'plastic' : 'plank';
  m.use(finish).box(0, 0, 0, 0.68, 0.45, 0.52, dark, { bevel: 0.012 });
  for (let k = 0; k < 3; k++) {
    const y = 0.02 + k * 0.158, h = 0.138, v = c ? 0.03 : 0.12;
    m.box(0, y, -0.267, 0.7, h, 0.022, m.vary(wood, v), { bevel: m.detail ? 0 : 0.008 }).box(0, y, 0.267, 0.7, h, 0.022, m.vary(wood, v), { bevel: 0 });
    for (const s of [-1, 1]) m.use(c ? finish : 'beam').box(s * 0.349, y, 0, 0.022, h, 0.5, m.vary(wood, v), { bevel: 0 });
    m.use(finish);
  }
  m.fine(() => {
    m.use(c ? 'plastic' : 'post'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.box(sx * 0.336, 0, sz * 0.256, 0.048, 0.494, 0.048, shade(wood, 0.1), { bevel: sz < 0 ? 0.008 : 0 });
    m.use('metal'); for (const sx of [-1, 1]) for (const y of [0.09, 0.25, 0.41]) dot(m, sx * 0.336, y, -0.2835, 0.0075, 0x6a5b58, { sides: 5 });
    m.use('straw'); for (const s of [-1, 1]) m.line(arc(0, 0.36, 0, 0.085, 180, 360, 5, 'zy', 0.75).map(([, y, z]) => [s * 0.368, y, z]), 0.0105, 0xe3c98c, { sides: 4 });
    m.use('paint').at(-0.015, 0.247, -0.2795, { roll: -2 }, () => { fish(m, 0.06, 0, 0, 0.27, 0xfaf0dc, dark); letters(m, 'ICE', -0.2, -0.045, -0.002, 0xfaf0dc, { size: 0.085, bar: 0.006, sides: 3 }); });
  });
  m.use('glass').box(0, 0.44, 0, 0.64, 0.05, 0.48, 0xd8f1fa, { bevel: 0, top: 0xecfaff });
  m.fine(() => {
    for (const [x, z, s, a] of [[-0.24, -0.17, 0.07, 20], [-0.1, -0.2, 0.06, 50], [0.24, 0.17, 0.075, 12], [0.1, 0.2, 0.06, 70], [-0.27, 0.12, 0.055, 35], [0.28, -0.08, 0.06, 5]]) m.box(x, 0.47, z, s, 0.036, s * 0.8, 0xf4fdff, { yaw: a, roll: a % 13, bevel: 0 });
    m.use('clay').at(0.13, 0.484, -0.2, { yaw: -14 }, () => { m.ball(0, 0, 0, 0.11, 0.022, 0.034, 0x7fa9c4, { sides: 8, rings: 4, top: 0x4f7f9e, bottom: 0xf3d9d0 }); flat(m, -0.125, 0.012, 0, 0.055, 0.07, 0x5f8fae, 45); });
    m.at(-0.16, 0.484, 0.205, { yaw: 172 }, () => { m.ball(0, 0, 0, 0.1, 0.022, 0.032, 0xe8836a, { sides: 8, rings: 4, top: 0xc75a48, bottom: 0xffe0cc }); flat(m, -0.115, 0.012, 0, 0.055, 0.065, 0xd96a55, 45); });
  });
}

/** Blue drum with two hoops, a dent and a stencilled cat */
export function barrel(m, c) {
  const main = [0x2f74b8, 0xd0602c, 0x3f8a5c][c], light = shade(main, 0.2), ink = [0xf0e6d0, 0xfff0d0, 0xf0c22e][c];
  const dent = (k) => (k === 2 ? 0.972 : 1);
  turned(m.use('metal'), 0, 0, 0, [[0, 0.272], [0.012, 0.29], [0.03, 0.29], [0.04, 0.28], [0.215, 0.281], [0.228, 0.296, light], [0.246, 0.296, light], [0.258, 0.281], [0.452, 0.281], [0.465, 0.296, light], [0.483, 0.296, light], [0.495, 0.281], [0.68, 0.28], [0.69, 0.296, light], [0.726, 0.296, light], [0.73, 0.284, light], [0.712, 0.276, shade(main, -0.25)]].map(([h, r, col], k) => [h, r * dent(k), ...(col === undefined ? [] : [col])]), main, { sides: 20, lid: shade(main, -0.12) });
  m.fine(() => {
    turned(m, 0.15, 0.712, -0.06, [[0, 0.042], [0.014, 0.042], [0.018, 0.034]], 0xb9c0ca, { sides: 10, lid: 0x8b8f99 });
    turned(m, -0.16, 0.712, 0.08, [[0, 0.022], [0.012, 0.022]], 0xb9c0ca, { sides: 8, lid: 0x8b8f99 });
    const on = (x, y, d = 0.004) => [x, y, -Math.sqrt(0.281 ** 2 - x * x) - d];
    m.use('paint').sheet(4, 1, (u, v) => on(0.115 - u * 0.23, 0.272 + v * 0.17, 0.003), ink, { both: false });
    m.at(0.0, 0.352, -0.2835, { pitch: 0 }, () => { const col = main; dot(m, 0, -0.012, -0.004, 0.05, col, { sides: 10, ry: 0.042 }); for (const s of [-1, 1]) flatFront(m, [[s * 0.048, 0.0], [s * 0.044, 0.056], [s * 0.01, 0.026]], -0.004, col); dot(m, -0.018, -0.008, -0.0055, 0.0085, ink, { sides: 6 }); dot(m, 0.018, -0.008, -0.0055, 0.0085, ink, { sides: 6 }); });
    m.use('metal'); for (const [x, y, s] of [[-0.19, 0.12, 0.05], [-0.2, 0.56, 0.036], [0.21, 0.6, 0.045]]) m.sheet(1, 1, (u, v) => on(x + s * (0.5 - u), y + s * v, 0.0025), mix(main, 0x8a4a2c, 0.72), { both: false });
  });
}

/** Folding menu board: ramen in chalk on one side, fish on the other */
export function sign(m, c) {
  const frame = [0xb5432f, 0xc8904c, 0x2f7f7c][c], board = 0x25302f, chalk = [0xfff1d8, 0xffd76a, 0xff8f9f];
  for (const [side, yaw] of [[0, 0], [1, 180]]) m.at(0, 0, 0, yaw, () => m.at(0, 0, -0.205, { pitch: 14 }, () => {
    m.use('post'); for (const s of [-1, 1]) m.box(s * 0.232, 0, 0, 0.05, 0.87, 0.032, frame, { bevel: 0.009 });
    m.use('plank').box(0, 0.12, 0, 0.42, 0.05, 0.028, frame, { bevel: 0.008 }).box(0, 0.8, 0, 0.42, 0.065, 0.034, shade(frame, 0.1), { bevel: 0.009 });
    m.use('paint').box(0, 0.16, 0.004, 0.42, 0.65, 0.016, board, { bevel: 0 });
    m.fine(() => {
      const z = -0.0062;
      if (side) { fish(m, 0, 0.62, z, 0.3, chalk[1], board); letters(m, 'FRESH', 0, 0.42, z, chalk[0], { size: 0.075, bar: 0.0045, sides: 3 }); }
      else {
        flatFront(m, [[-0.11, 0.65], [-0.07, 0.575], [0.07, 0.575], [0.11, 0.65]], z, chalk[0]); card(m, 0, 0.652, z, 0.25, 0.012, chalk[2]); m.rod([0.03, 0.665, z], [0.1, 0.745, z], 0.0045, chalk[1], { sides: 3 });
        for (const x of [-0.05, -0.01]) m.line([[x, 0.675, z], [x + 0.014, 0.7, z], [x - 0.008, 0.725, z], [x + 0.008, 0.75, z]], 0.0035, chalk[0], { sides: 3 });
        letters(m, 'RAMEN', 0, 0.46, z, chalk[1], { size: 0.075, bar: 0.0045, sides: 3 });
      }
      m.use('paint'); for (let k = 0; k < 4; k++) { card(m, 0.075 - (k % 2) * 0.015, 0.36 - k * 0.046, z, 0.2 - (k % 2) * 0.03, 0.009, chalk[0]); card(m, -0.14, 0.355 - k * 0.046, z, 0.05, 0.018, chalk[k % 2 ? 1 : 2]); }
    });
  }));
  m.use('metal').fine(() => { for (const s of [-1, 1]) m.rod([s * 0.255, 0.3, -0.14], [s * 0.255, 0.3, 0.14], 0.005, 0xb08a4a, { sides: 4 }); m.box(0, 0.846, 0, 0.12, 0.018, 0.05, 0xb08a4a, { bevel: 0 }); });
}

/** Standing paper lamp: wooden frame, warm paper, one pane mended */
export function lamp(m, c) {
  const paper = [0xffd890, 0xff6a45, 0xa9ecff][c], frame = [0x4a2d24, 0x2e1d22, 0x6a4630][c], r = 0.128;
  m.use('post');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.rod([sx * 0.155, 0, sz * 0.155], [sx * r, 0.27, sz * r], 0.0155, frame, { r1: 0.014, sides: 4 }).box(sx * r, 0.26, sz * r, 0.028, 0.92, 0.028, frame, { bevel: 0.006 });
  m.use('plank').box(0, 0.27, 0, 0.3, 0.035, 0.3, frame, { bevel: 0.008 }).box(0, 1.15, 0, 0.34, 0.035, 0.34, frame, { bevel: 0.01 });
  m.lathe(0, 1.183, 0, [[0, 0.21], [0.05, 0.07], [0.066, 0.045]], shade(frame, 0.08), { sides: 4, flat: true, phase: 0.5 });
  m.use('glow').box(0, 0.302, 0, 0.245, 0.85, 0.245, shade(paper, -0.06), { bevel: 0, bottom: shade(paper, -0.25), top: shade(paper, 0.2) });
  m.fine(() => {
    for (const yaw of [0, 90, 180, 270]) m.at(0, 0, 0, yaw, () => {
      m.use('plank'); for (const y of [0.5, 0.72, 0.94]) m.box(0, y, -0.124, 0.232, 0.013, 0.012, frame, { bevel: 0 });
      m.use('glow'); if (yaw === 0) paw(m, 0, 0.61, -0.1238, 0.13, mix(paper, 0x7a1d18, 0.62), 8); if (yaw === 90) card(m, 0.04, 0.75, -0.1238, 0.1, 0.12, shade(paper, 0.35), shade(paper, 0.1));
    });
    m.use('metal').rod([0, 1.24, 0], [0, 1.262, 0], 0.012, C.gold, { sides: 6 });
  });
}

/** Trash can. The lid does not close because of a fish bone */
export function trash(m, c) {
  const main = [0x8e98a6, 0x4f9a78, 0x9a5a86][c], light = shade(main, 0.18), dark = shade(main, -0.3), rows = [[0, 0.176]];
  turned(m.use('metal'), 0, 0, 0, [...rows, [0.02, 0.186], [0.04, 0.182], [0.56, 0.212], [0.565, 0.226, light], [0.585, 0.226, light], [0.585, 0.206, dark]], main, { sides: 18, lid: C.black, vary: 0.05 });
  m.fine(() => { for (const y of [0.16, 0.3, 0.44]) { const r = 0.182 + ((y - 0.04) / 0.52) * 0.03; m.lathe(0, y, 0, [[0, r], [0.012, r + 0.011], [0.024, r + 0.001]], light, { sides: 18, open: true }); } });
  for (const s of [-1, 1]) m.line(arc(0, 0.43, 0, 0.055, 180, 360, 4, 'zy', 0.8).map(([, y, z]) => [s * 0.222, y, z]), 0.0085, dark, { sides: 4 });
  m.at(0.012, 0.588, 0.012, { roll: 5, pitch: -5 }, () => {
    turned(m.use('metal'), 0, 0, 0, [[0, 0.222], [0.02, 0.226], [0.034, 0.2], [0.056, 0.1], [0.06, 0.06]], light, { sides: 18, lid: light });
    m.line([[-0.05, 0.055, 0], [-0.045, 0.086, 0], [0.045, 0.086, 0], [0.05, 0.055, 0]], 0.0095, dark, { sides: 4 });
  });
  m.fine(() => {
    m.use('clay').at(-0.13, 0.6, -0.165, { yaw: 30, roll: 24, pitch: -30 }, () => { m.rod([0, -0.06, 0], [0, 0.07, 0], 0.005, 0xf6ecd8, { sides: 4 }); for (const [y, w] of [[0.0, 0.03], [0.022, 0.026], [0.044, 0.02]]) m.rod([-w, y + 0.012, 0], [w, y + 0.012, 0], 0.004, 0xf6ecd8, { sides: 3 }); flatFront(m, [[-0.03, 0.1], [0, 0.064], [0.03, 0.1]], 0, 0xf6ecd8); flatFront(m, [[-0.03, 0.1], [0, 0.064], [0.03, 0.1]], 0.001, 0xf6ecd8); });
    m.use('paint').at(0, 0.33, -0.2005, { pitch: 3.4 }, () => { dot(m, 0, 0, 0, 0.068, 0xf3e7cf, { sides: 12 }); paw(m, 0, 0, -0.0015, 0.085, dark, 7); });
    m.use('leaf').sheet(3, 1, (u, v) => [0.14 + v * 0.035, 0.602 - u * u * 0.13, -0.17 - u * 0.055], 0xf0cf3a);
  });
}

/** Old television with a cat on the only channel */
export function tv(m, c) {
  const body = [0x9a5a34, 0xd9574a, 0x3b8f8a][c], trim = [0xe9d2a4, 0xf6e3bd, 0xf3efe6][c], light = [0x7fe8dc, 0xffc25a, 0xff8fc0][c];
  m.use('post'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.rod([sx * 0.27, 0, sz * 0.17], [sx * 0.235, 0.09, sz * 0.14], 0.013, C.dark, { r1: 0.018, sides: 5 });
  m.use(c ? 'plastic' : 'plank').box(0, 0.08, 0.015, 0.65, 0.5, 0.42, body, { bevel: 0.035 });
  m.use('plastic').box(0, 0.115, -0.205, 0.6, 0.43, 0.03, trim, { bevel: 0.014 });
  m.use('plain').box(0.075, 0.148, -0.216, 0.42, 0.365, 0.022, 0x1b1a22, { bevel: 0.01 });
  // Screen: slightly domed, scan lines, and the cat that reads the news
  m.use('glow').sheet(4, 3, (u, v) => { const a = (u - 0.5) * 2, b = (v - 0.5) * 2; return [0.075 + a * -0.185, 0.33 + b * 0.155, -0.2285 - 0.012 * (1 - a * a) * (1 - b * b)]; }, (u, v) => shade(light, -0.42 + 0.3 * v - 0.35 * Math.abs(u - 0.5)), { both: false });
  m.fine(() => {
    pixels(m, ART.cat, 0.075, 0.2, -0.2425, 0.0235, { a: shade(light, 0.35), b: 0x1b1a22, c: 0xff6f91, C: 0xff6f91 });
    m.use('plain'); for (let k = 0; k < 4; k++) card(m, 0.075, 0.215 + k * 0.062, -0.2435, 0.3, 0.004, 0x23303a);
    m.use('plastic'); for (const [y, r] of [[0.46, 0.034], [0.37, 0.034]]) { lathe(m, -0.218, y, -0.219, [[0, r], [0.02, r * 0.86]], 0x2b2730, { sides: 10 }); m.box(-0.218, y - 0.026, -0.243, 0.01, 0.052, 0.008, 0xd9d6cf, { bevel: 0, roll: y > 0.4 ? 0 : 0 }); }
    m.use('paint'); for (let k = 0; k < 5; k++) card(m, -0.218, 0.17 + k * 0.026, -0.2205, 0.09, 0.012, 0x4a3a3c);
    m.use('metal').box(0, 0.578, 0.1, 0.09, 0.012, 0.05, C.black, { bevel: 0 }); for (const s of [-1, 1]) m.rod([s * 0.02, 0.586, 0.1], [s * 0.21, 0.655, 0.12 - s * 0.03], 0.0045, 0xc6ccd4, { sides: 4 });
    m.use('plastic'); lathe(m, 0, 0.35, 0.21, [[0, 0]], C.black); m.box(0, 0.16, 0.235, 0.36, 0.3, 0.04, shade(body, -0.35), { bevel: 0.012 });
  });
}

/** Air conditioner. Its grille has met a football */
export function chest(m, c) {
  const main = [0xe3dac6, 0xa9c4cc, 0xd8a48f][c], dark = shade(main, -0.35);
  m.use('metal'); for (const s of [-1, 1]) m.box(s * 0.3, 0, 0, 0.07, 0.05, 0.42, C.iron, { bevel: 0 });
  m.box(0, 0.045, 0, 0.85, 0.555, 0.4, main, { bevel: 0.022 }).box(0, 0.592, 0, 0.86, 0.026, 0.425, shade(main, 0.12), { bevel: 0.009 });
  m.use('plain'); dot(m, 0.12, 0.325, -0.2025, 0.226, 0x241f28, { sides: 18 });
  for (let k = 0; k < 5; k++) m.use('plastic').at(0.12, 0.325, -0.206, { roll: k * 72 + 10 }, () => m.fine(() => flatFront(m, [[-0.02, 0.03], [-0.075, 0.13], [-0.045, 0.195], [0.04, 0.19], [0.035, 0.05]], 0, 0x6b6470)));
  if (m.detail) dot(m, 0.12, 0.325, -0.206, 0.09, 0x8b8590, { sides: 10 });
  m.use('metal'); ring(m, 0.12, 0.325, -0.206, 0.228, 0.013, dark, { n: 18, sides: 4 });
  m.fine(() => {
    for (const r of [0.06, 0.115, 0.17]) ring(m, 0.12, 0.325, -0.216, r, 0.0045, 0xb9b3ad, { n: r > 0.1 ? 14 : 9, sides: 3 });
    for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283 + 0.2, b = k === 6 ? 0.03 : 0; m.rod([0.12 + Math.cos(a) * 0.03, 0.325 + Math.sin(a) * 0.03, -0.217], [0.12 + Math.cos(a + b) * 0.226, 0.325 + Math.sin(a + b) * 0.226, -0.212], 0.0048, 0xb9b3ad, { sides: 3, ends: false }); }
    lathe(m, 0.12, 0.325, -0.212, [[0, 0.04], [0.012, 0.036]], main, { sides: 9 });
    m.use('plastic'); for (let k = 0; k < 7; k++) m.box(-0.29, 0.16 + k * 0.037, -0.203, 0.19, 0.016, 0.014, dark, { bevel: 0, pitch: 20 });
    m.use('paint'); card(m, -0.29, 0.475, -0.2012, 0.19, 0.065, 0xf6f0e2); letters(m, 'COOL', -0.29, 0.489, -0.203, 0x2f6fb5, { size: 0.036, bar: 0.0035, sides: 3 });
    m.use('glow'); card(m, -0.21, 0.44, -0.2015, 0.014, 0.014, 0x7dffb0); card(m, -0.24, 0.44, -0.2015, 0.014, 0.014, 0xff5a5a);
    m.use('plastic').line([[-0.425, 0.2, 0.08], [-0.452, 0.19, 0.08], [-0.455, 0.05, 0.12], [-0.44, 0.012, 0.18]], 0.014, 0x3a3440, { sides: 5 });
    m.use('paper').at(0.33, 0.1, -0.2025, { roll: 9 }, () => { dot(m, 0, 0, 0, 0.034, 0xff7a3c, { sides: 9 }); paw(m, 0, 0, -0.0012, 0.042, 0xfff4e4, 6); });
  });
}

/** Umbrella stand: two closed, one with cat ears, one inside out */
export function stand(m, c) {
  const pot = [0xc39a4a, 0x3a6ea5, 0xb5432f][c], cloth = [[0xe2483d, 0x2f8f94, 0xf2b233, 0x6a4a9a], [0xf2b233, 0xe86f9a, 0xf3efe6, 0x2f8f94], [0x35a7a4, 0xf6e3bd, 0x2c2833, 0xef7d2f]][c];
  turned(m.use('metal'), 0, 0, 0, [[0, 0.13], [0.015, 0.142], [0.04, 0.136], [0.2, 0.14], [0.2, 0.14, shade(pot, 0.35)], [0.25, 0.144, shade(pot, 0.35)], [0.25, 0.144], [0.4, 0.156], [0.415, 0.172], [0.435, 0.172], [0.435, 0.154, shade(pot, -0.35)]], pot, { sides: 16, lid: 0x1c1820, vary: 0.05 });
  m.fine(() => m.use('paint').at(0, 0.1, -0.1375, () => paw(m, 0, 0.01, -0.0012, 0.09, shade(pot, 0.35), 7)));
  const umbrella = (x, z, yaw, lean, h, col, kind) => m.at(x, 0.05, z, { yaw, pitch: -lean }, () => {
    m.use('cloth');
    if (kind === 1) { m.lathe(0, 0.4, 0, [[0, 0.03], [0.12, 0.05], [0.25, 0.098], [0.262, 0.1]], col, { sides: 8, open: true, flat: true }); m.lathe(0, 0.4, 0, [[0.262, 0.1], [0.13, 0.036]], shade(col, -0.25), { sides: 8, open: true, flat: true }); m.use('metal').rod([0, 0.4, 0], [0, h, 0], 0.0065, 0xb9c0ca, { sides: 4 }); return; }
    turned(m, 0, 0.2, 0, [[0, 0.02], [0.14, 0.042], [0.33, 0.052], [0.36, 0.046], [0.4, 0.016]], col, { sides: 7, flat: true, vary: 0.12 });
    m.fine(() => m.use('cloth').lathe(0, 0.4, 0, [[0, 0.054], [0.02, 0.055]], shade(col, -0.3), { sides: 7, open: true }));
    if (kind === 2) for (const s of [-1, 1]) m.at(s * 0.036, 0.52, 0, { roll: s * -20 }, () => m.lathe(0, 0, 0, [[0, 0.026], [0.05, 0]], col, { sides: 5, squash: 0.6, open: true }));
    m.use('metal').rod([0, 0.58, 0], [0, h - 0.05, 0], 0.0065, 0xb9c0ca, { sides: 4, ends: false });
    m.use('post').line(arc(0.034, h - 0.05, 0, 0.034, 180, -10, 5), 0.0115, [0x8a5a34, 0, 0x2c2833][kind], { sides: 5 });
  });
  umbrella(-0.055, 0.03, 40, 6, 0.8, cloth[0], 0);
  umbrella(0.055, 0.045, -60, 7, 0.76, cloth[1], 0);
  umbrella(0.03, -0.06, 10, 5, 0.72, cloth[2], 2);
  umbrella(-0.05, -0.05, 120, 8, 0.74, cloth[3], 1);
}

/** Hand cart with two strapped parcels. One wheel is a different colour */
export function trolley(m, c) {
  const steel = [0x2f6fb5, 0xd0432f, 0x3f8a5c][c], card1 = 0xc9955a;
  for (const [x, z, k] of [[-1, -1, 0], [1, -1, 0], [-1, 1, 0], [1, 1, 1]]) { m.use('plastic'); latheX(m, x * 0.235 - 0.024, 0.075, z * 0.36, [[0, 0.055], [0.006, 0.074], [0.042, 0.074], [0.048, 0.055]], k ? 0xd9d0bc : 0x2b2730, { sides: 12 }); m.fine(() => m.use('metal') && latheX(m, x * 0.235 - 0.028, 0.075, z * 0.36, [[0, 0.026], [0.056, 0.026]], 0xb9c0ca, { sides: 7 })); }
  m.use('metal').box(0, 0.125, 0, 0.58, 0.05, 0.96, steel, { bevel: 0.014 });
  m.use('beam'); for (let k = 0; k < 4; k++) m.box(-0.195 + k * 0.13, 0.172, 0.0, 0.118, 0.016, 0.9, m.vary(0xa8753f, 0.12), { bevel: 0 });
  m.use('metal'); for (const s of [-1, 1]) m.line([[s * 0.24, 0.16, 0.455], [s * 0.24, 0.6, 0.475], [s * 0.2, 0.65, 0.477]], 0.0145, steel, { sides: 6 });
  m.rod([-0.2, 0.65, 0.477], [0.2, 0.65, 0.477], 0.0145, steel, { sides: 6 }).rod([-0.24, 0.38, 0.465], [0.24, 0.38, 0.465], 0.01, steel, { sides: 5 });
  m.fine(() => m.use('plastic').rod([-0.12, 0.65, 0.477], [0.12, 0.65, 0.477], 0.02, C.black, { sides: 6 }));
  m.use('paper').box(0.02, 0.188, 0.1, 0.44, 0.27, 0.46, card1, { yaw: 3, bevel: 0.01, top: shade(card1, 0.16) }).box(-0.03, 0.188, -0.28, 0.4, 0.2, 0.26, shade(card1, -0.12), { yaw: -5, bevel: 0.01, top: card1 }).box(0.04, 0.458, 0.13, 0.3, 0.14, 0.26, shade(card1, 0.1), { yaw: -12, bevel: 0.008, top: shade(card1, 0.25) });
  m.fine(() => {
    m.use('paint'); m.at(-0.03, 0.188, -0.28, -5, () => { paw(m, 0.1, 0.09, -0.1325, 0.09, 0x7a2d20, 6); for (const [x, w] of [[-0.06, 0.03], [-0.095, 0.014], [-0.12, 0.022], [-0.145, 0.01]]) card(m, x, 0.05, -0.1322, w * 0.6, 0.08, C.black); flat(m, 0, 0.2012, 0, 0.05, 0.26, 0xe9d09a); });
    m.at(0.04, 0.458, 0.13, -12, () => { flat(m, 0, 0.1412, 0, 0.045, 0.26, 0xe9d09a); card(m, 0, 0.035, -0.1318, 0.14, 0.07, 0xf3efe6); card(m, 0.02, 0.075, -0.1326, 0.08, 0.01, 0x8a8490); card(m, 0.01, 0.052, -0.1326, 0.1, 0.01, 0x8a8490); });
    m.use('straw'); for (const x of [-0.12, 0.15]) m.line([[x, 0.17, -0.142], [x, 0.458, -0.14], [x, 0.47, 0.0]], 0.0085, 0xf0c22e, { sides: 4 }).line([[x, 0.47, 0.0], [x, 0.6, 0.0], [x, 0.607, 0.26], [x, 0.46, 0.335], [x, 0.18, 0.34]], 0.0085, 0xf0c22e, { sides: 4 });
  });
}

/** Cleaning robot. It is trying its best */
export function wanderer(m, c) {
  const main = [0xf2efe6, 0x7fd0c0, 0xf0b23a][c], second = [0xff7a3c, 0xf6e3bd, 0x2f3b5c][c], glass = 0x14202c, eye = [0x66f0ff, 0xffe28a, 0x8dffb0][c];
  m.use('plastic').prism([[-0.24, -0.36], [0.24, -0.36], [0.3, -0.26], [0.3, 0.3], [0.22, 0.38], [-0.22, 0.38], [-0.3, 0.3], [-0.3, -0.26]], 0.035, 0.09, 0x3a3f4c, { top: 0x4a505e });
  m.fine(() => {
    for (const s of [-1, 1]) { m.use('straw').lathe(s * 0.2, 0, -0.27, [[0, 0.105], [0.03, 0.09], [0.05, 0.03]], 0xe3b04a, { sides: 10, vary: 0.25 }); m.use('plastic'); latheX(m, s * 0.27 - 0.02, 0.07, 0.17, [[0, 0.07], [0.04, 0.07]], 0x23202a, { sides: 10 }); }
    m.use('paint'); for (let k = 0; k < 6; k++) card(m, 0.2 - k * 0.08, 0.05, -0.3612, 0.04, 0.055, k % 2 ? 0xf0c22e : 0x23202a);
  });
  m.use('plastic').box(0, 0.115, 0.04, 0.56, 0.2, 0.64, second, { bevel: 0.035 });
  m.box(0, 0.24, 0.0, 0.52, 0.3, 0.52, main, { bevel: 0.075 });
  // Face
  m.use('glass').box(0, 0.32, -0.252, 0.4, 0.16, 0.024, glass, { bevel: 0.01 });
  m.use('glow'); for (const s of [-1, 1]) { dot(m, s * 0.088, 0.408, -0.2652, 0.034, eye, { sides: 10, ry: 0.044 }); m.fine(() => dot(m, s * 0.082, 0.42, -0.2662, 0.011, 0xffffff, { sides: 6 })); }
  m.fine(() => m.line([[-0.03, 0.356, -0.2655], [0, 0.346, -0.2655], [0.03, 0.356, -0.2655]], 0.0045, eye, { sides: 3 }));
  m.use('plastic'); for (const s of [-1, 1]) m.at(s * 0.155, 0.525, -0.1, { roll: s * -14 }, () => { m.lathe(0, 0, 0, [[0, 0.07], [0.09, 0.026], [0.1, 0]], main, { sides: 6, squash: 0.55, open: true }); m.fine(() => flatFront(m, [[-0.034, 0.018], [0, 0.075], [0.034, 0.018]], -0.034, second)); });
  turned(m, 0, 0.535, 0.03, [[0, 0.075], [0.022, 0.07]], 0x3a3f4c, { sides: 10, lid: 0x3a3f4c });
  m.use('glow').lathe(0, 0.556, 0.03, [[0, 0.045], [0.05, 0.04], [0.068, 0.018], [0.07, 0]], 0xffa03a, { sides: 8, open: true });
  m.fine(() => {
    m.use('metal').line([[0.2, 0.3, 0.24], [0.235, 0.44, 0.3], [0.235, 0.6, 0.32]], 0.0095, 0xb9c0ca, { sides: 5 }); m.use('cloth').box(0.235, 0.6, 0.32, 0.11, 0.045, 0.045, 0xe2483d, { bevel: 0.01, yaw: 10 });
    m.use('plastic').box(-0.12, 0.28, 0.27, 0.24, 0.19, 0.12, shade(second, -0.12), { bevel: 0.02 }); m.use('paint').at(-0.12, 0.375, 0.3305, 180, () => paw(m, 0, 0, 0, 0.1, main, 7));
    for (const s of [-1, 1]) m.at(s * 0.2612, 0.4, 0.02, s * -90, () => { m.use('paint'); letters(m, s > 0 ? 'NO' : 'NO', 0.07, -0.03, 0, second, { size: 0.07, bar: 0.0055, sides: 3 }); letters(m, '9', -0.09, -0.03, 0, second, { size: 0.07, bar: 0.0055, sides: 3 }); });
    m.use('paper').box(0.05, 0.2, -0.2835, 0.09, 0.022, 0.004, 0xf3efe6, { roll: 24, bevel: 0 }).box(0.05, 0.2, -0.2838, 0.09, 0.022, 0.004, 0xe2dccf, { roll: -24, bevel: 0 });
  });
}

// ================================================================ large

/** Folding table. A matchbox keeps it from wobbling */
export function table(m, c) {
  const top = [0xc8443a, 0x9fd8c4, 0xd9a35a][c], edge = 0xc6ccd4;
  m.use(c === 2 ? 'plank' : 'clay').box(0, 0.523, 0, 1.08, 0.037, 0.68, top, { bevel: 0.012 });
  m.use('metal').box(0, 0.514, 0, 1.095, 0.026, 0.695, edge, { bevel: m.detail ? 0 : 0.01 });
  for (const s of [-1, 1]) {
    m.rod([s * 0.47, 0.012, -0.29], [s * 0.36, 0.515, 0.27], 0.0155, 0x9aa2ad, { sides: 6 }).rod([s * 0.47, 0.012, 0.29], [s * 0.36, 0.515, -0.27], 0.0155, 0x9aa2ad, { sides: 6 });
    m.fine(() => { latheX(m, s * 0.418 - 0.022, 0.264, 0, [[0, 0.02], [0.044, 0.02]], 0x6d7480, { sides: 7 }); m.use('plastic'); for (const z of [-1, 1]) m.rod([s * 0.475, 0.014, z * 0.3], [s * 0.465, 0.05, z * 0.262], 0.021, C.black, { sides: 6 }); m.use('metal'); });
  }
  m.rod([-0.468, 0.03, -0.275], [0.468, 0.03, -0.275], 0.011, 0x9aa2ad, { sides: 5 }).rod([-0.468, 0.03, 0.275], [0.468, 0.03, 0.275], 0.011, 0x9aa2ad, { sides: 5 });
  m.fine(() => {
    m.use('paint');
    for (const [x, z, r] of [[0.31, 0.12, 0.05], [-0.2, -0.16, 0.044]]) m.at(x, 0.5608, z, { pitch: 90 }, () => { dot(m, 0, 0, 0, r, shade(top, -0.18), { sides: 12 }); dot(m, 0, 0, -0.0006, r * 0.82, top, { sides: 12 }); });
    m.box(0, 0.498, -0.3485, 0.3, 0.024, 0.004, 0x3a3440, { bevel: 0 });
    m.use('paper').box(-0.47, 0, -0.3, 0.07, 0.02, 0.045, 0xe2483d, { yaw: 14, bevel: 0 });
    m.use('cloth').at(0.4, 0.5615, -0.17, 24, () => { m.box(0, 0, 0, 0.13, 0.012, 0.13, 0xf3efe6, { bevel: 0 }); flat(m, 0, 0.0128, 0.03, 0.13, 0.016, 0x2f6fb5); });
    if (c !== 2) for (let k = 0; k < 9; k++) flat(m, m.rand(-0.45, 0.45), 0.5604, m.rand(-0.28, 0.28), 0.018, 0.018, shade(top, k % 2 ? 0.25 : -0.12), k * 25);
  });
}

/** Slat bench on cast iron legs. One slat is newer than the others */
export function bench(m, c) {
  const wood = [0xb5793f, 0xc4473a, 0x3b8f8a][c], iron = 0x33303c;
  for (let k = 0; k < 4; k++) m.use('plank').box(0, 0.442, -0.153 + k * 0.102, 1.3 - (k % 2) * 0.012, 0.038, 0.09, k === 2 ? [0xe0b06a, 0xe58a72, 0x86c9bd][c] : m.vary(wood, 0.1), { bevel: 0.011 });
  for (const s of [-1, 1]) {
    const x = s * 0.48;
    m.use('metal').box(x, 0.404, 0, 0.05, 0.04, 0.4, iron, { bevel: 0.01 }).line(arc(0, 0.16, 0, 0.19, 205, 335, 5, 'zy', -1.2).map(([, y, z]) => [x, y, z]), 0.015, iron, { sides: 5 });
    for (const z of [-1, 1]) m.line([[x, 0.41, z * 0.15], [x, 0.24, z * 0.115], [x, 0.04, z * 0.18]], 0.0195, iron, { r1: 0.02, sides: 6 }).box(x, 0, z * 0.18, 0.06, 0.04, 0.05, iron, { bevel: 0.008 });
    m.fine(() => { for (let k = 0; k < 4; k++) m.at(x, 0.481, -0.153 + k * 0.102, { pitch: 90 }, () => dot(m, 0, 0, 0, 0.011, 0xb9c0ca, { sides: 6 })); ring(m, x, 0.3, 0, 0.05, 0.0085, iron, { n: 9, plane: 'zy', sides: 4 }); });
  }
  m.fine(() => {
    m.use('metal').rod([-0.48, 0.3, 0], [0.48, 0.3, 0], 0.0115, iron, { sides: 5 });
    m.use('paper').at(0.27, 0.4812, -0.05, 12, () => { m.box(0, 0, 0, 0.24, 0.007, 0.17, 0xe8e2d2, { bevel: 0 }); for (let k = 0; k < 5; k++) flat(m, 0.055, 0.0076, -0.055 + k * 0.024, 0.09, 0.009, 0x9a948c); flat(m, -0.06, 0.0076, 0.0, 0.085, 0.11, 0x6d6a72); });
    m.use('paint').box(-0.4, 0.4805, 0.0, 0.03, 0.002, 0.012, 0x6a3a22, { bevel: 0 });
  });
}

/** Metal locker with two doors. The upper one never closes completely */
export function locker(m, c) {
  const main = [0x3f8a8c, 0xc46a3a, 0x6d6f9a][c], dark = shade(main, -0.32), light = shade(main, 0.14);
  m.use('metal').box(0, 0.05, 0.012, 0.61, 1.49, 0.47, main, { bevel: 0.016 }).box(0, 0, 0.012, 0.56, 0.06, 0.42, C.iron, { bevel: 0 });
  m.use('plain').box(0, 0.09, -0.218, 0.55, 1.41, 0.014, 0x1d1a22, { bevel: 0 });
  const door = (y, h, open, n) => m.at(0.272, y, -0.226, { yaw: open }, () => {
    m.use('metal').box(-0.272, 0, 0, 0.538, h, 0.022, light, { bevel: 0.007 });
    m.fine(() => {
      for (let k = 0; k < 4; k++) { m.use('plain'); card(m, -0.272, h - 0.09 - k * 0.032, -0.0116, 0.3, 0.013, dark); m.use('metal').box(-0.272, h - 0.077 - k * 0.032, -0.014, 0.31, 0.006, 0.009, shade(light, 0.2), { bevel: 0 }); }
      m.use('metal').box(-0.485, h * 0.46, -0.02, 0.026, 0.1, 0.02, 0xc6ccd4, { bevel: 0.005 }); m.use('plain'); dot(m, -0.485, h * 0.46 - 0.03, -0.0118, 0.011, C.black, { sides: 7 });
      m.use('paint'); card(m, -0.272, h - 0.27, -0.0122, 0.09, 0.06, 0xf6f0e2); letters(m, n, -0.272, h - 0.261, -0.0136, 0x2b2730, { size: 0.042, bar: 0.004, sides: 3 });
    });
  });
  door(0.8, 0.7, -6, '17');
  door(0.09, 0.69, 0, '18');
  m.fine(() => {
    m.use('paper'); m.at(-0.09, 0.27, -0.2395, { roll: -8 }, () => { card(m, 0, 0, 0, 0.17, 0.21, [0xf0b23a, 0x2f8f94, 0xe2483d][c]); pixels(m, ART.cat, 0, 0.055, -0.0012, 0.0165, { a: 0x2b2430, b: 0xfff0c0, c: 0xff6f91, C: 0xff6f91 }); card(m, 0, 0.02, -0.0012, 0.12, 0.014, 0x2b2430); });
    m.at(0.15, 0.2, -0.2395, { roll: 12 }, () => dot(m, 0, 0, 0, 0.035, 0xff6f91, { sides: 10 }));
    m.use('metal'); for (const [x, y, s] of [[-0.2, 0.62, 0.06], [0.22, 0.11, 0.05]]) card(m, x, y, -0.2385, s, s * 0.7, mix(main, 0x8a4a2c, 0.5));
    m.use('cloth').sheet(2, 3, (u, v) => [-0.262 - u * 0.018, 0.83 - v * 0.13, -0.25 - u * 0.045 - 0.01 * Math.sin(v * 5)], 0xf3efe6);
    m.use('metal').box(0.08, 1.535, 0.05, 0.3, 0.02, 0.2, light, { bevel: 0.004 });
  });
}

/** Fish cooler: insulated box, lid with a crack mended by tape */
export function cooler(m, c) {
  const main = [0x3a8fc0, 0xd64a3c, 0x3fa58c][c], lid = 0xf4f0e6, dark = shade(main, -0.25);
  m.use('plastic').box(0, 0.02, 0, 1.06, 0.45, 0.51, main, { bevel: 0.035 }).box(0, 0.455, 0, 1.1, 0.145, 0.56, lid, { bevel: 0.035, top: 0xfffaf0 });
  m.use('plain').box(0, 0.445, 0, 1.055, 0.02, 0.515, 0x2b2730, { bevel: 0 });
  for (const s of [-1, 1]) {
    m.use('plastic').box(s * 0.3, 0.37, -0.262, 0.085, 0.16, 0.03, 0x2b2e3a, { bevel: 0.009 }); m.use('metal').fine(() => m.box(s * 0.3, 0.4, -0.281, 0.05, 0.05, 0.012, 0xc6ccd4, { bevel: 0 }));
    m.use('plastic').line([[s * 0.525, 0.34, -0.11], [s * 0.548, 0.3, -0.1], [s * 0.548, 0.3, 0.1], [s * 0.525, 0.34, 0.11]], 0.0145, 0x2b2e3a, { sides: 5 });
    m.use('plain'); for (const z of [-1, 1]) m.box(s * 0.46, 0, z * 0.2, 0.09, 0.03, 0.07, 0x2b2730, { bevel: 0 });
  }
  m.fine(() => {
    m.use('paint').box(0, 0.075, -0.2565, 0.96, 0.03, 0.006, lid, { bevel: 0 }); dot(m, 0, 0.255, -0.2562, 0.135, lid, { sides: 18 }); fish(m, 0.005, 0.255, -0.2578, 0.21, dark, lid);
    m.use('plastic'); lathe(m, -0.44, 0.1, -0.255, [[0, 0.03], [0.022, 0.028]], 0xe9a72e, { sides: 8 });
    m.box(0, 0.6, 0.0, 0.78, 0.012, 0.32, 0xe4ded0, { bevel: 0.004 });
    m.use('paper').at(0.36, 0.6035, -0.14, 18, () => { flat(m, 0, 0, 0, 0.2, 0.05, 0xc9c2b2); flat(m, 0.02, 0.0012, 0.03, 0.05, 0.13, 0xd6cfbf); });
    m.use('paper').at(-0.36, 0.2, -0.2566, { roll: 6 }, () => { card(m, 0, 0, 0, 0.15, 0.1, 0xffd76a); letters(m, 'COLD', 0, 0.03, -0.0014, 0xb5332a, { size: 0.036, bar: 0.0036, sides: 3 }); });
  });
}

/** Shelf full of bottles and jars */
export function shelf(m, c) {
  const wood = [0x8a5632, 0x4e3a44, 0xc09058][c], glass = [[0x2f7a55, 0x8a4a22, 0x3f8fb0, 0xc9a040], [0xc23b4a, 0x3a7ab0, 0x7a4fa0, 0xe0a030], [0x2f8f94, 0xe07a4a, 0x6fae4a, 0xb04a7a]][c];
  m.use('post'); for (const s of [-1, 1]) for (const z of [-1, 1]) m.box(s * 0.445, 0, z * 0.165, 0.05, 1.36, 0.05, wood, { bevel: 0.01 });
  m.use('plank').box(0, 0.05, 0.182, 0.86, 1.3, 0.014, shade(wood, -0.35), { bevel: 0 });
  for (const y of [0.08, 0.5, 0.92]) m.box(0, y, 0, 0.9, 0.035, 0.36, m.vary(wood, 0.08), { bevel: 0.008 });
  m.box(0, 1.355, 0, 0.95, 0.04, 0.4, shade(wood, 0.1), { bevel: 0.012 });
  m.fine(() => { for (const y of [0.19, 0.61, 1.03]) m.use('metal').rod([-0.44, y, -0.168], [0.44, y, -0.168], 0.0075, 0xb08a4a, { sides: 4, ends: false }); });
  // Three rows: tall bottles, jars and tins, small bottles. Every row has its gap
  [[0.115, [0.3, 0.33, 0.28, 0, 0.33, 0.3, 0.32]], [0.955, [0.27, 0.3, 0.3, 0.25, 0, 0.3, 0.28]]].forEach(([y, row], j) => row.forEach((h, k) => h && (m.detail && k % 2 ? 0 : bottle(m, -0.36 + k * 0.12, y, (k % 2) * 0.09 - 0.05, h, glass[(k + j) % 4], { r: 0.046, sides: 6, plain: true, label: k % 3 ? 0xf3e7cf : 0xffcf5a }))));
  for (let k = 0; k < 5; k++) {
    const x = -0.33 + k * 0.165, h = [0.2, 0.17, 0.22, 0.15, 0.2][k], col = [0xd9b268, 0xb5432f, 0x6a8f4a, 0xe9d7a4, 0x8a4a22][(k + c) % 5];
    turned(m.use('glass'), x, 0.535, -0.02, [[0, 0.058], [h * 0.75, 0.06], [h * 0.82, 0.048], [h * 0.82, 0.056, 0xb9c0ca], [h, 0.056, 0xb9c0ca]], col, { sides: 8, lid: 0xc6ccd4 });
    m.fine(() => { m.use('paper'); card(m, x, 0.535 + h * 0.2, -0.081, 0.062, h * 0.34, 0xf6ecd8); });
  }
  m.fine(() => m.use('paper').at(0.3, 0.93, -0.183, { roll: -7 }, () => { card(m, 0, -0.055, 0, 0.12, 0.07, 0xffe28a); letters(m, '9', 0, -0.042, -0.0012, 0xb5332a, { size: 0.045, bar: 0.004, sides: 3 }); }));
}

/** Washing machine with somebody's red sock in the drum */
export function washer(m, c) {
  const main = [0xf4f1ea, 0x9fd8cc, 0xf3b7c0][c], panel = [0x3a6ea5, 0xf6f0e2, 0x7a3a5c][c], dark = shade(main, -0.3);
  m.use('clay').box(0, 0.03, 0.01, 0.69, 0.85, 0.6, main, { bevel: 0.03 }).box(0, 0.868, 0.01, 0.7, 0.032, 0.62, shade(main, 0.1), { bevel: 0.011 });
  m.use('plain'); for (const sx of [-1, 1]) m.box(sx * 0.27, 0, 0.01, 0.08, 0.034, 0.5, 0x2b2730, { bevel: 0 });
  m.use('plastic').box(0, 0.715, -0.294, 0.64, 0.12, 0.018, panel, { bevel: 0.006 });
  m.at(0, 0.395, -0.29, { pitch: -90 }, () => {
    turned(m.use('metal'), 0, 0, 0, [[0, 0.245], [0.022, 0.243], [0.04, 0.226], [0.04, 0.206], [0.012, 0.19, 0x8b8f99]], 0xd3d9e0, { sides: 22 });
    turned(m.use('glass'), 0, 0, 0, [[0.004, 0.196], [0.022, 0.15], [0.03, 0.06]], 0x2b4152, { sides: 16, lid: 0x3a5a6c });
  });
  m.fine(() => {
    const z = -0.3215; m.use('cloth');
    for (const [x, y, r, col, a] of [[-0.06, 0.34, 0.075, 0xe2483d, 10], [0.055, 0.33, 0.07, 0xf0b23a, 40], [0.0, 0.415, 0.062, 0x4fa6b8, 70], [0.1, 0.4, 0.045, 0xf3efe6, 20]]) m.at(x, y, z + (Math.hypot(x, y - 0.395) > 0.1 ? 0.012 : 0.002), { roll: a }, () => dot(m, 0, 0, 0, r, col, { sides: 7, ry: r * 0.7 }));
    m.use('glass'); for (const [x, y, r] of [[-0.09, 0.47, 0.02], [-0.055, 0.5, 0.013], [0.06, 0.48, 0.016]]) dot(m, x, y, z - 0.002, r, 0xf4fdff, { sides: 7 }); m.at(-0.1, 0.46, -0.3265, { roll: 38 }, () => card(m, 0, -0.05, 0, 0.018, 0.11, 0xbfe6f4));
    m.use('metal').box(-0.232, 0.36, -0.322, 0.03, 0.075, 0.02, 0xc6ccd4, { bevel: 0.006 });
    m.use('plastic'); lathe(m, 0.2, 0.775, -0.302, [[0, 0.042], [0.022, 0.036]], 0xe4e7ea, { sides: 12 }); m.box(0.2, 0.775, -0.327, 0.009, 0.036, 0.006, 0xe2483d, { bevel: 0 });
    m.box(-0.215, 0.742, -0.304, 0.16, 0.068, 0.01, shade(panel, 0.18), { bevel: 0.003 });
    m.use('glow'); card(m, 0.055, 0.758, -0.3036, 0.11, 0.045, 0x1f3d2c); letters(m, '42', 0.055, 0.766, -0.3046, 0x8dffb0, { size: 0.03, bar: 0.003, sides: 3 });
    for (let k = 0; k < 3; k++) card(m, -0.05 - k * 0.028, 0.772, -0.3036, 0.015, 0.015, [0xffc24a, 0x7dffb0, 0xff5a5a][k]);
    m.use('metal').box(0.24, 0.09, -0.292, 0.14, 0.1, 0.004, dark, { bevel: 0 }); m.use('paper').at(-0.27, 0.12, -0.292, { roll: -10 }, () => { dot(m, 0, 0, 0, 0.038, [0xff7a3c, 0xe2483d, 0x3a6ea5][c], { sides: 10 }); paw(m, 0, 0, -0.0012, 0.048, 0xfff4e4, 6); });
  });
}

/** Bale of pressed cardboard with three straps */
export function bale(m, c) {
  const tones = [[0xc9955a, 0xb98046, 0xd9ab70, 0xa87038], [0xc9955a, 0x5a8fb0, 0xe6dcc6, 0xb98046], [0xc9955a, 0xd0604a, 0xe9c36a, 0xb98046]][c];
  let y = 0;
  const layers = m.detail ? 4 : 10;
  for (let k = 0; k < layers; k++) {
    const h = 0.65 / layers, w = 0.985 - m.random() * 0.055, d = 0.685 - m.random() * 0.05;
    m.use('paper').box(m.rand(-0.008, 0.008), y, m.rand(-0.008, 0.008), w, h - 0.004, d, m.vary(tones[k % 4], 0.08), { bevel: k % 3 === 0 ? 0.01 : 0, yaw: m.rand(-0.8, 0.8) });
    m.fine(() => { if (k % 2) for (const z of [-1, 1]) m.at(m.rand(-0.35, 0.3), y + h * 0.3, z * 0.34, { yaw: z > 0 ? 180 : 0, roll: m.rand(-14, 14), pitch: 10 }, () => m.box(0, 0, 0, m.rand(0.12, 0.26), 0.05, 0.012, m.vary(tones[(k + 1) % 4], 0.12), { bevel: 0 })); });
    y += h;
  }
  m.use('plastic'); for (const x of [-0.31, 0.02, 0.33]) m.box(x, 0, 0, 0.028, 0.654, 0.704, 0x2b2730, { bevel: 0 });
  m.fine(() => {
    m.use('metal'); for (const x of [-0.31, 0.02, 0.33]) m.box(x, 0.3, -0.355, 0.044, 0.05, 0.01, 0xc6ccd4, { bevel: 0 });
    m.use('paint').at(-0.145, 0.33, -0.3465, { roll: 5 }, () => { card(m, 0, -0.1, 0, 0.23, 0.2, shade(tones[0], 0.18)); paw(m, 0.05, 0.02, -0.0015, 0.09, 0x7a2d20, 7); for (let k = 0; k < 3; k++) card(m, -0.055, -0.055 + k * 0.035, -0.0015, 0.07, 0.012, 0x7a2d20); });
    m.at(0.19, 0.42, -0.3465, { roll: -12 }, () => { flatFront(m, [[-0.05, -0.05], [0, 0.05], [0.05, -0.05]], 0, 0x7a2d20); card(m, 0, -0.03, -0.0014, 0.012, 0.045, shade(tones[0], 0.3)); });
    m.use('paper').box(0.1, 0.645, 0.05, 0.4, 0.012, 0.26, shade(tones[2], 0.12), { yaw: 16, bevel: 0 }).box(-0.27, 0.645, -0.1, 0.24, 0.02, 0.2, tones[1], { yaw: -22, roll: 3, bevel: 0 });
  });
}

// ================================================================ huge

/** Vending machine full of cold drinks. One can got stuck */
export function machine(m, c) {
  const main = [0xd2382f, 0x2f8fa0, 0xf0b02c][c], cream = 0xfff0d2, dark = shade(main, -0.35), cans = [0xe2483d, 0x3fa7d6, 0xf2b233, 0x57b45c, 0xf3efe6, 0x8a5fc0, 0xff7ab0, 0x2c2833];
  m.use('metal').box(0, 0.06, 0.02, 0.94, 1.73, 0.74, main, { bevel: 0.03 }).box(0, 0, 0.03, 0.86, 0.07, 0.66, C.iron, { bevel: 0 });
  m.use('plastic').box(0, 1.45, -0.366, 0.88, 0.29, 0.03, cream, { bevel: 0.01 });
  m.use('glow'); card(m, 0, 1.472, -0.3825, 0.82, 0.245, shade(main, 0.32), shade(main, 0.6));
  m.fine(() => { letters(m, 'MEOW', 0.115, 1.535, -0.3885, 0xffffff, { size: 0.13, bar: 0.0125, sides: 4 }); paw(m, -0.29, 1.595, -0.3842, 0.17, 0xffffff, 9); });
  // Window with three lit rows
  m.use('plain').box(0.055, 0.64, -0.362, 0.75, 0.77, 0.02, 0x201d28, { bevel: 0 });
  for (let j = 0; j < 3; j++) {
    const y = 0.68 + j * 0.245;
    m.use('glow'); card(m, 0.055, y - 0.012, -0.3735, 0.7, 0.21, 0xfff1cc, 0xffffff);
    m.use('metal').box(0.055, y - 0.022, -0.392, 0.72, 0.016, 0.044, 0xc6ccd4, { bevel: 0 });
    for (let k = 0; k < (m.detail ? 4 : 7); k++) {
      const n = m.detail ? 4 : 7, x = 0.355 - (k * 0.6) / (n - 1), tall = (j + 1) % 3 === 0 ? 0.155 : 0.125, col = cans[(k * 3 + j * 2 + c) % 8];
      if (!m.detail && j === 1 && k === 4) { m.use('metal').at(x, y + 0.03, -0.392, { roll: 38 }, () => turned(m, 0, 0, 0, [[0, 0.03], [0.1, 0.03]], col, { sides: 7, lid: 0xc6ccd4 })); continue; }
      turned(m.use('metal'), x, y - 0.006, -0.39, [[0, 0.029], [tall * 0.84, 0.0315], [tall, 0.023]], col, { sides: m.detail ? 5 : 8, lid: 0xc6ccd4 });
      m.fine(() => { m.use('paint'); card(m, x, y + tall * 0.24, -0.4225, 0.034, tall * 0.26, mix(col, 0xffffff, 0.75)); m.use('glow'); card(m, x, y - 0.0205, -0.4145, 0.04, 0.012, k === 5 && j === 0 ? 0xff5a5a : 0x7dffb0); });
    }
  }
  m.fine(() => {
    m.use('plastic').box(-0.385, 0.64, -0.36, 0.1, 0.77, 0.03, shade(main, 0.12), { bevel: 0.008 });
    m.use('glow'); card(m, -0.385, 1.29, -0.3762, 0.07, 0.075, 0x14382c); letters(m, '120', -0.385, 1.31, -0.3776, 0x8dffb0, { size: 0.032, bar: 0.003, sides: 3 });
    m.use('metal').box(-0.385, 1.13, -0.378, 0.05, 0.1, 0.012, 0xc6ccd4, { bevel: 0 }); m.use('plain'); card(m, -0.385, 1.165, -0.3845, 0.007, 0.045, C.black);
    m.use('metal'); lathe(m, -0.385, 1.045, -0.375, [[0, 0.024], [0.016, 0.02]], 0xc6ccd4, { sides: 9 }); m.use('paper').at(-0.385, 0.76, -0.3762, { roll: -5 }, () => { card(m, 0, 0, 0, 0.075, 0.2, 0xfff6dc); pixels(m, ART.fish, 0, 0.13, -0.0012, 0.0065, { a: 0x3a8fc0, b: 0x1c1820 }); for (let k = 0; k < 4; k++) card(m, 0, 0.02 + k * 0.024, -0.0012, 0.05, 0.009, 0x8a8490); });
  });
  m.use('plastic').box(0, 0.3, -0.36, 0.86, 0.3, 0.028, shade(main, 0.06), { bevel: 0.01 }); m.use('plain').box(0, 0.345, -0.37, 0.6, 0.15, 0.022, 0x17141c, { bevel: 0 });
  m.fine(() => {
    m.use('glass').box(0, 0.4, -0.388, 0.57, 0.105, 0.01, 0x5a6472, { pitch: 14, bevel: 0 }); m.use('paint'); card(m, 0, 0.53, -0.3752, 0.3, 0.03, cream); for (let k = 0; k < 8; k++) flatFront(m, [[0.38 - k * 0.1, 0.11], [0.32 - k * 0.1, 0.11], [0.35 - k * 0.1, 0.22], [0.41 - k * 0.1, 0.22]], -0.3515, k % 2 ? cream : dark);
    for (const s of [-1, 1]) m.at(s * 0.4712, 0.95, 0.02, s * -90, () => { m.use('paint'); dot(m, 0, 0.25, 0, 0.21, cream, { sides: 18 }); pixels(m, ART.cat, 0, 0.115, -0.0015, 0.034, { a: main, b: 0x2b2730, c: 0xff6f91, C: 0xff6f91 }); card(m, 0, -0.35, 0, 0.6, 0.05, cream); card(m, 0, -0.43, 0, 0.6, 0.025, cream); });
    m.use('metal').at(0, 0, 0, 180, () => { for (let k = 0; k < 7; k++) m.box(0, 0.3 + k * 0.05, -0.392, 0.6, 0.02, 0.012, dark, { bevel: 0, pitch: 20 }); });
    m.use('paper').at(0.3, 0.07, -0.3752, { roll: 7 }, () => 0);
  });
  m.use('metal').box(0, 1.79, 0.02, 0.88, 0.025, 0.66, dark, { bevel: 0 });
}

/** Noodle cart: striped awning, hanging lanterns, soup pot, stove. One wheel has a new spoke */
export function cart(m, c) {
  const body = [0xb5432f, 0x2f7f7c, 0x7a4a8a][c], roof = [[0xd2382f, 0xfff0d2], [0x2f8f94, 0xfff0d2], [0xe9a72e, 0xfff0d2]][c], wood = 0xb5793f, dark = 0x5a3626;
  // Wheels stand at the ends
  for (const s of [-1, 1]) {
    m.use('post'); ring(m, s * 0.56, 0.23, -0.34, 0.205, 0.022, dark, { n: 15, sides: 4 }); ring(m, s * 0.56, 0.23, 0.34, 0.205, 0.022, dark, { n: 12, sides: 3 });
    m.fine(() => { for (let k = 0; k < 4; k++) { const a = (k / 4) * 3.1416 + 0.3; m.rod([s * 0.56 - Math.cos(a) * 0.2, 0.23 - Math.sin(a) * 0.2, -0.34], [s * 0.56 + Math.cos(a) * 0.2, 0.23 + Math.sin(a) * 0.2, -0.34], 0.0115, s > 0 && k === 1 ? 0xe9c98a : wood, { sides: 4, ends: false }); } m.use('metal'); lathe(m, s * 0.56, 0.23, -0.33, [[0, 0.045], [0.035, 0.036]], 0xb08a4a, { sides: 9 }); });
  }
  m.use('metal').rod([-0.56, 0.23, 0], [0.56, 0.23, 0], 0.018, C.iron, { sides: 5 });
  m.use('plank').box(0, 0.24, 0, 1.5, 0.4, 0.62, body, { bevel: m.detail ? 0 : 0.02 });
  m.fine(() => {
    for (const z of [-1, 1]) m.at(0, 0, 0, z > 0 ? 180 : 0, () => { for (let k = 0; k < 5; k++) m.use('plank').box(-0.6 + k * 0.3, 0.29, -0.318, 0.27, 0.3, 0.016, m.vary(shade(body, 0.1), 0.08), { bevel: 0 }); });
    m.use('paint'); dot(m, 0, 0.44, -0.3275, 0.12, 0xfff0d2, { sides: 16 }); pixels(m, ART.bowl, 0, 0.365, -0.329, 0.0185, { a: roof[0], b: 0xf2b233, c: 0x8a5a34 });
    letters(m, 'NOODLES', 0.455, 0.41, -0.3285, 0xfff0d2, { size: 0.062, bar: 0.0045, sides: 3 }); letters(m, ['ra', 'dash', 'me', 'n'], -0.45, 0.4, -0.3285, 0xfff0d2, { size: 0.085, bar: 0.0052, sides: 3 });
  });
  m.use('plank').box(0, 0.64, -0.02, 1.66, 0.045, 0.86, wood, { bevel: 0.012, top: shade(wood, 0.16) });
  m.use('post'); for (const sx of [-1, 1]) for (const z of [-0.3, 0.32]) m.box(sx * 0.76, 0.68, z, 0.045, 0.68, 0.045, dark, { bevel: 0.008 });
  // Roof
  const w = 1.7, half = 0.47;
  for (const s of [-1, 1]) m.at(0, 0, 0, s > 0 ? 180 : 0, () => { const n = m.detail ? 5 : 11, step = w / n; m.use('cloth'); for (let i = 0; i < n; i++) { const x = -w / 2 + i * step, col = roof[i % 2]; m.sheet(1, 2, (u, v) => [x + step * u, 1.535 - v * v * 0.05 - v * 0.13, -v * half], col, { both: false }).sheet(1, 2, (u, v) => [x + step * (1 - u), 1.525 - v * v * 0.05 - v * 0.13, -v * half], shade(col, -0.35), { both: false }).sheet(2, 1, (u, v) => [x + step * u, 1.355 - v * (0.05 + 0.04 * Math.sin(Math.PI * u)), -half - 0.004], shade(col, -0.05)); } });
  m.use('post').rod([-0.84, 1.53, 0], [0.84, 1.53, 0], 0.017, dark, { sides: 6 });
  for (const s of [-1, 1]) m.use('plank').rod([s * 0.76, 1.35, -0.3], [s * 0.76, 1.35, 0.32], 0.014, dark, { sides: 4 }).rod([s * 0.76, 1.35, 0], [s * 0.76, 1.52, 0], 0.014, dark, { sides: 4 });
  // Kitchen
  turned(m.use('metal'), 0.38, 0.685, 0.02, [[0, 0.135], [0.02, 0.15], [0.17, 0.152], [0.178, 0.164], [0.19, 0.164], [0.19, 0.146]], 0xaab2bd, { sides: 14, lid: 0xd9913a });
  m.fine(() => {
    for (const s of [-1, 1]) m.use('metal').line([[0.38 + s * 0.15, 0.8, 0.02], [0.38 + s * 0.19, 0.81, 0.02], [0.38 + s * 0.15, 0.84, 0.02]], 0.0095, C.iron, { sides: 4 });
    m.rod([0.41, 0.87, 0.04], [0.53, 1.07, 0.1], 0.007, 0xc6ccd4, { sides: 4 }); m.use('cloth').line(arc(0.36, 0.876, 0, 0.07, 10, 260, 5, 'xz'), 0.0085, 0xf7d98a, { sides: 3 });
    m.use('glow').box(0.38, 0.6865, -0.13, 0.12, 0.018, 0.03, 0xff8a3a, { bevel: 0 });
    for (let k = 0; k < 4; k++) turned(m.use('clay'), -0.42, 0.685 + k * 0.04, 0.16, [[0, 0.05], [0.05, 0.095]], k % 2 ? 0xf3efe6 : roof[0], { sides: 9, lid: k === 3 ? shade(roof[0], -0.4) : undefined });
    turned(m.use('clay'), -0.12, 0.685, -0.24, [[0, 0.055], [0.05, 0.1], [0.07, 0.112], [0.058, 0.1]], 0x2f6fb5, { sides: 12, lid: 0xc9772a }); m.use('plank').rod([-0.24, 0.76, -0.27], [0.02, 0.76, -0.2], 0.005, 0xe8b06a, { sides: 4 }).rod([-0.24, 0.76, -0.25], [0.02, 0.76, -0.18], 0.005, 0xe8b06a, { sides: 4 });
    bottle(m, 0.68, 0.685, -0.08, 0.2, 0x8a3a22, { sides: 7, label: 0xf6ecd8 }); bottle(m, 0.69, 0.685, 0.06, 0.17, 0x2f6b4a, { sides: 7, label: 0xffd76a });
    turned(m.use('straw'), -0.66, 0.685, -0.14, [[0, 0.07], [0.09, 0.08]], 0xd8a95c, { sides: 10, lid: 0xa8753f, vary: 0.12 }); for (let k = 0; k < 6; k++) m.use('plank').rod([-0.66 + Math.cos(k * 2) * 0.03, 0.73, -0.14 + Math.sin(k * 2) * 0.03], [-0.66 + Math.cos(k * 2) * 0.065, 0.9, -0.14 + Math.sin(k * 2) * 0.065], 0.0045, 0xe8b06a, { sides: 3 });
    m.use('cloth'); for (let k = 0; k < 3; k++) m.sheet(2, 2, (u, v) => [0.2 - k * 0.22 + 0.105 - u * 0.21, 1.335 - v * 0.19 - 0.0 * u, -0.312 - 0.014 * Math.sin(u * 6 + k)], shade(body, -0.05));
    m.use('paint'); ['ra', 'me', 'n'].forEach((n, k) => letters(m, [n], 0.2 - k * 0.22, 1.185, -0.336, 0xfff0d2, { size: 0.1, bar: 0.006, sides: 3 }));
    m.use('plank').box(0, 1.06, 0.24, 1.46, 0.025, 0.16, wood, { bevel: 0 }); for (let k = 0; k < 5; k++) turned(m.use('clay'), 0.55 - k * 0.24, 1.085, 0.24, [[0, 0.03], [0.045, 0.055]], [0xf3efe6, 0xb5432f, 0x2f6fb5][k % 3], { sides: 8, lid: 0x3a2a2a });
  });
  for (const s of [-1, 1]) { m.use('metal').rod([s * 0.62, 1.38, -0.36], [s * 0.62, 1.3, -0.36], 0.004, C.iron, { sides: 3 }); paperLantern(m, s * 0.62, 1.03, -0.36, 0.085, 0.27, s > 0 ? 0xff5a2a : 0xffb12f, { ribs: 3, sides: 9 }); }
}

/** Arcade cabinet "Pixel Paw". High score: NYA */
export function cabinet(m, c) {
  const main = [0x5b3a9a, 0x1f7fae, 0xe08a22][c], neon = [0xff4f9b, 0x4fe3ff, 0xfff06a][c], dark = 0x1c1826, second = [0x4fe3ff, 0xffd23f, 0xff4f8b][c];
  // Side panels in the classic profile, [z, y]
  const side = [[-0.42, 0], [-0.42, 0.62], [-0.45, 0.72], [-0.22, 0.86], [-0.12, 1.28], [-0.36, 1.4], [-0.38, 1.62], [0.3, 1.64], [0.42, 1.52], [0.42, 0]];
  for (const s of [-1, 1]) {
    const x0 = s * 0.355, x1 = s * 0.395, n = side.length;
    m.use('plank');
    const face = (x, out) => { const idx = [[0, 1, 9], [1, 3, 9], [1, 2, 3], [3, 4, 9], [4, 8, 9], [4, 7, 8], [4, 5, 7], [5, 6, 7]]; for (const [a, b, d] of idx) { const p = [a, b, d].map((k) => [x, side[k][1], side[k][0]]); (s > 0) === out ? m.tri(p[0], p[1], p[2], main) : m.tri(p[2], p[1], p[0], main); } };
    face(x1, true);
    face(x0, false);
    m.use('plastic');
    for (let k = 0; k < n; k++) { const [az, ay] = side[k], [bz, by] = side[(k + 1) % n], a = Math.max(x0, x1), b = Math.min(x0, x1); m.quad([a, ay, az], [b, ay, az], [b, by, bz], [a, by, bz], neon); }
  }
  const z = (k) => side[k][0], y = (k) => side[k][1], slab = (a, b, col, inset = 0.012) => m.quad([0.356, a[1], a[0] + inset], [-0.356, a[1], a[0] + inset], [-0.356, b[1], b[0] + inset], [0.356, b[1], b[0] + inset], col);
  m.use('paint'); slab([z(0), 0.05], [z(1), 0.62], dark); slab(side[1], side[2], shade(main, 0.15)); slab(side[2], side[3], 0x2a2436); slab(side[3], side[4], 0x14121c); slab(side[4], side[5], dark); m.use('glow'); slab([-0.362, 1.415], [-0.377, 1.605], shade(neon, -0.12), 0.0);
  m.use('plank').quad([0.4, 1.62, -0.38], [-0.4, 1.62, -0.38], [-0.4, 1.64, 0.3], [0.4, 1.64, 0.3], shade(main, 0.1)).quad([0.4, 1.64, 0.3], [-0.4, 1.64, 0.3], [-0.4, 1.52, 0.42], [0.4, 1.52, 0.42], main).quad([0.4, 1.52, 0.42], [-0.4, 1.52, 0.42], [-0.4, 0, 0.42], [0.4, 0, 0.42], shade(main, -0.3));
  // Screen
  const lean = (Math.atan2(0.1, 0.42) * 180) / Math.PI;
  m.at(0, 0.885, -0.224, { pitch: lean }, () => {
    m.use('plain').box(0, 0, 0.0, 0.62, 0.385, 0.012, 0x0c0a12, { bevel: 0 });
    m.use('glow'); card(m, 0, 0.022, -0.0075, 0.53, 0.34, [0x24124a, 0x0f2a4a, 0x3a1030][c], [0x3a1a6a, 0x123a5c, 0x541a40][c]);
    if (m.detail) card(m, 0, 0.12, -0.0085, 0.26, 0.12, second);
    m.fine(() => {
      const u = -0.0085;
      if (c === 0) { for (let k = 0; k < 3; k++) pixels(m, ART.invader, 0.16 - k * 0.16, 0.235, u, 0.0105, { a: [0x7dffb0, 0xffd23f, 0xff6f91][k], b: 0x24124a }); pixels(m, ART.cat, -0.02, 0.045, u, 0.0095, { a: 0x4fe3ff, b: 0x24124a, c: 0xff4f9b, C: 0xff4f9b }); for (const [x, yy] of [[-0.02, 0.15], [0.12, 0.19], [-0.17, 0.16]]) card(m, x, yy, u, 0.007, 0.026, 0xffffff); for (const x of [-0.19, 0.17]) card(m, x, 0.1, u, 0.06, 0.02, 0x7dffb0); }
      else if (c === 1) { for (let k = 0; k < 7; k++) { card(m, 0.225 - k * 0.075, 0.045, u, 0.055, 0.012, 0xffd23f); } pixels(m, ART.fish, 0.12, 0.13, u, 0.013, { a: 0xff8a3a, b: 0x0f2a4a }); pixels(m, ART.fish, -0.12, 0.22, u, 0.011, { a: 0x7dffb0, b: 0x0f2a4a }); pixels(m, ART.cat, -0.02, 0.07, u, 0.0095, { a: 0xffffff, b: 0x0f2a4a, c: 0xff4f9b, C: 0xff4f9b }); for (const [x, yy] of [[0.2, 0.28], [0.05, 0.31], [-0.06, 0.16], [-0.21, 0.13]]) card(m, x, yy, u, 0.012, 0.012, 0x4fe3ff); }
      else { for (let k = 0; k < 4; k++) card(m, 0, 0.045 + k * 0.03, u, 0.46 - k * 0.1, 0.008, 0xff8a3a); dot(m, 0.05, 0.25, u, 0.07, 0xffd23f, { sides: 14 }); pixels(m, ART.cat, -0.12, 0.17, u - 0.001, 0.0125, { a: 0xff4f8b, b: 0x3a1030, c: 0xffffff, C: 0xffffff }); pixels(m, ART.heart, 0.19, 0.3, u, 0.008, { a: 0xff5a5a }); pixels(m, ART.heart, 0.12, 0.3, u, 0.008, { a: 0xff5a5a }); }
      m.use('plastic'); for (const s of [-1, 1]) m.box(s * 0.3, 0, -0.006, 0.025, 0.385, 0.02, dark, { bevel: 0 });
    });
  });
  // Controls
  m.at(0, 0.79, -0.335, { pitch: -(90 - (Math.atan2(0.14, 0.23) * 180) / Math.PI) + 90 - 0 }, () => 0);
  const deck = (x, t) => [x, 0.72 + 0.14 * t + 0.004, -0.45 + 0.23 * t + 0.004];
  m.fine(() => {
    const up = { pitch: -31.3 };
    m.at(...deck(0.18, 0.5), up, () => { turned(m.use('plastic'), 0, 0, 0, [[0, 0.036], [0.01, 0.032]], dark, { sides: 9, lid: dark }); m.use('metal').rod([0, 0.005, 0], [0.006, 0.07, 0.004], 0.0065, 0xc6ccd4, { sides: 5 }); m.use('plastic').ball(0.007, 0.082, 0.004, 0.022, 0.022, 0.022, 0xe2483d, { sides: 9, rings: 6 }); });
    for (let k = 0; k < 6; k++) m.at(...deck(-0.02 - (k % 3) * 0.075, k < 3 ? 0.36 : 0.68), up, () => turned(m.use('glow'), 0, 0, 0, [[0, 0.024], [0.014, 0.021]], [0xff5a5a, 0xffd23f, 0x7dffb0, 0x4fe3ff, 0xff7ad0, 0xffffff][k], { sides: 8, lid: [0xff7a7a, 0xffe06a, 0xa6ffc8, 0x8af0ff, 0xff9ade, 0xffffff][k] }));
    m.use('metal').box(0, 0.2, -0.412, 0.34, 0.32, 0.016, 0x4a4652, { bevel: 0.006 }); m.use('glow'); for (const s of [-1, 1]) { card(m, s * 0.075, 0.38, -0.4215, 0.05, 0.075, 0xff7a3c); }
    m.use('plain'); for (const s of [-1, 1]) card(m, s * 0.075, 0.405, -0.423, 0.007, 0.03, dark); card(m, 0, 0.25, -0.4215, 0.12, 0.05, 0x17141c);
    m.use('glow'); letters(m, 'PIXEL PAW', 0.03, 1.472, -0.381, 0xffffff, { size: 0.085, bar: 0.0075, sides: 3 }); paw(m, -0.29, 1.512, -0.379, 0.1, 0xffffff, 7);
    // Side art: a comet with ears
    for (const s of [-1, 1]) m.at(s * 0.3965, 0.62, 0.08, s * -90, () => { m.use('paint'); const at = (list) => list.map(([a, b]) => [a * -s, b]); flatFront(m, at([[-0.3, -0.24], [0.2, 0.16], [0.26, 0.04], [-0.3, -0.4]]), 0, second); flatFront(m, at([[-0.3, -0.42], [0.22, 0.02], [0.26, -0.08], [-0.24, -0.52]]), 0, neon); dot(m, -0.14 * s, 0.1, -0.001, 0.17, 0xfff0d2, { sides: 16 }); pixels(m, ART.cat, -0.14 * s, -0.01, -0.0022, 0.0275, { a: main, b: 0xfff0d2, c: 0xff6f91, C: 0xff6f91 }); });
    m.use('paper').at(-0.27, 0.53, -0.4095, { roll: 9 }, () => { card(m, 0, 0, 0, 0.11, 0.06, 0xffe9a8); letters(m, 'NYA', 0, 0.015, -0.0012, 0x2b2430, { size: 0.03, bar: 0.0028, sides: 3 }); });
    m.use('plain').box(0, 0, 0, 0.7, 0.045, 0.78, 0x14121a, { bevel: 0 });
  });
}
