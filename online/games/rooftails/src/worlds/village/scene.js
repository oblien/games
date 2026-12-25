// Everything of the village that is not furniture. Draws exactly the solids of layout.js (field `art`), then the ground, the houses and the distance.
import { MeshBuilder } from '../../kit/mesh.js';
import { C, TAU, bloom, heart, horn, mix, rim, shade, taper, wheel, wisp } from './shapes.js';
import { arc, around, board, chimney, dryWall, face, fence, folk, masonry, planksV, roof, STONES, strut, WARM } from './building.js';
import { bracket, goat, house } from './houses.js';
import { boulder, flower, hedge, ivy, leafy, noise, pine, shrub, tuft, willow } from './nature.js';
import { banks, cliff, flagstones, fringe, ground, mountains, mountainside, stream, trodden } from './terrain.js';
import { CHIMNEYS } from './layout.js';

const lerp = (a, b, t) => a + (b - a) * t;
/** Round frame: a point on a circle */
const ring = (x, z, r, a) => [x + Math.sin(a) * r, z + Math.cos(a) * r];

// ---- stairs and bridges -------------------------------------------------------------------------------------------------
function steps(m, f) {
  const [x0, z0, x1, z1] = f.rect, alongX = f.axis === 'x', L = alongX ? x1 - x0 : z1 - z0, W = alongX ? z1 - z0 : x1 - x0, rise = f.y1 - f.y, n = Math.max(2, Math.round(Math.abs(rise) / 0.15)), run = L / n;
  for (let k = 0; k < n; k++) {
    const y = f.y + (rise * (k + 0.5)) / n, c = (k + 0.5) * run, x = alongX ? x0 + c : (x0 + x1) / 2, z = alongX ? (z0 + z1) / 2 : z0 + c, parts = Math.max(2, Math.round(W / 1.05)), up = rise > 0 ? 1 : -1;
    // Every slab: tread, worn edge, riser. Looks downhill, which is -z in its own frame
    m.use('stone').at(x, 0, z, alongX ? (up > 0 ? 90 : -90) : up > 0 ? 0 : 180, () => {
      for (let p = 0; p < parts; p++) {
        const a = (p / parts - 0.5) * W + 0.006, b = ((p + 1) / parts - 0.5) * W - 0.006, col = m.vary(k % 3 ? '#b3a48e' : '#a59a8a', 0.1), h = y + m.rand(-0.006, 0.006), F = -run / 2 - 0.06, B = run / 2 + 0.01, e = 0.026, r = Math.abs(rise) / n + 0.05;
        m.quad([a, h, B], [b, h, B], [b, h, F + e], [a, h, F + e], shade(col, 0.02), shade(col, 0.02), shade(col, 0.1), shade(col, 0.1));
        m.quad([a, h, F + e], [b, h, F + e], [b, h - e, F], [a, h - e, F], shade(col, 0.26)).quad([b, h - r, F], [a, h - r, F], [a, h - e, F], [b, h - e, F], shade(col, -0.4), shade(col, -0.4), shade(col, -0.08), shade(col, -0.08));
      }
    });
    if (m.random() < 0.6) { const s = m.random() < 0.5 ? -1 : 1, q = s * (W / 2 - 0.05); tuft(m, x + (alongX ? 0 : q), y - 0.02, z + (alongX ? q : 0), 0.13, null, 4); }
  }
}
function bridge(m, f, rails) {
  const [x0, z0, x1, z1] = f.rect, L = x1 - x0, zc = (z0 + z1) / 2, W = z1 - z0, Y = (x) => f.y + ((f.y1 - f.y) * (x - x0)) / L, a = (Math.atan2(f.y1 - f.y, L) * 180) / Math.PI, n = Math.round(L / 0.24);
  for (const s of [-1, 1]) m.use('plank').rod([x0 - 0.15, Y(x0) - 0.19, zc + s * W * 0.33], [x1 + 0.15, Y(x1) - 0.19, zc + s * W * 0.33], 0.12, C.bark, { sides: 7, end: C.cut });
  for (let k = 0; k < n; k++) { const x = x0 + ((k + 0.5) * L) / n; const c = m.vary('#a07850', 0.18); m.use('beam').at(x, Y(x) - 0.055, zc + m.rand(-0.03, 0.03), { roll: a + m.rand(-0.7, 0.7) }, () => taper(m, 0, 0, 0, L / n - 0.008, W + 0.05, 0.056, L / n - 0.026, W + 0.03, c, { top: m.vary('#b58d62', 0.12), bottom: shade(c, -0.3) })); }
  if (!rails) return;
  for (const z of [z0 + 0.06, z1 - 0.06]) {
    const p = 5, X = (k) => x0 + 0.38 + ((L - 0.76) * k) / (p - 1);
    for (let k = 0; k < p; k++) { m.use('post').rod([X(k), Y(X(k)) - 0.2, z], [X(k), Y(X(k)) + 0.82, z], 0.06, m.vary(C.oak, 0.1), { sides: 6, ends: false }); taper(m, X(k), Y(X(k)) + 0.82, z, 0.13, 0.13, 0.07, 0.03, 0.03, shade(C.oak, 0.12)); }
    for (const [h, r] of [[0.74, 0.042], [0.42, 0.03]]) m.use('plank').rod([X(0) - 0.12, Y(X(0)) + h, z], [X(p - 1) + 0.12, Y(X(p - 1)) + h, z], r, m.vary(C.honey, 0.08), { sides: 6, end: C.cut });
    for (let k = 1; k < p; k++) { const q = X(k - 1), b = X(k); m.use('post').rod([q, Y(q) + 0.06, z], [b, Y(b) + 0.42, z], 0.022, m.vary(C.oak, 0.12), { sides: 5, ends: false }); }
  }
  m.use('grass'); for (let k = 0; k < 6; k++) m.ball(m.rand(x0, x1), Y(lerp(x0, x1, 0.5)) - 0.12, zc + (k % 2 ? 1 : -1) * W * 0.5, 0.12, 0.05, 0.05, C.moss, { sides: 6, rings: 3, jitter: 0.3 });
}
/** Half of a trunk as a narrow way over the water */
function trunkBridge(m, f) {
  const [x0, z0, x1, z1] = f.rect, z = (z0 + z1) / 2, r = (z1 - z0) / 2 + 0.03, n = 8, P = (k, x, y) => { const a = Math.PI + (k / n) * Math.PI; return [x, y - 0.02 + Math.sin(a) * r * 0.95, z + Math.cos(a) * r]; }, a = [x0 - 0.3, f.y + 0.03], b = [x1 + 0.3, f.y1 + 0.0];
  m.use('plank'); for (let k = 0; k < n; k++) { const c = m.vary('#6f4e36', 0.16); m.quad(P(k, ...a), P(k + 1, ...a), P(k + 1, ...b), P(k, ...b), c); }
  m.quad([a[0], a[1], z + r], [b[0], b[1], z + r], [b[0], b[1], z - r], [a[0], a[1], z - r], '#c99a62', '#b98a55', '#c99a62', '#b98a55');
  for (const s of [-1, 1]) { const [x, y] = s < 0 ? a : b, p = Array.from({ length: n + 1 }, (_, k) => P(k, x, y)); m.disc(s < 0 ? p : p.reverse(), C.cut); }
  for (let k = 0; k < 5; k++) m.box(lerp(x0, x1, (k + 0.5) / 5), lerp(f.y, f.y1, (k + 0.5) / 5) + 0.008, z + m.rand(-0.1, 0.1), 0.5, 0.004, 0.012, '#7a5236', { roll: (Math.atan2(f.y1 - f.y, x1 - x0) * 180) / Math.PI, yaw: m.rand(-4, 4), bevel: 0 });
  m.use('grass'); for (let k = 0; k < 5; k++) m.ball(lerp(x0, x1, 0.15 + k * 0.18), lerp(f.y, f.y1, 0.15 + k * 0.18) - 0.05, z + (k % 2 ? r : -r) * 0.94, 0.13, 0.06, 0.05, C.moss, { sides: 6, rings: 3, jitter: 0.3 });
}

