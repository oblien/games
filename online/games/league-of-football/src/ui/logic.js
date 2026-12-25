// What the controls and the coach mean, without a DOM. Tested in test/ui-logic.test.mjs. Owner: interface.
import { PLAY } from '../data/tuning.js';
import { STATUSES, attackZ } from '../protocol.js';
import { ARENAS } from '../data/arenas.js';

/** Hold PASS this long and it becomes a lob. Milliseconds. */
export const LOB_HOLD = 220;
/** A stolen ball lets go of a loaded shot only after this time, the host forgives late shots as well. */
const LOST_AFTER = 150;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// ---------------------------------------------------------------------------------------------------- the big button

/** How long a shot loads and where the gold zone sits. mods: staticMods of the body (QUICK DRAW changes both). */
export function shotWindow(mods) {
  const [from, to] = PLAY.perfect, mid = (from + to) / 2, half = ((to - from) / 2) * (mods?.perfect ?? 1);
  return { time: PLAY.loadTime * (mods?.shotLoad ?? 1), from: mid - half, to: Math.min(0.97, mid + half) };
}
export const shotPower = (seconds, win) => clamp(seconds / win.time, 0, 1);
export const isPerfect = (p, win) => p >= win.from && p <= win.to;

/** A free ball in the air that a volley reaches. pad: metres of warning before it is really there. */
export function volleyBall(f, me, reach = PLAY.volleyReach, pad = 0) {
  return f.balls.find((o) => o.owner < 0 && !o.fake && o.y > me.y + 0.45 && o.y < me.y + 2.5 + pad && Math.hypot(o.x - me.x, o.z - me.z) < reach + pad) ?? null;
}
/** What the big button does right now: 'shoot' 'volley' 'tackle' 'punt' 'dive' or null without a body. */
export function bigMeaning(f, me, mods) {
  if (!me) return null;
  if (me.keeper) return f.situation === 'mine' ? 'punt' : 'dive';
  if (f.situation === 'mine') return 'shoot';
  if (f.situation === 'theirs') return 'tackle';
  return volleyBall(f, me, PLAY.volleyReach * (mods?.volley ?? 1), 0.7) ? 'volley' : 'shoot';
}
/** What PASS does: 'pass' 'throw' or 'call'. A ball that arrives is passed on first time. */
export function passMeaning(f, me) {
  if (!me) return null;
  if (f.situation === 'mine') return me.keeper ? 'throw' : 'pass';
  if (me.keeper || f.situation === 'theirs' || f.situation === 'ours') return 'call';
  const o = f.ball;
  return f.situation === 'incoming' || (o && Math.hypot(o.x - me.x, o.z - me.z) < 4) ? 'pass' : 'call';
}
export const statusOf = (me) => STATUSES[me?.status ?? 0] ?? 'none';

/**
 * The buttons as a small machine: feed it once per frame, it calls press(name, data) at the right moment.
 * k: { shoot, pass, hop, skill, ult } each { pressed, released, cancelled }
 * c: { live, status, big, pass, win, shot: { a, h }, dir, target, yaw, cast(kind) -> { a, d } | null }
 *    dir: where a tackle or dive goes, null = straight on. yaw: aim of a pass or null. cast returns null when the power is not ready
 * @returns {{ step(t:number, c:any, k:any): { load:boolean, power:number, lob:number }, reset(): void }}
 */
export function createThumbs(press, { denied = () => {} } = {}) {
  let start = null, lostAt = null, passAt = null;
  const out = { load: false, power: 0, lob: 0 };
  const reset = () => { start = lostAt = passAt = null; };
  return {
    reset,
    step(t, c, k) {
      out.load = false; out.power = 0; out.lob = 0;
      if (!c.live) { reset(); return out; }
      const any = k.shoot.pressed || k.pass.pressed || k.hop.pressed || k.skill.pressed || k.ult.pressed;
      if (c.status === 'frozen') { reset(); if (any) press('mash', {}); return out; }
      if (c.status === 'knocked' || c.status === 'zapped' || c.status === 'pancake') {
        reset();
        // On the grass one desperate kick at a near ball is allowed, the host decides.
        if (c.status === 'knocked' && k.shoot.pressed) press('kick', { p: 0.4, a: c.shot.a, h: null, q: false });
        else if (any) denied(c.status);
        return out;
      }
      if (k.shoot.pressed) {
        if (c.big === 'tackle' || c.big === 'dive') press('tackle', { a: c.dir });
        else { start = t; lostAt = null; }
      }
      if (start !== null) {
        // Rivals took it while the shot was loading: let go, so that lifting the thumb does nothing silly.
        if (c.big === 'tackle' || c.big === 'dive') { lostAt ??= t; if (t - lostAt > LOST_AFTER && !k.shoot.released) start = null; } else lostAt = null;
      }
      if (start !== null) {
        const p = shotPower((t - start) / 1000, c.win);
        if (k.shoot.released) { start = null; if (!k.shoot.cancelled) press('kick', { p, a: c.shot.a, h: c.shot.h, q: isPerfect(p, c.win) }); }
        else { out.power = p; out.load = c.big === 'shoot' || c.big === 'punt'; }
      }
      if (k.pass.pressed) { if (c.pass === 'call') { press('call', {}); passAt = null; } else passAt = t; }
      if (passAt !== null) {
        const lob = t - passAt >= LOB_HOLD;
        if (lob || k.pass.released) { passAt = null; if (!k.pass.cancelled) press('pass', { to: c.target, a: c.yaw, lob }); }
        else out.lob = (t - passAt) / LOB_HOLD;
      }
      if (k.hop.pressed) press('hop', {});
      for (const kind of ['skill', 'ult']) if (k[kind].pressed) { const d = c.cast(kind); if (d) press(kind, d); else denied(kind); }
      return out;
    },
  };
}

