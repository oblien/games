// Every machine of the lab as a recipe for the kit. Candy colours, ivory and navy, yellow grips, after art/equipment.png. Owner: world.
// Frame of a machine: it stands with its back to the wall at z = 0 and looks to +z, the player stands at z = 2. Nothing is deeper than a metre, so nobody walks through it.
import { KIND } from './kit.js';
import { cell } from './paint.js';

export const C = {
  navy: '#27497f', dark: '#17305c', ivory: '#f4e8cd', cream: '#dcc9a4', yellow: '#ffc72f', orange: '#ff8a2b', red: '#f2473f', teal: '#25d9c4', steel: '#93accb', grey: '#5d7193', screen: '#5dffd0',
  aqua: '#63f8e5', purple: '#9562ea', green: '#5fdc5c', pink: '#ff86b4', wood: '#c2905c', rust: '#bb673e', white: '#ffffff', black: '#1a2338', blue: '#4aa3ff', lime: '#b6ff6a', sand: '#e8cf96', magenta: '#d8439c',
};
const TAU = Math.PI * 2, { sin, cos, abs, max, min, floor } = Math;
const spin = (speed, axis = 'rz') => (p, t) => void (p[axis] = t * speed + p.seed);

// ---- small things that come back everywhere ----
export const bits = {
  /** Yellow grip: a bent bar on a front or a side. */
  grip: (k, x, y, z, h = 0.34, color = C.yellow) => k.pipe([[x, y, z], [x, y + 0.02, z + 0.14], [x, y + h - 0.02, z + 0.14], [x, y + h, z]], 0.045, color, { n: 6, round: 0.09 }),
  bolt: (k, x, y, z, r = 0.045) => k.soft(() => k.ball(r, r, r * 0.7, x, y - r, z, C.cream, { n: 6, m: 3 })),
  knob: (k, x, y, z, color, r = 0.08) => k.drum(r, r * 1.1, x, y, z, color, { n: 9 }),
  led: (k, x, y, z, color, extra = 0, w = 0.12) => k.plate(w, w * 0.8, x, y, z, color, { kind: KIND.blink, extra }),
  foot: (k, x, z, w = 0.3) => k.box(w, 0.16, w, x, 0, z, C.dark, { low: 0.6 }),
  screen(k, w, h, x, y, z, kind, { ink = C.screen, tilt = 0.12, frame = C.navy, extra = 0, power = 0.34 } = {}) {
    k.at(x, y, z, 0, () => {
      k.turn(0, 0, 0, [-tilt, 0, 0], () => {
        k.box(w + 0.16, h + 0.16, 0.12, 0, -0.08, -0.06, frame, { foot: false, low: 0.85, r: 0.05 });
        k.plate(w, h, 0, 0, 0.012, ink, { kind, extra });
        k.halo(w + 0.7, h + 0.7, 0, h / 2, 0.1, ink, 0.2);
      });
      if (power) k.disc(0, 0.9, 1.7, ink, power);
    });
  },
  /** Flat picture of the paint sheet on a front. */
  sign(k, name, size, x, y, z, back = C.dark, o = {}) {
    const c = cell(name), [a, b, d, e] = c.uv, w = size * c.aspect;
    k.plate(w * (o.wide ?? 1), size, x, y, z, back, { kind: KIND.text, uv: [a, b, d, b, d, e, a, e], tilt: o.tilt ?? 0 });
  },
  fish(k, x, y, z, turn, color = C.blue, s = 1) {
    k.at(x, y, z, turn, () => (k.ball(0.24, 0.1, 0.1, 0, 0, 0, color, { n: 9, m: 5 }), k.slab([[-0.2, 0], [-0.42, 0.14], [-0.36, 0], [-0.42, -0.14]], 0.03, 0, 0.09, 0, color, { stand: false, ink: false }), k.soft(() => k.ball(0.03, 0.03, 0.02, 0.14, 0.11, 0.07, C.black, { n: 5, m: 3 }))), s);
  },
  boot(k, x, y, z, turn, color = C.yellow, s = 1) {
    k.at(x, y, z, turn, () => (k.box(0.34, 0.16, 0.2, 0.06, 0, 0, color, { r: 0.07, foot: false }), k.drum(0.11, 0.34, -0.06, 0.05, 0, color, { n: 9, foot: false }), k.box(0.36, 0.05, 0.22, 0.06, -0.01, 0, C.wood, { foot: false, ink: false })), s);
  },
  crate(k, w, h, d, x, y, z, color, turn = 0, strap = C.grey) {
    k.at(x, y, z, turn, () => {
      k.box(w, h, d, 0, 0, 0, color, { r: 0.05 });
      k.soft(() => {
        for (const s of [-0.28, 0.28]) k.box(w * 0.13, h + 0.03, d + 0.04, s * w, -0.005, 0, strap, { r: 0.015, foot: false });
        k.box(w * 0.24, h * 0.2, 0.05, 0, h * 0.42, d / 2 + 0.02, strap, { foot: false });
        k.box(w + 0.03, h * 0.07, d + 0.03, 0, h * 0.68, 0, color, { low: 0.55, foot: false, r: 0.01 });
      });
    });
  },
  barrel(k, x, y, z, color, r = 0.32, h = 0.82) {
    k.drum(r, h, x, y, z, color, { n: 12 });
    k.soft(() => { for (const u of [0.16, 0.72]) k.lathe([[r + 0.015, 0], [r + 0.03, 0.03], [r + 0.03, 0.08], [r + 0.015, 0.11]], x, y + h * u, z, C.grey, { n: 12, foot: false }); });
  },
  bucket(k, x, y, z, color, s = 1) {
    k.at(x, y, z, 0.4, () => (k.lathe([[0.17, 0], [0.24, 0.34], [0.2, 0.34], [0.17, 0.2], [0, 0.2]], 0, 0, 0, color, { n: 11 }), k.pipe([[-0.24, 0.32, 0], [-0.12, 0.52, 0], [0.12, 0.52, 0], [0.24, 0.32, 0]], 0.02, C.steel, { n: 5, ink: false })), s);
  },
  plant(k, x, y, z, { size = 1, colors = [C.green, C.lime], count = 7, seed = 1, pot = C.ivory, rise = 1.0 } = {}) {
    if (pot) k.lathe([[0.17 * size, 0], [0.26 * size, 0.3 * size], [0.2 * size, 0.3 * size], [0, 0.24 * size]], x, y, z, pot, { n: 11 });
    for (let i = 0; i < count; i++) {
      const u = (i * 0.618 + seed * 0.37) % 1;
      k.leaf((0.5 + 0.35 * u) * size, 0.2 * size, x, y + (pot ? 0.26 * size : 0), z, (i / count) * TAU + seed, rise - 0.35 * u, 1.1 + u * 0.5, colors[0], colors[1], { kind: KIND.leaf });
    }
  },
  /** Bubbling glass drum with metal caps. */
  tank(k, r, h, x, y, z, ink, { cap = C.ivory, base = C.dark, extra = 0 } = {}) {
    k.lathe([[r + 0.09, 0], [r + 0.09, 0.14], [r + 0.02, 0.2], [0, 0.2]], x, y, z, base, { n: 16 });
    k.lathe([[r - 0.06, 0], [r - 0.06, h - 0.02]], x, y + 0.18, z, ink, { n: 16, kind: KIND.bubbles, ink: false, foot: false, low: 1, extra });
    k.jar(r, h, x, y + 0.18, z, ink, 0.4);
    k.lathe([[r + 0.05, 0], [r + 0.08, 0.05], [r + 0.02, 0.18], [r * 0.5, 0.24], [0, 0.24]], x, y + 0.18 + h, z, cap, { n: 16, foot: false });
  },
  wheel(k, x, y, z, r, color = C.red, axis = 'z', animate = null, extra = {}) {
    return k.part(x, y, z, () => {
      k.ring(r, r * 0.17, 0, 0, 0, color, { axis, m: 14 });
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI, c = cos(a) * r, s = sin(a) * r;
        k.pipe(axis === 'z' ? [[-c, -s, 0], [c, s, 0]] : [[-c, 0, -s], [c, 0, s]], r * 0.09, color, { n: 5, round: 0, ink: false });
      }
      axis === 'z' ? k.ball(r * 0.24, r * 0.24, r * 0.2, 0, -r * 0.24, 0, C.yellow, { n: 8, m: 4 }) : k.ball(r * 0.24, r * 0.2, r * 0.24, 0, -r * 0.1, 0, C.yellow, { n: 8, m: 4 });
    }, animate, extra);
  },
  gauge(k, x, y, z, r = 0.2) {
    k.roll('z', r + 0.04, 0.1, x, y, z, C.dark, { n: 14 });
    k.roll('z', r, 0.03, x, y, z + 0.06, C.ivory, { n: 14, ink: false });
    k.part(x, y, z + 0.09, () => k.soft(() => k.box(0.035, r * 0.95, 0.02, 0, -0.03, 0, C.red, { foot: false, low: 1, r: 0.005 })), (p, t) => void (p.rz = -0.6 + sin(t * 1.3 + p.seed) * 0.5 + sin(t * 5.1) * 0.08));
  },
};
const b = bits;

