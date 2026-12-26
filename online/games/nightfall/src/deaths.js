// How the killer got you: short cartoon scenes for whoever was just killed, played by the killer's own
// character and yours, clothes and all. Every scene is a function of time, so nothing has to be stepped.
import { draw, sheet, shapeOf, MID, FLOOR } from './actors.js';
import { slots, SHAPE } from './wardrobe.js';
import { pen, ink } from './shapes.js';
import { clamp, paints } from './layout.js';
const { sin, cos, abs, max, min, PI, floor, sqrt, hypot, atan2 } = Math;
const TAU = PI * 2,
  RED = '#e5162f',
  DARK = '#8f0b20',
  BONE = '#fff4dc',
  STEEL = '#dbe6f3';
const lin = (u) => u,
  fast = (u) => 1 - (1 - u) ** 3,
  slow = (u) => u ** 3,
  both = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2),
  spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 2 ** (-9 * u) * sin((u * 9 - 0.75) * (TAU / 3)) + 1);
function bounce(u) {
  const n = 7.5625,
    d = 2.75;
  if (u < 1 / d) return n * u * u;
  if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75;
  if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375;
  return n * (u -= 2.625 / d) * u + 0.984375;
}
const seg = (t, a, b, ease = lin) => ease(clamp((t - a) / (b - a), 0, 1));
const mid = (a, b, u) => a + (b - a) * u;
// The same number for the same seed: the drops of one scene always fly the same way.
const dice = (n) => {
  const v = sin(n * 127.1 + 11.7) * 43758.5453;
  return v - floor(v);
};

// One of the two on stage. Pictures are drawn when a scene first needs them.
function actor({ i, look, name }, size, armed) {
  look = [...look];
  // The killer needs that hand.
  if (armed && slots[4][look[4]]?.hold) look[4] = '';
  const shape = shapeOf(look),
    top = slots[3][look[3]] ?? {},
    pictures = new Map(),
    tone = paints[i];
  const keep = (key, make) => {
    if (!pictures.has(key)) pictures.set(key, make());
    return pictures.get(key);
  };
  const img = (mood, pose = 0, free = false) =>
    keep([mood, pose, free].join(), () => draw(i, pose, false, look, { size, mood, free }));
  return {
    i,
    name,
    shape,
    tone,
    img,
    // A picture with something painted over it, and only over it.
    over: (key, base, paint) =>
      keep(key, () => {
        const a = sheet(base.width, base.height),
          c = a.getContext('2d');
        c.drawImage(base, 0, 0);
        c.globalCompositeOperation = 'source-atop';
        c.scale(size, size);
        c.translate(MID / 2, FLOOR / 2);
        paint(c);
        return a;
      }),
    hat: () => look[0] && keep('hat', () => draw(i, 0, false, look, { size, part: 'hat' })),
    glove: top.glove ?? (top.sleeve === 'skin' ? tone : (top.sleeve ?? top.body)) ?? (look[SHAPE] === 'puffer' ? '#c4203f' : tone),
    // Where the head comes off, and how wide it is there.
    neck: shape.suit[0],
    wide: shape.suit[3] * 14.2,
    shoulder: shape.arms[1] ?? [shape.hand[0] - 9, shape.hand[1] - 4],
  };
}