// ---- single things ---------------------------------------------------------------------------------------------------------
const ART = {
  hidden() {}, railing() {},
  terrace(m, s, { low }) {
    dryWall(m, s, { palette: s.y > 0.2 ? STONES : WARM, moss: 0.34, size: 0.34, skip: low });
    const alongX = s.w > s.d, L = alongX ? s.w : s.d;
    for (let d = 0.1; d < L; d += m.rand(0.35, 0.9)) { const e = d - L / 2, [x, z] = alongX ? [s.x + e, s.z + (low.includes('n') ? 1 : -1) * s.d * 0.3] : [s.x + (low.includes('e') ? -1 : 1) * s.w * 0.3, s.z + e]; if (m.random() < 0.6) tuft(m, x, s.y + s.h, z, m.rand(0.1, 0.2), null, 4); }
  },
  drystone(m, s) { dryWall(m, s, { palette: s.x < -8.5 || s.z < -7 ? STONES : WARM, plain: s.z > 13.6 ? 's' : s.x < -20.7 ? 'w' : '' }); },
  cheek(m, s) {
    const c = m.vary('#a99c88', 0.08);
    taper(m.use('stone'), s.x, s.y - 0.1, s.z, s.w + 0.03, s.d - 0.01, s.h, s.w - 0.01, s.d - 0.01, shade(c, -0.05), { bottom: shade(c, -0.35), under: false });
    taper(m, s.x, s.y + s.h - 0.1, s.z, s.w + 0.07, s.d + 0.03, 0.03, s.w + 0.07, s.d + 0.03, shade(c, -0.12), { under: false }); taper(m, s.x, s.y + s.h - 0.07, s.z, s.w + 0.07, s.d + 0.03, 0.07, s.w, s.d - 0.03, shade(c, 0.12), { under: false, top: shade(c, 0.14) });
    if (s.h > 0.7 && m.random() < 0.7) tuft(m, s.x, s.y + s.h, s.z, 0.12, null, 4);
  },
  fence(m, s) { fence(m, s, s.x > 8 ? '#94765a' : '#8d7a66', { pickets: s.y > 1.2, bars: 3 }); },
  hedge(m, s) { hedge(m, s.x, s.y, s.z, s.w, s.h, s.d); },
  apple(m, s) { leafy(m, s.x, s.y, s.z, s.size, { trunk: 0.17, fruit: s.x < -15 ? '#d8372c' : '#e8b43c', a: '#5d9340', b: '#a3bd4c' }); for (let k = 0; k < 7; k++) { const a = k * 2.4, r = 0.4 + (k % 3) * 0.28; m.use('clay').ball(s.x + Math.sin(a) * r, s.y + 0.045, s.z + Math.cos(a) * r, 0.055, 0.05, 0.055, s.x < -15 ? '#c8372c' : '#dba53a', { sides: 5, rings: 2, top: s.x < -15 ? '#e8705a' : '#f2cc6a' }); } },
  birch(m, s) { leafy(m, s.x, s.y, s.z, s.size, { trunk: 0.13, bark: '#ece4d4', a: '#94a83c', b: '#e0bd4a', h: 2.3, crown: 1.05, birch: true }); },
  pine(m, s) { pine(m, s.x, s.y, s.z, 5.6 * s.size, { trunk: 0.2 }); for (let k = 0; k < 6; k++) { const a = k * 2.4, r = 0.35 + (k % 3) * 0.25; m.use('clay').ball(s.x + Math.sin(a) * r, s.y + 0.03, s.z + Math.cos(a) * r, 0.045, 0.035, 0.06, '#7a5236', { sides: 5, rings: 2 }); } },
  willow(m, s) { willow(m, s.x, s.y, s.z, s.size); },
  linden(m, s) { leafy(m, s.x, s.y, s.z, s.size, { trunk: 0.31, a: '#6b9a3a', b: '#c6c452', h: 2.1, crown: 1.7, puffs: 10 }); },
  ring(m, s) {
    const h = s.h, w = s.w / 2; // stone bench around the tree with a wooden seat, flowers inside
    for (const [dx, dz, yaw] of [[0, -w, 0], [0, w, 180], [-w, 0, 90], [w, 0, -90]]) m.at(s.x + dx, s.y, s.z + dz, yaw, () => { m.at(0, 0, 0.02, 0, () => masonry(m, -w + 0.02, w - 0.02, -0.03, h - 0.06, { palette: WARM, size: 0.24, row: 0.15, moss: 0.3 })); for (let k = 0; k < 3; k++) m.use('plank').box(0, h - 0.06, 0.07 + k * 0.125, s.w - 0.12 - k * 0.24, 0.06, 0.115, m.vary(C.honey, 0.14), { bevel: 0.012 }); });
    m.use('dirt').quad([s.x - w + 0.36, s.y + h - 0.03, s.z + w - 0.36], [s.x + w - 0.36, s.y + h - 0.03, s.z + w - 0.36], [s.x + w - 0.36, s.y + h - 0.03, s.z - w + 0.36], [s.x - w + 0.36, s.y + h - 0.03, s.z - w + 0.36], '#6f7a3a');
    for (let k = 0; k < 22; k++) { const a = k * 2.4, r = 0.4 + (k % 4) * 0.07; if (k % 3) flower(m, s.x + Math.sin(a) * r, s.y + h - 0.03, s.z + Math.cos(a) * r, m.rand(0.1, 0.18), ['#e05a4a', '#f7efdc', '#a98be0'][k % 3]); else tuft(m, s.x + Math.sin(a) * r, s.y + h - 0.03, s.z + Math.cos(a) * r, 0.16, null, 4); }
  },
  rock(m, s) { boulder(m, s.x, s.y - 0.06, s.z, s.w * 1.06, s.h + 0.06, s.d * 1.06, '#97928c', 0.5); for (let k = 0; k < 7; k++) { const a = k * 0.9; tuft(m, s.x + Math.sin(a) * s.w * 0.55, s.y, s.z + Math.cos(a) * s.d * 0.55, 0.16, null, 4); } },
  cliff() {},
  well(m, s) {
    const r = s.w / 2, n = 14;
    m.at(s.x, 0, s.z, 0, () => {
      const seg = 2 * (r - 0.02) * Math.tan(Math.PI / n);
      m.use('stone').lathe(0, s.y - 0.05, 0, [[0, r - 0.03], [0.68, r - 0.03]], '#62594f', { sides: n, open: true, phase: 0.5 });
      for (let j = 0; j < 4; j++) for (let k = 0; k < n; k++) { const c = m.vary(WARM[(k * 3 + j * 5) % 6], 0.1); m.at(0, s.y + j * 0.155, 0, ((k + (j % 2) * 0.5) / n) * 360 + 180, () => board(m, -seg / 2 + 0.006, seg / 2 - 0.006, 0.004, 0.15, 0.036, j === 0 && k % 3 === 0 ? mix(c, C.moss, 0.5) : c, { z: -(r - 0.03) + 0.01, edge: 0.022, low: shade(c, -0.08), top: shade(c, 0.08) })); }
      for (let k = 0; k < n; k++) { const c = m.vary('#c4b498', 0.08); m.at(0, s.y + 0.62, 0, (k / n) * 360, () => taper(m, 0, 0, r - 0.11, seg * 0.97, 0.3, 0.1, seg * 0.9, 0.25, c, { top: shade(c, 0.12), bottom: shade(c, -0.25) })); }
      m.use('stone').lathe(0, s.y - 0.4, 0, [[0, r - 0.24], [1.1, r - 0.23]].reverse().map(([h, q]) => [h, q]), '#4a4640', { sides: n, open: true });
      m.use('water').disc(Array.from({ length: n }, (_, k) => { const [x, z] = ring(0, 0, r - 0.22, (k / n) * TAU); return [x, s.y + 0.28, z]; }), '#2f7f9a');
      // Frame, winch, roof
      for (const x of [-0.82, 0.82]) { m.use('post').box(x, 0, 0, 0.15, 2.28, 0.15, C.oak, { bevel: 0.02 }); for (const q of [-1, 1]) strutAt(m, [x, 1.72, 0], [x, 2.2, q * 0.46], 0.045, C.oak); }
      m.use('beam').rod([-0.98, 1.3, 0], [0.98, 1.3, 0], 0.075, C.honey, { sides: 8, end: C.cut }); m.use('straw').rod([-0.2, 1.3, 0], [0.2, 1.3, 0], 0.1, '#cfae74', { sides: 9 }).rod([0.02, 1.24, 0.09], [0.02, 1.02, 0.09], 0.013, '#cfae74', { sides: 5 });
      m.use('metal').line([[0.98, 1.3, 0], [1.1, 1.3, 0], [1.1, 1.08, 0.05], [1.22, 1.08, 0.05]], 0.017, C.iron, { sides: 5 });
      m.at(0.02, 0.74, 0.09, 0, () => { m.use('post').lathe(0, 0, 0, [[0, 0.1], [0.2, 0.13]], '#a5673a', { sides: 9, vary: 0.16, top: '#2f7f9a' }); m.use('metal').lathe(0, 0.04, 0, [[0, 0.112], [0.025, 0.115]], C.iron, { sides: 9, open: true }).lathe(0, 0.15, 0, [[0, 0.129], [0.025, 0.133]], C.iron, { sides: 9, open: true }).line(arc(0, 0.2, 0, 0.12, 0, 180, 7), 0.009, C.iron, { sides: 4 }); });
      m.at(0, 2.26, 0, 0, () => roof(m, 1.7, 1.15, { kind: 'shingle', palette: ['#b8402a', '#c4533a', '#a63a2c', '#cc6644'], over: 0.18, end: 0.16, pitch: 0.8, wood: C.dark, gable: (b, S, R, top) => { b.use('plank').tri([S, 0, 0], [-S, 0, 0], [0, top(0), 0], C.oak); heart(b.use('paint'), 0, R * 0.4, -0.012, 0.2, C.cream); } }));
    });
    for (let k = 0; k < 12; k++) { const [x, z] = ring(s.x, s.z, r + 0.05, k * 0.52); if (k % 3) tuft(m, x, 0, z, 0.13, null, 4); }
  },
  logs(m, s) {
    const L = s.w, D = s.d, front = 1; // both piles stand with their back to a wall in the north
    m.at(s.x, s.y, s.z, 0, () => {
      for (const x of [-1, 1]) m.use('post').box(x * (L / 2 - 0.05), 0, 0, 0.09, s.h - 0.02, D * 0.8, C.oak, { bevel: 0.014 });
      const r0 = 0.082; let row = 0;
      for (let y = r0 + 0.02; y < s.h - 0.2; y += r0 * 1.72, row++) { const n = Math.floor((L - 0.24) / (r0 * 2)); for (let k = 0; k < n - (row % 2); k++) { const x = -L / 2 + 0.14 + r0 + (k + (row % 2) * 0.5) * ((L - 0.28) / n), q = r0 * m.rand(0.86, 1.04), z = m.rand(-0.03, 0.03); const c = m.vary(k % 4 ? C.bark : '#d9cdb8', 0.14), e = m.vary(C.cut, 0.12); m.use('beam').at(x, y, 0, 0, () => { for (const [side, yaw] of [[1, 0], [-1, 180]]) if (side === front) m.at(0, 0, 0, yaw, () => { m.use('beam').rod([0, 0, D / 2 - 0.3 + z], [0, 0, D / 2 - 0.03 + z], q, c, { sides: 6, end: e }); }); }); } }
      m.use('plain').box(0, 0, 0, L - 0.12, s.h - 0.16, D * 0.42, '#3a2a20', { bevel: 0 });
      for (let k = 0; k < 7; k++) m.use('beam').box((k - 3) * (L / 7), s.h - 0.13, 0, L / 7 - 0.012, 0.045, D + 0.16, m.vary('#8a6a4c', 0.16), { pitch: 6, bevel: 0 });
      for (let k = 0; k < 4; k++) m.use('grass').ball((k - 1.4) * L * 0.24, s.h - 0.07, D * 0.2, 0.14, 0.035, 0.1, C.moss, { sides: 6, rings: 3, jitter: 0.3 });
    });
  },
  haystack(m, s) {
    const r = s.w / 2, n = 16, prof = [[0, 0.86], [0.12, 1], [0.34, 1.04], [0.62, 0.88], [0.82, 0.55], [0.95, 0.2], [1, 0.04]];
    m.at(s.x, s.y, s.z, 0, () => {
      m.use('straw');
      const P = (j, k) => { const [t, q] = prof[j], a = (k / n) * TAU, w = 1 + (noise(k * 0.9, j * 1.4, 101) - 0.5) * 0.12; return [Math.sin(a) * r * q * w, t * s.h, Math.cos(a) * r * q * w]; };
      for (let j = 1; j < prof.length; j++) for (let k = 0; k < n; k++) { const c = m.vary(mix('#b88a34', '#ecca72', j / prof.length + 0.12), 0.1); m.quad(P(j - 1, k), P(j - 1, (k + 1) % n), P(j, (k + 1) % n), P(j, k), shade(c, -0.12), shade(c, -0.12), c, c); }
      for (let k = 0; k < 150; k++) { const a = m.rand(0, TAU), j = m.random() * 4.6, i = Math.floor(j), f = j - i, q = r * lerp(prof[i][1], prof[i + 1][1], f), y = s.h * lerp(prof[i][0], prof[i + 1][0], f); wisp(m, [Math.sin(a) * q * 0.97, y + 0.05, Math.cos(a) * q * 0.97], [Math.sin(a + m.rand(-0.15, 0.15)) * (q + 0.08), y - m.rand(0.12, 0.36), Math.cos(a + m.rand(-0.15, 0.15)) * (q + 0.08)], 0.02, k % 3 ? '#e8c468' : k % 2 ? '#c99a3c' : '#f4dc94'); }
      m.use('post').rod([0, s.h - 0.1, 0], [0.03, s.h + 0.5, 0], 0.035, C.oak, { sides: 6, end: C.cut });
      m.use('straw').line(Array.from({ length: 17 }, (_, k) => { const a = (k / 16) * TAU; return [Math.sin(a) * r * 0.92, s.h * 0.6 + Math.sin(a * 2) * 0.03, Math.cos(a) * r * 0.92]; }), 0.018, '#8a5a34', { sides: 4 });
    });
  },
  tower(m, s) {
    const w = s.w, low = 6.1, y0 = s.y;
    m.at(s.x, y0, s.z, 0, () => {
      for (const [yaw, dx, dz] of [[0, 0, -w / 2], [180, 0, w / 2], [90, -w / 2, 0], [-90, w / 2, 0]]) m.at(dx, 0, dz, yaw, () => {
        const front = yaw === 180, hole = front ? [{ a: -0.55, b: 0.55, y0: 0, y1: 1.9 }] : [];
        around(w, -0.1, 2.6, hole, (a, b, c, d) => masonry(m, a, b, c, d, { palette: WARM, size: 0.34, row: 0.24, deep: 0.03, moss: 0.22 }));
        around(w, 2.6, low, [], (a, b, c, d) => masonry(m, a, b, c, d, { palette: WARM, size: 0.42, row: 0.3, deep: 0 }));
        board(m.use('stone'), -w / 2 - 0.07, w / 2 + 0.07, 2.55, 2.69, 0.08, '#cbb896', { edge: 0.025 }); board(m, -w / 2 - 0.12, w / 2 + 0.12, low - 0.1, low + 0.1, 0.15, '#cbb896', { edge: 0.03 });
        for (const e of [-1, 1]) for (let k = 0; k < 9; k++) { const x = e * (w / 2 - (k % 2 ? 0.15 : 0.22)), q = k % 2 ? 0.16 : 0.23; board(m, x - q, x + q, 0.02 + k * 0.68, 0.34 + k * 0.68, 0.048, m.vary('#cbb896', 0.06), { edge: 0.02 }); }
        if (front) {
          m.use('post').box(0, 0, 0.06, 1.1, 1.9, 0.06, '#5a3f2e', { bevel: 0 }); for (let k = 0; k < 5; k++) board(m, (k - 2) * 0.216 - 0.1, (k - 2) * 0.216 + 0.1, 0.03, 1.87, 0.03, m.vary('#8f3a2c', 0.1), { z: 0.012, edge: 0.01 });
          m.use('metal'); for (const y of [0.35, 1.4]) m.box(-0.06, y, -0.03, 0.92, 0.07, 0.016, C.iron, { bevel: 0.004 }); m.line(arc(0.36, 0.95, -0.04, 0.06, 0, 360, 9), 0.011, C.brass, { sides: 5 });
          for (let k = 0; k < 9; k++) { const a = Math.PI * (k / 8); m.use('stone').at(Math.cos(a) * 0.7, 1.72 + Math.sin(a) * 0.42, 0, { roll: (a * 180) / Math.PI - 90 }, () => board(m, -0.1, 0.1, 0, 0.22, 0.09, m.vary('#cbb896', 0.08), { edge: 0.02 })); }
          m.use('stone').box(0, -0.06, -0.2, 1.5, 0.1, 0.42, '#b8aa92', { bevel: 0.02 });
        } else { m.use('stone').box(0, 3.4, -0.02, 0.5, 1.0, 0.07, '#cbb896', { bevel: 0.02 }); m.use('plain'); face(m, -0.15, 0.15, 3.5, 4.3, -0.062, '#2a2a34', '#3a3a48'); }
        if (yaw === 180 || yaw === 90) { // clock
          m.use('paint').at(0, 4.4, -0.03, { pitch: -90 }, () => m.lathe(0, 0, 0, [[0, 0.8, '#8a5a34'], [0.09, 0.78, '#c98f3c'], [0.09, 0.66], [0.05, 0.64]], '#c98f3c', { sides: 20, top: '#fbf0d4' }));
          for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; m.use('plain').at(Math.sin(a) * 0.53, 4.4 + Math.cos(a) * 0.53, -0.09, { roll: (-a * 180) / Math.PI }, () => { const w = k % 3 ? 0.015 : 0.028; face(m, -w, w, -0.06, 0.06, 0, '#3a2a22'); }); }
          m.at(0, 4.4, -0.095, { roll: 52 }, () => m.box(0, -0.06, 0, 0.055, 0.44, 0.012, '#3a2a22', { bevel: 0 })).at(0, 4.4, -0.105, { roll: -65 }, () => m.box(0, -0.08, 0, 0.04, 0.62, 0.012, '#8f3a2c', { bevel: 0 }));
        }
      });
      // Belfry: open arches with the big bell inside, spire on top
      for (const x of [-1, 1]) for (const z of [-1, 1]) m.use('post').box(x * 1.24, low + 0.1, z * 1.24, 0.34, 2.3, 0.34, C.oak, { bevel: 0.03 });
      for (const [yaw, dx, dz] of [[0, 0, -1.4], [180, 0, 1.4], [90, -1.4, 0], [-90, 1.4, 0]]) m.at(dx, low, dz, yaw, () => { m.use('plank').box(0, 0.1, 0.06, 2.4, 0.12, 0.12, C.oak, { bevel: 0 }).box(0, 0.68, 0.06, 2.4, 0.1, 0.1, C.oak, { bevel: 0 }).box(0, 2.18, 0.05, 2.8, 0.24, 0.16, shade(C.oak, -0.1), { bevel: 0.02 }); for (let k = 0; k < 8; k++) m.use('post').box((k - 3.5) * 0.29, 0.2, 0.06, 0.1, 0.5, 0.05, m.vary(C.honey, 0.1), { bevel: 0 }); for (const e of [-1, 1]) strut(m, [e * 1.08, 1.5], [e * 0.5, 2.2], 0.14, C.oak, 0.05, 0.1); });
      m.use('beam').box(0, low + 2.06, 0, 0.2, 0.2, 2.6, C.dark, { bevel: 0.03 });
      m.use('plank').quad([-1.4, low + 0.12, 1.4], [1.4, low + 0.12, 1.4], [1.4, low + 0.12, -1.4], [-1.4, low + 0.12, -1.4], '#8a6a4c').quad([-1.5, low + 2.4, -1.5], [1.5, low + 2.4, -1.5], [1.5, low + 2.4, 1.5], [-1.5, low + 2.4, 1.5], '#5a4030');
      spire(m, low + 2.36, 1.98, 4.3);
    });
    for (let k = 0; k < 4; k++) m.at(s.x + (k - 1.5) * 0.9, y0, s.z + w / 2, 180, () => k !== 1 && k !== 2 && ivy(m, 0, 0, 0, 0.8, 3.4, 30));
  },
  millstone(m, s) {
    m.at(s.x, s.y, s.z, 0, () => {
      const r = s.w / 2; m.use('post').lathe(0, 0, 0, [[0, r * 0.98], [0.2, r], [0.24, r * 0.94]], '#8a6240', { sides: 16, vary: 0.14, flat: true });
      m.use('metal').lathe(0, 0.07, 0, [[0, r * 1.012], [0.06, r * 1.016]], C.iron, { sides: 16, open: true });
      m.use('stone').lathe(0, 0.24, 0, [[0, r * 0.88], [0.03, r * 0.92], [0.14, r * 0.92], [0.17, r * 0.88]], '#b0a898', { sides: 16, vary: 0.06 }).lathe(0, 0.42, 0, [[0, r * 0.84, '#efe4cc'], [0.02, r * 0.88], [0.17, r * 0.88], [0.2, r * 0.84, '#cfc6b4']], '#bdb4a2', { sides: 16, vary: 0.06, top: '#c9c0ae' });
      for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; m.use('plain').at(0, 0.621, 0, (a * 180) / Math.PI, () => m.box(0.02, 0, r * 0.52, 0.018, 0.003, r * 0.56, '#8f8778', { bevel: 0, yaw: 12 })); }
      m.use('plain').disc(Array.from({ length: 10 }, (_, k) => { const [x, z] = ring(0, 0, 0.13, (k / 10) * TAU); return [x, 0.6235, z]; }), '#4a4238');
      m.use('plaster').ball(0, 0.27, r * 0.95, 0.2, 0.05, 0.08, '#f5ecd8', { sides: 7, rings: 3 });
    });
  },
  'village gate'(m, s) {
    m.at(s.x, s.y, s.z, 0, () => {
      for (const x of [-1, 1]) {
        for (const [yaw, dx, dz, w] of [[0, 0, -0.24, 0.62], [180, 0, 0.24, 0.62], [90, -0.31, 0, 0.48], [-90, 0.31, 0, 0.48]]) m.at(x * 1.9 + dx, 0, dz, yaw, () => masonry(m, -w / 2, w / 2, -0.4, 2.3, { palette: WARM, size: 0.27, row: 0.2, moss: 0.2 }));
        m.use('stone').box(x * 1.9, 2.3, 0, 0.78, 0.12, 0.64, '#cbb896', { bevel: 0.025 });
      }
      m.use('plank').box(0, 2.42, 0, 4.7, 0.2, 0.26, C.dark, { bevel: 0.03 });
      for (const x of [-1, 1]) m.at(x * 0.79, 0.04, 0, 0, () => { // two wings with crosses and hearts
        for (let k = 0; k < 7; k++) { const h = 1.86 + Math.sin(((x > 0 ? 6 - k : k) / 6) * 1.5) * 0.28, c = m.vary('#a5673a', 0.12); for (const yaw of [0, 180]) m.use('post').at((k - 3) * 0.222, 0, 0, yaw, () => board(m, -0.108, 0.108, 0, h, 0.03, c, { edge: 0.014 })); }
        for (const z of [-1, 1]) { for (const y of [0.24, 1.48]) m.use('plank').box(0, y, z * 0.05, 1.52, 0.14, 0.05, '#7a4a2c', { bevel: 0.012 }); m.at(0, 0, z * 0.045, z > 0 ? 180 : 0, () => { strut(m, [-0.68, 0.36], [0.68, 1.5], 0.11, '#7a4a2c', 0, 0.035); heart(m.use('paint'), 0, 1.68, 0.0085, 0.22, C.cream); }); }
      });
      m.at(0, 2.62, 0, 0, () => roof(m, 4.5, 0.62, { kind: 'shingle', palette: ['#b8402a', '#c4533a', '#a63a2c', '#cc6644'], over: 0.3, end: 0.14, pitch: 0.72, wood: C.dark, gable: (b, S, R, top) => b.use('plank').tri([S, 0, 0], [-S, 0, 0], [0, top(0), 0], C.oak) }));
      for (const z of [-1, 1]) m.at(0, 2.3, z * 0.15, z > 0 ? 180 : 0, () => { m.use('plank').box(0, -0.12, 0.0, 1.7, 0.36, 0.05, '#c98f4c', { bevel: 0.014 }); goatSign(m); });
    });
  },
};
const goatSign = (m) => { m.at(-0.58, 0.06, -0.03, { scale: 0.32 }, () => goat(m)); m.at(0.58, 0.06, -0.03, { scale: 0.32 }, () => goat(m)); m.use('paint'); bloom(m, 0, 0.06, -0.028, 0.11, C.red, C.ochre, 6); for (const s of [-1, 1]) folk(m, s * 0.24, -0.05, -0.027, 0.2, '#2f6a94', C.cream, '#4f7f3a'); };
function strutAt(m, a, b, r, color) { m.use('beam').rod(a, b, r, color, { sides: 5 }); }
/** Eight-sided spire with slates and a ball on top */
function spire(m, y, r, h) {
  const rows = 15, palette = ['#5b5f78', '#6a6f86', '#4f5570', '#74788c'], R = (t) => r * (1 - t) ** 1.18 + 0.05 * (1 - t);
  const corner = (k, t) => { const a = (k / 8) * TAU + TAU / 16, q = R(t); return [Math.sin(a) * q, y + h * t, Math.cos(a) * q]; };
  for (let j = 0; j < rows; j++) for (let k = 0; k < 8; k++) {
    const t0 = j / rows, t1 = (j + 1) / rows, [a, b, c, d] = [corner(k, t0), corner(k + 1, t0), corner(k + 1, t1), corner(k, t1)], n = Math.max(1, Math.round((5 - j * 0.32) * 0.8));
    for (let i = 0; i < n; i++) { const L = (p, q, t) => p.map((v, e) => v + (q[e] - v) * t), u = i / n, v = (i + 1) / n - 0.012, out = (p) => [p[0] * 1.025, p[1] - 0.015, p[2] * 1.025], col = m.vary(palette[Math.floor(m.random() * 4)], 0.1); m.use('stone').quad(out(L(a, b, u)), out(L(a, b, v)), L(d, c, v), L(d, c, u), shade(col, 0.1), shade(col, 0.1), shade(col, -0.12), shade(col, -0.12)); }
    if (j === 0) m.use('plank').tri(b, a, [0, y + 0.02, 0], '#4a3a30');
  }
  m.use('metal').rod([0, y + h - 0.1, 0], [0, y + h + 0.95, 0], 0.03, C.iron, { r1: 0.015, sides: 6 }).ball(0, y + h + 0.12, 0, 0.13, 0.13, 0.13, C.brass, { sides: 9, rings: 6, top: '#ffe08a' });
}

