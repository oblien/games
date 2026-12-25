// Every pose of POSES as a function of time, plus emotes and a few for the close-up scenes. Pure numbers for rig.js, no allocation. Owner: actors.
// f(o, t, a): o = Pose already at rest, t = seconds in this pose, a = { phase: walk cycle in radians, go: 0..1.3 how fast, seed: 0..1, dance, seated, side }.
// Every movement has a wind-up, a strike and a settle. The camera is far above, so the big shapes have to tell it: head, whole body, arms next to the head.
const { sin, cos, min, max, abs, PI, exp, floor } = Math;
const TAU = PI * 2;
const sat = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (a, b, t) => ((t = sat((t - a) / (b - a))), t * t * (3 - 2 * t));
/** Fast in, slow out. */
const out = (a, b, t) => 1 - (1 - sat((t - a) / (b - a))) ** 3;
/** A bump from a to c with its top at b. */
const bump = (a, b, c, t) => (t < b ? ease(a, b, t) : 1 - ease(b, c, t));
/** Rings after a hit at time a. */
const boing = (a, t, speed = 22, damp = 7) => (t < a ? 0 : exp(-(t - a) * damp) * sin((t - a) * speed));
const both = (o, x, y, z) => ((o.lx = o.rx = x), (o.ly = o.ry = y), (o.lz = o.rz = z));
const left = (o, x, y, z) => ((o.lx = x), (o.ly = y), (o.lz = z));
const right = (o, x, y, z) => ((o.rx = x), (o.ry = y), (o.rz = z));

/** Breathing for everything that stands still. */
function breathe(o, t, a, k = 1) {
  const b = sin(t * 2.3 + a.seed * 9);
  o.sq += 0.022 * b * k;
  o.gu += (0.1 * sin(t * 2.3 + a.seed * 9 - 0.7) + 0.04) * k;
  o.ly += 0.012 * b;
  o.ry += 0.012 * b;
  o.tw += 0.28 * sin(t * 1.1 + a.seed * 7) * k;
  o.tc += 0.12 * sin(t * 1.7 + a.seed * 5) * k;
}
/** Legs and body of the waddle. k: length of the steps, h: how high the feet go. */
function legs(o, a, k, h, bounce, roll) {
  const p = a.phase, s = sin(p), c = cos(p), l = max(0, c), r = max(0, -c);
  o.fz += k * s;
  o.gz -= k * s;
  o.fy += h * l;
  o.gy += h * r;
  o.fp += 0.55 * k * 2.4 * (s > 0 ? s * 0.7 : s * 1.3);
  o.gp -= 0.55 * k * 2.4 * (s < 0 ? s * 0.7 : s * 1.3);
  o.y += bounce * (abs(c) - 0.35);
  o.sq += bounce * 0.9 * (abs(c) - 0.5);
  o.r += roll * c;
  o.x -= roll * 0.32 * c;
  o.hr -= roll * 0.75 * cos(p - 0.5);
  o.w += 0.5 * k * s;
  o.cw -= 1.1 * k * s;
  o.hw += 0.55 * k * s;
  o.tw += 0.55 * sin(p - 0.6);
  o.gu += bounce * 2.6 * cos(2 * p - 0.9);
}
const seat = (o) => {
  o.y -= 0.13;
  o.fz = o.gz = 0.24;
  o.fp = o.gp = 0.75;
  o.fy = o.gy = 0.03;
  o.fx = o.gx = 0.03;
  o.tp = 0.35;
};
const base = (o, a) => {
  if (a.seated) seat(o);
};

