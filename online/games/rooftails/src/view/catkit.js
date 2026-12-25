// The parts of a cat, a patrol cat and a ghost, built once with the MeshBuilder. catpose.js moves them, the coat colours come in the shader.
// Fur vertex colour = mask: green = belly and socks, blue = markings, red = fur. Proportions grew out of legacy/src/cat.js: big head, long
// tail, white socks. Every part has its joint at the origin. Limbs and tail pieces hang down along -y, heads look along -z.
import { MeshBuilder, mix, shade } from '../kit/mesh.js';

const fur = (white = 0, mark = 0) => (255 << 16) | (Math.round(255 * Math.min(1, white)) << 8) | Math.round(255 * Math.min(1, mark));
const bump = (x, at, width) => {
  const t = Math.max(0, 1 - Math.abs(x - at) / width);
  return t * t * (3 - 2 * t);
};
const YELLOW = 0xf5bd12, YELLOW_DARK = 0xc98a08, YELLOW_LIGHT = 0xffdc4a, RUBBER = 0xd9482e, PINK = 0xe58f8a;

/** Smooth closed skin. shape(d) gives the point for a unit direction, tint(d) its colour */
function skin(m, nu, nv, shape, tint) {
  const dir = (u, v) => {
    const a = u * Math.PI * 2, t = v * Math.PI;
    return [Math.sin(t) * Math.sin(a), -Math.cos(t), Math.sin(t) * Math.cos(a)];
  };
  return m.sheet(nu, nv, (u, v) => shape(dir(u, v)), typeof tint === 'function' ? (u, v) => tint(dir(u, v)) : tint, { both: false });
}
const capsule = (m, r0, r1, length, tint, { sides = 10, rows = 7, squash = 1 } = {}) =>
  m.sheet(sides, rows, (u, v) => {
    // v 0..0.2 = lower cap, 0.8..1 = upper cap. y runs from -length to 0
    const a = u * Math.PI * 2, low = v < 0.25, high = v > 0.75, t = low ? (v / 0.25) * (Math.PI / 2) : high ? ((v - 0.75) / 0.25) * (Math.PI / 2) : 0;
    const r = low ? r1 * Math.sin(t) : high ? r0 * Math.cos(t) : r1 + ((r0 - r1) * (v - 0.25)) / 0.5, y = low ? -length - r1 * 0.8 * Math.cos(t) : high ? r0 * 0.8 * Math.sin(t) : -length + (length * (v - 0.25)) / 0.5;
    return [Math.sin(a) * r, y, Math.cos(a) * r * squash];
  }, typeof tint === 'function' ? (u, v) => tint(v) : tint, { both: false });

