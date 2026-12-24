// nav.js: where a body can walk, as a graph made from the collision world, and paths over it.
// Bots use it in the room; the page may use it too. No DOM, no three.js.
//
// Exports:
//   getNav(mapId) -> nav                 built once per map and kept
//   buildNav(world) -> nav               from any world (see world.js buildWorld); not kept
//   navPath(nav, ax,ay,az, bx,by,bz, out) -> number of points, 0 when there is no way
//       out (any array) gets x,y,z, x,y,z, ...: point 0 is the start itself, the last point is the
//       goal (or the node nearest to it when the goal is off the graph). Walk from point to point
//       in straight lines. A leg that ends lower than STEP_H under its start is a drop: walk off the
//       edge toward the next point and fall. At most NAV_PATH_MAX points: a longer way is cut short
//       (ask again from where it ends).
//       How to follow one: head for the next point and count it reached within 0.3 m of it (and
//       within a step of its height, on the ground). Legs are tested for a body that is up to 0.3 m
//       to the side of them and at a walk; sprint only along legs that are level and long, and
//       walk the drops. Ask again when the body has not come nearer for a second.
//   navNearest(nav, x, y, z) -> node index, -1 when the graph is empty or far away
//       the node a body at (x, y, z) gets to most directly (not one behind a wall, when another is near)
//   navRandomPoint(nav, rng, out, from) -> node index, -1 when none
//       a random node, its position in out[0..2]. from (optional node index): only nodes that can be
//       reached from it; without it: only nodes of the map's biggest connected part.
//   navReachable(nav, i, j) -> boolean   a way leads from node i to node j (drops count, one way)
//   navStart(nav, x, y, z, out) -> node index, -1 when the map has no place near
//       where a body meant to start at (x, y, z) really can: a place where it stands free and that
//       paths lead from and to, so it is joined both ways to the map's biggest connected part.
//       out[0..2] gets (x, floor, z) itself when that is such a place; else that place pushed clear
//       of what it was too near; else the nearest node of the biggest part (seldom over a metre
//       away). Put every start and every respawn of a map through it: one in a gap narrower than
//       the body, or shut in behind a crate, would hold a player for the whole match.
//   NAV_PATH_MAX
//
// A nav is plain data, never part of the match state:
//   nav.n, nav.x[i], nav.y[i], nav.z[i]   the nodes (feet positions)
//   nav.reg[i]   region id: nodes joined by ways that can be walked both ways share one
//   nav.main     the region with the most nodes
//   nav.es, nav.et, nav.ec, nav.ek   edges of node i are e = es[i] .. es[i + 1] - 1: to et[e], cost ec[e],
//                                    kind ek[e] (0 walk, 1 drop)
//
// How it is made: one node about every metre on everything a standing body can rest on (the
// ground, floors of hollow containers, roofs, decks, ramps and stairs). Two neighbours are joined
// when a body really can walk from one to the other: the way is walked with the floor and wall
// rules stepBody uses, in 5 cm pieces wherever there is something to step onto. One thing is
// stricter than for a player: a bot is sent up steps of at most 0.35 m (STEP_H less a margin).
// Where the floor ends above a lower node within DROP_MAX, the fall is clear and the landing
// leads on to that node, a one-way drop edge is added. Bots do not jump: what is reached only by
// jumping is its own region, with drop edges leading out of it.

import { TICK_S, BODY_R, BODY_H, STEP_H, DROP_MAX, SPEED_WALK, GRAVITY } from './const.js';
import {
  getWorld, groundY, bodyFits, losClear, worldNear, worldProbe, worldBlocked, WORLD_EPS, SOLID_RAMP, RAY_BODY
} from './world.js';
import { newBody, stepBody } from './move.js';

export const NAV_PATH_MAX = 64;

