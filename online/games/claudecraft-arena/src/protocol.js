// The contract between all parts of the game: words, packed formats and the shapes that travel between modules.
// No DOM, no three.js. Change it only by adding, and tell the others.
import { angle, decode, encode, list, oneOf, range, struct, uint } from '../../../shared/pack.js';
import { BUTTONS, COOLDOWNS, sourceCode, sourceName } from './data/abilities.js';
import { BOON_IDS } from './data/boons.js';
import { MARK_IDS } from './data/marks.js';

export { BUTTONS, COOLDOWNS, MARK_IDS };

/** Slot number that means "nobody". A slot is a body in the match (0-11), a seat is a person or bot in the room. */
export const NOBODY = 15;
export const FORMS = ['out', 'fighter', 'chicken', 'egg'];
/** What a body is doing. Decides the animation. `actT` counts seconds since it began. */
export const ACTS = [
  'none', 'strike1', 'strike2', 'strike3', 'mark', 'smash', 'cast', 'release', 'channel', 'dash', 'hush', 'ult', 'flex', 'stun', 'down', 'break',
  'peck', 'lay', 'flutter', 'bawk', 'dizzy', 'fall', 'hatch', 'win', 'lose', 'pose', 'grab', 'throw', 'eat',
];
/** Bit order of `status`. View code asks has(unit, 'stun'). */
export const STATUS = ['stun', 'root', 'down', 'slow', 'immune', 'safe', 'fade', 'unarmed', 'burn', 'weak', 'ult', 'crown', 'carry', 'dizzy', 'poison', 'breakReady'];
export const THINGS = ['egg', 'goldegg', 'barrel', 'drumstick', 'totem', 'goldie', 'chick', 'hen', 'flame', 'cloud'];
export const MODES = ['arena', 'ring', 'rush'];
export const MATCH_PHASES = ['none', 'intro', 'ready', 'fight', 'end', 'draft', 'over'];
export const LINES = [
  { id: 'smash', text: 'Smash it!' }, { id: 'help', text: 'Help!' }, { id: 'nice', text: 'Nice!' }, { id: 'run', text: 'Run!' }, { id: 'bawk', text: 'Bawk!' }, { id: 'again', text: 'Again!' },
];

export const has = (unit, name) => (unit.status & (1 << STATUS.indexOf(name))) !== 0;
export const bits = (names) => names.reduce((sum, name) => sum | (1 << STATUS.indexOf(name)), 0);

// ---------------------------------------------------------------- types

/**
 * One body as the screen sees it. Smooth and ready to draw. frame.units[slot] always exists, check `on`.
 * @typedef {object} UnitView
 * @property {boolean} on is somebody in this slot
 * @property {number} slot @property {string|null} seat seat id @property {string} name @property {boolean} isBot @property {boolean} me @property {boolean} ally on my side, me included
 * @property {string} cls class id @property {number} team 0 or 1, the slot number in free-for-all @property {string} color '#rrggbb' @property {string} hat
 * @property {string[]} boons
 * @property {'out'|'fighter'|'chicken'|'egg'} form out: not on the field
 * @property {number} x @property {number} y feet, metres above the floor @property {number} z @property {number} yaw 0 looks along +z
 * @property {number} vx @property {number} vz metres per second, smoothed, for run animations
 * @property {number} hp 0..1 @property {number} hpMax points @property {number} shield 0..1 of the full health bar @property {number} hype 0..100
 * @property {string} act one of ACTS @property {number} actT seconds since it began
 * @property {number} castT seconds the current cast takes, 0 when not casting. Progress = actT / castT
 * @property {number} status bit field, use has() @property {string} mark 'none' or mark id @property {number} markT seconds left @property {number|null} markBy slot of the marker
 * @property {number|null} target slot @property {Record<string, number>} cd seconds left: mark smash big dash hush break
 * @property {number} size body scale from boons and ultimates, 1 = normal
 */

/**
 * @typedef {object} ThingView
 * @property {number} id stable while it exists @property {string} kind one of THINGS @property {number} x @property {number} y @property {number} z @property {number} yaw
 * @property {number} state 0..31, meaning depends on the kind (egg: 0 fresh, 1 armed. totem: hits left. flame, cloud: radius in half metres) @property {number} team 0, 1 or 2 = nobody
 */

