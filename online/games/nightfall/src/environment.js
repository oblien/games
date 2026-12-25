import { WIDTH, HEIGHT, rooms, corridors, cell, furniture, hatches } from './layout.js';
import { sheet } from './actors.js';
export const scale = 5,
  margin = 132;
const ink = '#0b2241';
export function box(c, x, y, w, h, r, fill, line, l = 0.4) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (line) {
    c.lineWidth = l;
    c.strokeStyle = line;
    c.stroke();
  }
}
export function oval(c, x, y, rx, ry, f, s, l = 0.3) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = l;
    c.stroke();
  }
}
export function grad(c, x, y, z, t, ...stops) {
  const g = c.createLinearGradient(x, y, z, t);
  stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
  return g;
}
function patches(c, x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
  for (let j = 0; j < h; j += 10)
    for (let i = 0; i < w; i += 10) {
      const u = i + x,
        v = j + y;
      const g = grad(c, u, v, u + 6, v + 11, '#ffffff3c', '#ffffff10', '#2531600e');
      box(c, u + 0.08, v + 0.08, 9.84, 9.84, 0.74, g, '#22416a45', 0.18);
      box(c, u + 0.26, v + 0.26, 9.48, 9.48, 0.5, null, '#f8feff65', 0.18);
      if ((i + j) % 20 === 0) {
        for (const a of [0.92, 9.08])
          for (const b of [0.92, 9.08]) oval(c, u + a, v + b, 0.15, 0.15, '#22436372');
      } else if ((i * 3 + j * 5) % 70 === 0) {
        for (let a = 0; a < 3; a++) box(c, u + 5 + a, v + 0.88, 0.5, 1.3, 0.2, '#203c6950');
      }
    }
}
function stripe(c, x, y, w) {
  box(c, x, y, w, 1.6, 0.15, ink);
  c.save();
  c.translate(x + 0.4, y + 0.2);
  c.transform(1, 0, -0.6, 1, 0, 0);
  c.fillStyle = '#ffcc33';
  for (let i = 1; i < w - 1; i += 2.6) c.fillRect(i, 0, 1.33, 1.2);
  c.restore();
}
export function scenery(sea) {
  const a = sheet((WIDTH + margin * 2) * scale, (HEIGHT + margin * 2) * scale),
    c = a.getContext('2d', { alpha: false, willReadFrequently: true });
  c.scale(scale, scale);
  c.translate(margin, margin);
  c.lineJoin = 'round';
  for (let j = -1; j < 3; j++)
    for (let i = -1; i < 3; i++) {
      const w = 225,
        h = 168;
      c.save();
      c.translate(i * w + (i % 2 ? w : 0), j * h + (j % 2 ? h : 0));
      c.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1);
      c.drawImage(sea, 0, 0, w + 0.1, h + 0.1);
      c.restore();
    }
  c.fillStyle = '#00205242';
  c.fillRect(-margin, -margin, WIDTH + margin * 2, HEIGHT + margin * 2);
  const deck = [...corridors, ...rooms];
  for (const [dy, pad, color] of [
    [11, 6, '#012a575b'],
    [7, 5, '#001d40b5'],
    [4, 4, '#082340'],
    [3.4, 3.55, '#1c4066'],
    [1.2, 3.35, '#406995'],
    [-0.2, 3, '#0d2243'],
    [0, 2.1, '#c7e9ef'],
    [0, 1, '#305078'],
  ]) {
    for (const [x, y, w, h] of deck)
      box(c, x - pad, y + dy - pad, w + 2 * pad, h + 2 * pad, 2 + pad * 0.65, color);
  }
  for (const [x, y, w, h] of corridors) {
    patches(c, x, y, w, h, '#8ba4c1');
    const horizontal = w >= h;
    c.save();
    c.translate(horizontal ? x : x + w, y);
    if (!horizontal) c.rotate(Math.PI / 2);
    const a = horizontal ? w : h,
      b = horizontal ? h : w;
    for (const yy of [2, b - 2]) {
      box(c, 0, yy - 1, a, 2, 0, '#2d4565');
      for (let i = 1; i < a; i += 5) box(c, i, yy - 0.34, 3.2, 0.68, 0.2, '#7af7ff');
    }
    for (const u of [2, a - 2]) {
      c.save();
      c.translate(u, 4);
      c.rotate(Math.PI / 2);
      stripe(c, 0, 0, b - 8);
      c.restore();
    }
    c.restore();
  }
  for (const [i, [x, y, w, h, name, col, trim]] of rooms.entries()) {
    patches(c, x, y, w, h, col);
    box(c, x + 3, y + 3, w - 6, h - 6, 5, null, '#27426352', 1.45);
    box(c, x + 3, y + 3, w - 6, h - 6, 5, null, '#ffffffc0', 0.58);
    box(c, x + 5, y + 5, w - 10, h - 10, 3, null, '#ffffff6b', 0.19);
    const cx = x + w / 2,
      cy = y + h * 0.58;
    for (const dx of [-1, 1]) {
      c.save();
      c.translate(cx + dx * (w * 0.5 - 8), y + h / 2);
      c.scale(dx, 1);
      c.fillStyle = '#fcfeff88';
      for (let j = 0; j <= 1; j++) {
        c.beginPath();
        c.moveTo(-j * 2, -2.5);
        c.lineTo(1.7 - j * 2, 0);
        c.lineTo(-j * 2, 2.5);
        c.lineTo(-1 - j * 2, 2.5);
        c.lineTo(0.7 - j * 2, 0);
        c.lineTo(-1 - j * 2, -2.5);
        c.fill();
      }
      c.restore();
    }
    if (i === 7) {
      oval(c, 218, 141, 25, 20, '#357aa1aa', '#e5fdffab', 0.5);
      oval(c, 218, 141, 22, 17, '#7caacf', '#20456b80', 1.8);
      c.setLineDash([2, 4]);
      oval(c, 218, 141, 22, 17, null, '#80f9ff', 0.65);
      c.setLineDash([]);
    }
    if (i === 6) {
      for (const sx of [-1, 1]) {
        box(c, cx + sx * 29 - 4, cy - 1.6, 8, 3.2, 0.4, '#fff9');
        box(c, cx + sx * 29 - 1.6, cy - 4, 3.2, 8, 0.4, '#fff9');
      }
    }
    if (i === 5 || i === 4 || i === 2) {
      for (const v of [-1, 1]) {
        stripe(c, cx - 17, cy + v * 12, 34);
      }
    }
    const ty = y + h - 11;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '1000 4.5px system-ui';
    c.fillStyle = '#163a6069';
    c.fillText(name.toUpperCase(), cx, ty);
    c.fillStyle = '#efffff75';
    c.fillText(name.toUpperCase(), cx, ty - 0.26);
    for (const u of [cx - 19, cx + 19]) {
      box(c, u - 2, ty - 1, 4, 2, 0.4, '#24416166');
      box(c, u - 1.6, ty - 0.55, 3.2, 1.1, 0.2, trim);
    }
    const g = c.createRadialGradient(cx, cy, h * 0.15, cx, cy, Math.max(w, h) * 0.69);
    g.addColorStop(0, '#fff0');
    g.addColorStop(0.68, '#14428120');
    g.addColorStop(1, '#00214876');
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
  }
  // Continuous wall runs. The northern ones have tall pressure windows looking
  // into the ocean, side bulkheads stay low enough to see the player.
  for (let y = 0; y < HEIGHT; y += 10)
    for (let x = 0; x < WIDTH; x += 10) {
      if (!cell(x, y)) continue;
      if (!cell(x, y - 10)) {
        let count = 0;
        if (!cell(x - 10, y) || cell(x - 10, y - 10)) {
          while (cell(x + count * 10, y) && !cell(x + count * 10, y - 10)) count++;
          const w = 10 * count;
          c.save();
          c.translate(x, y);
          box(c, -2, -11, w + 4, 11.9, 1.3, ink);
          box(c, -1.45, -10.45, w + 2.9, 3, 1, grad(c, 0, -10.5, 0, -8, '#e1f4fc', '#659fbf', '#223959'));
          box(c, -1, -1, w + 2, 1.65, 0.3, grad(c, 0, -1, 0, 0.65, '#afd6e5', '#31547a'));
          const n = Math.max(1, Math.round(w / 17));
          for (let k = 0; k < n; k++) {
            const a = (w / n) * k,
              b = w / n;
            box(c, a + 0.4, -8.7, b - 0.8, 7.3, 0.58, '#517b9d', ink, 0.56);
            box(
              c,
              a + 1,
              -8.25,
              b - 2,
              6.45,
              0.46,
              grad(c, 0, -8.25, 0, -1.8, '#135897', '#07b5cf', '#68f8f6'),
              ink,
              0.32,
            );
            c.save();
            c.clip();
            c.globalAlpha = 0.6;
            c.drawImage(
              sea,
              (x * 22 + k * 30) % 1100,
              (y * 11 + x * 12) % 630,
              320,
              165,
              a + 1,
              -8.25,
              b - 2,
              6.45,
            );
            c.restore();
            c.fillStyle = '#dbffff60';
            c.beginPath();
            c.moveTo(a + b * 0.44, -8);
            c.lineTo(a + b * 0.64, -8);
            c.lineTo(a + b * 0.36, -2);
            c.lineTo(a + b * 0.16, -2);
            c.closePath();
            c.fill();
            box(c, a + b / 2 - 2.8, -10.3, 5.6, 1.1, 0.4, '#deffff', ink, 0.15);
            box(
              c,
              a - 1.1,
              -9.6,
              2.2,
              9.9,
              0.6,
              grad(c, a - 1, -9, a + 1, -9, '#94bfda', '#40628b', '#224063'),
              ink,
            );
            box(c, a - 0.4, -7, 0.8, 4, 0.35, '#bfffff');
          }
          const sh = grad(c, 0, 0, 0, 6, '#001a4c55', '#001e5c00');
          c.fillStyle = sh;
          c.fillRect(0, 0.3, w, 6);
          c.restore();
        }
      }
      for (const sx of [-1, 1])
        if (!cell(x + sx * 10, y)) {
          c.save();
          c.translate(sx < 0 ? x : x + 10, y);
          c.scale(-sx, 1);
          box(c, -3.3, -0.25, 4, 10.5, 0.65, '#37618a', ink);
          box(c, -2.55, 0.1, 2.6, 9.75, 0.5, grad(c, -2.6, 0, 0, 0, '#99bacd', '#d5ecf1', '#6599c4'));
          box(c, -1.92, 1.6, 1.27, 6.9, 0.4, ink);
          box(c, -1.67, 1.95, 0.77, 6.2, 0.35, '#74f3ff');
          c.fillStyle = grad(c, 0.4, 0, 3.8, 0, '#0d295d48', '#10306700');
          c.fillRect(0.4, 0, 3.4, 10);
          c.restore();
        }
      if (!cell(x, y + 10)) {
        box(c, x - 0.2, y + 9.4, 10.4, 5.2, 0.58, '#315077', ink);
        box(c, x - 0.1, y + 9.5, 10.2, 2.4, 0.4, grad(c, 0, y + 9.5, 0, y + 11.9, '#e6f4fb', '#769cbc'));
        box(c, x + 1, y + 12.4, 8, 1.5, 0.35, ink);
        box(c, x + 1.5, y + 12.7, 7, 0.8, 0.3, '#5fe9f3');
      }
    }
  for (const { x, y } of hatches) {
    oval(c, x, y, 7.6, 5.5, '#4e6f91', ink, 0.48);
    oval(c, x, y, 6.3, 4.35, '#112745', '#9db8d3', 0.52);
    for (let i = -2; i <= 2; i++) {
      const w = 11 - i * i;
      box(c, x - w / 2, y + i * 1.52 - 0.5, w, 1, 0.25, '#537290');
    }
  }
  for (const [, x, y, w] of furniture) {
    oval(c, x + 0.6, y - 2, w * 0.46, w * 0.17, '#08295545');
    oval(c, x, y - 2, w * 0.4, w * 0.124, '#05224049');
  }
  return a;
}
// Each cell of the atlas is isolated. The transparent gutters vary slightly.
const bounds = [
  [50, 8, 364, 402],
  [411, 66, 423, 319],
  [849, 25, 392, 371],
  [8, 428, 397, 382],
  [424, 431, 382, 374],
  [840, 429, 400, 372],
  [21, 856, 384, 365],
  [421, 838, 417, 388],
  [833, 858, 410, 357],
];
export function furnish(img, screens) {
  return furniture.map(([type, x, y, w], id) => {
    if (!bounds[type]) {
      const h = w * 0.81,
        tex = sheet(Math.round(9 * w), Math.round(9 * h)),
        pen = tex.getContext('2d');
      pen.scale(9, 9);
      screens(pen, w, h);
      return { x, y, w, h, tex, id, depth: y - 4, live: true };
    }
    const [a, b, u, v] = bounds[type],
      h = (w * v) / u;
    const tex = sheet(Math.round(9 * w), Math.round(9 * h));
    tex
      .getContext('2d', { willReadFrequently: true })
      .drawImage(img, a, b, u, v, 0, 0, tex.width, tex.height);
    return { x, y, w, h, tex, id, depth: y - 4 };
  });
}
