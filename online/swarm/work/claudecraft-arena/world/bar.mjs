// Quick check of the barricade without a browser: draws front, side and top as dots shaded by the normal.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { library } from '/home/games/online/shared/build.mjs';
import * as G from '/home/games/online/games/claudecraft-arena/art/tools/world-geometry.mjs';
const require = createRequire('/home/games/package.json'), sharp = require('sharp');
const src = await G.readMeshes(join(library('claudecraft-arena/assets'), 'world/arena.glb'));
const code = readFileSync('/home/games/online/games/claudecraft-arena/art/tools/world.mjs', 'utf8');
const body = code.slice(code.indexOf('/** One part of a mesh in its own space'), code.indexOf('/** The original flattens far hills'));
const make = new Function('parts', 'cut', 'placed', 'simplify', 'merge', body + '\nreturn barricade;')(G.parts, G.cut, G.placed, G.simplify, G.merge);
const b = make(src), W = 520, all = [['wood', [150, 92, 48]], ['trim', [226, 208, 176]]];
console.log('wood', G.triangles(b.wood), 'trim', G.triangles(b.trim));
const out = Buffer.alloc(W * 3 * W * 3, 40), depth = new Float32Array(W * 3 * W).fill(-1e9), k = W / 4.6;
let lo = 9, reach = 0, high = 0;
for (const [name, rgb] of all) { const g = b[name]; for (let i = 0; i < g.pos.length; i += 3) { lo = Math.min(lo, g.pos[i + 1]); high = Math.max(high, g.pos[i + 1]); reach = Math.max(reach, Math.hypot(g.pos[i], g.pos[i + 2])); }
  for (let t = 0; t < g.idx.length; t += 3) for (const [view, map] of [[0, (p) => [p[0], p[1], p[2]]], [1, (p) => [-p[2], p[1], p[0]]], [2, (p) => [p[0], -p[2] + 1.7, p[1]]]]) {
    const v = [0, 1, 2].map((j) => map([0, 1, 2].map((c) => g.pos[g.idx[t + j] * 3 + c]))), n = [0, 1, 2].map((c) => g.nor[g.idx[t] * 3 + c]), col = [0, 1, 2].map((c) => g.col[g.idx[t] * 4 + c]);
    const S = v.map(([x, y, z]) => [view * W + W / 2 + x * k, W - 40 - y * k, z]), area = (S[1][0] - S[0][0]) * (S[2][1] - S[0][1]) - (S[1][1] - S[0][1]) * (S[2][0] - S[0][0]);
    if (Math.abs(area) < 1e-6) continue;
    const x0 = Math.max(view * W, Math.floor(Math.min(...S.map((q) => q[0])))), x1 = Math.min(view * W + W - 1, Math.ceil(Math.max(...S.map((q) => q[0])))), y0 = Math.max(0, Math.floor(Math.min(...S.map((q) => q[1])))), y1 = Math.min(W - 1, Math.ceil(Math.max(...S.map((q) => q[1]))));
    const light = 0.35 + 0.65 * Math.max(0, n[0] * -0.6 + n[1] * 0.62 + n[2] * 0.5);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const w1 = ((x - S[0][0]) * (S[2][1] - S[0][1]) - (y - S[0][1]) * (S[2][0] - S[0][0])) / area, w2 = ((S[1][0] - S[0][0]) * (y - S[0][1]) - (S[1][1] - S[0][1]) * (x - S[0][0])) / area; if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue; const d = S[0][2] + (S[1][2] - S[0][2]) * w1 + (S[2][2] - S[0][2]) * w2, at = y * W * 3 + x; if (d > depth[at]) { depth[at] = d; for (let c = 0; c < 3; c++) out[at * 3 + c] = Math.min(255, rgb[c] * light * Math.min(1.3, col[c] * 1.39)); } }
  } }
console.log('lowest', lo.toFixed(2), 'highest', high.toFixed(2), 'reach', reach.toFixed(2));
await sharp(out, { raw: { width: W * 3, height: W, channels: 3 } }).jpeg({ quality: 88 }).toFile('/tmp/claude-0/s/473610495019/scratchpad/work/claudecraft-arena/world/bar.jpg');