const NAV_STEP = 1.0;            // node spacing
const NAV_SAMPLE = 0.25;         // plain ground is tested every this far: less than any wall plus a body is thick
const NAV_FINE = 0.05;           // and near anything that can be stepped onto every this far: a walking body's own pieces
const NAV_PART = 2.0;            // a long way looks up what is near it afresh every this far
const NAV_STEP_MARGIN = 0.1;     // a bot is not sent up a step that is within this of too high (so: 0.35 m)
const NAV_SIDE = 0.3;            // a straightened leg must also be walkable from this far to either side of its start
const NAV_LAND = 3;              // places past the foot of a drop that are tested for the way back
const NAV_JIT = 0.45;            // how far inside its square a node may be moved to find room
const NAV_LEVELS = 6;            // most nodes above each other in one square
const NAV_LEVEL_GAP = 0.3;       // two nodes of one square closer in height than this are one
const NAV_RISE = 2.5;            // neighbours further apart in height than this are not joined by walking
const NAV_END_TOL = 0.2;         // a way must end within this height of where it meant to
const NAV_DROP_COST = 1.5;       // a drop costs this much more than its length: stairs win when they are near
const NAV_WORK_MAX = 20000;      // most nodes one search may expand
const NAV_PULL_AHEAD = 12;       // how many nodes ahead a path may be pulled straight at once
const NAV_NEAR_RINGS = 6;        // navNearest gives up beyond this many squares
const NAV_SETTLE_TICKS = 4;      // navStart lets a body that is too near something be pushed clear for this long
const NAV_SETTLE_MAX = 1.0;      // and takes where that left it only when it is no further away than this
const NAV_JITTER = [
  0, 0, 0.3, 0, -0.3, 0, 0, 0.3, 0, -0.3, 0.3, 0.3, -0.3, 0.3, 0.3, -0.3, -0.3, -0.3,
  0.45, 0, -0.45, 0, 0, 0.45, 0, -0.45, 0.45, 0.45, -0.45, 0.45, 0.45, -0.45, -0.45, -0.45,
];
const NAV_HALF = [1, 0, 0, 1, 1, 1, 1, -1];                              // each pair of neighbours once
const NAV_AROUND = [1, 0, 1, 1, 0, 1, -1, 1, -1, 0, -1, -1, 0, -1, 1, -1];

const nav_cache = {};

export function getNav(mapId) {
  let nav = nav_cache[mapId];
  if (!nav) {
    nav = buildNav(getWorld(mapId));
    nav_cache[mapId] = nav;
  }
  return nav;
}

// True when a body with its feet at y is stopped where the trace now stands. world.tp holds, for
// each solid near, how far it is, how high, and how far it was a step ago. The wall rule of
// world.js, a little stricter: a thing the body could only just step onto (within
// NAV_STEP_MARGIN of STEP_H) stops it too, unless the body is walking away from it. A real body
// there gets up or does not by a hair's breadth; a bot is not sent to try.
function nav_stopped(w, n, y) {
  const cand = w.cand;
  const sd = w.sd;
  const tp = w.tp;
  const lo = y + STEP_H + WORLD_EPS;
  const soft = lo - NAV_STEP_MARGIN;
  const hi = y + BODY_H - WORLD_EPS;
  if (w.floorY > lo) return true;
  for (let k = 0; k < n; k++) {
    const top = tp[k * 3 + 1];
    if (top <= soft) continue;
    const d = tp[k * 3];
    if (d >= BODY_R - WORLD_EPS || sd[cand[k] * 8 + 4] >= hi) continue;
    if (top > lo || d < tp[k * 3 + 2] - 1e-9) return true;
  }
  return false;
}

