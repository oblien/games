// The contract between simulation, network, view and interface. Nothing here touches the DOM, three.js or the network.
// Owner: core. Append only: everybody reads this file. Ids are positions in the lists, so never reorder them.
import { struct, list, maybe, uint, range, angle, bool, encode, decode } from '../../../shared/pack.js';

// ---------------------------------------------------------------------------------------------------- world conventions
// Metres, seconds, y up. Blue = team 0 attacks -z, red = team 1 attacks +z. x is to the right for blue.
// yaw 0 looks along +z (glTF standard): direction = (sin yaw, cos yaw), object.rotation.y = yaw.
// Eight fixed slots: 0-2 blue heroes, 3 blue Warden, 4-6 red heroes, 7 red Warden. Unused slots are null in snapshots.
export const SLOTS = 8;
export const teamOf = (slot) => slot >> 2;
export const isKeeper = (slot) => (slot & 3) === 3;
export const attackZ = (team) => (team === 0 ? -1 : 1);
export const dirOf = (yaw) => ({ x: Math.sin(yaw), z: Math.cos(yaw) });
export const yawOf = (x, z) => Math.atan2(x, z);

export const PHASES = ['warmup', 'intro', 'kickoff', 'play', 'goal', 'half', 'golden', 'end'];
export const PHASE = Object.freeze(Object.fromEntries(PHASES.map((p, i) => [p, i])));
/** In these phases bodies obey their players. In 'intro' and 'end' they stand. */
export const LIVE = new Set(['warmup', 'play', 'golden', 'goal', 'kickoff']);

/** What a body is doing. `at` in ViewBody says for how many seconds. 0 = running, standing (locomotion). */
export const ACTS = ['none', 'kick', 'pass', 'lob', 'volley', 'header', 'poke', 'slide', 'hop', 'leap', 'trap', 'dash', 'blink', 'cast', 'ult', 'getup', 'clash', 'call',
  'diveL', 'diveR', 'catch', 'throw', 'punt', 'punch', 'jump', 'help', 'cheer', 'dance', 'sad', 'windup', 'panic', 'tired'];
export const ACT = Object.freeze(Object.fromEntries(ACTS.map((a, i) => [a, i])));

export const STATUSES = ['none', 'knocked', 'frozen', 'zapped', 'lifted', 'pancake'];
export const STATUS = Object.freeze(Object.fromEntries(STATUSES.map((s, i) => [s, i])));

/** Bits of ViewBody.flags */
export const FLAG = Object.freeze({ sprint: 1, charging: 2, slippery: 4, immune: 8, auto: 16, overdrive: 32, holding: 64, calling: 128, phased: 256 });

/** Effect a flying ball carries. Position = id in the snapshot. */
export const FLIGHTS = ['none', 'frost', 'void', 'volt', 'quake', 'boom', 'gale', 'rune'];
export const ELEMENT_IDS = FLIGHTS;
export const elementId = (name) => Math.max(0, FLIGHTS.indexOf(name));

/** Things on the pitch. r = radius or half width, d = second size, yaw = direction. */
export const ZONES = ['none', 'iceLane', 'iceFloor', 'rampart', 'updraft', 'singularity', 'quakeRing', 'hurricane', 'vent', 'bumper', 'scorch', 'mitts'];
export const ZONE = Object.freeze(Object.fromEntries(ZONES.map((z, i) => [z, i])));

