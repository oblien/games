// rules_entry.js: the room's rules, as the host calls them. Online this file and everything it
// imports is rules.js (tools/build.mjs joins them); offline src/net/localroom.js calls the same
// functions in the page.
//
// Exports: config, init(seats, rng, context), step(state, inputs, dt, rng, seats),
//          view(state, seat), waiting(state, seats), done(state)
//
// The shapes of an input (page to room) and of a view (room to one seat) are docs/PROTOCOL.md;
// the state is described at the top of match.js. The match is match.js, the bots are bots.js.
//
// context (init): { pool, local }. pool names the room: '<map>' (a public team deathmatch),
// '<map>-ffa' (a public free-for-all), '<map>-bomb' (five a side, bomb.js), 'r-<map>-<t|f|b|l>-<seats>-<l|o>[-n]-<id>' (a room made in the menu:
// mode, most people, password or open, n: bots off), '' or missing (a private room, which starts on the first
// map and moves on after each round). Bots hold every place nobody plays, except in a room with bots off,
// which plays a round only with two people in it. local is only there offline: { map, mode, teamSize,
// botSkill, endless, goal, startScore, names, bots, supply }, every field optional. Anything
// missing, unknown or out of range falls back to a default; init never throws.

import { TICK_MS } from './const.js';
import { mt_init, mt_begin, mt_end, mt_view, mt_done } from './match.js';
import { bot_step } from './bots.js';
import { bm_step, bm_view } from './bomb.js';

// A room made in the menu holds up to 12 people; a public pool fills its 8 slots and the rest watch.
export const config = { seats: 12, watch: true, hold: 60 };

function rules_half() {
  return 0.5;
}

export function init(seats, rng, context) {
  return mt_init(seats, typeof rng === 'function' ? rng : rules_half, context);
}

export function step(state, inputs, dt, rng, seats) {
  const ms = dt > 0 && dt <= 1000 ? dt : TICK_MS;
  const r = typeof rng === 'function' ? rng : rules_half;
  mt_begin(state, inputs, ms, r, seats);
  bot_step(state, ms, r);
  mt_end(state, ms, r);
  bm_step(state, ms, r);
  return state;
}

export function view(state, seat) {
  const v = mt_view(state, seat);
  const b = bm_view(state, seat);
  if (b) v.bm = b;
  return v;
}

// Nobody holds a match up: a slot without its person is a bot, or, with bots off, an empty place (the
// round waits for people by itself: view.wt).
export function waiting() {
  return [];
}

export function done(state) {
  return mt_done(state);
}
