// Everything that travels between the machines. Frozen contract. The host's browser is the authority, see docs/PLAN.md section 4.
//
//   input frame   net.sendInput(Input)              every frame, net.js sends 7 to 15 a second, newest wins
//   presses       net.press(name, data)             inside the input frames, exactly once, name from PRESSES
//   requests      await net.act(name, data)         lobby actions of shared/lobby.js, plus ACTS
//   snapshot      encodeSnap(world)                 15 a second, about 170 characters with 8 kids and 2 keepers
//   shared        slow facts, see SHARED            reliable, only changed keys travel
//   events        ctx.broadcast(name, data)         reliable, name and payload in EVENTS
import { encode, decode, struct, list, maybe, uint, range, angle, bool } from '../../../shared/pack.js';

// ---- input ---------------------------------------------------------------------------------------------------------------------
/**
 * @typedef {object} Input   sim directions (view/space.js toSim), sent as { x, z, h, b }
 * @property {number} x @property {number} z   stick, length 0..1, two decimals
 * @property {number} h      held buttons: 1 kick, 2 pass, 4 flick, 8 burst, 16 a bot plays for me (menus, idle for 20 s)
 */
export const HOLD = { kick: 1, pass: 2, flick: 4, burst: 8, auto: 16 };
/** data of every press: { t: room time of the finger in ms (already minus PRESS lag), x, z: stick at that moment in sim directions } plus what is listed */
export const PRESSES = {
  kick: 'down. With the ball: starts the charge. Air ball: strike. Else: slide tackle',
  kickUp: 'released after a charge. { c: seconds held }',
  pass: 'down. Without the ball: PASS! bubble',
  passUp: '{ c } under PASS.holdFrom a pass, longer a lob',
  flick: 'ball up, juggle, or a jump header without the ball',
  burst: 'burst, barge, steal, catch the bike',
  pick: '{ id: freeze id, o: option }  0 left, 1 right (as the SIM z sign: 0 = -z, 1 = +z), 2 chip. Kicker only',
  vote: '{ id, o }                     0 dive to -z, 1 dive to +z, 2 stay. Defenders',
  bubble: '{ b: index in BUBBLES }     also the lies of the kicker\'s friends in a freeze',
};
/** Requests with an answer besides the lobby actions. */
export const ACTS = {
  profile: '{ kid, alt, party, wheels }  on joining and after a change. wheels: asks for training wheels, the host grants 2 matches at most',
  twist: '{ id }                        LOSERS PICK on the results page, one of shared.play.cards, only the losing side. First answer wins',
};

// ---- state names ---------------------------------------------------------------------------------------------------------------
/** What a kid is doing. The view reads the state and the time in it, never guesses. Order is the wire format. */
export const KID_STATES = [
  'move', // stand, run, dribble: from the speed
  'burst', 'slide',
  'charge', // holding KICK with the ball
  'drive', 'pass', 'lob', 'flick', 'rainbow', 'juggle', // contact at STRIKE wind for drive, at 0.08 s for the others
  'volley', 'header', 'bicycle', 'bikebike', // leap starts at 0, contact at STRIKE[kind].wind
  'jump', // jump header without a chance to aim, top at KID.jump.rise
  'land', // after a strike that connected, on the back for bicycle kicks
  'whiff', // the same leap with nothing there, then starfish
  'tumble', 'bonk', 'trip', 'spin', // knocked over, ball in the face, tripped, after a CLASH
  'getup',
  'ride', 'wheelie', 'crash', // THE BIKE
  'joy', 'grief', // after goals, joy follows KIDS[].party
  'silly', // a bot admires a butterfly
  'away', // disconnected or idle person: tying shoes
  'hang', // in the air during a freeze
  'out', // B.I.K.E.: riding round the ring
  'sit', // spectator on the wall
];
export const KEEPER_STATES = ['ready', 'shuffle', 'dive', 'stay', 'slap', 'catch', 'hold', 'throw', 'down', 'bored', 'scared', 'hero', 'phone', 'sulk', 'joy', 'leave', 'enter', 'gone'];
/** How the ball left the last touch. */
export const LAUNCHES = ['drop', 'pass', 'lob', 'flick', 'rainbow', 'juggle', 'drive', 'volley', 'header', 'bicycle', 'bikebike', 'jump', 'save', 'throw', 'block', 'bonk', 'slide', 'steal', 'clash', 'neighbour', 'wheelie', 'scuff', 'keepup', 'smash', 'moon', 'nolook'];
/** Phases of play, inside the lobby phase `play`. */
export const PHASES = ['kickoff', 'live', 'freeze', 'goal', 'lastball', 'nextgoal', 'over', 'serve', 'letter', 'duel'];
/**
 * SLOTS. A slot 0..7 is a place on the pitch and one body on the screen. People sit in slots (shared.s0 .. s7 say who), a slot without a
 * person is played by a bot. When somebody leaves, the slot stays and the bot plays on. ONVO seats never appear on the wire of the match.
 * In every row and event `i`, `by`, `from`, `a`, `b` are slots. 8 and 9 are the keepers of side 0 and 1, 15 is nobody.
 */
