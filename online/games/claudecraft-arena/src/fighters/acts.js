// What a body plays when the rules say "smash". One table for all classes: act -> clip and the moment of the blow. Pure, tested in Node.
//
//   const move = moveOf('warrior', 'smash');      { clip: 'skjelvslag', hit: 0.35, ... }
//
// clip  name in art/export/fighters/clips.json           hit    seconds from the start of the act to the blow. The clip is fitted to it
// loop  goes on until the act changes                    hold   keeps its last frame until the act changes
// full  hips and legs take part even while moving        rush   run like a charge   air  leap, legs tucked
// mode  the body is not in charge of itself: stun, down, dead, poultry (acts that only chickens have), none
// by    clip that follows when the cast bar is full      look   0..1 how much the eyes stay on the target
import { ability } from '../data/abilities.js';
import { CLASS_IDS } from '../data/classes.js';
import { ACTS } from '../protocol.js';

/** A melee blow lands this long after the strike began (src/sim/moves.js). */
export const SWING = 0.12;
/** A Big One lands this long after its bar is full: the release animation starts at the end of the bar. */
export const GRACE = 0.25;

const windup = (cls, button) => ability(cls, button).windup;
const strikes = (names, hit) => Object.fromEntries(['strike1', 'strike2', 'strike3'].map((act, i) => [act, { clip: names[i % names.length], hit, look: 1 }]));

/** Same for everybody. */
const COMMON = {
  none: { mode: 'none' }, stun: { mode: 'stun' }, down: { mode: 'down' }, fall: { mode: 'dead' },
  peck: { mode: 'poultry' }, lay: { mode: 'poultry' }, flutter: { mode: 'poultry' }, bawk: { mode: 'poultry' }, dizzy: { mode: 'stun' },
  break: { clip: 'brytfri', hit: 0.12, full: true }, hatch: { clip: 'intro', hit: 0, from: 0.55, look: 0.5 }, win: { clip: 'victory', hit: 0, look: 0, then: 'dans' }, lose: { mode: 'none' },
  pose: { clip: 'flex', hit: 0, look: 0 }, flex: { clip: 'flex', hit: 0, loop: true, full: true, look: 0 },
  grab: { clip: 'cast_instant', hit: 0.1 }, throw: { clip: 'throw', hit: 0.12 }, eat: { clip: 'cast_instant', hit: 0.2, look: 0 },
};
const OWN = {
  warrior: {
    ...strikes(['attack_1', 'attack_2', 'attack_3'], SWING), mark: { clip: 'sprekk' }, smash: { clip: 'skjelvslag', full: true },
    channel: { clip: 'whirlwind', hit: 0, loop: true, look: 0 }, cast: { clip: 'cast_loop', hit: 0, loop: true, by: 'cast_release' }, release: { clip: 'attack_3', hit: 0.05 },
    dash: { rush: true }, hush: { clip: 'punch', hit: 0.1 }, ult: { clip: 'krigsrus', full: true, look: 0.4 },
  },
  shaman: {
    ...strikes(['cast_instant', 'flammestot'], 0.06), mark: { clip: 'flammestot' }, smash: { clip: 'shout', full: true, look: 0.4 },
    channel: { clip: 'cast_loop', hit: 0, loop: true }, cast: { clip: 'cast_loop', hit: 0, loop: true, by: 'cast_release' }, release: { clip: 'cast_release', hit: 0.03 },
    dash: { air: true }, hush: { clip: 'cast_instant', hit: 0.06 }, ult: { clip: 'stormand', full: true, look: 0.4 },
  },
  rogue: {
    ...strikes(['attack_1', 'attack_2', 'attack_1'], SWING), mark: { clip: 'blodspor' }, smash: { clip: 'attack_3', full: true },
    channel: { clip: 'cast_loop', hit: 0, loop: true }, cast: { clip: 'cast_loop', hit: 0, loop: true, by: 'oregrep' }, release: { clip: 'oregrep', hit: 0.03 },
    dash: { rush: true, blink: true }, hush: { clip: 'kick', hit: 0.1, full: true }, ult: { clip: 'nattenstime', full: true, look: 0.4 },
  },
  mage: {
    ...strikes(['isspyd', 'cast_instant', 'cast_release'], 0.06), mark: { clip: 'isspyd' }, smash: { clip: 'dragepust', full: true },
    channel: { clip: 'forvandling_loop', hit: 0, loop: true }, cast: { clip: 'forvandling_loop', hit: 0, loop: true, by: 'forvandling_release' }, release: { clip: 'forvandling_release', hit: 0.03 },
    dash: { clip: 'tilbakespoling', hit: 0.03, blink: true, look: 0.5 }, hush: { clip: 'cast_instant', hit: 0.05 }, ult: { clip: 'arkanglod', full: true, look: 0.4 },
  },
  paladin: {
    ...strikes(['attack_1', 'attack_2', 'attack_3'], SWING), mark: { clip: 'lyspil' }, smash: { clip: 'heavy', full: true },
    channel: { clip: 'cast_loop', hit: 0, loop: true }, cast: { clip: 'cast_loop', hit: 0, loop: true, by: 'cast_release' }, release: { clip: 'cast_release', hit: 0.03 },
    dash: { rush: true }, hush: { clip: 'shield_throw', hit: 0.08 }, ult: { clip: 'gyllenvrede', full: true, look: 0.4 },
  },
};
const BUTTON = { mark: 'mark', smash: 'smash', ult: 'ult' };

/** @type {Record<string, Record<string, object>>} class -> act -> move, every pair exists */
export const MOVES = Object.fromEntries(
  CLASS_IDS.map((cls) => [
    cls,
    Object.fromEntries(
      ACTS.map((act) => {
        const row = OWN[cls][act] ?? COMMON[act];
        return [act, { mode: null, clip: null, loop: false, hold: false, full: false, look: 1, from: 0, by: null, then: null, rush: false, air: false, blink: false, ...row, hit: row.hit ?? (BUTTON[act] ? windup(cls, BUTTON[act]) : 0) }];
      }),
    ),
  ]),
);
export const moveOf = (cls, act) => MOVES[cls][act] ?? MOVES[cls].none;

/** Ultimates have their own way to stand and run. Unarmed people wave their fists. */
export const STANCE = { warrior: 'krigsrus', shaman: 'stormand', rogue: 'nattenstime', mage: 'arkanglod', paladin: 'gyllenvrede', unarmed: 'avvaepning' };
/** Classes that hover during their ultimate, metres. */
export const FLOAT = { shaman: ability('shaman', 'ult').float, mage: ability('mage', 'ult').float };
/** Clips that make somebody clearly flinch, by weight of the blow. */
export const FLINCH = { light: 'hit_front', heavy: 'hit_heavy' };
/** Weapons: bone -> file suffix. The rogue uses one model on both hands. */
export const WEAPONS = { warrior: { weapon_r: 'r' }, shaman: { weapon_r: 'r' }, rogue: { weapon_r: 'r', weapon_l: 'r' }, mage: { weapon_r: 'r' }, paladin: { weapon_r: 'r', weapon_l: 'l' } };
