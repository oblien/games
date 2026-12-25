// The contract between simulation, network, view and interface. Names, wire formats and shapes, no behaviour.
// Lists that travel as numbers are append only.
import { angle, bool, cells, decode, encode, list, maybe, oneOf, range, struct, uint } from '../../../shared/pack.js';
import { ITEM_KINDS, LOAD_KINDS, ANIMAL_KINDS } from './data/rules.js';
import { CELLS } from './data/maps.js';

/** What a villager is doing. `go` covers standing, walking and running: the view derives the gait from the motion. */
export const BODY_MODES = Object.freeze([
  'go', 'lunge', 'air', 'down', 'dazed', 'shout', 'work', 'milk', 'mow', 'chop', 'mine', 'hammer', 'saw', 'tug', 'throw', 'lifted',
  'float', 'slide', 'dash', 'play', 'dance', 'swing', 'shear', 'cheer', 'sulk', 'serve', 'sleep', 'shiver', 'stumble', 'wave',
]);
export const ANIMAL_MODES = Object.freeze(['graze', 'walk', 'flee', 'carried', 'air', 'float', 'drag', 'hop', 'follow', 'stare', 'sleep', 'scrape', 'charge', 'dazed', 'tug', 'lost']);
export const BEAST_KINDS = Object.freeze(['wolf', 'grey', 'bear', 'dog']);
export const BEAST_MODES = Object.freeze(['run', 'sneak', 'grab', 'drag', 'flinch', 'flee', 'sit', 'swat', 'eat', 'star', 'bark', 'idle', 'wave', 'howl']);

/**
 * One villager in a snapshot.
 * @typedef {object} BodyRow
 * @property {number} id 0..11
 * @property {number} x @property {number} z
 * @property {number} up metres above ground.walk(x, z)
 * @property {number} yaw radians, 0 looks to +z (towards the camera), turns towards +x
 * @property {string} mode one of BODY_MODES
 * @property {string} load one of LOAD_KINDS
 * @property {number} n pieces of the load, 0..7
 * @property {number} prog progress of the current work or tug, 0..1
 * @property {boolean} safe just knocked down, cannot be shoved now (blinks)
 * @property {boolean} nap a cousin plays for a person who is away or asleep (nightcap)
 */
/**
 * @typedef {object} AnimalRow
 * @property {number} id 0..31 @property {number} x @property {number} z @property {number} up @property {number} yaw
 * @property {string} mode one of ANIMAL_MODES
 * @property {number} collar house + 1, 0 for none
 * @property {boolean} full fat belly, can be milked
 * @property {number|null} by the body that carries it, or (mode drag) the beast that drags it
 */
/** @typedef {{id:number,kind:string,x:number,z:number,up:number,yaw:number,mode:string,hp:number}} BeastRow hp 0..15, Old Grey starts with 8 */
/** @typedef {{id:number,kind:string,x:number,z:number,up:number,yaw:number,move:boolean}} ItemRow move: rolls or flies */

const X = range(-41.9, 40, 0.02), Z = range(-41.9, 40, 0.02);
const Body = struct({ id: uint(4), x: X, z: Z, up: range(0, 6.3, 0.05), yaw: angle(7), mode: oneOf(BODY_MODES), load: oneOf(LOAD_KINDS), n: uint(3), prog: range(0, 1, 1 / 15), safe: bool, nap: bool });
const Animal = struct({ id: uint(5), x: X, z: Z, up: range(0, 6.3, 0.1), yaw: angle(6), mode: oneOf(ANIMAL_MODES), collar: uint(2), full: bool, by: maybe(uint(4)) });
const Beast = struct({ id: uint(4), kind: oneOf(BEAST_KINDS), x: X, z: Z, up: range(0, 6.3, 0.1), yaw: angle(6), mode: oneOf(BEAST_MODES), hp: uint(4) });
const Item = struct({ id: uint(7), kind: oneOf(ITEM_KINDS), x: X, z: Z, up: range(0, 6.3, 0.1), yaw: angle(5), move: bool });
/** Everything that moves plus the mown cells while there is something to mow. Stands on its own. */
const Snapshot = struct({ bodies: list(Body, 12), animals: list(Animal, 31), beasts: list(Beast, 12), items: list(Item, 63), mown: maybe(cells(1, CELLS)) });

