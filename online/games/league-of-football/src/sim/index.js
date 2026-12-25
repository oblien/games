// One fixed step of the world, 60 per second. Solo, host, tests and tools run exactly this. Owner: core.
import { FLOW, ULT } from '../data/tuning.js';
import { FLAG, LIVE, NEUTRAL, NOBODY, PHASE, STATUS, elementId } from '../protocol.js';
import { ARENA_IDS } from '../data/arenas.js';
import { POINTS } from '../data/awards.js';
import { CARDS } from '../data/cards.js';
import { applyStatus, separate, stepBody } from './body.js';
import { carryPoint, envOf } from './ball.js';
import { ballOf, clamp, emit, mainBall } from './state.js';
import { gainUlt, press, remember, stepBalls } from './play.js';
import { holdZone, leanOf } from './warden.js';
import { chatter, think } from './bots.js';
import { stepPowers } from './powers/index.js';
import { onGoal, stepMatch } from './match.js';

export { createWorld, newBody, newBall, addBall, mainBall, bodies, ballOf } from './state.js';
export { fillTeams, takeBody, dropBody, startMatch, resumeMatch, pickCard, results, setPhase, lineUp, swapBodies, rotateWardens } from './match.js';
export { applyStatus, press };

const lean = { x: 0, z: 0, sprint: false, load: false, aim: 0 };
/**
 * @param {import('./state.js').World} w
 * @param {number} dt seconds, always 1 / 60
 * @param {(slot:number)=>import('../protocol.js').Intent|null} [intentOf] stick of the person in a slot, null = nobody: the bot plays
 * @returns {'end'|null} 'end' once, when results(w) should be shown
 */
export function step(w, dt, intentOf = () => null) {
  const heard = w.events.length;
  w.time += dt * 1000;
  w.tick++;
  const done = stepMatch(w, dt), live = LIVE.has(w.phase), stand = !live || w.phase === 'kickoff', match = w.phase === 'play' || w.phase === 'golden';
  for (const b of w.bodies) {
    if (!b) continue;
    let i = b.seat === null ? null : intentOf(b.slot);
    // Twelve quiet seconds of play and the bot takes over until the stick moves. Breaks do not count.
    if (!match) b.idleAt = Math.max(b.idleAt, w.time - 1000);
    if (i && live) {
      if (Math.abs(i.x) + Math.abs(i.z) > 0.1 || i.load) { b.idleAt = w.time; b.auto = false; } else if (match && w.time - b.idleAt > FLOW.idle * 1000) b.auto = true;
    }
    if (!i || b.auto) i = live && w.phase !== 'kickoff' ? think(w, b, dt) : NEUTRAL;
    else if (b.keeper && live && !w.emptyNets && Math.abs(i.x) + Math.abs(i.z) < 0.12) { const s = leanOf(b, mainBall(w), w.goal, envOf(w)); if (s) { lean.x = s; lean.aim = i.aim; lean.load = i.load; i = lean; } }
    b.intent = i;
    if (i.load && !b.loadAt) b.loadAt = w.time;
    else if (!i.load) b.loadAt = 0;
    if (match) gainUlt(w, b, ULT.passive * dt);
    if (b.status === STATUS.lifted) b.liftAt = w.time;
    stepBody(w, b, dt, stand);
    if (b.keeper) { holdZone(w, b); if (b.hands && w.time > b.holdUntil && ballOf(w, b)) press(w, b, 'kick', { p: 0.5, a: null, h: 0.8, q: false }); }
    // Friends run through you and you are back on your feet.
    if (b.status === STATUS.knocked || b.status === STATUS.pancake) for (const o of w.bodies) if (o && o !== b && o.team === b.team && o.status === STATUS.none && w.time - b.statusAt > 300 && b.statusUntil > w.time && Math.hypot(o.x - b.x, o.z - b.z) < 0.95) { b.statusUntil = w.time; o.stats.helped++; o.stats.points += POINTS.help; emit(w, 'help', { s: b.slot, by: o.slot }); break; }
  }
  separate(w);
  remember(w);
  stepPowers(w, dt);
  if (LIVE.has(w.phase) && w.phase !== 'kickoff') stepBalls(w, dt, (ball, team) => onGoal(w, ball, team));
  else if (w.phase === 'kickoff') for (const o of w.balls) {
    const b = w.bodies[o.owner];
    if (b) { carryPoint(b, b.mods.size, false, o); o.vx = o.vy = o.vz = 0; continue; }
    if (w.held) { Object.assign(o, w.held, { vx: 0, vy: 0, vz: 0 }); continue; } // after a host change the ball hangs where it was
    // The crystal lowers the ball during the count and lets go at the whistle: a jump ball, equally far for both.
    const k = clamp(1 - ((w.phaseUntil - w.time) / 1000 - 0.5) / (FLOW.kickoff - 0.9), 0, 1);
    o.y = FLOW.crystal + (FLOW.crystalLow - FLOW.crystal) * k * k * (3 - 2 * k); o.vx = o.vy = o.vz = 0;
  }
  if (w.events.length > heard) chatter(w, heard);
  return done;
}

