// Mr. Crumb. He walks a loop, sees a mess in his yellow cone, and blames whoever stands closest. In Rival Stores his job is done by the Inspector.
//   warn 4 s -> walk -> stop 0.4 s -> point 1.3 s (S.point jumps live to the closest clerk) -> blame -> walk ... -> back to the office
import { ACT, CS, FX, HOLD, NS } from '../protocol.js';
import { SPILLS, WET } from '../data/goods.js';
import { NPC, isBoss, isShopper } from '../data/people.js';
import { BOSS } from '../data/shift.js';
import { TUNE } from '../data/tune.js';
import { isDown, moveNpc, npcFree, wearHen } from '../sim/api.js';
import { fact } from '../sim/emit.js';
import { clerkOf, dist, has, npcOf } from '../sim/state.js';
import { addNpc, aisleAt, awake, cashIn, clamp, closest, counts, doorOf, inCone, look, removeNpc, teamAt } from './kit.js';
import { canStand, lose, sees, steer, travel } from './nav.js';
import { laugh } from './shoppers.js';
import { say } from './speaker.js';

/** Announce a visit. team: whose store he visits first (Rival Stores). */
export function startBoss(S, { team = 0, inspector = false, walk = BOSS.walk } = {}) {
  if (S.life.boss) return;
  S.life.boss = { mode: 'warn', at: S.t + BOSS.warn * 1000, until: S.t + (BOSS.warn + walk) * 1000, npc: -1, team, inspector, done: [], idle: {}, count: 0, fee: 0 };
  fact(S, 'boss', { on: 1 });
  say(S, 'boss');
}
export const bossNpc = (S) => (S.life.boss && S.life.boss.npc >= 0 ? npcOf(S, S.life.boss.npc) : null);

// ------------------------------------------------------------------------------------------------ what he objects to

/** Everything he would not like, each with a key so that he complains about it once per visit. */
export function messes(S, team = 0) {
  const out = [], T = S.life.tally ?? {}, ours = (x) => S.layout.teams === 1 || teamAt(S, x) === team;
  const hidden = (s) => S.items.some((i) => i.t === 11 && !i.fly && dist(i, s) < 0.65) || S.carts.some((c) => dist(c, s) < 0.75); // a box or a cart parked on it
  for (const s of S.spills) if (s.k !== WET && ours(s.x) && !hidden(s)) out.push({ key: 's' + s.id, what: 'spill', x: s.x, z: s.z, by: s.by ?? -1, n: aisleAt(S, s.x, s.z) });
  for (const r of S.racks) {
    const spot = S.layout.racks[r.i];
    if (!ours(spot.x)) continue;
    if (isDown(S, r.i)) out.push({ key: 'r' + r.i, what: 'shelf', x: spot.x, z: spot.z, by: T.felled?.[r.i] ?? r.by ?? -1, n: spot.aisle });
    else if (T.wrong?.[r.i] && r.slots.some((v) => v && v !== spot.good + 1)) out.push({ key: 'w' + r.i, what: 'wrong', x: spot.x, z: spot.z, by: T.wrong[r.i][0], n: spot.aisle });
  }
  const loose = S.items.filter((i) => !i.fly && i.t < 11 && i.y < 0.6 && ours(i.x));
  for (const i of loose) {
    const pile = loose.filter((o) => dist(o, i) < BOSS.messR);
    if (pile.length >= BOSS.messN && i === pile[0]) out.push({ key: 'l' + Math.round(i.x / 2) + ',' + Math.round(i.z / 2), what: 'loose', x: i.x, z: i.z, by: pile.map((p) => p.by).find((v) => v >= 0) ?? -1, n: aisleAt(S, i.x, i.z) });
  }
  for (const f of S.life.fights) if (f.until && ours(f.x)) out.push({ key: 'f' + f.a, what: 'fight', x: f.x, z: f.z, by: -1, n: aisleAt(S, f.x, f.z) });
  return out;
}
/** What a clerk is doing wrong right now, or ''. */
function offence(S, B, c, dt) {
  const L = S.life;
  if (c.st === CS.RIDE) return 'ride';
  if (c.st !== CS.WALK) return '';
  if (c.act === ACT.SLAP || (c.act === ACT.SHOVE && c.actT > 0)) return 'slap';
  if (c.act === ACT.DANCE) return 'dance';
  if (c.hold?.k === HOLD.CLERK) return 'carry';
  if (c.hold?.k === HOLD.NPC) {
    const n = npcOf(S, c.hold.a);
    return n && isShopper(n.kind) && n.b?.role !== 'fighter' ? 'carry' : ''; // carrying out goats is what he pays them for
  }
  const busy = c.hold || c.work > 0 || c.fx & FX.HEN || S.tills.some((t) => t.cashier === c.id) || Math.hypot(c.vx, c.vz) > 0.3 || (S.inputs[c.id]?.b ?? 0) & 1;
  B.idle[c.id] = busy ? 0 : (B.idle[c.id] ?? 0) + dt;
  void L;
  return B.idle[c.id] > BOSS.idle ? 'idle' : '';
}
const spared = (S, c, B) => c.fx & (FX.HEN | FX.FAVOURITE) || S.t < (S.life.people[c.id]?.sorry ?? 0) || c.st === CS.AWAY || (S.layout.teams === 2 && B.strict && c.team !== B.team);
/** The clerk who will be blamed: closest to the mess, within reach. */
export function scapegoat(S, spot, B = S.life.boss ?? {}) {
  return closest(S.clerks, spot, BOSS.reach, (c) => !spared(S, c, B));
}

