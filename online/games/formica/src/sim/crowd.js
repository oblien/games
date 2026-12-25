// The real ants: what they do all day, their small habits, and how they answer the drum.
// Suits get the same wobble, the same pace and the same greetings, so that a step alone never tells who is who.
import { MOVE, RING, SUIT, CROWD, ROUND } from '../tune.js';
import { wrap } from './steer.js';
import { mouth } from './halls.js';

/** What a body carries. Order is the wire format. Real ants never carry 'two' or 'three'. */
export const LOADS = ['none', 'sugar', 'egg', 'leaf', 'two', 'three'];
export const [NONE, SUGAR, EGG, LEAF, TWO, THREE] = [0, 1, 2, 3, 4, 5];
/** Crumbs in a load, and the load for a number of crumbs. */
export const CRUMBS = [0, 1, 0, 0, 2, 3];
export const LOAD_OF = [NONE, SUGAR, TWO, THREE];
/** What everybody can see an ant do. Order is the wire format. */
export const ACTS = ['walk', 'work', 'hush', 'bow', 'bite', 'greet', 'squeeze', 'chase'];
export const ACT = Object.fromEntries(ACTS.map((k, i) => [k, i]));

/** Where a real ant goes next: [goal, load it takes along, weight]. NEVER sugar into a crack: that is how thieves give themselves away. */
const DUTY = {
  pantry: [['queen', SUGAR, 6], ['nursery', SUGAR, 4]],
  queen: [['nursery', EGG, 5], ['crack', NONE, 3], ['garden', NONE, 2]],
  nursery: [['pantry', NONE, 6], ['crack', NONE, 3], ['queen', NONE, 1]],
  garden: [['crack', NONE, 4], ['pantry', NONE, 4], ['nursery', NONE, 2]],
  crack: [['garden', LEAF, 8], ['pantry', NONE, 2]],
};
/** Share of walks with a pointless detour past a crack. Also with sugar, so that a bite is a gamble. */
const STRAY = 0.12, STRAY_SUGAR = 0.05;

export function newAnt(i) {
  return { i, on: false, who: -1, life: 0, x: 0, z: 0, yaw: 0, v: 0, load: 0, act: 0, until: 0, at: '', to: '', path: null, wait: 0, pace: 1, side: 0, react: 0.36, touch: 0, touched: 0, rite: 0, rited: 0, pause: 0, phase: 0, freq: 0, amp: 0, greet: 0, chase: -1, crack: -1, sock: 0 };
}
/** New body for a real ant or a suit: every one gets its own small habits. */
export function dress(w, a, who, x, z, yaw, load) {
  const r = w.rng;
  Object.assign(a, {
    on: true, who, life: a.life + 1, x, z, yaw, v: 0, load, act: 0, until: 0, at: '', to: '', path: null, wait: 0, chase: -1, crack: -1, rite: 0, touch: 0, sock: 0,
    // An ant that arrives in the middle of a drum does not answer this one any more.
    rited: w.ring?.id ?? 0,
    pace: r.range(0.95, 1.05), react: Math.max(0.12, r.gauss(...RING.react)), side: 0.35 + r.gauss(0, 0.35), pause: w.t + r.range(3, 14), phase: r.range(0, 6.28), freq: r.range(1.6, 3.4), amp: r.range(0.08, 0.2), greet: w.t + r.range(2, 8),
  });
  return a;
}
export const freeAnt = (w) => {
  // A random place in the list: a fixed order would tell who is new.
  const free = w.ants.filter((a) => !a.on);
  return free.length ? w.rng.pick(free) : null;
};
/** How many real ants should be about now. */
export const wanted = (w) => {
  const full = CROWD[Math.max(0, Math.min(CROWD.length - 1, w.count - 1))], k = Math.max(0, w.t / w.len - ROUND.thinAt) / (1 - ROUND.thinAt);
  return Math.round(full * (1 - (1 - w.rules.thinTo) * Math.min(1, k * 1.15)));
};
/** The small sway every ant and every suit has, added to the direction somebody wants to walk in. */
export const sway = (w, a) => Math.sin(w.t * a.freq + a.phase) * a.amp;

export function goTo(w, a, key) {
  a.to = key;
  a.path = w.hall.route(a.x, a.z, key, a.side);
  // Nobody stops on the exact same point of a place.
  if (!key.startsWith('crack')) {
    const p = a.path.at(-1), q = w.rng.range(0, 6.28), d = w.rng.range(0.3, 1.5), e = [p[0] + Math.cos(q) * d, p[1] + Math.sin(q) * d];
    if (w.hall.field(...e) > 0.6) a.path[a.path.length - 1] = e;
  }
}
/** One step of walking along the path with an ant's habits. Returns true on arrival. Fills w.wish. */
export function walk(w, a, dt) {
  const wish = w.wish;
  wish.x = wish.z = wish.speed = 0;
  if (!a.path?.length) return true;
  const [gx, gz] = a.path[0], last = a.path.length === 1, d = Math.hypot(gx - a.x, gz - a.z);
  if (d < (last ? (a.to.startsWith('crack') ? 0.5 : 0.45) : 0.8)) {
    a.path.shift();
    return !a.path.length;
  }
  if (w.t > a.pause) {
    // Antennae up: a short stop for no reason.
    if (w.t > a.pause + 0.3 + (a.phase % 1) * 0.6) a.pause = w.t + w.rng.range(5, 16);
    return false;
  }
  const yaw = Math.atan2(gx - a.x, gz - a.z) + sway(w, a) * Math.min(1, d);
  wish.x = Math.sin(yaw);
  wish.z = Math.cos(yaw);
  wish.speed = MOVE.walk * a.pace;
  return false;
}

