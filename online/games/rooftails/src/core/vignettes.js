// Little furniture scenes. A world only says where a scene stands, both worlds share the scenes themselves.
//
// Local space of a scene: x right, z depth, metres, front = -z. `wall: true` means z = 0 is the wall face and everything stands
// in front of it (negative z). Otherwise the origin is the middle of the scene. `counter` is the exception, see below.
// piece: [kind, x, z, yaw in degrees, options]  options: on = index of the piece it stands on, y = height above the scene's floor,
//   hook = hangs on the wall, opt = left out in a quarter of all rounds
// fixtures: fixed scenery that belongs to the scene. dress/space make it solid, kit.fixture(skin, w, h, d) draws it. y = bottom.

const o = { opt: true };
/** A world can bring scenes of its own in layout.scenes, same format, or replace a shared one by using its name. */
export const sceneOf = (layout, name) => layout?.scenes?.[name] ?? VIGNETTES[name];
export const VIGNETTES = {
  /** Origin = middle of the front bottom edge of the bar. Behind it (z 0.5 and more) is the cook's side: a wall or free floor. */
  counter: {
    fixtures: [{ skin: 'counter', x: 0, y: 0, z: 0.25, w: 3.5, h: 0.75, d: 0.5 }],
    pieces: [
      ['stool', -1.4, -0.37, 0], ['stool', -0.7, -0.37, 0], ['stool', 0, -0.37, 0], ['stool', 0.7, -0.37, 0, o], ['stool', 1.4, -0.37, 0, o],
      ['bowl', -1.38, 0.17, 0, { y: 0.75 }], ['bowl', -0.7, 0.17, 0, { y: 0.75 }], ['bowl', 0, 0.17, 0, { y: 0.75, opt: true }], ['bowl', 0.7, 0.17, 0, { y: 0.75 }], ['bowl', 1.3, 0.16, 0, { y: 0.75, opt: true }],
      ['teapot', -1.05, 0.34, 25, { y: 0.75 }], ['teapot', 1.02, 0.35, -20, { y: 0.75, opt: true }], ['statue', 1.6, 0.27, -12, { y: 0.75 }], ['lantern', -1.6, 0.36, 0, { y: 0.75, opt: true }],
    ],
  },
  dining: {
    pieces: [
      ['table', 0, 0, 0], ['chair', -0.28, -0.62, 180], ['chair', 0.28, -0.62, 180, o], ['chair', -0.28, 0.62, 0], ['chair', 0.28, 0.62, 0, o],
      ['bowl', -0.3, -0.19, 0, { on: 0 }], ['bowl', 0.24, 0.2, 0, { on: 0, opt: true }], ['teapot', -0.04, 0.1, 30, { on: 0 }], ['loaf', 0.33, -0.18, 8, { on: 0, opt: true }],
    ],
  },
  lowtable: {
    pieces: [
      ['table', 0, 0, 0], ['catbed', -0.9, 0, 0], ['catbed', 0.9, 0, 0], ['catbed', 0, -0.7, 0, o], ['catbed', 0, 0.7, 0, o],
      ['teapot', -0.04, 0.02, -30, { on: 0 }], ['bowl', -0.33, -0.17, 0, { on: 0 }], ['bowl', 0.27, 0.18, 0, { on: 0, opt: true }], ['lantern', 0.38, -0.2, 0, { on: 0 }],
    ],
  },
  stall: {
    pieces: [
      ['crate', -0.77, 0, 0], ['crate', 0, 0, 0], ['crate', 0.77, 0, 0],
      ['cabbage', -0.94, -0.06, 0, { on: 0 }], ['cabbage', -0.6, 0.06, 40, { on: 0 }], ['cabbage', -0.17, 0.05, 80, { on: 1 }], ['cabbage', 0.17, -0.05, 10, { on: 1, opt: true }],
      ['basket', -1.42, -0.03, 0], ['basket', 1.44, 0.05, 0, o], ['sign', 1.02, -0.78, -14, o], ['lantern', 0.96, 0.08, 0, { on: 2 }], ['hat', 0.62, 0, 0, { on: 2, opt: true }],
    ],
  },
  storage: {
    wall: true,
    pieces: [
      ['locker', -1.78, -0.29, 0], ['crate', -1.05, -0.32, 0], ['crate', -1.03, -0.32, 6, { on: 1, opt: true }], ['barrel', -0.32, -0.34, 0], ['barrel', 0.35, -0.34, 0, o],
      ['sack', 0.94, -0.25, 8], ['sack', 1.46, -0.27, -10, o], ['bucket', 0.96, -0.78, 0, o], ['trolley', -0.35, -1.2, 90, o],
    ],
  },
  shelfwall: {
    wall: true,
    fixtures: [{ skin: 'ledge', x: 0, y: 0.7, z: -0.15, w: 1.95, h: 0.05, d: 0.3 }, { skin: 'ledge', x: 0, y: 1.12, z: -0.15, w: 1.95, h: 0.05, d: 0.3 }],
    pieces: [
      ['shelf', -1.55, -0.23, 0], ['shelf', 1.55, -0.23, 0],
      ['books', -0.76, -0.15, 0, { y: 0.75 }], ['books', -0.4, -0.15, 8, { y: 0.75, opt: true }], ['teapot', -0.02, -0.15, 0, { y: 0.75 }], ['books', 0.36, -0.15, -6, { y: 0.75 }], ['books', 0.72, -0.15, 0, { y: 0.75, opt: true }],
      ['statue', -0.7, -0.15, 0, { y: 1.17 }], ['hat', -0.3, -0.16, 0, { y: 1.17, opt: true }], ['teapot', 0.08, -0.15, 20, { y: 1.17, opt: true }], ['statue', 0.44, -0.15, -10, { y: 1.17 }], ['hat', 0.78, -0.16, 0, { y: 1.17 }],
    ],
  },
  washroom: {
    wall: true,
    pieces: [
      ['washer', -0.76, -0.37, 0], ['washer', 0, -0.37, 0], ['washer', 0.76, -0.37, 0, o],
      ['basket', -0.74, -0.37, 0, { on: 0 }], ['basket', 1.46, -0.33, 0], ['basket', 0.5, -1.12, 0, o], ['bucket', -1.4, -0.28, 0], ['bucket', -1.42, -0.76, 0, o],
      ['bench', -0.15, -1.85, 180], ['boots', 0.85, -1.85, 170, o],
    ],
  },
  bigroom: {
    wall: true,
    pieces: [
      ['cabinet', -0.98, -0.48, 0], ['cabinet', -0.08, -0.48, 0], ['cabinet', 0.82, -0.48, 0, o],
      ['stool', -0.98, -1.28, 0], ['stool', -0.08, -1.28, 0], ['stool', 0.82, -1.28, 0, o], ['machine', 1.82, -0.43, 0], ['tv', -1.84, -0.4, -12], ['trash', 1.86, -1.2, 0, o],
    ],
  },
  porch: {
    wall: true,
    pieces: [
      ['bench', 0, -0.25, 0], ['plant', -0.95, -0.25, 0], ['plant', 0.95, -0.25, 0, o], ['boots', -0.42, -0.7, 14], ['stand', 1.42, -0.24, 0], ['catbed', 1.2, -0.9, 0, o],
      ['hat', 0.1, -0.2, 0, { y: 1.3, hook: true }],
    ],
  },
  garden: {
    pieces: [
      ['plant', -0.92, -0.42, 0], ['plant', -0.42, -0.58, 0], ['plant', 0.2, -0.5, 0, o], ['plant', 0.86, -0.36, 0], ['cone', -0.55, 0.46, 0], ['cone', 0.08, 0.5, 0, o],
      ['bucket', 0.62, 0.36, 0], ['basket', 1.12, 0.36, 0, o], ['lamp', -1.16, 0.36, 0],
    ],
  },
  workyard: {
    pieces: [
      ['cart', 0, 0, 0], ['bale', 1.55, -0.16, 0], ['bale', 1.58, 0.68, 6, o], ['trolley', -1.42, 0.1, 0], ['barrel', -0.48, 0.96, 0], ['barrel', 0.24, 1.02, 0, o], ['sack', 0.72, -0.86, -12], ['chest', -0.6, -0.88, 4],
    ],
  },
  utility: {
    wall: true,
    pieces: [
      ['chest', -0.95, -0.26, 0], ['chest', 0.02, -0.26, 0], ['radio', 0.02, -0.26, 0, { on: 1 }], ['trash', 0.76, -0.27, 0], ['trash', 1.29, -0.27, 0, o], ['fan', -1.68, -0.26, 0], ['cone', 1.3, -0.82, 0, o],
    ],
  },
  nook: {
    pieces: [['chair', -0.35, 0.12, 160], ['lamp', 0.34, 0.5, 0], ['books', 0.24, -0.1, 24], ['radio', -0.95, 0.46, 200], ['catbed', 0.6, -0.62, 0, o]],
  },
  coldroom: {
    wall: true,
    pieces: [
      ['cooler', -1.16, -0.31, 0], ['cooler', 0, -0.31, 0], ['cooler', 1.16, -0.31, 0, o], ['crate', -1.16, -0.98, 0], ['crate', -0.36, -1.02, 6, o],
      ['bucket', 0.36, -0.9, 0], ['bucket', 0.82, -0.94, 0, o], ['shelf', 2.24, -0.23, 0], ['boots', 1.36, -0.92, 10, o], ['trash', 2.1, -0.82, 0],
    ],
  },
};
