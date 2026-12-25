// All pictures of a store on one sheet: signs, posters, windows, price tags. Painted with canvas 2D, crisp and tiny.
import * as THREE from 'three';
import { UPGRADE } from '../../data/upgrades.js';
import { C } from './kit.js';
import { goodsCanvas, lookOf } from './goods.js';

export const BIG = '"Bagel Fat One", "Arial Rounded MT Bold", sans-serif', TEXT = 'Fredoka, "Trebuchet MS", sans-serif';
const hasDom = typeof document !== 'undefined';

/** Sheet with a simple row packer. put(key, w, h, draw) returns where the picture is, in texture coordinates */
export function createAtlas(width = 2048, height = 1024) {
  const canvas = hasDom ? document.createElement('canvas') : null, g = canvas?.getContext('2d');
  if (canvas) (canvas.width = width), (canvas.height = height);
  const texture = canvas ? new THREE.CanvasTexture(canvas) : new THREE.Texture();
  Object.assign(texture, { colorSpace: THREE.SRGBColorSpace, anisotropy: 4, name: 'store pictures' });
  const jobs = [], places = new Map();
  let x = 0, y = 0, row = 0;
  const paint = () => {
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, width, height);
    for (const { at, draw } of jobs) {
      g.save();
      g.translate(at.x, at.y);
      g.beginPath();
      g.rect(-1, -1, at.w + 2, at.h + 2);
      g.clip();
      draw(g, at.w, at.h);
      g.restore();
    }
    g.fillStyle = '#fff';
    g.fillRect(0, height - 24, 24, 24); // plain parts of the store look up this white corner (uv 0,0)
    texture.needsUpdate = true;
  };
  return {
    canvas, texture, paint, jobs,
    put(key, w, h, draw) {
      if (places.has(key)) return places.get(key);
      if (x + w + 3 > width) (x = 0), (y += row + 3), (row = 0);
      if (y + h > height - 26) console.warn('[store] picture sheet is full:', key);
      const at = { x, y, w, h, u0: (x + 0.5) / width, u1: (x + w - 0.5) / width, v0: 1 - (y + h - 0.5) / height, v1: 1 - (y + 0.5) / height };
      (x += w + 3), (row = Math.max(row, h));
      places.set(key, at), jobs.push({ at, draw });
      return at;
    },
    dispose: () => texture.dispose(),
  };
}

// ------------------------------------------------------------------ drawing helpers
export const rr = (g, x, y, w, h, r) => (g.beginPath(), g.roundRect(x, y, w, h, r));
export function write(g, text, x, y, size, color = C.ink, { font = BIG, align = 'center', max, weight = '', line } = {}) {
  g.font = weight + ' ' + size + 'px ' + font;
  g.textAlign = align;
  g.textBaseline = 'middle';
  if (max) for (let s = size; s > 6 && g.measureText(text).width > max; s -= 1) g.font = weight + ' ' + s + 'px ' + font;
  if (line) (g.lineJoin = 'round'), (g.lineWidth = line[1]), (g.strokeStyle = line[0]), g.strokeText(text, x, y);
  g.fillStyle = color;
  g.fillText(text, x, y);
}
const dot = (g, x, y, r, color) => ((g.fillStyle = color), g.beginPath(), g.arc(x, y, r, 0, 7), g.fill());
const oval = (g, x, y, a, b, color, turn = 0) => ((g.fillStyle = color), g.beginPath(), g.ellipse(x, y, a, b, turn, 0, 7), g.fill());
const poly = (g, points, color) => ((g.fillStyle = color), g.beginPath(), points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))), g.closePath(), g.fill());