const head = (hood) => (m) => {
  m.use('fur');
  skin(m, 17, 12, (d) => {
    const cheek = 1 + 0.17 * bump(d[1], -0.28, 0.75) * (1 - Math.abs(d[2]) * 0.4), muzzle = d[2] < 0 ? 0.02 * bump(d[1], -0.3, 0.5) * bump(d[0], 0, 0.6) * -d[2] : 0, brow = d[2] < -0.3 ? 0.008 * bump(d[1], 0.38, 0.3) : 0;
    return [d[0] * 0.128 * cheek, d[1] * (d[1] > 0 ? 0.104 : 0.1), d[2] * 0.112 - muzzle - brow];
  }, (d) => {
    const white = d[2] < -0.45 ? bump(d[1], -0.45, 0.62) * bump(d[0], 0, 0.75) * 1.5 : d[1] < -0.72 ? 0.8 : 0, mark = d[1] > 0.45 && d[2] < 0.35 ? bump(Math.abs(d[0]), 0.0, 0.13) * 0.8 + bump(Math.abs(d[0]), 0.33, 0.11) * 0.8 : 0;
    return fur(white, mark);
  });
  // Muzzle, chin, nose and smile
  for (const s of [-1, 1]) m.ball(s * 0.028, -0.034, -0.118, 0.036, 0.028, 0.028, fur(1), { sides: 8, rings: 6 });
  m.ball(0, -0.058, -0.102, 0.026, 0.018, 0.024, fur(1), { sides: 7, rings: 4 });
  m.use('clay').ball(0, -0.012, -0.142, 0.0145, 0.0105, 0.011, 0xd9716e, { sides: 7, rings: 5, top: 0xf0a19a });
  m.fine(() => {
    m.use('plain');
    for (const s of [-1, 1]) {
      m.line(MeshBuilder.arc(s * 0.0145, -0.04, -0.1455, 0.0145, 185, 355, 4), 0.0021, 0x4a2a2c, { sides: 4 });
      for (const k of [-1, 0, 1]) m.rod([s * 0.05, -0.034 + k * 0.009, -0.128], [s * (0.155 - Math.abs(k) * 0.012), -0.035 + k * 0.028, -0.126], 0.0016, 0xfff3e4, { r1: 0.0004, sides: 3, ends: false });
    }
  });
  if (!hood) return;
  // Raincoat hood: a shell around the back of the head with a rolled brim. The ears come through on top.
  m.use('cloth');
  const point = (u, v, r) => {
    const a = -2.02 + u * 4.04, t = 0.16 + v * 0.78 * Math.PI, x = Math.sin(t) * Math.sin(a), y = Math.cos(t), z = Math.sin(t) * Math.cos(a);
    return [x * 0.158 * r, y * 0.138 * r + 0.01, z * 0.14 * r + 0.012];
  };
  m.sheet(16, 9, (u, v) => point(1 - u, 1 - v, 1), (u, v) => (v > 0.93 || u < 0.03 || u > 0.97 ? YELLOW_LIGHT : mix(YELLOW, YELLOW_DARK, Math.max(0, 0.4 - v) * 1.4)), { both: true });
  for (const u of [0, 1]) m.line(Array.from({ length: 9 }, (_, i) => point(u, i / 8, 1.01)), 0.0095, YELLOW_LIGHT, { sides: 5 });
  m.line(Array.from({ length: 9 }, (_, i) => point(i / 8, 0, 1.03)), 0.008, YELLOW, { sides: 4 });
  // Peak above the eyes
  m.sheet(10, 3, (u, v) => [(u - 0.5) * 0.23, 0.098 - v * 0.012 - (u - 0.5) ** 2 * 0.19, -0.062 - v * 0.062 * (1 - (u - 0.5) ** 2 * 2.6)], YELLOW, { both: true });
};
const ear = (m) => {
  m.use('fur').sheet(6, 4, (u, v) => {
    // half cone, open to the front
    const a = Math.PI * (u - 0.5) * 1.25, r = 0.053 * (1 - v ** 1.35);
    return [Math.sin(a) * r, v * 0.118, Math.cos(a) * r * 0.62];
  }, (u, v) => fur(0, v > 0.55 ? 0.8 : 0.1), { both: false });
  m.use('cloth').sheet(4, 4, (u, v) => {
    const a = Math.PI * (u - 0.5) * 1.25, r = 0.047 * (1 - v ** 1.35);
    return [-Math.sin(a) * r, v * 0.11 + 0.003, Math.cos(a) * r * 0.2 - 0.002];
  }, (u, v) => mix(PINK, 0xb8575c, 1 - v), { both: false });
};
const eye = (m) => {
  m.use('glow').ball(0, 0, 0, 0.0235, 0.027, 0.0125, 0xffffff, { sides: 10, rings: 6 });
  m.use('clay').ball(0, 0, -0.0075, 0.0088, 0.0195, 0.0072, 0x0b0a14, { sides: 8, rings: 6 });
  m.fine(() => m.use('glow').ball(0.0062, 0.009, -0.0142, 0.0042, 0.0046, 0.002, 0xffffff, { sides: 5, rings: 3 }));
};
/** Closed eye: a small dark smile */
const lid = (m) => m.use('plain').line(MeshBuilder.arc(0, 0.006, -0.009, 0.019, 200, 340, 6), 0.0036, 0x2a1b22, { sides: 5 });

