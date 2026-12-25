// Interface art that is cut or composed from the captured set: node art/tools/ui.mjs
// Out (art/export/ui): Rubik.woff2, gate-frame.webp (the painted gate with a see-through opening, the live scene shows behind it),
//   portcullis.webp (the same iron grille, long enough to close the gate: it is the loading bar), panel.webp (nine-slice: wood, iron, gold), wood.webp (tile)
// The positions of the opening are repeated in src/ui/art.js (GATE), in shares of the picture.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { library } from '../../../../shared/build.mjs';

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '../export/ui'), source = library('claudecraft-arena/assets/ui');
mkdirSync(out, { recursive: true });
sharp.concurrency(2);
copyFileSync(join(source, 'fonts/Rubik.woff2'), join(out, 'Rubik.woff2'));

const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v));

// ---------------------------------------------------------------- the gate
// All measures in units of a 1280 x 720 picture.
const W = 1280, H = 720;
const raw = await sharp(join(source, 'laster.webp')).resize(W, H).removeAlpha().raw().toBuffer();
const px = (x, y) => (Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * 3;
const light = (x, y) => Math.max(raw[px(x, y)], raw[px(x, y) + 1], raw[px(x, y) + 2]);
/** 1 on the iron bars, 0 on sky and stone. Thin lit edges of the bars count as iron. */
const iron = (x, y) => {
  let v = 0;
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) v = Math.max(v, 1 - smooth(70, 118, light(x + dx, y + dy)));
  return v;
};
const opening = [[386, 105], [427, 70], [456, 42], [485, 12], [512, 0], [772, 0], [797, 12], [829, 42], [857, 72], [892, 105], [897, 150], [900, 250], [902, 400], [903, 442], [377, 442], [378, 380], [380, 250], [383, 150]];
const hole = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><polygon points="${opening.join(' ')}" fill="#fff"/></svg>`)).flatten({ background: '#000' }).blur(0.6).greyscale().raw().toBuffer();
const frame = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const i = y * W + x, inside = hole[i] / 255;
    let keep = 1 - inside;
    if (inside > 0 && y < 146) keep = Math.max(keep, iron(x, y) * inside); // the raised grille stays in front of the sky
    if (y > 396) keep = Math.max(keep, smooth(404, 441, y)); // painted sand meets the real sand
    frame.set([raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], Math.round(keep * 255)], i * 4);
  }
await sharp(frame, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 80, alphaQuality: 90, effort: 5 }).toFile(join(out, 'gate-frame.webp'));

// The grille: the cell between the two cross bars again and again, then the lower bar with its spikes.
const left = 366, width = 554, cell = [15, 72.5], tail = [72.5, 146], cells = 7, scale = 1.25;
const big = await sharp(join(source, 'laster.webp')).resize(Math.round(W * scale), Math.round(H * scale)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const gw = Math.round(width * scale), rowH = Math.round((cell[1] - cell[0]) * scale), tailH = Math.round((tail[1] - tail[0]) * scale), gh = rowH * cells + tailH;
const grille = Buffer.alloc(gw * gh * 4);
const at = (x, y) => (Math.min(big.info.height - 1, Math.max(0, y)) * big.info.width + x) * 3;
const lum = (x, y) => Math.max(big.data[at(x, y)], big.data[at(x, y) + 1], big.data[at(x, y) + 2]);
for (let y = 0; y < gh; y++)
  for (let x = 0; x < gw; x++) {
    const sy = y < rowH * cells ? Math.round(cell[0] * scale) + (y % rowH) : Math.round(tail[0] * scale) + (y - rowH * cells), sx = Math.round(left * scale) + x;
    let a = 0;
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) a = Math.max(a, 1 - smooth(70, 112, lum(sx + dx, sy + dy)));
    const i = at(sx, sy);
    grille.set([big.data[i], big.data[i + 1], big.data[i + 2], Math.round(a * 255)], (y * gw + x) * 4);
  }
await sharp(grille, { raw: { width: gw, height: gh, channels: 4 } }).webp({ quality: 76, alphaQuality: 85, effort: 5 }).toFile(join(out, 'portcullis.webp'));

// ---------------------------------------------------------------- wood and iron
const world = join(here, '../export/world/tusk');
/** Dark, quiet wood with horizontal grain. Seamless, because the source is. */
const wood = await sharp(join(world, 'tre_c.webp')).rotate(90).resize(256, 256).modulate({ saturation: 0.62, brightness: 0.36 }).linear(0.82, 5).png().toBuffer();
await sharp(wood).webp({ quality: 72, effort: 5 }).toFile(join(out, 'wood.webp'));
const S = 192, C = 48;
const tile = (await sharp(wood).resize(S - 2 * C, S - 2 * C).png().toBuffer()).toString('base64');
const metal = (await sharp(join(world, 'iron_c.webp')).resize(S, S).modulate({ saturation: 0.5, brightness: 1.15 }).png().toBuffer()).toString('base64');
/** The pyramid stud of the painted gate. */
const stud = (x, y, r) => `<g transform="translate(${x} ${y})"><path d="M0 ${-r - 3}L${r + 3} 0L0 ${r + 3}L${-r - 3} 0Z" fill="#0c0705"/><path d="M0 ${-r}L${r} 0L0 0Z" fill="#8d8375"/><path d="M0 ${-r}L${-r} 0L0 0Z" fill="#c3b8a3"/><path d="M0 ${r}L${r} 0L0 0Z" fill="#231e1a"/><path d="M0 ${r}L${-r} 0L0 0Z" fill="#4c453d"/></g>`;
const ring = (inset, r, paint) => `<rect x="${inset}" y="${inset}" width="${S - inset * 2}" height="${S - inset * 2}" rx="${r}" fill="${paint}"/>`;
const patches = [];
for (let y = -1; y < 3; y++) for (let x = -1; x < 3; x++) patches.push(`<image x="${C + x * (S - 2 * C)}" y="${C + y * (S - 2 * C)}" width="${S - 2 * C}" height="${S - 2 * C}" href="data:image/png;base64,${tile}"/>`);
const panel = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">
<defs>
 <linearGradient id="i" x2="0" y2="1"><stop stop-color="#8b8173"/><stop offset=".5" stop-color="#564e45"/><stop offset="1" stop-color="#2b2622"/></linearGradient>
 <linearGradient id="g" x2="0" y2="1"><stop stop-color="#fbe7a6"/><stop offset=".45" stop-color="#d3a044"/><stop offset="1" stop-color="#7d5018"/></linearGradient>
 <clipPath id="band"><path clip-rule="evenodd" d="M3 17a14 14 0 0 1 14-14h${S - 34}a14 14 0 0 1 14 14v${S - 34}a14 14 0 0 1-14 14h-${S - 34}a14 14 0 0 1-14-14zM17 17v${S - 34}h${S - 34}v-${S - 34}z"/></clipPath>
 <clipPath id="in"><rect x="23" y="23" width="${S - 46}" height="${S - 46}" rx="5"/></clipPath>
 <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
</defs>
${ring(0, 17, '#0b0604')}${ring(3, 14, 'url(#i)')}
<g clip-path="url(#band)" opacity=".5"><image width="${S}" height="${S}" href="data:image/png;base64,${metal}"/></g>
<rect x="4.5" y="4.5" width="${S - 9}" height="${S - 9}" rx="13" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.5"/>
${ring(15, 8, '#0b0604')}${ring(17, 7, 'url(#g)')}${ring(20.5, 5.5, '#120a05')}
<g clip-path="url(#in)">${patches.join('')}<rect x="17" y="17" width="${S - 34}" height="${S - 34}" rx="10" fill="none" stroke="#050201" stroke-opacity=".85" stroke-width="16" filter="url(#soft)"/><rect x="23" y="23" width="${S - 46}" height="2" fill="#000" opacity=".5"/></g>
${[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => `<g transform="translate(${x ? S : 0} ${y ? S : 0}) scale(${x ? -1 : 1} ${y ? -1 : 1})"><path d="M2 14a12 12 0 0 1 12-12h28l-6 9 -6 6v7l-13 13h-7l-6 6 -8 6z" fill="#0b0604"/><path d="M4 15a11 11 0 0 1 11-11h24l-5 7 -6 6v6l-11 11h-6l-7 6z" fill="${y ? '#3b352f' : '#6f665a'}"/></g>${stud(x ? S - 16 : 16, y ? S - 16 : 16, 8)}`).join('')}
</svg>`;
await sharp(Buffer.from(panel)).webp({ quality: 88, alphaQuality: 95, effort: 5 }).toFile(join(out, 'panel.webp'));
console.log('interface art written');
