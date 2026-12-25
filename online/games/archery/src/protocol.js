// THE CONTRACT between host, clients, visuals and HUD: what travels, in which channel, with which names.
// Change something here only together with everybody who reads it (docs/PLAN.md section 4). New fields go to the end.
import { struct, list, uint, range, angle, encode, decode } from '../../../shared/pack.js';
import { MAP_IDS } from './data/maps.js';

/**
 * CHANNELS
 *   snapshot  host to all, 15 per second, may get lost: archers, loose hats, movers. Packed text, see Snapshot
 *   shared    host to all, reliable, only changed keys: lobby, cast, match, zones, stands, pickups, board
 *   event     host to all, reliable, in order: EVENTS below
 *   pose      guest to host, about 14 per second, newest wins: his own body. Packed text, see Pose
 *   press     guest to host, travels with the pose, repeated until received: ACTIONS below
 *   act       guest to host, reliable with an answer: lobby actions and REQUESTS below
 */

const X = range(-34, 74, 0.02), Y = range(-20, 28, 0.02), Z = range(-34, 58, 0.02);
const Hat = struct({ k: uint(5), o: uint(4) }); // kind in HATS, archer slot of the owner (15: nobody)

/** Movers are things that travel or can be hit without being an archer. The position in the list is the number on the wire. */
export const MOVER_KINDS = ['falcon', 'snowball', 'fake', 'peel', 'chicken', 'straw', 'pigeon', 'goose', 'turnip', 'crown', 'dummy', 'bolt'];

const ArcherRow = struct({
  i: uint(4), x: X, y: Y, z: Z, yaw: angle(9), pitch: range(-1.4, 1.4, 0.02), hp: uint(8), draw: range(0, 1, 1 / 15), act: uint(3), actTime: range(0, 1.5, 0.05),
  fl: uint(15), ep: uint(3), ult: uint(7), cool: range(0, 15.5, 0.5), hats: list(Hat, 20),
});
/** s: 0 flying from the head of archer `f`, 1 on the floor, 2 about to vanish */
const LooseRow = struct({ id: uint(10), k: uint(5), o: uint(4), x: X, y: range(0, 6, 0.1), z: Z, f: uint(4), s: uint(2) });
/** by: owner slot or 15. n: free use per kind (hats carried, look, variant). hp: 0 to 15 share of its health */
const MoverRow = struct({ id: uint(6), k: uint(4), by: uint(4), x: X, y: Y, z: Z, yaw: angle(8), hp: uint(4), n: uint(5) });
const SnapshotType = struct({ map: uint(2), n: uint(5), archers: list(ArcherRow, 10), loose: list(LooseRow, 48), movers: list(MoverRow, 28) });

/** n is the world number: it changes with every new match, event or round, so old positions are never mixed with new ones. */
export const encodeSnapshot = (value) => encode(SnapshotType, value);
export const decodeSnapshot = (text) => decode(SnapshotType, text);

const PoseType = struct({ ep: uint(3), t: uint(18), x: X, y: Y, z: Z, vx: range(-16, 16, 0.1), vy: range(-32, 32, 0.25), vz: range(-16, 16, 0.1), yaw: angle(12), pitch: range(-1.4, 1.4, 0.004), draw: range(0, 1, 1 / 15), act: uint(3), idle: uint(1) });
const WRAP = 2 ** 18; // times travel modulo 262 seconds
/** pose: { ep, t (ms, net.hostTime()), x, y, z, vx, vy, vz, yaw, pitch, draw 0..1, act, idle } */
export const encodePose = (pose) => encode(PoseType, { ...pose, t: Math.round(pose.t) % WRAP });
/** @param {number} now host time in ms, to undo the wrap */
export function decodePose(text, now) {
  const p = typeof text === 'string' && text.length < 60 ? decode(PoseType, text) : null;
  if (!p) return null;
  const base = Math.floor(now / WRAP) * WRAP;
  p.t = [base - WRAP + p.t, base + p.t, base + WRAP + p.t].reduce((a, b) => (Math.abs(b - now) < Math.abs(a - now) ? b : a));
  return p;
}
export const mapOfSnapshot = (s) => MAP_IDS[s.map] ?? MAP_IDS[0];

