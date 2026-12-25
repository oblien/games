// The contract between rules, network, wind-ups and everything on screen. Read this file first. Owner: core.
//
//   Shared  public facts, reliable. Only changed top-level keys travel (net.js shared()).
//   Mine    private facts of one seat, reliable (net.js privateView()).
//   View    what one seat may perceive right now, 12 times per second, bit packed and sealed with that seat's key.
//   Input   what one seat wants to do with its body, up to 10 times per second, sealed.
//   Actions one-shot requests with an answer (net.act). Always private between the player and the host.
//
// Conventions: positions in map metres (x east, y south). Angles in radians, 0 = east, PI/2 = south (towards the camera).
// 3D: position = (x, height, y), rotation.y = PI/2 - facing. Times are rule time in ms (session.time()). -1 = nobody / nothing.
import { NET, ACTORS } from '../data/config.js';
import { POSES, FACES, EMOTES, HATS, BOOTS, STYLES, DANCES, COLORS } from '../data/looks.js';
import { CLAIMS, ACTS, ACCUSE, DEFEND, ANSWERS, LAST_WORDS, TAUNTS } from '../data/claims.js';
import { KITS } from '../data/kits.js';
import { SABOTAGES } from '../data/sabotage.js';
import { CARDS } from '../data/cards.js';
import { seal, unseal, toText, fromText } from './seal.js';

/** Phases of shared.round.phase, in the order of a round. */
export const PHASES = ['lobby', 'deal', 'tide', 'flood', 'slam', 'alibi', 'floor', 'reveal', 'exit', 'masks', 'run', 'win'];
export const isMeeting = (phase) => phase === 'slam' || phase === 'alibi' || phase === 'floor' || phase === 'reveal' || phase === 'exit';
/** Walking around is possible. */
export const isFree = (phase) => phase === 'lobby' || phase === 'tide' || phase === 'run';

/** Bits of View.me.status. held: cannot walk right now. lamp: sees only the lamp cone. late: joined during the round, starts soon. */
export const STATUS = Object.freeze({
  ghost: 1, tunnel: 2, blind: 4, ink: 8, swollen: 16, working: 32, held: 64, aboard: 128, lamp: 256, late: 512, asleep: 1024, dash: 2048, disguised: 4096, carrying: 8192,
});
/** Bits of a seen actor. glow: mask is off. shield: only its Medic sees it. fast: the key of a wind-up turns fast. wet: leaves wet footprints. */
export const FLAG = Object.freeze({ glow: 1, shield: 2, fast: 4, wet: 8 });
/** Objects on the floor. a = angle or age, 0..31. tag: my Tracker tag (a = actor, 31 = lost in a tunnel). ink: a counts down. ball: the lobby toy. */
export const THINGS = ['ball', 'crate', 'ink', 'puddle', 'print', 'buoy', 'net', 'wake', 'plate', 'duck', 'dart', 'streak', 'spark', 'call', 'water', 'tag'];
/** Short local moments: only seats that can see or hear them get them. i = actor or -1. */
export const FX = [
  'clank', 'thump', 'pop', 'flash', 'dart', 'creak', 'burp', 'balloon', 'ink', 'slurp', 'squeak', 'honk', 'sting', 'slap', 'crash', 'splash',
  'door', 'groan', 'step', 'finish', 'highfive', 'fail', 'weld', 'tagged', 'sonar', 'whack', 'board', 'giggle', 'kick', 'goal', 'spark', 'whoosh',
];

