// Every playing field as pure data. The same (id, size) gives the same arena on every device, so only the id is ever sent.
// Rules ask the grid (grass, what, block, bed) and the distance field, the view draws `props`, `stalls` and `fence`.
import { CELL } from './lawn.js';

/** What a cell is made of. Everything except grass has no tuft. */
export const WHAT = { grass: 0, out: 1, water: 2, lava: 3, hedge: 4, hay: 5, rug: 6, sand: 7, ice: 8, bridge: 9, path: 10, gate: 11, rock: 12, shop: 13, snowman: 14 };
const SOLID = new Set([WHAT.out, WHAT.water, WHAT.lava, WHAT.hedge, WHAT.hay, WHAT.gate, WHAT.rock, WHAT.snowman]);
/** Props that sleep under the grass until their event: solid true means the lava runs or the grass is frozen. They paint `what` through setProp(). */
const SLEEPER = { river: WHAT.lava, freeze: WHAT.ice };
export const STALL = { rx: 3, rz: 2 };
export const MAT = { rx: 2.2, rz: 2 };

/**
 * @typedef {{kind:string, x:number, z:number, rx:number, rz:number, oval:boolean, turn:number, solid:boolean, bed?:number}} Prop
 *   Half sizes rx, rz. turn: radians around y for boxes. solid: blocks mowers right now. Its place in arena.props is its id.
 *   Two kinds sleep under the grass until the arena's event: `river` (Lava Basin, solid: lava runs through it) and `freeze` (Glacier
 *   Loop, solid: this circle is ice now, nothing is blocked).
 * @typedef {{x:number, z:number, rx:number, rz:number, pay:number, team:number}} Stall   team -1: open to everyone
 * @typedef {object} Arena
 * @property {string} key  id + '/' + size
 * @property {string} id
 * @property {string} size
 * @property {string} name
 * @property {'yard'|'park'|'golf'|'farm'|'frost'|'volcano'} theme  same names as THEMES in tools/original
 * @property {'rect'|'oval'|'blob'} shape
 * @property {string|null} event  the arena's own event, see ARENAS
 * @property {number} w  metres, x from -w/2 to w/2
 * @property {number} h  metres, z from -h/2 (top of the screen) to h/2
 * @property {number} W  cells per row
 * @property {number} H  rows
 * @property {number} N  cells. index = row * W + column
 * @property {Uint8Array} grass  0 nothing grows here, otherwise index into GRASS + 1 (always 1 in the versus modes)
 * @property {Uint8Array} what   WHAT.*
 * @property {Uint8Array} block  1 = a mower can not be here
 * @property {Uint8Array} bed    Big Garden: BEDS id, otherwise 0
 * @property {Float32Array} dist signed distance in metres to the nearest blocked cell, negative inside
 * @property {number} mowable    cells with grass
 * @property {Prop[]} props
 * @property {Stall[]} stalls
 * @property {{x:number,z:number,rx:number,rz:number}|null} shop  Big Garden: workshop mat
 * @property {{x:number,z:number}|null} heart  Big Garden: where Old Bramble grows
 * @property {{x:number,z:number}[]} spots  item bubbles
 * @property {{x:number,z:number}[]} golds  places for golden patches
 * @property {{x:number,z:number}[]} fence  outline, clockwise
 */