export const MOVES = {
  idle(o, t, a) {
    breathe(o, t, a);
    // Shift the weight from boot to boot, now and then stretch on the toes.
    const q = sin(t * 0.8 + a.seed * 20), up = bump(4.2, 4.8, 5.6, (t + a.seed * 6) % 8);
    o.r = 0.045 * q;
    o.x = -0.018 * q;
    o.hr = -0.06 * sin(t * 0.8 + a.seed * 20 - 0.5);
    both(o, 0.13, -0.235, 0.06);
    o.y += up * 0.05;
    o.fp = o.gp = -up * 0.4;
    o.fy = o.gy = up * 0.03;
    o.ly += up * 0.1, o.ry += up * 0.1, o.lx += up * 0.13, o.rx += up * 0.13;
  },
  walk(o, t, a) {
    const k = min(1, a.go);
    breathe(o, t, a, 1 - k);
    legs(o, a, 0.26 * k, 0.17 * k, 0.085 * k, 0.15 * k);
    o.p += 0.1 * k;
    o.hp -= 0.05 * k;
    const s = sin(a.phase);
    left(o, 0.2, -0.17 + 0.03 * s, 0.05 - 0.24 * k * s);
    right(o, 0.2, -0.17 - 0.03 * s, 0.05 + 0.24 * k * s);
    o.gb += 0.16 * k;
  },
  run(o, t, a) {
    const k = max(0.35, min(1.15, a.go));
    legs(o, a, 0.36 * k, 0.28 * k, 0.13 * k, 0.12 * k);
    o.p += 0.34 * k;
    o.hp -= 0.24 * k;
    const s = sin(a.phase);
    left(o, 0.24, -0.02 - 0.08 * s, 0.06 - 0.34 * k * s);
    right(o, 0.24, -0.02 + 0.08 * s, 0.06 + 0.34 * k * s);
    o.tp += 0.35;
    o.gb += 0.42 * k;
  },
  panic(o, t, a) {
    const k = max(0.3, min(1.15, a.go)), w = t * 26;
    legs(o, a, 0.32 * k, 0.26 * k, 0.13 * k, 0.16 * k);
    o.p += 0.06;
    o.hp -= 0.12;
    o.hw += 0.16 * sin(t * 15);
    left(o, 0.43 + 0.05 * sin(w), 0.33 + 0.09 * cos(w), 0.1 + 0.1 * sin(w * 0.9));
    right(o, 0.43 + 0.05 * cos(w), 0.33 + 0.09 * sin(w), 0.1 - 0.1 * sin(w * 0.9));
    o.gu += 0.5 + 0.12 * sin(w * 0.8);
    o.tp += 0.5;
  },
  work(o, t, a) {
    // Pokes the panel left, right, left, then leans back to look at it.
    const c = (t * 1.15 + a.seed) % 2, k = c < 1.5 ? c * 4 : 0, i = floor(k), q = c < 1.5 ? bump(0, 0.45, 1, k - i) : 0, l = i % 2 === 0, look = bump(1.5, 1.75, 2, c);
    breathe(o, t, a, 0.5);
    o.p = 0.18 - 0.24 * look;
    left(o, 0.05, -0.02 + (l ? 0.16 * q : 0), 0.26 + (l ? 0.12 * q : 0));
    right(o, 0.05, -0.02 + (l ? 0 : 0.16 * q), 0.26 + (l ? 0 : 0.12 * q));
    o.r = (l ? 1 : -1) * 0.13 * q;
    o.hr = (l ? -1 : 1) * 0.14 * q + 0.3 * look;
    o.y -= 0.045 * q;
    o.sq -= 0.05 * q;
    o.hp = 0.12 * q - 0.14 * look;
    o.gp = 0.5 * max(0, sin(t * 11)) * (1 - look);
  },
  kneel(o, t, a) {
    // On one knee with a hammer hand.
    const c = (t * 1.7 + a.seed) % 1, up = ease(0, 0.5, c) * (1 - ease(0.52, 0.62, c)), hit = boing(0.62, c, 26, 9);
    o.y = -0.15 + 0.02 * up;
    o.p = 0.34 - 0.14 * up + 0.05 * hit;
    o.sq = 0.05 * up - 0.12 * hit;
    o.fz = 0.2, o.fp = 0.1;
    o.gz = -0.2, o.gp = -0.9, o.gy = 0.02;
    left(o, 0.04, -0.2, 0.3);
    right(o, 0.18 + 0.14 * up, -0.18 + 0.5 * up, 0.3 - 0.12 * up);
    o.hp = -0.1 + 0.12 * hit;
    o.hr = 0.12 * up;
    o.gu = 0.25 * hit;
    o.tw = 0.3 * sin(t * 3);
  },
  crank(o, t, a) {
    // Both hands on a big handle, the whole body goes round with it.
    const w = t * 6.2 + a.seed * 6, s = sin(w), c = cos(w);
    o.p = 0.2 - 0.17 * s;
    o.y = -0.05 + 0.06 * c;
    o.z = 0.05 * s;
    o.sq = 0.06 * c;
    both(o, 0.02, 0.05 + 0.17 * c, 0.3 + 0.13 * s);
    o.hp = 0.05 + 0.14 * s;
    o.hr = 0.08 * sin(w * 0.5);
    o.fz = 0.12, o.gz = -0.12, o.fx = o.gx = 0.04;
    o.gp = -0.2 - 0.15 * s;
    o.gu = 0.14 * c;
    o.tw = 0.4 * s;
  },
  carry(o, t, a) {
    const k = min(1, a.go);
    legs(o, a, 0.18 * k, 0.12 * k, 0.07 * k, 0.12 * k);
    breathe(o, t, a, 1 - k);
    o.p -= 0.17;
    o.y -= 0.03;
    both(o, 0.07, 0.02 + 0.03 * cos(a.phase * 2) * k, 0.36);
    o.hp += 0.05;
    o.tp += 0.2;
  },
  push(o, t, a) {
    // Leans in with everything, the boots slip away behind.
    const w = t * 5 + a.seed, l = (w % TAU) / TAU, r = ((w + PI) % TAU) / TAU, shake = 0.012 * sin(t * 43);
    o.p = 0.62 + 0.05 * sin(w * 2) + shake;
    o.y = -0.11;
    o.z = -0.02 + 0.03 * sin(w * 2);
    both(o, 0.05, 0.1, 0.37);
    o.fz = 0.02 - 0.42 * ease(0.15, 0.95, l) + 0.42 * ease(0.95, 1, l), o.fy = 0.07 * bump(0.93, 0.97, 1, l), o.fp = -0.7;
    o.gz = 0.02 - 0.42 * ease(0.15, 0.95, r) + 0.42 * ease(0.95, 1, r), o.gy = 0.07 * bump(0.93, 0.97, 1, r), o.gp = -0.7;
    o.hp = -0.32 + shake * 3;
    o.hs = 0.03;
    o.gb = 0.3;
    o.tp = 0.4;
    o.tw = 0.3 * sin(t * 9);
  },
  hold(o, t, a) {
    // Holds a valve shut against a lot of pressure.
    const shake = sin(t * 39) * 0.014, pull = sin(t * 3.1 + a.seed * 5);
    o.p = -0.12 + 0.1 * pull + shake;
    o.y = -0.07 + shake;
    o.r = 0.05 * sin(t * 2.1);
    o.fx = o.gx = 0.09, o.fz = 0.1, o.gz = 0.06, o.fp = o.gp = 0.18;
    both(o, 0.09, 0.12 + 0.02 * pull, 0.38);
    o.hr = 0.12 * pull + shake * 3;
    o.hp = -0.12 + shake * 2;
    o.hs = 0.035;
    o.gu = 0.3 + shake * 9;
    o.tp = 0.3, o.tw = shake * 14;
  },
  enter(o, t) {
    // Hop, pinch the nose, gone.
    const up = bump(0, 0.13, 0.26, t), down = ease(0.17, 0.4, t);
    o.up = 0.42 * up - 2.3 * down * down;
    o.sq = 0.22 * down - 0.2 * bump(0, 0.05, 0.12, t);
    left(o, 0.34, 0.42, 0.05);
    right(o, 0.02, 0.36, 0.44);
    o.fx = o.gx = -0.04;
    o.gu = 0.9 * down;
    o.tp = 0.9 * down;
  },
  exit(o, t) {
    const up = out(0, 0.17, t), land = ease(0.17, 0.27, t);
    o.up = -1.7 * (1 - up) + 0.36 * up * (1 - land);
    o.sq = 0.24 * (1 - up) - 0.3 * boing(0.26, t, 20, 9);
    both(o, 0.38, 0.38 - 0.4 * land, 0.05);
    o.gu = -0.5 + 1.1 * land;
    o.tp = -0.4 + 0.9 * land;
  },
  lunge(o, t) {
    // Crouch, leap with open arms, belly flop, scramble up.
    const crouch = bump(0, 0.07, 0.13, t), fly = ease(0.08, 0.24, t), down = ease(0.22, 0.33, t), rise = ease(0.42, 0.62, t);
    o.up = 0.34 * bump(0.08, 0.2, 0.33, t) - 0.03;
    o.tip = (1.05 * fly + 0.2 * down) * (1 - rise);
    o.oz = 0.12 * fly * (1 - rise);
    o.sq = -0.26 * crouch + 0.2 * fly * (1 - down) - 0.18 * boing(0.32, t, 26, 9);
    o.y = -0.1 * crouch;
    both(o, 0.3 + 0.1 * fly, 0.32 * fly - 0.1 * crouch, 0.26 * fly);
    o.fz = -0.2 * fly, o.gz = -0.32 * fly, o.fp = o.gp = -0.9 * fly;
    o.hp = -0.65 * fly * (1 - rise);
    o.gb = 0.6 * fly * (1 - down);
    o.gu = 0.7 * boing(0.32, t, 18, 6);
    o.tp = 0.5 * fly;
  },
  fall(o, t) {
    // Topples backwards, bounces once, boots stay in the air.
    const go = ease(0.02, 0.42, t) ** 1.6, hop = bump(0.42, 0.52, 0.64, t);
    o.tip = -1.5 * go + 0.16 * hop;
    o.up = -0.3 * go + 0.12 * hop;
    o.oz = 0.05 * go;
    o.sq = -0.16 * boing(0.42, t, 26, 8);
    left(o, 0.36, 0.1 + 0.25 * (1 - go), 0.12);
    right(o, 0.4, -0.02 + 0.35 * (1 - go), 0.1);
    o.fz = 0.14 * go, o.gz = 0.08 * go, o.fp = 0.5 * go, o.gp = 0.25 * go, o.fx = 0.08 * go, o.gx = 0.05 * go;
    o.hp = 0.3 * go - 0.2 * hop;
    o.hr = 0.14 * go;
    o.gu = -0.35 * go + 0.8 * hop;
    o.tw = 0.8 * go;
  },
  ghost(o, t, a) {
    // Dolphin kick, legs together, tail does the work.
    const k = min(1, a.go), w = t * (2.6 + 5.5 * k) + a.seed * 9, s = sin(w);
    o.up = 0.5 + 0.09 * sin(t * 1.9 + a.seed * 8);
    o.tip = 0.12 + 0.78 * k + 0.08 * s * k;
    o.p = 0.1 * s * k;
    o.hp = -0.1 - 0.55 * k - 0.1 * s * k;
    o.hr = 0.07 * sin(t * 1.3);
    both(o, 0.27 + 0.05 * s, -0.06 - 0.12 * k + 0.07 * s, 0.05 - 0.16 * k);
    o.fz = -0.12 + 0.12 * sin(w - 1), o.gz = -0.12 + 0.12 * sin(w - 1.9);
    o.fp = -0.7 + 0.4 * sin(w - 1.4), o.gp = -0.7 + 0.4 * sin(w - 2.3);
    o.fx = o.gx = -0.05;
    o.tp = 0.1 + 0.55 * sin(w - 1.6);
    o.tc = 0.5 * sin(w - 2.6);
    o.gb = 0.3 * k;
    o.gu = 0.2 * sin(w - 0.8);
  },
  swell(o, t, a) {
    // Round as a ball: rolls from boot to boot, arms are little flippers.
    const grow = out(0, 0.5, t), p = a.phase, k = min(1, a.go), w = t * 7, creak = 0.035 * sin(t * 5.3) + 0.03 * sin(t * 13);
    o.sw = (0.62 + 0.22 * sat(t / 9)) * grow + creak * grow + 0.12 * boing(0.1, t, 16, 4);
    o.up = 0.03;
    o.r = 0.2 * cos(p) * k + 0.05 * sin(w * 0.4) * (1 - k);
    o.fy = 0.12 * max(0, cos(p)) * k, o.gy = 0.12 * max(0, -cos(p)) * k;
    o.fz = 0.12 * sin(p) * k, o.gz = -0.12 * sin(p) * k;
    left(o, 0.26, 0.12 + 0.14 * sin(w * 2.6), 0.05);
    right(o, 0.26, 0.12 - 0.14 * sin(w * 2.6), 0.05);
    o.hr = -0.16 * cos(p - 0.6) * k;
    o.hp = -0.1;
    o.hs = 0.03 * grow;
    o.gu = 0.45 + 0.1 * sin(w * 2);
    o.tp = 0.5;
  },
  balloon(o, t) {
    // Air goes out: round and round, three bounces.
    const w = t * 17, left3 = max(0, 1 - t / 0.9);
    o.sw = 0.85 * left3 ** 0.7;
    o.up = 0.25 + 1.25 * abs(sin(t * 10.5)) * left3 + 0.35 * left3;
    o.spin = w;
    o.tip = 0.9 * sin(t * 9) * left3;
    o.rol = 0.8 * cos(t * 8) * left3;
    o.ox = 0.55 * sin(t * 12) * left3, o.oz = 0.55 * cos(t * 12) * left3;
    both(o, 0.38, 0.25, -0.05);
    o.fz = 0.1 * sin(w), o.gz = -0.1 * sin(w);
    o.gb = 0.9, o.gu = 0.4;
    o.tp = 0.6;
  },
  slapped(o, t) {
    // Two turns in the air, one hop on the bottom, dizzy sway.
    const fly = sat(t / 0.42), k = 1 - fly;
    o.spin = -TAU * 2 * out(0, 0.5, t);
    o.up = 0.95 * sin(PI * fly) + 0.16 * bump(0.42, 0.5, 0.6, t);
    o.tip = -0.75 * sin(PI * fly);
    o.rol = 0.5 * sin(PI * fly) + 0.2 * boing(0.42, t, 14, 3);
    o.sq = 0.16 * k - 0.24 * boing(0.42, t, 24, 7);
    both(o, 0.42, 0.18, 0.05);
    o.fx = 0.14 * (1 - fly), o.gx = 0.2 * (1 - fly), o.fp = 0.6 * k, o.gp = -0.4 * k;
    o.gu = 0.6 * sin(PI * fly);
    o.tp = 0.5;
  },
  blind(o, t, a) {
    // Hands over the eyes, stumbles about.
    const w = t * 5.2 + a.seed * 6;
    o.r = 0.2 * sin(w), o.p = 0.08 + 0.13 * cos(w * 0.7);
    o.x = -0.06 * sin(w), o.z = 0.05 * cos(w * 0.7);
    left(o, 0.03, 0.44, 0.47), right(o, 0.03, 0.44, 0.47);
    o.hw = 0.35 * sin(w * 0.6), o.hr = -0.2 * sin(w - 0.6), o.hp = 0.12;
    o.fy = 0.1 * max(0, sin(w * 1.4)), o.gy = 0.1 * max(0, -sin(w * 1.4));
    o.fz = 0.1 * sin(w), o.gz = -0.1 * sin(w);
    o.gu = 0.35 + 0.15 * sin(t * 17);
    o.tw = 0.6 * sin(w);
  },
  sit(o, t, a) {
    seat(o);
    breathe(o, t, a);
    const q = (t * 0.45 + a.seed * 7) % 5, drum = q > 3.4 && q < 4.2 ? max(0, sin(t * 21)) : 0, lean = bump(1, 1.5, 2.4, q);
    left(o, 0.03, -0.1, 0.27), right(o, 0.03, -0.1 + 0.05 * drum, 0.27);
    o.p = 0.1 + 0.09 * lean;
    o.hr = 0.12 * sin(t * 0.7 + a.seed * 11);
    o.hp = -0.05 + 0.03 * sin(t * 2.3);
    o.fp += 0.16 * sin(t * 3 + a.seed * 4);
    o.gp += 0.16 * sin(t * 3 + a.seed * 4 + 2.4);
  },
  point(o, t, a) {
    // "It was you!" Up on the table, arm like a harpoon.
    base(o, a);
    const back = bump(0, 0.08, 0.17, t), hit = out(0.1, 0.2, t), wag = 0.03 * boing(0.2, t, 30, 5) + 0.012 * sin(t * 17);
    o.y += 0.1 * hit;
    o.p = 0.38 * hit - 0.16 * back;
    o.cw = 0.35 * hit;
    right(o, -0.1 * hit + 0.14 * back, 0.12 * hit + 0.12 * back + wag, 0.6 * hit - 0.15 * back);
    left(o, 0.16, -0.24, 0.14);
    o.hp = -0.24 * hit, o.hw = -0.2 * hit;
    o.sq = 0.08 * hit - 0.08 * back - 0.08 * boing(0.2, t, 24, 7);
    o.gu = 0.35 * hit, o.gb = -0.25 * hit;
    o.tp = 0.5 * hit;
  },
  shrug(o, t, a) {
    base(o, a);
    const k = out(0.02, 0.2, t) * (1 - ease(1.5, 1.9, t)), w = sin(t * 7) * 0.03;
    both(o, 0.13 + 0.27 * k, -0.24 + 0.32 * k + w, 0.06 + 0.1 * k);
    o.y += 0.035 * k;
    o.sq = 0.03 * k;
    o.hr = 0.3 * k + 0.05 * sin(t * 5), o.hp = -0.1 * k;
    o.hs = 0.03 * k;
    o.gu = -0.2 * k;
  },
  bang(o, t, a) {
    // Both fists on the table, three times.
    base(o, a);
    const c = (t % 0.34) / 0.34, on = t < 1.02 ? 1 : 1 - ease(1.02, 1.3, t), up = ease(0, 0.45, c) * (1 - ease(0.5, 0.68, c)) * on, hit = boing(0.68, c, 22, 6) * on;
    both(o, 0.12 + 0.1 * up, -0.14 + 0.62 * up, 0.33 - 0.1 * up);
    o.p = 0.26 - 0.36 * up;
    o.y += 0.12 * up - 0.03;
    o.sq = 0.13 * up - 0.2 * hit;
    o.hp = -0.15 + 0.2 * up + 0.4 * hit;
    o.gu = 0.6 * up - 0.7 * hit;
    o.fy += 0.06 * up, o.gy += 0.06 * up;
    o.tp = 0.5 * up;
  },
  wave(o, t, a) {
    base(o, a);
    breathe(o, t, a);
    const k = out(0, 0.18, t), w = sin(t * 12);
    right(o, 0.36 + 0.13 * w * k, -0.2 + 0.62 * k, 0.12);
    left(o, 0.2, -0.2, 0.05);
    o.r = -0.1 * k + 0.04 * w, o.hr = 0.18 * k + 0.05 * w;
    o.gy = 0.05 * max(0, w), o.y += 0.02 * abs(w);
    o.tw = 0.5 * w;
  },
  cheer(o, t, a) {
    // Jumps for joy.
    const c = ((t + a.seed * 0.2) % 0.62) / 0.62, air = c > 0.22 ? sin((PI * (c - 0.22)) / 0.78) : 0, crouch = bump(0, 0.12, 0.24, c);
    o.up = 0.42 * air;
    o.sq = -0.2 * crouch + 0.1 * air;
    left(o, 0.36 - 0.05 * air, 0.14 + 0.34 * air - 0.15 * crouch, 0.08);
    right(o, 0.36 - 0.05 * air, 0.14 + 0.34 * air - 0.15 * crouch, 0.08);
    o.fy = 0.1 * air, o.gy = 0.04 * air, o.fp = -0.6 * air, o.gp = -0.3 * air, o.fx = o.gx = 0.05 * air;
    o.hp = -0.16 * air + 0.1 * crouch, o.hr = 0.12 * sin(t * 5);
    o.gu = 0.5 * crouch - 0.35 * air + 0.2;
    o.tp = 0.5 - 0.7 * air;
  },
  dance(o, t, a) {
    (a.dance === 1 ? worm : a.dance === 2 ? moon : hop)(o, t + (a.beat ?? 0), a);
  },
  throw(o, t) {
    const back = ease(0, 0.24, t) * (1 - ease(0.24, 0.34, t)), go = ease(0.24, 0.36, t), rest = 1 - ease(0.6, 0.95, t);
    right(o, 0.24, -0.1 + 0.55 * back + 0.25 * go * rest, -0.24 * back + 0.5 * go * rest);
    left(o, 0.18, -0.02 + 0.12 * back, 0.3 * back - 0.05);
    o.p = -0.26 * back + 0.42 * go * rest, o.cw = -0.5 * back + 0.5 * go * rest;
    o.gz = -0.18 * back, o.fz = 0.22 * go * rest, o.fy = 0.14 * back;
    o.sq = -0.08 * back + 0.05 * go * rest, o.hp = 0.1 * back - 0.2 * go * rest;
    o.gb = 0.3 * go * rest;
  },
  cling(o, t, a) {
    // Sits on somebody's head and holds on for dear life.
    const w = t * 4;
    o.up = 1.28 + 0.03 * sin(w);
    o.y = -0.12, o.p = 0.42 + 0.06 * sin(w), o.r = 0.1 * sin(w * 0.8);
    left(o, 0.16, -0.36, 0.2), right(o, 0.16, -0.36, 0.2);
    o.fz = o.gz = 0.2, o.fx = o.gx = 0.24, o.fy = o.gy = 0.05, o.fp = o.gp = 0.2;
    o.hp = -0.32, o.hr = -0.12 * sin(w * 0.8);
    o.gb = 0.3, o.tp = 0.4, o.tw = 0.5 * sin(w);
  },
  sleep(o, t, a) {
    // Sits down, nods off, the head sinks and jerks up again.
    const b = sin(t * 1.5 + a.seed * 6), c = (t + a.seed * 4) % 6, sink = ease(0.5, 4.6, c) * (1 - ease(4.6, 4.85, c));
    seat(o);
    o.y -= 0.02;
    o.sq = 0.035 * b;
    o.p = 0.12 + 0.08 * sink, o.hp = 0.12 + 0.36 * sink, o.hr = 0.22 * sin(t * 0.35 + a.seed * 9) + 0.12 * sink;
    both(o, 0.05, -0.27, 0.2);
    o.gu = -0.4 + 0.06 * b, o.gb = 0.1;
    o.tw = 0.9;
  },
  scan(o, t) {
    // Stands to attention on the pad and floats a little.
    const k = out(0, 0.3, t);
    o.up = 0.07 * k + 0.02 * sin(t * 3);
    both(o, 0.13 + 0.25 * k, -0.24 + 0.2 * k + 0.02 * sin(t * 3), 0.02);
    o.sq = 0.06 * k, o.hp = -0.14 * k;
    o.fx = o.gx = -0.03, o.fp = o.gp = -0.25 * k;
    o.gu = 0.35 * k + 0.06 * sin(t * 9);
    o.tp = 0.3 * k;
  },
  whack(o, t) {
    // Both fists from above, 250 ms.
    const up = ease(0, 0.09, t) * (1 - ease(0.1, 0.16, t)), hit = ease(0.1, 0.16, t) * (1 - ease(0.26, 0.5, t));
    both(o, 0.12, -0.2 + 0.66 * up + 0.05 * hit, 0.1 + 0.32 * hit);
    o.up = 0.16 * up;
    o.p = -0.26 * up + 0.55 * hit, o.hp = 0.12 * up - 0.3 * hit;
    o.sq = 0.16 * up - 0.24 * boing(0.16, t, 28, 9);
    o.gu = 0.5 * up - 0.5 * hit, o.fp = o.gp = -0.4 * hit, o.tp = 0.5 * hit;
  },
  drag(o, t, a) {
    // Walks with something heavy behind it.
    const k = min(1, a.go);
    legs(o, a, 0.2 * k, 0.1 * k, 0.05 * k, 0.1 * k);
    o.p += 0.44 + 0.05 * sin(a.phase * 2), o.hp -= 0.28;
    both(o, 0.1, -0.2, -0.32);
    o.y -= 0.06, o.gb = 0.2, o.tp = 0.5;
  },

  // Not on the wire: emotes and moments of the scenes.
  laugh(o, t, a) {
    base(o, a);
    const w = sin(t * 23), k = out(0, 0.2, t);
    o.p = -0.24 * k + 0.035 * w, o.hp = -0.22 * k + 0.05 * w;
    left(o, -0.02, -0.12, 0.27), right(o, -0.02, -0.12, 0.27);
    o.y += 0.02 * w, o.sq = 0.035 * w, o.hr = 0.14 * sin(t * 4);
    o.gu = 0.2 * w, o.fp = 0.4 * max(0, sin(t * 12)), o.tw = 0.5 * sin(t * 9);
  },
  shock(o, t, a) {
    base(o, a);
    const jump = bump(0, 0.12, 0.28, t), k = out(0, 0.1, t);
    o.up = 0.34 * jump, o.sq = 0.14 * jump - 0.22 * boing(0.28, t, 24, 7);
    both(o, 0.42, 0.3 * k + 0.02 * sin(t * 40), 0.08);
    o.p = -0.16 * k, o.hp = -0.08, o.hs = -0.04 * k;
    o.gu = 0.85 * k, o.tp = 0.9 * k;
  },
  cry(o, t, a) {
    base(o, a);
    const w = sin(t * 15), k = out(0, 0.2, t);
    left(o, 0.05, 0.34 * k, 0.46 * k), right(o, 0.05, 0.34 * k, 0.46 * k);
    o.p = 0.16 * k + 0.02 * w, o.hp = 0.12 * k + 0.03 * w, o.y += 0.015 * w - 0.03, o.sq = 0.025 * w;
    o.hr = 0.1 * sin(t * 3), o.gu = -0.55 * k + 0.05 * w;
  },
  angry(o, t, a) {
    base(o, a);
    const c = (t % 0.42) / 0.42, l = floor(t / 0.42) % 2, up = ease(0, 0.4, c) * (1 - ease(0.45, 0.6, c)), hit = boing(0.6, c, 26, 8);
    both(o, 0.22, -0.16 + 0.04 * sin(t * 37), 0.08);
    if (l) (o.fy += 0.2 * up), (o.r = 0.12 * up);
    else (o.gy += 0.2 * up), (o.r = -0.12 * up);
    o.p = 0.18, o.hp = -0.12 + 0.08 * hit, o.sq = -0.12 * hit, o.hs = 0.02;
    o.gu = 0.5 + 0.08 * sin(t * 31), o.tp = 0.6, o.tw = 0.3 * sin(t * 9);
  },
  /** Slides on the heels after a fast stop, mixed over the standing pose. */
  skid(o, t) {
    const k = 1 - ease(0.12, 0.34, t);
    o.p = -0.32 * k, o.z = -0.07 * k, o.y = -0.05 * k;
    o.fz = 0.26 * k, o.gz = 0.18 * k, o.fp = 0.55 * k, o.gp = 0.45 * k;
    both(o, 0.13 + 0.2 * k, -0.235 + 0.2 * k, 0.06 + 0.14 * k);
    o.hp = 0.18 * k, o.gb = -0.4 * k, o.tp = 0.4 * k;
  },
  /** Face and hands flat on a pane of glass. */
  glass(o, t) {
    const w = sin(t * 9) * 0.03;
    o.p = 0.3, o.hp = -0.18 + w * 0.4, o.hs = 0.09 + 0.02 * sin(t * 6), o.z = 0.05;
    left(o, 0.33 + w, 0.36 + w, 0.44), right(o, 0.33 - w, 0.36 - w, 0.44);
    o.gb = -0.3, o.hr = 0.08 * sin(t * 3.1), o.tp = 0.4, o.tw = sin(t * 8) * 0.5;
  },
  /** Hangs on a hook by the straps and still argues. */
  dangle(o, t) {
    const w = t * 9;
    o.p = 0.12 + 0.05 * sin(t * 2), o.r = 0.05 * sin(t * 2.6);
    left(o, 0.33, 0.1 + 0.16 * sin(w), 0.2), right(o, 0.33, 0.1 + 0.16 * sin(w + 2), 0.2);
    o.fz = 0.2 * sin(w * 1.2), o.gz = -0.2 * sin(w * 1.2), o.fp = 0.6 * sin(w * 1.2 + 1), o.gp = -0.6 * sin(w * 1.2 + 1);
    o.hw = 0.25 * sin(t * 5), o.hp = -0.06, o.gu = 0.2, o.tw = 0.8 * sin(w * 0.6);
  },
  /** Pulled backwards, arms and boots stay behind. */
  pulled(o, t) {
    const w = t * 31;
    o.p = -0.5, o.hp = 0.35;
    left(o, 0.2, 0.18 + 0.05 * sin(w), 0.52), right(o, 0.2, 0.18 - 0.05 * sin(w), 0.52);
    o.fz = 0.42, o.gz = 0.36, o.fp = 1.1, o.gp = 0.9, o.fy = 0.12, o.gy = 0.08;
    o.gb = -0.8, o.tp = -0.3;
  },
  /** Looks up, slowly understands. */
  above(o, t) {
    const k = ease(0, 0.3, t);
    o.p = -0.12 * k, o.hp = -0.42 * k;
    both(o, 0.16, -0.2 + 0.1 * k, 0.1);
    o.gu = -0.25 * k, o.y = -0.05 * ease(0.25, 0.5, t);
  },
  /** Curled up, floating, slow turn. */
  float(o, t) {
    o.p = 0.2 + 0.08 * sin(t * 3), o.hp = -0.1;
    both(o, 0.34, 0.08 + 0.05 * sin(t * 4), 0.16);
    o.fz = 0.16 + 0.05 * sin(t * 4), o.gz = 0.1 - 0.05 * sin(t * 4), o.fy = 0.1, o.gy = 0.05, o.fp = 0.5, o.gp = 0.3;
    o.gu = 0.25 + 0.1 * sin(t * 3), o.tc = 0.5, o.tw = 0.4 * sin(t * 2);
  },
  /** Tango: side is 1 for the one who leads. */
  tango(o, t, a) {
    const w = t * 3.6, s = sin(w), dip = bump(0.55, 0.75, 0.98, (t / 3.4) % 1), k = a.side ?? 1;
    o.r = 0.12 * s * k, o.p = k > 0 ? 0.1 + 0.3 * dip : -0.06 - 0.62 * dip;
    left(o, k > 0 ? 0.42 : 0.1, 0.16, k > 0 ? 0.2 : 0.4), right(o, k > 0 ? 0.08 : 0.42, k > 0 ? -0.04 : 0.16, k > 0 ? 0.42 : 0.2);
    o.fz = 0.22 * max(0, s) + 0.1 * dip, o.gz = -0.22 * max(0, s), o.fp = 0.3 * max(0, s);
    o.fy = 0.05 * max(0, s) + (k < 0 ? 0.34 * dip : 0);
    o.hw = 0.55 * (floor(w / PI) % 2 ? 1 : -1) * k * (1 - dip), o.hp = k > 0 ? 0.1 * dip : 0.3 * dip;
    o.gu = 0.2 * s, o.tw = 0.8 * s, o.y = -0.05 * abs(s) - 0.07 * dip;
  },
};

