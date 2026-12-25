// Bots press the same stick and buttons as people. think() returns an Intent and calls press(). Everything they do can be seen coming:
// they load shots, wind up slides, react late, lose their nerve with a bomb and talk about it. Owner: core.
import { ARENAS } from '../data/arenas.js';
import { BOT_LEVELS, BOT_THINK, KEEPER_FOOLED, LINES, PANIC_LINE } from '../data/bots.js';
import { BALL, PLAY, WARDEN } from '../data/tuning.js';
import { ACT, FLIGHTS, STATUS, attackZ, dirOf, teamOf, yawOf } from '../protocol.js';
import { envOf, fallTime } from './ball.js';
import { ballOf, clamp, flat, goalOf, mainBall, say, setAct } from './state.js';
import { autoAim, passTarget, press } from './play.js';
import { crossing } from './warden.js';
import { botPower } from './powers/index.js';

const lvl = (b) => BOT_LEVELS[b.bot.level] ?? BOT_LEVELS.pro;
const go = (m, x, z, sprint = false, near = 0) => { m.tx = x; m.tz = z; m.sprint = sprint; m.near = near; };
const rest = (i) => { i.x = i.z = 0; i.sprint = i.load = false; return i; };

/** @returns {import('../protocol.js').Intent} */
export function think(w, b, dt) {
  const m = b.bot, i = (m.intent ??= { x: 0, z: 0, sprint: false, load: false, aim: 0 });
  if (b.status !== STATUS.none) { m.shot = null; if (b.status === STATUS.frozen && w.rng.chance(dt * 4)) press(w, b, 'mash', {}); return rest(i); }
  if (m.calm || b.act === ACT.getup) return rest(i);
  if (w.phase === 'goal') return party(w, b, i, m, dt);
  if (b.keeper && !w.emptyNets) return keeper(w, b, i, m);
  // Sir Naps needs a moment after every kick-off, everybody else a blink.
  m.awake ??= w.time + (m.habit === 'sleepy' ? 1300 : w.rng.range(60, 320));
  if (w.time < m.awake) { if (m.habit === 'sleepy' && w.time > m.awake - 400) say(w, b, m.line); return rest(i); }
  if (m.shot) aimShot(w, b, m);
  if (w.time < (m.nextAt ?? 0)) return steer(b, i, m);
  m.nextAt = w.time + 1000 / BOT_THINK.hz * w.rng.range(0.9, 1.1);
  const ball = mainBall(w), l = lvl(b);
  if (!ball) return rest(i);
  const own = ballOf(w, b), holder = w.bodies[ball.owner] ?? null;
  const p = botPower(w, b, l);
  if (p) press(w, b, p.kind, { a: p.a, d: p.d });
  if (own) { m.sit = 'mine'; m.turnAt = 0; carrier(w, b, own, m, l); return steer(b, i, m); }
  m.shot = null; m.panic = undefined;
  // A change of possession sinks in late.
  const now = holder ? (holder.team === b.team ? 'ours' : 'theirs') : 'loose';
  if (now === m.sit) m.turnAt = 0;
  else if (!m.turnAt) m.turnAt = w.time + (m.sit === 'mine' ? 0.12 : l.notice) * 1000 * w.rng.range(0.8, 1.2);
  if (!m.sit || (m.turnAt && w.time >= m.turnAt)) { m.sit = now; m.turnAt = 0; m.spotAt = 0; }
  if (ball.owner < 0 && ball.pass?.to === b.slot && ball.last !== b.slot) receive(w, b, ball, m, l);
  else if (ball.owner < 0 && airborne(w, b, ball, m, l)) { /* on its way to a header */ }
  else if (m.sit === 'ours' && holder?.team === b.team) support(w, b, holder, ball, m);
  else if (m.sit === 'ours' && !holder) support(w, b, w.bodies[ball.pass?.to] ?? w.bodies[ball.last] ?? b, ball, m);
  else defend(w, b, ball, holder, m, l);
  if (m.habit === 'hops' && b.y < 0.01 && w.rng.chance(0.012)) { press(w, b, 'hop', {}); say(w, b, m.line); }
  return steer(b, i, m);
}
/** The stick for the target of the last thought. */
function steer(b, i, m) {
  const dx = (m.tx ?? b.x) - b.x, dz = (m.tz ?? b.z) - b.z, d = Math.hypot(dx, dz) - (m.near ?? 0), k = d > 0.15 ? lvl(b).run * (m.habit === 'steady' ? 0.95 : 1) * Math.min(1, d / 0.9) : 0, n = Math.hypot(dx, dz) || 1;
  i.x = (dx / n) * k; i.z = (dz / n) * k;
  i.sprint = !!m.sprint && d > 1.2 && b.flux > (m.sprinting ? 4 : 22);
  m.sprinting = i.sprint;
  i.load = !!m.shot;
  return i;
}
const near = (w, b, reach, test) => { let best = null, d1 = reach; for (const o of w.bodies) { if (!o || o === b || o.team === b.team || o.keeper || !test(o)) continue; const d = flat(o, b); if (d < d1) { d1 = d; best = o; } } return best; };
const standing = (o) => o.status === STATUS.none;