/** Henrietta, the hen of the chain. s: height */
export function hen(g, x, y, s, { body = '#ffffff', wing = '#ffe3ef', wink = false } = {}) {
  g.save();
  g.translate(x, y);
  g.scale(s / 100, s / 100);
  g.lineJoin = 'round';
  const ink = (w = 5) => ((g.strokeStyle = C.ink), (g.lineWidth = w), g.stroke());
  g.fillStyle = C.sun;
  for (const k of [-10, 10]) (g.beginPath(), g.roundRect(k - 4, 36, 8, 15, 3), g.fill(), ink(4));
  g.fillStyle = '#e8392f';
  g.beginPath(), g.arc(-12, -40, 9, 0, 7), g.arc(1, -46, 10, 0, 7), g.arc(13, -40, 8, 0, 7), g.fill(), ink(4);
  g.fillStyle = body;
  g.beginPath(), g.moveTo(-42, 6), g.quadraticCurveTo(-52, -24, -36, -16), g.bezierCurveTo(-30, -52, 34, -52, 35, -8), g.bezierCurveTo(48, 30, 20, 44, 0, 44), g.bezierCurveTo(-26, 44, -40, 28, -42, 6), g.closePath(), g.fill(), ink();
  oval(g, -14, 16, 19, 13, wing, -0.3), (g.beginPath(), g.ellipse(-14, 16, 19, 13, -0.3, 0, 7), ink(4));
  dot(g, 8, -18, 8.5, C.ink), dot(g, 10.5, -21, 3, '#fff');
  if (wink) (g.beginPath(), g.arc(28, -17, 6, Math.PI, 0), ink(4));
  else dot(g, 28, -18, 7, C.ink), dot(g, 30, -21, 2.6, '#fff');
  poly(g, [[14, -9], [32, -9], [23, 4]], '#ff9a2e'), (g.beginPath(), g.moveTo(14, -9), g.lineTo(32, -9), g.lineTo(23, 4), g.closePath(), ink(4));
  oval(g, 2, -5, 5, 3.4, '#ff9cc6'), oval(g, 34, -5, 4, 3.2, '#ff9cc6');
  g.restore();
}
/** Foxley, the rival's fox */
export function fox(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s / 100, s / 100);
  g.lineJoin = 'round';
  const ink = (w = 5) => ((g.strokeStyle = C.ink), (g.lineWidth = w), g.stroke());
  for (const k of [-1, 1]) (poly(g, [[k * 12, -26], [k * 40, -48], [k * 38, -8]], '#ff8a3d'), g.beginPath(), g.moveTo(k * 12, -26), g.lineTo(k * 40, -48), g.lineTo(k * 38, -8), g.closePath(), ink());
  g.fillStyle = '#ff8a3d';
  g.beginPath(), g.moveTo(-40, -10), g.bezierCurveTo(-34, -40, 34, -40, 40, -10), g.quadraticCurveTo(30, 22, 0, 42), g.quadraticCurveTo(-30, 22, -40, -10), g.fill(), ink();
  poly(g, [[-38, -4], [-10, 6], [0, 40], [-22, 24]], '#fff'), poly(g, [[38, -4], [10, 6], [0, 40], [22, 24]], '#fff');
  dot(g, -15, -8, 6.5, C.ink), dot(g, 15, -8, 6.5, C.ink), dot(g, -13, -10, 2.4, '#fff'), dot(g, 17, -10, 2.4, '#fff'), dot(g, 0, 36, 7, C.ink);
  g.restore();
}
const sun = (g, x, y, r, n, a, b) => { for (let i = 0; i < n; i++) (g.fillStyle = i % 2 ? a : b), g.beginPath(), g.moveTo(x, y), g.arc(x, y, r, (i / n) * Math.PI * 2, ((i + 1.02) / n) * Math.PI * 2), g.fill(); };
function paper(g, w, h, color) {
  (g.fillStyle = C.ink), rr(g, 0, 0, w, h, 12), g.fill();
  g.save(), rr(g, 5, 5, w - 10, h - 10, 8), g.clip(), (g.fillStyle = color), g.fillRect(0, 0, w, h);
}

