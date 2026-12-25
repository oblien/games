// Fair arrows. A shot is flown on the host against the world the shooter saw: other archers are taken from the recent past
// (arrow.lag), smoothly inside every step. The target gets his say too: rolls and walls on his own screen count (see settle).
import { CFG } from '../config.js';
import { HERO, SPECIAL, FAIR_BOW } from '../data/heroes.js';
import { enterCylinder, sight, sweep } from './collide.js';
import { SPECIALS, ULTS, blockArrow, hitBlock, rememberMovers } from './abilities.js';
import { blast, canBeHit, emit, enemies, hurt, ownPose, pushArcher, r2, rolledAt, rolling } from './combat.js';
import { popHats, towerHeight } from './hats.js';
import { drawPart } from './pilot.js';

export const bowOf = (w, a) => (w.rules.sameBow ? FAIR_BOW : HERO[a.hero]);
export const isGolden = (ms, bow) => ms >= bow.draw * 1000 && ms <= (bow.draw + CFG.GOLDEN) * 1000;
export const specialOf = (a) => SPECIAL[a.lent ?? HERO[a.hero].special.id];
const F = CFG.FAIR;

/**
 * A release, as claimed by the shooter: { n, t, v, x, y, z, a, p, d, k }, see ACTIONS.shot in protocol.js.
 * Checked here. Anything impossible is corrected or refused, never trusted.
 */
export function shoot(w, a, s) {
  if (!Number.isInteger(s.n)) s.n = 0;
  if (!a.alive || a.out || a.ball || !Number.isFinite(s.a + s.p + s.d + s.t + s.v)) return refuse(w, a, s);
  const bow = bowOf(w, a), late = w.time - s.t;
  const t = late > F.CLAIM_MAX || late < -40 ? w.time : Math.min(s.t, w.time);
  if (t - a.shotAt < CFG.SHOT_GAP * 1000 - F.GAP_SLACK || (a.st.dizzy ?? 0) > t) return refuse(w, a, s);
  const held = Math.max(0, Math.min(s.d, t - a.shotAt - CFG.SHOT_GAP * 1000 + F.DRAW_SLACK));
  a.shotAt = t;
  a.safeUntil = Math.min(a.safeUntil, w.time);
  a.c.shots++;
  // Start where the shooter says he stood, unless that is far from where the host knows him.
  const known = poseAt(a, t), ok = Math.hypot(s.x - known.x, s.y - known.y, s.z - known.z) < F.START_SLACK + 7 * (late / 1000);
  const from = ok ? s : known, pitch = Math.max(-1.35, Math.min(1.35, s.p));
  const lag = a.trusted && !w.online ? 0 : Math.max(0, Math.min(F.REWIND_MAX, t - s.v));
  let kind = 'arrow';
  if (s.k === 'special' && !w.rules.plain && w.time >= a.coolAt - 200) {
    kind = specialOf(a).id;
    if (a.lent) a.lent = null;
    else a.coolAt = w.time + specialOf(a).cooldown * 1000;
  } else if (s.k === 'ult' && !w.rules.plain && a.ult >= CFG.ULT.MAX) kind = HERO[a.hero].ult.id;
  a.armed = '';
  const part = drawPart(held, bow), power = CFG.TAP + (1 - CFG.TAP) * part, golden = kind === 'arrow' && isGolden(held, bow);
  const def = SPECIAL[kind], speed = (def?.speed ?? bow.speed) * (golden ? CFG.GOLDEN_SPEED : 1);
  const dx = Math.cos(s.a) * Math.cos(pitch), dy = Math.sin(pitch), dz = Math.sin(s.a) * Math.cos(pitch);
  const arrow = {
    id: (w.nextArrow = (w.nextArrow % 4000) + 1), by: a.slot, team: a.team, kind, golden, part,
    x: from.x + Math.cos(s.a) * CFG.BOW_OUT, y: from.y + CFG.BOW_Y, z: from.z + Math.sin(s.a) * CFG.BOW_OUT,
    vx: dx * speed, vy: dy * speed, vz: dz * speed, g: def?.lob ? CFG.GRAVITY * (w.mods.gravity ?? 1) : 0,
    from: null, t, lag, way: 0, life: t + CFG.ARROW_LIFE * 1000, dmg: bow.body * power, head: bow.head * power, passed: [], done: false, range: def?.range ?? Infinity,
  };
  if (ULTS[kind]) {
    a.ult = 0;
    emit(w, 'cast', { i: a.slot, k: kind, x: r2(arrow.x), y: r2(arrow.y), z: r2(arrow.z), a: s.a, p: pitch, n: s.n });
    ULTS[kind].cast(w, a, arrow, { ...s, p: pitch });
    return arrow;
  }
  arrow.from = { x: arrow.x, y: arrow.y, z: arrow.z };
  w.arrows.push(arrow);
  emit(w, 'shot', { a: arrow.id, i: a.slot, k: kind, x: r2(arrow.x), y: r2(arrow.y), z: r2(arrow.z), yaw: s.a, p: pitch, v: speed, g: r2(arrow.g), o: golden ? 1 : 0, t: Math.round(t), n: s.n });
  return arrow;
}
/** The shooter already drew his arrow. Tell him it did not count, so his page can fade it out. */
function refuse(w, a, s) {
  emit(w, 'refuse', { i: a.slot, n: s?.n ?? 0 });
  return null;
}

