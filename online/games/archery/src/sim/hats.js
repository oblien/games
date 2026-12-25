// Hats: on heads, flying, on the floor. The one rule that must never break: made = worn + loose + on stands + lost.
import { CFG } from '../config.js';
import { HATS, HAT_INDEX, hatValue } from '../data/hats.js';
import { clampInside, pushOut } from './collide.js';
import { charge, emit, heal, r2 } from './combat.js';

/** A new hat enters the world. kind: id or index. o: archer slot it belongs to, 15 for nobody. */
export function makeHat(w, kind, o) {
  w.made++;
  return { id: w.nextHat++, k: typeof kind === 'number' ? kind : (HAT_INDEX[kind] ?? 0), o };
}
/** Hats leave the world for good. */
export function loseHats(w, hats) {
  w.lost += hats.length;
}
export const towerHeight = (count) => count * CFG.HAT.SIZE;
export const teamOfHat = (w, hat) => w.archers[hat.o]?.team ?? null;
/** Stolen hats an archer carries, by value. His own hat does not count. */
export const loot = (w, a) => hatValue(a.hats.filter((h) => h.o !== a.slot && (a.team === null || teamOfHat(w, h) !== a.team)));

/**
 * Take n hats from the top, or everything from index `from` up. Nobody holds them now: the caller keeps them (a falcon) or lays them down with scatter().
 * @returns {import('../types.js').HatOnHead[]} bottom to top
 */
export function takeHats(w, a, { n = 1, from = null, why = 'head', by = null } = {}) {
  const cut = from === null ? Math.max(0, a.hats.length - n) : Math.max(0, from);
  const off = a.hats.splice(cut);
  if (!off.length) return off;
  a.c.lost += off.filter((h) => h.o !== a.slot).length;
  const home = a.team === null ? null : w.stands.find((s) => s.team === a.team);
  if (off.length >= CFG.STAND.CLOSE_HATS && home && Math.hypot(a.x - home.x, a.z - home.z) < CFG.STAND.CLOSE) a.c.lostNearHome = Math.max(a.c.lostNearHome, off.length);
  emit(w, 'pop', { i: a.slot, by: by?.slot ?? -1, n: off.length, left: a.hats.length, why });
  if (by && by !== a) by.c.popped += off.length;
  return off;
}
/** The same, and they fly off and land around the archer or in a pile at `to`. */
export function popHats(w, a, { to = null, ...how } = {}) {
  const off = takeHats(w, a, how);
  if (off.length) scatter(w, a, off, to);
  return off;
}

/** Lay hats on the floor around a point (default: the archer). They can be picked up after LAND_T. a may be null when they fall from the sky. */
export function scatter(w, a, hats, to = null) {
  const H = CFG.HAT, turn = w.rng() * 6.283;
  hats.forEach((h, i) => {
    const angle = turn + i * 2.4, far = to ? 0.35 * Math.sqrt(i) : H.LAND_MIN + w.rng() * (H.LAND_MAX - H.LAND_MIN);
    const p = { x: (to ?? a).x + Math.cos(angle) * far, y: 0, z: (to ?? a).z + Math.sin(angle) * far };
    for (let k = 0; k < 3; k++) if (!pushOut(w.map, w.cut, p, 0.35) && !clampInside(w.map, w.cut, p, 0.5)) break;
    w.loose.push({ id: h.id, k: h.k, o: h.o, x: r2(p.x), y: 0, z: r2(p.z), from: a?.slot ?? 15, land: w.time + H.LAND_T * 1000, until: w.time + H.LIFE * 1000, wait: w.time + H.LOSER_WAIT * 1000 });
  });
}
/** Move a hat that lies on the floor, never into a wall or over an edge. */
export function shiftHat(w, h, x, z) {
  const p = { x, y: 0, z };
  for (let k = 0; k < 3; k++) if (!pushOut(w.map, w.cut, p, 0.35) && !clampInside(w.map, w.cut, p, 0.5)) break;
  h.x = r2(p.x);
  h.z = r2(p.z);
}

/** Once per step: expiry and picking up. */
export function stepLoose(w) {
  const H = CFG.HAT;
  for (let i = w.loose.length - 1; i >= 0; i--) {
    const h = w.loose[i];
    if (w.time >= h.until) {
      w.loose.splice(i, 1);
      loseHats(w, [h]);
      continue;
    }
    if (w.time < h.land) continue;
    let best = null, near = H.REACH ** 2;
    for (const a of w.archers) {
      if (!a.alive || a.out || Math.abs(a.y - h.y) > 1.3 || (a.slot === h.from && w.time < h.wait)) continue;
      const d = (a.x - h.x) ** 2 + (a.z - h.z) ** 2;
      if (d < near && (a.hats.length < w.rules.maxHats || saves(w, a, h))) (near = d), (best = a);
    }
    if (!best) continue;
    w.loose.splice(i, 1);
    grab(w, best, { id: h.id, k: h.k, o: h.o });
  }
}
const saves = (w, a, h) => w.rules.save && h.o !== a.slot && teamOfHat(w, h) === a.team && a.team !== null;

/** An archer gets a hat: his own goes to the bottom, a mate's hat is saved, everything else lands on top. */
export function grab(w, a, hat) {
  if (saves(w, a, hat)) {
    loseHats(w, [hat]);
    a.c.saved++;
    heal(w, a, CFG.HAT.SAVE_HEAL);
    charge(w, a, CFG.ULT.SAVE);
    emit(w, 'grab', { i: a.slot, k: hat.k, o: hat.o, id: hat.id, save: 1 });
    return;
  }
  if (hat.o === a.slot) a.hats.unshift(hat);
  else a.hats.push(hat);
  a.c.tallest = Math.max(a.c.tallest, a.hats.length);
  emit(w, 'grab', { i: a.slot, k: hat.k, o: hat.o, id: hat.id, n: a.hats.length });
  w.mode.onGrab?.(w, a, hat);
}

/** For tests and the debug overlay: must always be 0. */
export function hatError(w) {
  const worn = w.archers.reduce((n, a) => n + a.hats.length, 0), stands = w.stands.reduce((n, s) => n + s.hats.length, 0);
  const carried = w.movers.reduce((n, m) => n + (m.hats?.length ?? 0), 0);
  return w.made - w.lost - worn - stands - carried - w.loose.length;
}
export const hatId = (k) => HATS[k]?.id ?? 'feather';
