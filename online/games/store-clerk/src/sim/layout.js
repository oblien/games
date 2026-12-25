// Turns a text grid from data/maps.js into numbers: solids, racks, tills, queues, doors, spawns.
// Used by the rules, the bots, the guests' own prediction and the 3D store. Pure data plus a few pure helpers.
// Origin is the top left corner of the text, +x to the right, +z down. The middle of cell (c, r) is (c + 0.5, r + 0.5).
import { MAPS } from '../data/maps.js';
import { BIGS, GOOD } from '../data/goods.js';
import { TUNE } from '../data/tune.js';

/**
 * @typedef {{x:number,z:number}} Spot
 * @typedef {{x0:number,z0:number,x1:number,z1:number,h:number,kind:string,ref:number}} Solid  axis aligned box from the floor to h. kind: wall inner kerb delivery office till freezer pallet hatch window bin pyramid rack gate prop
 * @typedef {object} RackSpot everything that holds goods. Always 10 slots: 0 to 4 lower row, 5 to 9 upper row, counted along the axis
 * @property {number} i index in S.racks and on the wire
 * @property {'shelf'|'freezer'|'bin'|'pyramid'} kind only shelves topple
 * @property {number} x centre
 * @property {number} z
 * @property {number} w size along x
 * @property {number} d size along z
 * @property {'x'|'z'} axis long side. Goods face +z when the axis is x, and +x when it is z (the camera sees only those sides)
 * @property {number} good index in GOODS: what belongs here
 * @property {number} aisle number on the sign, 1 based
 * @property {number} team 0, 1 or -1 for both
 * @property {Spot[]} stands free spots where a person can stand to use it, best first
 * @typedef {{i:number,x:number,z:number,w:number,d:number,clerk:Spot,head:Spot,queue:Spot[],dir:number,team:number}} TillSpot dir: 1 queue grows to +x, -1 to -x
 * @typedef {object} Layout
 * @property {string} id
 * @property {string} name
 * @property {string} theme
 * @property {string|null} twist
 * @property {number} w columns, metres along x
 * @property {number} d rows, metres along z
 * @property {string[]} rows
 * @property {Solid[]} solids everything that never moves. Shelves are not in here, see rackSolid
 * @property {RackSpot[]} racks
 * @property {TillSpot[]} tills
 * @property {{i:number,x:number,z:number,team:number}[]} pallets one stack of boxes each
 * @property {{x:number,z:number,team:number,out:Spot}[]} doors EXIT mats. out: just outside
 * @property {{x:number,z:number,team:number}[]} delivery where trucks drop boxes and late clerks fall out of one
 * @property {Spot[]} office where Mr. Crumb comes from
 * @property {{x:number,z:number,team:number}[]} mops
 * @property {{x:number,z:number,team:number}[]} carts
 * @property {{x:number,z:number,team:number}[]} spawns two clerks fit on one
 * @property {{x0:number,z0:number,x1:number,z1:number}[]} gates cells X
 * @property {{x0:number,z0:number,x1:number,z1:number}[]} ice
 * @property {{x0:number,z0:number,x1:number,z1:number}|null} street
 * @property {{x0:number,z0:number,x1:number,z1:number}[]} stock floor of the stockroom
 * @property {{kind:string,x:number,z:number,w:number,d:number}[]} props Break Room furniture: aprons, clock, bin, tv
 * @property {number} teams 1 or 2
 */

const WALLS = '#DB';
/** Characters nobody walks through. X depends on the gate, shelves on whether they stand */
export const SOLID = new Set([...'#DBTFVYHwPAkUJ']);

const cache = new Map();
/** @returns {Layout} the same object for the same id, never change it */
export function getLayout(id) {
  if (!cache.has(id)) cache.set(id, parse(id, MAPS[id] ?? MAPS['corner-shop']));
  return cache.get(id);
}

/** Connected cells of one character as boxes. split: longest box along either side */
function blocks(rows, char, split = 99) {
  const seen = new Set(), out = [];
  rows.forEach((row, z) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== char || seen.has(x + ',' + z)) continue;
      let w = 1, d = 1;
      while (w < split && row[x + w] === char && !seen.has(x + w + ',' + z)) w++;
      while (d < split && z + d < rows.length && [...Array(w)].every((_, i) => rows[z + d][x + i] === char)) d++;
      for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) seen.add(x + a + ',' + (z + b));
      out.push({ x0: x, z0: z, x1: x + w, z1: z + d });
    }
  });
  return out;
}
const mid = (b) => ({ x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 });

