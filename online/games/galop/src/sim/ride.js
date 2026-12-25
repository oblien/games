// One ride of "Don't Feed the Wolves": phases, touching, shoving, biting, howling, points. Runs on the host, 30 times per second.
// State is plain JSON (`past` and `trip` of an animal live a few ticks and are never saved). No DOM, no clock, no Math.random.
// `r.events` is emptied by whoever calls stepRide. Everything that can happen is listed in EVENTS of src/protocol.js.
import { FAIR, HOLD, LANE, LEN, RIDE, SHOVE, STEP, SUB, TICK, WAGON, WID, WOLF } from '../tune.js';
import { modsOf } from '../data/twists.js';
import { DOWN, RIDER, WOLFLING, clear, crash, fly, jump, makeAnimal, statsOf, steer, stepAnimal, sway } from './rider.js';
import { stepItems, useItem } from './items.js';
import { clamp, makeRoad } from './track.js';

const PAST = 12; // ticks of history for late presses and verdicts
const START = [0, -1, 1, -2, 2];

/** @param {{seed:number, look?:number, twist?:number, nr?:number, riders:{i:number, horse:number}[]}} o */
export function makeRide({ seed, look = 0, twist = 0, nr = 0, riders }) {
  const rows = riders.map((p, k) => makeAnimal(p.i, { horse: p.horse, lane: START[k % 5], d: 9 - Math.floor(k / 5) * 4.2 - (k % 5) * 0.9 }));
  return {
    seed, look, twist, nr, t: -RIDE.ready, phase: 'ready', from: -RIDE.ready, until: 0, moon: 0, slow: -9, gateAt: 0, wagon: { d: 9 + WAGON.lead, v: 0 },
    animals: rows, strings: [], pending: [], baskets: [], traps: [], nextBasket: 4.5, count: 0,
    points: Object.fromEntries(rows.map((a) => [a.i, 0])), fed: {}, bitten: {}, order: [], events: [], winner: -1,
  };
}
/** Somebody joins in the middle: a wolf behind the pack at once, or a rider while everybody still rides freely. */
export function addAnimal(r, { i, horse }) {
  const riders = ridersOf(r), free = r.phase === 'ready' || r.phase === 'free';
  const d = Math.min(...(riders.length ? riders : r.animals).map((a) => a.d), r.wagon.d - 10) - 6;
  const a = makeAnimal(i, { horse, d, lane: START[r.animals.length % 5], form: free ? RIDER : WOLFLING });
  a.speed = r.wagon.v;
  const road = roadOf(r);
  a.gate = road.obstacles.findIndex((o) => o.at > d);
  a.shoe = road.shoes.findIndex((s) => s.at > d);
  if (a.gate < 0) a.gate = road.obstacles.length;
  if (a.shoe < 0) a.shoe = road.shoes.length;
  r.animals.push(a);
  r.points[i] ??= 0;
  if (!free) r.order.unshift(i);
  return a;
}
/** Roads are not part of the state. They are made again after loading. */
const roads = new WeakMap();
export function roadOf(r) {
  let road = roads.get(r);
  if (!road || road.seed !== r.seed || road.look !== r.look || road.twist !== r.twist) roads.set(r, (road = makeRoad(r)));
  return road;
}
export const ridersOf = (r) => r.animals.filter((a) => a.form === RIDER);
/** World speed. Short slow motion when the wolves strike. Every page computes the same. */
export const paceAt = (slow, t) => (t >= slow && t < slow + RIDE.slowTime ? RIDE.slowRate : 1);
/** What stepAnimal needs to know about the world. Used by the host and by every predicting page. */
export function worldOf(r, track, say) {
  const away = r.phase === 'last' || r.phase === 'over', prey = away ? r.animals.find((a) => a.form === RIDER) : null;
  return { t: r.t, animals: r.animals, track, wall: away ? Infinity : r.wagon.d, pace: r.wagon.v, prey: prey?.d, home: r.phase === 'last' ? RIDE.home : 0, say };
}
export function stepWagon(r, dt) {
  const away = r.phase === 'last' || r.phase === 'over', want = away ? WAGON.leave : Math.min(WAGON.max, WAGON.pace + WAGON.step * r.moon);
  r.wagon.v += clamp((want - r.wagon.v) * 3, -4, WAGON.start) * dt;
  r.wagon.d += r.wagon.v * dt;
}

/**
 * A button of a person or a bot. late: seconds since it was pressed, as far as the host can tell.
 * Only this animal's own lane spring and flight are replayed from that moment. The world is never rewound.
 * @param {'left'|'right'|'jump'|'use'} name
 */
