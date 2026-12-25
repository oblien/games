// What a linear colour looks like on the screen: exposure 1.05, neutral tone mapping, sRGB, grade of the Tusk Ring
import { RAMPS } from '/home/games/online/games/claudecraft-arena/src/fx/colors.js';
export function screen([r, g, b], { exposure = 1.05, sat = 1.08, con = 1.07, gain = [1, 0xf6 / 255, 0xe8 / 255], lift = [10 / 255, 10 / 255, 18 / 255] } = {}) {
  let c = [r, g, b].map((v) => v * exposure);
  const x = Math.min(...c), off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  c = c.map((v) => v - off);
  const peak = Math.max(...c), start = 0.76;
  if (peak >= start) {
    const d = 1 - start, np = 1 - (d * d) / (peak + d - start);
    c = c.map((v) => (v * np) / peak);
    const g2 = 1 - 1 / (0.15 * (peak - np) + 1);
    c = c.map((v) => v + (np - v) * g2);
  }
  c = c.map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
  c = c.map((v, i) => Math.max(0, v * (gain[i] - lift[i]) + lift[i]));
  c = c.map((v) => (v - 0.5) * con + 0.5);
  const l = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  c = c.map((v) => l + (v - l) * sat);
  return '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
}
const SAND = [0.62, 0.27, 0.07];
if (process.argv[1].endsWith('tone.mjs')) {
  console.log('ramp        edge     body     core   | body over sand add .35 / 1');
  for (const [name, [a, b, c]] of Object.entries(RAMPS)) {
    const over = (k) => b.map((v, i) => v + SAND[i] * k);
    console.log(name.padEnd(10), screen(a), screen(b), screen(c), '|', screen(over(0.35)), screen(over(1)), ' body', b.map((v) => v.toFixed(2)).join(' '), ' core', c.map((v) => v.toFixed(2)).join(' '));
  }
}
