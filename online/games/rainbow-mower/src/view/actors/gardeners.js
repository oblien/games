// The eight gardeners and their hats, built from soft low-poly shapes. Big heads, tiny legs, one strong silhouette each.
// c: colours of the player { tip, root, light, dark }. Everything the player's colour touches must stay visible from above and behind.
import { put, ball, dome, lens, cyl, bar, pill, box, brick, lathe, ring, cone, horn, slab, bone, group, starPoints, mix, light, dark } from './kit.js';

const INKY = '#1d1540', WHITE = '#ffffff', STRAW = '#ffd36b', WOOD = '#b9743a', STEEL = '#c9d5e6';

/**
 * Legs, trunk, arms and the bones everybody shares.
 * style: { skin, legs, shoes, sleeve, glove, arm: thickness, wide: shoulder half width, shoe: [x, y, z], y: height of the head }
 */
function base(to, c, s) {
  const body = bone(to, 'body'), wide = s.wide ?? 0.33, shoe = s.shoe ?? [0.135, 0.1, 0.2], b = { body };
  for (const [name, k] of [['legL', -1], ['legR', 1]]) {
    const leg = (b[name] = bone(body, name, [0.17 * k, 0.42, 0]));
    cyl(leg, s.legs, [0, -0.16, 0], [0.115, 0.1, 0.32], { seg: 6, open: true });
    ball(leg, s.shoes, [0, -0.34, 0.055], shoe, { q: 0 });
  }
  for (const [name, k] of [['armL', -1], ['armR', 1]]) {
    const arm = (b[name] = bone(body, name, [wide * k, 1, 0.02])), r = s.arm ?? 0.09;
    bar(arm, s.sleeve, [0, 0, 0], [-0.03 * k, -0.13, 0.24], [r * 1.25, r * 1.1], { seg: 6, caps: 0 });
    bar(arm, s.fore ?? s.sleeve, [-0.03 * k, -0.13, 0.24], [-0.09 * k, -0.17, 0.45], [r * 1.05, r * 0.9], { seg: 6, caps: 0 });
    ball(arm, s.glove, [-0.09 * k, -0.17, 0.49], r * 1.35, { q: 0 });
  }
  b.head = bone(body, 'head', [0, s.y ?? 1.5, 0]);
  return b;
}

/** Eyes that blink, crossed-out eyes for the dizzy moments, a mouth and the tongue for boosts. */
function face(head, { x = 0.17, y = 0.03, z = 0.45, r = 0.12, turn = 0.34, pupil = INKY, white = WHITE, brow = null, mouth = [0, -0.2, 0.44], smile = 0.13, nose = null, cheeks = '#ff9aa8', tilt = -0.35 }) {
  const eyes = bone(head, 'eyes', [0, y, z]), dizzy = bone(head, 'dizzy', [0, y, z]), tongue = bone(head, 'tongue', [mouth[0], mouth[1] - 0.02, mouth[2] - 0.02]);
  for (const k of [-1, 1]) {
    const e = group(eyes, [x * k, 0, 0], [0, turn * k, 0]);
    lens(e, INKY, [0, 0, -0.012], [r * 1.16, r * 1.4, r * 0.4]);
    lens(e, white, [0, 0, 0], [r, r * 1.22, r * 0.5]);
    lens(e, pupil, [-0.012 * k, -0.005, r * 0.3], [r * 0.6, r * 0.8, r * 0.34], { seg: 8 });
    lens(e, WHITE, [0.03, r * 0.42, r * 0.56], r * 0.23, { seg: 6 });
    const d = group(dizzy, [x * k, 0, 0.02], [0, turn * k, 0]);
    for (const a of [0.8, -0.8]) brick(d, INKY, [0, 0, 0], [r * 2, 0.045, 0.04], { turn: [0, 0, a] });
    if (brow) bar(head, brow, [(x - r * 0.9) * k, y + r * 1.55, z + 0.02], [(x + r * 0.9) * k, y + r * 1.55 + tilt * r, z - 0.05], 0.028, { seg: 5, ink: 0 });
    if (cheeks) lens(head, cheeks, [(x + 0.115) * k, y - 0.13, z - 0.085], [0.075, 0.05, 0.02], { turn: [0, 0.75 * k, 0], seg: 7 });
  }
  if (smile) {
    lens(head, '#6b1530', mouth, [smile, smile * 0.62, 0.035], { turn: [0.2, 0, 0] });
    brick(head, WHITE, [mouth[0], mouth[1] + smile * 0.36, mouth[2] + 0.018], [smile * 1.25, smile * 0.22, 0.02], { turn: [0.2, 0, 0] });
  }
  ball(tongue, '#ff6f8e', [0.045, -0.05, 0.05], [0.06, 0.09, 0.035], { q: -1, ink: 0.018, turn: [0.35, 0, 0] });
  if (nose) ball(head, nose, [0, y - 0.1, z + 0.045], [0.075, 0.065, 0.065], { q: -1, ink: 0.018 });
  return { eyes, dizzy, tongue };
}
/** Tray for the hay on the back, in the player's colour. */
function rack(body, c, z = -0.57, y = 0.9) {
  box(body, c.tip, [0, y, z], [0.96, 0.14, 0.7], { cut: 0.05 });
  brick(body, c.root, [0, y + 0.071, z], [0.8, 0.012, 0.54]);
  for (const k of [-1, 1]) bar(body, c.root, [0.3 * k, y - 0.02, z + 0.26], [0.26 * k, y + 0.22, z + 0.24], 0.035, { seg: 5 });
}

