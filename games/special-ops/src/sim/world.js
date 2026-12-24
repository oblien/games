// world.js: a map's solids as a collision world: rays for bullets and sight, and the three
// questions a body asks (what is under me, what is over me, do I fit). No DOM, no three.js;
// the page and the room run the same code.
//
// Exports:
//   getWorld(mapId) -> world                    built once from MAPS[mapId] and kept; throws on an unknown id
//   buildWorld(def) -> world                    from any map definition (see mapkit.js); not kept
//   rayWorld(world, ox,oy,oz, dx,dy,dz, maxT, hit, mask) -> boolean
//       the nearest solid along a ray. (dx,dy,dz) must be normalized. hit (optional) gets
//       { t, nx, ny, nz, i, surf }: distance, the surface's normal, the index into def.solids
//       (-1: the ground plane) and the SURF_* id. mask (optional): RAY_BULLET (default: what stops
//       a bullet and sight), RAY_BODY (what stops a body) or RAY_ANY.
//   rayBullet(world, ox,oy,oz, dx,dy,dz, maxT, pen, hit) -> boolean
//       a round's way: as rayWorld with RAY_BULLET, but through thin bodywork (a solid's pen) while the
//       round's power (its weapon's pen) lasts; hit also gets left (share of the power left), np, pass
//   bulletLeftAt(world, hit, pen, t) -> share of the power left at distance t of a rayBullet way
//   losClear(world, ax,ay,az, bx,by,bz, mask) -> boolean      nothing between two points (mask as above)
//   groundY(world, x, z, yTop, r) -> number     where the feet of a body of radius r rest at (x, z):
//       the highest surface at or below yTop (pass feet + STEP_H). r = 0 asks about the point alone.
//   bodyFits(world, x, y, z, r, h) -> boolean   a body with its feet at y, radius r, height h is in no wall
//   surfOfMat(m) -> SURF_* id of a material key
//   RAY_BODY, RAY_BULLET, RAY_ANY, WORLD_EPS, SOLID_BOX, SOLID_RAMP, SOLID_CYL
//   worldNear, worldGround, worldCeiling, worldBlocked, worldProbe    for move.js and nav.js (see each)
//
// The rules, so that every part of the game agrees:
//   * The ground plane y = def.floorY is always there, for bodies and for rays.
//   * A ray hits a solid when it passes through its inside. A ray that only touches a face, an
//     edge or a corner misses; a ray that runs exactly in the plane of a face misses; a ray that
//     starts inside a solid hits at t = 0 with the normal turned against the ray. To cast on from
//     a hit point, start 1 mm off the surface.
//   * A body is a disc of radius r on the ground plane. For a body with its feet at y and height h,
//     a solid is a WALL when it reaches above y + STEP_H and starts below y + h; everything lower is
//     floor, everything higher is ceiling. A body never overlaps a wall.
//   * A ramp steeper than SLOPE_MAX is no floor: a body treats it as a box of its full height (a
//     wall from below, a flat top from above). Rays still meet its slope.
//   * The floor under a body is the highest floor surface under its middle, and near the edge of a
//     surface the height falls away at STEP_H per r of distance. So a body walks up a kerb as up a
//     short slope instead of popping onto it, and a surface never holds the body higher than the
//     wall rule allows: the two rules meet exactly at distance r.
//
// A world is plain data (typed arrays), never part of the match state:
//   world.def, world.n (solids), world.floorY, world.groundSurf
//   world.sd[i*8 ..]  cx, cz, hx, hz, y0, y1, cos, sin   (centre, half sizes before turning, bottom, top, yaw)
//   world.sk[i] kind (SOLID_*), world.sdir[i] ramp direction, world.sf[i] RAY_* bits, world.ss[i] SURF_* id
//   world.sb[i]       the kind a body takes it for (a ramp too steep to walk is SOLID_BOX here)
//   world.sp[i]       the power a bullet spends going through it (0: none goes through)
//   world.gi, world.gch, world.gtop   after groundY / worldGround: the solid the answer came from (-1 the
//                         ground plane), whether it was the falling-away edge of it (1) or its real top (0),
//                         and the height of that top

import { STEP_H, SLOPE_MAX, SURF_CONCRETE, SURF_BY_MAT } from './const.js';
import { MAPS } from './maps/index.js';

export const RAY_BODY = 1;
export const RAY_BULLET = 2;
export const RAY_ANY = 3;
export const WORLD_EPS = 1e-4;     // slack on every height and overlap test, so that touching is not hitting
export const SOLID_BOX = 0;
export const SOLID_RAMP = 1;
export const SOLID_CYL = 2;

