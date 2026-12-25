// The match as plain data: factories, the public view of it, and the way back from a checkpoint.
// Everything here is JSON (plus one Uint8Array), so a new host can continue from the last public state.
import { FLOCK, EWE_NAMES, LAMB_NAMES, LOADS } from '../data/rules.js';
import { CELLS } from '../data/maps.js';
import { SPAN } from '../data/seasons.js';
import { EFFECTS } from '../data/blueprints.js';
import { packSnapshot, readSnapshot } from '../protocol.js';

/**
 * @typedef {object} Body a villager. Everything in BodyRow (protocol.js) plus:
 * @property {string|null} seat ONVO seat, null: nobody, the cousin brain steers
 * @property {string} name @property {number} house @property {number} home @property {number} v @property {number} hat
 * @property {number} vx @property {number} vz @property {number} vy
 * @property {number} until mode ends at @property {number[]} ids animals (or the one body) in the load
 * @property {number} safeAt cannot be knocked down before @property {number} shoveAt @property {number} shoutAt @property {number} bigAt cooldowns are over at
 * @property {{x:number,z:number,hold:number}} input
 * @property {{k:string,id:number,at:number}|null} work running piece of work: what, on what, since when
 * @property {number} job @property {string|null} level cousin level of a body without a seat (data/modes.js LEVELS)
 * @property {number} seen last input of a person @property {number} temp leaves at (Moba cousins), 0 stays
 * @property {any} mind memory of the cousin brain, never sent or saved
 * @property {Record<string, number>} stats counters for the awards
 * @property {number} keep home + 1 whose fold or pile this load came from: it is not put back there by itself, 0 none
 * @property {number} lag ms this player's press was behind, for fair shoves @property {number} torchAt torch burns out at @property {number} putAt next piece leaves the back at
 * @property {number} haul pieces of hay unloaded in one go @property {number} swayAt no second topple before @property {number} hx @property {number} hz smoothed direction, for the hay tower
 * @property {[string,any,number]|null} next press that came a moment too early
 */
/**
 * @typedef {object} Animal everything in AnimalRow plus kind, name, shorn and:
 * @property {number} vx @property {number} vz @property {number} vy @property {number} until @property {number} fold home whose fold it stands in, -1
 * @property {number} foldAt since when @property {number} fill clover eaten, ms @property {number} last body that carried it last, -1 @property {number} lastAt
 * @property {boolean} fed was milked once, the next filling takes longer @property {number} goal home it trots to, -1 @property {number} goalUntil @property {number} dog body whose dog drives it, -1
 * @property {number} hot thrown: hits people until then @property {boolean} leak this stroll may lead out of an open fold @property {boolean} hungry on the way to somebody else's hay
 * @property {number} savedBy body that pulled it out of water or from a wolf, -1 @property {number} savedAt @property {number} mad Bato: body he is after @property {number} calmAt Bato: cannot be angered before
 */
/** @typedef {import('../protocol.js').BeastRow & {vx:number,vz:number,until:number,prey:number,home:number,hits:Record<number,number>}} Beast */
/** @typedef {import('../protocol.js').ItemRow & {vx:number,vz:number,vy:number,by:number,at:number}} Item */
/** @typedef {import('../protocol.js').MatchInfo & {houseList:any[],homes:import('../protocol.js').HomeInfo[],bodies:Body[],animals:Animal[],beasts:Beast[],items:Item[],mown:Uint8Array|null,nodes:{cut:number[],broken:number[]},caravan:any,vote:any,contest:any,demand:any,nextId:number,rng:number,plan:any[]}} Match */

export const newBody = (o) => ({
  id: 0, seat: null, name: 'Cousin', house: 0, home: 0, v: 0, hat: 0, x: 0, z: 0, up: 0, yaw: 0, vx: 0, vz: 0, vy: 0,
  mode: 'go', until: 0, load: 'none', n: 0, ids: [], prog: 0, safe: false, nap: false, safeAt: 0, shoveAt: 0, shoutAt: 0, bigAt: 0,
  input: { x: 0, z: 0, hold: 0 }, work: null, job: 0, level: null, seen: 0, temp: 0, mind: null, stats: {},
  keep: 0, lag: 0, torchAt: 0, putAt: 0, haul: 0, swayAt: 0, hx: 0, hz: 0, next: null, ...o,
});
export const newAnimal = (o) => ({ id: 0, kind: 'ewe', name: '', x: 0, z: 0, up: 0, yaw: 0, vx: 0, vz: 0, vy: 0, mode: 'graze', until: 0, collar: 0, full: false, by: null, fold: -1, foldAt: 0, fill: 0, last: -1, lastAt: 0, shorn: false,
  fed: false, goal: -1, goalUntil: 0, dog: -1, savedBy: -1, savedAt: 0, mad: -1, calmAt: 0, hot: 0, leak: false, hungry: false, ...o });
