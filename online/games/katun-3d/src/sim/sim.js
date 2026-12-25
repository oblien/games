// CORE. One match, one step at a time. Pure rules: no DOM, no three.js, no Math.random, no Date.
//
// const g = bind(match, { emit, time });   // g is the handle every rule, contest and bot receives. Never saved
// step(g, dt, time);                       // 30 times per second
import { BODY, COUSINS, STARS } from '../data/rules.js';
import { elements, SEASONS, timetable, WINTER } from '../data/seasons.js';
import { BLUEPRINTS, EFFECTS } from '../data/blueprints.js';
import { createHistory } from '../../../../shared/interp.js';
import { createRng } from '../../../../shared/rng.js';
import { calmPlaces, createGround, movingSolids } from './ground.js';
import { newBody, newFlock, newHome } from './state.js';
import { moveBody } from './move.js';
import { lunges, press, work } from './verbs.js';
import { stepBig } from './big.js';
import { stepFlock, toCommons, toFold } from './flock.js';
import { regrow, stepGoods } from './goods.js';
import { stepBeasts } from './beasts.js';
import { stepCaravan } from './caravan.js';
import { stepWater } from './water.js';
import { bank, clearLoad, throwLoad } from './acts.js';
import { foldWorth, stepScore } from './score.js';
import { SEASON_RULES } from './seasons/index.js';
import { moba, stepMoba } from './seasons/common.js';
import { MODE_HOOKS, MODE_SEGMENTS, modePress, planFor } from './modes/index.js';
import { think } from './bots/index.js';

const seasonOf = (id) => BLUEPRINTS.find((b) => b.id === id)?.season ?? 1;
const STILL = Object.freeze({ x: 0, z: 0, hold: 0 });

/**
 * @typedef {object} Game
 * @property {import('./state.js').Match} m the match, plain data
 * @property {import('./ground.js').Ground} ground @property {import('./ground.js').Moving} moving gates, holes and new solids of this step
 * @property {number} now simulation ms @property {number} dt seconds @property {number} t ms since the segment started
 * @property {any} el elements() of this moment @property {any} rng seeded random numbers, the only source of chance
 * @property {any} scene input for aim.js
 * @property {{bodies:any, animals:any}} past where everybody was during the last quarter second (createHistory), for fair grabs and shoves
 * @property {(name:string, data?:object)=>void} emit event for everybody, see EVENTS
 * @property {(id:number)=>import('./state.js').Body|undefined} body @property {(id:number)=>import('./state.js').Animal|undefined} animal
 * @property {(a:any,b:any)=>boolean} sameSide @property {(b:any,verb:string,data?:any)=>void} press what bots call instead of net.press
 * @property {(home:number,id:string)=>boolean} built is this blueprint finished there
 * @property {()=>void} next end the running segment now @property {{at:number,id:string}[]} cues rest of the season's timetable
 * @property {boolean} [over] the plan is finished, net/rules.js shows the results
 */
/** @returns {Game} */
export function bind(m, { emit = () => {}, time = 0 } = {}) {
  const ground = createGround(m.map), queue = [];
  const g = {
    m, ground, now: time, dt: 1 / 30, t: 0, el: elements(m.season, 0, m.mods), rng: createRng({ state: m.rng }), emit, queue,
    past: { bodies: createHistory({ keepMs: 250 }), animals: createHistory({ keepMs: 250 }) },
    moving: { gates: [], holes: [], extra: [], time, cut: [], broken: [], calm: [] },
    body: (id) => m.bodies.find((b) => b.id === id),
    animal: (id) => m.animals.find((a) => a.id === id),
    sameSide: (a, b) => a.house === b.house && a.house >= 0,
    press: (b, verb, data) => queue.push([b.id, verb, data]),
    built: (home, id) => m.homes[home]?.built.includes(id) ?? false,
    next: () => advance(g),
    // A new host goes on with the rows that are still to come.
    cues: m.kind === 'season' ? timetable(m.season, m.mods).slice(m.cue) : [],
  };
  g.scene = {
    ground, get season() { return m.season; }, get kind() { return m.kind; }, get now() { return g.now; }, get bodies() { return m.bodies; }, get animals() { return m.animals; }, get items() { return m.items; },
    get homes() { return m.homes; }, get nodes() { return m.nodes; }, get caravan() { return m.caravan; }, get beasts() { return m.beasts; }, get mown() { return m.mown; },
  };
  refresh(g);
  return g;
}
function refresh(g) {
  const { m, moving } = g;
  moving.time = g.now;
  moving.gates = m.homes.map((h) => h.open || h.dark);
  moving.holes = m.homes.flatMap((h) => h.holes);
  moving.extra = movingSolids(g.ground, m.homes, !!m.caravan && g.now >= m.caravan.from && g.now < m.caravan.to, seasonOf);
  moving.cut = m.nodes.cut;
  moving.broken = m.nodes.broken;
  moving.calm = calmPlaces(g.ground, m.homes, EFFECTS.firs.range);
}