/** The world as protocol.js wants it on the wire. */
export function snapshotOf(w) {
  const pt = (w.time - w.phaseAt) / 1000, pl = w.phaseUntil ? Math.max(0, (w.phaseUntil - w.time) / 1000) : 0;
  return {
    h: { phase: PHASE[w.phase], arena: ARENA_IDS.indexOf(w.arena), clock: w.clock, pt, pl, goalW: w.goal.w, goalH: w.goal.h, goalX: w.goal.x, surge: w.surge, card: w.card ? CARDS.findIndex((c) => c.id === w.card.id) + 1 : 0, cardLeft: w.card ? (w.card.until - w.time) / 1000 : 0, gravity: w.env.gravity, ice: w.env.ice, windX: w.env.wind[0], windZ: w.env.wind[1], kick: w.kickoff },
    b: w.bodies.map((b) => b && {
      x: b.x, y: b.y, z: b.z, yaw: b.yaw, vx: b.vx, vy: b.vy, vz: b.vz, act: b.act, at: (w.time - b.actAt) / 1000, status: b.status, left: Math.max(0, (b.statusUntil - w.time) / 1000),
      flags: (b.sprinting ? FLAG.sprint : 0) | (b.loadAt ? FLAG.charging : 0) | (b.dyn.grip < 0.5 ? FLAG.slippery : 0) | (w.time < b.immuneUntil ? FLAG.immune : 0) | (b.auto ? FLAG.auto : 0) | (b.buffs.length ? FLAG.overdrive : 0) | (b.hands && ballOf(w, b) ? FLAG.holding : 0) | (b.callUntil > w.time ? FLAG.calling : 0) | (b.phased ? FLAG.phased : 0),
      flux: b.flux, ult: b.ult, cd: Math.max(0, (b.skillAt - w.time) / 1000), size: b.mods?.size ?? 1, spd: b.dyn.spd, grip: b.dyn.grip, hop: b.dyn.hop,
    }),
    o: w.balls.map((o) => ({ id: o.id, x: o.x, y: o.y, z: o.z, vx: o.vx, vy: o.vy, vz: o.vz, spin: o.spin, owner: o.owner < 0 ? NOBODY : o.owner, last: o.last < 0 ? NOBODY : o.last, charge: o.owner < 0 && o.shot ? o.shot.charge : o.charge, fuse: o.fuseAt ? Math.max(0.05, (o.fuseAt - w.time) / 1000) : 0, el: elementId(o.els.at(-1) ?? o.shot?.els.at(-1)), fake: o.fake, flight: o.flight, ft: o.ft ?? 0, r: o.r, kick: o.kick })),
    z: w.zones.map((z) => ({ id: z.id, type: z.type, team: z.team, x: z.x, z: z.z, yaw: z.yaw, r: z.r, d: z.d, age: (w.time - z.at) / 1000, left: Math.max(0, (z.until - w.time) / 1000) })),
  };
}
