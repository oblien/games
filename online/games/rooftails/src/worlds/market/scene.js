// Puts the Lantern Market together: floors, stairs, bridges, blocks, houses, strings of light, landmarks, moving parts.
import { BLOCKS } from './blocks.js';
import { buildCity } from './city.js';
import { FLOOR, buildRoom, roomRect } from './rooms.js';
import {
  C, MeshBuilder, arc, bridge, bulbs, cable, card, dot, face, flat, flatFront, handrail, kite, lanterns, lathe, letters, mix, neonCat, paperLantern, pave, paw, pole, rail, ring, sag, shade, shadeLamp, sign, slab, stairs, tileRoof, tube, turned, washing,
} from './parts.js';

const RED = C.lantern, GOLD = C.gold, STRING = [0xff5a2a, 0xffb12f, 0xff6f4a, 0xffc46b];

/** Floor of a zone: every roof has its own material, so everybody knows where he is without a map */
const GROUND = {
  row: (m, r, y, holes) => { pave(m, r, y, { w: 1.1, d: 0.72, finish: 'stone', color: (i, j) => ((i * 3 + j * 5) % 7 === 0 ? 0x5f5468 : (i + j) % 3 ? 0x6d6276 : 0x776a7e), holes, stagger: 0.5 }); },
  gardens(m, r, y, holes) {
    pave(m, r, y, { w: 2.6, d: 0.27, finish: 'plank', gap: 0.018, color: () => 0x8a6a4c, holes: [...holes, [-20.5, -7, -15.2, -2.2]], stagger: 0.37, vary: 0.16 });
    // Raked gravel around the pond, with a wooden edge
    m.use('dirt').quad([-20.5, y - 0.004, -2.2], [-15.2, y - 0.004, -2.2], [-15.2, y - 0.004, -7], [-20.5, y - 0.004, -7], 0x8d8894);
    for (let k = 0; k < 17; k++) flat(m, -17.85, y + 0.001, -6.86 + k * 0.28, 5.2, 0.05, k % 2 ? 0x7a7484 : 0xa09aa8);
    m.use('plank').box(-17.85, y - 0.05, -2.2, 5.3, 0.06, 0.1, 0x5a4130, { bevel: 0 }).use('beam').box(-15.2, y - 0.05, -4.6, 0.1, 0.06, 4.8, 0x5a4130, { bevel: 0 });
  },
  relay(m, r, y, holes) {
    pave(m, r, y, { w: 1.4, d: 1.4, finish: 'metal', gap: 0.02, color: (i, j) => ((i + j) % 4 === 0 ? 0x7f8896 : (i * j) % 3 ? 0x6d7684 : 0x747d8c), holes, vary: 0.05 });
    m.use('paint'); for (let k = 0; k < 9; k++) { flat(m, 12.95, y + 0.003, 0.5 + k * 0.3, 0.12, 0.2, k % 2 ? 0xe9b32e : 0x2b2730); flat(m, 15.95, y + 0.003, 0.5 + k * 0.3, 0.12, 0.2, k % 2 ? 0xe9b32e : 0x2b2730); }
    for (let k = 0; k < 9; k++) { flat(m, 13.1 + k * 0.34, y + 0.003, 0.55, 0.22, 0.12, k % 2 ? 0xe9b32e : 0x2b2730); flat(m, 13.1 + k * 0.34, y + 0.003, 2.95, 0.22, 0.12, k % 2 ? 0xe9b32e : 0x2b2730); }
    m.at(12.6, y + 0.004, -1.0, { yaw: 0, pitch: 90 }, () => { m.use('paint'); letters(m, 'R3', 0, -0.5, 0, 0xe9b32e, { size: 1, bar: 0.05, sides: 3 }); });
  },
  moon(m, r, y, holes) {
    pave(m, r, y, { w: 0.8, d: 0.8, finish: 'stone', color: (i, j) => ((i + j) % 2 ? 0x7a6678 : 0x6a5a70), holes });
    // Rings of light and dark stone around the moon
    const cx = 0.1, cz = -13; m.use('stone');
    [[1.0, 1.5, 24], [1.55, 2.05, 30], [2.1, 2.6, 36]].forEach(([a, b, n], q) => { for (let k = 0; k < n; k++) { const t0 = ((k + 0.05) / n) * 6.283, t1 = ((k + 0.95) / n) * 6.283, P = (t, R) => [cx + Math.sin(t) * R, y + 0.006, cz + Math.cos(t) * R]; m.quad(P(t0, b), P(t1, b), P(t1, a), P(t0, a), m.vary((k + q) % 2 ? 0xb59a7a : 0x5a4a66, 0.08)); } });
  },
  laundry: (m, r, y, holes) => { pave(m, r, y, { w: 0.62, d: 0.62, finish: 'tile', gap: 0.02, color: (i, j) => ((i + j) % 2 ? 0x8fb0ac : (i * 7 + j * 3) % 11 === 0 ? 0xd8c8a8 : 0xb4c4be), holes }); },
  terrace(m, r, y, holes) {
    pave(m, r, y, { w: 0.3, d: 2.4, finish: 'beam', gap: 0.018, color: () => 0xa87a50, holes, vary: 0.15 });
    // Compass rose
    const cx = 14.6, cz = -11.4; m.use('paint');
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, R = k % 2 ? 0.55 : 0.95, S = Math.sin, K = Math.cos, p = (t, q) => [cx + S(t) * q, y + 0.005, cz + K(t) * q]; m.tri(p(a, R), p(a + 0.39, 0.24), p(0, 0), k % 2 ? 0xf0b23a : 0xe2483d).tri(p(a - 0.39, 0.24), p(a, R), p(0, 0), k % 2 ? 0xd08a2a : 0xb5332a); }
  },
};
const EDGE = { row: [0x2a2230, 0x5a3a48], gardens: [0x2c2420, 0x4a4438], relay: [0x23262e, 0x4a5262], moon: [0x2e2430, 0x5a4058], laundry: [0x3a5250, 0x5f7f7c], terrace: [0x32241c, 0x6a4a3a] };
const HAND = { row: 0xa8342c, relay: 0xe9b32e };

