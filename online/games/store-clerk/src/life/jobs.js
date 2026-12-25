// The job list on the receipt: what needs doing right now, most urgent first, and who is on it. At most ten rows, at most four changes a second.
import { NS } from '../protocol.js';
import { BIGS, GOODS, THING, WET } from '../data/goods.js';
import { NPC, isAnimal, isShopper } from '../data/people.js';
import { INCIDENTS } from '../data/shift.js';
import { isDown } from '../sim/api.js';
import { dist, npcOf } from '../sim/state.js';
import { aisleAt, counts, isOpen, shoppers } from './kit.js';
import { fuseSpot, vanSpot } from './trouble.js';

const half = (v) => Math.round(v * 2) / 2;

/** Everything there is to do, unsorted: { key, k, pri, x, z, p, n, until, team, ref, on(c) }. on: does it look as if this clerk is doing it? */
export function openJobs(S) {
  const out = [], L = S.life, day = S.layout;
  const add = (k, ref, pri, at, more = {}) => out.push({ key: k + ref, k, ref, pri, x: at.x, z: at.z, p: -1, n: aisleAt(S, at.x, at.z), until: 0, team: 0, on: () => false, ...more });
  for (const t of S.tills) {
    const spot = day.tills[t.i], line = t.queue.length;
    if (!line) continue;
    const npc = npcOf(S, t.npc), missing = t.need > 0 && npc;
    if (missing) add('help', 't' + t.i, 92, npc, { p: t.need - 1, n: t.i + 1, team: spot.team, ref: npc.id, on: (c) => c.hold?.k === t.need - 1 });
    if (t.cashier < 0 || line > 2) add('till', t.i, t.cashier < 0 ? 62 + line * 7 : 30, spot.clerk, { n: t.i + 1, team: spot.team, on: (c) => t.cashier === c.id || dist(c, spot.clerk) < 1.2 });
  }
  for (const n of S.npcs) {
    const b = n.b;
    if (!b) continue;
    const near = (r) => (c) => dist(c, n) < r || (c.hold?.k === 25 && c.hold.a === n.id); // HOLD.NPC
    if (n.kind === NPC.THIEF && b.alarm && !b.done) add('thief', n.id, 100, n, { team: b.team, on: near(4) });
    else if (isAnimal(n.kind) && n.b.mode !== 'gone') add('animal', n.id, 76, n, { team: b.team, on: near(2.2) });
    else if (isShopper(n.kind) && b.mode === 'rage') add('rage', n.id, 88, n, { team: b.team, until: Math.round(b.until), on: near(1.7) });
    else if (isShopper(n.kind) && b.mode === 'wait' && n.ask) add('help', n.id, 70 + 14 * (1 - b.pat / b.max), n, { p: b.list[0], team: b.team, on: (c) => c.hold && (c.hold.k === b.list[0] || (c.hold.k === THING.BOX && (c.hold.a & 31) === b.list[0])) });
  }
  for (const f of L.fights) if (f.until) add('fight', f.a, 80, f, { team: f.team, until: Math.round(f.until), on: (c) => dist(c, f) < 2.2 || [f.a, f.b].includes(c.hold?.k === 25 ? c.hold.a : -1) });
  for (const v of L.vans) add('van', v.id, S.t > v.until - 15000 ? 74 : 58, vanSpot(S, v.team), { p: v.want[0], n: v.want.length, until: Math.round(v.until), team: v.team, on: (c) => c.hold && v.want.includes(c.hold.k) });
  if (L.truck) add('truck', 0, 44, L.truck, { n: L.truck.left, until: Math.round(L.truck.until), team: L.truck.team, on: (c) => c.hold?.k === THING.BOX });
  for (const b of S.bigs) if (b.goal) add(BIGS[b.k].id === 'cake' ? 'cake' : 'big', b.id, BIGS[b.k].id === 'cake' ? 72 : 52, b.goal, { p: b.k, until: Math.round(b.until ?? 0), team: b.team ?? 0, on: (c) => b.a === c.id || b.b === c.id });
  for (const r of S.racks) {
    const spot = day.racks[r.i], team = Math.max(0, spot.team);
    if (isDown(S, r.i)) {
      add('shelf', r.i, 66, spot, { n: spot.aisle, team, on: (c) => dist(c, spot) < 2.3 && c.work > 0 });
      continue;
    }
    const own = r.slots.filter((s) => s === spot.good + 1).length, strange = r.slots.some((s) => s && s !== spot.good + 1);
    if (own <= 3 && !(L.leak && spot.kind === 'freezer')) add('restock', r.i, own ? 34 + (3 - own) * 6 : 60, spot, { p: spot.good, n: own, team, on: (c) => c.hold?.k === THING.BOX && (c.hold.a & 31) === spot.good });
    if (strange) add('wrong', r.i, 33, spot, { p: spot.good, n: spot.aisle, team });
  }
  // One row per puddle would fill the page: neighbours count as one.
  const seen = [];
  for (const s of S.spills) {
    if (s.k === WET || seen.some((o) => dist(o, s) < 2.5)) continue;
    seen.push(s);
    add('spill', s.id, L.boss ? 82 : 50, s, { team: day.teams === 2 && s.x > day.w / 2 ? 1 : 0, on: (c) => c.hold?.k === THING.MOP && dist(c, s) < 5 });
  }
  if (L.leak) add('leak', L.leak.rack, 56, day.racks[L.leak.rack], { n: day.racks[L.leak.rack].aisle, on: (c) => c.work > 0 && dist(c, day.racks[L.leak.rack]) < 3 });
  if (S.env.dark && L.fuse) add('fuse', 0, 90, fuseSpot(S), { on: (c) => dist(c, fuseSpot(S)) < 1.5 });
  return out;
}