// Walks a body from a to b in a straight line the way stepBody would: the feet follow the floor,
// rise at most STEP_H at once, the body is never in a wall. maxDrop: how far it may fall in all
// (0: it must not fall further than a step). Returns 0 no way, 1 level all the way, 2 walked over
// slopes or steps, 3 walked and fell.
// Whether a low thing is a step or a wall depends on how high the feet are when the body gets to
// it (a crate behind a kerb is climbed only from the kerb). So wherever something near can be
// stepped onto, the way is walked in pieces as short as the body's own, and the walls are asked
// about twice in each: with the feet where they were, as the body meets them, and where they get to.
function nav_trace(w, ax, ay, az, bx, by, bz, maxDrop) {
  const dx = bx - ax;
  const dz = bz - az;
  const len = Math.sqrt(dx * dx + dz * dz);
  const parts = Math.max(1, Math.ceil(len / NAV_PART));
  const half = len / parts / 2;
  const sd = w.sd;
  const sb = w.sb;
  const cand = w.cand;
  const tp = w.tp;
  const q = w.q;
  const floorY = w.floorY;
  const stepTop = floorY + STEP_H + WORLD_EPS;
  const away = STEP_H / BODY_R;
  let y = ay;
  let fell = 0;
  let level = 1;
  for (let p = 0; p < parts; p++) {
    const f0 = p / parts;
    const f1 = (p + 1) / parts;
    const x0 = ax + dx * f0;
    const z0 = az + dz * f0;
    const x1 = ax + dx * f1;
    const z1 = az + dz * f1;
    const all = worldNear(w,
      (x0 < x1 ? x0 : x1) - BODY_R, (z0 < z1 ? z0 : z1) - BODY_R,
      (x0 > x1 ? x0 : x1) + BODY_R, (z0 > z1 ? z0 : z1) + BODY_R);
    // Keep the solids a body can touch on this part of the way: those nearer to its middle than
    // half its length and a body's radius. Plain: the body is on the ground itself and all of
    // them are too high to step onto; then the floor cannot change and only walls are asked about.
    const mx = (x0 + x1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    let n = 0;
    let plain = y === floorY;
    for (let k = 0; k < all; k++) {
      const i = cand[k];
      if (worldProbe(w, i, mx, mz) > half + BODY_R) continue;
      cand[n++] = i;
      if (sb[i] === SOLID_RAMP || sd[i * 8 + 5] <= stepTop) plain = false;
    }
    if (plain) {
      if (n === 0) continue;
      const steps = Math.max(1, Math.ceil(half * 2 / NAV_SAMPLE));
      for (let k = 1; k <= steps; k++) {
        const f = f0 + (f1 - f0) * k / steps;
        if (worldBlocked(w, n, ax + dx * f, y, az + dz * f, BODY_R, BODY_H)) return 0;
      }
      continue;
    }
    for (let k = 0; k < n; k++) tp[k * 3 + 2] = worldProbe(w, cand[k], x0, z0);
    const end = len * f1;
    let at = len * f0;
    let clear = 0;
    while (at < end - 1e-9) {
      // Nothing changes for a body until it comes within its radius of a solid's footprint or
      // leaves a footprint it stands in: that far it goes in one piece, otherwise in short ones.
      at += clear > NAV_FINE ? clear : NAV_FINE;
      if (at > end - 1e-9) at = end;
      const x = ax + dx * at / len;
      const z = az + dz * at / len;
      clear = end;
      for (let k = 0; k < n; k++) {
        const d = worldProbe(w, cand[k], x, z);
        tp[k * 3] = d;
        tp[k * 3 + 1] = q[1];
        const room = d > BODY_R ? d - BODY_R : d < 0 && sb[cand[k]] !== SOLID_RAMP ? -d : 0;
        if (room < clear) clear = room;
      }
      if (nav_stopped(w, n, y)) return 0;
      // the floor here, as worldGround finds it
      const lim = y + STEP_H + WORLD_EPS;
      let g = floorY;
      for (let k = 0; k < n; k++) {
        const top = tp[k * 3 + 1];
        const d = tp[k * 3];
        if (top > lim || (d > 0 && d >= BODY_R) || sd[cand[k] * 8 + 4] > lim) continue;
        const h = d > 0 ? top - away * d : top;
        if (h > g) g = h;
      }
      const d = y - g;
      if (d > STEP_H) {
        fell += d;
        // the whole column it falls through must be free, from the floor below to the head above
        if (fell > maxDrop || worldBlocked(w, n, x, g, z, BODY_R, d + BODY_H)) return 0;
      } else if (d !== 0 && nav_stopped(w, n, g)) {
        return 0;
      }
      if (d > 1e-3 || d < -1e-3) level = 0;
      y = g;
      for (let k = 0; k < n; k++) tp[k * 3 + 2] = tp[k * 3];
    }
  }
  if (y - by > NAV_END_TOL || by - y > NAV_END_TOL) return 0;
  return fell > 0 ? 3 : level ? 1 : 2;
}

// Adds the nodes a body can rest on at (px, pz), one per floor, to the square whose nodes start
// at index `first`.
function nav_levels(w, px, pz, xs, ys, zs, first, lv) {
  let nl = 0;
  lv[nl++] = w.floorY;
  const n = worldNear(w, px, pz, px, pz);
  const cand = w.cand;
  for (let k = 0; k < n && nl < 16; k++) {
    if (worldProbe(w, cand[k], px, pz) <= 0) lv[nl++] = w.q[1];
  }
  for (let k = 0; k < nl; k++) {
    // where a body put down on this surface comes to rest (an edge nearby may hold it a little higher)
    let y = lv[k];
    for (let it = 0; it < 3; it++) {
      const g = groundY(w, px, pz, y + STEP_H, BODY_R);
      if (g <= y + 1e-6) break;
      y = g;
    }
    if (!bodyFits(w, px, y, pz, BODY_R, BODY_H)) continue;
    let fresh = xs.length - first < NAV_LEVELS;
    for (let m = first; m < xs.length && fresh; m++) {
      if (ys[m] - y < NAV_LEVEL_GAP && y - ys[m] < NAV_LEVEL_GAP) fresh = false;
    }
    if (!fresh) continue;
    xs.push(px);
    ys.push(y);
    zs.push(pz);
  }
}

function nav_find(uf, i) {
  while (uf[i] !== i) {
    uf[i] = uf[uf[i]];
    i = uf[i];
  }
  return i;
}

// Joins nodes a and b where a body can walk between them, each way tested on its own (a low
// ledge is walked down but not up). free[i] = 1: node i stands in the middle of a square with
// nothing solid near; between two such neighbours there is nothing to test.
function nav_link(w, xs, ys, zs, free, a, b, ed, uf) {
  const dy = ys[b] - ys[a];
  if (dy > NAV_RISE || dy < -NAV_RISE) return;
  const r1 = free[a] && free[b] ? 1 : nav_trace(w, xs[a], ys[a], zs[a], xs[b], ys[b], zs[b], 0);
  // level ground walks back as it walks forth
  const r2 = r1 === 1 ? 1 : nav_trace(w, xs[b], ys[b], zs[b], xs[a], ys[a], zs[a], 0);
  if (!r1 && !r2) return;
  const dx = xs[b] - xs[a];
  const dz = zs[b] - zs[a];
  const cost = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (r1) ed.push(a, b, cost, 0);
  if (r2) ed.push(b, a, cost, 0);
  if (r1 && r2) uf[nav_find(uf, a)] = nav_find(uf, b);
}

// A one-way edge from a down to b, when a body walking from a toward b falls and ends on b.
function nav_drop(w, xs, ys, zs, a, b, ed) {
  const fall = ys[a] - ys[b];
  if (fall <= STEP_H || fall > DROP_MAX) return false;
  // b under a floor that a body coming from a's height would stay on: no drop (and no need to walk it)
  if (groundY(w, xs[b], zs[b], ys[a] + STEP_H, BODY_R) - ys[b] > NAV_END_TOL) return false;
  if (nav_trace(w, xs[a], ys[a], zs[a], xs[b], ys[b], zs[b], DROP_MAX) !== 3) return false;
  const dx = xs[b] - xs[a];
  const dz = zs[b] - zs[a];
  const len = Math.sqrt(dx * dx + dz * dz);
  // A falling body keeps going forward: at a walk it comes down up to `past` beyond b. Wherever
  // it comes down, it must be able to walk to b (b on a crate with the ground all round is no
  // place to drop to: the body would land beside the crate and stay there).
  const past = SPEED_WALK * Math.sqrt(2 * fall / GRAVITY);
  for (let k = 1; k <= NAV_LAND && len > 0; k++) {
    const run = past * k / NAV_LAND;
    const x = xs[b] + dx / len * run;
    const z = zs[b] + dz / len * run;
    // how high the body can still be over that place: it lands on nothing above that
    const still = ys[a] - STEP_H - 0.5 * GRAVITY * (run / SPEED_WALK) * (run / SPEED_WALK);
    const g = groundY(w, x, z, still > ys[b] + STEP_H ? still : ys[b] + STEP_H, BODY_R);
    if (!bodyFits(w, x, g, z, BODY_R, BODY_H)) break;      // a wall: it does not get this far
    if (!nav_trace(w, x, g, z, xs[b], ys[b], zs[b], 0)) return false;
  }
  ed.push(a, b, len + fall + NAV_DROP_COST, 1);
  return true;
}

export function buildNav(w) {
  const bounds = w.def.bounds;
  const x0 = bounds ? bounds.min[0] : w.gx0;
  const z0 = bounds ? bounds.min[2] : w.gz0;
  const x1 = bounds ? bounds.max[0] : w.gx1;
  const z1 = bounds ? bounds.max[2] : w.gz1;
  const nx = Math.max(1, Math.ceil((x1 - x0) / NAV_STEP - 1e-9));
  const nz = Math.max(1, Math.ceil((z1 - z0) / NAV_STEP - 1e-9));
  const cells = nx * nz;
  const cst = new Int32Array(cells + 1);   // the nodes of square c are cst[c] .. cst[c + 1] - 1
  const xs = [];
  const ys = [];
  const zs = [];
  const lv = [];
  const opens = [];
  // A square with nothing solid this near is open ground: one node in its middle, no questions.
  // (The reach also covers a body on the straight way to the middle of any square beside it.)
  const open = NAV_JIT + BODY_R + 0.05;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const first = xs.length;
      cst[j * nx + i] = first;
      const px = x0 + (i + 0.5) * NAV_STEP;
      const pz = z0 + (j + 0.5) * NAV_STEP;
      if (worldNear(w, px - open, pz - open, px + open, pz + open) === 0) {
        if (px <= x1 && pz <= z1) {
          xs.push(px);
          ys.push(w.floorY);
          zs.push(pz);
          opens.push(first);
        }
        continue;
      }
      // Otherwise try the middle and then places around it, so that a narrow passage that runs
      // between the middles of squares still gets its nodes.
      for (let k = 0; k < NAV_JITTER.length; k += 2) {
        const qx = px + NAV_JITTER[k];
        const qz = pz + NAV_JITTER[k + 1];
        if (qx >= x0 && qx <= x1 && qz >= z0 && qz <= z1) nav_levels(w, qx, qz, xs, ys, zs, first, lv);
      }
    }
  }
  const n = xs.length;
  cst[cells] = n;
  const free = new Uint8Array(n);
  for (let i = 0; i < opens.length; i++) free[opens[i]] = 1;

  const ed = [];                       // from, to, cost, kind, ...
  const uf = new Int32Array(n);
  for (let i = 0; i < n; i++) uf[i] = i;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const c = j * nx + i;
      for (let a = cst[c]; a < cst[c + 1]; a++) {
        for (let b = a + 1; b < cst[c + 1]; b++) nav_link(w, xs, ys, zs, free, a, b, ed, uf);
        for (let d = 0; d < 8; d += 2) {
          const ii = i + NAV_HALF[d];
          const jj = j + NAV_HALF[d + 1];
          if (ii < 0 || ii >= nx || jj < 0 || jj >= nz) continue;
          const c2 = jj * nx + ii;
          for (let b = cst[c2]; b < cst[c2 + 1]; b++) nav_link(w, xs, ys, zs, free, a, b, ed, uf);
        }
      }
    }
  }
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const c = j * nx + i;
      for (let a = cst[c]; a < cst[c + 1]; a++) {
        for (let b = cst[c]; b < cst[c + 1]; b++) {
          if (b !== a) nav_drop(w, xs, ys, zs, a, b, ed);
        }
        for (let d = 0; d < 16; d += 2) {
          // one square away, and when nothing is there to land on, two
          for (let far = 1; far <= 2; far++) {
            const ii = i + NAV_AROUND[d] * far;
            const jj = j + NAV_AROUND[d + 1] * far;
            if (ii < 0 || ii >= nx || jj < 0 || jj >= nz) break;
            const c2 = jj * nx + ii;
            let got = false;
            for (let b = cst[c2]; b < cst[c2 + 1]; b++) {
              if (nav_drop(w, xs, ys, zs, a, b, ed)) got = true;
            }
            if (got) break;
          }
        }
      }
    }
  }

  // Regions: nodes joined by ways that go both ways.
  const reg = new Int32Array(n);
  const ids = new Int32Array(n).fill(-1);
  let regions = 0;
  for (let i = 0; i < n; i++) {
    const root = nav_find(uf, i);
    if (ids[root] < 0) ids[root] = regions++;
    reg[i] = ids[root];
  }
  const size = new Int32Array(regions);
  for (let i = 0; i < n; i++) size[reg[i]]++;
  let main = 0;
  for (let r = 1; r < regions; r++) {
    if (size[r] > size[main]) main = r;
  }

  // Edges by node, and which regions lead into which.
  const m = ed.length / 4;
  const es = new Int32Array(n + 1);
  for (let e = 0; e < m; e++) es[ed[e * 4] + 1]++;
  for (let i = 0; i < n; i++) es[i + 1] += es[i];
  const at = es.slice(0, n);
  const et = new Int32Array(Math.max(1, m));
  const ec = new Float64Array(Math.max(1, m));
  const ek = new Uint8Array(Math.max(1, m));
  const radj = [];
  for (let r = 0; r < regions; r++) radj.push([]);
  for (let e = 0; e < m; e++) {
    const a = ed[e * 4];
    const b = ed[e * 4 + 1];
    const slot = at[a]++;
    et[slot] = b;
    ec[slot] = ed[e * 4 + 2];
    ek[slot] = ed[e * 4 + 3];
    if (reg[a] !== reg[b] && radj[reg[a]].indexOf(reg[b]) < 0) radj[reg[a]].push(reg[b]);
  }

  return {
    world: w,
    n,
    x: Float64Array.from(xs),
    y: Float64Array.from(ys),
    z: Float64Array.from(zs),
    reg, regions, main, radj,
    reach: new Array(regions).fill(null),   // reach[r][q] = 1: region q can be got to from region r (made when first asked)
    es, et, ec, ek,
    x0, z0, nx, nz, cst,
    // scratch, so that no query allocates
    gen: 0,
    seen: new Uint32Array(n),
    done: new Uint32Array(n),
    g: new Float64Array(n),
    par: new Int32Array(n),
    pk: new Uint8Array(n),
    hn: new Int32Array(m + 2),
    hk: new Float64Array(m + 2),
    way: new Int32Array(n + 1),
    px: new Float64Array(n + 2),
    py: new Float64Array(n + 2),
    pz: new Float64Array(n + 2),
    pd: new Uint8Array(n + 2),
    nn: new Int32Array(4),
    nk: new Float64Array(4),
    att: 0,
    sy: 0,
  };
}