/** Happy Hop: side to side with one arm up, a clap in the middle. */
function hop(o, t, a) {
  const w = t * 5.6 + (a.seed > 0.5 ? 0 : 0), s = sin(w), c = cos(w), air = abs(s);
  o.up = 0.24 * air;
  o.ox = -0.16 * c;
  o.r = 0.24 * c;
  o.sq = 0.11 * (air - 0.45);
  left(o, 0.36, -0.02 + 0.42 * max(0, c), 0.1), right(o, 0.36, -0.02 + 0.42 * max(0, -c), 0.1);
  o.fy = 0.14 * max(0, c) * air, o.gy = 0.14 * max(0, -c) * air;
  o.fp = -0.3 * air, o.gp = -0.3 * air;
  o.hr = -0.3 * cos(w - 0.5), o.hp = -0.06;
  o.gu = 0.4 * (0.4 - air), o.tw = 0.8 * c;
  o.spin = TAU * ease(0.72, 1, (t / 4.5) % 1);
}
/** The Worm: on the belly, a wave runs from the head to the boots. */
function worm(o, t) {
  const w = t * 7.2, k = out(0, 0.35, t), s = sin(w);
  o.tip = 1.42 * k, o.up = (-0.18 + 0.16 * max(0, s)) * k;
  o.p = 0.34 * s * k, o.cp = 0.3 * sin(w + 0.7) * k;
  o.hp = (-0.75 + 0.4 * sin(w + 1.3)) * k;
  left(o, 0.24, 0.12, 0.2 + 0.12 * s), right(o, 0.24, 0.12, 0.2 + 0.12 * s);
  o.fz = o.gz = -0.1 + 0.2 * sin(w - 1.1), o.fp = o.gp = -0.7 + 0.5 * sin(w - 1.5);
  o.tp = 0.3 + 0.6 * sin(w - 1.6), o.tc = 0.5 * sin(w - 2.3);
  o.gu = 0.3 * sin(w + 0.4), o.oz = 0.12 * sin(w * 0.5);
}
/** Moon Wiggle: glides backwards on one spot, one hand on an invisible hat, then a toe stand. */
function moon(o, t) {
  const bar = (t / 3.2) % 1, glide = 1 - ease(0.7, 0.76, bar) + ease(0.96, 1, bar), w = t * 6.4, s = sin(w), l = (w % TAU) / TAU, r = ((w + PI) % TAU) / TAU, toe = bump(0.72, 0.8, 0.98, bar);
  o.p = 0.16 * glide - 0.1 * toe, o.r = 0.08 * s * glide;
  o.fz = (0.22 - 0.44 * l) * glide, o.gz = (0.22 - 0.44 * r) * glide, o.fp = l > 0.5 ? -0.5 * glide : 0, o.gp = r > 0.5 ? -0.5 * glide : 0;
  o.oz = 0.14 * sin(t * 2) * glide;
  right(o, 0.24, 0.42, 0.34), left(o, 0.3 + 0.1 * s, -0.12 + 0.1 * cos(w), 0.1);
  o.up = 0.12 * toe, o.sq = 0.12 * toe, o.fp -= 0.9 * toe, o.gp -= 0.9 * toe;
  o.spin = TAU * ease(0.72, 0.94, bar);
  o.hp = 0.2 * glide, o.hr = 0.16 * sin(w * 0.5), o.w = 0.2 * s * glide;
  o.tw = 1.1 * s, o.gu = 0.2 * s;
}

/** Face and pose of the eight emotes, in the order of EMOTES. */
export const EMOTE_MOVES = [['wave', 'happy'], ['laugh', 'laughing'], ['shock', 'shocked'], ['cry', 'crying'], ['angry', 'angry'], ['dance', 'laughing'], ['point', 'suspicious'], ['shrug', 'smug']];
/** Poses in which the axolotl does not turn its head to look around. */
export const BUSY = new Set(['push', 'enter', 'exit', 'lunge', 'fall', 'balloon', 'slapped', 'blind', 'sleep', 'dance', 'cheer', 'crank', 'kneel', 'whack', 'cry', 'laugh', 'tango', 'glass']);