/**
 * A warning on the ground that ends in a blow. Made from `zone` events by the session, removed when it is over.
 * @typedef {object} ZoneView
 * @property {number} id @property {'circle'|'cone'|'line'} shape @property {string} what source name @property {number|null} by @property {boolean} ally harmless for me
 * @property {number} x @property {number} z @property {number} yaw @property {number} r metres @property {number} angle full angle in radians, cones only
 * @property {number} t 0..1 progress @property {number} left seconds until it hits
 */

/**
 * @typedef {object} MatchView shared state, reliable, changes rarely
 * @property {number} n number of this match tonight @property {'arena'|'ring'|'rush'} mode @property {string} arena @property {string} twist @property {number} seed @property {number} size fighters per team
 * @property {boolean} ffa everyone for themselves
 * @property {'none'|'intro'|'ready'|'fight'|'end'|'draft'|'over'} phase
 * @property {number} startsAt sim ms when this phase began @property {number} endsAt sim ms when it ends, 0 = open
 * @property {number} round from 1 @property {number[]} score rounds won per team, or goals @property {number} goal rounds, points or goals needed
 * @property {number[]} points King of the Ring: per team, or per slot in free-for-all
 * @property {{ x: number, z: number, next: number[]|null, at: number }|null} ring
 * @property {number|null} winner team, or slot in free-for-all, of the last round or of the match
 * @property {number|null} king slot of the crown
 */

/**
 * Everything a frame needs. The same object is reused, copy what you want to keep.
 * @typedef {object} Frame
 * @property {number} time seconds, the moment that is shown @property {number} dt seconds, at most 0.1
 * @property {'title'|'joining'|'lobby'|'countdown'|'play'|'results'} screen
 * @property {MatchView} match @property {number} clock seconds since FIGHT (negative before)
 * @property {UnitView[]} units index = slot, length MAX_UNITS. In title, lobby and results they are the line-up in front of the camera
 * @property {UnitView|null} me @property {UnitView|null} watch whom the camera follows: me, or somebody interesting @property {UnitView|null} target my locked enemy
 * @property {ThingView[]} things @property {ZoneView[]} zones
 * @property {number} fire radius of the closing fire in metres, 99 = not burning @property {number} dampen 0..1 how much healing is lost
 * @property {number} heat 0..1 how loud the crowd is
 * @property {{ endsAt: number, cards: string[][], picked: (string|null)[] }|null} draft per slot
 * @property {number[][]} tally per slot: [takedowns, falls, assists, damage, healing, fame]
 */

/**
 * What the player wants, once per frame.
 * @typedef {object} Intent
 * @property {number} x @property {number} z direction on the ground in world space, length 0..1
 * @property {number} yaw where the body should look @property {boolean} strike held @property {boolean} flex held
 */

/**
 * Stats of one slot over the whole match, kept by the host, used by awards and results.
 * @typedef {object} Stats
 * @property {number} takedowns @property {number} falls @property {number} assists @property {number} damage @property {number} healed @property {number} hush @property {number} hushed
 * @property {number} combos @property {number} ownpops @property {number} peckdowns @property {number} slips @property {number} bonked @property {number} barrels
 * @property {number} flexes @property {number} flexfails @property {number} stolen @property {number} disarmed @property {number} metres @property {number} chickenTime @property {number} aliveTime
 * @property {number} ring @property {number} goals @property {number} rescues @property {number} fame
 */
export const STAT_KEYS = ['takedowns', 'falls', 'assists', 'damage', 'healed', 'hush', 'hushed', 'combos', 'ownpops', 'peckdowns', 'slips', 'bonked', 'barrels', 'flexes', 'flexfails', 'stolen', 'disarmed', 'metres', 'chickenTime', 'aliveTime', 'ring', 'goals', 'rescues', 'fame'];

// ---------------------------------------------------------------- input: player -> host, up to 15 per second

const LIM = { x: 36, z: 50 };
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const within = (v, a, b) => (v < a ? a : v > b ? b : v);

export const NEUTRAL = { x: 0, z: 0, yaw: null, strike: false, flex: false, target: null, px: null, pz: null };

