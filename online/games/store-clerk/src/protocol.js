// THE CONTRACT. State numbers, the frame on the wire, events, presses and actions. Rules, bots, tests and views all import this.
// Change it only by adding. The order inside the lists below is the wire format.
//
//   host:   S (Sim, plain data) --encodeFrame--> text --net snapshot, 15/s--> decodeFrame --> Frame --> client/model.js --> views
//   facts:  fact(S, name, data) --> S.out --> net broadcast --> model.on(name, fn)      the same facts drive score, jobs and loudspeaker
//   guest:  self.js walks with sim/body.js and reports its own position, hands.js turns buttons into net.press(...)
import { uint, int, range, angle, bool, maybe, list, struct, encode, decode } from '../../../shared/pack.js';
import { THING } from './data/goods.js';

export const LIMIT = { clerks: 12, npcs: 28, items: 48, carts: 8, bigs: 3, racks: 16, tills: 4, pallets: 8, spills: 15, load: 6 };

// ---------------------------------------------------------------------------------------------- states

/** Clerk.st (4 bits). Only WALK, HEAVE, SCAN, NAP and RIDE are listed in OWN: there the player's own page moves the clerk. */
export const CS = { WALK: 0, STUMBLE: 1, SLIP: 2, DOWN: 3, FLY: 4, CARRIED: 5, TUG: 6, BIG: 7, RIDE: 8, NAP: 9, ENTER: 10, AWAY: 11 };
/** In these states a player moves the own clerk locally and the host believes the position (after a speed and wall check). */
export const isFree = (st) => st === CS.WALK;
/** Npc.st (4 bits) */
export const NS = { WALK: 0, WAIT: 1, QUEUE: 2, PAY: 3, HAPPY: 4, STORM: 5, RAGE: 6, FIGHT: 7, STUMBLE: 8, DOWN: 9, FLY: 10, CARRIED: 11, SLIP: 12, LAUGH: 13, EAT: 14, POINT: 15 };
/** What the upper body does for a moment (4 bits), on top of any state. Views start an animation when it changes. */
export const ACT = { NONE: 0, SHOVE: 1, SLAP: 2, THROW: 3, CATCH: 4, PLACE: 5, SCAN: 6, MOP: 7, SORRY: 8, FIVE: 9, DANCE: 10, POINT: 11, CHEER: 12, SCRATCH: 13, SNEEZE: 14, WAVE: 15 };
/** Clerk.hold.k (5 bits): an item type from data/goods.js (0 to 17) or one of these. hold.a is then the id of that person, cart or big object */
export const HOLD = { CLERK: 24, NPC: 25, CART: 26, BIG: 27 };
/** hold.a of a box: product, plus this when a second box sits on top (same product) */
export const TWO_BOXES = 32;
/** Clerk.fx bits (10) */
export const FX = { HEN: 1, MASK: 2, STICKY: 4, FAST: 8, SAFE: 16, GOLD: 32, FAVOURITE: 64, JITTER: 128, ALLHANDS: 256, AFK: 512 };
/** Buttons in the input frame */
export const BTN = { GRAB: 1, WIND: 2 };

/** round.phase. In 'break' the shared lobby is in charge, afterwards life/flow.js */
export const PHASE = { BREAK: 'break', CARD: 'card', OPEN: 'open', CLOSING: 'closing', RESULTS: 'results', VOTE: 'vote' };

// ---------------------------------------------------------------------------------------------- types

