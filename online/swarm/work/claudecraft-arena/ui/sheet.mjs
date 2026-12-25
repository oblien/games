import { createRequire } from 'node:module';
import { readdirSync } from 'node:fs';
const require = createRequire('/home/games/online/games/claudecraft-arena/package.json');
const sharp = require('sharp');
const [dir, out, cw, across, ...files] = process.argv.slice(2);
const list = files.map((f) => dir + '/' + f), m = await sharp(list[0]).metadata(), w = Number(cw), h = Math.round((m.height * w) / m.width), a = Number(across);
const layers = await Promise.all(list.map(async (p, i) => ({ input: await sharp(p).resize(w, h).toBuffer(), left: (i % a) * (w + 8), top: Math.floor(i / a) * (h + 8) })));
await sharp({ create: { width: a * (w + 8), height: Math.ceil(list.length / a) * (h + 8), channels: 3, background: '#ff00ff' } }).composite(layers).jpeg({ quality: 88 }).toFile(out);
