// OWNER: polish role (tonight). Procedural canvas textures for the medieval town style (shared with the war arena).
// All canvases <= 512 px. Textures are cached: call the getters as often as you like.
import {
  STYLIZED
} from '../shared/style.js';
import THREE from '../shared/three.js';
import {
  canvasTex,
  makeRng
} from '../shared/textures.js';
import {
  ivyPatch
} from '../shared/ivy.js';

const cache = {};
const once = (k, f) => cache[k] || (cache[k] = f());

/** Draw a shape at (x, y) and at its wrapped copies so the tile repeats without seams. */
function wrapped(n, x, y, r, draw) {
  for (const ox of [-n, 0, n])
    for (const oy of [-n, 0, n])
      if (x + ox > -r && x + ox < n + r && y + oy > -r && y + oy < n + r) draw(x + ox, y + oy);
}

function noise(g, n, rr, count, a, light = 'rgba(255,255,255,', dark = 'rgba(0,0,0,') {
  for (let i = 0; i < count; i++) {
    g.fillStyle = (rr() < 0.5 ? light : dark) + (a * rr()).toFixed(3) + ')';
    const r = 2 + rr() * n * 0.06;
    wrapped(n, rr() * n, rr() * n, r, (x, y) => {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    });
  }
}

/** A half-timbered bay with a shuttered window over plaster or pale limestone. */
export const timberTex = limestone => once(limestone ? 'timber-stone' : 'timber', () => canvasTex(STYLIZED ? 1024 : 256, (g, n) => {
  const rr = makeRng(5);
  if (STYLIZED) {
    g.scale(4, 4);
    n = 256;
  }
  g.fillStyle = STYLIZED ? '#f7e6c0' : '#efe2c4';
  g.fillRect(0, 0, n, n);
  if (!STYLIZED) noise(g, n, rr, 160, 0.08);
  if (limestone) {
    // Whitewashed infill. Paint it first so the beams and panes stay clear.
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = .64;
    const height = n * .78;
    g.drawImage(limestone, 0, 0, n, height);
    g.drawImage(limestone, 0, height, n, height);
    g.restore();
  }
  // plaster: soft stains, a few hairline cracks, weathering darker towards the sill beam
  for (let i = 0; i < 14; i++) {
    const x = rr() * n,
      y = rr() * n,
      r = 8 + rr() * 22;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(150,120,80,.10)');
    gr.addColorStop(1, 'rgba(150,120,80,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const wg = g.createLinearGradient(0, 200, 0, 240);
  wg.addColorStop(0, 'rgba(110,90,60,0)');
  wg.addColorStop(1, 'rgba(110,90,60,.22)');
  g.fillStyle = wg;
  g.fillRect(0, 170, n, 70);
  if (!limestone) {
    g.strokeStyle = 'rgba(90,70,50,.35)';
    g.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      let x = 20 + rr() * 216,
        y = 20 + rr() * 200;
      g.beginPath();
      g.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        x += (rr() - 0.5) * 12;
        y += 4 + rr() * 6;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  }
  const beam = (x, y, w, h) => {
    g.fillStyle = '#4b2f1d';
    g.fillRect(x, y, w, h);
    // grain + edge highlight/shadow so the bump map reads the beams as proud of the plaster
    g.strokeStyle = 'rgba(20,10,4,.4)';
    g.lineWidth = 1;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      if (w > h) {
        const yy = y + 2 + rr() * (h - 4);
        g.moveTo(x, yy);
        g.bezierCurveTo(x + w * 0.3, yy + (rr() - 0.5) * 3, x + w * 0.6, yy + (rr() - 0.5) * 3, x + w, yy + (rr() - 0.5) * 2);
      } else {
        const xx = x + 2 + rr() * (w - 4);
        g.moveTo(xx, y);
        g.bezierCurveTo(xx + (rr() - 0.5) * 3, y + h * 0.3, xx + (rr() - 0.5) * 3, y + h * 0.6, xx + (rr() - 0.5) * 2, y + h);
      }
      g.stroke();
    }
    g.fillStyle = 'rgba(255,220,170,.10)';
    if (w > h) g.fillRect(x, y, w, 2);
    else g.fillRect(x, y, 2, h);
    g.fillStyle = 'rgba(0,0,0,.25)';
    if (w > h) g.fillRect(x, y + h - 2, w, 2);
    else g.fillRect(x + w - 2, y, 2, h);
  };
  const brace = (x0, y0, x1, y1) => {
    g.strokeStyle = '#4b2f1d';
    g.lineWidth = 15;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    g.strokeStyle = 'rgba(20,10,4,.35)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x0, y0 - 3);
    g.lineTo(x1, y1 - 3);
    g.stroke();
  };
  brace(8, 244, 70, 166);
  brace(248, 244, 186, 166);
  brace(8, 12, 56, 52);
  brace(248, 12, 200, 52);
  beam(0, 0, n, 14);
  beam(0, 240, n, 16);
  beam(0, 0, 9, n);
  beam(247, 0, 9, n);
  beam(0, 158, n, 12);
  // peg holes at the joints
  g.fillStyle = 'rgba(20,10,4,.7)';
  for (const [x, y] of [
      [4, 7],
      [252, 7],
      [4, 164],
      [252, 164],
      [4, 248],
      [252, 248],
      [128, 164]
    ]) {
    g.beginPath();
    g.arc(x, y, 1.8, 0, 7);
    g.fill();
  }
  // window with shutters
  g.fillStyle = '#5f7f4b';
  g.fillRect(62, 48, 28, 104);
  g.fillRect(166, 48, 28, 104);
  g.strokeStyle = 'rgba(0,0,0,.25)';
  g.lineWidth = 2;
  for (const x0 of [62, 166])
    for (let x = x0 + 7; x < x0 + 28; x += 7) {
      g.beginPath();
      g.moveTo(x, 50);
      g.lineTo(x, 150);
      g.stroke();
    }
  g.fillStyle = 'rgba(30,20,10,.7)';
  for (const x0 of [62, 166]) {
    g.fillRect(x0 + 2, 62, 24, 3);
    g.fillRect(x0 + 2, 132, 24, 3);
  }
  g.fillStyle = '#3c2516';
  g.fillRect(88, 44, 80, 114);
  const gr = g.createLinearGradient(94, 50, 162, 150);
  gr.addColorStop(0, '#a9c2cf');
  gr.addColorStop(0.45, '#3d5161');
  gr.addColorStop(1, '#253340');
  g.fillStyle = gr;
  g.fillRect(95, 51, 66, 98);
  // warm interior glow at the bottom of the glass + leaded panes
  const gl = g.createLinearGradient(0, 110, 0, 149);
  gl.addColorStop(0, 'rgba(255,190,110,0)');
  gl.addColorStop(1, 'rgba(255,190,110,.25)');
  g.fillStyle = gl;
  g.fillRect(95, 110, 66, 39);
  g.strokeStyle = 'rgba(30,30,30,.45)';
  g.lineWidth = 1;
  for (let k = 0; k < 8; k++) {
    g.beginPath();
    g.moveTo(95, 51 + k * 14);
    g.lineTo(161, 51 + k * 14 + 30);
    g.stroke();
    g.beginPath();
    g.moveTo(161, 51 + k * 14);
    g.lineTo(95, 51 + k * 14 + 30);
    g.stroke();
  }
  g.fillStyle = '#3c2516';
  g.fillRect(125, 51, 6, 98);
  g.fillRect(95, 96, 66, 6);
  g.fillStyle = '#7a4a2a';
  g.fillRect(84, 150, 88, 9); // sill
  // Painted echoes of the ground-floor boxes on the distant upper storeys.
  const leaves = ['#355734', '#537d37', '#709245', '#a2ad50'];
  for (let i = 0; i < 72; i++) {
    const x = 87 + rr() * 81,
      y = 151 + Math.sin(x * .24) * 2 - rr() * 5;
    const a = rr() * 2.9 - 1.45;
    g.fillStyle = leaves[Math.floor(i / 18)];
    g.beginPath();
    g.ellipse(x, y, 1.8, 3.2 + rr() * 3, a, 0, 7);
    g.fill();
  }
  for (let i = 0; i < 12; i++) {
    const x = 90 + i * 6.8 + rr() * 4,
      y = 143 + Math.sin(x * .24) * 2 + rr() * 5;
    g.fillStyle = ['#db566d', '#ffa083', '#ffe5bd'][Math.floor(i / 2) % 3];
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI * .4 + x;
      g.beginPath();
      g.ellipse(x + 1.85 * Math.cos(a), y + 1.85 * Math.sin(a), 1.96, 1.37, a, 0, 7);
      g.fill();
    }
    g.fillStyle = '#efb848';
    g.beginPath();
    g.arc(x, y, 1.2, 0, 7);
    g.fill();
  }
}));

