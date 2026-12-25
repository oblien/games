import sharp from '/home/games/node_modules/sharp/lib/index.js';
const d='/home/games/online/games/nightfall/';
for (const [f,w] of [['art/chase.png',1100],['art/reef.png',900],['art/equipment.png',900],['docs/21-reef-killer.jpg',900]])
  await sharp(d+f).resize(w).jpeg({quality:80}).toFile(f.split('/')[1].replace(/\.\w+$/,'')+'-s.jpg');