const WORLD_CELL = 3;              // grid cell, metres: a container is a few cells, a cell holds a few solids
const WORLD_CELLS_MAX = 128;       // per axis; a bigger map gets bigger cells
const WORLD_PAR = 1e-12;           // a ray this close to parallel is parallel
const WORLD_GRAZE = 1e-7;          // a ray must be inside a solid for longer than this to hit it
const WORLD_PASS_MAX = 6;          // a bullet goes through at most this many thin solids, less one
const WORLD_STEP_OUT = 1e-3;       // a bullet out of a thin solid casts on from this far past its exit
const WORLD_F_IN = 0;              // which face a ray came in through
const WORLD_F_XN = 1;
const WORLD_F_XP = 2;
const WORLD_F_ZN = 3;
const WORLD_F_ZP = 4;
const WORLD_F_YN = 5;
const WORLD_F_YP = 6;
const WORLD_F_SLOPE = 7;
const WORLD_F_SIDE = 8;

const world_cache = {};

export function surfOfMat(m) {
  const s = SURF_BY_MAT[m];
  return typeof s === 'number' ? s : SURF_CONCRETE;
}

export function getWorld(mapId) {
  let w = world_cache[mapId];
  if (!w) {
    const def = Object.prototype.hasOwnProperty.call(MAPS, mapId) ? MAPS[mapId] : null;
    if (!def) throw new Error('getWorld: unknown map "' + mapId + '"');
    w = buildWorld(def);
    world_cache[mapId] = w;
  }
  return w;
}

function world_cellOf(v, g0, inv, n) {
  const c = Math.floor((v - g0) * inv);
  return c < 0 ? 0 : c >= n ? n - 1 : c;
}

// Does solid i's footprint touch the square of half size `half` around (ccx, ccz)? Only asked
// for cells inside the footprint's own box, so the world axes are already known to overlap.
function world_touchesCell(sd, sk, i, ccx, ccz, half) {
  const o = i * 8;
  const rx = ccx - sd[o];
  const rz = ccz - sd[o + 1];
  if (sk[i] === SOLID_CYL) {
    const ax = Math.abs(rx) - half;
    const az = Math.abs(rz) - half;
    const ex = ax > 0 ? ax : 0;
    const ez = az > 0 ? az : 0;
    return ex * ex + ez * ez <= sd[o + 2] * sd[o + 2];
  }
  const c = sd[o + 6];
  const s = sd[o + 7];
  const reach = half * (Math.abs(c) + Math.abs(s));
  return Math.abs(rx * c - rz * s) <= sd[o + 2] + reach && Math.abs(rx * s + rz * c) <= sd[o + 3] + reach;
}