/** @param {Intent & { target: number|null, px: number, pz: number }} i  About 30 bytes. px, pz: where I see myself */
export const packInput = (i) => [Math.round(i.x * 100), Math.round(i.z * 100), Math.round(i.yaw * 100), i.target ?? NOBODY, (i.strike ? 1 : 0) | (i.flex ? 2 : 0), Math.round(i.px * 50), Math.round(i.pz * 50)];

/** Never trusts anything. undefined = ignore this frame. */
export function readInput(raw) {
  if (!Array.isArray(raw) || raw.length !== 7 || raw.some((v) => typeof v !== 'number' || !Number.isFinite(v))) return undefined;
  let x = within(raw[0], -100, 100) / 100, z = within(raw[1], -100, 100) / 100;
  const length = Math.hypot(x, z);
  if (length > 1) (x /= length), (z /= length);
  const slot = raw[3] | 0;
  return { x, z, yaw: Math.atan2(Math.sin(raw[2] / 100), Math.cos(raw[2] / 100)), strike: (raw[4] & 1) === 1, flex: (raw[4] & 2) === 2, target: slot >= 0 && slot < NOBODY ? slot : null, px: within(raw[5] / 50, -LIM.x, LIM.x), pz: within(raw[6] / 50, -LIM.z, LIM.z) };
}

/** Buttons travel as net.press('b', packPress(...)): reliable, exactly once. seen: sim ms of the picture the player reacted to. */
export const packPress = (button, seen, target, yaw, x, z) => [BUTTONS.indexOf(button), Math.round(seen), target ?? NOBODY, Math.round(yaw * 100), Math.round(x * 100), Math.round(z * 100)];
export function readPress(raw) {
  if (!Array.isArray(raw) || raw.length !== 6 || raw.some((v) => typeof v !== 'number' || !Number.isFinite(v))) return null;
  const button = BUTTONS[raw[0]];
  if (!button) return null;
  let x = within(raw[4], -100, 100) / 100, z = within(raw[5], -100, 100) / 100;
  const length = Math.hypot(x, z);
  if (length > 1) (x /= length), (z /= length);
  return { button, seen: raw[1], target: raw[2] >= 0 && raw[2] < NOBODY ? raw[2] | 0 : null, yaw: num(raw[3]) / 100, x, z };
}

// ---------------------------------------------------------------- snapshot: host -> all, 15 per second

export const CD_STEP = 0.125;
const UnitRow = struct({
  slot: uint(4), form: oneOf(FORMS), x: range(-LIM.x, LIM.x, 0.02), z: range(-LIM.z, LIM.z, 0.02), y: range(0, 6.3, 0.05), yaw: angle(8),
  hp: uint(10), shield: uint(6), hype: uint(7), act: oneOf(ACTS), actT: uint(6), status: uint(16),
  mark: uint(3), markT: uint(5), markBy: uint(4), target: uint(4),
  c0: uint(8), c1: uint(8), c2: uint(8), c3: uint(8), c4: uint(8), c5: uint(8),
}); // 164 bits = 26 characters
const ThingRow = struct({ id: uint(6), kind: oneOf(THINGS), x: range(-LIM.x, LIM.x, 0.05), z: range(-LIM.z, LIM.z, 0.05), y: range(0, 12.7, 0.1), yaw: angle(6), state: uint(5), team: uint(2) }); // 52 bits = 8 characters
const Snapshot = struct({ clock: range(-10, 399, 0.1), fire: range(0, 63, 0.25), dampen: uint(6), heat: uint(5), units: list(UnitRow, 12), things: list(ThingRow, 31) });

const CD_KEYS = [...COOLDOWNS, 'break'];
/**
 * @param {{ clock: number, fire: number, dampen: number, heat: number, units: object[], things: object[] }} s plain numbers, see UnitView for units.
 *   A unit row needs: slot form x y z yaw hp(0..1) shield(0..1) hype act actT status mark(id) markT markBy target cd
 */
