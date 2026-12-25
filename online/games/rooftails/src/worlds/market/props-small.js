// The 18 tiny and small kinds of the Lantern Market. Origin = middle of the base, front = -z, metres.
// Every builder gets (m, colour 0..2). Each thing has one hand-made flaw: a crooked label, a patch, a bent leaf.
import { ART, C, MeshBuilder, card, dot, flat, flatFront, lathe, mix, paperLantern, paw, pixels, ring, shade, turned } from './shapes.js';

const { arc } = MeshBuilder;

/** Ramen with egg, noodles, seaweed, and chopsticks laid across the rim */
export function bowl(m, c) {
  const main = [0xc63a30, 0x2f6fb5, 0x2c2833][c], band = [C.cream, 0xeaf4ff, C.gold][c], broth = [0xc9772a, 0xe0a040, 0xb4482a][c];
  turned(m.use('clay'), 0, 0, 0, [[0, 0.06], [0.024, 0.066], [0.066, 0.113], [0.066, 0.113, band], [0.08, 0.121, band], [0.08, 0.121], [0.104, 0.13], [0.104, 0.13, band], [0.104, 0.119, band], [0.088, 0.115, shade(main, -0.3)]], main, { sides: 14, lid: broth });
  m.fine(() => {
    m.use('cloth').line(arc(0.03, 0.09, 0.02, 0.05, 20, 210, 4, 'xz'), 0.0075, 0xf7d98a, { sides: 3 }).line(arc(0.02, 0.09, 0.0, 0.07, 40, 200, 4, 'xz'), 0.0075, 0xffe6a0, { sides: 3 });
    m.use('clay').ball(-0.05, 0.092, -0.04, 0.036, 0.021, 0.03, 0xfff6e6, { sides: 7, rings: 3 }).ball(-0.052, 0.104, -0.042, 0.018, 0.012, 0.016, 0xff9a1f, { sides: 5, rings: 3 });
    m.at(0.052, 0.1, -0.045, { pitch: 14, roll: -8 }, () => turned(m, 0, 0, 0, [[0, 0.031], [0.009, 0.031]], 0xfff3ee, { sides: 8, lid: 0xfff3ee }).lathe(0, 0.0095, 0, [[0, 0.016], [0.0015, 0]], 0xff6f91, { sides: 6, open: true }));
    m.use('leaf');
    for (const [x, z] of [[-0.005, -0.078], [0.012, -0.012], [-0.03, 0.03]]) flat(m, x, 0.0955, z, 0.018, 0.012, 0x6fc04a, x * 900);
  });
  m.use('leaf').box(0.03, 0.084, 0.07, 0.062, 0.07, 0.007, 0x1e3a2c, { yaw: 24, pitch: 14, bevel: 0 });
  m.use('plank').rod([-0.142, 0.11, 0.03], [0.142, 0.11, -0.012], 0.006, 0xe8b06a, { r1: 0.004, sides: 4 }).rod([-0.142, 0.11, 0.052], [0.138, 0.11, 0.012], 0.006, 0xe8b06a, { r1: 0.004, sides: 4 });
}

/** Cast iron teapot with knobbly sides, spout to the left, a lid that sits a little askew */
export function teapot(m, c) {
  const main = [0x43505f, 0xb03a30, 0x2f8a7a][c], dark = shade(main, -0.35), trim = [C.gold, 0xf0c98a, 0xf6e3bd][c];
  m.use('metal').at(-0.022, 0, 0, () => {
    m.fine(() => { for (const a of [30, 150, 270]) m.lathe(Math.cos(a / 57.3) * 0.062, 0, Math.sin(a / 57.3) * 0.062, [[0, 0.01], [0.022, 0.016]], dark, { sides: 4, open: true }); });
    turned(m, 0, 0.012, 0, [[0, 0.06], [0.016, 0.086], [0.05, 0.106], [0.082, 0.1], [0.082, 0.1, trim], [0.091, 0.097, trim], [0.091, 0.097], [0.112, 0.074], [0.12, 0.05]], main, { sides: 12, lid: dark });
    m.fine(() => { for (let k = 0; k < 10; k++) { const a = ((k + 0.5) / 10) * 6.283; m.lathe(Math.sin(a) * 0.103, 0.05, Math.cos(a) * 0.103, [[0, 0.009], [0.014, 0.0]], shade(main, 0.2), { sides: 4, open: true }); } });
    m.at(0.004, 0.128, 0, { roll: -5, pitch: 3 }, () => turned(m, 0, 0, 0, [[0, 0.056], [0.009, 0.054], [0.019, 0.02], [0.02, 0.012], [0.02, 0.012, trim], [0.034, 0.017, trim], [0.043, 0, trim]], shade(main, 0.08), { sides: 8 }));
    m.rod([0.085, 0.066, 0], [0.134, 0.104, 0], 0.024, main, { r1: 0.015, sides: 6, ends: false }).rod([0.132, 0.102, 0], [0.157, 0.142, 0], 0.0155, main, { r1: 0.0125, sides: 6, end: C.black });
    m.line(arc(0, 0.128, 0, 0.1, 8, 172, 6, 'xy', 1.24), 0.009, dark, { sides: 4 });
    m.fine(() => m.use('straw').line(arc(0, 0.128, 0, 0.1, 58, 122, 3, 'xy', 1.24), 0.0145, C.pale, { sides: 5 }));
  });
}

