import { createRequire } from 'node:module';
const require = createRequire('/home/games/package.json');
const sharp = require('sharp');
for (const f of process.argv.slice(2)) { const s = await sharp(f).stats(), m = await sharp(f).metadata(); console.log(f.split('/').slice(-2).join('/'), m.width, m.height, m.channels, s.channels.map(c=>c.min+'..'+c.max+' ~'+c.mean.toFixed(0)).join(' | ')); }