/** x, z and radii below are parts of the half size, `m` marks metres. `big`: 6 or more mowers, two stalls. */
export const ARENAS = {
  acre: {
    name: 'Rainbow Acre', theme: 'yard', shape: 'rect', event: 'sprinklers', hero: 'windmill',
    stalls: [[-0.29, -0.36], [0.29, 0.36]], small: [0, 0],
    build(b) {
      const r = b.w * 0.055;
      b.oval('water', -0.47, 0.43, r, r * 0.68);
      b.oval('water', 0.47, -0.43, r, r * 0.68);
      b.box('hedge', 0, -0.62, 4, 0.5);
      b.box('hedge', 0, 0.62, 4, 0.5);
    },
  },
  moat: {
    name: 'Meadow Moat', theme: 'park', shape: 'oval', event: 'ducks', hero: 'bandstand',
    stalls: [[0, -0.7], [0, 0.7]], small: [0, -0.7],
    build(b) {
      b.oval('water', 0, 0, b.X * 0.42, b.Z * 0.4);
      b.box('bridge', 0, 0, b.X * 0.44, 1.75);
      b.box('bridge', 0, 0, 1.75, b.Z * 0.43);
    },
  },
  greens: {
    name: 'Eagle Greens', theme: 'golf', shape: 'blob', event: 'golf', hero: 'clubhouse',
    stalls: [[-0.35, 0], [0.35, 0]], small: [0, 0],
    build(b) {
      for (const [x, z] of [[0, 0.56], [0, -0.56], [0.58, 0.4], [-0.58, -0.4], [-0.58, 0.44]]) b.oval('sand', x, z, b.w * 0.07, b.w * 0.043);
    },
  },
  ridge: {
    name: 'Harvest Ridge', theme: 'farm', shape: 'rect', event: 'stampede', hero: 'barn',
    stalls: [[-0.3, 0.26], [0.3, -0.26]], small: [0, 0],
    build(b) {
      b.box('hay', -0.64, 0, 0.5, 2.5);
      b.box('hay', 0.64, 0, 0.5, 2.5);
      b.box('hay', -0.3, -0.6, 2.5, 0.5);
      b.box('hay', 0.3, -0.7, 2.5, 0.5);
      b.box('hay', -0.3, 0.7, 2.5, 0.5);
      b.box('hay', 0.3, 0.6, 2.5, 0.5);
    },
  },
  glacier: {
    name: 'Glacier Loop', theme: 'frost', shape: 'rect', event: 'blizzard', hero: 'icePalace',
    stalls: [[-0.55, 0], [0.55, 0]], small: [-0.55, 0],
    build(b) {
      b.oval('ice', 0, 0, 7, 5);
      b.sleep('freeze', { x: 0, z: 0, rx: 8.1, rz: 5.8, oval: true });
      b.oval('snowman', 0, -0.66, 0.9, 0.9);
      b.oval('snowman', -0.5, 0.62, 0.9, 0.9);
      b.oval('snowman', 0.5, 0.62, 0.9, 0.9);
    },
  },
  lava: {
    name: 'Lava Basin', theme: 'volcano', shape: 'oval', event: 'river', hero: 'volcano',
    stalls: [[0, -0.6], [0, 0.64]], small: [0, -0.6],
    build(b) {
      b.oval('lava', -0.12, 0.08, b.w * 0.085, b.w * 0.06);
      b.oval('rock', 0.52, 0.42, 1.5, 1.3);
      b.oval('rock', 0.5, -0.46, 1.3, 1.5);
      b.oval('rock', -0.6, -0.3, 1.6, 1.3);
      // A crack from edge to edge through the pool. The grass above it stays until the lava comes.
      b.crack([[-1, 0.3], [-0.12, 0.08], [0.45, -0.04], [1, 0.14]], 1.1);
    },
  },
};
/** Big Garden themes. One layout, five sizes. */
export const GARDENS = {
  prism: { name: 'Prism Garden', theme: 'yard', hero: 'windmill' },
  orchard: { name: 'Orchard Acres', theme: 'farm', hero: 'barn' },
  tundra: { name: 'Tundra Expanse', theme: 'frost', hero: 'icePalace' },
  magma: { name: 'Magma Caldera', theme: 'volcano', hero: 'volcano' },
};

const SIZES = {
  s: [48, 36], m: [60, 44], l: [68, 50], xl: [76, 56],
  f1: [60, 36], f2: [68, 44], f3: [84, 52],
  g1: [48, 36], g2: [60, 44], g3: [70, 52], g4: [80, 60], g5: [90, 66], g6: [96, 70], g8: [108, 80],
  porch: [36, 26],
};
/** Size of the field for a number of mowers. */
export function sizeFor(mode, mowers) {
  if (mode === 'lobby') return 'porch';
  if (mode === 'feud') return mowers <= 2 ? 'f1' : mowers <= 4 ? 'f2' : 'f3';
  if (mode === 'garden') return mowers <= 1 ? 'g1' : mowers <= 6 ? 'g' + mowers : 'g8';
  return mowers <= 3 ? 's' : mowers <= 5 ? 'm' : mowers === 6 ? 'l' : 'xl';
}

