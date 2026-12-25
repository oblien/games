// Things that live longer than one press: ice blocks, fake balls, the giant ball, special rules of the cards, burnt grass. Owner: powers.
import { ARENAS } from '../../data/arenas.js';
import { heroOf } from '../../data/heroes.js';
import { BOT_LEVELS } from '../../data/bots.js';
import { BALL, ULT } from '../../data/tuning.js';
import { ACT, STATUS, ZONE, attackZ, dirOf, isKeeper, teamOf } from '../../protocol.js';
import { envOf, stepBall } from '../ball.js';
import { applyStatus } from '../body.js';
import { gainUlt } from '../play.js';
import { ballOf, clamp, emit } from '../state.js';
import { boom, foesIn, freeBall, ready } from './common.js';
import { rob } from './skills.js';
import { combo } from './ults.js';
import { addZone } from './zones.js';

// ---------------------------------------------------------------------------------------------------- ice blocks
/** Frozen people are curling stones: run into one and he slides, rivals of the pusher fall over. A friend's hand thaws him. */
export function stepIce(w, dt) {
  const a = ARENAS[w.arena];
  for (const f of w.bodies) {
    if (!f) continue;
    if (f.status !== STATUS.frozen) { f.shove = null; f.thaw = 0; continue; }
    let held = false;
    const pace = Math.hypot(f.vx, f.vz);
    for (const o of w.bodies) {
      if (!o || o === f || o.y > 0.8) continue;
      const dx = f.x - o.x, dz = f.z - o.z, d = Math.hypot(dx, dz) || 0.01;
      if (d > 1.12) continue;
      const push = (o.vx * dx + o.vz * dz) / d;
      if (ready(o) && push > 3 && pace < 5 && !f.keeper) {
        const k = Math.max(8, push) / d;
        f.vx = dx * k; f.vz = dz * k;
        f.shove = { by: o.slot, x: f.x, z: f.z };
        boom(w, 'shove', f, o.slot, { hit: f.slot });
      } else if (o.team === f.team && ready(o)) held = true;
      // A sliding block is a bowling ball for everybody who did not push it.
      if (pace > 4.5 && ready(o) && !o.keeper && o.slot !== f.shove?.by) applyStatus(w, o, 'knocked', 0.7, { by: f.shove?.by ?? -1, push: { x: f.vx * 0.6, z: f.vz * 0.6 }, up: 3 });
    }
    f.thaw = held ? (f.thaw ?? 0) + dt : 0;
    if (f.thaw >= 0.4) f.statusUntil = Math.min(f.statusUntil, w.time);
    const s = f.shove, by = s && w.bodies[s.by];
    if (!by) continue;
    const gone = Math.hypot(f.x - s.x, f.z - s.z);
    if (gone > 0.25) { by.stats.shove += gone; s.x = f.x; s.z = f.z; }
    if (Math.abs(f.z) > a.halfL + 0.25 && !s.done) { s.done = true; combo(w, 'delivery', s.by); }
  }
}

// ---------------------------------------------------------------------------------------------------- fake balls
export function stepFakes(w, dt) {
  let env = null;
  for (const o of [...w.balls]) {
    if (!o.fake) continue;
    if (w.time >= o.until) { w.balls = w.balls.filter((x) => x !== o); boom(w, 'poof', o, o.by ?? -1); continue; }
    stepBall(o, dt, (env ??= envOf(w)));
    for (const { o: b } of foesIn(w, o.team, o.x, o.z, 0.85)) if (ready(b) && o.y < b.y + 1.3 && o.zap) { touchFake(w, o, b); break; }
  }
  for (const b of w.bodies) {
    const m = b?.bot, f = m?.fooled;
    if (!f) continue;
    const o = w.balls.find((x) => x.fake && x.id === f.ball);
    if (!o || w.time > f.until || (b.seat !== null && !b.auto)) { m.fooled = null; continue; }
    // He runs after the wrong ball. bots.js steers to tx, tz until nextAt.
    m.nextAt = w.time + 90; m.tx = o.x + o.vx * 0.25; m.tz = o.z + o.vz * 0.25; m.sprint = true;
  }
}
/** Some bots believe in the fakes. */
export function foolBots(w, team) {
  const fakes = w.balls.filter((o) => o.fake && o.team === team);
  if (!fakes.length) return;
  for (const b of w.bodies) {
    if (!b || b.team === team || b.keeper || (b.seat !== null && !b.auto)) continue;
    if (!w.rng.chance((BOT_LEVELS[b.bot.level] ?? BOT_LEVELS.pro).fake)) b.bot.fooled = { ball: w.rng.pick(fakes).id, until: w.time + 2600 };
  }
}
export function touchFake(w, ball, b) {
  if (!ball.fake || b.team === ball.team) return;
  w.balls = w.balls.filter((x) => x !== ball);
  b.stats.fooled++;
  boom(w, 'pop', ball, ball.by ?? -1, { hit: b.slot });
  if (ball.zap) applyStatus(w, b, 'zapped', ball.zap, { by: ball.by ?? -1 });
}

