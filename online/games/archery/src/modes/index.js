// Modes. The world calls the hooks, a mode changes only the world it is given and its own state w.m (plain JSON, goes into the checkpoint).
//
// @typedef {object} Mode
//   id, rules: partial Rules (sim/world.js baseRules)
//   start(w, opts, last)      the archers exist (team, hero set) but nobody has spawned. Place stands and pickups, spawn everybody.
//                             last: { win, teams, debt } of the match before, or null. The warm-up dresses people with the debt
//   step(w, dt)               after archers, arrows and hats of this step. Set w.result = { win, why, score } when the match is over.
//                             Rounds and events inside a match: freshField(w, { map }) from sim/world.js, then spawn everybody again
//   spawnPoint(w, a)          optional {x, z, y?}
//   onDefeat(w, a, by, how)   after the hats fell      beforeDrop(w, a, by, how)  just before
//   onGrab(w, a, hat)  onRoll(w, a)  onLeave(w, a)  onLand(w, arrow, by, victim)
//   onAction(w, a, name, d)   optional, before the world handles an action. Return true when done. Also called for hecklers (a.out): 'tomato' {a,p}, 'yell' {i}
//   status(w)                 public slow state, becomes shared.match.s. Small, changes at most a few times per second. Times are absolute ms
//   goals(w, a)               for bots: [{ k: 'fight'|'go'|'grab'|'bank'|'rob'|'guard'|'shoot', x, z, y?, slot?, mover?, w: weight 0..1 }]
//   lateJoin(w, a)            somebody came and there was no bot to take over: 'wait' as a heckler until the next round, otherwise he spawns at once
//   save(w) -> json, load(w, json)   only what status() and the generic checkpoint do not hold
import warmup from './warmup.js';
import heist from './heist.js';
import showdown from './showdown.js';
import festival from './festival.js';
import road from './road.js';

/** @type {Record<string, any>} */
export const MODE = {
  warmup,
  heist,
  showdown,
  festival,
  road,
};
export const modeOf = (id) => MODE[id] ?? MODE.heist;
