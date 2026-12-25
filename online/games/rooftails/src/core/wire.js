// Everything that crosses the network, in one file: snapshot, input, actions, events, shared keys, private view.
// Budgets: snapshot 1700 bytes as JSON, input 900, one packet of events 7400, checkpoint 7900.
import { angle, bool, decode, encode, list, oneOf, range, struct, uint } from '../../../../shared/pack.js';
import { BLASTERS, COLORS, GADGETS, KINDS, PERKS, SAY, TAUNTS } from './tables.js';

/** Poses of cats. Order = wire id (4 bits). */
export const POSES = ['idle', 'walk', 'run', 'jump', 'fall', 'glide', 'aim', 'soaked', 'swat', 'stomp', 'gag', 'reload', 'flinch', 'laugh', 'sneak', 'sit'];
/** What a piece of furniture is doing (3 bits) */
export const ACTS = ['still', 'walk', 'run', 'air', 'hop', 'turn', 'burst', 'carried'];
export const FORMS = ['patrol', 'cat', 'ghost', 'yard'];

const X = range(-24, 24, 0.01), Y = range(-4, 12, 0.01);
const ActorRow = struct({ seat: uint(4), form: oneOf(FORMS), x: X, y: Y, z: X, yaw: angle(8), pitch: range(-1.3, 1.2, 0.04), pose: oneOf(POSES), blaster: uint(2), tank: uint(4), wet: bool });
const MoverRow = struct({ id: uint(6), kind: uint(6), color: uint(2), x: X, y: Y, z: X, yaw: angle(10), act: oneOf(ACTS), wet: bool });
/** dry and nerve in 1/31 and 1/20 steps, by seat. They name a seat, never a mover. */
const VitalRow = struct({ seat: uint(4), dry: uint(5), nerve: uint(5) });
const Snapshot = struct({ actors: list(ActorRow, 15), movers: list(MoverRow, 63), vitals: list(VitalRow, 15) });

/**
 * @param {{actors:object[], movers:object[], vitals:object[]}} value rows as above, dry 0..1, nerve 0..1
 * 12 actors + 48 movers + 12 vitals = about 700 characters. The frame around it adds up to 170 (acks of 11 guests).
 */
export const packSnapshot = (value) => encode(Snapshot, { ...value, vitals: value.vitals.map((v) => ({ seat: v.seat, dry: Math.ceil(v.dry * 31), nerve: Math.floor(v.nerve * 20) })) });
/** null when damaged. A form or pose this version does not know becomes the first one. */
export function unpackSnapshot(text) {
  const s = decode(Snapshot, text);
  if (!s || s.movers.some((m) => m.kind >= KINDS.length)) return null;
  for (const v of s.vitals) {
    v.dry /= 31;
    v.nerve /= 20;
  }
  for (const m of s.movers) m.color = Math.min(COLORS - 1, m.color);
  return s;
}

// ---- input: a player reports its own pose, the host checks it --------------------------------------------------------

/** awake = this player touched something in the last second. Without it for 20 s a bot drives a Patrol cat */
export const FLAG = { run: 1, ground: 2, glide: 4, zoom: 8, locked: 16, moving: 32, aim: 64, awake: 128 };
/** Targets of `swat`: innocent id, MOVER + mover id, or MOVER + CAT_TARGET + seat for a cat without disguise */
export const CAT_TARGET = 64;
const num = (v, lo, hi) => (typeof v === 'number' && v >= lo && v <= hi ? v : NaN);
const fine = (v) => Math.round(v * 1000) / 1000;
/**
 * [warp, x, y, z, bodyYaw, lookYaw, lookPitch, flags, seen]
 * warp = number of the last teleport this player has carried out. The host ignores poses with an old number.
 * seen = host time this player's screen shows, for rewinding shots.
 */