/** Coursed rubble stone, 2 x 2 m per tile. Each stone has its own tone and a rounded, lit face (reads well as a bump map too). */
export const stoneTex = () => once('stone', () => canvasTex(256, (g, n) => {
  const rr = makeRng(17);
  g.fillStyle = '#8c7e6a';
  g.fillRect(0, 0, n, n);
  noise(g, n, rr, 120, 0.1);
  let y = 0;
  while (y < n) {
    const h = 22 + Math.floor(rr() * 14),
      hh = Math.min(h, n - y);
    let x = -Math.floor(rr() * 30);
    while (x < n) {
      const w = 26 + Math.floor(rr() * 44),
        v = 182 + Math.floor(rr() * 45),
        warm = 4 + Math.floor(rr() * 22),
        cool = rr() < 0.18 ? 10 : 0;
      const base = [v + warm - cool, v + warm * 0.4 - 4, v - 14 + cool];
      const draw = (xx) => {
        const gr = g.createLinearGradient(xx, y, xx + w * 0.4, y + hh);
        gr.addColorStop(0, `rgb(${base[0] + 14},${base[1] + 14},${base[2] + 12})`);
        gr.addColorStop(0.55, `rgb(${base[0]},${base[1]},${base[2]})`);
        gr.addColorStop(1, `rgb(${base[0] - 22},${base[1] - 22},${base[2] - 20})`);
        g.fillStyle = gr;
        g.beginPath();
        const j = () => (rr() - 0.5) * 3;
        g.roundRect ? g.roundRect(xx + 2 + j(), y + 2, w - 4, hh - 4, 4 + rr() * 5) : g.rect(xx + 2, y + 2, w - 4, hh - 4);
        g.fill();
        if (rr() < 0.25) {
          g.fillStyle = `rgba(${rr() < 0.5 ? '120,140,70' : '160,150,110'},.22)`;
          g.beginPath();
          g.ellipse(xx + w * (0.3 + rr() * 0.4), y + hh * (0.4 + rr() * 0.4), 4 + rr() * 8, 3 + rr() * 4, 0, 0, 7);
          g.fill();
        }
        if (rr() < 0.15) {
          g.strokeStyle = 'rgba(40,30,20,.35)';
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(xx + w * rr(), y + 3);
          g.lineTo(xx + w * rr(), y + hh - 3);
          g.stroke();
        }
      };
      draw(x);
      if (x + w > n) draw(x - n); // wrap the row seamlessly
      x += w;
    }
    y += h;
  }
  noise(g, n, rr, 260, 0.07);
}));

