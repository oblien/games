// The toy drawings of the mini games: thick navy ink, candy colours, a lip of shadow below and a shine above. Canvas 2D, no pictures. Owner: jobs.
// Everything is drawn around 0, 0 and about 20 units wide. at(g, x, y, scale, turn, fn) puts it somewhere.
import { COLORS, HATS } from '../data/looks.js';

export const TAU = Math.PI * 2;
export const INK = '#071733';
export const C = {
  ink: INK, yellow: '#ffcf2e', amber: '#f0981d', cream: '#fff4d2', aqua: '#4fe3e0', teal: '#17a3b8', ice: '#c9fbf6', deep: '#0b2f5c', night: '#0a1d3f', coral: '#ff6f61', brick: '#c93f4b', pink: '#ff8fb8', rose: '#e0578f',
  lime: '#8be04e', leaf: '#3ea64a', violet: '#a480ff', plum: '#6b45c9', steel: '#8fb3d6', slate: '#4c6c98', white: '#ffffff', brown: '#b57643', wood: '#e2a55c', red: '#ff4d4d', green: '#46e08a',
};
export const HUES = [C.yellow, C.aqua, C.coral, C.lime, C.violet, C.pink];

const two = (n) => Math.round(n).toString(16).padStart(2, '0');
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mixed = new Map();
/** Colour between two hex colours. */
export function mix(a, b, k) {
  const key = a + b + ((k * 50) | 0);
  let v = mixed.get(key);
  if (!v) {
    const p = rgb(a), q = rgb(b);
    mixed.set(key, (v = '#' + p.map((c, i) => two(c + (q[i] - c) * k)).join('')));
  }
  return v;
}
export const dark = (hex, k = 0.32) => mix(hex, '#0a1a4a', k);
export const light = (hex, k = 0.45) => mix(hex, '#ffffff', k);

export function at(g, x, y, s, turn, fn) {
  g.save();
  g.translate(x, y);
  if (turn) g.rotate(turn);
  if (Array.isArray(s)) g.scale(s[0], s[1]);
  else if (s !== 1) g.scale(s, s);
  fn(g);
  g.restore();
}
/** Fill a path and give it an ink line. */
export function shape(g, fill, draw, line = 1.5) {
  g.beginPath();
  draw(g);
  if (line) {
    g.lineWidth = line * 2;
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.stroke();
  }
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
}
/** Path without ink, for details inside a shape. */
export function patch(g, fill, draw) {
  g.beginPath();
  draw(g);
  g.fillStyle = fill;
  g.fill();
}
export function stroke(g, color, width, draw) {
  g.beginPath();
  draw(g);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = width;
  g.strokeStyle = color;
  g.stroke();
}
export const round = (g, x, y, w, h, r) => {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  g.moveTo(x + q, y);
  g.arcTo(x + w, y, x + w, y + h, q);
  g.arcTo(x + w, y + h, x, y + h, q);
  g.arcTo(x, y + h, x, y, q);
  g.arcTo(x, y, x + w, y, q);
  g.closePath();
};
export const oval = (g, x, y, rx, ry = rx, a = 0) => (g.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * rx), g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, TAU));

