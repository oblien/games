// Screen geometry of the online version: your camp at the bottom, one road to each neighbour, the round table in the middle.
// Pure. Usage in the game: const g = layout(width, height, insets); g.at(dir, step, sideways) -> { x, y }.
// node layout.mjs draws wireframes (SVG to PNG with sharp) and prints lengths. No game code is run.

const lerp = (a, b, t) => a + (b - a) * t, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Polyline with rounded corners, sampled by length. Same idea as class Ja (line 2768) of the original. */
function rounded(points, radius) {
  const out = []; let length = 0;
  const add = (p) => { const l = out.at(-1); if (l) { const d = dist(l, p); if (d < 0.01) return; length += d; } out.push([p[0], p[1], length]); };
  add(points[0]);
  for (let i = 1; i < points.length - 1; i++) {
    const c = points[i], a = points[i - 1], b = points[i + 1], r = Math.min(radius, 0.48 * dist(c, a), 0.48 * dist(c, b));
    const p = c.map((v, k) => lerp(v, a[k], r / dist(c, a))), q = c.map((v, k) => lerp(v, b[k], r / dist(c, b)));
    for (let k = 0; k <= 12; k++) { const t = k / 12; add([0, 1].map((n) => lerp(lerp(p[n], c[n], t), lerp(c[n], q[n], t), t))); }
  }
  add(points.at(-1));
  return { points: out, length, at(d) {
    let lo = 0, hi = out.length - 1; d = Math.max(0, Math.min(length, d));
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (out[m][2] <= d) lo = m; else hi = m; }
    const a = out[lo], b = out[hi], t = (d - a[2]) / (b[2] - a[2] || 1), l = b[2] - a[2] || 1;
    return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l };
  } };
}
/** Left road as fractions of the free field, from your gate to the neighbour's gate. The right road is the mirror image. */
export const SHAPES = {
  tall: [[0.5, 0.92], [0.3, 0.955], [0.14, 0.86], [0.13, 0.52], [0.15, 0.3], [0.21, 0.19]],
  wide: [[0.5, 0.62], [0.32, 0.64], [0.21, 0.92], [0.06, 0.93], [0.05, 0.5], [0.08, 0.28], [0.31, 0.27]],
};
export function layout(w, h, { top = 0, bottom = 0, left = 0, right = 0 } = {}) {
  const tall = w / h < 1.05, fw = w - left - right;
  const deckW = Math.min(0.974 * fw, 0.74 * h, 652), deckH = Math.max(64, Math.min(0.218 * w, 0.126 * h, 113)) + Math.max(29, Math.min(0.044 * h, 41)) + 16;
  // On wide screens the deck is narrow, so the roads may use the corners next to it.
  const field = { x: left, y: top, w: fw, h: h - top - bottom - (tall ? deckH : 6) };
  const px = ([x, y]) => [field.x + x * field.w, field.y + y * field.h];
  const roads = [SHAPES[tall ? 'tall' : 'wide'], SHAPES[tall ? 'tall' : 'wide'].map(([x, y]) => [1 - x, y])].map((s) => rounded(s.map(px), 0.2 * Math.min(field.w, field.h) + 20));
  const z = Math.max(0.5, Math.min(1.65, tall ? Math.min(field.w / 440, field.h / 700) : Math.min(field.w / 1090, field.h / 560)));
  // Fighters may be larger than the buildings' scale: on a flat phone the road is long but the field is low.
  const unit = Math.max(z, Math.min(0.85, (roads[0].length * 0.068) / 46));
  const table = tall ? { x: field.x + field.w / 2, y: field.y + field.h * 0.4, r: Math.min(field.w * 0.2, 110) } : { x: field.x + field.w / 2, y: field.y + field.h * 0.3, r: Math.min(field.h * 0.155, 120) };
  const at = (dir, step, side = 0) => { const r = roads[dir], p = r.at((step / 100) * r.length); return { x: p.x - p.dy * side, y: p.y + p.dx * side, face: Math.sign(p.dx) || 1 }; };
  return { w, h, tall, field, roads, z, unit, table, at, deck: { x: left + (fw - deckW) / 2, y: h - bottom - deckH, w: deckW, h: deckH }, home: at(0, 0), far: [at(0, 100), at(1, 100)], bridge: [at(0, 50), at(1, 50)] };
}