/**
 * @typedef {{i:number, seat:string|null, name:string, color:number, hat:number, boots:number, style:number, dance:number, bot:string|null, crown:boolean, nose:boolean, gone:boolean}} CastRow
 *   One axolotl. The index i is its identity on the wire. bot: id of a WINDUPS character while nobody plays it. gone: known to be out (since the last meeting).
 * @typedef {{id:number, mode:'deep'|'duel', map:'reef'|'trench', phase:string, tide:number, from:number, until:number, left:number, card:string|null, frozen:boolean, win:{side:string,how:string,roles:{i:number,side:string,kit:string,won:boolean}[]}|null}} Round
 *   from/until: begin and end of the phase in rule time (until 0 = open). left: ms on the tide clock (stands still in meetings). tide 1..3. win: only in the phase win, now everybody may know every role. how: see Tally.
 * @typedef {{wet:string[], next:string|null, shut:[number,number][], weld:number[], eyes:number}} Lab
 *   wet: flooded wings. next: wing that floods next. shut: [door index, until ms]. weld: room indexes of welded hatches. eyes: bit mask of cameras somebody watches.
 * @typedef {{charge:number, goal:number, spots:{id:number, at:number, kind:string, hands:number, busy:boolean}[]}} Work
 *   charge 0..100 in public steps. spots: open buddy jobs, at = index into deck.duos, hands = how many wait there (0 or 1).
 * @typedef {{kind:string, by:-1, from:number, until:number, sites:{x:number,y:number,room:number,hands:number,need:number}[], hp:number, shown:number[]|null}} Alarm
 *   Running sabotage except Slam. sites: where to help. hp: kraken hits or breakers left. shown: symbols the reader has made public (Code Red).
 * @typedef {{k:string, t?:number, w?:number, r?:number, a?:number, y?:number|string}} Claim see data/claims.js
 * @typedef {{n:number, i:number, c:Claim, at:number}} Said
 * @typedef {{id:number, kind:'body'|'button'|'tide'|'last', by:number, body:number, room:number, facts:{cold:number, clean:number, spoiled:number, clanks:number},
 *   fell:number[], alibis:Record<number, Claim>|null, log:Said[], strings:{a:number, b:number, why:string}[], spot:{i:number, until:number}|null,
 *   voted:number[], votes:Record<number, number>|null, runoff:number[]|null, result:{out:number, tie:boolean, side:string|null, kit:string|null, votes:Record<number, number>, words:number}|null}} Meeting
 *   fell: who is out since the last meeting. alibis appear for all at once when the phase alibi ends. votes stay null until the reveal (Open Ballot shows them at once). Skip = -1.
 * @typedef {{kind:'launch'|'swim', opens:number, exits:{x:number,y:number,room:number,open:boolean,aboard:number[]}[], need:number, lurkers:number[]}} Run
 * @typedef {{board:{seat:string,name:string,pearls:number,wins:number}[], crown:string|null, offer:string[], cardVotes:Record<string, number>, ball:[number,number]}} Night
 * @typedef {{win:'crew'|'lurker'|'draw', how:'launch'|'swim'|'breath'|'out'|'alarm'|'sunk'|'caught'|'dead'|'lost', title:string, rows:{i:number,seat:string|null,name:string,color:number,side:string,kit:string,alive:boolean,aboard:boolean,won:boolean,pearls:number}[],
 *   tape:TapeMoment[], awards:{id:string,i:number,title:string,text:string,icon:string}[], minutes:number}} Tally  result of a round, in shared.lobby.results
 * @typedef {{stamp:string, line:string, i:number, o:number, map?:{t:number, dots:{i:number,x:number,y:number}[]}}} TapeMoment
 * @typedef {{lobby:any, cast:CastRow[], round:Round, lab:Lab, work:Work, alarm:Alarm|null, meet:Meeting|null, run:Run|null, night:Night, duel?:any}} Shared
 */
/**
 * @typedef {{id:number, kind:string, station:number, room:number, seed:number, done:boolean, bonus:boolean}} Job  station = index into deck.stations
 * @typedef {{kind:'safe'|'bold'|'true', r:number, w:number}} Alibi
 * @typedef {object} Mine
 * @property {string} [key] sealing keys (seal.js), only for guests of a host room
 * @property {number} i my actor, -1 = only watching
 * @property {boolean} dead
 * @property {'crew'|'lurker'|'drifter'|null} side
 * @property {string[]} kits one, a lone Lurker has two
 * @property {number[]} mates partners of a Lurker
 * @property {Job[]} jobs
 * @property {number[]} charges per kit: charges left this tide (-1 = by cooldown only)
 * @property {number} buttons emergency presses left
 * @property {boolean} scanned
 * @property {{r:number, w:number}|null} truth where I really was before this meeting, preselected in the statement
 * @property {Alibi[]} alibis suggestions for Lurkers and Drifters
 * @property {{k:string, i?:number, r?:number, t?:number, list?:any[]}[]} notes private facts, newest last: shield popped, buoy visitors, what a body tells
 * @property {{id:number, part:number, kind:string, seed:number, spoil:boolean, mate:number}|null} duo running buddy job
 * @property {{motes:number, units:number, haunt:number, bet:number}|null} ghost
 * @property {{by:number, style:number, at:number}|null} killer close-up for the victim
 * @property {{name:string, at:number}|null} took this seat has just taken over a wind-up
 * @property {{i:number, side:string, kit:string}[]|null} roles everybody's role, only for the dead and after the round
 */