const chest = (m) => {
  m.use('fur');
  skin(m, 16, 11, (d) => [d[0] * (0.112 + 0.012 * bump(d[2], -0.2, 0.7)), d[1] * 0.128 + (d[2] < 0 ? -d[2] * 0.035 : 0), d[2] * 0.178], (d) => fur(d[1] < -0.35 || (d[2] < -0.45 && d[1] < 0.35) ? 1 : 0, 0));
  // Ruff
  m.fine(() => {
    for (let i = 0; i < 4; i++) {
      const a = -0.95 + (i / 3) * 1.9;
      m.at(Math.sin(a) * 0.07, -0.035 - Math.cos(a) * 0.03, -0.132 - Math.cos(a) * 0.025, { yaw: -a * 45, pitch: -28 }, () => m.lathe(0, -0.05, 0, [[0, 0], [0.03, 0.021], [0.06, 0.006]], fur(1), { sides: 5, squash: 0.6 }));
    }
  });
};
const hips = (m) => {
  m.use('fur');
  skin(m, 16, 11, (d) => [d[0] * (0.114 + 0.012 * bump(d[2], 0.35, 0.6)), d[1] * 0.127, d[2] * 0.178], (d) => fur(d[1] < -0.5 ? 1 : 0, 0));
};
const paw = (m, length, r) => {
  m.use('fur').ball(0, -length + 0.004, -0.022, r * 1.18, r * 0.86, r * 1.55, fur(1), { sides: 9, rings: 6 });
  m.fine(() => {
    for (const s of [-1, 0, 1]) m.ball(s * r * 0.62, -length - r * 0.12, -0.022 - r * 1.25, r * 0.46, r * 0.42, r * 0.46, fur(1), { sides: 6, rings: 4 });
  });
};
const legs = {
  thigh: (m) => (m.use('fur'), capsule(m, 0.064, 0.043, 0.125, fur(), { squash: 1.25 })),
  arm: (m) => (m.use('fur'), capsule(m, 0.052, 0.038, 0.125, fur())),
  shin: (m) => {
    m.use('fur');
    capsule(m, 0.04, 0.029, 0.125, (v) => fur(v < 0.42 ? 1 : 0), { rows: 8 });
    paw(m, 0.135, 0.036);
  },
};
const tail = (n) => (m) => {
  const r = (i) => 0.041 - 0.0155 * (i / 8);
  m.use('fur');
  capsule(m, r(n), r(n + 1), 0.086, n === 7 ? fur(1) : fur(0, n % 2 ? 0.25 : 0), { sides: 9, rows: 6 });
};
/** Little paw and tail pieces that peek out below walking furniture. Neutral colours, they never say who it is. */
const sock = (m) => {
  m.use('fur').cyl(0, -0.02, 0, 0.03, 0.09, 0xf1c489, { r1: 0.035, sides: 9 });
  m.ball(0, -0.028, -0.02, 0.043, 0.032, 0.056, 0xfff4e4, { sides: 9, rings: 6 });
  m.fine(() => {
    for (const s of [-1, 0, 1]) m.ball(s * 0.022, -0.034, -0.066, 0.0155, 0.0145, 0.0155, 0xffffff, { sides: 6, rings: 4 });
  });
};
const stub = (n) => (m) => (m.use('fur'), capsule(m, 0.034 - n * 0.0022, 0.032 - n * 0.0022, 0.08, n === 5 ? 0xfff4e4 : n % 2 ? 0xd98f4a : 0xf1b56e, { sides: 8, rows: 6 }));

