// The eight characters. Each is one chunky piece, drawn with code: the feet are at y 0, x 0 is
// the middle and everybody is about 78 high. actors.js adds clothes, hats and the animation.
import { mix } from './tint.js';
import { paints } from './layout.js';
const fins = ['#e8306a', '#00988f', '#f07a1c', '#7434d4', '#c4203f', '#2a9a35', '#2166d8', '#9a90d6'];
export const ink = '#0b1834';
const shade = (hex) => mix(hex, '#2b1c78', 0.3);
const TAU = Math.PI * 2;

// The pen every shape draws with. `walk` is null when standing, otherwise the step in radians.
export function pen(c, i, o) {
  const tone = paints[i],
    fin = fins[i];
  const pace = o.walk == null ? 0 : Math.sin(o.walk);
  const k = { c, ...o, tone, fin, pace, moving: o.walk != null };
  k.paint = (p, f, l, w = 3) => {
    if (f) ((c.fillStyle = f), c.fill(p));
    if (l) ((c.strokeStyle = l), (c.lineWidth = w), c.stroke(p));
  };
  k.path = (d, f, l = ink, rule) => {
    const p = new Path2D(d);
    if (f) ((c.fillStyle = f), c.fill(p, rule ?? 'nonzero'));
    if (l) ((c.strokeStyle = l), c.stroke(p));
  };
  k.oval = (x, y, w, h, f, l, r = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, w, h, r, 0, TAU);
    k.paint(p, f, l, c.lineWidth);
  };
  // A solid part: flat color, one shadow along the right and lower edge, thick outline.
  k.form = (d, col = tone, dx = -5, dy = -4, line = 3) => {
    const p = d instanceof Path2D ? d : new Path2D(d);
    c.save();
    c.clip(p);
    c.fillStyle = shade(col);
    c.fillRect(-90, -130, 180, 170);
    c.translate(dx, dy);
    c.fillStyle = col;
    c.fill(p);
    c.restore();
    k.paint(p, null, ink, line);
  };
  k.ball = (x, y, w, h, col, dx, dy, line, r = 0) => {
    const p = new Path2D();
    p.ellipse(x, y, w, h, r, 0, TAU);
    k.form(p, col, dx, dy, line);
  };
  k.at = (x, y, r, fn, s = 1) => {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(s, Math.abs(s));
    fn();
    c.restore();
  };
  // Two legs that step in turn. `draw` gets the side.
  k.legs = (gap, draw) => {
    for (const s of [-1, 1])
      k.at(
        1 + s * gap + pace * s * 5,
        Math.min(0, -Math.cos(o.walk ?? Math.PI / 2) * s * 6),
        pace * s * 0.3,
        () => draw(s),
      );
  };
  k.shine = (d, w = 3.4) => k.paint(new Path2D(d), null, '#ffffffd0', w);
  // An angry brow over the eye on side s.
  k.brow = (s, x, y, w, h) =>
    k.paint(new Path2D(`M${x + s * (w + 3.4)} ${y - h - 3.6} L${x - s * (w + 0.6)} ${y - h * 0.42}`), null, ink, 3.8);
  // Dark shiny eyes; closed on a blink, crosses when fallen. In the death scenes they can also be scared or evil.
  k.eyes = (x, y, gap, w = 4.6, h = 7.4) => {
    for (const s of [-1, 1]) {
      const u = x + s * gap;
      if (o.fallen) k.paint(new Path2D(`M${u - 4} ${y - 4}l8 8m0 -8l-8 8`), null, ink, 3);
      else if (o.blink) k.paint(new Path2D(`M${u - 4} ${y + 1}q4 3 8 0`), null, ink, 2.6);
      else if (o.mood === 'scared') {
        if (!w) continue;
        k.oval(u, y - 1, w * 1.42, h * 1.22, '#fff', ink);
        k.oval(u + 0.6, y, 1.9, 2.3, '#0a1028', null);
      } else {
        k.oval(u, y, w, h, '#0a1028', null);
        k.oval(u - w * 0.25, y - h * 0.4, w * 0.42, h * 0.3, '#fff', null);
        k.oval(u + w * 0.2, y + h * 0.55, w * 0.4, h * 0.16, '#8e98fbb0', null);
        if (o.mood === 'evil' && w) k.brow(s, u, y, w, h);
      }
    }
  };
  // Bright eyes behind dark glass.
  k.glow = (x, y, gap, w = 3.6, h = 6) => {
    for (const s of [-1, 1]) {
      const u = x + s * gap;
      if (o.fallen) k.paint(new Path2D(`M${u - 3} ${y - 3}l6 6m0 -6l-6 6`), null, '#fff', 2.6);
      else if (o.mood === 'evil')
        k.path(
          `M${u + s * w * 1.35} ${y - h * 0.95} L${u - s * w * 1.25} ${y - h * 0.1} Q${u} ${y + h * 1.3} ${u + s * w * 1.35} ${y - h * 0.95}Z`,
          '#ff4a3d',
          null,
        );
      else if (o.mood === 'scared') {
        k.oval(u, y, w * 1.4, h * 1.1, '#fff', null);
        k.oval(u + 0.5, y + 0.6, 1.5, 1.8, '#0a1028', null);
      } else k.oval(u, y, w, o.blink ? 1.2 : h, '#fff', null);
    }
  };
  k.cheeks = (x, y, gap) => {
    for (const s of [-1, 1]) k.oval(x + s * gap, y, 4.2, 2.4, '#ff3d6e70', null);
  };
  k.smile = (x, y, w = 5) => {
    if (o.fallen) k.paint(new Path2D(`M${x - w} ${y + 3}Q${x} ${y - 2} ${x + w} ${y + 3}`), null, ink, 2.4);
    else if (o.mood === 'evil') {
      const v = w * 1.35;
      k.path(`M${x - v} ${y - 2} Q${x} ${y + 1.5} ${x + v} ${y - 2} Q${x + v * 0.7} ${y + w * 1.25} ${x} ${y + w * 1.25} Q${x - v * 0.7} ${y + w * 1.25} ${x - v} ${y - 2}Z`, '#fff', ink);
      k.paint(new Path2D(`M${x - v * 0.45} ${y - 0.4} V${y + w} M${x} ${y} V${y + w * 1.2} M${x + v * 0.45} ${y - 0.4} V${y + w}`), null, ink, 1.4);
    } else if (o.mood === 'scared') k.oval(x, y + 3, 4.6, 5, '#7d2447', ink);
    else if (k.moving) k.oval(x, y + 2, 3.2, 3.6, '#7d2447', null);
    else k.paint(new Path2D(`M${x - w} ${y}Q${x} ${y + w} ${x + w} ${y}`), null, ink, 2.4);
  };
  return k;
}
// A foot in a boot. Clothes can bring their own color.
const boot = (k, col, toe = 11) =>
  k.form(
    `M-8 -15 H7 V-8 Q${toe} -7 ${toe} -3 Q${toe} 0 ${toe - 3} 0 H-6 Q-8 0 -8 -3Z`,
    k.shoe ?? col,
    -3,
    -3,
    2.8,
  );