// Everything the scenes draw with. The floor is y 0, the middle x 0, and a character is about 80 high.
function theatre(c, K, V) {
  const k = pen(c, K.i, {});
  // These two draw with whatever width the last line had. Here every outline is the same.
  for (const name of ['path', 'oval']) {
    const plain = k[name];
    k[name] = (...how) => {
      c.lineWidth = 2.6;
      plain(...how);
    };
  }
  const at = (x, y, r, fn, sx = 1, sy = sx) => {
    c.save();
    c.translate(x, y);
    if (r) c.rotate(r);
    if (sx !== 1 || sy !== 1) c.scale(sx, sy);
    fn();
    c.restore();
  };
  // A character with the feet at x, y. `turn` is around px, py; `clip` is a part of the picture to show.
  function put(image, x, y, { r = 0, px = 0, py = 0, sx = 1, sy = 1, clip, rule, on } = {}) {
    c.save();
    c.translate(x + px, y + py);
    c.rotate(r);
    c.translate(-px, -py);
    c.scale(sx, sy);
    c.save();
    if (clip) c.clip(clip, rule ?? 'nonzero');
    c.drawImage(image, -MID / 2, -FLOOR / 2, 151, 132);
    c.restore();
    c.lineWidth = 2.6;
    on?.();
    c.restore();
  }
  const a = {
    c,
    k,
    K,
    V,
    at,
    put,
    calm: false,
    view: { l: -90, r: 90, t: -130, b: 45 },
    // The killer looks right, the victim looks left.
    killer(x, y = 0, o = {}) {
      put(K.img(o.mood ?? 'evil', o.pose ?? 0, !!o.free), x, y, o);
    },
    victim(x, y = 0, o = {}) {
      put(o.image ?? V.img(o.mood, o.pose ?? 0), x, y, { ...o, sx: -(o.sx ?? 1) });
    },
    // The killer's long arm, from the shoulder of somebody standing at x to a hand at u, v.
    reach(x, y, u, v, bend = 10) {
      const p = x + K.shoulder[0] - 2,
        q = y + K.shoulder[1] + 2,
        d = new Path2D(`M${p} ${q} Q${(p + u) / 2} ${(q + v) / 2 + bend} ${u} ${v}`);
      k.paint(d, null, ink, 11.5);
      k.paint(d, null, K.glove, 6);
    },
    fist: (x, y) => k.oval(x, y, 6.4, 6, K.glove, ink),
    // Straight up and down: a jump of height h, n times a second.
    hop: (t, n = 2.4, h = 5) => -abs(sin(t * n * PI)) * h,
    walk: (t, from = 0) => 2 + (floor((t - from) * 13) % 8),
    shiver: (t, n = 0.8) => sin(t * 75) * n,

    // Blood. Each entry is { at, n, x, y, dir, spread, v, seed, size, g, to }: `to` lets them come one after another.
    blood(t, list) {
      const wet = new Path2D(),
        shine = new Path2D();
      const dot = (p, x, y, w, h, r) => {
        p.moveTo(x + cos(r) * w, y + sin(r) * w);
        p.ellipse(x, y, w, h, r, 0, TAU);
      };
      for (const { at: from, to = from, n, x, y, dir = -PI / 2, spread = 0.8, v = 130, seed = 1, size = 2.6, g = 330 } of list)
        for (let i = 0; i < n; i++) {
          const age = t - from - ((to - from) * i) / n;
          if (age <= 0) continue;
          const s = seed * 100 + i,
            turn = dir + (dice(s) - 0.5) * 2 * spread,
            speed = v * (0.35 + 0.65 * dice(s + 0.3)),
            vx = cos(turn) * speed,
            vy = sin(turn) * speed,
            r = size * (0.45 + 0.85 * dice(s + 0.6)),
            ground = dice(s + 0.8) * 17 - 5,
            land = (-vy + sqrt(vy * vy + 2 * g * max(0, ground - y))) / g;
          if (age >= land) {
            const grow = 1 + min(1, (age - land) * 9) * 0.9;
            dot(wet, x + vx * land, ground, r * grow, r * 0.42, 0);
          } else {
            const w = vy + g * age,
              fly = hypot(vx, w),
              px = x + vx * age,
              py = y + vy * age + (g * age * age) / 2,
              long = r * (1.5 + min(2.2, fly / 80));
            const q = atan2(w, vx),
              e = r * 0.8;
            wet.moveTo(px + cos(q - 1.95) * e, py + sin(q - 1.95) * e);
            wet.arc(px, py, e, q - 1.95, q + 1.95);
            wet.lineTo(px - cos(q) * long, py - sin(q) * long);
            wet.closePath();
            if (r > 2.6) dot(shine, px - r * 0.2, py - r * 0.3, r * 0.2, r * 0.2, 0);
          }
        }
      k.paint(wet, null, DARK, 1.3);
      k.paint(wet, RED);
      c.fillStyle = '#ffb3bc';
      c.fill(shine);
    },
    // A stream that does not stop, as from a garden hose, between two moments.
    jet(t, from, to, x, y, dir, v, width = 3, g = 330) {
      if (t <= from) return;
      const p = new Path2D(),
        vx = cos(dir) * v,
        vy = sin(dir) * v,
        land = (-vy + sqrt(vy * vy + 2 * g * max(0, 3 - y))) / g,
        young = max(0, t - to),
        old = min(t - from, land);
      if (old <= young) return;
      for (let n = 0; n <= 28; n++) {
        const age = mid(young, old, n / 28),
          w = 1 + 0.025 * sin((t - age) * 11);
        p[n ? 'lineTo' : 'moveTo'](x + vx * age * w, y + vy * age * w + (g * age * age) / 2);
      }
      k.paint(p, null, DARK, width + 1.8);
      k.paint(p, null, RED, width);
      if (old === land)
        a.blood(t, [{ at: from + land, to: to + land, n: floor((to - from) * 16), x: x + vx * land, y: 1, spread: 0.9, v: 75, seed: x + v, size: 1.9 }]);
    },
    pool(x, y, w, t, from, to) {
      const u = seg(t, from, to, fast);
      if (!u) return;
      const p = new Path2D();
      for (let n = 0; n <= 18; n++) {
        const q = (n / 18) * TAU,
          r = w * u * (0.86 + 0.16 * sin(q * 3 + x) + 0.07 * sin(q * 7));
        p[n ? 'lineTo' : 'moveTo'](x + cos(q) * r, y + sin(q) * r * 0.24);
      }
      p.closePath();
      k.paint(p, '#c50f28', DARK, 1.6);
      k.oval(x - w * u * 0.34, y - w * u * 0.07, w * u * 0.2, w * u * 0.03, '#ff7f8d', null);
    },
    blot(x, y, r, seed) {
      const p = new Path2D(),
        pts = Array.from({ length: 14 }, (_, n) => {
          const q = (n / 14) * TAU,
            e = r * (n % 2 ? 0.55 + 0.2 * dice(seed + n) : 0.8 + 0.55 * dice(seed + n));
          return [x + cos(q) * e, y + sin(q) * e];
        });
      for (let n = 0; n < 14; n++) {
        const [u, v] = pts[n],
          [e, f] = pts[(n + 1) % 14];
        if (!n) p.moveTo((pts[13][0] + u) / 2, (pts[13][1] + v) / 2);
        p.quadraticCurveTo(u, v, (u + e) / 2, (v + f) / 2);
      }
      p.closePath();
      k.paint(p, RED, DARK, 1.2);
      k.oval(x - r * 0.25, y - r * 0.28, r * 0.2, r * 0.11, '#ff8d99', null, -0.5);
    },
    // Drops that hit the glass you are looking through, and run down it.
    glass(t, from, n, seed = 1) {
      if (t < from) return;
      const { l, r, t: up, b } = a.view;
      for (let i = 0; i < n; i++) {
        const s = seed * 31 + i,
          age = t - from - i * 0.025;
        if (age <= 0) continue;
        // Above the heads or in the lower corners: never over a face or the title.
        const low = i % 3 === 2,
          x = low ? (i % 2 ? r : l) * mid(0.72, 1, dice(s)) : mid(l, r, (i + dice(s)) / n),
          y = low ? mid(14, b - 6, dice(s + 0.4)) : mid(up + 4, min(-96, up + 60), dice(s + 0.4)),
          size = (5 + 8 * dice(s + 0.7)) * seg(age, 0, 0.09, fast),
          run = min(26, age * (5 + 9 * dice(s + 0.9)));
        k.paint(new Path2D(`M${x} ${y} v${run}`), null, DARK, size * 0.42 + 1.2);
        k.paint(new Path2D(`M${x} ${y} v${run}`), null, RED, size * 0.42);
        a.blot(x, y, size, s);
      }
    },
    burst(x, y, r, points, color, line = ink, turn = 0) {
      const p = new Path2D();
      for (let n = 0; n < points * 2; n++) {
        const q = (n / points) * PI + turn,
          e = r * (n % 2 ? 0.56 : 0.84 + 0.3 * dice(n + points));
        p[n ? 'lineTo' : 'moveTo'](x + cos(q) * e, y + sin(q) * e);
      }
      p.closePath();
      k.paint(p, color, line, 2.6);
    },
    word(text, x, y, size, { r = 0, color = '#fff', line = ink, width = 0 } = {}) {
      at(x, y, r, () => {
        c.font = `italic 1000 ${size}px system-ui`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineJoin = 'round';
        const w = c.measureText(text).width;
        if (width && w > width) c.scale(width / w, width / w);
        c.strokeStyle = line;
        c.lineWidth = size * 0.3;
        c.strokeText(text, 0, 0);
        c.fillStyle = color;
        c.fillText(text, 0, 0);
      });
    },
    // A word that pops up beside something, and goes again.
    shout(t, from, to, text, x, y, size, o) {
      if (t < from || t > to) return;
      const u = seg(t, from, from + 0.35, spring) * (1 - seg(t, to - 0.12, to));
      if (u > 0.01) at(x, y, 0, () => a.word(text, 0, 0, size, o), u);
    },
    // Little stars around a head that was hit.
    stars(t, x, y, w = 24) {
      for (let n = 0; n < 4; n++) {
        const q = t * 5 + (n * TAU) / 4;
        a.burst(x + cos(q) * w, y + sin(q) * w * 0.28, 5, 5, '#ffd93d', ink, q);
      }
    },
    bone: (x, y, r, s = 1) =>
      at(x, y, r, () => {
        const d = new Path2D(
          'M-3 9 V-9 C-9 -8 -10 -15 -5 -16 C-4 -20 0 -19 0 -16 C0 -19 4 -20 5 -16 C10 -15 9 -8 3 -9 V9 C9 8 10 15 5 16 C4 20 0 19 0 16 C0 19 -4 20 -5 16 C-10 15 -9 8 -3 9Z',
        );
        k.paint(d, BONE, ink, 2.4);
      }, s),
    eye: (x, y, r, look = 0, shut = false) => {
      k.oval(x, y, r, shut ? r * 0.2 : r, '#fff', ink);
      if (!shut) k.oval(x + cos(look) * r * 0.4, y + sin(look) * r * 0.4, r * 0.42, r * 0.42, '#0a1028', null);
    },
    boot: (x, y, r, s = 1) =>
      at(x, y, r, () => k.form('M-8 -15 H7 V-8 Q12 -7 12 -3 Q12 0 9 0 H-6 Q-8 0 -8 -3Z', V.tone, -3, -3, 2.8), s, abs(s)),
    // Your hat, on its own. Without one there is nothing to draw.
    cap(x, y, r = 0) {
      const image = V.hat();
      if (image) put(image, x, y - V.shape.head[1], { r, py: V.shape.head[1], sx: -1 });
      return !!image;
    },
  };
  // The two halves of the victim at the neck, with a red cut.
  const over = new Path2D(),
    under = new Path2D();
  over.rect(-90, -160, 180, 160 + V.neck);
  under.rect(-90, V.neck, 180, 90);
  a.head = (x, y, o = {}) =>
    put(V.img(o.mood), x, y, {
      ...o,
      sx: -1,
      py: V.neck,
      clip: over,
      on() {
        const d = new Path2D();
        d.ellipse(1, V.neck - 0.5, V.wide, 4.6, 0, 0, PI);
        k.paint(d, RED, ink, 2.4);
      },
    });
  a.trunk = (x, y, o = {}) =>
    put(V.img(undefined, o.pose ?? 0), x, y, {
      ...o,
      sx: -(o.sx ?? 1),
      clip: under,
      on() {
        k.oval(1, V.neck, V.wide, 5, RED, ink);
        k.oval(1, V.neck + 0.3, V.wide * 0.62, 2.7, '#ff7583', null);
        o.on?.();
      },
    });
  return a;
}

/* The scenes. `time` is how long one lasts and `mark` when its title appears. `cues` are sounds.
   The killer stands on the left and the victim on the right. */
const thud = (m) => (m.noise(0.7, 0.22, 300, 60), m.play(62, 0.9, 0.3, 0, 'triangle'));
const squish = (m) => (m.noise(0.55, 0.16, 1500, 260), m.glide(330, 90, 0.35, 0.16));
const boing = (m) => m.glide(180, 620, 0.4, 0.34, 'triangle');
const blast = (m) => (m.noise(1, 0.8, 1900, 50), m.glide(150, 34, 1, 0.6, 'triangle'));
const giggle = (m) => [0, 0.11, 0.22, 0.33].forEach((d, n) => m.play(n % 2 ? 440 : 523, 0.16, 0.1, d, 'triangle'));

