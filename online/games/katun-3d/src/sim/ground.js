// The land as numbers: height, surface, solids, cells and ways. Pure, no three.js, no DOM.
// The simulation, the bots, the prediction of the own villager and the scenery all use the same instance type,
// so nobody ever walks through something that is drawn or stops at something that is not.
import { BOUNDS, CELLS, GATE, MAPS, PLATEAU } from '../data/maps.js';
import { createRng } from '../../../../shared/rng.js';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => ((t = clamp01(t)), t * t * (3 - 2 * t));
const lerp = (a, b, t) => a + (b - a) * t;

/** Who asks. A solid stops the kinds in its mask. Wolves jump fences, flying things pass everything below 1.2 m. */
export const WHO = Object.freeze({ body: 1, sheep: 2, foe: 4, item: 8, air: 16 });
const ALL = 15, HIGH = 31, FENCE = WHO.body | WHO.sheep | WHO.item;

/**
 * @typedef {{x:number,z:number,r:number,mask:number,tag:string,id?:number}} Circle
 * @typedef {{x:number,z:number,hx:number,hz:number,cos:number,sin:number,mask:number,tag:string,home?:number}} Box
 * @typedef {{ax:number,az:number,bx:number,bz:number,r:number,mask:number,tag:string,home?:number}} Wall
 * @typedef {{gates:boolean[],holes:{x:number,z:number,until:number}[],extra:Circle[],time:number,cut?:number[],broken?:number[],calm?:{x:number,z:number,r:number}[]}} Moving things that open and close:
 *   gates[home] true = open. extra: finished buildings and the caravan, see movingSolids(). cut, broken: trees and rocks that are gone. calm: no gusts here
 */

function segment(ax, az, bx, bz, x, z, out) {
  const dx = bx - ax, dz = bz - az, n = dx * dx + dz * dz;
  const t = n ? ((x - ax) * dx + (z - az) * dz) / n : 0, c = clamp01(t);
  out.t = t;
  out.x = ax + dx * c;
  out.z = az + dz * c;
  out.d = Math.hypot(x - out.x, z - out.z);
  /** signed distance from the endless line, for ramps */
  out.side = ((x - ax) * dz - (z - az) * dx) / Math.sqrt(n || 1);
  return out;
}

/** Places on an ellipse that keep their distance. Same seed, same forest on every device. */
function scatter(area, gap, rng) {
  const out = [];
  for (let tries = 0; out.length < area.n && tries < 900; tries++) {
    const a = rng() * Math.PI * 2, q = Math.sqrt(rng()), x = area.x + Math.cos(a) * q * area.rx, z = area.z + Math.sin(a) * q * area.rz;
    if (out.every((p) => Math.hypot(p.x - x, p.z - z) > gap * (tries > 600 ? 0.8 : 1))) out.push({ x, z, s: rng.range(0.85, 1.2), yaw: rng() * 6.28 });
  }
  return out;
}