/** Courier cap with cat ears, a paw badge and a stubborn crease in the peak */
export function hat(m, c) {
  const main = [0xc63a30, 0x2c8a8f, 0xf2b233][c], second = [C.cream, 0xeaf6ee, 0x2b2f4f][c];
  turned(m.use('cloth'), 0, 0, 0.026, [[0, 0.138], [0.022, 0.144], [0.022, 0.144, second], [0.04, 0.144, second], [0.04, 0.144], [0.09, 0.131], [0.128, 0.094], [0.15, 0.044], [0.156, 0]], main, { sides: 14, vary: 0.06 });
  m.sheet(8, 2, (u, v) => { const a = (u - 0.5) * 2.6, r = 0.136 + v * (0.088 - Math.abs(u - 0.5) * 0.08), crease = Math.exp(-(((u - 0.62) * 12) ** 2)) * 0.012 * v; return [Math.sin(a) * r * 0.98, 0.026 - v * v * 0.022 + crease, 0.026 - Math.cos(a) * r]; }, (u, v) => (v > 0.9 ? shade(second, -0.15) : second));
  for (const s of [-1, 1]) m.at(s * 0.08, 0.104, 0.018, { roll: s * -24 }, () => { m.lathe(0, 0, 0, [[0, 0.04], [0.044, 0.02], [0.068, 0]], main, { sides: 6, squash: 0.6, open: true }); m.fine(() => flatFront(m, [[-0.02, 0.012], [0, 0.052], [0.02, 0.012]], -0.0235, second)); });
  turned(m.use('paint'), 0, 0.151, 0.026, [[0, 0.017], [0.011, 0.012]], second, { sides: 6, lid: second });
  m.at(0, 0.076, 0, { pitch: 12 }, () => { m.use('metal'); lathe(m, 0, 0, -0.103, [[0, 0.04], [0.011, 0.036]], C.gold, { sides: 10 }); m.use('paint').fine(() => paw(m, 0, 0.001, -0.1155, 0.056, [0x7a1d18, 0x174a50, 0x2b2f4f][c], 6)); });
  m.fine(() => m.use('cloth').box(0, 0.028, 0.168, 0.06, 0.02, 0.01, second, { bevel: 0 }));
}

export function lantern(m, c) {
  const color = [C.lantern, C.gold, 0xff5c93][c];
  paperLantern(m, 0, 0, 0, 0.12, 0.29, color, { ribs: 5, sides: 12, cap: 0x2a1d26 });
  m.use('metal').line(arc(0, 0.284, 0, 0.045, 8, 172, 5), 0.0075, 0x8a7260, { sides: 4 });
}

/** Open bento: rice with a plum, rolled egg, a prawn, broccoli. The lid leans against the back */
export function loaf(m, c) {
  const main = [0x9c2a2c, 0x26242c, 0x2f6b57][c], rim = [C.gold, 0xc63a30, 0xe9d7a4][c];
  m.use('clay').box(0, 0, 0, 0.33, 0.068, 0.21, main, { top: rim, bevel: 0.014 });
  if (m.detail) { flat(m, 0.082, 0.071, 0, 0.146, 0.172, 0xfffaf0); flat(m, -0.085, 0.071, 0, 0.138, 0.172, 0xd9a24a); }
  m.fine(() => {
    m.box(0.082, 0.062, 0, 0.146, 0.016, 0.172, 0xfffaf0, { bevel: 0.007 });
    for (const z of [0.044, -0.046]) flat(m, -0.085, 0.0692, z, 0.138, 0.082, 0x2a1a1c);
    m.ball(0.085, 0.08, -0.008, 0.021, 0.016, 0.021, 0xd83a4a, { sides: 7, rings: 4 });
    m.use('plain');
    for (const [x, z] of [[0.035, -0.05], [0.055, 0.045], [0.12, 0.052], [0.13, -0.04], [0.07, -0.062], [0.045, 0.0]]) flat(m, x, 0.079, z, 0.01, 0.006, 0x2a2226, x * 700);
    m.use('cloth');
    for (let k = 0; k < 3; k++) m.box(-0.126 + k * 0.042, 0.068, 0.045, 0.037, 0.03, 0.062, 0xffcf4a, { top: 0xffe28a, bevel: 0, yaw: 5 - k * 4 });
    m.use('clay').line(arc(-0.112, 0.082, -0.05, 0.026, -40, 230, 5, 'xz'), 0.0145, 0xff8a5a, { sides: 5 });
    for (const [x, z] of [[-0.052, -0.06], [-0.03, -0.034], [-0.066, -0.028]]) m.use('leaf').ball(x, 0.082, z, 0.021, 0.02, 0.021, 0x4f9a3c, { sides: 5, rings: 3, jitter: 0.2 });
  });
  m.at(0, 0.081, 0.128, { pitch: -76 }, () => { m.use('clay').box(0, 0, 0.0, 0.31, 0.02, 0.15, shade(main, 0.08), { bevel: 0.007, top: main }); m.use('paint').fine(() => { flat(m, 0.05, 0.0206, 0, 0.026, 0.136, rim); flat(m, -0.05, 0.0206, 0.02, 0.17, 0.012, rim); }); });
}

