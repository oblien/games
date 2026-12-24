// skins.js: the paint a weapon can wear. Every pattern is drawn here by code into a small seamless picture the first
// time it is worn; the gun's material lays it over the painted parts by position (models.js gunMaterial) and lets the
// metal through where the gun is worn.
//
// Exported API
//   SKINS               [{ id, name, tier, price, note, tile, rough, metal, wear, along, tint, texture() }, ...]
//     tier              0 standard, 1 field, 2 rare, 3 epic, 4 legendary (SKIN_TIERS: name and colour)
//     tile              metres one picture covers on the gun          along   once from muzzle to butt instead
//     for               the one weapon it is made for; without it the skin fits every weapon
//     rough, metal      of the paint itself                           wear    how much of the gun's wear shows
//   skinById(id) -> row | null
//   skinSwatch(id, w, h) -> canvas        the pattern alone, for a small picture in a list

import { THREE } from '../three.js';
import { wp_replacement } from '../sim/weapons.js';

export const SKIN_TIERS = [
  { name: 'Standard', color: '#9fb0a6' },
  { name: 'Field', color: '#58c98a' },
  { name: 'Rare', color: '#4aa8ff' },
  { name: 'Epic', color: '#b57bff' },
  { name: 'Legendary', color: '#ffb638' },
];

const SIZE = 512;
const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

function hash(x, y, s) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const wrap = (i, n) => ((i % n) + n) % n;
// smooth noise that repeats after fx, fy cells
function noise(u, v, fx, fy, s) {
  const x = u * fx;
  const y = v * fy;
  const i = Math.floor(x);
  const j = Math.floor(y);
  let a = x - i;
  let b = y - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  const i0 = wrap(i, fx);
  const i1 = wrap(i + 1, fx);
  const j0 = wrap(j, fy);
  const j1 = wrap(j + 1, fy);
  return mix(mix(hash(i0, j0, s), hash(i1, j0, s), a), mix(hash(i0, j1, s), hash(i1, j1, s), a), b);
}
function fbm(u, v, fx, fy, s, oct) {
  let sum = 0;
  let w = 0.5;
  let t = 0;
  for (let k = 0; k < oct; k++) {
    sum += noise(u, v, fx << k, fy << k, s + k * 17) * w;
    t += w;
    w *= 0.5;
  }
  return sum / t;
}
// the nearest two points of a scatter: distances in cells, and the cell's own number
function cells(u, v, n, s, out) {
  const x = u * n;
  const y = v * n;
  const i = Math.floor(x);
  const j = Math.floor(y);
  let d1 = 9;
  let d2 = 9;
  let id = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const a = wrap(i + dx, n);
      const b = wrap(j + dy, n);
      const px = i + dx + hash(a, b, s);
      const py = j + dy + hash(a, b, s + 5);
      const d = Math.hypot(px - x, py - y);
      if (d < d1) { d2 = d1; d1 = d; id = hash(a, b, s + 9); } else if (d < d2) d2 = d;
    }
  }
  out[0] = d1;
  out[1] = d2;
  out[2] = id;
  return out;
}
const tmp = [0, 0, 0];

// blotches: bands of colour cut out of noises laid over each other
function blotches(colours, cuts, fx, fy, seed, oct, rag) {
  const c = colours.map(hex);
  return (u, v) => {
    const e = rag ? (noise(u, v, 96, 96, seed + 70) - 0.5) * rag : 0;
    let out = c[0];
    for (let k = 1; k < c.length; k++) {
      const n = fbm(wrap1(u + k * 0.37), wrap1(v + k * 0.61), fx, fy, seed + k * 31, oct) + e;
      const t = step(cuts[k - 1] - 0.006, cuts[k - 1] + 0.006, n);
      if (t > 0) out = blend(out, c[k], t);
    }
    return out;
  };
}
const wrap1 = (x) => x - Math.floor(x);
const solid = (h, grain) => {
  const c = hex(h);
  return (u, v) => {
    const k = 1 + (noise(u, v, 160, 160, 3) - 0.5) * (grain || 0.1) + (fbm(u, v, 4, 4, 9, 3) - 0.5) * 0.12;
    return [c[0] * k, c[1] * k, c[2] * k];
  };
};

