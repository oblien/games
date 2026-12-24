// bomb.js: the bomb mode (state.md 2). Two sides of five play rounds with one life each: one side carries a bomb to one
// of the map's two sites, the other keeps it from going off. This file runs the rounds; the actors, the shots and the
// damage are match.js, the bots' part of it is at the end of bots.js.
//
// A match is won by wins of rounds: a short one at 4 (at 3:3 the goal becomes 5), a long one at 7 (at 6:6 it becomes 8).
// The sides change over after half of the rounds that would be a draw (3 or 6), and after every round of the overtime.
//
// Exports:
//   BM_* the numbers below
//   bm_sites(mapId) -> [[x, y, z], [x, y, z]]
//   bm_step(state, ms, rng)      one tick of the rounds, after match.js's mt_end
//   bm_view(state, seat)         what a page is told (docs/PROTOCOL.md "Bomb mode")
//   bm_attacker(state, a)        whether this actor's side attacks now
//   bm_left(state)               ms left of the stage
//
// state.bm: { need0 (4 | 7), first (the side that attacks first), r (round, from 1), ph (0 getting ready, 1 the round,
//   2 the bomb is down, 3 over), t0, end, at (the attacking side), win, why, sw (1: the sides change after this round),
//   bomb: { s (0 carried, 1 on the ground, 2 planted, 3 defused, 4 gone off), c (carrier's slot | -1), x, y, z, site, t, by },
//   act: { k (0 nothing, 1 planting, 2 defusing), slot, t0, x, z },
//   pl (the bots' plan, bots.js), as (the bots' posts by slot) }

import { MAPS } from './maps/index.js';
import { getWorld, groundY } from './world.js';
import { mx_round3 } from './mathx.js';
import { mt_spawn, mt_kill, mt_event, mt_endRound, mt_open } from './match.js';

export const BM_TEAM = 5;
export const BM_SHORT = 4;
export const BM_LONG = 7;
export const BM_PREP_MS = 1000;            // getting ready: nobody moves
const BM_SETTLE_MS = 4000;                 // the first one: from the last person in (the camera comes down meanwhile)
export const BM_PREP_FIRST_MS = 20000;     // the first one waits for the people to press Play, this long at most
export const BM_ROUND_MS = 100000;
export const BM_FUSE_MS = 35000;
export const BM_PLANT_MS = 3000;
export const BM_DEFUSE_MS = 6000;
export const BM_OVER_MS = 1000;            // the round is decided; the next one starts (the user: no standing about)
export const BM_SITE_R = 4;                // m: a site reaches this far from its middle
export const BM_REACH = 1.6;               // m: the bomb can be defused from this near
export const BM_PICK = 1.1;                // m: a bomb on the ground is picked up by walking over it
export const BM_BLAST = 13;                // m: nobody this near lives through it
export const BM_PTS = { plant: 100, defuse: 200, win: 50 };
export const BM_WHY = { kills: 1, time: 2, blast: 3, defuse: 4 };
const BM_EVENT_MS = 1200;

const bm_siteCache = {};
export function bm_sites(mapId) {
  let s = bm_siteCache[mapId];
  if (s) return s;
  const def = MAPS[mapId];
  const list = def && def.sites && def.sites.length === 2 ? def.sites : null;
  if (list) s = [list[0].slice(0, 3), list[1].slice(0, 3)];
  else {
    const p = (def && def.spawns && def.spawns.length > 1 ? def.spawns : [[0, 0, 0], [4, 0, 4]]);
    s = [p[0].slice(0, 3), p[p.length - 1].slice(0, 3)];
  }
  bm_siteCache[mapId] = s;
  return s;
}

export function bm_attacker(state, a) {
  return !!state.bm && a.team === state.bm.at;
}

export function bm_left(state) {
  return state.bm ? state.bm.end - state.t : 0;
}

// The goal as the match stands: one more when both sides are one round from it.
function bm_need(state) {
  const n = state.bm.need0;
  return state.sc[0] >= n - 1 && state.sc[1] >= n - 1 ? n + 1 : n;
}