// ---- raincoat, boots, tank ----
const coat = (m) => {
  m.use('cloth');
  const ring = (v) => (v < 0.12 ? 0.168 + (0.12 - v) * 0.05 : 0.168 - 0.078 * ((v - 0.12) / 0.88) ** 0.85), P = (r) => (u, v) => {
    const a = u * Math.PI * 2, w = 1 + 0.045 * Math.sin(a * 7 + 0.6) * (1 - v) ** 2, q = ring(v) * w * r;
    return [Math.sin(a) * q, v * 0.31, Math.cos(a) * q * 0.94];
  };
  m.sheet(22, 8, P(1), (u, v) => (v < 0.07 ? YELLOW_LIGHT : mix(YELLOW_DARK, YELLOW, Math.min(1, 0.35 + v * 1.1))), { both: false });
  m.sheet(16, 1, (u, v) => P(0.96)(1 - u, v * 0.5), shade(YELLOW_DARK, -0.35), { both: false });
  m.fine(() => {
    // Placket, buttons, pockets
    m.sheet(2, 6, (u, v) => { const a = Math.PI + (u - 0.5) * 0.26, q = ring(v) + 0.006; return [Math.sin(a) * q, 0.012 + v * 0.285, Math.cos(a) * q * 0.94]; }, YELLOW_LIGHT, { both: false });
    m.use('clay');
    for (const h of [0.075, 0.15, 0.225]) m.ball(0, h, -(ring(h / 0.31) + 0.008) * 0.94, 0.0115, 0.0115, 0.006, 0x7a4a16, { sides: 7, rings: 4 });
    m.use('cloth');
    for (const s of [-1, 1]) m.at(s * 0.1, 0.085, -0.115, { yaw: s * -40 }, () => m.box(0, 0, -0.002, 0.062, 0.05, 0.012, YELLOW, { bevel: 0.004, top: YELLOW_LIGHT }));
  });
  // Collar
  m.lathe(0, 0.285, 0, [[0, 0.098], [0.028, 0.112], [0.05, 0.1]], YELLOW, { sides: 14, open: true });
};
const sleeve = (m) => (m.use('cloth'), capsule(m, 0.047, 0.044, 0.1, YELLOW, { sides: 9 }));
const cuff = (m) => {
  m.use('cloth').lathe(0, -0.085, 0, [[0, 0.05], [0.085, 0.042], [0.1, 0.026]], YELLOW, { sides: 10 });
  m.lathe(0, -0.092, 0, [[0, 0.05], [0.014, 0.053], [0.026, 0.048]], YELLOW_LIGHT, { sides: 10 });
  m.use('fur').ball(0, -0.118, -0.004, 0.038, 0.036, 0.042, fur(1), { sides: 9, rings: 6 });
  m.fine(() => {
    for (const s of [-1, 0, 1]) m.ball(s * 0.021, -0.139, -0.018, 0.0155, 0.0155, 0.0165, fur(1), { sides: 6, rings: 4 });
  });
};
const boot = (m) => {
  m.use('plastic').lathe(0, -0.135, 0, [[0, 0.05], [0.02, 0.05], [0.07, 0.044], [0.135, 0.053]], RUBBER, { sides: 11, top: 0x5a1a16 });
  m.lathe(0, -0.022, 0, [[0, 0.053], [0.02, 0.058], [0.03, 0.055]], 0xfff0df, { sides: 11, open: true });
  m.ball(0, -0.108, -0.043, 0.05, 0.036, 0.055, RUBBER, { sides: 10, rings: 6, top: shade(RUBBER, 0.3) });
  m.box(0, -0.145, -0.03, 0.1, 0.018, 0.155, 0x3a2030, { bevel: 0.006 });
};
/** Straps, frame, caps. The glass and the water inside are parts of their own. */
const tank = (market) => (m) => {
  const cap = market ? 0x3b3560 : 0xb8683a, ring = market ? 0x4fe3ff : 0xe2a45c;
  m.use(market ? 'plastic' : 'metal');
  m.lathe(0, -0.112, 0, [[0, 0.05], [0.012, 0.074], [0.034, 0.074], [0.04, 0.066]], cap, { sides: 14 });
  m.lathe(0, 0.082, 0, [[0, 0.066], [0.006, 0.074], [0.026, 0.072], [0.044, 0.04], [0.06, 0.022], [0.076, 0.024]], cap, { sides: 14 });
  m.use(market ? 'glow' : 'metal').lathe(0, -0.081, 0, [[0, 0.0755], [0.007, 0.0775], [0.014, 0.0755]], ring, { sides: 14, open: true }).lathe(0, 0.079, 0, [[0, 0.0755], [0.007, 0.0775], [0.014, 0.0755]], ring, { sides: 14, open: true });
  m.fine(() => {
    m.use('metal');
    for (let i = 0; i < 4; i++) m.rod([Math.sin((i + 0.5) * 1.571) * 0.073, -0.08, Math.cos((i + 0.5) * 1.571) * 0.073], [Math.sin((i + 0.5) * 1.571) * 0.073, 0.085, Math.cos((i + 0.5) * 1.571) * 0.073], 0.0045, shade(ring, -0.25), { sides: 4, ends: false });
    m.use('cloth');
    for (const s of [-1, 1]) m.line([[s * 0.05, -0.07, -0.06], [s * 0.078, -0.05, -0.16], [s * 0.078, 0.06, -0.2], [s * 0.066, 0.108, -0.135], [s * 0.045, 0.075, -0.06]], 0.0095, 0x6b4a2c, { sides: 4 });
  });
};
const water = (m) => {
  m.use('water').lathe(0, 0, 0, [[0, 0.04], [0.02, 0.0655], [0.98, 0.0655], [1, 0.058]], 0x3fb6f2, { sides: 14, top: 0xc8f3ff });
};
const glass = (m) => m.use('glass').lathe(0, -0.08, 0, [[0, 0.07], [0.165, 0.07]], 0xbfeaff, { sides: 14, open: true });

