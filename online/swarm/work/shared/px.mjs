import { createRequire } from 'node:module';
const sharp = createRequire('/home/games/node_modules/x.js')('sharp');
async function mean(file, ox, oy, boxes) { const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const out = {}; for (const [name, x, y, w, h] of boxes) { const s = [0, 0, 0]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let c = 0; c < 3; c++) s[c] += data[((oy + y + j) * info.width + ox + x + i) * 3 + c]; out[name] = s.map((v) => Math.round(v / w / h)).join(','); } return out; }
const boxes = [['skytop', 560, 30, 60, 20], ['hill', 230, 240, 50, 20], ['crown', 150, 245, 30, 30], ['crownlow', 130, 285, 30, 8], ['roof', 235, 310, 30, 8], ['grass', 560, 420, 60, 20], ['path', 620, 418, 30, 8]];
console.log('ultra', await mean('out/ultra.png', 0, 0, boxes));
console.log('ink  ', await mean('out/ink.png', 0, 0, boxes));
console.log('high ', await mean('out/ink.png', 800, 0, boxes));
