// Ways for bots. One grid per map, computed once from map.solids, then A* on it. Low thin walls are hopped over, drum pads are shortcuts,
// the top of the keep is one extra place that only the pads reach. On the Aqueduct everything that shakes or has fallen is forbidden ground.
import { CFG } from '../config.js';
import { inside } from '../sim/collide.js';
import { leftOf } from '../data/maps.js';

const CELL = 0.75, WALL = 0, FLOOR = 1, HOP_X = 2, HOP_Z = 3, PAD = 4;
const cache = new WeakMap();

/** Distance of a point to a solid seen from above, 0 inside. */
const away = (s, x, z) => (s.type === 'cyl' ? Math.max(0, Math.hypot(x - s.x, z - s.z) - s.r) : Math.hypot(Math.max(s.x0 - x, 0, x - s.x1), Math.max(s.z0 - z, 0, z - s.z1)));

export function navOf(map) {
  let nav = cache.get(map);
  if (nav) return nav;
  const b = map.bounds, w = Math.ceil((b.x1 - b.x0) / CELL), h = Math.ceil((b.z1 - b.z0) / CELL), kind = new Uint8Array(w * h), rim = map.edge === 'fall' ? 0.75 : 0.48;
  nav = { map, w, h, kind, x0: b.x0, z0: b.z0, top: w * h, exits: [], pads: [], seen: new Uint32Array(w * h + 1), done: new Uint32Array(w * h + 1), cost: new Float32Array(w * h + 1), from: new Int32Array(w * h + 1), run: 0, next: null, price: null, heap: createHeap() };
  for (let i = 0; i < w * h; i++) {
    const x = nav.x0 + ((i % w) + 0.5) * CELL, z = nav.z0 + (Math.floor(i / w) + 0.5) * CELL;
    let k = inside(map, 0, x, z, rim) ? FLOOR : WALL;
    for (const s of map.solids) {
      if (k === WALL || s.h <= CFG.STEP_UP || away(s, x, z) >= CFG.BODY_R + 0.1) continue;
      // Hopping works straight across the thin side, not around its ends.
      const across = s.thin === 'x' ? z > s.z0 + 0.1 && z < s.z1 - 0.1 : s.thin === 'z' ? x > s.x0 + 0.1 && x < s.x1 - 0.1 : false;
      k = across && k === FLOOR ? (s.thin === 'x' ? HOP_X : HOP_Z) : WALL;
    }
    kind[i] = k;
  }
  map.pads.forEach((p) => {
    for (let i = 0; i < w * h; i++) if (kind[i] === FLOOR && Math.hypot(xOf(nav, i) - p.x, zOf(nav, i) - p.z) < CFG.PAD_R + 0.45) kind[i] = PAD;
    const up = Math.sqrt(2 * CFG.GRAVITY * p.top), time = up / CFG.GRAVITY + Math.sqrt((2 * (p.top - p.ty)) / CFG.GRAVITY);
    nav.pads.push({ x: p.x, z: p.z, to: p.ty > 1 ? nav.top : -1, tx: p.tx, tz: p.tz, cost: time * CFG.RUN });
  });
  for (const p of nav.pads) if (p.to < 0) p.to = nearest(nav, p.tx, p.tz, Infinity);
  if (map.hill) {
    // Ways down: any floor cell close to the foot of the keep.
    const m = map.hill;
    for (let i = 0; i < w * h; i++) {
      const dx = Math.max(Math.abs(xOf(nav, i) - m.x) - m.w / 2, 0), dz = Math.max(Math.abs(zOf(nav, i) - m.z) - m.d / 2, 0), d = Math.hypot(dx, dz);
      if (kind[i] === FLOOR && d > 0.9 && d < 1.9) nav.exits.push(i);
    }
  }
  link(nav);
  cache.set(map, nav);
  return nav;
}
/** Neighbours of every cell once and for all: eight places each, price 0 means none. */
function link(n) {
  n.next = new Int32Array(n.w * n.h * 8);
  n.price = new Float32Array(n.w * n.h * 8);
  for (let i = 0; i < n.w * n.h; i++) {
    const cx = i % n.w, cz = Math.floor(i / n.w), here = n.kind[i];
    if (here === WALL) continue;
    DIRS.forEach(([dx, dz, len], d) => {
      const X = cx + dx, Z = cz + dz, j = Z * n.w + X;
      if (X < 0 || Z < 0 || X >= n.w || Z >= n.h || n.kind[j] === WALL) return;
      const k = n.kind[j];
      if (dx && dz && (n.kind[cz * n.w + X] !== FLOOR || n.kind[Z * n.w + cx] !== FLOOR)) return;
      if (((k === HOP_X || here === HOP_X) && dz) || ((k === HOP_Z || here === HOP_Z) && dx)) return;
      n.next[i * 8 + d] = j;
      n.price[i * 8 + d] = len * CELL * (k === HOP_X || k === HOP_Z ? 1.6 : 1);
    });
  }
}
const xOf = (n, i) => (i === n.top ? n.map.hill.x : n.x0 + ((i % n.w) + 0.5) * CELL);
const zOf = (n, i) => (i === n.top ? n.map.hill.z : n.z0 + (Math.floor(i / n.w) + 0.5) * CELL);
const cellAt = (n, x, z) => {
  const cx = Math.floor((x - n.x0) / CELL), cz = Math.floor((z - n.z0) / CELL);
  return cx < 0 || cz < 0 || cx >= n.w || cz >= n.h ? -1 : cz * n.w + cx;
};
/** Closest cell a body can stand on. */
function nearest(n, x, z, limit) {
  const cx = Math.floor((x - n.x0) / CELL), cz = Math.floor((z - n.z0) / CELL);
  let best = -1, d = Infinity;
  for (let r = 0; r <= 6 && best < 0; r++)
    for (let dz = -r; dz <= r; dz++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const X = cx + dx, Z = cz + dz, i = Z * n.w + X;
        if (X < 0 || Z < 0 || X >= n.w || Z >= n.h || n.kind[i] !== FLOOR || Math.abs(xOf(n, i)) > limit) continue;
        const e = (xOf(n, i) - x) ** 2 + (zOf(n, i) - z) ** 2;
        if (e < d) (d = e), (best = i);
      }
  return best;
}
/** Half width of the ground that will still be there in two seconds. */
export const safeHalf = (w) => (w.map.segment ? leftOf(w.map, Math.max(w.cut, w.m?.shake ?? 0)) - 0.9 : Infinity);

