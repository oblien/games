// People in suits: DO, BITE, the bare run and the way back through the cracks. Only the host runs this.
import { GUARD, MOVE, POINTS, RING, SUIT, ROUND } from '../tune.js';
import { wrap } from './steer.js';
import { mouth } from './halls.js';
import { ACT, NONE, SUGAR, EGG, LEAF, CRUMBS, LOAD_OF, dress, freeAnt, work, squeeze, sway } from './crowd.js';
import { ringIn } from './signals.js';

export const newStats = () => ({ crumbs: 0, thefts: 0, big: 0, unzips: 0, wrong: 0, lost: 0, caught: 0, grabs: 0, jelly: 0, rites: 0, late: 0, missed: 0, tingles: 0, suit: 0, bestSuit: 0, stage: 0 });
/** state: 'suit' (ant = place in the list), 'bare', 'away' (behind the wall until back), 'guard' */
export const newPerson = (slot, more = {}) => ({ slot, bot: false, ant: -1, state: 'away', back: 0, x: 0, z: 0, yaw: 0, v: 0, score: 0, shown: 0, wish: { x: 0, z: 0, run: false }, biteAt: 0, holdUntil: 0, bareAt: 0, by: -1, tingle: false, tingleAt: 0, sorry: 0, drumAt: 0, stats: newStats(), ...more });

export const suitOf = (w, p) => (p?.state === 'suit' ? w.ants[p.ant] : null);
/** Where a person is, whatever they wear. null while behind the wall. */
export const bodyOf = (w, p) => (p?.state === 'suit' ? w.ants[p.ant] : p?.state === 'away' || !p ? null : p);

/** A person in a fresh suit comes out of a random crack, like the ants that bring leaves. Real ants come out of two others at the same moment. */
export function comeBack(w, p) {
  const a = freeAnt(w);
  if (!a) return;
  const m = mouth(w.hall, w.rng.int(0, w.hall.cracks.length - 1));
  dress(w, a, p.slot, m.x, m.z, m.yaw, w.rng.chance(0.8) ? LEAF : NONE);
  Object.assign(p, { state: 'suit', ant: a.i, biteAt: 0, holdUntil: 0, bareAt: 0, tingle: false, tingleAt: w.t + 1 });
  if (w.sock > 0) a.sock = w.sock;
  p.stats.suit = w.t;
  for (let i = 0; i < Math.min(2, w.outside.length); i++) w.outside[i] = 0;
  w.emit('mine', {}, p.slot);
}
export function leave(w, p, seconds) {
  const a = suitOf(w, p);
  if (a) a.on = false;
  if (p.state === 'suit') p.stats.bestSuit = Math.max(p.stats.bestSuit, w.t - p.stats.suit);
  Object.assign(p, { state: 'away', ant: -1, back: w.t + seconds, tingle: false });
}
export function pay(w, p, points, why) {
  p.score += points;
  w.emit('points', { n: points, why }, p.slot);
}
/** The leader on the public list. Unzipping this one pays more, and that is known: only WHERE the leader is stays secret. */
export function leader(w) {
  let best = null, tie = false;
  for (const p of w.people) if (p) !best || p.shown > best.shown ? ((best = p), (tie = false)) : p.shown === best.shown && (tie = true);
  return best && !tie && best.shown >= 3 ? best.slot : -1;
}

// ---- the buttons ---------------------------------------------------------------------------------------------------

/** DO: answer the drum, take one more crumb, put down. at: host time in seconds at which the button was pressed. */
export function doIt(w, p, at = w.t) {
  const a = suitOf(w, p);
  if (!a || a.act === ACT.squeeze || a.act === ACT.bite) return '';
  const ring = w.ring;
  if (ring && a.rited < ring.id && !a.rite) {
    const here = a.touch === ring.id;
    if (here || ringIn(ring, a.x, a.z, Math.max(at, w.t)) < RING.early) {
      // Never faster than an ant would be: a perfect reaction is as suspicious as a late one. This also hides the network delay.
      const base = here ? a.touched : w.t + Math.max(0, ringIn(ring, a.x, a.z, w.t));
      a.rite = Math.max(w.t, base + a.react);
      p.stats.rites++;
      if (a.rite > base + 0.65) p.stats.late++;
      return 'rite';
    }
    if (ring.t - w.t < 0.4) return (a.rite = w.t), p.stats.late++, 'early'; // far too early, and everybody can see it
  }
  if (a.act) return '';
  if (w.jelly && w.jelly.by < 0 && Math.hypot(w.jelly.x - a.x, w.jelly.z - a.z) < 1.4) {
    w.jelly.by = p.slot;
    a.load = NONE;
    work(w, a);
    w.emit('jellyTaken', { a: a.i });
    return 'jelly';
  }
  const spot = placeAt(w, a), n = CRUMBS[a.load];
  if (spot === 'pantry' && (a.load === NONE || (n > 0 && n < 3))) {
    a.load = LOAD_OF[n + 1];
    work(w, a);
    return 'take';
  }
  if (a.load) {
    a.load = NONE; // at the right place nobody wonders. Anywhere else it looks odd
    work(w, a);
    return 'drop';
  }
  if (spot === 'queen') return (a.load = EGG), work(w, a), 'take';
  return '';
}
export const placeAt = (w, a, room = 2.1) => Object.keys(w.hall.places).find((k) => Math.hypot(w.hall.places[k][0] - a.x, w.hall.places[k][1] - a.z) < room) ?? '';