// Which side attacks in round r: the first side for half the rounds of a draw, then the other, then turn about.
function bm_side(bm, r) {
  const half = bm.need0 - 1;
  if (r <= half) return bm.first;
  if (r <= 2 * half) return 1 - bm.first;
  return (r - 2 * half) % 2 === 1 ? bm.first : 1 - bm.first;
}

function bm_start(state, rng) {
  const bm = state.bm;
  const t = state.t;
  bm.r++;
  state.cx = 0;                  // the cameras shot out last round hang there whole again
  bm.ph = 0;
  bm.t0 = t;
  bm.end = t + (bm.r === 1 ? BM_PREP_FIRST_MS : BM_PREP_MS);
  bm.at = bm_side(bm, bm.r);
  bm.sw = bm_side(bm, bm.r + 1) !== bm.at ? 1 : 0;
  bm.win = -1;
  bm.why = 0;
  bm.act = { k: 0, slot: -1, t0: 0, x: 0, z: 0 };
  bm.bomb = { s: 0, c: -1, x: 0, y: 0, z: 0, site: -1, t: 0, by: -1, nd: -1, nt: 0 };
  bm.pl = null;
  bm.as = [];
  state.rs = [];
  for (let i = 0; i < state.n; i++) {
    const a = state.a[i];
    a.alive = 0;
    a.us = 0;
    bm.as.push(-1);
  }
  mt_event(state, [0, 10, 0, -1, 0, state.sc[0], state.sc[1], bm.r], BM_EVENT_MS);
}

function bm_present(state, i) {
  const a = state.a[i];
  return a.seat !== 0 || (!state.nb && mt_open(state, i));
}

// Somebody of the attacking side carries the bomb, anybody as likely as another.
function bm_give(state, rng) {
  const bm = state.bm;
  const who = [];
  for (let i = 0; i < state.n; i++) if (state.a[i].alive && state.a[i].team === bm.at) who.push(i);
  bm.bomb.c = who.length ? who[Math.min(who.length - 1, Math.floor(rng() * who.length))] : -1;
}

function bm_over(state, win, why) {
  const bm = state.bm;
  if (bm.ph === 3) return;
  bm.ph = 3;
  bm.t0 = state.t;
  bm.end = state.t + BM_OVER_MS;
  bm.win = win;
  bm.why = why;
  bm.act.k = 0;
  state.sc[win]++;
  for (let i = 0; i < state.n; i++) if (state.a[i].team === win && bm_present(state, i)) state.a[i].pts += BM_PTS.win;
  mt_event(state, [0, 10, 3, win, why, state.sc[0], state.sc[1], bm.r], BM_EVENT_MS);
  // the goal is what it was before this round counted: at 3:3 already 5
  const n = bm.need0;
  const hi = Math.max(state.sc[0], state.sc[1]);
  const lo = Math.min(state.sc[0], state.sc[1]);
  if (hi >= (lo >= n - 1 ? n + 1 : n)) mt_endRound(state, win);
}

function bm_drop(state, a, slot) {
  const bomb = state.bm.bomb;
  if (bomb.s !== 0 || bomb.c !== slot) return;
  const world = getWorld(state.map);
  const y = groundY(world, a.b.x, a.b.y + 0.5, a.b.z);
  bomb.s = 1;
  bomb.c = -1;
  bomb.x = a.b.x;
  bomb.y = Number.isFinite(y) && Math.abs(y - a.b.y) < 3 ? y : a.b.y;
  bomb.z = a.b.z;
  mt_event(state, [0, 9, 4, slot, -1], BM_EVENT_MS);
}

// Where this actor could plant now: the site, or -1.
export function bm_siteAt(state, x, y, z) {
  const s = bm_sites(state.map);
  for (let i = 0; i < 2; i++) {
    const dx = x - s[i][0];
    const dz = z - s[i][2];
    if (dx * dx + dz * dz <= BM_SITE_R * BM_SITE_R && Math.abs(y - s[i][1]) < 1.2) return i;
  }
  return -1;
}

