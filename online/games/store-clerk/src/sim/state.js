// The state of the world on the host: making it, loading a store into it, finding things in it, saving it.
// Plain data only (rng is the one exception, it is saved as a number).
import { createRng } from '../../../../shared/rng.js';
import { CS, FX, PHASE } from '../protocol.js';
import { GOOD, THING, WET } from '../data/goods.js';
import { APRON } from '../data/people.js';
import { UPGRADE } from '../data/upgrades.js';
import { TUNE } from '../data/tune.js';
import { getLayout } from './layout.js';

/** @returns {import('../protocol.js').Sim} */
export function createSim(seed = 1) {
  const S = {
    t: 0, seed, rng: createRng(seed), layout: getLayout('break-room'),
    clerks: [], npcs: [], items: [], racks: [], tills: [], pallets: [], carts: [], bigs: [], spills: [], point: null,
    env: { gate: true, dark: false, deck: 0, bus: 0 },
    cash: [0, 0], slips: [0, 0], round: freshRound(), jobs: [], lobby: null, looks: {}, inputs: {},
    core: { ids: { npc: 0, item: 0, big: 0, spill: 0 } }, life: {}, out: [],
  };
  loadMap(S, 'break-room');
  return S;
}
export const freshRound = () => ({
  n: 0, mode: 'team', phase: PHASE.BREAK, map: 'break-room', day: 0, opensAt: 0, closesAt: 0, until: 0, crew: 2, stars: [0, 0, 0], limit: 5,
  upgrades: [[], []], mats: [], rush: false, last: false, hands: false, sale: -1, week: [], wins: [0, 0], result: null,
});

/**
 * Empty the world and build a store. Clerks stay, drop what they hold and stand at the spawns. Npcs, jobs, cash and slips are gone.
 * @param {number} stock goods per rack at the start, 0 to 10
 */
export function loadMap(S, id, { stock = 8 } = {}) {
  const L = (S.layout = getLayout(id));
  S.round.map = id;
  Object.assign(S.core, { hen: {}, tugs: [], pallet: null, solids: null });
  Object.assign(S, { npcs: [], items: [], carts: [], bigs: [], spills: [], jobs: [], point: null, cash: [0, 0], slips: [0, 0], env: { gate: !L.gates.length, dark: false, deck: 0, bus: 0 } });
  S.racks = L.racks.map((r) => ({ i: r.i, tilt: 0, slots: Array.from({ length: TUNE.rack.size }, (_, k) => (k < stock ? r.good + 1 : 0)), push: 0, by: -1 }));
  S.tills = L.tills.map((t) => ({ i: t.i, cashier: -1, npc: -1, left: 0, cur: 0, n: 0, p: 0, need: 0, jam: false, queue: [] }));
  const goods = palletGoods(L);
  S.pallets = L.pallets.map((p) => ({ i: p.i, stack: Array.from({ length: TUNE.pallet.stack }, (_, k) => goods[(p.i * 2 + k) % goods.length] ?? 0) }));
  S.carts = L.carts.slice(0, 8).map((c, i) => ({ id: i, x: c.x, z: c.z, yaw: Math.PI, v: 0, load: [], by: -1, rider: -1, tip: false, vx: 0, vz: 0, units: [] }));
  for (const m of L.mops) {
    addMop(S, m.x, m.z);
    if (has(S, 'mop', m.team) && m === L.mops.find((o) => o.team === m.team)) addMop(S, m.x + 0.4, m.z + 0.3);
  }
  S.clerks.forEach((c, i) => toSpawn(S, c, i));
  return S;
}
/** Products that come in boxes. The Break Room gets harmless ones, there is no mop. */
export const palletGoods = (L) => (L.theme === 'break' ? [GOOD.cereal, GOOD.soda, GOOD.tp, GOOD.cheese] : [...new Set(L.racks.filter((r) => r.kind === 'shelf').map((r) => r.good))]);
function addMop(S, x, z) {
  S.items.push({ id: nextId(S, 'item'), t: THING.MOP, a: 0, x, y: 0, z, r: 0, fly: false, vx: 0, vy: 0, vz: 0, by: -1, n: 0, born: S.t });
}

