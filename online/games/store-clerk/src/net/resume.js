// A new host has a checkpoint that may be some seconds old, and the last frame, a tenth of a second old. The frame wins wherever it knows better,
// the checkpoint fills in what never travels (who spilled what, shopping lists, units in a box).
import { CS, FX, NS, decodeFrame } from '../protocol.js';
import { THING, WET } from '../data/goods.js';
import { MAP_IDS } from '../data/maps.js';
import { TUNE } from '../data/tune.js';
import { freshRound, loadMap, makeClerk } from '../sim/state.js';

/** @param {any} S just loaded @param {any} saved the row of saveSim or null @param {{snapshot:any, shared:any}} last */
export function overlayFrame(S, saved, ctx, last) {
  const now = ctx.time ?? 0, age = now - (saved?.t ?? -1e9), shared = last?.shared;
  S.t = now;
  let f = null;
  try {
    f = typeof last?.snapshot === 'string' && age > 60 ? decodeFrame(last.snapshot) : null;
  } catch {
    f = null;
  }
  const map = f && MAP_IDS[f.map];
  if (f && shared?.round && shared.round.map === map) S.round = { ...freshRound(), ...shared.round, result: shared.round.result ?? null };
  if (!f || !map || (S.round.map !== map && !shared?.round)) return tidy(S);
  S.core.newer = true;
  // net.js continues the clock where the last frame stopped, so the times in this round are still right. Tells life not to move them again.
  S.core.shifted = true;
  if (S.layout.id !== map) loadMap(S, map);
  S.round.map = map;

  const old = new Map(S.items.map((i) => [i.id, i])), spills = new Map(S.spills.map((s) => [s.id, s])), bigs = new Map(S.bigs.map((b) => [b.id, b])), carts = new Map(S.carts.map((k) => [k.id, k]));
  for (const r of f.clerks) {
    let c = S.clerks.find((k) => k.id === r.id);
    if (!c) {
      const seat = ctx.seats?.find((s) => s.index === r.id);
      if (!seat) continue;
      const row = S.lobby?.seats?.[seat.id];
      S.clerks.push((c = makeClerk(r.id, seat.id, { bot: !!seat.isBot, team: Number(row?.team ?? 0) || 0, apron: row?.pick })));
    }
    const had = c.hold;
    Object.assign(c, { x: r.x, z: r.z, y: 0, yaw: r.yaw, vx: 0, vz: 0, st: r.st === CS.NAP || r.st === CS.AWAY ? r.st : CS.WALK, stT: 0, f: (r.f + 1) & 7, fx: r.fx & (FX.HEN | FX.GOLD | FX.FAVOURITE | FX.ALLHANDS), hold: null });
    // Goods stay in the hands. People, carts and pianos are let go.
    if (r.hold && r.hold.k < 24) c.hold = { k: r.hold.k, a: r.hold.a, n: r.hold.k === THING.BOX ? (had?.k === THING.BOX && had.a === r.hold.a && had.n) || TUNE.box.units * (r.hold.a >= 32 ? 2 : 1) : 0 };
    if (c.fx & FX.HEN) (S.core.hen ??= {})[c.id] = Math.max(S.core.hen?.[c.id] ?? 0, now + 3000);
  }
  S.npcs = f.npcs.map((n) => ({ ...n, y: 0, vx: 0, vz: 0, stT: 0, by: -1, st: n.st >= NS.STUMBLE && n.st <= NS.SLIP ? NS.WALK : n.st }));
  S.items = f.items.map((i) => {
    const was = old.get(i.id), same = was && was.t === i.t && was.a === i.a;
    return { ...i, vx: 0, vy: 0, vz: 0, fly: i.y > 0.05, by: same ? was.by : -1, n: i.t === THING.BOX ? (same && was.n) || TUNE.box.units : 0, born: now, byT: now, soft: true, air: false };
  });
  f.racks.forEach((r, i) => S.racks[i] && Object.assign(S.racks[i], { tilt: Math.abs(r.tilt) > 45 ? 90 * Math.sign(r.tilt) : 0, slots: r.slots.slice(), push: 0 }));
  f.pallets.forEach((p, i) => S.pallets[i] && (S.pallets[i].stack = p.stack.slice()));
  const here = new Set(S.npcs.map((n) => n.id));
  f.tills.forEach((t, i) => {
    const was = S.tills[i];
    if (!was) return;
    const paying = here.has(t.npc) ? t.npc : -1, known = was.npc === paying && (was.goods?.length ?? 0) >= t.left ? was.goods.slice(-t.left || was.goods.length) : null;
    const goods = paying < 0 || !t.left ? [] : (known ?? Array.from({ length: t.left }, () => Math.max(0, t.cur - 1)));
    Object.assign(was, { npc: paying, left: goods.length, cur: (goods[0] ?? -1) + 1, n: t.n, p: goods.length ? t.p : 0, need: paying < 0 ? 0 : t.need, jam: t.jam, goods, wants: t.need ? t.need - 1 : was.npc === paying ? was.wants ?? -1 : -1 });
  });
  f.carts.forEach((k) => {
    const c = carts.get(k.id), same = c && c.load.length === k.load.length;
    if (c) Object.assign(c, { x: k.x, z: k.z, yaw: k.yaw, load: k.load.slice(), units: same ? c.units : k.load.map((v) => (v >= 16 ? TUNE.box.units : 1)), tip: k.tip, by: -1, rider: -1, vx: 0, vz: 0 });
  });
  S.bigs = f.bigs.map((b) => ({ ...b, a: -1, b: -1, vx: 0, vz: 0, tilts: 0, goal: bigs.get(b.id)?.goal, until: bigs.get(b.id)?.until, by: -1 }));
  S.spills = f.spills.map((s) => ({ ...s, by: spills.get(s.id)?.k === s.k ? spills.get(s.id).by : -1, byT: now, mop: 0, dry: s.k === WET ? now + 3000 : 0 }));
  Object.assign(S.env, f.env);
  S.cash = f.cash.slice();
  S.slips = f.slips.slice();
  if (Array.isArray(shared?.jobs)) S.jobs = shared.jobs;
  tidy(S);
}
/** Nobody may hold or serve something that does not exist. */
function tidy(S) {
  for (const t of S.tills) {
    t.queue = (t.queue ?? []).filter((id) => S.npcs.some((n) => n.id === id));
    t.cashier = -1;
  }
  for (const k of ['npc', 'item', 'big', 'spill']) S.core.ids[k] ??= 0;
}