/** @returns {Arena} a new arena. Its block, dist and props change when walls break or gates open, so build one per match. */
export function buildArena(id, size) {
  const [w, h] = SIZES[size] ?? SIZES.s;
  const W = w / CELL, H = h / CELL, N = W * H, X = w / 2, Z = h / 2;
  const garden = size[0] === 'g', feud = size[0] === 'f', lobby = size === 'porch';
  const def = garden ? GARDENS[id] ?? GARDENS.prism : ARENAS[id] ?? ARENAS.acre;
  const shape = garden || feud || lobby ? 'rect' : def.shape;
  const a = {
    key: id + '/' + size, id, size, name: lobby ? 'Front Lawn' : def.name, theme: def.theme, shape, event: garden || feud || lobby ? null : def.event, hero: def.hero ?? 'windmill',
    w, h, W, H, N, grass: new Uint8Array(N).fill(1), what: new Uint8Array(N), block: new Uint8Array(N), bed: new Uint8Array(N), dist: new Float32Array(N),
    mowable: 0, props: [], stalls: [], shop: null, heart: null, spots: [], golds: [], fence: [],
  };
  for (let i = 0; i < N; i++) if (!inShape(shape, cx(a, i) / X, cz(a, i) / Z)) paint(a, i, WHAT.out);

  const b = {
    w, h, X, Z,
    put(kind, x, z, rx, rz, oval, more) {
      const p = { kind, x: snap(x * X), z: snap(z * Z), rx, rz, oval, turn: 0, solid: SOLID.has(WHAT[kind]), ...more };
      a.props.push(p);
      for (const i of cellsOf(a, p)) if (a.what[i] !== WHAT.out) paint(a, i, WHAT[kind]);
      return p;
    },
    oval: (kind, x, z, rx, rz) => b.put(kind, x, z, rx, rz, true),
    box: (kind, x, z, rx, rz, more) => b.put(kind, x, z, rx, rz, false, more),
    sleep: (kind, p) => a.props.push({ kind, turn: 0, oval: false, solid: false, ...p }),
    crack(points, half) {
      for (let k = 1; k < points.length; k++) {
        const [[x0, z0], [x1, z1]] = [points[k - 1], points[k]].map(([x, z]) => [x * X, z * Z]), l = Math.hypot(x1 - x0, z1 - z0);
        b.sleep('river', { x: round((x0 + x1) / 2), z: round((z0 + z1) / 2), rx: round(l / 2 + 0.4), rz: half, turn: Math.atan2(z0 - z1, x1 - x0) });
      }
    },
  };
  const stall = (x, z, pay = 1, team = -1) => {
    const s = { x: snap(x), z: snap(z), ...STALL, pay, team };
    a.stalls.push(s);
    for (const i of cellsOf(a, { ...s, oval: false })) paint(a, i, WHAT.rug);
  };

  if (garden) layoutGarden(a, b, stall);
  else if (feud) {
    const wet = { yard: 'water', park: 'water', golf: 'sand', farm: 'hedge', frost: 'ice', volcano: 'lava' }[def.theme];
    b.oval(wet, -0.52, -0.52, 3.6, 2.4);
    b.oval(wet, 0.52, 0.52, 3.6, 2.4);
    b.box('hedge', -0.5, 0.5, 0.5, 2.5);
    b.box('hedge', 0.5, -0.5, 0.5, 2.5);
    stall(0, 0, 1.5);
    stall(-X + 4.5, 0, 1, 0);
    stall(X - 4.5, 0, 1, 1);
    // The picket fence stands on the grass and falls after a few seconds, so it blocks without changing the ground.
    const fence = { kind: 'picket', x: 0, z: 0, rx: 0.25, rz: Z, oval: false, turn: 0, solid: true };
    a.props.push(fence);
    for (const i of cellsOf(a, fence)) a.block[i] = 1;
  } else if (lobby) stall(0, 0);
  else {
    def.build(b);
    if (size === 's' || size === 'm') stall(def.small[0] * X, def.small[1] * Z);
    else for (const [x, z] of def.stalls) stall(x * X, z * Z);
  }
  measure(a);
  for (let i = 0; i < N; i++) if (a.grass[i]) a.mowable++;

  const ring = (n, part, room, phase) => {
    const out = [];
    for (let k = 0; k < n; k++) {
      const t = (k / n) * Math.PI * 2 + phase, x = Math.cos(t) * X * part, z = Math.sin(t) * Z * part;
      if (distAt(a, x, z) >= room && a.stalls.every((s) => Math.hypot(s.x - x, s.z - z) > room + 2.5)) out.push({ x: round(x), z: round(z) });
    }
    return out;
  };
  const wanted = { s: 3, m: 4, l: 6, xl: 6, f1: 3, f2: 4, f3: 6 }[size] ?? 0;
  if (wanted) {
    const all = ring(24, 0.66, 1.6, 0.2);
    for (let k = 0; k < wanted && all.length; k++) a.spots.push(all[Math.floor((k * all.length) / wanted)]);
    a.golds = feud ? [{ x: 0, z: round(-Z * 0.55) }, { x: 0, z: round(Z * 0.55) }] : ring(12, 0.45, 2.6, 0.1);
    if (!a.golds.length) a.golds = ring(16, 0.7, 2, 0);
  }
  if (shape === 'rect') a.fence = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => ({ x: x * (X + 0.3), z: z * (Z + 0.3) }));
  else
    for (let k = 0; k < 40; k++) {
      const t = (k / 40) * Math.PI * 2, r = shape === 'blob' ? blob(t) : 1;
      a.fence.push({ x: Math.cos(t) * r * (X + 0.4), z: Math.sin(t) * r * (Z + 0.4) });
    }
  return a;
}