/** @param {{bodies:BodyRow[],animals:AnimalRow[],beasts:BeastRow[],items:ItemRow[],mown:Uint8Array|null}} m a match state works as it is */
export const packSnapshot = (m) => encode(Snapshot, m);
/** @returns {{bodies:BodyRow[],animals:AnimalRow[],beasts:BeastRow[],items:ItemRow[],mown:Uint8Array|null}|null} null when damaged */
export const readSnapshot = (text) => decode(Snapshot, text);

// ---- input ----------------------------------------------------------------------------------------------------
/** Held buttons, one bit each. One-shot verbs travel with net.press: 'use', 'shove' (throws when hands are full), 'shout', 'big'. */
export const HOLD = Object.freeze({ use: 1, dance: 2 });
/** What a client sends every frame: stick in world directions (x east, z south), -100..100, and held buttons. */
export const packInput = (x, z, hold = 0) => [Math.round(x * 100), Math.round(z * 100), hold];
export const NEUTRAL = Object.freeze({ x: 0, z: 0, hold: 0 });
/** Host side check. Returns undefined for nonsense. */
export function readInput(raw) {
  if (!Array.isArray(raw) || raw.length !== 3 || !raw.every(Number.isInteger)) return undefined;
  const x = raw[0] / 100, z = raw[1] / 100, d = Math.hypot(x, z), k = d > 1 ? 1 / d : 1;
  return { x: x * k, z: z * k, hold: raw[2] & 3 };
}
/** Verbs of net.press(name, { at }): `at` is the time the player saw, for fair grabs and shoves (rewound by 150 ms at most). */
export const PRESSES = Object.freeze(['use', 'shove', 'shout', 'big']);
/** Requests of net.act(name, data) besides those of shared/lobby.js. */
export const ACTS = Object.freeze({
  vote: '{card} pick a blueprint while match.kind is "pick"',
  release: '{power} Stone Throw: let go at this point of the bar, 0..1, measured on the player\'s own screen',
  say: '{id} quick chat, index of SAY',
  wear: '{hat} index of HATS (data/villagers.js), checked against nothing but the list',
  wake: 'any sign of life of a sleepwalker',
});
export const SAY = Object.freeze(['Help!', 'Here!', 'Truce?', 'Thank you', 'Ha!', 'Sorry']);

/**
 * Things that happened, sent once to everybody with ctx.broadcast. The view turns them into sound, dust and feed lines.
 * b, t: body ids. a: animal id. h: house (team) index. p: home (place) index. x, z: where.
 */
export const EVENTS = Object.freeze({
  grab: '{b, k, a?}            picked up kind k (a: the animal)',
  throw: '{b, k, yaw}          threw the load',
  spill: '{b, k, n, x, z}      dropped or lost n pieces, burst',
  shove: '{b, yaw}             lunge',
  hit: '{b?, t, why, x, z, yaw, far} t was knocked down by b. why: shove ram wheel bear slipper dash thrown snowball bounce',
  stumble: '{t, x, z}          team mate, sheep or gust, keeps the load',
  shout: '{b, x, z, yaw}',
  big: '{b, id, x, z, yaw}     big move started (id: BIG key)',
  tug: '{b, t, a, won?}        tug of sheep starts, or ends with won = body id',
  collar: '{a, h, from, b?}    animal a now counts for house h. from: house before or -1. from >= 0 and from !== h: stolen',
  gate: '{p, open, b?}',
  alarm: '{p, b}               a rival touches the gate or the fence of home p',
  put: '{p, k, n, total, b?}   n pieces of k arrived at home p (stack, larder, fire, site, pile)',
  take: '{p, k, b, x, z}       a rival pulled a piece out of home p',
  milk: '{b, a}',
  cheese: '{p}                 a wheel is ready on the rack',
  mown: '{b, x, z}             a bundle fell out of the swath',
  chop: '{b, id, left}         tree id, blows left. 0 = it falls, yaw in y',
  mine: '{b, id, left}         rock id',
  hammer: '{p, b, left}        blows left',
  built: '{p, h, id}           blueprint id is finished',
  bank: '{h, n, why, x, z, b?} n stars. why: wheel wish duo contest blueprint bear grey neighbour bell stack',
  lead: '{h}                   a new house leads',
  born: '{a, x, z}',
  splash: '{x, z, big}',
  washed: '{b?, a?}            came ashore, a: or left the map',
  bato: '{what, x, z, yaw, t?} what: angry charge bonk dazed star (hit a wolf)',
  wolf: '{what, id, x, z, a?}  what: howl grab free hit star flee gone (with sheep a)',
  bear: '{what, x, z, t?}      what: sit swat eat shout duo leave',
  fire: '{p, logs}             fed or burnt down a log',
  caravan: '{what, h?, n?, i?} what: come wish duo leave',
  moba: '{h}',
  slipper: '{b, t}             t is hit by the flying slipper of b, or null when it missed',
  golden: '{x, z}              tie break lamb appears',
  call: '{id, h?}              call-out for everybody, id of CALLS in src/strings.js',
  say: '{b, id}',
  contest: '{what, ...}        see the contest file',
  card: '{id}                  Sheep Thieves trouble card',
});