/**
 * @typedef {{x:number, y:number, warp:number, speed:number, status:number, pose:number, face:number, flags:number, work:number,
 *   kill:number, kit:number, kit2:number, sabo:number, slam:number, target:number, hold:number, hatch:number, eye:number}} Self
 *   warp changes when the host moves me (meeting, tunnel, slap): snap to x, y. speed: what I may walk now in m/s. kill..slam: seconds left, 0 = ready.
 *   target: actor my red button hits. hold: 0..15 progress of what I hold. hatch: room index of the tunnel exit I am under. eye: camera I look through (1..4).
 * @typedef {{h:number, i:number, x:number, y:number, facing:number, pose:number, face:number, flags:number, work:number}} Seen
 *   h: handle for smoothing. i: whose LOOK it wears (a Mimic has handle 16 or more and the look of its victim). work 1..7: progress ring over the head.
 * @typedef {{i:number, x:number, y:number}} Body
 * @typedef {{kind:string, id:number, x:number, y:number, a:number}} Thing
 * @typedef {{n:number, kind:string, x:number, y:number, i:number}} Fx  n counts up modulo 32, every fx is repeated for four frames
 * @typedef {{me:Self, actors:Seen[], bodies:Body[], things:Thing[], fx:Fx[], heads:number[]|null, motes:number|null, duo:number[]|null}} View
 *   heads: sonar count per room. motes: bit mask of plankton still there (positions: sim/plankton.js). duo: 4 bytes of the running buddy job (jobs/duo.js).
 * @typedef {{x:number, y:number, facing:number, go:number, warp:number, hold:boolean, sx:number, sy:number}} Input
 *   x, y: where my own client has me. go 0..1: how fast I walk. hold: the big button is down. sx, sy: raw stick -1..1 (Heavy Crate).
 */
/**
 * Everything tape, awards and pearls need. Secret until the results. t = seconds since the round began.
 * @typedef {{seconds:number, cast:{i:number, side:string, kit:string, dead:number, out:boolean, aboard:boolean}[], rooms:[number, number][][], rows:{t:number, k:string, i:number, o?:number, v?:number, c?:Claim}[], win:string, how:string}} RoundLog
 *   rooms[i]: run-length list [second, room index]. dead: second of death or -1.
 *   k: kill report button hatch job duo spoil burp shield popped slap door sabo fix claim vote out board mote bet swell alone meet scan.
 *   alone: i was alone with o for v seconds. claim: c, v = 1 when it was true, 0 when not, -1 when nobody can know. vote: o = target or -1.
 */

// ---- bits ------------------------------------------------------------------------------------------------------

class Writer {
  bytes = new Uint8Array(256);
  at = 0;
  put(value, count) {
    for (let k = count - 1; k >= 0; k--, this.at++) if ((value >>> k) & 1) this.bytes[this.at >> 3] |= 128 >> (this.at & 7);
  }
  done() {
    return this.bytes.slice(0, (this.at + 7) >> 3);
  }
}
class Reader {
  at = 0;
  constructor(bytes) {
    this.bytes = bytes;
  }
  get(count) {
    let v = 0;
    for (let k = 0; k < count; k++, this.at++) v = v * 2 + (((this.bytes[this.at >> 3] ?? 0) >> (7 - (this.at & 7))) & 1);
    return v;
  }
}
const cap = (v, max) => (v > 0 ? Math.min(max, Math.round(v)) : 0);
const TURN = Math.PI * 2;
const STEP = 0.016; // 12 bits reach 65.5 m
const turn6 = (a) => ((Math.round((a / TURN) * 64) % 64) + 64) % 64;
const unturn6 = (v) => (v >= 32 ? v - 64 : v) * (TURN / 64);
const none = (v, empty) => (v === undefined || v === null || v < 0 ? empty : v);

const SELF_BITS = 128, ACTOR_BITS = 51, ALIAS_BITS = 4, BODY_BITS = 28, THING_BITS = 37, FX_BITS = 30;