/** Terracotta clay tiles. 1 x 1 m per tile (4 rows of 8 tiles). Neutral-warm so vertex tints vary it. */
export const roofTex = () => once('roof', () => canvasTex(256, (g, n) => {
  const rr = makeRng(23);
  g.fillStyle = '#4a2218';
  g.fillRect(0, 0, n, n);
  const rows = 8,
    cols = 8,
    th = n / rows,
    tw = n / cols;
  for (let r = rows - 1; r >= 0; r--) {
    for (let c = -1; c <= cols; c++) {
      const x = c * tw + (r % 2 ? tw / 2 : 0),
        y = r * th,
        v = rr(),
        odd = rr();
      // most tiles terracotta; a few darker (old) or paler (sun-bleached) ones break the pattern
      const k = odd < 0.12 ? 0.72 : odd > 0.9 ? 1.12 : 1;
      const C = (a, b, c2) => `rgb(${Math.min(255, a * k) | 0},${Math.min(255, b * k) | 0},${Math.min(255, c2 * k) | 0})`;
      const gr = g.createLinearGradient(x, y, x + tw, y);
      gr.addColorStop(0, C(140 + v * 30, 66 + v * 18, 48 + v * 10));
      gr.addColorStop(0.45, C(198 + v * 30, 108 + v * 20, 74 + v * 12));
      gr.addColorStop(1, C(128 + v * 25, 60 + v * 15, 44 + v * 10));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x + 1, y);
      g.lineTo(x + tw - 1, y);
      g.lineTo(x + tw - 1, y + th * 0.75);
      g.quadraticCurveTo(x + tw / 2, y + th * 1.15, x + 1, y + th * 0.75);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.fillRect(x + 1, y, tw - 2, 3);
      if (rr() < 0.1) {
        g.fillStyle = 'rgba(90,110,60,.35)';
        g.beginPath();
        g.arc(x + tw * (0.3 + rr() * 0.4), y + th * 0.5, 3 + rr() * 4, 0, 7);
        g.fill();
      } // lichen
    }
  }
  noise(g, n, rr, 140, 0.07);
}));

/** Planks, 2 x 2 m per tile: grain, knots, gaps and nail heads. */
export const woodTex = () => once('wood', () => canvasTex(256, (g, n) => {
  const rr = makeRng(31);
  g.fillStyle = '#3a2414';
  g.fillRect(0, 0, n, n);
  for (let i = 0; i < 8; i++) {
    const x = i * n / 8,
      w = n / 8 - 2,
      v = rr() * 30 - 6;
    const gr = g.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, `rgb(${142 + v},${118 + v * 0.85},${92 + v * 0.7})`);
    gr.addColorStop(0.5, `rgb(${170 + v},${142 + v * 0.85},${110 + v * 0.7})`);
    gr.addColorStop(1, `rgb(${134 + v},${110 + v * 0.85},${86 + v * 0.7})`);
    g.fillStyle = gr;
    g.fillRect(x + 1, 0, w, n);
    g.lineWidth = 1;
    for (let k = 0; k < 7; k++) {
      const xx = x + 3 + rr() * (w - 5);
      g.strokeStyle = `rgba(50,26,10,${0.2 + rr() * 0.3})`;
      g.beginPath();
      g.moveTo(xx, 0);
      g.bezierCurveTo(xx + 4, n * 0.3, xx - 4, n * 0.6, xx + (rr() - 0.5) * 4, n);
      g.stroke();
    }
    if (rr() < 0.6) {
      const ky = rr() * n,
        kx = x + 6 + rr() * (w - 12);
      g.fillStyle = 'rgba(60,32,14,.7)';
      g.beginPath();
      g.ellipse(kx, ky, 2.5, 4.5, 0, 0, 7);
      g.fill();
      g.strokeStyle = 'rgba(60,32,14,.35)';
      g.beginPath();
      g.ellipse(kx, ky, 4.5, 8, 0, 0, 7);
      g.stroke();
    }
    g.fillStyle = 'rgba(30,30,30,.8)';
    for (const ny of [10, n - 12]) {
      g.beginPath();
      g.arc(x + w * 0.3, ny, 1.5, 0, 7);
      g.arc(x + w * 0.7, ny + 1, 1.5, 0, 7);
      g.fill();
    }
    // weathered, slightly paler plank ends
    const e = g.createLinearGradient(0, 0, 0, 24);
    e.addColorStop(0, 'rgba(210,190,160,.18)');
    e.addColorStop(1, 'rgba(210,190,160,0)');
    g.fillStyle = e;
    g.fillRect(x + 1, 0, w, 24);
  }
}));

