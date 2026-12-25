// The two arenas: shape, cover, hazards. Collision (src/sim/arena.js), bots, minimap and world read this table.
// Metres, y up. South gate (z > 0) belongs to team 0, north gate to team 1. The fighting floor is an ellipse of 30 x 36 m.

export const FIELD = { rx: 30, rz: 36, gate: { z: 36, half: 4 }, room: { z: 42, halfX: 5, halfZ: 4.5 } };

/**
 * @typedef {object} Solid
 * @property {string} id
 * @property {'pillar'|'statue'|'brazier'|'spikes'} kind what happens to people knocked into it, see HAZARDS
 * @property {number} x @property {number} z
 * @property {number} r collision radius on the floor
 * @property {number} shaft radius above `low`, for lines of sight
 * @property {number} low height of the wide part  @property {number} high full height
 */

export const ARENAS = {
  tusk: {
    id: 'tusk', name: 'The Tusk Ring', short: 'Tusk Ring', line: 'Hot sand. Sharp fence.', files: 'tusk', color: '#d9722f',
    fence: 'spikes', event: 'barrels', music: 'kamp1',
    /** @type {Solid[]} */
    solids: [
      { id: 'nw', kind: 'pillar', x: -12.5, z: -14, r: 3, shaft: 2, low: 2.5, high: 8.5 },
      { id: 'ne', kind: 'pillar', x: 12.5, z: -14, r: 3, shaft: 2, low: 2.5, high: 8.5 },
      { id: 'sw', kind: 'pillar', x: -12.5, z: 14, r: 3, shaft: 2, low: 2.5, high: 8.5 },
      { id: 'se', kind: 'pillar', x: 12.5, z: 14, r: 3, shaft: 2, low: 2.5, high: 8.5 },
      { id: 'bw', kind: 'spikes', x: -17.5, z: 0, r: 1.5, shaft: 1.2, low: 1.3, high: 1.6 },
      { id: 'be', kind: 'spikes', x: 17.5, z: 0, r: 1.5, shaft: 1.2, low: 1.3, high: 1.6 },
      { id: 'bn', kind: 'spikes', x: 0, z: -21, r: 1.5, shaft: 1.2, low: 1.3, high: 1.6 },
      { id: 'bs', kind: 'spikes', x: 0, z: 21, r: 1.5, shaft: 1.2, low: 1.3, high: 1.6 },
    ],
    rings: [7.5, 10.5],
    sun: { dir: [-0.6, 0.62, -0.5], color: '#ffd9a0' },
  },
  lion: {
    id: 'lion', name: 'Lion Court', short: 'Lion Court', line: 'Cold stone. Warm braziers.', files: 'lion', color: '#7fb1d8',
    fence: 'fence', event: 'roar', music: 'kamp2',
    solids: [
      { id: 'nw', kind: 'brazier', x: -12, z: -17, r: 2.2, shaft: 1.3, low: 2.5, high: 6.2 },
      { id: 'ne', kind: 'statue', x: 9, z: -7, r: 3.5, shaft: 1.8, low: 2.7, high: 9.5 },
      { id: 'sw', kind: 'statue', x: -9, z: 7, r: 3.5, shaft: 1.8, low: 2.7, high: 9.5 },
      { id: 'se', kind: 'brazier', x: 12, z: 17, r: 2.2, shaft: 1.3, low: 2.5, high: 6.2 },
    ],
    rings: [4.6, 5.6],
    sun: { dir: [0.8, 0.43, 0.36], color: '#ffc68c' },
  },
};
export const ARENA_IDS = ['tusk', 'lion'];
