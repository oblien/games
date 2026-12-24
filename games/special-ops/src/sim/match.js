// match.js: the match. Slots and seats, spawning, the check of every position and every shot a
// page reports, damage, death, score, rounds, and what each seat is shown. The shapes of an input
// and of a view are fixed by docs/PROTOCOL.md; this file is written against it.
//
// Exports (rules_entry.js calls the first five, bots.js the rest):
//   mt_init(seats, rng, context) -> state
//   mt_begin(state, inputs, ms, rng, seats)   time, seats coming and going, round changes, every seat's input
//   mt_end(state, ms, rng)                    timers: reload, health, respawn of bots, the round's clock
//   mt_view(state, seat) -> view              mt_done(state) -> result or null
//   mt_live(state) -> boolean                 a round is being played (not the 12 s between two)
//   mt_botRound(state, slot)                  a bot fires one round: ammunition, noise, the end of protection
//   mt_fire(state, slot, ox,oy,oz, dx,dy,dz, pellet) -> the slot hit or -1
//                                             one trace of a bot's round against the world and the actors
//   mt_reload(state, slot) -> boolean         starts a reload of the weapon in hands
//   mt_zone(relY, eyeH) -> ZONE_*             the zone of a hit relY above the feet of a body whose eye is eyeH up
//   mt_eyeH(body) -> eye above the feet
//   mt_foe(state, a, b) -> boolean            actors a and b fight each other (in ffa everybody does)
//   MT_* constants (the ones a page may want are MT_RESPAWN_MS, MT_EVENT_MS, MT_SHOT_EVENT_MS)
//
// state (plain JSON; the host saves and restores it at any tick):
//   v 1, map, t (ms), tk (ticks), ts (team size), n (slots = 2 * ts)
//   md 0 team deathmatch, 1 free-for-all (every actor fights every other; a.team only says which
//   half of the slots it is in)
//   off 1 offline, priv 1 private room, skill 0..3, stand 1: bots only stand, sup: supply a seat starts with
//   nb 1: a room made with bots off: only people play, a slot nobody holds stays empty (no bot is put in it)
//   cap: places the match plays with (a room made in the menu: the number it was made for; an odd number leaves the
//   last slot of the second half closed: nobody, bot or person, plays it); hl: health level, % of full health
//   (25 | 50 | 100 | 150 | 200 | 300), 0: headshots only (only a hit to the head counts, and it kills)
//   vo [[map, md, hl], ...] the five ways to play the next round, voted on between two rounds (null while a round is
//   played); vv { seat: option } the votes
//   lk 1: a room with a password; pw its hash ('' until the first seat sends one; never in a view);
//   ok { seat: 1 } the seats let in; pq { seat: t } seats here and not let in, since when
//   sc [a, b]            team kills; in ffa the kills of the leader and of the runner-up
//   rd { n, ph, t0, end, goal, win, age, wt }   round number, phase (0 live, 1 over), when the phase began,
//                        when it ends (-1: never), kill goal (0: none), winner, ms the match was
//                        "already running" when it began (the offline start score); wt 1: a room with bots off
//                        waits for its second person (no clock; the round starts from nothing when they come)
//   next                 the map a private room's first seat asked for, or ''
//   res                  what mt_done returns while the round is over
//   eid, ev, evx         last event id, the events, the time each one is dropped
//   seats { seat: slot } hm [people in team 0, people in team 1]
//   rs [[x, z, t], ...]  where somebody was put in the last 8 s
//   ck, ckr, sg          the bots' search (bots.js): when each side last saw into each cell of the
//                        map, the round that was made for, when each side last saw each slot
//   a [actor, ...]       one per slot:
//     team, seat (0: a bot), nm (bot name), gT (when its seat went missing, 0: here)
//     alive, b (the body of move.js; for a person only x, y, z, vx, vy, vz, on, cr are kept up)
//     yw, pt, fl (stance bits as in an input's f), w (weapon in hands 0 | 1), wi, wT (time of the last switch)
//     hp, ar (armour points), am (a bot's armour factor), hurtT, by (last attacker), asl, asT (assist list, last hit)
//     lo (loadout carried), wl (loadout wished), su (supply), mg [rounds, rounds], rlT, rlA, rlD (reload:
//     ends, rounds in at, rounds are in), tb (fire-rate credit, ms), pl, plw, pli (pellets left of the round
//     being reported, its weapon, the pellet's number), sa (highest shot id handled), sf (rounds fired), shT
//     fxn, fxT, pT0 (position refusals, time of the last, time of the last accepted position)
//     ld (0 from a person's spawn until the page reports from the spawn place: what it sends before is stale)
//     sn, st (spawn count, where), pT (protected until), dT (died at), rT (may come back at), dd, dx, dz (where it fell)
//     ss (spawns of its seat this round: the first is the drop from above), dr (1: the latest spawn was that drop),
//     spT (when the latest spawn was)
//     lnx, lnz (where a lean puts the head and the eye, from the body's axis; 0, 0 upright)
//     dep, rl (the input's counters as last seen), k, d, as, pts
//     h, hi (the last 0.4 s of positions: x, y, z, eye height; next index), bot (the brain of bots.js, or null)

import {
  BODY_R, BODY_H, BODY_H_CROUCH, EYE_H, EYE_H_CROUCH, SPEED_SPRINT, JUMP_SPEED, FALL_SPEED_MAX,
  SURF_FLESH, HIT_BODY_R, HIT_HEAD_R, HIT_NECK, HIT_CROWN, HIT_LEG, ZONE_HEAD, ZONE_BODY, ZONE_LIMB,
} from './const.js';
import { mx_round3, mx_wrap, mx_yawTo } from './mathx.js';
import { MAPS, MAP_ORDER } from './maps/index.js';
import { getWorld, rayWorld, rayBullet, bulletLeftAt, losClear, bodyFits } from './world.js';
import { newBody } from './move.js';
import { getNav, navStart } from './nav.js';
import { WP_ARMOUR, WP_SUPPLY, WP_HEALTH, WP_DEFAULT_LOADOUT, WP_BOT_LOADOUTS, wp_index, wp_stats, wp_validLoadout, wp_damage } from './weapons.js';
import { nm_make } from './names.js';

export const MT_VERSION = 1;
export const MT_TEAM_ONLINE = 4;
export const MT_TEAM_MAX = 6;
export const MT_TEAM_ROOM_MAX = 6;         // a room made in the menu for up to 12 people: 6 a side
const MT_STOOP = 0.18;                      // m: see mt_stoop
export const MT_TEAM_KILLS = 3;                // after this many team kills a person's rounds at their own side hurt them instead
export const MT_SCORE_TEAMKILL = -100;
export const MT_GOAL = 40;                 // team kills that win an online round
export const MT_GOAL_FFA = 30;             // kills of one actor that win an online free-for-all round
export const MT_ROUND_MS = 600000;         // or ten minutes
export const MT_OVER_MS = 25000;           // between two rounds: the last moments slowed, the result, the best three
                                           // players, then the vote on the next round with the board
export const MT_HEALTH_LEVELS = [25, 50, 100, 125, 150, 200, 300, 0];   // a match's health: % of full; 0 headshots only
export const MT_RESPAWN_MS = 3000;         // the original's 3.0 s from death to coming back
export const MT_PROTECT_MS = 1000;         // a bot cannot be hurt for this long after it is put down
export const MT_PROTECT_SEAT_MS = 4000;    // a person's first spawn of a round: the 3 s drop-in and the original's 1 s after landing,
export const MT_PROTECT_BACK_MS = 1500;    // every later spawn of a person, which is on the ground at once;
export const MT_PROTECT_MOVE = 1.0;        // both ended at once by walking this far or by firing
export const MT_PW_MAX = 128;              // longest password hash taken from an input
export const MT_LOCK_MS = 3000;            // a seat of a room with a password that is not let in by then is told so (lk)
export const MT_LEAN_OFF = 0.5;            // m: a full lean puts the head (and the eye) this far to the side
export const MT_LEAVE_MS = 5000;           // a slot whose seat is gone becomes a bot again after this
export const MT_EVENT_MS = 1200;           // how long an event is repeated
export const MT_SHOT_EVENT_MS = 300;       // a shot is only drawn: a lost one costs a tracer
export const MT_VIEW_SHOTS = 18;           // most shot events in one view (the newest are kept)
export const MT_SHOTS_PER_INPUT = 24;
export const MT_HISTORY = 9;               // positions kept per actor: now and the 0.4 s before
export const MT_HIT_NEAR = 0.9;            // a claimed hit must be this near the victim at some kept moment
export const MT_LATE_HIT_MS = 200;         // a hit on somebody who died this long ago is nobody's fault
export const MT_LOS_GRACE = 0.3;
export const MT_ORIGIN_MAX = 1.5;          // a shot may start this far from where the room has the shooter's eye
export const MT_RELOAD_GRACE_MS = 250;     // a page's reload may end this much before the room's
export const MT_SWITCH_GRACE_MS = 600;     // a round fired just before a weapon switch still counts
export const MT_RAISE_GRACE_MS = 100;      // a round after a sprint may come this much before the weapon's raise time
export const MT_RATE_GRACE = 1.05;
export const MT_SPEED_GRACE = 1.5;         // a reported step may be this many times the fastest pace
export const MT_STEP_GRACE = 0.5;          // plus this many metres
export const MT_FIT_GRACE = 0.15;
export const MT_STALL_S = 1.5;             // time without an accepted position that still buys distance
export const MT_FIX_QUIET_MS = 400;        // one correction per this long: the page needs a round trip to obey
export const MT_KIT_NEAR = 3.5;            // bomb: a new loadout is put on at once this near the place of the spawn (the page says 3 m)
export const MT_LAND_NEAR = 2;             // a person's first report after a spawn must come from this near the place,
export const MT_LAND_MS = 3000;            // or be older than this, to be looked at
export const MT_REGEN_WAIT_MS = 3000;      // the original: health comes back 3 s after the last hit,
export const MT_REGEN_PER_S = 20;          // at 20 points a second (its rate at 60 frames a second)
export const MT_ASSIST_MS = 5000;
export const MT_SCORE_KILL = 100;
export const MT_SCORE_HEAD = 150;
export const MT_SCORE_ASSIST = 25;
export const MT_TEAM_ARMOR = 0.6;          // offline, the armour of the bots on a person's side (TeamArmorScale)
export const MT_START_MS = 8000;           // for this long after a round began, people come in at their team's starts
export const MT_PEOPLE_MIN = 2;            // a room with bots off plays a round with this many people in it
export const MT_FL_UP = 2048;              // view flag of a gun that is up: it fired a moment ago, or a bot has somebody before it
const MT_UP_MS = 900;
export const MT_FL_EMPTY = 1024;           // view flag of a slot nobody plays in a room with bots off