/**
 * @typedef {object} Clerk one per seat. id is the seat index, the same number everywhere
 * @property {number} id
 * @property {string} seat id of the net.js seat
 * @property {boolean} bot
 * @property {number} team 0 or 1
 * @property {string} apron id in data/people.js
 * @property {number} x
 * @property {number} y feet above the floor
 * @property {number} z
 * @property {number} yaw 0 looks along +z
 * @property {number} vx
 * @property {number} vz
 * @property {number} st CS
 * @property {number} stT seconds left in st
 * @property {number} act ACT
 * @property {number} actT
 * @property {{k:number,a:number,n?:number}|null} hold k: item type or HOLD, a: product of a box or id, n: units left in a box (rules only)
 * @property {number} wind 0 none, up to 1 fully wound up
 * @property {number} work 0 to 1, progress of whatever takes time: mopping, heaving, saying sorry, fixing
 * @property {number} fx FX bits
 * @property {number} f 0 to 7, goes up each time the host takes over the body. A guest repeats it with its position, see client/self.js
 * @property {number} [by] rules only: id of the clerk who carries or hit me
 *
 * @typedef {object} Npc shoppers, thieves, animals, Mr. Crumb. id 0 to 63, handed out in a circle so views can derive looks from it
 * @property {number} id
 * @property {number} kind NPC
 * @property {number} x @property {number} y @property {number} z @property {number} yaw @property {number} vx @property {number} vz
 * @property {number} st NS
 * @property {number} stT
 * @property {number} mood 0 steaming to 7 happy, patience left
 * @property {number} want 0 nothing, else product + 1: the bubble
 * @property {boolean} ask the bubble hops and shouts: waiting at an empty shelf, or forgot something at the till
 * @property {number} bag goods in the basket, 0 to 7
 *
 * @typedef {object} Item a loose thing. id 0 to 127, handed out in a circle
 * @property {number} id
 * @property {number} t type, data/goods.js
 * @property {number} a product of a box, else 0
 * @property {number} x @property {number} y @property {number} z @property {number} r yaw
 * @property {boolean} fly in the air or rolling
 * @property {number} [vx] @property {number} [vy] @property {number} [vz]
 * @property {number} [by] clerk id of whoever threw or dropped it, -1 nobody
 * @property {number} [n] units in a box
 * @property {number} [born] ms
 *
 * @typedef {{i:number,tilt:number,slots:number[],push:number,by:number}} Rack tilt in degrees, sign as in sim/layout.js. slots: 10 numbers, 0 empty else product + 1. push: tip meter
 * @typedef {{i:number,cashier:number,npc:number,left:number,cur:number,n:number,p:number,need:number,jam:boolean,queue:number[]}} Till
 *   cashier and npc: id or -1. left: items still to scan. cur: product + 1 on the belt. n: counts items, 0 to 7. p: 0 to 1 along the belt, the red line is at TUNE.till.line / TUNE.till.item. need: forgotten product + 1. queue: npc ids (rules only)
 * @typedef {{i:number,stack:number[]}} Pallet products of the boxes, bottom first
 * @typedef {{id:number,x:number,z:number,yaw:number,v:number,load:number[],by:number,rider:number,tip:boolean}} Cart load: product, or product + 16 for a box. by and rider: clerk id or -1
 * @typedef {{id:number,k:number,x:number,z:number,yaw:number,lean:number,a:number,b:number}} Big k: data/goods.js BIGS. a, b: carriers or -1. lean 0 to 1
 * @typedef {{id:number,k:number,x:number,z:number,r:number,by:number}} Spill k: SPILLS. by: rules only
 * @typedef {{who:number,x:number,z:number,p:number}} Point the red dotted line of Mr. Crumb. who: clerk id or -1 nobody near, x z: the mess, p: 0 to 1
 * @typedef {{gate:boolean,dark:boolean,deck:number,bus:number}} Env gate: door X is open. deck: -1 to 1 tilt of the ferry. bus: 0 none, else 0 to 1 along the street
 *
 * @typedef {object} Round shared.round, slow facts of the match
 * @property {number} n goes up with every new day, card or vote
 * @property {'team'|'rival'|'month'} mode
 * @property {string} phase PHASE
 * @property {string} map
 * @property {number} day 0 to 5, in Rival Stores the number of the day
 * @property {number} opensAt simulation ms @property {number} closesAt @property {number} until end of this phase
 * @property {number} crew @property {number[]} stars three prices @property {number} limit complaint slips that close the store
 * @property {string[][]} upgrades one list per team
 * @property {{id:string,x:number,z:number}[]} mats phase vote
 * @property {boolean} rush @property {boolean} last Last Call @property {boolean} hands ALL HANDS @property {number} sale product on sale or -1
 * @property {number[]} week stars per finished day @property {number[]} wins days won per team
 * @property {Result|null} result
 *
 * @typedef {{id:number,k:string,x:number,z:number,p:number,n:number,by:number[],until:number,team:number,ref:number}} Job shared.jobs
 *   k: key of JOB_NAMES. p: product or -1. n: aisle, till or how many are left. by: clerks on it. until: ms or 0. ref: id of the rack, spill, npc, till, big
 *
 * @typedef {object} Result one finished day, or the whole match when final
 * @property {string} title @property {string} sub @property {boolean} final @property {string} map @property {number} day
 * @property {number} stars @property {number} cash @property {number[]} prices @property {number} missing dollars to the next star
 * @property {number} winner team, -1 none @property {number[]} totals cash per team
 * @property {[string, string][]} lines the receipt: label and value
 * @property {{what:string,n:number,blamed:number,by:number}[]} truth what: key of MESSES. n: aisle. clerk ids, -1 nobody
 * @property {{id:string,clerk:number,n:number}[]} awards one per clerk
 * @property {{id:number,name:string,color:string,value:number}[]} rows clerks by value, for the table and the podium
 * @property {string} next id of the next day's map or ''
 *
 * @typedef {object} Sim the whole state on the host. Plain JSON-like data, no class instances
 * @property {number} t simulation ms, copied from ctx.time at the start of every step
 * @property {number} seed @property {any} rng created by createRng(seed)
 * @property {import('./sim/layout.js').Layout} layout
 * @property {Clerk[]} clerks @property {Npc[]} npcs @property {Item[]} items @property {Rack[]} racks @property {Till[]} tills
 * @property {Pallet[]} pallets @property {Cart[]} carts @property {Big[]} bigs @property {Spill[]} spills
 * @property {Point|null} point @property {Env} env
 * @property {number[]} cash two teams @property {number[]} slips two teams
 * @property {Round} round @property {Job[]} jobs
 * @property {any} lobby state of shared/lobby.js
 * @property {Record<string, number>} looks seat id -> hat index
 * @property {Record<number, any>} inputs clerk id -> last accepted Input
 * @property {any} core private memory of sim/* (not sent)
 * @property {any} life private memory of life/* (not sent)
 * @property {[string, any][]} out facts of this step, emptied by the net adapter
 *
 * @typedef {object} Input guest to host, 12 times per second, and the same shape from bots
 * @property {[number, number]} m wanted direction in the world, length up to 1
 * @property {number} y yaw
 * @property {number} b BTN bits
 * @property {[number, number]} [p] own position. Bots leave it out, the host walks them
 * @property {number} [f] the last f this page saw
 */