export function packSnapshot(s) {
  return encode(Snapshot, {
    clock: s.clock, fire: Math.min(63, s.fire), dampen: s.dampen * 63, heat: s.heat * 31,
    units: s.units.map((u) => {
      const row = {
        slot: u.slot, form: u.form, x: u.x, z: u.z, y: u.y, yaw: u.yaw, hp: u.hp > 0 ? Math.max(1, u.hp * 1000) : 0, shield: u.shield * 63, hype: u.hype, act: u.act, actT: Math.min(63, u.actT / 0.05), status: u.status,
        mark: Math.max(0, MARK_IDS.indexOf(u.mark)), markT: u.markT / 0.3, markBy: u.markBy ?? NOBODY, target: u.target ?? NOBODY,
      };
      CD_KEYS.forEach((key, i) => (row['c' + i] = Math.ceil((u.cd[key] ?? 0) / CD_STEP)));
      return row;
    }),
    things: s.things,
  });
}
/** null when damaged */
export function readSnapshot(text) {
  const s = decode(Snapshot, text);
  if (!s) return null;
  for (const u of s.units) {
    u.hp /= 1000;
    u.shield /= 63;
    u.actT *= 0.05;
    u.mark = MARK_IDS[u.mark] ?? 'none';
    u.markT *= 0.3;
    if (u.markBy === NOBODY) u.markBy = null;
    if (u.target === NOBODY) u.target = null;
    u.cd = {};
    CD_KEYS.forEach((key, i) => {
      u.cd[key] = u['c' + i] * CD_STEP;
      delete u['c' + i];
    });
  }
  s.dampen /= 63;
  s.heat /= 31;
  if (s.fire >= 62.9) s.fire = 99;
  return s;
}

// ---------------------------------------------------------------- events: host -> all, reliable, in order

const slot = { out: (v) => v ?? NOBODY, in: (v) => (v === NOBODY || v == null ? null : v) };
const pos = { out: (v) => Math.round(num(v) * 10), in: (v) => num(v) / 10 };
const yaw = { out: (v) => Math.round(num(v) * 100), in: (v) => num(v) / 100 };
const int = { out: (v) => Math.round(num(v)), in: num };
const src = { out: sourceCode, in: sourceName };
const of = (values) => ({ out: (v) => Math.max(0, values.indexOf(v)), in: (v) => values[v] ?? values[0], values });

/**
 * name -> fields. Every event object given to the view packages has `name`, `at` (sim ms) and these fields.
 * Slots are numbers or null. Positions are metres. `ms` are milliseconds.
 */
