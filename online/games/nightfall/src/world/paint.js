// Generated textures: a sheet with room names and floor pictures, the web of light under water, soft noise. Only the layout is needed in Node. Owner: world.
import * as THREE from 'three';
import { MAPS } from '../data/maps.js';

const W = 1024, H = 1280, ROW = 80, ICON = 128;
export const NAMES = [...new Set(Object.values(MAPS).flatMap((m) => Object.values(m.rooms).map((r) => r.name.toUpperCase())))];
export const ICONS = ['boots', 'drop', 'bolt', 'anchor', 'fish', 'cross', 'eye', 'crab', 'arrow', 'hand', 'skull', 'wave', 'heart', 'star', 'hook', 'number'];
const TOP = Math.ceil(NAMES.length / 2) * ROW;

/** Place of a word or picture on the sheet: [u0, v0, u1, v1], v grows upwards. aspect = width / height. */
export function cell(name) {
  const n = NAMES.indexOf(name), i = ICONS.indexOf(name);
  if (n >= 0) return { uv: rect((n % 2) * 512, Math.floor(n / 2) * ROW, 512, ROW), aspect: 512 / ROW };
  if (i >= 0) return { uv: rect((i % 8) * ICON, TOP + Math.floor(i / 8) * ICON, ICON, ICON), aspect: 1 };
  throw Error('Nothing called ' + name + ' on the paint sheet');
}
const rect = (x, y, w, h) => [(x + 1) / W, 1 - (y + h - 1) / H, (x + w - 1) / W, 1 - (y + 1) / H];

const DRAW = {
  boots(g) {
    for (const x of [38, 90]) (g.beginPath(), g.ellipse(x, 48, 17, 28, 0, 0, 7), g.fill(), g.beginPath(), g.ellipse(x, 98, 14, 15, 0, 0, 7), g.fill());
  },
  drop: (g) => path(g, [[64, 10], [100, 70], [64, 118], [28, 70]], 30),
  bolt: (g) => poly(g, [[78, 6], [28, 72], [60, 74], [48, 122], [102, 50], [68, 50]]),
  anchor(g) {
    ring(g, 64, 24, 13, 8);
    g.fillRect(58, 36, 12, 76), g.fillRect(38, 48, 52, 10);
    g.lineWidth = 12;
    g.beginPath(), g.arc(64, 70, 42, 0.25, Math.PI - 0.25), g.stroke();
  },
  fish: (g) => (g.beginPath(), g.ellipse(54, 64, 42, 25, 0, 0, 7), g.fill(), poly(g, [[86, 64], [122, 36], [122, 92]]), cut(g, () => (g.beginPath(), g.arc(32, 58, 6, 0, 7), g.fill()))),
  cross: (g) => (g.fillRect(46, 14, 36, 100), g.fillRect(14, 46, 100, 36)),
  eye: (g) => (path(g, [[6, 64], [64, 20], [122, 64], [64, 108]], 40), cut(g, () => (g.beginPath(), g.arc(64, 64, 21, 0, 7), g.fill()))),
  crab(g) {
    g.beginPath(), g.ellipse(64, 76, 36, 24, 0, 0, 7), g.fill();
    for (const s of [-1, 1]) {
      g.beginPath(), g.arc(64 + s * 44, 36, 17, 0, 7), g.fill();
      g.lineWidth = 8;
      for (const y of [74, 88, 100]) g.beginPath(), g.moveTo(64 + s * 30, y), g.lineTo(64 + s * 56, y + 12), g.stroke();
      g.beginPath(), g.moveTo(64 + s * 24, 64), g.lineTo(64 + s * 42, 44), g.stroke();
    }
  },
  arrow: (g) => poly(g, [[64, 8], [114, 62], [84, 62], [84, 118], [44, 118], [44, 62], [14, 62]]),
  hand(g) {
    g.beginPath(), g.roundRect(34, 56, 62, 60, 24), g.fill();
    for (const [x, y, h] of [[34, 26, 50], [50, 12, 60], [66, 12, 60], [82, 24, 50]]) g.beginPath(), g.roundRect(x, y, 14, h, 7), g.fill();
    g.beginPath(), g.ellipse(26, 76, 9, 22, -0.6, 0, 7), g.fill();
  },
  skull(g) {
    g.beginPath(), g.arc(64, 54, 42, 0, 7), g.fill(), g.fillRect(42, 80, 44, 32);
    cut(g, () => (g.beginPath(), g.arc(47, 56, 12, 0, 7), g.arc(81, 56, 12, 0, 7), g.fill(), g.fillRect(55, 94, 5, 18), g.fillRect(69, 94, 5, 18)));
  },
  wave(g) {
    g.lineWidth = 14;
    for (const y of [36, 66, 96]) {
      g.beginPath();
      for (let x = 8; x <= 120; x += 4) g.lineTo(x, y + Math.sin(x / 9) * 9);
      g.stroke();
    }
  },
  heart: (g) => (g.beginPath(), g.moveTo(64, 112), g.bezierCurveTo(-20, 56, 24, -4, 64, 34), g.bezierCurveTo(104, -4, 148, 56, 64, 112), g.fill()),
  star: (g) => poly(g, [...Array(10)].map((_, i) => [64 + Math.sin((i * Math.PI) / 5) * (i % 2 ? 24 : 56), 66 - Math.cos((i * Math.PI) / 5) * (i % 2 ? 24 : 56)])),
  hook(g) {
    ring(g, 64, 20, 11, 8);
    g.lineWidth = 14;
    g.beginPath(), g.moveTo(64, 32), g.lineTo(64, 74), g.arc(50, 82, 24, -0.4, Math.PI * 0.95), g.stroke();
  },
  number: (g) => ((g.font = '110px "Undertow Paint", Impact, system-ui, sans-serif'), g.fillText('7', 64, 70)),
};
const poly = (g, pts) => (g.beginPath(), pts.forEach((p) => g.lineTo(...p)), g.closePath(), g.fill());
function path(g, pts, round) {
  g.beginPath();
  g.moveTo((pts[0][0] + pts.at(-1)[0]) / 2, (pts[0][1] + pts.at(-1)[1]) / 2);
  pts.forEach((p, i) => g.arcTo(...p, ...pts[(i + 1) % pts.length], round));
  g.closePath(), g.fill();
}
const ring = (g, x, y, r, w) => ((g.lineWidth = w), g.beginPath(), g.arc(x, y, r, 0, 7), g.stroke());
const cut = (g, fn) => ((g.globalCompositeOperation = 'destination-out'), fn(), (g.globalCompositeOperation = 'source-over'));

