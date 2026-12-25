// The solid world: walls, floors, furniture. Collision, rays, support and "does this prop fit here".
// Pure and deterministic. Rules, client prediction, bots, camera and the light bake all use this one file.
import { DEG, rotate } from './math.js';
import { KINDS } from './tables.js';
import { sceneOf } from './vignettes.js';

/** A body walks up edges this high without jumping */
export const STEP = 0.2;
export const ROOM = { h: 2.9, t: 0.16, door: 1.9, sill: 0.85, window: 0.8, ceiling: 0.2 };
/** Mover ids start here in every table that also holds innocents */
export const MOVER = 1000;

/**
 * Wall boxes of a room, with holes for its openings. The kit draws exactly these, so walls and collision always agree.
 * @returns {{side:string, role:'wall'|'sill'|'lintel'|'ceiling', x:number, y:number, z:number, w:number, h:number, d:number, opening?:any}[]}
 */
export function roomPieces(room) {
  const { x, z, w, d, y } = room, h = room.h ?? ROOM.h, t = room.t ?? ROOM.t, out = [];
  for (const side of ['n', 's', 'e', 'w']) {
    const along = side === 'n' || side === 's', half = along ? w / 2 + t : d / 2, sign = side === 'n' || side === 'w' ? -1 : 1;
    const put = (a, b, y0, y1, role, opening) => {
      if (b - a < 0.02 || y1 - y0 < 0.02) return;
      const mid = (a + b) / 2, off = sign * ((along ? d : w) / 2 + t / 2);
      out.push({ side, role, x: along ? x + mid : x + off, z: along ? z + off : z + mid, y: y + y0, w: along ? b - a : t, d: along ? t : b - a, h: y1 - y0, opening });
    };
    let at = -half;
    for (const o of room.openings.filter((v) => v.side === side).sort((a, b) => a.at - b.at)) {
      const a = o.at - o.w / 2, b = o.at + o.w / 2, bottom = o.kind === 'window' ? (o.y ?? ROOM.sill) : 0;
      const top = bottom + (o.h ?? (o.kind === 'window' ? ROOM.window : ROOM.door));
      put(at, a, 0, h, 'wall');
      put(a, b, 0, bottom, 'sill', o);
      put(a, b, top, h, 'lintel', o);
      at = b;
    }
    put(at, half, 0, h, 'wall');
  }
  out.push({ side: 'top', role: 'ceiling', x, z, y: y + h, w: w + 2 * t, d: d + 2 * t, h: ROOM.ceiling });
  return out;
}
/** Middle and size of every doorway, for bots and for "no locking in doorways" */
export function doorways(layout) {
  const out = [];
  layout.rooms.forEach((room, index) => {
    const t = room.t ?? ROOM.t;
    for (const o of room.openings) {
      if (o.kind === 'window') continue;
      const along = o.side === 'n' || o.side === 's', off = (o.side === 'n' || o.side === 'w' ? -1 : 1) * ((along ? room.d : room.w) / 2 + t / 2);
      out.push({ room: index, side: o.side, x: along ? room.x + o.at : room.x + off, z: along ? room.z + off : room.z + o.at, w: along ? o.w : t, d: along ? t : o.w, y: room.y });
    }
  });
  return out;
}
/** World position of a vignette's fixtures */
export function placeFixtures(place, layout) {
  return (sceneOf(layout, place.v)?.fixtures ?? []).map((f) => {
    const [dx, dz] = rotate(f.x, f.z, place.yaw * DEG);
    return { skin: f.skin, x: place.x + dx, z: place.z + dz, y: (place.y ?? 0) + f.y, w: f.w, h: f.h, d: f.d, yaw: place.yaw, tag: 'fixture' };
  });
}