/** Lists have to be sorted by importance: what does not fit is dropped from the end, first fx, then things, then actors. @param {View} v */
export function encodeView(v, max = NET.sectionMax) {
  const w = new Writer(), m = v.me;
  let bits = SELF_BITS + (v.heads ? 40 : 0) + (v.motes !== null && v.motes !== undefined ? 24 : 0) + (v.duo ? 32 : 0);
  const fit = (list, size, most) => {
    let n = 0;
    while (n < list.length && n < most && bits + size <= max * 8) (bits += size), n++;
    return list.length > n ? list.slice(0, n) : list;
  };
  const bodies = fit(v.bodies, BODY_BITS, 15), actors = fit(v.actors, ACTOR_BITS + ALIAS_BITS, 15), things = fit(v.things, THING_BITS, 15), fx = fit(v.fx, FX_BITS, 7);
  const xy = (o) => (w.put(cap(o.x / STEP, 4095), 12), w.put(cap(o.y / STEP, 4095), 12));
  xy(m);
  w.put(m.warp & 7, 3);
  w.put(cap(m.speed * 10, 127), 7);
  w.put(m.status, 14);
  w.put(m.pose, 5), w.put(m.face, 4), w.put(m.flags, 4), w.put(cap(m.work, 7), 3);
  for (const s of [m.kill, m.kit, m.kit2, m.sabo, m.slam]) w.put(s > 0 ? Math.min(63, Math.ceil(s)) : 0, 6);
  w.put(none(m.target, 31), 5);
  w.put(cap(m.hold, 15), 4);
  w.put(none(m.hatch, 15), 4);
  w.put(m.eye & 7, 3);
  w.put(actors.length, 4), w.put(bodies.length, 4), w.put(things.length, 4), w.put(fx.length, 3);
  const motes = v.motes !== null && v.motes !== undefined;
  w.put(v.heads ? 1 : 0, 1), w.put(motes ? 1 : 0, 1), w.put(v.duo ? 1 : 0, 1);
  if (v.heads) for (let i = 0; i < 10; i++) w.put(cap(v.heads[i], 15), 4);
  if (motes) w.put(v.motes, 24);
  if (v.duo) for (let i = 0; i < 4; i++) w.put(v.duo[i] & 255, 8);
  for (const a of actors) {
    w.put(a.h, 5);
    if (a.h >= 16) w.put(a.i, 4);
    xy(a);
    w.put(turn6(a.facing), 6), w.put(a.pose, 5), w.put(a.face, 4), w.put(a.flags, 4), w.put(cap(a.work, 7), 3);
  }
  for (const b of bodies) w.put(b.i, 4), xy(b);
  for (const t of things) w.put(THINGS.indexOf(t.kind), 4), w.put(t.id & 15, 4), xy(t), w.put(t.a & 31, 5);
  for (const f of fx) w.put(f.n & 31, 5), w.put(FX.indexOf(f.kind), 5), w.put(cap(f.x * 4, 255), 8), w.put(cap(f.y * 4, 255), 8), w.put(none(f.i, 15), 4);
  return w.done();
}
/** @returns {View} */
export function decodeView(bytes) {
  const r = new Reader(bytes), xy = () => ({ x: r.get(12) * STEP, y: r.get(12) * STEP });
  const nil = (v, empty) => (v === empty ? -1 : v);
  const me = { ...xy(), warp: r.get(3), speed: r.get(7) / 10, status: r.get(14), pose: r.get(5), face: r.get(4), flags: r.get(4), work: r.get(3), kill: r.get(6), kit: r.get(6), kit2: r.get(6), sabo: r.get(6), slam: r.get(6), target: nil(r.get(5), 31), hold: r.get(4), hatch: nil(r.get(4), 15), eye: r.get(3) };
  const actors = r.get(4), bodies = r.get(4), things = r.get(4), fx = r.get(3), hasHeads = r.get(1), hasMotes = r.get(1), hasDuo = r.get(1);
  const times = (n, fn) => Array.from({ length: n }, fn);
  const heads = hasHeads ? times(10, () => r.get(4)) : null, motes = hasMotes ? r.get(24) : null, duo = hasDuo ? times(4, () => r.get(8)) : null;
  return {
    me, heads, motes, duo,
    actors: times(actors, () => {
      const h = r.get(5), i = h >= 16 ? r.get(4) : h;
      return { h, i, ...xy(), facing: unturn6(r.get(6)), pose: r.get(5), face: r.get(4), flags: r.get(4), work: r.get(3) };
    }),
    bodies: times(bodies, () => ({ i: r.get(4), ...xy() })),
    things: times(things, () => ({ kind: THINGS[r.get(4)], id: r.get(4), ...xy(), a: r.get(5) })),
    fx: times(fx, () => ({ n: r.get(5), kind: FX[r.get(5)], x: r.get(8) / 4, y: r.get(8) / 4, i: nil(r.get(4), 15) })),
  };
}
/** @returns {View} a view that shows nothing */
export function emptyView(x = 0, y = 0) {
  return { me: { x, y, warp: 0, speed: 0, status: 0, pose: 0, face: 0, flags: 0, work: 0, kill: 0, kit: 0, kit2: 0, sabo: 0, slam: 0, target: -1, hold: 0, hatch: -1, eye: 0 }, actors: [], bodies: [], things: [], fx: [], heads: null, motes: null, duo: null };
}