/** The sheet. Font: Lilita One from the package, any fat font when it is missing. */
export async function paintSheet() {
  try {
    const face = new FontFace('Undertow Paint', await (await fetch('./fonts/lilita.woff2')).arrayBuffer());
    document.fonts.add(await face.load());
  } catch {
    // The names appear in the font of the system.
  }
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d', { willReadFrequently: false });
  canvas.width = W;
  canvas.height = H;
  g.fillStyle = g.strokeStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineCap = g.lineJoin = 'round';
  NAMES.forEach((name, n) => {
    g.font = '74px "Undertow Paint", Impact, system-ui, sans-serif';
    g.save();
    g.translate((n % 2) * 512 + 256, Math.floor(n / 2) * ROW + ROW / 2 + 3);
    const wide = g.measureText(name).width;
    g.scale(Math.min(1.15, 496 / wide), 1);
    g.fillText(name, 0, 0);
    g.restore();
  });
  ICONS.forEach((name, i) => {
    g.save();
    g.translate((i % 8) * ICON, TOP + Math.floor(i / 8) * ICON);
    DRAW[name](g);
    g.restore();
  });
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 4;
  map.generateMipmaps = true;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  return map;
}

/** Tiling picture for everything that moves like water. R = web of light, G = soft clouds, B = fine grain. Pure numbers, tested in Node. */
export function rippleData(size = 256) {
  const out = new Uint8Array(size * size * 4), n = 7;
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const px = [], py = [];
  for (let i = 0; i < n * n; i++) px.push((i % n) + 0.12 + random() * 0.76), py.push(Math.floor(i / n) + 0.12 + random() * 0.76);
  const lattice = [4, 8, 16].map((k) => Array.from({ length: k * k }, random));
  const cloud = (u, v) => {
    let sum = 0, w = 0.55;
    [4, 8, 16].forEach((k, o) => {
      const x = u * k, y = v * k, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b);
      const at = (p, q) => lattice[o][(p % k) + (q % k) * k];
      sum += w * ((at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t);
      w *= 0.5;
    });
    return sum / 0.9625;
  };
  const TAU = Math.PI * 2;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      // Bend the cells, so their borders become the curved web that light draws on the ground of a pool.
      const a = (u + 0.028 * Math.sin(TAU * (v * 2 + 0.1)) + 0.014 * Math.sin(TAU * (v * 5 + u))) * n, b = (v + 0.028 * Math.sin(TAU * (u * 2 + 0.6)) + 0.014 * Math.cos(TAU * (u * 5 - v))) * n;
      const i = Math.floor(a), j = Math.floor(b);
      let d1 = 9, d2 = 9;
      for (let q = -1; q <= 1; q++)
        for (let p = -1; p <= 1; p++) {
          const k = ((((i + p) % n) + n) % n) + ((((j + q) % n) + n) % n) * n, dx = px[k] - (k % n) + i + p - a, dy = py[k] - Math.floor(k / n) + j + q - b, d = Math.sqrt(dx * dx + dy * dy);
          if (d < d1) (d2 = d1), (d1 = d);
          else if (d < d2) d2 = d;
        }
      const thin = Math.max(0, 1 - (d2 - d1) / 0.2), glow = Math.max(0, 1 - (d2 - d1) / 0.62), o = (y * size + x) * 4;
      out[o] = 255 * Math.min(1, thin * thin * 0.75 + glow * glow * 0.32);
      out[o + 1] = 255 * Math.max(0, Math.min(1, (cloud(u, v) - 0.5) * 1.5 + 0.5));
      out[o + 2] = 255 * random();
      out[o + 3] = 255;
    }
  return out;
}
export function rippleTexture(size = 256) {
  const map = new THREE.DataTexture(rippleData(size), size, size, THREE.RGBAFormat);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}