// ---- blasters: origin = grip of the right paw, muzzle along -z ----
export const MUZZLE = [[0, 0.052, -0.33], [0, 0.056, -0.27], [0, 0.056, -0.47]];
const gun = (market, type) => (m) => {
  const body = market ? [0x7a4bd6, 0xe8407f, 0x2f7fd6][type] : [0xb8683a, 0xa8552c, 0x9a7a3a][type], trim = market ? [0x4fe3ff, 0xffd23f, 0x8dff7a][type] : 0xe7b469, dark = market ? 0x2a2340 : 0x5a3a24;
  const hard = market ? 'plastic' : 'metal';
  m.use(market ? 'plastic' : 'plank').at(0, 0, 0.008, { pitch: 14 }, () => m.box(0, -0.062, 0, 0.034, 0.085, 0.044, dark, { bevel: 0.009 }));
  m.use(hard);
  if (type === 0) {
    m.box(0, 0.018, -0.055, 0.056, 0.07, 0.2, body, { bevel: 0.016, top: shade(body, 0.25) });
    m.at(0, 0.052, -0.15, { pitch: -90 }, () => m.lathe(0, 0, 0, [[0, 0.028], [0.05, 0.021], [0.13, 0.021], [0.14, 0.03], [0.168, 0.034], [0.18, 0.024]], body, { sides: 12 }));
    m.use(market ? 'glow' : 'metal').at(0, 0.052, -0.15, { pitch: -90 }, () => m.lathe(0, 0.142, 0, [[0, 0.0335], [0.014, 0.0375], [0.028, 0.0345]], trim, { sides: 12, open: true }));
    m.fine(() => m.use(market ? 'glow' : 'metal').box(0.0295, 0.044, -0.055, 0.004, 0.013, 0.15, trim, { bevel: 0 }).box(-0.0295, 0.044, -0.055, 0.004, 0.013, 0.15, trim, { bevel: 0 }));
  } else if (type === 1) {
    m.box(0, 0.012, -0.045, 0.074, 0.082, 0.17, body, { bevel: 0.02, top: shade(body, 0.25) });
    m.at(0, 0.056, -0.12, { pitch: -90 }, () => m.lathe(0, 0, 0, [[0, 0.034], [0.05, 0.034], [0.13, 0.072], [0.145, 0.076], [0.15, 0.066], [0.1, 0.03]], body, { sides: 14, open: true }));
    m.use(market ? 'glow' : 'metal').at(0, 0.056, -0.12, { pitch: -90 }, () => m.lathe(0, 0.128, 0, [[0, 0.0725], [0.012, 0.0785], [0.02, 0.0765]], trim, { sides: 14, open: true }));
    m.use(hard).at(0, 0.02, -0.19, { pitch: -90 }, () => m.cyl(0, -0.02, 0, 0.02, 0.06, dark, { sides: 9 }));
  } else {
    m.box(0, 0.02, -0.045, 0.054, 0.066, 0.2, body, { bevel: 0.016 });
    m.at(0, 0.056, -0.13, { pitch: -90 }, () => m.lathe(0, 0, 0, [[0, 0.027], [0.03, 0.019], [0.27, 0.017], [0.28, 0.028], [0.33, 0.026], [0.34, 0.017]], body, { sides: 11 }));
    m.use(market ? 'glow' : 'metal').ball(0, 0.112, -0.03, 0.034, 0.034, 0.042, trim, { sides: 10, rings: 7 });
    m.fine(() => m.use('metal').line([[0, 0.09, -0.12], [0, 0.103, -0.2], [0, 0.09, -0.28]], 0.006, trim));
  }
  m.fine(() => m.use('plastic').line(MeshBuilder.arc(0, 0.002, -0.032, 0.021, 0, 180, 5, 'zy', -1), 0.0042, dark, { sides: 4 }));
};

