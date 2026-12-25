import { createRequire } from 'node:module';
const sharp = createRequire('/home/games/online/games/archery/build.mjs')('sharp');
await sharp('/home/games/online/games/archery/art/export/world/sheet.webp').flatten({ background: '#7a5cc0' }).resize(1400).jpeg({ quality: 80 }).toFile(process.argv[2]);