/** Packed dirt road, 6 x 6 m per tile. */
export const dirtTex = () => once('dirt', () => canvasTex(512, (g, n) => {
  const rr = makeRng(41);
  g.fillStyle = '#c4a27a';
  g.fillRect(0, 0, n, n);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = rr() < 0.5 ? 'rgba(214,186,140,.16)' : 'rgba(120,92,60,.13)';
    const a = 20 + rr() * 70,
      b = 10 + rr() * 40,
      t = rr() * 3;
    wrapped(n, rr() * n, rr() * n, a, (x, y) => {
      g.beginPath();
      g.ellipse(x, y, a, b, t, 0, 7);
      g.fill();
    });
  }
  for (let i = 0; i < 2200; i++) {
    const v = rr();
    g.fillStyle = v < 0.5 ? 'rgba(80,60,38,.45)' : 'rgba(214,190,150,.5)';
    g.fillRect(rr() * n, rr() * n, 1 + rr() * 3, 1 + rr() * 2);
  }
  // fine cracks
  g.strokeStyle = 'rgba(90,66,40,.25)';
  g.lineWidth = 1;
  for (let i = 0; i < 30; i++) {
    let x = rr() * n,
      y = rr() * n;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += (rr() - 0.5) * 22;
      y += (rr() - 0.5) * 22;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  for (let i = 0; i < 140; i++) {
    const x = rr() * n,
      y = rr() * n,
      r = 2 + rr() * 4,
      v = 130 + rr() * 50;
    g.fillStyle = 'rgba(0,0,0,.2)';
    g.beginPath();
    g.ellipse(x + 1, y + r * 0.45, r, r * 0.6, 0, 0, 7);
    g.fill();
    g.fillStyle = `rgb(${v},${v - 8},${v - 20})`;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.7, rr() * 3, 0, 7);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.2)';
    g.beginPath();
    g.ellipse(x - r * 0.3, y - r * 0.25, r * 0.45, r * 0.25, 0, 0, 7);
    g.fill();
  }
}));

/** Cobbles, 2 x 2 m per tile: irregular stones of several tones, dark sandy joints. */
export const cobbleTex = () => once('cobble', () => canvasTex(256, (g, n) => {
  const rr = makeRng(47);
  g.fillStyle = '#5a5044';
  g.fillRect(0, 0, n, n);
  noise(g, n, rr, 80, 0.15);
  for (let y = 0; y < n; y += 18)
    for (let x = (y / 18) % 2 ? 9 : 0; x < n + 18; x += 19) {
      const v = 128 + rr() * 60,
        t = rr(),
        ox = (rr() - 0.5) * 3,
        rx = 7 + rr() * 1.6,
        ry = 6.4 + rr() * 1.4;
      const col = t < 0.3 ? [v + 6, v - 4, v - 22] : t < 0.6 ? [v - 6, v - 4, v] : [v, v - 10, v - 26];
      wrapped(n, x + ox, y + 9, 10, (cx, cy) => {
        const gr = g.createRadialGradient(cx - 2, cy - 3, 1, cx, cy, rx + 1);
        gr.addColorStop(0, `rgb(${col[0] + 30},${col[1] + 30},${col[2] + 28})`);
        gr.addColorStop(0.7, `rgb(${col[0]},${col[1]},${col[2]})`);
        gr.addColorStop(1, `rgb(${col[0] - 40},${col[1] - 40},${col[2] - 36})`);
        g.fillStyle = gr;
        g.beginPath();
        g.ellipse(cx, cy, rx, ry, (rr() - 0.5) * 0.6, 0, 7);
        g.fill();
      });
    }
}));

/** Lush grass, 4 x 4 m per tile, painted soft (2026-12-10 rework: the old 256 px tile of 3200 one-pixel strokes read as
 *  crunchy speckle that shimmered and repeated). Large soft colour drifts, soft clump shapes, a few short brush strokes,
 *  clover patches and a handful of flowers; everything drawn wrapped so the tile is seamless. */
export const grassTex = () => once('grass', () => canvasTex(512, (g, n) => {
  const rr = makeRng(53);
  g.fillStyle = '#598e48';
  g.fillRect(0, 0, n, n);
  const blob = (x, y, r, col) => wrapped(n, x, y, r, (cx, cy) => {
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    gr.addColorStop(0, col);
    gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, r, 0, 7);
    g.fill();
  });
  for (let i = 0; i < 26; i++) blob(rr() * n, rr() * n, 90 + rr() * 140, rr() < 0.5 ? 'rgba(175,194,82,.26)' : 'rgba(22,88,67,.32)'); // colour drifts
  for (let i = 0; i < 420; i++) { // soft clumps: little leaning ellipses, light on top / dark under
    const x = rr() * n,
      y = rr() * n,
      w = 5 + rr() * 9,
      h = w * (0.45 + rr() * 0.3),
      a = (rr() - 0.5) * 0.8,
      light = rr() < 0.55;
    wrapped(n, x, y, w + 2, (cx, cy) => {
      g.save();
      g.translate(cx, cy);
      g.rotate(a);
      g.fillStyle = 'rgba(40,82,30,.07)';
      g.beginPath();
      g.ellipse(0, h * 0.5, w, h * 0.6, 0, 0, 7);
      g.fill();
      g.fillStyle = light ? 'rgba(160,200,95,.09)' : 'rgba(90,140,58,.09)';
      g.beginPath();
      g.ellipse(0, 0, w * 0.85, h * 0.5, 0, 0, 7);
      g.fill();
      g.restore();
    });
  }
  g.lineCap = 'round';
  const strokes = ['rgba(175,212,110,.28)', 'rgba(55,100,40,.24)', 'rgba(125,170,70,.26)'];
  for (let i = 0; i < 1500; i++) { // short soft blades, 2 px wide (no 1 px speckle)
    const x = rr() * n,
      y = rr() * n,
      l = 5 + rr() * 8,
      dx = (rr() - 0.5) * 5;
    g.strokeStyle = strokes[Math.floor(rr() * 3)];
    g.lineWidth = 1.6 + rr() * 1.2;
    wrapped(n, x, y, l + 4, (cx, cy) => {
      g.beginPath();
      g.moveTo(cx, cy);
      g.quadraticCurveTo(cx + dx * 0.3, cy - l * 0.6, cx + dx, cy - l);
      g.stroke();
    });
  }
  for (let i = 0; i < 18; i++) { // clover patches
    const x = rr() * n,
      y = rr() * n;
    for (let k = 0; k < 9; k++) {
      const px = x + (rr() - 0.5) * 24,
        py = y + (rr() - 0.5) * 18;
      wrapped(n, px, py, 6, (cx, cy) => {
        g.fillStyle = 'rgba(50,108,42,.35)';
        g.beginPath();
        g.arc(cx, cy, 3.6, 0, 7);
        g.fill();
        g.fillStyle = 'rgba(120,175,80,.3)';
        g.beginPath();
        g.arc(cx - 0.8, cy - 0.8, 1.8, 0, 7);
        g.fill();
      });
    }
  }
  const fl = ['rgba(244,241,228,.85)', 'rgba(240,208,80,.85)', 'rgba(244,241,228,.85)', 'rgba(216,160,208,.8)'];
  for (let i = 0; i < 30; i++) {
    const x = rr() * n,
      y = rr() * n;
    wrapped(n, x, y, 4, (cx, cy) => {
      g.fillStyle = fl[i % 4];
      g.beginPath();
      g.arc(cx, cy, 2.2, 0, 7);
      g.fill();
    });
  }
}));