/** Chunky toy block: ink, dark lip below, colour, shine. x, y = top left. */
export function block(g, x, y, w, h, r, color, { line = 1.5, lip = 2.4, shine = 0.5 } = {}) {
  shape(g, dark(color), (p) => round(p, x, y, w, h, r), line);
  patch(g, color, (p) => round(p, x, y, w, h - lip, r));
  if (shine) patch(g, `rgba(255,255,255,${shine})`, (p) => round(p, x + r * 0.55, y + 1.3, Math.max(2, w - r * 1.1), Math.min(2.2, h * 0.14), 1.1));
}
/** Ball or round button. */
export function ball(g, x, y, r, color, { line = 1.5, lip = 0.14, shine = 0.65 } = {}) {
  shape(g, dark(color), (p) => oval(p, x, y, r), line);
  patch(g, color, (p) => oval(p, x, y - r * lip * 0.55, r * (1 - lip * 0.4), r * (1 - lip * 0.75)));
  if (shine) patch(g, `rgba(255,255,255,${shine})`, (p) => oval(p, x - r * 0.34, y - r * 0.46, r * 0.3, r * 0.17, -0.6));
}
export function bolt(g, x, y, r = 2.2, color = C.steel, turn = 0.6) {
  ball(g, x, y, r, color, { line: 0.9, shine: 0 });
  stroke(g, INK, 0.8, (p) => (p.moveTo(x - Math.cos(turn) * r * 0.55, y - Math.sin(turn) * r * 0.55), p.lineTo(x + Math.cos(turn) * r * 0.55, y + Math.sin(turn) * r * 0.55)));
}
export function eyes(g, x, y, r, gap, { look = [0, 0], shut = 0, mood = 'calm', ink = INK } = {}) {
  for (const s of [-1, 1]) {
    const ex = x + s * gap;
    if (mood === 'happy' || shut > 0.8) stroke(g, ink, r * 0.5, (p) => (mood === 'happy' ? p.arc(ex, y + r * 0.35, r * 0.72, Math.PI * 1.12, Math.PI * 1.88) : (p.moveTo(ex - r * 0.7, y), p.lineTo(ex + r * 0.7, y))));
    else if (mood === 'ouch') stroke(g, ink, r * 0.46, (p) => (p.moveTo(ex - s * r * 0.7, y - r * 0.6), p.lineTo(ex + s * r * 0.5, y), p.lineTo(ex - s * r * 0.7, y + r * 0.6)));
    else if (mood === 'dizzy') stroke(g, ink, r * 0.34, (p) => { for (let a = 0; a < 11; a += 0.6) p.lineTo(ex + Math.cos(a) * a * r * 0.085, y + Math.sin(a) * a * r * 0.085); });
    else {
      const big = mood === 'scared' ? 1.22 : 1;
      patch(g, ink, (p) => oval(p, ex, y, r * 0.82 * big, r * big * (1 - shut)));
      patch(g, '#fff', (p) => (oval(p, ex - r * 0.24 + look[0] * r * 0.24, y - r * 0.34 + look[1] * r * 0.24, r * 0.34 * big), oval(p, ex + r * 0.28 + look[0] * r * 0.2, y + r * 0.3 + look[1] * r * 0.2, r * 0.17)));
      if (mood === 'mad' || mood === 'focus') stroke(g, ink, r * 0.42, (p) => (p.moveTo(ex - s * r * 0.9, y - r * (mood === 'mad' ? 0.8 : 1.1)), p.lineTo(ex + s * r * 0.9, y - r * 1.35)));
    }
  }
}

/** Head of an axolotl, looking at us. mood: calm happy scared focus ouch dizzy mad. */
export function axo(g, colorIndex, { mood = 'calm', look = [0, 0], shut = 0, t = 0, hat = 0, talk = 0, neck = true } = {}) {
  const c = COLORS[colorIndex]?.hex ?? COLORS[0].hex, deep = dark(c, 0.28), gill = mix(c, '#ff4f8a', 0.42);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const a = -0.62 + k * 0.52 + Math.sin(t * 2.4 + k + s) * 0.06, len = 7.4 - k * 0.7, x = s * 8.4, y = -1.8 + k * 2.3, ex = x + s * Math.cos(a) * len, ey = y + Math.sin(a) * len;
    stroke(g, INK, 5.4, (p) => (p.moveTo(x, y), p.quadraticCurveTo(x + s * len * 0.6, y + Math.sin(a) * len * 0.2, ex, ey)));
    stroke(g, gill, 2.7, (p) => (p.moveTo(x, y), p.quadraticCurveTo(x + s * len * 0.6, y + Math.sin(a) * len * 0.2, ex, ey)));
  }
  if (neck) {
    shape(g, '#1d3157', (p) => round(p, -6.5, 5, 13, 10, 4));
    patch(g, C.yellow, (p) => round(p, -6.5, 9.4, 13, 2, 1));
  }
  shape(g, deep, (p) => oval(p, 0, 0, 10.6, 8.6));
  patch(g, c, (p) => oval(p, 0, -0.7, 10.3, 7.8));
  patch(g, 'rgba(255,255,255,.45)', (p) => oval(p, -3.6, -5.5, 3.6, 1.3, -0.25));
  patch(g, 'rgba(255,90,120,.42)', (p) => (oval(p, -7.2, 2.6, 1.9, 1.2), oval(p, 7.2, 2.6, 1.9, 1.2)));
  eyes(g, 0, -0.4, 2.3, 4.9, { look, shut, mood });
  if (talk > 0.05 || mood === 'scared' || mood === 'ouch') shape(g, '#8c1f3f', (p) => oval(p, 0, 4.2, 1.7, 0.6 + Math.max(talk, mood === 'calm' ? 0 : 0.8) * 1.6), 0.6);
  else stroke(g, INK, 1.05, (p) => (mood === 'focus' || mood === 'mad' ? (p.moveTo(-1.8, 4), p.lineTo(1.8, 3.7)) : p.arc(0, 2.1, 2.7, 0.5, Math.PI - 0.5)));
  hats(g, HATS[hat]?.id);
}
function hats(g, id) {
  if (id === 'hard' || id === 'captain') {
    shape(g, id === 'hard' ? C.yellow : '#f7f7ff', (p) => (p.moveTo(-6.6, -6), p.bezierCurveTo(-6.6, -14, 6.6, -14, 6.6, -6), p.closePath()));
    shape(g, id === 'hard' ? C.amber : '#1d3157', (p) => round(p, -8, -7.2, 16, 2.4, 1.2));
    if (id === 'hard') patch(g, 'rgba(255,255,255,.6)', (p) => oval(p, -2.6, -10, 1.9, 0.9, -0.4));
    else patch(g, C.yellow, (p) => oval(p, 0, -9, 1.5));
  } else if (id === 'party' || id === 'cone') {
    shape(g, id === 'cone' ? '#ff8a3c' : C.pink, (p) => (p.moveTo(-4.6, -6.6), p.lineTo(0, -17), p.lineTo(4.6, -6.6), p.closePath()));
    patch(g, '#fff', (p) => (p.moveTo(-3.3, -9.6), p.lineTo(3.3, -9.6), p.lineTo(2.3, -12), p.lineTo(-2.3, -12), p.closePath()));
  } else if (id === 'duck') at(g, 0, -11.4, 0.5, 0, (q) => duck(q));
  else if (id === 'halo') {
    stroke(g, INK, 3.4, (p) => p.ellipse(0, -11.5, 5.6, 1.9, 0, 0, TAU));
    stroke(g, '#ffe97a', 1.7, (p) => p.ellipse(0, -11.5, 5.6, 1.9, 0, 0, TAU));
  } else if (id === 'nose') ball(g, 0, 1.6, 2, C.red, { line: 0.8 });
  else if (id === 'bowl') stroke(g, 'rgba(201,251,246,.9)', 1.2, (p) => oval(p, 0, -1, 13.5, 12.4));
  else if (id === 'snorkel') stroke(g, C.coral, 2.2, (p) => (p.moveTo(8.6, 4), p.lineTo(11, -3), p.lineTo(10.6, -13)));
  else if (id === 'sock') at(g, 1, -10.5, 0.42, 1.4, (q) => sock(q, 0));
}