/** Front lawn in the middle, four beds beside it, the Heart behind it. Each bed has one gate. */
function layoutGarden(a, b, stall) {
  const { X, Z } = b, col = snap(X * 0.38), top = snap(-Z * 0.25), gate = Math.min(2.2, Z * 0.11);
  for (let i = 0; i < a.N; i++) {
    const x = cx(a, i), z = cz(a, i);
    const core = (x / (X * 0.24)) ** 2 + ((z + Z * 0.64) / (Z * 0.32)) ** 2 < 1;
    const bed = x < -col ? (z > 0 ? 2 : 5) : x > col ? (z > 0 ? 3 : 4) : z > top ? 1 : core ? 7 : 6;
    a.bed[i] = bed;
    a.grass[i] = bed; // BEDS[bed - 1].grass + 1
  }
  const part = (x) => x / X, up = (z) => z / Z;
  b.box('hedge', part(-col), 0, 0.5, Z);
  b.box('hedge', part(col), 0, 0.5, Z);
  b.box('hedge', part(-(X + col) / 2), 0, (X - col) / 2, 0.5);
  b.box('hedge', part((X + col) / 2), 0, (X - col) / 2, 0.5);
  b.box('hedge', 0, up(top), col, 0.5);
  b.box('gate', part(-col), 0.5, 0.5, gate, { bed: 2 });
  b.box('gate', part(col), 0.5, 0.5, gate, { bed: 3 });
  b.box('gate', part(col), -0.125, 0.5, gate, { bed: 4 });
  b.box('gate', part(-col), -0.125, 0.5, gate, { bed: 5 });
  b.box('gate', 0, up(top), gate, 0.5, { bed: 6 });
  a.heart = { x: 0, z: round(-Z * 0.64) };
  // Something to drive around in every bed, by theme: a pond, a rock and a place where the rope gets caught.
  const wet = { yard: 'water', farm: 'hay', frost: 'ice', volcano: 'lava' }[a.theme], bx = (X + col) / 2, r = Math.max(1.7, X * 0.075);
  for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
    const x = sx * bx, z = sz * Z * 0.52, turn = sx * sz;
    if (wet === 'hay') b.box('hay', part(x + turn * r * 0.7), up(z - r * 1.5), r * 1.1, 0.5);
    else b.oval(wet, part(x + turn * r * 0.7), up(z - r * 1.5), r, r * 0.66);
    b.oval('rock', part(x - turn * r * 1.3), up(z + r * 1.5), 1.2, 1);
  }
  const side = Math.max(4.4, X * 0.17);
  stall(-side, Z * 0.36);
  a.shop = { x: snap(side), z: snap(Z * 0.36), ...MAT };
  for (const i of cellsOf(a, { ...a.shop, oval: false })) paint(a, i, WHAT.shop);
}