/** Lucky cat. One paw waves, one ear is chipped */
export function statue(m, c) {
  const body = [0xf7efe2, 0xf0b23a, 0x2d2a35][c], patch = [0xe08a3a, 0xffdf8a, 0xf0b23a][c], ink = [0x3a2430, 0x7a3414, 0xf7efe2][c];
  turned(m.use('clay'), 0, 0, 0.006, [[0, 0.08], [0.02, 0.094], [0.07, 0.099], [0.125, 0.084], [0.16, 0.066]], body, { sides: 10, squash: 0.92 });
  m.ball(0, 0.222, -0.006, 0.096, 0.08, 0.082, body, { sides: 10, rings: 6 });
  for (const s of [-1, 1]) m.at(s * 0.058, 0.274, 0, { roll: s * -16 }, () => { m.use('clay').lathe(0, 0, 0, [[0, 0.04], [s < 0 ? 0.052 : 0.066, s < 0 ? 0.012 : 0]], s < 0 ? patch : body, { sides: 5, squash: 0.55 }); m.use('paint').fine(() => flatFront(m, [[-0.02, 0.01], [0, 0.044], [0.02, 0.01]], -0.0195, 0xe8707a)); });
  m.use('clay').rod([0.078, 0.12, -0.02], [0.092, 0.225, -0.036], 0.026, body, { r1: 0.023, sides: 6, ends: false }).ball(0.09, 0.247, -0.044, 0.031, 0.036, 0.029, body, { sides: 6, rings: 4 });
  for (const s of [-1, 1]) m.ball(s * 0.054, 0.02, -0.078, 0.027, 0.02, 0.026, body, { sides: 5, rings: 3 });
  m.use('cloth').lathe(0, 0.146, 0.0, [[0, 0.076], [0.016, 0.078]], 0xc63a30, { sides: 10, open: true });
  m.fine(() => {
    m.use('metal').ball(0, 0.146, -0.08, 0.017, 0.017, 0.014, C.gold, { sides: 6, rings: 3 });
    m.at(-0.024, 0.086, -0.096, { pitch: 8, roll: 8 }, () => { lathe(m, 0, 0, 0, [[0, 0.037], [0.01, 0.034]], C.gold, { sides: 8 }); m.use('paint'); card(m, 0, -0.018, -0.0115, 0.008, 0.036, 0x8a4a12); });
    m.use('paint');
    for (const s of [-1, 1]) { m.line(arc(s * 0.038, 0.226, -0.0845, 0.013, 20, 160, 2), 0.0036, ink, { sides: 3 }); m.rod([s * 0.05, 0.204, -0.08], [s * 0.09, 0.208, -0.058], 0.0024, ink, { sides: 3, ends: false }); }
    dot(m, 0, 0.212, -0.0895, 0.0085, 0xe8707a, { sides: 5 });
  });
}

/** Comics, never quite straight */
export function books(m, c) {
  const covers = [[0xe2483d, 0xffc23a, 0x2f8fb8, 0xf3efe6, 0x7a4fb0, 0xef7d2f], [0x2f8fb8, 0x3aa87a, 0xf3efe6, 0xf0b23a, 0x274a8a, 0xe86f9a], [0xe86f9a, 0x7a4fb0, 0xffd76a, 0x2c2833, 0x3fb8b0, 0xe2483d]][c];
  let y = 0;
  [[0.285, 0.21, 0.04], [0.27, 0.22, 0.03], [0.28, 0.2, 0.044], [0.25, 0.205, 0.026], [0.262, 0.19, 0.036], [0.24, 0.18, 0.034]].forEach(([w, d, h], i) => {
    const yaw = [2, -5, 4, -9, 6, -14][i], x = [0, 0.006, -0.008, 0.01, -0.004, 0.004][i], col = covers[i];
    m.at(x, y, 0, yaw, () => {
      m.use('paper').box(0, 0.004, 0.003, w - 0.014, h - 0.008, d - 0.012, 0xf0e2c0, { bevel: 0 });
      m.use('paint').box(0, h - 0.005, 0, w, 0.005, d, col, { bevel: 0 });
      m.fine(() => m.box(0, 0, 0, w, 0.004, d, col, { bevel: 0 }));
      m.box(0, 0, -d / 2 + 0.004, w, h, 0.008, shade(col, -0.12), { bevel: 0 });
      m.fine(() => card(m, -w * 0.24, h * 0.28, -d / 2 - 0.0008, w * 0.34, h * 0.42, mix(col, 0xffffff, 0.72)).quad([w * 0.4, h * 0.25, -d / 2 - 0.0008], [w * 0.3, h * 0.25, -d / 2 - 0.0008], [w * 0.3, h * 0.72, -d / 2 - 0.0008], [w * 0.4, h * 0.72, -d / 2 - 0.0008], 0xffd76a));
      if (i === 5) m.fine(() => m.at(0, h + 0.0008, 0, { pitch: 90 }, () => { m.use('paint'); dot(m, 0.03, 0.012, 0, 0.055, 0xffe9a8, { sides: 12 }); pixels(m, ART.cat, 0.03, -0.022, -0.0012, 0.0092, { a: covers[1], b: 0x1c1820, c: 0xff6f91, C: 0xff6f91 }); card(m, 0, -0.082, -0.0008, w * 0.86, 0.022, covers[4]); }));
    });
    y += h;
  });
}

