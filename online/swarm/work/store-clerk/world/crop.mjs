// node crop.mjs in.jpg out.jpg x y w h scale
import sharp from '/home/games/node_modules/sharp/lib/index.js';
const [a, b, x, y, w, h, k = 2] = process.argv.slice(2).map((v, i) => (i > 1 ? Number(v) : v));
await sharp(a).extract({ left: x, top: y, width: w, height: h }).resize(Math.round(w * k), Math.round(h * k), { kernel: 'nearest' }).jpeg({ quality: 92 }).toFile(b);