const PAINT = {
  tan: solid('#a98f68'),
  olive: solid('#55603a'),
  white: solid('#d6d8d4', 0.05),
  red: solid('#8d1f1c', 0.06),
  woodland: blotches(['#4d5a34', '#2b3a22', '#6a5436', '#15170f'], [0.5, 0.57, 0.62], 4, 5, 11, 4, 0.02),
  arid: blotches(['#a88f67', '#6f7048', '#7c5a3c', '#d1bf98', '#3a3325'], [0.52, 0.58, 0.63, 0.66], 4, 6, 23, 4, 0.03),
  snow: blotches(['#dfe3e4', '#aab4ba', '#6d7a83', '#2f383f'], [0.53, 0.6, 0.66], 5, 5, 37, 3, 0.0),
  tiger: (() => {
    const a = hex('#6d7440');
    const b = hex('#1b1c12');
    const c = hex('#4a3a22');
    return (u, v) => {
      const w = fbm(u, v, 3, 4, 5, 3);
      const s = Math.sin((v * 7 + w * 1.9) * TAU);
      const t = Math.sin((v * 7 + 0.31 + fbm(u, v, 4, 4, 15, 3) * 1.8) * TAU);
      const cut = noise(u, v, 7, 5, 8) * 0.9;
      return blend(blend(a, c, step(0.35, 0.42, t - cut * 0.3)), b, step(0.3, 0.37, s - cut * 0.55));
    };
  })(),
  digital: (() => {
    const c = ['#5d6b45', '#33402a', '#8a8158', '#141a12'].map(hex);
    return (u, v) => {
      const n = 64;
      const x = (Math.floor(u * n) + 0.5) / n;
      const y = (Math.floor(v * n) + 0.5) / n;
      const a = fbm(x, y, 5, 6, 41, 4);
      const b = fbm(x, y, 6, 7, 57, 4);
      const d = fbm(x, y, 9, 9, 73, 3);
      return d > 0.66 ? c[3] : b > 0.58 ? c[2] : a > 0.52 ? c[1] : c[0];
    };
  })(),
  splinter: (() => {
    const c = ['#7d868b', '#3a4247', '#b9c0c2', '#171b1e'].map(hex);
    return (u, v) => {
      cells(wrap1(u + v), v, 7, 91, tmp);
      return c[Math.floor(tmp[2] * 4) % 4];
    };
  })(),
  carbon: (u, v) => {
    const n = 48;
    const x = u * n;
    const y = v * n;
    const i = Math.floor(x);
    const j = Math.floor(y);
    const warp = wrap(i - j, 4) < 2;                 // a two by two twill
    const f = warp ? wrap1(x) : wrap1(y);
    const k = 0.35 + 0.65 * Math.sin(f * Math.PI);
    const g = (warp ? 0.135 : 0.062) * k + 0.018;
    return [g, g * 1.02, g * 1.06];
  },
  cobalt: (() => {
    const a = hex('#0b1f4d');
    const b = hex('#2f7bff');
    const k = hex('#04070f');
    return (u, v) => {
      // hexagons, some of them lit
      const nx = 12;
      const ny = 14;
      const y = v * ny;
      const row = Math.floor(y);
      let best = 9;
      let second = 9;
      let id = 0;
      for (let r = row - 1; r <= row + 1; r++) {
        const off = wrap(r, 2) * 0.5;
        const x = u * nx - off;
        for (let q = Math.floor(x) - 1; q <= Math.floor(x) + 1; q++) {
          const d = Math.hypot((x - q - 0.5), (y - r - 0.5) * 0.866);
          if (d < best) { second = best; best = d; id = hash(wrap(q, nx), wrap(r, ny), 3); } else if (d < second) second = d;
        }
      }
      const edge = step(0.10, 0.05, second - best);
      return blend(blend(a, b, id * id * id), k, edge);
    };
  })(),
  damascus: (u, v) => {
    const w = fbm(u, v, 4, 6, 7, 4) * 2.4 + fbm(u, v, 9, 12, 19, 2) * 0.5;
    const s = 0.5 + 0.5 * Math.sin((v * 9 + w * 3) * TAU);
    const g = mix(0.20, 0.74, step(0.28, 0.74, s)) * (0.94 + 0.12 * noise(u, v, 200, 200, 4));
    return [g, g * 0.985, g * 0.96];
  },
  gold: (() => {
    const c = hex('#ffc04a');
    const d = hex('#a8701c');
    return (u, v) => {
      // engraved scrolls
      cells(u, v, 6, 61, tmp);
      const s = Math.sin(tmp[0] * 26);
      const line = step(0.80, 0.97, s);
      return blend(c, d, line * 0.75 + noise(u, v, 4, 220, 2) * 0.12);
    };
  })(),
  violet: (u, v) => {
    const k = fbm(u, v, 3, 3, 33, 3);
    return blend(hex('#3a0f86'), hex('#b23cff'), step(0.25, 0.75, k));
  },
  topo: (() => {
    const a = hex('#0a1512');
    const b = hex('#35e08a');
    return (u, v) => {
      const h = fbm(u, v, 3, 3, 51, 4) * 15;
      const d = Math.abs(wrap1(h) - 0.5) * 2;
      const gx = Math.abs(fbm(wrap1(u + 1 / SIZE), v, 3, 3, 51, 4) * 15 - h) + Math.abs(fbm(u, wrap1(v + 1 / SIZE), 3, 3, 51, 4) * 15 - h);
      const line = step(gx * 3.2 + 0.02, gx * 1.2, 1 - d);
      const heavy = Math.floor(h) % 4 === 0 ? 1 : 0.5;
      return blend(a, b, line * heavy);
    };
  })(),
  scales: (() => {
    const a = hex('#1c0605');
    const b = hex('#d5361b');
    const c = hex('#ffab3d');
    return (u, v) => {
      const n = 14;
      const x = u * n;
      const y = v * n;
      let shade = 0;
      let warm = 0;
      for (let r = Math.floor(y) + 1; r >= Math.floor(y) - 1; r--) {
        const off = wrap(r, 2) * 0.5;
        const q = Math.floor(x - off + 0.5);
        const dx = x - off - q;
        const dy = y - r;
        const d = Math.hypot(dx, dy * 0.8);
        if (d < 0.6 && dy > -0.2) {
          shade = 1 - step(0.15, 0.6, d);
          warm = hash(wrap(q, n), wrap(r, n), 12);
          shade = shade * 0.9 + (d > 0.52 ? -0.1 : 0.1);
          break;
        }
      }
      return blend(blend(a, b, clamp(shade * 1.2)), c, clamp(shade - 0.45) * (0.4 + warm));
    };
  })(),
  circuit: (() => {
    const a = hex('#060b12');
    const b = hex('#0d2230');
    const g = hex('#25e6ff');
    return (u, v) => {
      const n = 22;
      const x = u * n;
      const y = v * n;
      const i = Math.floor(x);
      const j = Math.floor(y);
      const fx = x - i - 0.5;
      const fy = y - j - 0.5;
      const r = hash(i, j, 7);
      let d = 1;
      if (r < 0.34) d = Math.abs(fy);
      else if (r < 0.52) d = Math.abs(fx);
      else if (r < 0.68) d = Math.abs(fx + fy) * 0.707;
      else if (r < 0.84) d = Math.abs(fx - fy) * 0.707;
      let k = 1 - step(0.05, 0.09, d);
      if (hash(i, j, 8) > 0.78) { const q = Math.hypot(fx, fy); k = Math.max(k, 1 - step(0.2, 0.25, q)) * step(0.06, 0.1, q); }
      return blend(blend(a, b, noise(u, v, 22, 22, 2)), g, k * 0.95);
    };
  })(),
  // once along the gun: red hot at the muzzle end, through violet and blue, to steel
  tempered: (u, v) => {
    const t = clamp(u + (fbm(u, v, 5, 5, 3, 4) - 0.5) * 0.22);
    const s = [[0, hex('#f5d58a')], [0.2, hex('#d9792b')], [0.38, hex('#a3268a')], [0.56, hex('#3a3fd0')], [0.74, hex('#3fb0d6')], [1, hex('#a9b4ba')]];
    for (let k = 1; k < s.length; k++) if (t <= s[k][0]) return blend(s[k - 1][1], s[k][1], (t - s[k - 1][0]) / (s[k][0] - s[k - 1][0]));
    return s[s.length - 1][1];
  },
};

