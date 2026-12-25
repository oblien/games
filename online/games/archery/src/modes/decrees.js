// Royal decrees: for some seconds the king changes a rule for everybody. Used by Hat Heist, the twists of Rival Road use the same numbers.
// State is plain JSON inside w.m: { at: [times], order: [ids], cur: { k, from, until, on }, crown: { x, y, z, at } }
import { HAT_INDEX } from '../data/hats.js';
import { DECREES } from '../data/modes.js';
import { addMover, addZone } from '../sim/abilities.js';
import { clampInside, pushOut } from '../sim/collide.js';
import { emit, r2 } from '../sim/combat.js';
import { grab, makeHat } from '../sim/hats.js';
import { baseMods } from '../sim/world.js';
import { ignoreMovers, rememberTargets, struck, watchMovers } from './targets.js';

export const GOLD = HAT_INDEX.golden;
/** Seconds between the horn and the moment the rule changes. */
export const HORN = 1.5;
const POOL = ['heads', 'moon', 'boom', 'ice', 'chickens', 'crown'];

/** @param {number[]} times seconds from now at which a decree begins */
export const planDecrees = (w, times = []) => ({ at: times.map((t) => Math.round(w.time + t * 1000)), order: w.rng.shuffle(POOL), cur: null, crown: null });
/** What the HUD shows while a decree is announced or running. */
export const decreeStatus = (d) => (d?.cur ? { dec: { k: d.cur.k, from: d.cur.from, until: d.cur.until } } : {});

/** Rules of a decree on or off. Also used for the twists of Rival Road, which last a whole round. */
export function setDecree(w, k, on) {
  const def = DECREES[k], base = baseMods();
  for (const key in def.mods) w.mods[key] = on ? def.mods[key] : base[key];
  if (def.blast) w.mods.boomBlast = on ? { ...def.blast } : null;
}

/** Once per step. gap: how far apart the teams are. From crownGap on the next decree is always the crown. */
export function stepDecrees(w, d, gap = 0, crownGap = 6) {
  const now = w.time;
  if (!d.cur && d.at.length && now >= d.at[0] - HORN * 1000) {
    const k = gap >= crownGap && d.order.includes('crown') ? 'crown' : d.order[0], from = Math.max(now, d.at.shift());
    if (k) {
      d.order = d.order.filter((x) => x !== k);
      d.cur = { k, from: Math.round(from), until: Math.round(from + (DECREES[k].time || DECREES[k].warn) * 1000), on: 1 };
      emit(w, 'decree', { k, on: 1 });
    }
  }
  const c = d.cur;
  if (c?.on === 1 && now >= c.from) {
    c.on = 2;
    setDecree(w, c.k, true);
    if (c.k === 'crown') dropCrown(w, d, DECREES.crown.warn);
    if (c.k === 'chickens') {
      watchMovers(w);
      for (let i = 0; i < DECREES.chickens.count; i++) addChicken(w, i);
    }
    emit(w, 'decree', { k: c.k, on: 2 });
  } else if (c?.on === 2 && now >= c.until) endDecree(w, d);
  stepCrown(w, d);
  stepChickens(w);
}
export function endDecree(w, d) {
  if (!d.cur) return;
  setDecree(w, d.cur.k, false);
  if (d.cur.k === 'chickens') {
    w.movers = w.movers.filter((m) => m.k !== 'chicken');
    ignoreMovers(w);
  }
  if (d.cur.on === 2) emit(w, 'decree', { k: d.cur.k, on: 0 });
  d.cur = null;
}
/** After loading a checkpoint: the rules of a running decree and a crown that was lying around. */
export function resumeDecrees(w, d, gold) {
  if (d?.cur?.on === 2) setDecree(w, d.cur.k, true);
  if (gold) lay(w, ...gold);
}
/** Where the crown lies right now, for the checkpoint. Loose hats are not part of it, but this one must never get lost. */
export function goldOnFloor(w) {
  const h = w.loose.find((x) => x.k === GOLD);
  return h ? [h.x, h.y, h.z] : null;
}

// ---- Golden Crown ----------------------------------------------------------------------------------------------------

