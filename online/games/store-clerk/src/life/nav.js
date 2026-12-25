// Finding the way. One distance field per target cell, 8 directions, shared by everybody who goes there and thrown away when a shelf falls,
// a gate moves or somebody parks a fridge. Derived data only: it is rebuilt after a restore and never saved.
//
//   refreshNav(S)                          once per step
//   const go = steer(S, body, goal, mem)   go.x go.z: direction to walk (length 0 to 1), go.left: metres along the way, go.there
//   travel(S, from, to)                    metres of walking, 99 when there is no way
import { SOLID, rackSolid } from '../sim/layout.js';
import { TUNE } from '../data/tune.js';

const WALL = 255, SHELF = 254, FAR = 60000;
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1], COST = [10, 10, 10, 10, 14, 14, 14, 14];
const memory = new WeakMap();
const clampTo = (v, c, r) => Math.max(c - r, Math.min(c + r, v));

/** @returns {{layout:any, w:number, d:number, cost:Uint8Array, tall:Uint8Array, fields:Map<number, Uint16Array>, sign:string}} */
export function navOf(S) {
  let N = memory.get(S);
  if (!N) memory.set(S, (N = { layout: null, sign: '', w: 0, d: 0, cost: null, tall: null, fields: new Map(), base: null }));
  if (N.layout !== S.layout) refreshNav(S, N);
  return N;
}
const isShelfChar = (ch) => ch >= '1' && ch <= '8';

/** Look at the store once per step. Costs nothing while nothing changed. */
export function refreshNav(S, N = memory.get(S) ?? navOf(S)) {
  let sign = S.env.gate ? 'g' : 'c';
  for (const r of S.racks) if (Math.abs(r.tilt) > 45) sign += r.i + (r.tilt > 0 ? '+' : '-');
  for (const b of S.bigs) if (b.a < 0 && b.b < 0) sign += 'b' + Math.floor(b.x) + ',' + Math.floor(b.z);
  if (N.layout === S.layout && N.sign === sign) return N;
  const L = S.layout, w = L.w, d = L.d, size = w * d;
  if (N.layout !== L) {
    Object.assign(N, { layout: L, w, d, base: new Uint8Array(size), cost: new Uint8Array(size), tall: new Uint8Array(size) });
    for (let z = 0; z < d; z++)
      for (let x = 0; x < w; x++) {
        const ch = L.rows[z]?.[x] ?? '#';
        N.base[z * w + x] = SOLID.has(ch) ? WALL : isShelfChar(ch) ? SHELF : 0;
        N.tall[z * w + x] = '#DBw'.includes(ch) || isShelfChar(ch) ? 1 : 0;
      }
  }
  N.sign = sign;
  N.fields.clear();
  N.cost.set(N.base);
  for (const spot of L.racks) if (spot.kind === 'shelf') for (let z = 0; z < spot.d; z++) for (let x = 0; x < spot.w; x++) N.tall[Math.floor(spot.z - spot.d / 2 + z) * w + Math.floor(spot.x - spot.w / 2 + x)] = 1;
  for (const r of S.racks) {
    if (Math.abs(r.tilt) <= 45) continue;
    const spot = L.racks[r.i], lying = rackSolid(spot, r.tilt);
    for (let z = 0; z < spot.d; z++)
      for (let x = 0; x < spot.w; x++) {
        const k = Math.floor(spot.z - spot.d / 2 + z) * w + Math.floor(spot.x - spot.w / 2 + x);
        N.cost[k] = SHELF;
        N.tall[k] = 0;
      }
    for (let z = Math.floor(lying.z0 - 0.3); z <= Math.floor(lying.z1 + 0.3); z++)
      for (let x = Math.floor(lying.x0 - 0.3); x <= Math.floor(lying.x1 + 0.3); x++) {
        const k = z * w + x, cx = Math.max(lying.x0, Math.min(x + 0.5, lying.x1)), cz = Math.max(lying.z0, Math.min(z + 0.5, lying.z1));
        if (x >= 0 && z >= 0 && x < w && z < d && N.cost[k] !== WALL && Math.hypot(cx - x - 0.5, cz - z - 0.5) < 0.3) N.cost[k] = SHELF;
      }
  }
  if (!S.env.gate) for (const g of L.gates) for (let z = g.z0; z < g.z1; z++) for (let x = g.x0; x < g.x1; x++) N.cost[z * w + x] = 120;
  for (const b of S.bigs) {
    const k = Math.floor(b.z) * w + Math.floor(b.x);
    if (b.a < 0 && b.b < 0 && N.cost[k] < 100) N.cost[k] = 90;
  }
  return N;
}