// ---- the whole scene -----------------------------------------------------------------------------------------------------
/** @param {import('../../core/types.js').Layout} layout */
export function scene(layout) {
  const zones = layout.zones.map((z, i) => ({ name: z.id, zone: i, m: new MeshBuilder({ seed: 11 + i }) })), land = new MeshBuilder({ seed: 3 }), far = new MeshBuilder({ seed: 4 });
  const zoneAt = (x, z) => layout.zones.findIndex((q) => x >= q.rect[0] && x <= q.rect[2] && z >= q.rect[1] && z <= q.rect[3]), at = (x, z) => zones[Math.max(0, zoneAt(x, z))].m, level = (x, z) => layout.zones[zoneAt(x, z)]?.y ?? 9;
  // Land that is always there
  ground(land, layout);
  stream(land, layout);
  mountainside(land);
  mountains(far);
  cliff(land, [-20.9, -5.9], [-20.9, -21.3], 0.3, -1, 0);
  cliff(land, [-20.9, -20.9], [-9.3, -20.9], 0.3, 0, -1); cliff(land, [-7.35, -20.9], [8.7, -20.9], 1.6, 0, -1); cliff(land, [8.4, -20.9], [20.9, -20.9], 1.8, 0, -1);
  cliff(land, [20.9, -20.9], [20.9, -5.9], 1.8, 1, 0);
  for (const [x, z, y, w, h, d] of [[-21.5, -5.4, -0.6, 1.6, 3.4, 1.8], [-22.4, -4, -1.4, 2, 2.6, 2], [21.6, -5.6, -0.4, 1.4, 3.6, 1.7], [22.5, -4, -1.4, 2, 2.8, 2.2], [-9.1, -21.5, -0.4, 0.9, 4.8, 1], [-7.2, -21.5, -0.4, 0.9, 5.6, 1]]) boulder(land, x, y, z, w, h, d, '#938e88', 0.45);
  for (const f of layout.floors) if (f.y1 !== undefined) { if (f.surface !== 'wood') steps(land, f); else if (f.rect[3] - f.rect[1] < 0.8) trunkBridge(land, f); else bridge(land, f, true); }
  const way = trodden(layout), stone = (x, z) => { const v = way(x, z); return v > 0.42 ? 0.93 : v > 0.2 ? 0.3 : 0; };
  flagstones(land, [-6.5, -7.2, 7.3, 13.6], 0, 0.6, (x, z) => (layout.rooms.some((r) => Math.abs(x - r.x) < r.w / 2 + 0.2 && Math.abs(z - r.z) < r.d / 2 + 0.2) ? 0 : stone(x, z)));
  for (const [zone, share] of [[1, 0.14], [2, 0.16], [3, 0.36], [4, 0.24], [5, 0.3]]) { const q = layout.zones[zone], r = q.rect; flagstones(land, [Math.max(r[0], zone === 3 ? -6.3 : r[0] + 0.3), r[1] + 0.4, Math.min(r[2] - 0.3, zone === 1 || zone === 4 ? -10.3 : 20.6), r[3] - 0.6], q.y, 0.62, (x, z) => (layout.rooms.some((o) => Math.abs(x - o.x) < o.w / 2 + 0.2 && Math.abs(z - o.z) < o.d / 2 + 0.2) || way(x, z) < 0.55 ? 0 : share), zone === 1 ? ['#c0a888', '#b39a80', '#cbb696'] : undefined); }
  // Solids of the layout
  const always = new Set(['terrace', 'cheek', 'cliff']);
  for (const s of layout.solids) {
    const draw = ART[s.art];
    if (!draw) continue; // fires are drawn by their houses
    const m = always.has(s.art) || Math.abs(s.x) > 20.7 || s.z > 13.6 ? land : at(s.x, s.z), low = s.w > s.d ? (level(s.x, s.z - 0.6) > level(s.x, s.z + 0.6) ? 'n' : 's') : level(s.x - 0.6, s.z) > level(s.x + 0.6, s.z) ? 'w' : 'e';
    draw(m, s, { low });
  }
  for (const r of layout.rooms) house(zones[r.zone].m, r);
  dress(zones.map((z) => z.m), land, layout);
  return [
    { name: 'land', zone: -1, mesh: land.build(), cast: true },
    ...zones.map((z) => ({ name: z.name, zone: z.zone, mesh: z.m.build(), cast: true })),
    { name: 'mountains', zone: -1, mesh: far.build(), cast: false, far: true },
  ];
}

