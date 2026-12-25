// The ground of a store in one picture: pavement, tiles, mats, lines and the soft shade under everything that never moves.
import * as THREE from 'three';
import { createRng } from '../../../../../shared/rng.js';
import { C, roundRect } from './kit.js';
import { BIG, TEXT } from './atlas.js';

const hasDom = typeof document !== 'undefined';
/** How far the slab reaches beyond the walls: left (the van parks there), top, right, bottom */
export function margins(layout, theme) {
  if (layout.teams === 2) return [1.4, 1.2, 1.6, 1.8];
  if (theme.outside === 'sea') return [1.6, 1.4, 1.8, 1.8];
  return layout.theme === 'break' ? [1.4, 1.2, 2.6, 2.2] : [5.2, 1.2, 2.4, 2.4];
}
const mixHex = (a, b, k) => {
  const p = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), q = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * k)).join() + ')';
};

/** @returns {{canvas:HTMLCanvasElement|null, x0:number, z0:number, w:number, d:number, paint:() => void}} */
export function createGround(layout, theme, { density = 80 } = {}) {
  const [ml, mt, mr, mb] = margins(layout, theme), w = layout.w + ml + mr, d = layout.d + mt + mb, R = Math.min(density, 4096 / w);
  const canvas = hasDom ? document.createElement('canvas') : null;
  if (canvas) (canvas.width = Math.round(w * R)), (canvas.height = Math.round(d * R));
  const g = canvas?.getContext('2d');
  const L = layout, cell = (x, z) => L.rows[z]?.[x] ?? ' ', rng = createRng('floor' + L.id);
  const tinted = Array.from({ length: 97 }, () => rng.range(-1, 1));

  const at = () => g.setTransform(R, 0, 0, R, ml * R, mt * R);
  /** Soft dark shape: only the shadow of a box drawn far away lands on the canvas */
  function soft(x0, z0, x1, z1, blur, alpha, color = '58,40,34') {
    g.save();
    (g.shadowColor = 'rgba(' + color + ',' + alpha + ')'), (g.shadowBlur = blur * R), (g.shadowOffsetX = 20000);
    (g.fillStyle = '#000'), g.beginPath(), g.roundRect(x0 - 20000 / R, z0, x1 - x0, z1 - z0, 0.12), g.fill();
    g.restore();
  }
  /** Words on the ground. angle 0 reads along +x, -PI/2 along -z, -PI/4 straight on the screen */
  function words(text, x, z, size, { angle = 0, color = C.ink, font = BIG, tall = 1, weight = '', alpha = 1 } = {}) {
    g.save();
    g.translate(x, z), g.rotate(angle), g.scale(0.01, 0.01 * tall);
    (g.globalAlpha = alpha), (g.font = weight + ' ' + size * 100 + 'px ' + font), (g.textAlign = 'center'), (g.textBaseline = 'middle'), (g.fillStyle = color), g.fillText(text, 0, 0);
    g.restore();
  }
  function mat(x0, z0, x1, z1, fill, line, r = 0.18) {
    soft(x0 + 0.03, z0 + 0.03, x1 + 0.03, z1 + 0.03, 0.1, 0.35);
    (g.fillStyle = fill), g.beginPath(), g.roundRect(x0, z0, x1 - x0, z1 - z0, r), g.fill();
    if (!line) return;
    (g.strokeStyle = line), (g.lineWidth = 0.045), g.setLineDash([0.16, 0.1]), g.beginPath(), g.roundRect(x0 + 0.11, z0 + 0.11, x1 - x0 - 0.22, z1 - z0 - 0.22, r * 0.7), g.stroke(), g.setLineDash([]);
  }
  function arrow(x, z, size, angle, color) {
    g.save(), g.translate(x, z), g.rotate(angle), g.scale(size, size), (g.fillStyle = color);
    g.beginPath(), [[0.5, 0], [0.05, 0.42], [0.05, 0.17], [-0.5, 0.17], [-0.5, -0.17], [0.05, -0.17], [0.05, -0.42]].forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))), g.closePath(), g.fill(), g.restore();
  }

  function pavement() {
    const snow = theme.outside === 'snow', park = theme.outside === 'park', deck = theme.outside === 'sea';
    (g.fillStyle = theme.pave), g.fillRect(-ml, -mt, w, d);
    if (deck) return planks(-ml, -mt, w, d, theme.tiles, theme.joint, 0.4);
    for (let z = -Math.ceil(mt); z < L.d + mb; z += 1) for (let x = -Math.ceil(ml); x < L.w + mr; x += 1) {
      const t = tinted[Math.abs(x * 7 + z * 13) % 97];
      (g.fillStyle = t > 0 ? 'rgba(255,255,255,' + (t * 0.2).toFixed(3) + ')' : 'rgba(120,80,60,' + (-t * 0.07).toFixed(3) + ')'), g.fillRect(x, z, 1, 1);
    }
    (g.strokeStyle = 'rgba(120,80,60,.16)'), (g.lineWidth = 0.03), g.beginPath();
    for (let z = -Math.ceil(mt); z < L.d + mb; z++) g.moveTo(-ml, z), g.lineTo(L.w + mr, z);
    for (let x = -Math.ceil(ml); x < L.w + mr; x++) g.moveTo(x, -mt), g.lineTo(x, L.d + mb);
    g.stroke();
    if (snow) for (let i = 0; i < 60; i++) (g.fillStyle = 'rgba(255,255,255,.85)'), g.beginPath(), g.ellipse(rng.range(-ml, L.w + mr), rng.pick([rng.range(L.d, L.d + mb), rng.range(L.d + 0.4, L.d + mb)]), rng.range(0.2, 0.7), rng.range(0.15, 0.4), rng.range(0, 3), 0, 7), g.fill();
    if (park) {
      const lawn = (x0, z0, x1, z1) => ((g.fillStyle = '#a8dd72'), g.beginPath(), g.roundRect(x0, z0, x1 - x0, z1 - z0, 0.35), g.fill(), (g.strokeStyle = '#fffaf0'), (g.lineWidth = 0.1), g.stroke());
      lawn(L.w + 0.75, 1.2, L.w + mr - 0.5, L.d * 0.42), lawn(L.w * 0.35, L.d + 0.75, L.w * 0.8, L.d + mb - 0.45);
    }
  }
  function planks(x0, z0, pw, pd, [a, b], joint, step = 0.5) {
    (g.fillStyle = a), g.fillRect(x0, z0, pw, pd);
    for (let i = 0; i * step < pd; i++) {
      const z = z0 + i * step, shift = tinted[(i * 5) % 97];
      for (let x = x0 - 3 + (shift + 1); x < x0 + pw; x += 3) {
        const k = tinted[Math.abs(Math.round(x * 11 + i * 17)) % 97] * 0.5 + 0.5, from = Math.max(x0, x), to = Math.min(x0 + pw, x + 3);
        if (to <= from) continue;
        (g.fillStyle = mixHex(a, b, k)), g.fillRect(from, z, to - from, step);
        (g.fillStyle = joint), g.fillRect(from, z, 0.03, step);
      }
      (g.fillStyle = joint), g.fillRect(x0, z, pw, 0.03);
      (g.fillStyle = 'rgba(255,255,255,.18)'), g.fillRect(x0, z + 0.03, pw, 0.03);
    }
  }
  function tiles(x0, z0, x1, z1, { tiles: [a, b], joint }, kind) {
    if (kind === 'wood' || kind === 'deck') return planks(x0, z0, x1 - x0, z1 - z0, [a, b], joint, kind === 'deck' ? 0.4 : 0.5);
    (g.fillStyle = joint), g.fillRect(x0, z0, x1 - x0, z1 - z0);
    for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) {
      const k = tinted[Math.abs(x * 31 + z * 17) % 97], odd = (x + z) & 1;
      (g.fillStyle = odd ? b : a), g.beginPath(), g.roundRect(x + 0.014, z + 0.014, 0.972, 0.972, 0.05), g.fill();
      (g.fillStyle = k > 0 ? 'rgba(255,255,255,' + (k * 0.22).toFixed(3) + ')' : 'rgba(110,70,40,' + (-k * 0.035).toFixed(3) + ')'), g.fill();
      (g.fillStyle = 'rgba(255,255,255,.5)'), g.fillRect(x + 0.05, z + 0.035, 0.9, 0.022), g.fillRect(x + 0.035, z + 0.05, 0.022, 0.9);
      (g.fillStyle = 'rgba(90,60,40,.07)'), g.fillRect(x + 0.05, z + 0.945, 0.9, 0.022), g.fillRect(x + 0.945, z + 0.05, 0.022, 0.9);
      if (kind === 'terrazzo') for (let i = 0; i < 7; i++) {
        const c = [C.pink, C.teal, C.sun, '#ffffff'][i % 4], u = (tinted[(x * 5 + z * 3 + i * 13 + 9999) % 97] + 1) / 2, v = (tinted[(x * 11 + z * 7 + i * 29 + 9999) % 97] + 1) / 2;
        (g.globalAlpha = 0.5), (g.fillStyle = c), g.beginPath(), g.ellipse(x + 0.1 + u * 0.8, z + 0.1 + v * 0.8, 0.05, 0.032, i, 0, 7), g.fill(), (g.globalAlpha = 1);
      }
    }
  }
  function ice(b) {
    g.save();
    soft(b.x0 - 0.1, b.z0 - 0.1, b.x1 + 0.1, b.z1 + 0.1, 0.35, 0.8, '255,255,255');
    const f = g.createLinearGradient(b.x0, b.z0, b.x1, b.z1);
    f.addColorStop(0, '#d9f5ff'), f.addColorStop(0.35, '#a6def7'), f.addColorStop(0.5, '#c9efff'), f.addColorStop(0.75, '#93d2f0'), f.addColorStop(1, '#c4ecfd');
    g.beginPath(), g.roundRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0, 0.45), (g.fillStyle = f), g.fill(), g.clip();
    (g.strokeStyle = 'rgba(255,255,255,.75)'), (g.lineCap = 'round');
    for (let i = 0; i < 34; i++) {
      const x = rng.range(b.x0, b.x1), z = rng.range(b.z0, b.z1), a = rng.range(0, 3), l = rng.range(0.6, 2);
      (g.lineWidth = rng.range(0.015, 0.045)), g.beginPath(), g.arc(x, z, l, a, a + rng.range(0.3, 1.1)), g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,.4)';
    for (let i = 0; i < 3; i++) { const x = b.x0 + (i + 0.4) * ((b.x1 - b.x0) / 3); g.beginPath(), g.moveTo(x, b.z0), g.lineTo(x + 0.5, b.z0), g.lineTo(x - 1.6, b.z1), g.lineTo(x - 2.1, b.z1), g.fill(); }
    g.restore();
    (g.strokeStyle = '#ffffff'), (g.lineWidth = 0.12), g.beginPath(), g.roundRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0, 0.45), g.stroke();
  }
  function road(s) {
    const top = -mt, bottom = L.d + mb, x0 = s.x0, x1 = s.x1;
    (g.fillStyle = '#6a6780'), g.fillRect(x0, top, x1 - x0, bottom - top);
    for (let i = 0; i < 260; i++) (g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'), g.fillRect(rng.range(x0, x1), rng.range(top, bottom), 0.12, 0.12);
    for (const [a, b] of [[x0, x0 + 1.15], [x1 - 1.15, x1]]) {
      (g.fillStyle = theme.pave), g.fillRect(a, top, b - a, bottom - top);
      (g.strokeStyle = 'rgba(120,80,60,.16)'), (g.lineWidth = 0.03), g.beginPath();
      for (let z = Math.ceil(top); z < bottom; z++) g.moveTo(a, z), g.lineTo(b, z);
      g.stroke();
    }
    g.fillStyle = '#fffaf0';
    g.fillRect(x0 + 1.05, top, 0.14, bottom - top), g.fillRect(x1 - 1.19, top, 0.14, bottom - top);
    g.fillStyle = C.sun;
    const m = (x0 + x1) / 2;
    const crossing = L.doors.map((q) => q.z).filter((z, i, all) => all.indexOf(z) === i);
    for (let z = Math.ceil(top); z < bottom; z += 1.4) if (!crossing.some((c) => Math.abs(c - z - 0.35) < 1.7)) g.beginPath(), g.roundRect(m - 0.07, z, 0.14, 0.75, 0.05), g.fill();
    g.fillStyle = '#fffaf0';
    for (const c of crossing) for (let x = x0 + 1.4; x < x1 - 1.45; x += 0.72) g.beginPath(), g.roundRect(x, c - 1.05, 0.42, 2.1, 0.06), g.fill();
    words('BUS', m - 0.95, bottom - 2.1, 0.62, { angle: -Math.PI / 2, color: 'rgba(255,250,240,.8)' });
  }

  function paint() {
    if (!g) return;
    rng.state = createRng('floor' + L.id).state;
    g.setTransform(1, 0, 0, 1, 0, 0), g.clearRect(0, 0, canvas.width, canvas.height), at();
    pavement();
    (g.strokeStyle = theme.curb), (g.lineWidth = 0.5), g.beginPath(), g.roundRect(-ml, -mt, w, d, 1.5), g.stroke();
    if (L.street) road(L.street);
    // floors, one per store
    const halves = L.teams === 2 && L.street ? [[1, L.street.x0 - 1, theme], [L.street.x1 + 1, L.w - 1, { ...theme, ...theme.rival }]] : [[1, L.w - 1, theme]];
    for (const [a, b, look] of halves) {
      soft(a - 0.6, 0.4, b + 0.6, L.d - 0.4, 0.5, 0.4);
      tiles(a, 1, b, L.d - 1, look, theme.floor);
    }
    if (L.teams === 2 && L.street) { // the shared hall of the mall, above and below the street
      const hall = halves[0][1], to = halves[1][0];
      if (L.twist === 'shared') tiles(hall, 1, to, L.street.z0, theme, theme.floor);
      else for (const x of [hall, to - 1]) for (let z = 0; z < L.d; z++) if (cell(x, z) === 'E') (g.fillStyle = x === hall ? theme.tiles[0] : theme.rival.tiles[0]), g.fillRect(x, z, 1, 1);
    }
    for (const c of L.doors) { // doorways in the wall
      const x = Math.floor(c.x < c.out.x ? c.x + 0.6 : c.x - 0.6);
      for (let z = 0; z < L.d; z++) if (cell(x, z) === 'E') (g.fillStyle = theme.tiles[0]), g.fillRect(x, z, 1, 1);
    }
    for (const b of L.ice) if (b.x1 - b.x0 > 2) iceField();
    // stockroom: smooth floor with a dashed yellow border
    if (L.stock.length) {
      const inside = new Set('KPMX'), is = (x, z) => inside.has(cell(x, z)) && (cell(x, z) !== 'M' || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => 'KP'.includes(cell(x + a, z + b))));
      for (let z = 0; z < L.d; z++) for (let x = 0; x < L.w; x++) if (is(x, z)) (g.fillStyle = (x + z) & 1 ? '#d6cbb8' : '#dcd2c1'), g.fillRect(x, z, 1.01, 1.01);
      (g.strokeStyle = C.sun), (g.lineWidth = 0.12), g.setLineDash([0.34, 0.2]), g.beginPath();
      for (let z = 0; z < L.d; z++) for (let x = 0; x < L.w; x++) {
        if (!is(x, z)) continue;
        for (const [a, b, line] of [[1, 0, [x + 0.93, z, x + 0.93, z + 1]], [0, 1, [x, z + 0.93, x + 1, z + 0.93]], [-1, 0, [x + 0.07, z, x + 0.07, z + 1]], [0, -1, [x, z + 0.07, x + 1, z + 0.07]]])
          if (!is(x + a, z + b) && !'#DB'.includes(cell(x + a, z + b))) g.moveTo(line[0], line[1]), g.lineTo(line[2], line[3]);
      }
      g.stroke(), g.setLineDash([]);
      const big = [...L.stock].sort((p, q) => (q.x1 - q.x0) * (q.z1 - q.z0) - (p.x1 - p.x0) * (p.z1 - p.z0))[0];
      words('STOCK', (big.x0 + big.x1) / 2, (big.z0 + big.z1) / 2, Math.min(0.85, (big.x1 - big.x0) * 0.24), { angle: 0, color: '#a8977c', alpha: 0.75 });
    }
    // the light falls in through the shop: large soft shapes make a flat floor look alive
    if (theme.outside !== 'sea' && L.id !== 'night-shift') {
      g.save(), g.beginPath(), g.rect(1, 1, L.w - 2, L.d - 2), g.clip(), (g.fillStyle = 'rgba(255,255,255,.17)');
      for (let x = 3.2; x < L.w + 6; x += 6.4) g.beginPath(), g.moveTo(x, 1), g.lineTo(x + 1.5, 1), g.lineTo(x + 3.5, 5.2), g.lineTo(x + 2, 5.2), g.fill();
      g.restore();
    }
    // shade along the tall walls and under furniture
    for (const s of L.solids) {
      if (s.kind === 'wall' || s.kind === 'delivery' || s.kind === 'office') soft(s.x0 - 0.1, s.z0 - 0.1, s.x1 + 0.22, s.z1 + 0.22, 0.55, 0.34);
      else if (s.kind !== 'kerb' && s.kind !== 'window') soft(s.x0 + 0.02, s.z0 + 0.02, s.x1 - 0.02, s.z1 - 0.02, 0.42, s.kind === 'pallet' ? 0.4 : 0.62);
      else soft(s.x0 + 0.05, s.z0 + 0.05, s.x1 - 0.3, s.z1 - 0.3, 0.3, 0.35);
    }
    for (const q of L.doors) {
      const inX = q.x < q.out.x ? -1 : 1, x0 = q.x - 0.25 * inX - 0.75, half = Math.max(0.95, L.solids.length ? doorHalf(q) : 1);
      if (L.theme === 'break') mat(x0 - 0.2, q.z - half, x0 + 1.5, q.z + half, C.teal, '#ffffffcc'), arrow(x0 + 0.75, q.z - half * 0.45, 0.62, 0, '#fff'), words('SHIFT', x0 + 0.65, q.z + half * 0.4, 0.44, { angle: -Math.PI / 4, color: '#fff', tall: 1.3 });
      else mat(x0, q.z - half, x0 + 1.75, q.z + half, '#e8392f', '#ffffffcc'), words('EXIT', x0 + (inX > 0 ? 1.18 : 0.52), q.z, Math.min(0.62, half * 0.62), { angle: -Math.PI / 2, color: '#fff', tall: 1.15 }), arrow(x0 + (inX > 0 ? 0.5 : 1.2), q.z, 0.62, inX > 0 ? Math.PI : 0, '#fff');
    }
    for (const t of L.tills) {
      const c = t.clerk;
      mat(c.x - 0.75, c.z - 0.42, c.x + 0.75, c.z + 0.42, L.teams === 2 && t.team ? '#2f8fe0' : C.lime, '#ffffffcc', 0.16);
      words('TILL ' + (t.i + 1), c.x, c.z + 0.02, 0.36, { color: C.ink });
      t.queue.slice(0, 5).forEach((q, i) => {
        g.fillStyle = 'rgba(255,79,154,' + (0.5 - i * 0.07) + ')';
        for (const k of [-1, 1]) g.beginPath(), g.ellipse(q.x + (k > 0 ? 0.05 : -0.05), q.z + k * 0.13, 0.14, 0.065, 0, 0, 7), g.fill();
      });
    }
    for (const m of L.mops) mat(m.x - 0.46, m.z - 0.46, m.x + 0.46, m.z + 0.46, '#9fdcff', '#ffffffdd', 0.14);
    for (const o of L.office) mat(o.x - 0.7, o.z - 0.42, o.x + 0.7, o.z + 0.42, C.plum, '#ffc83d', 0.12);
    const bay = L.carts.reduce((b, c) => (b ? { x0: Math.min(b.x0, c.x), x1: Math.max(b.x1, c.x), z0: Math.min(b.z0, c.z), z1: Math.max(b.z1, c.z) } : { x0: c.x, x1: c.x, z0: c.z, z1: c.z }), null);
    if (bay && L.teams === 1) (g.strokeStyle = C.teal), (g.lineWidth = 0.07), g.setLineDash([0.2, 0.13]), g.beginPath(), g.roundRect(bay.x0 - 0.46, bay.z0 - 0.46, bay.x1 - bay.x0 + 0.92, bay.z1 - bay.z0 + 0.92, 0.2), g.stroke(), g.setLineDash([]), words('CARTS', (bay.x0 + bay.x1) / 2, bay.z1 + 0.28, 0.26, { color: '#127a76', font: BIG });
    for (const q of L.delivery) (g.strokeStyle = 'rgba(23,22,28,.5)'), (g.lineWidth = 0.06), g.setLineDash([0.16, 0.12]), g.beginPath(), g.roundRect(q.x - 0.46, q.z - 0.46, 0.92, 0.92, 0.12), g.stroke(), g.setLineDash([]);
    void TEXT;
  }
  function doorHalf(q) {
    const x = Math.floor(q.x < q.out.x ? q.x + 0.6 : q.x - 0.6);
    let n = 0;
    for (let z = 0; z < L.d; z++) if (cell(x, z) === 'E' && Math.abs(z + 0.5 - q.z) < 2.6) n++;
    return n / 2;
  }
  let iced = false;
  function iceField() {
    if (iced) return;
    iced = true;
    let x0 = 99, z0 = 99, x1 = 0, z1 = 0;
    for (const b of L.ice) (x0 = Math.min(x0, b.x0)), (z0 = Math.min(z0, b.z0)), (x1 = Math.max(x1, b.x1)), (z1 = Math.max(z1, b.z1));
    ice({ x0, z0, x1, z1 });
  }
  return { canvas, x0: -ml, z0: -mt, w, d, density: R, paint: () => ((iced = false), paint()) };
}