/** Napa cabbage standing on its root */
export function cabbage(m, c) {
  const leaf = [0x9fd45c, 0xd9e36a, 0xb064a4][c], edge = [0x55a344, 0x9cc044, 0x6f3a80][c], rib = [0xfffdf0, 0xfffbe6, 0xfbeaf8][c];
  m.use('leaf').lathe(0, 0, 0, [[0, 0.05, rib], [0.03, 0.09, rib], [0.13, 0.1, mix(rib, leaf, 0.5)], [0.21, 0.08, leaf], [0.245, 0, mix(leaf, 0xfff6b0, 0.55)]], leaf, { sides: 9, open: true });
  for (let k = 0; k < 8; k++) {
    const yaw = k * 45 + (k % 2) * 9, tall = [0.255, 0.215, 0.258, 0.2, 0.245, 0.222, 0.25, 0.205][k], out = k === 3 ? 0.055 : 0.03;
    m.at(0, 0, 0, yaw, () =>
      m.sheet(2, 4, (u, v) => { const a = (u - 0.5) * 2, w = 0.034 + 0.05 * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.1)), r = 0.075 + 0.047 * Math.sin(Math.PI * Math.min(1, v * 1.05)) + out * v ** 4 + (Math.abs(a) > 0.5 ? 0.01 * Math.sin(v * 15 + k) : -0.004); return [a * w, 0.004 + v * tall - Math.abs(a) * 0.016 * v, -r + Math.abs(a) * 0.024]; },
        (u, v) => (Math.abs(u - 0.5) < 0.2 ? mix(rib, leaf, Math.max(0, v - 0.45) * 1.6) : mix(mix(rib, leaf, Math.min(1, 0.25 + v * 1.7)), edge, Math.max(0, v - 0.45) * 1.8)), { both: k % 2 === 0 }));
  }
}

/** Diner stool. Somebody fixed the seat with tape */
export function stool(m, c) {
  const seat = [0xd23b34, 0x2f8f94, 0xe9a72e][c], chrome = 0xb9c0ca;
  turned(m.use('metal'), 0, 0, 0, [[0, 0.17], [0.012, 0.176], [0.024, 0.163], [0.036, 0.075], [0.054, 0.03], [0.054, 0.03, shade(chrome, -0.14)], [0.29, 0.03, shade(chrome, -0.05)], [0.32, 0.06, shade(chrome, -0.2)]], chrome, { sides: 14 });
  ring(m, 0, 0.14, 0, 0.118, 0.0105, chrome, { n: 12, plane: 'xz', sides: 4 });
  m.fine(() => { for (const a of [45, 165, 285]) m.rod([Math.cos(a / 57.3) * 0.03, 0.14, Math.sin(a / 57.3) * 0.03], [Math.cos(a / 57.3) * 0.115, 0.14, Math.sin(a / 57.3) * 0.115], 0.008, chrome, { sides: 4, ends: false }); });
  turned(m, 0, 0.314, 0, [[0, 0.1], [0.004, 0.172], [0.012, 0.178], [0.021, 0.171], [0.03, 0.178], [0.04, 0.174]], chrome, { sides: 16 });
  turned(m.use('cloth'), 0, 0.352, 0, [[0, 0.172], [0.02, 0.18], [0.044, 0.172], [0.061, 0.144], [0.068, 0.09], [0.064, 0.012]], seat, { sides: 16, lid: shade(seat, -0.3) });
  m.fine(() => { m.use('paper'); m.at(0.082, 0.4185, -0.052, { yaw: 28, roll: -5, pitch: -4 }, () => { flat(m, 0, 0, 0, 0.088, 0.022, 0xe2dccf); flat(m, 0, 0.0012, 0, 0.022, 0.08, 0xf0eadc); }); });
}

