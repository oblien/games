import { screen } from './tone.mjs';
import { linear } from '/home/games/online/games/claudecraft-arena/src/fx/colors.js';
const SAND = [0.62, 0.27, 0.07], SNOW = [0.8, 0.84, 0.9];
const C = {
  impact: ['#a2490f', '#ffb14e', 1.12, '#fff0c8', 1.7],
  ember: ['#7d1202', '#ff5208', 1.12, '#ffbe4a', 1.55],
  fire: ['#8c1503', '#ff6a06', 1.12, '#ffd25a', 1.6],
  storm: ['#01536e', '#14d6c4', 1.12, '#c9fff4', 1.7],
  wind: ['#3f8f98', '#b7efe9', 1.0, '#ffffff', 1.6],
  violet: ['#1d0740', '#8440ff', 1.15, '#dcbcff', 1.7],
  shadow: ['#0a0214', '#46168f', 0.9, '#b483ff', 1.6],
  acid: ['#0c3504', '#55c81e', 1.15, '#c4ff8e', 1.5],
  frost: ['#0b3a9a', '#2f9dff', 1.12, '#cdf1ff', 1.6],
  arcane: ['#260b96', '#6a48ff', 1.2, '#d5c6ff', 1.7],
  holy: ['#8a4a00', '#ffab1c', 1.12, '#fff0be', 1.7],
  cluck: ['#7a0f50', '#ff3fb0', 1.12, '#ffd2ee', 1.6],
  heal: ['#0a6b34', '#4fdc74', 1.1, '#e4ffe6', 1.5],
  coin: ['#7a4200', '#ffb52a', 1.12, '#ffe9ae', 1.6],
  yolk: ['#a34a00', '#ff9d10', 1.05, '#ffe2a0', 1.4],
  red: ['#5c0a04', '#ff2f1a', 1.12, '#ffb090', 1.6],
  blue: ['#0a2470', '#3584ff', 1.12, '#c4deff', 1.6],
  steel: ['#46557a', '#b9c9e8', 1.05, '#ffffff', 1.6],
  white: ['#7f889c', '#e6eeff', 1.08, '#ffffff', 1.9],
  hush: ['#3b4300', '#E8FF3A', 1.0, '#E8FF3A', 1.35],
};
console.log('name      edge    body    core    | body: over sand .1 .35 .7 | over snow .35 | alpha .75 on sand add .1');
for (const [n, [e, b, k, c, h]] of Object.entries(C)) {
  const B = linear(b, k), on = (G, x) => B.map((v, i) => v + G[i] * x), mixd = B.map((v, i) => v * 0.75 + SAND[i] * (1 - 0.75 * 0.9));
  console.log(n.padEnd(9), screen(linear(e)), screen(B), screen(linear(c, h)), '|', screen(on(SAND, 0.1)), screen(on(SAND, 0.35)), screen(on(SAND, 0.7)), '|', screen(on(SNOW, 0.35)), '|', screen(mixd));
}