/** Position of an archer at a moment of the recent past, 600 ms at most. */
export function poseAt(a, time) {
  const p = a.past;
  if (!p.length || time >= p.at(-1).t) return { x: a.x, y: a.y, z: a.z, n: a.hats.length, dodge: rolling(a), open: !a.ball };
  for (let i = p.length - 1; i > 0; i--) {
    const from = p[i - 1], to = p[i];
    if (time < from.t) continue;
    if (Math.hypot(to.x - from.x, to.z - from.z) > 3) return to;
    const k = (time - from.t) / (to.t - from.t);
    return { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, z: from.z + (to.z - from.z) * k, n: to.n, dodge: from.dodge, open: from.open };
  }
  return p[0];
}
/** Record where everybody is. Called at the end of every step. */
export function remember(w) {
  for (const a of w.archers) {
    a.past.push({ t: w.time, x: a.x, y: a.y, z: a.z, n: a.hats.length, dodge: rolling(a), open: canBeHit(w, a) });
    if (a.past.length > 20) a.past.shift();
  }
  rememberMovers(w);
}

export function stepArrows(w) {
  for (const arrow of w.arrows) while (!arrow.done && arrow.t < w.time) advance(w, arrow, Math.min(1000 / CFG.TICK, w.time - arrow.t));
  w.arrows = w.arrows.filter((a) => !a.done);
  for (let i = w.pending.length - 1; i >= 0; i--) {
    const v = w.pending[i], a = w.archers[v.slot];
    if (a.seen < v.t && w.time < v.t + F.VERDICT_WAIT) continue;
    w.pending.splice(i, 1);
    v.area ? v.area() : settle(w, v);
  }
}