/**
 * net.shared, by top-level key. Only a changed key is sent again, so nothing in here may change every step.
 * All times are simulation milliseconds (ctx.time on the host, net.hostTime() in the view).
 * @typedef {object} Shared
 * @property {object} lobby shared/lobby.js view(): phase lobby | countdown | play | results
 * @property {MatchInfo} match
 * @property {{banked:number,stake:number,wins:number}[]} houses by house index (HOUSES). stake: would be paid if the bell rang now
 * @property {HomeInfo[]} homes by home index (map.homes)
 * @property {BodyInfo[]} bodies who the villagers are
 * @property {{id:number,kind:string,name:string,shorn?:boolean}[]} animals
 * @property {{cut:number[],broken:number[]}} nodes trees and rocks that are gone right now
 * @property {{from:number,to:number,wishes:{kind:string,n:number,left:number,by:number}[]}|null} caravan by: house that filled it, -1
 * @property {{until:number,cards:string[],votes:Record<string,string>,done:Record<string,string>}|null} vote votes by body id, done by house
 * @property {{id:string,phase:'title'|'play'|'end',t0:number,data:any,rank:number[]|null}|null} contest
 * @property {{id:string,need:number,have:number,hearths:boolean[],gen:number,best:number,past:string[]}|null} demand One Village
 */
/**
 * @typedef {object} MatchInfo
 * @property {'rivals'|'village'|'thieves'} mode @property {string} map @property {number} seed @property {number} year 1876 and up @property {number} gen
 * @property {number} seg counts segments, changes with every new one
 * @property {'yard'|'intro'|'season'|'count'|'contest'|'pick'|'golden'|'feast'} kind
 * @property {number} season 0..3, the one that is played or was just played
 * @property {string[]} mods see data/seasons.js
 * @property {number} t0 start and @property {number} t1 end of this segment. t1 0: no clock
 * @property {number} houses how many play @property {boolean} last final count
 * @property {number[]} count result of the last bell, stars by house
 */
/**
 * @typedef {object} HomeInfo a place. Index as in map.homes
 * @property {number} house team that lives here, -1: Grandpa Joko
 * @property {boolean} open gate @property {number} stack bundles @property {number} rack wheels @property {number} vat milk in the vat @property {number} vatAt wheel is ready at, 0 idle
 * @property {number} larder wheels @property {number} fire logs burning @property {number} fireAt next one burns down at @property {number} pile logs
 * @property {{x:number,z:number,until:number}[]} holes in the fence
 * @property {boolean} dark lost hearth (One Village)
 * @property {string[]} built @property {{id:string,wood:number,stone:number,blows:number}|null} site parts already there, hammer blows done
 */
/**
 * @typedef {object} BodyInfo
 * @property {number} id @property {string|null} seat null: a cousin @property {string} name @property {number} house @property {number} home
 * @property {number} v index of VILLAGERS @property {number} hat index of HATS @property {number} bigAt big move is ready at @property {number} job cousin's thought: index of JOBS, 0 none
 */
/** Thought bubbles of cousins and the arrow of the interface. Append only. */
export const JOBS = Object.freeze(['none', 'sheep', 'gate', 'hay', 'wood', 'stone', 'milk', 'wheel', 'fire', 'wolf', 'bear', 'caravan', 'build', 'steal', 'home', 'clover', 'fight', 'mow', 'rescue', 'pet']);

/** Keys of shared in the order they are built. */
export const SHARED_KEYS = Object.freeze(['match', 'houses', 'homes', 'bodies', 'animals', 'nodes', 'caravan', 'vote', 'contest', 'demand']);
/** Hard limit of net.js for one snapshot, and what we aim for. */
export const BUDGET = Object.freeze({ snapshot: 1700, snapshotGoal: 1000, sharedKey: 3000, checkpoint: 7900 });
export { ANIMAL_KINDS, ITEM_KINDS, LOAD_KINDS };