export const KEEPER0 = 8, KEEPER1 = 9, NOBODY = 15;

// ---- snapshot ------------------------------------------------------------------------------------------------------------------
const x = range(-24, 24, 0.01), z = range(-16, 16, 0.01), y = range(0, 20, 0.02), v = range(-32, 32, 0.02), secs = range(0, 5.1, 0.02);
const Kid = struct({
  i: uint(4), // slot
  x, z, yaw: angle(8),
  st: uint(5), // KID_STATES
  t: secs, // seconds in this state
  cool: uint(3), // burst cooldown left, eighths
  hold: uint(4), // charge or lob time, sixteenths of 0.9 s
});
const Keeper = struct({ who: uint(3), x: range(-24, 24, 0.02), z, st: uint(5), t: secs, dir: uint(2), h: uint(2) }); // who: KEEPER_IDS, dir: 0 to -z, 1 to +z, 2 middle, h: height of the dive in quarters of the goal
const Ball = struct({
  own: uint(4), // slot, KEEPER0, KEEPER1 or NOBODY
  heat: uint(2),
  dead: bool, // gone over the fence, the neighbour has it
  id: uint(8), age: range(0, 20.4, 0.005), // the launch it is flying on. Fallback for somebody who missed the event
  p: struct({ x, y, z }), v: struct({ x: v, y: v, z: v }), kind: uint(5), by: uint(4), q: uint(2),
});
const Bike = struct({ x, z, yaw: angle(8), lean: range(-0.6, 0.6, 0.02), pop: range(0, 1, 0.05), by: uint(4), speed: range(0, 12, 0.1) });
const Snap = struct({
  ph: uint(4), clock: range(0, 409, 0.1), // PHASES, seconds left (counts up in nextgoal)
  kids: list(Kid, 8), keepers: list(Keeper, 2), ball: maybe(Ball), ball2: maybe(Ball), bike: maybe(Bike),
  wind: range(-1, 1, 0.1),
});
/**
 * @typedef {{ i:number, x:number, z:number, yaw:number, st:number, t:number, cool:number, hold:number }} KidRow
 * @typedef {{ who:number, x:number, z:number, st:number, t:number, dir:number, h:number }} KeeperRow
 * @typedef {{ own:number, heat:number, dead:boolean, id:number, age:number, p:{x:number,y:number,z:number}, v:{x:number,y:number,z:number}, kind:number, by:number, q:number }} BallRow
 * @typedef {{ ph:number, clock:number, kids:KidRow[], keepers:KeeperRow[], ball:BallRow|null, ball2?:BallRow|null, bike:object|null, wind:number }} SnapValue
 */
/** @param {SnapValue} s @returns {string} */
export const encodeSnap = (s) => encode(Snap, { ball2: null, bike: null, wind: 0, ...s });
/** @returns {SnapValue|null} null when damaged */
export const decodeSnap = (text) => decode(Snap, text);

/** Launch <-> event payload. The host rounds first and simulates the rounded numbers, so every machine flies the same arc. */
export const packLaunch = (l) => [l.id, Math.round(l.t0), ...l.p.map((n) => Math.round(n * 100)), ...l.v.map((n) => Math.round(n * 50)), LAUNCHES.indexOf(l.kind), l.by, l.q];
export const unpackLaunch = (a) => ({ id: a[0], t0: a[1], p: [a[2] / 100, a[3] / 100, a[4] / 100], v: [a[5] / 50, a[6] / 50, a[7] / 50], kind: LAUNCHES[a[8]], by: a[9], q: a[10] });
/** A launch as everybody will see it. */
export const roundLaunch = (l) => unpackLaunch(packLaunch(l));

// ---- events --------------------------------------------------------------------------------------------------------------------
/**
 * Host -> everybody. t is always room time in ms: the moment it happened (or will happen). Places are sim metres.
 * The presenter turns them into V.events at the moment they become visible, in world space.
 */
