import { cssOf, css } from '/home/games/online/shared/stage-css.js';
import { SKINS } from '/home/games/online/shared/stage.js';
const strip = (t) => t.replace(/"[^"]*"|'[^']*'|url\([^)]*\)/g, '');
for (const s of SKINS) {
  const lines = cssOf(s).split('\n');
  const bad = lines.map((l, i) => [i, l, (strip(l).match(/\(/g) || []).length - (strip(l).match(/\)/g) || []).length]).filter((x) => x[2]);
  console.log(s, bad.map((x) => x[0] + ' ' + x[2] + ' ' + x[1].slice(0, 200)));
}
console.log((strip(css).match(/\(/g) || []).length, (strip(css).match(/\)/g) || []).length);
