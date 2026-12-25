import { readFileSync } from 'node:fs';
import { unpack } from '/home/games/online/games/archery/src/view/actors/unpack.js';
const b = readFileSync('/home/games/online/games/archery/art/export/heroes/rig.bin'); const { head } = await unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const line = (a) => a.filter((_, i) => i % Math.ceil(a.length / 14) === 0).map((v) => v.toFixed(2)).join(' ');
for (const k of ['Roll', 'Death']) { console.log(k, 'ground', head.ground[k] && line(head.ground[k].c), head.ground[k]?.c.length); for (const h in head.heroes) console.log('  ', h, line(head.heroes[h].lift[k]), head.heroes[h].lift[k].length); }
for (const k in head.ground) console.log(k, line(head.ground[k].c), head.ground[k].lead);