function parse(id, map) {
  const rows = map.grid.split('\n').filter((r) => r.length);
  const w = Math.max(...rows.map((r) => r.length)), d = rows.length;
  const break_ = map.theme === 'break';
  const teams = map.modes.includes('rival') ? 2 : 1;
  const at = (x, z) => rows[Math.floor(z)]?.[Math.floor(x)] ?? '#';
  const free = (x, z) => !SOLID.has(at(x, z)) && !/[1-8]/.test(at(x, z)) && at(x, z) !== 'X';
  const shared = map.twist === 'shared';
  const team = (x) => (teams === 1 ? 0 : x < w / 2 ? 0 : 1);
  const spot = (b) => ({ ...mid(b), team: team(mid(b).x) });
  const solids = [];
  const solid = (b, h, kind, ref = -1) => solids.push({ ...b, h, kind, ref });

  // Walls: the top and left sides are tall, the bottom and right ones a low kerb, so nothing hides the store.
  // Walls inside the store are cut off at 1.15 m: people walk around them, thrown things fly over.
  for (const b of blocks(rows, '#')) {
    if (b.x0 >= w - 1 || b.z0 >= d - 1) solid(b, 0.35, 'kerb');
    else if (b.x0 === 0 || b.z0 === 0) solid(b, 2.4, 'wall');
    else solid(b, 1.15, 'inner');
  }
  for (const c of ['D', 'B']) for (const b of blocks(rows, c)) solid(b, 2.4, c === 'D' ? 'delivery' : 'office');
  for (const b of blocks(rows, 'w')) solid(b, 1.6, 'window');
  for (const b of blocks(rows, 'H')) solid(b, 0.95, 'hatch');

  // Everything that holds goods.
  const racks = [];
  const rack = (kind, b, good) => {
    const m = mid(b), rw = b.x1 - b.x0, rd = b.z1 - b.z0, axis = rw >= rd ? 'x' : 'z';
    const stands = [];
    const side = (x, z, order) => free(x, z) && stands.push({ x, z, order });
    // The front (the side people can see) first, then the back, then the ends.
    for (const [k, off] of [[0, 0], [1, 1], [2, -1]]) {
      if (axis === 'x') side(m.x + off, b.z1 + 0.55, k), side(m.x + off, b.z0 - 0.55, k + 3);
      else side(b.x1 + 0.55, m.z + off, k), side(b.x0 - 0.55, m.z + off, k + 3);
    }
    if (axis === 'x') side(b.x0 - 0.55, m.z, 6), side(b.x1 + 0.55, m.z, 7);
    else side(m.x, b.z0 - 0.55, 6), side(m.x, b.z1 + 0.55, 7);
    stands.sort((p, q) => p.order - q.order);
    racks.push({ i: racks.length, kind, x: m.x, z: m.z, w: rw, d: rd, axis, good, aisle: racks.length + 1, team: team(m.x), stands: stands.map(({ x, z }) => ({ x, z })) });
    if (kind !== 'shelf') solid(b, kind === 'freezer' ? 0.95 : 0.8, kind, racks.length - 1);
  };
  for (let n = 1; n <= 8; n++) for (const b of blocks(rows, String(n), 4)) rack('shelf', b, GOOD[map.goods[n - 1]]);
  for (const b of blocks(rows, 'F', 4)) rack('freezer', b, GOOD.fish);
  for (const b of blocks(rows, 'V')) rack('bin', b, GOOD.melon);
  for (const b of blocks(rows, 'Y')) rack('pyramid', b, GOOD.ketchup);

  // Tills: TTT, the clerk stands above the middle, the queue starts at one end.
  const tills = blocks(rows, 'T').map((b, i) => {
    const m = mid(b);
    solid(b, 0.95, 'till', i);
    const dir = at(b.x1 + 0.5, m.z) === 'q' ? 1 : -1;
    const head = { x: dir > 0 ? b.x1 + 0.5 : b.x0 - 0.5, z: m.z };
    const queue = [];
    for (let k = 0; k < 8 && free(head.x + dir * k * 0.85, head.z); k++) queue.push({ x: head.x + dir * k * 0.85, z: head.z });
    return { i, x: m.x, z: m.z, w: b.x1 - b.x0, d: b.z1 - b.z0, clerk: { x: Math.floor(m.x) + 0.5, z: b.z0 - 0.5 }, head, queue, dir, team: team(m.x) };
  });

  const pallets = [];
  for (const b of blocks(rows, 'P', 1)) {
    pallets.push({ i: pallets.length, ...mid(b), team: shared ? -1 : team(mid(b).x) });
    solid(b, 0.15, 'pallet', pallets.length - 1);
  }
  // Doors: E cells on an outer wall or in the wall towards the street.
  const doors = blocks(rows, 'E').map((b) => {
    const m = mid(b), outward = teams === 2 ? (m.x < w / 2 ? 1 : -1) : m.x < w / 2 ? -1 : 1;
    return { x: m.x - outward * 0.6, z: m.z, team: team(m.x), out: { x: m.x + outward * 1.2, z: m.z } };
  });
  /** The nearest free cell next to a door in the wall. Pallets often stand right in front of it. */
  const inside = (b) => {
    const m = mid(b);
    let best = m, near = 99;
    for (let z = 1; z < d - 1; z++)
      for (let x = 1; x < w - 1; x++) {
        const n = Math.hypot(x + 0.5 - m.x, z + 0.5 - m.z);
        if (n < near && free(x, z)) (near = n), (best = { x: x + 0.5, z: z + 0.5 });
      }
    return best;
  };
  const props = [];
  if (break_)
    for (const [c, kind, h] of [['A', 'aprons', 1.6], ['k', 'clock', 1.2], ['U', 'bin', 0.7], ['J', 'tv', 1.3]])
      for (const b of blocks(rows, c)) props.push({ kind, ...mid(b), w: b.x1 - b.x0, d: b.z1 - b.z0 }), solid(b, h, 'prop');
  const street = blocks(rows, '=').reduce((all, b) => (all ? { x0: Math.min(all.x0, b.x0), z0: Math.min(all.z0, b.z0), x1: Math.max(all.x1, b.x1), z1: Math.max(all.z1, b.z1) } : b), null);

  return Object.freeze({
    id, name: map.name, theme: map.theme, twist: map.twist, w, d, rows, teams, solids, racks, tills, pallets, doors, props, street,
    delivery: blocks(rows, 'D').map((b) => ({ ...inside(b), team: team(mid(b).x) })),
    office: blocks(rows, 'B').map(inside),
    mops: blocks(rows, 'M', 1).map(spot),
    carts: blocks(rows, 'C', 1).map(spot),
    spawns: blocks(rows, 'o', 1).map(spot),
    gates: blocks(rows, 'X'),
    ice: blocks(rows, '~'),
    stock: break_ ? [] : blocks(rows, 'K'),
  });
}

