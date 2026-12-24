// Clothes for the fitted race bodies: real garments measured from each body, one set per class.
// Everything is built once per body + class in rig bind space (y up, 187 = arm height, +z = front, +x = the drawing arm's side).
// Covered skin is removed, so it can never poke through the cloth.
import T from '../shared/three.js';

import { DYE, DARK, LEATHER, TRIM, SHIRT, TROUSER, STEEL, FLETCH,
  TORSO, NECK, TAU, clamp, ss, lerp, table, spine, arm, leg, skirt, yoke, pad } from './tailoring.js';
import { forgeArmor, armorNames } from './armor.js';

/* ---------- geometry buffer ---------- */
class Cloth {
  constructor() { this.p = []; this.n = []; this.s = []; this.j = []; this.w = []; this.i = []; }
  vert(p, slot, shade, w) {
    this.p.push(p[0], p[1], p[2]); this.n.push(slot); this.s.push(shade);
    const q = []; for (let k = 0; k < w.length; k += 2) if (w[k + 1] > .001) q.push([w[k], w[k + 1]]);
    q.sort((a, b) => b[1] - a[1]); q.length = Math.min(4, q.length);
    const sum = q.reduce((a, b) => a + b[1], 0);
    for (let k = 0; k < 4; k++) { this.j.push(q[k] ? q[k][0] : 0); this.w.push(q[k] ? q[k][1] / sum : 0); }
  }
  /** Skin rows of points together: at(u 0..1, row) -> [x,y,z]. Faces turn outward when rows run top to bottom. */
  loft(rows, seg, at, { slot = DYE, shade = () => 1, weight, closed = true, flip = false }) {
    const base = this.p.length / 3, n = closed ? seg : seg + 1;
    for (let r = 0; r < rows; r++) for (let k = 0; k < n; k++) { const p = at(k / seg, r); this.vert(p, slot, shade(k / seg, r), weight(p)); }
    for (let r = 1; r < rows; r++) for (let k = 0; k < seg; k++) {
      const a = base + (r - 1) * n + k, b = base + (r - 1) * n + (k + 1) % n, c = a + n, d = b + n;
      if (flip) this.i.push(a, b, c, b, d, c); else this.i.push(a, c, b, b, c, d);
    }
  }
  /** Rounded solid; pow < 1 makes it boxier. */
  blob(c, r, { slot, shade = 1, weight, tilt = 0, seg = 12, rows = 8, to = Math.PI, pow = 1 }) {
    const ct = Math.cos(tilt), st = Math.sin(tilt), sp = v => Math.sign(v) * Math.pow(Math.abs(v), pow);
    this.loft(rows, seg, (u, i) => {
      const f = to * i / (rows - 1), a = u * TAU, x = sp(Math.sin(f)) * sp(Math.sin(a)) * r[0], y = sp(Math.cos(f)) * r[1], z = sp(Math.sin(f)) * sp(Math.cos(a)) * r[2];
      return [c[0] + x * ct - y * st, c[1] + x * st + y * ct, c[2] + z];
    }, { slot, shade: (u, i) => shade * (1.12 - .3 * i / (rows - 1)), weight: () => weight });
  }
  /** Round rope: path(u) -> [x,y,z], radius(u). */
  rope(path, radius, { slot, seg = 40, round = 8, weight, closed = true, shade = () => 1 }) {
    const v = u => new T.Vector3(...path(u)), up = new T.Vector3(0, 1, 0), fwd = new T.Vector3(0, 0, 1);
    this.loft(round + 1, seg, (u, r) => {
      const p = v(u), d = v(closed ? (u + .01) % 1 : Math.min(1, u + .01)).sub(v(closed ? (u + .99) % 1 : Math.max(0, u - .01))).normalize();
      const side = new T.Vector3().crossVectors(Math.abs(d.y) > .9 ? fwd : up, d).normalize(), top = new T.Vector3().crossVectors(d, side);
      const a = r / round * TAU, R = radius(u);
      return p.addScaledVector(side, Math.cos(a) * R).addScaledVector(top, Math.sin(a) * R).toArray();
    }, { slot, closed, weight, shade: (u, r) => shade(u) * (1 + .13 * Math.sin(r / round * TAU)) });
  }
}

