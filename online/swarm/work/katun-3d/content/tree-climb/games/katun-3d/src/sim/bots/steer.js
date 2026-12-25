// CONTENT. Legs and hands of a cousin: walking around things, through gates, over the planks when the brook is up, and pressing USE on
// exactly what was meant. Only the stick (b.input) and g.press() are touched here, like a person would.
import { WHO } from '../ground.js';
import { aimUse } from '../aim.js';

const WORKING = new Set(['work', 'milk', 'chop', 'mine', 'hammer', 'saw', 'tug', 'shear']);
/** Hands are busy with something that takes time */
export const busy = (b) => !!b.work || WORKING.has(b.mode);

export function still(b, hold = 0) {
  b.input = { x: 0, z: 0, hold };
}
/** Stick straight towards a point */
export function push(b, x, z, pace = 1, hold = 0) {
  const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || 1;
  b.input = { x: (dx / d) * pace, z: (dz / d) * pace, hold };
}
/** Turn on the spot. @returns {boolean} looks there already (inside about 14 degrees) */
export function face(b, x, z, cos = 0.97) {
  const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || 1;
  const ok = (dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw)) / d > cos;
  b.input = ok ? { x: 0, z: 0, hold: 0 } : { x: (dx / d) * 0.13, z: (dz / d) * 0.13, hold: 0 };
  return ok;
}
/** Press a verb, with the short pause a thumb needs. Thoughts are shown before deeds: nothing happens before mind.actAt. */
export function tap(g, b, verb, gap = 260) {
  const mind = b.mind;
  if (g.now < mind.actAt || g.now < (mind.taps[verb] ?? 0)) return false;
  mind.taps[verb] = g.now + gap;
  g.press(b, verb, { at: Math.round(g.now) });
  return true;
}
/**
 * Use what stands at (x, z), if USE would really do one of `what`.
 * @param {string[]} what names from aim.js @param {(aim:any)=>boolean} [test]
 * @returns {boolean} true while the hands are on it
 */
export function use(g, b, x, z, what, test) {
  if (busy(b)) {
    still(b, 1);
    return true;
  }
  const aim = aimUse(g.scene, b);
  if (aim && what.includes(aim.what) && (!test || test(aim))) {
    still(b, aim.ms > 0 && g.now >= b.mind.actAt ? 1 : 0);
    tap(g, b, 'use');
    return true;
  }
  face(b, x, z);
  return false;
}

/** Middle of the brook at x, NaN without a brook */
function brookZ(map, x) {
  const pts = map.brook?.pts;
  if (!pts) return NaN;
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i];
    return az + ((bz - az) * (x - ax)) / (bx - ax);
  }
  return pts.at(-1)[1];
}
const out = { x: 0, z: 0, d: 0 };
/** Where to walk instead while the water is up. @returns {{x:number,z:number}|null} null: the way is dry */
function aroundWater(g, b, x, z) {
  const { map } = g.ground, el = g.el;
  if (!(el.flood > 0.02 || el.brown > 0.35) || el.ice) return null;
  if (map.brook) {
    const here = b.z < brookZ(map, b.x), there = z < brookZ(map, x), p = map.planks[0];
    if (here !== there || Math.abs(z - brookZ(map, x)) < 2.4) {
      const side = here ? -1 : 1;
      if (here === there) return { x, z: brookZ(map, x) + side * 3 };
      if (Math.abs(b.x - p.x) < 1 && Math.abs(b.z - p.z) < 3.4) return { x: p.x, z: p.z - side * 3.6 };
      return { x: p.x, z: p.z + side * 3.1 };
    }
    return null;
  }
  if (map.lake) {
    const { lake } = map, grow = lake.grow + 0.8, dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || 1;
    const nx = b.x + (dx / d) * 1.6, nz = b.z + (dz / d) * 1.6;
    if (g.ground.lakeAt(nx, nz, grow) > 1 && g.ground.lakeAt(b.x, b.z, grow) > 1) return null;
    // Along the shore, on the side that leads to the goal
    const ox = (b.x - lake.x) / (lake.rx + grow) ** 2, oz = (b.z - lake.z) / (lake.rz + grow) ** 2, n = Math.hypot(ox, oz) || 1, turn = Math.sign(ox * dz - oz * dx) || 1;
    return { x: b.x + (ox / n) * 1.2 + (-oz / n) * turn * 2.2, z: b.z + (oz / n) * 1.2 + (ox / n) * turn * 2.2 };
  }
  return null;
}
/** The closed gate this walk has to pass right here, or -1 */
function gateAhead(g, b, x, z) {
  for (let p = 0; p < 3; p++) {
    if (g.moving.gates[p]) continue;
    const { gate } = g.ground.map.homes[p];
    if (Math.abs(b.x - gate.x) > 2.2 || Math.abs(b.z - gate.z) > 2.2) continue;
    if ((g.ground.foldAt(b.x, b.z, 0) === p) !== (g.ground.foldAt(x, z, 0) === p)) return p;
  }
  return -1;
}
/** Far goals are rounded to a grid, so the flow fields of ground.way() are shared and stay in the cache */
function coarse(g, x, z) {
  const cx = Math.round(x / 3) * 3, cz = Math.round(z / 3) * 3;
  if (g.ground.free(cx, cz, 0.44, WHO.body, g.moving) && !g.ground.onCliff(cx, cz) && !(g.ground.lift(cx, cz) > 0.5 !== g.ground.lift(x, z) > 0.5)) {
    out.x = cx;
    out.z = cz;
  } else {
    out.x = x;
    out.z = z;
  }
  return out;
}
/**
 * Walk to (x, z) around everything, through gates.
 * @param {{near?:number, pace?:number, hold?:number}} [o] near: close enough, stop there
 * @returns {number} straight metres left
 */
export function go(g, b, x, z, { near = 0.45, pace = 1, hold = 0 } = {}) {
  const mind = b.mind, d = Math.hypot(x - b.x, z - b.z);
  if (d <= near) {
    still(b, hold);
    return d;
  }
  const p = gateAhead(g, b, x, z);
  if (p >= 0 && !b.n) {
    const { gate } = g.ground.map.homes[p];
    if (busy(b)) still(b, 1);
    else {
      const aim = aimUse(g.scene, b);
      if (aim?.what === 'gate' && aim.p === p) {
        still(b, aim.ms > 0 ? 1 : 0);
        tap(g, b, 'use', 400);
      } else push(b, gate.x, gate.z, 0.35);
    }
    return d;
  }
  if (g.now >= mind.wayAt || Math.hypot(mind.gx - x, mind.gz - z) > 4) {
    mind.wayAt = g.now + 200;
    const dry = aroundWater(g, b, x, z);
    mind.gx = x;
    mind.gz = z;
    const to = dry ?? (d > 13 ? coarse(g, x, z) : { x, z });
    g.ground.way(b.x, b.z, to.x, to.z, WHO.body, g.moving, mind.way);
    if (mind.way.d === Infinity) {
      mind.way.x = x;
      mind.way.z = z;
    }
  }
  const wd = Math.hypot(mind.way.x - b.x, mind.way.z - b.z);
  if (wd < 0.35 && d > 1) mind.wayAt = 0;
  push(b, wd < 0.35 ? x : mind.way.x, wd < 0.35 ? z : mind.way.z, pace * mind.speed, hold);
  mind.wants = true;
  return d;
}