export const mitt = (k) =>
  k.form('M-6 -5 Q0 -8 6 -5 C8 3 7 9 5 12 Q0 16 -5 12 C-7 8 -8 3 -6 -5Z', k.sleeve ?? k.tone, -3, -3, 2.8);

/* `top`: how high the bare character is. `head`: where hats sit [x, y, size]. `face`: where glasses
   and faces sit. `suit`: what clothes cover [upper edge, x, y, width, height]. `hand`: where a held
   thing goes. `behind`, `legs`, `front`, `over` and `late` are drawn in that order; the body comes
   between `legs` and `front`, hats between `over` and `late`. */
export const shapes = {
  diver: {
    name: 'Diver',
    top: 77,
    head: [1, -54, 1],
    face: [2, -49, 0.62],
    suit: [-31, 1, 6, 1.72, 1],
    hand: [27, -25],
    body: 'M-24 -46 C-24 -68 -14 -77 1 -77 C17 -77 26 -67 26 -46 V-16 Q26 -9 19 -9 H-17 Q-24 -9 -24 -16Z',
    behind(k) {
      if (k.back) return;
      k.form(
        'M-37 -48 Q-37 -57 -29 -57 Q-21 -57 -21 -48 V-22 Q-21 -15 -29 -15 Q-37 -15 -37 -22Z',
        '#ffd23f',
        -4,
        -3,
      );
      k.path('M-33 -57 V-62 H-25 V-57', '#aebfd2');
      k.paint(new Path2D('M-37 -40 H-21 M-37 -28 H-21'), null, ink, 2.4);
    },
    legs: (k) => k.legs(11, () => boot(k, k.fin, 13)),
    front(k) {
      if (k.back) {
        for (const x of [-10, 11]) {
          k.form(
            `M${x - 9} -52 Q${x - 9} -61 ${x} -61 Q${x + 9} -61 ${x + 9} -52 V-24 Q${x + 9} -17 ${x} -17 Q${x - 9} -17 ${x - 9} -24Z`,
            '#ffd23f',
            -4,
            -3,
          );
          k.path(`M${x - 4} -61 V-66 H${x + 4} V-61`, '#aebfd2');
        }
        k.path('M-22 -44 H24 V-38 H-22Z', '#33406b');
        return;
      }
      k.ball(6, -49, 19, 18.5, '#e9b24a', -3, -3);
      for (let n = 0; n < 8; n++)
        k.oval(
          6 + Math.cos(n * 0.785 + 0.39) * 16,
          -49 + Math.sin(n * 0.785 + 0.39) * 15.6,
          1.3,
          1.3,
          '#8a5a1d',
          null,
        );
      k.oval(6, -49, 13.4, 13, '#12305f', ink);
      k.oval(6, -43.5, 10.5, 6, '#1d5590', null);
      k.glow(7, -48, 5.6);
      k.shine('M-3.500 -53 Q-1.500 -58 3 -59.500', 2.6);
    },
    gloss: (k) => k.shine('M-18 -58 Q-14 -70 -3 -72'),
    arms: [
      [-25, -31, 0.35],
      [27, -31, -0.35],
    ],
  },
  axo: {
    name: 'Axolotl',
    top: 75,
    head: [1, -52, 1.02],
    face: [1, -51, 1.04],
    suit: [-31, 1, 5, 1.74, 0.98],
    hand: [28, -25],
    body: 'M-25 -46 C-25 -66 -14 -75 1 -75 C16 -75 27 -66 27 -46 C28 -32 27 -22 24 -14 Q22 -8 14 -8 H-12 Q-20 -8 -22 -14 C-25 -22 -26 -32 -25 -46Z',
    behind(k) {
      k.at(-18, -18, k.pace * 0.14, () =>
        k.form('M6 -8 C-8 -8 -14 -16 -22 -26 C-34 -14 -30 6 -10 9 Q4 10 10 6Z', k.fin, -4, -4),
      );
      for (const s of [-1, 1])
        for (const n of [-1, 0, 1])
          k.at(
            1 + s * 23,
            -53 + n * 10,
            s * (n * 0.62 - 0.08) + k.pace * 0.1,
            () => {
              k.form(
                'M-5 -5 C2 -11 8 -8 10 -10 C13 -7 17 -9 19 -5 C24 -4 24 3 19 4 C17 8 13 6 10 9 C7 6 2 9 -5 5Z',
                k.fin,
                -2,
                -3,
                2.8,
              );
              k.paint(new Path2D('M0 0 H14'), null, '#ffffff90', 2);
            },
            s,
          );
    },
    legs: (k) => k.legs(12, () => boot(k, k.tone, 11)),
    front(k) {
      if (k.back) return k.form('M-4 -72 Q1 -80 6 -72 V-22 Q1 -16 -4 -22Z', k.fin, -3, -2);
      k.oval(3, -20, 15, 10.5, '#ffffff66', null);
      k.cheeks(5, -42, 18);
      k.eyes(5, -51, 11.5, 4.8, 7.6);
      k.smile(5, -43, 6);
    },
    gloss: (k) => k.shine('M-19 -56 Q-15 -68 -4 -70'),
    arms: [
      [-26, -31, 0.4],
      [28, -31, -0.4],
    ],
  },
  shark: {
    name: 'Shark',
    top: 82,
    head: [1, -53, 1.04],
    face: [2, -44, 0.86],
    suit: [-27, 1, 7, 1.74, 0.94],
    hand: [29, -23],
    body: 'M-25 -40 C-26 -58 -16 -72 2 -82 C19 -72 29 -58 28 -40 V-16 Q28 -8 20 -8 H-17 Q-25 -8 -25 -16Z',
    behind(k) {
      k.at(-20, -14, k.pace * 0.16, () =>
        k.form(
          'M8 -7 C-6 -5 -10 -12 -14 -26 C-22 -20 -24 -12 -21 -6 C-26 -2 -28 4 -25 10 C-14 9 -6 6 8 5Z',
          k.tone,
          -3,
          -4,
        ),
      );
      if (!k.back) k.form('M-20 -60 C-30 -62 -38 -56 -43 -46 C-34 -46 -28 -42 -22 -34Z', k.tone, -3, -3);
    },
    legs: (k) => k.legs(12, () => boot(k, k.tone, 12)),
    front(k) {
      if (k.back) {
        k.form('M-5 -30 C-7 -46 -3 -60 10 -68 C9 -54 11 -42 9 -30 Q2 -25 -5 -30Z', k.fin, -4, -3);
        return;
      }
      k.path('M-11 -9.500 C-13 -21 -5 -25 4 -25 C14 -25 21 -21 19 -9.500Z', '#ffffffb8', null);
      k.path(
        'M-15 -45 C-15 -58 -6 -62 5 -62 C16 -62 25 -58 25 -45 C25 -33 16 -29 5 -29 C-6 -29 -15 -33 -15 -45Z',
        '#14234f',
        null,
      );
      k.eyes(5, -45, 9, 0, 0);
      k.glow(5, -45, 7.4, 4, 6.6);
      k.path(
        'M-13 -53 L-9.500 -45 L-5 -58 L-1 -50.500 L5 -61 L11 -50.500 L15 -58 L19.500 -45 L23 -53 Q18 -63 5 -63 Q-8 -63 -13 -53Z',
        '#fff',
        null,
      );
      k.path(
        'M-12 -36 L-7 -39.500 L-3 -32 L1 -37 L5 -30 L9 -37 L13 -32 L17 -39.500 L22 -36 Q17 -28 5 -28 Q-7 -28 -12 -36Z',
        '#fff',
        null,
      );
      k.path(
        'M-15 -45 C-15 -58 -6 -62 5 -62 C16 -62 25 -58 25 -45 C25 -33 16 -29 5 -29 C-6 -29 -15 -33 -15 -45Z',
        null,
      );
      k.oval(-10, -65, 2.4, 3, ink, null);
      k.oval(15, -67, 2.4, 3, ink, null);
    },
    gloss: (k) => k.shine('M-20 -50 Q-18 -60 -13 -65'),
    arms: [
      [-25, -28, 0.6],
      [28, -28, -0.6],
    ],
    arm: (k) => k.form('M-6 -5 Q0 -8 6 -5 C8 4 6 12 -1 19 C-7 13 -8 4 -6 -5Z', k.tone, -3, -3, 2.8),
  },
  octo: {
    name: 'Octopus',
    top: 81,
    head: [1, -53, 1.1],
    face: [1, -47, 1.08],
    suit: [-33, 1, -5, 1.62, 0.74],
    hand: [31, -20],
    body: 'M-28 -50 C-30 -70 -16 -81 1 -81 C18 -81 32 -70 30 -50 C29 -40 25 -34 25 -26 Q25 -19 17 -18 H-15 Q-23 -19 -23 -26 C-23 -34 -27 -40 -28 -50Z',
    behind() {},
    legs(k) {
      const arms = [
        [-19, -27, -34, -6, -43, -16, 0],
        [21, -27, 36, -6, 45, -16, 1.4],
        [-11, -21, -17, 1, -28, -4, 2.6],
        [13, -21, 19, 1, 30, -4, 3.6],
        [1, -20, 0, -5, 5, -2.5, 5],
      ];
      for (const [x, y, u, v, p, q, f] of arms) {
        const w = k.moving ? Math.sin(k.walk + f) * 4 : 0;
        const d = new Path2D(`M${x} ${y} Q${u + w} ${v} ${p + w * 1.3} ${q - Math.abs(w) * 0.7}`);
        k.paint(d, null, ink, 16);
        k.paint(d, null, shade(k.tone), 10.4);
        k.c.save();
        k.c.translate(-1.2, -1.4);
        k.paint(d, null, k.tone, 7.4);
        k.c.restore();
      }
    },
    front(k) {
      for (const [x, y, r] of [
        [-12, -71, 3],
        [15, -73, 4],
        [22, -62, 2.6],
      ])
        k.oval(x, y, r, r * 0.85, k.fin + 'b0', null);
      if (k.back)
        for (const [x, y, r] of [
          [-8, -52, 4.6],
          [8, -42, 3.4],
          [2, -62, 3],
        ])
          k.oval(x, y, r, r * 0.85, k.fin + 'b0', null);
      if (k.back) return;
      k.cheeks(4, -37, 18);
      k.eyes(5, -47, 11.5, 5.4, 8.6);
      if (k.fallen || k.moving || k.mood) k.smile(5, -37, 4);
      else k.oval(5, -35, 3, 3, '#7d2447', ink);
    },
    gloss: (k) => k.shine('M-22 -58 Q-19 -71 -8 -75'),
    arms: [],
  },
  puffer: {
    name: 'Puffer fish',
    top: 82,
    head: [1, -46, 1.16],
    face: [1, -44, 1.2],
    suit: [-27, 1, 6, 2.05, 0.96],
    hand: [35, -24],
    body: 'M-31 -40 C-31 -60 -17 -71 1 -71 C19 -71 33 -60 33 -40 C33 -20 20 -8 1 -8 C-18 -8 -31 -20 -31 -40Z',
    behind(k) {
      k.at(-28, -30, k.pace * 0.25, () =>
        k.form('M6 -6 C-4 -14 -12 -14 -18 -12 C-14 -4 -14 2 -19 9 C-10 12 -2 8 6 5Z', k.fin, -3, -3),
      );
      const p = new Path2D();
      for (let n = 0; n < 15; n++) {
        const a = -2.83 + n * 0.404 - (n > 11 ? 0 : 0),
          r = [32, 31.5];
        const q = (t, e) => [1 + Math.cos(t) * (r[0] + e), -39.5 + Math.sin(t) * (r[1] + e)];
        if (Math.sin(a) > 0.62) continue;
        const m = new Path2D(`M${q(a - 0.13, -3)} L${q(a, 10)} L${q(a + 0.13, -3)}Z`);
        p.addPath(m);
      }
      k.paint(p, k.fin, ink, 3);
    },
    legs: (k) => k.legs(11, () => boot(k, '#ffc739', 12)),
    front(k) {
      if (!k.back) {
        k.c.save();
        k.c.clip(new Path2D(this.body));
        k.oval(4, -9, 30, 19, '#ffffffc0', null);
        k.c.restore();
        k.path(this.body, null);
      }
      for (const [x, y] of k.back
        ? [
            [-14, -52],
            [2, -58],
            [18, -52],
            [-18, -36],
            [-2, -40],
            [14, -36],
            [-8, -24],
            [8, -24],
          ]
        : [
            [-10, -63],
            [4, -65],
            [17, -61],
          ])
        k.path(`M${x - 3.4} ${y + 3} L${x} ${y - 5} L${x + 3.4} ${y + 3}`, k.fin, null);
      if (k.back) return;
      k.cheeks(5, -34, 21);
      k.eyes(5, -44, 14, 5.6, 8.4);
      if (k.fallen || k.mood) k.smile(5, -34, 5);
      else {
        k.oval(5, -33, 6, k.moving ? 5 : 4, k.fin, ink);
        k.oval(5, -33, 2.6, k.moving ? 2.4 : 1, '#5b1734', null);
      }
    },
    gloss: (k) => k.shine('M-24 -46 Q-21 -60 -10 -65'),
    arms: [
      [-31, -30, 0.9],
      [34, -30, -0.9],
    ],
    arm: (k) =>
      k.form(
        'M-6 -4 Q0 -8 6 -4 C10 4 8 12 5 15 C2 12 1 14 -1 16 C-3 12 -5 13 -7 13 C-9 6 -9 1 -6 -4Z',
        k.fin,
        -3,
        -3,
        2.8,
      ),
  },
  crab: {
    name: 'Crab',
    top: 77,
    head: [3, -39, 0.78],
    face: [-1.5, -68, 1.56],
    beard: [1, -42, 1.1],
    suit: [-26, 1, 3, 2.1, 0.8],
    hand: [33, -31],
    body: 'M-33 -32 C-33 -50 -18 -57 1 -57 C20 -57 35 -50 35 -32 C35 -17 23 -10 1 -10 C-21 -10 -33 -17 -33 -32Z',
    behind(k) {
      for (const s of [-1, 1]) {
        const d = new Path2D(`M${1 + s * 28} -30 Q${1 + s * 42} -28 ${1 + s * 42} -40`);
        k.paint(d, null, ink, 13);
        k.paint(d, null, k.tone, 7);
      }
    },
    legs(k) {
      for (const s of [-1, 1])
        for (const n of [0, 1, 2]) {
          const w = k.moving ? Math.sin(k.walk + n * 2.1 + (s > 0 ? 1.6 : 0)) * 4 : 0;
          const d = new Path2D(
            `M${1 + s * (10 + n * 7)} -16 Q${1 + s * (15 + n * 11)} -17 ${1 + s * (12 + n * 11) + w} ${-3.5 - Math.max(0, w)}`,
          );
          k.paint(d, null, ink, 11);
          k.paint(d, null, k.fin, 5.4);
        }
    },
    front(k) {
      if (k.back)
        return k.paint(new Path2D('M-20 -44 Q1 -52 22 -44 M-24 -32 Q1 -40 26 -32'), null, shade(k.tone), 4);
      for (const [x, y] of [
        [-20, -44],
        [-13, -49],
        [22, -46],
      ])
        k.oval(x, y, 2.6, 2, k.fin + 'a0', null);
      k.cheeks(5, -31, 19);
      k.smile(5, -34, 8);
    },
    late(k) {
      if (k.back) return;
      for (const s of [-1, 1]) {
        const d = new Path2D(`M${5 + s * 15} -51 L${5 + s * 17} -66`);
        k.paint(d, null, ink, 9.5);
        k.paint(d, null, k.tone, 4.4);
        const x = 5 + s * 17.5;
        k.oval(x, -68, 8.4, k.blink ? 3 : 9, '#fff', ink);
        if (k.fallen) k.paint(new Path2D(`M${x - 3.5} -71.500l7 7m0 -7l-7 7`), null, ink, 2.6);
        else if (k.mood === 'scared') k.oval(x + 0.6, -67.5, 2.2, 2.6, '#0a1028', null);
        else if (!k.blink) {
          k.oval(x + 1, -67, 4.4, 5.6, '#0a1028', null);
          k.oval(x - 0.6, -69.5, 1.8, 2, '#fff', null);
          if (k.mood === 'evil') k.brow(s, x, -68, 5.5, 7);
        }
      }
    },
    over(k) {
      for (const s of [-1, 1])
        k.at(
          1 + s * 42,
          -40,
          s * (0.12 + k.pace * s * 0.22),
          () => {
            k.form(
              'M-2 3 C-14 1 -19 -13 -11 -25 C-10 -18 -6 -14 0 -14 C-3 -19 -1 -27 6 -30 C17 -20 15 0 -2 3Z',
              k.tone,
              -3,
              -3,
            );
            k.shine('M-11 -8 Q-10 -4 -7 -2', 2.4);
          },
          s,
        );
    },
    gloss: (k) => k.shine('M-26 -38 Q-23 -48 -12 -52'),
    arms: [],
  },
  penguin: {
    name: 'Penguin',
    top: 91,
    head: [1, -56, 0.98],
    face: [1, -53, 0.92],
    suit: [-32, 1, 6, 1.76, 1.02],
    hand: [30, -20],
    body: 'M-25 -38 C-27 -64 -16 -80 1 -80 C18 -80 29 -64 27 -38 C27 -16 21 -7 1 -7 C-19 -7 -25 -16 -25 -38Z',
    behind(k) {
      k.path('M0 -77 C-6 -83 -4 -89 1 -91 C1 -87 4 -87 8 -89 C9 -84 7 -80 4 -77Z', k.fin);
    },
    legs: (k) =>
      k.legs(10, () =>
        k.form('M-7 -8 H6 C12 -6 15 -3 14 0 H-9 C-10 -4 -9 -7 -7 -8Z', '#ffa52a', -3, -3, 2.8),
      ),
    front(k) {
      if (k.back) return;
      k.path(
        'M4 -65 C-2 -73 -17 -70 -17 -54 C-17 -46 -13 -41 -13 -34 C-15 -18 -9 -11 4 -11 C18 -11 23 -18 21 -34 C21 -41 25 -46 25 -54 C25 -70 10 -73 4 -65Z',
        '#fff',
        null,
      );
      k.path(
        'M21 -34 C21 -41 25 -46 25 -54 C25 -58 24 -61 22 -63 C22 -52 17 -46 17 -34 C18 -18 10 -12 0 -11 C16 -10 23 -16 21 -34Z',
        '#cfdcf2',
        null,
      );
      k.cheeks(4, -44, 13);
      k.eyes(4, -53, 9, 4.2, 6.8);
      k.path('M-3 -47 Q4 -52 11 -47 Q9 -40 4 -38.500 Q-1 -40 -3 -47Z', '#ffb52e');
      if (k.moving) k.paint(new Path2D('M-1 -45 Q4 -42 9 -45'), null, ink, 2);
    },
    gloss: (k) => k.shine('M-20 -56 Q-18 -70 -8 -75'),
    arms: [
      [-25, -36, 0.42],
      [28, -36, -0.42],
    ],
    arm: (k) => k.form('M-6 -6 Q0 -9 6 -6 C8 6 6 16 -1 22 C-8 16 -9 4 -6 -6Z', k.tone, -3, -3, 2.8),
  },
  bowl: {
    name: 'Fishbowl',
    top: 80,
    head: [1, -56, 0.98],
    face: [3, -53, 0.7],
    suit: [-34, 1, 6, 1.72, 0.98],
    hand: [29, -22],
    body: 'M-20 -36 H22 Q27 -35 27 -27 V-17 Q27 -9 19 -9 H-17 Q-25 -9 -25 -17 V-27 Q-25 -35 -20 -36Z',
    // The fish keeps swimming while the diver stands still.
    alive: true,
    behind() {},
    legs: (k) => k.legs(12, () => boot(k, '#ffc739', 12)),
    front(k) {
      if (k.back) k.form('M-14 -30 H16 V-14 H-14Z', '#ffd23f', -3, -3);
      else
        (k.oval(-8, -20, 4.4, 4.4, '#dff6ff', ink),
          k.paint(new Path2D('M-8 -20 L-5.500 -22'), null, '#e8263c', 2),
          k.path('M4 -24 H18 V-16 H4Z', '#33406b'),
          k.oval(8, -20, 1.8, 1.8, '#70f0a0', null),
          k.oval(14, -20, 1.8, 1.8, '#ff6148', null));
    },
    over(k) {
      const c = k.c,
        d = 'M-14 -36 C-26 -42 -28 -58 -21 -68 Q-13 -80 1 -80 Q15 -80 23 -68 C30 -58 28 -42 16 -36Z';
      const p = new Path2D(d);
      k.paint(p, '#dcf6ff70', null);
      c.save();
      c.clip(p);
      const w = Math.sin(k.swim * 2) * 1.6;
      k.path(`M-32 ${-66 + w} Q-14 ${-70 - w} 1 ${-66} T34 ${-66 - w} V-30 H-32Z`, '#3fb6f0c8', null);
      k.path(`M-32 ${-66 + w} Q-14 ${-70 - w} 1 ${-66} T34 ${-66 - w}`, null, '#d9f6ff');
      k.path('M-20 -30 Q-10 -46 -8 -36 Q-4 -48 -1 -36 L0 -30Z', '#22a06b', null);
      for (const [x, y, r] of [
        [17, 8, 1.8],
        [13, 20, 1.3],
        [19, 26, 1.1],
      ])
        k.oval(x, -38 - ((y + k.swim * 4.456) % 28), r, r, '#ffffffb0', null);
      const turn = k.fallen || k.moving || Math.cos(k.swim) > -0.55 ? 1 : -1;
      k.at(
        2 + (k.moving ? 1 : Math.sin(k.swim) * 4),
        -53 + Math.sin(k.swim * 2) * 1.4,
        k.fallen ? Math.PI : 0,
        () => {
          k.form('M-9 0 C-16 -9 -19 -9 -21 -7 C-18 -2 -18 2 -21 7 C-18 9 -15 8 -9 0Z', k.fin, -2, -2, 2.6);
          k.form('M-11 0 C-7 -12 9 -13 15 0 C9 12 -7 12 -11 0Z', k.tone, -2, -3, 2.6);
          k.path('M-1 1 Q-7 3 -6 8 Q0 8 3 4Z', k.fin);
          if (k.fallen) k.paint(new Path2D('M5 -5l5 5m0 -5l-5 5'), null, ink, 2.2);
          else if (k.blink) k.paint(new Path2D('M5 -1.500 h5'), null, ink, 2);
          else
            k.mood === 'scared'
              ? (k.oval(7.4, -2.8, 4.6, 5, '#fff', ink), k.oval(8, -2.6, 1.4, 1.6, '#0a1028', null))
              : (k.oval(7.4, -2.4, 3.4, 4, '#fff', null),
                k.oval(8.2, -2.2, 2.2, 2.9, '#0a1028', null),
                k.oval(7.5, -3.4, 0.9, 1, '#fff', null),
                k.mood === 'evil' && k.paint(new Path2D('M2 -8 L12 -4.2'), null, ink, 2.8));
        },
        k.back ? -turn : turn,
      );
      c.restore();
      k.paint(p, null, ink, 3);
      k.shine('M-20 -54 Q-20 -68 -9 -74', 3.4);
      k.oval(18, -46, 1.6, 4, '#ffffffa0', null, 0.3);
      k.form(
        'M-18 -40 H20 Q23 -40 23 -36.500 Q23 -33 20 -33 H-18 Q-21 -33 -21 -36.500 Q-21 -40 -18 -40Z',
        '#c4d2e2',
        -3,
        -2,
      );
    },
    gloss: (k) => k.shine('M-20 -27 V-19'),
    arms: [
      [-26, -28, 0.45],
      [28, -28, -0.45],
    ],
  },
};