// ---- sea life and lost things ------------------------------------------------------------------------------------------

export const FISH = ['#ff9b3d', '#4fc3ff', '#ff6fa5', '#8be04e', '#ffd43a', '#b28cff'];
export function fish(g, look = 0, { t = 0, bite = 0, mood = 'calm' } = {}) {
  const c = FISH[look % FISH.length], w = Math.sin(t * 9) * 1.4;
  shape(g, dark(c, 0.2), (p) => (p.moveTo(-5.5, 0), p.quadraticCurveTo(-9.5, -5.4 + w, -12.4, -5.6 + w), p.quadraticCurveTo(-10.4, 0, -12.4, 5.6 + w), p.quadraticCurveTo(-9.5, 5.4 + w, -5.5, 0)));
  shape(g, dark(c, 0.2), (p) => (p.moveTo(-3, -4.8), p.quadraticCurveTo(1, -10.4, 4.4, -4.8)));
  shape(g, c, (p) => (p.moveTo(9.4, 0), p.bezierCurveTo(7.4, -7, -3, -7.4, -7.2, 0), p.bezierCurveTo(-3, 7.4, 7.4, 7, 9.4, 0)));
  patch(g, light(c, 0.55), (p) => (p.moveTo(8.2, 1.6), p.bezierCurveTo(4.6, 6.4, -2, 5.6, -5, 1.6), p.closePath()));
  patch(g, 'rgba(255,255,255,.55)', (p) => oval(p, 1.4, -3.7, 3.2, 0.9, -0.1));
  stroke(g, dark(c, 0.35), 1.1, (p) => p.arc(1.6, 0, 3.6, -1, 1));
  if (mood === 'dizzy') at(g, 5.4, -1, 1, 0, (q) => stroke(q, INK, 0.8, (p) => (p.moveTo(-1.3, -1.3), p.lineTo(1.3, 1.3), p.moveTo(1.3, -1.3), p.lineTo(-1.3, 1.3))));
  else patch(g, '#fff', (p) => oval(p, 5.2, -1.2, 2)), patch(g, INK, (p) => oval(p, 5.7, -1.1, 1.15));
  if (bite) shape(g, '#8c1f3f', (p) => oval(p, 8.6, 1.4, 1.2), 0.5);
}
export function boot(g, c = C.yellow) {
  shape(g, c, (p) => (p.moveTo(-6, -9), p.lineTo(2, -9), p.lineTo(2.2, 0), p.quadraticCurveTo(9.6, 0.6, 9.6, 6.6), p.lineTo(-6, 6.6), p.closePath()));
  patch(g, dark(c), (p) => (p.moveTo(-6, 3.4), p.lineTo(9, 3.4), p.lineTo(9.6, 6.6), p.lineTo(-6, 6.6), p.closePath()));
  shape(g, '#1d3157', (p) => round(p, -6.8, 6, 17.4, 3.2, 1.2), 1.2);
  shape(g, light(c), (p) => round(p, -7, -10.6, 10, 3.4, 1.4), 1.2);
  patch(g, 'rgba(255,255,255,.5)', (p) => round(p, -4.4, -5.6, 1.7, 7, 0.8));
}
export function sock(g, look = 0) {
  const c = [C.coral, C.aqua, C.violet][look % 3];
  shape(g, c, (p) => (p.moveTo(-4, -9.5), p.lineTo(3.4, -9.5), p.lineTo(3, 0), p.quadraticCurveTo(9.4, 2.4, 8.4, 6.8), p.quadraticCurveTo(6.4, 9.8, 0, 7.6), p.quadraticCurveTo(-5.4, 5.6, -4.4, 0), p.closePath()));
  patch(g, '#fff', (p) => (round(p, -4, -6.6, 7.4, 1.7, 0.5), round(p, -4.2, -3, 7.4, 1.7, 0.5)));
  patch(g, dark(c), (p) => oval(p, 5.4, 5.8, 2.6, 2));
}
export function can(g) {
  shape(g, C.steel, (p) => round(p, -5.6, -7.6, 11.2, 15.6, 2.4));
  patch(g, C.coral, (p) => p.rect(-5.6, -3.4, 11.2, 7.4));
  patch(g, '#fff', (p) => oval(p, 0, 0.4, 2.6));
  shape(g, light(C.steel, 0.5), (p) => oval(p, 0, -7.4, 5.6, 2), 1.2);
  shape(g, C.steel, (p) => oval(p, 3.6, -11, 3.6, 2.2, -0.7), 1);
  patch(g, 'rgba(255,255,255,.5)', (p) => p.rect(-4, -4.6, 1.6, 11));
}
export function bone(g) {
  shape(g, C.cream, (p) => (p.moveTo(-5, -1.6), p.lineTo(5, -1.6), p.bezierCurveTo(4.6, -5.4, 9.8, -5.4, 9.2, -1.6), p.bezierCurveTo(12.6, 0, 11.4, 4.6, 8, 3.2), p.bezierCurveTo(6.6, 6, 3.4, 4, 5, 1.6), p.lineTo(-5, 1.6), p.bezierCurveTo(-3.4, 4.6, -7.4, 6, -8, 3.2), p.bezierCurveTo(-11.4, 4.6, -12.6, 0, -9.2, -1.6), p.bezierCurveTo(-9.8, -5.4, -4.6, -5.4, -5, -1.6)));
  patch(g, '#fff', (p) => round(p, -5, -1.2, 9, 1, 0.5));
}
export function fishbone(g) {
  stroke(g, INK, 4.4, (p) => { p.moveTo(-9, 0); p.lineTo(5, 0); for (const x of [-4, -0.5, 3]) p.moveTo(x, -4.4), p.lineTo(x, 4.4); p.moveTo(-9, 0); p.lineTo(-11.6, -3.6); p.moveTo(-9, 0); p.lineTo(-11.6, 3.6); });
  stroke(g, C.cream, 1.9, (p) => { p.moveTo(-9, 0); p.lineTo(5, 0); for (const x of [-4, -0.5, 3]) p.moveTo(x, -4.4), p.lineTo(x, 4.4); p.moveTo(-9, 0); p.lineTo(-11.6, -3.6); p.moveTo(-9, 0); p.lineTo(-11.6, 3.6); });
  shape(g, C.cream, (p) => (p.moveTo(4, -4.4), p.quadraticCurveTo(12, -3, 11, 1.4), p.quadraticCurveTo(8, 5, 4, 4.4), p.closePath()));
  patch(g, INK, (p) => oval(p, 7, -0.8, 1.2));
}
export function duck(g) {
  shape(g, C.yellow, (p) => (p.moveTo(-10.4, -0.6), p.quadraticCurveTo(-6, 0.6, -1.2, 0), p.bezierCurveTo(-3.4, -3, -2.6, -9.8, 3, -9.8), p.bezierCurveTo(8, -9.8, 9, -3.6, 6.2, -0.8), p.bezierCurveTo(10, 2.4, 7.6, 8.4, 0.6, 8.4), p.bezierCurveTo(-7, 8.4, -10, 4.4, -10.4, -0.6)));
  shape(g, '#ff8a3c', (p) => (p.moveTo(7, -6.4), p.quadraticCurveTo(12, -6, 11.4, -3.8), p.quadraticCurveTo(9, -2.6, 6.8, -3.6), p.closePath()), 1.1);
  patch(g, INK, (p) => oval(p, 4, -6.2, 1.15));
  patch(g, '#fff', (p) => oval(p, 3.7, -6.6, 0.45));
  patch(g, dark(C.yellow, 0.22), (p) => (p.moveTo(-6, 2), p.quadraticCurveTo(-1.6, 7, 3, 2.6), p.quadraticCurveTo(-1, 2.8, -6, 2)));
  patch(g, 'rgba(255,255,255,.6)', (p) => oval(p, 1, -7.8, 1.7, 0.8, -0.5));
}
export function crabby(g, look = 0, { t = 0, mood = 'calm', dir = 1 } = {}) {
  const c = [C.coral, '#ff8a3c', C.rose, C.violet, C.teal, C.leaf][look % 6];
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const a = Math.sin(t * 22 + k * 2.1 + s) * 1.5, x = s * (5.4 + k * 0.9);
    stroke(g, INK, 3, (p) => (p.moveTo(x, 3), p.lineTo(x + s * 3.4, 4.4 + k * 0.7), p.lineTo(x + s * 3.8 + a, 9)));
    stroke(g, dark(c), 1.3, (p) => (p.moveTo(x, 3), p.lineTo(x + s * 3.4, 4.4 + k * 0.7), p.lineTo(x + s * 3.8 + a, 9)));
  }
  const up = mood === 'scared' ? -4.6 : Math.sin(t * 10) * 0.8;
  for (const s of [-1, 1]) {
    stroke(g, INK, 4.6, (p) => (p.moveTo(s * 7, 0), p.lineTo(s * 11, -4 + up)));
    stroke(g, c, 2, (p) => (p.moveTo(s * 7, 0), p.lineTo(s * 11, -4 + up)));
    shape(g, c, (p) => (p.moveTo(s * 11, -4.6 + up), p.bezierCurveTo(s * 7, -9 + up, s * 10, -14.6 + up, s * 13.4, -13 + up), p.lineTo(s * 12, -9.4 + up), p.lineTo(s * 15.4, -11 + up), p.bezierCurveTo(s * 17, -7 + up, s * 14.4, -4 + up, s * 11, -4.6 + up)), 1.3);
  }
  for (const s of [-1, 1]) stroke(g, INK, 2.6, (p) => (p.moveTo(s * 2.8, -3), p.lineTo(s * 3.2, -8)));
  shape(g, c, (p) => (p.moveTo(-9.6, 0), p.bezierCurveTo(-9.6, -7.6, 9.6, -7.6, 9.6, 0), p.bezierCurveTo(9, 6.6, -9, 6.6, -9.6, 0)));
  patch(g, 'rgba(255,255,255,.42)', (p) => oval(p, -3.4, -3.4, 3.4, 1.1, -0.2));
  patch(g, dark(c, 0.2), (p) => (oval(p, 5, 1.6, 1.3), oval(p, 6.6, -1, 0.9), oval(p, -6, 1.8, 1)));
  for (const s of [-1, 1]) shape(g, '#fff', (p) => oval(p, s * 3.2, -8.6, 2.5), 1.1), patch(g, INK, (p) => oval(p, s * 3.2 + dir * (mood === 'scared' ? 0 : 0.8), -8.4, mood === 'scared' ? 0.8 : 1.3));
  mood === 'scared' ? shape(g, '#7c1b38', (p) => oval(p, 0, 1.4, 1.8, 2.2), 0.7) : stroke(g, INK, 1, (p) => p.arc(0, 0.2, 2.6, 0.5, Math.PI - 0.5));
}
export function whale(g, { t = 0, wave = 0 } = {}) {
  const f = Math.sin(t * 2) * 1.6;
  shape(g, '#4a7bd0', (p) => (p.moveTo(-15, -1), p.quadraticCurveTo(-21, -2 + f, -25, -9 + f), p.quadraticCurveTo(-19, -9 + f, -18.4, -5 + f), p.quadraticCurveTo(-16, -11 + f, -10.6, -11.6 + f), p.quadraticCurveTo(-12.6, -5, -9, -4)));
  shape(g, '#5b91ea', (p) => (p.moveTo(-15.6, 0), p.bezierCurveTo(-10, -13, 17, -15, 19.6, 0.6), p.bezierCurveTo(20.4, 10, 6, 12.6, -2, 10.4), p.bezierCurveTo(-9, 8.4, -13, 4, -15.6, 0)));
  patch(g, '#e4f4ff', (p) => (p.moveTo(19.2, 2.6), p.bezierCurveTo(18, 11, 4, 11.8, -3, 9.6), p.bezierCurveTo(4, 8, 12, 5, 19.2, 2.6)));
  stroke(g, '#a9cdf2', 0.8, (p) => (p.moveTo(2, 10), p.lineTo(9, 6.4), p.moveTo(7, 10.4), p.lineTo(13, 6)));
  at(g, 1, 6, 1, 0.5 - wave * 1.9 - Math.sin(t * 11) * 0.35 * wave, (q) => shape(q, '#4a7bd0', (p) => (p.moveTo(0, -2.4), p.quadraticCurveTo(-3, 5, -8.6, 8), p.quadraticCurveTo(-1, 9, 4.4, 0.6), p.closePath())));
  patch(g, '#fff', (p) => oval(p, 12, -1.6, 2.2));
  patch(g, INK, (p) => oval(p, 12.4, -1.4, 1.4));
  patch(g, 'rgba(255,120,150,.5)', (p) => oval(p, 13.6, 2, 2, 1.1));
  stroke(g, INK, 1, (p) => p.arc(16.4, 1, 2.6, 0.7, 2.3));
  patch(g, 'rgba(255,255,255,.4)', (p) => oval(p, 2, -8.6, 6, 1.4, 0.02));
}