/* ---------- body measurements ---------- */
/** The four components of every vertex as a flat list (the bodies are stored interleaved). */
const four = a => { const r = []; for (let i = 0; i < a.count; i++) r.push(a.getX(i), a.getY(i), a.getZ(i), a.getW(i)); return r; };
function measure(body) {
  const P = body.attributes.position, J = four(body.attributes.skinIndex), W = four(body.attributes.skinWeight), N = body.attributes._panel;
  const torso = [], legs = [], arms = [];
  for (let i = 0; i < P.count; i++) {
    if (N.getX(i) > .5) continue;
    let a = 0, l = 0;
    for (let k = 0; k < 4; k++) { const j = J[i * 4 + k], w = W[i * 4 + k]; if (j >= 8 && j <= 24) a += w; if (j === 1 || j >= 25) l += w; }
    const v = [P.getX(i), P.getY(i), P.getZ(i)];
    if (a > .5) arms.push(v); else if (v[1] < 112 && l > .4 && Math.abs(v[0]) > 2) legs.push(v);
    if (a < .35 && v[1] > 96) torso.push(v);
  }
  const span = (set, axis, at) => { let w = 3, q; do { q = set.filter(v => Math.abs(Math.abs(v[axis]) - at) < w); w += 1.5; } while (q.length < 14 && w < 16); return q; };
  const mm = (q, f) => { const v = q.map(f); return [Math.min(...v), Math.max(...v)]; };
  const ring = (q, key, f, g) => { const a = mm(q, f), b = mm(q, g); return [key, (a[0] + a[1]) / 2, (b[0] + b[1]) / 2, (a[1] - a[0]) / 2, (b[1] - b[0]) / 2]; };
  return {
    torso: [100, 108, 116, 124, 134, 144, 154, 164, 174].map(y => { const q = span(torso, 1, y), z = mm(q, v => v[2]); return [y, mm(q, v => Math.abs(v[0]))[1], z[1], z[0]]; }),
    leg: [12, 30, 50, 61, 72, 85, 105].map(y => ring(span(legs, 1, y), y, v => Math.abs(v[0]), v => v[2])),
    arm: [36, 45, 60, 71, 90, 105, 114].map(x => ring(span(arms, 0, x), x, v => v[1], v => v[2])),
  };
}