/** One complete climbing plant per gable panel. */
export const ivyTex = () => once('ivy', () => ivyPatch(false));

/** Leaded panes with a cool sky reflection above the light from indoors. */
export const leadedGlass = () => once('leaded', () => canvasTex(256, (g, n) => {
  const light = g.createLinearGradient(0, 0, 45, n);
  for (const [at, col] of [
      [0, '#16263e'],
      [.16, '#487189'],
      [.43, '#244466'],
      [.65, '#33314a'],
      [.9, '#e28b46'],
      [1, '#ffcd73']
    ])
    light.addColorStop(at, col);
  g.fillStyle = light;
  g.fillRect(0, 0, n, n);
  for (const dx of [-1, 1]) {
    g.beginPath();
    for (let x = -n; x <= 2 * n; x += 48) {
      g.moveTo(x, 0);
      g.lineTo(x + dx * 192, n);
    }
    g.lineWidth = 3.5;
    g.strokeStyle = '#100f1ba0';
    g.stroke();
    g.lineWidth = 1;
    g.strokeStyle = '#ffe19988';
    g.stroke();
  }
  g.lineWidth = 15;
  g.strokeStyle = '#18172491';
  g.strokeRect(0, 0, n, n);
  g.fillStyle = '#f7fcff20';
  g.beginPath();
  g.moveTo(75, 0);
  g.lineTo(120, 0);
  g.lineTo(18, 140);
  g.lineTo(0, 108);
  g.fill();
}));

/** Awning stripes (white / light grey): tint with vertex colours. 1 m per tile across the stripes. */
export const awningTex = () => once('awning', () => canvasTex(128, (g, n) => {
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, n, n);
  g.fillStyle = '#b9b2a2';
  g.fillRect(0, 0, n / 2, n);
  g.fillStyle = 'rgba(0,0,0,.06)';
  for (let y = 0; y < n; y += 6) g.fillRect(0, y, n, 2);
}));