const MT_FAR = 1e9;
const MT_PAST = -1e7;                      // "long ago" for a time stamp (never undefined: the state is JSON)
// A room made in the menu: r-<map>-<t|f|b|l>-<seats>-<l|o>[-n][-h<level>]-<id> (b the bomb, short; l long; n: bots off; h25, h50, h150, h200,
// h300: the health level, hs: headshots only; without it, 100 %)
// s0..s3: a squad's own match, everybody in it on the first side (a free-for-all has no sides), the bots at that level.
const MT_ROOM_RE = /^r-([a-z0-9_]+)-([tfbl])-([0-9]{1,2})-([lo])-(?:(n)-)?(?:h(25|50|125|150|200|300|s)-)?(?:s([0-3])-)?([a-z0-9]{6})$/;
const mt_placeCache = {};
const mt_hit = { t: 0, nx: 0, ny: 0, nz: 0, i: 0, surf: 0, left: 1, np: 0, pass: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
const mt_pick = { x: 0, y: 0, z: 0, yaw: 0 };
const mt_tmp3 = [0, 0, 0];
let mt_hitY = 0;

function mt_hasMap(id) {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(MAPS, id);
}

// A health level as the match keeps it: one of MT_HEALTH_LEVELS, anything else the usual 100.
function mt_level(v) {
  const n = typeof v === 'string' && v !== '' ? +v : v;
  return typeof n === 'number' && MT_HEALTH_LEVELS.indexOf(n) >= 0 ? n : 100;
}

// Whether slot i is played at all: a room made for an odd number of places leaves its last slot closed.
export function mt_open(state, i) {
  const cap = state.cap;
  return !(cap > 0) || i < cap;
}

function mt_int(rng, a, b) {
  return a + Math.min(b - a, Math.floor(rng() * (b - a + 1)));
}

export function mt_eyeH(b) {
  return EYE_H + (EYE_H_CROUCH - EYE_H) * b.cr;
}

// A body on the move is drawn bent over (actors/soldier.js `hunch`): its head is this much lower for the rounds that
// come at it, from its ground speed. What it sees from stays where it was.
export function mt_stoop(speed, cr) {
  const m = speed < 0.3 ? 0 : speed > 1.2 ? 1 : (speed - 0.3) / 0.9;
  return m * MT_STOOP * (1 - 0.65 * cr);
}

// the height of the hit zones of an actor now: what its last step wrote
function mt_hitH(a) {
  return a.h.length ? a.h[((a.hi + MT_HISTORY - 1) % MT_HISTORY) * 4 + 3] || mt_eyeH(a.b) : mt_eyeH(a.b);
}

export function mt_zone(relY, eyeH) {
  if (relY >= eyeH - HIT_NECK) return ZONE_HEAD;
  if (relY < eyeH * HIT_LEG) return ZONE_LIMB;
  return ZONE_BODY;
}

export function mt_live(state) {
  return state.rd.ph === 0;
}

export function mt_foe(state, a, b) {
  return a !== b && (state.md === 1 || a.team !== b.team);
}

// What a room's pool says: { map, md, seats (0: not a room made in the menu), lk, nb, hl }. A public pool
// is '<map>' (team deathmatch) or '<map>-ffa', always with bots; a room made in the menu is
// 'r-<map>-<t|f>-<seats>-<l|o>[-n][-h<level>]-<id>', n: bots off. A map this build does not know is the first of MAP_ORDER.
function mt_parsePool(pool) {
  const out = { map: MAP_ORDER[0], md: 0, seats: 0, lk: 0, nb: 0, hl: 100, bg: 4, sq: -1 };
  if (typeof pool !== 'string' || pool === '' || pool.length > 64) return out;
  let map = pool;
  const room = MT_ROOM_RE.exec(pool);
  if (room) {
    map = room[1];
    out.md = room[2] === 'f' ? 1 : room[2] === 't' ? 0 : 2;
    if (room[2] === 'l') out.bg = 7;
    const seats = +room[3];
    out.seats = seats < 2 ? 2 : seats > 2 * MT_TEAM_ROOM_MAX ? 2 * MT_TEAM_ROOM_MAX : seats;
    out.lk = room[4] === 'l' ? 1 : 0;
    out.nb = room[5] === 'n' ? 1 : 0;
    if (room[6]) out.hl = room[6] === 's' ? 0 : +room[6];
    if (room[7]) out.sq = +room[7];
  } else if (pool.length > 4 && pool.slice(-4) === '-ffa') {
    map = pool.slice(0, -4);
    out.md = 1;
  } else if (pool.length > 5 && pool.slice(-5) === '-bomb') {
    map = pool.slice(0, -5);
    out.md = 2;
  }
  if (mt_hasMap(map)) out.map = map;
  return out;
}

// In ffa the "team scores" are the kills of the leader and of the runner-up.
function mt_ffaScore(state) {
  let k0 = 0;
  let k1 = 0;
  for (let i = 0; i < state.n; i++) {
    const k = state.a[i].k;
    if (k > k0) {
      k1 = k0;
      k0 = k;
    } else if (k > k1) {
      k1 = k;
    }
  }
  state.sc = [k0, k1];
}

// The slot with the most kills (then points), or -1 when two share the top.
function mt_ffaLeader(state) {
  let best = -1;
  let tie = false;
  for (let i = 0; i < state.n; i++) {
    const a = state.a[i];
    if (best < 0) {
      best = i;
      continue;
    }
    const b = state.a[best];
    const c = (a.k - b.k) || (a.pts - b.pts);
    if (c > 0) {
      best = i;
      tie = false;
    } else if (c === 0) {
      tie = true;
    }
  }
  return tie ? -1 : best;
}

// ---- events ----

export function mt_event(state, e, life) {
  e[0] = ++state.eid;
  state.ev.push(e);
  state.evx.push(state.t + life);
}

function mt_dropEvents(state) {
  const ev = state.ev;
  const evx = state.evx;
  const t = state.t;
  let k = 0;
  for (let i = 0; i < ev.length; i++) {
    if (evx[i] >= t) {
      if (k !== i) {
        ev[k] = ev[i];
        evx[k] = evx[i];
      }
      k++;
    }
  }
  ev.length = k;
  evx.length = k;
}

// ---- places ----

function mt_addPlace(list, nav, x, y, z, yaw) {
  if (navStart(nav, x, y, z, mt_tmp3) < 0) return;
  list.x.push(mt_tmp3[0]);
  list.y.push(mt_tmp3[1]);
  list.z.push(mt_tmp3[2]);
  list.yaw.push(yaw);
  list.n++;
}

function mt_newList() {
  return { n: 0, x: [], y: [], z: [], yaw: [] };
}

// Where people are put on a map: its own list of places when it has one, else the nodes of the
// walkable graph on a 2 m lattice; and each team's starts. Made once per map and kept.
function mt_places(mapId) {
  let pc = mt_placeCache[mapId];
  if (pc) return pc;
  const world = getWorld(mapId);
  const nav = getNav(mapId);
  const def = world.def;
  const all = mt_newList();
  const bounds = def.bounds;
  const cx = (bounds.min[0] + bounds.max[0]) / 2;
  const cz = (bounds.min[2] + bounds.max[2]) / 2;
  const sp = def.spawns || [];
  for (let i = 0; i < sp.length; i++) mt_addPlace(all, nav, sp[i][0], sp[i][1], sp[i][2], sp[i][3] || 0);
  if (all.n < 8) {
    for (let i = 0; i < nav.n; i++) {
      if (nav.reg[i] !== nav.main) continue;
      const x = nav.x[i];
      const z = nav.z[i];
      if ((Math.round(x) & 1) !== 0 || (Math.round(z) & 1) !== 0) continue;
      if (!bodyFits(world, x, nav.y[i], z, BODY_R, BODY_H)) continue;
      all.x.push(x);
      all.y.push(nav.y[i]);
      all.z.push(z);
      all.yaw.push(mx_yawTo(cx - x, cz - z));
      all.n++;
    }
  }
  const starts = [mt_newList(), mt_newList()];
  const sa = def.spawnsA || [];
  const sb = def.spawnsB || [];
  for (let i = 0; i < sa.length; i++) mt_addPlace(starts[0], nav, sa[i][0], sa[i][1], sa[i][2], sa[i][3] || 0);
  for (let i = 0; i < sb.length; i++) mt_addPlace(starts[1], nav, sb[i][0], sb[i][1], sb[i][2], sb[i][3] || 0);
  if (all.n === 0) {
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < starts[s].n; i++) {
        all.x.push(starts[s].x[i]);
        all.y.push(starts[s].y[i]);
        all.z.push(starts[s].z[i]);
        all.yaw.push(starts[s].yaw[i]);
        all.n++;
      }
    }
  }
  if (all.n === 0) {
    all.x.push(cx);
    all.y.push(def.floorY || 0);
    all.z.push(cz);
    all.yaw.push(0);
    all.n = 1;
  }
  // Free-for-all: every spawn point of the map, the teams' starts too (one of two that nearly meet).
  const ffa = mt_newList();
  const lists = [all, starts[0], starts[1]];
  for (let l = 0; l < 3; l++) {
    const src = lists[l];
    for (let i = 0; i < src.n; i++) {
      let dup = false;
      for (let k = 0; k < ffa.n && !dup; k++) {
        const dx = ffa.x[k] - src.x[i];
        const dz = ffa.z[k] - src.z[i];
        dup = dx * dx + dz * dz < 1 && Math.abs(ffa.y[k] - src.y[i]) < 1;
      }
      if (dup) continue;
      ffa.x.push(src.x[i]);
      ffa.y.push(src.y[i]);
      ffa.z.push(src.z[i]);
      ffa.yaw.push(src.yaw[i]);
      ffa.n++;
    }
  }
  pc = { all, starts, ffa };
  mt_placeCache[mapId] = pc;
  return pc;
}

// A living enemy of `a` sees the point (x, y + 1.0) or (x, y + 1.7) from within `reach` metres.
function mt_seenAt(state, world, a, x, y, z, reach) {
  const r2 = reach * reach;
  for (let i = 0; i < state.n; i++) {
    const p = state.a[i];
    if (!p.alive || !mt_foe(state, p, a)) continue;
    const b = p.b;
    const dx = b.x - x;
    const dz = b.z - z;
    if (dx * dx + dz * dz > r2) continue;
    const ey = b.y + mt_eyeH(b);
    if (losClear(world, b.x, ey, b.z, x, y + 1.0, z) || losClear(world, b.x, ey, b.z, x, y + 1.7, z)) return true;
  }
  return false;
}

// One of the team's starts, while a round is young: free, unseen and not next to an enemy
// (the original's PickStart). False when no start is that.
function mt_pickStart(state, world, a, rng) {
  const list = mt_places(state.map).starts[a.team];
  const safe = [];
  for (let k = 0; k < list.n; k++) {
    const x = list.x[k];
    const y = list.y[k];
    const z = list.z[k];
    let ok = true;
    for (let i = 0; i < state.n && ok; i++) {
      const p = state.a[i];
      if (!p.alive || p === a) continue;
      const dx = p.b.x - x;
      const dz = p.b.z - z;
      const d2 = dx * dx + dz * dz;
      if (d2 < 0.81 || (p.team !== a.team && d2 < 144)) ok = false;
    }
    if (ok && !mt_seenAt(state, world, a, x, y, z, 45)) safe.push(k);
  }
  if (!safe.length) return false;
  const k = safe[Math.min(safe.length - 1, Math.floor(rng() * safe.length))];
  mt_pick.x = list.x[k];
  mt_pick.y = list.y[k];
  mt_pick.z = list.z[k];
  mt_pick.yaw = list.yaw[k];
  return true;
}

