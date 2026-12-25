// contact sheet of patterns and emblems, no browser
import { bakeMarks } from '/home/games/online/games/rainbow-mower/src/view/world/patterns.js';
import sharp from '/home/games/node_modules/sharp/lib/index.js';
console.time('bake'); const { data, size } = bakeMarks(); console.timeEnd('bake');
const W = size * 8, out = Buffer.alloc(W * size * 2);
for (let l = 0; l < 16; l++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) out[((l >> 3) * size + y) * W + (l % 8) * size + x] = data[l * size * size + y * size + x];
await sharp(out, { raw: { width: W, height: size * 2, channels: 1 } }).png().toFile('marks.png');