/** Overlap of two footprints on the ground in metres, 0 when apart. Items: { x, z, w, d, c, s, round } */
function overlap(a, b) {
  if (a.round && b.round) return Math.max(0, (a.w + b.w) / 2 - Math.hypot(a.x - b.x, a.z - b.z));
  if (a.round || b.round) {
    const [circle, box] = a.round ? [a, b] : [b, a];
    const hit = pushOut(box, circle.x, circle.z, circle.w / 2);
    return hit ? hit[2] : 0;
  }
  let least = Infinity;
  for (const [p, q] of [[a, b], [b, a]])
    for (const [ax, az] of [[p.c, -p.s], [p.s, p.c]]) {
      const reach = (i) => (Math.abs((i.c * ax - i.s * az) * i.w) + Math.abs((i.s * ax + i.c * az) * i.d)) / 2;
      const depth = reach(p) + reach(q) - Math.abs((q.x - p.x) * ax + (q.z - p.z) * az);
      if (depth <= 0) return 0;
      least = Math.min(least, depth);
    }
  return least;
}
/** How to move a circle out of an item: [nx, nz, depth] or null */
function pushOut(item, x, z, r) {
  const dx = x - item.x, dz = z - item.z;
  if (item.round) {
    const d = Math.hypot(dx, dz), depth = item.w / 2 + r - d;
    if (depth <= 0) return null;
    return d > 1e-6 ? [dx / d, dz / d, depth] : [1, 0, depth];
  }
  const { c, s } = item, lx = dx * c - dz * s, lz = dx * s + dz * c, hw = item.w / 2, hd = item.d / 2;
  const px = lx < -hw ? -hw : lx > hw ? hw : lx, pz = lz < -hd ? -hd : lz > hd ? hd : lz;
  let nx = lx - px, nz = lz - pz, depth;
  if (nx || nz) {
    const d = Math.hypot(nx, nz);
    if (d >= r) return null;
    depth = r - d;
    nx /= d;
    nz /= d;
  } else {
    const ex = hw - Math.abs(lx), ez = hd - Math.abs(lz);
    if (ex < ez) [nx, nz, depth] = [lx < 0 ? -1 : 1, 0, ex + r];
    else [nx, nz, depth] = [0, lz < 0 ? -1 : 1, ez + r];
  }
  return [nx * c + nz * s, nz * c - nx * s, depth];
}
const item = (id, x, y, z, w, h, d, yaw, round, tag, ref) => ({ id, x, y, z, w, h, d, yaw, c: Math.cos(yaw), s: Math.sin(yaw), round, tag, ref, mark: 0 });
/** Upright round body as an item, for shots at cats */
export const upright = (id, x, y, z, r, h, tag = 'cat') => item(id, x, y, z, r * 2, h, r * 2, 0, true, tag, null);
/** Distance along a ray (direction of length 1) to one item grown by `grow`. Infinity = missed, 0 = the ray starts inside */
export const rayHit = (i, ox, oy, oz, dx, dy, dz, grow = 0) => rayItem(i, ox, oy, oz, dx, dy, dz, grow);
/** Footprint of a kind at a pose */
export const footprint = (kind, x, y, z, yaw, id = -1) => {
  const k = KINDS[kind];
  return item(id, x, y, z, k.w, k.h, k.d, yaw, k.round, 'prop', k);
};