/** Atlas: 4 hanging-sign cells (256x128), 2 banners (128x256), notices (256x256). See ATLAS rects. */
export const ATLAS = {
  bow: [0, 0, 256, 128],
  shirt: [256, 0, 256, 128],
  swords: [0, 128, 256, 128],
  mug: [256, 128, 256, 128],
  bannerRed: [0, 256, 128, 256],
  bannerBlue: [128, 256, 128, 256],
  notices: [256, 256, 256, 256],
};
export const atlasUV = ([x, y, w, h]) => [x / 512, 1 - (y + h) / 512, (x + w) / 512, 1 - y / 512];
export const atlasTex = () => once('atlas', () => {
  const t = canvasTex(512, (g) => {
    g.clearRect(0, 0, 512, 512);
    const board = (x, y, w, h) => {
      g.fillStyle = '#6a4325';
      g.beginPath();
      g.roundRect ? g.roundRect(x + 6, y + 6, w - 12, h - 12, 14) : g.rect(x + 6, y + 6, w - 12, h - 12);
      g.fill();
      g.strokeStyle = '#3a2414';
      g.lineWidth = 6;
      g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.18)';
      g.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        g.beginPath();
        g.moveTo(x + 10, y + i * h / 4);
        g.lineTo(x + w - 10, y + i * h / 4);
        g.stroke();
      }
    };
    const paint = '#f1d28a';
    // bow sign
    board(0, 0, 256, 128);
    g.strokeStyle = paint;
    g.lineWidth = 8;
    g.beginPath();
    g.arc(150, 64, 52, Math.PI * 0.65, Math.PI * 1.35);
    g.stroke();
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(150 + Math.cos(Math.PI * 0.65) * 52, 64 + Math.sin(Math.PI * 0.65) * 52);
    g.lineTo(150 + Math.cos(Math.PI * 1.35) * 52, 64 + Math.sin(Math.PI * 1.35) * 52);
    g.stroke();
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(70, 64);
    g.lineTo(190, 64);
    g.stroke();
    g.fillStyle = paint;
    g.beginPath();
    g.moveTo(200, 64);
    g.lineTo(184, 56);
    g.lineTo(184, 72);
    g.fill();
    g.fillRect(66, 56, 14, 4);
    g.fillRect(66, 68, 14, 4);
    // shirt sign
    board(256, 0, 256, 128);
    g.fillStyle = paint;
    g.beginPath();
    g.moveTo(352, 28);
    g.lineTo(336, 40);
    g.lineTo(346, 56);
    g.lineTo(356, 50);
    g.lineTo(356, 104);
    g.lineTo(412, 104);
    g.lineTo(412, 50);
    g.lineTo(422, 56);
    g.lineTo(432, 40);
    g.lineTo(416, 28);
    g.lineTo(400, 28);
    g.quadraticCurveTo(384, 42, 368, 28);
    g.closePath();
    g.fill();
    g.strokeStyle = '#6a4325';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(384, 44);
    g.lineTo(384, 100);
    g.stroke();
    // swords sign
    board(0, 128, 256, 128);
    g.strokeStyle = paint;
    g.lineWidth = 7;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(128 - s * 44, 150);
      g.lineTo(128 + s * 40, 236);
      g.stroke();
      g.beginPath();
      g.moveTo(128 - s * 2 + s * 22, 212);
      g.lineTo(128 + s * 46, 202);
      g.stroke();
    }
    g.fillStyle = '#c24a34';
    g.beginPath();
    g.moveTo(108, 168);
    g.lineTo(148, 168);
    g.lineTo(148, 196);
    g.quadraticCurveTo(128, 214, 108, 196);
    g.closePath();
    g.fill();
    // mug sign
    board(256, 128, 256, 128);
    g.fillStyle = paint;
    g.fillRect(358, 160, 50, 66);
    g.strokeStyle = paint;
    g.lineWidth = 8;
    g.beginPath();
    g.arc(410, 193, 16, -1.4, 1.4);
    g.stroke();
    g.fillStyle = '#fff8e6';
    g.beginPath();
    g.arc(366, 160, 10, 0, 7);
    g.arc(383, 156, 12, 0, 7);
    g.arc(400, 160, 10, 0, 7);
    g.fill();
    // banners (swallowtail), alpha-cut
    const banner = (x, base, emblem) => {
      g.fillStyle = base;
      g.beginPath();
      g.moveTo(x + 8, 256);
      g.lineTo(x + 120, 256);
      g.lineTo(x + 120, 500);
      g.lineTo(x + 64, 452);
      g.lineTo(x + 8, 500);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.12)';
      g.fillRect(x + 8, 256, 14, 236);
      g.strokeStyle = '#e7c25a';
      g.lineWidth = 5;
      g.strokeRect(x + 18, 270, 92, 160);
      g.strokeStyle = emblem;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(x + 34, 300);
      g.lineTo(x + 94, 400);
      g.moveTo(x + 94, 300);
      g.lineTo(x + 34, 400);
      g.stroke();
      g.fillStyle = emblem;
      for (const [ax, ay, dx] of [
          [x + 94, 400, 1],
          [x + 34, 400, -1]
        ]) {
        g.beginPath();
        g.moveTo(ax + dx * 6, ay + 10);
        g.lineTo(ax - dx * 10, ay - 2);
        g.lineTo(ax + dx * 4, ay - 8);
        g.fill();
      }
    };
    banner(0, '#a8322a', '#f0cf6a');
    banner(128, '#2f4f86', '#f0cf6a');
    // notices: parchment sheets on cork
    g.fillStyle = '#7a5a3a';
    g.fillRect(256, 256, 256, 256);
    const rr = makeRng(61);
    for (const [x, y, w, h, r] of [
        [272, 272, 100, 120, -0.05],
        [384, 266, 110, 90, 0.04],
        [392, 372, 104, 124, -0.03],
        [270, 404, 108, 96, 0.06]
      ]) {
      g.save();
      g.translate(x + w / 2, y + h / 2);
      g.rotate(r);
      g.fillStyle = '#efe2bf';
      g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = 'rgba(60,40,20,.55)';
      for (let l = -h / 2 + 16; l < h / 2 - 8; l += 11) g.fillRect(-w / 2 + 10, l, (w - 20) * (0.5 + rr() * 0.5), 3);
      g.fillStyle = '#b8342a';
      g.beginPath();
      g.arc(0, -h / 2 + 6, 4, 0, 7);
      g.fill();
      g.restore();
    }
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = 4;
  return t;
});