// ---------------------------------------------------------------------------------------------------- the giant ball
/** Nobody can hold it (flight.js phased), only the team in ball.big pushes it, it flattens the others. Also used by the chaos card (team -1 = everybody pushes). */
export function stepGiant(w, dt) {
  for (const o of w.balls) {
    if (o.fake) continue;
    const want = BALL.radius * (o.big ? heroOf('pip').ult.scale : w.env.ballScale);
    if (o.r !== want) { o.r = o.r < want ? Math.min(want, o.r + dt * 2.4) : Math.max(want, o.r - dt * 2.4); if (o.owner < 0) o.y = Math.max(o.y, o.r); }
    if (o.big && w.time >= o.big.until) o.big = null;
    if (o.r < 0.4) continue;
    if (o.owner >= 0) freeBall(w, o, o.vx, 2, o.vz);
    const p = heroOf('pip').ult, team = o.big?.team ?? -1, by = o.big?.by ?? o.last;
    for (const b of w.bodies) {
      if (!b || b.y > o.r * 2) continue;
      const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz) || 0.01, min = o.r + 0.4 * b.mods.size, nx = dx / d, nz = dz / d;
      const mine = team < 0 || b.team === team, kick = mine && ready(b) && d < min + 0.9 && ((b.buffer && b.buffer.name === 'kick') || (b.act === ACT.poke && b.actAt > (b.gaveAt ?? 0)));
      if (kick) {
        const f = dirOf(b.yaw), goal = attackZ(b.team);
        b.buffer = null; b.gaveAt = w.time;
        const x = f.x * 0.7 + nx * 0.3, z = f.z * 0.7 + nz * 0.3 + goal * 0.25, n = Math.hypot(x, z) || 1;
        o.vx = (x / n) * 17; o.vz = (z / n) * 17; o.vy = 2.6; o.last = b.slot;
        boom(w, 'thump', o, b.slot);
        continue;
      }
      if (d >= min) continue;
      const toward = -(o.vx * nx + o.vz * nz), speed = Math.hypot(o.vx, o.vz);
      if (team >= 0 && !mine && ready(b) && toward > p.minSpeed) {
        if (applyStatus(w, b, 'pancake', b.keeper ? p.flat * 0.5 : p.flat, { by })) {
          boom(w, 'flat', b, by, { hit: b.slot });
          const g = w.bodies[by];
          if (g) { g.rolled = w.time - (g.rolledAt ?? -1e9) < 3000 ? (g.rolled ?? 0) + 1 : 1; g.rolledAt = w.time; if (g.rolled === 2) combo(w, 'bowling', by); }
        }
        continue;
      }
      if (b.status === STATUS.pancake) continue;
      if (mine && ready(b)) {
        // Shoulder against the ball. A little help towards the goal, so it does not roll where nobody wants it.
        const own = Math.max(0, b.vx * nx + b.vz * nz), gx = nx, gz = nz + attackZ(b.team) * 0.45, n = Math.hypot(gx, gz) || 1, go = own * 1.4 + 2;
        if (own > 0.5 && o.vx * (gx / n) + o.vz * (gz / n) < go) { o.vx = (gx / n) * go; o.vz = (gz / n) * go; o.last = b.slot; }
      }
      const out = min - d;
      b.x -= nx * out; b.z -= nz * out;
      if (!mine && speed > 1) { b.vx += o.vx * 0.3; b.vz += o.vz * 0.3; }
    }
  }
}