/** Bamboo basket with something in it: mandarins, towels or pears */
export function basket(m, c) {
  const straw = [0xd8a95c, 0xb98248, 0xe3c886][c], dark = shade(straw, -0.3), rows = m.detail ? 2 : 5, body = [];
  for (let j = 0; j <= rows * 2; j++) { const t = j / (rows * 2), r = 0.158 + 0.05 * Math.sin(t * 1.5), odd = j % 2; body.push([t * 0.274, r + (odd ? 0.008 : -0.003), odd ? straw : dark]); }
  turned(m.use('straw'), 0, 0, 0, body, straw, { sides: 12, vary: 0.13, lid: shade(straw, -0.5) });
  m.fine(() => { for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.283 + 0.2; m.rod([Math.sin(a) * 0.164, 0.004, Math.cos(a) * 0.164], [Math.sin(a) * 0.215, 0.27, Math.cos(a) * 0.215], 0.009, shade(straw, 0.16), { sides: 3, ends: false }); } });
  ring(m, 0, 0.276, 0, 0.204, 0.0165, shade(straw, 0.05), { n: 12, plane: 'xz', sides: 4 });
  for (const s of [-1, 1]) m.line(arc(0, 0.276, 0, 0.05, 20, 160, 4, 'zy', 1.1).map(([, y, z]) => [s * 0.198, y, z * 1.3]), 0.0105, dark, { sides: 4 });
  if (c === 1) {
    m.use('cloth').box(0.01, 0.262, 0.02, 0.26, 0.036, 0.22, 0xf3efe6, { yaw: 12, top: 0xfffaf0 }).box(-0.01, 0.295, 0.0, 0.23, 0.034, 0.19, 0x4fa6b8, { yaw: -9, roll: 3, top: 0x7cc8d4 });
    m.fine(() => m.box(-0.01, 0.328, 0.0, 0.035, 0.003, 0.192, 0xf3efe6, { yaw: -9, roll: 3, bevel: 0 }).ball(0.12, 0.29, -0.1, 0.045, 0.03, 0.04, 0xe86f6a, { sides: 7, rings: 4, jitter: 0.12 }));
  } else {
    const fruit = c ? [0xb9c94a, 0xd2d861] : [0xff9a2a, 0xffb04a];
    for (const [x, y, z] of [[-0.1, 0.282, -0.06], [0.02, 0.286, -0.108], [0.115, 0.28, -0.02], [0.06, 0.29, 0.09], [-0.07, 0.29, 0.06]]) m.use('clay').ball(x, y, z, 0.056, c ? 0.058 : 0.049, 0.056, fruit[m.random() > 0.5 ? 1 : 0], { sides: 6, rings: 4 });
    m.fine(() => { m.use('leaf'); for (const [x, y, z, a] of [[0.012, 0.362, -0.01, 30], [-0.1, 0.332, -0.07, 200]]) m.at(x, y, z, { roll: 14 }, () => flat(m, 0, 0, 0, 0.056, 0.022, 0x3f8a3a, a)); });
  }
}

/** Mop bucket full of suds, a rag over the edge */
export function bucket(m, c) {
  const main = [0xf2b233, 0x4b9cc9, 0xe06a7c][c], dark = shade(main, -0.28);
  turned(m.use('plastic'), 0, 0, 0, [[0, 0.13], [0.276, 0.168], [0.276, 0.18], [0.294, 0.18], [0.294, 0.166], [0.262, 0.158, dark]], main, { sides: 16, lid: 0xcfe9f2 });
  for (const [y, h, col, o] of [[0.05, 0.018, dark, 0.006], [0.2, 0.02, dark, 0.006], [0.088, 0.078, shade(main, 0.25), 0.002]]) if (!m.detail || h > 0.05) m.lathe(0, y, 0, [[0, 0.13 + y * 0.138 + o], [h, 0.13 + (y + h) * 0.138 + o]], col, { sides: 16, open: true });
  m.fine(() => {
    m.use('plain');
    for (const [x, z, r] of [[-0.07, -0.05, 0.056], [0.03, -0.08, 0.05], [0.09, 0.0, 0.056], [0.0, 0.03, 0.066], [-0.08, 0.06, 0.048], [0.05, 0.09, 0.048]]) m.ball(x, 0.27, z, r, r * 0.8, r, 0xf4fbff, { sides: 6, rings: 4, bottom: 0xb8dbe8 });
    m.use('paint').at(0.0, 0.126, -0.1515, { pitch: 8, roll: 4 }, () => paw(m, 0, 0, 0, 0.066, dark, 6));
  });
  m.use('metal').line(arc(0, 0.268, 0, 0.176, 0, 180, 7, 'xy', 0.52).map(([x, y, z]) => [x, y, z + (y - 0.268) * 0.55]), 0.0075, 0x9aa2ad, { sides: 4 });
  // The rag: over the rim and down the outside, with a red stripe
  const rag = (v0, v1, col) => m.use('cloth').sheet(2, v0 ? 1 : 3, (u, w) => { const v = v0 + (v1 - v0) * w, x = -0.12 + u * 0.1 + 0.008 * Math.sin(v * 6), over = v * 0.25; return over < 0.05 ? [x, 0.303 + 0.004 * Math.sin(u * 7), -0.088 - over * 1.5] : [x, 0.303 - (over - 0.05), -0.168 - 0.006 * Math.sin(u * 6) + (over - 0.05) * 0.1]; }, col);
  rag(0, 0.74, 0xf3ead8);
  m.fine(() => { rag(0.74, 0.88, 0xc63a30); rag(0.88, 1, 0xf3ead8); });
}

/** Round cat cushion with ears and a paw in the middle */
export function catbed(m, c) {
  const out = [0x8a528b, 0xe0a13a, 0x2f8588][c], inn = [0xf4dfc4, 0xfdf0d4, 0xf6cfd2][c], piping = [0xf0b23a, 0xa8452e, 0xf6e3bd][c];
  turned(m.use('cloth'), 0, 0, 0, [[0, 0.25], [0.028, 0.282], [0.075, 0.291], [0.12, 0.274], [0.14, 0.238], [0.128, 0.2], [0.128, 0.2, inn], [0.086, 0.18, shade(inn, -0.08)], [0.08, 0.1, inn]], out, { sides: 18, vary: 0.07, lid: shade(inn, 0.1) });
  for (const s of [-1, 1]) m.at(s * 0.17, 0.108, 0.17, { yaw: s * -40, pitch: -8 }, () => { m.lathe(0, 0, 0, [[0, 0.066], [0.045, 0.045], [0.09, 0]], out, { sides: 7, squash: 0.5, open: true }); m.fine(() => flatFront(m, [[-0.036, 0.012], [0, 0.07], [0.036, 0.012]], -0.0335, inn)); });
  m.fine(() => {
    ring(m, 0, 0.137, 0, 0.238, 0.0075, piping, { n: 18, plane: 'xz', sides: 3 });
    m.at(0, 0.0815, -0.0, { pitch: 90 }, () => paw(m, 0, 0, 0, 0.16, out, 9));
    m.box(0.17, 0.05, -0.232, 0.052, 0.034, 0.012, piping, { yaw: -37, bevel: 0 });
  });
}