// ---- symbols ----------------------------------------------------------------------------------------------------------

const star = (p, r = 9, q = 4.1, n = 5) => { for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU - Math.PI / 2, k = i % 2 ? q : r; p.lineTo(Math.cos(a) * k, Math.sin(a) * k); } p.closePath(); };
const SYMBOLS = {
  star: ['#ffcf2e', (p) => star(p)],
  heart: ['#ff6fa5', (p) => (p.moveTo(0, 8), p.bezierCurveTo(-13, -1, -8, -10, 0, -4.4), p.bezierCurveTo(8, -10, 13, -1, 0, 8))],
  moon: ['#b28cff', (p) => (p.arc(0, 0, 8.4, 0.9, 5.0), p.bezierCurveTo(-2.6, -5, -2, 4.4, 5.2, 6.6), p.closePath())],
  drop: ['#4fc3ff', (p) => (p.moveTo(0, -9.4), p.bezierCurveTo(2, -4, 7.6, -1, 7.4, 3.4), p.bezierCurveTo(7, 10.4, -7, 10.4, -7.4, 3.4), p.bezierCurveTo(-7.6, -1, -2, -4, 0, -9.4))],
  shell: ['#ff9b6b', (p) => (p.moveTo(-2.4, 8), p.lineTo(-3.4, 5), p.bezierCurveTo(-13, 0, -7, -9, 0, -8.6), p.bezierCurveTo(7, -9, 13, 0, 3.4, 5), p.lineTo(2.4, 8), p.closePath())],
  bolt: ['#8be04e', (p) => (p.moveTo(2.6, -9.6), p.lineTo(-6.4, 1.2), p.lineTo(-0.6, 1.2), p.lineTo(-2.6, 9.6), p.lineTo(6.4, -2), p.lineTo(0.8, -2), p.closePath())],
};
export const symbolColor = (id) => SYMBOLS[id][0];
export function symbol(g, id, color = null, line = 1.5) {
  const [c, draw] = SYMBOLS[id];
  shape(g, color ?? c, draw, line);
  if (id === 'shell') stroke(g, dark(c, 0.3), 1, (p) => { for (const x of [-5, 0, 5]) p.moveTo(0, 5.4), p.lineTo(x, -5.4); });
  patch(g, 'rgba(255,255,255,.55)', (p) => oval(p, -2.8, -3.4, 1.8, 0.9, -0.7));
}
export const starPath = star;

