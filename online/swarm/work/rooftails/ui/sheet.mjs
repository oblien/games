// node sheet.mjs out.jpg height a.jpg b.jpg ... : pictures side by side
import { createRequire } from 'node:module';
const sharp = createRequire('/home/games/online/shared/build.mjs')('sharp');
const [out, height, ...files] = process.argv.slice(2), H = +height, LIMIT = +(process.env.LIMIT ?? 1950);
const pics = await Promise.all(files.map(async (f) => { const p = sharp(f).resize({ height: H }), { data, info } = await p.jpeg({ quality: 90 }).toBuffer({ resolveWithObject: true }); return { data, w: info.width }; }));
let x = 0, y = 0, W = 0; const at = [];
for (const p of pics) { if (x && x + p.w > LIMIT) { x = 0; y += H + 8; } at.push({ input: p.data, left: x, top: y }); x += p.w + 8; W = Math.max(W, x); }
await sharp({ create: { width: W, height: y + H, channels: 3, background: '#777' } }).composite(at).jpeg({ quality: 86 }).toFile(out);
console.log(out, W, y + H);