/**
 * EVENTS, host to all. i: archer slot the event is about. by: slot of who caused it, -1 for nobody.
 * Clients play an event when their delayed picture reaches its time, at once when it is about the local player.
 */
export const EVENTS = {
  // fight
  shot: 'a arrow id, i, k ARROW_KINDS name, x y z start, yaw p direction, v speed, g gravity, o golden 0|1, t release time, n nonce of the shooter',
  refuse: 'i, n: the shot with this nonce did not count (dead, too early). Fade the predicted arrow out',
  stick: 'a, x y z, s solid index | -1 ground | -2 hedge | -3 a mover (bird, snowball, false Hawk), k, safe?: slot that was behind cover',
  gone: 'a: flew away or fell into the river',
  dodge: 'i, by, a: rolled in time, show DODGED on both screens',
  hit: 'i, by, d damage, h headshot 0|1, hp left, k what hit, a arrow id, ox oy oz impact relative to the feet of i',
  defeat: 'i, by, how, h, n hats lost, dbl double K.O. 0|1, dist metres, back seconds until the return',
  spawn: 'i, x z yaw, h hero id, safe seconds',
  heal: 'i, n',
  push: 'i, x y z metres per second, why: the owner of i applies it to his body at once',
  warp: 'i, x y z, ep epoch, why spawn|swap|speed|carry|free: the owner of i jumps there. carry: into a snowball (ACT.BALL, he follows the mover), free: out of it',
  slip: 'i, by, x z: stepped on a banana peel at x z',
  roll: 'i, x z direction', pad: 'i', arm: 'i, k special|ult', tip: 'i',
  cast: 'i, k ultimate id, x y z, a yaw, p pitch, n nonce',
  blast: 'x y z, r radius, k kind, i who. Kinds: gust boom pop (decree) dragon rift snowball bolt (feet of the struck archer) sunbeam (start of the ray) magnet (the pile) falcon (claws on a head) feathers (the bird is gone) monkey (a false Hawk popped) puff (false Hawks come or go) hedge (shot to pieces)',
  // hats
  pop: 'i, by, n how many, left, why head|tower|defeat|roll|...',
  grab: 'i, k kind, o owner, id, n tower size, save? 1',
  bank: 'i, t team, k, o, n total on the stand, row how many in a row',
  rob: 'i, t team that loses it, k, o, n total left, row',
  score: 't team | i archer, n points, why',
  // match
  phase: 'p new phase id of the mode, plus anything the mode wants to show (title, sub, n, left)',
  lastcall: 'nothing', bell: 'nothing',
  decree: 'k id, on 1 announced | 2 begins | 0 ends',
  segment: 'n pair 1..3, on 1 shakes | 2 falls',
  take: 'i, k pie|crate, s special id for a crate', tomato: 'i thrower, x y z start, vx vy vz, t: flies with gravity CFG.GRAVITY', splat: 'i who was hit | -1, by, x y z', yell: 'i, k boo|cheer',
  sit: 'i, on 1 out of the round (heckler) | 0 back', over: 'win team | slot | -1, why', join: 'i, who person, how takeover|new', left: 'i, who person', emote: 'i, k',
};

/**
 * ZONES: patches in view.zones, { id, k, x, y, z, r, from, until, by, team, ...extra }. Times are host ms: before `from` it is only a warning, at `until` it is over.
 * `extra` below. Whoever creates a zone fills it, whoever draws it relies on it. "drawn by" is the package that puts it on screen, the others ignore it.
 */