export function command(r, a, name, late = 0) {
  if (a.form === DOWN || r.phase === 'ready' || r.phase === 'over') return false;
  const say = teller(r);
  if (name === 'use') return useItem(r, a, say, (b, dir) => nudge(r, b, dir, say));
  const back = Math.min(Math.round(clamp(late, 0, FAIR.late) / TICK), (a.past?.length ?? 1) - 1), dir = name === 'left' ? -1 : 1;
  if (back < 1) name === 'jump' ? jump(a) : steer(a, dir);
  else {
    const rows = a.past.slice(-back - 1), then = rows[0], able = name !== 'jump' || (then[2] <= 0 && then[3] <= 0 && a.leapWait <= 0 && a.rattle <= 0.31);
    if (name === 'jump' && !able) return jump(a), true;
    const ghost = { ...a, x: then[0], vx: then[1], height: then[2], vy: then[3], lane: then[4] };
    if (name === 'jump') {
      ghost.vy = statsOf(a).leap;
      a.free = true;
      a.leapWait = Math.max(0.1, (a.form === WOLFLING ? WOLF.pounceWait : (2 * ghost.vy) / 9.81 + 0.85) - late);
      if (a.form === WOLFLING) a.kick = WOLF.pounceTime;
      say('jump', a);
    } else steer(ghost, dir), (a.lane = ghost.lane), (a.steerDir = dir), (a.steered = late);
    for (let k = 1; k <= back; k++) {
      for (let n = 0; n < SUB; n++) sway(ghost, STEP, -2 * LANE, 2 * LANE, statsOf(a).handling), fly(ghost, STEP);
      Object.assign(rows[k], [ghost.x, ghost.vx, ghost.height, ghost.vy, ghost.lane]);
    }
    a.x = ghost.x;
    a.vx = ghost.vx;
    a.height = ghost.height;
    a.vy = ghost.vy;
  }
  return true;
}
const teller = (r) => (k, a, extra) => r.events.push({ t: r.t, k, a: a?.i ?? -1, ...extra });