/** The middle of the map, on top of the keep if there is one, otherwise the nearest free floor north or south of the centre. */
export function crownSpot(w) {
  const { hill, centre } = w.map;
  if (hill) return { x: hill.x, y: hill.y, z: hill.z };
  const side = w.rng.sign();
  for (let k = 0; k < 20; k++) {
    const p = { x: centre.x, y: 0, z: centre.z + side * k * 0.5 };
    if (!pushOut(w.map, w.cut, p, 0.7)) return p;
  }
  return { x: centre.x, y: 0, z: centre.z };
}
export function dropCrown(w, d, seconds) {
  const p = crownSpot(w);
  addZone(w, 'light', p.x, p.y, p.z, 1.6, seconds, null);
  d.crown = { x: p.x, y: p.y, z: p.z, at: Math.round(w.time + seconds * 1000) };
}
const lay = (w, x, y, z) => w.loose.push({ ...makeHat(w, GOLD, 15), x, y, z, from: 15, land: w.time, until: Infinity, wait: 0 });
export function stepCrown(w, d) {
  for (const h of w.loose) if (h.k === GOLD) h.until = Infinity; // it waits until somebody dares
  const c = d.crown;
  if (!c) return;
  const left = (c.at - w.time) / 1000;
  let m = w.movers.find((x) => x.k === 'crown');
  if (left <= 0) {
    w.movers = w.movers.filter((x) => x.k !== 'crown');
    lay(w, c.x, c.y, c.z);
    d.crown = null;
  } else if (left < 1.4) {
    m ??= addMover(w, 'crown', null, c.x, 0, c.z);
    m.y = c.y + 20 * (left / 1.4);
    m.yaw = (left * 4) % 6.28;
  }
}

// ---- Chicken Rain ----------------------------------------------------------------------------------------------------

/** A chicken with a tiny hat falls from the sky and runs about. Touch it or shoot it: one hat for you. */
function addChicken(w, i) {
  const b = w.map.bounds, p = { x: w.rng.range(b.x0 + 6, b.x1 - 6), y: 0, z: w.rng.range(b.z0 + 5, b.z1 - 5) };
  for (let k = 0; k < 3; k++) if (!pushOut(w.map, w.cut, p, 0.6)) break;
  clampInside(w.map, w.cut, p, 1);
  addMover(w, 'chicken', null, p.x, 12 + i, p.z, { yaw: w.rng.range(0, 6.28), n: w.rng.int(0, 21), turn: 0 });
}
function stepChickens(w) {
  let any = false;
  for (const m of w.movers) {
    if (m.k !== 'chicken') continue;
    any = true;
    if (m.y > 0) {
      m.y = Math.max(0, m.y - 0.25); // they flap
      continue;
    }
    // Runs straight, turns now and then, and always away from the nearest archer.
    if (w.time >= m.turn) {
      m.turn = w.time + w.rng.range(300, 900);
      let near = 6, from = null;
      for (const a of w.archers) if (a.alive && !a.out && Math.hypot(a.x - m.x, a.z - m.z) < near) (near = Math.hypot(a.x - m.x, a.z - m.z)), (from = a);
      m.yaw = (from ? Math.atan2(m.z - from.z, m.x - from.x) : m.yaw) + w.rng.range(-0.9, 0.9);
    }
    const p = { x: m.x + Math.cos(m.yaw) * (DECREES.chickens.speed / 30), y: 0, z: m.z + Math.sin(m.yaw) * (DECREES.chickens.speed / 30) };
    if (pushOut(w.map, w.cut, p, 0.35) || clampInside(w.map, w.cut, p, 0.6)) m.yaw += 2.2;
    m.x = p.x;
    m.z = p.z;
    const by = w.archers.find((a) => a.alive && !a.out && a.y < 1 && a.hats.length < w.rules.maxHats && Math.hypot(a.x - m.x, a.z - m.z) < 1);
    if (by) caught(w, m, by);
  }
  if (!any) return;
  rememberTargets(w);
  struck(w, (m, by) => by?.alive && by.hats.length < w.rules.maxHats && caught(w, m, by));
  w.movers = w.movers.filter((m) => !m.gone);
}
function caught(w, m, by) {
  m.gone = true;
  grab(w, by, makeHat(w, m.n, 15));
  emit(w, 'blast', { x: r2(m.x), y: 0.5, z: r2(m.z), r: 1, k: 'feathers', i: by.slot });
}