/** The decision of a real ant for this step. Result in w.wish. */
export function think(w, a, dt) {
  const wish = w.wish, r = w.rng;
  wish.x = wish.z = wish.speed = 0;
  if (a.chase >= 0) {
    const bug = w.people[a.chase];
    if (!bug || bug.state !== 'bare' || w.t > a.until) {
      a.chase = -1;
      a.act = 0;
      a.path = null;
    } else {
      wish.x = bug.x - a.x;
      wish.z = bug.z - a.z;
      wish.speed = MOVE.chase;
      return;
    }
  }
  if (a.act) return; // busy: work, hush, bow, greet, squeeze
  if (a.wait > 0) return void (a.wait -= dt);
  if (!a.path) {
    const from = a.at.startsWith('crack') ? 'crack' : a.at || (a.load === SUGAR ? 'pantry' : 'garden');
    let [to, load] = pick(r, DUTY[from]);
    if (from !== 'crack' && a.at && a.load !== load) (a.load = load), work(w, a);
    if (to === 'crack') to = a.load === SUGAR ? 'queen' : nearCrack(w, a);
    goTo(w, a, to);
    if (r.chance(a.load === SUGAR ? STRAY_SUGAR : STRAY)) detour(w, a);
    return;
  }
  if (r.chance(dt * 0.012) && !a.load) return void ((a.path = null), (a.at = 'garden')); // forgot what it wanted
  if (w.t > a.greet) greet(w, a);
  if (a.act || !walk(w, a, dt)) return;
  a.at = a.to;
  a.path = null;
  if (a.to.startsWith('crack')) return void squeeze(w, a, +a.to.slice(5));
  if (a.load) (a.load = NONE), work(w, a);
  a.wait = r.range(0.7, 2.1);
}
/** Start of a round: this ant is already on its way with something. */
export function busy(w, a) {
  const from = w.rng.pick(['pantry', 'pantry', 'queen', 'nursery', 'garden', 'garden']);
  const [to, load] = pick(w.rng, DUTY[from]);
  a.at = from;
  a.load = load;
  goTo(w, a, to === 'crack' ? nearCrack(w, a) : to);
}
function pick(r, rows) {
  let left = r() * rows.reduce((s, x) => s + x[2], 0);
  for (const x of rows) if ((left -= x[2]) < 0) return x;
  return rows[0];
}
/** One of the nearest cracks, measured on foot. */
export function nearCrack(w, a) {
  const by = w.hall.cracks.map((_, i) => ['crack' + i, w.hall.way(a.x, a.z, 'crack' + i)]).sort((p, q) => p[1] - q[1]);
  return by[w.rng.chance(0.6) ? 0 : w.rng.int(1, by.length - 1)][0];
}
function detour(w, a) {
  const c = w.rng.int(0, w.hall.cracks.length - 1), m = mouth(w.hall, c, 1.6);
  if (w.hall.field(m.x, m.z) < 0.6 || !a.path) return;
  const to = a.to, first = w.hall.route(a.x, a.z, 'crack' + c, a.side).slice(0, -1);
  a.path = [...first, [m.x, m.z], ...w.hall.route(m.x, m.z, to, a.side)];
}
export function work(w, a, seconds = SUIT.work) {
  a.act = ACT.work;
  a.until = w.t + seconds;
}
/** Into the wall. Crumbs do not fit through at once: the more of them, the longer a behind wiggles in the crack. */
export function squeeze(w, a, crack) {
  a.act = ACT.squeeze;
  a.until = w.t + SUIT.squeeze + SUIT.stuck[CRUMBS[a.load]];
  a.crack = crack;
}
/** Two ants that meet touch antennae. Suits join in by themselves: nobody should be found because of a missing button. */
function greet(w, a) {
  for (const b of w.ants) {
    if (!b.on || b === a || b.act || b.chase >= 0 || w.t < b.greet) continue;
    const dx = b.x - a.x, dz = b.z - a.z, q = dx * dx + dz * dz;
    if (q > 1.1 || q < 0.2 || Math.abs(wrap(Math.atan2(dx, dz) - a.yaw)) > 0.7 || Math.abs(wrap(a.yaw - b.yaw)) < 2.2) continue;
    a.greet = w.t + w.rng.range(7, 20);
    b.greet = w.t + w.rng.range(7, 20);
    if (w.rng.chance(0.6)) return;
    for (const c of [a, b]) (c.act = ACT.greet), (c.until = w.t + 0.55);
    return;
  }
}
