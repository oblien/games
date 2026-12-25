// Tug of war over a thing in somebody's hands. Whoever mashes more gets it, the other one sits down.
import { ACT, CS, HOLD, NS } from '../protocol.js';
import { NPC } from '../data/people.js';
import { TUNE } from '../data/tune.js';
import { fact } from './emit.js';
import { clerkOf, mem, modOf, npcOf } from './state.js';
import { act, isClerk, knock, lose, regain, who } from './people.js';

const T = TUNE.tug;
/** c grabs what b holds (a rival, or a thief with a sack) */
export function startTug(S, c, b) {
  const clerk = isClerk(b);
  if (c.hold || c.st !== CS.WALK || (clerk ? !b.hold || b.hold.k >= HOLD.CLERK || b.st !== CS.WALK : b.kind !== NPC.THIEF || !b.bag)) return false;
  const t = clerk ? b.hold.k : 15;
  if (!lose(S, c, 'TUG', T.time + 0.2)) return false;
  lose(S, b, 'TUG', T.time + 0.2);
  const a = Math.atan2(b.x - c.x, b.z - c.z);
  c.yaw = a;
  b.yaw = a + Math.PI;
  c.vx = c.vz = b.vx = b.vz = 0;
  (S.core.tugs ??= []).push({ a: c.id, b: clerk ? b.id : -1, npc: clerk ? -1 : b.id, p: 0, until: S.t + T.time * 1000, t, over: -1 });
  fact(S, 'tug', { a: c.id, b: clerk ? b.id : -1, npc: clerk ? -1 : b.id, t, x: (c.x + b.x) / 2, z: (c.z + b.z) / 2 });
  return true;
}
/** One tap of a player who is pulling */
export function pull(S, c) {
  const g = S.core.tugs?.find((o) => o.a === c.id || o.b === c.id);
  if (!g) return false;
  g.p += (g.a === c.id ? 1 : -1) * T.step * (modOf(S, c).shove ?? 1);
  act(c, ACT.SHOVE, 0.12);
  return true;
}
export function stepTugs(S, dt) {
  const list = S.core.tugs;
  if (!list?.length) return;
  S.core.tugs = list.filter((g) => {
    const a = clerkOf(S, g.a), b = g.b >= 0 ? clerkOf(S, g.b) : npcOf(S, g.npc);
    const ok = (p) => p && (isClerk(p) ? p.st === CS.TUG : p.st === NS.STUMBLE);
    if (!ok(a) || !ok(b)) {
      for (const p of [a, b]) if (ok(p)) regain(S, p);
      return false;
    }
    a.stT = b.stT = 1;
    for (const p of [a, b]) if (p.bot || !isClerk(p)) g.p += (p === a ? 1 : -1) * dt * (isClerk(p) ? 0.42 : 0.3);
    // The rope moves with whoever is ahead.
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, want = 0.95, fix = (d - want) * 0.5, drift = -g.p * 0.5 * dt;
    a.x += (dx / d) * fix * 0.3 + (dx / d) * drift;
    a.z += (dz / d) * fix * 0.3 + (dz / d) * drift;
    b.x -= (dx / d) * fix * 0.3 - (dx / d) * drift;
    b.z -= (dz / d) * fix * 0.3 - (dz / d) * drift;
    a.work = Math.max(0, Math.min(1, 0.5 + g.p / 2));
    if (isClerk(b)) b.work = 1 - a.work;
    if (Math.abs(g.p) < 1 && S.t < g.until) return true;
    const won = g.p > 0 ? a : b, lost = won === a ? b : a;
    if (won === a && isClerk(b)) {
      a.hold = b.hold;
      b.hold = null;
      mem(a).fish = S.t;
    }
    regain(S, won);
    fact(S, 'tugEnd', { win: isClerk(won) ? won.id : -1, lose: isClerk(lost) ? lost.id : -1, npc: isClerk(b) ? -1 : b.id, t: g.t, x: lost.x, z: lost.z });
    regain(S, lost);
    // Sits down. For a thief the sack bursts, see life.
    mem(lost).immR = 0;
    knock(S, lost, { x: lost.x - won.x, z: lost.z - won.z, power: 1.2, by: isClerk(won) ? won.id : -1, how: 'body', seconds: TUNE.down.lie });
    return false;
  });
}
void who;