// The skins made for one weapon each are cut from these: a pattern with its colours handed in.
const MAKE = {
  // tongues of fire running back from the muzzle (along the gun)
  flames: (bg, ...cs) => { const b = hex(bg); const c = cs.map(hex); return (u, v) => {
    let out = blend(b, [b[0] * 0.6, b[1] * 0.6, b[2] * 0.6], noise(u, v, 60, 60, 5));
    for (let k = 0; k < c.length; k++) {
      const n = fbm(u, v, 5, 4 + k, 71 + k * 9, 4);
      const reach = 0.82 - k * 0.2 - Math.abs(wrap1(v * (3 + k) + k * 0.37 + (n - 0.5) * 0.5) - 0.5) * 0.9 + (n - 0.5) * 0.5;
      out = blend(out, c[k], step(0, 0.035, reach - u));
    }
    return out; }; },
  // bright cracks between dark plates
  cracks: (a, b, g, n, w) => { const A = hex(a); const B = hex(b); const G = hex(g); return (u, v) => {
    const du = (fbm(u, v, 8, 8, 3, 3) - 0.5) * 0.09;
    const dv = (fbm(u, v, 8, 8, 13, 3) - 0.5) * 0.09;
    cells(wrap1(u + du), wrap1(v + dv), n, 21, tmp);
    const e = tmp[1] - tmp[0];
    const base = blend(A, B, tmp[2] * 0.8 + noise(u, v, 90, 90, 7) * 0.2);
    return blend(blend(base, [G[0] * 0.45, G[1] * 0.45, G[2] * 0.45], step(w * 3.2, 0, e) * 0.7), G, step(w, w * 0.35, e)); }; },
  // straight bands on the slant; cuts: where each colour ends, 0..1
  bands: (cs, cuts, nu, nv, rag) => { const c = cs.map(hex); return (u, v) => {
    const t = wrap1(u * nu + v * nv + (rag ? (fbm(u, v, 7, 7, 4, 3) - 0.5) * rag : 0));
    let k = 0;
    while (k < cuts.length && t > cuts[k]) k++;
    const g = 1 + (noise(u, v, 130, 130, 6) - 0.5) * 0.1;
    return c[k % c.length].map((x) => x * g); }; },
  // fans of arcs laid over each other
  fans: (a, b, l, n) => { const A = hex(a); const B = hex(b); const L = hex(l); return (u, v) => {
    const x = u * n;
    const y = v * n * 2;
    for (let r = Math.floor(y); r <= Math.floor(y) + 2; r++) {
      const off = wrap(r, 2) * 0.5;
      const q = Math.floor(x - off + 0.5);
      const d = Math.hypot(x - off - q, (y - r) * 0.5) * 2;
      if (d < 1 && y <= r) {
        const ring = Math.abs(wrap1(d * 4) - 0.5);
        return blend(blend(A, B, (1 - d) * 0.9), L, step(0.2, 0.08, ring));
      }
    }
    return A; }; },
  // veins through stone
  marble: (a, b, g, s) => { const A = hex(a); const B = hex(b); const G = hex(g); return (u, v) => {
    const n = fbm(u, v, 3, 3, s, 5);
    const m = fbm(wrap1(u + 0.4), v, 4, 4, s + 40, 5);
    const vein = 1 - step(0.0, 0.03, Math.abs(n - 0.5));
    const fine = 1 - step(0.0, 0.012, Math.abs(m - 0.5));
    return blend(blend(blend(A, B, step(0.35, 0.75, m)), B, vein * 0.5), G, Math.max(fine, vein * 0.45)); }; },
  // paint thrown at it
  splash: (bg, ...cs) => { const b = hex(bg); const c = cs.map(hex); return (u, v) => {
    let out = b;
    for (let k = 0; k < c.length * 2; k++) {
      const n = 4 + k * 3;
      cells(wrap1(u + (fbm(u, v, 10, 10, 30 + k, 3) - 0.5) * 0.12), wrap1(v + (fbm(u, v, 10, 10, 50 + k, 3) - 0.5) * 0.12), n, 81 + k * 7, tmp);
      if (tmp[2] > 0.45) out = blend(out, c[k % c.length], step(0.36, 0.33, tmp[0]));
    }
    return out; }; },
  // arrows pointing to the muzzle (along) or tiled
  chevrons: (cs, n, slope) => { const c = cs.map(hex); return (u, v) => {
    const t = wrap1(u * n + Math.abs(wrap1(v * 2) - 0.5) * slope);
    const i = Math.floor(t * c.length);
    const edge = Math.abs(wrap1(t * c.length) - 0.5) * 2;
    return blend(c[i % c.length], [0.02, 0.02, 0.02], step(0.9, 0.98, edge) * 0.6); }; },
  plaid: (bg, a, b) => { const B = hex(bg); const C = hex(a); const D = hex(b); return (u, v) => {
    const f = (x) => { const t = wrap1(x * 4); return [t > 0.12 && t < 0.46 ? 1 : 0, (t > 0.6 && t < 0.635) || (t > 0.72 && t < 0.755) ? 1 : 0]; };
    const x = f(u);
    const y = f(v);
    const weave = 0.9 + 0.1 * Math.sin((u + v) * 190 * TAU / 2);
    return blend(blend(B, C, (x[0] + y[0]) * 0.42), D, Math.max(x[1], y[1]) * 0.85).map((q) => q * weave); }; },
  nebula: (a, b, c, s) => { const A = hex(a); const B = hex(b); const C = hex(c); return (u, v) => {
    const n = fbm(u, v, 3, 3, s, 5);
    const m = fbm(wrap1(u + 0.5), v, 4, 4, s + 23, 5);
    let out = blend(blend(A, B, step(0.42, 0.72, n)), C, step(0.5, 0.78, m) * 0.85);
    for (const [k, w] of [[34, 0.05], [15, 0.085]]) { cells(u, v, k, s + k, tmp); if (tmp[2] > 0.55) out = blend(out, [1, 1, 1], step(w, w * 0.3, tmp[0])); }
    return out; }; },
  // petals or leaves let fall
  petals: (bg, ...cs) => { const b = hex(bg); const c = cs.map(hex); return (u, v) => {
    let out = b.map((x) => x * (0.9 + 0.2 * fbm(u, v, 5, 5, 2, 3)));
    for (let k = 0; k < 3; k++) {
      const n = 6 + k * 3;
      const x = u * n;
      const y = v * n;
      for (let j = Math.floor(y) - 1; j <= Math.floor(y) + 1; j++) for (let i = Math.floor(x) - 1; i <= Math.floor(x) + 1; i++) {
        const p = wrap(i, n);
        const q = wrap(j, n);
        if (hash(p, q, 60 + k) < 0.45) continue;
        const a = hash(p, q, 61 + k) * TAU;
        const dx = x - i - 0.2 - hash(p, q, 62 + k) * 0.6;
        const dy = y - j - 0.2 - hash(p, q, 63 + k) * 0.6;
        const r = dx * Math.cos(a) + dy * Math.sin(a);
        const s = -dx * Math.sin(a) + dy * Math.cos(a);
        const w = 0.2 * Math.sqrt(Math.max(0, 1 - (r / 0.46) ** 2)) * (1 - r * 0.7);
        if (Math.abs(r) < 0.46 && Math.abs(s) < w) out = blend(c[Math.floor(hash(p, q, 64 + k) * c.length) % c.length], b, Math.abs(s) < 0.012 ? 0.5 : Math.abs(s) / w * 0.22);
      }
    }
    return out; }; },
  wood: (a, b, s) => { const A = hex(a); const B = hex(b); return (u, v) => {
    const g = fbm(u, v, 2, 5, s, 4) * 7 + v * 5;
    const ring = 0.5 + 0.5 * Math.sin(g * TAU);
    const pore = noise(u, v, 12, 240, s + 3);
    return blend(A, B, clamp(ring * 0.6 + pore * 0.5 - 0.1)); }; },
  blueprint: (bg, l) => { const b = hex(bg); const L = hex(l); return (u, v) => {
    const line = (n, w) => Math.max(step(w, w * 0.4, Math.abs(wrap1(u * n) - 0.5) * 0 + Math.min(wrap1(u * n), 1 - wrap1(u * n)) / n), step(w, w * 0.4, Math.min(wrap1(v * n), 1 - wrap1(v * n)) / n));
    cells(u, v, 3, 14, tmp);
    const circ = Math.max(step(0.02, 0.008, Math.abs(tmp[0] - 0.28)), step(0.014, 0.005, Math.abs(tmp[0] - 0.16)));
    return blend(b, L, clamp(line(8, 0.0022) * 0.75 + line(32, 0.0014) * 0.22 + circ * 0.9)); }; },
  // rows of feathers, each with its quill
  feathers: (a, b, t, n) => { const A = hex(a); const B = hex(b); const T = hex(t); return (u, v) => {
    const x = u * n;
    const y = v * n * 2;
    for (let r = Math.floor(x * 1.0) + 2; r >= Math.floor(x) - 1; r--) {
      const off = wrap(r, 2) * 0.5;
      const q = Math.floor(y - off + 0.5);
      const s = (y - off - q) * 2;
      const l = (r - x) / 2;                         // 0 tip .. 1 root
      if (l < 0 || l > 1) continue;
      const w = Math.sqrt(clamp(l * 2.6)) * 1.02;
      if (Math.abs(s) > w) continue;
      const barb = 0.9 + 0.1 * Math.sin((l * 26 + Math.abs(s) * 7) * TAU);
      const tip = step(0.2, 0.06, l);
      const col = blend(blend(A, B, hash(wrap(r, n), wrap(q, n * 2), 5)), T, Math.max(tip, step(0.07, 0.02, Math.abs(s)) * 0.6));
      return col.map((z) => z * barb * (0.62 + 0.38 * (1 - Math.abs(s) / Math.max(w, 0.01) * 0.8)));
    }
    return A; }; },
  // oil on water: colours that run round
  slick: (k, s, dark) => (u, v) => {
    const n = fbm(u, v, 3, 3, s, 4) * k + fbm(u, v, 7, 7, s + 9, 2) * 0.4;
    const f = (o) => 0.5 + 0.5 * Math.cos((n + o) * TAU);
    return [f(0) * (1 - dark) + dark * 0.1, f(0.33) * (1 - dark) + dark * 0.08, f(0.62) * (1 - dark) + dark * 0.16]; },
  teeth: (a, b, l, n) => { const A = hex(a); const B = hex(b); const L = hex(l); return (u, v) => {
    const row = Math.floor(v * 4);
    const y = wrap1(v * 4);
    const x = Math.abs(wrap1(u * n + (row % 2) * 0.5) - 0.5) * 2;
    const d = y - x * 0.9;
    return blend(blend(A, B, step(0, 0.02, d)), L, step(0.06, 0.02, Math.abs(d)) * 0.9); }; },
  diamonds: (a, b, l, n) => { const A = hex(a); const B = hex(b); const L = hex(l); return (u, v) => {
    const p = (u + v) * n;
    const q = (u - v) * n;
    const e = Math.min(Math.min(wrap1(p), 1 - wrap1(p)), Math.min(wrap1(q), 1 - wrap1(q)));
    const on = wrap(Math.floor(p) + Math.floor(q), 2);
    return blend(blend(A, B, on * (0.75 + 0.25 * hash(wrap(Math.floor(p), n), wrap(Math.floor(q), n), 4))), L, step(0.06, 0.025, e)); }; },
  // squares that come loose toward the butt (along)
  dissolve: (a, b, c) => { const A = hex(a); const B = hex(b); const C = hex(c); return (u, v) => {
    const x = Math.floor(u * 72) / 72;
    const h = hash(Math.floor(u * 72), Math.floor(v * 18), 9);
    const k = x * 1.5 - 0.25;
    return h > k ? A : h > k - 0.16 ? C : B; }; },
  shards: (cs, n, l) => { const c = cs.map(hex); const L = hex(l); return (u, v) => {
    cells(wrap1(u + v), v, n, 44, tmp);
    const base = c[Math.floor(tmp[2] * c.length) % c.length];
    const k = 0.75 + 0.5 * wrap1(tmp[2] * 7.3) - tmp[0] * 0.25;
    return blend(base.map((x) => x * k), L, step(0.035, 0.012, tmp[1] - tmp[0])); }; },
  rings: (a, b, n, s) => { const A = hex(a); const B = hex(b); return (u, v) => {
    cells(u, v, n, s, tmp);
    const d = wrap1(tmp[0] * 5 + tmp[2]);
    return blend(A, B, step(0.45, 0.5, Math.abs(d - 0.5) * 2) * (0.6 + 0.4 * tmp[2])); }; },
  brush: (a, b, c) => { const A = hex(a); const B = hex(b); const C = hex(c); return (u, v) => {
    const n = fbm(u, v, 2, 3, 91, 2);
    const hair = noise(u, v, 5, 150, 8);
    const s = wrap1(v * 2 + n * 0.9 + u);
    const ink = step(0.34 + hair * 0.16, 0.30 + hair * 0.16, Math.abs(s - 0.42));
    return blend(blend(A, C, step(0.75, 0.8, fbm(u, v, 4, 4, 17, 3) + hair * 0.12)), B, ink * (0.72 + hair * 0.28)); }; },
};

