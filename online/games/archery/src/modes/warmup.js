// The lobby is a playground: everybody runs around on the chosen map, arrows only knock hats off. A straw dummy with a cooking pot waits 8 m in front
// of every newcomer, a stand takes hats 12 m away. After a match the losers walk around bald and the winners wear their hats. Whoever shoots his own
// hat off a winner's head has paid his debt.
import { CFG } from '../config.js';
import { HAT_INDEX } from '../data/hats.js';
import { addMover } from '../sim/abilities.js';
import { pushOut, sight } from '../sim/collide.js';
import { emit, r2 } from '../sim/combat.js';
import { loseHats, makeHat, scatter } from '../sim/hats.js';
import { spawn } from '../sim/world.js';
import { rememberTargets, struck, watchMovers } from './targets.js';

const POT = HAT_INDEX.pot, POT_BACK = 5000, NAKED = 9000, STAND = 14;
/** The Aqueduct has no stands of its own. */
const PRACTICE = { aqueduct: [{ x: -8, z: 2.2 }, { x: 8, z: -2.2 }] };

export default {
  id: 'warmup',
  rules: { teams: false, save: false, damage: 0, respawn: 1, plain: false, ownHat: false },
  start(w, opts, last = null) {
    w.m = { bald: [], debt: {}, naked: {}, bank: {} };
    w.stands = (w.map.stands.length ? w.map.stands : (PRACTICE[w.map.id] ?? [])).map((s, team) => ({ team, x: s.x, z: s.z, hats: [], open: false }));
    watchMovers(w);
    const slotOf = (id) => w.archers.find((a) => a.seat && a.seat === id)?.slot ?? 15;
    for (const d of last?.debt ?? []) {
      const loser = slotOf(d.from), winner = slotOf(d.to);
      if (loser < 15) w.m.bald.push(loser);
      if (winner < 15) (w.m.debt[winner] ??= []).push([d.k, loser]);
    }
    for (const a of w.archers) if (!a.free) spawn(w, a, spot(w, a), { safe: 0.5 });
  },
  step(w) {
    // Ultimates load fast here so that everybody can try them.
    for (const a of w.archers) a.ult = Math.min(CFG.ULT.MAX, a.ult + 0.35);
    for (const [name, e] of [...w.events]) if (name === 'spawn') arrive(w, w.archers[e.i]);
    clothes(w);
    rememberTargets(w);
    struck(w, (m, by) => m.k === 'dummy' && by && pot(w, m, by));
    for (const m of w.movers) {
      if (m.k !== 'dummy') continue;
      if (w.archers[m.by]?.free) m.gone = true;
      if (!m.n && w.time >= m.back) m.n = 1;
    }
    if (w.movers.some((m) => m.gone)) w.movers = w.movers.filter((m) => !m.gone);
    practice(w);
  },
  spawnPoint: spot,
  onGrab(w, a, hat) {
    if (hat.o === a.slot) w.m.bald = w.m.bald.filter((i) => i !== a.slot); // won it back
  },
  onAction(w, a, name) {
    if (name !== 'reset') return false;
    for (const m of w.movers) if (m.k === 'dummy') m.n = 1;
    loseHats(w, w.loose.splice(0));
    for (const s of w.stands) loseHats(w, s.hats.splice(0));
    w.m.naked = {};
    clothes(w, a);
    return true;
  },
  status: () => ({}),
  goals: (w, a) => w.loose.slice(0, 4).map((h) => ({ k: 'grab', x: h.x, y: h.y, z: h.z, id: h.id, w: 0.3 })),
};