/** One dressed body: the clothes of `char`, cut for `body`, merged with the skin that stays visible. */
export function dress(body, char, form, showHelmet = true) {
  const M = measure(body), C = new Cloth(), wide = M.torso[0][1] / 35; // build: orcs are broader
  const row = y => M.torso.find(r => r[0] === y), hip = row(108), waist = row(134), chest = row(174);

  /* the clothed outline [y, rx, front, back]: hips flare into a skirt, the top closes into the shoulders */
  const flare = char === 'Wizard' || char === 'Cleric' ? .27 : .32, outline = [];
  for (let y = 20; y < 110; y += 10) { const d = 112 - y; outline.push([y, hip[1] + 2 + d * flare, hip[2] + 3 + d * flare * .8, hip[3] - 3 - d * flare * .8]); }
  for (const r of M.torso) if (r[0] > 110) { // one soft line from waist to chest instead of every muscle
    const t = ss(134, 168, r[0]);
    outline.push([r[0], r[1] + 2.2, Math.max(r[2], lerp(waist[2], chest[2], t)) + 2, Math.min(r[3], lerp(waist[3], chest[3], t)) - 2]);
  }
  outline.push([184, chest[1] + 7, chest[2] + 1, chest[3] - 1.5], [193, chest[1] + 5, chest[2] - 2, chest[3] + .5], [200, chest[1] - 2, 11, -20.5], [205, 19 * wide, 9.5, -19], [210, 14 * wide, 8.5, -16.5]);
  /** Point on the clothes at angle a (0 = front, + = drawing arm), height y, lifted by d. */
  const on = (a, y, d = 0) => { const [, rx, f, b] = table(outline, y); return [Math.sin(a) * (rx + d), y, (f + b) / 2 + Math.cos(a) * ((f - b) / 2 + d)]; };
  const cling = p => p[1] > 176 ? yoke(p[0]) : p[1] > 114 ? spine(p[1]) : skirt(p[0], p[1]);
  const trunk = p => spine(p[1]), still = () => [TORSO, 1];

  /* ---------- pieces ---------- */
  /** Shirt, tunic or robe from y0 down to y1, with folds, soft baked shading and a trim hem. */
  const shell = (y0, y1, { d = 0, slot = DYE, folds = 9, deep = 1.6, hem = TRIM, hemW = 2.6, from = 0, to = TAU, wave = 0, gather = 124 } = {}) => {
    const full = to - from > 6.2, rows = Math.max(3, Math.round((y0 - y1) / 4.5)) + 1, seg = full ? 56 : Math.max(6, Math.round((to - from) * 9)), o = { closed: full, weight: cling };
    const fold = (a, y) => Math.cos(folds * a + .7 * Math.sin(a * 2)) * ss(gather, Math.min(gather - 14, y1 + 6), y);
    const at = (u, y, e) => { const a = from + u * (to - from); return on(a, y - wave * Math.cos(a * 5) * ss(y0 - 10, y1, y), d + e + deep * fold(a, y) * 1.3); };
    const yr = r => lerp(y0, y1, r / (rows - 1));
    const sh = (a, y) => 1 + .17 * fold(a, y) * Math.min(1, deep) - .2 * ss(128, 120, y) * ss(100, 118, y) - .16 * ss(100, 40, y) + .1 * ss(150, 190, y);
    C.loft(rows, seg, (u, r) => at(u, yr(r), 0), { ...o, slot, shade: (u, r) => sh(from + u * (to - from), yr(r)) });
    if (hem !== null) C.loft(4, seg, (u, r) => at(u, [y1 + hemW, y1 + hemW, y1, y1 + .6][r], [0, .9, .9, -1.2][r]), { ...o, slot: hem, shade: (u, r) => (r === 2 ? .85 : 1.05) + .1 * fold(from + u * (to - from), y1) });
    if (y1 < 112) C.loft(rows, seg, (u, r) => at(u, yr(r), -1.1), { ...o, flip: true, slot, shade: () => .42 });
  };
  let cape = 0; // sleeves stay slim where a cape covers them
  const armRing = (side, x, e, drop = 0) => u => { const m = table(M.arm, x), a = u * TAU; return [side * x, m[1] - drop + Math.cos(a) * (m[3] + e), m[2] + Math.sin(a) * (m[4] + e) * side]; };
  const sleeves = ({ x0 = 22, x1 = 92, slot = SHIRT, puff = 2, cuff = null, bell = 0 } = {}) => { for (const s of [1, -1]) {
    const rows = Math.round((x1 - x0) / 3.5) + 1, weight = p => arm(p[0]), xr = r => lerp(x0, x1, r / (rows - 1)), B = x => bell * ss(72, x1, x);
    const E = x => puff * (.55 + .75 * Math.sin(clamp((x - x0) / (x1 - x0)) * Math.PI)) + B(x) + .55 * Math.cos(x * .62) * ss(x0 + 4, x0 + 16, x) + 1.8 * ss(40, 24, x) - cape * ss(56, 38, x);
    C.loft(rows, 20, (u, r) => armRing(s, xr(r), E(xr(r)), B(xr(r)) * .55)(u), { slot, weight, flip: true, shade: (u, r) => 1 + .1 * Math.cos(xr(r) * .62) + .12 * Math.cos(u * TAU) - .12 * ss(x1 - 8, x1, xr(r)) });
    if (bell) C.loft(rows, 20, (u, r) => armRing(s, xr(r), E(xr(r)) - 1, B(xr(r)) * .55)(u), { slot, weight, shade: () => .4 });
    if (cuff !== null) C.loft(4, 20, (u, r) => armRing(s, x1 + [-3, -3, 0, 0][r], E(x1) + [0, 1, 1, -1.5][r], B(x1) * .55)(u), { slot: cuff, weight, flip: true, shade: (u, r) => 1.05 - .12 * (r > 2) });
  } };
  /** Forearm guards with rolled rims and two straps. */
  const bracers = ({ x0 = 84, x1 = 118, slot = LEATHER, rim = TRIM, e = 2.4 } = {}) => { for (const s of [1, -1]) {
    const weight = p => arm(p[0]), rows = [[x0, -1], [x0, e + 1.6], [x0 + 8, e + .9], [x0 + 18, e], [x1 - 5, e + .3], [x1, e + 1.2], [x1, -1]], o = { weight, flip: true };
    C.loft(rows.length, 20, (u, r) => armRing(s, ...rows[r])(u), { ...o, slot, shade: u => 1 + .16 * Math.cos(u * TAU) });
    for (const x of [x0, x1 - 2.6]) C.loft(4, 20, (u, r) => armRing(s, x + [0, 0, 2.6, 2.6][r], e + [0, 2.3, 2.3, 0][r])(u), { ...o, slot: rim, shade: u => 1 + .12 * Math.cos(u * TAU) });
    for (const x of [x0 + 11, x0 + 19]) C.loft(4, 20, (u, r) => armRing(s, x + [0, .3, 2.9, 3.2][r], e + [.3, 1.5, 1.5, .2][r])(u), { ...o, slot, shade: () => .66 });
  } };
  const legs = ({ top = 56, boot = LEATHER, baggy = 2, cuff = LEATHER, rim = TRIM, strap = true, from = 101 } = {}) => { for (const s of [1, -1]) {
    const weight = p => leg(s, p[1]), at = (y, g) => u => { const m = table(M.leg, y), a = u * TAU; return [s * m[1] + Math.sin(a) * (m[3] + g), y, m[2] + Math.cos(a) * (m[4] + g)]; };
    const ys = []; for (let y = from; y >= top - 8; y -= 4) ys.push(y);
    const crease = y => Math.cos(y * .8) * ss(84, 64, y);
    C.loft(ys.length, 20, (u, r) => at(ys[r], 1 - 6 * ss(from - 18, from, ys[r]) + baggy * ss(104, 66, ys[r]) + .5 * crease(ys[r]))(u), { slot: TROUSER, weight, shade: (u, r) => 1 + .11 * crease(ys[r]) - .25 * ss(84, 108, ys[r]) + .06 * Math.cos(u * TAU) });
    const shaft = [[top, -1], [top, 5], [top - 3, 5.2], [top - 12, 2.6], [26, 2.4], [16, 3], [8, 3]];
    C.loft(shaft.length, 20, (u, r) => at(...shaft[r])(u), { slot: boot, weight, shade: (u, r) => 1.1 - .03 * r + .1 * Math.cos(u * TAU) });
    const turn = [[top + .6, 3], [top + 1.4, 5.8], [top - 2, 7], [top - 9, 6.2], [top - 9.6, 3]];
    C.loft(turn.length, 20, (u, r) => at(...turn[r])(u), { slot: cuff, weight, shade: (u, r) => 1.22 - .07 * r });
    if (rim !== null) C.loft(4, 20, (u, r) => at(top - 8 - [0, 0, 1.8, 1.8][r], [5, 7, 7, 5][r])(u), { slot: rim, weight });
    if (strap) for (const y of [32, 21]) {
      C.loft(4, 20, (u, r) => at(y - [0, .3, 3.6, 4][r], [2, 4, 4, 2][r])(u), { slot: boot, weight, shade: () => .62 });
      C.blob(at(y - 2, 4.4)(s > 0 ? .25 : .75), [1.1, 2.4, 2.4], { slot: TRIM, weight: leg(s, y), pow: .45, rows: 6, seg: 8 });
    }
  } };
  const belt = (y = 127, h = 8, { slot = LEATHER, buckle = true, d = 2.4, rim = null } = {}) => {
    const rows = [[h / 2, -.5], [h / 2, d - .5], [h / 2 - 1, d], [1 - h / 2, d], [-h / 2, d - .5], [-h / 2, -.5]];
    C.loft(rows.length, 48, (u, r) => on(u * TAU, y + rows[r][0], rows[r][1]), { slot, weight: trunk, shade: (u, r) => [1.2, 1.2, 1.05, .95, .75, .7][r] });
    if (rim !== null) for (const o of [h / 2, 1.6 - h / 2]) C.loft(4, 48, (u, r) => on(u * TAU, y + o - [0, 0, 1.6, 1.6][r], d + [-.5, .8, .8, -.5][r]), { slot: rim, weight: trunk });
    if (!buckle) return;
    const p = on(0, y, d + .6); C.blob(p, [6.4, h * .68, 1.7], { slot: TRIM, weight: spine(y), pow: .38, seg: 16 });
    C.blob([p[0], p[1], p[2] + 1.2], [3.4, h * .36, 1.1], { slot, shade: .6, weight: spine(y), pow: .38 });
  };
  const pouch = (a, y = 120, s = 1) => {
    const p = on(a, y, 5), q = on(a, y, 5 + 4.4 * s), w = skirt(p[0], y + 4);
    C.blob(p, [6 * s, 6.5 * s, 4.2 * s], { slot: LEATHER, weight: w, pow: .6 });
    C.blob([p[0], y + 3 * s, p[2]], [6.5 * s, 3.6 * s, 4.8 * s], { slot: LEATHER, shade: 1.25, weight: w, pow: .6 });
    C.blob([q[0], y + .6, q[2]], [1.3, 1.3, 1.3], { slot: TRIM, weight: w, seg: 8, rows: 5 });
  };
  /** Strap over one shoulder and round the back (side 1 = the drawing arm's shoulder). */
  const strap = (side, { d = 1.4, studs = false, w = 3.6, hi = 199, lo = 134 } = {}) => {
    const y = a => lerp(lo, hi, (Math.sin(a) * side * .94 + 1) / 2);
    C.loft(6, 56, (u, r) => on(u * TAU, y(u * TAU) + [w, w, w - .8, .8 - w, -w, -w][r], d + [-1, .6, 1, 1, .6, -1][r]), { slot: LEATHER, weight: cling, shade: (u, r) => [1.3, 1.3, 1, 1, .7, .7][r] });
    if (studs) for (let k = 0; k < 4; k++) { const a = -side * (.62 - k * .36), p = on(a, y(a), d + 1.4); C.blob(p, [1.2, 1.2, .9], { slot: TRIM, weight: cling(p), seg: 8, rows: 5 }); }
  };
  const collar = (h = 8, { slot = DYE, open = .35, out = 2.5 } = {}) => {
    const weight = () => [TORSO, .6, NECK, .4], o = { slot, closed: false, weight };
    const at = (u, t, e) => { const a = lerp(open, TAU - open, u), back = .5 - .5 * Math.cos(a); return [Math.sin(a) * (12.5 * wide + out * t + e), 203 + h * t * (.55 + .6 * back), -3.5 + Math.cos(a) * (11.5 + out * t + e) - 1.5 * back]; };
    C.loft(5, 30, (u, r) => at(u, 1 - r / 4, 1), { ...o, shade: (u, r) => 1.15 - .06 * r });
    C.loft(5, 30, (u, r) => at(u, 1 - r / 4, -.6), { ...o, flip: true, shade: () => .6 });
    C.rope(u => at(u, 1, .2), () => 1.1, { slot: TRIM, closed: false, seg: 30, round: 6, weight });
  };
  /** Shoulder cape. */
  const mantle = (y1, { slot = DYE, folds = 8, point = 8, drop = 0, d = 2.5, inset = 0 } = {}) => {
    const rows = 9, weight = p => yoke(p[0]), soft = t => ss(.35, 1, t);
    const at = (u, t, e) => {
      const a = u * TAU, s = Math.sin(a), c = Math.cos(a), f = Math.cos(folds * a) * soft(t) * 2 + e, rx = lerp(13 * wide, chest[1] + 18.5, Math.pow(t, .57)), rz = lerp(12.5, chest[2] + 14, Math.pow(t, .7));
      return [s * (rx + f), lerp(208, y1, t * t * .62 + t * .38) + 2 * s * s * Math.sin(t * Math.PI) - point * Math.pow(Math.max(0, c), 4) * t - drop * Math.pow(Math.max(0, -c), 2) * t, -4 + c * (rz + f) + inset * Math.max(0, -c) ** 2 * t];
    };
    C.loft(rows, 56, (u, r) => at(u, r / (rows - 1), d), { slot, weight, shade: (u, r) => 1.12 - .24 * r / (rows - 1) + .14 * Math.cos(folds * u * TAU) * soft(r / (rows - 1)) });
    C.loft(rows, 56, (u, r) => at(u, r / (rows - 1), d - 1.2), { slot, weight, flip: true, shade: () => .4 });
    C.rope(u => at(u, 1, d), () => 1.35, { slot: TRIM, seg: 56, round: 6, weight });
  };
  /** Thick roll of cloth round the neck: a scarf, or the rim of a lowered hood (back > front). */
  const roll = (front, back, { slot = DYE, y = 203, rx = 15 } = {}) =>
    C.rope(u => { const a = u * TAU, c = Math.cos(a); return [Math.sin(a) * rx * wide, y - 3 * c + .8 * Math.cos(a * 3), -4.5 + c * 14]; },
      u => lerp(back, front, .5 + .5 * Math.cos(u * TAU)) * (1 + .07 * Math.cos(u * TAU * 7)), { slot, seg: 44, round: 10, weight: () => [TORSO, .8, NECK, .2], shade: u => 1 + .13 * Math.cos(u * TAU * 7) });
  const hood = () => { // lowered, hanging behind
    roll(4, 8.5);
    C.loft(8, 24, (u, r) => { const a = u * TAU, t = r / 7, w = Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.2))); // a flat pocket narrowing to a soft point
      return [Math.sin(a) * 20 * wide * w, 203 - 31 * t, -25 - 3 * Math.sin(t * Math.PI) + Math.cos(a) * (3 + 6 * w)]; }, { slot: DYE, weight: still, shade: (u, r) => 1.1 - .3 * r / 7 + .1 * Math.cos(u * TAU * 4) });
  };
  const pauldron = (side, { slot = STEEL, n = 3, s = 1 } = {}) => {
    const w = pad(side);
    for (let k = n - 1; k >= 0; k--) {
      const c = [side * (chest[1] + 5.5 + k * 6), 194 - k * 3.6, -4], R = [(16 - k * 1.4) * s, (13.5 - k) * s, (18 - k * 1.5) * s], tilt = -side * (.32 + k * .24), ct = Math.cos(tilt), st = Math.sin(tilt);
      C.blob(c, R, { slot, weight: w, tilt, to: 1.62, rows: 7, seg: 22, shade: 1.05 - k * .07 });
      C.rope(u => { const x = Math.sin(u * TAU) * R[0]; return [c[0] + x * ct, c[1] + x * st, c[2] + Math.cos(u * TAU) * R[2]]; }, () => 1.25, { slot: TRIM, seg: 24, round: 6, weight: () => w });
    }
  };
  /** Back quiver with five arrows. */
  const quiver = () => {
    const z = chest[3] - 11, A = new T.Vector3(17, 206, z - 1), B = new T.Vector3(-13, 145, z + 1), D = B.clone().sub(A).normalize(), X = new T.Vector3(0, 0, 1), Y = new T.Vector3().crossVectors(X, D);
    const round = (p, a, R) => p.addScaledVector(X, Math.cos(a) * R).addScaledVector(Y, Math.sin(a) * R).toArray();
    const tube = (rows, o) => C.loft(rows.length, 16, (u, r) => round(A.clone().lerp(B, rows[r][0]), u * TAU, rows[r][1]), { weight: still, ...o });
    tube([[.1, 6], [0, 7.4], [.02, 8.4], [.1, 8.2], [.5, 7.4], [.95, 6.4], [1, 4.5], [1, 0]], { slot: LEATHER, shade: (u, r) => r < 1 ? .35 : 1.1 - .03 * r });
    tube([[.1, 0], [.1, 6.5]], { slot: LEATHER, shade: () => .3 });
    for (const t of [.03, .8]) tube([[t, 7], [t, 9], [t + .07, 9], [t + .07, 7]], { slot: TRIM });
    if (armorNames.includes(char)) {
      // Flared throat, inset enamel and a split finial facing the chase camera.
      tube([[0,7.5],[0,10.5],[.07,10.2],[.18,8.4],[.2,7.5]], {slot:STEEL});
      tube([[0,9.5],[0,11],[.033,11],[.04,9.8]], {slot:TRIM});
      tube([[.84,7],[.84,9.3],[.96,7.5],[1.04,3.1],[1.04,0]], {slot:STEEL});
      for (const side of [-1,1]) {
        const path=t=>round(A.clone().lerp(B,t),Math.PI+side*(.14+.76*Math.abs(Math.sin(t*TAU))),9.1-t);
        C.rope(path,()=>.82,{slot:TRIM,weight:still,seg:20,round:5,closed:false});
      }
      const p=A.clone().lerp(B,.51); p.z-=8.5;
      C.blob(p.toArray(),[5,9,2],{slot:TRIM,weight:still(),tilt:-.46,pow:1.65,rows:5,seg:8});
      p.z-=1.3;
      C.blob(p.toArray(),[3,6,2],{slot:SHIRT,weight:still(),tilt:-.46,pow:1.65,rows:5,seg:8});
    } else tube([[.42, 7], [.42, 8.6], [.5, 8.6], [.5, 7]], { slot: DYE });
    for (const [x, q, o] of [[0, 3.2, 0], [2.8, -1.8, .03], [-3, -1.6, -.03], [.4, -.4, .07], [-3.4, 2.4, .05]]) {
      const base = A.clone().addScaledVector(X, x).addScaledVector(Y, q), dir = D.clone().multiplyScalar(-19 - o * 60);
      C.loft(2, 6, (u, r) => round(base.clone().addScaledVector(dir, 1 - r), u * TAU, .55), { slot: SHIRT, weight: still, shade: () => .8 });
      for (let k = 0; k < 3; k++) {
        const a = k * TAU / 3 + x, n = X.clone().multiplyScalar(Math.cos(a)).addScaledVector(Y, Math.sin(a)), thick = new T.Vector3().crossVectors(D, n);
        for (const s of [1, -1]) C.loft(4, 1, (u, r) => base.clone().addScaledVector(dir, [.97, .86, .6, .48][r]).addScaledVector(n, u * [.3, 2.9, 2.9, .3][r]).addScaledVector(thick, s * .12).toArray(), { slot: FLETCH, closed: false, flip: s < 0, weight: still });
      }
    }
  };
  /** Cloth strip hanging from the belt. */
  const ribbon = (a, y0, y1, w, { slot = DYE, d = 3 } = {}) => {
    const n = 9, weight = p => skirt(p[0], p[1]);
    const at = (u, t, e) => { const p = on(a, lerp(y0, y1, t), d + e + 1.6 * Math.sin(t * 5 + u * 2)), x = (u - .5) * w * (1 + .35 * t); return [p[0] + x * Math.cos(a), p[1] - 3 * t * Math.abs(u - .5), p[2] - x * Math.sin(a)]; };
    for (const f of [false, true]) C.loft(n, 5, (u, r) => at(u, r / (n - 1), f ? -.5 : .5), { slot, closed: false, flip: f, weight, shade: (u, r) => (f ? .5 : 1.08) - .2 * r / (n - 1) + .12 * Math.cos(u * 9) });
    C.rope(u => at(u, 1, 0), () => 1, { slot: TRIM, closed: false, seg: 5, round: 6, weight });
  };
  const gem = (y, r, d) => { const p = on(0, y, d), w = [TORSO, 1]; C.blob(p, [r, r, 2.4], { slot: TRIM, weight: w, seg: 18 }); C.blob([0, y, p[2] + 1.4], [r * .6, r * .6, 1.8], { slot: DARK, weight: w, shade: 1.5 }); };

  /* ---------- one outfit per class ---------- */
  let bare = () => false, guard = 84; // arm skin left uncovered (hands always are)
  if (char === 'Rogue') {
    shell(207, 92, { slot: DARK, folds: 7, hem: null });
    shell(178, 84, { from: .5, to: TAU - .5, d: 2.2, folds: 8, wave: 3, gather: 116 });
    sleeves({ slot: DARK, puff: 1.4 }); bracers({ x0: 80, rim: LEATHER });
    legs({ top: 66, baggy: 1.2, cuff: DYE, rim: null });
    belt(126, 7); belt(116, 5, { d: 6.5, buckle: false }); pouch(1.15); pouch(-1.05, 116, .85);
    strap(1, { studs: true, d: 3.8 }); hood(); roll(6.5, 6, { y: 205, rx: 14 }); ribbon(2.6, 126, 66, 9); pauldron(-1, { slot: LEATHER, n: 2, s: .9 });
  } else if (armorNames.includes(char)) {
    const sleeveless = forgeArmor(C, char, form, { M, on, cling, chest, armRing, sleeves, showHelmet });
    if (sleeveless) { bare = x => x > 45; guard = 79; }
  } else if (char === 'Warrior') {
    shell(207, 84, { folds: 10, deep: 1.8, hemW: 3.4 });
    C.loft(9, 40, (u, r) => on(u * TAU, [204, 200, 192, 182, 170, 158, 146, 138, 137][r], [.4, 3, 4.4, 5.2, 5, 4.2, 3.4, 3.6, .4][r]), { slot: STEEL, weight: cling, shade: (u, r) => 1.12 - .035 * r + .08 * Math.cos(u * TAU) });
    for (const y of [152, 141]) C.loft(4, 40, (u, r) => on(u * TAU, y - [0, 0, 2.4, 2.4][r], [2, 5.2, 5.2, 2][r]), { slot: TRIM, weight: cling });
    gem(176, 6.5, 6); sleeves({ x1: 70, puff: 3, slot: DYE, cuff: TRIM }); bracers({ x0: 80, x1: 119, slot: STEEL, e: 3 }); pauldron(1); pauldron(-1); bare = x => x > 66; guard = 80;
    for (const a of [-.95, .95, 2.2, -2.2]) for (let k = 2; k >= 0; k--) C.loft(5, 8, (u, r) => on(a + (u - .5) * .72, 121 - k * 9 - [0, .4, 5, 10, 10.6][r], 6 - k * .7 + [-2, 0, .4, 0, -2][r]), { closed: false, slot: STEEL, weight: cling, shade: (u, r) => [1.25, 1.25, 1, .85, .7][r] });
    legs({ top: 60, boot: STEEL, cuff: STEEL }); belt(127, 9, { rim: TRIM, d: 3.6 }); roll(4.5, 5, { y: 205 }); ribbon(0, 122, 72, 15, { d: 5 }); strap(1, { d: 5.6 });
  } else if (char === 'Wizard') {
    cape = 5.5;
    shell(207, 24, { folds: 9, deep: 2.4, hemW: 5 }); shell(172, 34, { slot: DARK, from: -.3, to: .3, d: 2.6, folds: 2, deep: .4, hemW: 4 });
    sleeves({ x0: 70, x1: 115, puff: 1 }); sleeves({ x1: 110, slot: DYE, puff: 2.2, bell: 9, cuff: TRIM });
    legs({ top: 30, strap: false, rim: null, from: 76 }); belt(127, 7, { rim: TRIM }); pouch(1.2); mantle(181, { slot: DARK, point: 10 }); collar(13, { out: 6, open: .55 }); strap(1, { d: 3 });
    ribbon(-.5, 124, 74, 5, { slot: SHIRT, d: 4.4 }); ribbon(.36, 124, 80, 5, { slot: SHIRT, d: 4.4 }); gem(183, 5, 9);
  } else if (char === 'Monk') {
    shell(207, 88, { folds: 8, deep: 1.8, hemW: 3.4 }); bracers({ x0: 78, slot: SHIRT, rim: SHIRT, e: 1.8 }); bare = x => x > 36; guard = 78;
    for (const s of [1, -1]) {
      C.loft(5, 22, (u, r) => armRing(s, [24, 30, 36, 43, 41][r], [2, 4, 5, 6, 2][r])(u), { slot: DYE, weight: p => arm(p[0]), flip: true, shade: (u, r) => 1.15 - .1 * r });
      C.loft(4, 18, (u, r) => on(s * lerp(.95, -.5, u), lerp(197, 133, Math.pow(u, .85)) - [0, 0, 8, 8][r], [.2, 1.7, 1.7, .2][r] + (s > 0 ? .9 : 0)), { slot: SHIRT, closed: false, flip: s > 0, weight: cling, shade: (u, r) => 1.05 - .05 * r });
    }
    legs({ top: 42, baggy: 6, strap: false, cuff: SHIRT, rim: null }); belt(127, 13, { slot: DARK, buckle: false, d: 3 });
    C.rope(u => on(u * TAU, 127, 4), () => 1.7, { slot: TRIM, seg: 48, round: 7, weight: trunk });
    ribbon(.45, 126, 78, 8, { slot: DARK, d: 5 }); ribbon(.2, 126, 86, 7, { slot: DARK, d: 6 }); strap(1, { d: 3 });
    for (let k = 0; k < 24; k++) { // prayer beads
      const a = k / 24 * TAU, c = Math.cos(a), f = Math.max(0, c);
      C.blob([Math.sin(a) * (19 + 3 * f) * wide, 203 - 15 * Math.pow(f, 1.5), c > 0 ? lerp(3, chest[2] + 7, Math.pow(c, .7)) : 3 + c * 23], [2.9, 2.9, 2.9], { slot: k % 12 ? LEATHER : TRIM, shade: 1.15, weight: [TORSO, 1], seg: 9, rows: 6 });
    }
  } else if (char === 'Cleric') {
    cape = 5.5;
    shell(207, 46, { folds: 9, deep: 2, hemW: 4 }); for (const a of [0, Math.PI]) shell(186, 40, { slot: SHIRT, from: a - .42, to: a + .42, d: 2.6, folds: 2, deep: .3, hemW: 5 });
    sleeves({ x1: 89, slot: DYE, puff: 3 }); bracers({ slot: STEEL }); legs({ top: 40, rim: null, from: 80 }); belt(127, 8, { rim: TRIM, d: 4 }); mantle(184, { slot: SHIRT, point: 12, folds: 6, d: 1.5 }); collar(9); pouch(1.25, 118, 1.05); strap(1, { d: 3 });
    const p = on(0, 156, 4.4), w = [TORSO, 1]; C.blob(p, [7, 7, 1.8], { slot: TRIM, weight: w, seg: 20 }); // sun emblem
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; C.blob([Math.sin(a) * 9.6, 156 + Math.cos(a) * 9.6, p[2] - .2], [1.4, 3.4, 1.2], { slot: TRIM, weight: w, tilt: -a, seg: 6, rows: 5 }); }
  } else { // Ranger, and anyone else
    cape = 5.5;
    shell(207, 88, { slot: SHIRT, folds: 8, deep: 1.2, hem: null }); shell(198, 82, { d: 1.8, folds: 8, deep: 1.8, wave: 2.5, from: .2, to: TAU - .2, hemW: 3 });
    for (let k = 0; k < 5; k++) for (const s of [1, -1]) C.rope(u => on(lerp(-.24, .24, u) * s, 174 - k * 8 - 6 * u, 3.4), () => .75, { slot: LEATHER, closed: false, seg: 5, round: 5, weight: cling });
    sleeves({ puff: 3 }); bracers(); legs({ top: 60 }); belt(126, 8); pouch(1.1); pouch(-1.2, 119, .9); strap(1, { d: 3.2 });
    mantle(184, { point: 5, drop: 6 }); hood(); C.blob([0, 196, chest[2] + 6], [4, 4.6, 1.8], { slot: TRIM, weight: [TORSO, 1] });
  }
  quiver();
  body.userData.elfDetails?.(C, {SHIRT, DYE});
  return merge(body, C, x => bare(x) && !(x > guard + 4 && x < 112), char === 'Warrior' ? STEEL : LEATHER);
}