const row = (id, name, tier, price, paint, note, o) => Object.assign({ id, name, tier, price, paint, note, tile: 0.3, rough: 0.62, metal: 0, wear: 1, along: false, texture: null }, o);

export const SKINS = [
  row('tan', 'Desert Tan', 0, 400, 'tan', 'A flat coat of earth for dry country.'),
  row('olive', 'Olive Drab', 0, 400, 'olive', 'The colour every armoury has too much of.'),
  row('white', 'Whiteout', 0, 500, 'white', 'Cold weather paint, already scuffed.', { rough: 0.5 }),
  row('woodland', 'Woodland', 1, 900, 'woodland', 'Four colours, cut for wet forest.', { tile: 0.26 }),
  row('arid', 'Arid Mix', 1, 900, 'arid', 'Blends at any distance, and at none.', { tile: 0.24 }),
  row('snow', 'Snowdrift', 1, 900, 'snow', 'Broken greys over winter white.', { tile: 0.22 }),
  row('digital', 'Digital Jungle', 1, 1100, 'digital', 'Square by square, and gone in the leaves.', { tile: 0.2 }),
  row('tiger', 'Tiger Stripe', 2, 1600, 'tiger', 'Brushed on by hand, one stripe at a time.', { tile: 0.2 }),
  row('splinter', 'Grey Splinter', 2, 1600, 'splinter', 'Hard edges that cut the outline to pieces.', { tile: 0.24 }),
  row('carbon', 'Carbon Weave', 2, 2000, 'carbon', 'Twill under clear lacquer.', { tile: 0.1, rough: 0.2, wear: 0.4 }),
  row('red', 'Signal Red', 2, 1800, 'red', 'For someone who wants to be found.', { rough: 0.26, wear: 0.8 }),
  row('cobalt', 'Cobalt Hive', 3, 3200, 'cobalt', 'Anodised cells, some of them awake.', { tile: 0.17, rough: 0.28, metal: 0.75, wear: 0.5 }),
  row('damascus', 'Damascus', 3, 3600, 'damascus', 'Folded, etched and never the same twice.', { tile: 0.16, rough: 0.3, metal: 1, wear: 0.2 }),
  row('violet', 'Ultraviolet', 3, 3200, 'violet', 'Deep anodising that turns with the light.', { tile: 0.4, rough: 0.22, metal: 0.9, wear: 0.5 }),
  row('topo', 'Contour', 3, 3600, 'topo', 'Somebody else’s hills, in our green.', { tile: 0.2, rough: 0.4, wear: 0.4 }),
  row('tempered', 'Tempered', 4, 6000, 'tempered', 'Heat drawn down the whole length of the steel.', { along: true, rough: 0.2, metal: 1, wear: 0.15 }),
  row('scales', 'Ember Scale', 4, 6500, 'scales', 'Every scale laid over the last.', { tile: 0.13, rough: 0.3, metal: 0.45, wear: 0.2 }),
  row('circuit', 'Live Circuit', 4, 7000, 'circuit', 'Traces that lead to the trigger.', { tile: 0.2, rough: 0.28, metal: 0.3, wear: 0.2 }),
  row('gold', 'Scrollwork Gold', 4, 9000, 'gold', 'Not for hiding. For afterwards.', { tile: 0.14, rough: 0.2, metal: 1, wear: 0.1 }),
];