// True when region rj can be got to from region ri, walking and dropping.
function nav_reach(nav, ri, rj) {
  if (ri === rj) return true;
  let row = nav.reach[ri];
  if (!row) {
    // every region that can be got to from ri, walking and dropping
    row = new Uint8Array(nav.regions);
    const todo = [ri];
    row[ri] = 1;
    while (todo.length) {
      const next = nav.radj[todo.pop()];
      for (let k = 0; k < next.length; k++) {
        if (!row[next[k]]) {
          row[next[k]] = 1;
          todo.push(next[k]);
        }
      }
    }
    nav.reach[ri] = row;
  }
  return row[rj] === 1;
}

export function navReachable(nav, i, j) {
  if (!(i >= 0 && j >= 0 && i < nav.n && j < nav.n)) return false;
  return nav_reach(nav, nav.reg[i], nav.reg[j]);
}

// The node to start from (toward = 0: a body at the point can get to it, dropping if it must) or
// to end at (toward = 1: the point can be walked to from it). Sets nav.att to 1 when that was
// really tested, 0 when the answer is only the nearest node.
function nav_attach(nav, x, y, z, toward) {
  nav.att = 0;
  if (nav.n === 0) return -1;
  const ci = Math.floor((x - nav.x0) / NAV_STEP);
  const cj = Math.floor((z - nav.z0) / NAV_STEP);
  if (!(ci > -NAV_NEAR_RINGS - 1 && cj > -NAV_NEAR_RINGS - 1 && ci < nav.nx + NAV_NEAR_RINGS && cj < nav.nz + NAV_NEAR_RINGS)) return -1;
  const cst = nav.cst;
  const nx = nav.nx;
  const nz = nav.nz;
  const way = nav.nn;        // the nearest four nodes of the squares around, nearest first
  const key = nav.nk;        // (a difference in height counts double: the node on this floor wins)
  let cnt = 0;
  for (let j = cj - 1; j <= cj + 1; j++) {
    if (j < 0 || j >= nz) continue;
    for (let i = ci - 1; i <= ci + 1; i++) {
      if (i < 0 || i >= nx) continue;
      const c = j * nx + i;
      for (let k = cst[c]; k < cst[c + 1]; k++) {
        const dx = nav.x[k] - x;
        const dy = nav.y[k] - y;
        const dz = nav.z[k] - z;
        const d = dx * dx + dz * dz + 4 * dy * dy;
        let at = cnt;
        if (cnt === 4) {
          if (d >= key[3]) continue;
          at = 3;
        } else {
          cnt++;
        }
        while (at > 0 && key[at - 1] > d) {
          key[at] = key[at - 1];
          way[at] = way[at - 1];
          at--;
        }
        key[at] = d;
        way[at] = k;
      }
    }
  }
  const w = nav.world;
  for (let k = 0; k < cnt; k++) {
    const v = way[k];
    const ok = toward
      ? nav_trace(w, nav.x[v], nav.y[v], nav.z[v], x, y, z, 0)
      : nav_trace(w, x, y, z, nav.x[v], nav.y[v], nav.z[v], DROP_MAX);
    if (ok) {
      nav.att = 1;
      return v;
    }
  }
  if (cnt > 0) return way[0];
  // Nothing in the squares around: look wider, ring by ring, and take the nearest.
  for (let ring = 2; ring <= NAV_NEAR_RINGS; ring++) {
    let best = -1;
    let bd = Infinity;
    for (let j = cj - ring; j <= cj + ring; j++) {
      if (j < 0 || j >= nz) continue;
      const edge = j === cj - ring || j === cj + ring;
      for (let i = ci - ring; i <= ci + ring; i += edge ? 1 : 2 * ring) {
        if (i < 0 || i >= nx) continue;
        const c = j * nx + i;
        for (let k = cst[c]; k < cst[c + 1]; k++) {
          const dx = nav.x[k] - x;
          const dy = nav.y[k] - y;
          const dz = nav.z[k] - z;
          const d = dx * dx + dz * dz + 4 * dy * dy;
          if (d < bd) {
            bd = d;
            best = k;
          }
        }
      }
    }
    if (best >= 0) return best;
  }
  return -1;
}

