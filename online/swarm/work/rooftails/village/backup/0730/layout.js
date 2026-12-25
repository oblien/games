// Stonebell Village: what stands where. Plain data, read by rules, bots, camera and by scene.js, which draws exactly these solids.
// Six terraces on a mountain side. A stream runs between the western terraces and the rest, x -9.5 to -7.
//
//            north, up the mountain
//   Mill Stream 0.3 | Bell Hill 1.6 | Dairy Hut 1.8
//   ----------------+---------------+---------------
//   Orchard     1.1 | Well Square 0 | Sheepfold 0.5
//            south, the village gate and the valley
//
// Yaw in degrees: 0 faces -z, 90 faces -x, 180 faces +z, -90 faces +x. `art` on a solid tells scene.js how to draw it, rules ignore it.

const door = (side, at, w = 1.2) => ({ side, at, w, kind: 'door' });
const window = (side, at, w = 1.2, y = 0.85, h = 0.8) => ({ side, at, w, kind: 'window', y, h });
const arch = (side, at, w = 2.2, h = 2.4) => ({ side, at, w, h, kind: 'arch' });

const zones = [
  { id: 'square', name: 'Well Square', rect: [-8.3, -7.6, 7.85, 14], y: 0 },
  { id: 'orchard', name: 'Orchard Terrace', rect: [-21, -6.4, -8.3, 14], y: 1.1 },
  { id: 'fold', name: 'Sheepfold', rect: [7.85, -6.5, 21, 14], y: 0.5 },
  { id: 'hill', name: 'Bell Hill', rect: [-8.3, -21, 8.5, -7.6], y: 1.6 },
  { id: 'mill', name: 'Mill Stream', rect: [-21, -21, -8.3, -6.4], y: 0.3 },
  { id: 'dairy', name: 'Dairy Hut', rect: [8.5, -21, 21, -6.5], y: 1.8 },
];
const [SQUARE, ORCHARD, FOLD, HILL, MILL, DAIRY] = [0, 1, 2, 3, 4, 5], Y = zones.map((z) => z.y);

/** The stream winds. Banks as x for a z. Water lies at WATER, falling below killY puts a cat back on land. */
export const bend = (z) => 0.35 * Math.sin(z * 0.3 + 0.6);
export const LEFT = (z) => -9.5 + bend(z), RIGHT = (z) => -7.15 + bend(z), WATER = -0.5;

/** Chimneys over the fires: middle and top. The scene builds them, look.js lets them smoke */
export const CHIMNEYS = [{ zone: 0, x: 1.95, z: 13, y: 5.3 }, { zone: 1, x: -19.6, z: 12.2, y: 6.5 }, { zone: 3, x: -5.4, z: -16.6, y: 6.6 }, { zone: 4, x: -14.7, z: -11.4, y: 5.8 }, { zone: 5, x: 19.1, z: -16.6, y: 6.8 }];

const floors = [
  // Flat ground, up to the straight part of the banks
  { rect: [-6.6, -7.6, 7.6, 14], y: Y[SQUARE], surface: 'stone' },
  { rect: [-21, -6.4, -10, 14], y: Y[ORCHARD], surface: 'grass' },
  { rect: [7.6, -6.5, 21, 14], y: Y[FOLD], surface: 'grass' },
  { rect: [-6.6, -21, 8.5, -7.6], y: Y[HILL], surface: 'grass' },
  { rect: [-21, -21, -10, -6.4], y: Y[MILL], surface: 'dirt' },
  { rect: [8.5, -21, 21, -6.5], y: Y[DAIRY], surface: 'grass' },
];
const solids = [], shutters = [];
for (let z = -21; z < 14; z += 5) {
  const mid = z + 2.5, cut = z < -7.6 && z + 5 > -7.6 ? -7.6 : z < -6.4 && z + 5 > -6.4 ? -6.4 : null;
  for (const [a, b] of cut === null ? [[z, z + 5]] : [[z, cut], [cut, z + 5]]) {
    floors.push({ rect: [-6.6 - 0.9 + (RIGHT(mid) + 7.5), a, -6.6, b], y: a >= -7.6 ? Y[SQUARE] : Y[HILL], surface: 'grass' });
  }
  for (const [a, b] of z < -6.4 && z + 5 > -6.4 ? [[z, -6.4], [-6.4, z + 5]] : [[z, z + 5]]) floors.push({ rect: [-10, a, LEFT(mid), b], y: a >= -6.4 ? Y[ORCHARD] : Y[MILL], surface: 'grass' });
}