/** Snake plant. One leaf is broken, somebody splinted it with tape */
export function plant(m, c) {
  const pot = [0xc25f3e, 0x3f79a8, 0xdf7f96][c], glaze = [0xf0c79a, 0xeaf4ff, 0xfdeee6][c];
  turned(m.use('clay'), 0, 0, 0, [[0, 0.116], [0.07, 0.141], [0.07, 0.141, glaze], [0.092, 0.148, glaze], [0.092, 0.148], [0.146, 0.164], [0.15, 0.184], [0.18, 0.189], [0.184, 0.172], [0.166, 0.16, shade(pot, -0.4)]], pot, { sides: 14, lid: 0x3a2620 });
  m.fine(() => { turned(m.use('clay'), 0, 0, 0, [[0, 0.15], [0.018, 0.162], [0.02, 0.125]], shade(pot, -0.2), { sides: 14 }); m.use('dirt'); for (const [x, z] of [[-0.1, -0.08], [0.11, -0.05]]) m.ball(x, 0.17, z, 0.022, 0.015, 0.02, 0xa39a8c, { sides: 5, rings: 3 }); });
  const leaves = [[0, -0.02, 0.38, 0, 1], [0.05, 0.02, 0.35, 70, 9], [-0.06, 0.01, 0.335, -64, 11], [0.01, 0.06, 0.36, 170, 8], [-0.035, -0.07, 0.28, -14, 16], [0.075, -0.055, 0.25, 36, 20], [-0.09, 0.055, 0.26, -130, 21], [0.08, 0.07, 0.23, 126, 23], [-0.1, -0.045, 0.2, -48, 27], [0.02, -0.095, 0.17, 6, 30]];
  leaves.forEach(([x, z, h, yaw, lean], k) => {
    const w = 0.039 + (k % 3) * 0.004;
    m.at(x, 0.16, z, { yaw, pitch: -lean }, () =>
      m.use('leaf').sheet(2, 4, (u, v) => { const a = (u - 0.5) * 2, open = v < 0.15 ? 0.72 + v * 1.8 : 1 - Math.max(0, v - 0.55) ** 1.4 * 2.9, bend = k === 5 && v > 0.55 ? (v - 0.55) * 0.42 : 0; return [a * w * Math.max(0.02, open), v * h - bend * 0.5, -0.014 * a * a - bend + 0.01 * Math.sin(v * 5 + k)]; },
        (u, v) => (!m.detail && Math.abs(u - 0.5) > 0.4 ? 0xe2df72 : mix(0x2f6b4a, 0x7ab868, (Math.sin(v * 26 + k * 2) + 1) / 2)), { smooth: false }));
  });
  m.fine(() => m.use('paper').at(0.075, 0.16, -0.055, { yaw: 36, pitch: -20 }, () => m.box(0, 0.128, -0.006, 0.058, 0.022, 0.016, 0xf3efe6, { bevel: 0, roll: 8 })));
}

/** Traffic cone with a cat sticker, base a little chewed */
export function cone(m, c) {
  const main = [0xf4682a, 0x2f9ad0, 0xf0c22e][c], stripe = [0xfff4e4, 0xfff4e4, 0x2a2430][c], cat = c === 2 ? 0xf0c22e : 0x2a2430;
  turned(m.use('plastic'), 0, 0, 0, [[0, 0.186], [0.012, 0.19], [0.03, 0.186], [0.038, 0.165]], shade(main, -0.18), { sides: 8, flat: true, phase: 0.5, lid: shade(main, -0.1) });
  turned(m, 0, 0.036, 0, [[0, 0.142], [0.016, 0.134], [0.1, 0.112], [0.1, 0.112, stripe], [0.175, 0.092, stripe], [0.175, 0.092], [0.25, 0.071], [0.25, 0.071, stripe], [0.31, 0.055, stripe], [0.31, 0.055], [0.425, 0.027], [0.45, 0.031], [0.462, 0.024]], main, { sides: 14, lid: C.black });
  m.fine(() => {
    m.at(0, 0.155, 0, { yaw: -18 }, () => m.at(0, 0, -0.112, { pitch: 15 }, () => { m.use('paper'); dot(m, 0, 0.03, -0.004, 0.036, cat, { sides: 10 }); for (const s of [-1, 1]) { flatFront(m, [[s * 0.032, 0.046], [s * 0.03, 0.078], [s * 0.006, 0.062]], -0.004, cat); dot(m, s * 0.013, 0.034, -0.0055, 0.0065, C.gold, { sides: 5 }); } }));
    for (let k = 0; k < 4; k++) m.use('plastic').at(0, 0, 0, k * 90 + 22, () => m.box(0, 0, -0.15, 0.09, 0.044, 0.045, shade(main, -0.3), { bevel: 0.008 }));
  });
}