// ------------------------------------------------------------------------------------------------ the visit

function nextGoal(S, B, n) {
  const L = S.layout, bad = messes(S, B.team).filter((m) => !B.done.includes(m.key));
  // He has a nose for trouble: two times out of three his way leads past the next mess.
  if (bad.length && S.rng.chance(0.7)) {
    const m = bad.sort((a, b) => dist(a, n) - dist(b, n))[0], r = closest(L.racks, m);
    const spot = [m, ...(r?.stands ?? [])].filter((s) => canStand(S, s)).sort((a, b) => Math.abs(dist(a, m) - 1.6) - Math.abs(dist(b, m) - 1.6))[0];
    if (spot) return { x: spot.x, z: spot.z };
  }
  const spots = [...L.racks.filter((r) => S.layout.teams === 1 || r.team === B.team).map((r) => r.stands[0]), ...L.tills.filter((t) => t.team === B.team).map((t) => ({ x: t.head.x + t.dir, z: t.head.z + 1.1 }))].filter((s) => s && canStand(S, s) && dist(s, n) > 3);
  const best = spots.map((s) => [s, Math.abs(travel(S, n, s) - 8) + S.rng.range(0, 6) + (B.seen?.includes(Math.round(s.x) + s.z * 50) ? 8 : 0)]).sort((a, b) => a[1] - b[1])[0];
  if (!best) return { x: n.x, z: n.z };
  (B.seen ??= []).push(Math.round(best[0].x) + best[0].z * 50);
  return { x: best[0].x, z: best[0].z };
}
const home = (S, B) => (B.inspector ? doorOf(S, B.team).out : (S.layout.office[0] ?? doorOf(S, B.team).out));

