import sharp from '/home/games/node_modules/sharp/lib/index.js';
import { goodsGeometry } from '/home/games/online/games/store-clerk/src/view/world/goods.js';
import { iconPixels } from '/home/games/online/games/store-clerk/src/view/world/raster.js';
const size = 96, list = [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0],[9,0],[10,0],[11,0],[11,3],[11,9],[12,0],[13,0],[14,0],[15,0],[16,0],[17,0],[11,8],[11,5],[11,10],[11,2]];
const parts = [];
let t0 = performance.now(), tris = [];
for (const [i, [t, a]] of list.entries()) {
  const g = goodsGeometry(t, a); tris.push(t + ':' + g.index.count / 3);
  const p = iconPixels(g, size, t);
  parts.push({ input: Buffer.from(p.data), raw: { width: size, height: size, channels: 4 }, left: (i % 8) * size, top: Math.floor(i / 8) * size });
}
console.log('ms', Math.round(performance.now() - t0), tris.join(' '));
await sharp({ create: { width: size * 8, height: size * Math.ceil(list.length / 8), channels: 4, background: '#fff4de' } }).composite(parts).jpeg({ quality: 90 }).toFile(process.argv[2]);