export function buildWorld(def) {
  const src = def.solids || [];
  const n = src.length;
  const sd = new Float64Array(n * 8);
  const bb = new Float64Array(n * 4);      // footprint box in world axes: minx, minz, maxx, maxz
  const sk = new Uint8Array(n);
  const sb = new Uint8Array(n);
  const sdir = new Uint8Array(n);
  const sf = new Uint8Array(n);
  const ss = new Uint8Array(n);
  const sp = new Float32Array(n);          // thin bodywork: the power a bullet spends going through (0: it stops)
  const slope = new Float64Array(n);       // ramps: rise per metre along the way up
  let gx0 = Infinity;
  let gz0 = Infinity;
  let gx1 = -Infinity;
  let gz1 = -Infinity;
  for (let i = 0; i < n; i++) {
    const s = src[i];
    const o = i * 8;
    const kind = s.k === 'ramp' ? SOLID_RAMP : s.k === 'cyl' ? SOLID_CYL : SOLID_BOX;
    let hx = (s.max[0] - s.min[0]) / 2;
    let hz = (s.max[2] - s.min[2]) / 2;
    const yaw = kind === SOLID_CYL ? 0 : (s.yaw || 0);
    const c = Math.cos(yaw);
    const sn = Math.sin(yaw);
    if (kind === SOLID_CYL) {
      hx = Math.min(hx, hz);
      hz = hx;
    }
    sd[o] = (s.min[0] + s.max[0]) / 2;
    sd[o + 1] = (s.min[2] + s.max[2]) / 2;
    sd[o + 2] = hx;
    sd[o + 3] = hz;
    sd[o + 4] = s.min[1];
    sd[o + 5] = s.max[1];
    sd[o + 6] = c;
    sd[o + 7] = sn;
    sk[i] = kind;
    sdir[i] = (s.dir || 0) & 3;
    ss[i] = surfOfMat(s.m);
    // A solid with no volume blocks nothing (and would divide by zero below).
    const real = hx > 0 && hz > 0 && s.max[1] > s.min[1];
    sf[i] = real ? ((s.col ? RAY_BODY : 0) | (s.bullet ? RAY_BULLET : 0)) : 0;
    sp[i] = s.pen > 0 ? s.pen : 0;
    if (kind === SOLID_RAMP && real) slope[i] = (s.max[1] - s.min[1]) / (2 * ((sdir[i] & 1) ? hz : hx));
    sb[i] = kind === SOLID_RAMP && !(slope[i] <= SLOPE_MAX) ? SOLID_BOX : kind;
    const ex = kind === SOLID_CYL ? hx : hx * Math.abs(c) + hz * Math.abs(sn);
    const ez = kind === SOLID_CYL ? hx : hx * Math.abs(sn) + hz * Math.abs(c);
    bb[i * 4] = sd[o] - ex;
    bb[i * 4 + 1] = sd[o + 1] - ez;
    bb[i * 4 + 2] = sd[o] + ex;
    bb[i * 4 + 3] = sd[o + 1] + ez;
    if (sf[i]) {
      if (bb[i * 4] < gx0) gx0 = bb[i * 4];
      if (bb[i * 4 + 1] < gz0) gz0 = bb[i * 4 + 1];
      if (bb[i * 4 + 2] > gx1) gx1 = bb[i * 4 + 2];
      if (bb[i * 4 + 3] > gz1) gz1 = bb[i * 4 + 3];
    }
  }
  if (!(gx0 <= gx1)) {
    gx0 = -1; gz0 = -1; gx1 = 1; gz1 = 1;
  }
  gx0 -= 0.01; gz0 -= 0.01; gx1 += 0.01; gz1 += 0.01;

  // A uniform grid on XZ: a ray or a body looks only at the solids of the cells it crosses.
  let cs = WORLD_CELL;
  const ext = Math.max(gx1 - gx0, gz1 - gz0);
  if (ext / cs > WORLD_CELLS_MAX) cs = ext / WORLD_CELLS_MAX;
  const inv = 1 / cs;
  const nx = Math.max(1, Math.ceil((gx1 - gx0) * inv));
  const nz = Math.max(1, Math.ceil((gz1 - gz0) * inv));
  const cst = new Int32Array(nx * nz + 1);   // cell c holds items[cst[c] .. cst[c + 1])
  const pad = 1e-3;                          // a solid that ends on a cell border is in both cells
  let items = null;
  let fill = null;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i++) {
      if (!sf[i]) continue;
      const ix0 = world_cellOf(bb[i * 4] - pad, gx0, inv, nx);
      const iz0 = world_cellOf(bb[i * 4 + 1] - pad, gz0, inv, nz);
      const ix1 = world_cellOf(bb[i * 4 + 2] + pad, gx0, inv, nx);
      const iz1 = world_cellOf(bb[i * 4 + 3] + pad, gz0, inv, nz);
      for (let iz = iz0; iz <= iz1; iz++) {
        for (let ix = ix0; ix <= ix1; ix++) {
          if (!world_touchesCell(sd, sk, i, gx0 + (ix + 0.5) * cs, gz0 + (iz + 0.5) * cs, cs * 0.5 + pad)) continue;
          const cell = iz * nx + ix;
          if (pass === 0) cst[cell + 1]++;
          else items[fill[cell]++] = i;
        }
      }
    }
    if (pass === 0) {
      for (let k = 0; k < nx * nz; k++) cst[k + 1] += cst[k];
      items = new Int32Array(Math.max(1, cst[nx * nz]));
      fill = cst.slice(0, nx * nz);
    }
  }

  return {
    def,
    id: def.id,
    n,
    floorY: def.floorY || 0,
    groundSurf: surfOfMat(def.ground && def.ground.m),
    sd, bb, sk, sb, sdir, sf, ss, sp, slope,
    gx0, gz0, gx1, gz1, cs, invCs: inv, nx, nz, cst, items,
    // scratch, so that no query allocates
    stamp: new Uint32Array(n),
    tick: 0,
    cand: new Int32Array(Math.max(1, n)),
    q: new Float64Array(4),
    wp: new Float64Array(6),       // move.js: the walls a body touched in its last piece, as (nx, nz, d) twice
    wn: 0,                         // and how many of them
    tp: new Float64Array(3 * Math.max(1, n)),   // nav.js: for each solid of cand: distance, top, distance a step ago
    gi: -1,
    gch: 0,
    gtop: 0,
    rt: 0,
    rface: 0,
    rout: 0,                       // where the ray leaves the solid rt is about (world_hitSolid, world_cast)
  };
}