/** The desk most stations share. */
function desk(k, w = 1.7, { h = 0.78, d = 0.78, top = C.ivory, body = C.navy, grips = true } = {}) {
  k.box(w - 0.12, h - 0.12, d - 0.14, 0, 0, d / 2 - 0.02, body, { low: 0.62 });
  k.box(w, 0.15, d, 0, h - 0.13, d / 2, top, { r: 0.05, low: 0.85, foot: false });
  k.soft(() => k.box(w * 0.3, 0.05, 0.03, 0, h * 0.42, d - 0.08, C.aqua, { e: 1, foot: false }));
  if (grips) for (const s of [-1, 1]) b.grip(k, s * (w / 2 - 0.12), h * 0.2, d - 0.1, 0.32);
}

/** kind of a station (data/jobs.js) -> recipe */
export const STATIONS = {
  signals(k) {
    desk(k, 1.95);
    b.screen(k, 0.72, 0.6, 0, 0.92, 0.3, KIND.radar);
    k.at(-0.74, 0, 0.3, 0.38, () => b.screen(k, 0.46, 0.42, 0, 0.92, 0, KIND.wave, { power: 0 }));
    k.at(0.74, 0, 0.3, -0.38, () => b.screen(k, 0.46, 0.42, 0, 0.92, 0, KIND.bars, { power: 0 }));
    k.soft(() => k.box(0.72, 0.05, 0.22, 0, 0.8, 0.6, C.dark, { foot: false }));
    for (const x of [0.58, 0.74]) k.pipe([[x, 0.78, 0.58], [x, 0.94, 0.62]], 0.025, C.black, { n: 5, ink: false }), k.ball(0.065, 0.065, 0.065, x, 0.92, 0.63, C.red, { n: 8, m: 4 });
    for (const x of [-0.68, -0.54]) b.knob(k, x, 0.8, 0.6, C.yellow, 0.055);
  },
  radio(k) {
    desk(k, 1.55, { top: C.wood });
    k.box(1.15, 0.62, 0.4, 0, 0.8, 0.36, C.orange, { r: 0.09, foot: false });
    k.roll('z', 0.22, 0.05, -0.3, 1.1, 0.57, C.black, { n: 14 });
    k.soft(() => { for (const r of [0.08, 0.15]) k.ring(r, 0.012, -0.3, 1.1, 0.605, C.steel, { axis: 'z', m: 12 }); });
    k.plate(0.46, 0.24, 0.28, 1.1, 0.565, C.lime, { kind: KIND.wave });
    for (const x of [0.12, 0.44]) k.part(x, 0.95, 0.58, () => (k.roll('z', 0.075, 0.06, 0, 0, 0, C.ivory, { n: 9 }), k.soft(() => k.box(0.02, 0.06, 0.02, 0, 0, 0.035, C.black, { foot: false }))), (p, t) => void (p.rz = sin(t * 0.7 + p.seed) * 1.4));
    k.pipe([[0.46, 1.4, 0.3], [0.66, 2.05, 0.2]], 0.02, C.steel, { n: 5, ink: false });
    k.ball(0.055, 0.055, 0.055, 0.66, 2.02, 0.2, C.red, { n: 7, m: 4 });
    k.pipe([[-0.62, 0.8, 0.6], [-0.66, 1.02, 0.55], [-0.5, 1.12, 0.52], [-0.38, 1.0, 0.62]], 0.03, C.dark, { n: 5 });
    k.disc(0, 0.9, 1.5, C.lime, 0.22);
  },
  dish(k) {
    desk(k, 1.6);
    b.screen(k, 0.62, 0.44, -0.36, 0.9, 0.34, KIND.scan, { ink: C.aqua });
    k.drum(0.2, 0.2, 0.42, 0.78, 0.36, C.navy, { n: 12, foot: false });
    k.part(0.42, 1.0, 0.36, () => {
      k.pipe([[0, 0, 0], [0, 0.26, 0]], 0.07, C.grey, { n: 7 });
      k.turn(0, 0.42, 0.02, [0.95, 0, 0], () => {
        k.lathe([[0, 0], [0.24, 0.05], [0.44, 0.22], [0.4, 0.24], [0.2, 0.1], [0, 0.07]], 0, 0, 0, C.ivory, { n: 14, foot: false });
        k.pipe([[0, 0.05, 0], [0, 0.4, 0]], 0.02, C.steel, { n: 5, ink: false });
        k.ball(0.06, 0.06, 0.06, 0, 0.38, 0, C.red, { n: 7, m: 4 });
      });
    }, (p, t) => void (p.ry = sin(t * 0.55) * 0.75));
    for (const x of [0.12, 0.7]) b.led(k, x, 0.46, 0.67, C.yellow, x * 10);
  },
  fill(k) {
    k.box(1.7, 0.5, 0.78, 0, 0, 0.42, C.navy, { low: 0.62 });
    k.box(1.78, 0.12, 0.84, 0, 0.46, 0.42, C.ivory, { foot: false });
    [C.lime, C.yellow, C.lime].forEach((ink, i) => b.tank(k, 0.2, 0.66, -0.56 + i * 0.5, 0.5, 0.4, ink, { cap: C.yellow, extra: i }));
    k.part(0.72, 0.62, 0.5, () => (k.pipe([[0, 0, 0], [0, 0.42, 0.04]], 0.04, C.steel, { n: 6 }), k.pipe([[-0.16, 0.44, 0.04], [0.16, 0.44, 0.04]], 0.055, C.red, { n: 6 })), (p, t) => void (p.sy = 0.72 + 0.28 * sin(t * 1.7)));
    k.pipe([[0.6, 0.2, 0.84], [0.75, 0.1, 1.05], [0.3, 0.06, 1.12], [-0.4, 0.06, 1.0], [-0.72, 0.14, 0.86]], 0.05, C.orange, { n: 6, round: 0.16 });
    b.sign(k, 'bolt', 0.3, -0.05, 0.1, 0.825, C.dark);
    k.disc(0, 0.9, 1.8, C.lime, 0.3);
  },
  weld(k) {
    k.box(1.5, 1.45, 0.14, -0.1, 0.35, 0.08, C.steel, { r: 0.06, foot: false, low: 0.8 });
    for (const x of [-0.74, 0.54]) for (const y of [0.52, 1.64]) b.bolt(k, x, y, 0.17, 0.06);
    const crack = [[-0.62, 1.5, 0.17], [-0.36, 1.2, 0.17], [-0.24, 1.34, 0.17], [0.02, 0.94, 0.17], [0.16, 1.08, 0.17], [0.42, 0.66, 0.17]];
    k.pipe(crack, 0.075, C.black, { n: 4, round: 0, ink: false });
    k.pipe(crack.map(([x, y, z]) => [x, y, z + 0.05]), 0.04, C.orange, { n: 4, round: 0, ink: false, e: 1, kind: KIND.lamp });
    k.halo(1.5, 1.4, -0.1, 1.1, 0.3, C.orange, 0.42);
    b.barrel(k, 0.76, 0, 0.36, C.red, 0.17, 1.05);
    b.barrel(k, 1.02, 0, 0.58, C.blue, 0.17, 0.9);
    k.pipe([[0.76, 1.05, 0.36], [0.76, 1.24, 0.42], [0.5, 1.1, 0.6], [0.36, 0.24, 0.72], [0.1, 0.12, 0.82]], 0.03, C.black, { n: 5, ink: false });
    k.pipe([[0.12, 0.1, 0.82], [-0.2, 0.18, 0.86]], 0.045, C.yellow, { n: 6 });
    k.disc(-0.1, 0.8, 2.0, C.orange, 0.62, { flick: 5 });
  },
  bubbles(k) {
    b.tank(k, 0.52, 1.25, -0.28, 0, 0.62, C.aqua);
    for (const s of [-1, 1]) b.grip(k, -0.28 + s * 0.42, 0.24, 0.92, 0.4);
    k.box(0.62, 0.86, 0.5, 0.62, 0, 0.36, C.ivory, { r: 0.08 });
    k.plate(0.4, 0.26, 0.62, 0.5, 0.62, C.aqua, { kind: KIND.wave });
    for (const [x, q] of [[0.5, C.red], [0.74, C.yellow]]) b.led(k, x, 0.24, 0.62, q, x * 8, 0.14);
    k.pipe([[0.62, 0.86, 0.36], [0.62, 1.52, 0.36], [0.1, 1.6, 0.5]], 0.07, C.orange, { n: 7, round: 0.2 });
    k.disc(-0.28, 1.0, 2.0, C.aqua, 0.5);
  },
  inky(k) {
    desk(k, 1.6, { top: C.steel });
    k.part(-0.4, 0.8, 0.42, () => {
      b.bucket(k, 0, 0, 0, C.teal, 1.35);
      for (const [x, z, a, q] of [[-0.09, 0, 0.3, C.blue], [0.1, 0.05, -0.4, C.pink], [0, -0.1, 0.1, C.yellow]]) k.turn(x, 0.38, z, [0, a, 1.5], () => b.fish(k, 0, 0, 0, 0, q, 0.9));
    }, null);
    b.fish(k, 0.34, 0.8, 0.5, 0.3, C.blue, 1.15);
    b.fish(k, 0.52, 0.8, 0.28, 2.6, C.pink, 1);
    b.sign(k, 'fish', 0.42, 0.35, 1.12, 0.14, C.dark);
    k.box(0.56, 0.54, 0.08, 0.35, 1.06, 0.08, C.yellow, { foot: false });
    k.lamp(0.5, 0.1, 0.35, 1.72, 0.1, '#ffe9b8', { r: 1.8, power: 0.4 });
  },
  steam(k) {
    for (const x of [-0.68, 0.68]) k.box(0.4, 0.2, 0.5, x, 0, 0.5, C.dark, { low: 0.6 }), k.pipe([[x, 0.12, 0.5], [x, 0.62, 0.5], [x * 0.55, 0.66, 0.5]], 0.2, C.rust, { n: 10, round: 0.24 });
    k.roll('x', 0.23, 0.92, 0, 0.66, 0.5, C.orange, { n: 13 });
    for (const x of [-0.42, 0.42]) k.roll('x', 0.3, 0.1, x, 0.66, 0.5, C.ivory, { n: 13 });
    k.pipe([[-0.5, 0.95, 0.24], [-0.5, 1.35, 0.2], [0.5, 1.35, 0.2], [0.5, 0.95, 0.24]], 0.09, C.navy, { n: 8, round: 0.2 });
    k.drum(0.16, 0.2, 0, 0.84, 0.5, C.ivory, { n: 11, foot: false });
    k.turn(0, 1.12, 0.56, [0.62, 0, 0], () => b.wheel(k, 0, 0, 0, 0.42, C.red, 'z', null));
    k.at(0.66, 0, 0.5, 0, () => (k.pipe([[0, 0.8, 0], [0, 1.2, 0]], 0.05, C.yellow, { n: 6 }), b.gauge(k, 0, 1.36, 0.04, 0.17)));
    k.disc(0, 0.9, 1.4, '#ffd9a0', 0.2);
  },
  filter(k) {
    b.tank(k, 0.44, 0.95, 0, 0.1, 0.56, '#8be36a', { cap: C.steel, base: C.grey, extra: 3 });
    k.lathe([[0.1, 0], [0.44, 0.34], [0.5, 0.36], [0.4, 0.3], [0, 0.1]], 0, 1.4, 0.56, C.ivory, { n: 13, foot: false });
    k.soft(() => { for (const [x, y, z, r] of [[-0.24, 1.7, 0.72, 0.15], [0.16, 1.72, 0.5, 0.2], [0.02, 1.7, 0.86, 0.12], [0.34, 1.3, 0.86, 0.09], [-0.4, 0.98, 0.86, 0.11]]) k.ball(r, r * 0.75, r, x, y, z, C.green, { n: 8, m: 4 }); });
    for (const s of [-1, 1]) k.pipe([[s * 0.5, 0.36, 0.56], [s * 0.86, 0.36, 0.5], [s * 0.86, 1.5, 0.2], [s * 0.86, 1.7, 0.02]], 0.11, C.teal, { n: 8, round: 0.2 }), k.roll('x', 0.17, 0.09, s * 0.62, 0.36, 0.56, C.ivory, { n: 10 });
    k.disc(0, 0.9, 1.5, C.lime, 0.26);
  },
  crates(k) {
    b.crate(k, 0.92, 0.62, 0.7, -0.46, 0, 0.42, C.yellow);
    b.crate(k, 0.78, 0.55, 0.62, 0.48, 0, 0.44, C.red, 0.08);
    b.crate(k, 0.8, 0.56, 0.62, -0.3, 0.62, 0.4, C.yellow, -0.1);
    k.box(0.16, 2.1, 0.16, 0.98, 0, 0.16, C.navy);
    k.box(1.3, 0.14, 0.18, 0.4, 2.06, 0.2, C.yellow, { foot: false });
    k.part(0.36, 2.06, 0.42, () => {
      k.pipe([[0, 0, 0], [0, -0.5, 0]], 0.02, C.black, { n: 4, ink: false });
      k.ring(0.11, 0.035, 0, -0.62, 0, C.steel, { axis: 'z', m: 9, arc: 0.72, from: 0.5 });
    }, (p, t) => void (p.rz = sin(t * 1.5) * 0.2));
  },
  sort(k) {
    k.box(1.9, 0.5, 0.62, 0, 0.12, 0.46, C.navy, { low: 0.6 });
    for (const x of [-0.8, 0.8]) for (const z of [0.24, 0.68]) k.box(0.12, 0.2, 0.12, x, 0, z, C.dark, { ink: false });
    k.box(1.96, 0.1, 0.7, 0, 0.6, 0.46, C.black, { foot: false, r: 0.04 });
    for (const z of [0.09, 0.83]) k.box(1.96, 0.16, 0.06, 0, 0.6, z, C.yellow, { foot: false });
    [[(p) => b.fish(k, 0, 0, 0, 0, C.blue)], [(p) => b.boot(k, 0, 0, 0, 0.5, C.yellow)], [(p) => b.fish(k, 0, 0, 0, 0.3, C.pink)], [(p) => b.boot(k, 0, 0, 0, -0.4, C.red)]].forEach(([draw], i) =>
      k.part(0, 0.71, 0.46, draw, (p, t) => {
        const u = ((t * 0.16 + i / 4) % 1) * 1.8 - 0.9;
        p.x = p.bx + u * cos(p.turn);
        p.z = p.bz - u * sin(p.turn);
        p.sx = p.sy = p.sz = min(1, (0.9 - abs(u)) * 7);
      }));
    b.sign(k, 'fish', 0.4, -0.5, 1.2, 0.1, C.blue);
    b.sign(k, 'boots', 0.4, 0.5, 1.2, 0.1, C.orange);
    for (const x of [-0.5, 0.5]) k.box(0.52, 0.52, 0.07, x, 1.14, 0.04, C.ivory, { foot: false });
    k.disc(0, 0.9, 1.6, '#ffe9b8', 0.26);
  },
  noodles(k) {
    k.box(1.8, 0.58, 0.92, 0, 0, 0.48, C.steel, { low: 0.6 });
    k.box(1.86, 0.1, 0.98, 0, 0.54, 0.48, C.dark, { foot: false });
    for (const x of [-0.5, 0, 0.5]) k.roll('z', 0.075, 0.07, x, 0.3, 0.96, C.red, { n: 9 });
    k.ring(0.5, 0.045, -0.22, 0.68, 0.48, C.orange, { m: 16, e: 1, ink: false });
    k.lathe([[0.44, 0], [0.6, 0.1], [0.66, 0.42], [0.62, 0.74], [0.68, 0.8], [0.6, 0.82], [0.56, 0.7], [0, 0.66]], -0.22, 0.68, 0.48, C.red, { n: 18, foot: false });
    k.lathe([[0.665, 0], [0.68, 0.05], [0.68, 0.11], [0.655, 0.16]], -0.22, 1.0, 0.48, C.ivory, { n: 18, foot: false, ink: false });
    for (const s of [-1, 1]) k.ring(0.13, 0.04, -0.22 + s * 0.72, 1.2, 0.48, C.ivory, { axis: 'z', m: 9 });
    k.part(-0.22, 1.37, 0.48, () => {
      k.lathe([[0.55, 0], [0.3, 0.05], [0, 0.07]], 0, 0, 0, '#ffb347', { n: 14, ink: false, foot: false });
      k.soft(() => { for (const [r, x, z] of [[0.36, 0, 0], [0.2, 0.12, 0.05], [0.16, -0.2, -0.08], [0.13, 0.05, -0.26]]) k.ring(r, 0.05, x, 0.05, z, '#ffe08a', { m: 12 }); });
      k.ball(0.09, 0.06, 0.09, 0.3, 0.06, 0.18, C.green, { n: 7, m: 4, ink: false });
      k.ball(0.11, 0.07, 0.11, -0.1, 0.07, 0.24, C.ivory, { n: 8, m: 4, ink: false });
    }, (p, t) => void ((p.ry = p.turn + t * 0.5), (p.y = p.by + sin(t * 2.2) * 0.012)));
    k.part(-0.22, 1.36, 0.48, () => k.pipe([[0.1, 0, 0], [0.34, 0.62, -0.1]], 0.035, C.wood, { n: 6 }), (p, t) => void (p.ry = p.turn - t * 1.1));
    k.lathe([[0.1, 0], [0.22, 0.14], [0.17, 0.14], [0, 0.06]], 0.66, 0.64, 0.6, C.blue, { n: 11, foot: false });
    k.lathe([[0.1, 0], [0.22, 0.14], [0.17, 0.14], [0, 0.06]], 0.66, 0.76, 0.6, C.ivory, { n: 11, foot: false });
    k.disc(-0.1, 1.0, 2.2, C.orange, 0.5, { flick: 5 });
  },
  wires(k) {
    k.box(1.25, 1.5, 0.34, 0, 0.12, 0.2, C.navy, { r: 0.07 });
    k.box(1.05, 1.28, 0.05, 0, 0.23, 0.36, C.black, { foot: false, ink: false });
    k.box(0.08, 1.3, 0.5, 0.68, 0.22, 0.5, C.ivory, { foot: false });
    b.sign(k, 'bolt', 0.34, -0.72 + 0.72, 1.66, 0.3, C.yellow);
    [[C.red, 0.2], [C.yellow, 0.46], [C.blue, 0.72], [C.green, 0.98]].forEach(([q, y], i) => {
      const to = [0.46, 0.98, 0.2, 0.72][i];
      k.pipe([[-0.46, 0.32 + y, 0.4], [-0.2, 0.32 + y, 0.52 + i * 0.03], [0.14, 0.28 + to, 0.54 + i * 0.03], [0.44, 0.32 + to, 0.4]], 0.05, q, { n: 6, round: 0.18 });
      k.box(0.12, 0.13, 0.08, -0.46, 0.255 + y, 0.4, q, { foot: false });
      b.led(k, 0.46, 0.27 + to, 0.4, q, i * 3, 0.1);
    });
    k.disc(0, 0.8, 1.5, C.yellow, 0.34, { flick: 1 });
  },
  pulse(k) {
    k.box(1.05, 0.42, 0.95, -0.32, 0.22, 0.54, C.ivory, { r: 0.1 });
    k.box(0.95, 0.12, 0.62, -0.32, 0.62, 0.62, C.teal, { r: 0.06, foot: false });
    k.box(0.6, 0.15, 0.3, -0.32, 0.63, 0.2, C.white, { r: 0.07, foot: false });
    for (const s of [-1, 1]) b.grip(k, -0.32 + s * 0.46, 0.3, 0.96, 0.24);
    k.pipe([[0.62, 0, 0.42], [0.62, 1.05, 0.42]], 0.05, C.grey, { n: 6 });
    k.box(0.44, 0.1, 0.4, 0.62, 0, 0.42, C.dark);
    b.screen(k, 0.58, 0.44, 0.6, 1.06, 0.46, KIND.pulse, { frame: C.ivory, ink: '#6dffb4' });
    k.pipe([[0.4, 1.1, 0.5], [0.24, 0.8, 0.66], [-0.05, 0.76, 0.66]], 0.028, C.red, { n: 5, ink: false });
    k.soft(() => (k.box(0.3, 0.09, 0.03, -0.32, 0.36, 1.02, C.red, { foot: false }), k.box(0.09, 0.3, 0.03, -0.32, 0.255, 1.022, C.red, { foot: false })));
  },
  /** The arch stands behind the pad: k is at the wall, the pad at z = 2. */
  scan(k) {
    k.lathe([[0.86, 0], [0.86, 0.05], [0.7, 0.09], [0, 0.09]], 0, 0, 2, C.ivory, { n: 20 });
    k.lathe([[0.62, 0.0], [0.58, 0.03], [0, 0.03]], 0, 0.085, 2, C.aqua, { n: 20, e: 1, ink: false, foot: false });
    const z = 1.12, arch = (r, t, q, o) => k.ring(r, t, 0, 0.9, z, q, { axis: 'z', m: 16, arc: 0.5, ...o });
    arch(1.0, 0.17, C.ivory);
    arch(1.0, 0.06, C.aqua, { e: 1, ink: false });
    k.soft(() => k.ring(1.0, 0.06, 0, 0.9, z + 0.14, C.aqua, { axis: 'z', m: 16, arc: 0.5, e: 1 }));
    for (const s of [-1, 1]) k.box(0.42, 0.95, 0.46, s, 0, z, C.navy, { r: 0.08 }), k.box(0.3, 0.3, 0.06, s, 0.42, z + 0.24, C.red, { foot: false }), b.led(k, s, 0.12, z + 0.236, C.aqua, s + 2, 0.16);
    k.part(0, 0.3, z + 0.06, () => k.light([[-0.95, 0, 0], [0.95, 0, 0], [0.95, 0.16, 0], [-0.95, 0.16, 0]], C.aqua, 0.7, 2), (p, t) => void (p.y = 0.35 + (0.5 + 0.5 * sin(t * 1.4)) * 1.3));
    k.disc(0, 2, 2.0, C.aqua, 0.8, { flick: 3 });
  },
  kelp(k) {
    planter(k, 1.8, 7);
    k.pipe([[0.86, 0.3, 0.9], [1.02, 0.1, 1.05], [0.4, 0.06, 1.14], [-0.3, 0.06, 1.08]], 0.045, C.green, { n: 6, round: 0.14 });
    k.pipe([[-0.3, 0.07, 1.08], [-0.55, 0.12, 1.06]], 0.06, C.yellow, { n: 6 });
  },
  crabs(k) {
    k.box(1.5, 0.62, 0.88, 0, 0, 0.48, C.blue, { r: 0.1, low: 0.62 });
    k.box(1.56, 0.1, 0.94, 0, 0.56, 0.48, C.ivory, { foot: false });
    k.box(1.34, 0.06, 0.72, 0, 0.62, 0.48, C.sand, { foot: false, ink: false });
    for (const [x, z, s] of [[-0.42, 0.34, 1], [0.1, 0.62, 0.85], [0.46, 0.36, 0.95]])
      k.part(x, 0.68, z, () => crab(k, s), (p, t) => {
        const u = sin(t * 1.9 + p.seed) * 0.14;
        p.x = p.bx + u;
        p.y = p.by + abs(sin(t * 8 + p.seed)) * 0.03;
      });
    k.pipe([[0.86, 0, 0.2], [0.8, 1.3, 0.12]], 0.03, C.wood, { n: 5 });
    k.ring(0.22, 0.025, 0.79, 1.5, 0.12, C.steel, { axis: 'z', m: 12 });
    b.sign(k, 'crab', 0.42, -0.3, 1.14, 0.1, C.red);
    k.box(0.54, 0.54, 0.07, -0.3, 1.08, 0.04, C.ivory, { foot: false });
    k.disc(0, 0.9, 1.6, '#ffe9b8', 0.26);
  },
  scrub(k) {
    k.box(1.94, 1.94, 0.1, 0, 0.5, 0.06, C.navy, { foot: false, r: 0.12 });
    k.plate(1.12, 1.12, 0, 0.92, 0.14, C.aqua, { kind: KIND.reef });
    k.ring(0.78, 0.15, 0, 1.48, 0.16, C.yellow, { axis: 'z', m: 20 });
    for (let i = 0; i < 8; i++) b.bolt(k, cos((i / 8) * TAU + 0.39) * 0.78, 1.48 + sin((i / 8) * TAU + 0.39) * 0.78, 0.31, 0.055);
    k.soft(() => { for (const [x, y, r] of [[-0.42, 1.02, 0.17], [-0.24, 0.92, 0.12], [0.44, 1.2, 0.13], [0.36, 1.84, 0.11]]) k.ball(r, r, r * 0.5, x, y, 0.2, C.green, { n: 8, m: 4 }); });
    b.bucket(k, 0.66, 0, 0.66, C.red, 1.2);
    k.box(0.32, 0.16, 0.2, -0.6, 0, 0.64, C.yellow, { r: 0.05 });
    k.halo(1.9, 1.9, 0, 1.5, 0.36, C.aqua, 0.18);
    k.disc(0, 0.9, 1.7, C.aqua, 0.3);
  },
  drill(k) {
    desk(k, 1.25, { body: C.yellow, top: C.dark });
    b.gauge(k, -0.36, 1.12, 0.3, 0.2);
    k.part(0.26, 0.8, 0.44, () => (k.pipe([[0, 0, 0], [0, 0.46, 0]], 0.04, C.steel, { n: 6 }), k.ball(0.1, 0.1, 0.1, 0, 0.42, 0, C.red, { n: 9, m: 5 })), (p, t) => void (p.rx = 0.35 * sin(t * 0.9)));
    k.box(0.4, 1.7, 0.34, 0.88, 0, 0.3, C.black);
    k.part(0.88, 1.1, 0.62, () => auger(k, 0.17, 0.95), (p, t) => void (p.ry = t * 3));
    k.disc(0, 0.8, 1.5, C.orange, 0.36);
  },
  beds(k) {
    bunk(k, C.pink, C.teal);
  },
};

