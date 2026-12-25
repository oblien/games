// What travels between pages, and what the view, menus and sound may read. No DOM, no three.js.
// FROZEN CONTRACT: append only. Whoever needs a new flag, event or shared field adds it here at the end of its table,
// nothing else changes. Units: metres, seconds, radians. yaw 0 looks along +z, forward = (sin yaw, cos yaw).
import { struct, list, uint, range, angle, varint, encode, decode } from '../../../shared/pack.js';
import { SLOTS } from './tune.js';
import { GARDENERS, MOWERS, HATS, SAWS, HORNS, CLIPS, TITLES } from './content.js';

export const VERSION = 1; // of the checkpoint. Another number starts fresh

// ---- 1. Mower flags ---------------------------------------------------------------------------------------------

/** Bits of MowerView.flags. Test with `m.flags & F.STUN`. */
export const F = {
  BOOST: 1, //        dashing right now
  STUN: 2, //         spinning, saw off
  SAFE: 4, //         blinking, can not be rammed
  FRENZY: 8,
  FULL: 16, //        pack is full
  SELL: 32, //        standing on a stall and selling: bales leave one by one, every lost bale is a sold one
  ZOOM: 64, //        Zoomies after a loop
  TURBO: 128,
  MEGA: 256,
  MAGNET: 512,
  DOUBLE: 1024, //    next sale pays double
  HUNTED: 2048, //    the goose is after this one
  FIRE: 4096, //      combo above 78%
  AUTO: 8192, //      autopilot drives for a player who is away
  HELD: 16384, //     the host moves this mower (stun, flight, autopilot, before the start): do not predict
  THROW: 32768, //    Saw Slinger: the saw is flying (see MOVER.saw)
  CROWN: 65536, //    leads the match
  WET: 131072, //     slides on ice
};

// ---- 2. Snapshot, 15 per second, may get lost --------------------------------------------------------------------

/** Things that move by themselves. Append only. */
export const MOVERS = ['goose', 'duck', 'duckling', 'sheep', 'golfball', 'mole', 'saw', 'rusty', 'bomb', 'molehill', 'egg', 'weed', 'bramble', 'gnome', 'snowball', 'sprinkler'];
/** state of a mover: 0 calm, 1 angry or running, 2 biting or hit, 3 leaving, 4 to 7 free for its owner (see docs/PLAN.md) */
export const MAX_MOVERS = 24;

const MowerRow = struct({
  slot: uint(3),
  x: range(-56, 56, 0.02), // 13 bits
  z: range(-42, 42, 0.02), // 13 bits
  y: range(0, 6.2, 0.1), //    6 bits
  yaw: angle(8),
  v: range(0, 15.5, 0.125), // 7 bits, speed over ground
  width: range(1.5, 7.8, 0.1), // 6 bits, saw width right now
  bales: uint(6),
  clip: uint(4), //    0..15 progress to the next bale
  combo: uint(6), //   0..63
  cool: uint(5), //    31 = BOOST ready, 0 = just used
  charges: uint(2),
  item: uint(4), //    0 none, else index in ITEMS + 1
  offerA: uint(3), //  0 none, else index in PICKS + 1
  offerB: uint(3),
  offerT: uint(4), //  seconds left to choose
  rope: uint(4), //    0 none, else slot + 1 of the partner, 9 = Rusty
  epoch: uint(4),
  flags: uint(18),
  coins: varint,
});
const MoverRow = struct({
  id: uint(6),
  kind: uint(4),
  x: range(-56, 56, 0.02),
  z: range(-42, 42, 0.02),
  y: range(0, 12.6, 0.2),
  yaw: angle(6),
  state: uint(3),
  by: uint(4), // slot + 1 of its owner or target, 0 none
});
const Snapshot = struct({ mowers: list(MowerRow, SLOTS), movers: list(MoverRow, MAX_MOVERS), world: uint(6), n: uint(16), pause: range(0, 6.3, 0.1) });