function world_stamp(w) {
  if (w.tick >= 0xfffffff0) {
    w.stamp.fill(0);
    w.tick = 0;
  }
  return ++w.tick;
}

// ---------------------------------------------------------------------------------------------
// Bodies

// Collects into world.cand the body-blocking solids whose footprint box touches the rectangle
// (x0, z0)..(x1, z1) and returns how many. The list is only good until the next call.
export function worldNear(w, x0, z0, x1, z1) {
  const inv = w.invCs;
  let ix0 = Math.floor((x0 - w.gx0) * inv);
  let ix1 = Math.floor((x1 - w.gx0) * inv);
  let iz0 = Math.floor((z0 - w.gz0) * inv);
  let iz1 = Math.floor((z1 - w.gz0) * inv);
  if (ix0 < 0) ix0 = 0;
  if (iz0 < 0) iz0 = 0;
  if (ix1 >= w.nx) ix1 = w.nx - 1;
  if (iz1 >= w.nz) iz1 = w.nz - 1;
  if (!(ix0 <= ix1 && iz0 <= iz1)) return 0;   // outside the grid (or not a number): nothing there
  const cand = w.cand;
  const cst = w.cst;
  const items = w.items;
  const bb = w.bb;
  const sf = w.sf;
  const nx = w.nx;
  let n = 0;
  if (ix0 === ix1 && iz0 === iz1) {
    const cell = iz0 * nx + ix0;
    for (let k = cst[cell], ke = cst[cell + 1]; k < ke; k++) {
      const i = items[k];
      const b = i * 4;
      if (!(sf[i] & RAY_BODY) || bb[b] > x1 || bb[b + 2] < x0 || bb[b + 1] > z1 || bb[b + 3] < z0) continue;
      cand[n++] = i;
    }
    return n;
  }
  const stamp = w.stamp;
  const mark = world_stamp(w);
  for (let iz = iz0; iz <= iz1; iz++) {
    for (let ix = ix0; ix <= ix1; ix++) {
      const cell = iz * nx + ix;
      for (let k = cst[cell], ke = cst[cell + 1]; k < ke; k++) {
        const i = items[k];
        if (stamp[i] === mark) continue;
        stamp[i] = mark;
        const b = i * 4;
        if (!(sf[i] & RAY_BODY) || bb[b] > x1 || bb[b + 2] < x0 || bb[b + 1] > z1 || bb[b + 3] < z0) continue;
        cand[n++] = i;
      }
    }
  }
  return n;
}

// Where the point (x, z) is against solid i's footprint. Returns the distance to the footprint
// (negative inside: minus the way to its nearest side) and fills world.q:
//   q[1] the solid's top at the footprint point nearest to (x, z) (for a ramp: the slope there)
//   q[2], q[3] the way out: the unit direction from that nearest point to (x, z)
export function worldProbe(w, i, x, z) {
  const sd = w.sd;
  const q = w.q;
  const o = i * 8;
  const rx = x - sd[o];
  const rz = z - sd[o + 1];
  const kind = w.sb[i];
  if (kind === SOLID_CYL) {
    const dist = Math.sqrt(rx * rx + rz * rz);
    q[1] = sd[o + 5];
    if (dist > 1e-9) {
      q[2] = rx / dist;
      q[3] = rz / dist;
    } else {
      q[2] = 1;
      q[3] = 0;
    }
    return dist - sd[o + 2];
  }
  const c = sd[o + 6];
  const s = sd[o + 7];
  const lx = rx * c - rz * s;
  const lz = rx * s + rz * c;
  const hx = sd[o + 2];
  const hz = sd[o + 3];
  const ax = (lx < 0 ? -lx : lx) - hx;
  const az = (lz < 0 ? -lz : lz) - hz;
  let px = lx;      // the footprint point nearest to (lx, lz)
  let pz = lz;
  let nlx = 0;
  let nlz = 0;
  let dist;
  if (ax <= 0 && az <= 0) {
    if (ax > az) {
      nlx = lx < 0 ? -1 : 1;
      dist = ax;
    } else {
      nlz = lz < 0 ? -1 : 1;
      dist = az;
    }
  } else {
    const ex = ax > 0 ? ax : 0;
    const ez = az > 0 ? az : 0;
    dist = Math.sqrt(ex * ex + ez * ez);
    nlx = (lx < 0 ? -ex : ex) / dist;
    nlz = (lz < 0 ? -ez : ez) / dist;
    if (ax > 0) px = lx < 0 ? -hx : hx;
    if (az > 0) pz = lz < 0 ? -hz : hz;
  }
  if (kind === SOLID_RAMP) {
    const dir = w.sdir[i];
    const u = dir === 0 ? px + hx : dir === 1 ? pz + hz : dir === 2 ? hx - px : hz - pz;
    q[1] = sd[o + 4] + w.slope[i] * u;
  } else {
    q[1] = sd[o + 5];
  }
  q[2] = nlx * c + nlz * s;
  q[3] = nlz * c - nlx * s;
  return dist;
}