// ---------------------------------------------------------------------------------------------- the frame

const X = range(-2, 38.94, 0.02); // 11 bits
const Z = range(-1, 19.46, 0.02); // 10 bits
const Y = range(0, 3.1, 0.1); // 5 bits
const id4 = { write: (w, v) => w.bits(v == null || v < 0 ? 0 : v + 1, 5), read: (r) => r.bits(5) - 1 }; // clerk id or -1
const id6 = { write: (w, v) => w.bits(v == null || v < 0 ? 0 : (v & 63) + 1, 7), read: (r) => r.bits(7) - 1 }; // npc id or -1
const unit = (bits) => ({ write: (w, v) => w.bits(Math.round(Math.max(0, Math.min(1, v || 0)) * (2 ** bits - 1)), bits), read: (r) => r.bits(bits) / (2 ** bits - 1) });

const ClerkRow = struct({ id: uint(4), x: X, z: Z, y: Y, yaw: angle(7), st: uint(4), act: uint(4), hold: maybe(struct({ k: uint(5), a: uint(7) })), wind: unit(3), work: unit(4), fx: uint(10), f: uint(3) });
const NpcRow = struct({ id: uint(6), kind: uint(4), x: X, z: Z, y: Y, yaw: angle(6), st: uint(4), mood: uint(3), want: uint(4), ask: bool, bag: uint(3) });
const itemHead = struct({ id: uint(7), t: uint(5), x: X, z: Z, y: Y, r: angle(4), fly: bool });
const ItemRow = {
  write(w, v) {
    itemHead.write(w, v);
    if (v.t === THING.BOX) w.bits(v.a, 4);
  },
  read(r) {
    const v = itemHead.read(r);
    v.a = v.t === THING.BOX ? r.bits(4) : 0;
    return v;
  },
};
const slots = { write: (w, v) => { for (let i = 0; i < 10; i++) w.bits(v?.[i] ?? 0, 4); }, read: (r) => Array.from({ length: 10 }, () => r.bits(4)) };
const RackRow = struct({ tilt: range(-90, 90, 3), slots });
const TillRow = struct({ cashier: id4, npc: id6, left: uint(3), cur: uint(4), n: uint(3), p: unit(5), need: uint(4), jam: bool });
const PalletRow = struct({ stack: list(uint(4), 4) });
const CartRow = struct({ id: uint(3), x: X, z: Z, yaw: angle(7), load: list(uint(5), LIMIT.load), by: id4, rider: id4, tip: bool });
const BigRow = struct({ id: uint(2), k: uint(2), x: X, z: Z, yaw: angle(7), lean: unit(3), a: id4, b: id4 });
const SpillRow = struct({ id: uint(4), k: uint(3), x: range(-2, 38.9, 0.08), z: range(-1, 19.3, 0.08), r: range(0, 1.05, 0.15) });