// Where somebody comes back (the original's PickRespawn, as it was meant: section 5.3 and 5.4 of
// the match spec): nobody on it, out of every living enemy's sight, far from them, not where
// somebody was just put, not where this one fell; at random among the better half of such places,
// and the best-scored place when there is none.
function mt_pickPlace(state, world, a, rng) {
  const list = mt_places(state.map).all;
  const t = state.t;
  const rs = state.rs;
  const safe = [];
  const score = [];
  let best = -MT_FAR;
  let bestCount = 0;
  for (let k = 0; k < list.n; k++) {
    const x = list.x[k];
    const y = list.y[k];
    const z = list.z[k];
    let recent = false;
    for (let i = 0; i < rs.length && !recent; i++) {
      const r = rs[i];
      const dx = r[0] - x;
      const dz = r[1] - z;
      if (t - r[2] <= 6000 && dx * dx + dz * dz < 4.84) recent = true;
    }
    let nearest = MT_FAR;
    let taken = false;
    for (let i = 0; i < state.n; i++) {
      const p = state.a[i];
      if (!p.alive || p === a) continue;
      const dx = p.b.x - x;
      const dz = p.b.z - z;
      const d2 = dx * dx + dz * dz;
      if (d2 < 1.96) taken = true;
      if (p.team !== a.team && d2 < nearest) nearest = d2;
    }
    nearest = Math.sqrt(nearest);
    let fromFall = MT_FAR;
    if (a.dd) {
      const dx = a.dx - x;
      const dz = a.dz - z;
      fromFall = Math.sqrt(dx * dx + dz * dz);
    }
    // The sight test is the dear one: it is skipped where the place is lost anyway.
    const seen = !taken && mt_seenAt(state, world, a, x, y, z, 60);
    const s = Math.min(nearest, 60) - (taken ? 80 : 0) - (seen ? 35 : 0) - (recent ? 25 : 0) - (fromFall < 10 ? 20 : 0);
    score.push(s);
    if (!taken && !seen && !recent && nearest > 18 && fromFall > 10) safe.push(k);
    if (s > best + 1e-9) {
      best = s;
      bestCount = 1;
    } else if (s > best - 1e-9) {
      bestCount++;
    }
  }
  let k = 0;
  if (safe.length > 0) {
    safe.sort((l, r) => score[r] - score[l]);
    const among = Math.min(safe.length, (safe.length >> 1) + 1);
    k = safe[Math.min(among - 1, Math.floor(rng() * among))];
  } else {
    // With nobody about every place scores the same: one of the equals, not always the first.
    let want = Math.min(bestCount - 1, Math.floor(rng() * bestCount));
    for (let i = 0; i < list.n; i++) {
      if (score[i] > best - 1e-9) {
        if (want === 0) {
          k = i;
          break;
        }
        want--;
      }
    }
  }
  mt_pick.x = list.x[k];
  mt_pick.y = list.y[k];
  mt_pick.z = list.z[k];
  mt_pick.yaw = list.yaw[k];
}

// Free-for-all: of every spawn point of the map, the one farthest from the nearest living actor
// (everybody is an enemy). A point somebody stands on or was put on in the last 6 s only when
// there is no other; equals are drawn by lot.
function mt_pickFfa(state, a, rng) {
  const list = mt_places(state.map).ffa;
  const t = state.t;
  const rs = state.rs;
  let best = -MT_FAR;
  let count = 0;
  let k = 0;
  for (let p = 0; p < list.n; p++) {
    const x = list.x[p];
    const z = list.z[p];
    let nearest = MT_FAR;
    for (let i = 0; i < state.n; i++) {
      const o = state.a[i];
      if (!o.alive || o === a) continue;
      const dx = o.b.x - x;
      const dz = o.b.z - z;
      const d2 = dx * dx + dz * dz;
      if (d2 < nearest) nearest = d2;
    }
    let s = nearest < MT_FAR ? Math.sqrt(nearest) : 1000;
    if (s < 1.4) s -= 2000;
    for (let i = 0; i < rs.length; i++) {
      const r = rs[i];
      const dx = r[0] - x;
      const dz = r[1] - z;
      if (t - r[2] <= 6000 && dx * dx + dz * dz < 4.84) {
        s -= 1000;
        break;
      }
    }
    if (s > best + 1e-6) {
      best = s;
      count = 1;
      k = p;
    } else if (s > best - 1e-6) {
      // one of the equals, each as likely: keep this one with chance 1 / count
      count++;
      if (rng() * count < 1) k = p;
    }
  }
  mt_pick.x = list.x[k];
  mt_pick.y = list.y[k];
  mt_pick.z = list.z[k];
  mt_pick.yaw = list.yaw[k];
}

// The bomb mode: both sides start together, every round, the attackers where team 0 starts and the defenders where
// team 1 does (the sites lie nearer to those), each slot at its own place: the map's starts, then free floor near them.
function mt_pickBomb(state, a, slot) {
  const pc = mt_places(state.map);
  if (!pc.bomb) {
    // a map may keep sheltered places for this mode, where the two sides do not see each other from the first second
    const own = getWorld(state.map).def.bombStarts;
    pc.bomb = [0, 1].map((s) => {
      if (!own) return mt_bombStarts(state.map, pc.starts[s]);
      const l = mt_newList();
      for (const p of own[s]) mt_addPlace(l, getNav(state.map), p[0], p[1], p[2], p[3]);
      return mt_bombStarts(state.map, l);
    });
  }
  const list = pc.bomb[state.bm && state.bm.at === a.team ? 0 : 1];
  const k = (slot < state.ts ? slot : slot - state.ts) % list.n;
  mt_pick.x = list.x[k];
  mt_pick.y = list.y[k];
  mt_pick.z = list.z[k];
  mt_pick.yaw = list.yaw[k];
}

function mt_bombStarts(mapId, src) {
  const nav = getNav(mapId);
  const world = getWorld(mapId);
  const out = mt_newList();
  const add = (x, y, z, yaw) => { out.x.push(x); out.y.push(y); out.z.push(z); out.yaw.push(yaw); out.n++; };
  for (let i = 0; i < src.n; i++) add(src.x[i], src.y[i], src.z[i], src.yaw[i]);
  if (!out.n) add(nav.x[0], nav.y[0], nav.z[0], 0);
  const base = out.n;
  // the nearest free floor to the middle of them, 1.7 m from anybody
  let mx = 0;
  let mz = 0;
  for (let i = 0; i < base; i++) { mx += out.x[i] / base; mz += out.z[i] / base; }
  while (out.n < MT_TEAM_MAX) {
    let best = -1;
    let bestD = 1e9;
    for (let i = 0; i < nav.n; i++) {
      if (nav.reg[i] !== nav.main || Math.abs(nav.y[i] - out.y[0]) > 0.6) continue;
      const d = (nav.x[i] - mx) * (nav.x[i] - mx) + (nav.z[i] - mz) * (nav.z[i] - mz);
      if (d >= bestD || !bodyFits(world, nav.x[i], nav.y[i], nav.z[i], BODY_R, BODY_H)) continue;
      let ok = true;
      for (let k = 0; k < out.n && ok; k++) ok = (nav.x[i] - out.x[k]) * (nav.x[i] - out.x[k]) + (nav.z[i] - out.z[k]) * (nav.z[i] - out.z[k]) > 2.9;
      if (ok) { best = i; bestD = d; }
    }
    if (best < 0) { add(out.x[out.n % base], out.y[out.n % base], out.z[out.n % base], out.yaw[out.n % base]); continue; }
    add(nav.x[best], nav.y[best], nav.z[best], out.yaw[(out.n - base) % base]);
  }
  return out;
}

// ---- actors ----

function mt_newActor(team, name) {
  return {
    team, seat: 0, nm: name, gT: 0, sl: -1, mx: -1, rk: 0, sq: 0,
    alive: 0, b: newBody(0, 0, 0), yw: 0, pt: 0, fl: 0, w: 0, wi: 0, wT: MT_PAST, sprT: MT_PAST,
    hp: 0, ar: 0, am: 1, hurtT: MT_PAST, by: -1, asl: [], asT: MT_PAST,
    lo: WP_DEFAULT_LOADOUT.slice(), wl: WP_DEFAULT_LOADOUT.slice(), su: WP_SUPPLY.start,
    mg: [0, 0], rlT: 0, rlA: 0, rlD: 0, tb: 0, pl: 0, plw: 0, pli: 0, sa: 0, sf: 0, shT: MT_PAST,
    fxn: 0, fxT: MT_PAST, pT0: 0, ld: 1,
    us: 0, inn: 0, pn: 0, df: 0,
    sn: 0, st: [0, 0, 0, 0], pT: 0, dT: MT_PAST, rT: 0, dd: 0, dx: 0, dz: 0, ss: 0, dr: 0, spT: 0, lnx: 0, lnz: 0,
    dep: 0, rl: 0, k: 0, d: 0, as: 0, tk: 0, pts: 0,
    h: [], hi: 0, bot: null,
  };
}

export function mt_spawn(state, slot, rng) {
  const a = state.a[slot];
  const world = getWorld(state.map);
  const t = state.t;
  if (state.md === 1) {
    mt_pickFfa(state, a, rng);
  } else if (state.md === 2) {
    mt_pickBomb(state, a, slot);
  } else {
    const young = t - state.rd.t0 + state.rd.age < MT_START_MS;
    if (!(young && mt_pickStart(state, world, a, rng))) mt_pickPlace(state, world, a, rng);
  }
  const x = mt_pick.x;
  const y = mt_pick.y;
  const z = mt_pick.z;
  // A person's first spawn of a round is the drop from above (the page shows it; the body is not on
  // the ground until the page says so); every later one is on the ground at once.
  const drop = a.seat && a.ss === 0 ? 1 : 0;
  if (a.seat) a.ss++;
  a.dr = drop;
  a.spT = t;
  a.b = newBody(x, y, z);
  a.yw = mx_wrap(mt_pick.yaw);
  a.pt = 0;
  a.fl = drop ? 0 : 8;
  a.lnx = 0;
  a.lnz = 0;
  a.alive = 1;
  a.hp = WP_HEALTH;
  if (a.seat) {
    a.lo = wp_validLoadout(a.wl, a.su);
    a.am = 1;
  } else {
    const idx = slot < state.ts ? slot : slot - state.ts;
    a.lo = WP_BOT_LOADOUTS[idx % WP_BOT_LOADOUTS.length].slice();
    a.am = state.off && state.md !== 1 && state.hm[a.team] > 0 ? MT_TEAM_ARMOR : 1;
  }
  a.ar = WP_ARMOUR[a.lo[3]].points;
  a.w = 0;
  a.wi = wp_index(a.lo[0]);
  a.wT = MT_PAST;
  a.sprT = MT_PAST;
  const s0 = wp_stats(a.lo, 0);
  a.mg = [s0.mag, wp_stats(a.lo, 1).mag];
  a.rlT = 0;
  a.rlA = 0;
  a.rlD = 0;
  a.tb = s0.bucket;
  a.pl = 0;
  a.plw = 0;
  a.pli = 0;
  a.sn++;
  a.st = [mx_round3(x), mx_round3(y), mx_round3(z), mx_round3(a.yw)];
  a.pT = t + (a.seat ? (drop ? MT_PROTECT_SEAT_MS : MT_PROTECT_BACK_MS) : MT_PROTECT_MS);
  a.pT0 = t;
  a.fxT = MT_PAST;
  a.ld = a.seat ? 0 : 1;
  a.by = -1;
  a.asl = [];
  a.asT = MT_PAST;
  a.hurtT = MT_PAST;
  a.shT = MT_PAST;
  a.bot = null;
  const h = [];
  for (let i = 0; i < MT_HISTORY; i++) h.push(x, y, z, EYE_H);
  a.h = h;
  a.hi = 0;
  state.rs.push([x, z, t]);
  mt_event(state, [0, 4, slot], MT_EVENT_MS);
}