// ---------------------------------------------------------------------------------------------------- snapshot, 15 per second
const Body = struct({
  x: range(-28, 28, 0.02), y: range(0, 14, 0.04), z: range(-28.5, 28.5, 0.02), yaw: angle(8), vx: range(-40, 40, 0.16), vz: range(-40, 40, 0.16),
  act: uint(5), at: range(0, 6.3, 0.05), status: uint(3), left: range(0, 3.1, 0.1), flags: uint(9),
  flux: range(0, 100, 2), ult: range(0, 100, 1), cd: range(0, 12.7, 0.1), size: range(0.4, 1.95, 0.05),
  spd: range(0, 2.5, 0.04), grip: range(0, 1.24, 0.04), hop: range(0, 3.1, 0.1), vy: range(-16, 16, 0.25),
});
const Ball = struct({
  id: uint(3), x: range(-28, 28, 0.015), y: range(0, 14, 0.015), z: range(-28.5, 28.5, 0.015), vx: range(-45, 45, 0.045), vy: range(-30, 30, 0.06), vz: range(-45, 45, 0.045),
  spin: range(-25, 25, 0.2), owner: uint(4), last: uint(4), charge: uint(2), fuse: range(0, 6.3, 0.05), el: uint(3), fake: bool, flight: uint(3), ft: range(0, 3.1, 0.05), r: range(0.15, 1.1, 0.03), kick: uint(6),
});
const Zone = struct({ id: uint(6), type: uint(4), team: uint(1), x: range(-28, 28, 0.06), z: range(-28.5, 28.5, 0.06), yaw: angle(7), r: range(0, 15.5, 0.25), d: range(0, 15.5, 0.25), age: range(0, 12.7, 0.1), left: range(0, 12.7, 0.1) });
const Head = struct({
  phase: uint(4), arena: uint(2), clock: range(0, 409, 0.1), pt: range(0, 51, 0.1), pl: range(0, 51, 0.1), goalW: range(4, 16.7, 0.1), goalH: range(2, 5.1, 0.1), goalX: range(-8, 8, 0.05),
  surge: bool, card: uint(4), cardLeft: range(0, 31, 0.5), gravity: range(0.2, 1.4, 0.05), ice: bool, windX: range(-6, 6, 0.4), windZ: range(-6, 6, 0.4), kick: uint(4),
});
/** null for "nobody" fields: owner, last and kick use 15. fuse 0 = no fuse. `kick` in Head = team that owns the kick-off, 2 = jump ball. */
const Snapshot = struct({ h: Head, b: list(maybe(Body), SLOTS), o: list(Ball, 7), z: list(Zone, 15) });
export const NOBODY = 15;

/** @param {{h:object,b:(object|null)[],o:object[],z:object[]}} snap */
export const encodeSnapshot = (snap) => encode(Snapshot, snap);
/** @returns {{h:SnapHead,b:(SnapBody|null)[],o:SnapBall[],z:SnapZone[]}|null} */
export const decodeSnapshot = (text) => (typeof text === 'string' ? decode(Snapshot, text) : null);

// ---------------------------------------------------------------------------------------------------- player -> host
/**
 * Continuous input, sent every frame through net.sendInput. Integers only.
 * m: [x, z] stick in WORLD axes -100..100 (red players' sticks are already turned), f: 1 sprint, 2 loading a shot, a: aim yaw -128..127 (128 = PI)
 * @typedef {{m:[number,number], f:number, a:number}} RawInput
 * What the simulation and the predictor use, for people and bots alike:
 * @typedef {{x:number,z:number,sprint:boolean,load:boolean,aim:number}} Intent
 */
export const NEUTRAL = Object.freeze({ x: 0, z: 0, sprint: false, load: false, aim: 0 });
export function packInput({ x = 0, z = 0, sprint = false, load = false, aim = 0 }) {
  return { m: [Math.round(x * 100), Math.round(z * 100)], f: (sprint ? 1 : 0) | (load ? 2 : 0), a: Math.round((aim / Math.PI) * 127) };
}
const num = (v, lo, hi, fallback = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback);
/** @returns {Intent|undefined} undefined = ignore this frame */
export function readInput(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.m)) return undefined;
  let x = num(raw.m[0], -100, 100) / 100, z = num(raw.m[1], -100, 100) / 100;
  const n = Math.hypot(x, z);
  if (n > 1) { x /= n; z /= n; }
  const f = num(raw.f, 0, 255) | 0;
  return { x, z, sprint: !!(f & 1), load: !!(f & 2), aim: (num(raw.a, -128, 128) / 127) * Math.PI };
}

