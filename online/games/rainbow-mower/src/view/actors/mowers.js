// The six mowers. The saw deck in front always carries the colour of the player and stretches with the saw (bones bar, capL, capR).
// Origin: the driver's place, looking along +z. The blades turn 1.35 m in front of it (SAW.ahead).
import { ball, dome, lens, cyl, bar, box, brick, lathe, ring, cone, horn, slab, bone, group, light, dark } from './kit.js';

const TYRE = '#2c2f45', METAL = '#7d8ba3', STEEL = '#c9d5e6', WHITE = '#ffffff', SUN = '#ffd23f', RED = '#ff4a4a', WOOD = '#b9743a', INKY = '#1d1540';

/** Wheel around the x axis on its own bone. Bricks on the hub show that it turns. */
function wheel(to, name, at, r, width, { rim = SUN, seg = 11, spokes = 2, tyre = TYRE } = {}) {
  const w = bone(to, name, at);
  cyl(w, tyre, [0, 0, 0], [r, r, width], { seg, turn: [0, 0, Math.PI / 2] });
  for (const k of [-1, 1]) {
    lens(w, rim, [width * 0.5 * k, 0, 0], [r * 0.62, r * 0.62, 0.05], { turn: [0, (Math.PI / 2) * k, 0], seg: 8 });
    for (let i = 0; i < spokes; i++) brick(w, INKY, [(width * 0.5 + 0.035) * k, 0, 0], [0.02, r * 0.95, r * 0.16], { turn: [(i * Math.PI) / spokes + 0.4, 0, 0] });
  }
  return w;
}
/** The stretching deck. draw(bar group, cap group, side) fills it. */
function front(to, y, z, drawBar, drawCap) {
  const f = bone(to, 'front', [0, y, z]), b = bone(f, 'bar');
  drawBar(b);
  for (const [name, k] of [['capL', -1], ['capR', 1]]) drawCap(bone(f, name, [k, 0, 0]), k);
  return f;
}
const lamp = (to, x, y, z, r = 0.075) => (lens(to, INKY, [x, y, z - 0.005], r * 1.3, { seg: 8 }), lens(to, '#fffbe0', [x, y, z + 0.012], r, { seg: 8 }));
/** Push handle for the walkers. */
function handle(to, c, to2 = [0.24, 0.08, -0.04], f) {
  bar(to, METAL, [-0.4, 0.84, 0.4], [0.4, 0.84, 0.4], 0.042, { ink: 0.022 });
  for (const k of [-1, 1]) {
    bar(to, c.tip, [0.2 * k, 0.84, 0.4], [0.43 * k, 0.84, 0.4], 0.066, { seg: 6, ink: 0.022 });
    bar(to, METAL, [0.2 * k, 0.84, 0.4], [to2[0] * k, f.position.y + to2[1], f.position.z + to2[2]], 0.04, { ink: 0.022 });
  }
}

/**
 * pose: 'run' legs run on the ground, 'stand', 'surf' or 'sit' ride. seat: where the gardener's feet (or hips) belong.
 * pack: place of the hay, null: on the back of the gardener. wheels: [bone, radius]. inset: the deck is this much narrower than the saw.
 * smoke: exhaust pipe for puffs and flames.
 */