const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];

/**
 * Way from a to b as a list of points to walk to in a straight line, or null. hop: the way leads across a low wall. pad: step on this drum pad.
 * limit: |x| that may not be left (falling segments). fear(x, z): extra cost of a place, for example a storm cloud.
 */
export function findPath(nav, ax, ay, az, bx, by, bz, limit = Infinity, fear = null) {
  const n = nav, start = ay > 2 && n.map.hill ? n.top : nearest(n, ax, az, limit), goal = by > 2 && n.map.hill ? n.top : nearest(n, bx, bz, limit);
  if (start < 0 || goal < 0) return null;
  if (start === goal) return [{ x: bx, z: bz }];
  const run = ++n.run, gx = xOf(n, goal), gz = zOf(n, goal), { heap, seen, done, cost, from, next, price, w } = n;
  const step = (i, j, c) => {
    if (done[j] === run || (seen[j] === run && cost[j] <= c)) return;
    seen[j] = run;
    cost[j] = c;
    from[j] = i;
    const x = j === n.top ? gx : n.x0 + ((j % w) + 0.5) * CELL, z = j === n.top ? gz : n.z0 + (Math.floor(j / w) + 0.5) * CELL;
    heap.push(j, c + Math.hypot(x - gx, z - gz));
  };
  heap.clear();
  step(-1, start, 0);
  let found = false;
  while (heap.size) {
    const i = heap.pop();
    if (done[i] === run) continue;
    done[i] = run;
    if (i === goal) {
      found = true;
      break;
    }
    const g = cost[i];
    if (i === n.top) {
      for (const j of n.exits) step(i, j, g + 3);
      continue;
    }
    if (n.kind[i] === PAD && i !== start) {
      const p = padAt(n, i);
      if (Math.abs(p.tx) < limit && Math.abs(p.x) < limit) step(i, p.to, g + p.cost + 1);
      continue;
    }
    for (let d = i * 8; d < i * 8 + 8; d++) {
      if (!price[d]) continue;
      const j = next[d];
      if (limit < 99 && Math.abs(n.x0 + ((j % w) + 0.5) * CELL) > limit) continue;
      step(i, j, g + price[d] + (fear ? fear(xOf(n, j), zOf(n, j)) : 0));
    }
  }
  if (!found) return null;
  const cells = [];
  for (let i = goal; i >= 0; i = n.from[i]) cells.push(i);
  cells.reverse();
  // Pull the string tight: keep only corners, hops and pads.
  const out = [];
  let at = 0;
  while (at < cells.length - 1) {
    const i = cells[at];
    if (i === n.top) {
      at++;
      out.push({ x: xOf(n, cells[at]), z: zOf(n, cells[at]), down: true });
      continue;
    }
    if (n.kind[cells[at + 1]] === PAD) {
      const p = padAt(n, cells[at + 1]);
      out.push({ x: p.x, z: p.z, pad: true });
      at += 2;
      continue;
    }
    if (n.kind[cells[at + 1]] !== FLOOR) {
      let to = at + 1;
      while (to < cells.length - 1 && n.kind[cells[to]] !== FLOOR) to++;
      out.push({ x: xOf(n, cells[to]), z: zOf(n, cells[to]), hop: true });
      at = to;
      continue;
    }
    let far = at + 1;
    for (let j = at + 2; j < cells.length && n.kind[cells[j]] === FLOOR && cells[j] !== n.top; j++) if (straight(n, xOf(n, i), zOf(n, i), xOf(n, cells[j]), zOf(n, cells[j]), limit)) far = j;
    out.push({ x: xOf(n, cells[far]), z: zOf(n, cells[far]) });
    at = far;
  }
  if (goal !== n.top && out.length) Object.assign(out.at(-1), !out.at(-1).pad && nearCell(n, goal, bx, bz) ? { x: bx, z: bz } : {});
  return out;
}
const padAt = (n, i) => {
  const x = xOf(n, i), z = zOf(n, i);
  return n.pads.reduce((a, b) => (Math.hypot(a.x - x, a.z - z) <= Math.hypot(b.x - x, b.z - z) ? a : b));
};
const nearCell = (n, i, x, z) => cellAt(n, x, z) === i;