const walkable = (N, x, z) => x >= 0 && z >= 0 && x < N.w && z < N.d && N.cost[z * N.w + x] < SHELF;
/** The cell itself or the nearest free one around a spot. */
export function freeCell(N, px, pz, reach = 3) {
  const x = Math.floor(px), z = Math.floor(pz);
  if (walkable(N, x, z)) return z * N.w + x;
  let best = -1, near = 99;
  for (let b = z - reach; b <= z + reach; b++)
    for (let a = x - reach; a <= x + reach; a++) {
      if (!walkable(N, a, b)) continue;
      const n = Math.hypot(a + 0.5 - px, b + 0.5 - pz);
      if (n < near) (near = n), (best = b * N.w + a);
    }
  return best;
}

const buckets = Array.from({ length: 512 }, () => []);
/** Dial's algorithm: distances in tenths of a metre from every cell to the target. Fallen shelves count as a very long way, so that nobody is ever lost. */
function fieldTo(N, target) {
  let F = N.fields.get(target);
  if (F) return F;
  if (N.fields.size > 160) N.fields.delete(N.fields.keys().next().value);
  F = new Uint16Array(N.w * N.d).fill(FAR);
  F[target] = 0;
  buckets[0].push(target);
  for (let dist = 0, waiting = 1; waiting; dist++) {
    const row = buckets[dist & 511];
    for (let i = 0; i < row.length; i++) {
      const k = row[i];
      waiting--;
      if (F[k] !== dist) continue;
      const x = k % N.w, z = (k / N.w) | 0;
      for (let q = 0; q < 8; q++) {
        const a = x + DX[q], b = z + DZ[q];
        if (a < 0 || b < 0 || a >= N.w || b >= N.d) continue;
        const to = b * N.w + a, extra = N.cost[to];
        if (extra === WALL) continue;
        if (N.base[to] === SHELF && extra === SHELF && N.tall[to]) continue; // a standing shelf
        if (q > 3 && (N.cost[z * N.w + a] >= 90 || N.cost[b * N.w + x] >= 90)) continue; // no cutting corners
        const n = dist + COST[q] + (extra === SHELF ? 300 : extra);
        if (n < F[to] && n < FAR) (F[to] = n), buckets[n & 511].push(to), waiting++;
      }
    }
    row.length = 0;
  }
  N.fields.set(target, F);
  return F;
}

/** Can a person of radius 0.3 walk this straight line? */
export function clearLine(N, x0, z0, x1, z1, r = 0.3) {
  const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
  if (len < 0.01) return true;
  const ox = (-dz / len) * r, oz = (dx / len) * r, n = Math.ceil(len / 0.25);
  for (let i = 0; i <= n; i++) {
    const x = x0 + (dx * i) / n, z = z0 + (dz * i) / n;
    if (N.cost[Math.floor(z + oz) * N.w + Math.floor(x + ox)] >= 90 || N.cost[Math.floor(z - oz) * N.w + Math.floor(x - ox)] >= 90) return false;
  }
  return true;
}
/** Can a see b? Standing shelves and walls hide things, tills and boxes do not. */
export function sees(S, a, b) {
  const N = navOf(S), dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / 0.3);
  for (let i = 1; i < n; i++) {
    const x = Math.floor(a.x + (dx * i) / n), z = Math.floor(a.z + (dz * i) / n);
    if (x >= 0 && z >= 0 && x < N.w && z < N.d && N.tall[z * N.w + x]) return false;
  }
  return true;
}