export const packInput = (p) => [p.warp, fine(p.x), fine(p.y), fine(p.z), fine(p.yaw), fine(p.lookYaw), fine(p.lookPitch), p.flags, Math.round(p.seen)];
/** @returns {{warp:number,x:number,y:number,z:number,yaw:number,lookYaw:number,lookPitch:number,flags:number,seen:number}|undefined} */
export function unpackInput(raw) {
  if (!Array.isArray(raw) || raw.length !== 9) return undefined;
  const v = [num(raw[0], 0, 1e6), num(raw[1], -30, 30), num(raw[2], -10, 20), num(raw[3], -30, 30), num(raw[4], -7, 7), num(raw[5], -7, 7), num(raw[6], -2, 2), num(raw[7], 0, 255), num(raw[8], 0, 1e12)];
  if (v.some((n) => n !== n)) return undefined;
  const [warp, x, y, z, yaw, lookYaw, lookPitch, flags, seen] = v;
  return { warp, x, y, z, yaw, lookYaw, lookPitch, flags: flags | 0, seen };
}

// ---- actions ---------------------------------------------------------------------------------------------------------

const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const real = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
const point = (d) => real(d.x, -30, 30) && real(d.y, -10, 20) && real(d.z, -30, 30);
/**
 * press = net.press(name, data): rides the input frames, no answer. Success shows in snapshot, events or private view.
 * act = await net.act(name, data): answered, costs one host event each, only for menus.
 * target = innocent id, or MOVER + mover id. Lobby actions (option, start, ready, addBot, ...) are owned by shared/lobby.js.
 */
export const ACTIONS = {
  // hider
  become: { via: 'press', ok: (d) => int(d.target, 0, 1100) },
  lock: { via: 'press', ok: (d) => point(d) && real(d.yaw, -7, 7) },
  unlock: { via: 'press', ok: () => true },
  bolt: { via: 'press', ok: () => true },
  burst: { via: 'press', ok: () => true },
  decoy: { via: 'press', ok: () => true },
  hairball: { via: 'press', ok: (d) => real(d.yaw, -7, 7) },
  taunt: { via: 'press', ok: (d) => int(d.n, 0, TAUNTS.length - 1) && (d.x === undefined || point(d)) },
  /** after a stomp: e = how far off the perfect moment, ms */
  hop: { via: 'press', ok: (d) => int(d.id, 0, 1e6) && real(d.e, -2000, 2000) },
  // patrol. q = own running number, so the shooter recognises its shot in the event
  fire: { via: 'press', ok: (d) => int(d.q, 0, 1e6) && point(d) && real(d.yaw, -7, 7) && real(d.pitch, -2, 2) && real(d.seen, 0, 1e12) && real(d.charge ?? 0, 0, 1) },
  reload: { via: 'press', ok: () => true },
  stomp: { via: 'press', ok: () => true },
  swat: { via: 'press', ok: (d) => int(d.target, 0, 1100) },
  gadget: { via: 'press', ok: (d) => real(d.yaw, -7, 7) && real(d.pitch, -2, 2) },
  // ghost
  haunt: { via: 'press', ok: (d) => int(d.target, 0, 1100) && ['twitch', 'hop', 'whistle'].includes(d.how) },
  // everybody
  say: { via: 'press', ok: (d) => int(d.n, 0, SAY.patrol.length - 1) },
  gear: { via: 'press', ok: (d) => (d.blaster === undefined || int(d.blaster, 0, BLASTERS.length - 1)) && (d.gadget === undefined || int(d.gadget, 0, GADGETS.length - 1)) && (d.perk === undefined || int(d.perk, 0, PERKS.length - 1)) },
  looks: { via: 'press', ok: (d) => Array.isArray(d.looks) && d.looks.length === 8 && d.looks.every((v) => int(v, 0, 63)) },
  skip: { via: 'act', ok: () => true },
};
export const checkAction = (name, data) => {
  const row = Object.hasOwn(ACTIONS, name) && ACTIONS[name];
  return !!row && row.ok(data && typeof data === 'object' ? data : {});
};

// ---- events: ctx.broadcast(name, data). `time` is host ms, the client plays them when its picture reaches that time ----

/** hit: what the water met. A shot at a decoy looks like a hit innocent until `decoy` follows. */
export const HITS = ['none', 'wall', 'prop', 'hider', 'cat', 'patrol', 'decoy', 'wanderer'];
/**
 * Every event with its fields. s = seat index, m = mover id, p = innocent id, [x, y, z] = place.
 * Private ones (sent with ctx.send) are marked. View, HUD and sound switch on `type`, unknown types are ignored.
 */
