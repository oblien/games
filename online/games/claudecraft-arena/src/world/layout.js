// Where things stand and how they are built, as plain numbers. No three.js, no DOM: tested in Node and used by the bake tools.
import { ARENAS } from '../data/arenas.js';

export const TAU = Math.PI * 2;
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (v) => ((v = clamp01(v)), v * v * (3 - 2 * v));
/** Repeatable random numbers. */
export function dice(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The picture of the spectators: 8 x 3 cells, each `width` x `height` metres. Cells: [model, clip, share of the clip, yaw]. Four more cells hold things to wave. */
export const CROWD = {
  columns: 8, rows: 3, width: 2, height: 2.65,
  cells: [
    ['orc-warrior', 'victory', 0.45, 0.2], ['orc-warrior', 'dans', 0.3, -0.2], ['orc-warrior', 'shout', 0.5, 0.3], ['orc-warrior', 'flex', 0.5, 0],
    ['orc-shaman', 'victory', 0.5, -0.2], ['orc-shaman', 'dans', 0.6, 0.2], ['orc-shaman', 'shout', 0.5, 0], ['orc-shaman', 'flex', 0.5, -0.3],
    ['undead-rogue', 'victory', 0.5, 0.2], ['undead-rogue', 'dans', 0.35, 0], ['undead-rogue', 'shout', 0.5, -0.2], ['undead-rogue', 'flex', 0.55, 0.2],
    ['gnome-mage', 'victory', 0.5, 0], ['gnome-mage', 'dans', 0.4, 0.3], ['gnome-mage', 'shout', 0.5, -0.2], ['gnome-mage', 'flex', 0.5, 0.1],
    ['human-paladin', 'victory', 0.5, -0.1], ['human-paladin', 'dans', 0.35, 0.2], ['human-paladin', 'shout', 0.5, 0.2], ['human-paladin', 'flex', 0.5, -0.2],
  ],
  wave: ['flag', 'pennant', 'finger', 'board'],
};

/** Two rows on stands behind the fence. Gaps leave the view of the landscape open around both gates. Blocks: angles from +z towards +x, as shares of a half circle, mirrored to the other side. */
export const STANDS = {
  tusk: { rows: [{ rx: 33.5, rz: 39.5, y: 4.5 }, { rx: 35.4, rz: 41.4, y: 5.75 }], blocks: [[0.2, 0.42], [0.455, 0.545], [0.58, 0.8]] },
  lion: { rows: [{ rx: 33.5, rz: 39.5, y: 4.5 }, { rx: 35.4, rz: 41.4, y: 5.75 }], blocks: [[0.2, 0.42], [0.455, 0.545], [0.58, 0.8]] },
};
/** Seats of the spectators: [x, y, z, yaw towards the middle, row, block]. */
export function seats(arena, count = 220, seed = 11) {
  const roll = dice(seed), blocks = [], { rows, blocks: spans } = STANDS[arena];
  for (const side of [1, -1]) for (const [from, to] of spans) for (const [r, row] of rows.entries()) blocks.push({ side, from, to, row, r, length: (to - from) * Math.PI * ((row.rx + row.rz) / 2) });
  const whole = blocks.reduce((s, b) => s + b.length, 0), out = [];
  let carry = 0;
  blocks.forEach((b, k) => {
    const want = (b.length / whole) * count + carry, n = Math.round(want);
    carry = want - n;
    for (let i = 0; i < n; i++) {
      const a = (b.from + ((i + 0.5 + (roll() - 0.5) * 0.5) / n) * (b.to - b.from)) * Math.PI, x = Math.sin(a) * b.row.rx * b.side, z = Math.cos(a) * b.row.rz;
      out.push([x, b.row.y, z, Math.atan2(-x / b.row.rx, -z / b.row.rz), b.r, k >> 1]);
    }
  });
  return out;
}

/** Grass grows where the painted mask says so and nobody stands on a stone. */
export function insidePillar(arena, x, z, extra = 0.3) {
  return ARENAS[arena].solids.some((s) => Math.hypot(x - s.x, z - s.z) < s.r + extra);
}