/** Metres to walk from a to b, 99 without a way. A shelf in the way costs 30. */
export function travel(S, from, to) {
  const N = navOf(S), target = freeCell(N, to.x, to.z), here = freeCell(N, from.x, from.z, 2);
  if (target < 0 || here < 0) return 99;
  const n = fieldTo(N, target)[here];
  return n >= FAR ? 99 : Math.max(n / 10, Math.hypot(from.x - to.x, from.z - to.z));
}
export const canStand = (S, spot) => {
  const N = navOf(S);
  return walkable(N, Math.floor(spot.x), Math.floor(spot.z));
};

/** Where to walk next on the way to a cell: follow the field downhill and take the farthest cell in a straight line. */
function nextPoint(N, F, x, z, mem) {
  let k = freeCell(N, x, z, 1);
  if (k < 0) k = Math.max(0, Math.min(N.d - 1, Math.floor(z))) * N.w + Math.max(0, Math.min(N.w - 1, Math.floor(x)));
  let best = k;
  for (let step = 0; step < 9 && F[k] > 0; step++) {
    const cx = k % N.w, cz = (k / N.w) | 0;
    let to = -1, low = F[k];
    for (let q = 0; q < 8; q++) {
      const a = cx + DX[q], b = cz + DZ[q];
      if (a < 0 || b < 0 || a >= N.w || b >= N.d) continue;
      const c = b * N.w + a;
      if (N.cost[c] === WALL || (N.base[c] === SHELF && N.tall[c])) continue;
      if (q > 3 && (N.cost[cz * N.w + a] >= 90 || N.cost[b * N.w + cx] >= 90)) continue;
      const v = F[c] + (q > 3 ? 4 : 0); // a small liking for straight steps
      if (F[c] < F[k] && v < low + 4) (low = v), (to = c);
    }
    if (to < 0) break;
    if (step && !clearLine(N, x, z, (to % N.w) + 0.5, ((to / N.w) | 0) + 0.5)) break;
    best = k = to;
    if (N.cost[k] >= 90) break; // a closed gate, a fallen shelf: stop in front of it
  }
  mem.wx = (best % N.w) + 0.5;
  mem.wz = ((best / N.w) | 0) + 0.5;
  mem.block = N.cost[best];
}

/**
 * Which way to walk. Everybody who moves by itself uses this: shoppers, villains, Mr. Crumb and the bots.
 * @param {{x:number,z:number,id:number}} body @param {{x:number,z:number}} goal exact spot, may be solid (then the nearest free cell counts)
 * @param {object} mem plain memory of this walker, {} at first
 * @param {{near?:number, others?:boolean, straight?:boolean}} [o] near: this close is there. others: false ignores people
 * @returns {{x:number, z:number, left:number, there:boolean, block:number}} block: 0, or what stands in the way (120 gate, 90 big object, 254 shelf)
 */