export const EVENTS = {
  ball: 'packLaunch(launch)                              a new flight. The only thing needed to draw the ball',
  own: '{ i, t }                                         somebody (or a keeper, 8 / 9) has the ball at the feet or in the hands',
  strike: '{ i, k: kind, q, t, x, z }                    a leap begins, contact at t. q is known at once, so the leap can already look perfect or silly',
  whiff: '{ i, t }                                       nothing there',
  steal: '{ i, from, t }   slide: { i, from, t, hit }',
  clash: '{ a, b, x, z, t }                              two boots, one ball',
  bonk: '{ i, by, t }                                    ball meets face',
  block: '{ i, by, t }',
  down: '{ i, why, t }                                   why: KID_STATES tumble, trip, spin',
  pileup: '{ x, z, who: [i], t }',
  post: '{ side, bar, by, t }                            goal frame hit, side: -1 or 1 (sim)',
  save: '{ side: 0|1, how: catch|slap|tips, by, t }      keeper of that side',
  goal: '{ side, by, assist, k: kind, pts, value, score: [a, b], x, z, t }   side: who scored. value: points after doubling',
  void: '{ by, t }                                       a goal that does not count (AIR ONLY, Heads & Volleys)',
  freeze: '{ id, by, side, gold, x, z, y, t, open, close, reveal, result, wheels }   side: attackers. Everything stands still from t on',
  votes: '{ id, v: { slot: o } }                         only to defenders (ctx.send): what your side votes so far',
  reveal: '{ id, pick, dive, votes: { i: o }, how: goal|tips|denied, t }              sent when the picks close, shown at `reveal`',
  trick: '{ i, k: nutmeg|sombrero|juggle|lob|spoil|gag|..., n: style points, t }',
  out: '{ by, x, z, gag, t }                             ball over the fence. gag: index into the street gags of the place',
  heads: '{ x, z, t }                                    the neighbour throws, it lands there at t',
  bubble: '{ i, b, t }                                   b: index in BUBBLES. In a freeze also lies',
  say: '{ who, line, t }                                 kids and keepers: who = slot or 8 / 9, line = key of ui/strings.js SAY',
  street: '{ who, line, t }                              mum, neighbour, picnic, cafe',
  clock: '{ k: minute|light|liftup|dinner|lastball|nextgoal|leave|grow|over, t }',
  dad: '{ side, on, t }',
  bike: '{ k: come|mount|crash|gone|bell, i, x, z, t }',
  count: '{ n, t }                                       touches of the last ball, or of a B.I.K.E. rally',
  letter: '{ i, n, left, t }                             B.I.K.E.: slot i now has n letters',
  extra: '{ n, t }                                       Heads & Volleys: seconds won',
  keeper: '{ side, who, t }                              a new keeper comes out',
  whistle: '{ k: start|end, t }',
};

// ---- shared (slow, reliable) ---------------------------------------------------------------------------------------------------
/**
 * @typedef {object} SharedPlay   net.shared.play, changes a few times a minute
 * @property {string} mode street|heads|keepup   @property {string} size S|M|L   @property {string} place   @property {string} twist id   @property {string} bots
 * @property {number} length seconds
 * @property {[number, number]} score            @property {[number, number]} tally   matches won tonight
 * @property {boolean} light                     last light is on: everything counts double
 * @property {[string|null, string|null]} keepers
 * @property {string[]} cards                    LOSERS PICK, twist ids, empty outside the results
 * @property {number} picker                     side that may pick, -1 for anybody
 * @property {string} next                       twist of the next match
 * @property {object|null} extra                 owned by the mode: heads { taken, keeper, best }, keepup { letters: { i: n }, alive: [i], turn, set }
 */
/**
 * @typedef {object} SharedSlot   net.shared.s0 .. s7, one key per slot so that only a changed one travels. null: empty slot
 * @property {number} seat   index of the ONVO seat (net.byIndex), -1: a bot
 * @property {string} name   name of the bot, '' for people (their name comes from net.byIndex)
 * @property {0|1} side   @property {number} kid   index in KIDS   @property {boolean} alt   @property {string} party   @property {boolean} wheels
 * @property {boolean} away  tying shoes: a bot plays for this person at the moment   @property {number} style
 */
export const SHARED = { lobby: 'lobby.view()', play: 'SharedPlay', s0: 'SharedSlot ... s7' };

// ---- checkpoint ----------------------------------------------------------------------------------------------------------------
/**
 * Public, at most 7.9 KB, about 2.2 KB with 8 people: { v, lobby, play: SharedPlay, ph, clock, slots: [{ seat id or null, name, side, kid, alt, party, wheels, stats: number[] }], mode, rng }.
 * The ball is not in it: after a restore a neutral high drop follows a 3-2-1. A takeover through "Make host" hands over the exact state.
 */
export const CHECKPOINT_VERSION = 1;