// ---- wings: joint at the shoulder, spread along +x. The outer part starts 0.24 m out ----
const FEATHERS = [
  { a: 0xfff1df, b: 0xffd9a8, edge: 0xef7a4a }, { a: 0xff9ad0, b: 0x8f6bff, edge: 0x3a2560 }, { a: 0x4a3a5e, b: 0x2c2240, edge: 0x1a1428 }, { a: 0xe8505a, b: 0xfff1e2, edge: 0x4a2a2a },
];
const plume = (m, x, z, length, width, turn, top, tip, lift = 0) =>
  m.at(x, lift, z, { yaw: turn }, () =>
    m.sheet(2, 5, (u, v) => {
      const w = width * Math.sin(Math.min(1, 0.18 + v * 0.95) * Math.PI) ** 0.6 * (1 - 0.25 * v);
      return [(0.5 - u) * w, 0.012 * Math.sin(v * Math.PI) - 0.03 * v * v + 0.006 * Math.cos((u - 0.5) * 3), v * length];
    }, (u, v) => (v > 0.72 ? tip : mix(top, tip, v * 0.3)), { both: true }));
const wing = (style, outer) => (m) => {
  const c = FEATHERS[style];
  m.use('cloth');
  if (style === 0 || style === 3) {
    const n = outer ? 7 : 5;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      if (outer) plume(m, 0.02 + f * 0.17, 0.005 + 0.03 * (1 - f), 0.3 - 0.05 * Math.abs(f - 0.6), 0.066, 12 + f * 68, i % 2 ? c.a : mix(c.a, c.b, 0.5), i === n - 1 ? c.edge : c.b, f * 0.004);
      else plume(m, 0.03 + f * 0.2, 0.02, 0.2 + 0.05 * f, 0.07, 4 + f * 10, i % 2 ? c.a : mix(c.a, c.b, 0.5), c.b, f * 0.003);
    }
    m.fine(() => {
      for (let i = 0; i < (outer ? 5 : 4); i++) plume(m, 0.03 + i * (outer ? 0.035 : 0.055), 0, 0.12, 0.06, 8 + i * (outer ? 14 : 3), mix(c.a, 0xffffff, 0.4), c.a, 0.012);
    });
    m.use('fur').rod([0, 0.004, 0], [outer ? 0.19 : 0.25, 0.004, outer ? -0.02 : 0], outer ? 0.017 : 0.024, c.edge, { r1: outer ? 0.007 : 0.017, sides: 7 });
  } else {
    // Butterfly and bat: one skin with veins
    const reach = outer ? 0.26 : 0.25;
    m.sheet(6, 5, (u, v) => {
      const x = u * reach, deep = style === 1 ? (outer ? 0.34 * Math.sin((1 - u * 0.86) * 1.7) : 0.24 + 0.1 * u) : (outer ? 0.3 * (1 - u * 0.75) + 0.035 * Math.abs(Math.sin(u * 9)) : 0.26 + 0.03 * Math.abs(Math.sin(u * 7)));
      return [x, 0.01 * Math.sin(v * 3), v * deep];
    }, (u, v) => (v > 0.84 || (outer && u > 0.9) ? c.edge : style === 1 && Math.abs(u - 0.5) < 0.2 && Math.abs(v - 0.5) < 0.2 ? 0xfff2a8 : mix(c.a, c.b, v)), { both: true });
    m.use('fur').rod([0, 0.004, 0], [reach, 0.004, 0], outer ? 0.014 : 0.02, c.edge, { r1: outer ? 0.006 : 0.014, sides: 6 });
  }
};