// ---------------------------------------------------------------- outside, zone by zone. m = casts shadow, d = small and shining

const OUTSIDE = {
  row(m, d) {
    // Gate: curved top beam, plaque, two big lanterns
    const z = -4.95, beam = (y, w, h, t, c, lift) => { for (let k = 0; k < 8; k++) { const a = -w / 2 + (k * w) / 8, b = a + w / 8, Y = (x) => y + lift * (Math.abs(x) / (w / 2)) ** 2.4; m.use('paint').quad([b, Y(b), z - t / 2], [a, Y(a), z - t / 2], [a, Y(a) + h, z - t / 2], [b, Y(b) + h, z - t / 2], c).quad([a, Y(a), z + t / 2], [b, Y(b), z + t / 2], [b, Y(b) + h, z + t / 2], [a, Y(a) + h, z + t / 2], c).quad([a, Y(a) + h, z + t / 2], [b, Y(b) + h, z + t / 2], [b, Y(b) + h, z - t / 2], [a, Y(a) + h, z - t / 2], shade(c, 0.12)).quad([a, Y(a), z - t / 2], [b, Y(b), z - t / 2], [b, Y(b), z + t / 2], [a, Y(a), z + t / 2], shade(c, -0.3)); if (k === 0 || k === 7) { const e = k ? b : a; m.quad([e, Y(e), z + (k ? t : -t) / 2], [e, Y(e), z - (k ? t : -t) / 2], [e, Y(e) + h, z - (k ? t : -t) / 2], [e, Y(e) + h, z + (k ? t : -t) / 2], C.gold); } } };
    beam(3.56, 7, 0.26, 0.42, 0x3a2036, 0.42); beam(3.36, 6.5, 0.22, 0.3, 0xb5302c, 0.34); m.use('paint').box(0, 2.78, z, 5.7, 0.2, 0.18, 0xb5302c, { bevel: 0.02 });
    for (const x of [-2.3, 2.3]) m.use('metal').box(x, 2.74, z, 0.46, 0.28, 0.24, C.gold, { bevel: 0.03 });
    for (const yaw of [0, 180]) m.at(0, 0, z, yaw, () => { m.use('paint').box(0, 2.62, -0.16, 1.7, 0.86, 0.09, 0x24122a, { bevel: 0.02 }); d.at(0, 0, z, yaw, () => { d.use('glow').line([[-0.8, 2.67, -0.215], [0.8, 2.67, -0.215], [0.8, 3.43, -0.215], [-0.8, 3.43, -0.215], [-0.8, 2.67, -0.215]], 0.014, C.gold, { sides: 4 }); letters(d, 'LANTERN', 0, 3.13, -0.225, RED, { size: 0.21, bar: 0.016 }); letters(d, 'ROW', 0, 2.77, -0.225, 0xffd58a, { size: 0.26, bar: 0.02 }); }); });
    for (const x of [-1.55, 1.55]) { d.use('metal').rod([x, 2.74, z], [x, 2.8, z], 0.012, C.black, { sides: 4 }); paperLantern(d, x, 2.08, z, 0.27, 0.68, RED, { ribs: 6, sides: 14, tassel: false }); }
    // Strings of lanterns over the street
    lanterns(d, [-4.35, 5.05, 2.9], [0.15, 3.5, 4.2], 0.5, 5, STRING); lanterns(d, [-4.35, 5.05, 8.7], [0.15, 3.5, 8.0], 0.55, 5, STRING);
    lanterns(d, [-2.6, 3.95, -4.9], [-4.4, 5.05, 2.4], 0.6, 7, STRING); lanterns(d, [2.6, 3.95, -4.9], [2.4, 3.6, 3.4], 0.7, 8, STRING);
    lanterns(d, [-0.55, 4.45, -0.1], [-4.4, 5.05, 5.6], 0.3, 5, STRING, { r: 0.13, h: 0.33 }); bulbs(d, [0.0, 4.4, 0.1], [6.95, 3.5, 2.8], 0.55, 22, [0xffd58a, 0xff8a5a, 0x7fe8ff, 0xff8fc0]);
    pole(m, 7.18, 0, 2.8, 3.5); pole(m, -7.18, 0, -5.6, 3.6); pole(m, 7.18, 0, -6.4, 3.6); pole(m, -5.4, 0, 13.2, 3.6);
    bulbs(d, [-7.18, 3.6, -5.6], [-2.7, 3.9, -5.0], 0.35, 14, [0xffd58a, 0xff8a5a]); bulbs(d, [7.18, 3.6, -6.4], [2.7, 3.9, -5.0], 0.35, 14, [0xffd58a, 0xff8a5a]); lanterns(d, [-5.4, 3.6, 13.2], [5.4, 3.0, 12.2], 0.6, 9, STRING); cable(d, [-4.5, 5.2, 9.1], [-5.4, 3.6, 13.2], 0.3); cable(d, [6.9, 3.5, 2.8], [7.18, 3.6, -6.4], 0.5);
    // Lamps under the stall tarps, and what the hats on their hooks hang on
    shadeLamp(d, -4.6, 2.05, -5.9, 0.2, 0x3a2a30, 0xffd58a, 2.35); shadeLamp(d, 3.0, 2.08, -3.2, 0.2, 0x3a2a30, 0xffd58a, 2.4);
    for (const [x, z2] of [[3.0, 9.6], [-1.5, 9.6]]) shadeLamp(d, x, 2.4, z2 + (x < 0 ? 0 : 1.1), 0.22, 0xb5302c, 0xffd58a, 3.05);
    cable(d, [0.2, 3.3, 8.3], [-5.4, 3.6, 13.2], 0.25); cable(d, [5.4, 3.0, 12.2], [2.0, 3.2, 8.6], 0.12);
    // Paint on the ground: paw prints that lead from the gate to the counter
    m.use('paint'); [[-1.7, 11.2, 200], [-2.1, 10.2, 175], [-1.8, 9.2, 190], [-2.2, 8.1, 170], [-1.9, 7.0, 185], [-2.0, 5.9, 180], [-1.6, 4.8, 205]].forEach(([x, z2, a]) => m.at(x, 0.004, z2, { yaw: a, pitch: 90 }, () => paw(m, 0, 0, 0, 0.36, 0xc4a068, 8)));
  },
  gardens(m, d) {
    const y = 1.05;
    // Stepping stones from the bridge to the tea house
    for (const [x, z, s] of [[-9.9, -1, 0.8], [-10.9, -0.9, 0.7], [-11.8, -0.5, 0.75], [-12.7, 0.1, 0.7], [-13.5, 0.9, 0.8], [-14.1, 1.8, 0.75], [-14.0, 2.9, 0.7], [-13.6, 4.0, 0.72], [-13.4, 5.2, 0.7], [-13.5, 6.4, 0.75], [-13.3, 7.5, 0.7], [-12.8, 9.4, 0.75], [-11.6, 10.4, 0.8], [-10.4, 10.7, 0.75]]) m.use('stone').disc(Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * 6.283 + x, r = (s / 2) * (0.88 + 0.16 * Math.sin(k * 2.3 + z)); return [x + Math.sin(a) * r, y + 0.006, z + Math.cos(a) * r * 0.85]; }), m.vary(0x8a8494, 0.12));
    pole(m, -20.68, y, 8.4, 3.3, 0x5a4130); pole(m, -20.68, y, -2, 3.3, 0x5a4130); pole(m, -9.3, y, 13.2, 3.3, 0x5a4130); pole(m, -9.3, y, -6.6, 3.3, 0x5a4130);
    lanterns(d, [-14.4, y + 3.5, 1.3], [-9.3, y + 3.3, -6.6], 0.5, 7, [0xffc46b, 0xffb12f, 0xff8a4a]); lanterns(d, [-14.4, y + 3.5, 5.8], [-9.3, y + 3.3, 13.2], 0.5, 7, [0xffc46b, 0xffb12f, 0xff8a4a]);
    bulbs(d, [-20.68, y + 3.3, 8.4], [-9.3, y + 3.3, 13.2], 0.7, 26, [0xffd58a, 0xffb24a]); bulbs(d, [-20.68, y + 3.3, -2], [-9.3, y + 3.3, -6.6], 0.6, 26, [0xffd58a, 0xffb24a, 0xb9f0a0]); cable(d, [-12.6, y + 2.4, 3.4], [-14.7, y + 3.4, 1.5], 0.1);
    // Stove pipe
    m.use('metal').rod([-14.42, y + 0.55, 10.42], [-14.42, y + 2.6, 10.42], 0.05, 0x3a333e, { sides: 7 }).lathe(-14.42, y + 2.66, 10.42, [[0, 0.1], [0.08, 0.02]], 0x3a333e, { sides: 7 });
  },
  relay(m, d) {
    const y = 0.5;
    cable(d, [13.85, y + 2.32, 1.75], [11.5, y + 4.4, 3.8], 0.3, 0.02); cable(d, [14.45, y + 2.32, 1.75], [11.6, y + 5.6, 3.9], 0.4, 0.02); cable(d, [15.05, y + 2.32, 1.75], [18.4, y + 3.4, 6.6], 0.35, 0.02);
    cable(d, [11.5, y + 7, 3.85], [6.9, 3.5, 2.8], 0.8); cable(d, [11.5, y + 8.2, 3.85], [2.4, 4.6, 6.2], 1.2); cable(d, [11.6, y + 7.4, 3.7], [20.6, y + 3.6, -6.8], 1); cable(d, [11.4, y + 6.6, 3.6], [9.2, y + 3.4, -6.8], 0.7);
    pole(m, 20.68, y, -6.8, 3.5, 0x4a5262); pole(m, 9.3, y, -6.8, 3.4, 0x4a5262); pole(m, 9.3, y, 13.2, 3.4, 0x4a5262);
    bulbs(d, [9.3, y + 3.4, -6.8], [20.68, y + 3.5, -6.8], 0.6, 24, [0x4fe3ff, 0xff4f8b, 0xffd23f]); bulbs(d, [9.3, y + 3.4, 13.2], [14.7, y + 3.4, 10.8], 0.35, 12, [0x4fe3ff, 0xff4f8b, 0xffd23f]);
    // Floodlight on the mast, cable tray along the edge
    for (const [q, a] of [[-1, 60], [1, -80]]) m.at(11.55 + q * 0.3, y + 3.0, 3.85, { yaw: a, pitch: -35 }, () => { m.use('metal').box(0, -0.12, -0.12, 0.4, 0.26, 0.18, 0x3b3440, { bevel: 0.02 }); d.at(11.55 + q * 0.3, y + 3.0, 3.85, { yaw: a, pitch: -35 }, () => { d.use('glow'); card(d, 0, -0.09, -0.216, 0.32, 0.2, 0xd8f0ff); }); });
    m.use('metal').rod([15.15, y + 0.6, 7.2], [15.15, y + 2.4, 7.2], 0.04, 0x3a333e, { sides: 6 });
    d.use('glow'); letters2(d, 20.29, y, -4.6);
  },
  moon(m, d) {
    const y = 1.45, top = [0.1, y + 3.32, -13];
    pole(m, -7.18, y, -11.2, 3.5); pole(m, 7.18, y, -10.4, 3.5); pole(m, -7.18, y, -15.4, 3.6);
    m.use('metal'); ring(m, top[0], top[1] + 0.05, top[2], 0.5, 0.02, C.gold, { n: 14, plane: 'xz', sides: 4 });
    for (const [to, n, drop] of [[[-6.9, y + 3.5, -11.2], 6, 0.5], [[6.9, y + 3.5, -10.4], 6, 0.5], [[5.5, y + 3.9, -16.6], 5, 0.5], [[-2.2, y + 3.4, -15.4], 3, 0.25], [[-1.9, y + 3.2, -9.05], 4, 0.35], [[1.9, y + 3.2, -9.05], 4, 0.35], [[3.4, y + 3.4, -20.6], 7, 0.6]]) lanterns(d, [0.1 + Math.sign(to[0]) * 0.75, y + 3.0, -13 + (to[2] > -13 ? 0.8 : -0.8)], to, drop, n, [0xffc46b, 0xff6fa0, 0xffb12f, 0xb98aff]);
    // Posts at the top of the stairs carry two of the strings
    for (const x of [-1.9, 1.9]) m.use('paint').rod([x, y - 0.4, -8.94], [x, y + 3.25, -8.94], 0.07, 0xb5302c, { r1: 0.055, sides: 8 }).use('metal').ball(x, y + 3.3, -8.94, 0.09, 0.09, 0.09, C.gold, { sides: 7, rings: 5 });
    for (const x of [-1.9, 1.9]) paperLantern(d, x, y + 2.1, -8.68, 0.2, 0.5, 0xffb12f, { ribs: 5 });
    shadeLamp(d, -4.2, y + 2.08, -10.5, 0.2, 0x4a2f4c, 0xffd58a, y + 2.35); shadeLamp(d, 3.5, y + 2.08, -16.4, 0.2, 0x4a2f4c, 0xffd58a, y + 2.35);
    // Grill hood hangs above head height
    m.use('metal').lathe(1.5, y + 2.1, -17.7, [[0, 0.46], [0.1, 0.44], [0.4, 0.16], [1.3, 0.14]], 0x5a5562, { sides: 4, flat: true, phase: 0.5 });
    bulbs(d, [0.4, y + 2.75, -20.6], [5.7, y + 2.9, -20.6], 0.2, 16, [0xff6fa0, 0xffd58a, 0x7fe8ff]);
  },
  laundry(m, d) {
    const y = 0.55, sheets = [['sheet', 0xf3efe6], ['shirt', 0xe2483d], ['sock', 0xffd23f], ['pants', 0x2f5a9a], ['sheet', 0x8fd0c4], ['shirt', 0xf0b23a], ['fish', 0xff8a4a], ['shirt', 0xb98af0], ['sheet', 0xffb0b8], ['pants', 0x4a4458], ['sock', 0xe2483d]];
    const pick = (a, n) => Array.from({ length: n }, (_, k) => sheets[(a + k) % sheets.length]);
    pole(m, -20.68, y, -12.2, 3.4, 0x3f6f6a); pole(m, -9.32, y, -9.2, 3.4, 0x3f6f6a); pole(m, -20.68, y, -9.4, 3.4, 0x3f6f6a);
    washing(d, [-20.68, y + 3.4, -12.2], [-13.4, y + 3.1, -12.2], 0.2, pick(0, 8)); washing(d, [-13.4, y + 2.95, -12.8], [-15.4, y + 3.15, -15.6], 0.1, pick(5, 3)); washing(d, [-9.32, y + 3.4, -9.2], [-20.68, y + 3.4, -9.4], 0.35, pick(3, 11)); washing(d, [-12.2, y + 3.05, -12.9], [-9.75, y + 3.0, -15.6], 0.12, pick(1, 3));
    lanterns(d, [-15.1, y + 3.2, -18.6], [-9.7, y + 3.0, -18.9], 0.3, 4, [0xffe0a0, 0x8ff0dc, 0xffc46b]);
    bulbs(d, [-15.1, y + 3.2, -15.7], [-9.32, y + 3.4, -9.2], 0.5, 20, [0xffe0a0, 0x8ff0dc, 0xff9fc0]);
    m.use('metal').rod([-15.32, y + 1.1, -20.3], [-15.32, y + 3.6, -20.3], 0.06, 0x6a5a58, { sides: 7 }).lathe(-15.32, y + 3.66, -20.3, [[0, 0.13], [0.1, 0.02]], 0x6a5a58, { sides: 7 });
    // Pipes from the tank to the houses, above head height
    m.use('metal').line([[-13.4, y + 2.2, -12.6], [-14.9, y + 2.5, -12.6], [-14.9, y + 2.5, -15.6]], 0.05, 0x8b8f99, { sides: 6 });
  },
  terrace(m, d) {
    const y = 1.75, flags = [0xe2483d, 0xffd23f, 0x4fa6b8, 0xf6f0e2, 0xff8a4a];
    const bunting = (a, b, drop, n) => { const p = sag(a, b, drop, n); d.use('straw').line(p, 0.008, 0xe3c98c, { sides: 3 }); for (let k = 0; k < n; k++) { const [ax, ay, az] = p[k], [bx, by, bz] = p[k + 1], c = flags[k % 5], q = [(ax + bx) / 2, (ay + by) / 2 - 0.3, (az + bz) / 2]; d.use('cloth').tri([ax, ay, az], [q[0], q[1], q[2]], [bx, by, bz], c).tri([bx, by, bz], [q[0], q[1], q[2]], [ax, ay, az], shade(c, -0.15)); } };
    pole(m, 20.68, y, -9.2, 3.6, 0x7a4a32); pole(m, 20.68, y, -15.6, 3.6, 0x7a4a32); pole(m, 9.32, y, -20.8, 3.6, 0x7a4a32); pole(m, 9.32, y, -9.2, 3.4, 0x7a4a32); pole(m, 9.32, y, -15.2, 3.4, 0x7a4a32);
    bunting([9.32, y + 3.4, -9.2], [20.68, y + 3.6, -9.2], 0.5, 22); bunting([9.32, y + 3.4, -15.2], [15.0, y + 3.3, -16.1], 0.3, 12); bunting([20.68, y + 3.6, -15.6], [9.32, y + 3.4, -9.2], 0.7, 24);
    lanterns(d, [9.32, y + 3.6, -20.8], [15.0, y + 3.2, -18.0], 0.35, 5, [0xffb12f, 0xff6f4a, 0xffc46b]); lanterns(d, [15.2, y + 3.2, -16.0], [20.68, y + 3.6, -9.2], 0.5, 7, [0xffb12f, 0xff6f4a, 0xffc46b]);
    m.use('metal').rod([15.32, y + 0.7, -20.48], [15.32, y + 2.78, -20.48], 0.045, 0x3a333e, { sides: 6 });
  },
};
/** Neon writing on the wall behind the relay cabinets */
function letters2(d, x, y, z) {
  d.at(x, y, z, 90, () => { letters(d, 'ON AIR', 0, 1.28, -0.06, C.pink, { size: 0.34, bar: 0.02 }); d.line([[-0.95, 1.18, -0.05], [0.95, 1.18, -0.05], [0.95, 1.72, -0.05], [-0.95, 1.72, -0.05], [-0.95, 1.18, -0.05]], 0.015, C.cyan, { sides: 4 }); });
}