// ---------------------------------------------------------------------------------------------------- cards with a rule of their own
export const stampReady = (w, b) => b.boosts.includes('stamp') && w.time >= (b.stampAt ?? 0);
export function stepBoosts(w, b) {
  if (!b.boosts.length) { b.sock = false; return; }
  if (b.boosts.includes('heavy') && b.sprinting && ready(b) && w.time >= (b.ramAt ?? 0) && Math.hypot(b.vx, b.vz) > 6) {
    // HEAVY METAL: run into a carrier and the ball pops free.
    for (const { o } of foesIn(w, b.team, b.x, b.z, 1.25, false)) {
      const ball = ballOf(w, o);
      if (!ball || o.y > 0.3 || !ready(o) || w.time < o.graceUntil || o.phased || (o.x - b.x) * b.vx + (o.z - b.z) * b.vz < 0) continue;
      b.ramAt = w.time + 1500;
      rob(w, b, o, ball);
      freeBall(w, ball, b.vx * 0.9, 2.2, b.vz * 0.9);
      o.vx += b.vx * 0.5; o.vz += b.vz * 0.5;
      boom(w, 'ram', o, b.slot, { hit: o.slot });
      break;
    }
  }
  if (b.boosts.includes('lastLaugh') && b.status === STATUS.knocked && b.laughAt !== b.statusAt) {
    b.laughAt = b.statusAt;
    const fell = foesIn(w, b.team, b.x, b.z, 3, false).filter(({ o }) => ready(o) && applyStatus(w, o, 'knocked', 0.6, { by: b.slot, push: { x: (o.x - b.x) * 2, z: (o.z - b.z) * 2 }, up: 3 }));
    if (fell.length) boom(w, 'laugh', b, b.slot, { hit: fell.map(({ o }) => o.slot) });
  }
  b.sock = b.boosts.includes('sock');
}
const drop = (b, id) => { b.boosts = b.boosts.filter((x) => x !== id); };
/** GOLDEN SOCK: gone after the goal it paid for, and whoever robs the owner wears it next. */
export function stepSock(w) {
  if (w.phase === 'goal' && w.lastGoal && w.sockAt !== w.phaseAt) {
    w.sockAt = w.phaseAt;
    const b = w.bodies[w.lastGoal.by];
    if (b?.sock && b.team === w.lastGoal.team) { drop(b, 'sock'); b.sock = false; }
  }
  for (const ball of w.balls) {
    if (ball.fake || !(ball.robbedAt > (ball.sockSeen ?? 0))) continue;
    ball.sockSeen = ball.robbedAt;
    const from = w.bodies[ball.robbed];
    if (!from?.boosts.includes('sock')) continue;
    const thief = ball.owner >= 0 && ball.owner !== from.slot ? w.bodies[ball.owner] : w.bodies.find((o) => o && o.team !== from.team && (o.slide?.hit === from.slot || o.surge?.hit.includes(from.slot)));
    if (!thief || thief.team === from.team || isKeeper(thief.slot) || thief.boosts.includes('sock')) continue;
    drop(from, 'sock'); from.sock = false;
    thief.boosts = [...thief.boosts, 'sock'];
    emit(w, 'boost', { s: thief.slot, id: 'sock' });
  }
}

/** Burnt grass after an Overload, also for people who join later. */
export function stepScorch(w) {
  if (!w.blastAt || w.scorchAt === w.blastAt) return;
  w.scorchAt = w.blastAt;
  const o = w.balls.find((x) => !x.fake);
  if (o) addZone(w, { type: ZONE.scorch, x: o.x, z: o.z, yaw: w.rng.range(-3, 3), r: 3.4, seconds: 10 });
}
/** What the magic knows about a goal. match.js asks after its own combos. */
export function powerCombo(w, ball, shot) {
  if (w.horizon && w.time - w.horizon.at < 3000 && shot.by === w.horizon.by) return 'horizon';
  const keeper = w.bodies.find((o) => o?.keeper && o.team !== teamOf(shot.by));
  if (shot.flight === 'boom' && keeper?.dash?.kind === 'dive' && keeper.dash.x * (ball.x - keeper.x) < -0.2) return 'magicTrick';
  return null;
}
export { ULT, clamp, gainUlt };
