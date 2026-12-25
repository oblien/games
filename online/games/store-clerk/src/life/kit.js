// Small helpers for everything in life/*. All memory lives in S.life (plain data), see freshLife().
import { CS, NS, PHASE } from '../protocol.js';
import { NPCS, isShopper } from '../data/people.js';
import { DAYS } from '../data/shift.js';
import { fact } from '../sim/emit.js';
import { clerkOf, dist, nextId } from '../sim/state.js';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const gap = (x, z, b) => Math.hypot(b.x - x, b.z - z);
export const isOpen = (S) => S.round.phase === PHASE.OPEN;
/** The store is running or has just closed its doors: money and slips count. */
export const counts = (S) => S.round.phase === PHASE.OPEN || S.round.phase === PHASE.CLOSING;
/** Seconds since the doors opened, and until they close. */
export const since = (S) => (S.t - S.round.opensAt) / 1000;
export const left = (S) => (S.round.closesAt - S.t) / 1000;
/** Which day's numbers apply: patience, kinds of shoppers. Versus modes borrow a busy weekday. */
export const dayOf = (S) => DAYS[S.round.mode === 'team' ? S.round.day : S.round.mode === 'month' ? 2 : 1] ?? DAYS[0];
export const dayIndex = (S) => (S.round.mode === 'team' ? S.round.day : S.round.mode === 'month' ? 2 : 1);
/** The team whose floor this is. In one-store maps always 0. */
export const teamAt = (S, x) => (S.layout.teams === 2 && x >= S.layout.w / 2 ? 1 : 0);
export const teams = (S) => (S.round.mode === 'rival' ? [0, 1] : [0]);
export const doorOf = (S, team = 0) => S.layout.doors.find((d) => d.team === team) ?? S.layout.doors[0] ?? null;
/** Clerks who are really there: not asleep and not offline. */
export const awake = (c) => c.st !== CS.NAP && c.st !== CS.AWAY;
/** Can this clerk hold GRAB for something right now (apologise, fix)? */
export const canHelp = (S, c) => c.st === CS.WALK && !c.hold && !!((S.inputs[c.id]?.b ?? 0) & 1);
export const shoppers = (S) => S.npcs.filter((n) => isShopper(n.kind));

/** A new person or animal. The brain b belongs to whoever steps this kind. */
export function addNpc(S, kind, x, z, b = {}) {
  const n = { id: nextId(S, 'npc'), kind, x, y: 0, z, yaw: 0, vx: 0, vz: 0, st: NS.WALK, stT: 0, mood: 7, want: 0, ask: false, bag: 0, by: -1, b: { mode: 'enter', nav: {}, ...b } };
  S.npcs.push(n);
  return n;
}
export function removeNpc(S, n) {
  const k = S.npcs.indexOf(n);
  if (k >= 0) S.npcs.splice(k, 1);
  for (const c of S.clerks) if (c.hold && c.hold.k === 25 && c.hold.a === n.id) c.hold = null; // HOLD.NPC
}
export const speedOf = (n) => NPCS[n.kind]?.speed ?? 3;

/** Money for the store. The private fact lets score.js write the receipt. */
export function cashIn(S, team, n, by = -1, why = '') {
  const was = S.cash[team];
  S.cash[team] = clamp(Math.round(was + n), 0, 16000);
  fact(S, 'cash', { by, n: S.cash[team] - was, why, team });
}

/** The closest of a list to a spot, or null. */
export function closest(list, spot, max = Infinity, ok = null) {
  let best = null, near = max;
  for (const e of list) {
    const d = Math.hypot(e.x - spot.x, e.z - spot.z);
    if (d < near && (!ok || ok(e))) (near = d), (best = e);
  }
  return best;
}
/** Number on the sign of the aisle next to a spot, for the loudspeaker and the jobs. */
export const aisleAt = (S, x, z) => closest(S.layout.racks, { x, z })?.aisle ?? 1;

/** Do something later. Plain data, so it survives a save: runLater() in index.js looks the name up in its table. */
export const later = (S, seconds, name, data = {}) => S.life.later.push([Math.round(S.t + seconds * 1000), name, data]);

/** Yaw from a towards b, 0 looks along +z. */
export const look = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
/** Is b inside the view cone of a? */
export function inCone(a, b, degrees, sight) {
  const d = dist(a, b);
  if (d > sight) return false;
  if (d < 0.6) return true;
  let turn = Math.abs(look(a, b) - a.yaw) % (Math.PI * 2);
  if (turn > Math.PI) turn = Math.PI * 2 - turn;
  return turn <= (degrees * Math.PI) / 360;
}
/** A clerk to talk about, for lines that need a name when nobody did it. */
export const anybody = (S) => (S.clerks.length ? S.rng.pick(S.clerks).id : -1);
export const nameable = (S, id) => (clerkOf(S, id) ? id : -1);

/** The whole private memory. saveLife() in save.js knows how to make it small. */
export const freshLife = () => ({
  v: 1,
  later: [], // [time, name, data]
  q: [], // facts of this step that trouble, boss and shoppers react to at the end of it
  flow: { on: false, days: 0, single: false, votes: {}, line: 0, repeat: -1, shut: -1, best: {} },
  dir: null, // director.js
  boss: null, // boss.js
  vans: [], vanId: 0, truck: null, leak: null, fuse: null, fights: [], // trouble.js
  happy: [0, 0], rating: [3, 3], owed: 0,
  stats: {}, week: {}, blames: [], tally: null, // score.js
  values: {}, // clerk id -> dollars, shared
  jobs: { next: 1, ids: {}, at: 0, claims: {} }, // jobs.js
  say: { at: -9000, wait: [], used: [], last: '' }, // speaker.js
  bots: {}, people: {}, // bots.js, crew.js
});