export const EVENTS = {
  shot: 's q b(laster) from[x,y,z] to[[x,y,z],...one per drop] hits[index in HITS,...] target(prop, mover or seat, -1) back(0|1 backfire) soak(dealt, only for the shooter\'s hit mark) c(harge)',
  /** LOCAL, never sent. Your own shot arrives twice: `shot` with sure: 0 the moment you fire (hits are a guess, a hider looks like a prop),
   *  then `verdict` when the host has answered. Water and splash follow the first, MEOW, hit mark, burp and drips follow the second. */
  verdict: 'q hits to target back soak',
  poof: 'm at[x,y,z] from(kind or -1) to(kind) : somebody became something',
  settle: 'm at : a mover locked',
  burst: 's m at kind : disguise pops, cat with wings',
  bolt: 'm at',
  caught: 's by(seat or -1) kind at left(hiders dry) assist(seat or -1)',
  soaked: 's at : a patrol cat sits down for 5 s',
  stomp: 's at[x,y,z] id when(host ms of the stomp) reach : props hop at when + (delay + perMetre * distance) * 1000',
  late: 'm : missed the hop, second hop with a squeak',
  haunt: 'p or m how(twitch|hop|whistle) n(taunt) to[x,y,z,yaw] : breath of blue air',
  taunt: 'at[x,y,z] n(taunt) auto(0|1) m(-1 when thrown)',
  swat: 's target from[x,y,z] to[x,y,z,yaw] hit(index in HITS)',
  hairball: 's m at yaw who[seats]',
  gadget: 's kind(gadget id) id at until',
  trip: 'item m or s at : a cucumber worked',
  decoyhit: 'm at by : a decoy fell apart',
  say: 's n side(patrol|hider) : hider lines only reach hiders and ghosts',
  phase: 'name : bell, doors, music. Details are in shared.match',
  world: 'id(dark|noise|herd) seconds : starts in 2 s',
  tail: 's bell',
  ring: 's p(rogress 0..1)',
  escape: 's at',
  over: 'winner(hiders|patrol) : before the reveal',
  'you.hit': 'PRIVATE dry by : you lost water',
  'you.near': 'PRIVATE : a shot landed within half a metre',
  'you.nerve': 'PRIVATE n why',
  'you.decoy': 'PRIVATE m : one of your movers is this decoy',
  'you.hat': 'PRIVATE : something is on your head',
  'you.no': 'PRIVATE action why : refused, undo the prediction',
};

// ---- reliable state ---------------------------------------------------------------------------------------------------

/**
 * net.shared, one key per line, each well below 7 KB:
 *  match   { world, mode, seed, open:[0|1 x6], phase, endsAt, total, round, rounds, plan:{patrol,hiders,zones,hunt,catch}, golden, tail:{seat,bell}|null, event:{id,until}|null, dry:number, of:number }
 *  seats   { [seat index]: [role 0 yard 1 hider 2 patrol 3 ghost 4 watch, score, gain, alive 0|1, title] }
 *  looks   { [seat index]: [8 small numbers, LOOK_KEYS order] }
 *  moved   { [innocent id]: [x, y, z, yaw] or 0 when broken }      at most 60
 *  items   [[id, gadget index, x, y, z, until, seat], ...]
 *  reveal  RevealStop[] or null
 *  result  { kind:'round'|'match', winner:'hiders'|'patrol', rows:[{seat, score, gain, notes:string[]}], awards:[{seat, id, n}], hurt:number, next:{ [seat]: 'hider'|'patrol' } }
 *  lobby   lobby.view()
 *
 * Private view of one seat (only facts that change rarely, times are host ms):
 *  { role, warp:[n, x, y, z, yaw], mover, kind, color, locked, blaster, gadget, perk, soakedUntil, tank, reloadAt, hits:last hit ms,
 *    at:{ bolt, burst, hairball, stomp, gadget, taunt, become }, left:{ become, decoy, gadget, energy, energyAt }, taunt,
 *    crew:{ [mover id]: seat index } }                             crew is {} for the Patrol
 *
 * Checkpoint (public, no owner of a mover, <= 7.9 KB): match, plan, order of hunters, seats with role, score, statistics, dry, tools and pose,
 *  moved, items. handover(state) adds movers with owners and bot minds, it travels privately to the new host.
 */
export const SHARED_KEYS = ['match', 'seats', 'looks', 'moved', 'items', 'reveal', 'result', 'lobby'];
export const ROLES = ['yard', 'hider', 'patrol', 'ghost', 'watch'];
