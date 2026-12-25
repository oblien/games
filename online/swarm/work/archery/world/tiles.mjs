import { createRequire } from 'node:module';
const sharp = createRequire('/home/games/online/games/archery/build.mjs')('sharp'), E = '/home/games/online/games/archery/art/export/world/';
const list = ['limestone', 'limestone-n', 'slate', 'oak', 'meadow', 'earth', 'timber', 'sunCourt-ground'];
const tiles = await Promise.all(list.map(async (n, i) => ({ input: await sharp(E + n + '.webp').resize(350, 350).toBuffer(), left: (i % 4) * 350, top: Math.floor(i / 4) * 350 })));
await sharp({ create: { width: 1400, height: 700, channels: 3, background: '#000' } }).composite(tiles).jpeg({ quality: 82 }).toFile(process.argv[2]);