export function mt_endRound(state, winner) {
  const rd = state.rd;
  if (rd.ph !== 0) return;
  rd.ph = 1;
  rd.win = winner;
  rd.t0 = state.t;
  rd.end = state.t + MT_OVER_MS;
  // The seats that hold a slot, best first. The host reads `places` as the finishing order and records place 1
  // as the round's win (mb.matches 'won'), so in team deathmatch the winning side comes first, then the points.
  const rows = [];
  for (const key in state.seats) rows.push(+key);
  rows.sort((l, r) => {
    const x = state.a[state.seats[l]];
    const y = state.a[state.seats[r]];
    const side = state.md !== 1 && winner >= 0 ? (y.team === winner ? 1 : 0) - (x.team === winner ? 1 : 0) : 0;
    return side || (y.pts - x.pts) || (y.k - x.k) || (l - r);
  });
  const scores = {};
  const kills = {};
  for (let i = 0; i < rows.length; i++) {
    const p = state.a[state.seats[rows[i]]];
    scores[rows[i]] = p.pts;
    kills[rows[i]] = p.k;
  }
  const res = { places: rows, scores };
  // An offline round is nobody's record.
  if (!state.off) res.boards = { kills_room: { label: 'Kills in one online round', values: kills } };
  res.mode = state.md === 1 ? 'ffa' : state.md === 2 ? 'bomb' : 'tdm';
  // team: the winning team (tdm); in ffa there is none, and win is the winning slot.
  res.team = state.md === 1 ? -1 : winner;
  if (state.md === 1) res.win = winner;
  res.score = [state.sc[0], state.sc[1]];
  state.res = res;
  // The vote on the next round opens now: both modes as this round was played, and this mode with the other kind
  // of health (headshots only, or back to the usual when this round was headshots only).
  state.vo = mt_voteOptions(state);
  state.vv = {};
  mt_event(state, [0, 5, 1, winner, state.sc[0], state.sc[1]], MT_EVENT_MS);
}

// The five ways to play the next round, [map, md, hl] each: this round's again first, then the other maps in the
// order after this one, with the mode turned over on some and the other kind of health (headshots only, or back to
// the usual) on the last. No two the same; with few maps the rest are made of the modes and the health.
const MT_VOTE_OPTIONS = 5;
function mt_voteOptions(state) {
  const hl = mt_level(state.hl);
  const md = state.md;
  const odd = hl === 0 ? 100 : 0;
  const at = MAP_ORDER.indexOf(state.map);
  const others = [];
  for (let k = 1; k < MAP_ORDER.length; k++) others.push(MAP_ORDER[(Math.max(0, at) + k) % MAP_ORDER.length]);
  const m = (i) => (others.length ? others[i % others.length] : state.map);
  // the two other modes
  const o1 = (md + 2) % 3;
  const o2 = (md + 1) % 3;
  const want = [
    [state.map, md, hl], [m(0), md, hl], [m(1), o1, hl], [m(2), o2, hl], [m(0), o1, odd],
    [state.map, o1, hl], [state.map, md, odd], [m(1), md, hl], [m(2), o2, hl], [state.map, o2, odd],
  ];
  const out = [];
  const seen = {};
  for (const o of want) {
    const key = o.join(':');
    if (seen[key]) continue;
    seen[key] = 1;
    out.push(o);
    if (out.length >= MT_VOTE_OPTIONS) break;
  }
  return out;
}

// The way of playing the vote chose: most votes; a tie goes to the way this round was played if it is among the
// tied, else to the first; no votes at all keep this round's way.
function mt_votePick(state) {
  const vo = state.vo;
  const count = [];
  for (let i = 0; i < vo.length; i++) count.push(0);
  for (const key in state.vv) {
    const v = state.vv[key];
    if (Number.isInteger(v) && v >= 0 && v < vo.length) count[v]++;
  }
  let best = 0;
  for (let i = 0; i < vo.length; i++) if (count[i] > best) best = count[i];
  let same = -1;
  for (let i = 0; i < vo.length; i++) if (vo[i][0] === state.map && vo[i][1] === state.md && vo[i][2] === state.hl) { same = i; break; }
  if (best === 0) return same >= 0 ? same : 0;
  if (same >= 0 && count[same] === best) return same;
  for (let i = 0; i < vo.length; i++) if (count[i] === best) return i;
  return 0;
}

// Team deathmatch after free-for-all: the people of a room may all sit in one half (free-for-all seats a person in
// the place of the bot with the lowest score, wherever it is). Before the next round they are spread over the two
// halves, by taking the place of a bot of the other half (the two slots' actors trade places).
function mt_rebalance(state) {
  if (state.sq) return;
  const hm = state.hm;
  for (let guard = 0; guard < state.n && Math.abs(hm[0] - hm[1]) > 1; guard++) {
    const from = hm[0] > hm[1] ? 0 : 1;
    const to = 1 - from;
    let si = -1;
    let bi = -1;
    for (let i = 0; i < state.n; i++) {
      const a = state.a[i];
      if (a.team === from && a.seat && si < 0) si = i;
      if (a.team === to && !a.seat && mt_open(state, i) && bi < 0) bi = i;
    }
    if (si < 0 || bi < 0) break;
    const seat = state.a[si].seat;
    const p = state.a[si];
    state.a[si] = state.a[bi];
    state.a[bi] = p;
    state.a[si].team = from;
    state.a[bi].team = to;
    state.seats[seat] = bi;
    hm[from]--;
    hm[to]++;
  }
}

// Somebody who came in with a squad and is not in the map yet trades places with a bot of the side a squad mate is on.
function mt_squadUp(state, slot) {
  const a = state.a[slot];
  if (state.md === 1 || state.sq || a.alive || a.k || a.d) return false;
  let mate = -1;
  for (let i = 0; i < state.n; i++) if (i !== slot && state.a[i].seat && state.a[i].sq === a.sq) { mate = i; break; }
  if (mate < 0 || state.a[mate].team === a.team) return false;
  const to = state.a[mate].team;
  for (let i = 0; i < state.n; i++) {
    const b = state.a[i];
    if (b.team !== to || b.seat || !mt_open(state, i) || !mt_open(state, slot)) continue;
    if (b.alive && state.bm && state.bm.bomb && state.bm.bomb.s === 0 && state.bm.bomb.c === i) continue;      // not the one with the charge
    const from = a.team;
    state.a[slot] = b;
    state.a[i] = a;
    b.team = from;
    a.team = to;
    b.alive = 0;
    b.hp = 0;
    b.bot = null;
    b.rT = state.t + 1000;
    state.seats[a.seat] = i;
    state.hm[from]--;
    state.hm[to]++;
    return true;
  }
  return false;
}

function mt_botDelay(state, slot) {
  // One bot a tick, the two sides in turn (a place is chosen against everybody already there).
  const team = slot < state.ts ? 0 : 1;
  const idx = team ? slot - state.ts : slot;
  return (idx * 2 + (team ? 0 : 1)) * 50;
}

function mt_newRound(state) {
  const rd = state.rd;
  const t = state.t;
  rd.n++;
  rd.ph = 0;
  rd.win = -1;
  rd.t0 = t;
  rd.age = 0;
  rd.end = rd.goal > 0 ? t + MT_ROUND_MS : -1;
  rd.wt = 0;
  state.sc = [0, 0];
  state.res = null;
  state.rs = [];
  state.cx = 0;
  // the vote: a private room with no vote cast keeps its own way (seat 1's wish, else the next map)
  let voted = false;
  if (state.vo) {
    let any = false;
    for (const key in state.vv) { any = true; break; }
    const o = state.priv && !any ? null : state.vo[mt_votePick(state)];
    if (o) {
      voted = true;
      if (mt_hasMap(o[0])) state.map = o[0];
      const md = o[1] === 1 || o[1] === 2 ? o[1] : 0;
      if (md !== state.md) {
        const was = state.md;
        state.md = md;
        if (was === 1) mt_rebalance(state);
      }
      state.hl = mt_level(o[2]);
      // online the goal is the mode's own; offline it is the one the person chose, whatever the mode
      if (md === 2) rd.goal = state.bg;
      else if (rd.goal > 0) rd.goal = state.off && state.g0 > 0 ? state.g0 : md ? MT_GOAL_FFA : MT_GOAL;
    }
  }
  state.vo = null;
  state.vv = {};
  state.bm = null;
  if (state.md === 2) rd.end = -1;
  if (state.priv && !voted && MAP_ORDER.length > 0) {
    let next = state.next;
    if (!mt_hasMap(next)) {
      const at = MAP_ORDER.indexOf(state.map);
      next = MAP_ORDER[(at + 1) % MAP_ORDER.length];
    }
    state.map = next;
    state.next = '';
  }
  for (let i = 0; i < state.n; i++) {
    const a = state.a[i];
    a.alive = 0;
    a.hp = 0;
    a.k = 0;
    a.d = 0;
    a.as = 0; a.tk = 0;
    a.pts = 0;
    a.sf = 0;
    a.dd = 0;
    a.dT = MT_PAST;
    a.rlT = 0;
    a.bot = null;
    a.ss = 0;
    a.us = 0;
    a.inn = 0;
    a.pn = 0;
    a.df = 0;
    a.rT = a.seat ? t : t + mt_botDelay(state, i);
  }
  mt_event(state, [0, 5, 0, -1, 0, 0], MT_EVENT_MS);
}

// A room with bots off plays a round only with MT_PEOPLE_MIN people in it. Until then the round waits (rd.wt): no
// clock and nothing to win, and whoever is there may still come in and walk the map. When enough people are in, the
// round starts from nothing, and whoever is already in the map stays where they are. Too few again: it waits again.
function mt_waitPeople(state) {
  if (!state.nb) return;
  const rd = state.rd;
  if (rd.ph !== 0) {
    rd.wt = 0;
    return;
  }
  if (state.hm[0] + state.hm[1] < MT_PEOPLE_MIN) {
    rd.wt = 1;
    rd.end = -1;
  } else if (rd.wt) {
    rd.wt = 0;
    mt_startRound(state);
  }
}

function mt_startRound(state) {
  const rd = state.rd;
  const t = state.t;
  rd.win = -1;
  rd.t0 = t;
  rd.age = 0;
  rd.end = rd.goal > 0 && state.md !== 2 ? t + MT_ROUND_MS : -1;
  state.sc = [0, 0];
  state.res = null;
  if (state.md === 2) state.bm = null;
  for (let i = 0; i < state.n; i++) {
    const a = state.a[i];
    a.k = 0;
    a.d = 0;
    a.as = 0; a.tk = 0;
    a.pts = 0;
    a.sf = 0;
  }
  mt_event(state, [0, 5, 0, -1, 0, 0], MT_EVENT_MS);
}

// ---- seats ----

function mt_join(state, seat) {
  const hm = state.hm;
  let team = 0;
  if (state.sq) team = 0;
  else if (hm[0] !== hm[1]) team = hm[0] < hm[1] ? 0 : 1;
  else if (state.md !== 1 && state.sc[0] !== state.sc[1]) team = state.sc[0] < state.sc[1] ? 0 : 1;
  let slot = -1;
  if (state.md === 1) {
    // No sides: the bot with the lowest score, wherever it is.
    for (let i = 0; i < state.n; i++) {
      const a = state.a[i];
      if (a.seat === 0 && mt_open(state, i) && (slot < 0 || a.pts < state.a[slot].pts)) slot = i;
    }
  }
  for (let pass = 0; pass < 2 && slot < 0; pass++) {
    const from = team ? state.ts : 0;
    for (let i = from; i < from + state.ts; i++) {
      const a = state.a[i];
      if (a.seat === 0 && mt_open(state, i) && (slot < 0 || a.pts < state.a[slot].pts)) slot = i;
    }
    if (slot < 0) team = 1 - team;
  }
  if (slot < 0) return -1;
  const a = state.a[slot];
  a.seat = seat;
  a.gT = 0;
  a.alive = 0;
  a.hp = 0;
  a.bot = null;
  a.k = 0;
  a.d = 0;
  a.as = 0; a.tk = 0;
  a.pts = 0;
  a.sf = 0;
  a.su = state.sup;
  a.wl = WP_DEFAULT_LOADOUT.slice();
  a.lo = WP_DEFAULT_LOADOUT.slice();
  a.rT = state.t;
  a.dT = MT_PAST;
  a.dd = 0;
  a.dep = 0;
  a.rl = 0;
  a.sa = 0;
  a.fxn = 0;
  a.rlT = 0;
  a.ss = 0;
  a.us = 0;
  a.inn = 0;
  a.pn = 0;
  a.df = 0;
  state.seats[seat] = slot;
  hm[a.team]++;
  mt_event(state, [0, 6, slot, seat], MT_EVENT_MS);
  return slot;
}