/**
 * One snapshot. Measured with 8 mowers and 24 movers: about 420 characters of 1,700.
 * @param {{mowers:object[], movers:object[], world:number, n:number, pause?:number}} value
 *   world: World.id modulo 64. Rows of another world are ignored. n: number of the last lawn frame, modulo 65536
 *   pause: seconds of 3, 2, 1 left in the middle of a match. Here as well as in shared().world.resume, because shared state
 *   can hang for two seconds after the host lost the connection
 */
export const encodeSnapshot = (value) => encode(Snapshot, value);
/** @returns {{mowers:object[], movers:object[], world:number, n:number, pause:number}|null} null when damaged */
export const decodeSnapshot = (text) => decode(Snapshot, text);

// ---- 3. Pose of a player's own mower, up to 15 per second ---------------------------------------------------------
// Players drive on their own page with driveStep() and report where they are. The host follows within the legal speed.
// BOOST, item and honk go through net.press('boost' | 'item' | 'honk'), so a lost packet never swallows one.

/** @param {{x,z,yaw,v,epoch,stick:{x,z}}} me  @param {number} lag ms between a rival's true and drawn position */
export function packPose(me, lag) {
  const mag = Math.hypot(me.stick.x, me.stick.z);
  const dir = mag < 0.05 ? 0 : 1 + (Math.round((Math.atan2(me.stick.x, me.stick.z) / (Math.PI * 2)) * 64 + 64) % 64);
  return [Math.round(me.x * 100), Math.round(me.z * 100), Math.round(me.yaw * 100), Math.round(me.v * 10), me.epoch, Math.round(lag / 10), dir];
}
/** Checks everything. @returns {{x,z,yaw,v,epoch,lag,sx,sz}|undefined} lag in seconds, (sx, sz) is the unit stick */
export function readPose(raw) {
  if (!Array.isArray(raw) || raw.length !== 7 || !raw.every((n) => Number.isFinite(n) && Math.abs(n) < 1e6)) return undefined;
  const [x, z, yaw, v, epoch, lag, dir] = raw, a = ((dir - 1) / 64) * Math.PI * 2;
  return { x: x / 100, z: z / 100, yaw: yaw / 100, v: v / 10, epoch, lag: Math.min(0.25, Math.max(0, lag / 100)), sx: dir > 0 ? Math.sin(a) : 0, sz: dir > 0 ? Math.cos(a) : 0 };
}

// ---- 4. Lawn frames and events, reliable, up to 8 per second ------------------------------------------------------
// The host broadcasts 'f' = [world, n, cells, events, more?]. n counts up from 1 in every world. cells: encodeCells() of everything cut since
// the last frame, with their final values: apply `loop` events of the same frame first. A page that misses a number, joins or reconnects asks for net.act('full') and gets { world, n, lawn, more }.
// more: { p?: string[], l?: string }, present when it changed. p: hay towers, one hexadecimal digit per bale and slot, bottom to top.
// l: encodeLoose(). Pages read them as MowerView.pack and Frame.loose.

/**
 * Every event with its fields in wire order. `by`, `to`, `slot` are slots 0..7, x and z are metres.
 * Views, HUD and sound get them as objects: { type: 'ram', by: 2, to: 5, x: 3.2, ... }.
 * `me` is added by the client: true when it concerns the local player as actor or victim.
 */