/** Items in 1 m cells */
class Cells {
  constructor([x0, z0, x1, z1]) {
    this.x0 = Math.floor(x0) - 5;
    this.z0 = Math.floor(z0) - 5;
    this.nx = Math.ceil(x1) + 5 - this.x0;
    this.nz = Math.ceil(z1) + 5 - this.z0;
    this.cells = Array.from({ length: this.nx * this.nz }, () => []);
    this.mark = 0;
  }
  span(i) {
    const rx = (i.round ? i.w / 2 : (Math.abs(i.c * i.w) + Math.abs(i.s * i.d)) / 2) + 0.2, rz = (i.round ? i.w / 2 : (Math.abs(i.s * i.w) + Math.abs(i.c * i.d)) / 2) + 0.2;
    const lim = (v, n) => (v < 0 ? 0 : v >= n ? n - 1 : v);
    return [lim(Math.floor(i.x - rx - this.x0), this.nx), lim(Math.floor(i.z - rz - this.z0), this.nz), lim(Math.floor(i.x + rx - this.x0), this.nx), lim(Math.floor(i.z + rz - this.z0), this.nz)];
  }
  add(i) {
    const [a, b, c, d] = (i.cells = this.span(i));
    for (let z = b; z <= d; z++) for (let x = a; x <= c; x++) this.cells[z * this.nx + x].push(i);
  }
  remove(i) {
    const [a, b, c, d] = i.cells;
    for (let z = b; z <= d; z++)
      for (let x = a; x <= c; x++) {
        const list = this.cells[z * this.nx + x], at = list.indexOf(i);
        if (at >= 0) list.splice(at, 1);
      }
  }
  /** fn(item) for everything near a circle. Return true from fn to stop. */
  near(x, z, r, fn) {
    const mark = ++this.mark, x1 = Math.min(this.nx - 1, Math.floor(x + r - this.x0)), z1 = Math.min(this.nz - 1, Math.floor(z + r - this.z0));
    for (let cz = Math.max(0, Math.floor(z - r - this.z0)); cz <= z1; cz++)
      for (let cx = Math.max(0, Math.floor(x - r - this.x0)); cx <= x1; cx++)
        for (const i of this.cells[cz * this.nx + cx]) {
          if (i.mark === mark) continue;
          i.mark = mark;
          if (fn(i)) return true;
        }
    return false;
  }
  /** fn(item) for everything a ray passes, nearest cells first. fn returns the best distance so far. */
  along(ox, oz, dx, dz, max, fn) {
    const mark = ++this.mark;
    let cx = Math.floor(ox - this.x0), cz = Math.floor(oz - this.z0), best = max, t = 0;
    const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ix = Math.abs(1 / (dx || 1e-12)), iz = Math.abs(1 / (dz || 1e-12));
    let tx = (dx > 0 ? cx + 1 + this.x0 - ox : ox - cx - this.x0) * ix, tz = (dz > 0 ? cz + 1 + this.z0 - oz : oz - cz - this.z0) * iz;
    for (let guard = 0; guard < 200 && t <= best; guard++) {
      if (cx >= 0 && cz >= 0 && cx < this.nx && cz < this.nz)
        for (const i of this.cells[cz * this.nx + cx]) {
          if (i.mark === mark) continue;
          i.mark = mark;
          best = fn(i, best);
        }
      if (tx < tz) {
        t = tx;
        tx += ix;
        cx += sx;
      } else {
        t = tz;
        tz += iz;
        cz += sz;
      }
    }
    return best;
  }
}

/** Ray against one item, grown by radius. Returns distance and sets HIT to the normal, or Infinity. */
const HIT = [0, 0, 0];
function rayItem(i, ox, oy, oz, dx, dy, dz, grow) {
  const y0 = i.y - grow, y1 = i.y + i.h + grow, x = ox - i.x, z = oz - i.z;
  let near = 0, far = Infinity, nx = 0, ny = 0, nz = 0;
  if (Math.abs(dy) < 1e-9) {
    if (oy < y0 || oy > y1) return Infinity;
  } else {
    let a = (y0 - oy) / dy, b = (y1 - oy) / dy, n = -1;
    if (a > b) [a, b, n] = [b, a, 1];
    if (a > near) [near, ny] = [a, n];
    far = b;
  }
  if (i.round) {
    const r = i.w / 2 + grow, A = dx * dx + dz * dz, B = x * dx + z * dz, C = x * x + z * z - r * r;
    if (A < 1e-9) {
      if (C > 0) return Infinity;
    } else {
      const q = B * B - A * C;
      if (q < 0) return Infinity;
      const root = Math.sqrt(q), a = (-B - root) / A, b = (-B + root) / A;
      if (a > near) {
        near = a;
        nx = (x + dx * a) / r;
        nz = (z + dz * a) / r;
        ny = 0;
      }
      far = Math.min(far, b);
    }
  } else {
    const { c, s } = i, lx = x * c - z * s, lz = x * s + z * c, vx = dx * c - dz * s, vz = dx * s + dz * c;
    for (const [p, v, half, ax] of [[lx, vx, i.w / 2 + grow, 1], [lz, vz, i.d / 2 + grow, 0]]) {
      if (Math.abs(v) < 1e-9) {
        if (Math.abs(p) > half) return Infinity;
        continue;
      }
      let a = (-half - p) / v, b = (half - p) / v, n = -1;
      if (a > b) [a, b, n] = [b, a, 1];
      if (a > near) {
        near = a;
        ny = 0;
        nx = ax ? n * c : n * s;
        nz = ax ? -n * s : n * c;
      }
      far = Math.min(far, b);
    }
  }
  if (near > far || far < 0) return Infinity;
  HIT[0] = nx;
  HIT[1] = ny;
  HIT[2] = nz;
  return near;
}