/** Uncovered body + boots' feet + clothes in one geometry. */
function merge(body, C, bare, sole) {
  const A = body.attributes, N = A._panel, P = A.position, J = four(A.skinIndex), W = four(A.skinWeight), old = body.index.array, map = new Map(), tris = [], out = { p: [], uv: [], n: [], s: [], j: [], w: [] };
  // panel: 0 body, 1 head/hair/tail, 2-6 the classic look's clothes, 7-8 shoes
  const covered = i => { const x = Math.abs(P.getX(i)); return N.getX(i) < .5 && !(x >= 115 || bare(x)) && (P.getY(i) < 200 || (x > 12.5 && P.getY(i) < 208)); };
  const take = i => {
    if (map.has(i)) return map.get(i);
    const k = out.n.length, n = N.getX(i); map.set(i, k);
    const hair=C.tuckHair && n===1 && P.getY(i)>128 && A.uv.getX(i)<.25 && A.uv.getY(i)>.75;
    if(hair) out.p.push(...C.tuckHair([P.getX(i),P.getY(i),P.getZ(i)]));
    else out.p.push(P.getX(i), P.getY(i), P.getZ(i));
    out.uv.push(A.uv.getX(i), A.uv.getY(i));
    const eye = body.userData.faceShade && n === 1 && A.uv.getX(i) > .76 && P.getY(i) > 225;
    out.n.push(n > 7.5 ? LEATHER : n > 6.5 ? sole : eye ? 2 : 1);
    out.s.push(n > 7.5 ? .35 : (body.userData.faceShade?.[i] ?? 1));
    for (let c = 0; c < 4; c++) { out.j.push(J[i * 4 + c]); out.w.push(W[i * 4 + c]); }
    return k;
  };
  for (let t = 0; t < old.length; t += 3) {
    const [a, b, c] = [old[t], old[t + 1], old[t + 2]], n = N.getX(a);
    if ((n > 1.5 && n < 6.5) || (covered(a) && covered(b) && covered(c))) continue;
    tris.push(take(a), take(b), take(c));
  }
  const off = out.n.length, g = new T.BufferGeometry();
  for (const k of C.i) tris.push(k + off);
  const put = (name, a, b, size) => { const r = new Float32Array(a.length + b.length); r.set(a); r.set(b, a.length); g.setAttribute(name, new T.BufferAttribute(r, size)); };
  put('position', out.p, C.p, 3); put('uv', out.uv, C.uv || new Float32Array(C.n.length * 2), 2); put('_panel', out.n, C.n, 1); put('_shade', out.s, C.s, 1); put('skinIndex', out.j, C.j, 4); put('skinWeight', out.w, C.w, 4);
  g.setIndex(tris); g.computeVertexNormals(); soften(g, off);
  return roundHair(g);
}