function mt_release(state, seat) {
  const slot = state.seats[seat];
  delete state.seats[seat];
  // A seat that comes back to a room with a password shows it again (its page sends it every tick).
  delete state.ok[seat];
  if (state.vv) delete state.vv[seat];
  const a = state.a[slot];
  if (!a) return;
  a.seat = 0;
  a.gT = 0;
  a.rk = 0;
  a.sq = 0;
  a.bot = null;
  a.lnx = 0;
  a.lnz = 0;
  state.hm[a.team]--;
  if (state.nb) {
    // Nobody stands in for a person who left a room with bots off: the place is empty until somebody takes it.
    a.alive = 0;
    a.hp = 0;
    a.k = 0;
    a.d = 0;
    a.as = 0; a.tk = 0;
    a.pts = 0;
    if (state.md === 1) mt_ffaScore(state);
  } else if (!a.alive) {
    a.rT = state.t + 1000;
  }
  mt_event(state, [0, 7, slot, seat], MT_EVENT_MS);
}

// A room with a password: the seat is let in when its input carries the room's hash. The first
// hash any seat sends becomes the room's. A seat not let in waits (pq) and is never given a slot.
function mt_gate(state, seat, inputs) {
  const inp = inputs && typeof inputs === 'object' && Object.prototype.hasOwnProperty.call(inputs, seat) ? inputs[seat] : null;
  const pw = inp && typeof inp === 'object' ? inp.pw : null;
  if (typeof pw === 'string' && pw.length > 0 && pw.length <= MT_PW_MAX) {
    if (state.pw === '') state.pw = pw;
    if (pw === state.pw) {
      state.ok[seat] = 1;
      delete state.pq[seat];
      return true;
    }
  }
  if (!Object.prototype.hasOwnProperty.call(state.pq, seat)) state.pq[seat] = state.t;
  return false;
}

function mt_seats(state, seats, inputs) {
  const list = Array.isArray(seats) ? seats : [];
  const t = state.t;
  const n = Math.min(list.length, 64);
  for (let i = 0; i < n; i++) {
    const s = list[i];
    if (!Number.isInteger(s) || s < 1 || s > 1e9) continue;
    if (state.seats[s] !== undefined) continue;
    if (state.lk && !state.ok[s] && !mt_gate(state, s, inputs)) continue;
    mt_join(state, s);
  }
  if (state.lk) {
    // Who is no longer here leaves the waiting list, and the list of those let in unless it holds a slot.
    for (const key in state.pq) {
      let here = false;
      for (let i = 0; i < n && !here; i++) here = list[i] === +key;
      if (!here) delete state.pq[key];
    }
    for (const key in state.ok) {
      if (state.seats[key] !== undefined) continue;
      let here = false;
      for (let i = 0; i < n && !here; i++) here = list[i] === +key;
      if (!here) delete state.ok[key];
    }
  }
  let gone = null;
  for (const key in state.seats) {
    const a = state.a[state.seats[key]];
    let here = false;
    for (let i = 0; i < n && !here; i++) here = list[i] === +key;
    if (here) {
      a.gT = 0;
    } else {
      if (a.gT === 0) a.gT = t;
      if (t - a.gT >= MT_LEAVE_MS) {
        if (!gone) gone = [];
        gone.push(+key);
      }
    }
  }
  if (gone) for (let i = 0; i < gone.length; i++) mt_release(state, gone[i]);
}

// ---- damage ----

export function mt_kill(state, vi, ki, wi, head) {
  const v = state.a[vi];
  const t = state.t;
  v.alive = 0;
  v.hp = 0;
  v.dT = t;
  v.d++;
  v.dd = 1;
  v.dx = v.b.x;
  v.dz = v.b.z;
  v.rT = t + MT_RESPAWN_MS;
  v.rlT = 0;
  v.b.vx = 0;
  v.b.vy = 0;
  v.b.vz = 0;
  v.lnx = 0;
  v.lnz = 0;
  let assist = -1;
  if (ki >= 0) {
    const k = state.a[ki];
    if (mt_foe(state, k, v)) {
      k.k++;
      k.pts += head ? MT_SCORE_HEAD : MT_SCORE_KILL;
      if (state.md === 1) mt_ffaScore(state);
      else if (state.md === 0) state.sc[k.team]++;
      if (k.su < WP_SUPPLY.most) k.su = Math.min(WP_SUPPLY.most, k.su + WP_SUPPLY.perKill);
    } else if (ki !== vi) {
      // one of their own: no kill, points off, and after MT_TEAM_KILLS of them the rounds turn on the shooter
      k.tk = (k.tk || 0) + 1;
      k.pts = Math.max(0, k.pts + MT_SCORE_TEAMKILL);
      mt_event(state, [0, 12, ki, k.tk, MT_TEAM_KILLS], MT_EVENT_MS);
    }
    // Everybody who took health off the victim while the list was alive, but the killer.
    for (let i = 0; i < v.asl.length; i++) {
      const s = v.asl[i];
      if (s === ki || s === vi) continue;
      const h = state.a[s];
      if (!h || !mt_foe(state, h, v)) continue;
      h.as++;
      h.pts += MT_SCORE_ASSIST;
      if (assist < 0) assist = s;
    }
  }
  v.asl = [];
  mt_event(state, [0, 3, ki, vi, wi, head ? 1 : 0, assist], MT_EVENT_MS);
  if (ki >= 0 && state.rd.goal > 0 && state.md !== 2 && mt_foe(state, state.a[ki], v)) {
    if (state.md === 1) {
      if (state.a[ki].k >= state.rd.goal) mt_endRound(state, ki);
    } else if (state.sc[state.a[ki].team] >= state.rd.goal) {
      mt_endRound(state, state.a[ki].team);
    }
  }
}

// loss: health points before armour (wp_damage), at the usual health. The room's health level scales it (200 %
// health: half of it). Plates guard the trunk and the limbs, never the head. Headshots only: a hit anywhere else
// takes nothing, a hit to the head kills. Returns true when the victim took it.
function mt_hurt(state, vi, ai, loss, zone, wi) {
  const v = state.a[vi];
  const t = state.t;
  if (!v.alive || t < v.pT || !(loss > 0)) return false;
  const hl = state.hl === undefined ? 100 : state.hl;
  let shown;
  if (hl === 0) {
    if (zone !== ZONE_HEAD) return false;
    shown = Math.ceil(v.hp);
    v.hp = 0;
  } else {
    const dmg = loss / v.am * 100 / hl;
    const plate = zone === ZONE_HEAD ? 0 : dmg < v.ar ? dmg : v.ar;
    v.ar -= plate;
    v.hp -= dmg - plate;
    shown = Math.max(1, Math.round(dmg));
    if (v.hp < 0.5) v.hp = 0;
  }
  if (t - v.asT > MT_ASSIST_MS) v.asl = [];
  v.asT = t;
  if (v.asl.indexOf(ai) < 0) v.asl.push(ai);
  v.hurtT = t;
  v.by = mt_foe(state, state.a[ai], v) ? ai : -1;      // nobody turns on their own side
  const after = Math.ceil(v.hp);
  // The pellets of one shell, and the rounds of one tick, are one hit event.
  const ev = state.ev;
  let merged = false;
  for (let i = ev.length - 1; i >= 0 && i >= ev.length - 24; i--) {
    const e = ev[i];
    if (e[1] === 2 && e[2] === ai && e[3] === vi && state.evx[i] === t + MT_EVENT_MS) {
      e[4] += shown;
      if (zone < e[5]) e[5] = zone;
      e[6] = after;
      merged = true;
      break;
    }
  }
  if (!merged) mt_event(state, [0, 2, ai, vi, shown, zone, after], MT_EVENT_MS);
  if (v.hp <= 0) mt_kill(state, vi, ai, wi, zone === ZONE_HEAD);
  return true;
}

// ---- shots ----

// The surveillance cameras are things on a wall: a round that passes through one's housing puts it out, for both
// sides, until the next round. state.cx: a bit for each that is out. Event [id, 11, camera, slot].
export const MT_CAM_R = 0.21;
function mt_camShot(state, slot, ox, oy, oz, ex, ey, ez) {
  const cams = MAPS[state.map] ? MAPS[state.map].cams : null;
  if (!cams) return;
  const dx = ex - ox;
  const dy = ey - oy;
  const dz = ez - oz;
  const l2 = dx * dx + dy * dy + dz * dz;
  if (l2 < 1e-6) return;
  for (let i = 0; i < cams.length && i < 30; i++) {
    if (state.cx & (1 << i)) continue;
    const p = cams[i].p;
    const yaw = cams[i].yaw || 0;       // the housing's middle is behind the lens
    const cx = p[0] + Math.sin(yaw) * 0.17;
    const cz = p[2] + Math.cos(yaw) * 0.17;
    const t = Math.min(1, Math.max(0, ((cx - ox) * dx + (p[1] - oy) * dy + (cz - oz) * dz) / l2));
    const qx = ox + dx * t - cx;
    const qy = oy + dy * t - p[1];
    const qz = oz + dz * t - cz;
    if (qx * qx + qy * qy + qz * qz > MT_CAM_R * MT_CAM_R) continue;
    state.cx |= 1 << i;
    mt_event(state, [0, 11, i, slot], MT_SHOT_EVENT_MS);
  }
}

function mt_shotEvent(state, slot, wi, ox, oy, oz, ex, ey, ez, what, surf, pellet) {
  const r = 100;
  mt_camShot(state, slot, ox, oy, oz, ex, ey, ez);
  // Each sampled pellet can hit a camera. Only the first creates a flash and a report.
  if (pellet > 0) return;
  // The last field distinguishes a suppressor (1) from a flash hider (2).
  const lo = state.a[slot].lo;
  const gun = wp_stats(lo, wp_index(lo[1]) === wi ? 1 : 0);
  const muzzle = gun.suppressed ? 1 : gun.hider ? 2 : 0;
  mt_event(state, [0, 1, slot, wi,
    Math.round(ox * r) / r, Math.round(oy * r) / r, Math.round(oz * r) / r,
    Math.round(ex * r) / r, Math.round(ey * r) / r, Math.round(ez * r) / r, what, surf, muzzle], MT_SHOT_EVENT_MS);
}

export function mt_reload(state, slot) {
  const a = state.a[slot];
  if (!a.alive || a.rlT > 0) return false;
  const st = wp_stats(a.lo, a.w);
  if (a.mg[a.w] >= st.mag) return false;
  a.rlT = state.t + st.reload * 1000;
  a.rlA = state.t + st.reloadAt * 1000;
  a.rlD = 0;
  a.pl = 0;
  mt_event(state, [0, 8, slot], MT_EVENT_MS);
  return true;
}