function knife(k, wet) {
  k.form('M2 -5 H30 C38 -5 43 0 46 6 L2 6Z', STEEL, 0, -3, 2.6);
  if (wet) k.path('M19 -4 H30 C37 -4 42 0 44.5 5 H24 Q18 2 22 0 Q15 -2 19 -4Z', RED, null);
  k.form('M-14 -4.500 H3 V5 H-14 Q-18 0 -14 -4.500Z', '#7b4a2d', 0, -2, 2.6);
}
function revolver(k) {
  k.form('M-4 -4 L4 -2 L2 17 Q-4 20 -10 16Z', '#8a5530', -2, -2, 2.6);
  k.form('M-8 -13 H34 V-5 H12 V-1 H-6 Q-10 -6 -8 -13Z', '#8d9ab3', 0, -2, 2.6);
  k.form('M2 -15 H15 V-2 H2Z', '#b9c5da', 0, -3, 2.4);
  k.path('M5 -11 H12 M5 -7 H12', null);
  k.path('M30 -13 V-17', null);
}
function sword(k, wet) {
  k.form('M4 -3 H60 Q68 -2 72 3 H4Z', STEEL, 0, -2, 2.4);
  if (wet) k.path('M34 -2 H58 Q66 -1 70 2.500 H40Z', RED, null);
  k.form('M1 -9 H5 V9 H1Z', '#ffc739', -1, -1, 2.4);
  k.form('M-15 -3 H1 V3 H-15Z', '#33406b', 0, -2, 2.4);
}
function mallet(k) {
  k.form('M-3.500 14 V-52 H3.500 V14Z', '#a8713f', -2, 0, 2.6);
  k.form('M-27 -82 H27 V-50 H-27Z', '#e8574f', 0, -6, 3);
  k.form('M-33 -85 H-23 V-47 H-33Z M23 -85 H33 V-47 H23Z', '#ffd34f', -2, -5, 3);
}
function anchor(k) {
  k.oval(0, -92, 8, 8, null, ink);
  k.paint(new Path2D('M8 -92 a8 8 0 1 0 -16 0 a8 8 0 1 0 16 0'), null, ink, 9);
  k.paint(new Path2D('M8 -92 a8 8 0 1 0 -16 0 a8 8 0 1 0 16 0'), null, '#8fa0bd', 4);
  k.form('M-23 -79 H23 V-70 H-23Z', '#8fa0bd', 0, -3, 3);
  k.form(
    'M-6 -86 H6 V-20 C20 -21 28 -29 30 -38 L22 -36 L38 -56 L46 -31 L39 -35 C37 -12 20 2 0 4 C-20 2 -37 -12 -39 -35 L-46 -31 L-38 -56 L-22 -36 L-30 -38 C-28 -29 -20 -21 -6 -20Z',
    '#8fa0bd',
    -4,
    -4,
    3.2,
  );
  k.shine('M-1.500 -66 V-28', 3);
}
function fish(k) {
  k.form('M44 0 C52 -12 58 -14 62 -13 C58 -4 58 4 62 13 C58 14 52 11 44 0Z', '#3f7fd0', -2, -3, 2.8);
  k.form('M-6 0 C4 -17 30 -17 48 0 C30 17 4 17 -6 0Z', '#69b2f2', -2, -5, 3);
  k.path('M2 7 C12 15 28 14 42 3 C28 8 14 9 2 7Z', '#e9f6ff', null);
  k.path('M14 -9 Q18 0 14 9', null);
  k.path('M22 -4 q3 4 0 8 M29 -4 q3 4 0 8 M36 -3 q2 3 0 6', null, '#2f6cba');
  k.oval(6, -3, 3.6, 3.8, '#fff', ink);
  k.oval(5.4, -2.6, 1.5, 1.7, '#0a1028', null);
}
function chainsaw(k, t) {
  k.form('M14 -6 H62 Q70 -6 70 0 Q70 6 62 6 H14Z', '#c3cede', 0, -3, 2.6);
  const teeth = new Path2D();
  for (let n = 0; n < 9; n++) {
    const x = 17 + ((n * 6 + t * 130) % 52);
    teeth.addPath(new Path2D(`M${x} -6 l3 -4 l2 4Z M${x + 2} 6 l3 4 l2 -4Z`));
  }
  k.paint(teeth, '#46536e', ink, 1.2);
  k.form('M-16 -12 H14 Q18 -12 18 -8 V9 Q18 12 14 12 H-12 Q-18 12 -18 6Z', '#ff8b2b', -3, -4, 3);
  k.path('M-14 -12 Q-4 -26 10 -12', null);
  k.oval(2, 1, 5, 5, '#ffd34f', ink);
}