/** @param {Input} v @returns {Uint8Array} 6 bytes */
export function encodeInput(v) {
  const w = new Writer();
  w.put(cap(v.x / STEP, 4095), 12), w.put(cap(v.y / STEP, 4095), 12);
  w.put(turn6(v.facing), 6), w.put(cap(v.go * 7, 7), 3), w.put(v.warp & 7, 3), w.put(v.hold ? 1 : 0, 1);
  w.put(cap(((v.sx || 0) + 1) * 15, 30), 5), w.put(cap(((v.sy || 0) + 1) * 15, 30), 5);
  return w.done();
}
/** @returns {Input} */
export function decodeInput(bytes) {
  const r = new Reader(bytes);
  return { x: r.get(12) * STEP, y: r.get(12) * STEP, facing: unturn6(r.get(6)), go: r.get(3) / 7, warp: r.get(3), hold: r.get(1) === 1, sx: r.get(5) / 15 - 1, sy: r.get(5) / 15 - 1 };
}

// ---- sealed frames ---------------------------------------------------------------------------------------------

/**
 * One text for the whole room. All sections have the same length, so their size tells nothing.
 * Header: 2 bytes mask of seat indexes, 4 bytes frame number, 1 byte section length.
 * @param {{index:number, key:Uint32Array, body:Uint8Array}[]} sections @param {number} frame grows for ever
 */
export function sealViews(sections, frame) {
  if (!sections.length) return '';
  const rows = [...sections].sort((a, b) => a.index - b.index);
  const length = Math.ceil(Math.max(...rows.map((s) => s.body.length)) / 4) * 4;
  const out = new Uint8Array(7 + rows.length * (length + 2));
  let mask = 0;
  rows.forEach((s, n) => {
    mask |= 1 << s.index;
    const body = new Uint8Array(length);
    body.set(s.body);
    out.set(seal(s.key, frame, body), 7 + n * (length + 2));
  });
  out.set([mask & 255, mask >> 8, frame & 255, (frame >>> 8) & 255, (frame >>> 16) & 255, frame >>> 24, length]);
  return toText(out);
}
/** @returns {View|null} */
export function openView(text, index, key) {
  const data = fromText(text);
  if (!data || data.length < 10) return null;
  const mask = data[0] | (data[1] << 8), frame = (data[2] | (data[3] << 8) | (data[4] << 16) | (data[5] << 24)) >>> 0, length = data[6] + 2;
  if (!((mask >> index) & 1)) return null;
  let n = 0;
  for (let i = 0; i < index; i++) n += (mask >> i) & 1;
  const body = unseal(key, frame, data.subarray(7 + n * length, 7 + (n + 1) * length));
  return body && decodeView(body);
}
/** @param {Input} input */
export function sealInput(input, key, frame) {
  const out = new Uint8Array(12);
  out.set([frame & 255, (frame >>> 8) & 255, (frame >>> 16) & 255, frame >>> 24]);
  out.set(seal(key, frame, encodeInput(input)), 4);
  return toText(out);
}
/** @returns {{frame:number, input:Input}|null} */
export function openInput(text, key) {
  const data = fromText(text);
  if (data?.length !== 12) return null;
  const frame = (data[0] | (data[1] << 8) | (data[2] << 16) | (data[3] << 24)) >>> 0;
  const body = unseal(key, frame, data.subarray(4));
  return body && { frame, input: decodeInput(body) };
}

// ---- actions ---------------------------------------------------------------------------------------------------

const refuse = () => {
  throw Error('bad_request');
};
const int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : refuse());
const actor = (v) => int(v, 0, ACTORS - 1);
const anyone = (v) => int(v, -1, ACTORS - 1);
const known = (v, table) => (typeof v === 'string' && Object.hasOwn(table, v) ? v : refuse());