export function navNearest(nav, x, y, z) {
  return nav_attach(nav, x, y, z, 0);
}

// The node a body standing at (x, y, z) walks to and from there on into the biggest part, or -1:
// when it does not fit there, the floor is not there, the place is shut in, or no path could end
// at it. Leaves the floor's height in nav.sy.
function nav_startAt(nav, x, y, z) {
  const w = nav.world;
  const g = groundY(w, x, z, y + STEP_H, BODY_R);
  if (y - g > STEP_H || !bodyFits(w, x, g, z, BODY_R, BODY_H)) return -1;
  const t = nav_attach(nav, x, g, z, 1);
  if (t < 0 || !nav.att || !nav_reach(nav, nav.main, nav.reg[t])) return -1;
  const v = nav_attach(nav, x, g, z, 0);
  if (v < 0 || !nav.att || !nav_reach(nav, nav.reg[v], nav.main)) return -1;
  nav.sy = g;
  return v;
}

export function navStart(nav, x, y, z, out) {
  if (nav.n === 0) return -1;
  let v = nav_startAt(nav, x, y, z);
  if (v >= 0) {
    out[0] = x;
    out[1] = nav.sy;
    out[2] = z;
    return v;
  }
  // Too near something: let the body be pushed clear of it, as its first steps in the game would.
  const w = nav.world;
  const b = newBody(x, groundY(w, x, z, y + STEP_H, BODY_R), z);
  for (let k = 0; k < NAV_SETTLE_TICKS; k++) stepBody(w, b, null, TICK_S);
  const mx = b.x - x;
  const mz = b.z - z;
  if (b.on && mx * mx + mz * mz <= NAV_SETTLE_MAX * NAV_SETTLE_MAX) {
    v = nav_startAt(nav, b.x, b.y, b.z);
    if (v >= 0) {
      out[0] = b.x;
      out[1] = nav.sy;
      out[2] = b.z;
      return v;
    }
  }
  // Shut in, or inside something: the nearest node of the biggest part, one in plain view of the
  // place before one behind a wall.
  const ci = Math.floor((x - nav.x0) / NAV_STEP);
  const cj = Math.floor((z - nav.z0) / NAV_STEP);
  const cst = nav.cst;
  let seen = -1;
  let seenD = Infinity;
  let any = -1;
  let anyD = Infinity;
  for (let j = Math.max(0, cj - NAV_NEAR_RINGS); j <= cj + NAV_NEAR_RINGS && j < nav.nz; j++) {
    for (let i = Math.max(0, ci - NAV_NEAR_RINGS); i <= ci + NAV_NEAR_RINGS && i < nav.nx; i++) {
      const c = j * nav.nx + i;
      for (let k = cst[c]; k < cst[c + 1]; k++) {
        if (nav.reg[k] !== nav.main) continue;
        const dx = nav.x[k] - x;
        const dy = nav.y[k] - y;
        const dz = nav.z[k] - z;
        const d = dx * dx + dz * dz + 4 * dy * dy;
        if (d < anyD) {
          anyD = d;
          any = k;
        }
        if (d < seenD && losClear(w, x, y + BODY_H * 0.5, z, nav.x[k], nav.y[k] + BODY_H * 0.5, nav.z[k], RAY_BODY)) {
          seenD = d;
          seen = k;
        }
      }
    }
  }
  v = seen >= 0 ? seen : any;
  if (v < 0) return -1;
  out[0] = nav.x[v];
  out[1] = nav.y[v];
  out[2] = nav.z[v];
  return v;
}