export const scenes = {
  knife: {
    title: 'Stabbed!',
    line: (n) => n + ' made you leak',
    time: 4.3,
    mark: 2.5,
    sky: ['#5a1230', '#7d1a3d'],
    cues: [
      [0.3, (m) => [0, 0.18, 0.36].forEach((d, n) => m.play([784, 880, 740][n], 0.12, 0.16, d))],
      ...[1.15, 1.45, 1.75, 2.05].map((t) => [t, squish]),
      [2.25, (m) => m.noise(0.16, 1, 3600, 2400)],
      [3.35, thud],
      [3.6, giggle],
    ],
    play(a, t) {
      const { k } = a,
        stabs = [1.15, 1.45, 1.75, 2.05],
        come = seg(t, 0.2, 1),
        x = mid(-130, -38, come),
        push = max(0, ...stabs.map((s) => 1 - abs(t - s) / 0.13)),
        hits = stabs.filter((s) => t >= s).length,
        fall = seg(t, 3, 3.36, slow),
        vx = mid(34, 6, fall) + (hits && !fall ? push * 5 : 0),
        spots = [
          [-9, -23],
          [9, -17],
          [1, -29],
          [12, -29],
        ];
      a.pool(vx + 36, 3, 52, t, 3.2, 4);
      a.victim(vx, fall * -17, {
        mood: !hits ? undefined : fall > 0.9 ? 'dead' : 'scared',
        // Looking the other way, whistling, until it hurts.
        sx: hits ? 1 : -1,
        r: fall * 1.5 + (hits && !fall ? push * 0.12 + sin(t * 26) * 0.03 : 0),
        on: () => spots.slice(0, hits).forEach(([u, v]) => k.oval(u, v, 3, 2.4, DARK, ink)),
      });
      if (!hits)
        for (const n of [0, 1, 2]) {
          const u = (t * 0.9 + n / 3) % 1;
          a.word(n % 2 ? '♪' : '♫', vx + 26 + u * 16 + sin(u * 9) * 3, -58 - u * 34, 11 * (1 - u * 0.4), { color: '#8ff7ff' });
        }
      const hop = t > 3.4 ? a.hop(t) : 0;
      a.killer(x, hop, { pose: come > 0 && come < 1 ? a.walk(t) : 0, free: true, r: push * 0.12 });
      const u = mid(mid(x + 20, vx - 20, push), x + 34, seg(t, 2.2, 2.5)),
        v = mid(mid(-66, -26, max(push, seg(t, 1, 1.1))), -34, seg(t, 2.2, 2.5)) + hop;
      a.reach(x, hop, u, v);
      a.at(u, v, mid(-1.1, 0, max(push, seg(t, 1, 1.1))) - seg(t, 2.2, 2.5) * 0.9, () => knife(k, hits));
      a.fist(u, v);
      a.blood(t, [
        ...stabs.map((s, n) => ({ at: s, n: 16, x: 30, y: -26, dir: n % 2 ? -0.7 : -2.4, spread: 0.7, v: 190, seed: n + 1 })),
      ]);
      // Then like a garden sprinkler.
      spots.forEach(([p, q], n) => a.jet(t, 2.15, 3, 34 - p, q, [-2.95, -0.3, -2.7, -0.55][n], [120, 150, 165, 175][n], 2.8));
      a.glass(t, 1.47, 2, 3);
      a.glass(t, 2.07, 3, 5);
    },
  },
  gun: {
    title: 'Bang!',
    line: (n) => n + ' was not joking',
    time: 4.5,
    mark: 2.35,
    sky: ['#17345f', '#22497e'],
    cues: [
      [0.5, (m) => m.play(260, 0.2, 0.07, 0, 'square')],
      [1, (m) => (m.play(900, 0.2, 0.05, 0, 'square'), boing(m))],
      [1.35, giggle],
      [2.05, blast],
      [3.4, thud],
      [3.65, giggle],
    ],
    play(a, t) {
      const { k, c } = a,
        up = seg(t, 0.45, 0.8, spring),
        kick = seg(t, 2.05, 2.12) * (1 - seg(t, 2.15, 2.7, both)),
        shot = t >= 2.05,
        x = -60 - kick * 7,
        fall = seg(t, 3.05, 3.4, slow),
        vx = mid(58, 20, fall),
        joke = t > 1.2 && !shot;
      a.pool(vx + 34, 3, 50, t, 3.3, 4.1);
      const hole = new Path2D();
      hole.rect(-90, -160, 180, 240);
      hole.ellipse(1, -26, 11, 11, 0, 0, TAU);
      a.victim(vx + (shot ? 0 : t > 0.6 && !joke ? a.shiver(t) : 0), joke ? a.hop(t, 3, 5) : fall * -17, {
        mood: joke || t < 0.55 ? undefined : fall > 0.9 ? 'dead' : 'scared',
        r: shot ? 0.1 * (1 - seg(t, 2.05, 2.5, spring)) + fall * 1.42 : 0,
        clip: shot && hole,
        rule: 'evenodd',
        on() {
          if (!shot) return;
          k.oval(1, -26, 11, 11, null, ink);
          k.paint(new Path2D('M12 -26 a11 11 0 1 0 -22 0 a11 11 0 1 0 22 0'), null, RED, 4.5);
          k.paint(new Path2D('M14.5 -26 a13.5 13.5 0 1 0 -27 0 a13.5 13.5 0 1 0 27 0'), null, ink, 2);
        },
      });
      a.shout(t, 1.35, 1.98, 'Ha ha!', 58, -100, 13, { r: 0.12, color: '#ffe27a' });
      const hop = t > 3.5 ? a.hop(t) : 0;
      a.killer(x, hop, { free: true, r: -kick * 0.12 });
      const u = mid(x + 24, -29, up) - kick * 12,
        v = mid(-16, -32, up) - kick * 12 + hop,
        r = mid(1.2, 0, up) - kick * 0.8 - seg(t, 2.8, 3.1) * 0.9;
      a.reach(x, hop, u, v, 6);
      // First only a flag comes out. Then the flag goes off as well.
      const out = seg(t, 1, 1.2, spring) * 25,
        gone = seg(t, 2.05, 2.2) * 210;
      if (out && gone < 210)
        a.at(u + 33 + gone, v - 9, gone ? 0 : r + sin(t * 9) * 0.03, () => {
          k.paint(new Path2D(`M0 0 H${out}`), null, ink, 4);
          k.paint(new Path2D(`M0 0 H${out}`), null, '#c9d5e6', 1.6);
          a.at(2, 0, 0, () => {
            k.form('M0 0 H26 V17 L22 14 L18 17 L13 14 L9 17 L4 14 L0 17Z', '#fff', 0, -2, 2.2);
            a.word('BANG', 13, 7.4, 8, { color: '#e5162f', line: '#fff' });
          }, 1, min(1, out / 25));
        });
      a.at(u, v, r, () => revolver(k));
      a.fist(u, v + 4);
      if (shot && t < 2.27) {
        const s = seg(t, 2.05, 2.1, fast);
        a.burst(u + 42, v - 10, 27 * s, 9, '#ff9d2e', ink, 0.2);
        a.burst(u + 40, v - 10, 15 * s, 8, '#fff6b8', null, 0.5);
      }
      if (shot && t < 3)
        for (const n of [0, 1, 2]) {
          const w = seg(t, 2.2 + n * 0.12, 2.9 + n * 0.1);
          c.globalAlpha = 0.5 * (1 - w);
          k.oval(u + 30 + n * 4, v - 14 - w * 34, 4 + w * 9, 4 + w * 8, '#dfe8f5', null);
          c.globalAlpha = 1;
        }
      a.blood(t, [
        { at: 2.06, n: 46, x: 62, y: -26, dir: -0.45, spread: 0.6, v: 300, seed: 2, size: 3.4 },
        { at: 2.06, n: 14, x: 52, y: -26, dir: -2.6, spread: 0.6, v: 170, seed: 3 },
      ]);
      a.jet(t, 2.2, 2.95, 55, -17, 2.6, 26, 2.8);
      a.glass(t, 2.12, 5, 2);
    },
  },
  neck: {
    title: 'Heads off!',
    line: (n) => n + ' took a bit off the top',
    time: 4.6,
    mark: 2.6,
    sky: ['#143f43', '#1c5a5c'],
    cues: [
      [0.9, (m) => m.noise(0.6, 0.2, 5200, 900)],
      [1.6, (m) => (squish(m), boing(m))],
      [1.72, (m) => m.noise(0.2, 1.5, 2600, 1500)],
      ...[2.72, 2.98, 3.14].map((t) => [t, (m) => m.play(130, 0.5, 0.12, 0, 'triangle')]),
      [3.66, thud],
      [3.8, giggle],
    ],
    play(a, t) {
      const { k, c, V } = a,
        cut = seg(t, 0.92, 1.04),
        x = mid(-46, -40, cut) - seg(t, 1.5, 1.9, both) * 16,
        vx = 34,
        open = t >= 1.6,
        lift = seg(t, 1.6, 2.3, spring) * 33,
        off = seg(t, 2.35, 3.25),
        fall = seg(t, 3.35, 3.68, slow);
      a.pool(vx + 26, 3, 50, t, 3.5, 4.2);
      if (!open) {
        a.victim(vx, 0, { pose: t > 1.12 && t < 1.3 ? 1 : 0 });
        a.shout(t, 1.1, 1.58, '?', vx + 4, -98, 20, { color: '#ffe27a' });
        // The cut is there, nobody has noticed yet.
        if (cut === 1) k.paint(new Path2D(`M${vx - V.wide} ${V.neck} H${vx + V.wide - 2}`), null, RED, 1.8);
      } else {
        const bx = mid(vx, 12, fall),
          wag = sin(t * 11) * 0.12 * (1 - off);
        a.jet(t, 1.62, 3.35, vx - 9, V.neck, -2.2, 178, 4);
        a.jet(t, 1.62, 3.35, vx + 9, V.neck, -0.95, 186, 4);
        a.jet(t, 1.66, 3.35, vx + 4, V.neck, -1.32, 214, 3.4);
        a.trunk(bx, fall * -20, {
          r: fall * 1.45 + (fall ? 0 : sin(t * 17) * 0.025),
          on: () => {
            const up = min(1, lift / 14);
            c.save();
            c.beginPath();
            c.rect(-40, V.neck - 70, 80, 70.5);
            c.clip();
            a.bone(1, V.neck - 21 * up + 5, wag * -0.5, 1.45);
            c.restore();
          },
        });
        // Up on the bone like a toy in a box, then off it and over the floor.
        const drop = bounce(off),
          hx = mid(vx + wag * 60, -8, fast(off)),
          hy = mid(-lift, -V.neck - 3, drop);
        if (off < 1 || t < 4.6)
          a.head(hx, hy, { mood: t > 3.6 ? 'dead' : 'scared', r: wag - both(off) * TAU * 0.94 });
      }
      const hop = t > 3.8 ? a.hop(t) : 0;
      a.killer(x, hop, { free: true, r: cut * 0.1 * (1 - seg(t, 1.5, 1.8)) });
      const rest = seg(t, 1.5, 1.9, both),
        u = mid(mid(x + 12, x + 34, cut), x + 27, rest),
        v = mid(mid(-78, V.neck - 2, cut), -26, rest) + hop;
      a.reach(x, hop, u, v, 4);
      a.at(u, v, mid(mid(-2.3, 0.25, cut), -1.75, rest), () => sword(k, open));
      a.fist(u, v);
      if (cut > 0 && t < 1.32) {
        c.globalAlpha = 1 - seg(t, 1.04, 1.32);
        k.path(`M-28 -88 Q70 -84 ${vx + 48} ${V.neck + 2} Q60 -58 -28 -88Z`, '#fff', null);
        c.globalAlpha = 1;
      }
      a.blood(t, [
        { at: 1.6, n: 30, x: vx, y: V.neck, spread: 0.8, v: 210, seed: 3 },
        { at: 2.72, n: 9, x: 6, y: -2, spread: 1.2, v: 90, seed: 5 },
      ]);
      a.glass(t, 1.75, 5, 4);
    },
  },
  hammer: {
    title: 'Flat!',
    line: (n) => n + ' made a pancake',
    time: 4.4,
    mark: 1.7,
    sky: ['#4a2408', '#6d370f'],
    cues: [
      [0.35, (m) => m.glide(160, 420, 0.3, 0.55, 'triangle')],
      [1.08, (m) => (blast(m), squish(m))],
      [2, (m) => m.glide(120, 300, 0.3, 0.3)],
      [2.25, (m) => (m.play(988, 0.2, 0.1), m.play(988, 0.2, 0.1, 0.16))],
      [2.8, boing],
      [3.45, giggle],
    ],
    shakes: [[1.08, 9]],
    play(a, t) {
      const { k } = a,
        wind = seg(t, 0.25, 0.85, both),
        hit = seg(t, 0.98, 1.08, slow),
        back = seg(t, 1.75, 2.15, both),
        flat = t >= 1.08,
        x = -44,
        vx = 38,
        jump = -sin(seg(t, 0.8, 1.08) * PI) * 26;
      a.pool(vx, 3, 62, t, 1.08, 1.5);
      if (!flat) a.victim(vx + (t > 0.5 ? a.shiver(t) : 0), 0, { mood: t > 0.45 ? 'scared' : undefined });
      else {
        const u = t - 1.08,
          wave = Math.exp(-u * 5) * cos(u * 34) * 0.05,
          peel = (seg(t, 2.8, 3.1, spring) - seg(t, 3.25, 3.4)) * 0.2;
        a.victim(vx, 1, { mood: 'dead', sy: 0.11 + wave + peel, sx: 1.75 - wave * 3 - peel * 1.6 });
        // Two eyes come up and have a look around.
        const e = seg(t, 2.2, 2.6, spring) * (1 - seg(t, 3.3, 3.5));
        if (e > 0.02)
          for (const s of [-1, 1]) {
            const ey = -8 - 15 * e - peel * 50;
            k.paint(new Path2D(`M${vx + s * 8} -5 L${vx + s * 9} ${ey}`), null, ink, 5);
            a.eye(vx + s * 9, ey, 8.4 * min(1, e), t * 5 + s, (t > 2.62 && t < 2.72) || (t > 2.98 && t < 3.06));
          }
      }
      const hop = jump + (t > 3.4 ? a.hop(t) : 0);
      a.killer(x, hop, { free: true, sy: 1 - (wind - hit) * 0.1, r: -wind * 0.14 * (1 - hit) + hit * 0.16 * (1 - back) });
      const u = mid(mid(x + 26, x + 6, wind), x + 32, hit) - back * 4,
        v = mid(mid(-22, -58, wind), -19, hit) - back * 6 + hop * (1 - hit) + (back ? hop : 0);
      a.reach(x, hop, u, v, 4);
      a.at(u, v, mid(mid(0.1, -0.75, wind), 1.5, hit) - back * 1.35, () => mallet(k));
      a.fist(u, v);
      if (flat && t < 1.34) a.burst(vx, -6, 62 * seg(t, 1.06, 1.14, fast), 13, '#ffffffc0', null, 0.1);
      a.blood(t, [
        { at: 1.08, n: 34, x: vx + 14, y: -6, dir: -0.45, spread: 0.45, v: 320, seed: 1, size: 3.6 },
        { at: 1.08, n: 34, x: vx - 14, y: -6, dir: -2.7, spread: 0.45, v: 300, seed: 2, size: 3.6 },
      ]);
      a.glass(t, 1.16, 7, 6);
    },
  },
  anchor: {
    title: 'Look up!',
    line: (n) => n + ' dropped something',
    time: 4.6,
    mark: 2.05,
    sky: ['#0d3b5c', '#14527c'],
    cues: [
      [0.5, (m) => m.play(300, 0.25, 0.09, 0, 'square')],
      [0.8, (m) => m.play(240, 0.25, 0.09, 0, 'square')],
      [1, (m) => m.glide(1500, 300, 0.24, 0.72)],
      [1.72, (m) => (blast(m), squish(m), m.play(196, 0.6, 1.1, 0.02, 'triangle'))],
      [2.55, boing],
      [3.7, giggle],
    ],
    shakes: [[1.72, 11]],
    play(a, t) {
      const { k } = a,
        x = -54,
        vx = 38,
        pull = seg(t, 0.45, 0.6) * 0.5 + seg(t, 0.75, 0.9) * 0.5,
        fall = seg(t, 1.42, 1.72, slow),
        down = t >= 1.72;
      if (!down) k.oval(vx, 3, 40 * seg(t, 0.95, 1.7), 8 * seg(t, 0.95, 1.7), '#00000070', null);
      a.pool(vx, 4, 60, t, 1.72, 2.2);
      // A very small umbrella.
      const open = seg(t, 1.15, 1.35, spring),
        away = seg(t, 1.72, 3.4);
      const parasol = () => {
        k.paint(new Path2D('M0 24 V-2 M0 24 q0 5 5 4'), null, ink, 2.6);
        k.form(`M${-19 * open} 0 Q${-17 * open} -17 0 -18 Q${17 * open} -17 ${19 * open} 0 Q${12 * open} -5 ${6 * open} 0 Q0 -5 ${-6 * open} 0 Q${-12 * open} -5 ${-19 * open} 0Z`, '#ff7ab8', -2, -3, 2.4);
      };
      if (!down) {
        a.victim(vx + (t > 1 ? a.shiver(t) : 0), 0, { mood: t > 0.95 ? 'scared' : undefined });
        a.shout(t, 0.55, 0.95, '?', vx, -98, 20, { color: '#ffe27a' });
        if (open) a.at(vx - 25, -a.V.shape.top - 4, -0.12, parasol);
      } else {
        a.victim(vx, 2, { mood: 'dead', sy: 0.1, sx: 1.7 });
        // A small flag comes out from behind it: that is enough, thank you.
        const f = seg(t, 2.55, 2.85, spring) - seg(t, 3.75, 3.95);
        if (f > 0.01)
          a.at(vx + 42, 0, sin(t * 10) * 0.28 + 0.25, () => {
            k.paint(new Path2D(`M0 4 V${-40 * f}`), null, ink, 5.4);
            k.paint(new Path2D(`M0 4 V${-40 * f}`), null, '#d9a066', 2.2);
            k.oval(0, -12 * f, 5.4, 5.4, a.V.glove, ink);
            k.form(`M1 ${-40 * f} H24 L20 ${-40 * f + 8} L24 ${-40 * f + 16} H1Z`, '#fff', 0, -2, 2.4);
          });
        if (away < 1) a.at(vx - 44 + sin(away * 14) * 12, mid(-70, -8, both(away)) - sin(min(1, away * 3) * PI) * 26, sin(away * 14) * 0.5, parasol);
      }
      const ay = mid(-330, 2, fall);
      if (fall) {
        k.paint(new Path2D(`M${vx} ${ay - 92} V-420`), null, ink, 5);
        k.paint(new Path2D(`M${vx} ${ay - 92} V-420`), null, '#c99a5b', 2.4);
        a.at(vx, ay, down ? 0.06 * Math.exp((1.72 - t) * 4) * sin(t * 40) : 0, () => anchor(k), 0.92);
      }
      // The rope the killer pulls.
      const hx = x + 34,
        hy = mid(-84, -46, pull),
        let_ = seg(t, 1.5, 1.9);
      const hop = t > 3.6 ? a.hop(t) : 0;
      if (let_ < 1) {
        k.paint(new Path2D(`M${hx} ${mid(hy + 22, -420, let_)} V-420`), null, ink, 5);
        k.paint(new Path2D(`M${hx} ${mid(hy + 22, -420, let_)} V-420`), null, '#c99a5b', 2.4);
      }
      a.killer(x, hop, { free: true, sy: 1 - pull * 0.05 });
      a.reach(x, hop, hx - let_ * 4, mid(hy, -20, let_) + hop, 4);
      a.fist(hx - let_ * 4, mid(hy, -20, let_) + hop);
      if (down && t < 1.98) a.burst(vx, -4, 66 * seg(t, 1.7, 1.78, fast), 13, '#ffffffc0', null);
      a.blood(t, [
        { at: 1.72, n: 36, x: vx + 18, y: -6, dir: -0.5, spread: 0.45, v: 320, seed: 5, size: 3.6 },
        { at: 1.72, n: 36, x: vx - 18, y: -6, dir: -2.65, spread: 0.45, v: 300, seed: 6, size: 3.6 },
      ]);
      a.glass(t, 1.8, 6, 8);
      // The hat had nothing to do with it.
      if (down) a.cap(vx, mid(-190, -84, seg(t, 1.8, 2.3, bounce)), 0.12);
    },
  },
  shark: {
    title: 'Lunch!',
    line: (n) => n + ' fed the shark',
    time: 4.7,
    mark: 2.3,
    sky: ['#0b3f55', '#0f5a72'],
    cues: [
      ...[0.35, 0.65].map((t) => [t, (m) => (m.play(1568, 0.3, 0.5), m.play(2093, 0.14, 0.5))]),
      [1.1, (m) => [0, 0.14, 0.26].forEach((d) => m.play(82, 0.5, 0.12, d, 'sawtooth'))],
      [1.62, (m) => (thud(m), squish(m))],
      [2.25, (m) => [0, 0.13, 0.26, 0.39, 0.52].forEach((d) => m.play(230, 0.14, 0.05, d, 'square'))],
      [3.3, (m) => m.glide(130, 62, 0.8, 0.55, 'sawtooth')],
      [3.85, giggle],
    ],
    shakes: [[1.62, 6]],
    play(a, t) {
      const { k, c, V } = a,
        x = -54,
        vx = 34,
        gone = t >= 1.62,
        hole = (seg(t, 1.05, 1.3, spring) - seg(t, 2, 2.2)) * 44,
        burp = (seg(t, 3.1, 3.25, spring) - seg(t, 4.05, 4.2)) * 26,
        fall = seg(t, 2.95, 3.2, slow);
      const water = (px, w) => {
        k.oval(px, 3, w, w * 0.25, '#06283f', ink);
        k.oval(px, 5, w * 0.82, w * 0.17, '#1f7fa8', null);
      };
      if (hole > 1) water(vx, hole);
      if (!gone) {
        const sink = seg(t, 1.3, 1.62, slow);
        a.victim(vx + (t > 1.15 ? a.shiver(t) : 0), sink * 6, { mood: t > 1.12 ? 'scared' : undefined, sx: t < 1.12 ? 1 : -1 });
        a.shout(t, 0.6, 1.1, '?', vx, -98, 20, { color: '#ffe27a' });
      }
      // What the shark left over runs about for a while.
      const run = seg(t, 2.2, 2.95),
        lx = vx + sin(run * TAU) * 24 + fall * 6;
      if (gone) {
        a.pool(lx + 10, 3, 34, t, 3.15, 3.7);
        a.trunk(lx, fall * -4, { pose: (run > 0 && run < 1) || (fall === 1 && t < 3.9) ? a.walk(t) : 0, sx: run > 0.25 && run < 0.75 ? 1 : -1, r: fall * 3.3, py: V.neck / 2, on: () => {
          for (const s of [-1, 0, 1]) k.path(`M${1 + s * V.wide * 0.62 - 5} ${V.neck + 1} l5 -7 l5 7Z`, RED, ink);
        } });
      }
      const rise = seg(t, 1.22, 1.52, fast) - seg(t, 1.72, 2.02, slow);
      if (rise > 0) {
        const jaw = 0.62 * (1 - seg(t, 1.5, 1.62, slow)),
          w = max(hole, 40);
        c.save();
        c.beginPath();
        c.rect(-200, -400, 400, 403);
        c.ellipse(vx, 3, w, w * 0.25, 0, 0, PI);
        c.clip();
        a.at(vx, mid(118, 14, rise), 0, () => {
          for (const s of [-1, 1])
            a.at(0, -34, s * jaw, () => {
              k.form('M0 0 L5 -9 L0 -18 L6 -27 L0 -36 L5 -45 L0 -54 L4 -62 L0 -76 C20 -66 36 -40 36 0 V12 H0Z', '#6f8fb5', -4, -4, 3.2);
              const teeth = new Path2D();
              for (let n = 0; n < 6; n++) teeth.addPath(new Path2D(`M${n % 2 ? 5 : 1} ${-4 - n * 10} l9 -3 l-8 -6Z`));
              k.paint(teeth, '#fff', ink, 1.6);
              k.oval(21, -34, 4.4, 5, '#fff', ink);
              k.oval(20, -34, 2, 2.6, '#0a1028', null);
              k.brow(1, 21, -34, 4, 6);
            }, s, 1);
          k.form('M-36 -34 C-38 -10 -36 40 -36 60 H36 C36 40 38 -10 36 -34 Q0 -20 -36 -34Z', '#6f8fb5', -5, 0, 3.2);
          k.path('M-22 -22 Q0 -14 22 -22 V60 H-22Z', '#e4eefa', null);
        });
        c.restore();
      }
      const hop = t > 3.9 ? a.hop(t) : 0,
        ring = t > 0.25 && t < 1.05 ? sin(t * 34) * 0.5 : 0;
      a.killer(x, hop, { free: true });
      a.reach(x, hop, x + 36, -44 + hop, 6);
      a.at(x + 36, -44 + hop, ring, () => {
        k.oval(0, 17, 3.4, 3.4, '#c97a10', ink);
        k.form('M-4 -2 H4 C5 6 10 9 12 16 H-12 C-10 9 -5 6 -4 -2Z', '#ffd34f', -3, -2, 2.6);
      });
      a.fist(x + 36, -46 + hop);
      if (burp > 1) {
        water(4, burp);
        a.shout(t, 3.25, 4.1, 'BURP!', 4, -30, 16, { r: -0.1, color: '#9df58a' });
      }
      if (t > 3.28) {
        const f = seg(t, 3.28, 3.95),
          fly = (u, h) => [mid(4, u, f), -sin(f * PI) * h - 3 + f * 3];
        a.bone(...fly(-14, 70), f * 9 + 1.4, 0.9);
        a.cap(...fly(74, 88), f * TAU);
      }
      a.shout(t, 0.32, 0.62, 'DING!', x + 46, -84, 11, { r: -0.15, color: '#ffd34f' });
      a.shout(t, 0.64, 0.98, 'DING!', x + 58, -74, 11, { r: 0.12, color: '#ffd34f' });
      a.blood(t, [
        { at: 1.6, n: 52, x: vx, y: -44, spread: 1.3, v: 270, seed: 7, size: 3.4 },
      ]);
      if (gone) for (const [n, q] of [-2.1, -1.5, -1].entries()) a.jet(t, 1.75, 2.95, lx - 10 + n * 10, V.neck, q, 105, 3.2);
      a.glass(t, 1.68, 6, 9);
    },
  },
  bomb: {
    title: 'Surprise!',
    line: (n) => n + ' gave you a present',
    time: 4.9,
    mark: 2.75,
    sky: ['#3b1a5c', '#53267e'],
    cues: [
      [0.75, (m) => [523, 659, 784].forEach((f, n) => m.play(f, 0.24, 0.25, n * 0.09))],
      ...[1.35, 1.6, 1.8, 1.95].map((t) => [t, (m) => m.play(1320, 0.26, 0.07, 0, 'square')]),
      [2.1, blast],
      [3.42, (m) => m.noise(0.25, 0.5, 900, 200)],
      [3.95, (m) => m.play(160, 0.4, 0.12, 0, 'triangle')],
      [4.05, giggle],
    ],
    shakes: [[2.1, 13]],
    play(a, t) {
      const { k, c, V } = a,
        x = mid(-54, -60, seg(t, 2, 2.1)),
        vx = 42,
        give = seg(t, 0.35, 0.8, both),
        lid = seg(t, 1.3, 1.5, spring),
        boom = t >= 2.1,
        ash = seg(t, 3.35, 3.65, slow);
      if (!boom) {
        a.victim(vx + (t > 1.55 ? a.shiver(t, 1.1) : 0), t > 0.8 && t < 1.3 ? a.hop(t, 3, 5) : 0, { mood: t > 1.5 ? 'scared' : undefined });
        if (t > 0.75)
          for (const n of [0, 1, 2]) {
            const u = seg(t, 0.75 + n * 0.12, 1.45 + n * 0.08);
            if (u > 0 && u < 1)
              a.at(vx - 14 + n * 14 + sin(u * 8) * 3, -78 - u * 26, 0, () => k.path('M0 5 C-9 -2 -5 -8 0 -3 C5 -8 9 -2 0 5Z', '#ff5d95'), 1.4 * sin(u * PI));
          }
        const bx = mid(x + 30, 6, give),
          by = mid(-24, 0, give) + (t > 1.5 ? a.shiver(t, 0.7) : 0);
        // Out of the box: a bomb with a burning fuse.
        if (lid) {
          const up = -20 - lid * 13;
          k.paint(new Path2D(`M${bx + 5} ${up - 11} q3 -9 9 -8`), null, ink, 3);
          a.burst(bx + 14, up - 19, 5 + sin(t * 60) * 1.6, 7, '#ffb52e', ink, t * 9);
          k.ball(bx, up, 13, 13, '#39415f', -3, -4, 3);
          k.oval(bx - 5, up - 5, 3, 2.2, '#ffffffb0', null, -0.6);
        }
        a.at(bx, by, 0, () => {
          k.form('M-16 -25 H16 V0 H-16Z', '#28b8a8', -3, -4, 3);
          k.path('M-3.500 -25 H3.500 V0 H-3.500Z', '#ffd34f');
        });
        a.at(bx - lid * 26, by - 25 - sin(min(1, lid) * PI) * 16 + lid * 22, -lid * 1.1, () => {
          k.form('M-19 -8 H19 V1 H-19Z', '#36d0bf', -2, -3, 3);
          k.path('M0 -8 C-14 -20 -16 -6 0 -8 C14 -20 16 -6 0 -8Z', '#ffd34f');
        });
      } else {
        // Black all over, only the eyes are left. Then not even that.
        const coal = V.over('coal', V.img('scared'), (p) => ((p.fillStyle = '#17131df2'), p.fillRect(-90, -130, 180, 150)));
        k.path(`M${vx - 26 * ash} 4 Q${vx} ${4 - 40 * ash} ${vx + 26 * ash} 4Z`, '#2a2431', ash ? ink : null);
        if (ash < 1) a.victim(vx + sin(t * 30) * 0.4, 0, { image: coal, sy: 1 - ash * 0.95, sx: 1 + ash * 0.25 });
        const [fx, fy, f] = V.shape.face,
          gap = min(12, 10 * f),
          ey = mid(fy, -24, ash) + seg(t, 3.65, 3.95, bounce) * 6;
        for (const s of [-1, 1]) a.eye(vx - fx + s * gap, ey, 6.6, PI / 2 + s * 0.4, (t > 2.72 && t < 2.8) || (t > 3 && t < 3.08) || (t > 4.1 && t < 4.2));
        const hat = seg(t, 3.2, 3.95, bounce);
        if (hat) a.cap(vx, mid(-210, -26, hat), (1 - hat) * 0.5);
      }
      const duck = seg(t, 1.95, 2.08) * (1 - seg(t, 2.7, 2.9, both)),
        hop = t > 4 ? a.hop(t) : 0;
      a.killer(x, hop, { free: true, sy: 1 - duck * 0.32, sx: 1 + duck * 0.14 });
      const hx = mid(x + 30, x + 38, seg(t, 0.4, 0.6)) - seg(t, 0.8, 1.1) * 6,
        hy = mid(mid(-22, -16, give), -48, duck) + hop;
      a.reach(x, hop, hx, hy, 6);
      a.fist(hx, hy);
      a.blood(t, [
        { at: 2.12, n: 66, x: 36, y: -30, spread: PI, v: 330, seed: 9, size: 3.6 },
        { at: 2.12, n: 20, x: 36, y: -30, spread: 0.7, v: 360, seed: 10, size: 3 },
      ]);
      if (boom) {
        const u = t - 2.1;
        for (let n = 0; n < 13; n++) {
          const q = (n / 13) * TAU,
            w = seg(u, 0.05, 1.3, fast),
            r = (15 + 13 * dice(n)) * (0.5 + w * 0.8);
          c.globalAlpha = 0.95 * (1 - seg(u, 0.35, 1.25));
          if (c.globalAlpha > 0.01) k.oval(18 + cos(q) * 62 * w, -26 + sin(q) * 44 * w - w * 18, r, r * 0.92, n % 3 ? '#6d6680' : '#4d4760', null);
        }
        c.globalAlpha = 1 - seg(u, 0.22, 0.4);
        if (c.globalAlpha > 0.01) {
          const s = seg(u, 0, 0.12, fast);
          a.burst(18, -26, 98 * s, 13, '#ff7a1f', ink, 0.2);
          a.burst(18, -26, 70 * s, 12, '#ffd23f', null, 0.5);
          a.burst(18, -26, 38 * s, 10, '#fffbe0', null, 0.1);
          a.word('BOOM!', 18, -28, 26 * s + 0.1, { r: -0.1, color: '#e5162f', line: '#fff' });
        }
        c.globalAlpha = 1;
      }
      a.glass(t, 2.18, 9, 11);
    },
  },
  saw: {
    title: 'Half and half!',
    line: (n) => n + ' cut you in two',
    time: 4.6,
    mark: 2.4,
    sky: ['#3f1f0a', '#5c3010'],
    cues: [
      ...[0.15, 0.4, 0.65].map((t) => [t, (m) => m.glide(60, 110, 0.4, 0.22, 'sawtooth')]),
      [0.95, (m) => (m.glide(120, 210, 0.42, 1, 'sawtooth'), m.noise(0.22, 0.95, 2200, 3200))],
      [2.1, squish],
      [2.75, (m) => (m.play(660, 0.22, 0.12), m.play(520, 0.22, 0.12, 0.2))],
      ...[3.1, 3.4].map((t) => [t, (m) => m.glide(240, 420, 0.2, 0.14, 'triangle')]),
      [3.63, thud],
      [3.8, giggle],
    ],
    play(a, t) {
      const { k, V } = a,
        vx = 36,
        near = seg(t, 0.8, 1.02, both),
        away = seg(t, 2, 2.25, both),
        x = mid(mid(-62, -36, near), -58, away),
        down = seg(t, 1.05, 1.95),
        sy = mid(-V.shape.top - 14, -2, down),
        apart = seg(t, 2, 2.35, spring) * 15,
        fall = seg(t, 3.35, 3.65, slow),
        leave = seg(t, 3, 4.3, (e) => e * e);
      a.pool(vx, 3, 58, t, 2, 3.2);
      if (!down) a.victim(vx + (t > 0.3 ? a.shiver(t) : 0), 0, { mood: t > 0.3 ? 'scared' : undefined });
      else {
        if (down < 1) {
          const rest = new Path2D();
          rest.rect(-90, sy, 180, 160);
          a.victim(vx + a.shiver(t), 0, { mood: 'scared', clip: rest });
        }
        for (const s of [-1, 1]) {
          // Red inside, with a few ribs. The picture itself is mirrored, so sides change places.
          const image = V.over('half' + s + (s < 0 && fall > 0.9), V.img(s < 0 && fall > 0.9 ? 'dead' : 'scared'), (p) => {
            p.fillStyle = RED;
            p.fillRect(s < 0 ? 1 : -3.5, -130, 4.5, 150);
            p.fillStyle = BONE;
            for (let n = 0; n < 5; n++) p.fillRect(s < 0 ? 2 : -3, -46 + n * 8, 3, 3);
          });
          const clip = new Path2D();
          clip.rect(s < 0 ? 1 : -89, -160, 90, down < 1 ? 160 + sy : 220);
          const lean = down < 1 ? down * 0.05 : 0.05 + (apart / 15) * 0.05;
          const flop = s < 0 ? fall : 0,
            hops = s > 0 && leave > 0;
          a.victim(vx + s * apart + (hops ? leave * 150 : flop * -10), hops ? a.hop(t, 3.4, 15) : apart && !flop ? a.hop(t + s * 0.1, 2.6, 2.5) : flop * -5, {
            image,
            clip,
            r: s * lean + flop * 1.6,
            px: s * 14,
          });
        }
      }
      a.shout(t, 2.65, 3.2, '?', vx - 30, -92, 17, { color: '#ffe27a' });
      a.shout(t, 2.85, 3.2, '!', vx + 30, -92, 17, { color: '#ff9c9c' });
      const hop = t > 3.7 ? a.hop(t) : t > 0.8 && t < 1.02 ? a.hop(t, 5, 6) : 0,
        rev = t < 2.05 ? a.shiver(t, 1.3) : 0;
      a.killer(x, hop, { free: true, pose: near > 0 && near < 1 ? a.walk(t) : 0 });
      const u = x + 28 + rev,
        v = mid(mid(-40, sy, near), -30, away) + hop - rev * 0.5;
      a.reach(x, hop, u - 6, v, 8);
      a.at(u, v, mid(-0.25, 0, near) - away * 0.3, () => chainsaw(k, t < 2.05 ? t : 0));
      a.fist(u - 4, v - 14);
      a.blood(t, [
        { at: 1.08, to: 1.95, n: 60, x: vx, y: min(-20, sy + 10), dir: -0.9, spread: 0.55, v: 250, seed: 12, size: 3 },
        { at: 1.08, to: 1.95, n: 60, x: vx, y: min(-20, sy + 10), dir: -2.2, spread: 0.55, v: 250, seed: 13, size: 3 },
      ]);
      a.glass(t, 1.3, 3, 13);
      a.glass(t, 1.75, 4, 14);
    },
  },
  fish: {
    title: 'Slapped!',
    line: (n) => n + ' used a fish. A fish!',
    time: 4.7,
    mark: 2.75,
    sky: ['#0f4a3a', '#17664f'],
    cues: [
      ...[0.6, 0.95, 1.3].map((t) => [t, (m) => (m.noise(0.7, 0.09, 2600, 700), m.play(210, 0.4, 0.09, 0, 'square'))]),
      [1.5, (m) => m.glide(200, 640, 0.25, 0.42, 'triangle')],
      [1.98, (m) => (thud(m), m.glide(300, 1300, 0.26, 0.4))],
      [2.38, (m) => (blast(m), squish(m))],
      [2.85, (m) => m.glide(1700, 700, 0.09, 1.2, 'triangle')],
      [3.9, giggle],
    ],
    shakes: [[2.38, 10]],
    play(a, t) {
      const { k, c, V, view } = a,
        x = -40,
        vx = 26,
        slaps = [0.6, 0.95, 1.3],
        n = slaps.filter((s) => t >= s).length,
        since = n ? t - slaps[n - 1] : 9,
        hit = Math.exp(-since * 9),
        side = n % 2 ? 1 : -1,
        wind = seg(t, 1.5, 1.88, both),
        launch = seg(t, 1.98, 2.38, lin),
        stuck = t >= 2.38;
      // The arm swings to and fro, goes round once, and then for real.
      const swing = [0, 1, 2].reduce((v, i) => mid(v, i % 2 ? -1.9 : 0.35, seg(t, slaps[i] - 0.1, slaps[i], slow)), -1.9),
        r = launch ? mid(1.7, -1.5, seg(t, 1.9, 2.02, slow)) : mid(swing, 1.7, wind);
      if (!launch) {
        a.victim(vx + side * hit * 6, 0, { mood: n ? 'scared' : undefined, sx: n % 2 ? -1 : 1, r: n ? side * hit * 0.4 + sin(t * 8) * 0.05 : 0 });
        if (n) a.stars(t, vx, -a.V.shape.top - 8);
        // A tooth goes missing.
        for (const [i, s] of slaps.entries()) {
          const u = t - s;
          if (u > 0 && u < 0.7) a.at(vx + (i % 2 ? -1 : 1) * (10 + u * 105), -46 - u * 95 + u * u * 230, u * 14, () => k.path('M-3 -4 Q0 -6 3 -4 L2.500 4 L0 1 L-2.500 4Z', '#fff'));
        }
      }
      const hop = stuck && t > 3.6 ? a.hop(t) : 0;
      a.killer(x, hop, { free: true, r: wind * -0.1 * (1 - launch) });
      const u = x + 32 + cos(r) * 5,
        v = -47 + sin(r) * 13 + hop;
      a.reach(x, hop, u, v, 6);
      a.at(u, v, r, () => fish(k));
      a.fist(u, v);
      if (t > 1.98 && t < 2.16) a.burst(vx, -34, 34 * seg(t, 1.98, 2.05, fast), 10, '#fff7c2', ink);
      a.blood(t, [
        ...slaps.map((s, i) => ({ at: s, n: 9, x: vx, y: -46, dir: i % 2 ? -2.6 : -0.5, spread: 0.5, v: 180, seed: 20 + i })),
        { at: 1.98, n: 26, x: vx, y: -34, spread: 0.9, v: 230, seed: 24 },
      ]);
      if (launch) {
        // Straight into the glass in front of you, and slowly down it.
        const big = min(((view.r - view.l) * 0.78) / 62, ((view.b - view.t) * 0.74) / 80),
          s = mid(1, big, slow(launch)),
          top = (view.t + view.b) / 2,
          cy = top + 40 * big - 8,
          slide = seg(t, 2.8, 4.7, (e) => e * e) * (view.b - view.t) * 0.72,
          px = mid(vx, 0, launch),
          py = mid(0, cy, slow(launch)) + slide,
          flat = stuck ? 1 + 0.22 * Math.exp((2.38 - t) * 7) * cos((t - 2.38) * 30) : 0;
        if (stuck) {
          const crack = new Path2D();
          for (let i = 0; i < 11; i++) {
            const q = (i / 11) * TAU + dice(i) * 0.4,
              f = (30 + 24 * dice(i + 5)) * big;
            crack.moveTo(cos(q) * 20, top + sin(q) * 20);
            crack.lineTo(cos(q + 0.13) * f * 0.6, top + sin(q + 0.13) * f * 0.6);
            crack.lineTo(cos(q) * f, top + sin(q) * f);
          }
          k.paint(crack, null, '#ffffffc8', 1.5);
          c.globalAlpha = 0.86;
          k.path(`M${-17 * big} ${top} Q0 ${top - 22 * big} ${17 * big} ${top} L${14 * big} ${top + slide} H${-14 * big}Z`, RED, null);
          c.globalAlpha = 1;
          a.blot(0, top - 2, 24 * big, 8);
        }
        a.victim(px, py, {
          mood: stuck ? 'dead' : 'scared',
          sx: s * (stuck ? 1.16 * flat : 1),
          sy: s * (stuck ? 0.9 / flat : 1),
          r: stuck ? 0.1 : launch * TAU,
          py: -40 * s,
        });
      }
      a.glass(t, 2.4, 6, 15);
    },
  },
  pump: {
    title: 'Pop!',
    line: (n) => n + ' gave you too much air',
    time: 4.6,
    mark: 2.75,
    sky: ['#542046', '#752e62'],
    cues: [
      ...[0.5, 0.95, 1.4, 1.75, 2].map((t, n) => [t, (m) => (m.noise(0.35, 0.2, 1400, 500), m.glide(150 + n * 60, 230 + n * 90, 0.25, 0.25, 'triangle'))]),
      [2.38, (m) => (blast(m), m.play(880, 0.3, 0.06, 0, 'square'))],
      ...[3.12, 3.26, 3.4].map((t) => [t, (m) => m.play(170, 0.35, 0.09, 0, 'triangle')]),
      [3.75, giggle],
    ],
    shakes: [[2.38, 8]],
    play(a, t) {
      const { k, V } = a,
        x = -62,
        vx = 34,
        pumps = [0.5, 0.95, 1.4, 1.75, 2],
        press = max(0, ...pumps.map((s) => 1 - abs(t - s - 0.08) / 0.16)),
        air = pumps.reduce((v, s, n) => v + seg(t, s, s + 0.4, spring) * [0.1, 0.16, 0.2, 0.22, 0.24][n], 0),
        pop = t >= 2.38,
        up = -seg(t, 1.4, 2.38, both) * 16;
      // The hose, the pump and the balloon.
      const hose = pop ? `M-20 -4 Q0 12 ${8 + sin(t * 9) * 2} 2` : `M-20 -4 Q4 14 ${vx - 20 - air * 14} ${-16 + up}`;
      k.paint(new Path2D(hose), null, ink, 6.4);
      k.paint(new Path2D(hose), null, '#ffb52e', 2.8);
      if (!pop) {
        const wob = 1 + sin(t * 16) * 0.012 * (1 + air * 3);
        a.victim(vx + (t > 1.9 ? a.shiver(t, 1) : 0), up, { mood: t > 0.5 ? 'scared' : undefined, sx: (1 + air * 1.02) * wob, sy: (1 + air * 0.5) / wob });
      }
      const hy = -47 + press * 24,
        hop = t > 3.8 ? a.hop(t) : 0;
      k.paint(new Path2D(`M-24 -26 V${hy}`), null, ink, 6);
      k.paint(new Path2D(`M-24 -26 V${hy}`), null, '#c9d5e6', 2.6);
      k.form('M-32 -32 H-16 V0 H-32Z', '#ef5148', -3, 0, 3);
      k.form('M-37 -3 H-11 V3 H-37Z', '#46536e', 0, -2, 2.6);
      a.killer(x, hop, { free: true, sy: 1 - press * 0.1 });
      const rest = seg(t, 2.45, 2.7);
      a.reach(x, hop, mid(-24, x + 32, rest), mid(hy, -20, rest) + hop, 2);
      k.form(`M-36 ${hy - 3.5} H-12 V${hy + 3.5} H-36Z`, '#46536e', 0, -2, 2.6);
      a.fist(mid(-24, x + 32, rest), mid(hy, -20, rest) + hop);
      a.pool(vx, 3, 44, t, 2.5, 3.4);
      a.blood(t, [
        { at: 2.38, n: 74, x: vx, y: -44, spread: PI, v: 330, seed: 30, size: 3.7 },
        { at: 2.4, n: 24, x: vx, y: -44, dir: PI + 0.25, spread: 0.4, v: 300, seed: 31, size: 3 },
      ]);
      if (pop) {
        const s = seg(t, 2.36, 2.44, fast);
        if (t < 2.68) {
          a.burst(vx, -44, 72 * s, 14, RED, ink, 0.1);
          a.burst(vx, -44, 44 * s, 11, '#ffb3bc', null, 0.4);
          a.word('POP!', vx, -46, 26 * s + 0.1, { r: -0.12, line: DARK });
        }
        // What was inside comes down again.
        const rain = [
          [2.5, 3.12, 12, (p, q, r) => a.boot(p, q, r)],
          [2.55, 3.26, 58, (p, q, r) => a.boot(p, q, r, -1)],
          [2.6, 3.4, 30, (p, q, r) => a.bone(p, q - 5, r + 1.5, 0.95)],
          [2.7, 3.5, 74, (p, q, r) => a.bone(p, q - 5, r + 1.2, 0.75)],
          [2.7, 3.6, 42, (p, q) => a.eye(p, q - 6, 6.6, t * 9, t > 3.9 && t < 4)],
          [2.75, 3.68, 22, (p, q) => a.eye(p, q - 6, 6.6, -t * 7, t > 3.9 && t < 4)],
          [2.8, 3.8, vx + 4, (p, q, r) => a.cap(p, q - 12, r * 0.4)],
        ];
        for (const [from, land, px, show] of rain) {
          const e = seg(t, from, land + 0.35);
          if (e) show(mid(vx, px, min(1, e * 1.6)), mid(-240, 2, bounce(e)), (1 - fast(e)) * 9);
        }
      }
      a.glass(t, 2.44, 9, 17);
    },
  },
};