/** Soft painterly cloud puff (white, alpha). */
export const cloudTex = () => once('cloud', () => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d'),
    rr = makeRng(71);
  for (let i = 0; i < 16; i++) {
    const x = 40 + rr() * 176,
      y = 56 + (rr() - 0.3) * 34,
      r = 18 + rr() * 26;
    const gr = g.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.95)');
    gr.addColorStop(0.6, 'rgba(250,248,242,.75)');
    gr.addColorStop(1, 'rgba(235,238,245,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  // flatten the bottom with a soft grey-blue shade
  const sh = g.createLinearGradient(0, 70, 0, 110);
  sh.addColorStop(0, 'rgba(200,210,225,0)');
  sh.addColorStop(1, 'rgba(190,200,215,.5)');
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = sh;
  g.fillRect(0, 0, 256, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
});

/** Enamel wayfinding plaques. Draw at double resolution for the near shop view. */
export function labelTexture(title, sub, id) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 320;
  const g = c.getContext('2d');
  g.scale(2, 2);
  const enamel = {
    bowyer: '#185b48',
    tailor: '#643978',
    arena: '#682b37',
    yard: '#264d66'
  } [id];
  const plate = new Path2D('M41 20 H471 L490 39 V120 L471 139 H41 L22 120 V39 Z');
  const gold = g.createLinearGradient(0, 20, 0, 139);
  gold.addColorStop(0, '#fff0ab');
  gold.addColorStop(.48, '#c58c3d');
  gold.addColorStop(1, '#ffe1a0');
  const lacquer = g.createLinearGradient(0, 20, 0, 139);
  lacquer.addColorStop(0, '#223244');
  lacquer.addColorStop(1, '#0a101d');
  g.lineJoin = g.lineCap = 'round';
  g.fillStyle = lacquer;
  g.fill(plate);
  for (const [width, paint] of [
      [12, '#261b19'],
      [7, gold],
      [3, '#775432']
    ]) {
    g.lineWidth = width;
    g.strokeStyle = paint;
    g.stroke(plate);
  }
  g.save();
  g.translate(85, 80);
  g.fillStyle = enamel;
  g.strokeStyle = gold;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, 43, 0, 2 * Math.PI);
  g.fill();
  g.stroke();
  g.strokeStyle = '#ffe69b';
  g.lineWidth = 5;
  if (id === 'yard') {
    for (const r of [30, 19, 7]) {
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.stroke();
    }
  } else {
    const icon = {
      bowyer: 'M-19 -26 Q26 0 -19 26 L-19 -26 M-28 0 L29 0 M18 -9 L29 0 L18 9',
      tailor: 'M-25 -22 L-10 -27 Q0 -11 10 -27 L25 -22 L19 -5 L14 0 L20 23 L-20 23 L-14 0 L-19 -5 Z M-13 5 H13 M0 -17 V-6',
      arena: 'M-25 21 L20 -24 L27 -27 L24 -18 L-21 26 M-22 7 L-7 22 M-26 -25 L-19 -22 L24 21 M7 22 L22 7'
    } [id];
    g.stroke(new Path2D(icon));
  }
  g.restore();
  g.fillStyle = gold;
  g.fillRect(143, 42, 2, 76);
  g.beginPath();
  g.moveTo(459, 80);
  g.lineTo(466, 71);
  g.lineTo(473, 80);
  g.lineTo(466, 89);
  g.fill();
  g.textAlign = 'center';
  g.fillStyle = '#fff4d7';
  g.font = '600 45px Cinzel, Georgia, serif';
  g.fillText(title, 300, 76, 292);
  g.font = '600 31px Source, Georgia, serif';
  g.fillStyle = '#f4d28d';
  g.fillText(sub, 300, 113, 292);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
/** Small player-name tag (no hearts) for town walkers. */
export function nameTexture(name, color = '#f6f1e2') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const g = c.getContext('2d');
  g.font = '600 35px Source, system-ui, sans-serif';
  g.textAlign = 'center';
  g.lineWidth = 6;
  g.strokeStyle = 'rgba(0,0,0,.6)';
  g.strokeText(name, 128, 42);
  g.fillStyle = color;
  g.fillText(name, 128, 42);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- Castle style (2026-12-11): hand-painted look modelled on the Quaternius medieval kit (style only, own code) ----------
   Cool grey stones, a chalky light rim on every stone, soft shading inside, warm-dark mortar. 512 px, one tile = 2 m. */
function paintStone(g, pts, v, rr) {
  const xs = pts.map(p => p[0]),
    ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  const path = () => {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
  };
  const c = (k, a = 1) => `rgba(${(v[0] * k) | 0},${(v[1] * k) | 0},${(v[2] * k) | 0},${a})`;
  const gr = g.createLinearGradient(x0, y0, x1 * 0.6 + x0 * 0.4, y1);
  gr.addColorStop(0, c(1.1));
  gr.addColorStop(0.6, c(1));
  gr.addColorStop(1, c(0.86));
  path();
  g.fillStyle = gr;
  g.fill();
  g.save();
  path();
  g.clip();
  for (let i = 0; i < 3; i++) { // soft painted patches
    g.fillStyle = rr() < 0.5 ? c(1.16, 0.25) : c(0.84, 0.22);
    g.beginPath();
    g.ellipse(x0 + (x1 - x0) * rr(), y0 + (y1 - y0) * rr(), (x1 - x0) * (0.15 + rr() * 0.25), (y1 - y0) * (0.15 + rr() * 0.2), rr() * 3, 0, 7);
    g.fill();
  }
  g.lineWidth = 7;
  g.strokeStyle = c(0.72, 0.55);
  g.translate(2, 3);
  path();
  g.stroke(); // shade along the lower edge
  g.restore();
  g.lineWidth = 2.6;
  g.strokeStyle = `rgba(236,236,228,.8)`;
  path();
  g.stroke(); // chalky rim
  if (rr() < 0.18) {
    g.strokeStyle = c(0.6, 0.6);
    g.lineWidth = 1.4;
    g.beginPath();
    const sx = x0 + (x1 - x0) * rr();
    g.moveTo(sx, y0 + 3);
    g.lineTo(sx + (rr() - 0.5) * 14, y0 + (y1 - y0) * 0.6);
    g.stroke();
  }
}
const greyStone = (rr, k = 1) => {
  const v = 168 + rr() * 46,
    b = rr() * 10;
  return [(v - 2 + b * 0.2) * k, (v + 1) * k, (v + 6 + b) * k];
};