// ---------------------------------------------------------------------------------------------------- aiming

/** Middle of the goal my team attacks. */
export const goalSpot = (f) => ({ x: f.goalX, z: attackZ(f.team) * ARENAS[f.arena].halfL });
/**
 * The stick picks the corner: running straight at the goal lets the simulation choose the open one, leaning left or right takes that side.
 * dir: stick in world axes { x, z } or null. @returns {number|null} yaw or null for auto
 */
export function stickShot(f, me, dir) {
  if (!dir || Math.hypot(dir.x, dir.z) < 0.35) return null;
  const goal = goalSpot(f), off = turn(Math.atan2(dir.x, dir.z) - Math.atan2(goal.x - me.x, goal.z - me.z));
  if (Math.abs(off) < 0.14 || Math.abs(off) > 1.75) return null;
  // Positive off turns towards +x when the goal is at +z and towards -x when it is at -z.
  const side = clamp(off / 0.6, -1, 1) * Math.sign(goal.z);
  return Math.atan2(goal.x + side * (f.goalW / 2 - 0.6) - me.x, goal.z - me.z);
}
/** Dragging on the button, screen axes (x right, y down): corner and height. */
export function dragShot(f, me, x, y) {
  const goal = goalSpot(f), right = f.team === 0 ? 1 : -1;
  return { a: Math.atan2(goal.x + right * clamp(x * 1.15, -1, 1) * (f.goalW / 2 - 0.45) - me.x, goal.z - me.z), h: clamp(-y, 0, 1) };
}
/** A tackle without exact aim goes to the carrier when he is near and roughly in front. stick: yaw or null. */
export function tackleAim(f, me, stick) {
  const o = f.ball;
  if (!o) return stick;
  const x = o.x + o.vx * 0.12 - me.x, z = o.z + o.vz * 0.12 - me.z, to = Math.atan2(x, z);
  return Math.hypot(x, z) < 3.4 && (stick === null || Math.abs(turn(to - stick)) < 1.2) ? to : stick;
}
/** Distance along a direction whose place on the screen is nearest to the pointer. project(x, y, z) -> { x, y } */
export function pointDistance(me, yaw, range, px, py, project) {
  let best = 0, near = Infinity;
  for (let i = 0; i <= 12; i++) {
    const d = (range * i) / 12, p = project(me.x + Math.sin(yaw) * d, 0, me.z + Math.cos(yaw) * d), gap = Math.hypot(p.x - px, p.y - py);
    if (gap < near) { near = gap; best = d; }
  }
  return best;
}
/**
 * Where a skill or ultimate goes when nobody aims: towards the stick, otherwise to the place where it helps.
 * power: hero.skill or hero.ult. stick: yaw or null. @returns {{ a:number, d:number }}
 */
export function smartAim(power, f, me, stick) {
  const o = f.ball, range = power.range ?? 0, theirs = f.situation === 'theirs';
  const at = (x, z) => ({ a: Math.atan2(x - me.x, z - me.z), d: range ? clamp(Math.hypot(x - me.x, z - me.z) / range, 0.15, 1) : 1 });
  // Big area effects (Singularity) look for the ball, or for the crowd around it.
  if (power.aim === 'point' && range >= 8 && o && !(f.situation === 'mine')) return at(o.x, o.z);
  // Robbing powers go straight to a carrier in reach.
  if (theirs && o && power.aim !== 'none' && Math.hypot(o.x - me.x, o.z - me.z) < (range || power.distance || 6) + 1.2) return at(o.x, o.z);
  if (stick !== null) return { a: stick, d: 1 };
  if (f.situation === 'mine' || !o) { const g = goalSpot(f); return power.aim === 'point' && range >= 8 ? { a: Math.atan2(g.x - me.x, g.z - me.z), d: 0.8 } : { a: me.yaw, d: 1 }; }
  return theirs ? at(o.x, o.z) : { a: me.yaw, d: 1 };
}

// ---------------------------------------------------------------------------------------------------- one line of advice

