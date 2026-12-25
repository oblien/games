// average colour of a rectangle of a picture: node avg.mjs file x y w h [...]
import sharp from '/home/games/node_modules/sharp/lib/index.js';
const [, , file, ...n] = process.argv;
for (let k = 0; k < n.length; k += 4) {
  const [left, top, width, height] = n.slice(k, k + 4).map(Number);
  const cut = await sharp(file).extract({ left, top, width, height }).png().toBuffer(), { channels } = await sharp(cut).stats();
  console.log(file.split('/').pop(), [left, top, width, height].join(','), 'mean', '#' + channels.slice(0, 3).map((c) => Math.round(c.mean).toString(16).padStart(2, '0')).join(''), 'stdev', channels.slice(0, 3).map((c) => Math.round(c.stdev)).join(' '));
}