/** Every quarter of a second: the public list with stable ids. */
export function stepJobs(S) {
  const J = S.life.jobs;
  if (S.t - J.at < 250 && S.t >= J.at) return;
  J.at = S.t;
  if (!counts(S)) {
    if (S.jobs.length) S.jobs = [];
    J.ids = {};
    J.claims = {};
    return;
  }
  const rows = openJobs(S).sort((a, b) => b.pri - a.pri), ids = {};
  for (const id of Object.keys(J.claims)) if (S.t > J.claims[id][1] || !rows.some((r) => J.ids[r.key] === J.claims[id][0])) delete J.claims[id];
  const claimed = (c, id) => J.claims[c.id]?.[0] === id;
  const list = [], count = [0, 0];
  for (const r of rows) {
    // Both teams get their fair share of the ten rows.
    if (list.length >= 10 || (S.round.mode === 'rival' && count[r.team] >= 5)) continue;
    count[r.team]++;
    const id = (ids[r.key] = J.ids[r.key] ?? ((J.next = (J.next % 900) + 1), J.next));
    const by = S.clerks.filter((c) => c.team === r.team && (claimed(c, id) || r.on(c) || S.life.bots[c.id]?.job === r.key)).map((c) => c.id).slice(0, 4);
    list.push({ id, k: r.k, x: half(r.x), z: half(r.z), p: r.p, n: r.n, by, until: r.until, team: r.team, ref: typeof r.ref === 'number' ? r.ref : 0 });
  }
  J.ids = ids;
  S.jobs = list;
}
/** "I do that." A second click, or 0, takes it back. */
export function claimJob(S, c, id) {
  const J = S.life.jobs;
  if (!id || J.claims[c.id]?.[0] === id) return delete J.claims[c.id], true;
  if (!S.jobs.some((j) => j.id === id)) throw Error('Already done');
  J.claims[c.id] = [id, S.t + 20000];
  return true;
}
void NS, GOODS, INCIDENTS, isOpen, shoppers;