if (process.argv[1]?.endsWith('layout.mjs')) {
  const { default: sharp } = await import('/home/games/node_modules/sharp/lib/index.js');
  const views = [['phone portrait', 390, 844, { top: 52, bottom: 16 }], ['phone landscape', 844, 390, { top: 40, left: 30, right: 30, bottom: 6 }], ['desktop', 1440, 900, { top: 52 }]];
  const parts = []; let ox = 0;
  for (const [name, w, h, inset] of views) {
    const g = layout(w, h, inset), k = 0.5, line = (r) => 'M' + r.points.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    const camp = (p, color, label, tw = 57) => `<ellipse cx="${p.x}" cy="${p.y}" rx="${tw * g.z}" ry="${13 * g.z}" fill="${color}"/><rect x="${p.x - 34 * g.z}" y="${p.y - 74 * g.z}" width="${68 * g.z}" height="${72 * g.z}" fill="${color}" opacity=".55"/><text x="${p.x}" y="${p.y - 30 * g.z}" font-size="${17 * g.z}" text-anchor="middle" fill="#fff">${label}</text>`;
    let units = '';
    for (const dir of [0, 1]) for (const [from, sign, color] of [[46, -1, '#cd2b17'], [54, 1, dir ? '#2f7d4f' : '#184a75']]) for (let i = 0; i < 4; i++) { const p = g.at(dir, from + sign * i * 6.8); units += `<ellipse cx="${p.x}" cy="${p.y}" rx="${22 * g.unit}" ry="${8 * g.unit}" fill="${color}"/><rect x="${p.x - 15 * g.unit}" y="${p.y - 31 * g.unit}" width="${30 * g.unit}" height="${31 * g.unit}" fill="${color}" opacity=".8"/>`; }
    const table = Array.from({ length: 12 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 6; return `<circle cx="${g.table.x + Math.cos(a) * g.table.r * 0.82}" cy="${g.table.y + Math.sin(a) * g.table.r * 0.82}" r="${g.table.r * 0.16}" fill="hsl(${i * 30} 60% 45%)"/>`; }).join('');
    parts.push(`<g transform="translate(${ox} 0) scale(${k})"><rect width="${w}" height="${h}" fill="#8f9a55"/>
      <path d="M0 ${g.bridge[0].y}L${g.bridge[0].x} ${g.bridge[0].y}C${w * 0.3} ${g.bridge[0].y} ${w * 0.35} ${g.table.y + g.table.r + 22 * g.z} ${w / 2} ${g.table.y + g.table.r + 22 * g.z}S${w * 0.7} ${g.bridge[1].y} ${g.bridge[1].x} ${g.bridge[1].y}H${w}" stroke="#327580" stroke-width="${44 * g.z}" fill="none"/>
      ${g.roads.map((r) => `<path d="${line(r)}" stroke="#e7bd79" stroke-width="${46 * g.unit}" fill="none" stroke-linecap="round"/>`).join('')}
      ${g.bridge.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${20 * g.z}" fill="#ffd34d" stroke="#5a3a10" stroke-width="3"/>`).join('')}${units}
      <circle cx="${g.table.x}" cy="${g.table.y}" r="${g.table.r}" fill="#6b6a63"/>${table}
      ${camp(g.far[0], '#184a75', 'ANA')}${camp(g.far[1], '#2f7d4f', 'LUKA')}${camp(g.home, '#cd2b17', 'YOU')}
      <rect x="${g.deck.x}" y="${g.deck.y}" width="${g.deck.w}" height="${g.deck.h}" fill="#12212b" stroke="#eab661" stroke-width="2"/>
      <rect x="0" y="0" width="${w}" height="${inset.top}" fill="#000" opacity=".35"/><text x="${w / 2}" y="${inset.top * 0.7}" font-size="${inset.top * 0.5}" fill="#fff" text-anchor="middle">${name}</text></g>`);
    ox += w * k + 16;
    const near = Math.min(...[0, 1].flatMap((d) => Array.from({ length: 50 }, (_, i) => { const p = g.at(d, i * 2); return Math.hypot(p.x - g.table.x, p.y - g.table.y) - g.table.r - 25 * g.z; })));
    console.log(name.padEnd(16), 'road', g.roads[0].length.toFixed(0), 'px,', (g.roads[0].length / 100).toFixed(1), 'px per step, unit spacing', (g.roads[0].length * 0.068).toFixed(0), 'px, unit plate', (44 * g.unit).toFixed(0), 'px, fighter', (31 * g.unit).toFixed(0), 'px tall, scale of buildings', g.z.toFixed(2), 'of units', g.unit.toFixed(2), '| table to road edge', near.toFixed(0), 'px | gate to deck', (g.deck.y - g.home.y).toFixed(0), 'px');
  }
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ox}" height="450" font-family="sans-serif"><rect width="100%" height="100%" fill="#222"/>${parts.join('')}</svg>`)).png().toFile(new URL('./layout.png', import.meta.url).pathname);
}
