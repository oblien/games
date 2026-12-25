// Little toy model of a store, drawn once per store from its grid. For the store picker and the shift card.
import { MAPS } from '../data/maps.js';
import { GOODS } from '../data/goods.js';

const THEME = {
  corner: ['#ff6f5e', '#fff4de'], retail: ['#ffc83d', '#fff4de'], arcade: ['#8fe3c4', '#fdf7e8'], ice: ['#bfe9ff', '#f3fbff'], sea: ['#1c8c94', '#f4e3c0'], night: ['#1d1b3a', '#8a86b8'], street: ['#ffb27a', '#fff4de'], mall: ['#c9b6ff', '#fff4de'], break: ['#1fa7a0', '#fff4de'],
};
const INK = '#17161c';
const cache = new Map();
const mix = (hex, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');

/** @returns {string} data URL, transparent around the model */
export function floorplan(id, w = 300, h = 200) {
  const key = id + w;
  if (cache.has(key)) return cache.get(key);
  const map = MAPS[id];
  if (!map) return '';
  const grid = map.grid.trim().split('\n'), D = grid.length, W = Math.max(...grid.map((r) => r.length));
  const c = document.createElement('canvas');
  c.width = w * 2, c.height = h * 2;
  const g = c.getContext('2d'), s = Math.min((w * 2 - 16) / (W + D), (h * 2 - 30) / ((W + D) * 0.5 + 2.2)), [back, floor] = THEME[map.theme] ?? THEME.corner;
  const X = (x, z) => w + ((x - z) - (W - D) / 2) * s, Y = (x, z, y = 0) => h + 8 + ((x + z) - (W + D) / 2) * s * 0.5 - y * s;
  const face = (points, color) => {
    g.beginPath();
    points.forEach(([x, z, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x, z), Y(x, z, y)));
    g.closePath();
    g.fillStyle = color;
    g.fill();
  };
  const block = (x, z, dx, dz, y, color) => {
    face([[x, z + dz, y], [x + dx, z + dz, y], [x + dx, z + dz, 0], [x, z + dz, 0]], mix(color, 0.82));
    face([[x + dx, z, y], [x + dx, z + dz, y], [x + dx, z + dz, 0], [x + dx, z, 0]], mix(color, 0.66));
    face([[x, z, y], [x + dx, z, y], [x + dx, z + dz, y], [x, z + dz, y]], color);
  };
  const at = (x, z) => grid[z]?.[x] ?? ' ';
  // slab with ink edge
  g.lineJoin = 'round';
  g.lineWidth = 10;
  g.strokeStyle = INK;
  g.beginPath();
  [[-0.6, -0.6, 0], [W + 0.6, -0.6, 0], [W + 0.6, D + 0.6, 0], [W + 0.6, D + 0.6, -0.9], [-0.6, D + 0.6, -0.9], [-0.6, D + 0.6, 0]].forEach(([x, z, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x, z), Y(x, z, y)));
  g.closePath();
  g.stroke();
  block(-0.6, -0.6, W + 1.2, D + 1.2, 0, back);
  face([[-0.6, D + 0.6, 0], [W + 0.6, D + 0.6, 0], [W + 0.6, D + 0.6, -0.9], [-0.6, D + 0.6, -0.9]], mix(back, 0.8));
  face([[W + 0.6, -0.6, 0], [W + 0.6, D + 0.6, 0], [W + 0.6, D + 0.6, -0.9], [W + 0.6, -0.6, -0.9]], mix(back, 0.62));
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    const k = at(x, z);
    if (k === ' ') continue;
    const tile = { '~': '#a9e2ff', '=': '#5d6070', E: '#e23b2e', K: '#d9c9a8', P: '#d9c9a8', M: '#4fc3ff', D: '#c98e55' }[k] ?? floor;
    face([[x, z, 0], [x + 1, z, 0], [x + 1, z + 1, 0], [x, z + 1, 0]], k !== '=' && (x + z) % 2 ? mix(tile, 0.965) : tile);
  }
  for (let q = 0; q < W + D; q++) for (let z = 0; z < D; z++) {
    const x = q - z, k = at(x, z);
    if (x < 0 || x >= W) continue;
    if (k === '#' || k === 'B' || k === 'D') block(x, z, 1, 1, z === 0 || x === 0 ? 1.9 : z === D - 1 || x === W - 1 ? 0.35 : 1.2, k === 'B' ? '#5a3a8c' : k === 'D' ? '#c98e55' : '#e4f3ef');
    else if (/[1-8]/.test(k)) {
      block(x, z + 0.08, 1, 0.84, 1.15, '#1fa7a0');
      const good = GOODS.find((v) => v.id === map.goods[k - 1]);
      block(x + 0.18, z + 0.22, 0.64, 0.56, 1.5, good?.color === '#ffffff' ? '#f2f6ff' : good?.color ?? '#ff9cc6');
    } else if (k === 'T') block(x, z, 1, 1, 0.8, '#ffc83d');
    else if (k === 'P') block(x + 0.1, z + 0.1, 0.8, 0.8, 0.95, '#c98e55');
    else if (k === 'F') block(x, z, 1, 1, 0.8, '#b8e4ff');
    else if (k === 'V') block(x, z, 1, 1, 0.75, '#3f9b46');
    else if (k === 'Y') block(x + 0.1, z + 0.1, 0.8, 0.8, 1.2, '#e23b2e');
    else if (k === 'C') block(x + 0.2, z + 0.2, 0.6, 0.6, 0.6, '#c9d2e0');
    else if (k === 'H') block(x, z, 1, 1, 0.7, '#ff8a3d');
    else if (k === 'w') block(x, z, 1, 1, 0.9, '#8fd3e8');
    else if (k === 'A') block(x, z, 1, 0.7, 1.2, '#ff4f9a');
  }
  const url = c.toDataURL('image/png');
  cache.set(key, url);
  return url;
}
