// node zoom.mjs out.jpg scale file left top width height [file left top width height ...]
import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json');
const sharp = require('sharp');
const [out, scale, ...rest] = process.argv.slice(2), k = Number(scale), comps = []; let y = 0, w = 0;
for (let i = 0; i < rest.length; i += 5) {
  const [f, l, t, wi, h] = [rest[i], ...rest.slice(i + 1, i + 5).map(Number)];
  comps.push({ input: await sharp(f).extract({ left: l, top: t, width: wi, height: h }).resize(wi * k, h * k, { kernel: 'nearest' }).toBuffer(), left: 0, top: y });
  y += h * k + 6; w = Math.max(w, wi * k);
}
await sharp({ create: { width: w, height: y, channels: 3, background: '#f0f' } }).composite(comps).jpeg({ quality: 90 }).toFile(out);