const zoneAt = (layout, x, z) => layout.zones.findIndex(({ rect: [a, b, c, d] }) => x > a - 0.25 && x < c + 0.25 && z > b - 0.25 && z < d + 0.25);

/** @returns {{name:string, zone:number, mesh:any, cast?:boolean, far?:boolean}[]} */
export function buildScene(layout) {
  const out = [], add = (name, zone, m, more) => m.triangles && out.push({ name, zone, mesh: m.build(), ...more });
  layout.zones.forEach((zone, i) => {
    const y = zone.y, ground = new MeshBuilder({ seed: 11 + i }), m = new MeshBuilder({ seed: 31 + i }).ao(0.5, 0.42, y), d = new MeshBuilder({ seed: 51 + i }), rooms = layout.rooms.filter((r) => r.zone === i);
    slab(ground, zone.rect, y, ...EDGE[zone.id]);
    GROUND[zone.id](ground, zone.rect, y, rooms.map((r) => { const [a, b, c, e] = roomRect(r); return [a - 0.16, b - 0.16, c + 0.16, e + 0.16]; }));
    for (const r of rooms) FLOOR[r.style](ground, roomRect(r), y);
    const rails = new Set();
    for (const s of layout.solids) {
      if (zoneAt(layout, s.x, s.z) !== i) { if (s.style !== 'banister' || Math.max(0, zoneAt(layout, s.x, Math.min(s.from[0], s.to[0]) - 0.2)) !== i) continue; }
      if (s.style === 'rail') rail(m, s, zone.id);
      else if (s.style === 'banister') {
        const key = s.x + ' ' + s.from[0];
        if (!rails.has(key)) handrail(m, s.x, s.from, s.to, s.x > 9 ? HAND.relay : Math.abs(s.x) > 3 ? 0x8a5f3c : HAND.row, s.x > 9 ? 0xb9c0ca : C.gold);
        rails.add(key);
      } else if (BLOCKS[s.style]) BLOCKS[s.style](m, s, d);
    }
    for (const b of layout.bells) if (b.zone === i) {
      m.use('plank').box(b.x, b.y + 2.42, b.z, 1.75, 0.13, 0.15, 0xa8342c, { bevel: 0.018 }).box(b.x, b.y + 2.1, b.z, 1.32, 0.08, 0.09, 0x7a1f2a, { bevel: 0 });
      tileRoof(m, b.x, b.y + 2.62, b.z, 1.5, 0.5, 0x3f5f78, { over: 0.28, pitch: 0.55, rib: 0.24 });
    }
    OUTSIDE[zone.id](m, d);
    add(zone.id + ' ground', i, ground);
    add(zone.id, i, m);
    add(zone.id + ' lights', i, d, { cast: false });
    for (const r of rooms) {
      const a = new MeshBuilder({ seed: 71 + i }).ao(0.45, 0.35, r.y), b = new MeshBuilder({ seed: 91 + i });
      buildRoom(a, b, r);
      add(r.id, i, a);
      add(r.id + ' lights', i, b, { cast: false });
    }
  });
  // Stairs and bridges belong to nobody: they stay visible behind a shutter
  const ways = new MeshBuilder({ seed: 7 });
  for (const f of layout.floors.filter((v) => v.y1 !== undefined)) {
    if (f.surface === 'stone') stairs(ways, f, { n: 12, color: 0x7a6a80, nose: 0xb08a4a, side: 0x7a1f2a });
    else if (f.axis === 'z' && f.surface === 'metal') stairs(ways, f, { n: 12, finish: 'metal', color: 0x6d7684, nose: 0xe9b32e, side: 0x4a5262 });
    else if (f.axis === 'z' && f.y - f.y1 > 1) stairs(ways, f, { n: 12, finish: 'plank', color: 0x8a5f3c, nose: 0x5a3a28, side: 0x5a3a28 });
    else bridge(ways, f, { color: f.surface === 'metal' ? 0x7a8390 : 0x9a6a42, finish: f.surface === 'metal' ? 'metal' : 'plank', edge: f.surface === 'metal' ? 0xe9b32e : 0xa8342c });
  }
  const sides = new Set();
  for (const s of layout.solids.filter((v) => v.style === 'parapet')) {
    const key = s.z + ' ' + s.from[0];
    // The same handrail as on the stairs, turned: x of the bridge is z of the rail
    if (!sides.has(key)) ways.at(0, 0, 0, 90, () => handrail(ways, -s.z, s.from, s.to, s.x > 6.9 && s.z > -7 ? 0xe9b32e : 0xa8342c, C.gold, 0.58));
    sides.add(key);
  }
  add('ways', -1, ways);
  const city = new MeshBuilder({ seed: 5 });
  buildCity(city, layout);
  add('city', -1, city, { cast: false, far: true });
  return out;
}