/** Would a ball from b reach the point without a rival in between? The lane gets wider with the distance. */
function laneFree(w, b, x, z, width = 1.1) {
  const dx = x - b.x, dz = z - b.z, L = Math.hypot(dx, dz) || 1;
  for (const o of w.bodies) {
    if (!o || o.team === b.team || o.keeper || o.status !== STATUS.none) continue;
    const ox = o.x + o.vx * 0.2 - b.x, oz = o.z + o.vz * 0.2 - b.z, t = (ox * dx + oz * dz) / (L * L);
    if (t > 0.06 && t < 1.04 && Math.abs(ox * dz - oz * dx) / L < width + t * L * 0.085) return false;
  }
  return true;
}

// ---------------------------------------------------------------------------------------------------- with the ball

/** 0..1: how good is a shot from here? */
function shotValue(w, b, ball, goal, dist, scale) {
  const x = dist / scale, range = [20, 20.5, 21, 23][ball.charge], close = clamp((range - x) / (range - 6), 0, 1);
  if (!close) return 0;
  const angle = clamp((Math.abs(goal.z - b.z) / (dist || 1)) * 1.35 - 0.2, 0.05, 1);
  const goalie = w.bodies[b.team === 0 ? 7 : 3], yaw = autoAim(goal, b, w.goal.w, goalie), f = dirOf(yaw), lane = laneFree(w, b, b.x + f.x * dist * 0.9, b.z + f.z * dist * 0.9, 0.55);
  return close * angle * (lane ? 1 : 0.3) * (goalie?.status ? 1.6 : 1);
}
/** Start to load. The boots glow, everybody can see it. */
function wind(w, b, m, p, h, q = false) {
  m.shot = { from: w.time, at: w.time + Math.max(180, p * PLAY.shotLoad * b.mods.shotLoad * 1000), p, h, q };
}
/** The shot is loaded: let go in time, or earlier when somebody is about to take the ball. */
function aimShot(w, b, m) {
  const ball = ballOf(w, b), s = m.shot;
  if (!ball) { m.shot = null; return; }
  const loaded = clamp((w.time - s.from) / (PLAY.shotLoad * b.mods.shotLoad * 1000), 0, 1), rival = near(w, b, 1.7, standing), fuse = ball.fuseAt ? ball.fuseAt - w.time : 9999;
  if (w.time < s.at && fuse > 130 && !(rival && loaded > 0.3 && b.graceUntil < w.time)) return;
  m.shot = null;
  const goal = goalOf(w, b.team), l = lvl(b), straight = s.away;
  press(w, b, 'kick', { p: loaded, a: straight ?? autoAim(goal, b, w.goal.w, w.bodies[b.team === 0 ? 7 : 3]), h: s.h, q: s.q && loaded >= PLAY.perfectFrom - 0.02, err: l.aim });
}
function carrier(w, b, ball, m, l) {
  const a = ARENAS[w.arena], goal = goalOf(w, b.team), dist = flat(b, goal), scale = Math.max(0.72, a.halfL / 26), att = attackZ(b.team);
  const threat = near(w, b, 99, standing), close = threat ? flat(threat, b) : 99, fuse = ball.fuseAt ? (ball.fuseAt - w.time) / 1000 : 9;
  dodge(w, b, m, l);
  // A bomb at the feet: some lose their nerve.
  if (ball.charge === 3 && m.panic === undefined) { m.panic = w.rng.chance(l.panic * (dist > 14 ? 1 : 0.4)); m.late = w.rng.chance(l.early * (w.perTeam === 3 ? 1 : 2.4)); if (m.panic) say(w, b, PANIC_LINE, true); }
  if (ball.charge < 3) m.panic = undefined;
  if (m.panic && !m.shot) { const t = w.time / 230; setAct(w, b, ACT.panic, 0.3); return go(m, b.x + Math.cos(t) * 3, b.z + Math.sin(t) * 3, true); }
  if (!m.shot && w.time >= (m.passAt ?? 0) && w.time > b.graceUntil - 550) {
    m.passAt = w.time + l.pass * 1000 * w.rng.range(0.8, 1.2);
    const value = shotValue(w, b, ball, goal, dist, scale), mate = bestMate(w, b, m, goal), last = fuse < (m.late ? 0.25 : 1.15);
    const greed = [0.24, 0.24, 0.3, 0.24][ball.charge], want = m.habit === 'passOnly' && ball.charge < 3 ? 9 : m.habit === 'longShot' ? greed * 0.45 : greed;
    // People are the stars: with a friend in a better place no bot shoots.
    const star = mate && mate.o.seat !== null && ball.charge < 3 && mate.goal < dist - 1.5 && mate.score > 0.45;
    if (value > want && !star && (value > 0.7 || w.rng.chance(0.55 + value * 0.6))) {
      const perfect = w.rng.chance(l.perfect) && close > 3, p = perfect ? 0.83 : clamp(0.22 + dist / 26 + w.rng.range(-0.08, 0.12), 0.25, 1);
      wind(w, b, m, fuse < 1 ? Math.min(p, 0.3) : p, w.rng.range(0.04, 0.8), perfect);
      if (m.habit === 'longShot' && dist > 14 * scale) say(w, b, m.line);
    } else if (last && ball.charge === 3) {
      // Out of time: into the goal, to a friend, or into their faces.
      if (mate && mate.score > 0.4 && w.rng.chance(0.5)) return void press(w, b, 'pass', { to: mate.o.slot, a: null, lob: false });
      wind(w, b, m, 0.25, 0.3);
      if (dist > 24 * scale && threat) m.shot.away = yawOf(threat.x - b.x, threat.z - b.z);
    } else if (mate && mate.score > 0.25) {
      const urge = mate.calls ? 1 : close < 2.6 ? 0.72 : ball.charge === 2 ? 0.36 : ball.charge === 3 ? (dist > 20 * scale ? 0.6 : 0.12) : m.habit === 'passOnly' ? 0.8 : 0.24;
      if (w.rng.chance(urge)) { if (m.habit === 'passOnly') say(w, b, m.line); return void press(w, b, 'pass', { to: mate.o.slot, a: null, lob: mate.d > 13 && w.rng.chance(mate.lane ? 0.12 : 0.9) }); }
    }
    if (!m.shot && ball.charge < 3 && w.time > (m.wallAt ?? 0) && w.rng.chance(w.perTeam === 1 ? 0.75 : 0.1) && offTheWall(w, b, m, att, a)) return;
  }
  dribble(w, b, m, goal, att, a, close, m.shot ? 0.5 : 1);
}
/** Nobody to play with: pass against the side wall, run on and meet the ball. The oldest trick of the yard, and it charges the ball. */
function offTheWall(w, b, m, att, a) {
  const side = Math.sign(b.x) || 1, far = a.halfW - Math.abs(b.x), ahead = far * 0.62;
  if (far < 1.1 || far > 8.5 || Math.abs(b.z + att * ahead * 2.4) > a.halfL - 4 || !laneFree(w, b, side * a.halfW, b.z + att * ahead, 0.8)) return false;
  m.wallAt = w.time + 1700;
  press(w, b, 'pass', { to: -1, a: yawOf(side * 0.85, att * 0.53), lob: false });
  go(m, b.x, b.z + att * 6, true);
  return true;
}
/** Hop over a slide that is on its way. He decides once per slide, so it is a habit and not a reflex. */
function dodge(w, b, m, l) {
  const o = near(w, b, 5.5, (x) => !!x.slide);
  if (!o) { m.jumped = null; return; }
  if (m.jumped?.by !== o.slot) m.jumped = { by: o.slot, yes: w.rng.chance(l.hop) };
  const eta = Math.max(0, (o.slide.from - w.time) / 1000) + Math.max(0, flat(o, b) - 0.9) / PLAY.slideSpeed;
  if (m.jumped.yes && eta < 0.3) { m.jumped.yes = false; press(w, b, 'hop', {}); }
}
function bestMate(w, b, m, goal) {
  let best = null;
  const att = attackZ(b.team);
  for (const o of w.bodies) {
    if (!o || o === b || o.team !== b.team || !standing(o)) continue;
    const d = flat(o, b), ahead = (o.z - b.z) * att, calls = o.callUntil > w.time;
    if (d < 4.4 || d > 24) continue;
    const lane = laneFree(w, b, o.x + o.vx * 0.4, o.z + o.vz * 0.4), free = near(w, { slot: o.slot, team: b.team, x: o.x, z: o.z }, 5, standing), space = free ? flat(free, o) / 5 : 1;
    if (!lane && !(d > 10 && space > 0.5)) continue;
    const s = (o.keeper ? (m.sit === 'mine' && ballOf(w, b)?.charge === 3 && w.rng.chance(0.3) ? 0.45 : 0.03) : 0.32 + ahead / 26 + space * 0.35) * (o.seat !== null && !o.auto ? BOT_THINK.humanPass : 1) + (calls ? 0.6 : 0) + (lane ? 0.1 : -0.12) + w.rng() * 0.2;
    if (!best || s > best.score) best = { o, d, lane, calls, score: s, goal: flat(o, goal) };
  }
  return best;
}
/** Run where there is room: eleven directions, the best one wins. */
function dribble(w, b, m, goal, att, a, close, pace) {
  const home = Math.atan2(goal.x - b.x, goal.z - b.z), speed = Math.hypot(b.vx, b.vz), heading = speed > 2 ? Math.atan2(b.vx, b.vz) : home;
  let best = -1e9, X = 0, Z = att;
  for (let k = -5; k <= 5; k++) {
    const yaw = home + k * 0.36, dx = Math.sin(yaw), dz = Math.cos(yaw), px = b.x + dx * 4.5, pz = b.z + dz * 4.5;
    let s = Math.cos(k * 0.36) * 1.05 - (1 - Math.cos(yaw - heading)) * 0.16;
    if (Math.abs(px) > a.halfW - 1.4) s -= 0.5 + (Math.abs(px) - a.halfW + 1.4) * 0.3;
    if (Math.abs(pz) > a.halfL - 1.2) s -= 0.7;
    if (Math.abs(px) + Math.abs(pz) > a.halfW + a.halfL - a.corner - 2) s -= 0.5;
    for (const o of w.bodies) {
      if (!o || o.team === b.team || o.status !== STATUS.none) continue;
      const ox = o.x + o.vx * 0.3 - b.x, oz = o.z + o.vz * 0.3 - b.z, along = ox * dx + oz * dz, side = Math.abs(ox * dz - oz * dx);
      if (along > -0.6 && along < 6) s -= Math.max(0, 1 - side / 2.3) * (1.5 - along * 0.16);
    }
    if (s > best) { best = s; X = dx; Z = dz; }
  }
  const run = pace === 1 && (close < 5 || (close > 7 && Math.abs(goal.z - b.z) > 16)) && b.flux > 30;
  go(m, b.x + X * (pace === 1 ? 5 : 0.75), b.z + Z * (pace === 1 ? 5 : 0.75), run);
}