// ---- segments --------------------------------------------------------------------------------------------------
/** Everybody stands where it was counted. Lost sheep return to the common ground, whoever carried one lost it. */
function reassemble(g) {
  const { m } = g;
  for (const b of m.bodies) if (b.ids.length) clearLoad(b);
  for (const a of m.animals) {
    const p = m.counted?.[a.id] ?? -1;
    if (a.held) a.held = false;
    if (p >= 0 && !m.homes[p].dark) {
      if (a.fold !== p || a.mode === 'lost') toFold(g, a, p);
    } else if (p < -1 || a.mode === 'lost' || !g.ground.free(a.x, a.z, 0.3, 2, g.moving) || a.fold >= 0) toCommons(g, a);
    if (!['graze', 'walk'].includes(a.mode)) Object.assign(a, { mode: 'graze', by: null, up: 0, vx: 0, vz: 0, until: g.now + 900 });
    Object.assign(a, { goal: -1, dog: -1, savedBy: -1, hungry: false });
  }
}
/** enter once, step 30 times per second, exit once. Rows come from planFor(). */
const SEGMENTS = {
  yard: { enter() {}, step() {}, exit() {} },
  intro: {
    enter(g) {
      doorsteps(g);
    },
    step() {},
    exit() {},
  },
  season: {
    enter(g) {
      const { m } = g;
      if (!m.counted) commons(g);
      else reassemble(g);
      m.cue = 0;
      m.caravan = null;
      m.beasts = m.beasts.filter((w) => w.guard);
      m.items = m.items.filter((i) => !i.until);
      regrow(g);
      g.cues = timetable(m.season, m.mods);
      for (const b of m.bodies) b.bigAt = Math.min(b.bigAt, g.now + 10000);
      SEASON_RULES[m.season].enter(g);
      if (m.counted) moba(g);
      MODE_HOOKS.season(g);
      g.emit('call', { id: SEASONS[m.season].id });
    },
    step(g, dt) {
      while (g.cues.length && g.t >= g.cues[0].at) {
        g.m.cue++;
        SEASON_RULES[g.m.season].cue(g, g.cues.shift());
      }
      SEASON_RULES[g.m.season].step(g, dt);
    },
    exit(g) {
      const { m } = g;
      g.stacks = null;
      SEASON_RULES[m.season].bell(g);
      for (const b of m.bodies) if (b.work && b.work.k !== 'lifted') Object.assign(b, { work: null, prog: 0, mode: ['work', 'milk', 'mow', 'chop', 'mine', 'hammer', 'saw'].includes(b.mode) ? 'go' : b.mode });
    },
  },
  count: {
    enter(g) {
      const { m } = g, factor = m.season === WINTER ? STARS.winterFactor : 1, folds = m.houseList.map((_, h) => foldWorth(g, h, factor));
      m.count = folds.map((n, h) => n + (g.stacks?.[h] ?? 0));
      m.counted = Object.fromEntries(m.animals.map((a) => [a.id, a.mode === 'lost' ? -2 : a.mode === 'carried' ? -1 : a.fold]));
      folds.forEach((n, h) => h < m.houses && bank(g, h, n, 'bell'));
      for (const b of m.bodies) if (b.temp) b.temp = Math.min(b.temp, g.now + 1500);
      MODE_HOOKS.count(g);
    },
    step() {},
    exit() {},
  },
  ...MODE_SEGMENTS,
};
/** Start the next row of the plan. Without one the match is over: m.kind becomes 'feast' without a clock and `over` is true. */
export function advance(g) {
  const { m } = g;
  SEGMENTS[m.kind]?.exit(g);
  const row = m.plan.shift() ?? { kind: 'feast', ms: 0 };
  if (row.kind === 'feast') g.over = true;
  Object.assign(m, { kind: row.kind, season: row.season ?? m.season, seg: m.seg + 1, t0: Math.round(g.now), t1: row.ms ? Math.round(g.now + row.ms) : 0, last: !!row.last });
  g.t = 0;
  SEGMENTS[m.kind]?.enter(g, row);
}