export function navRandomPoint(nav, rng, out, from) {
  const n = nav.n;
  if (n === 0) return -1;
  const f = from === undefined || from === null ? -1 : from;
  let pick = -1;
  for (let tries = 0; tries < 24 && pick < 0; tries++) {
    const k = Math.min(n - 1, Math.floor(rng() * n));
    if (f >= 0 ? navReachable(nav, f, k) : nav.reg[k] === nav.main) pick = k;
  }
  if (pick < 0) {
    const start = Math.min(n - 1, Math.floor(rng() * n));
    for (let q = 0; q < n && pick < 0; q++) {
      const k = (start + q) % n;
      if (f >= 0 ? navReachable(nav, f, k) : nav.reg[k] === nav.main) pick = k;
    }
  }
  if (pick < 0) return -1;
  out[0] = nav.x[pick];
  out[1] = nav.y[pick];
  out[2] = nav.z[pick];
  return pick;
}

// A* from node s to node t. Returns how many nodes the way has and leaves them, goal first, in
// nav.way; 0 when there is none (or the work limit was met).
function nav_search(nav, s, t) {
  if (nav.gen >= 0xfffffff0) {
    nav.seen.fill(0);
    nav.done.fill(0);
    nav.gen = 0;
  }
  const gen = ++nav.gen;
  const seen = nav.seen;
  const done = nav.done;
  const g = nav.g;
  const par = nav.par;
  const pk = nav.pk;
  const es = nav.es;
  const et = nav.et;
  const ec = nav.ec;
  const ek = nav.ek;
  const hn = nav.hn;
  const hk = nav.hk;
  const cap = hn.length;
  const tx = nav.x[t];
  const ty = nav.y[t];
  const tz = nav.z[t];
  seen[s] = gen;
  g[s] = 0;
  par[s] = -1;
  pk[s] = 0;
  hn[0] = s;
  hk[0] = 0;
  let hs = 1;
  let work = 0;
  while (hs > 0) {
    const u = hn[0];
    hs--;
    if (hs > 0) {
      // the last entry goes to the top and sinks to its place
      const node = hn[hs];
      const k = hk[hs];
      let i = 0;
      for (let level = 0; level < 32; level++) { // a heap of 2^32 entries is 32 levels deep
        let c = 2 * i + 1;
        if (c >= hs) break;
        if (c + 1 < hs && hk[c + 1] < hk[c]) c++;
        if (hk[c] >= k) break;
        hn[i] = hn[c];
        hk[i] = hk[c];
        i = c;
      }
      hn[i] = node;
      hk[i] = k;
    }
    if (done[u] === gen) continue;
    done[u] = gen;
    if (u === t) break;
    if (++work > NAV_WORK_MAX) return 0;
    const gu = g[u];
    for (let e = es[u], ee = es[u + 1]; e < ee; e++) {
      const v = et[e];
      if (done[v] === gen) continue;
      const ng = gu + ec[e];
      if (seen[v] === gen && ng >= g[v]) continue;
      seen[v] = gen;
      g[v] = ng;
      par[v] = u;
      pk[v] = ek[e];
      if (hs >= cap) continue;
      const dx = nav.x[v] - tx;
      const dy = nav.y[v] - ty;
      const dz = nav.z[v] - tz;
      const k = ng + Math.sqrt(dx * dx + dy * dy + dz * dz);
      let i = hs++;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (hk[p] <= k) break;
        hn[i] = hn[p];
        hk[i] = hk[p];
        i = p;
      }
      hn[i] = v;
      hk[i] = k;
    }
  }
  if (done[t] !== gen) return 0;
  let cnt = 0;
  for (let v = t; v >= 0; v = par[v]) nav.way[cnt++] = v;
  return cnt;
}