const surface = { solid: -1, nx: 0, ny: 1, nz: 0 };
/** One arrow, one short piece of its way. What it meets first counts: scenery, a hedge or mover (abilities.js), an archer, his tower. */
function advance(w, ar, ms) {
  const h = ms / 1000, by = w.archers[ar.by], sx = ar.x, sy = ar.y, sz = ar.z;
  const ex = sx + ar.vx * h, ey = sy + ar.vy * h - 0.5 * ar.g * h * h, ez = sz + ar.vz * h, length = Math.hypot(ex - sx, ey - sy, ez - sz);
  const wall = sweep(w.map, w.cut, sx, sy, sz, ex, ey, ez, surface);
  // `block` is what the abilities put in the way. w.block is free for modes: the same question, answered with a fraction of the way or 2.
  const block = blockArrow(w, ar, sx, sy, sz, ex, ey, ez, ms), hedge = Math.min(block ? block.k : 2, w.block ? w.block(w, ar, sx, sy, sz, ex, ey, ez) : 2);
  let first = Math.min(wall, hedge, 1), victim = null, head = false, part = null, at = null;
  const r = CFG.ARROW_R + (CFG.ARROW_R_FAR - CFG.ARROW_R) * Math.min(1, ar.way / CFG.ARROW_FAR);
  for (const a of w.archers) {
    if (a === by || !a.alive || a.out) continue;
    const mate = by && !enemies(w, by, a);
    if (mate && ar.kind !== 'swap') continue; // Swap trades places with mates too, without any harm
    const p = poseAt(a, ar.t - ar.lag), q = poseAt(a, ar.t + ms - ar.lag);
    if (!q.open) continue;
    const ox = sx - p.x, oy = sy - p.y, oz = sz - p.z, dx = ex - q.x - ox, dy = ey - q.y - oy, dz = ez - q.z - oz, big = w.mods.head ?? 1;
    const body = enterCylinder(ox, oy, oz, dx, dy, dz, CFG.BODY_R + r, 0, CFG.BODY_H);
    const skull = big > 1 ? enterCylinder(ox, oy, oz, dx, dy, dz, 0.3 * big + r, CFG.HEAD_Y, CFG.HEAD_Y + 0.35 * big) : Infinity;
    const k = Math.min(body, skull);
    if (k < first) {
      if (p.dodge || q.dodge) {
        if (!ar.passed.includes(a.slot)) ar.passed.push(a.slot), emit(w, 'dodge', { i: a.slot, by: ar.by, a: ar.id });
        continue;
      }
      (first = k), (victim = a), (part = 'body'), (at = { ox: ox + dx * k, oy: oy + dy * k, oz: oz + dz * k });
      head = skull <= body || at.oy > CFG.HEAD_Y;
    }
    const count = mate || ar.fake ? 0 : Math.min(p.n, a.hats.length);
    if (count && !ar.passed.includes('hat' + a.slot)) {
      const t = enterCylinder(ox, oy, oz, dx, dy, dz, CFG.HAT.RADIUS + r, CFG.BODY_H * 1.0, CFG.BODY_H + towerHeight(count));
      if (t < first) (first = t), (victim = a), (part = 'tower'), (at = { ox: ox + dx * t, oy: oy + dy * t, oz: oz + dz * t });
    }
  }
  const done = ar.t + ms * first;
  ar.x = sx + (ex - sx) * first;
  ar.y = sy + (ey - sy) * first;
  ar.z = sz + (ez - sz) * first;
  ar.vy -= ar.g * h * first;
  ar.way += length * first;
  if (victim && part === 'tower') {
    // Through the hats: everything above the hole goes, the arrow flies on.
    ar.passed.push('hat' + victim.slot);
    ar.t = Math.max(ar.t + 0.01, done);
    const from = Math.max(0, Math.min(victim.hats.length - 1, Math.floor((at.oy - CFG.BODY_H) / CFG.HAT.SIZE)));
    if (canBeHit(w, victim)) {
      popHats(w, victim, { from, why: 'tower', by });
      if (by) by.c.hits++;
    }
    return;
  }
  ar.t += ms;
  if (victim) {
    ar.done = true;
    const v = { ...at, slot: victim.slot, t: done, head, ar, dist: ar.way, x: ar.x, y: ar.y, z: ar.z };
    if (!victim.trusted && victim.seen < done) w.pending.push(v);
    else settle(w, v);
  } else if (block && block.k <= wall && block.k <= hedge) {
    ar.done = true;
    hitBlock(w, ar, by, block);
  } else if (wall <= 1 || hedge <= 1) {
    ar.done = true;
    emit(w, 'stick', { a: ar.id, x: r2(ar.x), y: r2(ar.y), z: r2(ar.z), s: wall <= hedge ? surface.solid : -2, k: ar.kind });
    land(w, ar, by, null);
  } else if (ar.t > ar.life || ar.y < CFG.DEEP || ar.way > ar.range) {
    ar.done = true;
    emit(w, 'gone', { a: ar.id });
  }
}