// Every scene once, in a mixed order, before any of them comes again. Never the same one twice in a row.
export function deal(left, last, random = Math.random) {
  const all = Object.keys(scenes);
  left = Array.isArray(left) ? all.filter((v) => left.includes(v)) : [];
  if (!left.length) left = all.filter((v) => v !== last);
  const pick = left[floor(random() * left.length)];
  return [pick, left.filter((v) => v !== pick)];
}

// `canvas` covers the game and `button` skips. `game.storage` remembers what you have already seen.
export function deaths(canvas, button, music, game) {
  const c = canvas.getContext('2d');
  let show = null,
    left = null,
    last = '',
    revision = null;
  const ready = Promise.resolve()
    .then(() => game.storage.get('undertow-deaths'))
    .then((doc) => {
      revision = doc?.revision ?? null;
      left ??= doc?.value?.left;
      last ||= String(doc?.value?.last ?? '');
    })
    .catch(() => {});
  function next() {
    [last, left] = deal(left, last);
    const value = { left, last };
    ready
      .then(() => game.storage.set('undertow-deaths', value, revision))
      .then((doc) => (revision = doc.revision))
      .catch(() => {});
    return last;
  }
  function stop() {
    if (!show) return;
    const { done } = show;
    show = null;
    canvas.hidden = button.hidden = true;
    // Give the memory of a full screen back.
    canvas.width = canvas.height = 1;
    done?.();
  }
  button.addEventListener('click', (e) => {
    e.stopPropagation();
    stop();
  });
  return {
    get on() {
      return !!show;
    },
    stop,
    play({ killer, victim, kind = next(), done }) {
      stop();
      show = { killer, victim, scene: scenes[kind], done, from: 0, cue: 0, stage: null };
      canvas.dataset.scene = kind;
      canvas.hidden = button.hidden = false;
    },
    paint(now, { top = 0, bottom = 0 } = {}) {
      if (!show) return;
      show.from ||= now;
      const { scene } = show,
        t = (now - show.from) / 1000;
      if (t >= scene.time) return stop();
      while (show.cue < (scene.cues?.length ?? 0) && scene.cues[show.cue][0] <= t) {
        // After a pause, do not play everything that was missed at once.
        const [at, sound] = scene.cues[show.cue++];
        if (t - at < 0.25) sound(music);
      }
      const w = innerWidth,
        h = innerHeight,
        ratio = min(devicePixelRatio || 1, sqrt(2100000 / (w * h)), 2),
        pw = Math.round(w * ratio),
        ph = Math.round(h * ratio);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      const u = min(w / 180, (h - top * 0.5 - bottom) / 172);
      if (!show.stage) {
        const size = clamp(u * ratio, 2, 6);
        show.stage = theatre(c, actor(show.killer, size, true), actor(show.victim, size));
        show.stage.calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      }
      frame(show.stage, scene, t, { w, h, u, ratio, top, bottom });
    },
  };
}