/** Everybody starts on the same side of the map, about 12 m from a stand, so that friends meet at once. */
function spot(w, a) {
  const stand = w.stands[0] ?? w.map.centre, list = w.map.edge === 'fall' ? [{ x: -19.5, z: -1 }, { x: -3.4, z: 1.6 }, { x: -16, z: 2.4 }, { x: 1.5, z: -2.8 }] : [...w.map.spawns[0], ...w.map.crates.slice(0, 1)];
  let best = list[0], top = -Infinity;
  for (const p of list) {
    let near = 12;
    for (const b of w.archers) if (b !== a && b.alive && !b.out) near = Math.min(near, Math.hypot(b.x - p.x, b.z - p.z));
    const s = Math.min(near, 5) * 3 - Math.abs(Math.hypot(p.x - stand.x, p.z - stand.z) - 12);
    if (s > top) (top = s), (best = p);
  }
  return best;
}
/** After every arrival: the right clothes, and a dummy in front of the nose the first time. */
function arrive(w, a) {
  loseHats(w, a.hats.splice(0));
  if (!w.m.bald.includes(a.slot)) a.hats.push(makeHat(w, a.hat, a.slot));
  for (const [k, o] of w.m.debt[a.slot] ?? []) a.hats.push(makeHat(w, k, o));
  if (!a.person || w.movers.some((m) => m.k === 'dummy' && m.by === a.slot) || w.movers.filter((m) => m.k === 'dummy').length >= 8) return;
  // Straight ahead, or a little to the side if a wall is in the way.
  for (const turn of [0, 0.3, -0.3, 0.6, -0.6, 1, -1, 1.5, -1.5, 2.2, -2.2, 3.1])
    for (const far of [8, 6.5]) {
      const yaw = a.yaw + turn, p = { x: a.x + Math.cos(yaw) * far, y: 0, z: a.z + Math.sin(yaw) * far }, q = { ...p }, b = w.map.bounds;
      if (pushOut(w.map, w.cut, q, 0.7) || p.x < b.x0 + 1 || p.x > b.x1 - 1 || p.z < b.z0 + 1 || p.z > b.z1 - 1 || (w.map.shape.type === 'oct' && Math.abs(p.x) + Math.abs(p.z) > w.map.shape.cut - 1.5)) continue;
      if (w.map.pads.some((d) => Math.hypot(d.x - p.x, d.z - p.z) < 2) || w.movers.some((m) => Math.hypot(m.x - p.x, m.z - p.z) < 1.6) || !sight(w.map, w.cut, a.x, 1.5, a.z, p.x, 1.2, p.z)) continue;
      return void addMover(w, 'dummy', a, p.x, 0, p.z, { yaw: yaw + Math.PI, n: 1, back: 0 });
    }
}
/** Any hit counts: the pot flies off and lands on the head of whoever shot. */
function pot(w, m, by) {
  emit(w, 'blast', { x: r2(m.x), y: 1.6, z: r2(m.z), r: 0.8, k: 'straw', i: by.slot });
  by.c.hits++;
  if (!m.n) return;
  m.n = 0;
  m.back = w.time + POT_BACK;
  if (by.alive) scatter(w, null, [makeHat(w, POT, 15)], { x: by.x, z: by.z });
}
/** Whoever lost his own hat gets a new one after a while, unless he owes it to somebody. */
function clothes(w, only = null) {
  for (const a of w.archers) {
    if (a.free || !a.alive || w.m.bald.includes(a.slot) || a.hats.some((h) => h.o === a.slot)) {
      delete w.m.naked[a.slot];
      continue;
    }
    const since = (w.m.naked[a.slot] ??= Math.round(w.time));
    if (w.time - since < NAKED && a !== only) continue;
    a.hats.unshift(makeHat(w, a.hat, a.slot));
    delete w.m.naked[a.slot];
  }
}
/** Both stands take the hats of everybody, the ring works as in a match. */
function practice(w) {
  const S = CFG.STAND;
  for (const a of w.archers) {
    if (a.free || !a.alive) continue;
    const at = (w.m.bank[a.slot] ??= { t: 0, row: 0, side: -1 }), side = w.stands.findIndex((s) => (a.x - s.x) ** 2 + (a.z - s.z) ** 2 < S.RADIUS ** 2);
    if (side !== at.side) Object.assign(at, { side, row: 0, t: Math.round(w.time + S.FIRST * 1000) });
    if (side < 0 || w.time < at.t) continue;
    const i = a.hats.findLastIndex((h) => h.o !== a.slot), stand = w.stands[side];
    if (i < 0) continue;
    const [hat] = a.hats.splice(i, 1);
    stand.hats.push(hat);
    if (stand.hats.length > STAND) loseHats(w, stand.hats.splice(0, 1));
    a.busy = w.time + 500;
    at.t = Math.round(w.time + S.EVERY * 1000);
    emit(w, 'bank', { i: a.slot, t: side, k: hat.k, o: hat.o, n: stand.hats.length, row: ++at.row });
  }
}
