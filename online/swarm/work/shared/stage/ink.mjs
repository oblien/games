import { PALETTE } from '/home/games/online/shared/stage.js';
import { css } from '/home/games/online/shared/stage-css.js';
const f = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const L = (c) => { const [r, g, b] = Array.isArray(c) ? c : rgb(c); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const C = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a, b, p) => rgb(a).map((v, i) => v * p + rgb(b)[i] * (1 - p));
console.log('palette: white / dark #15131f');
for (const c of PALETTE) console.log(c, C(c, '#ffffff').toFixed(2), C(c, '#15131f').toFixed(2));
console.log('team and game colours');
for (const c of ['#ff4b5c', '#2f8dff', '#FFD368', '#ff7a2e', '#e0b25a', '#ffd23a', '#DCB97E', '#f9d01e', '#e66442']) console.log(c, 'white', C(c, '#ffffff').toFixed(2), 'dark', C(c, '#15131f').toFixed(2), 'cream', C(c, '#fdeec6').toFixed(2));
console.log('skins: accent / on, accent2 / white, good / white');
for (const skin of ['glass', 'comic', 'parchment', 'arcade', 'soft', 'neon']) {
  const block = css.slice(css.indexOf('.st[data-skin=' + skin + ']{'));
  const v = (n, d) => new RegExp('--st-' + n + ':(#[0-9a-f]{3,6})').exec(block.slice(0, 1700))?.[1] ?? d;
  const full = (c) => (c.length === 4 ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c);
  const [a, a2, on, good, bad, warn, info, dim] = [v('accent', '#7cf5d2'), v('accent2', '#6ea8ff'), v('on', '#08131f'), v('good', '#3ddc84'), v('bad', '#ff4d5e'), v('warn', '#ffb02e'), v('info', '#4db5ff'), v('dim', '')].map((c) => c && full(c));
  console.log(skin.padEnd(10), 'accent/on', C(a, on).toFixed(2), '| accent2/white', a2, C(a2, '#ffffff').toFixed(2), '| good/white', good, C(good, '#ffffff').toFixed(2), 'good/dark', C(good, '#15131f').toFixed(2), '| bad/white', C(bad, '#ffffff').toFixed(2), 'dim on white', dim && C(dim, '#ffffff').toFixed(2));
}
console.log('soft icons on white: mix with #2a1850');
for (const c of ['#35c98a', '#ff5f9e', '#ff9d2e', '#3da5ff', '#ff4f6d']) console.log(c, [1, .8, .72, .65, .58].map((p) => p + ':' + C(mix(c, '#2a1850', p), '#ffffff').toFixed(2)).join('  '));
console.log('parchment icons on #eedcb3: mix with #220000');
for (const c of ['#4c8a35', '#b3271c', '#c97a16', '#2e6d8f', '#a5301f', '#c99632', '#ffd368', '#ff7a2e']) console.log(c, [1, .8, .7, .6, .5].map((p) => p + ':' + C(mix(c, '#220000', p), '#eedcb3').toFixed(2)).join('  '));
for (const c of ['#8577a9', '#74659b', '#6a5a96', '#7a6ba0']) console.log('soft dim', c, 'on white', C(c, '#ffffff').toFixed(2), 'on #f3eefe', C(c, '#f3eefe').toFixed(2));
