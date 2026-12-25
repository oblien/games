// Everything of a store that never moves, written into three shapes: solid parts, glass, glowing parts. Reads the layout only.
import { createRng } from '../../../../../shared/rng.js';
import { C, blend, circle, createShape, pose, rect, rgb, roundRect, shade, starShape } from './kit.js';
import { hen, fox, namePic, POSTERS, signPic, windowPic, write, rr } from './atlas.js';
import { LOOK } from './goods.js';

const TAU = Math.PI * 2, HALF = Math.PI / 2;
/** Brighter than white: glows with the bloom pass */
export const hot = (color, k = 1.6) => rgb(color).map((v) => v * k);
export const WALL = { h: 2.4, thick: 0.42 };

/**
 * @param {import('../../sim/layout.js').Layout} L @param {any} theme @param {any} atlas from createAtlas
 * @returns {{solid:any, glass:any, glow:any, doors:any[], shutters:any[], offices:any[], tills:any[], gates:any[]}} the lists say where moving parts belong
 */
export function buildStore(L, theme, atlas) {
  const s = createShape({ ao: 0.2, aoHeight: 0.7 }), glass = createShape(), glow = createShape();
  const rng = createRng('store' + L.id), at = (x, z) => L.rows[z]?.[x] ?? ' ', night = L.theme === 'night';
  const out = { solid: s, glass, glow, doors: [], shutters: [], offices: [], tills: [], gates: [] };
  const everywhere = (m, fn) => s.inside(m, () => glass.inside(m, () => glow.inside(m, fn)));
  const lookAt = (x) => (L.teams === 2 && x > L.w / 2 ? { ...theme, ...theme.rival } : theme);

  // ---------------------------------------------------------------- walls
  /** Runs of cells along a line for which test is true: [from, to) */
  function runs(n, test) {
    const list = [];
    for (let i = 0, from = -1; i <= n; i++) {
      const on = i < n && test(i);
      if (on && from < 0) from = i;
      if (!on && from >= 0) list.push([from, i]), (from = -1);
    }
    return list;
  }
  const pics = {
    name: () => atlas.put('name', 512, 116, (g, w, h) => namePic(g, w, h, { back: night ? '#2a2357' : C.berry })),
    name2: () => atlas.put('name2', 512, 116, (g, w, h) => namePic(g, w, h, { name: "FOXLEY'S", back: '#2f8fe0', animal: fox })),
    window: () => atlas.put('window', 230, 150, (g, w, h) => windowPic(g, w, h)),
    nightwindow: () => atlas.put('nightwindow', 230, 150, (g, w, h) => windowPic(g, w, h, true)),
    clock: () => atlas.put('clock', 110, 110, (g, w) => {
      (g.fillStyle = C.ink), g.beginPath(), g.arc(w / 2, w / 2, w / 2, 0, 7), g.fill(), (g.fillStyle = '#fffdf7'), g.beginPath(), g.arc(w / 2, w / 2, w / 2 - 8, 0, 7), g.fill();
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; (g.fillStyle = i % 3 ? '#b8b2a6' : C.ink), g.beginPath(), g.arc(w / 2 + Math.cos(a) * 38, w / 2 + Math.sin(a) * 38, i % 3 ? 2.4 : 4, 0, 7), g.fill(); }
      (g.strokeStyle = C.ink), (g.lineCap = 'round'), (g.lineWidth = 7), g.beginPath(), g.moveTo(w / 2, w / 2), g.lineTo(w / 2 + 16, w / 2 + 12), g.stroke(), (g.lineWidth = 5), g.beginPath(), g.moveTo(w / 2, w / 2), g.lineTo(w / 2 - 4, w / 2 - 32), g.stroke();
      (g.fillStyle = '#e8392f'), g.beginPath(), g.arc(w / 2, w / 2, 6, 0, 7), g.fill();
    }),
    porthole: () => atlas.put('porthole', 130, 130, (g, w) => {
      g.save(), g.beginPath(), g.arc(w / 2, w / 2, w / 2, 0, 7), g.clip(), (g.fillStyle = '#a9e6ff'), g.fillRect(0, 0, w, w), (g.fillStyle = '#2aa3ad'), g.fillRect(0, w * 0.56, w, w), (g.fillStyle = '#8fe3e6'), g.fillRect(0, w * 0.56, w, 6);
      (g.fillStyle = '#fff'), g.beginPath(), g.ellipse(46, 40, 18, 8, 0, 0, 7), g.ellipse(60, 34, 14, 9, 0, 0, 7), g.fill(), g.restore();
    }),
  };
  /** One decoration, local: wall front at z 0, x is the middle. Returns nothing, writes itself */
  const SIZE = { name: 3.5, name2: 3.5, window: 1.62, nightwindow: 1.62, clock: 0.72, porthole: 0.95, poster: 0.78 };
  function decorate(kind, x) {
    const [base, id] = kind.split(':');
    if (base === 'poster') {
      s.pic(atlas.put(kind, 150, 200, (g, w, h) => POSTERS[id](g, w, h)), x, 1.47, 0.075, 0.76, 1.0);
      s.box(x, 0.955, 0.03, 0.8, 1.03, 0.07, C.ink, 0.02);
    } else if (base === 'name' || base === 'name2') {
      const h = 0.8, w = 3.45;
      s.box(x, 1.24, 0.06, w + 0.05, h + 0.04, 0.12, C.ink, 0.05);
      s.pic(pics[base](), x, 1.24 + h / 2 + 0.02, 0.125, w, h);
      if (night) for (const k of [-1, 1]) glow.bar(x - w / 2, 1.26 + h / 2 + k * (h / 2 + 0.03), 0.1, x + w / 2, 1.26 + h / 2 + k * (h / 2 + 0.03), 0.1, 0.022, hot('#ff4f9a', 2.4), 6);
    } else if (base === 'window' || base === 'nightwindow') {
      s.pic(pics[base](), x, 1.48, 0.03, 1.5, 0.94);
      s.box(x, 0.965, 0.09, 1.66, 0.07, 0.2, '#ffffff', 0.03).box(x, 1.95, 0.05, 1.62, 0.07, 0.1, '#ffffff', 0.03);
      for (const k of [-1, 1]) s.box(x + k * 0.785, 1.0, 0.05, 0.07, 0.98, 0.1, '#ffffff', 0.03);
      if (rng.chance(0.75)) flowerpot(x + rng.range(-0.5, 0.5), 1.035, 0.11, rng.pick([C.coral, C.sun, C.berry]));
    } else if (base === 'clock') {
      s.inside(pose(x, 1.5, 0, 0, HALF), () => s.cyl(0, 0, 0, 0.36, 0.36, 0.08, C.ink, 18, 0.02));
      s.pic(pics.clock(), x, 1.5, 0.085, 0.66, 0.66);
    } else if (base === 'porthole') {
      s.inside(pose(x, 1.5, 0, 0, HALF), () => s.turn(0, 0, 0, [[0.36, 0.06], [0.36, 0.1], [0.4, 0.12], [0.47, 0.08], [0.48, 0]], C.sun, 18));
      s.pic(pics.porthole(), x, 1.5, 0.05, 0.74, 0.74);
      for (let i = 0; i < 6; i++) s.ball(x + Math.sin((i / 6) * TAU) * 0.42, 1.5 + Math.cos((i / 6) * TAU) * 0.42, 0.1, 0.025, '#b77a10', { seg: 5, rings: 3 });
    }
  }
  function flowerpot(x, y, z, color) {
    s.cyl(x, y, z, 0.05, 0.07, 0.09, color, 8, 0.01);
    for (const [a, b, c] of [[0, 0.15, 0], [-0.05, 0.12, 0.02], [0.05, 0.125, -0.01]]) s.ball(x + a, y + b, z + c, 0.055, '#5fbf4a', { seg: 6, rings: 4 });
    s.ball(x + 0.01, y + 0.19, z + 0.03, 0.03, color === C.sun ? C.berry : C.sun, { seg: 6, rings: 4 });
  }
  let nextDecor = 0, nextDecor2 = 0;
  /** A tall wall along local x from -len/2 to len/2, front face at local z 0 */
  function tall(len, look, list, which = 0) {
    const t = WALL.thick;
    s.box(0, 0, -t / 2, len, 2.3, t, look.wall, 0.02);
    s.box(0, 0, -t / 2 + 0.02, len + 0.03, 0.92, t + 0.04, look.panel, 0.02);
    for (let x = -len / 2 + 0.25; x < len / 2; x += 0.5) s.box(x, 0.13, 0.045, 0.035, 0.75, 0.025, shade(look.panel, 0.84), 0.01);
    s.box(0, 0, 0.01, len, 0.13, 0.12, look.cap, 0.03).box(0, 0.89, 0.01, len, 0.075, 0.12, '#ffffff', 0.03);
    s.box(0, 2.07, 0.0, len, 0.12, 0.05, theme.band, 0.02);
    s.box(0, 2.24, -t / 2, len + 0.03, 0.18, t + 0.14, look.cap, 0.06);
    // decorations, spread evenly
    const chosen = [];
    let used = 0;
    for (let guard = 0; guard < 12; guard++) {
      const i = which ? nextDecor2 : nextDecor, kind = list[i % list.length], size = SIZE[kind.split(':')[0]];
      if (kind.startsWith('name') && i >= list.length) { which ? nextDecor2++ : nextDecor++; continue; }
      if (used + size + 0.42 * (chosen.length + 1) > len - 0.2) {
        if (kind.startsWith('name') && len < 4.2 && !chosen.length && list[i + 1]) { // no room for the big sign here: hang the next picture, keep the sign for the next wall
          const small = list.find((k) => k.startsWith('poster'));
          if (SIZE.poster + 0.6 < len) chosen.push([small, SIZE.poster]), (used += SIZE.poster);
        }
        break;
      }
      chosen.push([kind, size]), (used += size), which ? nextDecor2++ : nextDecor++;
    }
    const gap = (len - used) / (chosen.length + 1);
    let x = -len / 2;
    for (const [kind, size] of chosen) (x += gap + size / 2), decorate(kind, x), (x += size / 2);
  }
  function kerb(len, look) {
    s.box(0, 0, -0.19, len, 0.3, 0.36, look.panel, 0.07).box(0, 0.27, -0.19, len, 0.08, 0.42, look.cap, 0.035);
    for (let x = -len / 2 + 0.5; x < len / 2; x += 1) s.box(x, 0.08, -0.38, 0.5, 0.12, 0.02, shade(look.panel, 1.15), 0.01);
  }
  // the four sides meet exactly at the corners
  const clip = (list, from, to) => list.map(([a, b]) => [Math.max(a, from), Math.min(b, to)]).filter(([a, b]) => b - a > 0.05), end = 0.4;
  // top row
  for (const [a, b] of clip(runs(L.w, (x) => at(x, 0) === '#'), 1 - WALL.thick, L.w - 1 + end)) everywhere(pose((a + b) / 2, 0, 1), () => tall(b - a, lookAt((a + b) / 2), L.teams === 2 && (a + b) / 2 > L.w / 2 ? theme.decor2 : theme.decor, L.teams === 2 && (a + b) / 2 > L.w / 2 ? 1 : 0));
  // left side, right side low, bottom low
  for (const [a, b] of clip(runs(L.d, (z) => at(0, z) === '#'), 1, L.d - 1 + end)) everywhere(pose(1, 0, (a + b) / 2, HALF), () => tall(b - a, theme, theme.decor));
  for (const [a, b] of clip(runs(L.d, (z) => at(L.w - 1, z) === '#'), 1, L.d - 1)) everywhere(pose(L.w - 1, 0, (a + b) / 2, -HALF), () => kerb(b - a, lookAt(L.w)));
  for (const [a, b] of clip(runs(L.w, (x) => at(x, L.d - 1) === '#'), 1, L.w - 1 + end)) everywhere(pose((a + b) / 2, 0, L.d - 1, Math.PI), () => kerb(b - a, lookAt((a + b) / 2)));

  // ---------------------------------------------------------------- doors
  for (const [a, b] of runs(L.w, (x) => at(x, 0) === 'D')) {
    const len = b - a, x = (a + b) / 2, look = lookAt(x);
    everywhere(pose(x, 0, 1), () => {
      s.box(0, 0, -0.32, len, 2.3, 0.2, '#7d8794', 0.02).box(0, 2.24, -0.21, len + 0.03, 0.18, 0.56, look.cap, 0.06);
      for (const k of [-1, 1]) for (let i = 0; i < 8; i++) s.box(k * (len / 2 - 0.045), i * 0.25, -0.06, 0.11, 0.25, 0.3, i % 2 ? C.ink : C.sun, 0.015);
      s.box(0, 1.98, -0.04, len, 0.3, 0.34, C.sun, 0.04);
      s.pic(atlas.put('delivery', 220, 60, (g, w, h) => ((g.fillStyle = C.sun), g.fillRect(0, 0, w, h), write(g, 'DELIVERY', w / 2, h * 0.55, 38, C.ink, { max: w - 12 }))), 0, 2.13, 0.135, Math.min(1.0, len * 0.94), 0.26);
      out.shutters.push({ x, z: 1, w: len - 0.2, team: L.teams === 2 && x > L.w / 2 ? 1 : 0 });
    });
  }
  for (const [a, b] of runs(L.w, (x) => at(x, 0) === 'B')) {
    const x = (a + b) / 2;
    everywhere(pose(x, 0, 1), () => {
      s.box(0, 0, -0.35, 1, 2.3, 0.12, '#2b2038', 0.01).box(0, 2.24, -0.21, 1.03, 0.18, 0.56, theme.cap, 0.06);
      for (const k of [-1, 1]) s.box(k * 0.455, 0, -0.03, 0.12, 2.1, 0.36, C.sun, 0.03);
      s.box(0, 1.94, -0.02, 1.06, 0.34, 0.38, C.sun, 0.05);
      s.pic(atlas.put('crumb', 230, 66, (g, w, h) => ((g.fillStyle = C.sun), g.fillRect(0, 0, w, h), write(g, 'MR. CRUMB', w / 2, h * 0.36, 32, C.plum, { max: w - 12 }), write(g, 'do not knock', w / 2, h * 0.76, 19, C.ink, { font: 'Fredoka, sans-serif', weight: 600 }))), 0, 2.11, 0.175, 0.96, 0.28);
      out.offices.push({ x, z: 1 });
    });
  }
  const seen = new Set();
  L.doors.forEach((q, i) => {
    const inX = q.x < q.out.x ? -1 : 1, cx = Math.floor(inX > 0 ? q.x - 0.6 : q.x + 0.6);
    let z0 = Math.floor(q.z), z1 = z0;
    if (at(cx, z0) !== 'E') z0 = z1 = Math.round(q.z) - 1;
    while (at(cx, z0 - 1) === 'E') z0--;
    while (at(cx, z1 + 1) === 'E') z1++;
    if (seen.has(cx + ',' + z0)) return;
    seen.add(cx + ',' + z0);
    const len = z1 - z0 + 1, z = (z0 + z1 + 1) / 2, look = lookAt(cx), outer = L.teams === 1 && L.theme !== 'break', face = inX > 0 ? cx + 1 : cx;
    // local: +z looks into the store
    everywhere(pose(face, 0, z, inX * HALF), () => {
      const low = L.teams === 2, h = low ? 1.95 : 2.05, deep = 0.5;
      for (const k of [-1, 1]) s.box(k * (len / 2 - 0.09), 0, -deep / 2 + 0.03, 0.2, h, deep, look.cap, 0.05);
      s.box(0, h - 0.06, -deep / 2 + 0.03, len + 0.02, 0.36, deep + 0.06, outer ? '#e8392f' : look.panel, 0.06);
      const text = L.theme === 'break' ? 'TO THE STORE' : outer ? 'EXIT' : look === theme ? 'OPEN' : 'OPEN', color = L.theme === 'break' ? C.teal : outer ? '#e8392f' : look.panel;
      const pic = atlas.put('door' + text + color, 200, 60, (g, w, h2) => ((g.fillStyle = color), g.fillRect(0, 0, w, h2), write(g, text, w / 2, h2 * 0.55, 42, '#fff', { max: w - 16 })));
      const pw = Math.min(len * 0.9, 1.0);
      s.pic(pic, 0, h + 0.12, 0.072, pw, 0.29);
      s.inside(pose(0, 0, -deep + 0.06, Math.PI), () => s.pic(pic, 0, h + 0.12, 0.072 - 0.01, pw, 0.29));
      s.box(0, 0, -deep / 2 + 0.03, len, 0.02, deep, C.steel, 0.005);
      out.doors.push({ i, x: face - inX * 0.22, z, len, h, axis: 'z', team: q.team, inX });
    });
  });

  // ---------------------------------------------------------------- walls inside the store, counters, shop windows
  for (const b of L.solids) {
    const w = b.x1 - b.x0, d = b.z1 - b.z0, x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2, look = lookAt(x);
    if (b.kind === 'inner') {
      s.box(x, 0, z, w - 0.08, 1.02, d - 0.08, look.wall, 0.04).box(x, 0, z, w - 0.02, 0.46, d - 0.02, look.panel, 0.04).box(x, 0.99, z, w + 0.02, 0.16, d + 0.02, look.cap, 0.06).box(x, 0, z, w + 0.02, 0.1, d + 0.02, look.cap, 0.03);
      s.box(x, 0.44, z, w, 0.05, d, '#ffffff', 0.02);
      topping(b, w, d);
    } else if (b.kind === 'hatch') {
      s.box(x, 0, z, w - 0.1, 0.84, d - 0.1, look.panel, 0.05).box(x, 0, z, w - 0.04, 0.1, d - 0.04, look.cap, 0.03).box(x, 0.82, z, w + 0.04, 0.12, d + 0.04, C.steel, 0.04);
      const along = d > w, n = Math.round((along ? d : w) / 0.25);
      for (let i = 0; i < n; i++) for (const k of [-1, 1]) along ? s.box(x + k * (w / 2 + 0.012), 0.84, b.z0 + (i + 0.5) * (d / n), 0.03, 0.08, d / n, i % 2 ? C.ink : C.sun, 0.006) : s.box(b.x0 + (i + 0.5) * (w / n), 0.84, z + k * (d / 2 + 0.012), w / n, 0.08, 0.03, i % 2 ? C.ink : C.sun, 0.006);
    } else if (b.kind === 'window') {
      const n = Math.max(1, Math.round(d));
      s.box(x, 0, z, 0.5, 0.42, d, look.panel, 0.05).box(x, 0.4, z, 0.6, 0.08, d, '#ffffff', 0.03).box(x, 1.5, z, 0.3, 0.12, d, look.cap, 0.04);
      for (let i = 0; i <= n; i++) s.box(x, 0.44, b.z0 + 0.05 + (i * (d - 0.1)) / n, 0.12, 1.1, 0.09, '#ffffff', 0.03);
      glass.box(x, 0.46, z, 0.04, 1.06, d - 0.1, '#c9f0ff', 0.01);
    } else if (b.kind === 'till') till(L.tills[b.ref], look);
    else if (b.kind === 'freezer') freezer(x, z, w, d);
    else if (b.kind === 'bin') bin(x, z, w, d);
    else if (b.kind === 'pyramid') pyramid(x, z, w, d);
    else if (b.kind === 'pallet') pallet(x, z);
  }
  /** Something small and friendly on low walls, away from the camera side */
  function topping(b, w, d) {
    const long = Math.max(w, d), n = Math.floor(long / 1.1);
    for (let i = 0; i < n; i++) {
      const k = b.x0 + b.z0 * 3 + i, x = w >= d ? b.x0 + (i + 0.5) * (w / n) : (b.x0 + b.x1) / 2, z = w >= d ? (b.z0 + b.z1) / 2 : b.z0 + (i + 0.5) * (d / n);
      if (k % 3 === 0) { // box of plants
        s.box(x, 1.13, z, w >= d ? 0.8 : 0.34, 0.16, w >= d ? 0.34 : 0.8, C.wood, 0.03);
        for (let j = 0; j < 4; j++) { const o = (j - 1.5) * 0.19, p = w >= d ? [x + o, z] : [x, z + o]; s.ball(p[0], 1.35, p[1], 0.13, j % 2 ? '#6cc24a' : '#4fa83c', { seg: 7, rings: 4 }).ball(p[0] + 0.03, 1.46, p[1] + 0.05, 0.045, [C.berry, C.sun, '#fff', C.coral][(j + k) % 4], { seg: 5, rings: 3 }); }
      } else if (k % 3 === 1) s.box(x, 1.13, z, 0.42, 0.24, 0.32, C.ink, 0.05), s.box(x, 1.2, z + 0.15, 0.3, 0.11, 0.04, '#7fe6ff', 0.02), s.bar(x + 0.12, 1.36, z, x + 0.2, 1.62, z, 0.012, C.chrome, 4); // radio
      else s.box(x - 0.1, 1.13, z, 0.3, 0.2, 0.24, C.sky, 0.03), s.box(x + 0.16, 1.13, z + 0.04, 0.2, 0.12, 0.26, C.berry, 0.03); // files
    }
  }

  // ---------------------------------------------------------------- furniture
  function till(t, look) {
    const len = t.w, far = -t.dir, body = L.teams === 2 ? look.panel : C.teal, dark = L.teams === 2 ? look.cap : C.dteal;
    everywhere(pose(t.x, 0, t.z), () => {
      s.box(0, 0.08, 0, len - 0.12, 0.76, 0.8, body, 0.08).box(0, 0, 0, len - 0.2, 0.12, 0.72, dark, 0.03).box(0, 0.8, 0, len - 0.06, 0.1, 0.88, '#fff4de', 0.04);
      s.box(0, 0.34, 0.4, len - 0.3, 0.2, 0.03, shade(body, 1.18), 0.02);
      const face = atlas.put('till' + t.i, 150, 96, (g, w, h) => ((g.fillStyle = C.ink), rr(g, 0, 0, w, h, 22), g.fill(), (g.fillStyle = C.sun), rr(g, 6, 6, w - 12, h - 12, 17), g.fill(), write(g, 'TILL ' + (t.i + 1), w / 2, h * 0.54, 40, C.ink, { max: w - 24 })));
      s.pic(face, far * (len / 2 - 0.55), 0.46, 0.425, 0.72, 0.46);
      s.box(t.dir * 0.42, 0.885, 0.04, len / 2 + 0.72, 0.03, 0.62, C.ink, 0.01); // the belt itself is a moving part
      for (const k of [-1, 1]) s.box(t.dir * 0.42, 0.885, 0.04 + k * 0.34, len / 2 + 0.72, 0.06, 0.05, C.chrome, 0.02);
      s.box(0, 0.885, 0.04, 0.2, 0.05, 0.7, '#2a2933', 0.02); // scanner
      s.box(far * (len / 2 - 0.42), 0.87, 0.04, 0.66, 0.05, 0.66, C.steel, 0.03);
      // paper bag at the end
      s.box(far * (len / 2 - 0.38), 0.91, 0.08, 0.32, 0.34, 0.24, '#e2b27a', 0.02).box(far * (len / 2 - 0.38), 1.235, 0.08, 0.28, 0.02, 0.2, '#8a6038', 0.004);
      // register on the clerk's side
      s.inside(pose(far * 0.42, 0.9, -0.27, 0, 0), () => {
        s.box(0, 0, 0, 0.42, 0.12, 0.3, C.ink, 0.03), s.inside(pose(0, 0.12, -0.02, 0, 0.35), () => (s.box(0, 0, 0, 0.36, 0.26, 0.05, C.ink, 0.025), glow.box(0, 0.035, -0.022, 0.3, 0.19, 0.02, hot('#6fe3ff', 1.1), 0.01)));
      });
      s.bar(far * (len / 2 - 0.12), 0.88, -0.34, far * (len / 2 - 0.12), 1.72, -0.34, 0.028, C.chrome, 7);
      out.tills.push({ ...t, far, lampX: t.x + far * (len / 2 - 0.12), lampZ: t.z - 0.34 });
    });
  }
  function freezer(x, z, w, d) {
    const len = Math.max(w, d);
    everywhere(pose(x, 0, z, w >= d ? 0 : HALF), () => {
      for (const k of [-1, 1]) s.box(0, 0, k * 0.43, len - 0.06, 0.92, 0.12, '#ffffff', 0.05), s.box(k * (len / 2 - 0.09), 0, 0, 0.14, 0.92, 0.9, '#ffffff', 0.05);
      s.box(0, 0, 0, len - 0.02, 0.16, 0.99, C.sky, 0.05).box(0, 0.5, 0.485, len - 0.14, 0.13, 0.02, C.sky, 0.01);
      for (const k of [-1, 1]) s.box(0, 0.88, k * 0.43, len - 0.02, 0.07, 0.15, '#dcefff', 0.03), s.box(k * (len / 2 - 0.09), 0.88, 0, 0.16, 0.07, 1.0, '#dcefff', 0.03);
      s.box(0, 0.5, 0, len - 0.2, 0.2, 0.8, '#eefaff', 0.02);
      glow.box(0, 0.7, 0, len - 0.24, 0.012, 0.76, hot('#d8f5ff', 1.02), 0.004);
      for (let i = 0; i < len * 4; i++) s.ball(-len / 2 + 0.24 + rng.range(0, len - 0.48), 0.71, rng.range(-0.34, 0.34), rng.range(0.04, 0.075), '#f4fcff', { seg: 5, rings: 3, sy: 0.6 });
      s.pic(atlas.put('fishsign', 150, 70, (g, a, b) => ((g.fillStyle = C.sky), rr(g, 0, 0, a, b, 14), g.fill(), write(g, 'FRESH FISH', a / 2, b * 0.36, 23, '#fff', { max: a - 14 }), write(g, 'very fresh', a / 2, b * 0.72, 18, C.ink, { font: 'Fredoka, sans-serif', weight: 600 }))), -len / 2 + 0.75, 0.42, 0.5, 0.9, 0.42);
    });
  }
  function stick(x, z, text, color, y = 0.6) {
    s.bar(x, y - 0.3, z, x, y + 0.62, z, 0.022, C.dteal, 5);
    s.inside(pose(x, y + 0.75, z, Math.PI / 4, -0.3), () => (s.box(0, -0.17, 0, 0.56, 0.36, 0.04, C.ink, 0.02), s.pic(atlas.put('price' + text, 120, 76, (g, w, h) => ((g.fillStyle = color), rr(g, 0, 0, w, h, 12), g.fill(), write(g, text, w / 2, h * 0.55, 42, C.ink, { max: w - 12 }))), 0, 0.01, 0.024, 0.5, 0.3)));
  }
  function bin(x, z, w, d) {
    s.box(x, 0, z, w - 0.12, 0.5, d - 0.12, C.wood, 0.04).box(x, 0.46, z, w - 0.28, 0.12, d - 0.28, '#5fbf4a', 0.05);
    for (let i = 0; i < 4; i++) { const k = (i - 1.5) * 0.44; s.box(x + k, 0.05, z + d / 2 - 0.05, 0.39, 0.1, 0.03, C.dwood, 0.01).box(x + k, 0.24, z + d / 2 - 0.05, 0.39, 0.1, 0.03, C.dwood, 0.01).box(x + w / 2 - 0.05, 0.05, z + k, 0.03, 0.1, 0.39, C.dwood, 0.01).box(x + w / 2 - 0.05, 0.24, z + k, 0.03, 0.1, 0.39, C.dwood, 0.01); }
    for (const [a, b, c, e] of [[0, 1, w - 0.04, 0.12], [0, -1, w - 0.04, 0.12], [1, 0, 0.12, d - 0.04], [-1, 0, 0.12, d - 0.04]]) s.box(x + a * (w / 2 - 0.08), 0.42, z + b * (d / 2 - 0.08), c, 0.22, e, shade(C.wood, 1.1), 0.035);
    stick(x - w / 2 + 0.12, z + d / 2 - 0.1, '$20', C.lime);
  }
  function pyramid(x, z, w, d) {
    s.box(x, 0, z, w - 0.16, 0.2, d - 0.16, C.berry, 0.06).box(x, 0.18, z, w - 0.44, 0.12, d - 0.44, C.pink, 0.05).box(x, 0, z, w - 0.1, 0.08, d - 0.1, '#c92f73', 0.03);
    s.pic(atlas.put('try', 170, 44, (g, a, b) => ((g.fillStyle = C.berry), g.fillRect(0, 0, a, b), write(g, 'DO NOT TOUCH', a / 2, b * 0.55, 22, '#fff', { max: a - 8 }))), x, 0.1, z + d / 2 - 0.074, 0.7, 0.15);
    stick(x - w / 2 + 0.14, z + d / 2 - 0.12, '$13', C.sun, 0.45);
  }
  function pallet(x, z) {
    for (let i = 0; i < 4; i++) s.box(x, 0.075, z - 0.36 + i * 0.24, 0.94, 0.05, 0.19, i % 2 ? '#dba468' : '#cf9659', 0.015);
    for (const k of [-0.38, 0, 0.38]) s.box(x + k, 0, z, 0.13, 0.08, 0.9, '#a8733f', 0.015);
  }
  for (const m of L.mops) { // bucket and wringer at the back of the mat, the mop stands in it
    s.turn(m.x - 0.18, 0, m.z - 0.18, [[0, 0], [0.17, 0], [0.2, 0.03], [0.24, 0.32], [0.255, 0.33, '#ffe08a'], [0.255, 0.36, '#ffe08a'], [0.225, 0.36, '#8fdcff'], [0.21, 0.29, '#8fdcff'], [0, 0.29]], C.sun, 14);
    s.bar(m.x - 0.18 - 0.22, 0.36, m.z - 0.18, m.x - 0.18 + 0.22, 0.36, m.z - 0.18, 0.016, C.ink, 5);
    s.inside(pose(m.x + 0.2, 0, m.z + 0.2, Math.PI / 4), () => { // wet floor sign
      for (const k of [1, -1]) s.inside(pose(0, 0, k * 0.09, k > 0 ? 0 : Math.PI, -0.22), () => (s.slab([[-0.14, 0], [0.14, 0], [0.1, 0.46], [-0.1, 0.46]], C.sun, -0.012, 0.024), s.flat([[-0.045, 0.14], [0.045, 0.14], [0, 0.24]], C.ink, 0.014), s.flat(circle(0.03, 7, 0, 0.32), C.ink, 0.014)));
    });
  }
  if (L.carts.length > 1 && L.teams === 1) {
    const x0 = Math.min(...L.carts.map((c) => c.x)) - 0.5, x1 = Math.max(...L.carts.map((c) => c.x)) + 0.5, z1 = Math.max(...L.carts.map((c) => c.z)) + 0.47;
    s.bar(x0 + 0.1, 0.42, z1, x1 - 0.1, 0.42, z1, 0.03, C.sun, 6);
    for (const x of [x0 + 0.1, x1 - 0.1]) s.bar(x, 0, z1, x, 0.44, z1, 0.035, C.sun, 6);
  }
  for (const g of L.gates) { // timed door of the hatch: posts with a light, the leaf is a moving part
    const x = (g.x0 + g.x1) / 2, z = (g.z0 + g.z1) / 2;
    for (const k of [-1, 1]) for (let i = 0; i < 8; i++) s.box(x + k * 0.46, i * 0.25, z, 0.14, 0.25, 0.5, i % 2 ? C.ink : C.sun, 0.02);
    s.box(x, 1.95, z, 1.1, 0.26, 0.56, C.ink, 0.06);
    out.gates.push({ x, z });
  }
  for (const p of L.props) prop(p);
  function prop(p) {
    if (p.kind === 'aprons') { // eight aprons on a rail, one per job
      const w = p.w;
      s.box(p.x, 0, p.z - 0.2, w - 0.06, 0.12, 0.7, C.wood, 0.04).box(p.x, 1.42, p.z - 0.3, w - 0.02, 0.1, 0.18, C.wood, 0.04);
      for (const k of [-1, 0, 1]) s.box(p.x + k * (w / 2 - 0.08), 0, p.z - 0.32, 0.1, 1.5, 0.12, C.dwood, 0.03);
      const colors = ['#d39a5f', C.sun, C.lime, C.ink, C.sky, C.coral, C.berry, C.violet];
      for (let i = 0; i < 8; i++) s.inside(pose(p.x - w / 2 + 0.27 + i * ((w - 0.54) / 7), 0, p.z - 0.14 + (i % 2) * 0.05, 0, 0.05, (i % 3 - 1) * 0.03), () => {
        s.slab([[-0.19, 0.42], [0.19, 0.42], [0.2, 0.92], [0.12, 1.28], [-0.12, 1.28], [-0.2, 0.92]], colors[i], 0, 0.045);
        s.flat(roundRect(0.2, 0.13, 0.03, 2, 0, 0.66), shade(colors[i], 0.78), 0.048), s.flat(starShape(0.055, 0.45, 5, 0, 1.06), i === 3 ? C.sun : '#ffffff', 0.048);
        s.bar(-0.1, 1.28, 0.02, 0, 1.42, -0.04, 0.012, '#ffffff', 4).bar(0.1, 1.28, 0.02, 0, 1.42, -0.04, 0.012, '#ffffff', 4);
      });
      s.pic(atlas.put('aprons', 250, 46, (g, a, b) => signPic(g, a, b, 'PICK AN APRON', C.berry, '#fff')), p.x, 1.62, p.z - 0.2, 1.7, 0.32);
    } else if (p.kind === 'clock') { // punch clock with a card rack
      s.box(p.x, 0, p.z - 0.1, p.w - 0.2, 0.8, 0.7, C.wood, 0.05).box(p.x, 0.78, p.z - 0.1, p.w - 0.1, 0.07, 0.8, C.dwood, 0.03);
      s.box(p.x - 0.42, 0.85, p.z - 0.15, 0.62, 0.66, 0.4, C.coral, 0.08);
      s.pic(pics.clock(), p.x - 0.42, 1.24, p.z + 0.056, 0.42, 0.42);
      s.box(p.x - 0.42, 0.9, p.z + 0.06, 0.34, 0.06, 0.03, C.ink, 0.01).box(p.x - 0.36, 0.95, p.z + 0.07, 0.17, 0.05, 0.02, '#fff', 0.004);
      s.box(p.x + 0.42, 0.85, p.z - 0.2, 0.62, 0.6, 0.1, C.ink, 0.03);
      for (let i = 0; i < 9; i++) s.box(p.x + 0.42 - 0.18 + (i % 3) * 0.18, 0.92 + Math.floor(i / 3) * 0.17, p.z - 0.14, 0.13, 0.13, 0.02, ['#ffffff', C.sun, C.pink, C.sky, C.lime][(i * 2) % 5], 0.005);
      s.pic(atlas.put('clockin', 190, 46, (g, a, b) => signPic(g, a, b, 'CLOCK IN', C.teal, '#fff')), p.x, 1.66, p.z - 0.2, 1.25, 0.3);
    } else if (p.kind === 'bin') { // bin with a basketball ring
      s.turn(p.x, 0, p.z, [[0, 0], [0.28, 0], [0.31, 0.03], [0.38, 0.62], [0.4, 0.63, '#ffe08a'], [0.4, 0.68, '#ffe08a'], [0.35, 0.68, '#127a76'], [0.31, 0.2, '#0c5a57'], [0, 0.2, '#0c5a57']], C.teal, 16);
      s.bar(p.x, 0, p.z - 0.42, p.x, 1.55, p.z - 0.42, 0.04, C.chrome, 6), s.box(p.x, 1.35, p.z - 0.36, 0.86, 0.62, 0.05, '#ffffff', 0.03);
      s.inside(pose(p.x, 1.62, p.z - 0.33), () => (s.flat(rect(0.4, 0.05, 0, 0.16), C.coral, 0.002), s.flat(rect(0.4, 0.05, 0, -0.12), C.coral, 0.002), s.flat(rect(0.05, 0.3, -0.2, 0.02), C.coral, 0.002), s.flat(rect(0.05, 0.3, 0.2, 0.02), C.coral, 0.002)));
      const n = 14, y = 1.4;
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; s.bar(p.x + Math.sin(a) * 0.24, y, p.z - 0.08 + Math.cos(a) * 0.24, p.x + Math.sin(b) * 0.24, y, p.z - 0.08 + Math.cos(b) * 0.24, 0.022, C.coral, 5), s.bar(p.x + Math.sin(a) * 0.23, y, p.z - 0.08 + Math.cos(a) * 0.23, p.x + Math.sin(b) * 0.15, y - 0.26, p.z - 0.08 + Math.cos(b) * 0.15, 0.007, '#ffffff', 3); }
    } else if (p.kind === 'tv') { // old television on a cabinet, turned to the camera
      s.inside(pose(p.x, 0, p.z, Math.PI / 4), () => {
        s.box(0, 0, 0, 0.86, 0.42, 0.56, C.wood, 0.05).box(0, 0.42, 0, 0.84, 0.68, 0.5, C.berry, 0.09).box(-0.08, 0.49, 0.23, 0.6, 0.53, 0.06, C.ink, 0.05);
        s.pic(atlas.put('tv', 190, 160, (g, a, b) => {
          (g.fillStyle = '#274a4d'), g.fillRect(0, 0, a, b), hen(g, a * 0.5, b * 0.56, 100), (g.fillStyle = 'rgba(0,0,0,.22)');
          for (let y = 0; y < b; y += 6) g.fillRect(0, y, a, 2.5);
          write(g, 'CAM 3', 34, 16, 18, '#fff', { font: 'Fredoka, sans-serif', weight: 700 }), (g.fillStyle = '#ff4040'), g.beginPath(), g.arc(a - 18, 16, 7, 0, 7), g.fill();
        }), -0.08, 0.755, 0.265, 0.52, 0.44);
        for (const y of [0.92, 0.78]) s.inside(pose(0.32, y, 0.25, 0, HALF), () => s.cyl(0, 0, 0, 0.045, 0.045, 0.05, C.sun, 9, 0.01));
        s.bar(-0.05, 1.08, 0, -0.32, 1.42, 0, 0.012, C.chrome, 4).bar(0.05, 1.08, 0, 0.28, 1.45, 0, 0.012, C.chrome, 4);
      });
    }
  }
  if (L.theme === 'break') { // a bench, lockers and a water cooler make it a room
    s.inside(pose(L.w - 2.1, 0, L.d - 1.35, 0), () => { s.box(0, 0.38, 0, 1.6, 0.1, 0.42, C.wood, 0.04); for (const k of [-1, 1]) s.box(k * 0.62, 0, 0, 0.1, 0.4, 0.36, C.ink, 0.02); });
  }
  void blend, LOOK;
  return out;
}