// ---- kitchen, garden, tools --------------------------------------------------------------------------------------------

export function food(g, id) {
  if (id === 'noodles') {
    for (let k = 0; k < 4; k++) stroke(g, INK, 4.2, (p) => p.ellipse(0, -3 + k * 2.5, 7.6 - k * 0.5, 3.1, 0, 0, TAU));
    for (let k = 3; k >= 0; k--) stroke(g, k % 2 ? '#ffe08a' : '#ffd05c', 2.1, (p) => p.ellipse(0, -3 + k * 2.5, 7.6 - k * 0.5, 3.1, 0, 0, TAU));
  } else if (id === 'egg') {
    shape(g, '#fffdf4', (p) => (p.moveTo(-9, 1), p.bezierCurveTo(-10, -6, -3, -9.6, 1, -7.4), p.bezierCurveTo(7, -9.4, 11.4, -2, 8.4, 2.4), p.bezierCurveTo(8, 8.6, 0, 8, -2, 6.8), p.bezierCurveTo(-6, 8.4, -9.4, 5, -9, 1)));
    ball(g, 0.2, -0.4, 4, '#ffb52e', { line: 0.7 });
  } else if (id === 'shrimp') {
    shape(g, '#ff8f6b', (p) => (p.moveTo(7.6, -4), p.bezierCurveTo(2, -11, -10, -8, -9, 1.4), p.bezierCurveTo(-8.4, 8, -1, 9.4, 4.4, 7.4), p.lineTo(8.4, 9), p.lineTo(7.6, 4.4), p.bezierCurveTo(1, 5, -3.4, 4, -3.4, 0.4), p.bezierCurveTo(-3, -3, 3, -2.6, 7.6, -4)));
    stroke(g, '#ffd3bd', 1.2, (p) => (p.moveTo(-8, -2), p.lineTo(-3.4, -0.6), p.moveTo(-7.4, 4), p.lineTo(-2.8, 2.4), p.moveTo(-2.6, 7.6), p.lineTo(-0.4, 4.6), p.moveTo(-4, -7), p.lineTo(-1.4, -3)));
    patch(g, INK, (p) => oval(p, 4, -5, 0.95));
  } else if (id === 'kelp') {
    shape(g, C.leaf, (p) => (p.moveTo(-1, 9.6), p.bezierCurveTo(-11, 4, -8, -4, -2.4, -9.6), p.bezierCurveTo(1, -6, 9.6, -6, 7, 0.6), p.bezierCurveTo(5, 5.6, 2, 6, -1, 9.6)));
    stroke(g, '#bff29a', 1.2, (p) => (p.moveTo(-1, 7.4), p.quadraticCurveTo(-3, 0, -1.6, -6.4), p.moveTo(-1.8, 1), p.lineTo(3.6, -2.6)));
  } else if (id === 'chili') {
    shape(g, C.red, (p) => (p.moveTo(-5.4, -6), p.bezierCurveTo(3, -9, 6, 1, 9.4, 8.6), p.bezierCurveTo(-1, 8.6, -9, 3, -5.4, -6)));
    shape(g, C.leaf, (p) => (p.moveTo(-7.6, -4.6), p.quadraticCurveTo(-5, -9.6, -0.4, -7.4), p.quadraticCurveTo(-4, -5.4, -7.6, -4.6)), 1.1);
    stroke(g, C.leaf, 1.8, (p) => (p.moveTo(-5, -7.4), p.lineTo(-7, -10.6)));
    patch(g, 'rgba(255,255,255,.55)', (p) => oval(p, -1, -2, 3, 0.9, 0.9));
  } else {
    shape(g, C.cream, (p) => round(p, -3.4, -1, 6.8, 10, 2.6));
    shape(g, C.coral, (p) => (p.moveTo(-9.6, 0.6), p.bezierCurveTo(-9.6, -11.6, 9.6, -11.6, 9.6, 0.6), p.quadraticCurveTo(0, 3, -9.6, 0.6)));
    patch(g, '#fff', (p) => (oval(p, -4.4, -4, 1.9, 1.5), oval(p, 3.6, -5, 1.5, 1.2), oval(p, 6, -1.4, 1.1, 0.9)));
  }
}
/** Lost things and icons by name: fish duck heart boot key star spring bone sock kelp hair net can. */
export function thing(g, id, t = 0) {
  if (id === 'fish') fish(g, 0, { t });
  else if (id === 'duck') duck(g);
  else if (id === 'boot') boot(g);
  else if (id === 'sock') sock(g, 0);
  else if (id === 'bone') bone(g);
  else if (id === 'can') can(g);
  else if (id === 'heart' || id === 'star') symbol(g, id);
  else if (id === 'kelp') food(g, 'kelp');
  else if (id === 'key') {
    stroke(g, INK, 6, (p) => (p.arc(-5.4, 0, 3.6, 0, TAU), p.moveTo(-1.6, 0), p.lineTo(9, 0), p.lineTo(9, 4), p.moveTo(5, 0), p.lineTo(5, 3.4)));
    stroke(g, C.yellow, 2.8, (p) => (p.arc(-5.4, 0, 3.6, 0, TAU), p.moveTo(-1.6, 0), p.lineTo(9, 0), p.lineTo(9, 4), p.moveTo(5, 0), p.lineTo(5, 3.4)));
  } else if (id === 'spring') {
    const line = (p) => { for (let y = -8; y <= 8; y += 0.5) p.lineTo(Math.sin(y * 2.1) * 5, y); };
    stroke(g, INK, 4.6, line);
    stroke(g, C.steel, 2, line);
  } else if (id === 'hair') {
    const line = (p) => { for (let a = 0; a < 26; a += 0.3) p.lineTo(Math.cos(a) * (3 + (a % 5)), Math.sin(a * 1.13) * (3 + (a % 4.2))); };
    stroke(g, INK, 4.6, line);
    stroke(g, '#c98b5a', 1.8, line);
  } else if (id === 'net') {
    shape(g, 'rgba(143,179,214,.35)', (p) => (p.moveTo(-8, -7), p.lineTo(8, -7), p.quadraticCurveTo(7, 9, 0, 9.4), p.quadraticCurveTo(-7, 9, -8, -7)));
    stroke(g, C.cream, 1, (p) => { for (let k = -6; k <= 6; k += 4) p.moveTo(k, -7), p.lineTo(k * 0.4, 9), p.moveTo(-7.6, k), p.lineTo(7.6, k); });
  }
}

