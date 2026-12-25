import { reliefTexture } from '/home/games/online/games/katun-3d/src/engine/textures.js';
const t = reliefTexture().image.data, q = (a, p) => a[Math.floor(p * (a.length - 1))];
for (let c = 0; c < 4; c++) { const a = []; for (let i = c; i < t.length; i += 4) a.push(t[i] / 255); a.sort((x, y) => x - y); console.log('rgba'[c], [0, .02, .05, .1, .25, .5, .75, .9, .95, .98, 1].map((p) => q(a, p).toFixed(2)).join(' ')); }