/** Striped awning above a market stall. Hangs on two posts at the back, higher than any cat can walk into */
function awning(m, x, y, z, yaw, a, b) {
  m.at(x, y, z, yaw, () => {
    const w = 3.7, n = 12, top = (u, v) => [(u - 0.5) * w, 2.62 - v * 0.42 - Math.sin(u * Math.PI) * 0.05 - Math.sin(v * Math.PI) * 0.05, 0.62 - v * 1.5];
    for (const s of [-1, 1]) { m.use('post').box(s * 1.78, 0, 0.6, 0.09, 2.7, 0.09, C.oak, { bevel: 0.014 }); m.use('beam').rod([s * 1.78, 2.0, 0.6], [s * 1.78, 2.22, -0.85], 0.03, C.honey, { sides: 6, end: C.cut }); }
    m.use('plank').rod([-1.9, 2.62, 0.62], [1.9, 2.62, 0.62], 0.035, C.honey, { sides: 6, end: C.cut }).rod([-1.9, 2.2, -0.88], [1.9, 2.2, -0.88], 0.03, C.honey, { sides: 6, end: C.cut });
    for (let k = 0; k < n; k++) {
      const c = k % 2 ? a : b, u0 = k / n, u1 = (k + 1) / n, um = (u0 + u1) / 2;
      m.use('cloth'); for (let j = 0; j < 3; j++) { const v0 = j / 3, v1 = (j + 1) / 3; m.quad(top(u1, v1), top(u0, v1), top(u0, v0), top(u1, v0), c).quad(top(u0, v1), top(u1, v1), top(u1, v0), top(u0, v0), shade(c, -0.22)); }
      const p = top(u0, 1), q = top(u1, 1), t = top(um, 1), d = 0.2; // scallops
      m.quad([q[0], q[1] - d * 0.6, q[2] - 0.01], [p[0], p[1] - d * 0.6, p[2] - 0.01], p, q, c).tri([q[0], q[1] - d * 0.6, q[2] - 0.01], [t[0], t[1] - d, t[2] - 0.012], [p[0], p[1] - d * 0.6, p[2] - 0.01], c);
      m.quad([p[0], p[1] - d * 0.6, p[2]], [q[0], q[1] - d * 0.6, q[2]], q, p, shade(c, -0.25)).tri([p[0], p[1] - d * 0.6, p[2]], [t[0], t[1] - d, t[2]], [q[0], q[1] - d * 0.6, q[2]], shade(c, -0.25));
    }
  });
}
/** What makes it a place: awnings, washing lines, plants at the walls, lantern arms, pennants between the houses */
function dress(Z, land, layout) {
  for (const p of layout.places) if (p.v === 'stall') { const i = layout.zones.findIndex((q) => p.x >= q.rect[0] && p.x <= q.rect[2] && p.z >= q.rect[1] && p.z <= q.rect[3]); awning(Z[i], p.x, layout.zones[i].y, p.z, p.yaw, ...[['#c8432f', '#f7ecd4'], ['#2f7f7a', '#f7ecd4'], ['#d9922f', '#f7ecd4'], ['#35719a', '#f7ecd4']][Math.abs(Math.round(p.x * 3)) % 4]); }
  // Arms for the lanterns that hang outside
  const arms = [[0, [2.75, 1.84, 8.34], [2.75, 8.47]], [1, [-15.25, 2.94, 7.74], [-15.25, 7.87]], [2, [14.06, 2.34, 9.4], [14.38, 9.4]], [3, [-1.3, 3.44, -15.34], [-1.3, -15.48]], [4, [-12.85, 2.14, -9.74], [-12.85, -9.88]], [5, [14.34, 3.64, -15.6], [14.47, -15.6]]];
  for (const [i, [x, y, z], w] of arms) bracket(Z[i], x, y, z, w);
  for (const c of CHIMNEYS) { const r = layout.rooms.find((q) => q.zone === c.zone); chimney(Z[c.zone], c.x, c.z, r.y + (r.h ?? 2.9) + 0.1, c.y, 0.66, 0.54, c.zone ? STONES : WARM); }
  // Bell posts: an arm out of the rim, a bell on it, a rope with a tassel
  for (const [k, [px, pz], yb] of [[1, [-21, -0.3], 1.1], [2, [20.92, -1.2], 0.5]]) {
    const b = layout.bells[k], m = Z[b.zone], y = yb;
    m.use('post').box(px, y - 0.3, pz, 0.2, 3.2, 0.2, C.oak, { bevel: 0.03 }); m.use('plank').box((px + b.x) / 2 + Math.sign(b.x - px) * 0.12, y + 2.66, pz, Math.abs(b.x - px) + 0.62, 0.16, 0.16, C.oak, { bevel: 0.025 }); m.use('beam').rod([px, y + 2.0, pz], [lerp(px, b.x, 0.62), y + 2.68, pz], 0.06, C.honey, { sides: 6 });
    m.at((px + b.x) / 2, y + 2.86, pz, 0, () => roof(m, Math.abs(b.x - px) + 0.7, 0.5, { kind: 'shingle', palette: ['#8a6a4c', '#9a7a58', '#7a5c42'], over: 0.16, end: 0.06, pitch: 0.7, wood: C.dark, gable: (q, S, R, t) => q.use('plank').tri([S, 0, 0], [-S, 0, 0], [0, t(0), 0], C.oak) }));
  }
  { const b = layout.bells[0], m = Z[3], z = -16.9; m.use('beam').box(b.x, b.y + 2.62, (z + b.z) / 2 + 0.1, 0.17, 0.17, 1.0, C.dark, { bevel: 0.025 }); m.rod([b.x, b.y + 2.02, z + 0.02], [b.x, b.y + 2.64, b.z - 0.1], 0.05, C.oak, { sides: 6 }); }
  // Plants along walls, fences and rocks
  const line = (i, a, b, c, d, y, each) => fringe(Z[i], a, b, c, d, y, each);
  line(0, -7.2, -7.2, -1.8, -7.2, 0, 0.26); line(0, 1.8, -7.2, 4.8, -7.2, 0, 0.28); line(0, 7.2, -7, 7.2, -3, 0, 0.28); line(0, 7.2, 0.2, 7.2, 5.3, 0, 0.3); line(0, 7.22, 8.2, 7.22, 13.6, 0, 0.3); line(0, -6.55, 2.7, -6.55, 9.2, 0, 0.3); line(0, 0.55, 8.6, 0.55, 13.6, 0, 0.34); line(0, 1, 8.36, 7, 8.36, 0, 0.42);
  line(1, -20.7, -6, -20.7, 7.6, 1.1, 0.26); line(1, -20.4, 7.76, -17, 7.76, 1.1, 0.4); line(1, -14.6, 8, -14.6, 13.2, 1.1, 0.34); line(1, -14.6, 13.6, -10, 13.6, 1.1, 0.24); line(1, -13.4, -6.1, -10, -6.1, 1.1, 0.3);
  line(2, 8, 13.6, 14, 13.6, 0.5, 0.26); line(2, 8.1, 0.2, 8.1, 5.4, 0.5, 0.3); line(2, 14.25, 6.3, 14.25, 12.9, 0.5, 0.34); line(2, 15.4, -2.4, 18.2, -2.4, 0.5, 0.3); line(2, 15.55, 0.9, 15.55, 3.2, 0.5, 0.3); line(2, 20.7, -6, 20.7, 5.8, 0.5, 0.28); line(2, 8.2, -6.1, 12.4, -6.1, 0.5, 0.28); line(2, 15.3, -6.1, 18.4, -6.1, 0.5, 0.28);
  line(3, -7, -7.3, -1.8, -7.3, 1.6, 9); line(3, -6.4, -20.7, 2, -20.7, 1.6, 0.26); line(3, 1.5, -16.8, 4.7, -16.8, 1.6, 0.34); line(3, -6.2, -15.36, -2.8, -15.36, 1.6, 0.4); line(3, -6.45, -15.6, -6.45, -20.2, 1.6, 0.3); line(3, 8.2, -17.4, 8.2, -14.2, 1.6, 0.28); line(3, 8.2, -10.8, 8.2, -8, 1.6, 0.28);
  line(4, -20.7, -20.6, -20.7, -6.8, 0.3, 0.28); line(4, -20.6, -20.7, -10.6, -20.7, 0.3, 0.26); line(4, -15.65, -15, -15.65, -10, 0.3, 0.34); line(4, -15.4, -15.25, -9.9, -15.25, 0.3, 0.36); line(4, -13.4, -6.8, -10.2, -6.8, 0.3, 0.28);
  line(5, 9, -20.7, 20.6, -20.7, 1.8, 0.26); line(5, 20.7, -20.6, 20.7, -6.8, 1.8, 0.28); line(5, 9, -17.4, 9, -14.2, 1.8, 0.28); line(5, 9, -10.8, 9, -7, 1.8, 0.28); line(5, 14.35, -15.3, 14.35, -20, 1.8, 0.34);
  banks(Z[1], -6.2, 0.0, true, 1.1); banks(Z[1], 2.6, 9.5, true, 1.1); banks(Z[1], 11.7, 13.8, true, 1.1); banks(Z[0], -7.3, 0, false, 0); banks(Z[0], 2.6, 9.5, false, 0); banks(Z[0], 11.7, 13.8, false, 0);
  banks(Z[4], -20.6, -19, true, 0.3); banks(Z[4], -16.6, -14.3, true, 0.3); banks(Z[3], -20.6, -19, false, 1.6); banks(Z[3], -16.6, -9.9, false, 1.6);
  for (const [i, x, z, r, c, f] of [[0, 6.9, -6.8, 0.5, '#5d8f3e', '#e0738a'], [0, -1.6, -7.0, 0.36, '#6f9a42', '#f7efdc'], [1, -20.3, 7.3, 0.42, '#5d8f3e', '#a98be0'], [1, -14.2, 13.3, 0.5, '#5d8f3e', '#e05a4a'], [2, 20.3, -5.7, 0.55, '#7a9a40', '#f2c53d'], [2, 8.5, 13.2, 0.5, '#6f9a42', null], [3, -6.1, -20.4, 0.5, '#4d8350', '#a98be0'], [3, 1.2, -20.4, 0.45, '#4d8350', null], [4, -20.4, -7.3, 0.4, '#4c7a3c', '#f2c53d'], [4, -9.95, -15.6, 0.4, '#4c7a3c', '#f7efdc'], [5, 20.3, -20.2, 0.6, '#558b4e', '#6f8fe0'], [5, 9.3, -13.9, 0.36, '#558b4e', '#f7efdc'], [5, 14.1, -20.3, 0.5, '#558b4e', null]]) shrub(Z[i], x, layout.zones[i].y, z, r, c, f);
  // Pennants from the tavern to the linden and the terrace wall
  pennants(Z[0], [0.7, 3.3, 8.4], [-3.2, 3.6, 6.6], 9); pennants(Z[0], [0.8, 3.25, 8.3], [6.2, 3.2, 0.2], 0); pennants(Z[3], [1.6, 5.2, -16.9], [-1.1, 4.6, -15.6], 6);
  // Washing in the orchard, from tree to tree
  washing(Z[1], [-18.6, 3.2, -3.3], [-15.5, 3.25, -2.3]);
  // Trellis with grapes on the south side of the kitchen porch, apple ladder on a trunk
  { const m = Z[1], [x, z, y] = [-15.4, -2.2, 1.1]; m.at(x + 0.1, y, z + 0.24, { yaw: 12, pitch: -7 }, () => { for (const s of [-1, 1]) m.use('post').box(s * 0.17, 0, 0, 0.045, 2.5, 0.04, '#c49a62', { bevel: 0.008 }); for (let k = 0; k < 7; k++) m.use('plank').rod([-0.17, 0.28 + k * 0.33, 0], [0.17, 0.28 + k * 0.33, 0], 0.018, '#a5774a', { sides: 5 }); }); }
}
function pennants(m, a, b, n) {
  if (!n) return;
  const P = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * 0.45, lerp(a[2], b[2], t)];
  m.use('straw').line(Array.from({ length: 9 }, (_, k) => P(k / 8)), 0.01, '#d9c08a', { sides: 3 });
  for (let k = 0; k < n; k++) { const p = P((k + 0.25) / n), q = P((k + 0.75) / n), c = ['#c8432f', '#e8b43c', '#2f7f7a', '#f3e4c0', '#35719a'][k % 5], t = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.34, (p[2] + q[2]) / 2]; m.use('cloth').tri(p, t, q, c).tri(q, t, p, shade(c, -0.12)); }
}
function washing(m, a, b) {
  const P = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * 0.3, lerp(a[2], b[2], t)];
  m.use('straw').line(Array.from({ length: 9 }, (_, k) => P(k / 8)), 0.01, '#d9c08a', { sides: 3 });
  for (const [t, w, h, c, s] of [[0.24, 0.16, 0.62, '#f7efdc', '#c8432f'], [0.46, 0.2, 0.5, '#8fc0cc', '#f7efdc'], [0.7, 0.13, 0.66, '#c8432f', '#f7efdc']]) { const p = P(t - w / 2), q = P(t + w / 2); m.use('cloth').sheet(5, 4, (u, v) => [lerp(p[0], q[0], u) + Math.sin(u * 9 + v * 3) * 0.03 * v, lerp(p[1], q[1], u) - v * h, lerp(p[2], q[2], u) + Math.sin(u * 7 + v * 4) * 0.07 * v], (u, v) => (v > 0.72 && v < 0.9 ? s : c)); }
}