// ---------------------------------------------------------------------------------------------------- without the ball

/** A pass is meant for me: go and meet it. */
function receive(w, b, ball, m, l) {
  const v = Math.hypot(ball.vx, ball.vz) || 1, t = clamp(((b.x - ball.x) * ball.vx + (b.z - ball.z) * ball.vz) / (v * v), 0.12, 1.5), lead = ball.y > 1.4 ? Math.max(t, fallTime(ball, 1, w.env.gravity)) : t;
  const x = ball.x + ball.vx * lead * 0.92, z = ball.z + ball.vz * lead * 0.92, goal = goalOf(w, b.team);
  go(m, x, z, Math.hypot(x - b.x, z - b.z) > 2.5);
  // First touch goal: the ball is hot, the goal is near.
  if (ball.charge >= 1 && t < 0.3 && m.first !== ball.kick) {
    m.first = ball.kick;
    const dist = flat(b, goal), better = l.power * (ball.charge === 2 ? 0.5 : 0.2);
    if (dist < 15 * Math.max(0.72, ARENAS[w.arena].halfL / 26) && w.rng.chance(better)) press(w, b, 'kick', { p: clamp(0.3 + dist / 30, 0.3, 0.9), a: null, h: w.rng.range(0.05, 0.7), q: false, err: l.aim * 1.6 });
  }
}
/** High balls: a volley near their goal, a header away from ours. */
function airborne(w, b, ball, m, l) {
  const d = flat(b, ball);
  if (ball.y < 1.25 || d > 3.2 || w.time < b.retrapAt || ball.flight) return false;
  const goal = goalOf(w, b.team), own = goalOf(w, 1 - b.team), t = clamp(fallTime(ball, 1.6, w.env.gravity), 0, 1.6);
  go(m, ball.x + ball.vx * t, ball.z + ball.vz * t, d > 2.4);
  if (d < 1.45 && ball.y < b.y + 2.4 && m.head !== ball.kick) {
    const attack = flat(b, goal) < 13, defend = flat(b, own) < 12;
    if (!attack && !defend) return true;
    if (w.rng.chance(0.25 + l.power * 0.25)) { m.head = ball.kick; press(w, b, 'kick', { p: 0.4, a: attack ? null : yawOf(Math.sign(b.x || 1) * 0.9, attackZ(b.team)), h: attack ? w.rng.range(0.05, 0.7) : 0.9, q: false, err: l.aim * 2 }); }
  } else if (d < 1.8 && ball.y > 2.3 && ball.y < 3.4 && ball.vy < 0 && b.y < 0.01 && w.rng.chance(l.power * 0.25)) press(w, b, 'hop', {});
  return true;
}
/** Find a place where the carrier can reach me. One stays behind the ball when three play. */
function support(w, b, holder, ball, m) {
  const a = ARENAS[w.arena], att = attackZ(b.team);
  let last = w.perTeam === 3, spread = 0;
  for (const o of w.bodies) if (o && o !== b && o !== holder && o.team === b.team && !o.keeper) { if ((o.z - b.z) * att < -0.5 || (Math.abs(o.z - b.z) <= 0.5 && o.slot < b.slot)) last = false; spread++; }
  const hot = ball.fuseAt && ball.fuseAt - w.time < 1300;
  if (last && spread && !hot) { m.spotAt = 0; return go(m, holder.x * 0.35, clamp(holder.z - att * 8, -a.halfL + 7, a.halfL - 7), flat(b, holder) > 14, 0.6); }
  if (m.spotAt > w.time && m.tx !== undefined) { if (m.habit === 'points' && w.rng.chance(0.03)) { press(w, b, 'call', {}); say(w, b, m.line); } return; }
  m.spotAt = w.time + w.rng.range(420, 700);
  let best = -1e9, X = b.x, Z = b.z;
  const from = { slot: holder.slot, team: b.team, x: holder.x + holder.vx * 0.4, z: holder.z + holder.vz * 0.4 };
  for (let k = 0; k < 12; k++) {
    const side = k % 2 ? 1 : -1, x = clamp(from.x + side * w.rng.range(5, 12), -a.halfW + 2, a.halfW - 2), z = clamp(from.z + att * w.rng.range(-3, 10), -a.halfL + 4, a.halfL - 4), d = Math.hypot(x - from.x, z - from.z);
    if (d < 5) continue;
    let s = laneFree(w, from, x, z) ? 1.2 : 0;
    s += (z - from.z) * att * 0.05 - Math.hypot(x - b.x, z - b.z) * 0.05 - Math.abs(d - (ball.charge === 2 ? 8 : 10)) * 0.05;
    let room = 6;
    for (const o of w.bodies) if (o && o !== b && !o.keeper) { const g = Math.hypot(o.x - x, o.z - z); if (o.team !== b.team) room = Math.min(room, g); else if (g < BOT_THINK.spacing) s -= 0.6; }
    s += room * 0.13;
    if (s > best) { best = s; X = x; Z = z; }
  }
  // Nobody wants to stand next to a bomb.
  if (hot && Math.hypot(X - holder.x, Z - holder.z) < 6.5) { X = b.x + (b.x - holder.x); Z = b.z + (b.z - holder.z); }
  go(m, clamp(X, -a.halfW + 1.5, a.halfW - 1.5), clamp(Z, -a.halfL + 3, a.halfL - 3), Math.hypot(X - b.x, Z - b.z) > 5.5);
}
function defend(w, b, ball, holder, m, l) {
  const a = ARENAS[w.arena], own = -attackZ(b.team), t = holder ? 0.28 : clamp(fallTime(ball, 1, w.env.gravity), 0.15, 1.4);
  const bx = clamp(ball.x + ball.vx * t * 0.8, -a.halfW, a.halfW), bz = clamp(ball.z + ball.vz * t * 0.8, -a.halfL, a.halfL);
  // Step back from a bomb that is about to go off, if you see it.
  if (ball.fuseAt && holder && ball.fuseAt - w.time < 950 && flat(b, ball) < 6.5) {
    if (m.scared !== ball.fuseAt) { m.scared = ball.fuseAt; m.brave = w.rng.chance(b.bot.level === 'rookie' ? 0.6 : b.bot.level === 'pro' ? 0.3 : 0.1); }
    if (!m.brave) return go(m, b.x + (b.x - ball.x) * 2, b.z + (b.z - ball.z) * 2, true);
  }
  // Who goes for the ball? People first, bots leave it to a friend who is nearly as close.
  // A person who stands still does not want it.
  const rank = (o) => Math.hypot(o.x - bx, o.z - bz) * (o.seat !== null && !o.auto ? 1 / BOT_THINK.looseToHuman : 1) + (o.bot.tiredUntil > w.time || (o.seat !== null && w.time - o.idleAt > BOT_THINK.humanIdle * 1000) ? 9 : 0);
  let place = 0;
  const mine = rank(b);
  for (const o of w.bodies) if (o && o !== b && o.team === b.team && (!o.keeper || w.emptyNets) && o.status === STATUS.none && (rank(o) < mine || (rank(o) === mine && o.slot < b.slot))) place++;
  if (m.habit === 'chaser' && place === 1) { place = 0; if (w.rng.chance(0.004)) say(w, b, m.line); }
  if (place === 0) {
    const d = flat(b, ball);
    // Hands on the knees after a long chase.
    if (holder) { m.press = (m.press ?? 0) + 0.1; if (m.press > l.press && d > 2.5) { m.press = 0; m.tiredUntil = w.time + 1100; } } else m.press = Math.max(0, (m.press ?? 0) - 0.05);
    if (m.tiredUntil > w.time) { setAct(w, b, ACT.tired, 0.25); return go(m, b.x, b.z); }
    if (!holder) return go(m, bx, bz, d > 2.2);
    if (holder.hands) return go(m, holder.x * 0.6, holder.z - own * -7, false, 0.5);
    // Between ball and goal first, then in.
    const wait = w.time < holder.graceUntil, dive = d > 5 ? 1.1 : wait ? 0.9 : 0;
    go(m, bx, bz + own * dive, d > 3 || Math.hypot(holder.vx, holder.vz) > 7);
    if (wait) return;
    const early = m.habit === 'earlySlide', reach = l.slideFrom * (early ? 1.45 : 1);
    if (d < 1.45 && w.rng.chance(l.poke)) press(w, b, 'tackle', { a: yawOf(ball.x - b.x, ball.z - b.z) });
    else if (d < reach && d > 1.7 && b.sprinting && w.time > (m.slideAt ?? 0) && holder.y < 0.1) {
      m.slideAt = w.time + l.slideEvery * 1000 * w.rng.range(0.7, 1.3) * (early ? 0.6 : 1);
      const lead = (PLAY.slideWindup + d / PLAY.slideSpeed) * (early ? 0.4 : w.rng.range(0.6, 1.1));
      press(w, b, 'tackle', { a: yawOf(holder.x + holder.vx * lead - b.x, holder.z + holder.vz * lead - b.z) });
    }
    return;
  }
  m.press = Math.max(0, (m.press ?? 0) - 0.1);
  if (place === 1 && holder) {
    // Stand in the best lane of the carrier.
    let mark = null, danger = -1e9;
    for (const o of w.bodies) if (o && o.team !== b.team && o !== holder && !o.keeper && standing(o)) { const s = o.z * own * 0.5 - flat(o, b) * 0.4 - flat(o, holder) * 0.15; if (s > danger) { danger = s; mark = o; } }
    if (mark) return go(m, mark.x + (ball.x - mark.x) * 0.3, mark.z + (ball.z - mark.z) * 0.3 + own * 0.6, flat(mark, b) > 5, 0.4);
  }
  go(m, bx * 0.45, clamp((bz + own * a.halfL) / 2, -a.halfL + 5.5, a.halfL - 5.5), flat(b, ball) > 18, 0.5);
}