/** Rice sack with a printed label, tied with rope */
export function sack(m, c) {
  const cloth = [0xe9d3a4, 0xb98a58, 0xe6e4dc][c], ink = [0xc63a30, 0x2f6b4a, 0x2f62a8][c];
  turned(m.use('cloth'), 0, 0, 0, [[0, 0.186], [0.02, 0.212], [0.1, 0.232], [0.2, 0.231], [0.3, 0.206], [0.36, 0.158], [0.395, 0.088], [0.405, 0.062], [0.42, 0.064], [0.445, 0.1], [0.485, 0.128], [0.478, 0.1, shade(cloth, -0.4)]], cloth, { sides: 14, squash: 0.8, vary: 0.05, lid: shade(cloth, -0.5) });
  m.use('straw').lathe(0, 0.394, 0, [[0, 0.068], [0.009, 0.08], [0.018, 0.07]], 0x9a6a38, { sides: 10, squash: 0.85, open: true }).line([[0.02, 0.4, -0.066], [0.06, 0.36, -0.115], [0.045, 0.3, -0.158]], 0.0075, 0x9a6a38, { sides: 4 }).line([[-0.01, 0.4, -0.066], [-0.03, 0.35, -0.128], [-0.07, 0.325, -0.146]], 0.0075, 0x9a6a38, { sides: 4 });
  const front = (x, y) => { const r = 0.232 - Math.max(0, y - 0.2) ** 2 * 2.3 - Math.max(0, 0.1 - y) ** 2 * 1.8; return -Math.sqrt(Math.max(0, r * r - x * x)) * 0.8 - 0.0045; };
  m.use('paint').at(0.008, 0, 0, { roll: -3 }, () => {
    m.sheet(4, 3, (u, v) => { const x = 0.105 - u * 0.21, y = 0.075 + v * 0.19; return [x, y, front(x, y)]; }, ink, { both: false });
    m.fine(() => {
      m.sheet(4, 1, (u, v) => { const x = 0.09 - u * 0.18, y = 0.088 + v * 0.018; return [x, y, front(x, y) - 0.002]; }, 0xfff4dc, { both: false });
      for (const [x, y, a] of [[-0.035, 0.18, 35], [0, 0.2, 0], [0.035, 0.18, -35], [-0.018, 0.145, 20], [0.018, 0.145, -20]]) m.at(x, y, front(x, y) - 0.003, { roll: a }, () => dot(m, 0, 0, 0, 0.0115, 0xfff4dc, { sides: 7, ry: 0.021 }));
    });
  });
}

/** A pair of rain boots, one with its toe turned in. The green ones are frogs */
export function boots(m, c) {
  const main = [0xf0bd2c, 0xd23b34, 0x57a84a][c], sole = [0x7a4a1e, 0xf6e3bd, 0x2f5f34][c];
  for (const s of [-1, 1]) m.at(s * 0.083, 0, s < 0 ? 0.008 : 0, { yaw: s < 0 ? 5 : 13 }, () => {
    m.use('plastic').box(0, 0, -0.036, 0.124, 0.022, 0.23, sole, { bevel: 0.009 });
    m.ball(0, 0.044, -0.062, 0.062, 0.06, 0.088, main, { sides: 9, rings: 6 });
    turned(m, 0, 0.018, 0.03, [[0, 0.06], [0.05, 0.062], [0.12, 0.058], [0.23, 0.068], [0.23, 0.074, shade(main, 0.35)], [0.268, 0.076, shade(main, 0.35)], [0.27, 0.064, shade(main, 0.35)], [0.2, 0.056, C.black]], main, { sides: 10, squash: 1.08, lid: C.black });
    m.fine(() => {
      if (c === 2) for (const e of [-1, 1]) { m.use('plastic').ball(e * 0.034, 0.1, -0.09, 0.024, 0.024, 0.022, main, { sides: 5, rings: 3 }); m.use('paint'); dot(m, e * 0.034, 0.102, -0.1135, 0.016, 0xfff6e6, { sides: 7 }); dot(m, e * 0.032, 0.102, -0.115, 0.008, C.black, { sides: 5 }); }
      else if (c === 1) { m.use('paint'); for (const [x, y] of [[-0.028, 0.16], [0.026, 0.2], [0, 0.125], [0.034, 0.15], [-0.02, 0.215]]) dot(m, x, y, 0.03 - Math.sqrt(0.068 ** 2 - x * x) * 1.08 - 0.003, 0.0125, 0xfff4e4, { sides: 7 }); }
      else { m.use('paint'); dot(m, 0, 0.16, -0.0385, 0.03, sole, { sides: 8 }); m.at(0, 0.162, -0.0395, () => paw(m, 0, 0, 0, 0.038, main, 5)); m.use('plastic').line(arc(0, 0.27, 0.108, 0.02, 0, 180, 3), 0.006, sole, { sides: 4 }); }
    });
  });
}

