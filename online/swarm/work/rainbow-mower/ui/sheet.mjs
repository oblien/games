import sharp from '/home/games/node_modules/sharp/lib/index.js';
const [, , out, cols, ...names] = process.argv, C = +cols;
const ims = await Promise.all(names.map(async (n) => ({ n, ...(await sharp(n).metadata()) })));
const w = Math.max(...ims.map((i) => i.width)) + 8, h = Math.max(...ims.map((i) => i.height)) + 8;
await sharp({ create: { width: w * C, height: h * Math.ceil(ims.length / C), channels: 3, background: '#222' } }).composite(ims.map((i, k) => ({ input: i.n, left: (k % C) * w, top: Math.floor(k / C) * h }))).png().toFile(out);