/** White glove that shows what to do. press 0..1. */
export function glove(g, press = 0) {
  at(g, 0, 0, 1 - press * 0.08, -0.25, (q) => {
    shape(q, '#fff', (p) => (p.moveTo(-2.6, 1), p.bezierCurveTo(-3.2, -1.8, 2.4, -2, 2.6, 0.8), p.lineTo(3, 8), p.bezierCurveTo(4.4, 6.6, 6.8, 7, 7, 8.8), p.bezierCurveTo(8.4, 7.8, 10.4, 8.6, 10.4, 10.4), p.bezierCurveTo(11.8, 9.8, 13.4, 10.8, 13.2, 13), p.lineTo(12.4, 19), p.bezierCurveTo(12, 23.4, 1.6, 23.8, 0, 20), p.lineTo(-5.6, 13), p.bezierCurveTo(-7.2, 10.4, -4.4, 8.6, -2.4, 10.8), p.closePath()), 1.3);
    stroke(q, '#b9cbe6', 0.9, (p) => (p.moveTo(3.2, 9.6), p.lineTo(3.4, 13), p.moveTo(7, 10.4), p.lineTo(7, 13.6), p.moveTo(10.4, 12), p.lineTo(10.2, 14.4)));
    shape(q, C.yellow, (p) => round(p, -0.6, 19.4, 13.6, 4.6, 2), 1.2);
  });
}
/** Pair of gloved hands that hold something, for buddy jobs. */
export function mitt(g, color = '#1d3157') {
  shape(g, color, (p) => round(p, -4.4, 4, 8.8, 12, 3.4));
  shape(g, '#fff', (p) => (p.moveTo(-5.6, 5), p.bezierCurveTo(-8, -1.6, -5, -5.4, 0, -5.2), p.bezierCurveTo(5, -5.4, 8, -1.6, 5.6, 5), p.closePath()));
  stroke(g, '#b9cbe6', 1, (p) => (p.moveTo(-2.4, -4), p.lineTo(-2.6, 0), p.moveTo(1.6, -4), p.lineTo(1.5, 0)));
  shape(g, C.yellow, (p) => round(p, -6, 4.2, 12, 3.4, 1.6), 1.1);
}
export function crate(g, w, h, look = 0) {
  const c = [C.wood, '#f0a45a', '#d99250', C.aqua, C.yellow][look % 5], x = -w / 2, y = -h / 2;
  block(g, x, y, w, h, 1.8, c, { lip: 1.6, shine: 0 });
  stroke(g, dark(c, 0.22), 0.8, (p) => { for (let k = 1; k < 4; k++) p.moveTo(x + 4, y + (h * k) / 4), p.lineTo(x + w - 4, y + (h * k) / 4); });
  // Two posts and one brace, so it reads as a crate even when it is flat.
  stroke(g, INK, 3.6, (p) => (p.moveTo(x + 5, y + h - 2.6), p.lineTo(x + w - 5, y + 2.6)));
  stroke(g, light(c, 0.22), 1.9, (p) => (p.moveTo(x + 5, y + h - 2.6), p.lineTo(x + w - 5, y + 2.6)));
  for (const u of [x + 0.7, x + w - 5.1]) {
    shape(g, light(c, 0.32), (p) => round(p, u, y + 0.6, 4.4, h - 1.6, 1), 0.8);
    for (const v of [y + 2.4, y + h - 2.8]) patch(g, dark(c, 0.55), (p) => oval(p, u + 2.2, v, 0.7));
  }
  patch(g, 'rgba(255,255,255,.4)', (p) => round(p, x + 6.4, y + 0.9, w - 12.8, 0.8, 0.4));
}
