// The world: one plain object, no DOM, no three.js, no clocks, no Math.random. Owner: core.
import { createRng } from '../../../../shared/rng.js';
import { ARENAS } from '../data/arenas.js';
import { BALL, FLUX } from '../data/tuning.js';
import { newStats } from '../data/awards.js';
import { ACT, SLOTS, STATUS, attackZ, dirOf, isKeeper, teamOf, yawOf } from '../protocol.js';

/**
 * @typedef {ReturnType<typeof createWorld>} World
 * @typedef {ReturnType<typeof newBody>} Body
 * @typedef {ReturnType<typeof newBall>} Ball
 * All times named ...At or ...Until are simulation milliseconds (w.time), all durations are seconds.
 */

export function createWorld({ seed = 1, time = 0, mode = 'league', arena = 'colosseum', perTeam = 3, half = 90, level = 'pro', boosts = true, phase = 'warmup' } = {}) {
  const w = {
    time, tick: 0, seed, rng: createRng(seed), // host only randomness. Anything guests must repeat travels in an event
    mode, arena, perTeam, halfTime: half, level, useBoosts: boosts,
    phase, phaseAt: time, phaseUntil: 0, clock: half, half: 1, score: [0, 0], golden: false, goldenAt: 0, surge: false, emptyNets: false,
    kickoff: 2, // team that owns the next kick-off, 2 = jump ball
    goal: { w: ARENAS[arena].goalW, h: ARENAS[arena].goalH, x: 0 },
    env: { gravity: 1, ice: false, wind: [0, 0], ballScale: 1 }, card: null,
    /** @type {(Body|null)[]} */ bodies: Array(SLOTS).fill(null),
    /** @type {Ball[]} */ balls: [],
    /** @type {{id:number,type:number,team:number,x:number,z:number,yaw:number,r:number,d:number,at:number,until:number,by:number}[]} */ zones: [],
    nextId: 1, kicks: 0, events: [], skip: {}, draft: null, best: null, lastGoal: null,
    /** Where everybody stood during the last quarter second, newest last: tackles count against what the attacker saw. */ trail: [],
  };
  return w;
}
export const arenaOf = (w) => ARENAS[w.arena];

export function newBody(slot, hero, { seat = null, name = '', bot = null } = {}) {
  return {
    slot, team: teamOf(slot), keeper: isKeeper(slot), hero, seat, name, bot, // bot: { level, habit, line, ...memory } also while a person plays, for the autopilot
    x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, act: ACT.none, actAt: 0, actUntil: 0,
    status: STATUS.none, statusAt: 0, statusUntil: 0, immuneUntil: 0, mashed: 0,
    /** @type {{x:number,z:number,speed:number,until:number,kind:string}|null} */ dash: null, // moves the body in a straight line, ignores the stick
    flux: FLUX.max, fluxAt: 0, ult: 0, skillAt: 0, hopAt: 0, tackleAt: 0, graceUntil: 0, retrapAt: 0, shoulder: 0, clashAt: 0, callUntil: 0,
    loadAt: 0, buffer: null, aftertouch: null, // buffer: a kick or pass pressed before the ball arrived
    intent: { x: 0, z: 0, sprint: false, load: false, aim: 0 }, idleAt: 0, auto: false,
    boosts: [], /** @type {{id:string,until:number,mods:Record<string,number>}[]} */ buffs: [], mods: null, dyn: { spd: 1, grip: 1, hop: 1 },
    slide: null, holdUntil: 0, diveLength: 1, wardenTurns: 0,
    hands: false, // a Warden holds the ball in his hands: nobody can tackle him. With false he carries it like everybody else
    /** @type {string|null} */ wantHero: null, /** @type {string|null} */ pick: null, // pick: the hero a person goes back to after a turn as Warden
    stats: newStats(),
  };
}
export function newBall(w, x = 0, y = BALL.radius, z = 0, fake = false) {
  return {
    id: 0, x, y, z, vx: 0, vy: 0, vz: 0, spin: 0, r: BALL.radius * w.env.ballScale, owner: -1, last: -1, fake, team: -1, // team: only this team sees that a fake is fake
    charge: 0, /** @type {string[]} */ els: [], /** @type {number[]} who gave the charges, oldest first */ chain: [], fuseAt: 0, looseAt: 0, kick: 0, still: 0,
    /** @type {{from:number,to:number,x:number,z:number,lob:boolean,at:number}|null} */ pass: null,
    /** @type {{by:number,charge:number,at:number,x:number,z:number,flight:string|null,impact:string|null,kmh:number}|null} */ shot: null,
    flight: 0, flightAt: 0, seedX: 0, wallAt: -1e9, wallBy: -1, crowdAt: 0, until: 0,
  };
}
export function addBall(w, ball) {
  const used = new Set(w.balls.map((b) => b.id));
  ball.id = 0;
  while (used.has(ball.id)) ball.id++;
  w.balls.push(ball);
  return ball;
}

export const emit = (w, name, data) => void w.events.push([name, data]);
/** A bot opens its mouth: at most one bubble per bot in 6 s and one on the pitch in 2.4 s. */
export function say(w, b, text, force = false) {
  if (!text || b.seat !== null || (!force && (w.time < (b.bot.saidAt ?? -1e9) + 6000 || w.time < (w.saidAt ?? -1e9) + 2400))) return;
  b.bot.saidAt = w.saidAt = w.time;
  emit(w, 'say', { s: b.slot, text });
}
export const bodies = (w) => w.bodies.filter(Boolean);
export const mates = (w, b) => w.bodies.filter((o) => o && o !== b && o.team === b.team);
export const rivals = (w, b) => w.bodies.filter((o) => o && o.team !== b.team);
export const mainBall = (w) => w.balls.find((o) => !o.fake) ?? null;
export const ballOf = (w, b) => w.balls.find((o) => o.owner === b.slot && !o.fake) ?? null;
export const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Centre of the goal a team shoots at. */
export const goalOf = (w, team) => ({ x: w.goal.x, z: attackZ(team) * ARENAS[w.arena].halfL });
export const forward = (b) => dirOf(b.yaw);
export const face = (b, x, z) => { if (x || z) b.yaw = yawOf(x, z); };

export function setAct(w, b, act, seconds) {
  b.act = act;
  b.actAt = w.time;
  b.actUntil = w.time + seconds * 1000;
}
/** Can this body start something right now? */
export const free = (w, b) => b.status === STATUS.none && !(b.dash && b.dash.kind === 'slide') && b.act !== ACT.getup;
export const lost = (b) => b.status === STATUS.knocked || b.status === STATUS.frozen || b.status === STATUS.zapped || b.status === STATUS.lifted || b.status === STATUS.pancake;