export const RIDES = {
  faithful: {
    pose: 'run', seat: [0, 0, -0.12], pack: null, inset: 0.3, wheels: [['wheelL', 0.2], ['wheelR', 0.2]], smoke: [0.2, 0.85, 0.95], blade: 0.5,
    build(to, c) {
      const f = front(to, 0.46, 1.1,
        (b) => {
          cyl(b, c.tip, [0, 0, 0], [0.27, 0.27, 1], { seg: 10, open: true, turn: [0, 0, Math.PI / 2], scale: [0.62, 1, 1] });
          brick(b, WHITE, [0, 0.158, 0], [0.94, 0.03, 0.15]);
          brick(b, c.root, [0, -0.06, 0.02], [1, 0.12, 0.5]);
        },
        (cap, k) => {
          ball(cap, c.tip, [0, 0, 0], [0.23, 0.17, 0.27], { q: 0 });
          lamp(cap, 0.02 * k, 0.06, 0.255);
          wheel(cap, k < 0 ? 'wheelL' : 'wheelR', [0.24 * k, -0.26, -0.2], 0.2, 0.13);
        });
      handle(to, c, undefined, f);
      cyl(f, '#3a3f5c', [0, 0.23, -0.06], [0.2, 0.23, 0.22], { seg: 9 });
      dome(f, SUN, [0, 0.34, -0.06], [0.19, 0.12, 0.19], { seg: 9, ink: 0.025 });
      bar(f, RED, [0.06, 0.42, -0.06], [0.06, 0.48, -0.06], 0.05, { seg: 6, ink: 0.018 });
      bar(f, METAL, [0.18, 0.2, -0.12], [0.3, 0.36, -0.2], 0.045, { seg: 6, ink: 0.018 });
    },
  },

  scooter: {
    pose: 'stand', seat: [0, 0.2, -0.2], pack: null, inset: 0.1, wheels: [['wheelL', 0.25], ['wheelR', 0.29]], smoke: [0, 0.42, -1.05], blade: 0.46, flames: [[-0.19, 0.4, -0.98], [0.19, 0.4, -0.98]],
    build(to, c) {
      const f = front(to, 0.42, 1.08,
        (b) => {
          box(b, c.tip, [0, 0, 0], [1, 0.13, 0.36], { cut: 0.05 });
          brick(b, SUN, [0, 0.07, 0.09], [0.96, 0.02, 0.07]);
        },
        (cap, k) => {
          cone(cap, SUN, [0.1 * k, 0, 0], 0.17, 0.42, { seg: 5, turn: [0, 0, (-Math.PI / 2) * k], scale: [0.6, 1, 1] });
          slab(cap, c.tip, [-0.02 * k, 0.15, -0.1], [[-0.16, -0.12], [0.16, -0.12], [-0.02, 0.2], [-0.2, 0.2]], 0.06, { turn: [0, Math.PI / 2, 0], ink: 0.024 });
        });
      box(to, c.tip, [0, 0.27, -0.12], [0.5, 0.13, 1.2], { cut: 0.05 });
      brick(to, INKY, [0, 0.34, -0.2], [0.36, 0.02, 0.8]);
      wheel(to, 'wheelL', [0, 0.25, 0.72], 0.25, 0.13, { rim: WHITE });
      wheel(to, 'wheelR', [0, 0.29, -0.82], 0.29, 0.17, { rim: WHITE });
      // Steering column, bars, mirrors
      bar(to, STEEL, [0, 0.42, 0.66], [0, 1.06, 0.34], 0.06, { seg: 6 });
      bar(to, INKY, [-0.44, 1.05, 0.29], [0.44, 1.05, 0.29], 0.045, { ink: 0.022 });
      for (const k of [-1, 1]) {
        bar(to, c.tip, [0.27 * k, 1.05, 0.29], [0.46 * k, 1.05, 0.29], 0.066, { seg: 6, ink: 0.022 });
        bar(to, STEEL, [0.34 * k, 1.07, 0.3], [0.42 * k, 1.28, 0.32], 0.02, { seg: 4, ink: 0.014 });
        lens(to, STEEL, [0.44 * k, 1.33, 0.33], [0.1, 0.08, 0.04], { ink: 0.022, turn: [0, Math.PI, 0], seg: 8 });
        // Twin exhausts
        bar(to, STEEL, [0.19 * k, 0.4, -0.5], [0.19 * k, 0.42, -0.98], [0.075, 0.115], { seg: 8 });
        lens(to, '#ff8a1f', [0.19 * k, 0.42, -0.985], 0.085, { turn: [0, Math.PI, 0], seg: 8 });
      }
      slab(to, WHITE, [0, 0.74, 0.62], [[-0.2, 0.22], [0.2, 0.22], [0.23, 0], [0, -0.32], [-0.23, 0]], 0.08, { turn: [-0.45, 0, 0] });
      slab(to, SUN, [0, 0.75, 0.675], [[-0.02, 0.15], [0.09, 0.15], [0.03, 0.03], [0.1, 0.03], [-0.05, -0.18], [-0.01, -0.03], [-0.09, -0.03]], 0.03, { turn: [-0.45, 0, 0], ink: 0 });
      slab(to, c.tip, [0, 0.58, -0.88], [[-0.3, -0.16], [0.26, -0.16], [0.1, 0.05], [-0.4, 0.34]], 0.1, { turn: [0, -Math.PI / 2, 0] });
    },
  },

  tractor: {
    pose: 'sit', seat: [0, 0.24, -0.26], pack: [0, 0.92, -0.98], inset: 0.36, wheels: [['wheelL', 0.54], ['wheelR', 0.54], ['wheelF', 0.28], ['wheelG', 0.28]], smoke: [-0.25, 1.72, 0.55], blade: 0.44,
    build(to, c) {
      front(to, 0.4, 1.12,
        (b) => {
          box(b, c.tip, [0, 0.02, 0], [1, 0.3, 0.46], { cut: 0.07 });
          for (let i = -2; i <= 2; i++) brick(b, i % 2 ? SUN : INKY, [i * 0.19, 0.03, 0.225], [0.19, 0.12, 0.03]);
        },
        (cap, k) => {
          box(cap, SUN, [0.02 * k, 0.03, 0], [0.24, 0.4, 0.56], { cut: 0.08 });
          lens(cap, '#ff8a1f', [0.02 * k, 0.23, 0.05], [0.1, 0.1, 0.12], { turn: [-Math.PI / 2, 0, 0], ink: 0.02, seg: 8 });
          lamp(cap, 0.02 * k, 0.06, 0.29, 0.085);
        });
      box(to, '#3a3f5c', [0, 0.46, 0.12], [0.5, 0.24, 1.6], { cut: 0.05 });
      box(to, c.tip, [0, 0.79, 0.52], [0.64, 0.44, 0.86], { cut: 0.12 });
      brick(to, WHITE, [0, 1.012, 0.52], [0.16, 0.02, 0.66]);
      box(to, INKY, [0, 0.76, 0.94], [0.46, 0.3, 0.06], { cut: 0.02, ink: 0 });
      for (const y of [0.68, 0.76, 0.84]) brick(to, STEEL, [0, y, 0.975], [0.4, 0.025, 0.02]);
      for (const k of [-1, 1]) lamp(to, 0.23 * k, 0.94, 0.94, 0.085);
      // Exhaust
      bar(to, STEEL, [-0.25, 0.95, 0.55], [-0.25, 1.6, 0.55], [0.055, 0.07], { seg: 7 });
      cyl(to, '#3a3f5c', [-0.25, 1.62, 0.55], [0.1, 0.085, 0.12], { seg: 7, ink: 0.022 });
      // Big wheels, mudguards, small wheels
      for (const [k, a, b] of [[-1, 'wheelL', 'wheelF'], [1, 'wheelR', 'wheelG']]) {
        const w = wheel(to, a, [0.62 * k, 0.54, -0.36], 0.54, 0.3, { seg: 14, spokes: 3 });
        for (let i = 0; i < 7; i++) brick(w, TYRE, [0, Math.cos(i * 0.8976) * 0.55, Math.sin(i * 0.8976) * 0.55], [0.31, 0.09, 0.12], { turn: [i * 0.8976, 0, 0] });
        wheel(to, b, [0.44 * k, 0.28, 0.78], 0.28, 0.16, { seg: 9 });
        ring(to, c.tip, [0.6 * k, 0.56, -0.36], [0.63, 0.07], { seg: 7, sides: 4, arc: Math.PI * 0.8, turn: [-Math.PI / 2, 0.32, Math.PI / 2], scale: [1, 2.2, 1] });
      }
      ring(to, INKY, [0, 1.09, 0.17], [0.2, 0.034], { seg: 10, turn: [-0.75, 0, 0], ink: 0.02 });
      bar(to, METAL, [0, 0.95, 0.3], [0, 1.08, 0.19], 0.035, { ink: 0.018 });
      // Seat and hay deck
      box(to, '#5a3420', [0, 0.62, -0.42], [0.46, 0.14, 0.4], { cut: 0.05 });
      box(to, WOOD, [0, 0.84, -0.98], [1.04, 0.12, 0.76], { cut: 0.04 });
      for (const k of [-1, 1]) box(to, c.tip, [0.5 * k, 0.95, -0.98], [0.07, 0.18, 0.8], { cut: 0.02, ink: 0.026 });
    },
  },

  hover: {
    pose: 'surf', seat: [0, 0.4, -0.05], pack: [0, 0.62, -0.62], inset: 0.26, wheels: [], smoke: null, blade: 0.5, float: 0.12,
    build(to, c) {
      const f = front(to, 0.44, 1.12,
        (b) => {
          cyl(b, c.tip, [0, 0, 0], [0.2, 0.2, 1], { seg: 8, open: true, turn: [0, 0, Math.PI / 2], scale: [0.75, 1, 1] });
          brick(b, '#d8ffa0', [0, 0.14, 0.03], [0.98, 0.03, 0.08]);
        },
        (cap, k) => {
          // A lotus bud on each end
          ball(cap, SUN, [0.06 * k, 0.02, 0], 0.14, { q: -1, ink: 0 });
          for (let i = 0; i < 5; i++) cone(cap, i % 2 ? c.light : c.tip, [0.1 * k, Math.cos(i * 1.257) * 0.13, Math.sin(i * 1.257) * 0.13], 0.13, 0.36, { seg: 4, turn: [i * 1.257, 0, (-Math.PI / 2 + 0.35) * k], ink: 0.022 });
        });
      const pad = '#46c25a';
      lathe(to, pad, [0, 0.26, -0.12], [[0, 0], [0.86, 0.02], [1.04, 0.14], [0.98, 0.2], [0.84, 0.1], [0, 0.07]], { seg: 15, from: Math.PI + 0.24, arc: Math.PI * 2 - 0.48 });
      for (let i = 0; i < 6; i++) brick(to, '#9df07a', [Math.sin(i * 0.9 - 2.25) * 0.42, 0.348, -0.12 + Math.cos(i * 0.9 - 2.25) * 0.42], [0.045, 0.02, 0.78], { turn: [0, i * 0.9 - 2.25, 0] });
      ring(to, c.tip, [0, 0.2, -0.12], [0.76, 0.12], { seg: 13, sides: 5 });
      lathe(to, '#7be3ff', [0, 0.08, -0.12], [[0.34, 0], [0.62, 0.1]], { seg: 10, ink: 0 });
      for (const k of [-1, 1]) bar(to, '#2fa046', [0.3 * k, 0.32, 0.68], [0.34 * k, 0.45, 1.06], 0.055, { ink: 0.022 });
      // Big lotus behind the driver, the hay lies in it
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        cone(to, i % 2 ? c.light : c.tip, [Math.sin(a) * 0.52, 0.54, -0.62 + Math.cos(a) * 0.44], 0.25, 0.62, { seg: 4, turn: [Math.cos(a) * 0.72, 0, -Math.sin(a) * 0.72] });
      }
      cyl(to, SUN, [0, 0.52, -0.62], [0.46, 0.3, 0.2], { seg: 10 });
      void f;
    },
  },

  slinger: {
    pose: 'run', seat: [0, 0, -0.12], pack: null, inset: 0.3, wheels: [['wheelL', 0.18], ['wheelR', 0.18]], smoke: null, blade: 0.48,
    build(to, c) {
      const wood = '#c98243', f = front(to, 0.42, 1.1,
        (b) => {
          cyl(b, c.tip, [0, 0, 0], [0.19, 0.19, 1], { seg: 8, open: true, turn: [0, 0, Math.PI / 2] });
          for (const x of [-0.3, 0, 0.3]) cyl(b, WHITE, [x, 0, 0], [0.2, 0.2, 0.07], { seg: 8, open: true, turn: [0, 0, Math.PI / 2], ink: 0 });
        },
        (cap, k) => {
          ball(cap, SUN, [0.02 * k, 0, 0], [0.16, 0.22, 0.22], { q: 0 });
          wheel(cap, k < 0 ? 'wheelL' : 'wheelR', [0.22 * k, -0.24, -0.1], 0.18, 0.11);
        });
      handle(to, c, [0.22, 0.06, -0.06], f);
      // The slingshot
      bar(f, wood, [0, 0.05, -0.04], [0, 0.5, -0.12], [0.12, 0.1], { seg: 7 });
      for (const k of [-1, 1]) {
        horn(f, wood, [[0, 0.44, -0.11], [0.3 * k, 0.58, -0.12], [0.42 * k, 0.86, -0.14], [0.45 * k, 1.12, -0.16]], 0.105, { end: 0.075, sides: 6 });
        ball(f, c.tip, [0.45 * k, 1.12, -0.16], [0.13, 0.16, 0.13], { q: 0 });
        cyl(f, WHITE, [0.44 * k, 0.94, -0.15], [0.1, 0.1, 0.09], { seg: 7, ink: 0 });
      }
      const band = bone(f, 'band', [0, 0.94, -0.16]);
      for (const k of [-1, 1]) bar(band, RED, [0.42 * k, 0.02, 0], [0.09 * k, -0.05, -0.34], 0.04, { ink: 0.02 });
      box(band, '#5a3420', [0, -0.05, -0.36], [0.24, 0.17, 0.07], { cut: 0.03, ink: 0.024 });
    },
  },

  goat: {
    pose: 'sit', seat: [0, 0.2, -0.5], pack: [0, 0.86, -1.08], inset: 0.2, wheels: [['wheelL', 0.44], ['wheelR', 0.44]], smoke: null, blade: 0.42,
    build(to, c) {
      const fur = '#fbf6ea', hoof = '#4a3a34';
      const f = front(to, 0.36, 1.16,
        (b) => {
          box(b, c.tip, [0, 0, 0], [1, 0.24, 0.24], { cut: 0.05 });
          for (const x of [-0.34, 0, 0.34]) brick(b, '#ffe6a0', [x, 0, 0], [0.07, 0.27, 0.27]);
        },
        (cap, k) => {
          cyl(cap, WOOD, [0.03 * k, -0.02, 0], [0.27, 0.27, 0.13], { seg: 10, turn: [0, 0, Math.PI / 2] });
          lens(cap, SUN, [0.1 * k, -0.02, 0], [0.12, 0.12, 0.05], { turn: [0, (Math.PI / 2) * k, 0], seg: 7 });
        });
      // Cart
      box(to, WOOD, [0, 0.55, -0.62], [0.84, 0.2, 1.1], { cut: 0.05 });
      for (const k of [-1, 1]) {
        box(to, c.tip, [0.42 * k, 0.75, -0.62], [0.08, 0.26, 1.12], { cut: 0.03 });
        const w = wheel(to, k < 0 ? 'wheelL' : 'wheelR', [0.56 * k, 0.44, -0.62], 0.44, 0.12, { rim: '#ffe6a0', tyre: '#8a5527', seg: 12, spokes: 3 });
        void w;
        bar(to, WOOD, [0.33 * k, 0.5, -0.1], [0.3 * k, 0.52, 1.1], 0.045, { ink: 0.022 });
      }
      box(to, c.tip, [0, 0.78, -0.08], [0.84, 0.28, 0.08], { cut: 0.03 });
      // Goat
      ball(to, fur, [0, 0.64, 0.5], [0.27, 0.28, 0.42]);
      ball(to, c.tip, [0, 0.68, 0.45], [0.285, 0.27, 0.23], { q: 0, ink: 0.02 });
      cone(to, fur, [0, 0.86, 0.08], 0.09, 0.24, { seg: 5, turn: [-0.7, 0, 0], ink: 0.022 });
      for (const [name, s] of [['hoofA', 1], ['hoofB', -1]]) {
        const g = bone(to, name, [0, 0.5, 0.5]);
        for (const k of [-1, 1]) {
          cyl(g, fur, [0.15 * k, -0.2, 0.24 * k * s], [0.075, 0.06, 0.4], { seg: 6, open: true, ink: 0.022 });
          cyl(g, hoof, [0.15 * k, -0.44, 0.24 * k * s], [0.065, 0.08, 0.1], { seg: 6, ink: 0.018 });
        }
      }
      const h = bone(to, 'goat', [0, 0.82, 0.84]);
      ball(h, fur, [0, 0.04, -0.04], [0.15, 0.2, 0.16], { q: 0, ink: 0 });
      ball(h, fur, [0, 0.18, 0.1], [0.2, 0.2, 0.25]);
      ball(h, '#ffd6c4', [0, 0.11, 0.31], [0.13, 0.11, 0.11], { q: 0 });
      cone(h, fur, [0, -0.06, 0.28], 0.07, 0.24, { seg: 5, turn: [Math.PI + 0.2, 0, 0], ink: 0.02 });
      for (const k of [-1, 1]) {
        horn(h, '#8a7a5c', [[0.09 * k, 0.32, 0.06], [0.16 * k, 0.52, 0], [0.24 * k, 0.56, -0.18], [0.27 * k, 0.42, -0.32]], 0.075, { sides: 5, seg: 5 });
        ball(h, fur, [0.25 * k, 0.2, 0.02], [0.13, 0.05, 0.075], { q: -1, ink: 0.022, turn: [0, 0, -0.35 * k] });
        lens(h, WHITE, [0.115 * k, 0.24, 0.29], [0.07, 0.075, 0.03], { turn: [-0.2, 0.5 * k, 0], ink: 0.012, seg: 8 });
        lens(h, INKY, [0.12 * k, 0.24, 0.31], [0.045, 0.03, 0.03], { turn: [-0.2, 0.5 * k, 0], seg: 6 });
        lens(h, '#c97a6a', [0.045 * k, 0.13, 0.415], 0.02, { seg: 4 });
      }
      // The oldest trick in the world: a carrot on a stick
      bar(to, WOOD, [0.2, 0.95, -0.02], [0.05, 1.62, 1.18], [0.03, 0.02], { seg: 4, ink: 0.016 });
      const s = bone(to, 'carrot', [0.05, 1.62, 1.18]);
      bar(s, WHITE, [0, 0, 0], [0, -0.26, 0], 0.012, { seg: 3, ink: 0 });
      cone(s, '#ff8a1f', [0, -0.44, 0], 0.085, 0.36, { seg: 6, turn: [Math.PI, 0, 0] });
      for (const k of [-1, 0, 1]) cone(s, '#4fcf3a', [0.05 * k, -0.2, 0], 0.04, 0.17, { seg: 4, turn: [0, 0, -0.5 * k], ink: 0.014 });
      void f;
    },
  },
};
export { light, dark, group };