// ---- fixtures, gates, moving parts --------------------------------------------------------------------------------------------
export const fixtures = {
  /** Bar and workbench: panelled front with folk painting, thick worn top. Front to -z */
  counter(m, w, h, d) {
    const n = Math.max(2, Math.round(w / 0.72)), s = w / n;
    m.use('plank').box(0, 0, 0.02, w - 0.05, h - 0.06, d - 0.08, '#7a4a2e', { bevel: 0.012 });
    for (let k = 0; k < n; k++) { const x = (k + 0.5) * s - w / 2; m.use('paint').box(x, 0.12, -d / 2 + 0.035, s - 0.1, h - 0.28, 0.03, k % 2 ? '#2f7468' : '#8f3a2c', { bevel: 0.01 }); folk(m, x, 0.18, -d / 2 + 0.018, Math.min(0.42, h - 0.4), k % 2 ? '#f0b84a' : '#f3dba0', k % 2 ? C.red : C.ochre, k % 2 ? '#a9c46a' : '#7fa84a'); }
    for (let k = 0; k <= n; k++) m.use('post').box(k * s - w / 2 + (k ? (k === n ? -0.045 : 0) : 0.045), 0, -d / 2 + 0.04, 0.09, h - 0.06, 0.07, '#5e3826', { bevel: 0.012 });
    m.use('plank').box(0, 0, -d / 2 + 0.035, w - 0.02, 0.1, 0.07, '#5e3826', { bevel: 0.012 });
    m.boards(0, h - 0.06, 0, w, 0.06, d, 3, '#c08a50', { axis: 'x', vary: 0.12, top: '#d0995c', bevel: 0.012 });
    m.use('metal').rod([-w / 2 + 0.1, 0.16, -d / 2 - 0.0], [w / 2 - 0.1, 0.16, -d / 2 - 0.0], 0.018, C.brass, { sides: 6 });
  },
  /** Wall shelf on carved brackets. Top at h, back at +d / 2 */
  ledge(m, w, h, d) {
    m.use('plank').box(0, 0, 0, w, h, d, '#a5703f', { bevel: 0.01, top: '#b98450' });
    for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) { m.use('beam').box(x, -0.045, 0.01, 0.045, 0.05, d * 0.86, '#7a4a2e', { bevel: 0.006 }).rod([x, -0.2, d / 2 - 0.03], [x, -0.03, -d * 0.28], 0.018, '#7a4a2e', { sides: 5 }).box(x, -0.22, d / 2 - 0.02, 0.05, 0.2, 0.035, '#7a4a2e', { bevel: 0.006 }); }
    const n = Math.round(w / 0.16); for (let k = 0; k < n; k++) { const x = -w / 2 + ((k + 0.5) * w) / n; m.use('paint').tri([x + 0.07, 0.004, -d / 2 - 0.003], [x, -0.045, -d / 2 - 0.003], [x - 0.07, 0.004, -d / 2 - 0.003], k % 2 ? C.red : C.cream).tri([x - 0.07, 0.004, -d / 2 + 0.004], [x, -0.045, -d / 2 + 0.004], [x + 0.07, 0.004, -d / 2 + 0.004], shade(k % 2 ? C.red : C.cream, -0.2)); }
  },
};
/** Gate in front of a closed terrace. The long borders are closed by air and draw nothing but a speck under the ground */
export function shutter(m, s) {
  if (s.art === 'air' || s.h > 6) return void m.use('plain').tri([0, 0, 0], [0.001, 0, 0], [0, 0.001, 0], '#000000');
  const w = Math.max(s.w, s.d), h = 2.5, n = Math.max(4, Math.round(w / 0.2));
  m.at(0, 0, 0, s.w >= s.d ? 0 : 90, () => {
    for (let k = 0; k < n; k++) { const x = -w / 2 + ((k + 0.5) * w) / n, t = h - 0.34 + Math.sin(((k + 0.5) / n) * Math.PI) * 0.22, c = m.vary('#a5673a', 0.14); m.use('post').box(x, -0.5, 0, w / n - 0.012, t + 0.38, 0.07, c, { bevel: 0.012 }); taper(m, x, t - 0.12, 0, w / n - 0.012, 0.07, 0.13, 0.02, 0.05, shade(c, 0.12)); }
    for (const z of [-1, 1]) m.at(0, 0, z * 0.055, z > 0 ? 180 : 0, () => {
      for (const y of [0.3, 1.62]) m.use('plank').box(0, y, 0, w - 0.02, 0.15, 0.05, '#6f4630', { bevel: 0.014 });
      strut(m, [-w / 2 + 0.12, 0.42], [w / 2 - 0.12, 1.66], 0.13, '#6f4630', 0, 0.045);
      m.use('metal'); for (const e of [-1, 1]) m.box(e * (w / 2 - 0.16), 1.67, -0.03, 0.26, 0.05, 0.014, C.iron, { bevel: 0.004 });
      m.use('plank').box(0, 0.82, -0.05, 0.62, 0.42, 0.035, '#f0dcae', { bevel: 0.012, roll: 3 }); m.at(0, 1.05, -0.072, { scale: 0.36, roll: 3 }, () => goat(m, 0)); // nobody passes the goat
    });
  });
}