export function steer(S, body, goal, mem, { near = 0.15, others = true } = {}) {
  const N = navOf(S), dx = goal.x - body.x, dz = goal.z - body.z, d = Math.hypot(dx, dz);
  if (d <= near) return (mem.pt = 0), { x: 0, z: 0, left: d, there: true, block: 0 };
  const off = (p) => p.x < 0 || p.z < 0 || p.x >= N.w || p.z >= N.d, target = freeCell(N, goal.x, goal.z);
  let wx = goal.x, wz = goal.z, left = d, block = 0;
  if (target >= 0 && !off(body) && !(off(goal) && d < 2.2)) {
    if (!(S.t < mem.next) || mem.to !== target || mem.sign !== N.sign || Math.hypot(mem.wx - body.x, mem.wz - body.z) < 0.3) {
      mem.next = S.t + 180 + ((body.id * 37) % 90);
      mem.to = target;
      mem.sign = N.sign;
      const F = fieldTo(N, target);
      const here = freeCell(N, body.x, body.z, 1);
      mem.left = here < 0 || F[here] >= FAR ? 99 : F[here] / 10;
      mem.direct = d < 9 && clearLine(N, body.x, body.z, goal.x, goal.z, 0.28);
      if (!mem.direct) nextPoint(N, F, body.x, body.z, mem);
      else mem.block = 0;
    }
    left = Math.max(d, mem.left);
    if (!mem.direct) (wx = mem.wx), (wz = mem.wz), (block = mem.block >= 90 ? mem.block : 0);
    // The last step onto a spot that is not free by itself, like an item under a table.
    if (Math.hypot(wx - body.x, wz - body.z) < 0.2) (wx = goal.x), (wz = goal.z);
  }
  if (off(body) && !off(goal)) {
    // Outside, along the wall to the nearest door, then in.
    let door = null, near = 99;
    for (const o of S.layout.doors) if (Math.hypot(o.x - body.x, o.z - body.z) < near) (near = Math.hypot(o.x - body.x, o.z - body.z)), (door = o);
    if (door) Math.abs(body.z - door.z) > 0.7 ? ((wx = body.x), (wz = door.z)) : ((wx = door.x + (door.x > body.x ? 0.6 : -0.6)), (wz = clampTo(body.z, door.z, 0.6)));
  }
  let mx = wx - body.x, mz = wz - body.z;
  const len = Math.hypot(mx, mz) || 1, pace = Math.min(1, left / 0.45);
  mx /= len;
  mz /= len;

  // Not getting anywhere? Try the side for a moment.
  if (!mem.pt) (mem.pt = S.t), (mem.px = body.x), (mem.pz = body.z);
  else if (S.t - mem.pt > 600) {
    const moved = Math.hypot(body.x - mem.px, body.z - mem.pz);
    mem.stuck = moved < 0.35 ? (mem.stuck ?? 0) + 1 : 0;
    if (mem.stuck) (mem.side = mem.stuck % 2 ? 1 : -1), (mem.sideT = S.t + 250 + 120 * Math.min(4, mem.stuck)), (mem.next = 0);
    (mem.pt = S.t), (mem.px = body.x), (mem.pz = body.z);
  }
  if (mem.sideT > S.t) {
    const a = 1.25 * mem.side, c = Math.cos(a), s = Math.sin(a);
    [mx, mz] = [mx * c - mz * s, mx * s + mz * c];
  } else if (others) {
    // Everybody keeps to the right, so two people never dance in front of each other.
    let px = 0, pz = 0;
    const list = S.npcs.length + S.clerks.length;
    for (let i = 0; i < list; i++) {
      const p = i < S.npcs.length ? S.npcs[i] : S.clerks[i - S.npcs.length];
      if (p === body || p.y > 0.7) continue;
      const ex = p.x - body.x, ez = p.z - body.z, e = ex * ex + ez * ez;
      if (e > 1.1 || e < 1e-6) continue;
      const n = Math.sqrt(e), ahead = (ex * mx + ez * mz) / n;
      if (ahead < 0.1) continue;
      const push = (ex * mz - ez * mx > 0.12 * n ? -1 : 1) * (1.05 - n) * ahead * 1.5;
      px += mz * push;
      pz -= mx * push;
    }
    if (d > 0.5) (mx += px), (mz += pz);
  }
  const m = Math.hypot(mx, mz) || 1;
  return { x: (mx / m) * pace, z: (mz / m) * pace, left, there: false, block };
}
/** Forget the way, after a teleport or a new goal. */
export const lose = (mem) => {
  for (const k of Object.keys(mem)) delete mem[k];
};
export const TIGHT = TUNE.walk.r;