/**
 * @typedef {ReturnType<typeof createSpace>} Space
 * @param {import('./types.js').Layout} layout
 * @param {boolean[]} [open] zones that are open this round. Shutters of closed zones are solid
 */
export function createSpace(layout, open = layout.zones.map(() => true)) {
  const still = new Cells(layout.bounds), loose = new Cells(layout.bounds);
  /** @type {Map<number, any>} */
  const props = new Map();
  const solids = [];
  const floors = layout.floors.map((f) => ({ ...f, slope: f.y1 === undefined ? 0 : (f.y1 - f.y) / (f.axis === 'z' ? f.rect[3] - f.rect[1] : f.rect[2] - f.rect[0]) }));
  const floorY = (f, x, z) => (f.slope ? f.y + f.slope * (f.axis === 'z' ? z - f.rect[1] : x - f.rect[0]) : f.y);
  const inside = (r, x, z) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3];

  /** Highest floor at or below y */
  function floor(x, z, y = 99) {
    let best = null, top = -Infinity;
    for (const f of floors) {
      if (!inside(f.rect, x, z)) continue;
      const h = floorY(f, x, z);
      if (h <= y + 1e-6 && h > top) [best, top] = [f, h];
    }
    return best && { y: top, surface: best.surface, slope: best.slope, axis: best.axis };
  }
  const addSolid = (s) => {
    const i = item(solids.length, s.x, s.y, s.z, s.w, s.h, s.d, (s.yaw ?? 0) * DEG, false, s.tag ?? 'solid', s);
    solids.push(i);
    still.add(i);
  };
  layout.solids.forEach(addSolid);
  for (const room of layout.rooms) for (const p of roomPieces(room)) addSolid({ ...p, tag: p.role === 'ceiling' ? 'roof' : 'wall' });
  for (const place of layout.places) for (const f of placeFixtures({ ...place, y: place.y ?? floor(place.x, place.z)?.y ?? 0 }, layout)) addSolid(f);
  for (const s of layout.shutters ?? []) if (s.zones.some((z) => !open[z])) addSolid({ ...s, tag: 'shutter' });
  const doors = doorways(layout);
  const skipped = (skip, id) => (skip === undefined ? false : typeof skip === 'number' ? skip === id : skip.has(id));

  /**
   * What carries a body of radius r with its feet at y: the highest floor or top not above y + reach.
   * @returns {{y:number, id:number, tag:string, slope:number, surface:string, item:any}|null} id = prop id or -1
   */
  function support(x, z, y, r = 0.05, { reach = STEP, skip } = {}) {
    const f = floor(x, z, y + reach);
    let best = f && { y: f.y, id: -1, tag: 'floor', slope: f.slope, surface: f.surface, item: null };
    const test = (i) => {
      const top = i.y + i.h;
      if (top > y + reach + 1e-6 || (best && top <= best.y) || i.tag === 'rail' || i.tag === 'wall' || i.tag === 'shutter') return;
      if (i.tag === 'prop' && skipped(skip, i.id)) return;
      if (pushOut(i, x, z, r)) best = { y: top, id: i.tag === 'prop' ? i.id : -1, tag: i.tag, slope: 0, surface: i.tag === 'prop' ? i.ref.sound : 'solid', item: i };
    };
    still.near(x, z, r, test);
    loose.near(x, z, r, test);
    return best;
  }

  /**
   * Move an upright cylinder sideways and slide along whatever is in the way. Low edges are ignored, support() lifts the body.
   * @param {{x:number,y:number,z:number}} body changed in place @returns {boolean} true when something was touched
   */
  function slide(body, dx, dz, { r = 0.2, h = 0.46, skip, step = STEP, solidProps = true } = {}) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (r * 0.8)));
    let touched = false;
    const solve = (i) => {
      if (i.y >= body.y + h - 0.01 || i.y + i.h <= body.y + step || (i.tag === 'prop' && skipped(skip, i.id))) return;
      const out = pushOut(i, body.x, body.z, r);
      if (!out) return;
      body.x += out[0] * out[2];
      body.z += out[1] * out[2];
      touched = true;
    };
    for (let n = 0; n < steps; n++) {
      body.x += dx / steps;
      body.z += dz / steps;
      for (let again = 0; again < 3; again++) {
        still.near(body.x, body.z, r, solve);
        if (solidProps) loose.near(body.x, body.z, r, solve);
      }
    }
    return touched;
  }

  /** Lowest bottom above the head, Infinity when free */
  function ceiling(x, z, y, r = 0.2, skip) {
    let low = Infinity;
    const test = (i) => {
      if (i.y >= y - 0.02 && i.y < low && !(i.tag === 'prop' && skipped(skip, i.id)) && pushOut(i, x, z, r * 0.9)) low = i.y;
    };
    still.near(x, z, r, test);
    loose.near(x, z, r, test);
    return low;
  }

  /** Does an upright cylinder touch anything? */
  function blocked(x, y, z, r = 0.2, h = 0.46, { skip, propsToo = true } = {}) {
    const test = (i) => i.y < y + h - 0.01 && i.y + i.h > y + 0.02 && !(i.tag === 'prop' && skipped(skip, i.id)) && !!pushOut(i, x, z, r);
    return still.near(x, z, r, test) || (propsToo && loose.near(x, z, r, test));
  }

  /**
   * First thing on a ray. Direction must have length 1.
   * @param {{props?:boolean, floors?:boolean, rails?:boolean, radius?:number, skip?:number|Set<number>, only?:(item:any)=>boolean}} [options]
   * @returns {{t:number, kind:'none'|'floor'|'solid'|'prop', id:number, item:any, n:[number,number,number], x:number, y:number, z:number}}
   */
  function ray(ox, oy, oz, dx, dy, dz, max = 60, { props: withProps = true, floors: withFloors = true, rails = false, radius = 0, skip } = {}) {
    const hit = { t: max, kind: 'none', id: -1, item: null, n: [0, 0, 0], x: 0, y: 0, z: 0 };
    const take = (t, kind, id, i, nx, ny, nz) => {
      hit.t = t;
      hit.kind = kind;
      hit.id = id;
      hit.item = i;
      hit.n = [nx, ny, nz];
    };
    if (withFloors)
      for (const f of floors) {
        const along = f.slope * (f.axis === 'z' ? dz : dx), fall = dy - along;
        if (Math.abs(fall) < 1e-9) continue;
        const t = (floorY(f, ox, oz) - oy) / fall;
        if (t > 1e-6 && t < hit.t && inside(f.rect, ox + dx * t, oz + dz * t)) take(t, 'floor', -1, f, 0, fall < 0 ? 1 : -1, 0);
      }
    const test = (kind) => (i, best) => {
      if ((i.tag === 'rail' && !rails) || (kind === 'prop' && skipped(skip, i.id))) return best;
      const t = rayItem(i, ox, oy, oz, dx, dy, dz, radius);
      if (t >= best) return best;
      take(t, kind, i.id, i, HIT[0], HIT[1], HIT[2]);
      return t;
    };
    still.along(ox, oz, dx, dz, hit.t, test('solid'));
    if (withProps) loose.along(ox, oz, dx, dz, hit.t, test('prop'));
    hit.x = ox + dx * hit.t;
    hit.y = oy + dy * hit.t;
    hit.z = oz + dz * hit.t;
    return hit;
  }
  /** Nothing fixed between two points. Furniture counts only with { props: true }. */
  function sees(ax, ay, az, bx, by, bz, options) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, d = Math.hypot(dx, dy, dz);
    return d < 1e-3 || ray(ax, ay, az, dx / d, dy / d, dz / d, d, { props: false, ...options }).t >= d - 0.02;
  }

  /**
   * May this prop stand exactly here?
   * @returns {{ok:boolean, why:''|'door'|'air'|'slope'|'solid'|'prop'|'edge', id:number}} why it does not fit
   */
  function fits(kind, x, y, z, yaw, { skip, hook = false, gap = 0.02 } = {}) {
    const no = (why, id = -1) => ({ ok: false, why, id });
    const me = footprint(kind, x, y, z, yaw), k = KINDS[kind];
    if (!hook)
      for (const d of doors) {
        if (Math.abs(y - d.y) > 1.5) continue;
        if (overlap(me, item(0, d.x, 0, d.z, d.w > d.d ? d.w - 0.1 : 0.5, 1, d.w > d.d ? 0.5 : d.d - 0.1, 0, false)) > 0.02) return no('door');
      }
    if (!hook) {
      let held = 0;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const f = k.round && a && b ? 0.5 : 0.7, [px, pz] = rotate((a * f * k.w) / 2, (b * f * k.d) / 2, yaw), s = support(x + px, z + pz, y, 0.001, { reach: 0.04, skip });
          if (s && s.slope && Math.abs(s.slope) > 0.14) return no('slope');
          if (s && s.y > y - 0.04 && s.tag !== 'roof') held++;
        }
      if (!held) return no('air');
      if (held < 7) return no('edge');
    }
    let bad = null;
    const test = (i) => {
      if (i.y >= y + k.h - gap || i.y + i.h <= y + gap || (i.tag === 'prop' && skipped(skip, i.id))) return false;
      if (overlap(me, i) <= gap) return false;
      bad = i;
      return true;
    };
    const reach = Math.hypot(k.w, k.d) / 2;
    if (still.near(x, z, reach, test) || loose.near(x, z, reach, test)) return no(bad.tag === 'prop' ? 'prop' : 'solid', bad.tag === 'prop' ? bad.id : -1);
    return { ok: true, why: '', id: -1 };
  }
  /** Nearest pose within `reach` where the prop fits, or null. Used when a hider locks a little too close to a wall. */
  function settle(kind, x, y, z, yaw, { skip, reach = 0.35 } = {}) {
    for (let ring = 0; ring <= 5; ring++)
      for (let i = 0; i < (ring ? 12 : 1); i++) {
        const a = (i / 12) * Math.PI * 2, d = (ring / 5) * reach, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
        const s = support(px, pz, y + 0.05, 0.05, { skip });
        if (s && Math.abs(s.y - y) < 0.3 && fits(kind, px, s.y, pz, yaw, { skip }).ok) return { x: px, y: s.y, z: pz, yaw };
      }
    return null;
  }

  return {
    layout, open, solids, floors, doors, props,
    floor, support, slide, ceiling, blocked, ray, sees, fits, settle,
    zoneAt: (x, z) => layout.zones.findIndex((v) => inside(v.rect, x, z)),
    roomAt: (x, z, y) => layout.rooms.findIndex((v) => Math.abs(x - v.x) <= v.w / 2 && Math.abs(z - v.z) <= v.d / 2 && (y === undefined || (y > v.y - 0.3 && y < v.y + (v.h ?? ROOM.h)))),
    /** Add or move a prop. id: innocent id, or MOVER + mover id */
    put(id, kind, x, y, z, yaw) {
      const old = props.get(id);
      if (old) loose.remove(old);
      const i = footprint(kind, x, y, z, yaw, id);
      props.set(id, i);
      loose.add(i);
      return i;
    },
    take(id) {
      const old = props.get(id);
      if (!old) return;
      loose.remove(old);
      props.delete(id);
    },
    /** fn(item) for loose props around a point */
    around: (x, z, r, fn) => void loose.near(x, z, r, (i) => (Math.hypot(i.x - x, i.z - z) <= r + Math.max(i.w, i.d) / 2 ? void fn(i) : undefined)),
  };
}