/** Bell with a yoke, rope and tassel. Hangs from y = 0 */
function bellMesh(seed, r, rope, color = '#d9a23a') {
  const m = new MeshBuilder({ seed });
  m.use('beam').box(0, -0.06, 0, r * 2.1, 0.12, 0.12, C.oak, { bevel: 0.02 });
  m.use('metal'); for (const s of [-1, 1]) m.box(s * r * 0.3, -0.16, 0, 0.03, 0.22, 0.05, C.iron, { bevel: 0.006 });
  const h = r * 1.75, y = -0.14 - h;
  m.lathe(0, y, 0, [[0, r, shade(color, -0.22)], [h * 0.05, r * 1.03, shade(color, 0.12)], [h * 0.13, r * 0.93], [h * 0.32, r * 0.76], [h * 0.36, r * 0.775, shade(color, 0.2)], [h * 0.4, r * 0.73], [h * 0.72, r * 0.58], [h * 0.9, r * 0.42, shade(color, 0.1)], [h, r * 0.12, shade(color, 0.24)]], color, { sides: 16, open: true });
  m.lathe(0, y, 0, [[h * 0.94, r * 0.3], [h * 0.6, r * 0.52], [0.002, r * 0.94, '#6f4e1c']], '#3a2a18', { sides: 16, open: true });
  m.rod([0, y + h * 0.8, 0], [0, y - r * 0.12, 0], r * 0.07, C.iron, { sides: 6 }).ball(0, y - r * 0.1, 0, r * 0.17, r * 0.2, r * 0.17, C.iron, { sides: 8, rings: 5 });
  if (rope) { m.use('straw').rod([0, y - r * 0.2, 0], [0, y - rope, 0], 0.017, '#d9bb84', { sides: 6 }).ball(0, y - rope, 0, 0.05, 0.05, 0.05, '#c8432f', { sides: 8, rings: 5 }); for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU; wisp(m.use('cloth'), [Math.sin(a) * 0.025, y - rope - 0.03, Math.cos(a) * 0.025], [Math.sin(a) * 0.055, y - rope - 0.22, Math.cos(a) * 0.055], 0.014, k % 2 ? '#c8432f' : '#e8b43c'); } }
  return m.build();
}
export function moving(layout) {
  const out = layout.bells.map((b, i) => ({ id: 'bell' + i, mesh: bellMesh(20 + i, 0.27, 0.55), x: b.x, y: b.y + (i ? 2.66 : 2.62), z: b.z, yaw: i ? 90 : 0, swing: [0.7, 0, 0] }));
  out.push({ id: 'belfry', mesh: bellMesh(24, 0.62, 0, '#c98f3c'), x: 3.1, y: 1.6 + 6.1 + 2.08, z: -18.4, yaw: 90, swing: [0.1, 0, 0] });
  // Mill wheel, turns with the stream
  const s = layout.solids.find((q) => q.art === 'wheel'), R = 1.55, m = new MeshBuilder({ seed: 31 }), n = 14;
  m.at(0, 0, 0, 90, () => {
    for (const z of [-0.24, 0.24]) { rim(m.use('post'), 0, 0, z, R * 0.93, R * 0.8, 0.07, '#8a6240', 20, '#6f4e36'); for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, c = Math.cos(a), q = Math.sin(a); m.use('beam').rod([c * 0.12, q * 0.12, z], [c * R * 0.84, q * R * 0.84, z], 0.05, m.vary('#a5774a', 0.1), { sides: 5, ends: false }); } }
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU, p = (r, z, o = 0) => [Math.cos(a + o) * r, Math.sin(a + o) * r, z], c = m.vary(k % 5 === 2 ? '#6f8a4a' : '#9a7048', 0.12), A = p(R * 0.78, -0.27, 0.1), B = p(R * 0.78, 0.27, 0.1), D = p(R, 0.27), E = p(R, -0.27); m.use('plank').quad(A, B, D, E, c).quad(B, A, E, D, shade(c, -0.15)).quad(E, D, p(R, 0.27, 0.03), p(R, -0.27, 0.03), shade(c, 0.2)); }
    m.use('beam').rod([0, 0, -0.62], [0, 0, 0.34], 0.12, C.dark, { sides: 8, end: C.cut }); for (const z of [-0.3, 0.3]) rim(m.use('metal'), 0, 0, z, 0.16, 0.1, 0.06, C.iron, 12);
  });
  if (s) out.push({ id: 'wheel', mesh: m.build(), x: s.x, y: 0.72, z: s.z, yaw: 0, spin: [0.55, 0, 0] });
  // Gear inside, runs the other way
  const g = new MeshBuilder({ seed: 32 });
  g.at(0, 0, 0, 90, () => { rim(g.use('post'), 0, 0, 0, 0.66, 0.54, 0.055, '#a5774a', 18, '#8a6240'); for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI, c = Math.cos(a), q = Math.sin(a); g.use('beam').rod([c * 0.56, q * 0.56, 0], [-c * 0.56, -q * 0.56, 0], 0.03, '#b98a55', { sides: 4, ends: false }); } for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; g.use('beam').rod([Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0], [Math.cos(a) * 0.74, Math.sin(a) * 0.74, 0], 0.022, C.cut, { sides: 4 }); } g.use('metal').rod([0, 0, -0.04], [0, 0, 0.04], 0.1, C.iron, { sides: 8 }); });
  const mill = layout.rooms.find((r) => r.id === 'mill');
  if (mill) out.push({ id: 'gear', mesh: g.build(), x: mill.x + mill.w / 2 - 0.05, y: mill.y + 1.9, z: -12.5, yaw: 0, spin: [-0.55, 0, 0] });
  // Weathercock on the spire
  const w = new MeshBuilder({ seed: 33 }); w.use('metal').rod([-0.4, 0, 0], [0.42, 0, 0], 0.018, C.iron, { sides: 5 }); for (const z of [-0.012, 0.012]) { const f = (p, c) => w.disc((z > 0 ? p : [...p].reverse()).map(([x, y]) => [x, y, z]), c); f([[-0.42, -0.07], [-0.28, 0], [-0.42, 0.07]], C.brass); f([[-0.1, 0.03], [0.16, 0.03], [0.24, 0.2], [0.06, 0.24], [-0.14, 0.2]], C.brass); f([[0.16, 0.12], [0.3, 0.16], [0.28, 0.36], [0.18, 0.3]], C.brass); f([[0.28, 0.3], [0.38, 0.27], [0.28, 0.24]], '#e8843a'); f([[0.18, 0.34], [0.28, 0.35], [0.26, 0.44], [0.2, 0.4]], C.red); f([[-0.1, 0.18], [-0.04, 0.26], [-0.22, 0.46], [-0.34, 0.36], [-0.3, 0.2]], shade(C.brass, -0.12)); }
  out.push({ id: 'cock', mesh: w.build(), x: 3.1, y: 1.6 + 6.1 + 2.36 + 4.3 + 0.92, z: -18.4, yaw: 30, swing: [0, 0.35, 0] });
  return out;
}