const FrameType = struct({
  map: uint(4),
  clerks: list(ClerkRow, LIMIT.clerks),
  npcs: list(NpcRow, LIMIT.npcs),
  items: list(ItemRow, LIMIT.items),
  racks: list(RackRow, LIMIT.racks),
  tills: list(TillRow, LIMIT.tills),
  pallets: list(PalletRow, LIMIT.pallets),
  carts: list(CartRow, LIMIT.carts),
  bigs: list(BigRow, LIMIT.bigs),
  spills: list(SpillRow, LIMIT.spills),
  point: maybe(struct({ who: id4, x: X, z: Z, p: unit(4) })),
  env: struct({ gate: bool, dark: bool, deck: int(6), bus: unit(6) }),
  cash: struct({ a: uint(14), b: uint(14) }),
  slips: struct({ a: uint(4), b: uint(4) }),
});
/**
 * @typedef {object} Frame what decodeFrame returns. Field names are those of Sim, so helpers work on both
 * @property {number} map index in MAP_IDS: rows only make sense on this map
 * @property {Clerk[]} clerks @property {Npc[]} npcs @property {Item[]} items @property {Rack[]} racks @property {Till[]} tills
 * @property {Pallet[]} pallets @property {Cart[]} carts @property {Big[]} bigs @property {Spill[]} spills @property {Point|null} point @property {Env} env
 * @property {number[]} cash @property {number[]} slips
 */

/** @param {Sim} S @param {number} map index in MAP_IDS @returns {string} */
export function encodeFrame(S, map) {
  return encode(FrameType, {
    ...S, map,
    env: { ...S.env, deck: Math.round((S.env.deck || 0) * 31) },
    cash: { a: S.cash[0], b: S.cash[1] },
    slips: { a: S.slips[0], b: S.slips[1] },
  });
}
/** @param {string} text @returns {Frame|null} null when damaged */
export function decodeFrame(text) {
  const f = decode(FrameType, text);
  if (!f) return null;
  f.racks.forEach((r, i) => (r.i = i));
  f.tills.forEach((r, i) => (r.i = i));
  f.pallets.forEach((r, i) => (r.i = i));
  f.env.deck /= 31;
  f.cash = [f.cash.a, f.cash.b];
  f.slips = [f.slips.a, f.slips.b];
  return f;
}

// ---------------------------------------------------------------------------------------------- facts

/**
 * Everything that happens, once. The rules call fact(S, name, data) and nothing else. Three readers:
 *  1. life/score.js, jobs.js, speaker.js on the host, in the same step      2. every client through net broadcast -> model.on
 *  3. tests. Numbers are rounded to centimetres by fact(). `by`, `who`, `a`, `b` are clerk ids, `npc` is an npc id, `t` an item type, -1 means nobody.
 * Facts marked with * are private to the host (scoring and loudspeaker only) and never sent.
 */