// ---------------------------------------------------------------- furniture that belongs to the walls

export const FIXTURES = {
  /** Noodle counter: red boards, a thick wooden top with a lower shelf for bags and a brass rail for tails */
  counter(m, w, h, d) {
    m.use('plank').box(0, 0.06, 0.02, w - 0.06, h - 0.12, d - 0.1, 0x7a2c2c, { bevel: 0.012 }).box(0, 0, 0.05, w - 0.16, 0.07, d - 0.2, 0x2b1a20, { bevel: 0 });
    const n = Math.round(w / 0.29); for (let k = 0; k < n; k++) m.use('post').box(-w / 2 + ((k + 0.5) * w) / n, 0.1, -d / 2 + 0.045, w / n - 0.03, h - 0.24, 0.03, m.vary(k % 2 ? 0xa83a34 : 0x9a3230, 0.06), { bevel: 0.008 });
    m.use('plank').box(0, h - 0.07, 0, w, 0.07, d, 0xb5793f, { bevel: 0.018, top: 0xc98f52 }).box(0, h - 0.13, -d / 2 + 0.03, w - 0.04, 0.06, 0.05, 0x5a3024, { bevel: 0 });
    m.use('metal').rod([-w / 2 + 0.08, 0.17, -d / 2 - 0.015], [w / 2 - 0.08, 0.17, -d / 2 - 0.015], 0.018, 0xd0a04a, { sides: 6 }); for (let k = 0; k < 4; k++) m.box(-w / 2 + 0.2 + (k * (w - 0.4)) / 3, 0.14, -d / 2 + 0.01, 0.03, 0.06, 0.05, 0xd0a04a, { bevel: 0 });
    m.use('paint'); ['ra', 'dash', 'me', 'n'].forEach((s, k) => letters(m, [s], 0.75 - k * 0.5, 0.24, -d / 2 + 0.026, 0xf6e3bd, { size: 0.3, bar: 0.013, sides: 4 }));
  },
  ledge(m, w, h, d) {
    m.use('plank').box(0, 0, 0, w, h, d, 0xa8703f, { bevel: 0.012, top: 0xbd8650 });
    for (const s of [-1, 1]) m.use('metal').box(s * (w / 2 - 0.2), -0.13, d / 2 - 0.04, 0.035, 0.13, 0.05, 0x3b3440, { bevel: 0 }).rod([s * (w / 2 - 0.2), -0.12, d / 2 - 0.03], [s * (w / 2 - 0.2), -0.005, -d / 2 + 0.06], 0.012, 0x3b3440, { sides: 4 });
  },
};
/** Roller shutter in front of a closed roof: warning stripes, a paw, the word CLOSED on both sides */
export function buildShutter(m, s) {
  const along = s.w > s.d, L = along ? s.w : s.d, h = s.h, t = (along ? s.d : s.w) / 2, n = Math.round(h / 0.16), base = 0x55708a;
  m.at(0, 0, 0, along ? 0 : 90, () => {
    for (const yaw of [0, 180]) m.at(0, 0, 0, yaw, () => {
      m.use('metal'); for (let k = 0; k < n; k++) { const a = (k * h) / n, b = ((k + 1) * h) / n, q = (a + b) / 2, w = L / 2; m.quad([w, a, -t * 0.55], [-w, a, -t * 0.55], [-w, q, -t], [w, q, -t], shade(base, -0.16)).quad([w, q, -t], [-w, q, -t], [-w, b, -t * 0.55], [w, b, -t * 0.55], shade(base, 0.12)); }
      const z = -t - 0.012, y = Math.min(h - 1, Math.max(1.05, h * 0.46) + 0.35);
      m.use('paint'); for (let k = 0; k < Math.round(L / 0.3); k++) { const x = -L / 2 + k * 0.3; for (const [q, e] of [[y - 1.0, 0.2], [y + 0.52, 0.2]]) flatFront(m, [[Math.min(L / 2, x + 0.02), q], [Math.min(L / 2, x + 0.17), q], [Math.min(L / 2, x + 0.27), q + e], [Math.min(L / 2, x + 0.12), q + e]], z, k % 2 ? 0x2b2730 : 0xffd23f); }
      dot(m, 0, y, z, 0.46, 0xf6e3bd, { sides: 20 }); paw(m, 0, y, z - 0.004, 0.62, 0xc4382f, 10);
      m.use('glow'); letters(m, 'CLOSED', 0, y - 0.72, z - 0.01, 0xff6a4a, { size: 0.2, bar: 0.016 });
    });
    m.use('metal').box(0, h - 0.06, 0, L + 0.1, 0.26, t * 2 + 0.16, 0x3b4a5c, { bevel: 0.03 }); for (const q of [-1, 1]) m.box(q * (L / 2 + 0.02), 0, 0, 0.12, h, t * 2 + 0.06, 0x3b4a5c, { bevel: 0.015 });
  });
}