/**
 * Buttons travel with net.press(name, data): applied exactly once, no answer. `a` is an aim yaw in radians, null = the simulation chooses.
 *   kick   {p:0..1 load, a, h:0..1 height at the goal, q:bool perfect zone}   shoot, volley, punt (Warden with ball)
 *   pass   {to:slot|-1, a, lob:bool}      throw for the Warden
 *   tackle {a, t?}                        poke, slide while sprinting, dive for the Warden. t: host time the attacker saw, net/client.js adds it
 *   hop {}   skill {a, d:0..1 distance}   ult {a, d}   call {}   mash {}   emote {id}
 * Requests with an answer use net.act(name, data): everything lobby.js owns, plus
 *   jumpIn {slot?}   watch {}   hero {hero}   card {i}   skip {} (vote to skip the replay)   reroll {} (host, team names)
 *   keeper {on}  I want to be the Warden of my team, between rounds. Shown in match.keepers
 */
export const PRESSES = ['kick', 'pass', 'tackle', 'hop', 'skill', 'ult', 'call', 'mash', 'emote'];
/** @returns {any} cleaned copy, or null when the message makes no sense */
export function readPress(name, d) {
  const yaw = d?.a == null ? null : num(d.a, -7, 7);
  if (name === 'kick') return { p: num(d?.p, 0, 1), a: yaw, h: d?.h == null ? null : num(d.h, 0, 1), q: d?.q === true };
  if (name === 'pass') return { to: Number.isInteger(d?.to) && d.to >= 0 && d.to < SLOTS ? d.to : -1, a: yaw, lob: d?.lob === true };
  if (name === 'skill' || name === 'ult') return { a: yaw, d: num(d?.d, 0, 1, 1) };
  if (name === 'tackle') return { a: yaw, t: num(d?.t, 0, 1e12) };
  if (name === 'emote') return { id: num(d?.id, 0, 15) | 0 };
  return PRESSES.includes(name) ? {} : null;
}

// ---------------------------------------------------------------------------------------------------- host -> everybody, reliable
/**
 * Events sent with ctx.broadcast(name, data). Slots are numbers, positions [x, y, z] rounded to centimetres. `t` in the view = host time in ms.
 *   kick     {s, k:'shot'|'pass'|'lob'|'volley'|'header'|'punt'|'throw', b:ballId, n:kick number, p:[..], v:[..], w:spin, c:charge, f:flight id, to:slot|-1, q:perfect}
 *   trap     {s, from:slot|-1, plus:0|1|2, c:charge, why:'pass'|'wall'|'ankle'|'crowd'|'steal'|'loose', el:element id}
 *   steal    {s, from, how:'poke'|'slide'|'shoulder'|'power', c}
 *   tackle   {s, kind:'poke'|'slide', hit:slot|-1}      ankle {s, by}       clash {a, b, p}
 *   status   {s, st:status id, sec, by:slot|-1}         help {s, by}
 *   charge   {c, fuse:seconds, s}                       overload {p, s:carrier|-1, hit:[slots]}
 *   save     {s, catch:bool, p, by}                     post {p, v}          wall {p, v}        block {s, p, c}
 *   skill    {s, h:hero id, p, a, d}                    ult {s, h, p, a, d, up:windup seconds}
 *   impact   {el, p, s}                                 boom {k:string, p, s} free effects of the powers package
 *   goal     {team, s:scorer|-1, own:bool, value, chain:[slots], kmh, dist, golden:bool, score:[b,r], p, combo:string|null}
 *   phase    {p:phase name, half}                       surge {}             nets {}            card {id, on:bool}
 *   combo    {id, s}                                    boost {s, id}        emote {s, id}      say {s, text} bot bubble
 *   joined   {s, name}                                  left {s, name}       whistle {}
 */