/** Average normals across texture seams on the body (first `count` vertices): skin and hair turn smooth, creases over 70 degrees stay. */
function soften(g, count) {
  const P = g.attributes.position, N = g.attributes.normal, at = new Map(), src = N.array.slice();
  for (let i = 0; i < count; i++) {
    const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 50)).join();
    if (at.has(k)) at.get(k).push(i); else at.set(k, [i]);
  }
  for (const q of at.values()) if (q.length > 1) for (const i of q) {
    const n = [0, 0, 0];
    for (const j of q) if (src[i * 3] * src[j * 3] + src[i * 3 + 1] * src[j * 3 + 1] + src[i * 3 + 2] * src[j * 3 + 2] > .34) for (let c = 0; c < 3; c++) n[c] += src[j * 3 + c];
    const l = Math.hypot(...n) || 1; N.setXYZ(i, n[0] / l, n[1] / l, n[2] / l);
  }
}

/** Split every hair triangle in four and push the new points out along the normals, so locks get a round outline. */
function roundHair(g) {
  const A = g.attributes, idx = g.index.array, names = Object.keys(A), data = {}, tris = [], mid = new Map();
  for (const n of names) data[n] = Array.from(A[n].array);
  const hair = i => A._panel.array[i] < 1.5 && A.uv.array[i * 2] < .25 && A.uv.array[i * 2 + 1] > .75; // the hair tile of the atlas
  const P = data.position, N = data.normal;
  const split = (a, b) => {
    const key = a < b ? a + '_' + b : b + '_' + a;
    if (mid.has(key)) return mid.get(key);
    const k = data._panel.length; mid.set(key, k);
    for (const n of names) { const s = A[n].itemSize, d = data[n]; for (let c = 0; c < s; c++) d.push(n === 'skinIndex' ? d[a * s + c] : (d[a * s + c] + d[b * s + c]) / 2); }
    for (let c = 0; c < 4; c++) data.skinWeight[k * 4 + c] = data.skinWeight[a * 4 + c]; // same bones as one end
    let pa = 0, pb = 0; // distance of the midpoint below each end's tangent plane
    for (let c = 0; c < 3; c++) { const m = P[k * 3 + c]; pa += (m - P[a * 3 + c]) * N[a * 3 + c]; pb += (m - P[b * 3 + c]) * N[b * 3 + c]; }
    for (let c = 0; c < 3; c++) P[k * 3 + c] -= .38 * (pa * N[a * 3 + c] + pb * N[b * 3 + c]);
    return k;
  };
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2];
    if (!(hair(a) && hair(b) && hair(c))) { tris.push(a, b, c); continue; }
    const ab = split(a, b), bc = split(b, c), ca = split(c, a); tris.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  const out = new T.BufferGeometry();
  for (const n of names) out.setAttribute(n, new T.BufferAttribute(new Float32Array(data[n]), A[n].itemSize));
  out.setIndex(tris); return out;
}