// One picture of a scene.
function frame(a, scene, t, { w, h, u, ratio, top, bottom }) {
  const { c, k } = a,
    W = w / u,
    H = h / u,
    // On a tall screen the floor is a little below the middle, on a wide one there is just room for the title.
    ground = min(H - bottom / u - 47, max(H * 0.6, 126));
  const view = (a.view = { l: -W / 2, r: W / 2, t: -ground, b: H - ground });
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.setTransform(u * ratio, 0, 0, u * ratio, (w * ratio) / 2, ground * u * ratio);
  c.lineJoin = c.lineCap = 'round';
  c.save();
  // The picture opens like in an old cartoon, and closes the same way.
  const far = hypot(W, H) * 0.62,
    ring = far * seg(t, 0, 0.4, both) * (1 - seg(t, scene.time - 0.38, scene.time, both));
  c.beginPath();
  c.arc(0, -34, max(0.01, ring), 0, TAU);
  c.clip();
  const [low, high] = scene.sky;
  c.fillStyle = low;
  c.fillRect(view.l, view.t, W, H);
  const rays = new Path2D();
  for (let n = 0; n < 14; n++) {
    const q = (n / 14) * TAU + t * 0.09;
    rays.moveTo(0, -40);
    rays.lineTo(cos(q) * 420, -40 + sin(q) * 420);
    rays.lineTo(cos(q + 0.224) * 420, -40 + sin(q + 0.224) * 420);
    rays.closePath();
  }
  c.fillStyle = high;
  c.fill(rays);
  c.save();
  for (const [at, power] of (!a.calm && scene.shakes) || []) {
    const age = t - at;
    if (age > 0 && age < 0.8) c.translate(sin(age * 88) * power * Math.exp(-age * 6) * 0.6, cos(age * 71) * power * Math.exp(-age * 6));
  }
  // The deck they stand on.
  k.path(`M${view.l - 20} -13 H${view.r + 20} V${view.b + 20} H${view.l - 20}Z`, '#1c2b52', ink);
  k.path(`M${view.l - 20} -13 H${view.r + 20} V-8 H${view.l - 20}Z`, '#3c5590', null);
  k.oval(0, 5, 98, 15, '#2b3f73', null);
  scene.play(a, t);
  c.restore();
  if (t > scene.mark) {
    const pop = seg(t, scene.mark, scene.mark + 0.5, spring),
      room = min(W - 14, 210),
      y = view.b > 70 ? 46 : 21;
    a.at(0, y, -0.035, () => a.word(scene.title.toUpperCase(), 0, 0, 21, { color: '#ffe04a', width: room }), max(0.01, pop));
    const s = seg(t, scene.mark + 0.25, scene.mark + 0.5);
    if (s) {
      c.globalAlpha = s;
      a.word(scene.line(a.K.name), 0, y + 17.5, 8, { width: room });
      c.globalAlpha = 1;
    }
  }
  c.restore();
  if (ring < far) {
    c.beginPath();
    c.arc(0, -34, max(0.01, ring), 0, TAU);
    c.strokeStyle = ink;
    c.lineWidth = 7;
    c.stroke();
  }
}
// For the pictures in the tests: one moment of one scene.
export function still(canvas, kind, t, killer, victim, size = {}) {
  const { w = innerWidth, h = innerHeight, top = 0, bottom = 0, ratio = 1 } = size,
    u = min(w / 180, (h - top * 0.5 - bottom) / 172);
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const c = canvas.getContext('2d');
  const s = clamp(u * ratio, 2, 6);
  const a = theatre(c, actor(killer, s, true), actor(victim, s));
  frame(a, scenes[kind], t, { w, h, u, ratio, top, bottom });
}