// The distance along a ray at which it enters an upright cylinder, or -1. Leaves the height of
// that point in mt_hitY.
function mt_rayCyl(ox, oy, oz, dx, dy, dz, cx, cz, r, y0, y1, maxT) {
  const px = ox - cx;
  const pz = oz - cz;
  const A = dx * dx + dz * dz;
  const C = px * px + pz * pz - r * r;
  let t0 = 0;
  let t1 = maxT;
  if (A < 1e-9) {
    if (C > 0) return -1;
  } else {
    const B = px * dx + pz * dz;
    const disc = B * B - A * C;
    if (disc < 0) return -1;
    const sq = Math.sqrt(disc);
    t0 = (-B - sq) / A;
    t1 = (-B + sq) / A;
    if (t1 < 0 || t0 > maxT) return -1;
    if (t0 < 0) t0 = 0;
    if (t1 > maxT) t1 = maxT;
  }
  const ya = oy + dy * t0;
  const yb = oy + dy * t1;
  if ((ya < y0 && yb < y0) || (ya > y1 && yb > y1)) return -1;
  let t = t0;
  if (ya < y0) t = t0 + (y0 - ya) / dy;
  else if (ya > y1) t = t0 + (y1 - ya) / dy;
  mt_hitY = oy + dy * t;
  return t;
}

export function mt_botRound(state, slot) {
  const a = state.a[slot];
  a.mg[a.w]--;
  a.sf++;
  a.shT = state.t;
  if (state.t < a.pT) a.pT = state.t;
}

export function mt_fire(state, slot, ox, oy, oz, dx, dy, dz, pellet) {
  const a = state.a[slot];
  const world = getWorld(state.map);
  const st = wp_stats(a.lo, a.w);
  let bestT = st.range;
  let what = 0;
  let surf = 0;
  // through thin bodywork while the round has the power (sim/world.js rayBullet)
  if (rayBullet(world, ox, oy, oz, dx, dy, dz, st.range, st.pen, mt_hit)) {
    bestT = mt_hit.t;
    what = 1;
    surf = mt_hit.surf;
  }
  let who = -1;
  let whoY = 0;
  for (let i = 0; i < state.n; i++) {
    const v = state.a[i];
    if (!v.alive || !mt_foe(state, a, v) || state.t < v.pT) continue;
    const b = v.b;
    // Cheap first: is the body anywhere near the ray's ground track?
    const px = b.x - ox;
    const pz = b.z - oz;
    const along = px * dx + pz * dz;
    if (along < -1 || along > bestT + 1) continue;
    const eh = mt_hitH(v);
    const neck = b.y + eh - HIT_NECK;
    // A lean carries the head all the way to the side and the upper body half of it.
    let t = mt_rayCyl(ox, oy, oz, dx, dy, dz, b.x + v.lnx * 0.5, b.z + v.lnz * 0.5, HIT_BODY_R, b.y, neck, bestT);
    let y = mt_hitY;
    const th = mt_rayCyl(ox, oy, oz, dx, dy, dz, b.x + v.lnx, b.z + v.lnz, HIT_HEAD_R, neck, b.y + eh + HIT_CROWN, bestT);
    if (th >= 0 && (t < 0 || th < t)) {
      t = th;
      y = mt_hitY;
    }
    if (t >= 0 && t < bestT) {
      bestT = t;
      who = i;
      whoY = y;
    }
  }
  if (who >= 0) {
    what = 2;
    surf = SURF_FLESH;
  }
  if ((pellet & 3) === 0) {
    mt_shotEvent(state, slot, st.wi, ox, oy, oz, ox + dx * bestT, oy + dy * bestT, oz + dz * bestT, what, surf, pellet);
  }
  if (who >= 0) {
    const v = state.a[who];
    const zone = mt_zone(whoY - v.b.y, mt_hitH(v));
    mt_hurt(state, who, slot, wp_damage(st, zone, bestT) * bulletLeftAt(world, mt_hit, st.pen, bestT), zone, st.wi);
  }
  return who;
}

function mt_num3(s, i) {
  return Number.isFinite(s[i]) && Number.isFinite(s[i + 1]) && Number.isFinite(s[i + 2]);
}

// One reported trace: [id, w, ox, oy, oz, ex, ey, ez, victim, hx, hy, hz]. The id is already
// acknowledged; this decides whether the round was fired at all and whether its hit stands.
function mt_shot(state, world, slot, a, s) {
  const t = state.t;
  if (!a.alive || state.rd.ph !== 0) return;
  const w = s[1] === 1 ? 1 : 0;
  const st = wp_stats(a.lo, w);
  if (a.pl > 0 && a.plw === w) {
    a.pl--;
    a.pli++;
  } else {
    if (w !== a.w && t - a.wT > MT_SWITCH_GRACE_MS) return;
    if (a.rlT > 0 && t < a.rlT - MT_RELOAD_GRACE_MS) return;
    // out of a sprint the gun comes up first (a.sprT: the last input that said sprinting)
    if (t - a.sprT < st.raise * 1000 - MT_RAISE_GRACE_MS) return;
    if (a.mg[w] <= 0) return;
    if (a.tb < st.cycleMs) return;
    a.tb -= st.cycleMs;
    a.mg[w]--;
    a.sf++;
    a.pl = st.pellets - 1;
    a.plw = w;
    a.pli = 0;
    a.shT = t;
    a.rlT = 0;
    if (t < a.pT) a.pT = t;
  }
  if (!mt_num3(s, 2) || !mt_num3(s, 5)) return;
  const b = a.b;
  let ox = s[2];
  let oy = s[3];
  let oz = s[4];
  const eyeY = b.y + mt_eyeH(b);
  let dx = ox - b.x;
  let dy = oy - eyeY;
  let dz = oz - b.z;
  if (dx * dx + dy * dy + dz * dz > MT_ORIGIN_MAX * MT_ORIGIN_MAX) {
    ox = b.x;
    oy = eyeY;
    oz = b.z;
  }
  const emit = (a.pli & 3) === 0;
  const vi = s[8];
  if (Number.isInteger(vi) && vi >= 0 && vi < state.n && vi !== slot && mt_num3(s, 9)) {
    const v = state.a[vi];
    const hx = s[9];
    const hy = s[10];
    const hz = s[11];
    dx = hx - ox;
    dy = hy - oy;
    dz = hz - oz;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const foe = mt_foe(state, a, v);
    if ((foe || (v.alive && t >= v.pT)) && (v.alive || t - v.dT < MT_LATE_HIT_MS) && v.h.length && dist > 1e-3 && dist <= st.range + 0.5) {
      // Was the victim there at some moment of the last 0.4 s?
      const h = v.h;
      let best = MT_FAR;
      let relY = 0;
      let eh = EYE_H;
      for (let k = 0; k < h.length; k += 4) {
        const qx = hx - h[k];
        const qz = hz - h[k + 2];
        const top = h[k + 1] + h[k + 3] + HIT_CROWN;
        const qy = hy < h[k + 1] ? h[k + 1] - hy : (hy > top ? hy - top : 0);
        const d2 = qx * qx + qz * qz + qy * qy;
        if (d2 < best) {
          best = d2;
          relY = hy - h[k + 1];
          eh = h[k + 3];
        }
      }
      if (best <= MT_HIT_NEAR * MT_HIT_NEAR) {
        const inv = 1 / dist;
        const reach = dist - MT_LOS_GRACE;
        // the way to the hit, through thin bodywork while the round has the power; what it went through costs damage
        if (reach <= 0 || !rayBullet(world, ox, oy, oz, dx * inv, dy * inv, dz * inv, reach, st.pen, mt_hit)) {
          if (emit) mt_shotEvent(state, slot, st.wi, ox, oy, oz, hx, hy, hz, 2, SURF_FLESH, a.pli);
          const zone = mt_zone(relY, eh);
          // friendly fire: a round at one's own side counts; from the third team kill on it comes back at the shooter
          const back = !foe && (a.tk || 0) >= MT_TEAM_KILLS;
          mt_hurt(state, back ? slot : vi, slot, wp_damage(st, zone, dist) * (reach > 0 ? mt_hit.left : 1), zone, st.wi);
          return;
        }
      }
    }
  }
  // No hit, or a hit that does not stand: the round still flew. Where it ended is the room's own ray.
  if (!emit) return;
  dx = s[5] - ox;
  dy = s[6] - oy;
  dz = s[7] - oz;
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (!(len > 1e-3)) return;
  const inv = 1 / len;
  dx *= inv;
  dy *= inv;
  dz *= inv;
  let end = len < st.range ? len : st.range;
  let what = 0;
  let surf = 0;
  if (rayBullet(world, ox, oy, oz, dx, dy, dz, end + 0.05, st.pen, mt_hit)) {
    end = mt_hit.t;
    what = 1;
    surf = mt_hit.surf;
  }
  mt_shotEvent(state, slot, st.wi, ox, oy, oz, ox + dx * end, oy + dy * end, oz + dz * end, what, surf, a.pli);
}

// ---- input ----

function mt_position(state, world, a, p) {
  const t = state.t;
  const b = a.b;
  const x = p[0];
  const y = p[1];
  const z = p[2];
  const dx = x - b.x;
  const dy = y - b.y;
  const dz = z - b.z;
  if (!a.ld) {
    // Until the page has seen its spawn it still reports where it was before: that is no cheat
    // and no reason to correct it. It has 3 s to turn up at the spawn place.
    if (dx * dx + dy * dy + dz * dz > MT_LAND_NEAR * MT_LAND_NEAR && t - a.pT0 < MT_LAND_MS) return;
    a.ld = 1;
  }
  let dt = (t - a.pT0) / 1000;
  if (dt > MT_STALL_S) dt = MT_STALL_S;
  if (dt < 0.001) dt = 0.001;
  const flat = SPEED_SPRINT * MT_SPEED_GRACE * dt + MT_STEP_GRACE;
  const up = JUMP_SPEED * MT_SPEED_GRACE * dt + MT_STEP_GRACE;
  const down = FALL_SPEED_MAX * dt + MT_STEP_GRACE;
  const bounds = world.def.bounds;
  const lo = bounds.min;
  const hi = bounds.max;
  const ok = dx * dx + dz * dz <= flat * flat && dy <= up && -dy <= down
    && x >= lo[0] && x <= hi[0] && y >= lo[1] - 0.5 && y <= hi[1] + 0.5 && z >= lo[2] && z <= hi[2]
    && bodyFits(world, x, y + MT_FIT_GRACE, z, BODY_R - MT_FIT_GRACE, (b.cr > 0.5 ? BODY_H_CROUCH : BODY_H) - 2 * MT_FIT_GRACE);
  if (!ok) {
    b.vx = 0;
    b.vy = 0;
    b.vz = 0;
    if (t - a.fxT > MT_FIX_QUIET_MS) {
      a.fxn++;
      a.fxT = t;
    }
    return;
  }
  b.vx = dx / dt;
  b.vy = dy / dt;
  b.vz = dz / dt;
  b.x = x;
  b.y = y;
  b.z = z;
  a.pT0 = t;
  if (t < a.pT) {
    const mx = x - a.st[0];
    const mz = z - a.st[2];
    if (mx * mx + mz * mz > MT_PROTECT_MOVE * MT_PROTECT_MOVE) a.pT = t;
  }
}

function mt_sameLoadout(l, r) {
  return l[0] === r[0] && l[1] === r[1] && l[2] === r[2] && l[3] === r[3] && l[4] === r[4] && l[5] === r[5];
}

// Somebody alive puts on the loadout they wish: full magazines, the primary in hand. Armour keeps the hits it has taken.
function mt_refit(a) {
  const lost = Math.max(0, WP_ARMOUR[a.lo[3]].points - a.ar);
  a.lo = wp_validLoadout(a.wl, a.su);
  a.ar = Math.max(0, WP_ARMOUR[a.lo[3]].points - lost);
  a.w = 0;
  a.wi = wp_index(a.lo[0]);
  a.wT = MT_PAST;
  const s0 = wp_stats(a.lo, 0);
  a.mg = [s0.mag, wp_stats(a.lo, 1).mag];
  a.rlT = 0;
  a.rlA = 0;
  a.rlD = 0;
  a.tb = s0.bucket;
  a.pl = 0;
  a.plw = 0;
  a.pli = 0;
}

