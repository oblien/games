// Packs the textures of the scenery: node tools/world/textures.mjs <folder with the pictures of paint.mjs>
//   sheet.webp   every cut-out picture (leaves, bark, ivy, banners, firs, grass) on one 2048 x 1024 sheet
//   limestone slate oak meadow earth timber .webp and their relief -n.webp, from the painted tiles of the original
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { library } from '../../../../shared/build.mjs';
import { SHEET } from './geo.mjs';
const sharp = createRequire(import.meta.url)('sharp');

const from = path.resolve(process.argv[2] ?? 'paint'), out = path.resolve(import.meta.dirname, '../../art/export/world');
fs.mkdirSync(out, { recursive: true });

/** Colour flows out under the transparent parts, so that small mip levels do not get dark rims. */
async function bleed(input, w, h) {
  const src = await sharp(input).ensureAlpha().resize(w, h, { fit: 'fill' }).raw().toBuffer(), raw = Buffer.from(src);
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < raw.length; i += 4) if (raw[i + 3] > 128) (r += raw[i]), (g += raw[i + 1]), (b += raw[i + 2]), n++;
  const mean = [r / (n || 1), g / (n || 1), b / (n || 1)];
  const layers = [];
  for (const s of [2, 6, 18]) layers.push(await sharp(src, { raw: { width: w, height: h, channels: 4 } }).blur(s).raw().toBuffer());
  for (let i = 0; i < raw.length; i += 4) {
    if (raw[i + 3] > 40) continue;
    const l = layers.find((x) => x[i + 3] > 12);
    for (let a = 0; a < 3; a++) raw[i + a] = l ? l[i + a] : mean[a];
  }
  return raw;
}
const files = { wood: 'wood', grass: 'grass', leaf: 'leaf', firs: 'firs', vine: 'vine', hang0: 'hang0', hang1: 'hang1', hang2: 'hang2', flag0: 'flag0', flag1: 'flag1', flag2: 'flag2' };
const W = SHEET.W, H = SHEET.H, rgb = Buffer.alloc(W * H * 3, 128), alpha = Buffer.alloc(W * H);
async function put(name, input) {
  const [x, y, w, h] = SHEET[name], raw = await bleed(input, w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const s = (j * w + i) * 4, d = (y + j) * W + x + i; rgb[d * 3] = raw[s]; rgb[d * 3 + 1] = raw[s + 1]; rgb[d * 3 + 2] = raw[s + 2]; alpha[d] = raw[s + 3]; }
}
for (const [name, file] of Object.entries(files)) await put(name, path.join(from, file + '.png'));
await put('white', await sharp({ create: { width: 128, height: 128, channels: 4, background: '#ffffffff' } }).png().toBuffer());
// The old sign picture: four signs 256 x 128 on top, two banners 128 x 256 below (ATLAS in town/textures.js)
const cell = (x, y, w, h) => sharp(path.join(from, 'signs.png')).extract({ left: x, top: y, width: w, height: h }).png().toBuffer();
const atlas = JSON.parse(process.env.SIGNS ?? 'null') ?? { bow: [0, 0, 256, 128], b: [256, 0, 256, 128], c: [0, 128, 256, 128], d: [256, 128, 256, 128], bannerRed: [0, 256, 128, 256], bannerBlue: [128, 256, 128, 256] };
await put('red', await cell(...atlas.bannerRed));
await put('blue', await cell(...atlas.bannerBlue));
const row = await sharp({ create: { width: 1024, height: 128, channels: 4, background: '#00000000' } }).composite(await Promise.all(Object.entries(atlas).filter(([k]) => !k.startsWith('banner')).slice(0, 4).map(async ([, c], i) => ({ input: await cell(...c), left: i * 256, top: 0 })))).png().toBuffer();
await put('signs', row);
// Coverage never drops to zero: encoders throw away the colour of fully transparent pixels.
const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) (rgba[i * 4] = rgb[i * 3]), (rgba[i * 4 + 1] = rgb[i * 3 + 1]), (rgba[i * 4 + 2] = rgb[i * 3 + 2]), (rgba[i * 4 + 3] = Math.max(2, alpha[i]));
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 80, alphaQuality: 70, smartSubsample: true, effort: 5 }).toFile(out + '/sheet.webp');

const tile = (name) => library('archery/assets/tex/painted/' + name + '.jpg');
for (const [name, size, q] of [['limestone', 1024, 84], ['slate', 512, 84], ['oak', 1024, 82], ['meadow', 1024, 82], ['earth', 512, 82]]) await sharp(tile(name)).resize(size, size).webp({ quality: q, effort: 5 }).toFile(out + '/' + name + '.webp');
for (const [name, size, q] of [['limestone-n', 1024, 78], ['slate-n', 512, 74], ['oak-n', 512, 80], ['meadow-n', 512, 64]]) await sharp(tile(name)).resize(size, size).webp({ quality: q, effort: 5 }).toFile(out + '/' + name + '.webp');
await sharp(path.join(from, 'timber.png')).resize(512, 512).webp({ quality: 82, effort: 6 }).toFile(out + '/timber.webp');
let total = 0;
for (const f of fs.readdirSync(out).filter((f) => f.endsWith('.webp'))) { const s = fs.statSync(out + '/' + f).size; total += s; console.log(f.padEnd(24), (s / 1024).toFixed(0) + ' KB'); }
console.log('textures', (total / 1024).toFixed(0) + ' KB');