export const EVENTS = {
  // somebody acts
  use: { by: slot, what: src, to: slot, x: pos, z: pos, yaw }, //                a button was accepted. Own ones arrive at once with local: true
  cast: { by: slot, what: src, to: slot, ms: int }, //                             a Big One began: the yellow ring
  castEnd: { by: slot, what: src, to: slot, how: of(['done', 'hushed', 'cancel']) },
  shot: { by: slot, to: slot, what: src, ms: int }, //                             something flies from by to to and arrives after ms
  zone: { id: int, by: slot, what: src, shape: of(['circle', 'cone', 'line']), x: pos, z: pos, yaw, r: pos, angle: yaw, ms: int }, // a warning on the ground
  boom: { by: slot, what: src, x: pos, z: pos, r: pos }, //                        an area blow lands: circle smash, meteor, last cluck, thunder
  ult: { by: slot, on: int }, //                                                   1 begins, 0 ends
  flex: { by: slot, how: of(['start', 'done', 'fail']) },
  say: { by: slot, line: of(LINES.map((l) => l.id)) },
  // somebody feels it
  hit: { by: slot, to: slot, what: src, amount: int, how: of(['plain', 'heavy', 'back', 'ambush', 'splash', 'tick', 'shield', 'immune']) },
  heal: { by: slot, to: slot, what: src, amount: int },
  mark: { by: slot, to: slot, mark: of(MARK_IDS), ms: int },
  pop: { by: slot, to: slot, mark: of(MARK_IDS), owner: slot, how: of(['own', 'friend', 'stolen']), amount: int },
  hush: { by: slot, to: slot, ok: int },
  hype: { to: slot, from: slot, amount: int, why: of(['steal', 'flex', 'fail', 'hush', 'combo', 'bonk', 'goose', 'butter', 'drain']) },
  cc: { by: slot, to: slot, kind: of(['stun', 'root', 'down', 'disarm', 'chicken', 'slow', 'immune']), ms: int },
  free: { by: slot }, //                                                           Break Free
  knock: { by: slot, to: slot, x: pos, z: pos, vx: pos, vz: pos, ms: int }, //     flies from x,z with this speed. Own body starts at once
  bonk: { by: slot, to: slot, kind: of(['spikes', 'pillar', 'statue', 'fence', 'brazier']), x: pos, z: pos },
  fall: { to: slot, by: slot, help: slot, what: src }, //                          a takedown. what 'peck' = pecked to death
  hatch: { to: slot, as: of(['chicken', 'fighter', 'hen']), x: pos, z: pos },
  boon: { by: slot, boon: of(BOON_IDS) }, //                                       a boon does something visible (Packed Lunch, Confetti Exit)
  // poultry
  peck: { by: slot, to: slot }, egg: { by: slot, x: pos, z: pos }, slip: { to: slot, by: slot, x: pos, z: pos }, bawk: { by: slot }, punt: { by: slot, to: slot, vx: pos, vz: pos },
  // the arena
  stage: { kind: of(['warn', 'barrels', 'roar', 'drumstick', 'burn', 'eggs', 'boo', 'overtime']), x: pos, z: pos, yaw, ms: int },
  eat: { by: slot, what: of(['drumstick', 'lunch']) },
  // the match
  round: { kind: of(['intro', 'ready', 'go', 'end', 'draft', 'over']), n: int, winner: slot },
  crown: { to: slot, from: slot }, ring: { x: pos, z: pos, ms: int }, goal: { by: slot, team: int, x: pos, z: pos }, grab: { by: slot }, drop: { by: slot, x: pos, z: pos },
  fill: { to: slot, how: of(['bot', 'person']) }, //                               a bot took over a body, or a person did
};
const NAMES = Object.keys(EVENTS);

/** @returns {any[]} compact array for ctx.broadcast('e', ...) */
export function packEvent(name, data = {}) {
  const fields = EVENTS[name];
  if (!fields) throw Error('Unknown event ' + name);
  return [NAMES.indexOf(name), ...Object.entries(fields).map(([key, type]) => type.out(data[key]))];
}
/** @returns {object|null} { name, ...fields } */
export function readEvent(raw) {
  const name = Array.isArray(raw) ? NAMES[raw[0]] : null;
  if (!name) return null;
  const out = { name };
  Object.entries(EVENTS[name]).forEach(([key, type], i) => (out[key] = type.in(raw[i + 1])));
  return out;
}

/** Local events, never sent: { name: 'deny', what: button, why: 'cooldown'|'range'|'sight'|'target'|'hype'|'stunned'|'busy' } */
export const DENY = { cooldown: 'Not ready', range: 'Too far', sight: 'Something is in the way', target: 'No target', hype: 'Needs 100 Hype', stunned: 'You are stunned', busy: 'Busy', chicken: 'You are a chicken' };

/** A fresh, empty body for frame.units. */
export const emptyUnit = (index) => ({
  on: false, slot: index, seat: null, name: '', isBot: false, me: false, ally: false, cls: 'warrior', team: 0, color: '#ffffff', hat: 'none', boons: [], form: 'out', x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0,
  hp: 1, hpMax: 2000, shield: 0, hype: 0, act: 'none', actT: 0, castT: 0, status: 0, mark: 'none', markT: 0, markBy: null, target: null, cd: { mark: 0, smash: 0, big: 0, dash: 0, hush: 0, break: 0 }, size: 1,
});
/** @returns {Frame} */
export const emptyFrame = (count = 12) => ({
  time: 0, dt: 0, screen: 'title', clock: 0, units: Array.from({ length: count }, (_, i) => emptyUnit(i)), me: null, watch: null, target: null, things: [], zones: [], fire: 99, dampen: 0, heat: 0.2, draft: null, tally: [],
  match: { n: 0, mode: 'arena', arena: 'tusk', twist: 'none', seed: 1, size: 3, ffa: false, phase: 'none', startsAt: 0, endsAt: 0, round: 0, score: [0, 0], goal: 3, points: [], ring: null, winner: null, king: null },
});