/** Start positions, facing the middle. slots: [{ team }] in slot order. */
export function homesFor(a, slots) {
  const n = slots.length, X = a.w / 2, Z = a.h / 2, face = (x, z) => ({ x: round(x), z: round(z), yaw: Math.atan2(-x, -z) });
  if (a.size[0] === 'g') return slots.map((_, k) => ({ x: round(((k + 0.5) / n - 0.5) * X * 0.62), z: round(Z - 2.6), yaw: Math.PI }));
  if (a.size[0] === 'f') {
    const seen = [0, 0], count = [0, 1].map((t) => slots.filter((s) => s.team === t).length);
    return slots.map(({ team }) => {
      const k = seen[team]++, step = Math.min(8, (a.h - 8) / Math.max(1, count[team]));
      const z = (k - (count[team] - 1) / 2) * step + (count[team] % 2 && k === (count[team] - 1) / 2 ? 4.2 : 0);
      return { x: round((team ? 1 : -1) * (X - 4)), z: round(z), yaw: team ? -Math.PI / 2 : Math.PI / 2 };
    });
  }
  return slots.map((_, k) => {
    const t = (k / n) * Math.PI * 2 + 0.4;
    for (let part = 0.98; part > 0.3; part -= 0.02) {
      const x = Math.cos(t) * X * part, z = Math.sin(t) * Z * part;
      if (distAt(a, x, z) >= 3.2 && X - Math.abs(x) >= 3.2 && Z - Math.abs(z) >= 3.2) return face(x, z);
    }
    return face(Math.cos(t) * X * 0.6, Math.sin(t) * Z * 0.6);
  });
}

/** Break a wall, drop the fence, open or close a gate. index: place in arena.props. Costs about 3 ms, so not every step. */
export function setProp(a, index, solid) {
  const p = a.props[index];
  if (!p || p.solid === solid) return false;
  p.solid = solid;
  const wakes = SLEEPER[p.kind];
  for (const i of cellsOf(a, p)) {
    if (!wakes) a.block[i] = solid ? 1 : SOLID.has(a.what[i]) && a.what[i] !== WHAT[p.kind] ? 1 : 0;
    else if (a.grass[i]) (a.what[i] = solid ? wakes : WHAT.grass), (a.block[i] = solid && SOLID.has(wakes) ? 1 : 0);
  }
  if (p.kind !== 'freeze') measure(a);
  return true;
}

/** Cells covered by an oval or box. Also for bombs, sprinklers and golden patches: { x, z, rx: r, rz: r, oval: true }. */
export function cellsOf(a, p) {
  const out = [], reach = Math.max(p.rx, p.rz) + CELL, c = Math.cos(p.turn || 0), s = Math.sin(p.turn || 0);
  const x0 = Math.max(0, Math.floor((p.x - reach + a.w / 2) / CELL)), x1 = Math.min(a.W - 1, Math.floor((p.x + reach + a.w / 2) / CELL));
  const z0 = Math.max(0, Math.floor((p.z - reach + a.h / 2) / CELL)), z1 = Math.min(a.H - 1, Math.floor((p.z + reach + a.h / 2) / CELL));
  for (let j = z0; j <= z1; j++)
    for (let i = x0; i <= x1; i++) {
      const dx = (i + 0.5) * CELL - a.w / 2 - p.x, dz = (j + 0.5) * CELL - a.h / 2 - p.z, u = (dx * c - dz * s) / p.rx, v = (dx * s + dz * c) / p.rz;
      if (p.oval ? u * u + v * v <= 1 : Math.abs(u) <= 1 && Math.abs(v) <= 1) out.push(j * a.W + i);
    }
  return out;
}

