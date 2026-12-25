import sharp from '/home/games/node_modules/sharp/lib/index.js';
const [file, x, y, w, h, scale, out] = process.argv.slice(2);
await sharp(file).extract({ left: +x, top: +y, width: +w, height: +h }).resize(Math.round(w * scale)).jpeg({ quality: 90 }).toFile(out);