// True when the straight way from point i to point j of the list in nav.px, py, pz can be walked,
// and can still be walked by a body that starts NAV_SIDE to the left or the right of point i: a
// body following a path is never exactly on it, and a leg that only just finds the foot of a ramp
// or the one kerb in front of a crate would leave that body pushing against a wall.
function nav_straight(nav, i, j) {
  const w = nav.world;
  const ax = nav.px[i];
  const ay = nav.py[i];
  const az = nav.pz[i];
  const bx = nav.px[j];
  const by = nav.py[j];
  const bz = nav.pz[j];
  if (!nav_trace(w, ax, ay, az, bx, by, bz, 0)) return false;
  const dx = bx - ax;
  const dz = bz - az;
  const len = Math.sqrt(dx * dx + dz * dz);
  if (len < 1e-6) return true;
  for (let side = -1; side <= 1; side += 2) {
    const x = ax - dz / len * NAV_SIDE * side;
    const z = az + dx / len * NAV_SIDE * side;
    // where a body that far to the side stands; where it cannot stand, it will not be
    const g = groundY(w, x, z, ay + STEP_H, BODY_R);
    if (ay - g > STEP_H || !bodyFits(w, x, g, z, BODY_R, BODY_H)) continue;
    if (!nav_trace(w, x, g, z, bx, by, bz, 0)) return false;
  }
  return true;
}