/** Floor fan that looks slightly to the side */
export function fan(m, c) {
  const main = [0x3fa79a, 0xe5dcc6, 0xd9574a][c], blade = [0xf6e3bd, 0x3f93b8, 0xffe3b0][c], chrome = 0xc3c9d2;
  turned(m.use('plastic'), 0, 0, 0, [[0, 0.172], [0.014, 0.176], [0.03, 0.164], [0.052, 0.09], [0.066, 0.02]], main, { sides: 12 });
  m.fine(() => { for (const [x, col] of [[-0.03, 0xf3efe6], [0.03, 0xd23b34]]) m.box(x, 0.034, -0.11, 0.032, 0.02, 0.028, col, { bevel: 0, pitch: -24 }); });
  m.use('metal').rod([0, 0.05, 0.012], [0, 0.33, 0.012], 0.0165, chrome, { sides: 6, ends: false });
  m.at(0, 0.436, 0, { yaw: -9, pitch: 6 }, () => {
    m.use('plastic'); lathe(m, 0, 0, 0.122, [[0, 0.02], [0.012, 0.05], [0.1, 0.05]], main, { sides: 8 });
    for (let k = 0; k < 4; k++) m.at(0, 0, -0.012, { roll: k * 90 + 20 }, () => m.sheet(2, 1, (u, v) => { const a = (u - 0.5) * 1.05, r = 0.026 + v * 0.116; return [Math.sin(a) * r, Math.cos(a) * r, (u - 0.5) * 0.05]; }, (u, v) => shade(blade, v * 0.12)));
    m.use('metal');
    for (const z of [-0.05, 0.034]) ring(m, 0, 0, z, 0.168, 0.0095, main, { n: 12, sides: 4 });
    m.fine(() => {
      for (const [z, r] of [[-0.067, 0.122], [-0.075, 0.074]]) ring(m, 0, 0, z, r, 0.004, chrome, { n: 10, sides: 3 });
      for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.283, x = Math.cos(a), y = Math.sin(a); m.rod([x * 0.018, y * 0.018, -0.079], [x * 0.115, y * 0.115, -0.07], 0.0038, chrome, { sides: 3, ends: false }).rod([x * 0.115, y * 0.115, -0.07], [x * 0.168, y * 0.168, -0.05], 0.0038, chrome, { sides: 3, ends: false }); if (k % 2) m.rod([x * 0.168, y * 0.168, -0.05], [x * 0.168, y * 0.168, 0.034], 0.0045, chrome, { sides: 3, ends: false }); }
    });
    m.use('paint'); lathe(m, 0, 0, -0.076, [[0, 0.03], [0.009, 0.026]], [C.gold, 0xd23b34, 0x27365e][c], { sides: 8 });
  });
}

/** Boombox with a mended aerial */
export function radio(m, c) {
  const main = [0x383c4c, 0xd9453c, 0x35a7a4][c], face = [0xa9b0bd, 0x3a2430, 0xf6e3bd][c], pop = [0xff4f8b, C.gold, 0xff7a3c][c];
  m.use('plastic').box(0, 0, 0.018, 0.49, 0.25, 0.206, main, { bevel: 0.026 }).box(0, 0.024, -0.082, 0.45, 0.2, 0.012, face, { bevel: 0 });
  for (const s of [-1, 1]) m.use('plastic').at(s * 0.145, 0.108, -0.082, { pitch: -90 }, () => turned(m, 0, 0, 0, [[0, 0.084], [0.018, 0.08], [0.02, 0.068], [0.02, 0.068, C.black], [0.006, 0.056, 0x3a3640], [0.004, 0.028, 0x4a4652], [0.004, 0.028, pop], [0.015, 0.012, pop]], 0xc6ccd4, { sides: 14, lid: pop }));
  m.fine(() => {
    m.use('glass').box(0, 0.056, -0.09, 0.108, 0.075, 0.012, 0x29323e, { bevel: 0 });
    m.use('plastic'); for (const s of [-1, 1]) dot(m, s * 0.026, 0.096, -0.0968, 0.014, 0xf3efe6, { sides: 7 });
    card(m, 0, 0.196, -0.0886, 0.15, 0.018, 0x1c1820);
    m.use('glow'); for (let k = 0; k < 6; k++) card(m, 0.055 - k * 0.022, 0.199, -0.0896, 0.015, 0.012, k > 3 ? 0xff5a5a : 0x7dffb0);
    m.use('plastic'); for (let k = 0; k < 5; k++) m.box(-0.05 + k * 0.025, 0.03, -0.092, 0.019, 0.014, 0.014, k === 2 ? pop : 0xd9d6cf, { bevel: 0 });
    for (const x of [0.075, -0.075]) lathe(m, x, 0.16, -0.088, [[0, 0.013], [0.014, 0.011]], 0xe2e4e8, { sides: 6 });
  });
  m.use('metal').line([[-0.21, 0.24, 0.02], [-0.205, 0.298, 0.02], [-0.17, 0.312, 0.02], [0.17, 0.312, 0.02], [0.205, 0.298, 0.02], [0.21, 0.24, 0.02]], 0.0115, 0xb9c0ca, { sides: 5 });
  m.fine(() => { m.rod([0.19, 0.245, 0.062], [0.0, 0.284, 0.066], 0.0045, 0xd9dde3, { sides: 3 }).rod([0.0, 0.284, 0.066], [-0.12, 0.333, 0.066], 0.0035, 0xd9dde3, { sides: 3 }); m.use('paper').box(0.0, 0.274, 0.066, 0.03, 0.02, 0.014, 0xf0b23a, { bevel: 0, roll: -14 }); });
}
