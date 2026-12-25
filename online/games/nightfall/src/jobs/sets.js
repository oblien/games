// Backdrops for the windows of the toy machines. They never move, so panel.js keeps them as pictures. Owner: jobs.
import { C, INK, TAU, at, shape, patch, stroke, round, oval, block, bolt, dark, light, mix } from './art.js';

const down = (g, k, stops) => {
  const v = g.createLinearGradient(0, k.y, 0, k.y + k.h);
  stops.forEach((c, i) => v.addColorStop(i / (stops.length - 1), c));
  return v;
};
const fill = (g, k, style) => patch(g, style, (p) => p.rect(k.x - 1, k.y - 1, k.w + 2, k.h + 2));

/** Open water with sun shafts, sand and weeds. */
export function sea(g, k, { top = '#35c4e0', deep = '#0a4a80', sand = true, seed = 1 } = {}) {
  fill(g, k, down(g, k, [top, mix(top, deep, 0.55), deep]));
  for (const [x, w] of [[0.08, 0.1], [0.34, 0.16], [0.68, 0.09]]) patch(g, 'rgba(255,255,255,.11)', (p) => (p.moveTo(k.X(x), k.y - 1), p.lineTo(k.X(x + w), k.y - 1), p.lineTo(k.X(x + w + 0.3), k.Y(1.02)), p.lineTo(k.X(x + 0.1), k.Y(1.02)), p.closePath()));
  if (!sand) return;
  for (let i = 0; i < 6; i++) {
    const x = k.X([0.05, 0.13, 0.88, 0.95, 0.8, 0.2][i]), h = k.h * [0.36, 0.22, 0.3, 0.42, 0.16, 0.14][(i + seed) % 6], c = i % 2 ? '#0f6b74' : '#0d5a78';
    patch(g, c, (p) => (p.moveTo(x - 2.6, k.Y(1.02)), p.bezierCurveTo(x - 6, k.Y(1) - h * 0.5, x + 3, k.Y(1) - h * 0.6, x - 1, k.Y(1) - h), p.bezierCurveTo(x + 7, k.Y(1) - h * 0.6, x - 1, k.Y(1) - h * 0.4, x + 3, k.Y(1.02)), p.closePath()));
  }
  patch(g, '#e9c986', (p) => (p.moveTo(k.x - 1, k.Y(1.02)), p.lineTo(k.x - 1, k.Y(0.93)), p.bezierCurveTo(k.X(0.3), k.Y(0.88), k.X(0.55), k.Y(0.98), k.X(1.01), k.Y(0.91)), p.lineTo(k.X(1.01), k.Y(1.02)), p.closePath()));
  patch(g, '#f7e2ae', (p) => (p.moveTo(k.x - 1, k.Y(0.945)), p.bezierCurveTo(k.X(0.3), k.Y(0.895), k.X(0.55), k.Y(0.995), k.X(1.01), k.Y(0.925)), p.lineTo(k.X(1.01), k.Y(0.94)), p.bezierCurveTo(k.X(0.55), k.Y(1.01), k.X(0.3), k.Y(0.912), k.x - 1, k.Y(0.96)), p.closePath()));
  for (let i = 0; i < 7; i++) patch(g, i % 2 ? '#d5ae66' : '#fff3cf', (p) => oval(p, k.X(0.08 + i * 0.14), k.Y(0.965 + (i % 3) * 0.008), 1.3, 0.7));
}
/** Painted steel wall with seams and rivets. */
export function metal(g, k, color = '#2c5c93', { seams = 3, stripes = false } = {}) {
  fill(g, k, down(g, k, [light(color, 0.14), color, dark(color, 0.2)]));
  for (let i = 1; i < seams; i++) {
    const x = k.X(i / seams);
    patch(g, 'rgba(7,23,51,.32)', (p) => p.rect(x - 0.5, k.y, 1, k.h));
    patch(g, 'rgba(255,255,255,.14)', (p) => p.rect(x + 0.5, k.y, 0.7, k.h));
  }
  for (let i = 0; i < seams; i++) for (const v of [0.05, 0.95]) for (const u of [0.13, 0.87]) patch(g, 'rgba(7,23,51,.4)', (p) => oval(p, k.X((i + u) / seams), k.Y(v), 1.1)), patch(g, 'rgba(255,255,255,.28)', (p) => oval(p, k.X((i + u) / seams) - 0.2, k.Y(v) - 0.3, 0.7));
  if (stripes) hazard(g, k.x - 1, k.Y(1) - 5, k.w + 2, 6);
}
/** Yellow and navy stripes. */
export function hazard(g, x, y, w, h) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  patch(g, C.yellow, (p) => p.rect(x, y, w, h));
  for (let i = -1; i < w / 7 + 1; i++) patch(g, '#122a55', (p) => (p.moveTo(x + i * 7, y + h), p.lineTo(x + i * 7 + h, y), p.lineTo(x + i * 7 + h + 3.5, y), p.lineTo(x + i * 7 + 3.5, y + h), p.closePath()));
  g.restore();
}
/** Dark glass of a monitor inside the window, x y = top left. */
export function monitor(g, x, y, w, h, { glass = '#06263a', grid = 'rgba(99,248,229,.16)', step = 6, frame = '#17335f' } = {}) {
  shape(g, frame, (p) => round(p, x - 2.4, y - 2.4, w + 4.8, h + 5.6, 5), 1.5);
  patch(g, light(frame, 0.24), (p) => round(p, x + 2, y - 1.7, w - 4, 1, 0.5));
  shape(g, glass, (p) => round(p, x, y, w, h, 3.4), 1);
  if (!step) return;
  stroke(g, grid, 0.4, (p) => {
    for (let u = x + step; u < x + w - 1; u += step) p.moveTo(u, y + 1), p.lineTo(u, y + h - 1);
    for (let v = y + step; v < y + h - 1; v += step) p.moveTo(x + 1, v), p.lineTo(x + w - 1, v);
  });
}
/** Reflection on a monitor or a glass, drawn last. */
export const shine = (g, x, y, w, h) => patch(g, 'rgba(255,255,255,.1)', (p) => (p.moveTo(x + w * 0.08, y + h), p.lineTo(x + w * 0.42, y), p.lineTo(x + w * 0.62, y), p.lineTo(x + w * 0.28, y + h), p.closePath()));
/** Thick pipe between points, with rings. */
export function pipe(g, color, width, points, rings = []) {
  const line = (p) => points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  stroke(g, INK, width + 3, line);
  stroke(g, color, width, line);
  stroke(g, light(color, 0.5), width * 0.2, (p) => points.forEach(([x, y], i) => (i ? p.lineTo(x - width * 0.22, y - width * 0.22) : p.moveTo(x - width * 0.22, y - width * 0.22))));
  for (const [x, y, flat] of rings) block(g, flat ? x - width * 0.75 : x - 2, flat ? y - 2 : y - width * 0.75, flat ? width * 1.5 : 4, flat ? 4 : width * 1.5, 1.4, dark(color, 0.12), { line: 1.2, lip: 1 });
}
export { INK, TAU, at, oval, bolt, fill, down };