/** Ids go round in a circle and skip the ones in use, so views never confuse an old thing with a new one. */
export function nextId(S, kind) {
  const [size, list] = { npc: [64, S.npcs], item: [128, S.items], big: [4, S.bigs], spill: [16, S.spills] }[kind];
  for (let k = 0; k < size; k++) {
    const id = S.core.ids[kind]++ % size;
    if (!list.some((e) => e.id === id)) return id;
  }
  return 0;
}

/** @returns {import('../protocol.js').Clerk} */
export function makeClerk(id, seat, { bot = false, team = 0, apron = 'stocker' } = {}) {
  return { id, seat, bot, team, apron, x: 3, y: 0, z: 3, yaw: Math.PI / 4, vx: 0, vz: 0, st: CS.WALK, stT: 0, act: 0, actT: 0, hold: null, wind: 0, work: 0, fx: 0, f: 0, by: -1 };
}
/**
 * Private memory of a person: timers, immunity, lunge, combo. Rules only, never sent and never saved.
 * lost: when control was lost (ms, 0 has control). immR, immF: nobody can floor me before this time, rivals and friends.
 */
export const mem = (b) =>
  (b.mem ??= {
    lost: 0, immR: 0, immF: 0, dizzy: 0, shoveAt: 0, slapAt: 0, bumpAt: 0, lunge: 0, swing: null, run: 0, combo: {}, slip: 0, slipAt: 0, sticky: 0, fast: 0, jitter: 0, mask: 0, mugs: 0, esc: 0, held: 0, spin: 0, spinYaw: 0,
    hits: null, hops: 0, fish: 0, pass: 0, passT: -1e9, five: -1e9, fived: -1e9, guard: {}, last: null, seen: null, ex: 0, ez: 0, idle: 0, mash: 0,
  });
/** Move a clerk by force. Everything that is not the player's own walking must go through here or set f itself. */
export function placeClerk(S, c, x, z, st = CS.WALK, stT = 0) {
  Object.assign(c, { x, y: 0, z, vx: 0, vz: 0, st, stT, f: (c.f + 1) & 7 });
  Object.assign(mem(c), { last: null, ex: 0, ez: 0, lost: 0, lunge: 0, slip: 0 });
}
export function toSpawn(S, c, i = c.id) {
  const spots = S.layout.spawns.filter((s) => S.layout.teams === 1 || s.team === c.team);
  const s = spots[i % Math.max(1, spots.length)] ?? { x: S.layout.w / 2, z: S.layout.d / 2 };
  c.hold = null, c.wind = 0, c.work = 0, c.fx = 0, c.act = 0, c.actT = 0, c.by = -1;
  const idle = c.mem?.idle ?? 0;
  c.mem = undefined;
  mem(c).idle = idle;
  placeClerk(S, c, s.x + (i >= spots.length ? 0.35 : 0), s.z + (i >= spots.length ? 0.35 : 0));
}

export const clerkOf = (S, id) => S.clerks.find((c) => c.id === id);
export const npcOf = (S, id) => S.npcs.find((n) => n.id === id);
export const itemOf = (S, id) => S.items.find((n) => n.id === id);
export const seatClerk = (S, seat) => S.clerks.find((c) => c.seat === seat);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const has = (S, upgrade, team = 0) => !!S.round.upgrades[team]?.includes(upgrade);
const mods = new Map();
/**
 * Numbers of the apron and the upgrades of the clerk's team in one object. Multiplying values multiply, others are replaced.
 * scan is always seconds per item. Works on the Sim and on the model. The result is shared: never change it.
 */
export function modOf(S, c) {
  const ups = S.round.upgrades?.[c.team ?? 0] ?? [], key = c.apron + '|' + ups.join();
  if (mods.has(key)) return mods.get(key);
  const mod = { ...(APRON[c.apron]?.mod ?? {}) };
  for (const id of ups) {
    const m = UPGRADE[id]?.mod ?? {};
    for (const k in m) mod[k] = k === 'speed' || k === 'mop' ? (mod[k] ?? 1) * m[k] : k === 'scan' ? (mod[k] ?? TUNE.till.item) * m[k] : m[k];
  }
  if (mods.size > 400) mods.clear();
  mods.set(key, mod);
  return mod;
}

/**
 * Checkpoint, at most 5 KB (the limit of net.js is 7.9 KB for everything, lobby included). core writes it, life adds its part through lifeSave.
 * loadSim must also accept null and damaged data and then return a fresh Break Room.
 */