/** Whom would a bite hit? The nearest body in front. rows: [id, { x, z }], ants by place in the list, bare bugs as 100 + slot. The page uses it for the marker. */
export function biteTarget(me, yaw, rows, reach = SUIT.reach) {
  let best = null, score = 1e9;
  for (const [id, q] of rows) {
    const dx = q.x - me.x, dz = q.z - me.z, d = Math.hypot(dx, dz);
    if (d > reach || d < 0.01) continue;
    const off = Math.abs(wrap(Math.atan2(dx, dz) - yaw));
    if (off > SUIT.cone && d > 0.75) continue;
    const s = d + off * 0.5 - (id >= 100 ? 0.6 : 0);
    if (s < score) (score = s), (best = id);
  }
  return best;
}
/** target: place in the ant list, 100 + slot for a bare bug, or null for thin air. */
export function bite(w, p, target) {
  if (p.state === 'guard') return check(w, p, target);
  const a = suitOf(w, p);
  if (!a || !w.rules.bite || w.t < p.biteAt || a.act === ACT.squeeze) return 'busy';
  p.biteAt = w.t + SUIT.biteCool;
  a.act = ACT.bite;
  a.until = w.t + SUIT.lunge;
  a.path = null;
  if (target == null) return 'air';
  if (target >= 100) return grab(w, p, w.people[target - 100]) ? 'grab' : 'air';
  const b = w.ants[target];
  if (!b?.on || b === a) return 'air';
  a.yaw = Math.atan2(b.x - a.x, b.z - a.z);
  if (b.who < 0) {
    p.stats.wrong++;
    pay(w, p, POINTS.torn, 'torn');
    w.log.push([w.t, 'torn', p.slot, -1, b.act, b.load]);
    w.emit('torn', { slot: p.slot, a: a.i, b: b.i, x: a.x, z: a.z });
    strip(w, p, -1);
    b.greet = w.t + 5;
    return 'torn';
  }
  p.holdUntil = w.t + SUIT.hold;
  unzip(w, p, w.people[b.who], w.mode.price?.(w, p, w.people[b.who]) ?? (leader(w) === b.who ? POINTS.crown : POINTS.unzip));
  return 'unzip';
}
/** Everybody learns that q was unzipped, never by whom: that would give the biter away. The results tell. */
function unzip(w, p, q, price) {
  const b = w.ants[q.ant], loot = CRUMBS[b.load];
  p.stats.unzips++;
  q.stats.lost++;
  pay(w, p, price + loot, price === POINTS.crown ? 'crown' : 'unzip');
  w.emit('unzip', { slot: q.slot, a: b.i, x: b.x, z: b.z, loot, gold: price === POINTS.crown });
  w.log.push([w.t, 'unzip', p.slot, q.slot, b.act, b.load]);
  strip(w, q, p.slot);
  w.mode.onUnzip?.(w, p, q);
}
function grab(w, p, q) {
  if (q?.state !== 'bare') return false;
  p.stats.grabs++;
  pay(w, p, POINTS.grab, 'grab');
  caught(w, q, p.slot);
  return true;
}
/** The inspector looks under a coat. Wrong: a long apology, and everybody else runs. */
function check(w, p, target) {
  if (w.t < p.biteAt || w.t < p.sorry || target == null) return 'busy';
  p.biteAt = w.t + GUARD.checkCool;
  if (target >= 100) return grab(w, p, w.people[target - 100]) ? 'grab' : 'air';
  const b = w.ants[target];
  if (!b?.on) return 'air';
  if (b.who < 0) {
    p.sorry = w.t + GUARD.sorry;
    p.stats.wrong++;
    b.act = ACT.greet;
    b.until = w.t + 0.8;
    w.emit('sorry', { slot: p.slot, a: b.i, x: b.x, z: b.z, until: p.sorry });
    return 'sorry';
  }
  p.holdUntil = w.t + SUIT.hold;
  unzip(w, p, w.people[b.who], POINTS.check);
  return 'unzip';
}
/** The suit falls. The bug runs for a crack, and the ants near it want to know who that is. */
export function strip(w, p, by) {
  const a = suitOf(w, p);
  if (!a) return;
  if (w.jelly?.by === p.slot) w.jelly = { x: a.x, z: a.z, by: -1 };
  a.on = false;
  p.stats.bestSuit = Math.max(p.stats.bestSuit, w.t - p.stats.suit);
  Object.assign(p, { state: 'bare', ant: -1, x: a.x, z: a.z, yaw: a.yaw, v: 0, bareAt: w.t, by, tingle: false });
  const from = w.ants.filter((b) => b.on && b.who < 0 && b.act !== ACT.squeeze).map((b) => [Math.hypot(b.x - a.x, b.z - a.z), b]).filter(([d]) => d < SUIT.chaseFrom && d > 1.2).sort((x, y) => x[0] - y[0]);
  for (const [, b] of from.slice(0, SUIT.chasers)) Object.assign(b, { chase: p.slot, act: ACT.chase, until: w.t + SUIT.bareMax, rite: 0 });
}
export function caught(w, p, by = -1) {
  if (p.state !== 'bare') return;
  p.stats.caught++;
  pay(w, p, POINTS.caught, 'caught');
  w.emit('caught', { slot: p.slot, x: p.x, z: p.z });
  w.log.push([w.t, 'caught', by, p.slot]);
  leave(w, p, SUIT.awayCaught);
}