// ---- made for one weapon each: four a weapon, one of every tier above the plain ones
const GLOSS = { rough: 0.22, wear: 0.4 };
const METAL = { rough: 0.24, metal: 0.8, wear: 0.3 };
const OWN = {
  shade: [
    ['Low Tide', 'Dark sand under shallow water.', MAKE.bands(['#15272c', '#335250', '#617474', '#122326'], [0.33, 0.5, 0.62], 3, 2, 0.55), { tile: 0.21 }],
    ['After Hours', 'The last lights in the city.', MAKE.dissolve('#0c1524', '#8054a3', '#a2fff8'), Object.assign({ along: true }, GLOSS)],
    ['Ice Fog', 'A pale veil over the metal.', MAKE.marble('#d9eced', '#4d8191', '#142e3e', 8), Object.assign({ tile: 0.21 }, METAL)],
    ['Eclipse', 'A copper rim around a black sun.', MAKE.rings('#120f1c', '#f39146', 3, 14), Object.assign({ tile: 0.2 }, METAL)],
  ],
  rook: [
    ['Garrison', 'Stone and olive at the gate.', MAKE.plaid('#384037', '#767358', '#b5b29a'), { tile: 0.22 }],
    ['Checkmate', 'A clear line across the board.', MAKE.diamonds('#181922', '#cdc8bb', '#a63727', 6), { tile: 0.22 }],
    ['Fault Line', 'Hot rock under a steel shell.', MAKE.cracks('#241b18', '#572d21', '#f1a13e', 7, 0.05), Object.assign({ tile: 0.28 }, METAL)],
    ['Royal Guard', 'Gold leaves on midnight blue.', MAKE.feathers('#141b3b', '#956931', '#f9de80', 8), Object.assign({ tile: 0.2 }, METAL)],
  ],
  m4a1: [
    ['Ranger', 'Cut for the ridge line and worn on every patrol since.', MAKE.bands(['#4a5338', '#6b6a49', '#2a3022', '#8a7d58'], [0.3, 0.52, 0.7], 2, 3, 0.9), { tile: 0.26 }],
    ['Night Shift', 'Dark blue, one orange line, no questions.', MAKE.bands(['#141c2b', '#0c111b', '#e0701f', '#141c2b'], [0.55, 0.8, 0.84], 1, 1, 0), { tile: 0.3, rough: 0.35 }],
    ['Arc Flash', 'A lightning strike that never closed.', MAKE.cracks('#0b1120', '#16264a', '#7fd4ff', 6, 0.05), Object.assign({ tile: 0.22 }, METAL)],
    ['First Light', 'The colour of the hour before the order comes.', MAKE.flames('#1a1030', '#6b2466', '#e0552f', '#ffc04a'), Object.assign({ along: true }, GLOSS)],
  ],
  m4a1_burst: [
    ['Triple Tap', 'Three marks, again and again.', MAKE.bands(['#3a3f42', '#c9ccc6', '#3a3f42', '#c9ccc6', '#3a3f42', '#c9ccc6', '#3a3f42'], [0.5, 0.56, 0.62, 0.68, 0.74, 0.8], 2, 0, 0), { tile: 0.24 }],
    ['Salvo', 'Arrows that all agree.', MAKE.chevrons(['#20262b', '#b4232a', '#20262b', '#d9d6cc'], 3, 1), { tile: 0.24, rough: 0.4 }],
    ['Static', 'Signal lost between the second shot and the third.', MAKE.dissolve('#101418', '#23d0b0', '#f2fff9'), Object.assign({ along: true }, GLOSS)],
    ['Meteor', 'It broke up on the way down.', MAKE.cracks('#15100e', '#3a2017', '#ff8a2a', 8, 0.045), Object.assign({ tile: 0.2 }, METAL)],
  ],
  m4a1_dmr: [
    ['Highland', 'Heather, stone and a long view.', MAKE.plaid('#2c3a30', '#54624a', '#b8a05c'), { tile: 0.2 }],
    ['Surveyor', 'Every distance already measured.', MAKE.blueprint('#123a66', '#d7ecff'), { tile: 0.24, rough: 0.4 }],
    ['White Marble', 'Cold, heavy, and older than the war.', MAKE.marble('#e3e1dc', '#a9a8a6', '#b98a35', 15), Object.assign({ tile: 0.26 }, GLOSS)],
    ['Deep Field', 'A long exposure of somewhere quiet.', MAKE.nebula('#070a1c', '#3a2a8a', '#e0559a', 5), Object.assign({ tile: 0.3 }, GLOSS)],
  ],
  tsr9: [
    ['Street Grid', 'Corners, corners, corners.', MAKE.diamonds('#3b4145', '#2a2f33', '#15181a', 8), { tile: 0.2 }],
    ['Wet Paint', 'Somebody else’s wall, this morning.', MAKE.splash('#d9d8d2', '#1f7ae0', '#f0b51e', '#e0386a', '#151718'), { tile: 0.28, rough: 0.3 }],
    ['Hot Wire', 'Pulled from the fuse box still live.', MAKE.rings('#0f0a18', '#ff4fb0', 5, 12), Object.assign({ tile: 0.2 }, GLOSS)],
    ['Koi Pond', 'Red and white under black water.', MAKE.fans('#0b2a3a', '#14607a', '#e9f3ef', 7), Object.assign({ tile: 0.2 }, METAL)],
  ],
  tsr9_shotgun: [
    ['Work Site', 'Keep clear while in use.', MAKE.bands(['#e0ac1c', '#17181a'], [0.5], 3, 3, 0), { tile: 0.26 }],
    ['Old Barn', 'Oak that has heard a lot of doors go.', MAKE.wood('#7a4a26', '#3a2010', 6), { tile: 0.3, rough: 0.45 }],
    ['Jawbreaker', 'It smiles first.', MAKE.teeth('#7a1218', '#ece5d3', '#17090a', 6), { tile: 0.22, rough: 0.3 }],
    ['Magma', 'The floor, as everyone knows.', MAKE.cracks('#0d0a09', '#241613', '#ff5a1a', 5, 0.085), Object.assign({ tile: 0.2 }, METAL)],
  ],
  tsr9_long: [
    ['Dry Reed', 'Lie down in it and stay there.', MAKE.petals('#8a7b50', '#6d6238', '#a99862', '#4a4628'), { tile: 0.26 }],
    ['Ink Stroke', 'One breath, one line.', MAKE.brush('#e8e4d8', '#14161a', '#b3261f'), { tile: 0.3, rough: 0.4 }],
    ['Glacier', 'Blue all the way down.', MAKE.shards(['#bfe6f5', '#6cb8dc', '#2c7fb0', '#e9fbff'], 7, '#ffffff'), Object.assign({ tile: 0.24 }, METAL)],
    ['Last Star', 'You see it long after it has gone.', MAKE.nebula('#04060c', '#0d4a52', '#ffd27a', 31), Object.assign({ tile: 0.34 }, GLOSS)],
  ],
  falcon: [
    ['Field Feather', 'Barred brown, for the moment before the dive.', MAKE.feathers('#6b4e30', '#8a6a42', '#d8c49a', 6), { tile: 0.2 }],
    ['Red Line', 'A white pistol with one opinion.', MAKE.bands(['#d7d8d4', '#c21f24', '#d7d8d4', '#22262a'], [0.42, 0.5, 0.86], 1, 2, 0), { tile: 0.16, rough: 0.35 }],
    ['Blue Plumage', 'Nobody hears it come down.', MAKE.feathers('#12346b', '#1f6ac0', '#a7e4ff', 7), Object.assign({ tile: 0.16 }, METAL)],
    ['Gilded Wing', 'For the one bird that came back.', MAKE.feathers('#a8701c', '#e6b040', '#fff0b8', 7), { tile: 0.15, rough: 0.2, metal: 1, wear: 0.12 }],
  ],
  falcon_auto: [
    ['Fast Lane', 'Painted while it was moving.', MAKE.bands(['#23282c', '#e6e2d4', '#23282c', '#d0591c'], [0.5, 0.56, 0.9], 0, 3, 0), { tile: 0.14 }],
    ['Arcade', 'Insert coin.', MAKE.diamonds('#2a1150', '#e0368a', '#33e6ff', 6), { tile: 0.14, rough: 0.3 }],
    ['Oil Slick', 'Every colour the road has.', MAKE.slick(3.2, 8, 0.35), Object.assign({ tile: 0.2 }, METAL)],
    ['Overheat', 'Keep pulling and see.', MAKE.flames('#0c0d10', '#7a1410', '#f0501a', '#fff0a0'), { along: true, rough: 0.2, metal: 0.6, wear: 0.2 }],
  ],
  warden: [
    ['Night Watch', 'Dark check for a long corridor.', MAKE.plaid('#1c2126', '#39424a', '#7d1f22'), { tile: 0.13 }],
    ['Iron Gate', 'Closed is the usual position.', MAKE.diamonds('#4a4f54', '#2b2f33', '#8e959b', 9), { tile: 0.14, rough: 0.34, metal: 0.8, wear: 0.6 }],
    ['Black Marble', 'Gold runs through it, and nothing else does.', MAKE.marble('#0c0d0f', '#25272b', '#d8a440', 27), Object.assign({ tile: 0.17 }, GLOSS)],
    ['Stained Glass', 'From the chapel at the end of the block.', MAKE.shards(['#b3261f', '#1f5fb0', '#e0a21c', '#1f8a56', '#6a2a8a'], 8, '#0a0a0b'), { tile: 0.14, rough: 0.12, metal: 0.35, wear: 0.15 }],
  ],
  mastiff: [
    ['Walnut', 'Oiled once a year, whether it needs it or not.', MAKE.wood('#6d3f22', '#2c160a', 14), { tile: 0.2, rough: 0.35 }],
    ['Bone Collar', 'Good dog.', MAKE.teeth('#2a241f', '#d9cfb8', '#0f0c0a', 7), { tile: 0.12, rough: 0.4 }],
    ['Rose Garden', 'Pressed flat and lacquered over.', MAKE.petals('#101512', '#b3222e', '#e0606a', '#2f6a3a'), Object.assign({ tile: 0.14 }, GLOSS)],
    ['Sheriff’s Silver', 'Engraved by hand, in a town that is gone.', MAKE.fans('#6f757b', '#dfe4e8', '#33383d', 6), { tile: 0.1, rough: 0.2, metal: 1, wear: 0.12 }],
  ],
  kestrel: [
    ['Hover', 'Grey on grey, holding still in the wind.', MAKE.rings('#59636b', '#3a434a', 6, 3), { tile: 0.18 }],
    ['Courier', 'It arrives before the message does.', MAKE.chevrons(['#e8c21c', '#1b1d20', '#e8c21c', '#f3efe2'], 3, 1), { tile: 0.18, rough: 0.35 }],
    ['Cherry Wind', 'Spring, for as long as it lasts.', MAKE.petals('#1d2b45', '#f4a9c0', '#ffd9e4', '#e0708f'), Object.assign({ tile: 0.18 }, GLOSS)],
    ['Aurora', 'Green over the ice, moving.', MAKE.slick(2.1, 51, 0.15), { tile: 0.3, rough: 0.2, metal: 0.85, wear: 0.15 }],
  ],
};
const OWN_PRICE = [0, 1200, 2400, 4400, 8000];
for (const [weapon, list] of Object.entries(OWN)) {
  list.forEach(([name, note, paint, o], i) => {
    const id = weapon + '-' + (i + 1);
    PAINT[id] = paint;
    SKINS.push(row(id, name, i + 1, OWN_PRICE[i + 1], id, note, Object.assign({ for: wp_replacement(weapon) }, o)));
  });
}

