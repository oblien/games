// Things that lie, roll, fly and pile up: plain geometries for instanced meshes. Origin at the middle of what touches the ground.
import { FINISH, TAU, tint } from '../../engine/kit.js';
import { Sculpt } from '../sculpt.js';

const HAY = 0xeec052, STRAW = 0xf8dc86, BARK = 0x7b5434, CUT = 0xe0ba84, RIND = 0xe0a63c, CHEESE = 0xf5d67c;

function hay(s, k = 1) {
  s.finish = FINISH.plain;
  // A stook of hay: fat in the middle, tied with a string, straw sticking out at both ends
  s.lathe([[0.0, 0.3 * k, 0.3 * k], [0.12 * k, 0.4 * k, 0.4 * k], [0.24 * k, 0.33 * k, 0.33 * k], [0.36 * k, 0.4 * k, 0.4 * k], [0.46 * k, 0.24 * k, 0.24 * k]], (i, c, up) => tint([0xc9922f, HAY, 0xe2ad42, STRAW, STRAW][i + (up ? 1 : 0)], ((c * 7) % 5) * 0.035 - 0.07), 11);
  s.lathe([[0.215 * k, 0.348 * k, 0.348 * k], [0.265 * k, 0.348 * k, 0.348 * k]], 0x9a4f2c, 11);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4, r = 0.31 * k, x = Math.sin(a), z = Math.cos(a), up = i % 2 ? 0.44 : 0.05;
    s.tri([x * r - z * 0.05, up * k, z * r + x * 0.05], [x * r + z * 0.05, up * k, z * r - x * 0.05], [x * (r + 0.19 * k), (up + (i % 2 ? 0.12 : -0.03)) * k, z * (r + 0.19 * k)], i % 3 ? STRAW : 0xd59d38);
  }
}
function log(s) {
  s.finish = FINISH.plank;
  s.rod([-0.55, 0.17, 0], [0.55, 0.17, 0], 0.17, 0.16, BARK, 8, CUT);
  s.finish = FINISH.plain;
  s.rod([-0.553, 0.17, 0], [-0.56, 0.17, 0], 0.1, 0.1, tint(CUT, -0.2), 7, tint(CUT, -0.2));
  s.rod([0.553, 0.17, 0], [0.56, 0.17, 0], 0.1, 0.1, tint(CUT, -0.2), 7, tint(CUT, -0.2));
  s.finish = FINISH.plank;
  s.rod([0.18, 0.28, 0.03], [0.24, 0.43, 0.09], 0.05, 0.035, BARK, 5, CUT);
}
function stone(s) {
  s.finish = FINISH.limestone;
  s.oval(0, 0.2, 0, 0.32, 0.23, 0.28, 0xbab6aa, 7, 5, 0.18);
}
/** Lies on its side at rest: a disc with a rind, a brand and one slice line. Radius 0.42 */
function wheel(s, r = 0.42, h = 0.27) {
  s.finish = FINISH.plaster ?? FINISH.plain;
  s.lathe([[0, r * 0.94, r * 0.94], [h * 0.12, r, r], [h * 0.88, r, r], [h, r * 0.93, r * 0.93]], [tint(RIND, -0.2), RIND, tint(RIND, 0.12)], 18);
  s.lathe([[h, r * 0.93, r * 0.93], [h + 0.012, r * 0.86, r * 0.86], [h + 0.012, 0.02, 0.02]], [tint(CHEESE, 0.1), CHEESE], 18);
  s.lathe([[-0.012, 0.02, 0.02], [-0.012, r * 0.86, r * 0.86], [0, r * 0.94, r * 0.94]], [CHEESE, CHEESE], 18);
  // A sun as brand, so that rolling is visible
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU, c = i ? 0xcf8a2c : 0xa8401f;
    for (const y of [h + 0.017, -0.017]) s.tri([Math.sin(a) * r * 0.72, y, Math.cos(a) * r * 0.72], [Math.sin(a + 0.28) * r * 0.24, y, Math.cos(a + 0.28) * r * 0.24], [Math.sin(a - 0.28) * r * 0.24, y, Math.cos(a - 0.28) * r * 0.24], c);
  }
}
function milk(s) {
  s.finish = FINISH.plank;
  s.lathe([[0, 0.15, 0.15], [0.3, 0.2, 0.2]], [0x9a6a3c, 0xb27c47], 10);
  s.finish = FINISH.plain;
  s.lathe([[0.26, 0.186, 0.186], [0.285, 0.02, 0.02]], 0xfdfaf0, 10);
  for (const y of [0.06, 0.22]) s.lathe([[y, 0.165 + y * 0.16, 0.165 + y * 0.16], [y + 0.035, 0.17 + y * 0.16, 0.17 + y * 0.16]], 0x5d6570, 10);
  s.tube([...Array(6)].map((_, i) => [Math.cos((i / 5) * Math.PI) * 0.19, 0.29 + Math.sin((i / 5) * Math.PI) * 0.2, 0]), Array(6).fill(0.014), 0x5d6570, 4);
}
function salt(s) {
  s.finish = FINISH.limestone;
  s.box(0, 0.2, 0, 0.42, 0.4, 0.36, 0xf7eef2, 0.3, 0xffffff, 0xe6d3da);
  s.finish = FINISH.plain;
  s.rod([0, -0.02, 0], [0, 0.6, 0], 0.04, 0.035, 0x9b6b3c, 6);
  s.oval(0.12, 0.42, 0.05, 0.1, 0.07, 0.09, 0xffffff, 6, 3);
}
function slipper(s) {
  s.oval(0, 0.09, 0.05, 0.14, 0.11, 0.26, 0xc2413a, 9, 5);
  s.oval(0, 0.03, 0.05, 0.145, 0.04, 0.265, 0x6d2b2b, 9, 3);
  s.oval(0, 0.2, 0.2, 0.075, 0.07, 0.075, 0xfaf3e2, 6, 4);
  s.oval(0, 0.13, -0.05, 0.1, 0.07, 0.11, 0xf3e2c6, 7, 4);
}
function snowball(s) {
  s.oval(0, 0.16, 0, 0.18, 0.17, 0.18, 0xf6fafd, 8, 5, 0.06);
}
function torch(s) {
  s.finish = FINISH.plank;
  s.rod([0, 0.08, -0.35], [0, 0.08, 0.3], 0.035, 0.04, 0x6d4526, 6);
  s.finish = FINISH.plain;
  s.oval(0, 0.1, 0.36, 0.085, 0.085, 0.12, 0x3b2a20, 7, 4);
  s.finish = FINISH.embers;
  s.oval(0, 0.16, 0.38, 0.1, 0.14, 0.1, 0xffa63c, 7, 4);
}
function hat(s) {
  s.lathe([[0, 0.27, 0.26], [0.12, 0.29, 0.28]], 0x1d1c26, 12);
  s.lathe([[0.115, 0.295, 0.285], [0.16, 0.29, 0.28], [0.185, 0.23, 0.23], [0.19, 0.03, 0.03]], [0xa8332a, 0xc4432f, 0xd85a42], 12);
}
/** One layer of the big haystack, about 0.35 m thick, wavy rim. Radius 1, scaled per layer. */
function layer(s) {
  const wave = (k, y, r) => s.ring(y, r, r, 0, 0, 0, 16).map(([x, z0, z], i) => [x * (1 + 0.03 * Math.sin(i * 2.7 + k)), z0 + 0.03 * Math.sin(i * 3.9 + k), z * (1 + 0.03 * Math.sin(i * 2.7 + k))]);
  s.surface([wave(0, -0.07, 1.02), wave(1, 0.06, 1.04), wave(2, 0.26, 0.93), wave(3, 0.38, 0.8)], (r, c, up) => tint([0xb47a26, 0xd9a03a, 0xf0c65c, 0xf7d77a][r + (up ? 1 : 0)], ((c * 5) % 7) * 0.025 - 0.07));
  s.cap(s.ring(0.375, 0.8, 0.8, 0, 0, 0, 12), 0xf3cc68);
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236 + 0.2, x = Math.sin(a), z = Math.cos(a);
    s.tri([x * 1.0 - z * 0.05, 0.1, z * 1.0 + x * 0.05], [x * 1.0 + z * 0.05, 0.1, z * 1.0 - x * 0.05], [x * 1.13, -0.06 + (i % 3) * 0.05, z * 1.13], i % 2 ? 0xffe293 : 0xc78e30);
  }
}
/** Cap of the stack: a cone with a pole and a tuft */
function peak(s) {
  s.lathe([[-0.04, 1.02, 1.02], [0.12, 0.98, 0.98], [0.5, 0.55, 0.55], [0.8, 0.14, 0.14], [0.86, 0.03, 0.03]], (r, c, up) => tint([0xd9a03a, 0xefc356, 0xf8da80, 0xfde9a4, 0xfde9a4][r + (up ? 1 : 0)], ((c * 5) % 7) * 0.02 - 0.05), 14);
  s.finish = FINISH.post;
  s.rod([0, 0.6, 0], [0, 1.25, 0], 0.05, 0.04, 0x7a5433, 6, CUT);
}
function flame(s) {
  s.finish = FINISH.embers;
  // The shader lets everything above 0.3 dance
  s.lathe([[0.0, 0.24, 0.24], [0.25, 0.32, 0.32], [0.65, 0.22, 0.22], [1.05, 0.08, 0.08], [1.25, 0.01, 0.01]], [0xff7a1c, 0xff9a2e, 0xffbf45, 0xffe27a], 8);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; s.lathe([[0.0, 0.1, 0.1, Math.sin(a) * 0.24, Math.cos(a) * 0.24], [0.3, 0.12, 0.12, Math.sin(a) * 0.28, Math.cos(a) * 0.28], [0.75, 0.01, 0.01, Math.sin(a) * 0.16, Math.cos(a) * 0.16]], [0xff5a12, 0xff8a24], 6); }
}
/** A twinkle: dizzy heads, the golden lamb, finished work */
function spark(s) {
  s.finish = FINISH.lamp;
  for (const [ax, az] of [[1, 0], [0, 1]]) for (const w of [0, Math.PI / 2]) {
    const c = Math.cos(w), n = Math.sin(w), p = (u, v) => [ax * (u * c - v * n), u * n + v * c, az * (u * c - v * n)];
    s.tri(p(-1, 0), p(0, 0.2), p(1, 0), 0xffcf4a, 0xfff6cf, 0xffcf4a);
    s.tri(p(1, 0), p(0, -0.2), p(-1, 0), 0xffcf4a, 0xfff6cf, 0xffcf4a);
  }
}
export const GOODS = { spark, hay, log, stone, wheel, milk, salt, slipper, snowball, torch, hat, layer, peak, flame };
export function goodsGeometry(kind) {
  const s = new Sculpt();
  GOODS[kind](s);
  return s.plain();
}