/** Posters, 150 x 200. DESIGN.md: the back walls carry posters of Henrietta */
export const POSTERS = {
  hen(g, w, h) { paper(g, w, h, C.berry), sun(g, w / 2, 92, 180, 24, '#ff4f9a', '#ff6fae'), hen(g, w / 2 - 2, 96, 112), write(g, "HENRIETTA'S", w / 2, 26, 21, '#fff', { max: w - 22 }), (g.fillStyle = C.sun), g.fillRect(0, h - 48, w, 48), write(g, 'EVERYTHING,', w / 2, h - 34, 15), write(g, 'nearly always', w / 2, h - 17, 14, C.ink, { font: TEXT, weight: 600 }), g.restore(); },
  sale(g, w, h) { paper(g, w, h, C.sun), sun(g, w / 2, 86, 170, 20, '#ffc83d', '#ffdc7d'), write(g, 'SALE', w / 2, 66, 54, '#e8392f', { line: ['#fff', 10] }), write(g, '2 FOR 3', w / 2, 118, 30), write(g, 'ask no questions', w / 2, 146, 14, C.ink, { font: TEXT, weight: 600 }), (g.fillStyle = '#e8392f'), g.fillRect(0, h - 34, w, 34), write(g, 'TODAY ONLY*', w / 2, h - 18, 17, '#fff'), g.restore(); },
  sale2(g, w, h) { paper(g, w, h, '#2f8fe0'), write(g, 'HALF', w / 2, 58, 44, '#fff'), write(g, 'PRICE', w / 2, 98, 40, C.sun), write(g, 'of theirs', w / 2, 134, 18, '#fff', { font: TEXT, weight: 600 }), g.restore(); },
  fresh(g, w, h) { paper(g, w, h, '#bdf0c0'), icon(g, 8, w / 2 - 50, 26, 100), write(g, 'FRESH', w / 2, 146, 34, '#1d7a3a'), write(g, 'since this morning', w / 2, 174, 14, C.ink, { font: TEXT, weight: 600 }), g.restore(); },
  big(g, w, h) { paper(g, w, h, '#4fc3ff'), icon(g, 11, w / 2 - 54, 22, 108, 4), write(g, 'BIGGER', w / 2, 148, 28, '#fff', { line: [C.ink, 6] }), write(g, 'than necessary', w / 2, 175, 15, C.ink, { font: TEXT, weight: 600 }), g.restore(); },
  throw(g, w, h) { paper(g, w, h, '#ffe3ef'), icon(g, 0, 22, 18, 62), icon(g, 1, 74, 62, 58), write(g, 'THROW IT!', w / 2, 142, 27, C.berry), write(g, 'the door is shut', w / 2, 172, 14, C.ink, { font: TEXT, weight: 600 }), g.restore(); },
  cold(g, w, h) { paper(g, w, h, '#dff4ff'), hen(g, w / 2, 86, 104, { body: '#bfe4ff', wing: '#8cc7e8' }), write(g, 'KEEP COOL', w / 2, 158, 23, '#27689f'), write(g, 'we have no choice', w / 2, 180, 13, C.ink, { font: TEXT, weight: 600 }), g.restore(); },
  fish(g, w, h) { paper(g, w, h, '#ff8a70'), icon(g, 9, 14, 24, 122), write(g, 'FISH', w / 2, 146, 40, '#fff', { line: [C.ink, 7] }), write(g, 'still moving', w / 2, 176, 15, C.ink, { font: TEXT, weight: 600 }), g.restore(); },
  ship(g, w, h) { paper(g, w, h, '#a9e6ea'), dot(g, 110, 44, 20, C.sun), poly(g, [[22, 100], [128, 100], [108, 132], [40, 132]], '#e8392f'), (g.fillStyle = '#fff'), g.fillRect(48, 72, 56, 28), (g.fillStyle = C.ink), g.fillRect(84, 50, 12, 22), (g.fillStyle = '#1c8c94'), g.fillRect(0, 128, w, 80), write(g, 'NEXT STOP:', w / 2, 150, 15, '#fff'), write(g, 'LUNCH', w / 2, 174, 26, C.sun), g.restore(); },
  rules(g, w, h) { paper(g, w, h, '#fffbf1'), (g.fillStyle = '#e8392f'), g.fillRect(0, 0, w, 40), write(g, 'HOUSE RULES', w / 2, 23, 18, '#fff', { max: w - 24 }), ['1. Smile', '2. Do not run', '3. Run', '4. It was Sam'].forEach((t, i) => write(g, t, 20, 66 + i * 32, 18, C.ink, { font: TEXT, weight: 600, align: 'left' })), g.restore(); },
  team(g, w, h) { paper(g, w, h, '#4fc3ff'), write(g, 'CLERK OF', w / 2, 26, 19, '#fff'), write(g, 'THE MONTH', w / 2, 46, 19, '#fff'), (g.fillStyle = C.ink), rr(g, 33, 64, 84, 96, 8), g.fill(), (g.fillStyle = '#fff4de'), g.fillRect(39, 70, 72, 84), oval(g, w / 2, 156, 30, 26, C.ink), dot(g, w / 2, 118, 20, C.ink), dot(g, w / 2 - 7, 116, 5, '#fff'), dot(g, w / 2 + 7, 116, 5, '#fff'), (g.fillStyle = C.lime), g.beginPath(), g.arc(w / 2, 108, 21, Math.PI, 0), g.fill(), g.fillRect(w / 2 - 4, 104, 34, 6), write(g, 'position vacant', w / 2, 178, 14, C.ink, { font: TEXT, weight: 600 }), g.restore(); },
  days(g, w, h) { paper(g, w, h, '#ffd9e8'), write(g, '0', w / 2, 82, 92, C.berry, { line: ['#fff', 10] }), write(g, 'DAYS WITHOUT', w / 2, 146, 17), write(g, 'AN ACCIDENT', w / 2, 168, 17), g.restore(); },
  fox(g, w, h) { paper(g, w, h, '#2f8fe0'), sun(g, w / 2, 88, 180, 24, '#2f8fe0', '#4aa3ee'), fox(g, w / 2, 92, 104), write(g, "FOXLEY'S", w / 2, 26, 24, '#fff'), (g.fillStyle = C.sun), g.fillRect(0, h - 44, w, 44), write(g, 'cheaper. somehow.', w / 2, h - 22, 15, C.ink, { font: TEXT, weight: 600 }), g.restore(); },
};
const icon = (g, t, x, y, s, a = 0) => g.drawImage(goodsCanvas(t, a), x, y, s, s);