/** @param {any} c @returns {Claim} */
export function cleanClaim(c) {
  const out = { k: known(c?.k, CLAIMS) }, needs = CLAIMS[c.k].needs;
  if (needs.includes('t')) out.t = actor(c.t);
  if (needs.includes('w')) out.w = anyone(c.w);
  if (needs.includes('r')) out.r = int(c.r, 0, 9);
  if (needs.includes('a')) out.a = int(c.a, 0, ACTS.length - 1);
  if (needs.includes('y')) out.y = c.k === 'role' ? known(c.y, KITS) : int(c.y, 0, (c.k === 'accuse' ? ACCUSE : c.k === 'defend' ? DEFEND : ANSWERS).length - 1);
  return out;
}
/**
 * All requests of a player besides the lobby (ready option start cancel rematch toLobby come from lobby.js).
 * cleanAction(name, data) returns a safe copy or throws Error('bad_request'). The conductor still decides whether it is allowed.
 */
export const ACTIONS = {
  // Lobby and results
  look: (d) => ({ color: int(d.color, 0, COLORS.length - 1), hat: int(d.hat, 0, HATS.length - 1), boots: int(d.boots, 0, BOOTS.length - 1), style: int(d.style, 0, STYLES.length - 1), dance: int(d.dance, 0, DANCES.length - 1) }),
  card: (d) => ({ id: known(d.id, CARDS) }),
  emote: (d) => ({ n: int(d.n, 0, EMOTES.length - 1) }),
  wish: (d) => ({ side: ['crew', 'lurker'].includes(d.side) ? d.side : 'any' }), // practice alone: which side do I want to try
  // Tide
  work: (d) => ({ id: int(d.id, -1, 999) }), // a job panel is open (-1 closed): others see the pose and the ring
  step: (d) => ({ n: int(d.n, 0, 20) }), // steps done in the open panel, moves the ring
  job: (d) => ({ id: int(d.id, 0, 999), proof: JSON.stringify(d.proof ?? null).length <= 700 ? (d.proof ?? null) : refuse() }),
  duo: (d) => ({ id: int(d.id, -1, 999), part: int(d.part ?? 0, 0, 1) }), // take a place at a buddy job, -1 = leave
  turn: (d) => ({ k: int(d.k, 0, 31), v: int(d.v ?? 0, -999, 999) }), // input of the running buddy job
  spoil: (d) => ({ on: !!d.on }),
  kill: (d) => ({ t: actor(d.t) }),
  report: (d) => ({ b: actor(d.b) }),
  button: () => ({}),
  kit: (d) => ({ n: int(d.n ?? 0, 0, 1), t: anyone(d.t ?? -1) }),
  sabo: (d) => ({ k: known(d.k, SABOTAGES) }),
  fix: (d) => ({ v: int(d.v, 0, 99) }), // breaker, symbol or hit on the kraken
  hatch: (d) => ({ to: int(d.to, -1, 9) }), // room index: enter here, or crawl there. -1 = climb out
  ride: (d) => ({ id: int(d.id, 0, 3) }), // current tube
  watch: (d) => ({ eye: int(d.eye, 0, 4) }), // camera, 0 = stop
  read: (d) => ({ what: d.what === 'log' ? 'log' : 'vitals' }), // answer: { alive: boolean[] } or { rows: [{ gate, i, ago }] }
  board: (d) => ({ id: int(d.id, 0, 9) }),
  dash: () => ({}),
  // Meeting
  say: (d) => ({ c: cleanClaim(d.c) }),
  vote: (d) => ({ t: anyone(d.t) }),
  words: (d) => ({ n: int(d.n, 0, LAST_WORDS.length - 1) }),
  bet: (d) => ({ t: anyone(d.t) }),
  taunt: (d) => ({ n: int(d.n, 0, TAUNTS.length - 1) }),
  // Odd Fish
  net: (d) => ({ t: anyone(d.t) }),
  paint: (d) => ({ t: actor(d.t) }),
  whistle: () => ({}),
  snip: (d) => ({ t: actor(d.t) }),
  dirty: (d) => ({ id: int(d.id, 0, 19) }),
};
export function cleanAction(name, data) {
  if (typeof name !== 'string' || !Object.hasOwn(ACTIONS, name)) throw Error('unknown_action');
  return ACTIONS[name](data && typeof data === 'object' ? data : {});
}
export const pose = (name) => POSES.indexOf(name);
export const face = (name) => FACES.indexOf(name);
