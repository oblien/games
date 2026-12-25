// node join.mjs out.jpg height a.jpg b.jpg ... : pictures side by side
import { createRequire } from 'node:module';
const sharp = createRequire('/home/games/online/package.json')('sharp');
const [out, h, ...files] = process.argv.slice(2);
const parts = await Promise.all(files.map(async (f) => { const b = await sharp(f).resize({ height: Number(h) }).toBuffer(); return { b, w: (await sharp(b).metadata()).width }; }));
let x = 0;
const total = parts.reduce((s, p) => s + p.w + 6, 0);
await sharp({ create: { width: total, height: Number(h), channels: 3, background: '#000' } }).composite(parts.map((p) => { const at = { input: p.b, left: x, top: 0 }; x += p.w + 6; return at; })).jpeg({ quality: 88 }).toFile(out);