export const ZONES = {
  bramble: 'drawn by core. slow speed factor. Thorns on the ground', ice: 'drawn by core. grip. Shiny ice on the ground',
  flare: 'drawn by core. Stuck flare at x y z, rivals within r carry FLAG.REVEALED', hedge: 'drawn by core. yaw across, w width, h height, d depth, hp 0..1. Stops arrows of the other team',
  dragon: 'drawn by core. warning shadow, lands at until', beam: 'drawn by core. ex ey ez end. Until from: charging and still turning, then it burns',
  cloud: 'drawn by core. Bolts come as event blast k "bolt"', rift: 'drawn by core. pull', rod: 'drawn by core. on: slot of the crackling archer, strikes at until',
  rain: 'drawn by core. Arrow Rain of Showdown: safe circle, r radius at from, r2 radius at until. Outside hurts', light: 'drawn by core. Column of light where the Golden Crown lands at until',
  hill: 'drawn by world. Top of the keep in King of the Keep. on: slot of the archer who is alone up there, 15 nobody or contested',
};
/** MOVERS in view.movers: { id, k, by, x, y, z, yaw, hp 0..15, n }. Drawn by core: falcon snowball peel bolt crown. By heroes: fake. By world: chicken straw pigeon goose turnip dummy. */
export const MOVERS = {
  falcon: 'by: whose bird, n: hats it carries', snowball: 'n: archers rolled up inside', fake: 'a false Hawk: looks like archer `by`, wears his tower. n: 1 draws, 2 rolls',
  peel: 'banana peel on the ground', chicken: 'n: hat kind on its head', straw: 'straw target on a socket of the map', pigeon: 'flies', goose: 'hp: three hits', turnip: 'do not shoot',
  crown: 'the Golden Crown falling, afterwards it is a loose hat of kind golden', dummy: 'straw man of the warm-up, n: 1 wears a cooking pot', bolt: 'reserved',
};
/**
 * view.status per mode, exactly what status(w) of the mode returns. Host ms for every time. The HUD reads nothing else about a mode.
 * `dec` in every mode: { k: decree id, from, until } while one is announced or running, otherwise missing.
 */
export const MODE_STATUS = {
  warmup: '{}',
  heist: 'target, ends, last 0|1 last call, score [blue, red], by "hats" | "defeats", over 0|1 overtime: next hat wins',
  showdown: 'phase "ready" | "fight" | "after", ends end of the phase, round 1..8, of 8, stake hats at stake, hats [per side], alive [per side], onehit 0|1, won team of the last round or -1, road? { i 0..7, twist }',
  festival: 'phase "intro" | "play" | "podium", ends, event "fair" | "last" | "king" | "rumble", i 0..3, order [event ids], total { slot: hats won so far }, now { slot: hats or points in this event }, place? { slot: place } on the podium, onehit 0|1',
};

/** ACTIONS, sent with net.press by people and called directly by bots. t and v are host times in ms. */
export const ACTIONS = {
  shot: 'n nonce, t release, v time of the picture the shooter saw, x y z feet, a yaw, p pitch, d ms drawn, k "" | special | ult',
  roll: 't, x z direction', pad: 't', arm: 'k "" | special | ult', tip: '',
  tomato: 'a yaw, p pitch, s seat 0..3', yell: 'k boo | cheer', slip: 'id of the banana peel',
};
/** REQUESTS, sent with net.act. The lobby owns pick, team, ready, option, start, cancel, addBot, removeBot, rematch, toLobby, shuffleTeams. */
export const REQUESTS = {
  wear: '{ hat id, look 0..2, trail id, tip id, level, tier, want: hat kinds the player is still missing }: cosmetics, never rules',
  hero: '{ hero }: change hero, at once in the lobby, at the next return in a match',
  emote: '{ k }',
  reset: 'warm-up only: put the dummy and the hats back',
};

/** Numbers in events are rounded so that a bundle stays small. */
export const short = (v) => Math.round(v * 100) / 100;