// ---- collars ----
const collar = (type) => (m) => {
  m.use('cloth').lathe(0, -0.012, 0, [[0, 0.083], [0.012, 0.09], [0.024, 0.083]], [0, 0xd6324a, 0x2f8fd0, 0xe85a3a, 0xc0304a][type], { sides: 14, open: true });
  if (type === 1) for (const s of [-1, 1]) m.use('cloth').at(s * 0.004, 0, -0.094, { roll: s * 90 }, () => m.lathe(0, 0, 0, [[0, 0.008], [0.045, 0.03], [0.05, 0.02]], 0xd6324a, { sides: 6, squash: 0.45 }));
  if (type === 2) m.use('metal').ball(0, -0.022, -0.096, 0.026, 0.014, 0.006, 0x9fd6f0, { sides: 8, rings: 5 });
  if (type === 3) {
    m.lathe(0, -0.024, 0, [[0, 0.088], [0.02, 0.103], [0.045, 0.086]], 0xe85a3a, { sides: 14, open: true, vary: 0.12 });
    m.at(0.04, -0.02, -0.09, { pitch: 14, roll: 8 }, () => m.box(0, -0.12, 0, 0.042, 0.12, 0.014, 0xe85a3a, { bottom: 0xffd9a8 }));
  }
  if (type === 4) m.use('metal').ball(0, -0.026, -0.097, 0.021, 0.021, 0.021, 0xffc531, { sides: 9, rings: 6, top: 0xfff0b0 });
};

/** Bed sheet for the other kind of ghost */
const sheet = (m) => {
  m.use('cloth').sheet(20, 8, (u, v) => {
    const a = u * Math.PI * 2, r = v < 0.45 ? 0.15 * Math.sin(((1 - v / 0.45) * 0.0 + (v / 0.45)) * Math.PI * 0.5) : 0.15 + 0.09 * ((v - 0.45) / 0.55) * (1 + 0.24 * Math.sin(a * 6)), y = v < 0.45 ? 0.14 * Math.cos((v / 0.45) * Math.PI * 0.5) : -0.34 * ((v - 0.45) / 0.55);
    return [Math.sin(-a) * r, y, Math.cos(-a) * r];
  }, 0xffffff, { both: true });
};
/** Block of the podium. Number 1, 2 or 3 in front as raised bars */
const block = (n) => (m) => {
  const h = [0.46, 0.32, 0.22][n - 1], c = [0xf2b52b, 0xb9c4d6, 0xc97f45][n - 1];
  m.use('paint').box(0, 0, 0, 0.78, h, 0.7, shade(c, -0.28), { top: c, bevel: 0.035 }).box(0, h - 0.07, 0, 0.84, 0.07, 0.76, c, { bevel: 0.022, top: shade(c, 0.25) });
  m.use('glow');
  const bars = { 1: [[0, 0.13, 0.03, 0.13]], 2: [[-0.03, 0.13, 0.024, 0.11], [0.03, 0.13, 0.024, 0.11]], 3: [[-0.045, 0.1, 0.022, 0.085], [0, 0.1, 0.022, 0.085], [0.045, 0.1, 0.022, 0.085]] }[n];
  for (const [x, y, w, k] of bars) m.box(x, y * h * 1.6 - 0.02, -0.352, w, k, 0.012, 0xfff0c8, { bevel: 0 });
};