// The height the feet of a body of radius r rest at over (x, z), looking only at surfaces at or
// below yTop, among the first n solids of world.cand (from worldNear). Sets world.gi, gch, gtop.
export function worldGround(w, n, x, z, yTop, r) {
  const cand = w.cand;
  const sd = w.sd;
  const sb = w.sb;
  const q = w.q;
  const fall = r > 0 ? STEP_H / r : 0;
  const lim = yTop + WORLD_EPS;
  let best = w.floorY;
  let bi = -1;
  let bch = 0;
  let btop = best;
  for (let k = 0; k < n; k++) {
    const i = cand[k];
    const o = i * 8;
    if (sd[o + 4] > lim) continue;
    if (sb[i] !== SOLID_RAMP && (sd[o + 5] > lim || sd[o + 5] <= best)) continue;
    const d = worldProbe(w, i, x, z);
    if (d > 0 && d >= r) continue;
    const top = q[1];
    if (top > lim) continue;
    const y = d > 0 ? top - fall * d : top;
    if (y > best) {
      best = y;
      bi = i;
      bch = d > 0 ? 1 : 0;
      btop = top;
    }
  }
  w.gi = bi;
  w.gch = bch;
  w.gtop = btop;
  return best;
}

// The lowest underside at or above yHead over a body of radius r at (x, z); Infinity for open sky.
export function worldCeiling(w, n, x, z, yHead, r) {
  const cand = w.cand;
  const sd = w.sd;
  const lim = yHead - WORLD_EPS;
  let best = Infinity;
  for (let k = 0; k < n; k++) {
    const i = cand[k];
    const y0 = sd[i * 8 + 4];
    if (y0 < lim || y0 >= best) continue;
    if (worldProbe(w, i, x, z) >= r - WORLD_EPS) continue;
    best = y0;
  }
  return best;
}

// True when a body with its feet at y, radius r and height h overlaps a wall (see the rules at the top).
export function worldBlocked(w, n, x, y, z, r, h) {
  const cand = w.cand;
  const sd = w.sd;
  const sb = w.sb;
  const lo = y + STEP_H + WORLD_EPS;
  const hi = y + h - WORLD_EPS;
  if (w.floorY > lo) return true;
  for (let k = 0; k < n; k++) {
    const i = cand[k];
    const o = i * 8;
    if (sd[o + 4] >= hi) continue;
    if (sb[i] !== SOLID_RAMP && sd[o + 5] <= lo) continue;
    if (worldProbe(w, i, x, z) >= r - WORLD_EPS) continue;
    if (w.q[1] <= lo) continue;
    return true;
  }
  return false;
}

export function groundY(w, x, z, yTop, r) {
  const rr = r > 0 ? r : 0;
  return worldGround(w, worldNear(w, x - rr, z - rr, x + rr, z + rr), x, z, yTop, rr);
}

export function bodyFits(w, x, y, z, r, h) {
  return !worldBlocked(w, worldNear(w, x - r, z - r, x + r, z + r), x, y, z, r, h);
}

// ---------------------------------------------------------------------------------------------
// Rays

