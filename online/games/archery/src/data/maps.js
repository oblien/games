// The three maps as data. One description feeds the simulation, the bots, the visuals and the minimap.
// box: x, z, width (x), depth (z), height, measured from the north-west corner. cyl: x, z, radius, height.
// pads: x, z, landing x, landing z, landing height, top of the arc. spawns: Blue, then Red.
// The second half of every map is the first half turned by 180 degrees.

const RAW = {
  sunCourt: {
    name: 'Sun Court', text: 'Three lanes and a keep in the middle',
    shape: { type: 'rect', x0: 0, x1: 64, z0: 0, z1: 44 }, centre: [32, 22], edge: 'wall',
    solids: [
      ['box', 30, 19.5, 4, 5, 4], ['box', 14, 9, 2.5, 2.5, 3.4], ['box', 47.5, 9, 2.5, 2.5, 3.4], ['box', 14, 32.5, 2.5, 2.5, 3.4],
      ['box', 47.5, 32.5, 2.5, 2.5, 3.4], ['box', 22, 5, 0.9, 7, 3], ['box', 41.1, 32, 0.9, 7, 3], ['box', 6, 19, 2, 6, 3.4],
      ['box', 56, 19, 2, 6, 3.4], ['box', 24, 18, 0.8, 8, 2.1], ['box', 39.2, 18, 0.8, 8, 2.1], ['box', 30, 7, 4, 0.8, 2.1],
      ['box', 30, 36.2, 4, 0.8, 2.1], ['box', 20, 13, 5, 0.8, 1.1], ['box', 39, 30.2, 5, 0.8, 1.1], ['box', 39, 13, 5, 0.8, 1.1],
      ['box', 20, 30.2, 5, 0.8, 1.1], ['box', 11, 21, 0.8, 2.2, 1.1], ['box', 52.2, 21, 0.8, 2.2, 1.1], ['box', 27, 2.5, 10, 0.8, 1.1],
      ['box', 27, 40.7, 10, 0.8, 1.1], ['box', 5, 5, 4, 0.8, 1.1], ['box', 55, 38.2, 4, 0.8, 1.1],
    ],
    stands: [[3, 22], [61, 22]],
    spawns: [[[3.5, 24.5], [1.5, 5], [3, 36.5], [8.5, 14.5]], [[60.5, 19.5], [62.5, 39], [61, 7.5], [55.5, 29.5]]],
    pads: [[32, 14.5, 32, 20.8, 4, 5.4], [32, 29.5, 32, 23.2, 4, 5.4]],
    pies: [[32, 5.2], [32, 38.8]], crates: [[18, 22], [46, 22]],
    hill: { x: 32, z: 22, y: 4, w: 4, d: 5 },
    sockets: [[15.25, 4.3, 10.25], [48.75, 4.3, 10.25], [15.25, 4.3, 33.75], [48.75, 4.3, 33.75], [7, 4.3, 22], [57, 4.3, 22], [32, 3, 7.4], [32, 3, 36.6], [22.45, 3.9, 8.5], [41.55, 3.9, 35.5], [30.6, 4.9, 20.2], [33.4, 4.9, 23.8]],
    seats: [[32, 5.2, -3.5], [32, 5.2, 47.5], [-3.5, 5.2, 22], [67.5, 5.2, 22]],
    rain: { x: 32, z: 22, r: [36, 22, 12] },
  },
  fountainSquare: {
    name: 'Fountain Square', text: 'Tight corners around the fountain',
    shape: { type: 'oct', hx: 27, hz: 20, cut: 37 }, centre: [0, 0], edge: 'wall',
    solids: [
      ['cyl', 0, 0, 3.5, 0.9], ['cyl', 0, 0, 1, 3.4], ['box', -19.8, -2.6, 1.6, 5.2, 3.4], ['box', 18.2, -2.6, 1.6, 5.2, 3.4],
      ['box', -11.2, -13.6, 2.4, 2.4, 3.4], ['box', 8.8, 11.2, 2.4, 2.4, 3.4], ['box', -12.6, 8.2, 2.4, 2.4, 3.4], ['box', 10.2, -10.6, 2.4, 2.4, 3.4],
      ['box', -13.4, -6.4, 0.9, 4.2, 2.1], ['box', 12.5, 2.2, 0.9, 4.2, 2.1], ['box', -7.6, 9.4, 4.2, 0.9, 2.1], ['box', 3.4, -10.3, 4.2, 0.9, 2.1],
      ['box', -7.4, -4.6, 0.9, 3, 1.1], ['box', 6.5, 1.6, 0.9, 3, 1.1], ['box', -9.6, 2.6, 3, 0.9, 1.1], ['box', 6.6, -3.5, 3, 0.9, 1.1],
      ['box', -4.6, -15.6, 3.6, 0.9, 1.1], ['box', 1, 14.7, 3.6, 0.9, 1.1], ['box', -19.4, 8.6, 3, 0.9, 1.1], ['box', 16.4, -9.5, 3, 0.9, 1.1],
      ['box', -22.6, -9.4, 3.6, 0.9, 2.1], ['box', 19, 8.5, 3.6, 0.9, 2.1], ['box', -16.4, 12.4, 0.9, 3.4, 2.1], ['box', 15.5, -15.8, 0.9, 3.4, 2.1],
      ['box', -4.4, -11.6, 0.9, 2.6, 2.1], ['box', 3.5, 9, 0.9, 2.6, 2.1],
    ],
    stands: [[-23.5, 0], [23.5, 0]],
    spawns: [[[-20, 15], [-19.5, -5], [-19, -15.5], [-25.5, 6]], [[20, -15], [19.5, 5], [19, 15.5], [25.5, -6]]],
    pads: [[0, 7.5, -4.5, -7.5, 0, 6], [0, -7.5, 4.5, 7.5, 0, 6]],
    pies: [[0, -18], [0, 18]], crates: [[-15.8, 0], [15.8, 0]],
    sockets: [[-17, 4.8, -20], [0, 5.2, -20], [17, 4.8, -20], [-17, 4.8, 20], [0, 5.2, 20], [17, 4.8, 20], [-10, 3.9, -12.4], [10, 3.9, 12.4], [-11.4, 3.9, 9.4], [11.4, 3.9, -9.4], [-19, 3.9, 0], [19, 3.9, 0]],
    seats: [[0, 5.2, -23], [0, 5.2, 23], [-30, 5.2, 0], [30, 5.2, 0]],
    rain: { x: 0, z: 0, r: [32, 19, 11] },
  },
  aqueduct: {
    name: 'The Aqueduct', text: 'Narrow, falling apart, long way down',
    shape: { type: 'rect', x0: -24, x1: 24, z0: -4.5, z1: 4.5 }, centre: [0, 0], edge: 'fall', segment: 6,
    solids: [
      ['cyl', 0, 0, 1.1, 2.1], ['box', -16.7, -3, 1.4, 1.4, 3.4], ['box', 15.3, 1.6, 1.4, 1.4, 3.4], ['box', -19.4, 1, 0.8, 2.4, 1.1],
      ['box', 18.6, -3.4, 0.8, 2.4, 1.1], ['box', -11.4, 0.4, 0.8, 2.6, 2.1], ['box', 10.6, -3, 0.8, 2.6, 2.1], ['box', -5.6, -2.8, 2.6, 0.8, 1.1],
      ['box', 3, 2, 2.6, 0.8, 1.1],
    ],
    stands: [],
    spawns: [[[-23, 1.4], [-18, -3.6], [-22, -3.6], [-19.5, -0.1]], [[23, -1.4], [18, 3.6], [22, 3.6], [19.5, 0.1]]],
    pads: [[-13.6, -2.4, -3.6, -0.4, 0, 4.2], [13.6, 2.4, 3.6, 0.4, 0, 4.2]],
    pies: [], crates: [[0, 3.2], [0, -3.2]],
    sockets: [[-16, 4.3, -2.3], [16, 4.3, 2.3], [0, 3, 0], [-22, 2.4, -6], [22, 2.4, 6], [-8, 2.4, 6.5], [8, 2.4, -6.5]],
    seats: [[0, 4.5, -11], [0, 4.5, 11], [-31, 5.5, 0], [31, 5.5, 0]],
    rain: null,
  },
};
/** The position is the number on the wire. */
export const MAP_IDS = Object.keys(RAW);