/** Key of TEXT.coach for this moment, or null. */
export function coachKey(f, me) {
  if (!me || f.replay) return null;
  if (f.phase === 'kickoff') return f.info?.golden ? 'goldenGoal' : 'kickoff';
  if (f.phase !== 'play' && f.phase !== 'golden' && f.phase !== 'warmup') return null;
  const o = f.ball;
  if (!o) return null;
  const far = Math.hypot(o.x - me.x, o.z - me.z), bomb = o.charge >= 3, goal = goalSpot(f);
  if (me.keeper) {
    if (f.situation === 'mine') return 'throw';
    const coming = o.owner < 0 && -Math.sign(goal.z) * o.vz > 9 && Math.abs(o.z + goal.z) < 16;
    return coming ? 'dive' : 'guard';
  }
  if (f.situation === 'mine') return bomb ? 'bomb' : Math.hypot(goal.x - me.x, goal.z - me.z) < 13 ? 'near' : o.charge === 2 ? 'hot' : 'mine';
  if (bomb) {
    const danger = far < 6.5 && o.fuse > 0 && o.fuse < 1.7;
    if (f.situation === 'theirs') return danger ? 'run' : 'theirBomb';
    if (f.situation === 'ours') return far < 6.5 ? 'ourBomb' : 'ours';
    return danger ? 'run' : 'looseBomb';
  }
  return f.situation === 'incoming' ? 'loose' : f.situation;
}

// ---------------------------------------------------------------------------------------------------- first minutes

/**
 * Small prompts in the order in which people need them. Each has to be done, then it never returns.
 * facts: { moved, sprinted, balls, shots, held, passes, tackles, hops, skills, ults, bent } counters of this session,
 *        { mine, theirs, charge, slideNear, skillReady, ultReady, bending, mate } the moment
 */
export const PROMPTS = [
  { id: 'run', when: () => true, done: (x) => x.moved >= 3 },
  { id: 'hop', when: (x) => x.slideNear, done: (x) => x.hops >= 3, short: true },
  { id: 'shoot', when: (x) => x.mine && x.charge < 3, done: (x) => x.shots >= 1 },
  { id: 'pass', when: (x) => x.mine && x.mate, done: (x) => x.passes >= 1, after: 'shoot' },
  { id: 'more', when: (x) => x.mine && x.charge === 2, done: (x) => x.passes >= 3, after: 'pass' },
  { id: 'power', when: (x) => x.mine, done: (x) => x.held >= 1, after: 'shoot' },
  { id: 'tackle', when: (x) => x.theirs && x.near, done: (x) => x.tackles >= 1, after: 'run' },
  { id: 'skill', when: (x) => x.skillReady, done: (x) => x.skills >= 1, after: 'pass' },
  { id: 'sprint', when: (x) => !x.mine, done: (x) => x.sprinted >= 1, after: 'tackle' },
  { id: 'bend', when: (x) => x.bending, done: (x) => x.bent >= 1, after: 'power', short: true },
  { id: 'ult', when: (x) => x.ultReady, done: (x) => x.ults >= 1 },
];
/**
 * @param {Record<string, boolean>} seen prompts of earlier sessions, changed here
 * @returns {{ step(dt:number, facts:any): string|null, changed: boolean }}
 */
export function createPrompts(seen = {}) {
  let now = null, shown = 0, rest = 0;
  const api = {
    changed: false,
    step(dt, x) {
      for (const p of PROMPTS) if (!seen[p.id] && p.done(x)) { seen[p.id] = true; api.changed = true; if (now === p.id) { now = null; rest = 0.6; } }
      rest = Math.max(0, rest - dt);
      const cur = now && PROMPTS.find((p) => p.id === now);
      shown += dt;
      // The moment has passed: give it 0.8 s, then make room. Nothing stays longer than 9 s.
      if (cur && ((!cur.when(x) && shown > 0.8) || shown > 9)) { now = null; rest = shown > 9 ? 6 : 0.4; }
      const urgent = PROMPTS.find((p) => p.short && !seen[p.id] && p.when(x) && (!p.after || seen[p.after]));
      if (urgent && now !== urgent.id) { now = urgent.id; shown = 0; } else if (!now && !rest) {
        const next = PROMPTS.find((p) => !seen[p.id] && p.when(x) && (!p.after || seen[p.after]));
        if (next) { now = next.id; shown = 0; }
      }
      return now;
    },
  };
  return api;
}

// ---------------------------------------------------------------------------------------------------- people

/** Which team needs a late guest and what is free there. */
export function lateOffer(roster) {
  const people = [0, 0], bots = [[], []];
  for (const r of roster) { if (r.seat >= 0) people[r.team]++; else bots[r.team].push(r); }
  const order = people[0] <= people[1] ? [0, 1] : [1, 0];
  for (const team of order) { const hero = bots[team].find((r) => !r.keeper) ?? bots[team][0]; if (hero) return { team, slot: hero.slot, keeper: hero.keeper, hero: hero.hero }; }
  return null;
}
/** 'Mia', 'Mia and Leo', 'Mia, Leo and Omar' */
export const names = (list) => (list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list.at(-1));
