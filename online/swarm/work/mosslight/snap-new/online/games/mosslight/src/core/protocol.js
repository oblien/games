// What travels between players, and how. Everything here is a contract between sim, play, world, cast, ui and audio.
//
//   motion    every client -> everybody, up to 14 per second   net.sendInput(encode(Motion, m))        about 25 characters
//   snapshot  host -> everybody, 15 per second                  encode(Snapshot, { seats, ents, nums })  at most 1,250 characters
//   shared    host -> everybody when a key changes               blocks, isle, fest, event, people
//   fx        host -> everybody, reliable, for things to see and hear once                              see FX
//   actions   client -> host, reliable with an answer            net.act(name, data)                    see ACTIONS
//
// Append to lists, never reorder: indices travel.
import { struct, list, maybe, uint, range, angle, bool, oneOf, varint, encode, decode } from '../../../../shared/pack.js';

export { encode, decode };

/* ------------------------------------------------------------------ enums */

/** How a body moves. 'arc' is a cannon flight that follows fest.fly, nobody steers it. */
export const MODES = ['walk', 'swim', 'glide', 'fly', 'dragon', 'car', 'rider', 'arc'];
/** What a body is. heckler: out in Hot Duck, a duck with a job. watch: spectator in the Mayor's balloon. */
export const FORMS = ['traveller', 'duck', 'sheep', 'dog', 'bubble', 'snooze', 'heckler', 'watch'];
/** What somebody carries in both hands. */
export const CARRY = ['', 'duck', 'wood', 'silver', 'gold', 'egg', 'soap', 'crate'];
/** Bits of status.lock: what a body may not do right now. The controller and the Locals both obey them. */
export const LOCK = { fire: 1, jump: 2, fly: 4, move: 8, grab: 16 };
export const NOBODY = 15;

/**
 * Things in the world that are not people. One row each: { id, kind, x, y, z, yaw, state, value, owner }.
 * owner is a seat index or NOBODY. cast/ draws them, sim/ and events/ make them. value is 0..255.
 */
export const KINDS = [
  'none',
  'pod', //        prank pod. state 1: taken, grows back while value rises
  'honey', //      puddle on the ground, value: life left
  'bubble', //     flying bubble. state 1: somebody (owner) floats inside
  'umbrella', //   open in front of owner, value: hits left
  'bees', //       swarm around owner
  'duckbomb', //   lobbed duck, value: fuse
  'hotduck', //    sits on owner's head, value: how swollen (0..255), state 1: about to burst
  'crown', //      owner wears it, or it lies on the ground (owner NOBODY). A beam of light stands on it
  'crate', //      state: 0 wood 1 silver 2 gold, value: height of the parachute while falling
  'balloon', //    state: 0 wood 1 silver 2 gold
  'cart', //       state: team, value: crates inside
  'fountain', //   state: team that owns it (0 grey), value: how far it is turned by owner's team
  'throne', //     walks. owner: who scores, state 1: crowded, 2: golden
  'clover', //     state 1: being eaten, value: progress
  'sheep', //      state: 0 graze 1 walk 2 hop 3 headbutt 4 startled, value: height of the hop
  'egg', //        golden egg. owner carries it, or parachute (state 1)
  'ring', //       sky ring or golden ring, state 1: next, value: size
  'soap', //       bar of soap, state 1: foam circle on the shell
  'barnacle', //   on Mossback, value: dirt left, state 1: the golden one
  'turtle', //     Old Mossback. state: index of BOSS, value: progress of that act 0..255
  'wave', //       ring wave, value: radius in 0.125 m
  'gate', //       race arch, state 1: next one of owner
  'item', //       pod floating over the road or in the sky
  'plot', //       building plot. state: seat or pair, blocks in event.plots
  'turret', //     reserved
  'marker', //     glowing circle on the ground, value: radius in 0.125 m, state: team
  'mayor', //      Mayor Puddle in his balloon: always over the next site
];
export const KIND = Object.fromEntries(KINDS.map((k, i) => [k, i]));
/** Acts of Old Mossback, entity 'turtle' state. */
export const BOSS = ['asleep', 'rise', 'idle', 'slap', 'roll', 'burp', 'shake', 'inhale', 'sneeze', 'happy', 'doze'];

