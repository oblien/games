// The small pictures on aprons and badges, drawn once: 16 cells, one per apron, then one per clerk colour. Only the alpha counts.
import * as THREE from 'three';

const CELL = 64;
const poly = (g, points) => {
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.fill();
};
const star = (g, x, y, r, n = 5, k = 0.45) => poly(g, Array.from({ length: n * 2 }, (_, i) => [x + Math.sin((i * Math.PI) / n) * (i % 2 ? r * k : r), y - Math.cos((i * Math.PI) / n) * (i % 2 ? r * k : r)]));
const heart = (g) => {
  g.beginPath();
  g.moveTo(32, 54);
  g.bezierCurveTo(-2, 30, 14, 4, 32, 20);
  g.bezierCurveTo(50, 4, 66, 30, 32, 54);
  g.fill();
};
const bolt = (g) => poly(g, [[38, 5], [14, 36], [29, 36], [24, 59], [50, 26], [35, 26]]);
const cut = (g, fn) => {
  g.globalCompositeOperation = 'destination-out';
  fn();
  g.globalCompositeOperation = 'source-over';
};
const line = (g, w, points) => {
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.stroke();
};

const DRAW = [
  (g) => (g.fillRect(9, 16, 46, 38), cut(g, () => (g.fillRect(29, 16, 6, 38), g.fillRect(9, 26, 46, 4)))), // stocker: box
  (g) => (g.fillRect(10, 30, 44, 24), g.fillRect(16, 10, 32, 16), cut(g, () => [18, 29, 40].forEach((x) => (g.fillRect(x, 35, 6, 5), g.fillRect(x, 44, 6, 5))))), // cashier: till
  bolt, // runner
  (g) => (line(g, 13, [[14, 50], [14, 30], [34, 36]]), g.beginPath(), g.arc(40, 34, 15, 0, 7), g.fill(), line(g, 11, [[44, 30], [44, 12]]), g.beginPath(), g.arc(44, 12, 8, 0, 7), g.fill()), // bouncer: muscles
  (g) => (line(g, 7, [[46, 7], [27, 38]]), poly(g, [[16, 34], [38, 46], [32, 60], [6, 52]]), cut(g, () => line(g, 2.5, [[19, 44], [16, 55]])), cut(g, () => line(g, 2.5, [[27, 48], [25, 58]]))), // janitor: mop
  (g) => (g.beginPath(), g.arc(38, 28, 19, 0, 7), g.fill(), line(g, 5, [[6, 44], [16, 38]]), line(g, 5, [[10, 56], [24, 46]]), cut(g, () => (line(g, 3.5, [[28, 14], [34, 28], [28, 42]]), line(g, 3.5, [[50, 14], [44, 28], [50, 42]])))), // pitcher: ball
  heart, // charmer
  (g) => (line(g, 12, [[18, 48], [38, 26]]), g.beginPath(), g.arc(43, 21, 15, 0, 7), g.fill(), cut(g, () => poly(g, [[40, 20], [52, 4], [62, 14], [47, 25]]))), // handy: wrench
  (g) => (g.beginPath(), g.arc(32, 32, 24, 0, 7), g.fill()),
  heart,
  (g) => (g.beginPath(), g.roundRect(10, 10, 44, 44, 7), g.fill()),
  (g) => star(g, 32, 34, 29),
  (g) => poly(g, [[32, 5], [60, 55], [4, 55]]),
  (g) => (g.beginPath(), g.arc(30, 32, 25, 0, 7), g.fill(), cut(g, () => (g.beginPath(), g.arc(42, 25, 20, 0, 7), g.fill()))),
  (g) => poly(g, [[32, 3], [56, 32], [32, 61], [8, 32]]),
  bolt,
];

export function createMarks() {
  if (typeof document === 'undefined') return new THREE.DataTexture(new Uint8Array(4), 1, 1); // Node tests
  const c = document.createElement('canvas');
  c.width = c.height = CELL * 4;
  const g = c.getContext('2d');
  g.fillStyle = g.strokeStyle = '#fff';
  DRAW.forEach((draw, i) => {
    // Every cell on its own canvas, so that cutting a hole never reaches the neighbour
    const d = document.createElement('canvas');
    d.width = d.height = CELL;
    const p = d.getContext('2d');
    p.fillStyle = p.strokeStyle = '#fff';
    p.translate(CELL * 0.06, CELL * 0.06), p.scale(0.88, 0.88);
    draw(p);
    g.drawImage(d, (i % 4) * CELL, Math.floor(i / 4) * CELL);
  });
  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 4;
  return map;
}