/** The slab under the store: rounded plate with the picture on top, its sides and lower rim in the colours of the theme */
export function slabGeometry(ground, theme, shape) {
  const { x0, z0, w, d } = ground, outline = roundRect(w, d, 1.5, 7), cx = x0 + w / 2, cz = z0 + d / 2;
  // top
  const top = new THREE.BufferGeometry(), P = [], U = [], N = [], I = [];
  P.push(cx, 0, cz), N.push(0, 1, 0), U.push(0.5, 0.5);
  for (const [x, y] of outline) P.push(cx + x, 0, cz - y), N.push(0, 1, 0), U.push(0.5 + x / w, 0.5 + y / d);
  for (let i = 0; i < outline.length; i++) I.push(0, 1 + i, 1 + ((i + 1) % outline.length));
  top.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), top.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)), top.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)), top.setIndex(I);
  // sides: a rounded rim, a tall band, a darker foot
  const rings = [[0, 0, theme.curb], [0.1, -0.1, theme.curb], [0.1, -0.22, theme.curb], [0.02, -0.24, theme.side], [0.02, -1.0, theme.side], [0.12, -1.02, theme.side2], [0.12, -1.35, theme.side2], [0, -1.45, theme.side2]];
  const n = outline.length;
  for (let r = 0; r < rings.length - 1; r++) {
    const [e0, y0, color] = rings[r + 1][2] === rings[r][2] ? rings[r] : [rings[r][0], rings[r][1], rings[r][2]], [e1, y1] = rings[r + 1], first = shape.count, flat = Math.abs(y1 - y0) < 0.05;
    for (let i = 0; i <= n; i++) {
      const [x, y] = outline[i % n], l = Math.hypot(Math.max(0, Math.abs(x) - w / 2 + 1.5), Math.max(0, Math.abs(y) - d / 2 + 1.5)) || 1, nx = (Math.max(0, Math.abs(x) - w / 2 + 1.5) / l) * Math.sign(x), ny = (Math.max(0, Math.abs(y) - d / 2 + 1.5) / l) * Math.sign(y);
      for (const [e, yy] of [[e0, y0], [e1, y1]]) shape.vertex(cx + x + nx * e, yy, cz - y - ny * e, flat ? 0 : nx, flat ? (e1 > e0 ? 1 : -1) : r === 0 ? 0.7 : 0, flat ? 0 : -ny, color);
    }
    for (let i = 0; i < n; i++) { const a = first + i * 2; shape.I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  }
  return top;
}