/* ----------------------------------------------------------------- codecs */

/** The whole playable area: island, coast, Dragon Lands. */
export const BOUNDS = { x: [-210, 210], z: [-380, 210], y: [-1, 81] };
const X = range(...BOUNDS.x, 0.01), Z = range(...BOUNDS.z, 0.01), Y = range(...BOUNDS.y, 0.02);

/** One frame of somebody's own body. t: net.time() in 1/60 s, see stamp() and unstamp(). */
export const Motion = struct({
  t: uint(14),
  ack: uint(3), // number of the last warp this client obeyed, see Status.warp
  mode: oneOf(MODES),
  x: X, y: Y, z: Z,
  yaw: angle(9), // where the body looks
  aim: angle(11), // where the lens looks, seen from the muzzle
  pitch: range(-1.5, 1.5, 0.006), // up is positive
  vx: range(-48, 48, 0.1), vy: range(-32, 32, 0.25), vz: range(-48, 48, 0.1),
  grounded: bool,
  fire: bool, // the splash button is down. The host runs the weapon clock
  armed: bool, // holds the splasher
  boost: bool, // wing or dragon dash, car boost
  cast: bool, // fishing
  busy: bool, // a menu is open or the window has no focus
  grab: uint(3), // counts presses, so a lost frame loses nothing
  prank: uint(3),
  emote: uint(4), // index of EMOTES while it plays
  car: maybe(struct({ id: uint(3), steer: range(-1, 1, 0.0625), slip: angle(8), brake: bool, throttle: range(-1, 1, 0.5) })),
  dragon: maybe(uint(2)),
});

export const Status = struct({
  form: oneOf(FORMS),
  scale: uint(2), // index of SCALES
  drops: uint(3),
  out: bool, // no longer scores in this event
  safe: bool, // cannot be splashed right now
  crown: bool,
  team: uint(3), // index of TEAMS
  role: uint(3), // meaning belongs to the event, e.g. 1 shepherd
  pace: range(0, 3.1, 0.05), // factor on every ground speed
  lock: uint(5), // LOCK bits
  gun: uint(2), // index of SPLASHERS
  tank: uint(5),
  prank: uint(4), // index of PRANKS
  carry: uint(3), // index of CARRY
  holder: uint(4), // seat index of who carries this body, or NOBODY
  score: varint, // points in this event
  /** The newest shove. A client applies it to its own body when n changes. */
  push: maybe(struct({ n: uint(3), x: range(-32, 32, 0.25), y: range(-4, 27, 0.25), z: range(-32, 32, 0.25) })),
  /** The host moved this body. The client jumps there and answers with motion.ack = n. Until then its frames are ignored. */
  warp: maybe(struct({ n: uint(3), x: X, y: Y, z: Z, yaw: angle(9) })),
});

export const Entity = struct({
  id: uint(6), kind: uint(6),
  x: range(...BOUNDS.x, 0.02), y: range(-4, 81, 0.02), z: range(...BOUNDS.z, 0.02),
  yaw: angle(6), state: uint(4), value: uint(8), owner: uint(4),
});

export const LIMIT = { seats: 8, ents: 48, nums: 16 };
/** seats: { i, m: Motion, s: Status }. ents: Entity rows. nums: free counters of the running event, see its hud(). */
export const Snapshot = struct({
  seats: list(struct({ i: uint(4), m: Motion, s: Status }), LIMIT.seats),
  ents: list(Entity, 63),
  nums: list(varint, 31),
});

/** Synced milliseconds to a stamp and back. A stamp repeats after 273 s, so it is read relative to now. */
export const stamp = (ms) => Math.round((ms * 60) / 1000) & 16383;
export function unstamp(t, now) {
  let d = (t - stamp(now)) & 16383;
  if (d > 8191) d -= 16384;
  return now + (d * 1000) / 60;
}

/* ------------------------------------------------------------ fx and actions */

