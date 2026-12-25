// node sheet.mjs out.jpg cols cellWidth file...
import sharp from '/home/games/node_modules/sharp/lib/index.js';
const [, , out, cols, cw, ...files] = process.argv;
const W = '/tmp/claude-0/s/473610495019/scratchpad/work/shared/stage/shots/';
const c = +cols, w = +cw;
const imgs = await Promise.all(files.map(async (f) => { const b = await sharp(W + f).resize({ width: w }).toBuffer({ resolveWithObject: true }); return b; }));
const rows = []; for (let i = 0; i < imgs.length; i += c) rows.push(imgs.slice(i, i + c));
let y = 0; const comp = [];
for (const r of rows) { const h = Math.max(...r.map((x) => x.info.height)); r.forEach((x, i) => comp.push({ input: x.data, left: i * (w + 8), top: y })); y += h + 8; }
await sharp({ create: { width: c * (w + 8) - 8, height: y - 8, channels: 3, background: '#ff00ff' } }).composite(comp).jpeg({ quality: 86 }).toFile(W + out);