/** @param {string} mapId */
export function createGround(mapId) {
  const map = MAPS[mapId] ?? MAPS.kuci;
  const seg = {};
  const ramps = [...map.trails.map((t) => ({ ...t, kind: 'trail' })), { ...map.gully, kind: 'gully' }];
  const brook = map.brook?.pts ?? null;

  /** Distance to the middle of the brook, Infinity without one. flow: unit direction of the water. */
  function brookAt(x, z, out = {}) {
    out.d = Infinity;
    out.fx = 1;
    out.fz = 0;
    if (!brook) return out;
    for (let i = 1; i < brook.length; i++) {
      const [ax, az] = brook[i - 1], [bx, bz] = brook[i];
      segment(ax, az, bx, bz, x, z, seg);
      if (seg.d < out.d) {
        const n = Math.hypot(bx - ax, bz - az);
        out.d = seg.d;
        out.fx = (bx - ax) / n;
        out.fz = (bz - az) / n;
      }
    }
    return out;
  }
  /** 0 in the middle of the lake, 1 at its normal shore, above outside. grow in metres. */
  const lakeAt = (x, z, grow = 0) => (map.lake ? Math.hypot((x - map.lake.x) / (map.lake.rx + grow), (z - map.lake.z) / (map.lake.rz + grow)) : Infinity);

  /** 0 in the valley, 1 on the pasture, in between on the cliff */
  const lift = (x, z) => smooth((-12.3 - z) / 6.2) * smooth((22.8 - Math.abs(x)) / 4.6);
  const tmp = {}, water = {};

  /** Height of the ground, defined everywhere (the far hills too). */
  function height(x, z) {
    let h = PLATEAU * lift(x, z);
    for (const r of ramps) {
      segment(r.ax, r.az, r.bx, r.bz, x, z, tmp);
      const side = Math.abs(tmp.side);
      if (side > r.half + 1.4 || tmp.t < -0.3 || tmp.t > 1.3) continue;
      const t = clamp01(tmp.t), w = (1 - smooth((side - r.half + 0.4) / 1.6)) * smooth((tmp.t + 0.3) / 0.25) * smooth((1.3 - tmp.t) / 0.25);
      h = lerp(h, PLATEAU * lerp(t, smooth(t), 0.5), w);
    }
    // Rolling meadows, flat where people build and fight.
    const flat = smooth((Math.hypot(x - map.floor.x, z - map.floor.z) - 6) / 8);
    h += flat * (0.16 * Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17 - 0.4) + 0.07 * Math.sin(x * 0.43 - z * 0.31));
    if (brook && z > 3 && z < 17) h -= 0.5 * (1 - smooth((brookAt(x, z, water).d - 0.45) / 1.1));
    if (map.lake) h -= 0.9 * (1 - smooth((lakeAt(x, z) - 0.72) / 0.42));
    // Scenery beyond the fence of the world.
    const n = smooth((-33 - z) / 34), w = smooth((-35 - x) / 30), e = smooth((x - 45) / 30), s = smooth((z - 32) / 40);
    if (n || w || e || s) h += n * 13 + w * 9 + e * 11 - s * 2.5 + (n + w + e) * (1.6 * Math.sin(x * 0.13 + 2) * Math.cos(z * 0.11) + 0.8 * Math.sin(x * 0.31 + z * 0.27));
    const river = Math.abs(x - map.river.x - 1.2 * Math.sin(z * 0.16));
    if (river < 7) h -= 1.5 * (1 - smooth((river - map.river.half + 0.6) / 3));
    return h;
  }
  /** Height of the water surface for these elements */
  const waterLevel = (el) => (map.lake ? lerp(-0.16, 0.08, el?.flood ?? 0) : lerp(-0.26, 0.1, el?.flood ?? 0));
  /** Where feet stand: the ground, a plank or ice. `up` in snapshots is measured from here. */
  function walk(x, z, el) {
    if (onPlank(x, z)) return 0.14;
    const h = height(x, z);
    return el?.ice && h < waterLevel(el) ? waterLevel(el) : h;
  }
  /** Downhill direction, length = steepness (0.3 is about 17 degrees). */
  function slope(x, z, out = {}) {
    const e = 0.35;
    out.x = (height(x - e, z) - height(x + e, z)) / (2 * e);
    out.z = (height(x, z - e) - height(x, z + e)) / (2 * e);
    return out;
  }
  /** On a trail or in the gully: the ramp, otherwise null */
  function rampAt(x, z) {
    for (const r of ramps) {
      segment(r.ax, r.az, r.bx, r.bz, x, z, tmp);
      if (Math.abs(tmp.side) < r.half && tmp.t > -0.02 && tmp.t < 1.02) return r;
    }
    return null;
  }
  /** Too steep to walk: people slide down, animals never enter. */
  function onCliff(x, z) {
    const p = lift(x, z);
    return p > 0.07 && p < 0.93 && !rampAt(x, z);
  }
  /** Half width of the brook for these elements (data/seasons.js) */
  const brookHalf = (el) => (map.brook ? lerp(map.brook.half, map.brook.flood, el?.flood ?? 0) : 0);
  function onPlank(x, z) {
    return map.planks.some((p) => Math.abs(x - p.x) < p.hx && Math.abs(z - p.z) < p.hz);
  }
  /** Water that carries things away: only while it floods, never on planks, never frozen. */
  function inFlood(x, z, el) {
    if (!el || el.flood < 0.25 || el.ice || onPlank(x, z)) return false;
    return brook ? brookAt(x, z, water).d < brookHalf(el) : lakeAt(x, z, map.lake.grow * el.flood) < 1;
  }
  /** @returns {'grass'|'snow'|'stone'|'dirt'|'plank'|'water'|'ice'|'cliff'|'gully'} for grip, footsteps and splashes */
  function surface(x, z, el) {
    if (onPlank(x, z)) return 'plank';
    if (brook ? brookAt(x, z, water).d < brookHalf(el) : lakeAt(x, z, map.lake ? map.lake.grow * (el?.flood ?? 0) : 0) < 1) return el?.ice ? 'ice' : 'water';
    if (Math.hypot(x - map.floor.x, z - map.floor.z) < map.floor.r) return 'stone';
    const r = rampAt(x, z);
    if (r) return r.kind === 'gully' ? 'gully' : 'dirt';
    if (onCliff(x, z)) return 'cliff';
    return el?.snow > 0.5 ? 'snow' : 'grass';
  }

  // ---- solids ------------------------------------------------------------------------------------------------
  const rng = createRng('katun-' + map.id);
  const trees = map.forests.flatMap((f, i) => scatter(f, 1.9, rng.fork('forest' + i))).map((t, id) => ({ id, ...t }));
  const rocks = map.rocks.flatMap((f, i) => scatter(f, 1.9, rng.fork('rocks' + i))).map((t, id) => ({ id, ...t }));
  /** @type {(Circle|Box|Wall)[]} */
  const solids = [];
  const circle = (x, z, r, tag, mask = ALL, id, home) => solids.push({ kind: 0, x, z, r, tag, mask, id, home });
  const box = (x, z, hx, hz, tag, mask = HIGH, home) => solids.push({ kind: 1, x, z, hx, hz, tag, mask, home });
  const wall = (ax, az, bx, bz, tag, home, mask = FENCE) => solids.push({ kind: 2, ax, az, bx, bz, r: 0.12, tag, mask, home });
  for (const t of trees) circle(t.x, t.z, 0.34 * t.s, 'tree', ALL, t.id);
  for (const r of rocks) circle(r.x, r.z, 0.7 * r.s, 'rock', ALL, r.id);
  if (map.well) circle(map.well.x, map.well.z, map.well.r, 'well');
  map.homes.forEach((home, h) => {
    box(home.house.x, home.house.z, home.house.hx, home.house.hz, 'house', HIGH, h);
    circle(home.stack.x, home.stack.z, 0.95, 'stack', ALL, h, h);
    circle(home.fire.x, home.fire.z, 0.55, 'fire', ALL & ~WHO.item, h, h);
    box(home.hut.x, home.hut.z, 1.5, 1.2, 'hut', HIGH, h);
    circle(home.vat.x, home.vat.z, 0.6, 'vat', ALL, h, h);
    circle(home.rack.x, home.rack.z, 0.5, 'rack', ALL & ~WHO.item, h, h);
    const f = home.fold, g = home.gate, x0 = f.x - f.hx, x1 = f.x + f.hx, z0 = f.z - f.hz, z1 = f.z + f.hz;
    const side = (ax, az, bx, bz, nx, nz) => {
      if (g.nx !== nx || g.nz !== nz) return wall(ax, az, bx, bz, 'fence', h);
      const ux = Math.sign(bx - ax) * GATE, uz = Math.sign(bz - az) * GATE;
      wall(ax, az, g.x - ux, g.z - uz, 'fence', h);
      wall(g.x + ux, g.z + uz, bx, bz, 'fence', h);
      wall(g.x - ux, g.z - uz, g.x + ux, g.z + uz, 'gate', h);
    };
    side(x0, z0, x1, z0, 0, -1);
    side(x0, z1, x1, z1, 0, 1);
    side(x0, z0, x0, z1, -1, 0);
    side(x1, z0, x1, z1, 1, 0);
  });
  const SIZE = 4, grid = new Map();
  const slot = (x, z) => Math.floor(x / SIZE) * 4096 + Math.floor(z / SIZE);
  for (const s of solids) {
    const pad = 0.9;
    const x0 = (s.kind === 0 ? s.x - s.r : s.kind === 1 ? s.x - s.hx : Math.min(s.ax, s.bx) - s.r) - pad, x1 = (s.kind === 0 ? s.x + s.r : s.kind === 1 ? s.x + s.hx : Math.max(s.ax, s.bx) + s.r) + pad;
    const z0 = (s.kind === 0 ? s.z - s.r : s.kind === 1 ? s.z - s.hz : Math.min(s.az, s.bz) - s.r) - pad, z1 = (s.kind === 0 ? s.z + s.r : s.kind === 1 ? s.z + s.hz : Math.max(s.az, s.bz) + s.r) + pad;
    for (let i = Math.floor(x0 / SIZE); i <= Math.floor(x1 / SIZE); i++)
      for (let j = Math.floor(z0 / SIZE); j <= Math.floor(z1 / SIZE); j++) {
        const key = i * 4096 + j;
        if (!grid.has(key)) grid.set(key, []);
        grid.get(key).push(s);
      }
  }
  const none = [];
  /** Is this solid there for this kind right now? */
  function solid(s, who, moving, x, z) {
    if (!(s.mask & who)) return false;
    if (s.tag === 'tree') return !moving?.cut?.includes(s.id);
    if (s.tag === 'rock') return !moving?.broken?.includes(s.id);
    if (s.tag === 'gate') return !moving?.gates?.[s.home];
    if (s.tag === 'fence' && moving?.holes?.length) return !moving.holes.some((h) => h.until > moving.time && Math.hypot(h.x - x, h.z - z) < 0.75);
    return true;
  }
  /**
   * Push p (any object with x and z) out of everything solid and into the world's bounds. Returns the solid it touched last, or null.
   * @param {{x:number,z:number}} p @param {number} r @param {number} who @param {Moving} [moving]
   */
  function push(p, r, who, moving) {
    let hit = null;
    for (let round = 0; round < 2; round++) {
      let again = false;
      const near = grid.get(slot(p.x, p.z)) ?? none, more = moving?.extra ?? none;
      for (let i = 0; i < near.length + more.length; i++) {
        const s = i < near.length ? near[i] : more[i - near.length];
        if (!solid(s, who, moving, p.x, p.z)) continue;
        let qx, qz, reach = r + (s.r ?? 0);
        if (s.kind === 1) {
          const dx = p.x - s.x, dz = p.z - s.z;
          qx = s.x + Math.max(-s.hx, Math.min(s.hx, dx));
          qz = s.z + Math.max(-s.hz, Math.min(s.hz, dz));
          if (qx === p.x && qz === p.z) {
            // inside the box: leave through the nearest side
            const ox = s.hx - Math.abs(dx), oz = s.hz - Math.abs(dz);
            if (ox < oz) p.x = s.x + (Math.sign(dx) || 1) * (s.hx + r);
            else p.z = s.z + (Math.sign(dz) || 1) * (s.hz + r);
            hit = s;
            again = true;
            continue;
          }
        } else if (s.kind === 2) {
          segment(s.ax, s.az, s.bx, s.bz, p.x, p.z, seg);
          qx = seg.x;
          qz = seg.z;
        } else {
          qx = s.x;
          qz = s.z;
        }
        const dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz);
        if (d >= reach) continue;
        const k = d > 1e-5 ? reach / d : 0;
        p.x = k ? qx + dx * k : qx + reach;
        p.z = k ? qz + dz * k : qz;
        hit = s;
        again = true;
      }
      if (!again) break;
    }
    p.x = Math.max(BOUNDS.x0 + r, Math.min(BOUNDS.x1 - r, p.x));
    p.z = Math.max(BOUNDS.z0 + r, Math.min(BOUNDS.z1 - r, p.z));
    return hit;
  }
  /** Would a disc stand free here? */
  const probe = {};
  function free(x, z, r, who, moving) {
    if (x < BOUNDS.x0 + r || x > BOUNDS.x1 - r || z < BOUNDS.z0 + r || z > BOUNDS.z1 - r) return false;
    if (who & (WHO.sheep | WHO.foe) && (onCliff(x, z) || (who & WHO.sheep && rampAt(x, z)?.kind === 'gully'))) return false;
    probe.x = x;
    probe.z = z;
    push(probe, r, who, moving);
    return Math.abs(probe.x - x) + Math.abs(probe.z - z) < 1e-6;
  }

  // ---- places ------------------------------------------------------------------------------------------------
  /** Home whose fold contains the point, -1 for none. inner: metres inside the fence. */
  function foldAt(x, z, inner = 0.2) {
    for (let h = 0; h < 3; h++) {
      const f = map.homes[h].fold;
      if (Math.abs(x - f.x) < f.hx - inner && Math.abs(z - f.z) < f.hz - inner) return h;
    }
    return -1;
  }
  const starts = [];
  map.meadows.reduce((n, m) => (starts.push(n), n + m.cols * m.rows), 0);
  /** Mowing cell under a point, -1 for none */
  function cellAt(x, z) {
    for (let k = 0; k < map.meadows.length; k++) {
      const m = map.meadows[k], c = Math.floor((x - m.x) / m.cell + m.cols / 2), r = Math.floor((z - m.z) / m.cell + m.rows / 2);
      if (c >= 0 && r >= 0 && c < m.cols && r < m.rows) return starts[k] + r * m.cols + c;
    }
    return -1;
  }
  /** Middle of a cell and the index of its meadow */
  function cell(i, out = {}) {
    let k = 0;
    while (k + 1 < starts.length && i >= starts[k + 1]) k++;
    const m = map.meadows[k], n = i - starts[k];
    out.x = m.x + ((n % m.cols) + 0.5 - m.cols / 2) * m.cell;
    out.z = m.z + (Math.floor(n / m.cols) + 0.5 - m.rows / 2) * m.cell;
    out.meadow = k;
    return out;
  }
  const inClover = (x, z) => map.clover.some((c) => Math.hypot(x - c.x, z - c.z) < c.r);
  /** Where villager i of a home stands when a season starts: outside the gate */
  function doorstep(h, i, out = {}) {
    const g = map.homes[h].gate, side = ((i % 3) - 1) * 1.7, row = 1.8 + Math.floor(i / 3) * 1.5;
    out.x = g.x + g.nx * row - g.nz * side;
    out.z = g.z + g.nz * row + g.nx * side;
    out.yaw = Math.atan2(g.nx, g.nz);
    return out;
  }
  /** Places in a ring on the threshing floor, facing the middle. radius as a share of the floor. */
  function ring(i, n, share = 0.72, out = {}) {
    const a = (i / Math.max(1, n)) * Math.PI * 2 + 0.5;
    out.x = map.floor.x + Math.sin(a) * map.floor.r * share;
    out.z = map.floor.z + Math.cos(a) * map.floor.r * share;
    out.yaw = a + Math.PI;
    return out;
  }

  // ---- ways --------------------------------------------------------------------------------------------------
  // One flow field per destination: distances to it from every metre of the map, kept until gates change.
  const COLS = BOUNDS.x1 - BOUNDS.x0, ROWS = BOUNDS.z1 - BOUNDS.z0;
  const fields = new Map(), open = new Map();
  const index = (x, z) => Math.max(0, Math.min(ROWS - 1, Math.floor(z - BOUNDS.z0))) * COLS + Math.max(0, Math.min(COLS - 1, Math.floor(x - BOUNDS.x0)));
  const bases = new Map(), seen = {}, OPEN = [true, true, true];
  const test = (cells, i, who, m) => {
    const x = BOUNDS.x0 + (i % COLS) + 0.5, z = BOUNDS.z0 + Math.floor(i / COLS) + 0.5;
    cells[i] = free(x, z, 0.44, who, m) && !(who === WHO.body && onCliff(x, z)) ? 1 : 0;
  };
  /** Look again at the cells around a point */
  function retest(cells, x, z, r, who, m) {
    for (let cz = Math.floor(z - r - BOUNDS.z0); cz <= Math.floor(z + r - BOUNDS.z0); cz++)
      for (let cx = Math.floor(x - r - BOUNDS.x0); cx <= Math.floor(x + r - BOUNDS.x0); cx++) if (cx >= 0 && cz >= 0 && cx < COLS && cz < ROWS) test(cells, cz * COLS + cx, who, m);
  }
  /** People open gates, so for them a closed gate is only a detour. Sheep need it open. Trees that fell still count as trees: only a detour. */
  function passable(who, moving) {
    const known = seen[who];
    if (known && known.gates === moving?.gates && known.extra === moving?.extra) return known.pass;
    const m = { gates: who === WHO.sheep ? (moving?.gates ?? []) : OPEN, extra: moving?.extra ?? none };
    let key = who + ':';
    if (who === WHO.sheep) for (let h = 0; h < 3; h++) key += m.gates[h] ? 1 : 0;
    for (const e of m.extra) key += ',' + e.tag + (e.id ?? '');
    let cells = open.get(key);
    if (!cells) {
      let base = bases.get(who);
      if (!base) {
        base = new Uint8Array(COLS * ROWS);
        const m0 = { gates: OPEN, extra: none };
        for (let i = 0; i < base.length; i++) test(base, i, who, m0);
        bases.set(who, base);
      }
      cells = base.slice();
      if (who === WHO.sheep) map.homes.forEach((home, h) => m.gates[h] || retest(cells, home.gate.x, home.gate.z, 2.6, who, m));
      for (const e of m.extra) retest(cells, e.x, e.z, e.r + 1.2, who, m);
      if (open.size > 24) open.clear();
      open.set(key, cells);
    }
    const pass = { cells, key, moving: m };
    seen[who] = { gates: moving?.gates, extra: moving?.extra, pass };
    return pass;
  }
  function field(goal, pass) {
    const key = goal + '|' + pass.key;
    let dist = fields.get(key);
    if (dist) return dist;
    dist = new Uint16Array(COLS * ROWS).fill(65535);
    // Buckets of cost 5 (straight) and 7 (diagonal).
    const rings = [[goal]];
    dist[goal] = 0;
    for (let d = 0, idle = 0; idle < 9; d++) {
      const now = rings[d];
      if (!now) {
        idle++;
        continue;
      }
      idle = 0;
      for (const i of now) {
        if (dist[i] !== d) continue;
        const c = i % COLS, r = (i - c) / COLS;
        for (let dz = -1; dz <= 1; dz++)
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dz) continue;
            const x = c + dx, z = r + dz;
            if (x < 0 || z < 0 || x >= COLS || z >= ROWS) continue;
            const j = z * COLS + x;
            if (!pass.cells[j]) continue;
            if (dx && dz && (!pass.cells[r * COLS + x] || !pass.cells[z * COLS + c])) continue;
            const n = d + (dx && dz ? 7 : 5);
            if (n < dist[j]) {
              dist[j] = n;
              (rings[n] ??= []).push(j);
            }
          }
      }
    }
    if (fields.size > 90) fields.delete(fields.keys().next().value);
    fields.set(key, dist);
    return dist;
  }
  /** Can a disc walk straight from a to b? */
  function clear(ax, az, bx, bz, r, who, moving) {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.45);
    for (let i = 1; i < n; i++) {
      const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n);
      if (!free(x, z, r, who, moving) || (who === WHO.body && onCliff(x, z))) return false;
    }
    return true;
  }
  /**
   * Next point to walk to on the way from a to b. Straight when nothing is in between.
   * out.d: metres left along the way, Infinity when there is none.
   */
  function way(ax, az, bx, bz, who, moving, out = {}) {
    const straight = Math.hypot(bx - ax, bz - az), pass = passable(who, moving);
    if (straight < 0.8 || (straight < 14 && clear(ax, az, bx, bz, 0.4, who, pass.moving))) {
      out.x = bx;
      out.z = bz;
      out.d = straight;
      return out;
    }
    const dist = field(index(bx, bz), pass);
    let here = index(ax, az);
    if (dist[here] === 65535) {
      // Standing in a corner: start from the best neighbour.
      let best = 65535;
      const c = here % COLS, r = (here - c) / COLS;
      for (let dz = -2; dz <= 2; dz++)
        for (let dx = -2; dx <= 2; dx++) {
          const x = c + dx, z = r + dz;
          if (x >= 0 && z >= 0 && x < COLS && z < ROWS && dist[z * COLS + x] < best) best = dist[(here = z * COLS + x)];
        }
      if (best === 65535) {
        out.x = bx;
        out.z = bz;
        out.d = Infinity;
        return out;
      }
    }
    out.d = dist[here] / 5;
    let at = here, x = BOUNDS.x0 + (at % COLS) + 0.5, z = BOUNDS.z0 + Math.floor(at / COLS) + 0.5;
    for (let hop = 0; hop < 9; hop++) {
      const c = at % COLS, r = (at - c) / COLS;
      let next = at;
      for (let dz = -1; dz <= 1; dz++)
        for (let dx = -1; dx <= 1; dx++) {
          const cx = c + dx, cz = r + dz;
          if (cx < 0 || cz < 0 || cx >= COLS || cz >= ROWS) continue;
          const j = cz * COLS + cx;
          if (dist[j] >= dist[next]) continue;
          if (dx && dz && (!pass.cells[r * COLS + cx] || !pass.cells[cz * COLS + c])) continue;
          next = j;
        }
      if (next === at) break;
      const nx = BOUNDS.x0 + (next % COLS) + 0.5, nz = BOUNDS.z0 + Math.floor(next / COLS) + 0.5;
      if (hop > 0 && !clear(ax, az, nx, nz, 0.36, who, pass.moving)) break;
      at = next;
      x = nx;
      z = nz;
    }
    out.x = x;
    out.z = z;
    return out;
  }
  /**
   * Cheap way for a herd: direction along the flow field, two cells ahead, no look at the straight line. A few array reads per call.
   * out.x, out.z: unit direction. out.d: metres left, Infinity when there is no way.
   */
  function flow(ax, az, bx, bz, who, moving, out = {}) {
    const pass = passable(who, moving), dist = field(index(bx, bz), pass);
    let at = index(ax, az), best = dist[at];
    out.x = out.z = 0;
    if (best === 65535) {
      const c = at % COLS, r = (at - c) / COLS;
      for (let dz = -2; dz <= 2; dz++)
        for (let dx = -2; dx <= 2; dx++) {
          const x = c + dx, z = r + dz;
          if (x >= 0 && z >= 0 && x < COLS && z < ROWS && dist[z * COLS + x] < best) best = dist[(at = z * COLS + x)];
        }
      if (best === 65535) {
        out.d = Infinity;
        return out;
      }
    }
    out.d = best / 5;
    let tx = bx, tz = bz;
    if (best > 10) for (let hop = 0; hop < 2; hop++) {
      const c = at % COLS, r = (at - c) / COLS;
      let next = at;
      for (let dz = -1; dz <= 1; dz++)
        for (let dx = -1; dx <= 1; dx++) {
          const x = c + dx, z = r + dz;
          if (x < 0 || z < 0 || x >= COLS || z >= ROWS || dist[z * COLS + x] >= dist[next]) continue;
          if (dx && dz && (!pass.cells[r * COLS + x] || !pass.cells[z * COLS + c])) continue;
          next = z * COLS + x;
        }
      at = next;
      tx = BOUNDS.x0 + (at % COLS) + 0.5;
      tz = BOUNDS.z0 + Math.floor(at / COLS) + 0.5;
    }
    const dx = tx - ax, dz = tz - az, n = Math.hypot(dx, dz);
    if (n > 1e-3) {
      out.x = dx / n;
      out.z = dz / n;
    }
    return out;
  }
  /** Dry land next to a point in the flood, on the side it is closer to. @returns {{x:number,z:number}} */
  function shore(x, z, el, out = {}) {
    if (!brook) {
      const dx = x - map.lake.x, dz = z - map.lake.z, k = 1 / Math.max(0.05, lakeAt(x, z, map.lake.grow * (el?.flood ?? 0)));
      out.x = map.lake.x + dx * k + Math.sign(dx || 1) * 0.7;
      out.z = map.lake.z + dz * k + Math.sign(dz || 1) * 0.7;
      return out;
    }
    brookAt(x, z, water);
    const nx = -water.fz, nz = water.fx, e = 0.2, side = brookAt(x + nx * e, z + nz * e, {}).d >= water.d ? 1 : -1, go = brookHalf(el) - water.d + 0.8;
    out.x = x + nx * side * go;
    out.z = z + nz * side * go;
    return out;
  }
  /** Walking distance in metres, Infinity when there is no way. */
  const far = (ax, az, bx, bz, who = WHO.body, moving) => way(ax, az, bx, bz, who, moving, {}).d;

  return {
    map, bounds: BOUNDS, cells: CELLS, trees, rocks, solids, ramps,
    height, walk, waterLevel, slope, lift, surface, rampAt, onCliff, onPlank, inFlood, brookAt, brookHalf, lakeAt,
    push, free, clear, foldAt, cellAt, cell, inClover, doorstep, ring, way, far, flow, shore,
  };
}
/** @typedef {ReturnType<typeof createGround>} Ground */