function mt_input(state, world, slot, inp, rng) {
  const a = state.a[slot];
  const t = state.t;
  const live = state.rd.ph === 0;
  // between two rounds: the seat's vote on the next one (it may change its mind until the round starts)
  const vt = inp.vt;
  if (!live && state.vo && a.seat && Number.isInteger(vt) && vt >= 0 && vt < state.vo.length) state.vv[a.seat] = vt;
  // the rank this person's page shows for them: a badge beside the name, nothing in the rules goes by it
  const rk = inp.rk;
  if (a.seat && Number.isInteger(rk) && rk >= 0 && rk <= 99) a.rk = rk;
  // a squad in a room with others: brought to one side before it is in the map
  const sq = inp.sq;
  if (a.seat && Number.isInteger(sq) && sq > 0 && a.sq !== sq) { a.sq = sq; if (mt_squadUp(state, slot)) return; }
  const lo = inp.lo;
  if (Array.isArray(lo) && !mt_sameLoadout(lo, a.wl)) {
    const want = wp_validLoadout(lo, 1e9);
    const other = !mt_sameLoadout(want, a.wl);
    a.wl = want;
    if (other && live && state.md === 2 && a.seat && a.alive && Math.hypot(a.b.x - a.st[0], a.b.z - a.st[2]) <= MT_KIT_NEAR) mt_refit(a);
  }
  const cfg = inp.cfg;
  if (state.priv && a.seat === 1 && cfg && typeof cfg === 'object' && typeof cfg.map === 'string') {
    if (MAP_ORDER.indexOf(cfg.map) >= 0) state.next = cfg.map;
  }
  const dep = inp.dep;
  let fresh = false;
  if (Number.isFinite(dep) && dep !== a.dep) {
    if (a.alive || dep < a.dep) {
      a.dep = dep;
    } else if (state.md === 2) {
      // one life a round: Play puts a person into the next round, or into this one while it gets ready
      a.dep = dep;
      if (live) a.inn = 1;
    } else if (live && t >= a.rT) {
      a.dep = dep;
      mt_spawn(state, slot, rng);
      fresh = true;
    }
  }
  if (a.alive && live && !fresh) {
    let f = Number.isFinite(inp.f) ? inp.f & 63 : a.fl;
    // Until the page has seen its spawn it reports the body it had before: the ground bit is then
    // the room's own (off for the drop, on for a spawn on the ground), so a page that missed the
    // first tick of a spawn still reads it right.
    if (!a.ld) f = (f & ~8) | (a.dr ? 0 : 8);
    a.fl = f;
    a.b.cr = f & 1 ? 1 : 0;
    a.b.on = f & 8 ? 1 : 0;
    if (Number.isFinite(inp.yw)) a.yw = mx_wrap(inp.yw);
    if (Number.isFinite(inp.pt)) a.pt = inp.pt < -1.57 ? -1.57 : inp.pt > 1.57 ? 1.57 : inp.pt;
    // lean left 16, right 32: the head goes to the side of the view
    const side = (f & 48) === 16 ? -1 : (f & 48) === 32 ? 1 : 0;
    a.lnx = side ? side * Math.cos(a.yw) * MT_LEAN_OFF : 0;
    a.lnz = side ? -side * Math.sin(a.yw) * MT_LEAN_OFF : 0;
    const w = inp.w === 1 ? 1 : inp.w === 0 ? 0 : a.w;
    if (w !== a.w) {
      a.w = w;
      a.wi = wp_index(a.lo[w]);
      a.wT = t;
      a.rlT = 0;
      a.pl = 0;
      const cap = wp_stats(a.lo, w).bucket;
      if (a.tb > cap) a.tb = cap;
    }
    const p = inp.p;
    a.us = inp.us === 1 || inp.us === 2 ? inp.us : 0;
    // nobody moves while a round gets ready
    if (Array.isArray(p) && mt_num3(p, 0) && !(state.bm && state.bm.ph === 0)) mt_position(state, world, a, p);
  } else a.us = 0;
  const sh = inp.sh;
  if (Array.isArray(sh)) {
    const n = Math.min(sh.length, MT_SHOTS_PER_INPUT);
    for (let i = 0; i < n; i++) {
      const s = sh[i];
      if (!Array.isArray(s)) continue;
      const id = s[0];
      if (!Number.isInteger(id) || id <= a.sa || id > 1e12) continue;
      a.sa = id;
      if (!fresh && !(state.bm && state.bm.ph === 0)) mt_shot(state, world, slot, a, s);
    }
  }
  // After this input's rounds: a round sent with the first sprinting input was fired before the sprint.
  if (a.alive && (a.fl & 2)) a.sprT = t;
  const rl = inp.rl;
  if (Number.isFinite(rl) && rl !== a.rl) {
    a.rl = rl;
    if (a.alive && live && !fresh) mt_reload(state, slot);
  }
}

// ---- the tick ----

export function mt_begin(state, inputs, ms, rng, seats) {
  state.t += ms;
  state.tk++;
  mt_dropEvents(state);
  mt_seats(state, seats, inputs);
  const rd = state.rd;
  if (rd.ph === 1 && state.t >= rd.end) mt_newRound(state);
  mt_waitPeople(state);
  if (!inputs || typeof inputs !== 'object') return;
  const world = getWorld(state.map);
  for (const key in state.seats) {
    const inp = inputs[key];
    if (inp && typeof inp === 'object') mt_input(state, world, state.seats[key], inp, rng);
  }
}

export function mt_end(state, ms, rng) {
  const t = state.t;
  const rd = state.rd;
  const rs = state.rs;
  while (rs.length && t - rs[0][2] > 8000) rs.shift();
  if (rd.ph !== 0) return;
  const bounds = getWorld(state.map).def.bounds;
  let due = -1;
  for (let i = 0; i < state.n; i++) {
    const a = state.a[i];
    if (!a.alive) {
      if (state.md !== 2 && a.seat === 0 && !state.nb && mt_open(state, i) && t >= a.rT && (due < 0 || a.rT < state.a[due].rT)) due = i;
      continue;
    }
    const b = a.b;
    if (a.seat === 0 && (b.y < bounds.min[1] - 3 || b.x < bounds.min[0] - 1 || b.x > bounds.max[0] + 1
      || b.z < bounds.min[2] - 1 || b.z > bounds.max[2] + 1)) {
      // Out of the world: nobody's kill.
      mt_kill(state, i, -1, -1, false);
      continue;
    }
    const st = wp_stats(a.lo, a.w);
    a.tb += ms * MT_RATE_GRACE;
    if (a.tb > st.bucket) a.tb = st.bucket;
    if (a.rlT > 0) {
      if (!a.rlD && t >= a.rlA) {
        a.mg[a.w] = st.mag;
        a.rlD = 1;
      }
      if (t >= a.rlT) a.rlT = 0;
    }
    if (a.hp < WP_HEALTH && t - a.hurtT >= MT_REGEN_WAIT_MS) {
      a.hp += MT_REGEN_PER_S * ms / 1000;
      if (a.hp > WP_HEALTH) a.hp = WP_HEALTH;
    }
    const h = a.h;
    const k = a.hi * 4;
    const was = ((a.hi + MT_HISTORY - 2) % MT_HISTORY) * 4;
    let pace = 0;
    if (h.length > was + 2) {
      pace = Math.sqrt((b.x - h[was]) * (b.x - h[was]) + (b.z - h[was + 2]) * (b.z - h[was + 2])) * 500 / ms;
      if (pace > 8) pace = 0;             // a spawn, not a run
    }
    h[k] = b.x;
    h[k + 1] = b.y;
    h[k + 2] = b.z;
    h[k + 3] = mt_eyeH(b) - mt_stoop(pace, b.cr);
    a.hi = (a.hi + 1) % MT_HISTORY;
  }
  if (due >= 0) mt_spawn(state, due, rng);
  if (rd.ph === 0 && rd.end >= 0 && t >= rd.end && state.md !== 2) {
    if (state.md === 1) mt_endRound(state, mt_ffaLeader(state));
    else mt_endRound(state, state.sc[0] === state.sc[1] ? -1 : (state.sc[0] > state.sc[1] ? 0 : 1));
  }
}

// ---- init ----

// The offline match "starts somewhere" (match spec 2.5): both sides already have kills.
function mt_rollStart(state, rng) {
  const pace = mt_int(rng, 14, 38);
  const clamp = (v) => (v < 6 ? 6 : v > 60 ? 60 : v);
  const yours = clamp(pace + mt_int(rng, -9, 9));
  let theirs = clamp(pace + mt_int(rng, -9, 9));
  if (yours === theirs) {
    theirs = clamp(theirs + (mt_int(rng, 0, 1) ? 3 : -3));
    if (yours === theirs) theirs = yours > 30 ? yours - 3 : yours + 3;
  }
  state.sc = [yours, theirs];
}

function mt_share(rng, count, total) {
  const w = [];
  let sum = 0;
  for (let i = 0; i < count; i++) {
    w.push(0.35 + rng() * 1.3);
    sum += w[i];
  }
  const out = [];
  let left = total;
  for (let i = 0; i < count; i++) {
    out.push(Math.floor(total * w[i] / sum));
    left -= out[i];
  }
  const order = [];
  for (let i = 0; i < count; i++) order.push(i);
  order.sort((l, r) => w[r] - w[l]);
  for (let turn = 0; left > 0; left--, turn++) out[order[turn % count]]++;
  return out;
}

// The bots that were "already playing" share out their side's kills and the deaths the other side
// dealt it (match spec 2.6); a person starts with nothing.
function mt_seedBoard(state, rng) {
  if (state.sc[0] + state.sc[1] === 0) return;
  if (state.md === 1) {
    // Free-for-all: as many kills as both "sides" would have had, shared among all the bots, and
    // as many deaths; the score is then the leader's and the runner-up's kills.
    const who = [];
    for (let i = 0; i < state.n; i++) if (state.a[i].seat === 0) who.push(state.a[i]);
    if (!who.length) {
      state.sc = [0, 0];
      return;
    }
    const total = state.sc[0] + state.sc[1];
    const won = mt_share(rng, who.length, total);
    const lost = mt_share(rng, who.length, total);
    for (let i = 0; i < who.length; i++) {
      const helped = Math.round(won[i] * (0.1 + rng() * 0.25));
      const heads = Math.round(won[i] * rng() * 0.5);
      const p = who[i];
      p.k = won[i];
      p.d = lost[i];
      p.as = helped;
      p.pts = won[i] * MT_SCORE_KILL + heads * (MT_SCORE_HEAD - MT_SCORE_KILL) + helped * MT_SCORE_ASSIST;
    }
    mt_ffaScore(state);
    return;
  }
  for (let side = 0; side < 2; side++) {
    const who = [];
    const from = side ? state.ts : 0;
    for (let i = from; i < from + state.ts; i++) if (state.a[i].seat === 0) who.push(state.a[i]);
    if (!who.length) continue;
    const won = mt_share(rng, who.length, state.sc[side]);
    const lost = mt_share(rng, who.length, state.sc[1 - side]);
    for (let i = 0; i < who.length; i++) {
      const helped = Math.round(won[i] * (0.15 + rng() * 0.35));
      const heads = Math.round(won[i] * rng() * 0.5);
      const p = who[i];
      p.k = won[i];
      p.d = lost[i];
      p.as = helped;
      p.pts = won[i] * MT_SCORE_KILL + heads * (MT_SCORE_HEAD - MT_SCORE_KILL) + helped * MT_SCORE_ASSIST;
    }
  }
}

