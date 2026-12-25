// The sheet of all particle pictures, painted once at start-up: white shapes with an ink line, so one tint per particle is enough.
import * as THREE from 'three';

const INK = '#2a1840', TAU = Math.PI * 2, CELL = 128;
export const COLUMNS = 8, ROWS = 4;

/** Every painter draws around (0, 0) with a radius of about 52. up is -y. */
const PAINT = {
  /** Grass: a bent blade. */
  blade(g) { shape(g, [[-9, 50], [-22, 6, -14, -30, 14, -54], [20, -18, 22, 14, 12, 50], [2, 56, -4, 56, -9, 50]], '#fff', 8); line(g, [[0, 40], [-8, 4, 0, -22, 10, -38]], 'rgba(42,24,64,.28)', 5); },
  /** Hay */
  straw(g) { shape(g, [[-7, 52], [-5, -50], [7, -52], [9, 50]], '#fff', 8); line(g, [[2, 34], [3, -34]], 'rgba(42,24,64,.25)', 4); },
  petal(g) { shape(g, [[0, 50], [-46, 26, -42, -34, -14, -48], [-6, -50, -2, -44, 0, -36], [2, -44, 6, -50, 14, -48], [42, -34, 46, 26, 0, 50]], '#fff', 8); line(g, [[0, 32], [0, -14]], 'rgba(42,24,64,.22)', 5); },
  popcorn(g) {
    const lobes = [[-20, -14, 25], [19, -18, 24], [2, -34, 21], [-24, 14, 21], [25, 13, 22], [0, 22, 25]];
    for (const [x, y, r] of lobes) disc(g, x, y, r + 7, INK);
    for (const [x, y, r] of lobes) disc(g, x, y, r, '#fff');
    disc(g, 1, 4, 24, '#fff');
    disc(g, -4, 14, 10, 'rgba(255,196,60,.9)');
    line(g, [[-26, -6], [-20, -16, -8, -14, -6, -6]], 'rgba(42,24,64,.25)', 5);
    line(g, [[8, -8], [14, -18, 24, -14, 28, -6]], 'rgba(42,24,64,.25)', 5);
  },
  heart(g) { shape(g, [[0, 48], [-66, 4, -50, -48, -22, -44], [-8, -42, -2, -32, 0, -24], [2, -32, 8, -42, 22, -44], [50, -48, 66, 4, 0, 48]], '#fff', 9); shine(g, -22, -20, 9, 6, -0.6); },
  star(g) { spikes(g, 5, 52, 25, '#fff', 9); shine(g, -9, -14, 8, 5, -0.7); },
  confetti(g) { shape(g, [[-26, 42], [-26, -42], [26, -42], [26, 42]], '#fff', 9); g.fillStyle = 'rgba(42,24,64,.16)'; g.fillRect(-22, 4, 44, 34); },
  feather(g) {
    shape(g, [[-2, 34], [-34, 20, -30, -30, 8, -52], [32, -30, 26, 18, 4, 34]], '#fff', 8);
    line(g, [[0, 54], [0, 10, 2, -14, 8, -38]], INK, 5);
    line(g, [[1, 12], [-8, 8, -14, 2, -18, -4]], 'rgba(42,24,64,.3)', 4);
    line(g, [[3, 0], [12, -2, 18, -6, 20, -12]], 'rgba(42,24,64,.3)', 4);
  },
  /** Coins keep their own colours. */
  coin(g) { disc(g, 0, 0, 52, INK); disc(g, 0, 0, 45, '#ffd23f'); disc(g, 0, 0, 33, '#ffb000'); disc(g, 1, 2, 31, '#ffc928'); spikes(g, 5, 23, 11, '#fff6c4', 0); shine(g, -22, -26, 10, 5, -0.8); },
  /** Dust: a cloud with a soft lower edge */
  puff(g) {
    const lobes = [[-22, 8, 26], [22, 10, 25], [0, -14, 30], [2, 20, 24]];
    for (const [x, y, r] of lobes) disc(g, x, y, r + 5, 'rgba(42,24,64,.85)');
    for (const [x, y, r] of lobes) disc(g, x, y, r, '#d9d3ea');
    for (const [x, y, r] of lobes) disc(g, x - 3, y - 6, r - 5, '#fff');
  },
  drop(g) { shape(g, [[0, -52], [12, -22, 34, -2, 34, 20], [34, 40, 18, 50, 0, 50], [-18, 50, -34, 40, -34, 20], [-34, -2, -12, -22, 0, -52]], '#fff', 8); shine(g, -13, 22, 7, 13, 0.3); },
  /** Sparks and speed lines, no ink. Lies along +x, because it is stretched along its way */
  streak(g) { const f = g.createLinearGradient(-56, 0, 56, 0); f.addColorStop(0, 'rgba(255,255,255,0)'); f.addColorStop(0.7, 'rgba(255,255,255,.9)'); f.addColorStop(1, '#fff'); g.fillStyle = f; g.beginPath(); g.ellipse(0, 0, 56, 15, 0, 0, TAU); g.fill(); },
  glint(g) {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 30);
    f.addColorStop(0, 'rgba(255,255,255,.9)'); f.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = f; g.fillRect(-60, -60, 120, 120);
    g.fillStyle = '#fff';
    g.beginPath(); for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4, b = a + TAU / 8; g.quadraticCurveTo(Math.cos(a - TAU / 8) * 5, Math.sin(a - TAU / 8) * 5, Math.cos(a) * 58, Math.sin(a) * 58); g.quadraticCurveTo(Math.cos(b) * 5, Math.sin(b) * 5, Math.cos(b) * 9, Math.sin(b) * 9); } g.fill();
  },
  glow(g) { const f = g.createRadialGradient(0, 0, 0, 0, 0, 60); f.addColorStop(0, '#fff'); f.addColorStop(0.4, 'rgba(255,255,255,.45)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(-60, -60, 120, 120); },
  /** Shock ring that faces the camera */
  hoop(g) { g.lineWidth = 11; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 48, 0, TAU); g.stroke(); },
  /** The comic flash of a hit */
  burst(g) { spikes(g, 11, 60, 30, '#fff', 8, 0.35); spikes(g, 9, 32, 17, 'rgba(255,255,255,1)', 0); g.globalCompositeOperation = 'source-atop'; const f = g.createRadialGradient(0, 0, 8, 0, 0, 46); f.addColorStop(0, '#fff'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(-64, -64, 128, 128); g.globalCompositeOperation = 'source-over'; },
  clod(g) { shape(g, [[-40, 14], [-34, -26], [-4, -44], [32, -30], [44, 8], [22, 40], [-16, 42]], '#fff', 9); g.fillStyle = 'rgba(42,24,64,.2)'; g.beginPath(); g.moveTo(-34, 16); g.lineTo(38, 10); g.lineTo(20, 36); g.lineTo(-14, 38); g.fill(); },
  leaf(g) { shape(g, [[0, 52], [-42, 24, -36, -26, 0, -54], [36, -26, 42, 24, 0, 52]], '#fff', 8); line(g, [[0, 44], [0, -36]], 'rgba(42,24,64,.35)', 5); for (const y of [18, -4]) for (const k of [-1, 1]) line(g, [[0, y], [20 * k, y - 14]], 'rgba(42,24,64,.25)', 4); },
  shard(g) { shape(g, [[-14, 48], [-20, -8], [2, -52], [20, -12], [14, 44]], '#fff', 9); line(g, [[0, 30], [2, -28]], 'rgba(42,24,64,.22)', 4); },
  bubble(g) { g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.arc(0, 0, 44, 0, TAU); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 37, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(0, 0, 36, 0, TAU); g.fill(); shine(g, -16, -18, 11, 6, -0.7); },
  /** Sound of a horn: arcs that open along +x */
  toot(g) { g.lineCap = 'round'; for (const [r, w] of [[24, 10], [50, 12]]) for (const [c, more] of [[INK, 9], ['#fff', 0]]) { g.strokeStyle = c; g.lineWidth = w + more; g.beginPath(); g.arc(-22, 0, r, -0.72, 0.72); g.stroke(); } },
  flame(g) { shape(g, [[0, 50], [-38, 46, -40, 8, -20, -14], [-18, -2, -12, 2, -8, -4], [-12, -26, 0, -42, 10, -54], [10, -30, 38, -12, 36, 18], [34, 42, 18, 50, 0, 50]], '#fff', 8); g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath(); g.moveTo(0, 42); g.bezierCurveTo(-20, 38, -16, 14, 2, -4); g.bezierCurveTo(6, 10, 20, 18, 18, 30); g.bezierCurveTo(16, 40, 8, 42, 0, 42); g.fill(); },
  zap(g) { shape(g, [[8, -54], [-28, 6], [-4, 6], [-14, 54], [30, -10], [6, -10], [20, -54]], '#fff', 8); },
  /** Dizzy */
  swirl(g) { for (const [c, w] of [[INK, 17], ['#fff', 8]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 44; i++) { const a = i * 0.27, r = 3 + i * 0.98; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); } },
  /** Seed of a dandelion */
  fluff(g) { g.lineCap = 'round'; line(g, [[0, 4], [0, 50]], INK, 5); shape(g, [[-6, 52], [0, 34], [6, 52]], INK, 0); for (const [c, w] of [[INK, 11], ['#fff', 5]]) for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.04 + (i / 8) * 0.92); line(g, [[0, 4], [Math.cos(a) * 44, 4 + Math.sin(a) * 50]], c, w); disc(g, Math.cos(a) * 44, 4 + Math.sin(a) * 50, w * 0.8, c); } },
  note(g) { for (const [c, w] of [[INK, 9], ['#fff', 0]]) { g.fillStyle = g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(-14, 34, 17, 13, -0.35, 0, TAU); g.fill(); if (w) g.stroke(); g.beginPath(); g.rect(-3, -44, 8, 76); g.fill(); if (w) g.stroke(); g.beginPath(); g.moveTo(5, -44); g.bezierCurveTo(12, -24, 34, -22, 28, 6); g.bezierCurveTo(26, -10, 14, -14, 5, -18); g.fill(); if (w) g.stroke(); } },
  snow(g) { disc(g, 0, 0, 44, INK); disc(g, 0, 0, 37, '#cfe2f7'); disc(g, -5, -7, 29, '#fff'); },
};
/** Name -> cell */
export const SPRITE = Object.fromEntries(Object.keys(PAINT).map((name, i) => [name, i]));