/**
 * @typedef {{type:'box',i:number,x0:number,x1:number,z0:number,z1:number,h:number,thin:'x'|'z'|null,seg:number}
 *   | {type:'cyl',i:number,x:number,z:number,r:number,h:number,seg:number}} Solid
 *   thin: the axis a hop goes along, for walls low and narrow enough to vault. seg: 0 stays, 1 is the pair of outer segments, 2 the next, 3 the next.
 * @typedef {{i:number,x:number,z:number,tx:number,tz:number,ty:number,top:number}} Pad
 * @typedef {{id:string,index:number,name:string,text:string,shape:any,edge:'wall'|'fall',segment:number,bounds:{x0:number,x1:number,z0:number,z1:number},
 *   centre:{x:number,z:number},solids:Solid[],stands:{x:number,z:number}[],spawns:{x:number,z:number}[][],pads:Pad[],pies:{x:number,z:number}[],
 *   crates:{x:number,z:number}[],hill:null|{x:number,z:number,y:number,w:number,d:number},sockets:{x:number,y:number,z:number}[],
 *   seats:{x:number,y:number,z:number}[],rain:null|{x:number,z:number,r:number[]}}} GameMap
 */

const cache = new Map();
/** @returns {GameMap} shared and never changed at run time. What has fallen off is `cut`, a number that travels in shared.match. */
export function getMap(id) {
  if (!RAW[id]) id = MAP_IDS[0];
  if (cache.has(id)) return cache.get(id);
  const raw = RAW[id], s = raw.shape;
  const bounds = s.type === 'rect' ? { x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1 } : { x0: -s.hx, x1: s.hx, z0: -s.hz, z1: s.hz };
  const point = ([x, z]) => ({ x, z });
  // Counted from the rim: |x| 18 to 24 falls first (1), 12 to 18 second (2), 6 to 12 third (3), the middle stays (0).
  const segmentOf = (x) => (raw.segment && Math.abs(x) > raw.segment ? 1 + Math.floor((bounds.x1 - Math.abs(x)) / raw.segment) : 0);
  const map = {
    id, index: MAP_IDS.indexOf(id), name: raw.name, text: raw.text, shape: s, edge: raw.edge, segment: raw.segment ?? 0, bounds, centre: point(raw.centre),
    solids: raw.solids.map((row, i) => {
      if (row[0] === 'cyl') return { type: 'cyl', i, x: row[1], z: row[2], r: row[3], h: row[4], seg: segmentOf(row[1]) };
      const [, x, z, w, d, h] = row;
      const thin = h <= 1.11 && Math.min(w, d) <= 1.2 ? (w < d ? 'x' : 'z') : null;
      return { type: 'box', i, x0: x, x1: x + w, z0: z, z1: z + d, h, thin, seg: segmentOf(x + w / 2) };
    }),
    stands: raw.stands.map(point), spawns: raw.spawns.map((team) => team.map(point)),
    pads: raw.pads.map(([x, z, tx, tz, ty, top], i) => ({ i, x, z, tx, tz, ty, top })),
    pies: raw.pies.map(point), crates: raw.crates.map(point), hill: raw.hill ?? null,
    sockets: raw.sockets.map(([x, y, z]) => ({ x, y, z })), seats: raw.seats.map(([x, y, z]) => ({ x, y, z })), rain: raw.rain && { x: raw.rain.x, z: raw.rain.z, r: raw.rain.r },
  };
  cache.set(id, map);
  return map;
}

/** Half length of what is left of a map that falls apart. cut: how many outer pairs of segments are gone, 0 to 3. */
export const leftOf = (map, cut) => (map.segment ? map.bounds.x1 - map.segment * cut : Infinity);