export const newBeast = (o) => ({ id: 0, kind: 'wolf', x: 0, z: 0, up: 0, yaw: 0, mode: 'run', hp: 2, vx: 0, vz: 0, until: 0, prey: -1, home: 0, hits: {}, at: 0, act: 0, way: null, ...o });
export const newItem = (o) => ({ id: 0, kind: 'hay', x: 0, z: 0, up: 0, yaw: 0, move: false, vx: 0, vz: 0, vy: 0, by: -1, at: 0, hot: 0, prey: -1, until: 0, ...o });
export const newHome = (o) => ({ house: -1, open: true, stack: 0, rack: 0, vat: 0, vatAt: 0, larder: 0, fire: 0, fireAt: 0, pile: 0, holes: [], dark: false, built: [], site: null, ...o });

/**
 * An empty match. The mode (src/sim/modes) fills in the plan, the simulation the rest.
 * @returns {Match}
 */
export function newMatch(o = {}) {
  return {
    mode: 'rivals', map: 'kuci', seed: 1, year: 1876, gen: 1, seg: 0, kind: 'yard', season: 0, mods: [], t0: 0, t1: 0, houses: 3, last: false, count: [],
    houseList: [0, 1, 2].map(() => ({ banked: 0, stake: 0, wins: 0 })),
    homes: [newHome({ house: 0 }), newHome({ house: 1 }), newHome({ house: 2 })],
    bodies: [], animals: [], beasts: [], items: [], mown: null, nodes: { cut: [], broken: [] },
    caravan: null, vote: null, contest: null, demand: null, nextId: 1, rng: 1, plan: [],
    // Known to the host only (hidden() below): rows of the timetable that are done, who stood in which fold at the bell, cells cut per meadow,
    // trees and rocks that were already gone when the season began, blows they took, meals and hunger per home, hits on Old Grey per house
    cue: 0, counted: null, swath: [0, 0, 0], old: { cut: [], broken: [] }, blows: {}, eat: [0, 0, 0], hungry: [0, 0, 0], grey: [0, 0, 0], ...o,
  };
}
export const newMown = () => new Uint8Array(CELLS);

/** Ewes, Zvonko and Bato of a fresh year. Lambs are born in Spring (id 20 and up). */
export function newFlock(houses) {
  const n = FLOCK.ewes[houses === 2 ? 1 : 0], out = [];
  for (let i = 0; i < n; i++) out.push(newAnimal({ id: i, kind: 'ewe', name: EWE_NAMES[i % EWE_NAMES.length] }));
  out.push(newAnimal({ id: 18, kind: 'zvonko', name: 'Zvonko' }), newAnimal({ id: 19, kind: 'bato', name: 'Bato' }));
  return out;
}
export const lamb = (i) => newAnimal({ id: 20 + i, kind: 'lamb', name: LAMB_NAMES[i % LAMB_NAMES.length] });

/** Speed factor of a load. talent: mods of the villager (data/villagers.js) */
export function loadSpeed(load, n, talent = {}) {
  const L = LOADS[load] ?? LOADS.none;
  if (!n || load === 'none') return 1;
  let k = L.slow * L.each ** (n - 1);
  if (load === 'ewe' && talent.eweSlow !== undefined) k = 1 - (1 - k) * talent.eweSlow;
  return k;
}
/** How many pieces this villager can carry */
export const loadMax = (load, talent = {}) => (LOADS[load]?.max ?? 0) + (LOADS[load]?.alive ? 0 : (talent[load] ?? 0));

/** Radius of the light around the fire of a home, 0 when it is out. Rules, wolves and the picture use the same circle. */
export const lightOf = (home) => (home.fire > 0 && !home.dark ? Math.min(SPAN.lightMax, SPAN.lightBase + SPAN.lightPerLog * home.fire) + (home.built.includes('campfire') ? EFFECTS.campfire.light : 0) : 0);