// ---------------------------------------------------------------------------------------------------- goal party

/** Three seconds of freedom: scorers dance, friends come running, losers sulk or take revenge on the dancer. */
function party(w, b, i, m, dt) {
  const g = w.lastGoal, hero = g && w.bodies[g.by], won = g && b.team === g.team, t = (w.time - w.phaseAt) / 1000, a = ARENAS[w.arena];
  rest(i);
  if (!g || b.keeper) { if (g && t > 0.5 && b.act === ACT.none) setAct(w, b, won ? ACT.cheer : ACT.sad, 2.2); return i; }
  if (m.partyAt !== w.phaseAt) { m.partyAt = w.phaseAt; m.revenge = !won && hero && hero.team !== b.team && w.rng.chance(0.3); m.turn = w.rng.range(-1, 1); }
  if (t < 0.6) return i;
  const run = (x, z, stop, sprint) => { const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz) || 1; if (d < stop) return true; i.x = (dx / d) * 0.85; i.z = (dz / d) * 0.85; i.sprint = sprint; return false; };
  if (won) {
    if (hero === b || !hero || hero.team !== b.team) { if (run(Math.sign(b.x || m.turn) * (a.halfW - 4), attackZ(b.team) * (a.halfL - 7), 1.2, false) && b.act !== ACT.dance) setAct(w, b, ACT.dance, 3); }
    else if (run(hero.x + m.turn * 1.5, hero.z + 1.4, 1.5, t < 1.6) && b.act !== ACT.dance) setAct(w, b, m.turn > 0 ? ACT.dance : ACT.cheer, 2.6);
  } else if (m.revenge && t < 3.4 && hero.status === STATUS.none) {
    if (flat(b, hero) < 3.4 && b.sprinting) { m.revenge = false; press(w, b, 'tackle', { a: yawOf(hero.x - b.x, hero.z - b.z) }); } else run(hero.x, hero.z, 0.3, true);
  } else if (b.act === ACT.none && t > 1 && t < 3) setAct(w, b, ACT.sad, 2);
  else if (t > 3) run(b.x * 0.5, -attackZ(b.team) * 8, 1, false);
  return i;
}

