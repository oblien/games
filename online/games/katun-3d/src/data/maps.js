// Where everything stands. North is -z and always up on screen, x runs west to east. Metres.
// Same skeleton in every valley: homes, folds, trails and huts keep their places, so skills carry over.
// The simulation, the bots and the scenery all read this file through src/sim/ground.js.

/** Nobody walks outside. The river, the hills and the far forest are only scenery. */
export const BOUNDS = Object.freeze({ x0: -34, x1: 34, z0: -32, z1: 30 });
/** Height of the high pasture. */
export const PLATEAU = 4;
/** Half the width of a fold's gate */
export const GATE = 1.2;

/**
 * A home is a place. Which house lives there is match state (state.homes[i].house) and changes every year.
 * house: solid box, yaw is only for the picture. fold: half sizes. gate: middle of the gap (GATE half width) and its outward normal.
 * plots[season - 1]: building site of the Summer, Autumn and Winter blueprint, radius 1.7.
 * hut, vat, rack: the summer hut on the pasture. den: where wolves for this fold come from.
 */
const west = {
  id: 'west',
  house: { x: -28, z: -1.2, yaw: 0.35, hx: 2.7, hz: 2.5 },
  larder: { x: -24.2, z: -2.6 },
  fold: { x: -18.5, z: 3, hx: 4, hz: 3.5 },
  gate: { x: -14.5, z: 3, nx: 1, nz: 0 },
  fire: { x: -21.4, z: -2.8 },
  stack: { x: -18.4, z: -5.4 },
  pile: { x: -23, z: -5.8 },
  plots: [{ x: -27.4, z: 5.6 }, { x: -32.1, z: 4.4 }, { x: -28.4, z: -6.4 }],
  hut: { x: -13.4, z: -29.4, yaw: 0.25 },
  vat: { x: -10.8, z: -28.6 },
  rack: { x: -10.4, z: -30.6 },
  den: { x: -33, z: -17 },
};
const flip = (p) => ({ ...p, x: -p.x, ...(p.nx ? { nx: -p.nx } : {}), ...(p.yaw ? { yaw: -p.yaw } : {}) });
const east = {
  id: 'east',
  ...Object.fromEntries(Object.entries(west).filter(([k]) => !['id', 'plots'].includes(k)).map(([k, v]) => [k, flip(v)])),
  plots: west.plots.map(flip),
};
const south = {
  id: 'south',
  house: { x: 0.6, z: 25, yaw: 0, hx: 2.7, hz: 2.5 },
  larder: { x: -3.2, z: 23.2 },
  fold: { x: 0, z: 16, hx: 4, hz: 3.5 },
  gate: { x: 0, z: 12.5, nx: 0, nz: -1 },
  fire: { x: -5.9, z: 18.2 },
  stack: { x: 5.6, z: 28 },
  pile: { x: -8, z: 21 },
  plots: [{ x: -8.4, z: 25.4 }, { x: 8.6, z: 22.8 }, { x: 13.6, z: 24.6 }],
  hut: { x: 0, z: -30, yaw: 0 },
  vat: { x: 2.6, z: -28.8 },
  rack: { x: 3, z: -30.8 },
  den: { x: 20, z: 28.5 },
};

/** Mowing grids. cell: 1.1 m. per: cells that make one bundle. */
const CELL = 1.1;
const meadows = [
  { id: 'west', x: -14.5, z: 15.2, cols: 11, rows: 8, per: 6 },
  { id: 'east', x: 14.5, z: 15.2, cols: 11, rows: 8, per: 6 },
  { id: 'pasture', x: 0, z: -23.4, cols: 20, rows: 5, per: 4 },
].map((m) => Object.freeze({ ...m, cell: CELL }));

const common = {
  homes: [west, east, south],
  /** contests, lobby, Feast */
  floor: { x: 0, z: 2, r: 5 },
  /** where loose animals start: as far from every gate */
  commons: { x: 0, z: -2.4, rx: 9, rz: 4.6 },
  meadows,
  clover: [{ x: -9, z: -23, r: 3.2 }, { x: 0, z: -25, r: 3.2 }, { x: 9, z: -23, r: 3.2 }],
  /** cheese runs down here. People climb it at 60%, sheep do not */
  gully: { ax: 0, az: -11, bx: 0, bz: -19, half: 1.5 },
  /** visual river east of the fields */
  river: { x: 39, half: 3 },
};

export const MAPS = Object.freeze({
  kuci: {
    ...common,
    id: 'kuci', name: 'Kuči',
    trails: [{ ax: -9, az: -11, bx: -13, bz: -19, half: 2.25 }, { ax: 9, az: -11, bx: 13, bz: -19, half: 2.25 }],
    brook: { pts: [[-46, 12.5], [-34, 10.8], [-26, 10], [-14, 8.9], [0, 8], [14, 8.9], [26, 10], [34, 11], [39, 12]], half: 0.6, flood: 2 },
    lake: null,
    /** planks over the water: people and sheep on them are safe from the flood */
    planks: [{ x: 0, z: 8, hx: 1.3, hz: 2.4 }],
    well: { x: -5.4, z: -6.8, r: 0.9 },
    caravan: { x: 0, z: -5.4 },
    road: [[-46, -12.5], [-24, -10.6], [-12, -8.4], [0, -5.6], [12, -7.4], [24, -8.8], [34, -8.6], [48, -8]],
    forests: [{ x: -29.6, z: -16, rx: 4.6, rz: 3.8, n: 11 }, { x: 27.4, z: 17, rx: 4.6, rz: 4.6, n: 11 }],
    rocks: [{ x: 29.6, z: -16, rx: 4.2, rz: 3.4, n: 7 }, { x: -27.4, z: 17, rx: 4.4, rz: 4, n: 7 }],
    gustsExtra: 0,
  },
  durmitor: {
    ...common,
    id: 'durmitor', name: 'Durmitor',
    trails: [{ ax: -14, az: -11, bx: -13, bz: -19, half: 2.25 }, { ax: 14, az: -11, bx: 13, bz: -19, half: 2.25 }],
    brook: null,
    /** grows by `grow` metres when it floods, freezes in Winter */
    lake: { x: 0, z: -8.5, rx: 11, rz: 3, grow: 3 },
    planks: [{ x: 0, z: -5.6, hx: 1.1, hz: 1.6 }],
    well: null,
    caravan: { x: 0, z: -3 },
    road: [[-46, -2], [-34, -8.4], [-20, -9.4], [-13, -3.4], [0, -3], [13, -3.4], [20, -9.4], [34, -8.6], [48, -8]],
    forests: [{ x: -29.6, z: -16, rx: 4.6, rz: 3.8, n: 12 }],
    rocks: [{ x: 29.6, z: -16, rx: 4.2, rz: 3.4, n: 7 }, { x: -27.4, z: 17, rx: 4.4, rz: 4, n: 7 }, { x: 27.4, z: 17, rx: 4.4, rz: 4, n: 7 }],
    gustsExtra: 1,
  },
});
export const MAP_IDS = Object.freeze(Object.keys(MAPS));
/** All mowing cells of all grids, in this order: west, east, pasture. */
export const CELLS = meadows.reduce((n, m) => n + m.cols * m.rows, 0);