export const EVENTS = ['kick', 'trap', 'steal', 'tackle', 'ankle', 'clash', 'status', 'help', 'charge', 'overload', 'save', 'post', 'wall', 'block', 'skill', 'ult', 'impact', 'boom', 'goal', 'phase', 'surge', 'nets', 'card', 'combo', 'boost', 'emote', 'say', 'joined', 'left', 'whistle'];
export const round2 = (v) => Math.round(v * 100) / 100;
export const point = (o) => [round2(o.x), round2(o.y ?? 0), round2(o.z)];

// ---------------------------------------------------------------------------------------------------- slow public state (net.shared)
/**
 * @typedef {{slot:number,team:number,keeper:boolean,hero:string,seat:number,name:string,bot:boolean,auto:boolean,boosts:string[],points:number,goals:number}} RosterRow seat: index of the player or -1
 * @typedef {{mode:string,arena:string,perTeam:number,half:number,score:[number,number],series:[number,number],names:[string,string],colors:[string,string],
 *   golden:boolean,emptyNets:boolean,skipVotes:number,skipNeed:number,keepers:[string|null,string|null],level:string}} MatchInfo
 *   keepers: seat ids of the people who asked for the goal, per team. level: bots of this match, 'rookie' | 'pro' | 'legend'
 * @typedef {{open:boolean, seats:Record<number, {cards:string[], picked:string|null}>, until:number}} Draft keyed by seat index, until = host time in ms
 * net.shared = { lobby: lobby.view(), match: MatchInfo, roster: RosterRow[], draft: Draft|null }
 * lobby.results = { title, subtitle, winners, rows, awards, mvp, replay: event time of the best goal in ms | 0 } made by sim/match.js for stage.results
 */

// ---------------------------------------------------------------------------------------------------- what is drawn every frame
/**
 * Made by src/net/client.js (live) or src/net/replay.js (replay). View and interface read it and never change it. Objects are reused between frames.
 * @typedef {{slot:number,team:number,keeper:boolean,hero:string,name:string,human:boolean,auto:boolean,me:boolean,boosts:string[],
 *   x:number,y:number,z:number,yaw:number,vx:number,vz:number,speed:number,act:number,at:number,status:number,left:number,flags:number,
 *   flux:number,ult:number,cd:number,size:number,spd:number,grip:number,hop:number,hasBall:boolean}} ViewBody
 *   act/at: action id and seconds since it began. left: seconds until the status ends
 * @typedef {{id:number,x:number,y:number,z:number,vx:number,vy:number,vz:number,spin:number,owner:number,last:number,charge:number,fuse:number,el:number,fake:boolean,flight:number,ft:number,r:number}} ViewBall owner -1 = free, fuse = seconds left or 0
 * @typedef {{id:number,type:number,team:number,x:number,z:number,yaw:number,r:number,d:number,age:number,left:number}} ViewZone
 * @typedef {{time:number,dt:number,replay:boolean,phase:string,phaseTime:number,phaseLeft:number,clock:number,surge:boolean,arena:string,
 *   goalW:number,goalH:number,goalX:number,card:number,cardLeft:number,gravity:number,ice:boolean,wind:[number,number],kickoff:number,
 *   bodies:(ViewBody|null)[],balls:ViewBall[],zones:ViewZone[],me:number,team:number,ball:ViewBall|null,
 *   situation:'mine'|'ours'|'theirs'|'loose'|'incoming', target:number, load:number, info:MatchInfo, roster:RosterRow[]}} ViewFrame
 *   me: own slot or -1 (watching). team: own team, 0 while watching. ball: the first real ball. target: slot a PASS would reach now or -1. load: 0..1 of my shot
 */
export const SITUATIONS = ['mine', 'ours', 'theirs', 'loose', 'incoming'];