export function windowPic(g, w, h, night = false) {
  (g.fillStyle = '#ffffff'), rr(g, 0, 0, w, h, 14), g.fill();
  g.save(), rr(g, 9, 9, w - 18, h - 18, 8), g.clip();
  const sky = g.createLinearGradient(0, 0, 0, h);
  (night ? [[0, '#20204e'], [1, '#4b3f8f']] : [[0, '#7fd0ff'], [1, '#e4f7ff']]).forEach(([k, c]) => sky.addColorStop(k, c));
  (g.fillStyle = sky), g.fillRect(0, 0, w, h);
  if (night) {
    for (const [x, y, r] of [[30, 30, 2], [70, 22, 3], [120, 40, 2], [150, 26, 2.5], [96, 60, 2]]) dot(g, x, y, r, '#fff');
    dot(g, w - 46, 46, 18, '#fff3c0'), dot(g, w - 54, 41, 15, '#2b2a60');
  } else for (const [x, y, s] of [[48, 58, 1], [130, 40, 0.8]]) for (const [a, b, r] of [[0, 0, 15], [16, 4, 12], [-16, 5, 11], [4, 8, 14]]) dot(g, x + a * s, y + b * s, r * s, '#fff');
  poly(g, [[0, h], [0, h * 0.72], [w * 0.3, h * 0.58], [w * 0.62, h * 0.76], [w, h * 0.62], [w, h]], night ? '#2a2d63' : '#9be15d');
  g.fillStyle = 'rgba(255,255,255,.35)';
  poly(g, [[w * 0.12, h], [w * 0.42, 0], [w * 0.56, 0], [w * 0.26, h]], 'rgba(255,255,255,.28)');
  g.restore();
  (g.fillStyle = '#ffffff'), g.fillRect(w / 2 - 4, 6, 8, h - 12), g.fillRect(6, h / 2 - 4, w - 12, 8);
}
export function signPic(g, w, h, text, back, color = '#fff', { sub, size } = {}) {
  (g.fillStyle = C.ink), rr(g, 0, 0, w, h, h * 0.26), g.fill();
  (g.fillStyle = back), rr(g, 5, 5, w - 10, h - 10, h * 0.2), g.fill();
  (g.fillStyle = 'rgba(255,255,255,.22)'), rr(g, 9, 8, w - 18, h * 0.24, h * 0.12), g.fill();
  write(g, text, w / 2, h * (sub ? 0.42 : 0.54), size ?? h * 0.56, color, { max: w - 26 });
  if (sub) write(g, sub, w / 2, h * 0.76, h * 0.24, color, { font: TEXT, weight: 600, max: w - 26 });
}
/** Name of the chain over the wall: letters on a board with the mascot */
export function namePic(g, w, h, { name = "HENRIETTA'S", back = C.berry, animal = hen } = {}) {
  (g.fillStyle = C.ink), rr(g, 0, 0, w, h, 30), g.fill();
  (g.fillStyle = back), rr(g, 6, 6, w - 12, h - 12, 25), g.fill();
  (g.fillStyle = 'rgba(255,255,255,.18)'), rr(g, 12, 11, w - 24, h * 0.26, 16), g.fill();
  write(g, name, w / 2 + h * 0.36, h * 0.55, h * 0.56, '#fff', { line: [C.ink, 11], max: w - h - 40 });
  write(g, name, w / 2 + h * 0.36, h * 0.55, h * 0.56, '#fff', { max: w - h - 40 });
  dot(g, h * 0.56, h / 2, h * 0.4, '#fff4de');
  animal(g, h * 0.56, h * 0.52, h * 0.72);
}