// ---------------------------------------------------------------- moving parts

const builder = (seed, fn) => { const m = new MeshBuilder({ seed }); fn(m); return m.build(); };
/** Bronze bell on a rope. The origin is the hook. */
const bell = (seed, cloth) => builder(seed, (m) => {
  m.use('straw').rod([0, 0, 0], [0, -0.16, 0], 0.022, 0xe3c98c, { sides: 6 });
  turned(m.use('metal'), 0, -0.86, 0, [[0, 0.33], [0.03, 0.345], [0.07, 0.315], [0.2, 0.27], [0.46, 0.235], [0.6, 0.19], [0.68, 0.1], [0.72, 0.05]], 0xc98f3a, { sides: 20, lid: 0xc98f3a });
  m.lathe(0, -0.86, 0, [[0.6, 0.15], [0.05, 0.29], [0, 0.33]], 0x5a3a1c, { sides: 20, open: true }); for (const y of [-0.68, -0.44]) m.lathe(0, y, 0, [[0, y < -0.5 ? 0.282 : 0.25], [0.02, y < -0.5 ? 0.292 : 0.258], [0.04, y < -0.5 ? 0.276 : 0.245]], 0xf0c060, { sides: 20, open: true });
  for (const yaw of [0, 180]) m.at(0, -0.6, 0, yaw, () => paw(m.use('metal'), 0, 0, -0.285, 0.2, 0xffdf8a, 8));
  m.ball(0, -0.88, 0, 0.06, 0.07, 0.06, 0x7a5426, { sides: 8, rings: 5 }); m.use('straw').rod([0, -0.93, 0], [0, -1.32, 0], 0.018, 0xe3c98c, { sides: 5 });
  m.use('cloth').lathe(0, -1.5, 0, [[0, 0.055], [0.12, 0.05], [0.2, 0.02]], cloth, { sides: 7 });
});
export function buildMoving(layout) {
  const out = layout.bells.map((b, i) => ({ id: 'bell' + i, mesh: bell(i + 1, [0xe2483d, 0x4fae9c, 0xf0b23a][i]), x: b.x, y: b.y + 2.42, z: b.z, yaw: b.yaw, swing: [0.5, 0, 0.12] }));
  const p = layout.solids.find((s) => s.style === 'plinth'), W = 0xf1ebdf;
  // The lucky cat waves
  out.push({ id: 'paw', x: p.x - 0.52, y: p.y + p.h + 1.12, z: p.z + 0.12, yaw: 180, swing: [0.34, 0, 0], mesh: builder(3, (m) => {
    turned(m.use('clay'), 0, -0.08, 0, [[0, 0.15], [0.12, 0.185], [0.6, 0.16], [0.86, 0.15]], W, { sides: 12 }); m.ball(0, 0.92, -0.05, 0.21, 0.19, 0.2, W, { sides: 14, rings: 9 }); m.use('cloth').lathe(0, 0.5, 0, [[0, 0.172], [0.05, 0.185], [0.1, 0.17]], 0xc0342f, { sides: 12, open: true });
    m.at(0, 0.96, -0.24, { pitch: -12 }, () => { m.use('paint'); paw(m, 0, 0, -0.022, 0.26, 0xff9f94, 8); });
  }) });
  // Radar dish on the mast, windmills on the terrace, kites on their strings
  const mast = layout.solids.find((s) => s.style === 'mast');
  out.push({ id: 'radar', x: mast.x, y: mast.y + 8.4, z: mast.z, yaw: 0, spin: [0, 0.8, 0], mesh: builder(4, (m) => { m.use('metal').box(0, 0, -0.42, 1.5, 0.42, 0.06, 0xe4e0d8, { bevel: 0.015 }).box(0, 0.12, -0.2, 0.1, 0.1, 0.44, 0x5a5562, { bevel: 0 }); m.use('paint').box(0, 0.16, -0.455, 1.5, 0.1, 0.012, 0xd0432f, { bevel: 0 }); }) });
  const mill = (c) => builder(5, (m) => { for (let k = 0; k < 6; k++) m.at(0, 0, 0, { roll: k * 60 }, () => { m.use('paper').tri([0, 0.03, -0.02], [-0.21, 0.36, -0.03], [0.02, 0.44, -0.09], c[k % c.length]).tri([0.02, 0.44, -0.09], [-0.21, 0.36, -0.03], [0, 0.03, -0.02], shade(c[k % c.length], -0.2)).tri([0, 0.03, -0.02], [0.02, 0.44, -0.09], [0.06, 0.2, -0.04], shade(c[k % c.length], 0.2)).tri([0.06, 0.2, -0.04], [0.02, 0.44, -0.09], [0, 0.03, -0.02], shade(c[k % c.length], 0.1)); }); lathe(m.use('metal'), 0, 0, -0.03, [[0, 0.06], [0.08, 0.05]], C.gold, { sides: 9 }); });
  for (const [x, z, y, yaw, s, c] of [[20.68, -9.2, 1.75 + 3.72, 60, -1.9, [0xe2483d, 0xffd23f]], [9.32, -9.2, 1.75 + 3.52, -40, 2.3, [0x4fa6b8, 0xf6f0e2]], [9.32, -20.8, 1.75 + 3.72, 200, 1.7, [0xff8a4a, 0xffd23f, 0x57b45c]]]) out.push({ id: 'mill' + x + z, x: x - Math.sin((yaw * Math.PI) / 180) * 0.12, y, z: z - Math.cos((yaw * Math.PI) / 180) * 0.12, yaw, spin: [0, 0, s], mesh: mill(c) });
  const flying = (dx, dy, dz, s, a, b) => builder(6, (m) => { m.use('straw').line(sag([0, 0, 0], [dx, dy - 0.2 * s, dz], 0.6, 8), 0.007, 0xf3efe6, { sides: 3 }); kite(m, dx, dy, dz, s, a, b, { yaw: 180 + (Math.atan2(dx, dz) * 180) / Math.PI, roll: 8 }); m.use('glow'); });
  out.push({ id: 'kite0', x: 20.6, y: 2.6, z: -12.4, yaw: 0, swing: [0.03, 0.05, 0.04], mesh: flying(6, 7.5, -5, 2.2, 0xe2483d, 0xffd23f) }, { id: 'kite1', x: 18, y: 2.6, z: -9.0, yaw: 0, swing: [0.04, 0.04, 0.03], mesh: flying(5, 9, 4, 1.8, 0x4fc0d8, 0xf6f0e2) }, { id: 'kite2', x: 9.5, y: 2.6, z: -17.4, yaw: 0, swing: [0.03, 0.04, 0.05], mesh: flying(-3, 8, -7, 2, 0xb98af0, 0xff8a5a) });
  return out;
}