export function stepRide(r) {
  const track = roadOf(r), say = teller(r), mods = modsOf(r.twist);
  r.t = Math.round((r.t + TICK) * 1e4) / 1e4;
  if (r.t < 0) return;
  if (r.phase === 'ready') phase(r, 'free', RIDE.free, say);
  const dt = STEP * paceAt(r.slow, r.t);
  for (let k = 0; k < SUB; k++) {
    stepWagon(r, dt);
    const world = worldOf(r, track, say);
    for (const a of r.animals) stepAnimal(a, world, dt);
  }
  for (const a of r.animals) {
    (a.past ??= []).push([a.x, a.vx, a.height, a.vy, a.lane, a.d]);
    if (a.past.length > PAST) a.past.shift();
    if (a.trip && r.t >= a.trip.t + FAIR.trip) {
      const o = track.obstacles[a.trip.o], was = then(a, Math.round((r.t - a.trip.t) / TICK));
      if (was.height >= o.height * 0.9 || a.form !== RIDER) clear(a, mods, say);
      else crash(a, o, say);
      a.trip = null;
    }
  }
  if (r.phase === 'tag') touch(r, say);
  shove(r, say);
  bite(r, say);
  stepItems(r, say);
  for (const a of r.animals)
    if (a.form === DOWN && a.rise && r.t >= a.rise) {
      Object.assign(a, { form: WOLFLING, rise: 0, energy: 100, hold: -1, kick: 0.6, leapWait: 0, item: 0, garlic: 0, drag: 0, useWait: 2, spent: false });
      say('wolf', a);
    }
  // Clock
  const left = ridersOf(r);
  if (r.phase === 'last') {
    const a = left[0];
    if (!a) finish(r, -1, say);
    else if (a.d >= r.gateAt) finish(r, a.i, say);
    else if (r.t >= r.until) finish(r, a.i, say);
  } else if (r.phase !== 'over' && left.length <= 1) lastRide(r, say);
  else if (r.t >= r.until) {
    if (r.phase === 'free') phase(r, 'dash', RIDE.dash * mods.dash, say);
    else if (r.phase === 'dash') drop(r, say);
    else if (r.phase === 'tag') howl(r, say);
  }
}
function phase(r, name, seconds, say, extra) {
  r.phase = name;
  r.from = r.t;
  r.until = r.t + seconds;
  say('phase', null, { name, ...extra });
}
/** The magpie drops the sausages on whoever is last. */
function drop(r, say) {
  const mods = modsOf(r.twist), rows = ridersOf(r).sort((a, b) => a.d - b.d), n = clamp(RIDE.strings(rows.length) + mods.strings, 1, Math.max(1, Math.floor(rows.length / 2)));
  r.strings = rows.slice(0, n).map((a, k) => {
    Object.assign(a, { hold: k, fumble: 0.5, safe: 0, spent: false, garlic: 0 });
    a.kick = Math.max(a.kick, HOLD.panic);
    return { n: k, by: a.i, from: -1, got: r.t, passes: 0 };
  });
  r.pending = [];
  phase(r, 'tag', RIDE.tag(rows.length) * mods.clock, say, { to: r.strings.map((s) => s.by) });
}
const reach = (r) => HOLD.reachX + WID * (modsOf(r.twist).wide - 1);
const within = (a, b, x) => Math.abs(a.d - b.d) < HOLD.reachD && Math.abs(a.x - b.x) < x;
const near = (a, b, x) => within(a, b, x) && a.height < HOLD.clear && b.height < HOLD.clear;
function touch(r, say) {
  const x = reach(r);
  for (const s of r.strings) {
    const h = r.animals.find((a) => a.i === s.by);
    if (!h || h.form !== RIDER) continue;
    const wait = r.pending.find((p) => p.n === s.n);
    if (wait) {
      if (r.t < wait.until) continue;
      r.pending.splice(r.pending.indexOf(wait), 1);
      const q = r.animals.find((a) => a.i === wait.to);
      // A lane change or jump that was made in time but arrived late has corrected the history by now.
      const back = Math.round((r.t - wait.at) / TICK), a = then(h, back), b = q && then(q, back);
      if (q?.form !== RIDER || q.hold >= 0) continue;
      if (near(a, b, x)) pass(r, s, h, q, say);
      else if (within(a, b, x) && b.height >= HOLD.clear) ole(h, q, say, 'jump');
      continue;
    }
    if (h.fumble > 0 || h.rattle > 0.5) continue;
    let best = null, score = Infinity, over = null;
    for (const q of r.animals) {
      if (q === h || q.form !== RIDER || q.hold >= 0 || q.safe > 0 || !within(h, q, x)) continue;
      if (q.height >= HOLD.clear) over = q;
      if (!near(h, q, x)) continue;
      const c = Math.abs(q.d - h.d) + Math.abs(q.x - h.x) * 2;
      if (c < score) (score = c), (best = q);
    }
    if (best) r.pending.push({ n: s.n, to: best.i, at: r.t, until: r.t + HOLD.verdict });
    else if (over && h.height < HOLD.clear) ole(h, over, say, 'jump');
  }
}
/** Where somebody was some ticks ago. */
function then(a, ticks) {
  const row = a.past?.[a.past.length - 1 - ticks] ?? a.past?.[0];
  return row ? { d: row[5], x: row[0], height: row[2] } : a;
}
/** The matador moment: the holder reaches for somebody who has just jumped, or who smells of garlic. */
function ole(h, q, say, how) {
  h.fumble = HOLD.ole;
  h.speed *= HOLD.oleSpeed;
  q.energy = Math.min(100, q.energy + HOLD.oleBreath);
  q.kick = Math.max(q.kick, HOLD.oleKick);
  q.free = false; // not a wasted jump
  say('ole', q, { b: h.i, how });
}
function pass(r, s, h, q, say) {
  if (q.garlic > 0) {
    q.garlic = 0;
    q.safe = Math.max(q.safe, 0.6);
    return ole(h, q, say, 'garlic');
  }
  s.passes++;
  say('pass', h, { b: q.i, n: s.n, held: Math.round((r.t - s.got) * 10) / 10, late: r.until - r.t < 1.5 });
  Object.assign(h, { hold: -1, safe: HOLD.safe, kick: HOLD.burst, energy: Math.max(h.energy, 45), spent: false });
  Object.assign(q, { hold: s.n, fumble: HOLD.fumble, spent: false });
  s.from = h.i;
  s.by = q.i;
  s.got = r.t;
  r.fed[q.i] = h.i;
}
function howl(r, say) {
  r.moon++;
  const eaten = r.strings.map((s) => r.animals.find((a) => a.i === s.by)).filter((a) => a?.form === RIDER);
  for (const a of eaten) {
    take(r, a, say, { from: r.strings.find((s) => s.by === a.i).from });
    for (const w of r.bitten[a.i] ?? []) give(r, w, r.fed[w] === a.i ? 2 : 1, r.fed[w] === a.i ? 'revenge' : 'bite', a.i, say);
  }
  for (const a of ridersOf(r)) give(r, a.i, 1, 'alive', -1, say);
  r.slow = r.t + RIDE.slowFrom;
  r.strings = [];
  r.pending = [];
  r.bitten = {};
  for (const a of r.animals) (a.hold = -1), (a.safe = 0);
  phase(r, 'dash', RIDE.dash * modsOf(r.twist).dash + RIDE.slowTime, say, { eaten: eaten.map((a) => a.i) });
}
function give(r, i, n, why, b, say) {
  r.points[i] = (r.points[i] ?? 0) + n;
  say('point', { i }, { n, why, b });
}
function take(r, a, say, extra) {
  Object.assign(a, { form: DOWN, hold: -1, item: 0, rise: r.t + RIDE.turn, trip: null });
  a.speed *= 0.55;
  r.order.push(a.i);
  say('taken', a, extra);
}
function lastRide(r, say) {
  const a = ridersOf(r)[0];
  if (!a) return finish(r, -1, say);
  r.gateAt = Math.round(a.d + RIDE.gate);
  r.baskets = [];
  Object.assign(a, { bites: 0, energy: 100, spent: false, hold: -1, bitten: 0, drag: 0 });
  let wolves = 0;
  for (const w of r.animals)
    if (w.form !== RIDER) {
      wolves++;
      w.drag = RIDE.regroup; // they stop and howl first
      w.energy = 100;
      w.shoveWait = Math.max(w.shoveWait, RIDE.regroup);
    }
  r.lives = WOLF.bites(wolves);
  phase(r, 'last', 40, say, { who: a.i, lives: r.lives });
}
function finish(r, who, say) {
  r.winner = who;
  if (who >= 0) {
    give(r, who, 3, 'home', -1, say);
    r.order.push(who);
  }
  phase(r, 'over', RIDE.over, say, { who });
}
/** Leaning into a neighbour without sausages. */
function shove(r, say) {
  for (const a of r.animals) {
    if (a.form !== RIDER || a.hold >= 0 || a.steered > 0.4 || a.shoveWait > 0 || a.energy < SHOVE.cost || a.height > 0) continue;
    const b = neighbour(r, a, a.steerDir);
    if (!b || b.hold >= 0 || b.height > HOLD.clear) continue;
    a.shoveWait = SHOVE.wait;
    a.energy -= SHOVE.cost;
    if (b.steered < SHOVE.clash && b.steerDir === -a.steerDir && b.energy > a.energy) {
      nudge(r, a, -a.steerDir, say);
      say('clash', b, { b: a.i });
    } else {
      nudge(r, b, a.steerDir, say);
      say('shove', a, { b: b.i });
    }
  }
}
function neighbour(r, a, dir) {
  let best = null, gap = SHOVE.reachX + WID * (modsOf(r.twist).wide - 1);
  for (const b of r.animals) {
    if (b === a || b.form !== RIDER || Math.abs(b.d - a.d) >= LEN) continue;
    const dx = (b.x - a.x) * dir;
    if (dx > 0 && dx < gap + 0.001) (gap = dx), (best = b);
  }
  return best;
}
function nudge(r, b, dir, say, depth = 0) {
  const next = depth < 4 && neighbour(r, b, dir);
  if (next && next.hold < 0) nudge(r, next, dir, say, depth + 1); // dominoes
  if (Math.abs(b.lane + dir) > 2) {
    b.rattle = Math.max(b.rattle, SHOVE.rattle);
    b.speed *= SHOVE.bush;
    say('bush', b);
  } else b.lane += dir;
  b.steered = 9;
}
function bite(r, say) {
  for (const w of r.animals) {
    if (w.form !== WOLFLING || w.shoveWait > 0) continue;
    for (const q of r.animals) {
      if (q.form !== RIDER || q.bitten > 0 || q.height > HOLD.clear) continue;
      const gap = q.d - w.d;
      if (gap < -0.5 || gap > WOLF.reachD || Math.abs(q.x - w.x) > WOLF.reachX) continue;
      w.shoveWait = WOLF.wait;
      w.bitten = WOLF.tired;
      if (q.garlic > 0) {
        say('stink', w, { b: q.i });
        break;
      }
      q.bitten = WOLF.slowTime;
      const list = (r.bitten[q.i] ??= []);
      if (!list.includes(w.i)) list.push(w.i);
      say('bite', w, { b: q.i });
      if (r.phase === 'last' && ++q.bites >= r.lives) {
        take(r, q, say, { by: w.i });
        for (const i of list) give(r, i, i === w.i ? 2 : 1, 'hunt', q.i, say);
      }
      break;
    }
  }
}