/** One 256 x 224 block per rack: header board, end cap, price tag. The geometry of racks.js knows the places inside */
export const CELL = { w: 256, h: 224, head: [0, 0, 256, 92], cap: [0, 96, 116, 126], tag: [122, 96, 76, 56], price: [122, 156, 76, 56] };
export function rackPic(g, spot, price) {
  const look = lookOf(spot.good), pale = spot.good === 5, frame = pale ? C.pink : look;
  const board = (x, y, w, h, r) => {
    (g.fillStyle = C.ink), rr(g, x, y, w, h, r), g.fill();
    (g.fillStyle = frame), rr(g, x + 4, y + 4, w - 8, h - 8, r - 3), g.fill();
    (g.fillStyle = '#fffdf7'), rr(g, x + 11, y + 11, w - 22, h - 22, r - 7), g.fill();
  };
  board(0, 0, 256, 92, 20);
  (g.fillStyle = C.ink), rr(g, 18, 18, 62, 56, 14), g.fill();
  write(g, String(spot.aisle), 49, 48, 46, C.sun, { max: 50 });
  for (let i = 0; i < 2; i++) icon(g, spot.good, 92 + i * 74, 9, 74);
  board(0, 96, 116, 126, 20);
  icon(g, spot.good, 13, 104, 90);
  write(g, 'AISLE ' + spot.aisle, 58, 204, 17, C.ink, { max: 88 });
  (g.fillStyle = C.ink), rr(g, 122, 96, 76, 56, 12), g.fill(), (g.fillStyle = C.sun), rr(g, 126, 100, 68, 48, 9), g.fill();
  icon(g, spot.good, 137, 100, 48);
  (g.fillStyle = C.ink), rr(g, 122, 156, 76, 56, 12), g.fill(), (g.fillStyle = C.sun), rr(g, 126, 160, 68, 48, 9), g.fill();
  write(g, '$' + price, 160, 185, 32, C.ink, { max: 60 });
}

/** Upgrade mats of the vote */
export function matPic(g, w, h, id, color, glyph) {
  const u = UPGRADE[id] ?? { name: id, good: '' };
  (g.fillStyle = C.ink), rr(g, 0, 0, w, h, 34), g.fill();
  (g.fillStyle = color), rr(g, 7, 7, w - 14, h - 14, 28), g.fill();
  (g.setLineDash([16, 10])), (g.strokeStyle = 'rgba(255,255,255,.85)'), (g.lineWidth = 6), rr(g, 19, 19, w - 38, h - 38, 20), g.stroke(), g.setLineDash([]);
  dot(g, w / 2, h * 0.39, h * 0.22, '#fff');
  if (glyph) g.drawImage(glyph, w / 2 - h * 0.17, h * 0.39 - h * 0.17, h * 0.34, h * 0.34);
  write(g, u.name.toUpperCase(), w / 2, h * 0.73, 26, '#fff', { max: w - 44, line: [C.ink, 7] });
  write(g, u.name.toUpperCase(), w / 2, h * 0.73, 26, '#fff', { max: w - 44 });
}
