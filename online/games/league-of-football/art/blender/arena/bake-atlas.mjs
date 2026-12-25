// Paints the stadium textures: trim.webp (stone, gold, windows, pylons, alpha = glow), ribbon.webp (LED band texts), crowd.webp (people cards), banners.webp (posters in gold frames).
//   node art/blender/arena/bake-atlas.mjs [previewFolder]      about 5 s, no browser and no Blender needed. Owner: arena.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { library } from '../../../../../shared/build.mjs';

const out = join(import.meta.dirname, '../../export/arena'), preview = process.argv[2];
mkdirSync(out, { recursive: true });
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const R = (a, b) => a + (b - a) * rnd(), pick = (l) => l[Math.floor(rnd() * l.length)];
const render = (svg, w, h) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`)).ensureAlpha().raw().toBuffer();
const noise = (w, h, cell, stretch = 1) => {
  const gw = Math.ceil(w / cell / stretch), gh = Math.ceil(h / cell), g = Float32Array.from({ length: gw * gh }, () => rnd()), f = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x / cell / stretch, Y = y / cell, i = Math.floor(X), j = Math.floor(Y), u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => g[(((r % gh) + gh) % gh) * gw + (((p % gw) + gw) % gw)];
    f[y * w + x] = (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
  }
  return f;
};

// ------------------------------------------------------------------------------------------------ trim sheet. 1024 px = 9.2 m along the wall. Rows in src/view/arena/trim.js
const W = 1024, H = 1280;
const ROWS = { barrier: [0, 112], facade: [116, 300], step: [420, 60], gold: [484, 40], stone: [528, 140], pylon: [672, 224], coffer: [900, 120], people: [1024, 252] };
const defs = `<defs>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".28" stop-color="#f0c566"/><stop offset=".55" stop-color="#a86f2a"/><stop offset=".72" stop-color="#e9b85a"/><stop offset="1" stop-color="#6d4319"/></linearGradient>
<linearGradient id="goldH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6d4319"/><stop offset=".3" stop-color="#f7d27a"/><stop offset=".5" stop-color="#fff0b8"/><stop offset=".75" stop-color="#c08a3a"/><stop offset="1" stop-color="#5d3a18"/></linearGradient>
<linearGradient id="navy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#35478a"/><stop offset=".5" stop-color="#222f66"/><stop offset="1" stop-color="#141c42"/></linearGradient>
<linearGradient id="navyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2856"/><stop offset="1" stop-color="#10163a"/></linearGradient>
<linearGradient id="warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9c4a"/><stop offset=".6" stop-color="#ffc56e"/><stop offset="1" stop-color="#ffe2a0"/></linearGradient>
<linearGradient id="cy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d8fc0"/><stop offset=".5" stop-color="#b6fbff"/><stop offset="1" stop-color="#1d8fc0"/></linearGradient>
</defs>`;
let trim = null;
const color = [], glow = []; // two pictures from one description
const put = (svg, g = '') => { color.push(svg); glow.push(g); };
const rect = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
const diamond = (x, y, a, b, f, extra = '') => `<path d="M${x} ${y - b}L${x + a} ${y}L${x} ${y + b}L${x - a} ${y}Z" fill="${f}" ${extra}/>`;
put(rect(0, 0, W, H, '#1a2350'));
{ // barrier: four panels, gold frame, diamond, light line
  const [y, h] = ROWS.barrier;
  put(rect(0, y, W, h, 'url(#navyD)'));
  for (let i = 0; i < 4; i++) {
    const x = i * 256;
    put(rect(x + 14, y + 36, 228, 62, 'url(#navy)', 'stroke="#c8923f" stroke-width="3"') + `<path d="M${x + 26} ${y + 88}L${x + 92} ${y + 88}L${x + 116} ${y + 67}L${x + 92} ${y + 46}L${x + 26} ${y + 46}M${x + 230} ${y + 88}L${x + 164} ${y + 88}L${x + 140} ${y + 67}L${x + 164} ${y + 46}L${x + 230} ${y + 46}" fill="none" stroke="#e0b25a" stroke-width="3.5"/>` + diamond(x + 128, y + 67, 15, 22, 'url(#gold)') + diamond(x + 128, y + 67, 7, 11, '#8ff4ff'), diamond(x + 128, y + 67, 7, 11, '#fff'));
    put(rect(x - 7, y + 24, 14, h - 24, 'url(#goldH)') + rect(x + W - 7, y + 24, 14, h - 24, 'url(#goldH)'));
  }
  put(rect(0, y, W, 13, 'url(#gold)') + rect(0, y + 13, W, 9, '#0a1230') + rect(0, y + 14.5, W, 6, 'url(#cy)') + rect(0, y + 104, W, 8, 'url(#gold)'), rect(0, y + 14, W, 7, '#fff'));
}
{ // facade between the tiers: two bays of 4.6 m, each with one tall gate and two windows, warm light inside
  const [y, h] = ROWS.facade;
  put(rect(0, y, W, h, 'url(#navy)'));
  for (let i = 0; i < 2; i++) {
    const x = i * 512, arch = (cx, w, top, bottom) => `M${cx - w} ${y + bottom}L${cx - w} ${y + top + w}A${w} ${w} 0 0 1 ${cx + w} ${y + top + w}L${cx + w} ${y + bottom}Z`;
    for (const [cx, w, t, b] of [[x + 256, 62, 62, 268], [x + 122, 34, 100, 236], [x + 390, 34, 100, 236]]) {
      put(`<path d="${arch(cx, w + 13, t - 13, b)}" fill="url(#goldH)"/><path d="${arch(cx, w + 6, t - 6, b)}" fill="#0a1032"/><path d="${arch(cx, w, t, b)}" fill="url(#warm)"/>`, `<path d="${arch(cx, w, t, b)}" fill="#fff" fill-opacity=".5"/>`);
      // bars and people as dark shapes in front of the light
      let bars = '';
      for (let k = -1; k <= 1; k++) bars += rect(cx + k * w * 0.62 - 2.5, y + t, 5, b - t, '#3a1c22');
      bars += `<circle cx="${cx}" cy="${y + t + w}" r="${w * 0.52}" fill="none" stroke="#3a1c22" stroke-width="5"/>` + rect(cx - w, y + t + w * 1.5, w * 2, 5, '#3a1c22');
      for (let k = 0; k < (w > 40 ? 3 : 1); k++) { const px = cx + R(-w * 0.6, w * 0.6), ph = R(54, 74); bars += `<path d="M${px - 13} ${y + b}L${px - 11} ${y + b - ph * 0.62}Q${px} ${y + b - ph * 0.86} ${px + 11} ${y + b - ph * 0.62}L${px + 13} ${y + b}Z" fill="#2a1226"/><circle cx="${px}" cy="${y + b - ph * 0.88}" r="8" fill="#2a1226"/>`; }
      put(bars, bars.replace(/#3a1c22|#2a1226/g, '#000'));
    }
    // pilaster with a cyan lamp
    for (const px of [x, x + 512]) put(rect(px - 30, y + 30, 60, 244, 'url(#navyD)') + rect(px - 30, y + 30, 6, 244, '#d9a64e') + rect(px + 24, y + 30, 6, 244, '#7d5222') + diamond(px, y + 150, 15, 66, 'url(#gold)') + diamond(px, y + 150, 8, 48, '#7ff0ff'), diamond(px, y + 150, 8, 48, '#fff'));
    put(diamond(x + 190, y + 150, 5, 34, '#e0b25a') + diamond(x + 322, y + 150, 5, 34, '#e0b25a'));
  }
  put(rect(0, y, W, 16, 'url(#gold)') + rect(0, y + 16, W, 6, '#0a1032') + rect(0, y + 276, W, 24, 'url(#gold)') + rect(0, y + 268, W, 8, '#0a1032'));
}
{ // seat rows: riser with a lit edge
  const [y, h] = ROWS.step;
  put(rect(0, y, W, h, 'url(#navyD)') + rect(0, y, W, 7, '#6e84c8') + rect(0, y + 7, W, 5, '#2c3a78'));
  for (let i = 0; i < 16; i++) put(rect(i * 64 + 2, y + 18, 60, 36, '#25326c', 'rx="6"') + rect(i * 64 + 2, y + 18, 60, 8, '#4358a6', 'rx="4"'));
}
{ const [y, h] = ROWS.gold; put(rect(0, y, W, h, 'url(#gold)')); for (let i = 0; i < 32; i++) put(diamond(i * 32 + 16, y + 20, 7, 11, '#7b4d1c') + diamond(i * 32 + 15, y + 19, 5, 8, '#ffe49a')); }
{ // stone blocks
  const [y, h] = ROWS.stone;
  put(rect(0, y, W, h, '#1c2656'));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = i * 128 - (r % 2) * 64, c = pick(['#26336e', '#2b3a7c', '#212c62', '#303f84']); put(rect(x + 2, y + r * 47 + 2, 124, 43, c, 'rx="3"') + rect(x + 4, y + r * 47 + 3, 120, 4, '#5469b4') + rect(x + 4, y + r * 47 + 39, 120, 5, '#131a3e')); }
}
{ // pylon, lying on its side: u = height (0 at the foot), v across
  const [y, h] = ROWS.pylon, m = y + h / 2;
  put(rect(0, y, W, h, 'url(#navy)') + rect(0, y, W, 20, 'url(#gold)') + rect(0, y + h - 20, W, 20, 'url(#gold)') + rect(0, y + 26, W, 5, '#e0b25a') + rect(0, y + h - 31, W, 5, '#e0b25a'));
  put(`<path d="M0 ${m - 62}L300 ${m - 62}L372 ${m - 24}L520 ${m - 70}L660 ${m}L520 ${m + 70}L372 ${m + 24}L300 ${m + 62}L0 ${m + 62}" fill="#101740" stroke="url(#gold)" stroke-width="9"/><path d="M660 ${m}L1024 ${m}M690 ${m - 40}L1024 ${m - 56}M690 ${m + 40}L1024 ${m + 56}M700 ${m - 14}L1024 ${m - 24}M700 ${m + 14}L1024 ${m + 24}" stroke="#e8bd66" stroke-width="7" fill="none"/>`);
  put(diamond(520, m, 92, 38, 'url(#gold)') + diamond(528, m, 74, 24, '#fff1c0'), diamond(528, m, 74, 24, '#fff'));
  put(rect(24, m - 40, 250, 5, '#4ae8ff') + rect(24, m + 35, 250, 5, '#4ae8ff') + rect(24, m - 3, 300, 6, '#4ae8ff'), rect(24, m - 40, 250, 5, '#fff') + rect(24, m + 35, 250, 5, '#fff') + rect(24, m - 3, 300, 6, '#fff'));
}
{ // underside and floor tiles: dark coffers with thin gold lines
  const [y, h] = ROWS.coffer;
  put(rect(0, y, W, h, '#141b40'));
  for (let i = 0; i < 8; i++) put(rect(i * 128 + 5, y + 5, 118, h - 10, '#1b2452', 'stroke="#8a6229" stroke-width="3"') + rect(i * 128 + 20, y + 20, 88, h - 40, '#121939', 'stroke="#2f7f9c" stroke-width="2"'));
}
{
  const c = await render(defs + color.join(''), W, H), g = await render('<rect width="1024" height="1280" fill="#000"/>' + glow.join(''), W, H), big = noise(W, H, 90, 2), mid = noise(W, H, 22, 3), fine = noise(W, H, 5, 5);
  for (let i = 0; i < W * H; i++) {
    const cl = (v) => Math.max(0, Math.min(255, v)), n = 0.72 + 0.34 * big[i] + 0.2 * mid[i] + 0.16 * fine[i], warm = (big[i] - 0.5) * 14, k = g[i * 4] / 255;
    c[i * 4] = cl(c[i * 4] * (k > 0.4 ? 1 : n) + warm * (1 - k)); c[i * 4 + 1] = cl(c[i * 4 + 1] * (k > 0.4 ? 1 : n)); c[i * 4 + 2] = cl(c[i * 4 + 2] * (k > 0.4 ? 1 : n) - warm * (1 - k) * 0.6);
    c[i * 4 + 3] = 255 - g[i * 4] * 0.85; // alpha 1 = no glow, so mipmaps never bleed into black
  }
  trim = c;
}

// ------------------------------------------------------------------------------------------------ LED ribbon, five lines of 1024 x 64 that repeat
{
  const LINES = [
    [['LEAGUE OF FOOTBALL', '#8ff4ff'], ['GRAND COLOSSEUM', '#ffd98a'], ['PASS  PASS  PASS  BOOM', '#8ff4ff']],
    [['GOAL!  BLUE', '#6fb4ff'], ['GOAL!  BLUE', '#ffffff'], ['GOAL!  BLUE', '#6fb4ff'], ['GOAL!  BLUE', '#ffffff']],
    [['GOAL!  RED', '#ff7a86'], ['GOAL!  RED', '#ffffff'], ['GOAL!  RED', '#ff7a86'], ['GOAL!  RED', '#ffffff']],
    [['OVERCHARGED', '#fff2c0'], ['SHOOT IT!', '#ff9a4a'], ['OVERCHARGED', '#fff2c0'], ['GET AWAY!', '#ff9a4a']],
    [['GOLDEN GOAL', '#ffd35a'], ['NEXT ONE WINS', '#ffffff'], ['GOLDEN GOAL', '#ffd35a']],
  ];
  let svg = '<rect width="1024" height="320" fill="#070b20"/>';
  LINES.forEach((line, r) => {
    const w = 1024 / line.length;
    line.forEach(([text, c], i) => { const fs = Math.min(42, (w - 46) / (text.length * 0.62)); svg += `<text x="${i * w + w / 2}" y="${r * 64 + 32 + fs * 0.35}" font-family="Liberation Sans" font-weight="bold" font-style="italic" font-size="${fs}" text-anchor="middle" letter-spacing="1.5" fill="${c}">${text}</text>` + diamond(i * w, r * 64 + 32, 8, 14, '#e0b25a') + diamond(i * w + (i ? 0 : 1024), r * 64 + 32, 8, 14, '#e0b25a'); });
    svg += rect(0, r * 64 + 1, 1024, 3, '#e0b25a') + rect(0, r * 64 + 60, 1024, 3, '#e0b25a');
  });
  const c = await render(svg, 1024, 320);
  for (let y = 0; y < 320; y++) for (let x = 0; x < 1024; x++) if (y % 4 === 3 || x % 4 === 3) { const i = (y * 1024 + x) * 4; for (let k = 0; k < 3; k++) c[i + k] *= 0.72; } // lamp grid
  const img = () => sharp(c, { raw: { width: 1024, height: 320, channels: 4 } }).removeAlpha();
  await img().webp({ quality: 84 }).toFile(join(out, 'ribbon.webp'));
  if (preview) await img().jpeg().toFile(join(preview, 'ribbon.jpg'));
}

// ------------------------------------------------------------------------------------------------ crowd. 8 x 2 cells of 128 x 160: row 0 watching, row 1 arms up. Three people per cell.
// R = light, G = shirt mask, B = skin (255) to hair (0) where G is 0, A = shape. The shader mixes the colours, so 16 cells give thousands of different people.
{
  const CW = 128, CH = 160, cols = 8, svgL = [], svgG = [], svgB = [];
  const part = (d, light, shirt, skin, stroke = '') => { svgL.push(d(`rgb(${light},${light},${light})`)); svgG.push(d(shirt ? '#fff' : '#000')); svgB.push(d(skin ? '#fff' : '#000')); };
  for (let row = 0; row < 2; row++) for (let col = 0; col < cols; col++) {
    const x0 = col * CW, y0 = row * CH;
    const folk = [[26, R(6, 16)], [102, R(4, 18)], [64, R(-4, 5)]];
    for (let p = 0; p < 3; p++) {
      const [px, back] = folk[p], x = x0 + px + R(-3, 3), s = R(0.94, 1.12), top = y0 + 66 + back * (p === 2 ? -1 : -0.4) + (row ? 4 : 0), L = p === 2 ? 1 : 0.8, v = (k) => Math.round(Math.min(255, k * L));
      const lean = R(-3, 3), wide = 19 * s, hip = y0 + CH + 6;
      const body = `M${x - wide} ${top + 40}Q${x - wide} ${top + 24} ${x - 7} ${top + 21}L${x + 7} ${top + 21}Q${x + wide} ${top + 24} ${x + wide} ${top + 40}L${x + wide * 0.94} ${hip}L${x - wide * 0.94} ${hip}Z`;
      const arm = (side) => {
        if (row === 0) { const k = R(0, 1); return k < 0.6 ? `M${x + side * wide * 0.9} ${top + 32}L${x + side * wide * 1.08} ${top + 62}L${x + side * 6} ${top + 72}` : `M${x + side * wide * 0.9} ${top + 32}L${x + side * wide * 1.15} ${top + 60}L${x + side * wide * 0.8} ${top + 94}`; }
        const up = R(30, 50), out2 = R(4, 14); return `M${x + side * wide * 0.85} ${top + 32}L${x + side * (wide + out2 * 0.6)} ${top + 4}L${x + side * (wide + out2 * R(-0.4, 1))} ${top - up}`;
      };
      const arms = [arm(-1), arm(1)];
      part((f) => `<path d="${body}" fill="${f}"/>`, v(R(168, 226)), true, false);
      const trim = rnd();
      if (trim < 0.4) part((f) => `<path d="M${x - wide} ${top + 46}L${x + wide} ${top + 46}L${x + wide} ${top + 56}L${x - wide} ${top + 56}Z" fill="${f}"/>`, v(250), rnd() < 0.5, true);
      else if (trim < 0.65) part((f) => `<path d="M${x - 4} ${top + 22}L${x + 4} ${top + 22}L${x + 5} ${hip}L${x - 5} ${hip}Z" fill="${f}"/>`, v(120), true, false);
      for (const a of arms) { part((f) => `<path d="${a}" fill="none" stroke="${f}" stroke-width="${10 * s}" stroke-linecap="round" stroke-linejoin="round"/>`, v(R(150, 200)), true, false); const [hx, hy] = a.split('L').at(-1).split(' ').map(Number); part((f) => `<circle cx="${hx}" cy="${hy}" r="${6.2 * s}" fill="${f}"/>`, v(215), false, true); }
      part((f) => `<rect x="${x - 5}" y="${top + 10}" width="10" height="14" fill="${f}"/>`, v(150), false, true);
      part((f) => `<ellipse cx="${x + lean}" cy="${top}" rx="${12 * s}" ry="${14.5 * s}" fill="${f}"/>`, v(225), false, true);
      part((f) => `<path d="M${x + lean - 10} ${top + 2}Q${x + lean} ${top + 20} ${x + lean + 12} ${top}L${x + lean + 8} ${top + 12}L${x + lean - 6} ${top + 13}Z" fill="${f}"/>`, v(165), false, true);
      const hair = rnd();
      if (hair < 0.3) part((f) => `<path d="M${x + lean - 14} ${top + 3}Q${x + lean - 15} ${top - 19} ${x + lean} ${top - 18}Q${x + lean + 15} ${top - 19} ${x + lean + 14} ${top + 3}L${x + lean + 10} ${top - 6}L${x + lean - 10} ${top - 7}Z" fill="${f}"/>`, v(170), false, false);
      else if (hair < 0.55) part((f) => `<path d="M${x + lean - 14} ${top - 3}Q${x + lean - 12} ${top - 20} ${x + lean} ${top - 19}Q${x + lean + 12} ${top - 20} ${x + lean + 14} ${top - 3}L${x + lean + 17} ${top + 24}L${x + lean + 9} ${top + 20}L${x + lean + 10} ${top - 6}L${x + lean - 10} ${top - 6}L${x + lean - 9} ${top + 20}L${x + lean - 17} ${top + 24}Z" fill="${f}"/>`, v(180), false, false);
      else if (hair < 0.8) part((f) => `<path d="M${x + lean - 14} ${top - 4}Q${x + lean - 13} ${top - 20} ${x + lean} ${top - 20}Q${x + lean + 13} ${top - 20} ${x + lean + 14} ${top - 4}L${x + lean + 20} ${top - 2}L${x + lean - 14} ${top - 3}Z" fill="${f}"/>`, v(210), true, false);
      else part((f) => `<circle cx="${x + lean}" cy="${top - 9}" r="${15 * s}" fill="${f}"/>`, v(150), false, false);
    }
    // a scarf or a flag held up now and then
    if (row === 1 && col % 3 === 1) part((f) => `<path d="M${x0 + 18} ${y0 + 20}Q${x0 + 64} ${y0 + 34} ${x0 + 110} ${y0 + 18}L${x0 + 111} ${y0 + 34}Q${x0 + 64} ${y0 + 50} ${x0 + 17} ${y0 + 36}Z" fill="${f}"/><path d="M${x0 + 40} ${y0 + 27}L${x0 + 88} ${y0 + 27}L${x0 + 88} ${y0 + 33}L${x0 + 40} ${y0 + 33}Z" fill="${f}" fill-opacity=".4"/>`, 235, true, false);
  }
  const w = CW * cols, h = CH * 2, [l, g, b] = await Promise.all([render(svgL.join(''), w, h), render(svgG.join(''), w, h), render(svgB.join(''), w, h)]), paint = noise(w, h, 7, 0.5), o = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const y = Math.floor(i / w) % CH, a = l[i * 4 + 3], x = (i % w) % CW, edge = Math.min(1, Math.min(x, CW - 1 - x) / 3);
    const shade = (0.62 + 0.5 * (1 - y / CH)) * (0.82 + 0.36 * paint[i]);
    o[i * 4] = Math.min(255, l[i * 4] * shade); o[i * 4 + 1] = g[i * 4]; o[i * 4 + 2] = b[i * 4]; o[i * 4 + 3] = a * edge;
  }
  // Bleed colours into empty pixels, so mipmaps have no dark seams.
  for (let pass = 0; pass < 10; pass++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 4; if (o[i + 3] || o[i]) continue; for (const j of [i - 4, i + 4, i - w * 4, i + w * 4]) if (o[j]) { o[i] = o[j]; o[i + 1] = o[j + 1]; o[i + 2] = o[j + 2]; break; } }
  { // the people row of the trim sheet: three rows of the same folk in the shade, shirts grey, the vertex colours tint them
    const [y0, th] = ROWS.people, skins = [[232, 178, 140], [190, 128, 92], [120, 78, 58], [245, 200, 170]], hairs = [[40, 26, 34], [92, 52, 34], [180, 130, 70], [60, 66, 110]], shirts = [[225, 228, 240], [190, 200, 228], [240, 214, 160], [150, 160, 200], [205, 215, 240]];
    for (let y = y0; y < y0 + th; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; trim[i] = 26; trim[i + 1] = 33; trim[i + 2] = 74; trim[i + 3] = 255; }
    for (let row = 0; row < 3; row++) for (let k = 0; k < 14; k++) {
      const col = Math.floor(R(0, 8)), up = rnd() < 0.22 ? CH : 0, scale = 0.88, px = Math.round(k * 73.2 + R(-8, 8) + row * 24), py = y0 + row * 62 - 34 + Math.round(R(-5, 5)), skin = pick(skins), hair = pick(hairs), shirt = pick(shirts), dark = 0.55 + row * 0.2;
      for (let y = 0; y < CH * scale; y++) for (let x = 0; x < CW * scale; x++) {
        const Y = py + y, X = (((px + x) % W) + W) % W; if (Y < y0 || Y >= y0 + th) continue;
        const j = ((up + Math.floor(y / scale)) * w + col * CW + Math.floor(x / scale)) * 4; if (o[j + 3] < 128) continue;
        const l2 = (o[j] / 255) * dark, m = o[j + 1] / 255, q = o[j + 2] / 255, i = (Y * W + X) * 4;
        for (let n = 0; n < 3; n++) trim[i + n] = Math.min(255, l2 * (shirt[n] * m + (1 - m) * (skin[n] * q + hair[n] * (1 - q))));
      }
    }
    const sheet = () => sharp(trim, { raw: { width: W, height: H, channels: 4 } });
    await sheet().webp({ quality: 86, alphaQuality: 80 }).toFile(join(out, 'trim.webp'));
    if (preview) await sheet().removeAlpha().jpeg({ quality: 88 }).toFile(join(preview, 'trim.jpg'));
  }
  const img = () => sharp(o, { raw: { width: w, height: h, channels: 4 } });
  await img().webp({ quality: 88, alphaQuality: 90, exact: true }).toFile(join(out, 'crowd.webp'));
  if (preview) await sharp({ create: { width: w, height: h, channels: 3, background: '#223' } }).composite([{ input: await img().png().toBuffer() }]).jpeg().toFile(join(preview, 'crowd.jpg'));
}

// ------------------------------------------------------------------------------------------------ banners: the three posters, gold frame, name plate, pointed end. 3 x 384 = 1152 x 640
{
  const PW = 384, PH = 640, names = ['kira', 'nova', 'zane'], title = ['KIRA  9', 'NOVA  7', 'ZANE  11'], tint = ['#7fdcff', '#d07bff', '#ffd84d'], layers = [];
  for (let i = 0; i < 3; i++) layers.push({ input: await sharp(library('league-of-football/assets/poster_' + names[i] + '.jpg')).resize(PW - 28, 520, { fit: 'cover', position: 'top' }).modulate({ brightness: 1.12, saturation: 1.1 }).toBuffer(), left: i * PW + 14, top: 14 });
  let frame = defs;
  for (let i = 0; i < 3; i++) {
    const x = i * PW;
    frame += `<path d="M${x + 7} 7H${x + PW - 7}V${PH - 74}L${x + PW / 2} ${PH - 10}L${x + 7} ${PH - 74}Z" fill="none" stroke="url(#goldH)" stroke-width="14"/><path d="M${x + 14} 534H${x + PW - 14}V${PH - 80}L${x + PW / 2} ${PH - 20}L${x + 14} ${PH - 80}Z" fill="#101a4a"/><rect x="${x + 14}" y="528" width="${PW - 28}" height="8" fill="url(#gold)"/><text x="${x + PW / 2}" y="582" text-anchor="middle" font-family="Liberation Sans" font-style="italic" font-weight="bold" font-size="42" letter-spacing="3" fill="${tint[i]}">${title[i]}</text>`;
  }
  const sheet = await sharp({ create: { width: PW * 3, height: PH, channels: 4, background: { r: 10, g: 16, b: 50, alpha: 1 } } }).composite([...layers, { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${PW * 3}" height="${PH}">${frame}</svg>`) }]).png().toBuffer();
  await sharp(sheet).removeAlpha().webp({ quality: 80 }).toFile(join(out, 'banners.webp'));
  if (preview) await sharp(sheet).removeAlpha().jpeg().toFile(join(preview, 'banners.jpg'));
}
const { readdirSync, statSync } = await import('node:fs');
for (const f of readdirSync(out)) console.log(f, Math.round(statSync(join(out, f)).size / 1024) + ' KB');