function mt_whole(v, lo, hi, dflt) {
  if (!Number.isFinite(v)) return dflt;
  const r = Math.round(v);
  return r < lo ? lo : r > hi ? hi : r;
}

// A match made by the page's matchmaker: who the bots are. roster: [{ name, skill 0..3, rank 0..99 }], the
// person's own side first; each takes the next slot no person holds (the person's team, then the other).
function mt_roster(state, roster) {
  let mine = 0;
  for (let i = 0; i < state.n; i++) if (state.a[i].seat) { mine = state.a[i].team; break; }
  let at = 0;
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < state.n && at < roster.length; i++) {
      const a = state.a[i];
      if (a.seat || (a.team === mine) !== (side === 0)) continue;
      const r = roster[at++];
      if (!r || typeof r !== 'object') continue;
      if (typeof r.name === 'string' && r.name !== '') a.nm = r.name.slice(0, 20);
      a.sl = mt_whole(r.skill, 0, 3, state.skill);
      a.rk = mt_whole(r.rank, 0, 99, 0);
    }
  }
}

// A side that has nobody but bots, against people, is not all of one strength (the user's call, 12 Dec 2026): of five, one
// drawn by lot is far above the match's level, two are a step above it, two are at it. The people's own side stays at the
// match's level. In a free-for-all the same shares hold among all. Drawn anew for every match.
function mt_mix(state, rng) {
  for (let side = 0; side < (state.md === 1 ? 1 : 2); side++) {
    const idx = [];
    for (let i = 0; i < state.n; i++) if (state.md === 1 || state.a[i].team === side) idx.push(i);
    const n = idx.length;
    for (let i = n - 1; i > 0; i--) {
      const j = Math.min(Math.floor(rng() * (i + 1)), i);
      const k = idx[i]; idx[i] = idx[j]; idx[j] = k;
    }
    const aces = n < 2 ? 0 : Math.max(1, Math.round(n / 5));
    const strong = n < 2 ? 1 : Math.floor((n - 1) * 0.5);
    for (let i = 0; i < n; i++) {
      const a = state.a[idx[i]];
      const base = a.sl >= 0 ? a.sl : state.skill;
      a.mx = i < aces ? Math.min(4, base + 3) : i < aces + strong ? Math.max(base, Math.min(3, base + 1)) : base;
    }
  }
}

export function mt_init(seats, rng, context) {
  const ctx = context && typeof context === 'object' ? context : {};
  const loc = ctx.local && typeof ctx.local === 'object' ? ctx.local : null;
  const pool = mt_parsePool(ctx.pool);
  let map = pool.map;
  let md = pool.md;
  let ts = md === 2 ? 5 : MT_TEAM_ONLINE;
  let cap = 0;
  if (loc) {
    if (mt_hasMap(loc.map)) map = loc.map;
    md = loc.mode === 'ffa' ? 1 : loc.mode === 'bomb' ? 2 : 0;
    ts = mt_whole(loc.teamSize, 1, MT_TEAM_MAX, md === 2 ? 5 : MT_TEAM_ONLINE);
  } else if (pool.seats > 0) {
    // A room made in the menu plays with exactly the places it was made for, people and bots together: 2v2 is
    // four in all. An odd number is one more on the first side (teams) and the last slot stays closed.
    ts = Math.max(1, Math.min(MT_TEAM_ROOM_MAX, Math.ceil(pool.seats / 2)));
    cap = Math.min(pool.seats, ts * 2);
  }
  const endless = !!(loc && loc.endless !== false) && md !== 2;
  const goal0 = md === 1 ? MT_GOAL_FFA : MT_GOAL;
  // the bomb: rounds to win, 4 (short) or 7 (long)
  const bg = loc ? (loc.rounds === 7 || loc.goal === 7 ? 7 : 4) : pool.bg;
  const state = {
    v: MT_VERSION, map, t: 0, tk: 0, ts, n: ts * 2, md,
    off: loc ? 1 : 0,
    priv: !loc && !(typeof ctx.pool === 'string' && ctx.pool !== '') ? 1 : 0,
    skill: loc ? mt_whole(loc.botSkill, 0, 3, 1) : pool.sq >= 0 ? pool.sq : 1,
    sq: !loc && pool.sq >= 0 ? 1 : 0,
    stand: loc && loc.bots === 'stand' ? 1 : 0,
    sup: loc ? mt_whole(loc.supply, WP_SUPPLY.start, WP_SUPPLY.most, WP_SUPPLY.start) : WP_SUPPLY.start,
    nb: loc ? 0 : pool.nb,
    cap: cap > 0 ? cap : ts * 2,
    hl: loc ? mt_level(loc.health) : pool.hl,
    vo: null, vv: {}, bm: null, bg, g0: loc && !endless && md !== 2 ? mt_whole(loc.goal, 1, 999, goal0) : 0,
    lk: loc ? 0 : pool.lk, pw: '', ok: {}, pq: {},
    sc: [0, 0], cx: 0,
    rd: { n: 1, ph: 0, t0: 0, end: endless ? -1 : MT_ROUND_MS, goal: endless ? 0 : (loc ? mt_whole(loc.goal, 1, 999, goal0) : goal0), win: -1, age: 0, wt: 0 },
    next: '', res: null,
    eid: 0, ev: [], evx: [],
    seats: {}, hm: [0, 0],
    rs: [],
    a: [],
  };
  const named = !(loc && loc.names === false);
  const names = named ? nm_make(state.n, rng) : null;
  for (let i = 0; i < state.n; i++) {
    const a = mt_newActor(i < ts ? 0 : 1, named ? names[i] : 'Bot ' + (i + 1));
    a.rT = mt_botDelay(state, i);
    state.a.push(a);
  }
  mt_seats(state, seats);
  if (loc && Array.isArray(loc.roster)) mt_roster(state, loc.roster);
  mt_mix(state, rng);
  if (endless) {
    const ss = loc.startScore;
    if (Array.isArray(ss) && Number.isFinite(ss[0]) && Number.isFinite(ss[1])) {
      state.sc = [mt_whole(ss[0], 0, 999, 0), mt_whole(ss[1], 0, 999, 0)];
    } else {
      mt_rollStart(state, rng);
    }
    // Six to ten seconds a kill: how long this match has "been on".
    state.rd.age = Math.round((state.sc[0] + state.sc[1]) * (6 + rng() * 4) * 1000);
    mt_seedBoard(state, rng);
  }
  if (md === 2) { state.rd.end = -1; state.rd.goal = bg; }
  mt_waitPeople(state);
  // Build what the first tick needs now, not in it.
  mt_places(map);
  return state;
}

// ---- view ----

function mt_slotOf(state, seat) {
  if (typeof seat !== 'number' && typeof seat !== 'string') return -1;
  if (!Object.prototype.hasOwnProperty.call(state.seats, seat)) return -1;
  return state.seats[seat];
}

export function mt_view(state, seat) {
  const t = state.t;
  const me = mt_slotOf(state, seat);
  const rd = state.rd;
  const rows = [];
  for (let i = 0; i < state.n; i++) {
    const a = state.a[i];
    const b = a.b;
    const f = a.fl;
    const fl = (a.alive ? 1 : 0) | (a.seat ? 0 : 2) | ((f & 7) << 2) | (a.alive && a.rlT > 0 ? 32 : 0)
      | (a.alive && t < a.pT ? 64 : 0) | ((f & 56) << 4) | ((state.nb || !mt_open(state, i)) && !a.seat ? MT_FL_EMPTY : 0)
      | (a.alive && !(a.rlT > 0) && ((f & 64) || t - a.shT < MT_UP_MS) ? MT_FL_UP : 0);
    rows.push([fl, mx_round3(b.x), mx_round3(b.y), mx_round3(b.z), mx_round3(a.yw), mx_round3(a.pt),
      Math.ceil(a.hp), a.wi, a.seat, a.k, a.d, a.pts]);
  }
  const out = {
    v: MT_VERSION,
    map: state.map,
    md: state.md,
    t,
    me,
    ts: state.ts,
    cx: state.cx | 0,
    sc: [state.sc[0], state.sc[1]],
    rd: [rd.n, rd.ph, rd.end < 0 ? -1 : (rd.end > t ? rd.end - t : 0), rd.goal, rd.win, t - rd.t0 + rd.age],
    hl: state.hl === undefined ? 100 : state.hl,
    a: rows,
  };
  if (state.tk % 10 === 0) {
    const nm = [];
    for (let i = 0; i < state.n; i++) nm.push(state.a[i].seat || state.nb || !mt_open(state, i) ? '' : state.a[i].nm);
    out.nm = nm;
    // the ranks, only where somebody has one
    let any = false;
    for (let i = 0; i < state.n && !any; i++) any = state.a[i].rk > 0;
    if (any) {
      const rk = [];
      for (let i = 0; i < state.n; i++) rk.push(state.a[i].rk | 0);
      out.rk = rk;
    }
  }
  // Between two rounds: the ways to play the next one, the votes for each, and this seat's own (-1: none yet).
  if (state.vo) {
    const vc = [];
    for (let i = 0; i < state.vo.length; i++) vc.push(0);
    for (const key in state.vv) {
      const v = state.vv[key];
      if (v >= 0 && v < vc.length) vc[v]++;
    }
    out.vo = state.vo;
    out.vc = vc;
    const mine = (typeof seat === 'number' || typeof seat === 'string') && Object.prototype.hasOwnProperty.call(state.vv, seat) ? state.vv[seat] : -1;
    out.vm = Number.isInteger(mine) ? mine : -1;
  }
  // A room with bots off that waits for people: how many are in, and how many it needs.
  if (state.nb && state.rd.wt) out.wt = [state.hm[0] + state.hm[1], MT_PEOPLE_MIN];
  // A seat of a room with a password that has not been let in for 3 s: its page should say so.
  if (state.lk && me < 0 && (typeof seat === 'number' || typeof seat === 'string')
    && Object.prototype.hasOwnProperty.call(state.pq, seat) && t - state.pq[seat] >= MT_LOCK_MS) out.lk = 1;
  // Events: a hit only to the two it concerns, a shot to everybody but the one who fired it (that
  // page drew it already), and of the shots only the newest few.
  const ev = state.ev;
  let shots = 0;
  for (let i = 0; i < ev.length; i++) if (ev[i][1] === 1 && ev[i][2] !== me) shots++;
  let skip = shots - MT_VIEW_SHOTS;
  const list = [];
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i];
    const kind = e[1];
    if (kind === 1) {
      if (e[2] === me) continue;
      if (skip > 0) {
        skip--;
        continue;
      }
    } else if (kind === 2 && e[2] !== me && e[3] !== me) {
      continue;
    }
    list.push(e);
  }
  out.ev = list;
  if (me >= 0) {
    const a = state.a[me];
    const b = a.b;
    out.s = {
      hp: Math.ceil(a.hp),
      ar: Math.ceil(a.ar),
      am: [a.mg[0], wp_stats(a.lo, 0).reserve, a.mg[1], wp_stats(a.lo, 1).reserve],
      sa: a.sa,
      fx: [a.fxn, mx_round3(b.x), mx_round3(b.y), mx_round3(b.z)],
      sn: a.sn,
      st: a.st,
      dr: a.dr,
      rt: a.alive || a.rT <= t ? 0 : a.rT - t,
      lo: a.lo,
      su: a.su,
    };
  }
  return out;
}

export function mt_done(state) {
  return state.rd.ph === 1 ? state.res : null;
}
