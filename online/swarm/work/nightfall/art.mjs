import sharp from '/home/games/node_modules/sharp/lib/index.js';
import { mkdirSync, statSync } from 'node:fs';
const dir = '/home/games/online/games/nightfall/art/package/hud/';
mkdirSync(dir, { recursive: true });
await sharp('/home/games/online/games/nightfall/art/chase.png').resize(1600).webp({ quality: 80, effort: 6 }).toFile(dir + 'chase.webp');
console.log(statSync(dir + 'chase.webp').size);
const meta = await sharp('/home/games/online/games/nightfall/art/chase.png').metadata();
console.log(meta.width, meta.height);