// Where the ray enters solid i, or -1. Sets world.rface to the face it came in through.
// Every solid here is convex, so the ray is inside it between the latest entry and the earliest
// exit over all its faces.
function world_hitSolid(w, i, ox, oy, oz, dx, dy, dz, tMax) {
  const sd = w.sd;
  const o = i * 8;
  const kind = w.sk[i];
  const rx = ox - sd[o];
  const rz = oz - sd[o + 1];
  const y0 = sd[o + 4];
  let t0 = 0;
  let t1 = tMax;
  let face = WORLD_F_IN;
  let tn;
  let tf;

  if (kind === SOLID_CYL) {
    const rad = sd[o + 2];
    const a = dx * dx + dz * dz;
    const cc = rx * rx + rz * rz - rad * rad;
    if (a < 1e-16) {
      if (cc >= 0) return -1;
    } else {
      const b = rx * dx + rz * dz;
      const disc = b * b - a * cc;
      if (disc <= 0) return -1;
      const sq = Math.sqrt(disc);
      tn = (-b - sq) / a;
      tf = (-b + sq) / a;
      if (tn >= t0) {
        t0 = tn;
        face = WORLD_F_SIDE;
      }
      if (tf < t1) t1 = tf;
      if (t0 >= t1) return -1;
    }
  } else {
    const c = sd[o + 6];
    const s = sd[o + 7];
    const lx = rx * c - rz * s;
    const lz = rx * s + rz * c;
    const ldx = dx * c - dz * s;
    const ldz = dx * s + dz * c;
    const hx = sd[o + 2];
    const hz = sd[o + 3];
    if (ldx > WORLD_PAR) {
      tn = (-hx - lx) / ldx;
      tf = (hx - lx) / ldx;
      if (tn >= t0) {
        t0 = tn;
        face = WORLD_F_XN;
      }
      if (tf < t1) t1 = tf;
    } else if (ldx < -WORLD_PAR) {
      tn = (hx - lx) / ldx;
      tf = (-hx - lx) / ldx;
      if (tn >= t0) {
        t0 = tn;
        face = WORLD_F_XP;
      }
      if (tf < t1) t1 = tf;
    } else if (lx <= -hx || lx >= hx) {
      return -1;
    }
    if (t0 >= t1) return -1;
    if (ldz > WORLD_PAR) {
      tn = (-hz - lz) / ldz;
      tf = (hz - lz) / ldz;
      if (tn >= t0) {
        t0 = tn;
        face = WORLD_F_ZN;
      }
      if (tf < t1) t1 = tf;
    } else if (ldz < -WORLD_PAR) {
      tn = (hz - lz) / ldz;
      tf = (-hz - lz) / ldz;
      if (tn >= t0) {
        t0 = tn;
        face = WORLD_F_ZP;
      }
      if (tf < t1) t1 = tf;
    } else if (lz <= -hz || lz >= hz) {
      return -1;
    }
    if (t0 >= t1) return -1;

    if (kind === SOLID_RAMP) {
      // Under the sloped top: y - y0 <= k * u, with u the distance from the low edge.
      const dir = w.sdir[i];
      const k = w.slope[i];
      const u = dir === 0 ? lx + hx : dir === 1 ? lz + hz : dir === 2 ? hx - lx : hz - lz;
      const du = dir === 0 ? ldx : dir === 1 ? ldz : dir === 2 ? -ldx : -ldz;
      const g0 = oy - y0 - k * u;
      const gd = dy - k * du;
      if (gd > WORLD_PAR) {
        tf = -g0 / gd;
        if (tf < t1) t1 = tf;
      } else if (gd < -WORLD_PAR) {
        tn = -g0 / gd;
        if (tn >= t0) {
          t0 = tn;
          face = WORLD_F_SLOPE;
        }
      } else if (g0 >= 0) {
        return -1;
      }
      if (dy > WORLD_PAR) {
        tn = (y0 - oy) / dy;
        if (tn >= t0) {
          t0 = tn;
          face = WORLD_F_YN;
        }
      } else if (dy < -WORLD_PAR) {
        tf = (y0 - oy) / dy;
        if (tf < t1) t1 = tf;
      } else if (oy <= y0) {
        return -1;
      }
      if (t1 - t0 < WORLD_GRAZE) return -1;
      w.rface = face;
      w.rout = t1;
      return t0;
    }
  }

  const y1 = sd[o + 5];
  if (dy > WORLD_PAR) {
    tn = (y0 - oy) / dy;
    tf = (y1 - oy) / dy;
    if (tn >= t0) {
      t0 = tn;
      face = WORLD_F_YN;
    }
    if (tf < t1) t1 = tf;
  } else if (dy < -WORLD_PAR) {
    tn = (y1 - oy) / dy;
    tf = (y0 - oy) / dy;
    if (tn >= t0) {
      t0 = tn;
      face = WORLD_F_YP;
    }
    if (tf < t1) t1 = tf;
  } else if (oy <= y0 || oy >= y1) {
    return -1;
  }
  if (t1 - t0 < WORLD_GRAZE) return -1;
  w.rface = face;
  w.rout = t1;
  return t0;
}