const solid = (art, x, z, w, d, y, h, more = {}) => void solids.push({ x, y, z, w, h, d, tag: 'stone', art, ...more });
/** Dry stone wall that holds a terrace: its top is level with the upper ground, so cats can stand on it */
const terrace = (x0, z0, x1, z1, low, high) => solid('terrace', (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, low, high - low);
/** Free-standing dry stone wall, a cat can balance on it */
const wall = (x0, z0, x1, z1, y, h = 0.8, art = 'drystone') => solid(art, (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y, h);
/** Wooden fence. Water passes */
const fence = (x0, z0, x1, z1, y, h = 0.85, art = 'fence') => solid(art, (x0 + x1) / 2, (z0 + z1) / 2, Math.max(0.12, x1 - x0), Math.max(0.12, z1 - z0), y, h, { tag: 'rail' });
const hedge = (x0, z0, x1, z1, y, h = 1.9) => solid('hedge', (x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, y, h, { tag: 'wall' });
const tree = (art, x, z, y, size = 1, r = 0.17) => solid(art, x, z, r * 2, r * 2, y, 2.2 * size, { tag: 'wall', size });
const rock = (x, z, w, d, y, h, yaw = 0) => solid('rock', x, z, w, d, y, h, { yaw });
/** Stairs: walked as a ramp. Low cheek walls on both sides keep cats from crawling in from the side */
function stairs(x0, z0, x1, z1, y, y1, axis, surface = 'stone', cheeks = true) {
  floors.push({ rect: [x0, z0, x1, z1], y, y1, axis, surface });
  if (!cheeks) return;
  const [a0, a1] = axis === 'z' ? [z0, z1] : [x0, x1], n = 3, low = Math.min(y, y1);
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n, top = Math.max(y + ((y1 - y) * i) / n, y + ((y1 - y) * (i + 1)) / n) + 0.12;
    for (const s of [0, 1]) {
      if (axis === 'z') solid('cheek', s ? x1 + 0.13 : x0 - 0.13, (a + b) / 2, 0.26, b - a, low, top - low);
      else solid('cheek', (a + b) / 2, s ? z1 + 0.13 : z0 - 0.13, b - a, 0.26, low, top - low);
    }
  }
}
/** Bridge over the stream with railings */
function bridge(z0, z1, x0, x1, y, y1, rails = true) {
  floors.push({ rect: [x0, z0, x1, z1], y, y1, axis: 'x', surface: 'wood' });
  if (rails) for (const z of [z0 + 0.06, z1 - 0.06]) for (let i = 0; i < 2; i++) { const a = x0 + 0.35 + ((x1 - x0 - 0.7) * i) / 2, b = a + (x1 - x0 - 0.7) / 2, h = y + ((y1 - y) * ((a + b) / 2 - x0)) / (x1 - x0); solid('railing', (a + b) / 2, z, b - a, 0.1, h - 0.15, 0.95, { tag: 'rail' }); }
}
/** Gate across a way between two zones, only there while one of them is closed */
const gate = (a, b, x, z, y, wide, along) => shutters.push({ x, y, z, w: along === 'x' ? wide : 0.18, h: 2.5, d: along === 'x' ? 0.18 : wide, zones: [a, b], art: 'gate' });

// ---- ways between the terraces -----------------------------------------------------------------------------------
bridge(0.1, 2.5, -9.75, -6.5, Y[ORCHARD], Y[SQUARE]);
bridge(9.6, 11.6, -10.1, -6.9, Y[ORCHARD], Y[SQUARE]);
floors.push({ rect: [-10.1, -3.75, -6.9, -3.2], y: Y[ORCHARD], y1: Y[SQUARE], axis: 'x', surface: 'wood' }); // the log
bridge(-18.9, -16.7, -10.4, -6.6, Y[MILL], Y[HILL]);
bridge(-9.75, -8.15, -10.8, -7.2, Y[MILL], Y[HILL]);
gate(SQUARE, ORCHARD, -8.3, 1.3, 0.5, 2.4, 'z');
gate(SQUARE, ORCHARD, -8.3, 10.6, 0.4, 2, 'z');
gate(HILL, MILL, -8.3, -17.8, 0.9, 2.2, 'z');
gate(HILL, MILL, -8.3, -8.95, 1.1, 1.6, 'z');
stairs(-1.3, -7.6, 1.3, -4.1, Y[HILL], Y[SQUARE], 'z');
stairs(5.2, -7.6, 6.9, -4.3, Y[HILL], Y[SQUARE], 'z');
gate(SQUARE, HILL, 0, -7.6, 1.55, 2.6, 'x');
gate(SQUARE, HILL, 6.05, -7.6, 1.55, 1.7, 'x');
stairs(6.3, -2.6, 7.6, -0.2, Y[SQUARE], Y[FOLD], 'x');
stairs(6.3, 5.7, 7.6, 7.7, Y[SQUARE], Y[FOLD], 'x');
gate(SQUARE, FOLD, 7.85, -1.4, 0.45, 2.4, 'z');
gate(SQUARE, FOLD, 7.85, 6.7, 0.45, 2, 'z');
stairs(-16.2, -8.5, -13.8, -6.4, Y[MILL], Y[ORCHARD], 'z');
stairs(-20.4, -8.4, -18.8, -6.4, Y[MILL], Y[ORCHARD], 'z');
gate(ORCHARD, MILL, -15, -6.4, 1.05, 2.4, 'x');
gate(ORCHARD, MILL, -19.6, -6.4, 1.05, 1.6, 'x');
stairs(12.6, -6.5, 15, -3.3, Y[DAIRY], Y[FOLD], 'z');
stairs(18.7, -6.5, 20.4, -3.5, Y[DAIRY], Y[FOLD], 'z');
gate(FOLD, DAIRY, 13.8, -6.5, 1.75, 2.4, 'x');
gate(FOLD, DAIRY, 19.55, -6.5, 1.75, 1.7, 'x');
stairs(7.4, -13.8, 8.5, -11.2, Y[HILL], Y[DAIRY], 'x', 'stone', false);
stairs(7.4, -19.6, 8.5, -17.8, Y[HILL], Y[DAIRY], 'x', 'stone', false);
gate(HILL, DAIRY, 8.5, -12.5, 1.75, 2.6, 'z');
gate(HILL, DAIRY, 8.5, -18.7, 1.75, 1.8, 'z');
// Whole borders are closed as well, high enough that nobody glides into a closed zone. scene.js draws nothing for these.
zones.forEach((p, a) => zones.forEach((q, b) => {
  if (b <= a) return;
  const [x0, x1] = [Math.max(p.rect[0], q.rect[0]), Math.min(p.rect[2], q.rect[2])], [z0, z1] = [Math.max(p.rect[1], q.rect[1]), Math.min(p.rect[3], q.rect[3])];
  if (Math.abs(x1 - x0) < 0.01 && z1 - z0 > 0.5) shutters.push({ x: x0, y: -1, z: (z0 + z1) / 2, w: 0.1, h: 8, d: z1 - z0, zones: [a, b], art: 'air' });
  if (Math.abs(z1 - z0) < 0.01 && x1 - x0 > 0.5) shutters.push({ x: (x0 + x1) / 2, y: -1, z: z0, w: x1 - x0, h: 8, d: 0.1, zones: [a, b], art: 'air' });
}));

// ---- terrace walls ---------------------------------------------------------------------------------------------------
terrace(-7.4, -7.9, -1.56, -7.35, Y[SQUARE], Y[HILL]);
terrace(1.56, -7.9, 4.94, -7.35, Y[SQUARE], Y[HILL]);
terrace(7.16, -7.9, 8.75, -7.35, Y[SQUARE], Y[HILL]);
terrace(7.35, -7.35, 7.9, -2.86, Y[SQUARE], Y[FOLD]);
terrace(7.35, 0.06, 7.9, 5.44, Y[SQUARE], Y[FOLD]);
terrace(7.35, 7.96, 7.9, 14, Y[SQUARE], Y[FOLD]);
terrace(-18.54, -6.65, -16.46, -6.15, Y[MILL], Y[ORCHARD]);
terrace(-21, -6.65, -20.66, -6.15, Y[MILL], Y[ORCHARD]);
terrace(-13.54, -6.65, -9.7, -6.15, Y[MILL], Y[ORCHARD]);
terrace(8.25, -6.8, 12.34, -6.25, Y[FOLD], Y[DAIRY]);
terrace(15.26, -6.8, 18.44, -6.25, Y[FOLD], Y[DAIRY]);
terrace(20.66, -6.8, 21, -6.25, Y[FOLD], Y[DAIRY]);
// Things on top of the borders. They break the view from terrace to terrace
wall(7.4, -6.4, 7.85, -2.9, Y[FOLD], 0.75);
hedge(7.35, 0.2, 7.95, 5.3, Y[FOLD], 1.5);
wall(-7.1, -8, -1.7, -7.5, Y[HILL], 0.55);
fence(1.7, -7.75, 4.9, -7.63, Y[HILL], 0.8);
fence(-13.4, -6.5, -10, -6.38, Y[ORCHARD], 0.8);
wall(8.4, -10.9, 8.85, -6.9, Y[DAIRY], 1.1);
wall(8.4, -17.5, 8.85, -14.1, Y[DAIRY], 1.1);
fence(15.4, -6.6, 18.3, -6.48, Y[DAIRY], 0.8);

// ---- rim of the map ----------------------------------------------------------------------------------------------------
// South: low walls and a look over the valley. The gate in the middle is where the Patrol comes in.
wall(-21, 13.7, -9.6, 14.1, Y[ORCHARD], 0.7);
wall(-7.3, 13.7, -5.6, 14.1, Y[SQUARE], 0.95);
wall(-1.2, 13.75, 0.4, 14.1, Y[SQUARE], 0.95);
wall(7.9, 13.7, 21, 14.1, Y[FOLD], 0.7);
solid('village gate', -3.4, 14.2, 4.4, 0.4, 0, 2.6, { tag: 'wall' });
// West
wall(-21.2, -6.1, -20.8, 7.6, Y[ORCHARD], 0.8);
solid('cliff', -21.4, -13.7, 1, 15, 0, 4, { tag: 'wall' });
// North: the mountain
solid('cliff', -15.2, -21.4, 12.6, 1, 0, 4.6, { tag: 'wall' });
solid('cliff', 0.6, -21.4, 16.4, 1, 1, 4.8, { tag: 'wall' });
solid('cliff', 14.9, -21.4, 12.8, 1, 1.4, 4.4, { tag: 'wall' });
// East
solid('cliff', 21.4, -13.9, 1, 15.4, 1, 4.2, { tag: 'wall' });
fence(20.85, -6.2, 20.97, 5.9, Y[FOLD], 0.95);

// ---- Well Square ---------------------------------------------------------------------------------------------------------
solid('well', -0.6, 2.2, 1.5, 1.5, 0, 0.72, { round: 1.5 });
for (const s of [-1, 1]) solid('hidden', -0.6 + s * 0.82, 2.2, 0.16, 0.16, 0, 2.3, { tag: 'wall' });
solid('linden', -4.3, 7.2, 0.62, 0.62, 0, 3.4, { tag: 'wall', size: 1.5 });
solid('ring', -4.3, 7.2, 2.1, 2.1, 0, 0.42);
solid('hearth', 1.95, 13.24, 1.5, 0.52, 0, 2.9, { tag: 'wall' });
rock(-6.2, -6.7, 1, 0.9, 0, 0.8, 20);
wall(-6.95, 2.7, -6.7, 9.2, Y[SQUARE], 0.5);
solid('logs', -3.6, -7, 2.4, 0.62, 0, 1.05);

// ---- Orchard Terrace -----------------------------------------------------------------------------------------------------
tree('apple', -18.7, -3.5, Y[ORCHARD], 1);
tree('apple', -15.4, -2.2, Y[ORCHARD], 1.12);
tree('apple', -11.9, -3.9, Y[ORCHARD], 0.95);
tree('apple', -18.8, 2.1, Y[ORCHARD], 1.08);
tree('apple', -13, 5.9, Y[ORCHARD], 1.15);
tree('apple', -10.6, 13, Y[ORCHARD], 0.9);
solid('oven', -19.8, 12.55, 0.95, 1.05, Y[ORCHARD], 2.9, { tag: 'wall' });
rock(-10.7, -5.6, 0.9, 0.8, Y[ORCHARD], 0.6, 30);
fence(-16.9, 5.72, -14.4, 5.84, Y[ORCHARD], 0.8);

// ---- Sheepfold -----------------------------------------------------------------------------------------------------------
fence(15.4, -2.6, 18.2, -2.48, Y[FOLD], 0.9);
fence(15.34, -2.6, 15.46, -0.6, Y[FOLD], 0.9);
fence(15.34, 0.9, 15.46, 3.2, Y[FOLD], 0.9);
fence(15.4, 3.14, 18.6, 3.26, Y[FOLD], 0.9);
solid('haystack', 11, 10.9, 1.9, 1.9, Y[FOLD], 2.2, { tag: 'wall', round: 1.9 });
tree('pine', 9.3, 9.3, Y[FOLD], 1.2, 0.2);
rock(20.1, 5, 1.1, 1.2, Y[FOLD], 0.9, 15);

// ---- Bell Hill -------------------------------------------------------------------------------------------------------------
solid('tower', 3.1, -18.4, 3, 3, Y[HILL], 9.4, { tag: 'wall' });
solid('stove corner', -5.72, -16.35, 0.7, 0.8, Y[HILL], 2.9, { tag: 'wall' });
tree('birch', -5.9, -9.6, Y[HILL], 1.15, 0.13);
tree('pine', 6.9, -9.2, Y[HILL], 1.1, 0.2);
rock(7.5, -16.2, 1, 1.4, Y[HILL], 1.2, 10);

// ---- Mill Stream ---------------------------------------------------------------------------------------------------------
solid('millstone', -11, -11.55, 1.25, 1.25, Y[MILL], 0.62, { round: 1.25 });
solid('wheel', -9.02, -12.5, 0.62, 3.2, -1, 3.4, { tag: 'wall' });
solid('mill hearth', -14.98, -10.75, 0.6, 1.1, Y[MILL], 2.9, { tag: 'wall' });
tree('willow', -10.15, -7.2, Y[MILL], 1.05, 0.2);
rock(-20.3, -15.7, 1.1, 1.2, Y[MILL], 1, 25);
rock(-10.4, -20.3, 1.2, 0.9, Y[MILL], 0.9, -10);

// ---- Dairy Hut -------------------------------------------------------------------------------------------------------------
solid('dairy hearth', 19.4, -16.2, 0.56, 1.1, Y[DAIRY], 2.9, { tag: 'wall' });
tree('birch', 11.6, -7.6, Y[DAIRY], 1.05, 0.13);
tree('pine', 20, -8.1, Y[DAIRY], 1.05, 0.2);
rock(9.7, -20.1, 1.3, 1, Y[DAIRY], 1.1, 12);
solid('logs', 12.6, -20.55, 2.6, 0.62, Y[DAIRY], 1.05);

const rooms = [
  { id: 'tavern', name: 'The Grumpy Goat', zone: SQUARE, x: 3.9, z: 11.1, y: Y[SQUARE], w: 6.4, d: 4.8, t: 0.22, style: 'tavern', openings: [door('n', -2.1), door('w', -1.3), window('n', 2.05), window('e', 0.2, 1)] },
  { id: 'kitchen', name: 'Farmhouse Kitchen', zone: ORCHARD, x: -17.6, z: 10.6, y: Y[ORCHARD], w: 5.4, d: 5, t: 0.22, style: 'farm', openings: [door('n', 1.5), door('e', -0.9), window('n', -1.95, 1), window('w', -0.7, 1.3)] },
  { id: 'barn', name: 'Hay Barn', zone: FOLD, x: 17.4, z: 9.6, y: Y[FOLD], w: 5.6, d: 6.4, h: 3.3, t: 0.2, style: 'barn', openings: [arch('w', -1.7), door('n', 1.7), window('e', 1.3, 1.2), window('e', -1.3, 1.2)] },
  { id: 'keeper', name: "Bell Keeper's Room", zone: HILL, x: -3.6, z: -17.9, y: Y[HILL], w: 5, d: 4.4, t: 0.22, style: 'keeper', openings: [door('s', 1.5), door('e', -0.6), window('s', -1.9, 1), window('w', -0.4, 1)] },
  { id: 'mill', name: 'The Old Mill', zone: MILL, x: -12.6, z: -12.5, y: Y[MILL], w: 5.4, d: 4.8, t: 0.22, style: 'mill', openings: [door('s', -1.1), door('w', 0.1), window('s', 1.5, 1), window('e', -1.5, 1)] },
  { id: 'dairy', name: 'Cheese Cellar', zone: DAIRY, x: 17.2, z: -17.6, y: Y[DAIRY], w: 5, d: 4.4, t: 0.22, style: 'dairy', openings: [door('w', 1.1), door('s', 0.9), window('w', -1.1, 0.9), window('e', -0.7, 0.9)] },
];
// Pitched roofs above the ceilings: two steps each, so whoever lands up there slides off like on the drawn roof
for (const r of rooms) {
  const t = r.t, top = r.y + (r.h ?? 2.9) + 0.2, alongX = ['tavern', 'farm', 'mill'].includes(r.style), W = r.w + 2 * t, D = r.d + 2 * t;
  for (const [share, lift] of [[0.62, 0], [0.26, 0.62]]) solids.push({ x: r.x, y: top + lift, z: r.z, w: alongX ? W : W * share, h: 0.62, d: alongX ? D * share : D, tag: 'roof', art: 'hidden' });
}

const o = { opt: true };
export default {
  id: 'village',
  bounds: [-21.6, -21.6, 21.6, 14.6],
  killY: -0.95,
  zones,
  floors,
  rooms,
  solids,
  shutters,
  scenes: {
    /** Corner of the hay loft */
    loft: { pieces: [['bale', -0.55, 0.3, 0], ['bale', 0.6, 0.34, 4], ['catbed', -0.5, 0.3, 0, { on: 0 }], ['sack', -0.7, -0.42, 12], ['basket', 0.1, -0.5, 0, o], ['lantern', 0.7, 0.3, 0, { on: 1 }], ['hat', 0.32, 0.36, 0, { on: 1, opt: true }]] },
    /** Weaver's corner, against a wall */
    weaver: { wall: true, pieces: [['cabinet', -0.5, -0.48, 0], ['stool', -0.5, -1.22, 0], ['tv', 0.62, -0.42, -14], ['basket', 0.62, -1.05, 0], ['catbed', -1.3, -0.5, 0, o]] },
    /** Picking apples: ladder of crates under a tree */
    picking: { pieces: [['crate', -0.45, 0, 6], ['crate', 0.42, 0.06, -4], ['basket', 0, -0.62, 0], ['hat', 0.42, 0.06, 0, { on: 1 }], ['basket', -0.98, -0.3, 0, o], ['stool', 0.72, -0.56, 0, o]] },
    /** Next to a fire */
    fireside: { pieces: [['chair', 0, 0.3, 180], ['catbed', 0.1, -0.55, 0], ['bucket', 0.62, 0.1, 0], ['boots', -0.52, -0.2, 200, o], ['books', -0.5, 0.42, 30, o]] },
    /** Barrels and crates along the side of a house */
    cellarwall: { wall: true, pieces: [['barrel', -1.05, -0.33, 0], ['barrel', -0.38, -0.33, 0], ['crate', 0.36, -0.31, 0], ['lantern', 0.36, -0.31, 0, { on: 2 }], ['sack', 1.02, -0.24, -8], ['bucket', -0.72, -0.86, 0, o], ['cabbage', 0.95, -0.72, 0, o]] },
    /** Feeding place at the pens */
    feeding: { pieces: [['cooler', 0, 0, 0], ['bale', 1.18, 0.05, 8], ['bucket', -0.82, 0.05, 0], ['sack', 1.1, -0.75, 20, o], ['bucket', -0.76, -0.45, 0, o]] },
    /** Cheese and churns against a wall */
    cheese: { wall: true, pieces: [['shelf', -0.52, -0.22, 0], ['shelf', 0.5, -0.22, 0], ['fan', 1.24, -0.22, 0], ['trash', 1.26, -0.72, 0, o], ['loaf', 0.16, -0.78, 20, o], ['trash', -1.26, -0.27, 0]] },
  },
  places: [
    // Well Square: tavern inside, then outside
    { v: 'counter', x: 5.22, z: 12.3, yaw: 0 }, { v: 'dining', x: 4.5, z: 10.05, yaw: 0 }, { v: 'dining', x: 2.45, z: 12.02, yaw: 90 }, { v: 'porch', x: 4.05, z: 8.48, yaw: 0 }, { v: 'cellarwall', x: 0.48, z: 12.15, yaw: 90 },
    { v: 'stall', x: -4.4, z: -3.2, yaw: 0 }, { v: 'stall', x: 3.5, z: -2.3, yaw: 0 }, { v: 'storage', x: 7.35, z: 2.9, yaw: 90 }, { v: 'dining', x: 3.6, z: 4.6, yaw: 20 }, { v: 'utility', x: -6.7, z: 4.5, yaw: -90 },
    // Orchard Terrace
    { v: 'lowtable', x: -17.2, z: 10.9, yaw: 0 }, { v: 'shelfwall', x: -17.1, z: 13.1, yaw: 0 }, { v: 'porch', x: -18.45, z: 7.88, yaw: 0 }, { v: 'garden', x: -12.5, z: 11.6, yaw: 0 }, { v: 'garden', x: -16.6, z: 1.2, yaw: 0 }, { v: 'dining', x: -12.2, z: 0.6, yaw: 15 }, { v: 'picking', x: -18.4, z: -1.6, yaw: 200 }, { v: 'picking', x: -11.4, z: 4.2, yaw: 70 },
    // Sheepfold
    { v: 'workyard', x: 17.9, z: 9, yaw: 0 }, { v: 'storage', x: 17.3, z: 12.8, yaw: 0 }, { v: 'loft', x: 15.6, z: 11, yaw: -90 }, { v: 'weaver', x: 16.4, z: 6.2, yaw: 0 }, { v: 'utility', x: 14.4, z: 11.1, yaw: 90 }, { v: 'workyard', x: 10.2, z: -3.6, yaw: 0 }, { v: 'nook', x: 11.4, z: 6.7, yaw: 30 }, { v: 'feeding', x: 17.7, z: 2.1, yaw: 180 }, { v: 'feeding', x: 17.3, z: -1.8, yaw: 0 }, { v: 'storage', x: 10.3, z: 13.7, yaw: 0 },
    // Bell Hill
    { v: 'shelfwall', x: -3.7, z: -20.1, yaw: 180 }, { v: 'nook', x: -4.1, z: -17.7, yaw: 180 }, { v: 'porch', x: -4.3, z: -15.48, yaw: 180 }, { v: 'garden', x: 4.2, z: -14.7, yaw: 180 }, { v: 'stall', x: -3.8, z: -11.6, yaw: 180 }, { v: 'nook', x: 4.6, z: -9.8, yaw: 40 }, { v: 'cellarwall', x: 6.3, z: -20.85, yaw: 180 }, { v: 'dining', x: 3, z: -11.7, yaw: 65 },
    // Mill Stream
    { v: 'bigroom', x: -12.6, z: -14.9, yaw: 180 }, { v: 'storage', x: -18, z: -20.8, yaw: 180 }, { v: 'workyard', x: -17.6, z: -11.4, yaw: 90 }, { v: 'washroom', x: -13.2, z: -20.8, yaw: 180 }, { v: 'utility', x: -12.7, z: -15.12, yaw: 0 }, { v: 'cellarwall', x: -12.1, z: -6.65, yaw: 0 }, { v: 'storage', x: -20.85, z: -11.4, yaw: -90 },
    // Dairy Hut
    { v: 'coldroom', x: 17.7, z: -19.8, yaw: 180 }, { v: 'coldroom', x: 11.6, z: -14.8, yaw: 0 }, { v: 'lowtable', x: 16.6, z: -17.2, yaw: 0 }, { v: 'washroom', x: 8.85, z: -9, yaw: -90 }, { v: 'porch', x: 16.3, z: -15.18, yaw: 180 }, { v: 'cheese', x: 20.85, z: -11.5, yaw: 90 }, { v: 'stall', x: 16.6, z: -8.6, yaw: 180 },
  ],
  singles: [
    { kind: 'wanderer', x: 2.2, z: 0.4, yaw: 40 }, { kind: 'wanderer', x: -14.4, z: 3.6, yaw: 140 }, { kind: 'wanderer', x: 12.6, z: 1, yaw: 80 }, { kind: 'wanderer', x: 0.4, z: -12.6, yaw: 0 }, { kind: 'wanderer', x: -17.4, z: -16.6, yaw: 0 }, { kind: 'wanderer', x: 14.2, z: -10.6, yaw: 0 },
    { kind: 'cart', x: -4.9, z: -0.4, yaw: 100 }, { kind: 'machine', x: -10.6, z: 8, yaw: 90 }, { kind: 'machine', x: -6.5, z: 13.2, yaw: 0 }, { kind: 'machine', x: 19.76, z: 10.75, yaw: 90 }, { kind: 'tv', x: 6.6, z: 9.4, yaw: 50 }, { kind: 'tv', x: -1.7, z: -16.4, yaw: 60 }, { kind: 'sign', x: 1.9, z: -0.6, yaw: 200 },
    { kind: 'lantern', x: 2.75, z: 8.34, y: 1.5, yaw: 0, hook: true }, { kind: 'lantern', x: -15.25, z: 7.74, y: 2.6, yaw: 0, hook: true }, { kind: 'lantern', x: 14.06, z: 9.4, y: 2, yaw: 0, hook: true }, { kind: 'lantern', x: -1.3, z: -15.34, y: 3.1, yaw: 0, hook: true }, { kind: 'lantern', x: -12.85, z: -9.74, y: 1.8, yaw: 0, hook: true }, { kind: 'lantern', x: 14.34, z: -15.6, y: 3.3, yaw: 0, hook: true },
  ],
  lanes: [
    [[-3.4, 13], [-2.6, 9], [-2.4, 5], [-0.2, 4.2], [1.2, 1.6], [0, -1.6], [0, -7.6], [0, -13]], [[-8.3, 1.3], [-4, 2], [-0.6, 4.2]], [[1.2, 1.6], [4.6, -0.8], [7.8, -1.4]], [[-0.2, 4.2], [1.8, 7.2], [6.9, 6.7]], [[-8.3, 10.6], [-5, 9.6], [-2.6, 9]],
    [[-15, -6.4], [-14.6, -1], [-14.4, 7], [-9.8, 10.6]], [[-14.6, 0], [-9.8, 1.3]], [[13.8, -3.4], [13.2, 2], [12.6, 7.9], [14.6, 7.9]], [[7.8, -1.4], [13.4, 0.2]], [[7.8, 6.7], [13, 4.6]],
    [[0, -13], [-7, -17.8]], [[0, -13], [8.5, -12.5], [13.8, -10.6], [13.8, -6.5]], [[-15, -8.4], [-16.6, -14.6], [-10, -17.8]],
  ],
  warm: [{ x: 2.9, y: 0, z: 12.95, zone: SQUARE }, { x: -19.1, y: 1.1, z: 12.2, zone: ORCHARD }, { x: 15.2, y: 0.5, z: 6.9, zone: FOLD }, { x: -5, y: 1.6, z: -16.3, zone: HILL }, { x: -14.3, y: 0.3, z: -10.7, zone: MILL }, { x: 18.8, y: 1.8, z: -16.2, zone: DAIRY }],
  bells: [{ x: 2.9, y: 1.6, z: -16.2, yaw: 0, zone: HILL }, { x: -20, y: 1.1, z: -0.3, yaw: 0, zone: ORCHARD }, { x: 19.6, y: 0.5, z: -1.2, yaw: 0, zone: FOLD }],
  gates: {
    patrol: [{ x: -4.7, y: 0, z: 12.9, yaw: 0 }, { x: -3.8, y: 0, z: 12.9, yaw: 0 }, { x: -2.9, y: 0, z: 12.9, yaw: 0 }, { x: -2, y: 0, z: 12.9, yaw: 0 }],
    hiders: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => ({ x: -1 + (i % 4) * 0.7, y: 0, z: -1.9 - Math.floor(i / 4) * 0.7, yaw: 180 })),
  },
  yard: { x: 0, y: 0, z: 1.6, r: 6 },
  paths: [
    [[2.2, 0.4], [1.6, 5.4], [-2.2, 4.6], [-2.6, 0.2]], [[-14.4, 3.6], [-15, -4.4], [-13.4, -4.8], [-13.6, 2.4]], [[12.6, 1], [13.6, 5.2], [9.4, 4.4], [9.6, 0]],
    [[0.4, -12.6], [-0.8, -9.2], [1.6, -9.2], [6, -12.8]], [[-17.4, -16.6], [-16.4, -18.6], [-12.4, -17.4]], [[14.2, -10.6], [18.8, -10.8], [18.4, -13.4], [15.6, -13.2]],
  ],
  lamps: [
    { x: 4.6, y: 2.3, z: 10.6, color: '#ffb35c', power: 1.4, range: 6 }, { x: 1.95, y: 0.6, z: 12.7, color: '#ff8a3a', power: 1.3, range: 5, flicker: 0.14 }, { x: 5.2, y: 1.9, z: 13, color: '#ffc27a', power: 0.9, range: 4 },
    { x: -17.4, y: 3.3, z: 10.6, color: '#ffc27a', power: 1.4, range: 6 }, { x: -19.2, y: 1.9, z: 12.2, color: '#ff8a3a', power: 1, range: 4, flicker: 0.14 },
    { x: 17.2, y: 2.9, z: 8.6, color: '#ffb35c', power: 1.4, range: 7 }, { x: 15.6, y: 2.2, z: 11.4, color: '#ffc27a', power: 0.9, range: 4 },
    { x: -3.4, y: 3.8, z: -17.8, color: '#ffc27a', power: 1.4, range: 6 }, { x: -5.1, y: 2.3, z: -16.4, color: '#ff8a3a', power: 1, range: 4, flicker: 0.14 },
    { x: -12.8, y: 2.5, z: -12.8, color: '#ffb35c', power: 1.4, range: 6 }, { x: -14.4, y: 1, z: -10.8, color: '#ff8a3a', power: 1, range: 4, flicker: 0.14 },
    { x: 16.8, y: 4, z: -17.6, color: '#ffc27a', power: 1.3, range: 6 }, { x: 18.9, y: 2.5, z: -16.2, color: '#ff8a3a', power: 1, range: 4, flicker: 0.14 },
    { x: 2.9, y: 2.1, z: 8.2, color: '#ffb35c', power: 1, range: 4.5 }, { x: -3.4, y: 2.2, z: 13.4, color: '#ffb35c', power: 1.1, range: 5 }, { x: -8.3, y: 1.9, z: 2.6, color: '#ffc27a', power: 0.9, range: 4 }, { x: 1.6, y: 1.9, z: -4, color: '#ffc27a', power: 0.9, range: 4 },
    { x: -14.6, y: 3.1, z: 7.6, color: '#ffb35c', power: 0.9, range: 4 }, { x: 14.1, y: 2.8, z: 6.6, color: '#ffb35c', power: 1, range: 4.5 }, { x: -1.2, y: 3.6, z: -15.2, color: '#ffb35c', power: 1, range: 4.5 }, { x: -13, y: 2.3, z: -9.7, color: '#ffb35c', power: 1, range: 4.5 }, { x: 14.2, y: 3.8, z: -15.8, color: '#ffb35c', power: 1, range: 4.5 },
  ],
};