export const EVENTS = {
  // versus and lobby
  loop: ['slot', 'x', 'z', 'count', 'cells', 'pay'], //       claimed land. The mirror plays `cells` as a wave from (x, z). pay: clippings
  looped: ['slot', 'by', 'lost'], //                           thrown into the air by somebody's loop
  // how: 0 dash, 1 frenzy, 2 bomb, 3 hop, 4 saw, 5 golf ball, 6 bulldoze. revenge: `by` got even with last round's robber
  ram: ['by', 'to', 'x', 'z', 'lost', 'rear', 'how', 'revenge'],
  clang: ['by', 'to', 'x', 'z'],
  shove: ['by', 'to', 'x', 'z'],
  blocked: ['by', 'to', 'x', 'z'], //                          hit somebody under protection
  drop: ['slot', 'count'], //                                  lost bales to anything but a mower
  take: ['slot', 'x', 'z', 'count', 'gold'], //                picked up loose bales
  bale: ['slot', 'value'], //                                  a new bale on the tower
  sold: ['slot', 'coins', 'count'], //                         leaves the stall. coins: this visit
  full: ['slot'],
  offer: ['slot', 'a', 'b'], //                                two upgrade cards, indexes in PICKS
  pick: ['slot', 'pick', 'level', 'auto'],
  fire: ['slot'], //                                           ON FIRE
  frenzy: ['slot', 'on'],
  boost: ['slot', 'rocket'],
  honk: ['slot', 'horn'],
  splash: ['slot', 'x', 'z', 'what'], //                       hit an obstacle at speed. what: WHAT.*
  gold: ['x', 'z', 'state'], //                                state: 0 announced, 1 grown, 2 all cut
  rent: ['coins'], //                                          Rent Day. coins: array by slot
  goose: ['state', 'to', 'by'], //                             state: 0 wakes, 1 new target, 2 bite, 3 egg, 4 leaves. by: who passed it on, -1
  item: ['slot', 'item', 'x', 'z'], //                         picked a bubble or crate
  use: ['slot', 'item', 'x', 'z', 'to'], //                    to: -1 or the player it is aimed at
  blast: ['slot', 'x', 'z', 'r'], //                           BOOM! goes off
  overgrow: ['slot', 'x', 'z', 'r'],
  rush: [], //                                                 RAINBOW RUSH
  arena: ['name', 'state', 'x', 'z', 'data'], //               the arena's own event. state: 0 warning, 1 on, 2 off
  prop: ['index', 'solid', 'by'], //                           arena.props[index] broke, fell or opened, for effects. The state itself travels in shared().props
  bump: ['slot', 'kind', 'x', 'z'], //                         touched a mover, kind: index in MOVERS
  whistle: ['x'], //                                           time is up
  auto: ['slot', 'on'], //                                     autopilot took over or gave back
  seat: ['slot', 'how'], //                                    0 joined, 1 took over a bot, 2 left
  emote: ['slot', 'id'],
  // feud
  fence: [],
  draft: ['team', 'card', 'next'], //                          a card was chosen, next: team that chooses now or -1
  sweep: ['team'],
  round: ['number', 'winner'], //                              winner: team, -1 draw
  // garden
  gate: ['bed', 'by'], //                                      a bed was finished, `bed` is the one that opens (0: none)
  buy: ['slot', 'id', 'level'], //                             id: index in SHOP
  mole: ['state', 'slot', 'x', 'z'], //                        0 pops up, 1 robs, 2 caught, 3 escapes
  weed: ['state', 'x', 'z', 'r'], //                           0 grows, 1 spreads, 2 hit, 3 popped
  bramble: ['state', 'x', 'z', 'hp'], //                       0 wakes, 1 hit, 2 sneezes, 3 popped
  rope: ['a', 'b', 'state'], //                                0 joined, 1 let go, 2 TWANG
  tough: ['slot', 'x', 'z', 'bed'], //                         NEEDS POWER, at most every 4 s per mower
  clock: ['seconds'], //                                       extra time
  star: ['count'],
};
const NAMES = Object.keys(EVENTS);
const short = (v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v === true ? 1 : v === false || v == null ? 0 : v);
/** { type, ...fields } -> small array */
export const packEvent = (e) => [NAMES.indexOf(e.type), ...EVENTS[e.type].map((k) => short(e[k]))];
/** Array -> { type, ...fields }, null for an unknown one */
export function unpackEvent(row) {
  const type = NAMES[row?.[0]];
  if (!type) return null;
  const out = { type };
  EVENTS[type].forEach((k, i) => (out[k] = row[i + 1]));
  return out;
}

// ---- 5. Requests, reliable, answered: net.act(name, data) ------------------------------------------------------------

/**
 * lobby.js handles: color team ready option start cancel addBot removeBot rematch toLobby shuffleTeams
 *   look  { look: number[7] }     see cleanLook. Any time except while driving in a match (then it counts from the next one)
 *   card  { n: 0 | 1 }            take the left or right upgrade card
 *   vote  { arena: 0 | 1 }        next garden
 *   draft { card: id }            Neighbour Feud
 *   buy   { id }                  Big Garden, id of SHOP, only on the workshop mat
 *   emote { id: 0..7 }
 *   full  {}                      -> { world, n, lawn, more }. Only src/net/mirror.js asks for it
 *   tip   {}                      the phone asks to become the spectated target's fan: { slot } (spectators only)
 */
