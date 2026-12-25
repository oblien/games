// contact sheet of all pictures with sharp, no browser
import sharp from '/home/games/node_modules/sharp/lib/index.js';
import * as A from '/home/games/online/games/odbrana-3d/src/ui/art.js';
const only = process.argv[2] ?? 'all', out = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/odbrana-3d/';
const tiles = [], W = 1240;
let x = 8, y = 8, row = 0, bg = '';
const add = (svg, size, back = '#2a221b') => {
  if (x + size > W) (x = 8), (y += row + 8), (row = 0);
  const inner = svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${size}" height="${size}" color="#fff0ce" `);
  tiles.push(`<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${back}" rx="10"/>` + inner);
  x += size + 8;
  row = Math.max(row, size);
};
const br = () => { x = 8; y += row + 8; row = 0; };
if (only === 'all' || only === 'heroes') {
  for (let i = 0; i < 8; i++) add(A.heroFace(i), only === 'heroes' ? 290 : 146, '#5b4a35');
  if (only === 'all') { br(); for (const m of ['laugh', 'sad', 'sleep']) for (let i = 0; i < 8; i++) add(A.heroFace(i, m), 44, '#5b4a35'); }
}
if (only === 'all' || only === 'things') {
  br(); for (let i = 0; i < 8; i++) add(A.buildingPic(i), 146, '#f1dfb8');
  br(); for (let i = 0; i < 8; i++) add(A.buildingPic(i), 44, '#2a221b');
  br(); for (const k of A.SHEET.units) add(A.unitPic(k), 110, '#3b3026');
  add(A.emblem(0), 90); add(A.emblem(1), 90); add(A.cardBack(), 90);
  br(); for (let i = 0; i < 8; i++) add(A.prankPic(i), 146, '#6b2318');
}
if (only === 'all' || only === 'icons') { br(); for (const k of A.ICONS) add(A.icon(k), only === 'icons' ? 90 : 40); }
const H = y + row + 8;
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#171310"/>${tiles.join('')}</svg>`)).jpeg({ quality: 90 }).toFile(out + 'sheet-' + only + '.jpg');
console.log(W, H);