// The nearest thing along the ray: -2 nothing, -1 the ground plane, else a solid's index.
// Sets world.rt (distance) and world.rface. any: stop at the first thing found, whichever it is.
function world_cast(w, ox, oy, oz, dx, dy, dz, maxT, mask, any) {
  if (!(maxT > 0)) return -2;
  let best = maxT;
  let bi = -2;
  let bface = WORLD_F_YP;
  let bout = maxT;
  const fy = w.floorY;
  if (oy < fy) {
    w.rt = 0;
    w.rface = WORLD_F_YP;
    return -1;
  }
  if (dy < 0) {
    const tg = (fy - oy) / dy;
    if (tg < best) {
      best = tg;
      bi = -1;
      if (any) {
        w.rt = tg;
        w.rface = WORLD_F_YP;
        return -1;
      }
    }
  }

  // The part of the ray that lies over the grid.
  let ta = 0;
  let tb = best;
  const gx0 = w.gx0;
  const gz0 = w.gz0;
  if (dx > WORLD_PAR || dx < -WORLD_PAR) {
    let u0 = (gx0 - ox) / dx;
    let u1 = (w.gx1 - ox) / dx;
    if (u0 > u1) {
      const u = u0; u0 = u1; u1 = u;
    }
    if (u0 > ta) ta = u0;
    if (u1 < tb) tb = u1;
  } else if (ox < gx0 || ox > w.gx1) {
    tb = -1;
  }
  if (dz > WORLD_PAR || dz < -WORLD_PAR) {
    let u0 = (gz0 - oz) / dz;
    let u1 = (w.gz1 - oz) / dz;
    if (u0 > u1) {
      const u = u0; u0 = u1; u1 = u;
    }
    if (u0 > ta) ta = u0;
    if (u1 < tb) tb = u1;
  } else if (oz < gz0 || oz > w.gz1) {
    tb = -1;
  }

  if (ta <= tb) {
    const cs = w.cs;
    const nx = w.nx;
    const nz = w.nz;
    const cst = w.cst;
    const items = w.items;
    const sf = w.sf;
    const stamp = w.stamp;
    const mark = world_stamp(w);
    let ix = world_cellOf(ox + dx * ta, gx0, w.invCs, nx);
    let iz = world_cellOf(oz + dz * ta, gz0, w.invCs, nz);
    let stepX = 0;
    let stepZ = 0;
    let nextX = Infinity;     // the ray's distance at the next cell border, each way
    let nextZ = Infinity;
    let perX = 0;
    let perZ = 0;
    if (dx > WORLD_PAR) {
      stepX = 1;
      nextX = (gx0 + (ix + 1) * cs - ox) / dx;
      perX = cs / dx;
    } else if (dx < -WORLD_PAR) {
      stepX = -1;
      nextX = (gx0 + ix * cs - ox) / dx;
      perX = -cs / dx;
    }
    if (dz > WORLD_PAR) {
      stepZ = 1;
      nextZ = (gz0 + (iz + 1) * cs - oz) / dz;
      perZ = cs / dz;
    } else if (dz < -WORLD_PAR) {
      stepZ = -1;
      nextZ = (gz0 + iz * cs - oz) / dz;
      perZ = -cs / dz;
    }
    for (let guard = nx + nz + 4; guard > 0; guard--) {
      const cell = iz * nx + ix;
      for (let k = cst[cell], ke = cst[cell + 1]; k < ke; k++) {
        const i = items[k];
        if (stamp[i] === mark) continue;
        stamp[i] = mark;
        if (!(sf[i] & mask)) continue;
        const t = world_hitSolid(w, i, ox, oy, oz, dx, dy, dz, best);
        if (t >= 0 && t < best) {
          best = t;
          bi = i;
          bface = w.rface;
          bout = w.rout;
          if (any) {
            w.rt = best;
            return bi;
          }
        }
      }
      // A solid of a later cell cannot be hit before this cell's far border.
      const out = nextX < nextZ ? nextX : nextZ;
      if (best <= out || out > tb) break;
      if (nextX < nextZ) {
        ix += stepX;
        if (ix < 0 || ix >= nx) break;
        nextX += perX;
      } else {
        iz += stepZ;
        if (iz < 0 || iz >= nz) break;
        nextZ += perZ;
      }
    }
  }
  w.rt = best;
  w.rface = bface;
  w.rout = bout;
  return bi;
}

export function rayWorld(w, ox, oy, oz, dx, dy, dz, maxT, hit, mask) {
  const i = world_cast(w, ox, oy, oz, dx, dy, dz, maxT, mask === undefined ? RAY_BULLET : mask, 0);
  if (i === -2) return false;
  if (!hit) return true;
  world_fill(w, i, w.rt, ox, oy, oz, dx, dy, dz, hit);
  return true;
}