// ---------------------------------------------------------------------------------------------------- Warden

function keeper(w, b, i, m) {
  const l = lvl(b).keeper, a = ARENAS[w.arena], own = b.team === 0 ? 1 : -1, line = own * (a.halfL - WARDEN.line), pace = l.speed / WARDEN.speed;
  let ball = null;
  for (const o of w.balls) if (!o.fake && (!ball || o.z * own > ball.z * own)) ball = o;
  b.diveLength = l.length / WARDEN.diveLength;
  rest(i);
  if (!ball) return i;
  const to = (x, z, k = pace) => { i.x = clamp((x - b.x) / 0.55, -1, 1) * k; i.z = clamp((z - b.z) / 0.55, -1, 1) * k; return i; };
  if (ball.owner === b.slot) {
    // Look up, then throw to a free friend. People first.
    if (!m.throwAt) m.throwAt = w.time + w.rng.range(700, 1500);
    if (w.time < m.throwAt) return i;
    m.throwAt = 0;
    const p = botPower(w, b, lvl(b));
    if (p) { press(w, b, p.kind, { a: p.a, d: p.d }); }
    let best = null, score = -1;
    for (const o of w.bodies) if (o && o.team === b.team && o !== b && standing(o)) { const d = flat(o, b), s = (laneFree(w, b, o.x, o.z) ? 1 : 0.2) + (o.seat !== null ? 0.5 : 0) + (o.callUntil > w.time ? 0.8 : 0) - Math.abs(d - 12) * 0.04 + w.rng() * 0.3; if (d > 4 && s > score) { score = s; best = o; } }
    if (best && score > 0.45) press(w, b, 'pass', { to: best.slot, a: null, lob: false });
    else press(w, b, 'kick', { p: w.rng.range(0.4, 0.8), a: null, h: 0.8, q: false });
    return i;
  }
  const speed = Math.hypot(ball.vx, ball.vz), coming = ball.owner < 0 && ball.vz * own > 4;
  if (coming && speed > 7) {
    // One look per kick: he sees it late, guesses wrong by his level and by the charge, corrects himself once.
    if (m.kick !== ball.kick) { m.kick = ball.kick; m.guess = w.rng.gauss(0, 1) * (l.guess + KEEPER_FOOLED[ball.shot?.charge ?? 0]); m.seen = w.time + l.react * 1000 * w.rng.range(0.85, 1.2); m.lazy = w.rng.chance(l.late) ? 140 : 0; m.look = 0; }
    if (w.time >= m.seen) {
      if (w.time >= m.look) { const c = FLIGHTS[ball.flight] === 'void' && w.rng.chance(0.4) ? null : crossing(ball, b.z, envOf(w)); m.plan = c && { at: w.time + c.t * 1000, x: c.x + m.guess, y: c.y }; m.look = w.time + 170; m.guess *= 0.75; }
      const c = m.plan, t = c ? (c.at - w.time) / 1000 : 9;
      if (c && t > -0.05 && Math.abs(c.x - w.goal.x) < w.goal.w / 2 + 0.9 && c.y < w.goal.h + 0.7) {
        const dx = c.x - b.x, need = Math.abs(dx), sprint = l.length / WARDEN.diveTime, late = Math.max(0.1, (need - 1.35) / sprint + 0.09);
        if (need > 0.8 && t < Math.max(0.16, late) && w.time > m.seen + m.lazy) press(w, b, 'tackle', { a: yawOf(Math.sign(dx), 0) });
        else if (need < 1 && c.y > 1.95 && t < 0.3 && t > 0.05) press(w, b, 'hop', {});
        i.x = clamp(dx / 0.45, -1, 1) * pace; i.z = clamp((line - b.z) / 1.2, -1, 1) * 0.6;
        return i;
      }
    }
  }
  // A loose ball in the box is his, when he is there first.
  const inBox = Math.abs(ball.x) < a.zone[0] / 2 - 0.6 && ball.z * own > a.halfL - a.zone[1] + 0.8;
  if (ball.owner < 0 && inBox && ball.y < 2 && speed < 9 && !(ball.pass && ball.last >= 0 && teamOf(ball.last) === b.team && ball.pass.to >= 0 && ball.pass.to !== b.slot)) {
    const mine = flat(b, ball); let first = true;
    for (const o of w.bodies) if (o && o.team !== b.team && standing(o) && flat(o, ball) < mine * 0.8) first = false;
    if (first) return to(ball.x + ball.vx * 0.2, ball.z + ball.vz * 0.2, 1);
  }
  // On the line between ball and goal centre. A lone attacker makes him come out and close the angle.
  const gz = own * a.halfL, dx = ball.x - w.goal.x, dz = Math.abs(gz - ball.z) || 1, d = Math.hypot(dx, dz), carried = w.bodies[ball.owner], alone = carried && carried.team !== b.team && d < 14;
  const depth = clamp(alone ? 1.5 + (14 - d) * 0.32 : 1.2 + d * 0.03, 1.2, Math.min(4, a.zone[1] - 1.5)), k = Math.min(0.9, depth / d);
  to(clamp(w.goal.x + dx * k, w.goal.x - w.goal.w / 2 + 0.3, w.goal.x + w.goal.w / 2 - 0.3), gz - own * Math.max(0.9, dz * k), pace * 0.95);
  if (b.act === ACT.none && Math.hypot(b.vx, b.vz) < 1.6) b.yaw = yawOf(ball.x - b.x, ball.z - b.z);
  return i;
}