// ---- gadgets and floating things ----
const cucumber = (m) => {
  m.use('plastic').line([[-0.17, 0.045, 0.02], [-0.09, 0.042, -0.006], [0, 0.042, -0.014], [0.09, 0.042, -0.006], [0.17, 0.045, 0.02]], 0.042, 0x2f8f3a, { sides: 9 });
  m.fine(() => {
    for (let i = 0; i < 9; i++) m.ball(-0.15 + i * 0.037, 0.07 + (i % 2) * 0.008, (i % 3) * 0.02 - 0.026, 0.008, 0.007, 0.008, 0x9fd86a, { sides: 5, rings: 3 });
    m.ball(0.186, 0.046, 0.026, 0.02, 0.02, 0.016, 0xc9b26a, { sides: 7, rings: 4 });
  });
};
const sprinkler = (m) => {
  m.use('metal').lathe(0, 0, 0, [[0, 0.13], [0.03, 0.13], [0.05, 0.05], [0.2, 0.032], [0.24, 0.06], [0.28, 0.05], [0.3, 0.015]], 0x3f7fd0, { sides: 12, top: 0xffd23f });
  for (let i = 0; i < 3; i++) m.rod([0, 0.25, 0], [Math.sin(i * 2.094) * 0.15, 0.29, Math.cos(i * 2.094) * 0.15], 0.012, 0xffd23f, { sides: 6 });
};
/** !! above a prop that missed the hop */
const alarm = (m) => {
  m.use('glow');
  for (const s of [-1, 1]) m.at(s * 0.055, 0, 0, { roll: s * -9 }, () => m.lathe(0, 0.075, 0, [[0, 0.017], [0.15, 0.036], [0.172, 0.022]], 0xff7a2a, { sides: 7 }).ball(0, 0.024, 0, 0.025, 0.025, 0.025, 0xff7a2a, { sides: 7, rings: 5 }));
};

/** [name, place code of the shader, builder]. Place: 0 body, 1 limb, 2 head, 3 tail, 4 eye, 5 own colours */
export const PARTS = [
  ['head', 2, head(false)], ['hooded', 2, head(true)], ['ear', 2, ear], ['eye', 4, eye], ['lid', 5, lid], ['chest', 0, chest], ['hips', 0, hips], ['thigh', 1, legs.thigh], ['arm', 1, legs.arm], ['shin', 1, legs.shin],
  ...Array.from({ length: 8 }, (_, i) => ['tail' + i, 3, tail(i)]), ...Array.from({ length: 6 }, (_, i) => ['stub' + i, 5, stub(i)]), ['sock', 5, sock],
  ['coat', 5, coat], ['sleeve', 5, sleeve], ['cuff', 1, cuff], ['boot', 5, boot], ['water', 5, water], ['glass', 5, glass],
  ['tank0', 5, tank(true)], ['tank1', 5, tank(false)], ...[0, 1, 2].flatMap((t) => [['gun0' + t, 5, gun(true, t)], ['gun1' + t, 5, gun(false, t)]]),
  ...[0, 1, 2, 3].flatMap((s) => [['wing' + s, 5, wing(s, false)], ['tip' + s, 5, wing(s, true)]]), ...[1, 2, 3, 4].map((t) => ['collar' + t, 5, collar(t)]), ['sheet', 5, sheet], ...[1, 2, 3].map((n) => ['block' + n, 5, block(n)]), ['cucumber', 5, cucumber], ['sprinkler', 5, sprinkler], ['alarm', 5, alarm],
];
export const PART = Object.fromEntries(PARTS.map(([name, place], i) => [name, { index: i, place }]));
/** @returns {import('../core/types.js').Mesh} detail 1 = far version */
export function buildPart(name, detail = 0) {
  const m = new MeshBuilder({ seed: PART[name].index + 3, detail });
  PARTS[PART[name].index][2](m);
  return m.build();
}