// What the hands of an actor who holds the use key could do here: 1 plant, 2 defuse, 0 nothing.
function bm_can(state, a, slot) {
  const bm = state.bm;
  const bomb = bm.bomb;
  if (!a.alive || a.b.on !== 1) return 0;
  if (bm.ph === 1 && bomb.s === 0 && bomb.c === slot && bm_siteAt(state, a.b.x, a.b.y, a.b.z) >= 0) return 1;
  if (bm.ph === 2 && bomb.s === 2 && a.team !== bm.at) {
    const dx = a.b.x - bomb.x;
    const dz = a.b.z - bomb.z;
    if (dx * dx + dz * dz <= BM_REACH * BM_REACH && Math.abs(a.b.y - bomb.y) < 1.2) return 2;
  }
  return 0;
}

function bm_hands(state) {
  const bm = state.bm;
  const act = bm.act;
  const t = state.t;
  if (act.k) {
    const a = state.a[act.slot];
    const dx = a.b.x - act.x;
    const dz = a.b.z - act.z;
    if (a.us !== 1 || bm_can(state, a, act.slot) !== act.k || a.shT > act.t0 || dx * dx + dz * dz > 0.64) act.k = 0;
  }
  if (!act.k) {
    for (let i = 0; i < state.n; i++) {
      const a = state.a[i];
      // 2: put the bomb down for somebody else
      if (a.us === 2 && bm.bomb.s === 0 && bm.bomb.c === i) {
        bm_drop(state, a, i);
        bm.bomb.nd = i;
        bm.bomb.nt = t + 2500;
        continue;
      }
      if (a.us !== 1) continue;
      const k = bm_can(state, a, i);
      if (!k) continue;
      act.k = k;
      act.slot = i;
      act.t0 = t;
      act.x = a.b.x;
      act.z = a.b.z;
      mt_event(state, [0, 9, k === 1 ? 6 : 7, i, -1], BM_EVENT_MS);
      break;
    }
  }
  if (!act.k) return;
  const a = state.a[act.slot];
  const bomb = bm.bomb;
  if (act.k === 1 && t - act.t0 >= BM_PLANT_MS) {
    bomb.s = 2;
    bomb.c = -1;
    bomb.by = act.slot;
    // a step in front of the one who put it down, on the ground there
    const world = getWorld(state.map);
    const x = a.b.x - Math.sin(a.yw) * 0.45;
    const z = a.b.z - Math.cos(a.yw) * 0.45;
    const y = groundY(world, x, a.b.y + 0.4, z);
    const ok = Number.isFinite(y) && Math.abs(y - a.b.y) < 0.35;
    bomb.x = ok ? x : a.b.x;
    bomb.y = ok ? y : a.b.y;
    bomb.z = ok ? z : a.b.z;
    bomb.site = bm_siteAt(state, a.b.x, a.b.y, a.b.z);
    bomb.t = t;
    a.pts += BM_PTS.plant;
    a.pn = (a.pn | 0) + 1;
    act.k = 0;
    bm.ph = 2;
    bm.t0 = t;
    bm.end = t + BM_FUSE_MS;
    mt_event(state, [0, 9, 1, act.slot, bomb.site], BM_EVENT_MS);
  } else if (act.k === 2 && t - act.t0 >= BM_DEFUSE_MS) {
    bomb.s = 3;
    a.pts += BM_PTS.defuse;
    a.df = (a.df | 0) + 1;
    act.k = 0;
    mt_event(state, [0, 9, 2, act.slot, bomb.site], BM_EVENT_MS);
    bm_over(state, 1 - bm.at, BM_WHY.defuse);
  }
}