/** Slow public facts, see Shared in protocol.js. Everything here must survive JSON. @param {Match} m */
export function share(m) {
  return {
    match: { mode: m.mode, map: m.map, seed: m.seed, year: m.year, gen: m.gen, seg: m.seg, kind: m.kind, season: m.season, mods: m.mods, t0: m.t0, t1: m.t1, houses: m.houses, last: m.last, count: m.count, cue: m.cue },
    houses: m.houseList,
    homes: m.homes,
    bodies: m.bodies.map((b) => ({ id: b.id, seat: b.seat, name: b.name, house: b.house, home: b.home, v: b.v, hat: b.hat, bigAt: Math.round(b.bigAt), job: b.job })),
    animals: m.animals.map((a) => (a.shorn ? { id: a.id, kind: a.kind, name: a.name, shorn: true } : { id: a.id, kind: a.kind, name: a.name })),
    nodes: m.nodes,
    caravan: m.caravan,
    vote: m.vote,
    contest: m.contest,
    demand: m.demand,
  };
}

/** What a new host cannot learn from the public state. Keep it small. @param {Match} m */
const hidden = (m) => ({
  rng: m.rng, nextId: m.nextId, plan: m.plan, stats: Object.fromEntries(m.bodies.map((b) => [b.id, b.stats])),
  counted: m.counted, swath: m.swath, old: m.old, blows: m.blows, eat: m.eat.map((v) => Math.round(v * 100) / 100), grey: m.grey,
  cousins: m.bodies.filter((b) => b.level).map((b) => [b.id, b.level, Math.round(b.temp)]),
});
/** @param {Match} m @returns {{shared:object, snapshot:string, hidden:object}} under 7 KB */
export const saveMatch = (m) => ({ shared: share(m), snapshot: packSnapshot(m), hidden: hidden(m) });

/**
 * The way back: a running match from public facts and the last snapshot. Newer pieces win, so pass what this player saw last.
 * @param {{shared:any,snapshot:string,hidden?:any}} saved @param {any} [seenShared] net's last shared @param {string} [seenSnapshot]
 * @returns {Match|null}
 */
export function reviveMatch(saved, seenShared, seenSnapshot) {
  const pub = { ...(saved?.shared ?? {}), ...(seenShared ?? {}) }, snap = readSnapshot(seenSnapshot ?? saved?.snapshot) ?? readSnapshot(saved?.snapshot);
  if (!pub.match || !snap) return null;
  const h = saved?.hidden ?? {}, copy = (v) => JSON.parse(JSON.stringify(v ?? null));
  const m = newMatch({
    ...copy(pub.match), houseList: copy(pub.houses), homes: copy(pub.homes), nodes: copy(pub.nodes) ?? { cut: [], broken: [] },
    caravan: copy(pub.caravan), vote: copy(pub.vote), contest: copy(pub.contest), demand: copy(pub.demand),
    rng: h.rng ?? pub.match.seed, nextId: h.nextId ?? 64, plan: h.plan ?? [],
    ...Object.fromEntries(['counted', 'swath', 'old', 'blows', 'eat', 'grey'].filter((k) => h[k]).map((k) => [k, copy(h[k])])),
  });
  m.cue ??= 0;
  const rows = new Map(snap.bodies.map((r) => [r.id, r]));
  m.bodies = copy(pub.bodies).map((info) => newBody({ ...info, ...rows.get(info.id), stats: h.stats?.[info.id] ?? {} }));
  const kinds = new Map(copy(pub.animals).map((a) => [a.id, a]));
  m.animals = snap.animals.filter((r) => kinds.has(r.id)).map((r) => newAnimal({ ...kinds.get(r.id), ...r }));
  for (const b of m.bodies) b.ids = LOADS[b.load]?.alive ? m.animals.filter((a) => a.mode === 'carried' && a.by === b.id).map((a) => a.id) : [];
  for (const b of m.bodies) if (b.load === 'body') b.ids = m.bodies.filter((t) => t.mode === 'lifted' && Math.hypot(t.x - b.x, t.z - b.z) < 0.6).slice(0, 1).map((t) => t.id);
  for (const [id, level, temp] of h.cousins ?? []) {
    const b = m.bodies.find((x) => x.id === id);
    if (b && !b.seat) Object.assign(b, { level, temp });
  }
  m.beasts = snap.beasts.map((r) => newBeast({ ...r, prey: m.animals.find((a) => a.mode === 'drag' && a.by === r.id)?.id ?? -1 }));
  m.items = snap.items.map((r) => newItem(r));
  m.mown = snap.mown;
  return m;
}