export const ACTIONS = ['look', 'card', 'vote', 'draft', 'buy', 'emote', 'full', 'tip'];

/** A look is [gardener, mower, hat, saw, horn, clippings, title], indexes in the lists of content.js. */
export const LOOK = ['who', 'mower', 'hat', 'saw', 'horn', 'clip', 'title'];
const LISTS = [GARDENERS, MOWERS, HATS, SAWS, HORNS, CLIPS, TITLES];
export const cleanLook = (raw) => LISTS.map((l, i) => (Number.isInteger(raw?.[i]) && raw[i] >= 0 && raw[i] < l.length ? raw[i] : 0));

// ---- 6. shared(): reliable state, one key per topic, only changed keys travel -------------------------------------------

/**
 * @typedef {object} Shared
 * @property {object} lobby   lobby.view() of shared/lobby.js: phase, opts, seats, startsAt, endsAt, round, votes, results (see Results)
 * @property {{id:number, mode:string, arena:string, size:string, t0:number, len:number, homes:number[][], few:boolean}} world
 *   t0: host time in ms of MOW!. homes: [x, z, value] per porch. id changes: throw the old world away and build the new one
 *   resume: host ms at which a stopped match goes on (new host), 0 normally. Meanwhile frame.screen is 'countdown' again and frame.startsIn counts
 * @property {(SlotInfo|null)[]} slots  8 entries
 * @property {string} bubbles   one character per arena.spots: '0' empty, else index in ITEMS + 1 in base 16
 * @property {{x:number,z:number,at:number,r:number}|null} gold  at: host ms when it grows
 * @property {string} props    one character per arena.props: '1' solid, '0' broken, open or fallen. The client keeps frame.arena up to date with it
 * @property {{arenas:string[], votes:Record<string,number>}} next
 * @property {object|null} mode  owned by the rules module, see FeudInfo and GardenInfo
 *
 * @typedef {object} SlotInfo
 * @property {string|null} seat  null: nobody, driven by a match bot
 * @property {string} name
 * @property {number} color      index in LAWN
 * @property {number} team       0 or 1 in Neighbour Feud, otherwise 0
 * @property {number[]} look
 * @property {string} bot        id in BOTS, '' for people
 * @property {number[]} level    versus: by PICKS. garden: crew levels by SHOP
 * @property {string[]} cards    Neighbour Feud
 * @property {number} revenge    slot this player wants revenge on, -1
 *
 * @typedef {object} FeudInfo
 * @property {number} round @property {number[]} wins @property {string} stage 'play' | 'draft' | 'done'
 * @property {string[]} cards on the table @property {number} turn team that chooses, -1 @property {string} chooser seat id @property {number} until host ms
 * @property {number[]} score share of the last round per team
 *
 * @typedef {object} GardenInfo
 * @property {number} till @property {number[]} level by SHOP @property {number[]} price next price by SHOP, 0 = sold out
 * @property {number[]} done share mown per bed (index 0 = bed 1), 0..100 @property {number} open bit per open bed @property {number} until host ms when time is up
 * @property {number} stars @property {number} bramble hit points 0..100, -1 asleep @property {number} try number of the attempt
 *
 * @typedef {object} Results
 * @property {string} title @property {string} subtitle @property {string} mode @property {number[]} winners slots @property {number} team winning team or -1
 * @property {{slot:number, seat:string, name:string, color:number, share:number, coins:number, stolen:number, loops:number, award:string, n:number, best:number, robbed:number}[]} rows
 *   best first. share: 0..100 with one decimal. award: id in AWARDS, n its number. robbed: slot that stole most from this player, -1
 * @property {number} stars Big Garden
 */