export function bm_step(state, ms, rng) {
  if (state.md !== 2 || state.rd.ph !== 0) return;
  const t = state.t;
  let bm = state.bm;
  if (!bm) {
    bm = state.bm = { need0: state.bg === BM_LONG ? BM_LONG : BM_SHORT, first: rng() < 0.5 ? 0 : 1, r: 0, ph: 0, t0: t, end: t, at: 0, win: -1, why: 0, sw: 0, bomb: null, act: null, pl: null, as: [] };
    state.rd.goal = bm.need0;
    bm_start(state, rng);
  }
  state.rd.goal = bm_need(state);
  const bomb = bm.bomb;
  if (bm.ph === 0) {
    // everybody to their side's start, one or two a tick (a place is chosen against who is there already)
    let late = 0;
    let put = 0;
    for (let i = 0; i < state.n; i++) {
      const a = state.a[i];
      if (a.alive || !bm_present(state, i)) continue;
      if (a.seat && !a.inn) { late++; continue; }
      if (put < 2) { mt_spawn(state, i, rng); put++; }
    }
    // a room with bots off that waits for people goes no further
    if (state.rd.wt) { bm.end = t + BM_SETTLE_MS; return; }
    // the first round begins when the last person is in, a moment later
    if (bm.r === 1 && !late && !put && bm.end - t > BM_SETTLE_MS) bm.end = t + BM_SETTLE_MS;
    if (t < bm.end) return;
    bm.ph = 1;
    bm.t0 = t;
    bm.end = t + BM_ROUND_MS;
    bm_give(state, rng);
    mt_event(state, [0, 10, 1, -1, 0, state.sc[0], state.sc[1], bm.r], BM_EVENT_MS);
    return;
  }
  if (bm.ph === 3) {
    if (t >= bm.end) bm_start(state, rng);
    return;
  }
  const live = [0, 0];
  for (let i = 0; i < state.n; i++) {
    const a = state.a[i];
    if (a.alive) live[a.team]++;
    else if (bomb.s === 0 && bomb.c === i) bm_drop(state, a, i);
  }
  if (bomb.s === 1) {
    for (let i = 0; i < state.n; i++) {
      const a = state.a[i];
      if (!a.alive || a.team !== bm.at || (bomb.nd === i && t < bomb.nt)) continue;
      const dx = a.b.x - bomb.x;
      const dz = a.b.z - bomb.z;
      if (dx * dx + dz * dz > BM_PICK * BM_PICK || Math.abs(a.b.y - bomb.y) > 1.2) continue;
      bomb.s = 0;
      bomb.c = i;
      mt_event(state, [0, 9, 5, i, -1], BM_EVENT_MS);
      break;
    }
  }
  bm_hands(state);
  if (bm.ph === 3 || state.rd.ph !== 0) return;
  if (bm.ph === 2) {
    if (t >= bm.end) {
      bomb.s = 4;
      mt_event(state, [0, 9, 3, bomb.by, bomb.site], BM_EVENT_MS);
      bm_over(state, bm.at, BM_WHY.blast);
      for (let i = 0; i < state.n; i++) {
        const a = state.a[i];
        if (!a.alive) continue;
        const dx = a.b.x - bomb.x;
        const dz = a.b.z - bomb.z;
        const dy = a.b.y - bomb.y;
        if (dx * dx + dz * dz + dy * dy * 4 < BM_BLAST * BM_BLAST) mt_kill(state, i, -1, -1, false);
      }
    } else if (live[1 - bm.at] === 0) bm_over(state, bm.at, BM_WHY.kills);
    return;
  }
  if (live[bm.at] === 0) bm_over(state, 1 - bm.at, BM_WHY.kills);
  else if (live[1 - bm.at] === 0) bm_over(state, bm.at, BM_WHY.kills);
  else if (t >= bm.end && !bm.act.k) bm_over(state, 1 - bm.at, BM_WHY.time);
}

export function bm_view(state, seat) {
  const bm = state.bm;
  if (state.md !== 2 || !bm) return null;
  const me = Object.prototype.hasOwnProperty.call(state.seats, seat) ? state.seats[seat] : -1;
  const bomb = bm.bomb;
  const act = bm.act;
  const mine = me >= 0 && state.a[me].team === bm.at;
  // the defenders are not told where a bomb is that is not planted
  const told = bomb.s >= 2 || mine || me < 0;
  return [bm.ph, Math.max(0, bm.end - state.t), bm.r, bm.at, told || bomb.s !== 1 ? bomb.s : 0,
    told ? mx_round3(bomb.x) : 0, told ? mx_round3(bomb.y) : 0, told ? mx_round3(bomb.z) : 0, told ? bomb.c : -1, bomb.site,
    act.k, act.k ? act.slot : -1, act.k ? state.t - act.t0 : 0, bm.win, bm.why, bm.need0, bm.sw];
}
