// A store without shoppers and without a director: only the physical rules, for test/core-*.test.mjs
import { PHASE } from '../src/protocol.js';
import { THING } from '../src/data/goods.js';
import { createSim, loadMap, makeClerk, mem } from '../src/sim/state.js';
import { press, stepPhysics } from '../src/sim/world.js';
import { solidsNow } from '../src/sim/layout.js';

const DT = 1 / 30;
export function store({ map = 'corner-shop', clerks = 2, stock = 8, seed = 3, mode = 'team', phase = PHASE.OPEN, aprons = [], teams = [], bots = false } = {}) {
  const S = createSim(seed);
  S.lobby = { opts: { fire: true } };
  S.round.mode = mode;
  for (let i = 0; i < clerks; i++) S.clerks.push(makeClerk(i, 'seat' + i, { bot: bots, apron: aprons[i] ?? 'cashier', team: teams[i] ?? 0 }));
  loadMap(S, map, { stock });
  Object.assign(S.round, { phase, mode, map });
  S.t = 1000;
  S.core.solids = S.core.fixed = solidsNow(S.layout, S);
  const w = {
    S,
    facts: [],
    /** Seconds of simulation. each: called after every step, true stops */
    run(seconds, each) {
      for (let k = Math.round(seconds / DT); k > 0; k--) {
        S.t += DT * 1000;
        stepPhysics(S, DT);
        w.facts.push(...S.out.splice(0));
        if (each?.()) return true;
      }
      return false;
    },
    press(c, name, ...more) {
      const ok = press(S, c, name, name === 'mash' ? [] : [c.x, c.z, c.yaw, ...more], {});
      w.facts.push(...S.out.splice(0));
      return ok;
    },
    /** Put a clerk somewhere, looking at a point */
    put(c, x, z, at = null) {
      Object.assign(c, { x, z, vx: 0, vz: 0, y: 0 });
      if (at) c.yaw = Math.atan2(at.x - x, at.z - z);
      Object.assign(mem(c), { last: null, ex: 0, ez: 0 });
      return c;
    },
    walk: (c, x = 0, z = 0, b = 0) => (S.inputs[c.id] = { m: [x, z], y: x || z ? Math.atan2(x, z) : c.yaw, b }),
    seen: (name) => w.facts.filter(([n]) => n === name).map(([, d]) => d),
    clear: () => (w.facts.length = 0),
    /** Goods of a kind in the whole store: shelves, floor, boxes, carts, hands, pallets */
    units(good = -1) {
      const is = (t) => good < 0 || t === good;
      let n = 0;
      for (const r of S.racks) for (const s of r.slots) if (s && is(s - 1)) n++;
      for (const i of S.items) n += i.t === THING.BOX ? (is(i.a) ? i.n || 5 : 0) : i.t < 11 && is(i.t) ? 1 : 0;
      for (const k of S.carts) k.load.forEach((v, j) => (n += is(v & 15) ? (v >= 16 ? k.units[j] : 1) : 0));
      for (const p of S.pallets) for (const a of p.stack) n += is(a) ? 5 : 0;
      for (const c of S.clerks) if (c.hold && c.hold.k <= 11) n += c.hold.k === THING.BOX ? (is(c.hold.a & 31) ? c.hold.n || 5 : 0) : is(c.hold.k) ? 1 : 0;
      return n;
    },
  };
  return w;
}
export const npc = (S, kind, x, z, more = {}) => {
  const n = { id: 20 + S.npcs.length, kind, x, y: 0, z, yaw: 0, vx: 0, vz: 0, st: 0, stT: 0, mood: 5, want: 0, ask: false, bag: 0, by: -1, ...more };
  S.npcs.push(n);
  return n;
};