/** The verdict on a body hit. By now the host knows what the target was doing on his own screen at that moment. */
function settle(w, v) {
  const a = w.archers[v.slot], ar = v.ar, by = w.archers[ar.by], person = a.person && !a.away;
  if (!a.alive || a.out || a.ball || ar.fake) return emit(w, 'gone', { a: ar.id });
  if (person && rolledAt(a, v.t)) return emit(w, 'dodge', { i: a.slot, by: ar.by, a: ar.id });
  if (person && ar.lag > 0 && covered(w, a, v)) return emit(w, 'stick', { a: ar.id, x: r2(v.x), y: r2(v.y), z: r2(v.z), s: 0, k: ar.kind, safe: a.slot });
  const mate = by && !enemies(w, by, a);
  if (by && !mate) by.c.hits++;
  const flat = Math.hypot(ar.vx, ar.vz) || 1, info = { by, kind: ar.kind, head: v.head, id: ar.id, ox: v.ox, oy: v.oy, oz: v.oz, dist: v.dist };
  if (v.head && !mate) popHats(w, a, { n: ar.golden ? 2 : 1, why: 'head', by });
  const def = SPECIALS[ar.kind];
  if (def?.hit) def.hit(w, a, by, ar, info);
  else {
    pushArcher(w, a, (ar.vx / flat) * CFG.PUSH * ar.part, 0, (ar.vz / flat) * CFG.PUSH * ar.part);
    hurt(w, a, v.head ? ar.head : ar.dmg, info);
  }
  land(w, ar, by, a);
}
/**
 * Was the target out of sight on his own screen during the last 120 ms, shoulders and head included? Seen from where the arrow was shot: that is what he
 * hides from. A lobbed arrow comes from above, there the last metre of its way counts.
 */
function covered(w, a, v) {
  const ar = v.ar, speed = Math.hypot(ar.vx, ar.vy, ar.vz) || 1, eye = ar.g || !ar.from ? { x: v.x - (ar.vx / speed) * 1.2, y: v.y - (ar.vy / speed) * 1.2, z: v.z - (ar.vz / speed) * 1.2 } : ar.from;
  for (let back = 0; back <= F.WALL_GRACE; back += F.WALL_GRACE / 4) {
    const p = ownPose(a, v.t - back);
    if (!p || inView(w, eye, p)) return false;
  }
  return true;
}
/** Can a body at p be seen from a point: middle, both shoulders, at belt and head height. */
function inView(w, eye, p) {
  const d = Math.hypot(p.x - eye.x, p.z - eye.z) || 1, sx = (-(p.z - eye.z) / d) * SHOULDER, sz = ((p.x - eye.x) / d) * SHOULDER;
  for (const side of SIDES) if (sight(w.map, w.cut, eye.x, eye.y, eye.z, p.x + sx * side, p.y + 1, p.z + sz * side) || sight(w.map, w.cut, eye.x, eye.y, eye.z, p.x + sx * side, p.y + 1.68, p.z + sz * side)) return true;
  return false;
}
const SHOULDER = 0.36, SIDES = [0, -1, 1];
/** Specials and decrees that do something where the arrow ends. */
export function land(w, ar, by, victim) {
  SPECIALS[ar.kind]?.land?.(w, by, ar, victim);
  if (w.mods.boom && ar.kind === 'arrow') blast(w, { x: ar.x, y: ar.y, z: ar.z, by, ...w.mods.boomBlast, kind: 'pop' });
}