export function stepBoss(S, dt) {
  const L = S.life, B = L.boss;
  if (!B) return;
  if (B.mode === 'warn') {
    if (S.t < B.at) return;
    const at = home(S, B), n = addNpc(S, B.inspector ? NPC.INSPECTOR : NPC.BOSS, at.x, at.z, { mode: 'walk' });
    n.mood = 3;
    Object.assign(B, { mode: 'walk', npc: n.id, goal: null });
    fact(S, 'boss', { on: 2 });
    return;
  }
  const n = npcOf(S, B.npc);
  if (!n) return void (L.boss = null), void (S.point = null);
  if (!npcFree(n)) return void (S.point = null), void (B.mode = B.mode === 'home' ? 'home' : 'walk'); // he lies in the milk
  const stand = (face = null) => {
    moveNpc(S, n, 0, 0, BOSS.speed, dt);
    if (face !== null) n.yaw += clamp(((((face - n.yaw) % 6.2832) + 9.4248) % 6.2832) - 3.1416, -7 * dt, 7 * dt);
  };

  if (B.mode === 'stop' || B.mode === 'point') {
    const M = B.mess;
    stand(look(n, M));
    n.st = B.mode === 'point' ? NS.POINT : NS.WAIT;
    if (B.mode === 'stop') {
      if (S.t < B.at) return;
      Object.assign(B, { mode: 'point', at: S.t });
    }
    // The line jumps live to whoever is closest now. Caught in the act: no way out.
    const p = clamp((S.t - B.at) / (BOSS.point * (M.who >= 0 ? 600 : 1000)), 0, 1), c = M.who >= 0 ? clerkOf(S, M.who) : scapegoat(S, M, B);
    S.point = { who: c ? c.id : -1, x: M.x, z: M.z, p };
    if (p < 1) return;
    S.point = null;
    blame(S, B, n, M, c);
    Object.assign(B, { mode: 'walk', mess: null, goal: null, next: S.t + 900 });
    return;
  }

  n.st = NS.WALK;
  const over = S.t > B.until || !counts(S);
  if (B.mode === 'home' || over) {
    const at = home(S, B), w = steer(S, n, at, n.b.nav, { near: 0.5, others: false });
    if (B.mode !== 'home') (B.mode = 'home'), (B.at = S.t), lose(n.b.nav);
    if (w.there || S.t > B.at + 20000 || (n.x < 0 && B.inspector)) {
      removeNpc(S, n);
      L.boss = null;
      fact(S, 'boss', { on: 0 });
      return;
    }
    return void moveNpc(S, n, w.x, w.z, BOSS.speed * 1.35, dt);
  }
  // Look. Shelves hide things from him.
  if (S.t >= (B.next ?? 0)) {
    B.next = S.t + 130;
    const mess = messes(S, B.team).find((m) => !B.done.includes(m.key) && inCone(n, m, BOSS.cone, BOSS.sight) && sees(S, n, m));
    if (mess) return object(S, B, n, { ...mess, who: -1 });
    for (const c of S.clerks) {
      if (!awake(c) || spared(S, c, B) || !inCone(n, c, BOSS.cone, BOSS.sight)) {
        if (B.idle[c.id]) B.idle[c.id] = 0;
        continue;
      }
      const what = offence(S, B, c, 0.13);
      if (what && sees(S, n, c)) return object(S, B, n, { key: '', what, x: c.x, z: c.z, by: c.id, who: c.id, n: aisleAt(S, c.x, c.z) });
    }
  }
  if (!B.goal || dist(n, B.goal) < 0.6 || n.b.nav.stuck > 3) {
    if (!B.rest) B.rest = S.t + S.rng.int(350, 1100); // he looks around, hands behind his back
    if (S.t < B.rest) return stand(n.yaw + Math.sin(S.t / 260) * 0.9);
    B.rest = 0;
    B.goal = nextGoal(S, B, n);
    lose(n.b.nav);
  }
  const w = steer(S, n, B.goal, n.b.nav, { near: 0.5 });
  if (w.block) B.goal = null;
  moveNpc(S, n, w.x, w.z, BOSS.speed, dt);
}
function object(S, B, n, M) {
  B.done.push(M.key || 'c' + M.who + S.t);
  Object.assign(B, { mode: 'stop', mess: M, at: S.t + BOSS.stop * 1000 });
  n.st = NS.WAIT;
  fact(S, 'spot', { what: M.what, n: M.n, x: M.x, z: M.z });
}
/** Somebody has to pay. */
function blame(S, B, n, M, c) {
  const month = S.round.mode === 'month', team = c && S.round.mode === 'rival' ? c.team : B.team, golf = B.fee || 0;
  const cost = c ? (month ? BOSS.month : B.inspector ? BOSS.inspector : BOSS.fine) + golf : BOSS.nobody;
  B.count++;
  if (month && c) {
    const s = S.life.stats[c.id];
    if (s) (s.value = Math.max(0, s.value - cost)), (S.life.values[c.id] = s.value);
  } else cashIn(S, team, -cost, -1, 'fine');
  if (c) {
    wearHen(S, c, TUNE.suit.time);
    (S.life.people[c.id] ??= { x: c.x, z: c.z, still: 0 }).sorry = S.t + BOSS.sameClerk * 1000;
    B.idle[c.id] = 0;
  }
  const by = clerkOf(S, M.by) ? M.by : -1;
  fact(S, 'blamed', { who: c ? c.id : -1, what: M.what, n: M.n, by, cost, x: c ? c.x : M.x, z: c ? c.z : M.z });
}

/** The best worst thing that can happen. */
export function bossFact(S, name, d) {
  if (name !== 'slip' || !(d.npc >= 0)) return;
  const n = npcOf(S, d.npc), B = S.life.boss;
  if (!n || !isBoss(n.kind) || !B) return;
  const by = clerkOf(S, d.by ?? -1) ? d.by : (S.spills.find((s) => dist(s, n) < 1.4)?.by ?? -1), c = closest(S.clerks, n, 12, (k) => k.st !== CS.AWAY);
  S.point = null;
  cashIn(S, B.team, -BOSS.slipFine, -1, 'fine');
  fact(S, 'bossSlip', { by, x: n.x, z: n.z });
  if (c) {
    wearHen(S, c, TUNE.suit.long);
    (S.life.people[c.id] ??= { x: c.x, z: c.z, still: 0 }).sorry = S.t + TUNE.suit.long * 1000;
    fact(S, 'blamed', { who: c.id, what: 'slip', n: aisleAt(S, n.x, n.z), by, cost: BOSS.slipFine, x: c.x, z: c.z });
  }
  laugh(S, n.x, n.z, { all: true });
  for (const s of S.spills) if (dist(s, n) < 1.2) B.done.push('s' + s.id);
}
void SPILLS, has;