/** Solids that appear during a match: finished buildings and the caravan. Feed the result into Moving.extra.
 * @param {Ground} ground @param {{built:string[]}[]} homes @param {boolean} caravanHere @param {(id:string)=>number} seasonOf */
export function movingSolids(ground, homes, caravanHere, seasonOf) {
  const out = [];
  homes.forEach((home, h) => {
    for (const id of home.built ?? []) {
      const p = ground.map.homes[h].plots[seasonOf(id) - 1];
      if (p && id !== 'wall' && id !== 'firs' && id !== 'campfire') out.push({ kind: 0, x: p.x, z: p.z, r: 1.5, mask: HIGH, tag: 'building', id: h * 10 + seasonOf(id) });
    }
  });
  if (caravanHere) out.push({ kind: 0, x: ground.map.caravan.x, z: ground.map.caravan.z, r: 1.3, mask: ALL, tag: 'caravan' });
  return out;
}
/** Firs keep the gusts away from a house. Feed the result into Moving.calm.
 * @param {Ground} ground @param {{built:string[]}[]} homes @param {number} r metres */
export function calmPlaces(ground, homes, r) {
  const out = [];
  homes.forEach((home, h) => home.built?.includes('firs') && out.push({ x: ground.map.homes[h].house.x, z: ground.map.homes[h].house.z, r }));
  return out;
}