export function saveSim(S) {
  const c = (v) => Math.round(v * 100) / 100;
  return {
    v: 1, seed: S.seed, rng: S.rng.state, t: S.t, round: { ...S.round, result: null }, looks: S.looks, cash: S.cash, slips: S.slips, ids: S.core.ids,
    clerks: S.clerks.map((p) => [p.id, p.seat, p.bot ? 1 : 0, p.team, p.apron, c(p.x), c(p.z), p.fx & FX.HEN, p.f, p.hold && p.hold.k < 24 ? [p.hold.k, p.hold.a, p.hold.n ?? 0] : 0]),
    racks: S.racks.map((r) => (Math.abs(r.tilt) > 45 ? Math.sign(r.tilt) * 90 : 0) + ':' + r.slots.map((s) => s.toString(16)).join('')),
    pallets: S.pallets.map((p) => p.stack),
    items: S.items.map((i) => [i.t, i.a, c(i.x), c(i.z), i.n ?? 0, i.by ?? -1, i.id]),
    spills: S.spills.filter((s) => !s.dry).map((s) => [s.k, c(s.x), c(s.z), c(s.r), s.by, s.id]),
    carts: S.carts.map((k) => [c(k.x), c(k.z), c(k.yaw), k.load, k.units ?? []]),
    bigs: S.bigs.map((b) => [b.k, c(b.x), c(b.z), c(b.yaw), b.id, b.goal ? [c(b.goal.x), c(b.goal.z)] : 0]),
    tills: S.tills.map((t) => [t.npc, t.queue, t.goods ?? [], t.need, t.wants ?? -1, t.beeps ?? 0]),
    hen: Object.fromEntries(Object.entries(S.core.hen ?? {}).map(([id, until]) => [id, Math.round(until)])),
  };
}
export function loadSim(row) {
  const S = createSim(row?.seed ?? 1);
  if (row?.v !== 1) return S;
  try {
    Object.assign(S, { t: row.t, looks: row.looks ?? {} });
    S.round = { ...freshRound(), ...row.round };
    S.clerks = row.clerks.map(([id, seat, bot, team, apron, x, z, fx, f]) => ({ ...makeClerk(id, seat, { bot: !!bot, team, apron }), x, z, fx, f: f ?? 0 }));
    loadMap(S, row.round.map);
    row.clerks.forEach(([, , , , , x, z, fx, , hold], i) => Object.assign(S.clerks[i], { x, z, fx, hold: hold ? { k: hold[0], a: hold[1], n: hold[2] } : null }));
    S.cash = row.cash, S.slips = row.slips, S.core.ids = row.ids;
    row.racks.forEach((text, i) => {
      const [tilt, slots] = text.split(':');
      if (S.racks[i]) (S.racks[i].tilt = Number(tilt)), (S.racks[i].slots = [...slots].map((s) => parseInt(s, 16) || 0));
    });
    row.pallets.forEach((stack, i) => S.pallets[i] && (S.pallets[i].stack = stack));
    S.items = row.items.map(([t, a, x, z, n, by, id]) => ({ id: id ?? nextId(S, 'item'), t, a, x, y: 0, z, r: 0, fly: false, vx: 0, vy: 0, vz: 0, by, n, born: S.t }));
    S.spills = row.spills.map(([k, x, z, r, by, id]) => ({ id: id ?? nextId(S, 'spill'), k, x, z, r, by, byT: S.t }));
    row.carts.forEach(([x, z, yaw, load, units], i) => S.carts[i] && Object.assign(S.carts[i], { x, z, yaw, load, units: units ?? [] }));
    S.bigs = row.bigs.map(([k, x, z, yaw, id, goal]) => ({ id: id ?? nextId(S, 'big'), k, x, z, yaw, lean: 0, a: -1, b: -1, goal: goal ? { x: goal[0], z: goal[1] } : undefined }));
    row.tills?.forEach(([npc, queue, goods, need, wants, beeps], i) => S.tills[i] && Object.assign(S.tills[i], { npc, queue, goods, need, wants, beeps, left: goods.length, cur: (goods[0] ?? -1) + 1 }));
    S.core.hen = row.hen ?? {};
    S.rng.state = row.rng;
  } catch {
    return createSim(row?.seed ?? 1);
  }
  return S;
}