const Loose = list(struct({ id: uint(7), x: range(-56, 56, 0.1), z: range(-42, 42, 0.1), value: uint(4), from: uint(4) }), 48);
/** @param {{id:number,x:number,z:number,value:number,from:number}[]} bales  value: see baleColor. from: slot + 1 it flew out of */
export const encodeLoose = (bales) => (bales.length ? encode(Loose, bales) : '');
export const decodeLoose = (text) => (text ? decode(Loose, text) ?? [] : []);

// ---- 7. The frame: everything the view, menus and sound may read ------------------------------------------------------

/**
 * Built once per rendered frame by src/net/client.js, the same for host, guests and solo. READ ONLY and reused: copy what you keep.
 * @typedef {object} Frame
 * @property {number} time    seconds, only for animation
 * @property {number} dt
 * @property {'solo'|'joining'|'live'|'reconnecting'|'host-away'} link
 * @property {'title'|'lobby'|'countdown'|'play'|'results'} screen   'title' only in solo before PLAY
 * @property {'lobby'|'rumble'|'feud'|'garden'} mode
 * @property {Shared} shared
 * @property {number} worldId  a new number: rebuild the arena
 * @property {import('./sim/arenas.js').Arena} arena  its props are kept up to date
 * @property {import('./sim/lawn.js').Lawn} lawn   the mirror. lawn.at uses the same seconds as `t`
 * @property {number} t        seconds since MOW! on the drawn timeline, negative during the countdown. In the lobby: since it opened
 * @property {number} left     seconds left
 * @property {number} me       own slot, -1 for spectators
 * @property {number} view     slot the camera follows
 * @property {(MowerView|null)[]} mowers  8 entries
 * @property {MoverView[]} movers
 * @property {{id:number,x:number,z:number,value:number,from:number}[]} loose
 * @property {number[]} share  0..1 per lawn value (index 0 wild, 1..8 LAWN index + 1), counted on this page
 * @property {number[]} order  slots, most lawn first
 * @property {object[]} events what happened since the last frame, objects as described in EVENTS plus `me`
 * @property {Cut[]} cuts      grass that fell since the last frame, for clippings and notes
 * @property {{near:number, x:number, z:number, slot:number}|null} gap  own ring is almost closed: distance, where to go
 * @property {object} lobby    shortcut for shared.lobby
 * @property {number} startsIn seconds to MOW! during the countdown
 *
 * @typedef {object} MowerView
 * @property {number} slot @property {SlotInfo} info @property {number} value lawn value 1..8 @property {boolean} mine
 * @property {number} x @property {number} y @property {number} z @property {number} yaw @property {number} v speed
 * @property {number} turn  yaw speed, for leaning @property {number} width of the saw right now
 * @property {number} bales @property {string} pack  colours, one character per bale @property {number} clip 0..1 @property {number} room pack size
 * @property {number} combo 0..1 @property {number} cool 0..1, 1 = ready @property {number} charges @property {number} item 0 or index + 1
 * @property {number} offerA @property {number} offerB @property {number} offerT @property {number} rope @property {number} coins @property {number} flags
 * @property {boolean} cutting  grass fell in the last 0.2 s
 *
 * @typedef {{id:number, kind:string, x:number, y:number, z:number, yaw:number, state:number, by:number}} MoverView  by: slot or -1
 * @typedef {{slot:number, x:number, z:number, old:number, count:number, tough:boolean}} Cut
 *   Cells of one saw and one former value (0 wild, 1..8 owner, 9 golden) are merged. tough: hit but still standing (Big Garden)
 */

// ---- 8. Checkpoint and handover: one JSON, 7,900 bytes at most ------------------------------------------------------------

/**
 * @typedef {object} Checkpoint  budget per part, versus | garden
 * @property {number} v         VERSION
 * @property {object} lobby     without `gone`: about 900 | 900
 * @property {object} world     id, mode, arena, size, t, len, seed, few: 150 | 150
 * @property {string} lawn      encodeLawn: up to 4,000 | up to 4,600 (1 bit per cell)
 * @property {any[]} mowers     rows of numbers, about 95 each: 760 | 560
 * @property {object} mode      rules.save(): up to 500 | 700
 */
export const CHECKPOINT_LIMIT = 7600; // the lawn gets what the rest leaves: encodeLawn(lawn, { limit })