// ---- pen
function trace(g, points) {
  g.beginPath();
  points.forEach((p, i) => (i ? (p.length === 2 ? g.lineTo(p[0], p[1]) : g.bezierCurveTo(...p)) : g.moveTo(p[0], p[1])));
}
function shape(g, points, fill, ink) {
  trace(g, points);
  g.closePath();
  g.lineJoin = 'round';
  if (ink) (g.strokeStyle = INK), (g.lineWidth = ink * 2), g.stroke();
  g.fillStyle = fill;
  g.fill();
}
function line(g, points, color, width) { trace(g, points); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color; g.lineWidth = width; g.stroke(); }
function disc(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); }
function shine(g, x, y, a, b, turn) { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(x, y, a, b, turn, 0, TAU); g.fill(); }
function spikes(g, n, R, r, fill, ink, uneven = 0) {
  const list = [];
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU - Math.PI / 2, k = i % 2 ? r : R * (1 - uneven * ((i * 7) % 5) * 0.2); list.push([Math.cos(a) * k, Math.sin(a) * k]); }
  shape(g, list, fill, ink);
}

/** @returns {THREE.Texture|null} null without a browser */
export function paintSprites() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  canvas.width = COLUMNS * CELL;
  canvas.height = ROWS * CELL;
  Object.values(PAINT).forEach((draw, i) => {
    g.save();
    g.beginPath();
    g.rect((i % COLUMNS) * CELL + 2, Math.floor(i / COLUMNS) * CELL + 2, CELL - 4, CELL - 4);
    g.clip();
    g.translate((i % COLUMNS) * CELL + CELL / 2, Math.floor(i / COLUMNS) * CELL + CELL / 2);
    draw(g);
    g.restore();
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 2;
  return map;
}