const LOOKS = {
  pip(to, c, own) {
    const skin = '#ffd2a6', blue = '#3a7bff', b = base(to, c, { skin, legs: blue, shoes: '#7a4426', sleeve: c.tip, glove: WHITE });
    ball(b.body, c.tip, [0, 0.84, 0], [0.33, 0.33, 0.29]);
    lathe(b.body, blue, [0, 0.4, 0], [[0, 0], [0.24, 0.02], [0.35, 0.16], [0.355, 0.36], [0.34, 0.4]], { seg: 12 });
    box(b.body, blue, [0, 0.88, 0.26], [0.34, 0.28, 0.08], { ink: 0.02 });
    brick(b.body, '#2a5fd8', [0, 0.86, 0.306], [0.17, 0.11, 0.02]);
    for (const k of [-1, 1]) {
      bar(b.body, blue, [0.14 * k, 1, 0.27], [0.17 * k, 1.13, 0], 0.04, { seg: 5, ink: 0 });
      lens(b.body, '#ffd93a', [0.13 * k, 0.99, 0.31], 0.035, { seg: 6 });
    }
    const h = b.head;
    ball(h, skin, [0, 0, 0], [0.51, 0.48, 0.49], { q: 2 });
    for (const k of [-1, 1]) ball(h, skin, [0.5 * k, -0.02, 0], [0.08, 0.11, 0.08], { q: 0 });
    ball(h, '#8a4a24', [0, 0.02, -0.13], [0.505, 0.4, 0.43], { q: 1 });
    face(h, { brow: '#8a4a24', nose: '#f7b48a' });
    if (own) {
      const cap = group(h, [0, 0.17, -0.01], [-0.1, 0, 0]);
      dome(cap, '#ff3f5a', [0, 0, 0], [0.535, 0.42, 0.535]);
      ring(cap, '#d92546', [0, 0.02, 0], [0.525, 0.035], { seg: 14, sides: 4, ink: 0 });
      lathe(cap, '#ffd93a', [0, 0, 0.26], [[0, -0.03], [0.42, -0.03], [0.44, 0], [0.42, 0.02], [0, 0.02]], { seg: 9, from: -Math.PI / 2, arc: Math.PI, scale: [1, 1, 1.15], turn: [0.1, 0, 0] });
      ball(cap, WHITE, [0, 0.42, 0], 0.075, { q: -1, ink: 0.02 });
      lens(cap, WHITE, [0, 0.21, 0.46], [0.13, 0.13, 0.04], { turn: [-0.5, 0, 0] });
      for (const k of [-1, 1]) ball(cap, '#4fcf3a', [0.045 * k, 0.23, 0.505], [0.055, 0.035, 0.02], { q: -1, ink: 0, turn: [-0.5, 0, 0.6 * k] });
    } else ball(h, '#8a4a24', [0, 0.18, -0.03], [0.47, 0.32, 0.45], { q: 1 });
    return { ...b, hat: [0.2, 0.47] };
  },

  nana(to, c, own) {
    const skin = '#ffdcc4', b = base(to, c, { skin, legs: '#f3e6ff', shoes: '#ff8fc0', sleeve: c.tip, glove: skin, wide: 0.31, y: 1.42 });
    lathe(b.body, '#7a5bd6', [0, 0.2, 0], [[0, 0], [0.4, 0.01], [0.42, 0.05], [0.34, 0.34], [0.28, 0.5]], { seg: 12 });
    for (let i = 0; i < 7; i++) lens(b.body, '#ffe27a', [Math.sin(i * 0.9) * 0.385, 0.33 + (i % 2) * 0.09, Math.cos(i * 0.9) * 0.385], 0.045, { seg: 5, turn: [0, i * 0.9, 0] });
    ball(b.body, c.tip, [0, 0.82, 0], [0.33, 0.33, 0.29]);
    brick(b.body, c.light, [0, 0.8, 0.285], [0.07, 0.42, 0.03]);
    for (const y of [0.7, 0.82, 0.94]) lens(b.body, WHITE, [0, y, 0.302], 0.032, { seg: 6 });
    ring(b.body, WHITE, [0, 1.06, 0.01], [0.24, 0.055], { seg: 10, sides: 4, ink: 0.02 });
    const h = b.head, hair = '#d9d2f2';
    ball(h, skin, [0, 0, 0], [0.47, 0.46, 0.45], { q: 2 });
    ball(h, hair, [0, 0.1, -0.09], [0.545, 0.47, 0.48], { q: 2 });
    face(h, { r: 0.13, z: 0.44, x: 0.18, y: -0.02, turn: 0.2, smile: 0.1, mouth: [0, -0.24, 0.39], nose: '#ffc2a0', cheeks: '#ffa8b8' });
    for (const k of [-1, 1]) {
      put(h, ringGeo(), '#ff4d6d', [0.185 * k, -0.02, 0.485], { turn: [Math.PI / 2, 0, -0.2 * k], ink: 0.018, scale: [1.05, 1, 1.05] });
      bar(h, '#ff4d6d', [0.34 * k, 0.02, 0.43], [0.47 * k, 0.05, 0.12], 0.025, { seg: 4, ink: 0 });
    }
    brick(h, '#ff4d6d', [0, 0, 0.51], [0.07, 0.035, 0.03]);
    const curl = (x, y, z, turn, tint) => {
      const g = group(h, [x, y, z], turn);
      cyl(g, tint, [0, 0, 0], [0.12, 0.12, 0.32], { seg: 7, turn: [0, 0, Math.PI / 2], ink: 0.026 });
      cyl(g, hair, [0, 0, 0], [0.134, 0.134, 0.11], { seg: 7, open: true, turn: [0, 0, Math.PI / 2], ink: 0 });
    };
    for (const k of [-1, 1]) {
      curl(0.46 * k, 0.12, 0.02, [0, Math.PI / 2, 0.1], '#59d8e6');
      curl(0.42 * k, -0.1, -0.12, [0, Math.PI / 2, 0], '#ff7ab8');
    }
    if (own) {
      curl(0, 0.5, 0.2, [0.4, 0, 0], '#ff7ab8');
      curl(0, 0.56, -0.06, [0, 0, 0], '#59d8e6');
      curl(0, 0.44, -0.32, [-0.5, 0, 0], '#ff7ab8');
      for (const k of [-1, 1]) curl(0.32 * k, 0.4, 0.06, [0, 0.5 * k, -0.7 * k], '#ffe066');
    }
    return { ...b, hat: [0.3, 0.45] };
  },

  dom(to, c, own) {
    const skin = '#eaa876', b = base(to, c, { skin, legs: '#4a5a86', shoes: '#5a3420', sleeve: skin, fore: skin, glove: skin, wide: 0.47, arm: 0.125, shoe: [0.16, 0.11, 0.22], y: 1.52 });
    ball(b.body, c.tip, [0, 0.86, 0], [0.5, 0.36, 0.38], { q: 2 });
    ball(b.body, skin, [0, 1.06, 0.02], [0.4, 0.2, 0.28]);
    lathe(b.body, '#4a5a86', [0, 0.36, 0], [[0, 0], [0.3, 0.02], [0.45, 0.2], [0.485, 0.34]], { seg: 12 });
    brick(b.body, '#3a2418', [0, 0.7, 0], [0.95, 0.075, 0.76], { turn: [0, 0, 0] });
    lens(b.body, '#ffd93a', [0, 0.7, 0.385], [0.1, 0.075, 0.03], { seg: 8 });
    for (const k of [-1, 1]) brick(b.body, c.tip, [0.24 * k, 1.06, 0.03], [0.1, 0.34, 0.58]);
    for (const [x, y] of [[-0.06, 1.05], [0.05, 1.08], [0, 1]]) brick(b.body, '#3a2418', [x, y, 0.31], [0.05, 0.02, 0.02], { turn: [0, 0, x * 9] });
    const h = b.head;
    ball(h, skin, [0, 0, 0], [0.45, 0.43, 0.43], { q: 2 });
    ball(h, '#d99563', [0, -0.24, 0.1], [0.36, 0.2, 0.32]);
    for (const k of [-1, 1]) ball(h, skin, [0.45 * k, -0.02, 0], [0.08, 0.11, 0.07], { q: 0 });
    face(h, { z: 0.39, x: 0.15, r: 0.1, y: 0.06, smile: 0, mouth: [0, -0.24, 0.42], cheeks: '#ff9378', nose: '#e58d62' });
    for (const k of [-1, 1]) {
      horn(h, '#3a2418', [[0.01 * k, -0.12, 0.44], [0.17 * k, -0.17, 0.42], [0.31 * k, -0.12, 0.33], [0.37 * k, 0.02, 0.27]], 0.085, { end: 0.02, sides: 6 });
      bar(h, '#3a2418', [0.05 * k, 0.19, 0.4], [0.25 * k, 0.24, 0.34], 0.045, { seg: 5, ink: 0.014 });
    }
    if (own) straw(group(h, [0, 0.2, 0], [-0.12, 0, 0]), '#ff5a4a', 0.98);
    else ball(h, '#3a2418', [0, 0.12, -0.1], [0.43, 0.32, 0.38]);
    return { ...b, hat: [0.2, 0.42] };
  },

  doc(to, c, own) {
    const skin = '#ffe0c8', b = base(to, c, { skin, legs: '#5a6488', shoes: '#2c2f45', sleeve: WHITE, glove: '#35c9b5', wide: 0.31, y: 1.52 });
    lathe(b.body, WHITE, [0, 0.26, 0], [[0, 0], [0.42, 0], [0.42, 0.05], [0.33, 0.42], [0.32, 0.66], [0.2, 0.84], [0, 0.87]], { seg: 12 });
    brick(b.body, '#c6cfe6', [0, 0.62, 0.335], [0.035, 0.6, 0.05], { turn: [-0.12, 0, 0] });
    slab(b.body, c.tip, [0, 0.93, 0.31], [[-0.13, 0.15], [0.13, 0.15], [0.05, 0.02], [0.08, -0.2], [0, -0.28], [-0.08, -0.2], [-0.05, 0.02]], 0.05, { turn: [-0.15, 0, 0], ink: 0.02 });
    for (const k of [-1, 1]) slab(b.body, WHITE, [0.16 * k, 1.02, 0.25], [[-0.07, 0.1], [0.09, 0.09], [0.02, -0.18]], 0.05, { turn: [-0.35, 0.35 * k, 0], ink: 0.016 });
    ring(b.body, c.tip, [0, 1.1, 0], [0.22, 0.07], { seg: 10, ink: 0.022 });
    box(b.body, light('#c6cfe6'), [0.19, 0.74, 0.3], [0.13, 0.12, 0.03], { ink: 0 });
    bar(b.body, '#ff5a4a', [0.17, 0.76, 0.33], [0.17, 0.87, 0.32], 0.016, { seg: 4, ink: 0 });
    const h = b.head;
    ball(h, skin, [0, 0.03, 0], [0.45, 0.55, 0.45], { q: 2 });
    for (const k of [-1, 1]) {
      ball(h, WHITE, [0.45 * k, -0.07, -0.06], [0.13, 0.15, 0.17], { q: 0 });
      ball(h, WHITE, [0.4 * k, 0.05, -0.2], [0.12, 0.12, 0.14], { q: 0 });
    }
    face(h, { z: 0.41, x: 0.16, y: 0.02, r: 0.115, mouth: [0, -0.26, 0.38], smile: 0.12, nose: '#ffc6a4' });
    // Goggles pushed up on the forehead
    ring(h, '#7a4426', [0, 0.27, 0], [0.425, 0.05], { seg: 14, sides: 4, ink: 0.016, turn: [0.12, 0, 0] });
    for (const k of [-1, 1]) {
      const g = group(h, [0.16 * k, 0.29, 0.385], [-0.45, 0.3 * k, 0]);
      cyl(g, '#ffb52e', [0, 0, 0.03], [0.15, 0.165, 0.13], { seg: 10, turn: [Math.PI / 2, 0, 0], ink: 0.022 });
      lens(g, '#59e3ff', [0, 0, 0.09], [0.12, 0.12, 0.04]);
      lens(g, WHITE, [0.04, 0.045, 0.125], 0.028, { seg: 5 });
    }
    if (own) {
      const d = bone(h, 'fluff', [0.02, 0.56, -0.03]);
      horn(d, '#6bbf4a', [[0, -0.04, 0], [0.03, 0.12, 0], [-0.02, 0.24, 0]], 0.025, { end: 0.02, ink: 0.014 });
      ball(d, WHITE, [-0.02, 0.38, 0], 0.17, { q: 1, ink: 0.022 });
      for (let i = 0; i < 6; i++) brick(d, '#dfe6f7', [-0.02 + Math.sin(i * 2.4) * 0.17, 0.4 + ((i * 7) % 5) * 0.03, Math.cos(i * 2.4) * 0.17], [0.05, 0.05, 0.05], { turn: [i, i, 0] });
    }
    return { ...b, hat: [0.36, 0.42] };
  },

  suki(to, c, own) {
    const skin = '#f3bd92', hair = '#39e05a', b = base(to, c, { skin, legs: '#3b2f66', shoes: '#241a3f', sleeve: c.tip, fore: skin, glove: '#241a3f', wide: 0.31, shoe: [0.155, 0.15, 0.23] });
    ball(b.body, c.tip, [0, 0.83, 0], [0.32, 0.34, 0.28]);
    lathe(b.body, '#3b2f66', [0, 0.4, 0], [[0, 0], [0.22, 0.02], [0.3, 0.14], [0.31, 0.24]], { seg: 10 });
    slab(b.body, '#ffe14d', [0, 0.86, 0.29], [[-0.05, 0.17], [0.09, 0.17], [0.02, 0.03], [0.1, 0.03], [-0.07, -0.2], [-0.01, -0.03], [-0.1, -0.03]], 0.03, { ink: 0, turn: [-0.12, 0, 0] });
    for (let i = 0; i < 6; i++) cone(b.body, STEEL, [Math.sin(i * 1.05) * 0.27, 1.08, Math.cos(i * 1.05) * 0.24], 0.045, 0.12, { seg: 4, ink: 0.012, turn: [Math.cos(i * 1.05) * 0.9, 0, -Math.sin(i * 1.05) * 0.9] });
    const h = b.head;
    ball(h, skin, [0, 0, 0], [0.48, 0.47, 0.46], { q: 2 });
    ball(h, '#2a7d3f', [0, 0.06, -0.09], [0.485, 0.42, 0.42]);
    for (const k of [-1, 1]) {
      ball(h, skin, [0.47 * k, -0.04, 0.02], [0.07, 0.1, 0.07], { q: 0 });
      ring(h, '#ffe14d', [0.5 * k, -0.17, 0.03], [0.055, 0.016], { seg: 7, sides: 3, ink: 0, turn: [0, 0, Math.PI / 2] });
    }
    lens(h, '#ff4fa0', [0.17, 0.04, 0.425], [0.2, 0.23, 0.03], { turn: [0, 0.34, 0] });
    face(h, { brow: '#1f6b33', tilt: 0.9, r: 0.118, mouth: [0.05, -0.21, 0.42], smile: 0.11, nose: '#e8a679' });
    if (own) {
      // Side view of the mohawk, thick enough to read from above
      slab(h, hair, [0, 0.16, -0.02], [[0.44, 0.12], [0.62, 0.36], [0.4, 0.42], [0.42, 0.72], [0.14, 0.56], [0.04, 0.84], [-0.16, 0.56], [-0.36, 0.7], [-0.36, 0.4], [-0.62, 0.36], [-0.46, 0.06], [-0.3, 0.1], [0.1, 0.24]], 0.2, { turn: [0, -Math.PI / 2, 0], ink: 0.04 });
      slab(h, '#d5ff5a', [0, 0.18, -0.02], [[0.36, 0.2], [0.4, 0.32], [0.26, 0.34], [0.26, 0.5], [0.1, 0.4], [0.02, 0.58], [-0.12, 0.4], [-0.24, 0.48], [-0.28, 0.28], [0.02, 0.3]], 0.22, { turn: [0, -Math.PI / 2, 0], ink: 0 });
    } else for (const k of [-1, 1]) ball(h, hair, [0.3 * k, 0.12, -0.24], [0.17, 0.3, 0.16], { q: 0 });
    return { ...b, hat: [0.22, 0.45] };
  },

  captain(to, c, own) {
    const suit = '#2f9150', mask = '#1f5f3a', skin = '#ffcfa3', b = base(to, c, { skin, legs: suit, shoes: '#ffc93a', sleeve: suit, glove: '#ffc93a', shoe: [0.15, 0.14, 0.21] });
    ball(b.body, suit, [0, 0.85, 0], [0.36, 0.34, 0.28]);
    lathe(b.body, '#ffc93a', [0, 0.4, 0], [[0, 0], [0.2, 0.01], [0.31, 0.12], [0.33, 0.24]], { seg: 10 });
    lens(b.body, '#ffc93a', [0, 0.93, 0.265], [0.17, 0.17, 0.05], { ink: 0.018 });
    slab(b.body, suit, [0, 0.93, 0.31], [[0, 0.12], [0.1, 0.02], [0.08, -0.08], [0, -0.12], [-0.08, -0.08], [-0.1, 0.02]], 0.02, { ink: 0 });
    // Cape in the colour of the player, on its own bone
    const cape = bone(b.body, 'cape', [0, 1.1, -0.2]);
    lathe(cape, c.tip, [0, -0.78, 0.1], [[0.6, 0], [0.5, 0.3], [0.36, 0.62], [0.24, 0.8]], { seg: 8, from: Math.PI * 0.62, arc: Math.PI * 0.76, ink: 0.03 });
    lathe(cape, c.root, [0, -0.78, 0.115], [[0.24, 0.8], [0.36, 0.62], [0.5, 0.3], [0.6, 0]], { seg: 8, from: Math.PI * 0.62, arc: Math.PI * 0.76, ink: 0 });
    ring(b.body, c.tip, [0, 1.1, -0.01], [0.25, 0.06], { seg: 10, sides: 4, ink: 0.02 });
    // Bin lid
    const lid = group(b.armL, [-0.12, -0.12, 0.22], [0.1, 0, Math.PI / 2 - 0.15]);
    lathe(lid, STEEL, [0, 0, 0], [[0.42, 0], [0.44, 0.03], [0.4, 0.07], [0.22, 0.12], [0, 0.14]], { seg: 12 });
    ring(lid, '#8fa0b8', [0, 0.08, 0], [0.29, 0.018], { seg: 12, sides: 3, ink: 0 });
    ring(lid, '#6d7c94', [0, 0.14, 0], [0.09, 0.025], { seg: 6, sides: 4, arc: Math.PI, turn: [-Math.PI / 2, 0, 0], ink: 0.014 });
    const h = b.head;
    ball(h, skin, [0, -0.02, 0], [0.47, 0.46, 0.45], { q: 1 });
    dome(h, suit, [0, -0.06, -0.015], [0.51, 0.55, 0.495], { seg: 14, rows: 5 });
    ring(h, mask, [0, -0.02, 0], [0.485, 0.085], { seg: 14, sides: 4, ink: 0 });
    face(h, { r: 0.125, y: 0.0, z: 0.46, cheeks: null, mouth: [0, -0.24, 0.4], smile: 0.14, turn: 0.3 });
    if (own) for (const k of [-1, 1]) {
      slab(h, '#6fe05a', [0.3 * k, 0.42, -0.02], [[-0.09, -0.1], [0.12, -0.06], [0.2, 0.16], [0.12, 0.42], [-0.06, 0.24], [-0.14, 0.04]], 0.09, { turn: [0, 0.25 * k, -0.25 * k], scale: [k, 1, 1], ink: 0.03 });
    }
    return { ...b, hat: [0.28, 0.42] };
  },

  fen(to, c, own) {
    const green = '#63c94a', cream = '#f4f7bd', b = base(to, c, { skin: green, legs: green, shoes: '#4aa838', sleeve: green, glove: green, wide: 0.29, arm: 0.075, shoe: [0.19, 0.06, 0.26], y: 1.36 });
    ball(b.body, cream, [0, 0.78, 0.02], [0.35, 0.37, 0.3]);
    ball(b.body, green, [0, 0.76, -0.06], [0.37, 0.38, 0.28]);
    for (const k of [-1, 1]) lathe(b.body, c.tip, [0, 0.52, -0.005], [[0.35, 0], [0.38, 0.14], [0.375, 0.32], [0.3, 0.54]], { seg: 6, from: k > 0 ? 0.42 : Math.PI, arc: Math.PI - 0.42, ink: 0.03 });
    for (const k of [-1, 1]) slab(b.body, '#ffd93a', [0.085 * k, 1.05, 0.3], [[0, 0.03], [0.1 * k, 0.09], [0.1 * k, -0.09], [0, -0.03]], 0.06, { ink: 0.016 });
    for (const y of [0.66, 0.78]) lens(b.body, '#ffd93a', [0.17, y, 0.33], 0.03, { seg: 5 });
    const h = b.head;
    ball(h, green, [0, 0, 0], [0.6, 0.38, 0.47], { q: 2 });
    ball(h, cream, [0, -0.13, 0.05], [0.55, 0.27, 0.45], { q: 1, ink: 0 });
    horn(h, INKY, [[-0.44, 0.0, 0.34], [-0.2, -0.09, 0.46], [0.2, -0.09, 0.46], [0.44, 0, 0.34]], 0.024, { end: 0.024, sides: 4, seg: 6, ink: 0 });
    const eyes = bone(h, 'eyes', [0, 0.32, 0.05]), dizzy = bone(h, 'dizzy', [0, 0.33, 0.24]), tongue = bone(h, 'tongue', [0, -0.06, 0.42]);
    for (const k of [-1, 1]) {
      ball(h, green, [0.29 * k, 0.32, 0.03], [0.21, 0.21, 0.2]);
      lens(eyes, WHITE, [0.29 * k, 0.02, 0.13], [0.165, 0.175, 0.09], { turn: [-0.25, 0.15 * k, 0], ink: 0.014 });
      lens(eyes, INKY, [0.28 * k, 0.025, 0.2], [0.11, 0.065, 0.04], { turn: [-0.25, 0.15 * k, 0], seg: 8 });
      lens(eyes, WHITE, [0.31 * k, 0.07, 0.225], 0.03, { seg: 5, turn: [-0.25, 0, 0] });
      for (const a of [0.8, -0.8]) brick(dizzy, INKY, [0.29 * k, 0.01, 0.02], [0.26, 0.05, 0.04], { turn: [0, 0, a] });
      lens(h, '#ffa0a0', [0.42 * k, -0.02, 0.32], [0.08, 0.05, 0.02], { turn: [0, 0.8 * k, 0], seg: 6 });
      lens(h, '#3f8f30', [0.06 * k, 0.08, 0.455], 0.022, { seg: 5 });
    }
    ball(tongue, '#ff6f8e', [0, -0.02, 0.09], [0.1, 0.035, 0.16], { q: 0, ink: 0.018 });
    if (own) { // a tiny water lily
      const l = group(h, [0.0, 0.35, -0.12]);
      for (let i = 0; i < 6; i++) cone(l, i % 2 ? '#ff9ed0' : '#ffc6e4', [Math.sin(i * 1.05) * 0.1, 0.06, Math.cos(i * 1.05) * 0.1], 0.075, 0.24, { seg: 4, ink: 0.016, turn: [Math.cos(i * 1.05) * 0.75, 0, -Math.sin(i * 1.05) * 0.75] });
      ball(l, '#ffe14d', [0, 0.06, 0], 0.07, { q: 0, ink: 0 });
    }
    return { ...b, hat: [0.28, 0.36] };
  },

  robo(to, c, own) {
    const can = '#59b6c9', metal = '#c4d0e0', b = base(to, c, { skin: metal, legs: '#7d8ba3', shoes: '#56607a', sleeve: '#7d8ba3', fore: metal, glove: '#56607a', wide: 0.38, arm: 0.075, shoe: [0.15, 0.09, 0.2] });
    box(b.body, metal, [0, 0.78, 0], [0.66, 0.54, 0.5], { cut: 0.1 });
    box(b.body, c.tip, [0, 0.8, 0.02], [0.52, 0.4, 0.54], { cut: 0.05, ink: 0.02 });
    lens(b.body, WHITE, [-0.1, 0.84, 0.295], 0.09);
    bar(b.body, '#ff4a4a', [-0.1, 0.84, 0.325], [-0.05, 0.89, 0.325], 0.013, { seg: 4, ink: 0 });
    for (const y of [0.72, 0.8, 0.88]) brick(b.body, y > 0.85 ? '#ffe14d' : y > 0.75 ? '#7dff8a' : '#ff6a5a', [0.13, y, 0.295], [0.1, 0.045, 0.02]);
    for (const k of [-1, 1]) ball(b.body, '#56607a', [0.38 * k, 1, 0.02], 0.11, { q: 0 });
    cyl(b.body, '#56607a', [0, 1.09, 0], [0.13, 0.17, 0.1], { seg: 8, ink: 0.02 });
    const h = b.head;
    lathe(h, can, [0, -0.36, 0], [[0, 0], [0.44, 0], [0.47, 0.05], [0.43, 0.6], [0.45, 0.66], [0.4, 0.7], [0.36, 0.64], [0, 0.6]], { seg: 14 });
    ring(h, dark(can, 0.25), [0, -0.18, 0], [0.458, 0.03], { seg: 14, sides: 4, ink: 0 });
    ring(h, light(can, 0.4), [0, 0.16, 0], [0.442, 0.026], { seg: 14, sides: 4, ink: 0 });
    // Spout as a nose
    bar(h, can, [0, -0.2, 0.42], [0, 0.12, 0.78], [0.115, 0.07], { seg: 8 });
    cyl(h, '#ffb52e', [0, 0.18, 0.86], [0.17, 0.075, 0.14], { seg: 9, turn: [0.85, 0, 0] });
    for (let i = 0; i < 5; i++) lens(h, '#7a4a00', [Math.sin(i * 1.26) * 0.09, 0.24 + Math.cos(i * 1.26) * 0.06, 0.905 - Math.cos(i * 1.26) * 0.065], 0.022, { seg: 4, turn: [-0.72, 0, 0] });
    const eyes = bone(h, 'eyes', [0, 0.04, 0.41]), dizzy = bone(h, 'dizzy', [0, 0.04, 0.44]), tongue = bone(h, 'tongue', [0, 0.18, 0.86]);
    for (const k of [-1, 1]) {
      const e = group(eyes, [0.2 * k, 0, 0], [0, 0.42 * k, 0]);
      lens(e, INKY, [0, 0, -0.01], [0.15, 0.15, 0.05]);
      lens(e, '#c9fbff', [0, 0, 0.01], [0.115, 0.115, 0.05]);
      lens(e, '#1597c9', [0, 0, 0.045], [0.065, 0.065, 0.03], { seg: 8 });
      lens(e, WHITE, [0.03, 0.04, 0.07], 0.025, { seg: 5 });
      for (const a of [0.8, -0.8]) brick(dizzy, INKY, [0.2 * k, 0, 0], [0.24, 0.045, 0.05], { turn: [0, 0.4 * k, a] });
      brick(h, dark(can, 0.35), [0.2 * k, 0.21, 0.42], [0.2, 0.035, 0.04], { turn: [0, 0.42 * k, 0.2 * k] });
    }
    ball(tongue, '#7be3ff', [0, 0.03, 0.06], [0.07, 0.09, 0.07], { q: 0, ink: 0.016 }); // a drop instead of a tongue
    if (own) ring(h, '#ffb52e', [0, 0.32, -0.02], [0.3, 0.045], { seg: 9, sides: 5, arc: Math.PI, turn: [-Math.PI / 2, 0, 0] });
    return { ...b, hat: [0.33, 0.44] };
  },
};
let glass;
const ringGeo = () => (glass ??= ring({ add() {} }, WHITE, [0, 0, 0], [0.15, 0.034], { seg: 12, sides: 4 }).geometry);