/** Coursed castle brick: calm rows (7 per 2 m) of long rounded blocks. */
export const castleTex = () => once('castle', () => canvasTex(512, (g, n) => {
  const rr = makeRng(41);
  g.fillStyle = '#b3a283';
  g.fillRect(0, 0, n, n); // light sandy mortar, as in the reference kit
  noise(g, n, rr, 200, 0.08);
  const rows = 7,
    rh = n / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    let x = -rr() * 60;
    while (x < n) {
      const w = 90 + rr() * 70,
        v = greyStone(rr),
        inset = 6,
        rad = 7 + rr() * 6,
        j = () => (rr() - 0.5) * 3;
      const box = xx => { // rounded rectangle as a polygon (so paintStone can rim it)
        const p = [],
          a = xx + inset + j(),
          b = xx + w - inset + j(),
          t = y + inset + j(),
          bo = y + rh - inset + j();
        for (const [cx, cy, s] of [
            [b - rad, t + rad, -Math.PI / 2],
            [b - rad, bo - rad, 0],
            [a + rad, bo - rad, Math.PI / 2],
            [a + rad, t + rad, Math.PI]
          ])
          for (let k = 0; k <= 3; k++) {
            const an = s + k * Math.PI / 6;
            p.push([cx + Math.cos(an) * rad, cy + Math.sin(an) * rad]);
          }
        return p;
      };
      const seed = rr() * 1e6;
      for (const xx of x + w > n ? [x, x - n] : [x]) {
        const r2 = makeRng(seed | 1);
        paintStone(g, box(xx), v, r2);
      }
      x += w;
    }
  }
}));

/** Rubble: uneven coursed stones (flat, wider than tall, varied sizes, slightly tilted) on dark mortar, for plinths and wall feet. */
export const rubbleTex = () => once('rubble', () => canvasTex(512, (g, n) => {
  const rr = makeRng(57);
  g.fillStyle = '#ab9a7c';
  g.fillRect(0, 0, n, n);
  noise(g, n, rr, 260, 0.1);
  const rowsH = [88, 64, 80, 58, 76, 70, 76];
  let y = 0; // sums to 512 so the tile wraps
  for (const rh of rowsH) {
    let x = -rr() * 80;
    while (x < n) {
      const w = 70 + rr() * 110,
        tall = rh * (0.64 + rr() * 0.24),
        y0 = y + (rh - tall) * rr(),
        tilt = (rr() - 0.5) * 10,
        j = () => (rr() - 0.5) * 14;
      // 7-point blob: flat top/bottom, chamfered corners, jittered
      const pts = [
          [0.1, 0],
          [0.55, -0.02],
          [0.92, 0.04],
          [1, 0.5],
          [0.9, 0.97],
          [0.45, 1],
          [0.03, 0.9],
          [0, 0.35]
        ]
        .map(([u, v]) => [u * (w - 6) + 3 + j() * 0.35, v * tall + 3 + j() * 0.25 + (u - 0.5) * tilt]);
      const v = greyStone(rr, 0.98),
        seed = rr() * 1e6;
      for (const xx of x + w > n ? [x, x - n] : [x])
        for (const yy of y0 + tall > n - 2 ? [y0, y0 - n] : [y0]) paintStone(g, pts.map(p => [p[0] + xx, p[1] + yy]), v, makeRng(seed | 1));
      x += w + 9;
    }
    y += rh;
  }
}));

/** Chunky round clay tiles in columns, a lip shadow per row and green moss drips. 2 m per tile (6 columns x 7 rows). */
export const tileTex = () => once('tile', () => canvasTex(512, (g, n) => {
  const rr = makeRng(29);
  g.fillStyle = '#5a2418';
  g.fillRect(0, 0, n, n);
  const cols = 6,
    rows = 7,
    tw = n / cols,
    th = n / rows;
  for (let r = rows - 1; r >= 0; r--)
    for (let c = 0; c < cols; c++) {
      const x = c * tw,
        y = r * th,
        v = rr(),
        old = rr() < 0.12 ? 0.8 : 1;
      const C = (a, b, d) => `rgb(${(a * old) | 0},${(b * old) | 0},${(d * old) | 0})`;
      const gr = g.createLinearGradient(x, 0, x + tw, 0);
      gr.addColorStop(0, C(150 + v * 20, 58 + v * 10, 38));
      gr.addColorStop(0.3, C(214 + v * 20, 100 + v * 14, 62));
      gr.addColorStop(0.45, C(232 + v * 18, 126 + v * 16, 80));
      gr.addColorStop(0.75, C(190 + v * 20, 80 + v * 10, 52));
      gr.addColorStop(1, C(120 + v * 15, 44, 30));
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(x + 3, y);
      g.lineTo(x + tw - 3, y);
      g.lineTo(x + tw - 3, y + th * 0.86);
      g.quadraticCurveTo(x + tw / 2, y + th * 1.08, x + 3, y + th * 0.86);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(60,20,10,.45)';
      g.fillRect(x + 3, y, tw - 6, 6); // shadow of the row above
      g.strokeStyle = 'rgba(255,215,170,.35)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x + tw * 0.42, y + 10);
      g.lineTo(x + tw * 0.42, y + th * 0.8);
      g.stroke(); // highlight
      for (let k = 0; k < 2; k++)
        if (rr() < 0.3) {
          g.fillStyle = 'rgba(70,40,25,.35)';
          g.beginPath();
          g.arc(x + tw * (0.2 + rr() * 0.6), y + th * (0.3 + rr() * 0.5), 2 + rr() * 3, 0, 7);
          g.fill();
        }
      if (rr() < 0.22) { // moss drip under the lip
        g.fillStyle = `rgb(${110 + rr() * 30},${165 + rr() * 30},${50 + rr() * 20})`;
        const mx = x + tw * (0.25 + rr() * 0.5),
          my = y + th * 0.9;
        g.beginPath();
        g.ellipse(mx, my, tw * 0.18, 4, 0, 0, 7);
        g.fill();
        g.beginPath();
        g.ellipse(mx + (rr() - 0.5) * 8, my + 6, 3, 6 + rr() * 5, 0, 0, 7);
        g.fill();
      }
    }
}));

/** Trailing ivy for the lip and front of the outer castle walls. */
export const vineTex = () => once('vine', () => ivyPatch(true));