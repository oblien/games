import sharp from 'sharp';
const [out, cols, ...names] = process.argv.slice(2);
const n = +cols, w = Math.floor(1800 / n);
const tiles = await Promise.all(names.map(async (f) => sharp(f + '.png').resize({ width: w - 8 }).toBuffer({ resolveWithObject: true })));
const rows = []; let y = 0; const comp = [];
for (let i = 0; i < tiles.length; i += n) { const row = tiles.slice(i, i + n); row.forEach((t, j) => comp.push({ input: t.data, left: j * w, top: y })); y += Math.max(...row.map((t) => t.info.height)) + 8; }
await sharp({ create: { width: 1800, height: y, channels: 3, background: '#111' } }).composite(comp).jpeg({ quality: 88 }).toFile(out);