// ---------------------------------------------------------------------------------------------------- talk

const shout = { goal: (d) => (d.own ? 'own' : d.value > 1 ? 'flux' : 'goal') };
/** What bots say about the events of this step. Called once per step, before the events leave the world. */
export function chatter(w, from) {
  for (let k = from; k < w.events.length; k++) {
    const [name, d] = w.events[k], b = w.bodies[d.s], line = (o, key, p) => { if (o && o.seat === null && w.rng.chance(p)) say(w, o, w.rng.pick(LINES[key])); };
    if (name === 'goal' && d.value) { line(b, shout.goal(d), 0.8); if (!d.own) line(w.bodies[d.team === 0 ? 7 : 3], 'beaten', 0.3); }
    else if (name === 'ankle') { const o = w.bodies[d.by]; if (o?.bot.habit === 'earlySlide') say(w, o, o.bot.line); else line(o, 'ankle', 0.5); }
    else if (name === 'overload') { line(b, 'blown', 0.9); }
    else if (name === 'steal') line(b, 'steal', 0.14);
    else if (name === 'save') line(b, 'save', 0.3);
    else if (name === 'help') line(b, 'helped', 0.4);
    else if (name === 'post') line(w.bodies[mainBall(w)?.last], 'post', 0.6);
    else if (name === 'status' && d.st === STATUS.frozen) line(b, 'frozen', 0.4);
    else if (name === 'boost') line(b, 'boost', 0.12);
  }
}
export { BALL, passTarget };