/** Can a body walk straight from a to b on plain floor? */
export function straight(n, ax, az, bx, bz, limit = Infinity) {
  const d = Math.hypot(bx - ax, bz - az), steps = Math.ceil(d / (CELL * 0.5));
  for (let s = 1; s <= steps; s++) {
    const x = ax + ((bx - ax) * s) / steps, z = az + ((bz - az) * s) / steps, i = cellAt(n, x, z);
    if (i < 0 || n.kind[i] !== FLOOR || Math.abs(x) > limit) return false;
  }
  return true;
}
/** Is this point plain floor? */
export function open(n, x, z, limit = Infinity) {
  const i = cellAt(n, x, z);
  return i >= 0 && n.kind[i] === FLOOR && Math.abs(x) <= limit;
}

/** Binary heap of cells, smallest key first. Keeps its memory. */
function createHeap() {
  const ids = [], keys = [];
  let size = 0;
  return {
    get size() { return size; },
    clear() { size = 0; },
    push(id, key) {
      let at = size++;
      while (at > 0) {
        const up = (at - 1) >> 1;
        if (keys[up] <= key) break;
        ids[at] = ids[up];
        keys[at] = keys[up];
        at = up;
      }
      ids[at] = id;
      keys[at] = key;
    },
    pop() {
      const first = ids[0], id = ids[--size], key = keys[size];
      let at = 0;
      for (;;) {
        let c = at * 2 + 1;
        if (c >= size) break;
        if (c + 1 < size && keys[c + 1] < keys[c]) c++;
        if (keys[c] >= key) break;
        ids[at] = ids[c];
        keys[at] = keys[c];
        at = c;
      }
      ids[at] = id;
      keys[at] = key;
      return first;
    },
  };
}
