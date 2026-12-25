// Lantern Market: six linked rooftops on a rainy night. Pure data: collision, furniture, ways, lamps. See core/types.js "Layout".
// Yaw in degrees: 0 faces -z (north), 90 faces -x (west), 180 faces +z (south), -90 faces +x (east). A wall scene stands ON the wall
// face and looks away from it: south wall yaw 0, north wall yaw 180, east wall yaw 90, west wall yaw -90.
//
// `style` on solids, rooms and shutters is only for scene.js: what the box looks like. Collision never reads it.
// Every fixed thing a cat could bump into is listed here, so the picture and the collision cannot disagree.

const door = (side, at, w = 1.2) => ({ side, at, w, kind: 'door' });
const window = (side, at, w = 1.4, y, h) => ({ side, at, w, kind: 'window', ...(y === undefined ? {} : { y }), ...(h === undefined ? {} : { h }) });
/** Box from its corners: x0 z0 x1 z1 */
const box = (tag, style, [x0, z0, x1, z1], y, h, more = {}) => ({ x: (x0 + x1) / 2, y, z: (z0 + z1) / 2, w: x1 - x0, h, d: z1 - z0, tag, style, ...more });
/** Railing on a line. Cats stop, water and eyes pass. */
const rail = (x0, z0, x1, z1, y, h = 0.8) => (x0 === x1 ? box('rail', 'rail', [x0 - 0.06, z0, x0 + 0.06, z1], y, h) : box('rail', 'rail', [x0, z0 - 0.06, x1, z0 + 0.06], y, h));
/** Handrails of a stair, in steps, so that the solid part follows the slope. axis z: from z0 (height y0) to z1 (height y1) */
const banister = (x, z0, z1, y0, y1, n = 3) =>
  Array.from({ length: n }, (_, i) => {
    const a = z0 + ((z1 - z0) * i) / n, b = z0 + ((z1 - z0) * (i + 1)) / n, ya = y0 + ((y1 - y0) * i) / n, yb = y0 + ((y1 - y0) * (i + 1)) / n, low = Math.min(ya, yb) - (Math.min(y0, y1) === Math.min(ya, yb) ? 0 : 0.5);
    return box('rail', 'banister', [x - 0.06, a, x + 0.06, b], low, Math.max(ya, yb) + 0.75 - low, { from: [z0, y0], to: [z1, y1] });
  });
/** The same for a bridge along x: from x0 (height y0) to x1 (height y1) */
const parapet = (z, x0, x1, y0, y1, n = 2) =>
  Array.from({ length: n }, (_, i) => {
    const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, ya = y0 + ((y1 - y0) * i) / n, yb = y0 + ((y1 - y0) * (i + 1)) / n, low = Math.min(ya, yb) - 0.2;
    return box('rail', 'parapet', [a, z - 0.05, b, z + 0.05], low, Math.max(ya, yb) + 0.62 - low, { from: [x0, y0], to: [x1, y1] });
  });
/** Two posts that carry an escape bell */
const bellframe = (x, y, z) => [-0.66, 0.66].map((dx) => box('wall', 'bellpost', [x + dx - 0.07, z - 0.07, x + dx + 0.07, z + 0.07], y, 2.6));
const o = { opt: true };
/** Colours of the lamps, see shapes.js C */
const [LANTERN, AMBER, PAPER, GOLD, CYAN, PINK, MOON, MINT] = ['#ff6a36', '#ffb35c', '#ffcf8a', '#ffb12f', '#4fe3ff', '#ff4f8b', '#e8dcc0', '#7be0c0'];
const lamp = (x, y, z, color, power, range, flicker) => ({ x, y, z, color, power, range, ...(flicker ? { flicker } : {}) });