/** The character of the cell at a point. Outside is wall. */
export const cellAt = (layout, x, z) => layout.rows[Math.floor(z)]?.[Math.floor(x)] ?? '#';
export const inBox = (b, x, z, grow = 0) => x > b.x0 - grow && x < b.x1 + grow && z > b.z0 - grow && z < b.z1 + grow;
export const onIce = (layout, x, z) => layout.twist === 'ice' && cellAt(layout, x, z) === '~';

/**
 * The box a shelf occupies now. It stands on its own cells, a fallen one lies beside them in the direction it fell.
 * @param {RackSpot} spot @param {number} tilt degrees, positive falls towards +z (axis x) or +x (axis z)
 * @returns {Solid|null} null for racks that are part of layout.solids
 */
export function rackSolid(spot, tilt = 0) {
  if (spot.kind !== 'shelf') return null;
  const lying = Math.abs(tilt) > 45, dir = Math.sign(tilt), reach = lying ? TUNE.rack.height + 0.2 : 0;
  const box = { x0: spot.x - spot.w / 2, x1: spot.x + spot.w / 2, z0: spot.z - spot.d / 2, z1: spot.z + spot.d / 2, h: lying ? 0.5 : TUNE.rack.height, kind: 'rack', ref: spot.i };
  const inset = 0.06;
  if (spot.axis === 'x') {
    box.z0 += inset, box.z1 -= inset;
    if (lying) dir > 0 ? (box.z1 += reach, box.z0 += 0.5) : (box.z0 -= reach, box.z1 -= 0.5);
  } else {
    box.x0 += inset, box.x1 -= inset;
    if (lying) dir > 0 ? (box.x1 += reach, box.x0 += 0.5) : (box.x0 -= reach, box.x1 -= 0.5);
  }
  return box;
}