const pictures = new Map();
function canvasOf(s) {
  let c = pictures.get(s.paint);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = SIZE;
  c.height = SIZE;
  const g = c.getContext('2d');
  const im = g.createImageData(SIZE, SIZE);
  const f = PAINT[s.paint];
  for (let y = 0, o = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++, o += 4) {
      const p = f((x + 0.5) / SIZE, (y + 0.5) / SIZE);
      im.data[o] = clamp(p[0]) * 255;
      im.data[o + 1] = clamp(p[1]) * 255;
      im.data[o + 2] = clamp(p[2]) * 255;
      im.data[o + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  pictures.set(s.paint, c);
  return c;
}
for (const s of SKINS) {
  let t = null;
  s.texture = () => {
    if (t) return t;
    t = new THREE.CanvasTexture(canvasOf(s));
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (s.along) t.wrapS = THREE.ClampToEdgeWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
}

const byId = new Map(SKINS.map((s) => [s.id, s]));
export const skinById = (id) => byId.get(id) || null;

export function skinSwatch(id, w = 96, h = 48) {
  const s = skinById(id);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  if (!s) return c;
  const g = c.getContext('2d');
  const n = s.along ? SIZE : SIZE * 0.62;
  g.drawImage(canvasOf(s), 0, 0, n, n * h / w, 0, 0, w, h);
  return c;
}