export default {
  id: 'market',
  bounds: [-20.5, -21, 20.5, 13],
  killY: -3,
  zones: [
    { id: 'row', name: 'Lantern Row', rect: [-7, -7, 7, 13], y: 0 },
    { id: 'gardens', name: 'Tea Gardens', rect: [-20.5, -7, -9.5, 13], y: 1.05 },
    { id: 'relay', name: 'Relay Station', rect: [9.5, -7, 20.5, 13], y: 0.5 },
    { id: 'moon', name: 'Moon Market', rect: [-7, -21, 7, -9], y: 1.45 },
    { id: 'laundry', name: 'The Laundry', rect: [-20.5, -21, -9.5, -9], y: 0.55 },
    { id: 'terrace', name: 'Kite Terrace', rect: [9.5, -21, 20.5, -9], y: 1.75 },
  ],
  floors: [
    // Rooms first: at the same height the first one names the surface
    { rect: [0.78, 4, 6.78, 8.4], y: 0, surface: 'tile' }, { rect: [-20.2, 1, -14.8, 6], y: 1.05, surface: 'wood' }, { rect: [14.8, 6.7, 20.2, 12.7], y: 0.5, surface: 'carpet' },
    { rect: [-6.7, -20.6, -0.3, -16], y: 1.45, surface: 'tile' }, { rect: [-20.2, -20.6, -15.2, -15.8], y: 0.55, surface: 'tile' }, { rect: [15.2, -20.6, 20.2, -16.2], y: 1.75, surface: 'wood' },
    { rect: [-7, -7, 7, 13], y: 0, surface: 'stone' },
    { rect: [-20.5, -7, -9.5, 13], y: 1.05, surface: 'wood' },
    { rect: [9.5, -7, 20.5, 13], y: 0.5, surface: 'metal' },
    { rect: [-7, -21, 7, -9], y: 1.45, surface: 'stone' },
    { rect: [-20.5, -21, -9.5, -9], y: 0.55, surface: 'stone' },
    { rect: [9.5, -21, 20.5, -9], y: 1.75, surface: 'wood' },
    // Bridges and stairs: y at the small end of the axis, y1 at the large end
    { rect: [-9.5, -2.2, -7, 0.2], y: 1.05, y1: 0, axis: 'x', surface: 'wood' }, { rect: [-9.5, 9.8, -7, 11.8], y: 1.05, y1: 0, axis: 'x', surface: 'wood' },
    { rect: [7, -0.6, 9.5, 1.8], y: 0, y1: 0.5, axis: 'x', surface: 'metal' }, { rect: [7, 9.6, 9.5, 11.6], y: 0, y1: 0.5, axis: 'x', surface: 'metal' },
    { rect: [-1.6, -9, 1.6, -5.4], y: 1.45, y1: 0, axis: 'z', surface: 'stone' }, { rect: [4.6, -9, 6.4, -5.4], y: 1.45, y1: 0, axis: 'z', surface: 'wood' },
    { rect: [-16.2, -9, -13.8, -7], y: 0.55, y1: 1.05, axis: 'z', surface: 'wood' }, { rect: [13.4, -9, 15.8, -5.8], y: 1.75, y1: 0.5, axis: 'z', surface: 'metal' },
    { rect: [-9.5, -14.6, -7, -12.2], y: 0.55, y1: 1.45, axis: 'x', surface: 'wood' }, { rect: [7, -14.4, 9.5, -12], y: 1.45, y1: 1.75, axis: 'x', surface: 'wood' },
  ],
  rooms: [
    { id: 'noodles', name: 'Nine Tails Noodles', zone: 0, x: 3.78, z: 6.2, y: 0, w: 6, d: 4.4, style: 'noodles', openings: [door('w', -1.3), door('s', -2.1), window('n', 0.9, 2.4)] },
    { id: 'tea', name: 'Tea House', zone: 1, x: -17.5, z: 3.5, y: 1.05, w: 5.4, d: 5, style: 'tea', openings: [door('e', -1.4), door('s', -1.7), window('n', 0.6, 2), window('e', 1.1, 1.5)] },
    { id: 'arcade', name: 'Pixel Paw Arcade', zone: 2, x: 17.5, z: 9.7, y: 0.5, w: 5.4, d: 6, style: 'arcade', openings: [door('w', -2.1, 1.3), door('n', -1.4), window('n', 1.1, 1.8)] },
    { id: 'fish', name: 'Fish Hall', zone: 3, x: -3.5, z: -18.3, y: 1.45, w: 6.4, d: 4.6, style: 'fish', openings: [door('s', 2.2, 1.3), door('e', -0.9), window('s', -1.6, 2.4)] },
    { id: 'laundromat', name: 'Laundromat', zone: 4, x: -17.7, z: -18.2, y: 0.55, w: 5, d: 4.8, style: 'wash', openings: [door('s', 1.6), door('e', -0.2), window('s', -0.8, 2)] },
    { id: 'workshop', name: 'Kite Workshop', zone: 5, x: 17.7, z: -18.4, y: 1.75, w: 5, d: 4.4, style: 'kites', openings: [door('w', 1.2), door('s', 1.5), window('s', -0.8, 1.9)] },
  ],
  solids: [
    // ---- Lantern Row
    box('wall', 'shops', [-7, 2.2, -4.9, 9.2], 0, 5.6, { face: 'e' }),
    box('wall', 'plinth', [-1, -0.8, 0.4, 0.6], 0, 2.2),
    box('solid', 'planter', [-3.3, 2.7, -2.5, 4.7], 0, 0.42), box('solid', 'planter', [1.9, -0.9, 3.9, -0.2], 0, 0.42),
    box('wall', 'post', [-2.45, -5.1, -2.15, -4.8], 0, 3.6), box('wall', 'post', [2.15, -5.1, 2.45, -4.8], 0, 3.6),
    box('solid', 'kitchen', [3.3, 7.86, 6.78, 8.4], 0, 0.82),
    box('wall', 'hut', [5.2, 11.9, 7, 13], 0, 2.6, { face: 'n' }),
    rail(-7, -6.94, -1.72, -6.94, 0), rail(1.72, -6.94, 4.5, -6.94, 0), rail(6.5, -6.94, 7, -6.94, 0), rail(-7, 12.94, 5.2, 12.94, 0), rail(-6.94, -7, -6.94, -2.3, 0), rail(6.94, -7, 6.94, -0.7, 0), rail(6.94, 1.9, 6.94, 3.8, 0), rail(-6.94, 0.3, -6.94, 2.2, 0),
    ...banister(-1.68, -9, -5.4, 1.45, 0), ...banister(1.68, -9, -5.4, 1.45, 0), ...banister(4.52, -9, -5.4, 1.45, 0), ...banister(6.48, -9, -5.4, 1.45, 0),
    ...parapet(-2.27, -9.5, -7, 1.05, 0), ...parapet(0.27, -9.5, -7, 1.05, 0), ...parapet(9.73, -9.5, -7, 1.05, 0), ...parapet(11.87, -9.5, -7, 1.05, 0), ...parapet(-0.67, 7, 9.5, 0, 0.5), ...parapet(1.87, 7, 9.5, 0, 0.5), ...parapet(9.53, 7, 9.5, 0, 0.5), ...parapet(11.67, 7, 9.5, 0, 0.5),
    ...parapet(-14.67, -9.5, -7, 0.55, 1.45), ...parapet(-12.13, -9.5, -7, 0.55, 1.45), ...parapet(-14.47, 7, 9.5, 1.45, 1.75), ...parapet(-11.93, 7, 9.5, 1.45, 1.75),
    ...bellframe(-5.9, 0, -3), ...bellframe(-19.2, 0.55, -10.4), ...bellframe(19.3, 1.75, -14.9),
    // ---- Tea Gardens
    box('roof', 'pond', [-20, -5.9, -16.9, -3.1], 1.05, 0.3),
    box('wall', 'fence', [-12.9, 0.7, -12.78, 3.1], 1.05, 1.6), box('wall', 'fence', [-9.72, 1.4, -9.6, 8.6], 1.05, 1.6), box('wall', 'fence', [-14.4, 8.1, -12.4, 8.22], 1.05, 1.6),
    box('solid', 'planter', [-20.3, 8.2, -19.5, 10.6], 1.05, 0.42), box('solid', 'planter', [-11.9, -6.7, -9.9, -6], 1.05, 0.42), box('solid', 'rock', [-15.9, -4.9, -15, -4], 1.05, 0.55),
    box('solid', 'heater', [-14.95, 9.9, -14.35, 10.5], 1.05, 0.55),
    rail(-20.44, -7, -20.44, 0.8, 1.05), rail(-20.44, 6.2, -20.44, 13, 1.05), rail(-20.5, 12.94, -9.5, 12.94, 1.05), rail(-20.5, -6.94, -16.3, -6.94, 1.05), rail(-13.7, -6.94, -9.5, -6.94, 1.05), rail(-9.56, -7, -9.56, -2.3, 1.05),
    // ---- Relay Station
    box('wall', 'transformer', [13.3, 0.9, 15.6, 2.6], 0.5, 2.1), box('wall', 'cabinets', [9.6, -6.6, 10.3, -2.6], 0.5, 1.9, { face: 'e' }),
    box('solid', 'duct', [16.9, 3.5, 20.3, 4.2], 0.5, 0.62), box('wall', 'mast', [11.2, 3.5, 11.9, 4.2], 0.5, 3.2), box('solid', 'heater', [14.95, 6.85, 15.35, 7.25], 0.5, 0.6),
    box('wall', 'backwall', [20.3, -6.7, 20.44, -2.6], 0.5, 1.9, { face: 'w' }),
    rail(20.44, -2.5, 20.44, 6.5, 0.5), rail(9.5, 12.94, 14.6, 12.94, 0.5), rail(9.56, 1.9, 9.56, 9.5, 0.5), rail(9.56, -2.5, 9.56, -0.7, 0.5), rail(16, -6.94, 20.5, -6.94, 0.5), rail(10.4, -6.94, 13.2, -6.94, 0.5),
    ...banister(13.32, -9, -5.8, 1.75, 0.5), ...banister(15.88, -9, -5.8, 1.75, 0.5),
    // ---- Moon Market
    box('wall', 'moonbase', [-0.6, -13.7, 0.8, -12.3], 1.45, 1.1), box('wall', 'narrowshop', [5.9, -20.9, 7, -15.6], 1.45, 4.2, { face: 'w' }), box('wall', 'backwall', [0.3, -20.94, 5.8, -20.8], 1.45, 2.6, { face: 's' }),
    box('solid', 'planter', [-6.7, -9.9, -5.9, -9.2], 1.45, 0.42), box('solid', 'grill', [1.2, -18.1, 1.8, -17.3], 1.45, 0.72),
    rail(-7, -9.06, -1.72, -9.06, 1.45), rail(1.72, -9.06, 4.5, -9.06, 1.45), rail(6.5, -9.06, 7, -9.06, 1.45), rail(-6.94, -12.1, -6.94, -9, 1.45), rail(6.94, -11.9, 6.94, -9, 1.45),
    // ---- The Laundry
    box('wall', 'backwall', [-14.9, -20.94, -9.6, -20.8], 0.55, 2.6, { face: 's' }), box('wall', 'backwall', [-9.72, -20.8, -9.58, -15.2], 0.55, 2.6, { face: 'w' }), box('wall', 'tank', [-13.5, -12.9, -12.1, -11.5], 0.55, 2.4),
    box('solid', 'heater', [-15.7, -20.5, -15.25, -19.9], 0.55, 1.1),
    rail(-20.44, -15.6, -20.44, -9, 0.55), rail(-20.5, -9.06, -16.3, -9.06, 0.55), rail(-13.7, -9.06, -9.5, -9.06, 0.55), rail(-9.56, -12.1, -9.56, -9, 0.55),
    // ---- Kite Terrace
    box('wall', 'backwall', [9.9, -20.94, 14.4, -20.8], 1.75, 1.9, { face: 's' }), box('solid', 'planter', [16.4, -14.1, 18.8, -13.4], 1.75, 0.42), box('wall', 'fence', [9.6, -11.9, 9.72, -9.1], 1.75, 1.5), box('solid', 'heater', [15.25, -20.55, 15.75, -20.05], 1.75, 0.7),
    rail(20.44, -16, 20.44, -9, 1.75), rail(16, -9.06, 20.5, -9.06, 1.75), rail(9.5, -9.06, 13.2, -9.06, 1.75), rail(9.56, -21, 9.56, -14.5, 1.75),
    // ---- Awnings. Roofs shed cats and keep the camera below
    box('roof', 'awning', [-4.9, 2.4, -3.7, 9], 2.45, 0.12, { face: 'e' }), box('roof', 'awning', [-0.5, 5.6, 0.6, 8.5], 2.3, 0.12, { face: 'w' }), box('roof', 'awning', [3.2, 2.7, 6.3, 3.82], 2.3, 0.12, { face: 'n' }),
    box('roof', 'tarp', [-6.4, -6.8, -2.8, -5], 2.35, 0.1), box('roof', 'tarp', [1.4, -4.2, 4.6, -2.2], 2.4, 0.1), box('roof', 'pergola', [-12.6, 3.4, -10, 6.9], 3.3, 0.12), box('roof', 'awning', [-18.4, 6.18, -14.6, 7.5], 3.4, 0.12, { face: 's' }),
    box('roof', 'awning', [16.6, 5.2, 20.3, 6.52], 2.8, 0.12, { face: 'n' }), box('roof', 'tarp', [-5.9, -11.6, -2.6, -9.7], 3.8, 0.1), box('roof', 'tarp', [1.7, -17.4, 5.2, -15.5], 3.8, 0.1), box('roof', 'awning', [-6.6, -15.82, -2.5, -14.6], 3.8, 0.12, { face: 's' }),
    box('roof', 'awning', [-14.6, -20.8, -10, -18.9], 2.95, 0.12, { face: 's' }), box('roof', 'awning', [-20.2, -15.62, -16.6, -14.4], 2.9, 0.12, { face: 's' }), box('roof', 'awning', [10, -20.8, 14.3, -19.3], 3.9, 0.12, { face: 's' }),
  ],
  scenes: {
    /** Same bench, but the hat hangs above the windows */
    porch: {
      wall: true,
      pieces: [
        ['bench', 0, -0.25, 0], ['plant', -0.95, -0.25, 0], ['plant', 0.95, -0.25, 0, o], ['boots', -0.42, -0.7, 14], ['stand', 1.42, -0.24, 0], ['catbed', 1.2, -0.9, 0, o],
        ['hat', 0.1, -0.2, 0, { y: 1.72, hook: true }],
      ],
    },
    /** A street kitchen with its stools */
    cartstop: {
      pieces: [
        ['cart', 0, 0, 0], ['stool', -0.55, -0.76, 0], ['stool', 0.04, -0.8, 0], ['stool', 0.6, -0.76, 0, o], ['sign', 1.28, -0.42, -24], ['crate', -1.36, 0.12, 4], ['loaf', -1.36, 0.12, 12, { on: 5 }],
      ],
    },
    /** Kite maker's bench. Origin = middle of the table */
    kitetable: {
      pieces: [
        ['table', 0, 0, 0], ['books', -0.36, 0.14, 12, { on: 0 }], ['lantern', 0.42, 0.18, 0, { on: 0 }], ['loaf', 0.24, -0.16, -8, { on: 0, opt: true }], ['hat', -0.1, -0.13, 0, { on: 0, opt: true }],
        ['chair', -0.1, -0.64, 172], ['stool', 0.12, 0.62, 0], ['basket', -0.9, 0.16, 0], ['trash', 0.94, -0.1, 0, o],
      ],
    },
  },
  places: [
    // Lantern Row
    { v: 'counter', x: 4.75, z: 6.82, yaw: 0 }, { v: 'dining', x: 4.9, z: 5, yaw: 0 }, { v: 'dining', x: 3.1, z: 10.7, yaw: 0 }, { v: 'stall', x: -4.5, z: -5.9, yaw: 180 }, { v: 'stall', x: 3.1, z: -3.2, yaw: 180 },
    { v: 'porch', x: 0.62, z: 7.2, yaw: 90 }, { v: 'utility', x: -4.9, z: 6.9, yaw: -90 }, { v: 'cartstop', x: -1.5, z: 9.6, yaw: 90 },
    // Tea Gardens
    { v: 'lowtable', x: -17.2, z: 3.6, yaw: 0 }, { v: 'shelfwall', x: -20.2, z: 3.5, yaw: -90 }, { v: 'lowtable', x: -11.4, z: 5.2, yaw: 90 }, { v: 'garden', x: -17.4, z: -1.1, yaw: 0 }, { v: 'garden', x: -17.3, z: 11.4, yaw: 0 }, { v: 'porch', x: -16.3, z: 6.16, yaw: 180 }, { v: 'nook', x: -11.6, z: -3.4, yaw: 30 }, { v: 'storage', x: -11.8, z: 12.88, yaw: 0 },
    // Relay Station
    { v: 'bigroom', x: 20.2, z: 9.9, yaw: 90 }, { v: 'bigroom', x: 14.8, z: 10.3, yaw: -90 }, { v: 'utility', x: 18.7, z: 6.54, yaw: 0 }, { v: 'utility', x: 20.3, z: -4.6, yaw: 90 }, { v: 'nook', x: 11.8, z: 7.2, yaw: -20 }, { v: 'nook', x: 12, z: -4.4, yaw: 200 }, { v: 'workyard', x: 18, z: 0.4, yaw: 0 },
    // Moon Market
    { v: 'coldroom', x: -3.1, z: -20.6, yaw: 180 }, { v: 'coldroom', x: -4.9, z: -16, yaw: 0 }, { v: 'stall', x: -4.2, z: -10.5, yaw: 0 }, { v: 'stall', x: 3.6, z: -16.3, yaw: 180 }, { v: 'storage', x: 3.7, z: -20.8, yaw: 180 },
    // The Laundry
    { v: 'washroom', x: -17.9, z: -20.6, yaw: 180 }, { v: 'washroom', x: -12.4, z: -20.8, yaw: 180 }, { v: 'porch', x: -18.4, z: -15.64, yaw: 180 }, { v: 'utility', x: -9.72, z: -17.6, yaw: 90 }, { v: 'nook', x: -18.9, z: -16.9, yaw: 20 }, { v: 'storage', x: -11.6, z: -9.2, yaw: 0 }, { v: 'workyard', x: -17.4, z: -12.6, yaw: 0 },
    // Kite Terrace
    { v: 'storage', x: 12.1, z: -20.8, yaw: 180 }, { v: 'shelfwall', x: 20.2, z: -18.4, yaw: 90 }, { v: 'kitetable', x: 17.4, z: -18.3, yaw: 0 }, { v: 'nook', x: 11.3, z: -10.6, yaw: 190 }, { v: 'garden', x: 18.4, z: -10.6, yaw: 180 }, { v: 'workyard', x: 12.2, z: -16.4, yaw: 90 },
  ],
  singles: [
    { kind: 'wanderer', x: -2.2, z: -2.2, yaw: 40 }, { kind: 'wanderer', x: -13.4, z: -2.4, yaw: 140 }, { kind: 'wanderer', x: 12, z: -1.2, yaw: 80 }, { kind: 'wanderer', x: 2, z: -14.6, yaw: 0 }, { kind: 'wanderer', x: -14.4, z: -14.6, yaw: 0 }, { kind: 'wanderer', x: 14.4, z: -12.4, yaw: 0 },
    { kind: 'machine', x: -4.48, z: 3, yaw: -90 }, { kind: 'machine', x: 14.1, z: 5.9, yaw: 0 }, { kind: 'tv', x: 6.38, z: 4.36, yaw: 140 }, { kind: 'tv', x: -10.5, z: 11.9, yaw: 30 }, { kind: 'locker', x: 10.1, z: 8.9, yaw: -90 }, { kind: 'cart', x: 3.6, z: -11.3, yaw: 180 },
    { kind: 'stand', x: 0.3, z: 4.1, yaw: 90 }, { kind: 'shelf', x: 1.4, z: 4.25, yaw: 180 }, { kind: 'loaf', x: -15.4, z: -4.45, yaw: 20, y: 1.6 }, { kind: 'statue', x: 18, z: 3.85, yaw: 0, y: 1.12 }, { kind: 'chair', x: 12.6, z: 11.8, yaw: 60 }, { kind: 'cone', x: -3.9, z: 11.6, yaw: 0 }, { kind: 'cone', x: 12.8, z: 3, yaw: 0 },
  ],
  lanes: [
    [[0, -9], [0, -5], [-1.8, -1.6], [-1.7, 2], [-1.6, 6], [-3.2, 8], [-3, 12]], [[-9, -1], [-1.9, -1], [-1.4, 1.6], [1.4, 1.8], [6, 0.7], [9, 0.6]], [[5.5, -9], [5.5, -5], [5.4, 0.4]], [[-9.5, 10.8], [-3, 11.4], [0.4, 12], [1, 9.2], [5, 9.2], [9.5, 10.6]],
    [[-15, -7], [-14.2, 0], [-13.6, 6], [-13.4, 11], [-9.5, 10.8]], [[-14.2, -1], [-9, -1]], [[14.6, -6], [13.2, -1.8], [9, 0.6]], [[11, 1], [12.4, 4.6], [12.4, 10.6], [9.5, 10.6]], [[12.4, 7.6], [15, 7.6]],
    [[0, -9], [-1.6, -11.4], [-1.6, -14.2], [-9, -13.4]], [[-1.6, -14.2], [2.4, -14], [9, -13.2]], [[5.5, -9], [5.5, -13.4]], [[-15, -9], [-15, -13.4], [-9, -13.4]], [[14.6, -9], [14.8, -13], [9, -13.2]], [[14.8, -13], [14.4, -17.2]],
  ],
  shutters: [
    { x: -8.25, y: 0, z: -1, w: 0.14, h: 3.4, d: 2.4, zones: [0, 1] }, { x: -8.25, y: 0, z: 10.8, w: 0.14, h: 3.4, d: 2, zones: [0, 1] }, { x: 8.25, y: 0, z: 0.6, w: 0.14, h: 3.2, d: 2.4, zones: [0, 2] }, { x: 8.25, y: 0, z: 10.6, w: 0.14, h: 3.2, d: 2, zones: [0, 2] },
    { x: 0, y: 0, z: -8, w: 3.2, h: 3.8, d: 0.14, zones: [0, 3] }, { x: 5.5, y: 0, z: -8, w: 1.8, h: 3.8, d: 0.14, zones: [0, 3] }, { x: -15, y: 0.4, z: -8, w: 2.4, h: 3.2, d: 0.14, zones: [1, 4] }, { x: 14.6, y: 0.4, z: -8, w: 2.4, h: 3.8, d: 0.14, zones: [2, 5] },
    { x: -8.25, y: 0.4, z: -13.4, w: 0.14, h: 3.4, d: 2.4, zones: [3, 4] }, { x: 8.25, y: 1.2, z: -13.2, w: 0.14, h: 3.2, d: 2.4, zones: [3, 5] },
  ],
  warm: [{ x: 5.9, y: 0, z: 7.6, zone: 0 }, { x: -14.65, y: 1.05, z: 10.9, zone: 1 }, { x: 15.7, y: 0.5, z: 7.1, zone: 2 }, { x: 1.5, y: 1.45, z: -16.8, zone: 3 }, { x: -15.9, y: 0.55, z: -19.4, zone: 4 }, { x: 16.1, y: 1.75, z: -20, zone: 5 }],
  // Rows with bells touch every other row: whatever pair of zones is open, one bell is in it
  bells: [{ x: -5.9, y: 0, z: -3, yaw: 0, zone: 0 }, { x: -19.2, y: 0.55, z: -10.4, yaw: 0, zone: 4 }, { x: 19.3, y: 1.75, z: -14.9, yaw: 0, zone: 5 }],
  gates: {
    patrol: [{ x: -1.6, y: 0, z: 12.2, yaw: 0 }, { x: -2.4, y: 0, z: 12.2, yaw: 0 }, { x: -0.8, y: 0, z: 12.2, yaw: 0 }, { x: -3.2, y: 0, z: 12.2, yaw: 0 }],
    hiders: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => ({ x: -2.6 + (i % 4) * 0.7, y: 0, z: -4 + Math.floor(i / 4) * 0.7, yaw: 180 })),
  },
  yard: { x: -1.6, y: 0, z: 0, r: 5.5 },
  paths: [
    [[-2.2, -2.2], [1.1, -1.7], [1.2, 2.6], [-1.9, 2.4]], [[-13.4, -2.4], [-10.8, -4.6], [-10.6, 0.4], [-13.6, -0.2]], [[12, -1.2], [16, -2.2], [16.2, -4.8], [13, -2.4]],
    [[2, -14.6], [-2, -14.6], [-2, -11.6], [2, -11.4]], [[-14.4, -14.6], [-10.6, -14.2], [-14.6, -10.6]], [[14.4, -12.4], [14.6, -15.4], [16.2, -14.8], [15.2, -11.2]],
  ],
  // The first six are the rooms: simple renderers use only those
  lamps: [
    lamp(4.75, 2.05, 6.3, AMBER, 1.5, 6), lamp(-17.2, 3.2, 3.6, PAPER, 1.45, 6), lamp(17.5, 2.7, 9.7, PINK, 1.5, 6.5), lamp(-3.5, 3.9, -18.3, '#cdeeff', 1.5, 6), lamp(-17.7, 3.0, -18.2, '#fff0c8', 1.4, 6), lamp(17.6, 3.75, -18.3, AMBER, 1.45, 6),
    // Rooms, second light
    lamp(5.6, 1.6, 7.9, '#ff7a3a', 0.8, 3, 0.35), lamp(1.9, 2.2, 5.7, LANTERN, 0.8, 4), lamp(15.6, 2.4, 11.6, CYAN, 1.2, 4.5), lamp(19.6, 2.4, 8.0, CYAN, 1.1, 4.5, 0.15), lamp(-15.4, 3.0, 5.2, AMBER, 0.7, 3.5), lamp(-19.3, 3.0, 1.8, AMBER, 0.7, 3.5),
    // Lantern Row: gate, shop fronts, cat, stalls
    lamp(-1.55, 2.4, -4.6, LANTERN, 1.3, 5.5), lamp(1.55, 2.4, -4.6, LANTERN, 1.3, 5.5), lamp(-3.9, 2.2, 5.7, AMBER, 1.5, 6), lamp(-4.0, 3.6, 3.6, PINK, 1.1, 5.5, 0.2), lamp(-0.3, 1.5, 1.25, AMBER, 1.1, 4.5), lamp(-0.3, 4.4, 1.2, GOLD, 0.8, 5), lamp(3.0, 2.0, -3.2, AMBER, 1.2, 4.5), lamp(-4.6, 2.0, -5.9, AMBER, 1.0, 4),
    lamp(3.7, 2.4, 3.2, LANTERN, 1.3, 5), lamp(-0.2, 2.3, 6.8, LANTERN, 1.2, 5), lamp(3, 2.2, 10.7, AMBER, 1.2, 5), lamp(-1.6, 2.3, 9.6, AMBER, 1.1, 5), lamp(6.1, 2.3, 11.2, '#8dffb0', 0.9, 4, 0.3), lamp(-1.8, 3.3, 3.0, LANTERN, 0.9, 6), lamp(5.0, 3.0, -0.4, GOLD, 0.7, 5),
    // Tea Gardens
    lamp(-14.0, 3.0, 2.2, AMBER, 1.3, 5.5), lamp(-11.3, 3.6, 4.1, PAPER, 1.3, 5.5), lamp(-11.3, 3.6, 6.4, PAPER, 1.0, 4.5), lamp(-18.35, 1.9, -4.4, AMBER, 1.1, 5), lamp(-14.65, 1.5, 11.0, '#ff7a3a', 1.2, 4.5, 0.4), lamp(-17.2, 3.6, 8.0, AMBER, 1.0, 5.5), lamp(-11.6, 3.7, -2.4, GOLD, 1.0, 6), lamp(-12.0, 3.6, 10.4, GOLD, 0.9, 5.5),
    // Relay Station
    lamp(13.2, 2.6, 7.6, PINK, 1.4, 6), lamp(16.6, 3.0, 5.6, CYAN, 1.3, 5.5), lamp(13.0, 3.4, 4.4, '#d8f0ff', 1.1, 7), lamp(19.7, 1.9, -4.6, PINK, 1.2, 5, 0.25), lamp(11.1, 1.7, -4.6, CYAN, 1.1, 4.5), lamp(15.15, 1.3, 6.6, '#ff7a3a', 0.8, 3, 0.4), lamp(14.4, 2.2, 0.2, '#ffd23f', 0.7, 4), lamp(17.6, 3.2, -1.6, CYAN, 0.7, 5.5),
    // Moon Market
    lamp(0.1, 4.6, -11.4, MOON, 1.7, 8), lamp(0.1, 4.6, -14.7, MOON, 1.7, 8), lamp(-1.9, 3.5, -8.5, GOLD, 1.1, 5), lamp(1.9, 3.5, -8.5, GOLD, 1.1, 5), lamp(-4.2, 3.4, -10.6, AMBER, 1.1, 4.5), lamp(3.5, 3.4, -16.3, AMBER, 1.1, 4.5), lamp(5.0, 3.4, -18.4, PINK, 1.2, 5), lamp(-4.4, 3.6, -15.0, CYAN, 1.2, 5), lamp(1.4, 2.4, -17.7, '#ff7a3a', 1.0, 3.5, 0.4), lamp(4.6, 4.2, -11.6, '#ff8fb0', 0.8, 5.5),
    // The Laundry
    lamp(-17.4, 3.0, -14.7, MINT, 1.3, 5.5), lamp(-12.3, 2.9, -18.6, PAPER, 1.3, 5.5), lamp(-15.6, 1.2, -19.3, '#ff7a3a', 0.8, 3, 0.4), lamp(-12.4, 3.4, -14.4, PAPER, 0.9, 5.5), lamp(-11.4, 3.2, -10.6, CYAN, 0.9, 5), lamp(-18.6, 3.2, -11.0, PAPER, 0.9, 5),
    // Kite Terrace
    lamp(17.2, 4.1, -15.2, AMBER, 1.3, 5.5), lamp(12.3, 4.2, -19.0, GOLD, 1.2, 5.5), lamp(15.5, 2.4, -19.7, '#ff7a3a', 0.8, 3, 0.4), lamp(18.6, 4.4, -11.4, LANTERN, 1.1, 6), lamp(11.6, 4.3, -10.6, GOLD, 1.0, 5.5), lamp(14.0, 4.6, -14.0, LANTERN, 0.9, 6.5),
  ],
};