export function planter(k, w = 1.8, seed = 1, { lamp = C.aqua } = {}) {
  k.box(w, 0.36, 0.8, 0, 0, 0.44, C.navy, { low: 0.6 });
  k.box(w + 0.12, 0.26, 0.9, 0, 0.3, 0.45, C.ivory, { r: 0.08, foot: false });
  k.box(w - 0.1, 0.06, 0.68, 0, 0.52, 0.45, '#4a2f3a', { foot: false, ink: false });
  for (const s of [-1, 1]) k.pipe([[s * w * 0.48, 0.5, 0.2], [s * w * 0.48, 1.7, 0.16], [s * w * 0.4, 1.82, 0.2]], 0.06, C.navy, { n: 6, round: 0.16 });
  k.box(w * 0.94, 0.15, 0.24, 0, 1.76, 0.22, C.ivory, { foot: false });
  k.soft(() => k.box(w * 0.7, 0.05, 0.1, 0, 1.72, 0.36, lamp, { e: 1, foot: false }));
  k.halo(w * 1.1, 1, 0, 1.5, 0.4, lamp, 0.34);
  const n = Math.round(w * 2.3);
  for (let i = 0; i < n; i++) {
    const u = (i * 0.618 + seed * 0.29) % 1, x = -w * 0.42 + (w * 0.84 * (i + 0.5)) / n, purple = (i + seed) % 3 === 0;
    b.plant(k, x, 0.55, 0.36 + u * 0.2, { size: 0.95 + u * 0.4, pot: null, count: 6, seed: i + seed, colors: purple ? ['#8a2f8f', '#ff62c0'] : i % 2 ? ['#1f8f4e', '#8cf05a'] : ['#127a63', '#4fe0a0'], rise: 1.25 });
  }
  k.disc(0, 0.8, 2, lamp, 0.5);
}
export function crab(k, s = 1) {
  k.at(0, 0, 0, 0, () => {
    k.ball(0.17, 0.09, 0.13, 0, 0, 0, C.red, { n: 9, m: 5 });
    k.soft(() => {
      for (const q of [-1, 1]) {
        k.ball(0.07, 0.06, 0.06, q * 0.23, 0.05, 0.12, C.red, { n: 6, m: 3 });
        k.ball(0.035, 0.035, 0.035, q * 0.06, 0.17, 0.08, C.white, { n: 5, m: 3 });
        k.ball(0.018, 0.018, 0.018, q * 0.06, 0.185, 0.108, C.black, { n: 4, m: 3 });
      }
    });
  }, s);
}
/** Screw of a drill, axis up, from y = 0 downwards. */
export function auger(k, r, h) {
  k.lathe([[0.02, -h], [r * 0.5, -h * 0.8], [r * 0.5, 0], [0, 0]], 0, 0, 0, C.steel, { n: 9, foot: false });
  const turns = 3.2, steps = 26, points = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, a = u * turns * TAU, q = r * (0.35 + 0.75 * u);
    points.push([cos(a) * q, -h + u * h, sin(a) * q]);
  }
  k.pipe(points, r * 0.26, C.yellow, { n: 5, round: 0 });
}
export function bunk(k, top, low) {
  for (const x of [-0.92, 0.92]) for (const z of [0.1, 0.96]) k.box(0.1, z < 0.5 ? 1.75 : 1.1, 0.1, x, 0, z, C.grey);
  for (const [y, q] of [[0.26, low], [1.02, top]]) {
    k.box(1.86, 0.12, 0.92, 0, y, 0.53, C.navy, { foot: y < 0.5 });
    k.box(1.74, 0.14, 0.82, 0, y + 0.11, 0.53, C.white, { r: 0.06, foot: false });
    k.box(1.16, 0.1, 0.86, 0.3, y + 0.19, 0.55, q, { r: 0.05, foot: false });
    k.box(0.4, 0.14, 0.62, -0.64, y + 0.22, 0.52, C.ivory, { r: 0.07, foot: false });
  }
}