// A bullet's way: what stops a bullet (RAY_BULLET), but a solid with a pen cost (thin bodywork, sim/mapkit.js
// MK_SHAPES) that the round's power left exceeds is gone through, in at one side and out at the other, and
// costs it that much. pen: the weapon's pen (sim/weapons.js). Returns true when something stopped the round
// before maxT, and fills hit (optional) as rayWorld does about that; always hit.left (the share of the power
// left where the round ended, 1 when it went through nothing) and hit.np (how many solids it went through), and
// when hit.pass is an array, the ways through them: hit.pass[k*3 ..] = distance in, distance out, solid index.
export function rayBullet(w, ox, oy, oz, dx, dy, dz, maxT, pen, hit) {
  const full = pen > 0 ? pen : 0;
  let power = full;
  let from = 0;
  let np = 0;
  const pass = hit ? hit.pass : null;
  let stopped = false;
  for (let guard = 0; guard < WORLD_PASS_MAX && from < maxT; guard++) {
    const sx = ox + dx * from;
    const sy = oy + dy * from;
    const sz = oz + dz * from;
    const i = world_cast(w, sx, sy, sz, dx, dy, dz, maxT - from, RAY_BULLET, 0);
    if (i === -2) break;
    const cost = i >= 0 ? w.sp[i] : 0;
    if (cost > 0 && power > cost && guard < WORLD_PASS_MAX - 1) {
      const out = Math.min(w.rout, maxT - from);
      if (pass && np * 3 + 2 < pass.length) {
        pass[np * 3] = from + w.rt;
        pass[np * 3 + 1] = from + out;
        pass[np * 3 + 2] = i;
      }
      np++;
      power -= cost;
      from += out + WORLD_STEP_OUT;
      continue;
    }
    if (hit) {
      world_fill(w, i, w.rt, sx, sy, sz, dx, dy, dz, hit);
      hit.t += from;
    }
    stopped = true;
    break;
  }
  if (hit) {
    hit.left = full > 0 ? power / full : 1;
    hit.np = np;
  }
  return stopped;
}

// The share of a round's power left at distance t along a way rayBullet traced (hit.pass, hit.np of it).
export function bulletLeftAt(w, hit, pen, t) {
  if (!(pen > 0) || !hit.np) return 1;
  let power = pen;
  const pass = hit.pass;
  for (let k = 0; k < hit.np && pass && k * 3 + 2 < pass.length; k++) {
    if (pass[k * 3] < t) power -= w.sp[pass[k * 3 + 2]];
  }
  return power > 0 ? power / pen : 0;
}

function world_fill(w, i, t, ox, oy, oz, dx, dy, dz, hit) {
  hit.t = t;
  hit.i = i;
  if (i < 0) {
    hit.nx = 0;
    hit.ny = 1;
    hit.nz = 0;
    hit.surf = w.groundSurf;
    return true;
  }
  hit.surf = w.ss[i];
  const o = i * 8;
  const sd = w.sd;
  const c = sd[o + 6];
  const s = sd[o + 7];
  const face = w.rface;
  let nx = 0;
  let ny = 0;
  let nz = 0;
  if (face === WORLD_F_IN) {
    nx = -dx;
    ny = -dy;
    nz = -dz;
  } else if (face === WORLD_F_YP) {
    ny = 1;
  } else if (face === WORLD_F_YN) {
    ny = -1;
  } else if (face === WORLD_F_SIDE) {
    nx = (ox + dx * t - sd[o]) / sd[o + 2];
    nz = (oz + dz * t - sd[o + 1]) / sd[o + 2];
  } else {
    // a normal in the solid's own frame, turned into the world
    let lx = 0;
    let lz = 0;
    if (face === WORLD_F_XN) lx = -1;
    else if (face === WORLD_F_XP) lx = 1;
    else if (face === WORLD_F_ZN) lz = -1;
    else if (face === WORLD_F_ZP) lz = 1;
    else {
      const k = w.slope[i];
      const inv = 1 / Math.sqrt(1 + k * k);
      const dir = w.sdir[i];
      ny = inv;
      if (dir === 0) lx = -k * inv;
      else if (dir === 1) lz = -k * inv;
      else if (dir === 2) lx = k * inv;
      else lz = k * inv;
    }
    nx = lx * c + lz * s;
    nz = lz * c - lx * s;
  }
  hit.nx = nx;
  hit.ny = ny;
  hit.nz = nz;
  return true;
}

export function losClear(w, ax, ay, az, bx, by, bz, mask) {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
  // Stop a hair short: a target point that lies on a surface is seen, not hidden by it.
  if (!(len > WORLD_EPS)) return true;
  const inv = 1 / len;
  return world_cast(w, ax, ay, az, dx * inv, dy * inv, dz * inv, len - WORLD_EPS, mask === undefined ? RAY_BULLET : mask, 1) === -2;
}