// ---- setting up ------------------------------------------------------------------------------------------------
/** Everybody to the front of the own gate */
export function doorsteps(g) {
  const seen = [0, 0, 0];
  for (const b of g.m.bodies) {
    const p = g.ground.doorstep(b.home, seen[b.home]++);
    Object.assign(b, { x: p.x, z: p.z, yaw: p.yaw, vx: 0, vz: 0, vy: 0, up: 0, mode: 'go', load: 'none', n: 0, ids: [], keep: 0, work: null, prog: 0 });
  }
}
/** The flock stands loose on the common ground */
function commons(g) {
  for (const a of g.m.animals) {
    toCommons(g, a);
    a.collar = 0;
  }
}
/**
 * Fill a match with villagers and start its plan.
 * @param {Game} g @param {{people:{seat:string,name:string,house:number,v:number,hat?:number}[], size:number, level:string, opts:any}} o size: villagers per house
 */
export function startMatch(g, { people, size, level, opts }) {
  const { m, rng } = g, order = m.houses === 1 ? [0, 0, 0] : m.houses === 2 ? rng.shuffle([0, 1]).concat(-1) : rng.shuffle([0, 1, 2]);
  m.homes = order.map((house) => newHome({ house }));
  m.bodies = [];
  const names = rng.shuffle(COUSINS), used = new Set();
  const add = (o) => {
    const homes = m.homes.map((h, i) => (h.house === o.house ? i : -1)).filter((i) => i >= 0), home = homes[m.bodies.length % homes.length];
    m.bodies.push(newBody({ id: m.bodies.length, home, ...o }));
  };
  for (const p of people) add({ ...p, seen: g.now });
  for (let h = 0; h < m.houses; h++) while (m.bodies.filter((b) => b.house === h).length < size) {
    const free = [0, 1, 2, 3, 4, 5].filter((v) => !m.bodies.some((b) => b.v === v)), v = free.length ? rng.pick(free) : rng.int(0, 5);
    const name = names.find((n) => !used.has(n)) ?? 'Cousin';
    used.add(name);
    add({ seat: null, name, house: h, v, level });
  }
  m.animals = newFlock(m.houses);
  m.counted = null;
  commons(g);
  m.plan = planFor(m, opts);
  MODE_HOOKS.start(g, opts);
  refresh(g);
  advance(g);
}

// ---- one step --------------------------------------------------------------------------------------------------
/** These modes end when their reason ends, not by the clock */
const HELD = new Set(['air', 'slide', 'float', 'lifted', 'tug']);

export function step(g, dt, time) {
  const { m } = g;
  g.now = time;
  g.dt = dt;
  if (m.t1 && time >= m.t1) advance(g);
  g.t = time - m.t0;
  elements(m.season, m.kind === 'season' ? g.t : 0, m.mods, g.el);
  refresh(g);
  for (const b of m.bodies) {
    if (!b.seat || b.nap) think(g, b, dt);
    if (b.mode !== 'go' && time >= b.until && !HELD.has(b.mode)) {
      b.mode = 'go';
      b.prog = 0;
      if (b.work && b.work.k !== 'lifted') b.work = null;
    }
    b.safe = time < b.safeAt && b.mode !== 'air';
  }
  for (const [id, verb, data] of g.queue.splice(0)) {
    const b = g.body(id);
    if (b && !modePress(g, b, verb, data)) press(g, b, verb, data);
  }
  for (const b of m.bodies) {
    work(g, b);
    moveBody(b, m.kind === 'intro' ? STILL : b.input, dt, time, g);
  }
  lunges(g);
  apart(m.bodies);
  stepBig(g, dt, throwLoad);
  stepWater(g, dt);
  stepFlock(g, dt);
  stepGoods(g, dt);
  stepBeasts(g, dt);
  stepCaravan(g);
  stepMoba(g);
  SEGMENTS[m.kind]?.step(g, dt);
  MODE_HOOKS.step(g, dt);
  stepScore(g);
  g.past.bodies.record(time, m.bodies.map((b) => [b.id, { x: b.x, z: b.z }]));
  g.past.animals.record(time, m.animals.map((a) => [a.id, { x: a.x, z: a.z }]));
  m.rng = g.rng.state;
}
/** Villagers do not stand inside each other */
function apart(bodies) {
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
    const a = bodies[i], b = bodies[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), need = BODY.radius * 1.9;
    if (d >= need || a.up > 0.5 || b.up > 0.5 || a.mode === 'lifted' || b.mode === 'lifted') continue;
    const k = ((need - d) / 2) * 0.5, x = d > 1e-3 ? dx / d : 1, z = d > 1e-3 ? dz / d : 0;
    a.x -= x * k;
    a.z -= z * k;
    b.x += x * k;
    b.z += z * k;
  }
}