export function navPath(nav, ax, ay, az, bx, by, bz, out) {
  const s = nav_attach(nav, ax, ay, az, 0);
  const sOk = nav.att;
  if (s < 0) return 0;
  const t = nav_attach(nav, bx, by, bz, 1);
  const tOk = nav.att;
  if (t < 0 || !navReachable(nav, s, t)) return 0;
  let cnt = 1;
  if (s === t) nav.way[0] = s;
  else cnt = nav_search(nav, s, t);
  if (cnt === 0) return 0;

  // The way as points: the start, the nodes, the goal. pd[k] = 1: the leg from point k to the
  // next must be taken as it is (a drop, or a first leg nobody tested).
  const px = nav.px;
  const py = nav.py;
  const pz = nav.pz;
  const pd = nav.pd;
  const way = nav.way;
  let m = 1;
  px[0] = ax;
  py[0] = ay;
  pz[0] = az;
  pd[0] = sOk ? 0 : 1;
  for (let k = cnt - 1; k >= 0; k--) {
    const v = way[k];
    if (k < cnt - 1 && nav.pk[v] === 1) pd[m - 1] = 1;
    px[m] = nav.x[v];
    py[m] = nav.y[v];
    pz[m] = nav.z[v];
    pd[m] = 0;
    m++;
  }
  if (tOk) {
    px[m] = bx;
    py[m] = by;
    pz[m] = bz;
    pd[m] = 0;
    m++;
  }

  // Pull it straight: from each kept point go on to the farthest point ahead that can be walked
  // to in a straight line.
  let count = 1;
  out[0] = ax;
  out[1] = ay;
  out[2] = az;
  let i = 0;
  while (i < m - 1 && count < NAV_PATH_MAX) {
    let j = i + 1;
    if (!pd[i]) {
      let far = i + 1;
      while (far < m - 1 && far - i < NAV_PULL_AHEAD && !pd[far]) far++;
      if (far > j) {
        if (nav_straight(nav, i, far)) {
          j = far;
        } else {
          let bad = far;
          while (bad - j > 1) {
            const mid = (j + bad) >> 1;
            if (nav_straight(nav, i, mid)) j = mid;
            else bad = mid;
          }
        }
      }
    }
    out[count * 3] = px[j];
    out[count * 3 + 1] = py[j];
    out[count * 3 + 2] = pz[j];
    count++;
    i = j;
  }
  return count;
}
