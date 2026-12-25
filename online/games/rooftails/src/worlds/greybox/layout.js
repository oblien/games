// The test world and the worked example of the layout format (types.js). Six zones, six rooms, about 300 props.
// Yaw in degrees: 0 faces -z, 90 faces -x, 180 faces +z, -90 faces +x. A wall scene stands ON the wall face and looks away from it:
//   against a south wall (+z) yaw 0, north wall (-z) yaw 180, east wall (+x) yaw 90, west wall (-x) yaw -90.

const door = (side, at, w = 1.2) => ({ side, at, w, kind: 'door' });
const window = (side, at, w = 1.4) => ({ side, at, w, kind: 'window' });
const wall = (x, z, w, d, y = 0, h = 1.5) => ({ x, y, z, w, h, d, tag: 'wall' });

export default {
  id: 'greybox',
  bounds: [-20.5, -21, 20.5, 13],
  killY: -3,
  zones: [
    { id: 'row', name: 'Row', rect: [-7, -7, 7, 13], y: 0 },
    { id: 'garden', name: 'Garden', rect: [-20.5, -7, -9.5, 13], y: 0.8 },
    { id: 'relay', name: 'Relay', rect: [9.5, -7, 20.5, 13], y: 0.4 },
    { id: 'market', name: 'Market', rect: [-7, -21, 7, -9], y: 1 },
    { id: 'laundry', name: 'Laundry', rect: [-20.5, -21, -9.5, -9], y: 0.5 },
    { id: 'terrace', name: 'Terrace', rect: [9.5, -21, 20.5, -9], y: 1.2 },
  ],
  floors: [
    { rect: [-7, -7, 7, 13], y: 0, surface: 'stone' },
    { rect: [-20.5, -7, -9.5, 13], y: 0.8, surface: 'wood' },
    { rect: [9.5, -7, 20.5, 13], y: 0.4, surface: 'metal' },
    { rect: [-7, -21, 7, -9], y: 1, surface: 'stone' },
    { rect: [-20.5, -21, -9.5, -9], y: 0.5, surface: 'stone' },
    { rect: [9.5, -21, 20.5, -9], y: 1.2, surface: 'wood' },
    // Bridges. Ramps: y at the small end of the axis, y1 at the large end.
    { rect: [-9.5, 0, -7, 2.4], y: 0.8, y1: 0, axis: 'x', surface: 'wood' }, { rect: [-9.5, 9, -7, 11], y: 0.8, y1: 0, axis: 'x', surface: 'wood' },
    { rect: [7, 0, 9.5, 2.4], y: 0, y1: 0.4, axis: 'x', surface: 'wood' }, { rect: [7, 6.4, 9.5, 8.4], y: 0, y1: 0.4, axis: 'x', surface: 'wood' },
    { rect: [-1.2, -9, 1.2, -7], y: 1, y1: 0, axis: 'z', surface: 'wood' }, { rect: [4.4, -9, 6.4, -7], y: 1, y1: 0, axis: 'z', surface: 'wood' },
    { rect: [-16, -9, -13.8, -7], y: 0.5, y1: 0.8, axis: 'z', surface: 'wood' }, { rect: [13.8, -9, 16, -7], y: 1.2, y1: 0.4, axis: 'z', surface: 'wood' },
    { rect: [-9.5, -14.4, -7, -12], y: 0.5, y1: 1, axis: 'x', surface: 'wood' }, { rect: [7, -14.4, 9.5, -12], y: 1, y1: 1.2, axis: 'x', surface: 'wood' },
  ],
  rooms: [
    { id: 'noodles', name: 'Noodle Bar', zone: 0, x: 3.4, z: 10.2, y: 0, w: 6, d: 4.4, openings: [door('n', -2), door('w', -0.8), window('n', 1.5)] },
    { id: 'tea', name: 'Tea House', zone: 1, x: -17.3, z: 9.6, y: 0.8, w: 5.4, d: 5, openings: [door('n', -1.4), door('e', 0), window('n', 1.4)] },
    { id: 'arcade', name: 'Arcade', zone: 2, x: 17.2, z: 9, y: 0.4, w: 5.8, d: 6.4, openings: [door('w', -2.2), door('n', -1.6), window('n', 1.4)] },
    { id: 'fish', name: 'Fish Hall', zone: 3, x: -3.2, z: -18, y: 1, w: 6.6, d: 4.8, openings: [door('s', -2.2), door('e', 1.4), window('s', 1.2)] },
    { id: 'laundromat', name: 'Laundromat', zone: 4, x: -17.4, z: -17.8, y: 0.5, w: 5, d: 5, openings: [door('s', 1.4), door('e', -1), window('s', -1)] },
    { id: 'workshop', name: 'Workshop', zone: 5, x: 17.4, z: -18, y: 1.2, w: 5, d: 4.6, openings: [door('w', 1), door('s', 1.2), window('s', -1)] },
  ],
  solids: [
    wall(-6.9, 10.2, 0.2, 4.6), wall(-20.4, -3.2, 0.2, 4, 0.8), wall(20.4, -3.6, 0.2, 4.4, 0.4), wall(4.4, -20.9, 4.4, 0.2, 1), wall(-12, -20.9, 4, 0.2, 0.5), wall(12, -20.9, 4.2, 0.2, 1.2),
    { x: 0, y: 0, z: 3.4, w: 1.1, h: 0.5, d: 1.1, tag: 'fountain' },
    { x: -9.7, y: 0.8, z: 5.6, w: 0.12, h: 0.8, d: 5, tag: 'rail' }, { x: 9.7, y: 0.4, z: 4.4, w: 0.12, h: 0.8, d: 3, tag: 'rail' },
  ],
  places: [
    { v: 'counter', x: 4.1, z: 11.4, yaw: 0 }, { v: 'dining', x: 4.6, z: 9.5, yaw: 0 }, { v: 'porch', x: 4.6, z: 7.84, yaw: 0 }, { v: 'dining', x: -3.6, z: 4.4, yaw: 90 },
    { v: 'stall', x: -4.6, z: -3.8, yaw: 0 }, { v: 'stall', x: 3.8, z: -3.6, yaw: 0 }, { v: 'utility', x: -6.8, z: 10.2, yaw: -90 },
    { v: 'lowtable', x: -18, z: 10.4, yaw: 0 }, { v: 'lowtable', x: -12, z: 1.8, yaw: 90 }, { v: 'shelfwall', x: -20.3, z: -3.2, yaw: -90 }, { v: 'garden', x: -13, z: 11.4, yaw: 0 }, { v: 'garden', x: -16.8, z: 3.6, yaw: 0 }, { v: 'porch', x: -16.2, z: 6.94, yaw: 0 },
    { v: 'bigroom', x: 17.3, z: 12.2, yaw: 0 }, { v: 'bigroom', x: 20.3, z: -3.6, yaw: 90 }, { v: 'utility', x: 20.1, z: 8.6, yaw: 90 }, { v: 'utility', x: 17.8, z: 5.64, yaw: 0 }, { v: 'nook', x: 15.6, z: 9.4, yaw: -30 }, { v: 'nook', x: 11.4, z: 10.9, yaw: 20 }, { v: 'workyard', x: 13, z: -3.4, yaw: 0 },
    { v: 'coldroom', x: -3.6, z: -20.4, yaw: 180 }, { v: 'coldroom', x: 3.8, z: -20.8, yaw: 180 }, { v: 'stall', x: -4.6, z: -12, yaw: 180 }, { v: 'stall', x: 4.2, z: -11.6, yaw: 180 }, { v: 'storage', x: 4.6, z: -17, yaw: 0, y: 1 },
    { v: 'washroom', x: -17.4, z: -20.3, yaw: 180 }, { v: 'washroom', x: -11.9, z: -20.8, yaw: 180 }, { v: 'porch', x: -18.2, z: -15.14, yaw: 180 }, { v: 'nook', x: -11.4, z: -11.4, yaw: 200 }, { v: 'garden', x: -17.6, z: -11.2, yaw: 180 },
    { v: 'storage', x: 17.4, z: -20.3, yaw: 180 }, { v: 'storage', x: 12, z: -20.8, yaw: 180 }, { v: 'nook', x: 18.6, z: -17, yaw: 160 }, { v: 'garden', x: 18.2, z: -11, yaw: 180 }, { v: 'workyard', x: 12.4, z: -14.6, yaw: 90 },
  ],
  singles: [
    { kind: 'wanderer', x: -2, z: 0.6, yaw: 40 }, { kind: 'wanderer', x: -13.4, z: -1.2, yaw: 140 }, { kind: 'wanderer', x: 12, z: 3.2, yaw: 80 }, { kind: 'wanderer', x: 1, z: -14.4, yaw: 0 }, { kind: 'wanderer', x: -13.4, z: -14.2, yaw: 0 }, { kind: 'wanderer', x: 15.6, z: -13, yaw: 0 },
    { kind: 'tv', x: 5.9, z: 9.1, yaw: 90 }, { kind: 'tv', x: -11, z: -6, yaw: 20 }, { kind: 'locker', x: 6.6, z: 5.4, yaw: 90 }, { kind: 'locker', x: -10.2, z: -12.8, yaw: 90 }, { kind: 'cart', x: 0.6, z: -11.2, yaw: 90 }, { kind: 'cart', x: -4.7, z: 0.8, yaw: 15 },
    { kind: 'machine', x: -6.3, z: 7, yaw: -90 }, { kind: 'machine', x: -10.2, z: 7, yaw: 90 }, { kind: 'statue', x: 0.2, z: 3.4, yaw: 0, y: 0.5 }, { kind: 'fan', x: 6.6, z: 2.8, yaw: 90 }, { kind: 'stand', x: -10.1, z: 3.4, yaw: 90 }, { kind: 'shelf', x: 2.6, z: 12.18, yaw: 0 }, { kind: 'tv', x: 10.2, z: -5.8, yaw: 0 }, { kind: 'loaf', x: -0.2, z: 3.7, yaw: 60, y: 0.5 }, { kind: 'loaf', x: -0.25, z: 3.15, yaw: 10, y: 0.5 },
  ],
  lanes: [
    [[0, -9], [0, 1], [-1.6, 3], [-1.6, 6], [0, 7], [0, 13]], [[-9, 1.2], [0, 1.2], [9, 1.2]], [[-15, -7], [-14.6, 0], [-14.4, 12]], [[15, -7], [15, -1], [12.6, 2], [12.6, 12]],
    [[0, -9], [0, -13.2], [-7, -13.2]], [[0, -13.2], [9, -13.2], [14.6, -12.6]], [[-15, -9], [-14, -13.2], [-9.5, -13.2]], [[15, -9], [15, -16]],
  ],
  shutters: [
    { x: -8.25, y: 0, z: 1.2, w: 0.14, h: 3.2, d: 2.4, zones: [0, 1] }, { x: -8.25, y: 0, z: 10, w: 0.14, h: 3.2, d: 2, zones: [0, 1] }, { x: 8.25, y: 0, z: 1.2, w: 0.14, h: 3.2, d: 2.4, zones: [0, 2] }, { x: 8.25, y: 0, z: 7.4, w: 0.14, h: 3.2, d: 2, zones: [0, 2] },
    { x: 0, y: 0, z: -8, w: 2.4, h: 3.4, d: 0.14, zones: [0, 3] }, { x: 5.4, y: 0, z: -8, w: 2, h: 3.4, d: 0.14, zones: [0, 3] }, { x: -14.9, y: 0.4, z: -8, w: 2.2, h: 3.2, d: 0.14, zones: [1, 4] }, { x: 14.9, y: 0.4, z: -8, w: 2.2, h: 3.4, d: 0.14, zones: [2, 5] },
    { x: -8.25, y: 0.4, z: -13.2, w: 0.14, h: 3.2, d: 2.4, zones: [3, 4] }, { x: 8.25, y: 0.9, z: -13.2, w: 0.14, h: 3.2, d: 2.4, zones: [3, 5] },
  ],
  warm: [{ x: 6, y: 0, z: 11.4, zone: 0 }, { x: -20, y: 0.8, z: 12, zone: 1 }, { x: 14.6, y: 0.4, z: 12, zone: 2 }, { x: 0, y: 1, z: -20, zone: 3 }, { x: -19.7, y: 0.5, z: -17, zone: 4 }, { x: 19.6, y: 1.2, z: -18.6, zone: 5 }],
  bells: [{ x: -5.6, y: 0, z: 1.8, yaw: 0, zone: 0 }, { x: -19.6, y: 0.8, z: 0.4, yaw: 0, zone: 1 }, { x: 10.6, y: 1.2, z: -10.2, yaw: 0, zone: 5 }],
  gates: {
    patrol: [{ x: -0.8, y: 0, z: 12.2, yaw: 0 }, { x: -1.8, y: 0, z: 12.2, yaw: 0 }, { x: -2.8, y: 0, z: 12.2, yaw: 0 }, { x: -3.8, y: 0, z: 12.2, yaw: 0 }],
    hiders: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => ({ x: -2 + (i % 4) * 0.7, y: 0, z: -1.6 - Math.floor(i / 4) * 0.7, yaw: 180 })),
  },
  yard: { x: 0, y: 0, z: 2, r: 5.5 },
  paths: [
    [[-2, 0.6], [2.4, 0.4], [2.4, 5.6], [-1.6, 6.2]], [[-13.4, -1.2], [-14.6, -5.6], [-17.4, -0.6], [-15.2, 0.4]], [[12, 3.2], [15.6, 2.6], [15.6, 0.4], [11.2, 0]],
    [[1, -14.4], [-5, -14.6], [-1, -13.6], [5.4, -14]], [[-13.4, -14.2], [-13.6, -10.4], [-15.4, -13.2]], [[15.6, -13], [15.4, -10.2], [13.4, -10.6]],
  ],
  lamps: [
    { x: 3.4, y: 2.4, z: 10, color: '#ffb35c', power: 1.4, range: 6 }, { x: -17.3, y: 3, z: 9.6, color: '#ffc27a', power: 1.3, range: 6 }, { x: 17.2, y: 2.6, z: 9, color: '#ff4f8b', power: 1.4, range: 6 },
    { x: -3.2, y: 3.3, z: -18, color: '#bfe9ff', power: 1.4, range: 6 }, { x: -17.4, y: 2.8, z: -17.8, color: '#fff0c8', power: 1.3, range: 6 }, { x: 17.4, y: 3.4, z: -18, color: '#ffb35c', power: 1.3, range: 6 },
    { x: -4.6, y: 1.9, z: -4.4, color: '#ff8a4a', power: 1, range: 5, flicker: 0.1 }, { x: 3.8, y: 1.9, z: -4.2, color: '#4fe3ff', power: 1, range: 5 },
  ],
};