/** Everything solid right now: walls and furniture, shelves as they stand or lie, a closed gate, big objects. Works on the state and on a decoded frame. */
export function solidsNow(layout, world) {
  const out = layout.solids.slice();
  for (const spot of layout.racks) {
    const s = rackSolid(spot, world?.racks?.[spot.i]?.tilt ?? 0);
    if (s) out.push(s);
  }
  if (!world?.env?.gate) for (const g of layout.gates) out.push({ ...g, h: 2, kind: 'gate', ref: -1 });
  for (const b of world?.bigs?.values?.() ?? []) out.push(bigSolid(b));
  return out;
}
/** The box a fridge or a cake occupies, turned ones get the box around them. ref: id of the big object */
export function bigSolid(b) {
  const [w, h, d] = BIGS[b.k].size, c = Math.abs(Math.cos(b.yaw)), s = Math.abs(Math.sin(b.yaw)), x = (w * c + d * s) / 2 - 0.05, z = (w * s + d * c) / 2 - 0.05;
  return { x0: b.x - x, x1: b.x + x, z0: b.z - z, z1: b.z + z, h, kind: 'big', ref: b.id };
}
/** Is a point within r of something solid that is at least h high? */
export const nearSolid = (solids, x, z, r, h = 0.6) => solids.some((s) => s.h > h && inBox(s, x, z, r));
/** Where the bus is. bus: env.bus, 0 to 1 along the street. It comes from the top of the map. @returns {{x:number,z:number,half:number}|null} null while there is none */
export function busAt(layout, bus) {
  const s = layout.street;
  return s && bus > 0 ? { x: (s.x0 + s.x1) / 2, z: s.z0 - 4 + (s.z1 - s.z0 + 8) * bus, half: 3 } : null;
}

/** Local position of a slot, relative to the centre of the rack, for the standing shelf. y is the bottom of the goods. */
export function slotSpot(spot, slot) {
  const col = slot % 5, row = slot < 5 ? 0 : 1, along = (col - 2) * ((spot.axis === 'x' ? spot.w : spot.d) / 5.2);
  if (spot.kind === 'shelf') {
    const out = 0.22, y = row ? 0.74 : 0.2;
    return spot.axis === 'x' ? { x: along, y, z: out } : { x: out, y, z: -along };
  }
  if (spot.kind === 'freezer') {
    const side = row ? -0.22 : 0.22;
    return spot.axis === 'x' ? { x: along, y: 0.72, z: side } : { x: side, y: 0.72, z: -along };
  }
  // Bins and pyramids: 9 below in a square, 1 on top.
  const k = slot === 9 ? null : [slot % 3, Math.floor(slot / 3)];
  const step = spot.kind === 'bin' ? 0.48 : 0.42;
  return k ? { x: (k[0] - 1) * step, y: spot.kind === 'bin' ? 0.62 : 0.3, z: (k[1] - 1) * step } : { x: 0, y: spot.kind === 'bin' ? 1.0 : 0.7, z: 0 };
}

/** Shortest walkable way over the grid as a list of cell centres, or null. Good enough for tests and demos, life/nav.js does better. */
export function gridPath(layout, from, to, { gate = true } = {}) {
  const ok = (x, z) => {
    const c = cellAt(layout, x + 0.5, z + 0.5);
    return !SOLID.has(c) && !/[1-8]/.test(c) && (c !== 'X' || gate);
  };
  const key = (x, z) => z * layout.w + x;
  const sx = Math.floor(from.x), sz = Math.floor(from.z), tx = Math.floor(to.x), tz = Math.floor(to.z);
  if (!ok(tx, tz)) return null;
  const back = new Map([[key(tx, tz), null]]), queue = [[tx, tz]];
  for (let i = 0; i < queue.length; i++) {
    const [x, z] = queue[i];
    if (x === sx && z === sz) {
      const out = [];
      for (let k = key(x, z); k !== null; k = back.get(k)) out.push({ x: (k % layout.w) + 0.5, z: Math.floor(k / layout.w) + 0.5 });
      return out;
    }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const a = x + dx, b = z + dz;
      if (a < 0 || b < 0 || a >= layout.w || b >= layout.d || back.has(key(a, b)) || !(ok(a, b) || (a === sx && b === sz))) continue;
      if (dx && dz && (!ok(x + dx, z) || !ok(x, z + dz))) continue;
      back.set(key(a, b), key(x, z));
      queue.push([a, b]);
    }
  }
  return null;
}