// ---- one step ------------------------------------------------------------------------------------------------------

/** The wish of a person in a suit for this step, in w.wish. The suit sways by itself, exactly like an ant. */
export function thinkPerson(w, p, a) {
  const wish = w.wish, s = p.wish;
  wish.x = wish.z = wish.speed = 0;
  if (a.act || w.t < p.holdUntil || Math.hypot(s.x, s.z) < 0.15) return;
  const yaw = Math.atan2(s.x, s.z) + (s.run ? 0 : sway(w, a));
  wish.x = Math.sin(yaw);
  wish.z = Math.cos(yaw);
  wish.speed = s.run ? MOVE.run : MOVE.walk * a.pace;
  if (w.jelly?.by === p.slot || CRUMBS[a.load] === 3) wish.speed = Math.min(wish.speed, MOVE.heavy);
}
/** Walking into a crack with sugar on your back: that is the whole game. Empty it is a way to change suits. */
export function afterMove(w, p, a) {
  if (w.jelly?.by === p.slot) (w.jelly.x = a.x), (w.jelly.z = a.z);
  if (a.act) return;
  const c = w.hall.cracks.findIndex(([x, z]) => Math.hypot(x - a.x, z - a.z) < 0.85);
  if (c >= 0 && w.t - p.stats.suit > 1.5) squeeze(w, a, c);
}
/** The suit is behind the wall. */
export function through(w, p, a) {
  const n = CRUMBS[a.load];
  if (w.jelly?.by === p.slot) {
    p.stats.jelly++;
    pay(w, p, POINTS.jelly, 'jelly');
    w.jelly = null;
    w.jellyAt = w.t + ROUND.jellyAgain;
    w.emit('jellyHome', { slot: p.slot });
  } else if (n) {
    p.stats.crumbs += n;
    p.stats.thefts++;
    if (n > 1) p.stats.big++;
    pay(w, p, POINTS.crumbs[n] * w.rules.pay, 'crumb');
    w.log.push([w.t, 'crumb', p.slot, n]);
  }
  leave(w, p, SUIT.away);
}
export function stepFree(w, p, dt, steer, settle) {
  const guard = p.state === 'guard', still = guard ? w.t < p.sorry || w.t < p.holdUntil : w.t - p.bareAt < 0.35;
  steer(p, p.wish.x, p.wish.z, still ? 0 : guard ? MOVE.guard : MOVE.bare, dt, 9);
  settle(p, w.hall, w.ants, guard ? 0.5 : 0.2);
  if (guard) return;
  const c = w.hall.cracks.findIndex(([x, z]) => Math.hypot(x - p.x, z - p.z) < 0.95);
  if (c >= 0) {
    w.emit('escaped', { slot: p.slot, crack: c });
    return leave(w, p, SUIT.away * 0.75);
  }
  if (w.t - p.bareAt > SUIT.bareMax) return caught(w, p);
  if (w.t - p.bareAt > 0.6) for (const a of w.ants) if (a.on && a.chase === p.slot && Math.hypot(a.x - p.x, a.z - p.z) < 0.62) return caught(w, p);
}
export { SUGAR };