/**
 * ctx.broadcast('fx', [name, ...args]). Seats are indices. Handled by cast.fx (world), ui.fx (feed, banner), audio.fx.
 * Splashes, drops, pushes, carried things and entities are NOT here: they are visible in the snapshot.
 */
export const FX = {
  hit: ['by', 'who', 'drops'], // a splash landed
  duck: ['by', 'who'], //        by may be NOBODY
  fluff: ['who'], //             duck becomes a traveller again
  grab: ['who', 'what'], //      what: index of CARRY
  drop: ['who', 'what'],
  toss: ['by', 'who'],
  plop: ['who', 'x', 'z'], //    a thrown duck landed
  prank: ['who', 'prank', 'yaw'],
  pop: ['x', 'y', 'z', 'kind'], // an entity burst: KINDS index
  score: ['who', 'points', 'why'], // floating number at who
  team: ['team', 'points', 'why'],
  crown: ['who', 'from'],
  bang: ['who', 'x', 'z'], //    hot duck
  shove: ['by', 'who', 'power'],
  whistle: ['at'], //            sim ms when real sheep hop
  boss: ['act', 'ms'],
  scrub: ['who', 'x', 'y', 'z'],
  finish: ['who', 'place'],
  lap: ['who', 'lap'],
  spring: ['ms'], //             cannon fires for everybody
  phase: ['phase'],
  mayor: ['line', 'who'], //     index of MAYOR
  bubble: ['who', 'line'], //    index of BUBBLES, or 10 + n: LOCALS[...].says[n]
  emote: ['who', 'emote'],
  join: ['who'], //              dropped in by umbrella
  leave: ['who', 'local'], //    local: seat that took over, or NOBODY
  medal: ['award', 'who'],
  light: ['who'], //             the Mosslight burns
  world: ['kind', 'who', 'x', 'y', 'z'], // island actions with an effect: gem, chest, note, ring, feed, stamp, trick, pop, light, fish, add, remove, element
  sting: ['name'], //            free cue of an event for audio/ and ui/, e.g. 'flood', 'golden'
};

/** net.act(name, data). `by`: who may use it. The host checks everything again. */
export const ACTIONS = {
  world: { by: 'all', data: '{ cmd, m }  legacy command of src/rules plus the packed Motion it was made from' },
  look: { by: 'all', data: '{ look, xp, seen }  look: seven characters. seen: festivals finished' },
  ready: { by: 'all', data: '{ on }' },
  start: { by: 'host', data: '{ mode: "festival" | "rivals" }' },
  option: { by: 'host', data: '{ key, value }  keys of OPTIONS' },
  stop: { by: 'host', data: 'back to the Open Island' },
  pick: { by: 'the chooser', data: '{ card: 0..2 }' },
  join: { by: 'all', data: '{ on }  accept or leave an island call' },
  ring: { by: 'all', data: '{ event }  the bell: one single event in the Open Island' },
  again: { by: 'all', data: '{ on }  vote for another day' },
  gun: { by: 'all', data: '{ gun }  index of SPLASHERS, between events' },
  emote: { by: 'all', data: '{ emote }  index of EMOTES' },
  bubble: { by: 'all', data: '{ line }  index of BUBBLES' },
  event: { by: 'all', data: '{ ... }  passed to the running event: def.action(g, who, data)' },
  skip: { by: 'host', data: 'tests and ceremony: end the current phase' },
};

export const OPTIONS = {
  day: { label: 'Day', values: ['short', 'full'], default: 'short' },
  friends: { label: 'Friends', values: ['against', 'together'], default: 'against' },
  locals: { label: 'Locals', values: [0, 4, 6, 8], default: 6 },
  mood: { label: 'Mood', values: ['auto', 'sleepy', 'cheerful', 'feisty'], default: 'auto' },
  twists: { label: 'Twists', values: ['off', 'some', 'every'], default: 'some' },
  calls: { label: 'Island calls', values: [true, false], default: true },
};

export const NET = { tick: 30, snapshotHz: 15, inputHz: 15, viewDelay: 110, checkpointMs: 5000, festivalBytes: 1400 };