/** Signed distance to the nearest obstacle or edge in metres, smooth between cells. */
export function distAt(a, x, z) {
  const edge = Math.min(a.w / 2 - Math.abs(x), a.h / 2 - Math.abs(z));
  const u = Math.min(a.W - 1.001, Math.max(0, (x + a.w / 2) / CELL - 0.5)), v = Math.min(a.H - 1.001, Math.max(0, (z + a.h / 2) / CELL - 0.5));
  const i = Math.floor(u), j = Math.floor(v), fx = u - i, fz = v - j, k = j * a.W + i, d = a.dist;
  const inner = (d[k] * (1 - fx) + d[k + 1] * fx) * (1 - fz) + (d[k + a.W] * (1 - fx) + d[k + a.W + 1] * fx) * fz;
  return Math.min(edge, inner);
}

/** Push a circle out of everything solid. Changes p.x and p.z. @returns {number} how deep it was, 0 when free */
export function collide(a, p, r) {
  let deepest = 0;
  for (let k = 0; k < 4; k++) {
    const d = distAt(a, p.x, p.z);
    if (d >= r - 0.001) break;
    deepest = Math.max(deepest, r - d);
    let gx = distAt(a, p.x + 0.3, p.z) - distAt(a, p.x - 0.3, p.z), gz = distAt(a, p.x, p.z + 0.3) - distAt(a, p.x, p.z - 0.3);
    let l = Math.hypot(gx, gz);
    if (l < 1e-4) (gx = -p.x || 1), (gz = -p.z), (l = Math.hypot(gx, gz));
    p.x += (gx / l) * (r - d);
    p.z += (gz / l) * (r - d);
  }
  const X = a.w / 2 - r, Z = a.h / 2 - r;
  p.x = Math.min(X, Math.max(-X, p.x));
  p.z = Math.min(Z, Math.max(-Z, p.z));
  return deepest;
}
/** Surface under a point: WHAT.* */
export function surfaceAt(a, x, z) {
  const i = Math.floor((x + a.w / 2) / CELL), j = Math.floor((z + a.h / 2) / CELL);
  return i < 0 || j < 0 || i >= a.W || j >= a.H ? WHAT.out : a.what[j * a.W + i];
}
export const onRug = (s, x, z) => Math.abs(x - s.x) <= s.rx && Math.abs(z - s.z) <= s.rz;

// ---- helpers

const cx = (a, i) => ((i % a.W) + 0.5) * CELL - a.w / 2;
const cz = (a, i) => (Math.floor(i / a.W) + 0.5) * CELL - a.h / 2;
const snap = (v) => Math.round(v / CELL) * CELL;
const round = (v) => Math.round(v * 100) / 100;
const blob = (t) => (1 + 0.08 * Math.sin(3 * t)) / 1.08;
function inShape(shape, x, z) {
  if (shape === 'rect') return true;
  const r = shape === 'blob' ? blob(Math.atan2(z, x)) : 1;
  return x * x + z * z <= r * r;
}
function paint(a, i, what) {
  a.what[i] = what;
  a.grass[i] = 0;
  a.block[i] = SOLID.has(what) ? 1 : 0;
}

/** Exact distance transform (Felzenszwalb), once for free cells and once for blocked ones. */
function measure(a) {
  const out = squares(a, 1), inside = squares(a, 0);
  for (let i = 0; i < a.N; i++) a.dist[i] = a.block[i] ? -(Math.sqrt(inside[i]) * CELL - CELL / 2) : Math.min(99, Math.sqrt(out[i]) * CELL - CELL / 2);
}
function squares(a, target) {
  const { W, H, N } = a, far = 1e9, g = new Float64Array(N);
  for (let i = 0; i < N; i++) g[i] = a.block[i] === target ? 0 : far;
  const n = Math.max(W, H), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const line = (start, step, len) => {
    for (let q = 0; q < len; q++) f[q] = g[start + q * step];
    let k = 0;
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    for (let q = 1; q < len; q++) {
      let s;
      do {
        const r = v[k];
        s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r);
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < len; q++) {
      while (z[k + 1] < q) k++;
      g[start + q * step] = Math.min(far, (q - v[k]) ** 2 + f[v[k]]);
    }
  };
  for (let x = 0; x < W; x++) line(x, W, H);
  for (let y = 0; y < H; y++) line(y * W, 1, W);
  return g;
}