export const FACTS = {
  // hands
  take: 'by t from(floor|shelf|pallet|cart|hands) x z', place: 'by t n ok(1 right 0 wrong) rack x z', give: 'by npc t x z', drop: 'by t x z id',
  throw: 'by t x z yaw w id(of the item in the air)', swish: 'by t n rack x z dist (landed on the right shelf, n > 1 a whole box)', catch: 'by from t n(passes in a row) x z id', break: 'by t x z', burst: 'by a(product) x z (a box bursts)', thud: 't v x z (loud landing)',
  // bodies
  shove: 'by x z yaw (the swing, hit or not)', slap: 'by x z yaw', hit: 'by how(shove|slap|item|cart|body|animal) who npc down(0|1) x z', bump: 'a b x z', slip: 'who npc k x z', lift: 'by who npc x z', yeet: 'by who npc x z yaw spin(0|1)', land: 'who npc hits x z', free: 'who npc x z',
  tug: 'a b npc t', tugEnd: 'win lose npc t', five: 'a b x z', jitter: 'who',
  // shelves, floor, carts, big objects
  creak: 'rack x z', timber: 'rack by n(1 or the number in the chain) x z', heaved: 'rack by[] x z', spill: 'k by x z', mopped: 'k by x z', crash: 'cart by v x z', ride: 'cart by who', lean: 'big x z', bigDrop: 'big k x z', bigDone: 'big k by[] x z',
  // tills and shoppers
  scan: 'till by q(0 slow 1 good 2 perfect) n(perfect in a row) x z', forgot: 'till npc t x z', sale: 'till by npc cash tip team x z', excuse: 'npc t x z', served: '* npc by', storm: 'npc x z', paper: 'team n x z (a complaint slip lands on the spike)', torn: 'team n', rage: 'npc x z', calm: 'npc by[] x z', laugh: 'x z r n',
  // trouble
  thief: 'npc x z', caught: 'npc by how x z', gone: 'npc t by x z', fight: 'a b (npc ids) x z', out: 'npc by kind x z (thrown out at the EXIT mat)', animal: 'npc kind x z', eat: 'npc t rack x z', truck: 'x z n', van: 'job', vanItem: 'by t left x z', vanDone: 'by[] x z', bigNew: 'big k x z', cake: 'x z', leak: 'rack', fixed: 'what by[] x z', wave: 'dir', power: 'on(0|1)', bus: 'z', gate: 'on(0|1)', megaphone: 'by', escort: 'npc by team',
  // Mr. Crumb
  boss: 'on(1 in four seconds, 2 walks, 0 gone)', spot: 'what(key of MESSES) n x z', blamed: 'who what n by(who really did it) cost x z', bossSlip: 'by x z',
  // the day
  open: '', close: '', card: '', rush: '', sale2: 't (flash sale)', lastCall: '', allHands: 'by', star: 'n', cash: '* by n why', happy: 'n', shut: 'team', dayWon: 'team', golden: 'npc', golden2: 'team',
  // money and votes for a person
  helped: 'npc t by x z (a waiting shopper got the product from a clerk)', earn: 'by n why x z (commission of one clerk, why: key of VALUE)', picked: 'id(upgrade) team n(votes)', coin: 'who x z',
  // voices
  say: 'id(key of LINES) v(which text) a({name,n,item,a,b,k,total} with clerk ids and product numbers)', call: 'by k(index in CALLS) t(item type or -1) n(till or aisle) x z', bot: 'by w(key of WORDS)', emote: 'by e', join: 'who x z', leave: 'who', nap: 'who on(0|1)',
};
export const PRIVATE_FACTS = new Set(Object.keys(FACTS).filter((k) => FACTS[k].startsWith('*')));

// ---------------------------------------------------------------------------------------------- presses and actions

/**
 * net.press(name, [x, z, yaw, ...]): one-shot buttons. They travel in the next input frame and are applied exactly once.
 * The first three numbers are where the sender stands and looks, the host runs them through the same check as a position.
 * k and i name the wanted target as shown on the sender's screen. The host takes it when it is in reach plus TUNE.grab.slack, else it picks the best one itself.
 */
export const PRESS = {
  grab: '[x, z, yaw, k, i] pick up. k: TARGET, i: its id',
  place: '[x, z, yaw, k, i] put down what I hold',
  throw: '[x, z, yaw, w] w: wind-up 0 to 1',
  lift: '[x, z, yaw, k, i] k: TARGET.CLERK or NPC',
  shove: '[x, z, yaw]', slap: '[x, z, yaw]', drop: '[x, z, yaw]',
  scan: '[x, z, yaw, till, n, q] q: 0 to 2, judged on the cashier\'s own screen',
  mash: '[]', call: '[x, z, yaw, k]', emote: '[e]',
};
/** What a press can point at. Same numbers in sim/target.js and client/hands.js */
export const TARGET = { NONE: 0, ITEM: 1, SLOT: 2, PALLET: 3, CLERK: 4, NPC: 5, CART: 6, BIG: 7, TILL: 8, FLOOR: 9, CARTLOAD: 10, VAN: 11, BELT: 12 };

/** net.act(name, data): requests with an answer. All names of shared/lobby.js, plus these. */
export const ACTIONS = {
  apron: '{id} any time outside a shift', look: '{hat} index in HATS', claim: '{job} or {job: 0}: "I do that"', next: '{go: "next"|"again"|"stop"} on the results screen. next needs everybody, or time runs out. again repeats the day. stop is for the host',
  hello: '{hat, apron, color} once after joining, from game.storage',
};