// ---- devices of the rules ----
export const NET = { amber: '#ffb03a', cyan: '#3fd8ff', red: '#ff5a5a' };
/** Status lamps, uStatus in the shader: 0 to 3 cameras, 4 to 13 pod of a room, 14 sub, 15 button, 16 to 25 hatch of a room. */
export const STATUS = { eye: 0, pod: 4, sub: 14, button: 15, hatch: 16 };

export const DEVICES = {
  /** Flat, everybody walks over it. The lid is a part: lift 0..1 is set by the effects. */
  hatch(k, net, room) {
    k.lathe([[0.62, 0], [0.62, 0.03], [0.5, 0.05], [0.5, 0.015], [0, 0.015]], 0, 0, 0, C.grey, { n: 22, low: 1 });
    k.soft(() => k.ring(0.575, 0.03, 0, 0.045, 0, NET[net], { m: 22, kind: KIND.status, extra: STATUS.hatch + room }));
    return k.part(0, 0.03, 0, () => {
      k.lathe([[0.49, 0], [0.49, 0.025], [0.44, 0.05], [0, 0.05]], 0, 0, 0, C.dark, { n: 20, low: 1, foot: false });
      k.soft(() => { for (let i = -2; i <= 2; i++) k.box(0.05, 0.02, 0.8 * Math.sqrt(1 - (i / 3.1) ** 2), i * 0.15, 0.045, 0, C.steel, { foot: false, low: 1, r: 0.005 }); });
      k.box(0.34, 0.05, 0.08, 0, 0.06, 0, NET[net], { foot: false, low: 1 });
    }, (p, t) => {
      const u = p.lift ?? 0;
      p.y = p.by + sin(u * Math.PI) * 0.75;
      p.ry = p.turn + u * 9;
      p.rx = sin(u * Math.PI) * 0.5;
    }, { hatch: room });
  },
  valve(k) {
    k.lathe([[0.36, 0], [0.36, 0.08], [0.2, 0.12], [0, 0.12]], 0, 0, 0, C.navy, { n: 14 });
    k.pipe([[0, 0.05, 0], [0, 0.56, 0]], 0.13, C.orange, { n: 10 });
    k.drum(0.2, 0.09, 0, 0.36, 0, C.ivory, { n: 12, foot: false });
    k.pipe([[0, 0.24, 0], [0.42, 0.24, -0.02], [0.46, 0, -0.02]], 0.09, C.rust, { n: 8, round: 0.16 });
    return b.wheel(k, 0, 0.7, 0, 0.4, C.red, 'y', (p, t) => void (p.ry = p.turn + (p.angle ?? 0)), { valve: true });
  },
  breaker(k) {
    k.box(1.05, 1.32, 0.36, 0, 0, 0, C.navy, { r: 0.07 });
    k.box(0.86, 0.62, 0.05, 0, 0.36, 0.19, C.black, { foot: false, ink: false });
    k.soft(() => { for (let i = 0; i < 5; i++) k.box(0.1, 0.22, 0.12, -0.32 + i * 0.16, 0.5, 0.24, i % 2 ? C.orange : C.red, { foot: false }), b.led(k, -0.32 + i * 0.16, 0.8, 0.222, C.green, i * 2, 0.08); });
    b.sign(k, 'bolt', 0.28, 0, 1.0, 0.185, C.yellow);
    k.box(1.13, 0.1, 0.44, 0, 1.3, 0, C.yellow, { foot: false });
    k.disc(0, 0.6, 1.3, C.yellow, 0.3);
  },
  /** Escape pod, sunk into its well so that nobody can hide behind it. */
  pod(k, room) {
    k.lathe([[0.82, 0], [0.82, 0.07], [0.66, 0.12], [0.6, 0.02], [0, 0.02]], 0, 0, 0, C.yellow, { n: 22 });
    k.lathe([[0.6, 0], [0.62, 0.22], [0.54, 0.46], [0.36, 0.62], [0.32, 0.6], [0, 0.56]], 0, 0.02, 0, C.ivory, { n: 18, foot: false });
    k.soft(() => k.lathe([[0.625, 0], [0.64, 0.03], [0.635, 0.1], [0.61, 0.13]], 0, 0.16, 0, C.orange, { n: 18, foot: false }));
    k.lathe([[0.33, 0], [0.24, 0.08], [0, 0.12]], 0, 0.6, 0, C.aqua, { n: 14, ink: false, foot: false, low: 1, kind: KIND.status, extra: STATUS.pod + room });
    k.ring(0.34, 0.05, 0, 0.63, 0, C.navy, { m: 16 });
    k.soft(() => { for (const a of [0.6, 2.54]) k.box(0.2, 0.14, 0.05, cos(a) * 0.6, 0.12, sin(a) * 0.6 + 0.02, C.aqua, { kind: KIND.status, extra: STATUS.pod + room, foot: false, low: 1 }); });
  },
  /** The red button under its glass. */
  button(k) {
    k.lathe([[0.5, 0], [0.5, 0.1], [0.36, 0.18], [0.32, 0.5], [0.42, 0.56], [0.42, 0.64], [0, 0.64]], 0, 0, 0, C.ivory, { n: 18 });
    k.soft(() => k.lathe([[0.505, 0], [0.515, 0.02], [0.515, 0.08], [0.5, 0.1]], 0, 0.0, 0, C.yellow, { n: 18, foot: false }));
    k.lathe([[0.27, 0], [0.27, 0.1], [0.2, 0.19], [0, 0.22]], 0, 0.62, 0, C.red, { n: 16, foot: false, kind: KIND.lamp, e: 0.55 });
    k.lathe([[0.36, 0], [0.36, 0.18], [0.28, 0.34], [0.12, 0.42], [0, 0.43]], 0, 0.62, 0, '#c9f6ff', { n: 16, soup: k.glass, kind: 1, e: 0.5, ink: false, foot: false, low: 1 });
    k.disc(0, 0, 1.6, C.red, 0.5, { flick: 3 });
  },
  /** Round table with the hologram of the reef. `tall` false = bridge of the trench, a chart lies on it. */
  table(k, r, globe) {
    const q = r - 0.08;
    k.lathe([[q * 0.62, 0], [q * 0.68, 0.08], [q * 0.6, 0.4], [q * 0.92, 0.5], [q, 0.56], [q, 0.7], [q - 0.05, 0.76], [q * 0.62, 0.76], [q * 0.56, 0.66], [0, 0.66]], 0, 0, 0, C.ivory, { n: 28, low: 0.6 });
    k.soft(() => {
      k.lathe([[q * 0.63, 0], [q * 0.69, 0.02], [q * 0.66, 0.2], [q * 0.6, 0.24]], 0, 0.02, 0, C.navy, { n: 24, foot: false });
      k.lathe([[q * 0.55, 0], [q * 0.5, 0.02], [0, 0.02]], 0, 0.665, 0, C.aqua, { n: 24, e: 0.8, foot: false });
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.26; k.at(cos(a) * (q + 0.01), 0.55, sin(a) * (q + 0.01), Math.PI / 2 - a, () => k.box(0.34, 0.17, 0.05, 0, 0, 0, i % 3 ? C.navy : C.orange, { foot: false })); }
    });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.78; k.at(cos(a) * q * 0.95, 0, sin(a) * q * 0.95, Math.PI / 2 - a, () => b.grip(k, 0, 0.42, 0, 0.26)); }
    if (globe) {
      const light = (draw, o) => draw({ soup: k.glow, ink: false, foot: false, low: 1, ...o });
      k.part(0, 1.5, 0, () => {
        light((o) => k.lathe([...Array(9)].map((_, i) => [max(0, cos(-Math.PI / 2 + (i / 8) * Math.PI)) * 0.56, sin(-Math.PI / 2 + (i / 8) * Math.PI) * 0.56]), 0, 0, 0, '#2fd8ff', { ...o, n: 14, smooth: 180, e: 0.2, kind: 4 }));
        for (let i = 0; i < 4; i++) k.turn(0, 0, 0, [0, (i / 4) * Math.PI, 0], () => light((o) => k.ring(0.57, 0.014, 0, 0, 0, '#8ff4ff', { ...o, axis: 'z', m: 18, e: 0.5, kind: 4 })));
        for (const y of [-0.3, 0, 0.3]) light((o) => k.ring(Math.sqrt(0.325 - y * y), 0.014, 0, y, 0, '#8ff4ff', { ...o, m: 18, e: 0.5, kind: 4 }));
        for (const [a, y, s] of [[0.3, 0.12, 0.3], [2.2, 0.2, 0.24], [3.9, -0.12, 0.34], [5.2, -0.24, 0.2]]) light((o) => k.ball(s * 0.6, s * 0.45, s * 0.3, cos(a) * 0.47, y - s * 0.3, sin(a) * 0.47, '#b8ffe9', { ...o, n: 7, m: 4, e: 0.34, kind: 4 }));
      }, (p, t) => void ((p.ry = t * 0.45), (p.y = p.by + sin(t * 1.1) * 0.05)));
      k.part(0, 1.5, 0, () => k.turn(0, 0, 0, [0.35, 0, 0.2], () => (light((o) => k.ring(0.82, 0.012, 0, 0, 0, '#c8fbff', { ...o, m: 22, e: 0.6, kind: 4 })), light((o) => k.ball(0.06, 0.06, 0.06, 0.82, -0.06, 0, '#ffffff', { ...o, n: 6, m: 4, e: 0.9, kind: 4 })))), (p, t) => void (p.ry = -t * 0.8));
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, c = cos(a) * 0.55, s = sin(a) * 0.55; k.light([[-c, 0.72, -s], [c, 0.72, s], [c * 1.15, 1.5, s * 1.15], [-c * 1.15, 1.5, -s * 1.15]], '#2fd8ff', 0.22, 1); }
      k.disc(0, 0, 3.6, C.aqua, 0.55, { flick: 3 });
    } else {
      k.part(0, 0.78, 0, () => (k.lathe([[0.5, 0], [0.5, 0.01], [0, 0.01]], 0, 0, 0, C.aqua, { n: 18, e: 0.5, ink: false, foot: false }), k.light([[-0.02, 0.05, 0], [0.5, 0.05, -0.2], [0.5, 0.05, 0.2], [-0.02, 0.05, 0.02]], '#d8fff4', 0.8, 0)), (p, t) => void (p.ry = -t * 1.4));
      k.halo(1.8, 1.4, 0, 0.9, 0, C.aqua, 0.3);
      k.disc(0, 0, 3.2, C.aqua, 0.5);
    }
  },
  cameras(k) {
    desk(k, 1.7);
    b.screen(k, 1.1, 0.72, 0, 0.92, 0.32, KIND.cameras, { ink: '#8fe9ff' });
    k.pipe([[0.55, 0.78, 0.6], [0.58, 0.98, 0.58]], 0.03, C.black, { n: 5, ink: false });
    k.ball(0.07, 0.07, 0.07, 0.58, 0.96, 0.58, C.red, { n: 8, m: 4 });
    b.sign(k, 'eye', 0.32, 0, 1.82, 0.16, C.dark);
  },
  doorlog(k) {
    desk(k, 1.5);
    b.screen(k, 0.95, 0.7, 0, 0.92, 0.32, KIND.bars, { ink: C.blue, extra: 4 });
    b.sign(k, 'boots', 0.32, 0, 1.8, 0.16, C.dark);
  },
  /** Camera on an arm. id 0..3 */
  eye(k, id) {
    k.box(0.24, 0.3, 0.12, 0, 1.75, 0.06, C.navy, { foot: false });
    k.pipe([[0, 1.9, 0.1], [0, 2.02, 0.4]], 0.05, C.grey, { n: 6 });
    k.part(0, 2.02, 0.46, () => {
      k.box(0.34, 0.3, 0.5, 0, -0.1, 0.1, C.ivory, { r: 0.07, foot: false });
      k.roll('z', 0.13, 0.12, 0, 0.05, 0.38, C.black, { n: 11 });
      k.soft(() => (k.roll('z', 0.075, 0.04, 0, 0.05, 0.45, C.aqua, { n: 9, e: 0.7 }), k.box(0.12, 0.09, 0.12, 0, 0.2, 0.02, '#ff2f3f', { kind: KIND.status, extra: STATUS.eye + id, foot: false, low: 1 })));
    }, (p, t) => void ((p.ry = p.turn + sin(t * 0.6 + id * 2) * 0.55), (p.rx = 0.55)));
  },
  vitals(k) {
    k.box(1.25, 0.66, 0.5, 0, 0, 0, C.ivory, { r: 0.08 });
    k.turn(0, 0.68, 0, [-0.72, 0, 0], () => (k.box(1.34, 0.62, 0.1, 0, -0.26, -0.04, C.navy, { foot: false }), k.plate(1.16, 0.46, 0, -0.18, 0.018, '#6dffb4', { kind: KIND.pulse })));
    k.soft(() => (k.box(0.26, 0.08, 0.03, 0, 0.28, 0.26, C.red, { foot: false }), k.box(0.08, 0.26, 0.03, 0, 0.19, 0.262, C.red, { foot: false })));
    k.disc(0, 0.2, 1.8, '#6dffb4', 0.45);
  },
  // Both ends of a buddy job. Cyan is the colour of "needs two".
  crank(k) {
    pillar(k);
    return k.part(0, 0.98, 0.2, () => {
      k.ring(0.32, 0.06, 0, 0, 0, C.yellow, { axis: 'z', m: 14 });
      k.pipe([[-0.32, 0, 0], [0.32, 0, 0]], 0.04, C.yellow, { n: 5, ink: false });
      k.roll('z', 0.055, 0.28, 0.32, 0, 0.14, C.red, { n: 8 });
      k.roll('z', 0.09, 0.12, 0, 0, 0, C.navy, { n: 9 });
    }, (p, t) => void (p.rz = p.angle ?? 0), { duo: true });
  },
  keys(k) {
    pillar(k);
    k.box(0.52, 0.12, 0.42, 0, 0.88, 0.02, C.ivory, { foot: false });
    k.lathe([[0.13, 0], [0.13, 0.04], [0, 0.04]], 0, 1.0, 0.04, C.dark, { n: 12, foot: false });
    return k.part(0, 1.03, 0.04, () => (k.pipe([[0, 0, 0], [0, 0.18, 0]], 0.03, C.yellow, { n: 5 }), k.ring(0.1, 0.035, 0, 0.3, 0, C.yellow, { axis: 'z', m: 10 })), (p, t) => void (p.ry = p.angle ?? 0), { duo: true });
  },
  claw(k) {
    pillar(k);
    b.screen(k, 0.5, 0.36, 0, 0.98, 0.06, KIND.radar, { ink: C.aqua, power: 0.2 });
    return null;
  },
  crate(k) {
    b.crate(k, 0.86, 0.72, 0.72, 0.6, 0, 0, C.orange, 0, C.aqua);
    return null;
  },
  /** Mouth of a current tube. It takes you away at a, lets you out at b. */
  tube(k, out) {
    k.lathe([[0.85, 0], [0.85, 0.16], [0.7, 0.22], [0.62, 0.04], [0, 0.04]], 0, 0, 0, out ? C.ivory : C.yellow, { n: 22 });
    k.soft(() => k.lathe([[0.6, 0], [0, 0.01]], 0, 0.05, 0, out ? '#2b6fa8' : C.aqua, { n: 20, kind: KIND.bubbles, foot: false, low: 1 }));
    k.jar(0.72, 1.5, 0, 0.18, 0, '#9fe8ff', 0.36);
    k.ring(0.74, 0.07, 0, 1.7, 0, C.navy, { m: 18 });
    if (!out) {
      k.part(0, 0.3, 0, () => { for (let i = 0; i < 3; i++) k.at(0, 0, 0, (i / 3) * TAU, () => k.light([[0.2, 0, -0.1], [0.62, 0, 0.12], [0.62, 1.3, 0.12], [0.2, 1.3, -0.1]], C.aqua, 0.4, 1)); }, (p, t) => void (p.ry = -t * 5));
      k.disc(0, 0, 2.2, C.aqua, 0.7);
    }
  },
};
function pillar(k) {
  k.lathe([[0.36, 0], [0.36, 0.08], [0.22, 0.14], [0.2, 0.7], [0.28, 0.8], [0.28, 0.9], [0, 0.9]], 0, 0, 0, C.navy, { n: 14 });
  k.soft(() => k.lathe([[0.215, 0], [0.225, 0.02], [0.225, 0.1], [0.21, 0.12]], 0, 0.42, 0, C.aqua, { n: 14, e: 1, foot: false }));
  k.disc(0, 0.2, 1.2, C.aqua, 0.34);
}
export { spin, TAU };