function straw(g, band, size = 1) {
  lathe(g, STRAW, [0, 0, 0], [[0.45, 0.0], [0.62, -0.035], [0.84, 0.02], [0.86, 0.05], [0.62, 0.02], [0.46, 0.06]], { seg: 16, scale: size });
  lathe(g, STRAW, [0, 0, 0], [[0.47, 0], [0.45, 0.24], [0.4, 0.34], [0.2, 0.38], [0, 0.36]], { seg: 12, scale: size });
  cyl(g, band, [0, 0.085 * size, 0], [0.475, 0.49, 0.11], { seg: 12, open: true, scale: size, ink: 0 });
  ring(g, '#e0a63c', [0, 0.035 * size, 0], [0.74, 0.012], { seg: 16, sides: 3, ink: 0, scale: size });
}

/** Unlocked hats. They sit where the head has the radius 0.47, `spin` marks a part that turns by itself. */
const HATS_3D = {
  straw: (g) => straw(g, '#ff5a4a'),
  pot(g) {
    lathe(g, '#d9703a', [0, -0.04, 0], [[0.5, 0], [0.53, 0.05], [0.5, 0.13], [0.45, 0.14], [0.36, 0.5], [0, 0.5]], { seg: 12 });
    const f = bone(g, 'spin', [0.02, 0.46, 0]);
    horn(f, '#3fae4a', [[0, 0, 0], [0.05, 0.16, 0], [0, 0.32, 0]], 0.035, { end: 0.03, ink: 0.016 });
    for (const k of [-1, 1]) ball(f, '#56cf5a', [0.13 * k, 0.12, 0], [0.13, 0.035, 0.06], { q: 0, ink: 0.016, turn: [0, 0, 0.45 * k] });
    for (let i = 0; i < 6; i++) ball(f, '#ff6fb0', [Math.sin(i * 1.047) * 0.15, 0.36, Math.cos(i * 1.047) * 0.15], [0.1, 0.05, 0.1], { q: -1, ink: 0.022 });
    ball(f, '#ffe14d', [0, 0.38, 0], [0.1, 0.07, 0.1], { q: 0, ink: 0.014 });
  },
  sprinkler(g) {
    lathe(g, '#3a7bff', [0, -0.02, 0], [[0.48, 0], [0.5, 0.06], [0.36, 0.18], [0.12, 0.24], [0, 0.24]], { seg: 12 });
    cyl(g, '#ffb52e', [0, 0.32, 0], [0.08, 0.1, 0.2], { seg: 8 });
    const s = bone(g, 'spin', [0, 0.46, 0]);
    bar(s, '#ffb52e', [-0.42, 0.02, 0], [0.42, 0.02, 0], 0.045, { seg: 6 });
    for (const k of [-1, 1]) {
      bar(s, '#ffb52e', [0.42 * k, 0.02, 0], [0.42 * k, 0.12, 0.1 * k], [0.05, 0.06], { seg: 6 });
      ball(s, '#7be3ff', [0.42 * k, 0.17, 0.15 * k], 0.07, { q: 0, ink: 0.016 });
    }
    ball(s, '#ff5a4a', [0, 0.06, 0], 0.085, { q: 0 });
  },
  cone(g) {
    box(g, '#ff7a1f', [0, 0, 0], [1.02, 0.09, 1.02], { cut: 0.04 });
    lathe(g, '#ff7a1f', [0, 0.03, 0], [[0.42, 0], [0.09, 0.86], [0.05, 0.89], [0, 0.89]], { seg: 12 });
    for (const [y, a, b] of [[0.27, 0.285, 0.345], [0.55, 0.177, 0.24]]) cyl(g, WHITE, [0, y, 0], [a + 0.006, b + 0.006, 0.15], { seg: 12, open: true, ink: 0 });
  },
  viking(g) {
    dome(g, STEEL, [0, -0.02, 0], [0.5, 0.46, 0.5], { seg: 12 });
    ring(g, '#e0a63c', [0, 0.01, 0], [0.5, 0.055], { seg: 14, sides: 4 });
    brick(g, '#e0a63c', [0, 0.24, 0], [0.09, 0.44, 0.92], { ink: 0 });
    for (const k of [-1, 1]) {
      horn(g, '#fff3d6', [[0.42 * k, 0.12, 0], [0.7 * k, 0.16, 0], [0.82 * k, 0.42, 0.02], [0.7 * k, 0.68, 0.04]], 0.13, { sides: 6 });
      ring(g, '#e0a63c', [0.47 * k, 0.125, 0], [0.125, 0.03], { seg: 8, sides: 3, ink: 0.012, turn: [0, 0, Math.PI / 2] });
    }
    for (let i = 0; i < 6; i++) lens(g, '#fff3d6', [Math.sin(i * 1.047 + 0.52) * 0.53, 0.01, Math.cos(i * 1.047 + 0.52) * 0.53], 0.035, { seg: 5, turn: [0, i * 1.047 + 0.52, 0] });
  },
  chef(g) {
    cyl(g, WHITE, [0, 0.12, 0], [0.45, 0.47, 0.32], { seg: 12 });
    for (let i = 0; i < 5; i++) ball(g, WHITE, [Math.sin(i * 1.257) * 0.27, 0.44, Math.cos(i * 1.257) * 0.27], [0.3, 0.25, 0.3], { q: 0 });
    ball(g, WHITE, [0, 0.56, 0], [0.34, 0.24, 0.34], { q: 0 });
    for (let i = 0; i < 6; i++) brick(g, '#dde4f4', [Math.sin(i * 1.047) * 0.462, 0.13, Math.cos(i * 1.047) * 0.462], [0.03, 0.24, 0.03], { turn: [0, i * 1.047, 0] });
  },
  beehive(g) {
    const rs = [0.5, 0.5, 0.43, 0.33, 0.2];
    rs.forEach((r, i) => lathe(g, i % 2 ? '#ffc93a' : '#eea324', [0, i * 0.15, 0], [[r - 0.09, -0.05], [r, 0.03], [r, 0.09], [r - 0.1, 0.16], ...(i === 4 ? [[0, 0.17]] : [])], { seg: 10 }));
    lens(g, '#5a2f10', [0, 0.14, 0.5], [0.12, 0.13, 0.05]);
    const s = bone(g, 'spin', [0, 0.42, 0]);
    ball(s, '#ffe14d', [0.74, 0, 0], [0.1, 0.085, 0.13], { q: 0, ink: 0.02 });
    brick(s, INKY, [0.74, 0, 0], [0.21, 0.18, 0.05]);
    for (const k of [-1, 1]) ball(s, '#e9fbff', [0.74 + 0.08 * k, 0.1, 0.01], [0.09, 0.02, 0.06], { q: 0, ink: 0.012, turn: [0, 0, 0.4 * k] });
  },
  disco(g) {
    cyl(g, '#56607a', [0, 0.03, 0], [0.3, 0.46, 0.12], { seg: 10 });
    const s = bone(g, 'spin', [0, 0.52, 0]);
    put(s, mirror(), WHITE, [0, 0, 0], { ink: 0.035 });
    cyl(s, '#56607a', [0, 0.45, 0], [0.06, 0.08, 0.08], { seg: 6, ink: 0.014 });
  },
  gooseHat(g) {
    ring(g, STRAW, [0, 0.02, 0], [0.42, 0.11], { seg: 12, sides: 5 });
    ball(g, WHITE, [0, 0.22, -0.04], [0.33, 0.25, 0.42]);
    cone(g, WHITE, [0, 0.32, -0.46], 0.13, 0.26, { seg: 6, turn: [-1.1, 0, 0] });
    for (const k of [-1, 1]) ball(g, '#eef2fb', [0.28 * k, 0.25, -0.06], [0.09, 0.17, 0.3], { q: 0, ink: 0.022 });
    horn(g, WHITE, [[0, 0.26, 0.24], [0, 0.48, 0.38], [0, 0.72, 0.32]], 0.13, { end: 0.105, sides: 7 });
    ball(g, WHITE, [0, 0.8, 0.34], [0.15, 0.14, 0.18], { q: 0 });
    cone(g, '#ff9a2e', [0, 0.77, 0.56], 0.075, 0.2, { seg: 6, turn: [Math.PI / 2, 0, 0], ink: 0.018 });
    for (const k of [-1, 1]) lens(g, INKY, [0.11 * k, 0.84, 0.45], 0.035, { seg: 6, turn: [0, 0.7 * k, 0] });
  },
  crown(g) {
    for (const [y, k, tint] of [[0.03, 0, '#f0bf4a'], [0.14, 0.4, STRAW]]) ring(g, tint, [0, y, 0], [0.45, 0.09], { seg: 12, sides: 5, turn: [0, k, 0] });
    for (let i = 0; i < 7; i++) {
      const a = i * 0.8976, h = i % 2 ? 0.34 : 0.46;
      cone(g, i % 2 ? '#f0bf4a' : STRAW, [Math.sin(a) * 0.45, 0.18 + h / 2, Math.cos(a) * 0.45], 0.13, h, { seg: 5, turn: [Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18] });
      ball(g, ['#ff4d6d', '#4fa8ff', '#ff7ad9'][i % 3], [Math.sin(a + 0.45) * 0.53, 0.1, Math.cos(a + 0.45) * 0.53], 0.08, { q: -1, ink: 0.016 });
    }
  },
};
let facets;
/** Disco ball: every facet has its own shade. */
function mirror() {
  if (facets) return facets;
  const g = new (put({ add() {} }, ringGeo(), WHITE).geometry.constructor)(), rows = 5, cols = 9, position = [], normal = [], color = [], index = [], P = (r, c) => { const v = (r / rows) * Math.PI, u = (c / cols) * Math.PI * 2; return [Math.sin(v) * Math.sin(u) * 0.44, Math.cos(v) * 0.44, Math.sin(v) * Math.cos(u) * 0.44]; };
  const tints = [[1, 1, 1], [0.55, 0.68, 0.85], [0.8, 0.9, 1], [1, 0.72, 0.95], [0.6, 0.95, 1]];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const q = [P(r, c), P(r + 1, c), P(r + 1, c + 1), P(r, c + 1)], n = q[0].map((_, i) => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4), l = Math.hypot(...n), k = position.length / 3, t = tints[(r * 7 + c * 3 + ((r * c) % 4)) % 5];
    for (const p of q) (position.push(...p), normal.push(n[0] / l, n[1] / l, n[2] / l), color.push(...t));
    index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  return (facets = Object.assign(g, {}).setAttribute('position', attribute(position)).setAttribute('normal', attribute(normal)).setAttribute('color', attribute(color)).setIndex(index));
}
import { Float32BufferAttribute } from 'three';
const attribute = (list) => new Float32BufferAttribute(list, 3);

/**
 * Builds one gardener into `to`, standing on y = 0 and looking along +z.
 * @param {string} who id in GARDENERS @param {object} c colours of the player @param {string} hat id in HATS, 'none' is their own
 */
export function buildGardener(to, who, c, hat) {
  const own = hat === 'none' || !HATS_3D[hat], b = (LOOKS[who] ?? LOOKS.pip)(to, c, own);
  if (!own) HATS_3D[hat](group(b.head, [0, b.hat[0], -0.01], [-0.06, 0, 0], b.hat[1] / 0.47));
  return b;
}
export { rack, mix, light, dark };
