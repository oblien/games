// bots.js: the bots. They live in the room: each has the same body as a person (stepBody with a
// cmd), sees and hears by the world's rays, walks the nav graph, and fires through the same ray
// test as everybody (mt_fire), so it misses, hits cover and hits people by the same geometry.
//
// Exports:
//   bot_step(state, ms, rng)     one tick of every living bot: think (every 4th tick, the bots in
//                                turn), turn the view, move, fire
//
// What the Unreal game's bots did is kept where it was sound (senses every 0.2 s, sight 50 m with
// the far-target skip, hearing a shot 50 m through walls, 0.5 to 1.0 s of reaction, team mates
// react in 0.75 of that, a random search point when there is nothing to do). What it lacked is
// ours: a view that turns at a human rate and settles on the target with an error, bursts, cover
// for a reload or a wound (or backing off when there is none), strafing in a fight (side to side
// when holding, a weave when pushing), crouching under fire, behind low cover (down between
// bursts, up to fire) and when holding an angle, leaning out round a corner to peek at where the
// enemy is or was, a pause and a lean at a blind corner while walking, a last known position,
// pushing or holding by health and numbers, sometimes a flank (always when a mate already goes
// straight at the same place), walks broken by rests in shelter, and not standing in a heap.
// In a free-for-all (state.md 1) every other actor is an enemy and nobody is a mate, and a target
// out of sight is chased unless the bot is hurt.
//
// The search. The walkable ground is cut into cells (BOT_CELL m, 3 m a level); each side keeps when
// it last saw into each (state.ck: its own cell each think, and a few cells in view within
// BOT_CELL_SEE m in plain sight; a team starts the round knowing its own half), and when it last
// had each enemy in sight (state.sg). While every enemy has been seen in the last BOT_MISSING_MS,
// bots patrol the map's search points and go to gunfire and deaths. When one is missing (a camper),
// the side hunts: roaming bots pick the cell longest unseen, nearest, near its gunfire, near the
// enemy side's starts, away from enemies seen a moment ago and from cells a mate already goes to,
// run there with rests of at most BOT_HUNT_REST, and glance toward unseen cells as they go.
// When a mate already goes to some gunfire, the rest mostly keep searching.
//
// Balance (tools/simtest.mjs prints it): at skill 1 a 4v4 of bots on the yard makes about 14
// kills a minute, about 11 rounds fired per kill, 1.3 s from first sight to a kill (a free-for-all
// of eight about 24). What sets the
// pace is how much the bots move (BOT_PATROL, BOT_HURRY, BOT_LEG_*, BOT_REST_*, BOT_MISSING_MS) and how readily
// they go to gunfire and after a lost target (BOT_AGGR, BOT_CHASE); the aim error changes how
// long a fight lasts far more than how many there are.
//
// The brain (actor.bot, plain JSON, made anew at every spawn):
//   md        what it is about: 0 roaming, 1 an alert, 2 a fight
//   tg        the slot it fights, or -1          tv, tvT    it sees it now; when it last did
//   ns        enemies in sight                    ah         1: only the head shows, aim there
//   t0, fT    when this contact began; fire not before (the reaction time)
//   lx,ly,lz  where the target was last seen     td         distance to it
//   ex,ey     aim error now (radians)            ux,uy,eT   the error it drifts to; next roll
//   cv        how far the view is from where it wants to point (radians)
//   bn,bT,nf  rounds left in the burst; pause until; next round not before      bl   spread bloom
//   ad        1 while aiming down the sights
//   gk        goal: 0 none, 1 a search point, 2 an alert, 3 the enemy, 4 cover, 5 hold (strafe here),
//             6 a rest: a sheltered place near by, where it stops and watches for a few seconds
//   wd,wn     metres walked since the last rest; the next rest is due after this many
//   rs        1: after this rest, on to the same search point (sx, sy0, sz)
//   rd, ry    how long this rest lasts (ms); where it looks while it rests
//   gi        the search point it goes to        gx,gy,gz   the goal
//   p,pi,pn   the path (x,y,z ...), the next point, the count           pT   when it was asked for
//   bd,bdT,sk nearest it came to the next point, when; ways tried without progress
//   wT        waits here until                   cT         keeps to its push / hold choice until
//   gv        ms out of sight after which the target is let go
//   brT, kT   a duel is broken off for cover not before brT; cover is kept until kT
//   sd,sT     strafe side -1 | 0 | 1; next choice    cr     crouched until        cc   1: cover is low
//   nT,nd     a blind step to get free: until, direction
//   gl,glE,glT  a glance aside while walking: offset, until, next       sy,syT  where it looks while it waits
//   alk,alx,aly,alz,alT   an alert: 1 a shot heard, 2 a mate down, 3 hit by somebody unseen; where; when
//   dfT       the next shot heard is weighed (go there or not) only after this
//   idle      ms it has stood still       hur        1: this way is run, 0: walked
//   pr        its nature, 0..1 (quicker or slower to react, likelier to flank)
//   ln, ls    lean now (-1 left, 0, 1 right; the head offset is actor.lnx, lnz); the side it tries first
//   lc        1: behind low cover against its target (crouches between bursts, stands to fire)
//   fk        1: on its way round to a flank point (fs: which side)
//   pcT, pcY, pcN   a look round a corner while walking: until, where it looks, the next not before
//   ci, gc    the next cell to look into (a rotating index); the cell it is going to search, or -1

import { TICK_MS, BODY_R, BODY_H, STEP_H, SPEED_WALK, EYE_H } from './const.js';
import { mx_wrap, mx_angDiff } from './mathx.js';
import { getWorld, losClear, groundY, bodyFits } from './world.js';
import { stepBody } from './move.js';
import { getNav, navPath, navNearest, navRandomPoint } from './nav.js';
import { wp_stats, wp_spreadMult, wp_spreadOffset, wp_bloomStep } from './weapons.js';
import { bm_sites, bm_siteAt, BM_SITE_R, BM_REACH, BM_BLAST, BM_DEFUSE_MS, BM_PLANT_MS } from './bomb.js';
import { mt_live, mt_botRound, mt_fire, mt_reload, mt_eyeH, mt_foe, MT_LEAN_OFF } from './match.js';

const BOT_ROAM = 0;
const BOT_ALERT = 1;
const BOT_FIGHT = 2;
const BOT_GK_NONE = 0;
const BOT_GK_SEARCH = 1;
const BOT_GK_ALERT = 2;
const BOT_GK_ENEMY = 3;
const BOT_GK_COVER = 4;
const BOT_GK_HOLD = 5;
const BOT_GK_REST = 6;

// The kit's senses.
const BOT_THINK_EVERY = 4;          // ticks: 0.2 s
const BOT_SIGHT = 50;
const BOT_FAR_SKIP = 20;            // a look at somebody farther passes with 20 m / distance
const BOT_HEAR = 50;
const BOT_REACT_MIN = 500;
const BOT_REACT_MAX = 1000;
const BOT_TEAM_REACT = 0.75;
// Ours. Index: skill 0 (recruit) .. 3 (veteran), 4 the one to fear on the other side (mt_mix).
const BOT_NEAR = 3.5;               // somebody this close is noticed whichever way the bot looks
const BOT_REACT = [1.5, 1.0, 0.75, 0.5, 0.34];
const BOT_FOV = [0.64, 0.53, 0.41, 0.26, 0.17];          // cosine of the half angle seen: 50, 58, 66, 75 degrees
const BOT_SIGMA = [0.13, 0.09, 0.06, 0.035, 0.021];       // aim error at first sight, radians
const BOT_SETTLE = [1.8, 1.2, 0.8, 0.5, 0.32];           // seconds for it to settle (to 0.4 of that)
const BOT_TRACK = [0.16, 0.1, 0.06, 0.035, 0.02];        // error per rad/s the target crosses the view
const BOT_TURN = [7, 10, 13, 16, 20];                  // the view closes this share of the gap per second
const BOT_TURN_MAX = [3.5, 5.2, 7.3, 10.5, 14];        // and never turns faster than this, rad/s
const BOT_LEAD = [0, 0.04, 0.07, 0.09, 0.1];            // seconds of the target's motion aimed ahead
const BOT_AIM_H = [0.62, 0.68, 0.74, 0.8, 0.84];         // aim height as a share of the eye height
const BOT_TOL = [0.06, 0.035, 0.022, 0.015, 0.012];       // fires when the view is this near its aim
const BOT_AGGR = [0.15, 0.25, 0.45, 0.65, 0.75];
const BOT_PAUSE = [1.6, 1.0, 0.8, 0.6, 0.45];            // length of the pause between bursts
const BOT_CROUCH = [0.15, 0.35, 0.5, 0.6, 0.65];         // chance to duck when under fire
const BOT_BREAK = [0.3, 0.5, 0.55, 0.6, 0.6];           // chance, each time it is weighed, to break off a duel for cover
const BOT_MEMORY_MS = 6000;         // a target out of sight is given up after this at the latest
const BOT_CHASE = 1.0;              // the upper hand it takes to go after a target that is out of sight
const BOT_ALERT_MS = 9000;
const BOT_WEAK_HP = 40;
const BOT_WAIT_MIN = 400;          // a look round where it has nothing to hide behind
const BOT_WAIT_MAX = 1500;
const BOT_REST_MIN = 2000;         // a rest in shelter, times (1.3 - nerve)
const BOT_REST_MAX = 5000;
const BOT_REST_OPEN = 8;           // a place this open (of 12 directions) is no shelter: a short look only
const BOT_REST_HOPS = 6;
const BOT_LEG_MIN = 8;             // metres walked between two rests
const BOT_LEG_MAX = 15;
const BOT_PATROL = 0.65;           // share of the walking pace kept while roaming
const BOT_HURRY = [0.05, 0.1, 0.2, 0.3, 0.4];         // share of the ways to a search point that are run, not walked
const BOT_HEAL_HP = 70;             // under this, and nobody in sight: into cover until the wound closes
const BOT_REACH2 = 0.09;            // a path point counts as reached within 0.3 m
const BOT_STUCK_MS = 1000;
const BOT_IDLE_MS = 2500;
const BOT_APART = 1.5;              // team mates nearer than this push each other away
const BOT_COVER_HOPS = 9;
const BOT_BFS_MAX = 256;
const BOT_RANGE_MIN = { smg: 6, shotgun: 3, ar: 8, lmg: 11, dmr: 14, sniper: 18, pistol: 5 };
const BOT_RANGE_MAX = { smg: 16, shotgun: 8, ar: 22, lmg: 28, dmr: 32, sniper: 45, pistol: 12 };
const BOT_FLANK = [0.1, 0.18, 0.28, 0.35, 0.45];         // chance to go round, not straight, after a target out of sight
const BOT_ANGLE_CROUCH = [0.3, 0.45, 0.55, 0.6, 0.6];   // chance to crouch while holding an angle
const BOT_CORNER = [0.4, 0.6];                     // chance to stop and look round a sharp corner: roaming, alerted
const BOT_CORNER_TURN = 0.8;                       // rad: a turn of the way this sharp is a corner
const BOT_LEAN_ROOM = 0.3;                         // free space wanted beyond the leaning head
// The search: the walkable ground in cells; each side remembers when it last saw into each one.
const BOT_CELL = 7;                // m: the side of a cell (and 3 m a level of height)
const BOT_CELL_AGE = 90;           // s: a cell unseen this long is as good as never seen
const BOT_CELL_FAR = 0.35;         // s of age that a metre of the way there costs
const BOT_CELL_NOISE = 35;         // a cell near gunfire or a death of the last 15 s
const BOT_CELL_MATE = 40;          // a cell a mate already goes to
const BOT_CELL_KNOWN = 40;         // hunting: a cell where an enemy was seen a moment ago
const BOT_CELL_STARTS = 25;        // hunting in a team match: a cell near the other side's starts
const BOT_CELL_TRY = 12;           // cells weighed per think for a look into them
const BOT_CELL_RAYS = 3;           // of which at most this many cost a ray
const BOT_CELL_SEE = 12;           // m: a cell this near, in view and in plain sight, counts as seen
const BOT_CELL_RUSH = 30;          // s: hunting, a far cell unseen this long is run to, with no rest on the way
const BOT_MISSING_MS = 12000;      // an enemy alive and unseen by the whole side this long is hunted
const BOT_HUNT_REST = 1000;        // ms: the longest rest while hunting

const bot_cmd = { mx: 0, mz: 0, yaw: 0, jump: false, crouch: false, sprint: false, ads: false, scale: 1 };
const bot_off = [0, 0];
const bot_E = [0, 0, 0];
const bot_scratch = {};
const BOT_RING = bot_ring(12);
let bot_coverLow = 0;

function bot_ring(n) {
  const out = [];
  for (let k = 0; k < n; k++) out.push(Math.cos(k * 6.283185307179586 / n), Math.sin(k * 6.283185307179586 / n));
  return out;
}

// Per map, kept: marks and a queue for the searches over the graph, and how open each node is
// (found when first asked: -1 is "not yet").
function bot_mem(state, nav) {
  let sc = bot_scratch[state.map];
  if (!sc || sc.n !== nav.n) {
    sc = {
      n: nav.n, mark: new Int32Array(nav.n), gen: 0, q: new Int32Array(BOT_BFS_MAX), dq: new Uint8Array(BOT_BFS_MAX),
      open: new Float32Array(nav.n).fill(-1), face: new Float32Array(nav.n),
    };
    bot_scratch[state.map] = sc;
  }
  if (sc.gen > 2e9) {
    sc.gen = 0;
    sc.mark.fill(0);
  }
  return sc;
}

// The search grid of a map (kept with the map's scratch): cells of BOT_CELL m by 3 m of height that
// hold walkable ground, each with the node nearest its middle. Not state: made from the map.
function bot_grid(state, world, nav) {
  const sc = bot_mem(state, nav);
  if (sc.grid) return sc.grid;
  const bd = world.def.bounds;
  const nx = Math.max(1, Math.ceil((bd.max[0] - bd.min[0]) / BOT_CELL));
  const nz = Math.max(1, Math.ceil((bd.max[2] - bd.min[2]) / BOT_CELL));
  const idx = new Map();
  const g = { nx, nz, x0: bd.min[0], y0: bd.min[1], z0: bd.min[2], idx, n: 0, x: [], y: [], z: [], d: [] };
  for (let i = 0; i < nav.n; i++) {
    if (nav.reg[i] !== nav.main) continue;
    const key = bot_cellKey(g, nav.x[i], nav.y[i], nav.z[i]);
    const cx = g.x0 + (key % nx + 0.5) * BOT_CELL;
    const cz = g.z0 + (Math.floor(key / nx) % nz + 0.5) * BOT_CELL;
    const d = (nav.x[i] - cx) * (nav.x[i] - cx) + (nav.z[i] - cz) * (nav.z[i] - cz);
    let c = idx.get(key);
    if (c === undefined) {
      c = g.n++;
      idx.set(key, c);
      g.x.push(nav.x[i]);
      g.y.push(nav.y[i]);
      g.z.push(nav.z[i]);
      g.d.push(d);
    } else if (d < g.d[c]) {
      g.x[c] = nav.x[i];
      g.y[c] = nav.y[i];
      g.z[c] = nav.z[i];
      g.d[c] = d;
    }
  }
  sc.grid = g;
  return g;
}

function bot_cellKey(g, x, y, z) {
  let cx = Math.floor((x - g.x0) / BOT_CELL);
  let cz = Math.floor((z - g.z0) / BOT_CELL);
  if (cx < 0) cx = 0; else if (cx >= g.nx) cx = g.nx - 1;
  if (cz < 0) cz = 0; else if (cz >= g.nz) cz = g.nz - 1;
  const cy = Math.max(0, Math.floor((y - g.y0 + 0.5) / 3));
  return cx + g.nx * (cz + g.nz * cy);
}

// The cell a point is in, or -1 (no walkable ground there).
function bot_cellOf(g, x, y, z) {
  const c = g.idx.get(bot_cellKey(g, x, y, z));
  return c === undefined ? -1 : c;
}

// When each side last saw into each cell (state.ck, state.ckr: plain JSON; in ffa one list for
// everybody). Made anew each round; in a team match each side starts knowing its own half (the
// cells nearer its own starts than the other side's) and nothing of the other.
function bot_checks(state, g) {
  let ck = state.ck;
  if (state.ckr !== state.rd.n || !Array.isArray(ck) || ck.length !== 2 || !Array.isArray(ck[0]) || ck[0].length !== g.n) {
    const def = getWorld(state.map).def;
    const mid = [bot_mean(def.spawnsA), bot_mean(def.spawnsB)];
    const halves = state.md !== 1 && mid[0] && mid[1];
    ck = [[], []];
    for (let i = 0; i < g.n; i++) {
      let side = -1;
      if (halves) {
        const d0 = (g.x[i] - mid[0][0]) * (g.x[i] - mid[0][0]) + (g.z[i] - mid[0][1]) * (g.z[i] - mid[0][1]);
        const d1 = (g.x[i] - mid[1][0]) * (g.x[i] - mid[1][0]) + (g.z[i] - mid[1][1]) * (g.z[i] - mid[1][1]);
        side = d0 < d1 ? 0 : 1;
      }
      ck[0].push(side === 0 ? state.t : -1e7);
      ck[1].push(side === 1 ? state.t : -1e7);
    }
    state.ck = ck;
    state.ckr = state.rd.n;
    state.sg = null;
  }
  return ck;
}

// When each side last had each slot in sight (state.sg, made anew with state.ck).
function bot_sights(state) {
  let sg = state.sg;
  if (!Array.isArray(sg) || sg.length !== 2 || !Array.isArray(sg[0]) || sg[0].length !== state.n) {
    sg = [[], []];
    for (let i = 0; i < state.n; i++) {
      sg[0].push(-1e7);
      sg[1].push(-1e7);
    }
    state.sg = sg;
  }
  return sg;
}

// An enemy is missing: alive for a while and seen by nobody of this side for as long. Then the
// side hunts (bot_pickSearch): the cells longest unseen, run to; else it patrols the map's points.
function bot_missing(state, a) {
  const t = state.t;
  const sg = bot_sights(state)[state.md === 1 ? 0 : a.team];
  for (let i = 0; i < state.n; i++) {
    const v = state.a[i];
    if (!v.alive || !mt_foe(state, a, v)) continue;
    const known = sg[i] > v.spT ? sg[i] : v.spT;
    if (t - known > BOT_MISSING_MS) return true;
  }
  return false;
}

// The middle [x, z] of a list of points, or null.
function bot_mean(list) {
  if (!Array.isArray(list) || !list.length) return null;
  let x = 0;
  let z = 0;
  for (let i = 0; i < list.length; i++) {
    x += list[i][0];
    z += list[i][2];
  }
  return [x / list.length, z / list.length];
}

// Each think: the cell it stands in is seen, and of a few cells in view and in reach, those in
// plain sight.
function bot_look(state, world, g, a, slot) {
  const b = a.bot;
  const t = state.t;
  const ck = bot_checks(state, g)[state.md === 1 ? 0 : a.team];
  const body = a.b;
  const own = bot_cellOf(g, body.x, body.y, body.z);
  if (own >= 0) ck[own] = t;
  const eye = bot_eye(a);
  const fx = -Math.sin(a.yw);
  const fz = -Math.cos(a.yw);
  let rays = 0;
  for (let k = 0; k < BOT_CELL_TRY && rays < BOT_CELL_RAYS; k++) {
    const c = (b.ci + slot * 7 + k) % g.n;
    const dx = g.x[c] - eye[0];
    const dz = g.z[c] - eye[2];
    const d2 = dx * dx + dz * dz;
    if (d2 > BOT_CELL_SEE * BOT_CELL_SEE || t - ck[c] < 5000) continue;
    const d = Math.sqrt(d2);
    if (d > BOT_NEAR && dx * fx + dz * fz < 0.5 * d) continue;
    rays++;
    if (losClear(world, eye[0], eye[1], eye[2], g.x[c], g.y[c] + 1.0, g.z[c])) ck[c] = t;
  }
  b.ci = (b.ci + BOT_CELL_TRY) % g.n;
}

// The cell to search next: long unseen, near, near recent gunfire or a death, and not where a mate
// already goes. Sets the way there; false when there is none.
function bot_pickCell(state, world, nav, a, rng, hunt) {
  const b = a.bot;
  const t = state.t;
  const g = bot_grid(state, world, nav);
  if (g.n === 0) return false;
  const ck = bot_checks(state, g)[state.md === 1 ? 0 : a.team];
  const sights = bot_sights(state)[state.md === 1 ? 0 : a.team];
  const body = a.b;
  const own = bot_cellOf(g, body.x, body.y, body.z);
  const starts = state.md === 1 ? null : (a.team ? world.def.spawnsA : world.def.spawnsB) || null;
  let best = -1;
  let bestS = -1e9;
  for (let c = 0; c < g.n; c++) {
    if (c === own) continue;
    const cx = g.x[c];
    const cz = g.z[c];
    const dx = cx - body.x;
    const dz = cz - body.z;
    const age = t - ck[c] > BOT_CELL_AGE * 1000 ? BOT_CELL_AGE : (t - ck[c]) / 1000;
    let s = age - Math.sqrt(dx * dx + dz * dz) * BOT_CELL_FAR + rng() * 4;
    // Gunfire and deaths of the last 15 s draw the search; hunting a missing enemy, the places of
    // the enemies seen a moment ago do not (the one it looks for is elsewhere), its gunfire does.
    let noise = false;
    let known = false;
    for (let i = 0; i < state.n; i++) {
      const v = state.a[i];
      if (v === a) continue;
      let nx;
      let nz;
      if (v.alive && mt_foe(state, a, v)) {
        nx = v.b.x;
        nz = v.b.z;
      } else if (!v.alive && v.dd && t - v.dT < 15000 && !hunt) {
        nx = v.dx;
        nz = v.dz;
      } else {
        continue;
      }
      const qx = nx - cx;
      const qz = nz - cz;
      if (qx * qx + qz * qz >= 100) continue;
      if (!v.alive) noise = true;
      else if (hunt && t - sights[i] < 6000) known = true;
      else if (t - v.shT < 15000) noise = true;
    }
    if (noise) s += BOT_CELL_NOISE;
    if (known) s -= BOT_CELL_KNOWN;
    // Hunting in a team match: the one nobody sees may well be keeping to its own side's starts.
    if (hunt && starts) {
      for (let k = 0; k < starts.length; k++) {
        const qx = starts[k][0] - cx;
        const qz = starts[k][2] - cz;
        if (qx * qx + qz * qz < 144) {
          s += BOT_CELL_STARTS;
          break;
        }
      }
    }
    if (state.md !== 1) {
      for (let i = 0; i < state.n; i++) {
        const m = state.a[i];
        if (!m.alive || !m.bot || !bot_mate(state, a, m) || m.bot.gc !== c) continue;
        s -= BOT_CELL_MATE;
        break;
      }
    }
    if (s > bestS) {
      bestS = s;
      best = c;
    }
  }
  if (best < 0 || !bot_goTo(state, nav, a, g.x[best], g.y[best], g.z[best], BOT_GK_SEARCH)) return false;
  b.gc = best;
  b.gi = -1;
  // Far to a place nobody has looked at for long: a run there, looked round at the end, not a stroll.
  const fx = g.x[best] - body.x;
  const fz = g.z[best] - body.z;
  if (hunt && t - ck[best] >= BOT_CELL_RUSH * 1000 && fx * fx + fz * fz > 144) {
    b.hur = 1;
    b.wn = 99;
  }
  return true;
}

// A glance aside while walking along yaw: toward the nearby cell its side has not seen for longest
// (a corner, a gap), else a random look. Returns the offset from yaw.
function bot_glance(state, a, yaw, rng) {
  const world = getWorld(state.map);
  const g = bot_grid(state, world, getNav(state.map));
  const ck = bot_checks(state, g)[state.md === 1 ? 0 : a.team];
  const body = a.b;
  let best = 0;
  let oldest = state.t - 8000;
  for (let c = 0; c < g.n; c++) {
    if (ck[c] >= oldest) continue;
    const dx = g.x[c] - body.x;
    const dz = g.z[c] - body.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < 9 || d2 > 625) continue;
    const off = mx_angDiff(yaw, Math.atan2(-dx, -dz));
    if (off > 1.4 || off < -1.4) continue;
    oldest = ck[c];
    best = off;
  }
  if (best !== 0) return best;
  return (rng() < 0.5 ? -1 : 1) * (0.35 + rng() * 0.5);
}

// In how many of 12 directions a standing body at node i is seen from 10 m away.
function bot_open(sc, world, nav, i) {
  if (sc.open[i] >= 0) return sc.open[i];
  const x = nav.x[i];
  const y = nav.y[i] + 1.4;
  const z = nav.z[i];
  let open = 0;
  let sx = 0;
  let sz = 0;
  for (let k = 0; k < BOT_RING.length; k += 2) {
    if (losClear(world, x, y, z, x + BOT_RING[k] * 10, y, z + BOT_RING[k + 1] * 10)) {
      open++;
      sx += BOT_RING[k];
      sz += BOT_RING[k + 1];
    }
  }
  sc.open[i] = open;
  sc.face[i] = open > 0 && (sx !== 0 || sz !== 0) ? Math.atan2(-sx, -sz) : 0;
  return open;
}

function bot_new(t, rng) {
  const pr = rng();
  return {
    md: BOT_ROAM, tg: -1, tv: 0, tvT: -1e7, ns: 0, ah: 0, t0: 0, fT: 0,
    lx: 0, ly: 0, lz: 0, td: 0,
    ex: 0, ey: 0, ux: 0, uy: 0, eT: 0, cv: 9,
    bn: 0, bT: 0, nf: 0, bl: 0, ad: 0,
    gk: BOT_GK_NONE, gi: -1, gx: 0, gy: 0, gz: 0,
    p: [], pi: 0, pn: 0, pT: 0, bd: 1e6, bdT: t, sk: 0,
    wT: 0, cT: 0, sd: 0, sT: 0, cr: 0, cc: 0, nT: 0, nd: 0,
    gl: 0, glE: 0, glT: t + 1500, sy: 0, syT: 0,
    alk: 0, alx: 0, aly: 0, alz: 0, alT: -1e7, dfT: 0,
    idle: 0, hur: 0, wd: 99, wn: 12, rs: 0, rd: 0, ry: 0, sx: 0, sy0: 0, sz: 0, gv: BOT_MEMORY_MS, brT: 0, kT: 0,
    us: 0, bs: -1, bp: -1, bq: 0,
    pr, ln: 0, ls: rng() < 0.5 ? -1 : 1, lc: 0, fk: 0, fs: 1, pcT: 0, pcY: 0, pcN: t + 2000, ci: 0, gc: -1,
  };
}

function bot_gauss(rng) {
  return (rng() + rng() + rng() - 1.5) * 2;
}

// m is on a's side (never in a free-for-all).
function bot_mate(state, a, m) {
  return state.md !== 1 && m !== a && m.team === a.team;
}

// The eye, where a lean has put it.
function bot_eye(a) {
  const body = a.b;
  bot_E[0] = body.x + a.lnx;
  bot_E[1] = body.y + mt_eyeH(body);
  bot_E[2] = body.z + a.lnz;
  return bot_E;
}

// Leans to `side` (-1 left, 1 right) of the direction yaw, or stands upright (side 0).
function bot_setLean(a, side, yaw) {
  a.bot.ln = side;
  if (side === 0) {
    a.lnx = 0;
    a.lnz = 0;
  } else {
    a.lnx = Math.cos(yaw) * side * MT_LEAN_OFF;
    a.lnz = -Math.sin(yaw) * side * MT_LEAN_OFF;
  }
}

// A lean to `side` of the direction yaw from the eye (ex, ey, ez) has room for the head.
function bot_leanRoom(world, ex, ey, ez, yaw, side) {
  const r = (MT_LEAN_OFF + BOT_LEAN_ROOM) * side;
  return losClear(world, ex, ey, ez, ex + Math.cos(yaw) * r, ey, ez - Math.sin(yaw) * r);
}

// A mate is already on its way to (x, z), or near it: one is enough to go straight at a place.
function bot_mateGoing(state, a, x, z) {
  if (state.md === 1) return false;
  for (let i = 0; i < state.n; i++) {
    const m = state.a[i];
    if (!m.alive || !m.bot || !bot_mate(state, a, m)) continue;
    const mb = m.bot;
    if ((mb.gk === BOT_GK_ENEMY || mb.gk === BOT_GK_ALERT) && mb.pi < mb.pn && !mb.fk) {
      const dx = mb.gx - x;
      const dz = mb.gz - z;
      if (dx * dx + dz * dz < 49) return true;
    }
  }
  return false;
}

// Round to one side of the point (tx, ty, tz): to a place `wide` metres off the straight line
// from here, a few metres short of it. False when there is no such way, or only a long one.
function bot_flankTo(state, nav, a, tx, ty, tz, side, wide, kind) {
  const b = a.bot;
  const body = a.b;
  let ux = body.x - tx;
  let uz = body.z - tz;
  const d = Math.sqrt(ux * ux + uz * uz);
  if (d < 8) return false;
  ux /= d;
  uz /= d;
  const back = d * 0.4 < 6 ? d * 0.4 : 6;
  const fx = tx + ux * back - uz * side * wide;
  const fz = tz + uz * back + ux * side * wide;
  if (!bot_goTo(state, nav, a, fx, ty, fz, kind)) return false;
  let len = 0;
  for (let i = 3; i < b.pn * 3; i += 3) {
    const sx = b.p[i] - b.p[i - 3];
    const sz = b.p[i + 2] - b.p[i - 1];
    len += Math.sqrt(sx * sx + sz * sz);
  }
  const ex = b.p[b.pn * 3 - 3] - fx;
  const ez = b.p[b.pn * 3 - 1] - fz;
  // A way far longer than straight there is a tour, and one that ends far from the point is no flank.
  if (len > d * 1.8 + 8 || ex * ex + ez * ez > 16) {
    bot_drop(b);
    return false;
  }
  b.fk = 1;
  b.fs = side;
  return true;
}

function bot_goTo(state, nav, a, x, y, z, kind) {
  const b = a.bot;
  const body = a.b;
  const n = navPath(nav, body.x, body.y, body.z, x, y, z, b.p);
  b.p.length = n * 3;
  b.pn = n;
  b.pi = 1;
  b.pT = state.t;
  b.bd = 1e6;
  b.bdT = state.t;
  if (n === 0) return false;
  b.gk = kind;
  b.gx = x;
  b.gy = y;
  b.gz = z;
  return true;
}

function bot_drop(b) {
  b.gk = BOT_GK_NONE;
  b.pn = 0;
  b.pi = 0;
  b.fk = 0;
}

// The nearest place, by way of the graph, that the point (tx, ty, tz) does not see into; when
// there is none within reach, the place farthest from it. Leaves bot_coverLow = 1 when the place
// hides only a crouched body.
function bot_cover(state, world, nav, a, tx, ty, tz) {
  const sc = bot_mem(state, nav);
  bot_coverLow = 0;
  const body = a.b;
  const start = navNearest(nav, body.x, body.y, body.z);
  if (start < 0) return -1;
  const gen = ++sc.gen;
  const q = sc.q;
  const dq = sc.dq;
  const mark = sc.mark;
  let head = 0;
  let tail = 0;
  q[tail] = start;
  dq[tail++] = 0;
  mark[start] = gen;
  let far = -1;
  let farD = 0;
  while (head < tail) {
    const i = q[head];
    const dep = dq[head];
    head++;
    const nx = nav.x[i];
    const ny = nav.y[i];
    const nz = nav.z[i];
    const dx = nx - tx;
    const dz = nz - tz;
    const d2 = dx * dx + dz * dz;
    if (dep > 0 && d2 > 9) {
      if (!losClear(world, tx, ty, tz, nx, ny + 0.95, nz)) {
        bot_coverLow = losClear(world, tx, ty, tz, nx, ny + 1.6, nz) ? 1 : 0;
        return i;
      }
      if (d2 > farD) {
        farD = d2;
        far = i;
      }
    }
    if (dep < BOT_COVER_HOPS) {
      for (let e = nav.es[i]; e < nav.es[i + 1]; e++) {
        if (nav.ek[e] !== 0) continue;
        const j = nav.et[e];
        if (mark[j] === gen || tail >= BOT_BFS_MAX) continue;
        mark[j] = gen;
        q[tail] = j;
        dq[tail++] = dep + 1;
      }
    }
  }
  return far;
}

function bot_takeCover(state, world, nav, a, tx, ty, tz) {
  const b = a.bot;
  const node = bot_cover(state, world, nav, a, tx, ty, tz);
  if (node >= 0 && bot_goTo(state, nav, a, nav.x[node], nav.y[node], nav.z[node], BOT_GK_COVER)) {
    b.cc = bot_coverLow;
    return true;
  }
  return false;
}

// The most sheltered place a few steps from here that no team mate is at: where a bot stops to
// watch between two walks. Sets the goal; false when there is no way.
// How well this one plays: its own level where the match was given a roster (mt_init), else the match's; against people
// (none on its own side) the level it drew for this match (mt_mix).
// A side of bots that is losing to people gets better, all of it: a level for every round it is behind (bomb), else for
// every BOT_BEHIND kills. Level again, it is what it was. In a free-for-all each bot by its own distance to the best person.
const BOT_BEHIND = 4;
function bot_behind(state, a) {
  if (state.md === 2) return Math.max(0, state.sc[1 - a.team] - state.sc[a.team]);
  let d = state.sc[1 - a.team] - state.sc[a.team];
  if (state.md === 1) {
    d = 0;
    for (let i = 0; i < state.n; i++) if (state.a[i].seat !== 0 && state.a[i].k - a.k > d) d = state.a[i].k - a.k;
  }
  return d > 0 ? Math.floor(d / BOT_BEHIND) : 0;
}

// The clutch (bomb): a side of bots that people have shot down to its last two, or its last one, often plays the rest of
// the round far better. Drawn when the second last falls and once more for the last, so about two rounds in three.
const BOT_CLUTCH = [0, 0.5, 0.4];          // chance, by how many are left
const BOT_CLUTCH_UP = 2;                   // levels
const BOT_CLUTCH_REACT = 0.75;             // and quicker still to notice
function bot_clutch(state, a) {
  return state.md === 2 && state.bm && state.bm.pl ? state.bm.pl.cl[a.team] === 1 : false;
}

function bot_bombClutch(state, rng) {
  const pl = state.bm.pl;
  for (let s = 0; s < 2; s++) {
    if (pl.cl[s] === 1 || state.hm[s] > 0 || state.hm[1 - s] === 0) continue;
    let up = 0;
    let all = 0;
    for (let i = 0; i < state.n; i++) if (state.a[i].team === s) { all++; if (state.a[i].alive) up++; }
    if (all < 3 || up < 1 || up > 2 || pl.cn[s] === up) continue;
    pl.cn[s] = up;
    if (rng() < BOT_CLUTCH[up]) pl.cl[s] = 1;
  }
}

function bot_skillOf(state, a) {
  const l = bot_level(state, a);
  return bot_clutch(state, a) ? Math.min(4, l + BOT_CLUTCH_UP) : l;
}

function bot_level(state, a) {
  if (a.mx >= 0 && (state.md === 1 ? state.hm[0] + state.hm[1] > 0 : state.hm[a.team] === 0 && state.hm[1 - a.team] > 0)) return Math.min(4, a.mx + bot_behind(state, a));
  return a.sl >= 0 ? a.sl : state.skill;
}

function bot_rest(state, world, nav, a, rng) {
  const b = a.bot;
  const body = a.b;
  const sc = bot_mem(state, nav);
  const start = navNearest(nav, body.x, body.y, body.z);
  if (start < 0) return false;
  const gen = ++sc.gen;
  const q = sc.q;
  const dq = sc.dq;
  const mark = sc.mark;
  let head = 0;
  let tail = 0;
  q[tail] = start;
  dq[tail++] = 0;
  mark[start] = gen;
  let best = -1;
  let bestS = 1e9;
  while (head < tail && head < 96) {
    const i = q[head];
    const dep = dq[head];
    head++;
    let s = bot_open(sc, world, nav, i) + dep * 0.25;
    // Not where a mate stands or rests (in a free-for-all: not where anybody does).
    for (let k = 0; k < state.n; k++) {
      const m = state.a[k];
      if (m === a || !m.alive || !(state.md === 1 || m.team === a.team)) continue;
      const dx = m.b.x - nav.x[i];
      const dz = m.b.z - nav.z[i];
      if (dx * dx + dz * dz < 9) s += 6;
      else if (m.bot && m.bot.gk === BOT_GK_REST) {
        const gx = m.bot.gx - nav.x[i];
        const gz = m.bot.gz - nav.z[i];
        if (gx * gx + gz * gz < 9) s += 6;
      }
    }
    if (s < bestS) {
      bestS = s;
      best = i;
    }
    if (dep < BOT_REST_HOPS) {
      for (let e = nav.es[i]; e < nav.es[i + 1]; e++) {
        if (nav.ek[e] !== 0) continue;
        const j = nav.et[e];
        if (mark[j] === gen || tail >= BOT_BFS_MAX) continue;
        mark[j] = gen;
        q[tail] = j;
        dq[tail++] = dep + 1;
      }
    }
  }
  if (best < 0 || !bot_goTo(state, nav, a, nav.x[best], nav.y[best], nav.z[best], BOT_GK_REST)) return false;
  const open = sc.open[best];
  let dur = (BOT_REST_MIN + rng() * (BOT_REST_MAX - BOT_REST_MIN)) * (1.3 - BOT_AGGR[bot_skillOf(state, a)]);
  if (open >= BOT_REST_OPEN) dur = BOT_WAIT_MIN + rng() * (BOT_WAIT_MAX - BOT_WAIT_MIN);
  b.rd = dur;
  b.ry = sc.face[best];
  b.cc = open < BOT_REST_OPEN && rng() < 0.5 ? 1 : 0;
  b.wT = 0;
  b.wd = 0;
  b.wn = BOT_LEG_MIN + rng() * (BOT_LEG_MAX - BOT_LEG_MIN);
  return true;
}

// Another search point: not the one it is at, and not one a team mate is at or on its way to.
function bot_pickSearch(state, nav, slot, a, rng) {
  const b = a.bot;
  b.hur = rng() < BOT_HURRY[bot_skillOf(state, a)] ? 1 : 0;
  b.gc = -1;
  // An enemy nobody has seen for a while: a real search, the cells this side has not seen for
  // longest, nearest, or where it was loud. Else a patrol of the map's search points.
  if (bot_missing(state, a) && bot_pickCell(state, getWorld(state.map), nav, a, rng, true)) return true;
  const S = getWorld(state.map).def.search || [];
  if (S.length > 0) {
    let pick = -1;
    for (let tries = 0; tries < 6; tries++) {
      const i = Math.min(S.length - 1, Math.floor(rng() * S.length));
      if (i === b.gi && S.length > 1) continue;
      pick = i;
      let busy = false;
      for (let k = 0; k < state.n && !busy; k++) {
        const m = state.a[k];
        if (m === a || !m.alive) continue;
        // Bots spread over the points; in a team, also away from where a mate already is.
        if (m.bot && m.bot.gk === BOT_GK_SEARCH && m.bot.gi === i) busy = true;
        if (!bot_mate(state, a, m)) continue;
        const dx = m.b.x - S[i][0];
        const dz = m.b.z - S[i][2];
        if (dx * dx + dz * dz < 25) busy = true;
      }
      if (!busy) break;
    }
    if (pick >= 0) {
      const s = S[pick];
      // Not the very spot: two bots sent to one point at different times stand apart.
      if (bot_goTo(state, nav, a, s[0] + (rng() * 2 - 1) * 2.5, s[1], s[2] + (rng() * 2 - 1) * 2.5, BOT_GK_SEARCH)
        || bot_goTo(state, nav, a, s[0], s[1], s[2], BOT_GK_SEARCH)) {
        b.gi = pick;
        return true;
      }
    }
  }
  if (bot_pickCell(state, getWorld(state.map), nav, a, rng, false)) return true;
  const out = [0, 0, 0];
  if (navRandomPoint(nav, rng, out) >= 0 && bot_goTo(state, nav, a, out[0], out[1], out[2], BOT_GK_SEARCH)) {
    b.gi = -1;
    return true;
  }
  return false;
}

function bot_alert(b, t, kind, x, y, z) {
  b.hur = 1;
  b.alk = kind;
  b.alx = x;
  b.aly = y;
  b.alz = z;
  b.alT = t;
  if (b.gk === BOT_GK_SEARCH || b.gk === BOT_GK_ALERT || b.gk === BOT_GK_REST) bot_drop(b);
  b.wT = 0;
  b.rs = 0;
}

// Nobody in sight: what the ears and the radio say.
function bot_listen(state, slot, a, rng) {
  const b = a.bot;
  const t = state.t;
  const body = a.b;
  const since = BOT_THINK_EVERY * TICK_MS;
  if (a.by >= 0 && t - a.hurtT <= since) {
    const k = state.a[a.by];
    if (k.alive) {
      bot_alert(b, t, 3, k.b.x + (rng() - 0.5) * 3, k.b.y, k.b.z + (rng() - 0.5) * 3);
      return;
    }
  }
  if (b.alk === 3 && t - b.alT < 2500) return;
  let who = -1;
  let near = BOT_HEAR * BOT_HEAR;
  let down = -1;
  for (let i = 0; i < state.n; i++) {
    const v = state.a[i];
    if (v === a) continue;
    const dx = v.b.x - body.x;
    const dz = v.b.z - body.z;
    const d2 = dx * dx + dz * dz;
    if (mt_foe(state, a, v)) {
      // a shot carries by its weapon's noise (50 m as issued): a suppressor's about a third as far
      const shot = v.alive && t - v.shT <= 1000;
      const nf = shot ? 50 / wp_stats(v.lo, v.w).noise : 1;
      const e2 = d2 * nf * nf;
      if (shot && e2 < near) {
        near = e2;
        who = i;
      }
    } else if (!v.alive && t - v.dT <= since && d2 < 676) {
      down = i;
    }
  }
  if (who >= 0) {
    // Gunfire: some go and look, the nearer the likelier; the rest carry on. One choice per burst of noise.
    if (t >= b.dfT) {
      const d = Math.sqrt(near);
      let p = BOT_AGGR[bot_skillOf(state, a)] * (d < 12 ? 1.6 : d < 25 ? 1 : 0.5);
      // In a free-for-all the nearest gunfire is the nearest enemy known: most go after it. In a
      // team, when a mate already goes there the rest mostly keep searching (spread out).
      if (state.md === 1 && p < 0.75) p = 0.75;
      if (state.md !== 1 && bot_mateGoing(state, a, state.a[who].b.x, state.a[who].b.z)) p *= 0.35;
      if (state.md === 2) p = state.bm && (state.bm.ph === 2 || state.bm.bomb.c === slot || state.t < state.bm.pl.go) ? 0 : d < 14 ? p * 0.6 : 0;
      b.dfT = t + 2500 + rng() * 2500;
      if (rng() < p) {
        const v = state.a[who];
        bot_alert(b, t, 1, v.b.x + (rng() - 0.5) * 5, v.b.y, v.b.z + (rng() - 0.5) * 5);
      }
    }
  } else if (down >= 0 && (b.alk === 0 || t - b.alT > 4000) && rng() < 0.6) {
    const v = state.a[down];
    bot_alert(b, t, 2, v.dx, v.b.y, v.dz);
  }
}

// Nothing to fight and nothing heard: from search point to search point, in walks of some metres
// with a rest in shelter between them.
function bot_roamPlan(state, world, nav, slot, a, rng) {
  const b = a.bot;
  const t = state.t;
  b.md = BOT_ROAM;
  // An enemy is missing: a patrol becomes a hunt at once, and rests are short.
  const hunt = bot_missing(state, a);
  if (hunt && b.gk === BOT_GK_SEARCH && b.gc < 0) bot_drop(b);
  if (b.gk === BOT_GK_SEARCH) {
    const there = b.pi >= b.pn;
    if (!there && (b.wd < b.wn || hunt)) return;
    if (there && b.wd < 4) {
      // The point was a few steps from the last rest: no second rest on the same spot.
      bot_drop(b);
    } else {
      // There, or far enough for now: stop where it is sheltered and watch.
      b.rs = there ? 0 : 1;
      const sx = b.gx;
      const sy = b.gy;
      const sz = b.gz;
      if (bot_rest(state, world, nav, a, rng)) {
        b.sx = sx;
        b.sy0 = sy;
        b.sz = sz;
      } else {
        bot_drop(b);
        b.wT = t + BOT_WAIT_MIN + rng() * (BOT_WAIT_MAX - BOT_WAIT_MIN);
      }
      return;
    }
  }
  if (b.gk === BOT_GK_REST) {
    if (b.pi < b.pn) return;
    if (b.wT === 0) {
      b.wT = t + (hunt && b.rd > BOT_HUNT_REST ? BOT_HUNT_REST : b.rd);
      return;
    }
    if (hunt && b.wT > t + BOT_HUNT_REST) b.wT = t + BOT_HUNT_REST;
    // A wound closes before it walks on.
    if (t < b.wT || (a.hp < BOT_HEAL_HP && t - a.hurtT < 8000)) return;
    b.wT = 0;
    bot_drop(b);
    if (b.rs && bot_goTo(state, nav, a, b.sx, b.sy0, b.sz, BOT_GK_SEARCH)) return;
  }
  if (b.gk !== BOT_GK_NONE) bot_drop(b);
  if (t < b.wT) return;
  b.wT = 0;
  if (a.rlT === 0 && a.mg[0] < wp_stats(a.lo, 0).mag * 0.6) mt_reload(state, slot);
  if (b.wd >= b.wn && !hunt) {
    // After a fight or an alarm: first out of the open.
    b.rs = 0;
    if (bot_rest(state, world, nav, a, rng)) return;
  }
  if (!bot_pickSearch(state, nav, slot, a, rng)) {
    // No way from here (in the air, or off the graph): a step in any direction, then again.
    b.nT = t + 400;
    b.nd = rng() * 6.283;
  }
}

function bot_alertPlan(state, world, nav, slot, a, rng) {
  const b = a.bot;
  const t = state.t;
  const body = a.b;
  b.md = BOT_ALERT;
  const dx = b.alx - body.x;
  const dz = b.alz - body.z;
  const d2 = dx * dx + dz * dz;
  if (b.gk === BOT_GK_COVER) {
    // It was hit by somebody it does not see: down until the wound closes or somebody shows.
    if (b.pi < b.pn || (a.hp < 70 && t - a.hurtT < 5000)) return;
    bot_drop(b);
  }
  if (b.alk === 3 && a.hp < 55 && t - b.alT < 600 && bot_takeCover(state, world, nav, a, b.alx, b.aly + 1.5, b.alz)) return;
  if (d2 < 16 || (d2 < 196 && losClear(world, body.x, body.y + mt_eyeH(body), body.z, b.alx, b.aly + 1.2, b.alz))) {
    // The place is in view and nobody is there.
    b.alk = 0;
    bot_drop(b);
    b.wT = t + 400 + rng() * 800;
    return;
  }
  if (b.gk !== BOT_GK_ALERT || (b.pi >= b.pn && t - b.pT > 600)) {
    const fresh = b.gk !== BOT_GK_ALERT;
    const was = b.fk;
    b.fk = 0;
    // A mate already goes straight there: this one comes from the side.
    if (fresh && !was && bot_mateGoing(state, a, b.alx, b.alz)
      && bot_flankTo(state, nav, a, b.alx, b.aly, b.alz, (slot & 1) ? 1 : -1, 6 + rng() * 3, BOT_GK_ALERT)) return;
    if (!bot_goTo(state, nav, a, b.alx, b.aly, b.alz, BOT_GK_ALERT)) b.alk = 0;
  }
}

function bot_fightPlan(state, world, nav, slot, a, rng) {
  const b = a.bot;
  const t = state.t;
  const body = a.b;
  const skill = bot_skillOf(state, a);
  const st = wp_stats(a.lo, 0);
  b.md = BOT_FIGHT;
  const dx = b.lx - body.x;
  const dz = b.lz - body.z;
  const d = Math.sqrt(dx * dx + dz * dz);
  if (a.rlT === 0 && (a.mg[0] <= 0 || (!b.tv && a.mg[0] < st.mag * 0.4))) mt_reload(state, slot);
  // A reload or a wound: out of the enemy's sight, or at least away from it.
  if (a.rlT > 0 || a.hp < BOT_WEAK_HP) {
    if (b.gk !== BOT_GK_COVER) {
      if (!bot_takeCover(state, world, nav, a, b.lx, b.ly + 1.5, b.lz)) {
        b.gk = BOT_GK_HOLD;
        b.pn = 0;
      }
      b.cT = t + 1000;
    }
    return;
  }
  if (b.gk === BOT_GK_COVER) {
    if (t < b.kT || (!b.tv && a.hp < BOT_HEAL_HP && t - a.hurtT < 5000)) return;
    bot_drop(b);
    b.cT = 0;
    b.brT = t + 1500 + rng() * 2000;
  }
  // A duel that drags on: out of the line of fire for a moment, as anybody would (unless the
  // enemy has not even seen it).
  if (b.tv && t >= b.brT) {
    const foe = state.a[b.tg].bot;
    const hunted = !foe || foe.tg === slot || t - a.hurtT < 1500;
    b.brT = t + 600 + rng() * 800;
    if (hunted && rng() < BOT_BREAK[skill] && bot_takeCover(state, world, nav, a, b.lx, b.ly + 1.5, b.lz)) {
      b.kT = t + 1200 + rng() * 2000;
      b.cT = t + 1000;
      return;
    }
  }
  if (!b.tv && d < 2.5) {
    // It went where the enemy was last seen, and the enemy is not there.
    b.tg = -1;
    b.wd = 99;
    bot_drop(b);
    b.wT = t + 300 + rng() * 600;
    return;
  }
  if (b.fk) {
    // On the way round: on until the flank point, unless the enemy shows first.
    if (b.tv) {
      b.fk = 0;
      b.cT = 0;
    } else if (b.gk === BOT_GK_ENEMY && b.pi < b.pn) {
      b.gv = BOT_MEMORY_MS;
      return;
    } else {
      b.fk = 0;
      if (bot_goTo(state, nav, a, b.lx, b.ly, b.lz, BOT_GK_ENEMY)) {
        b.cT = t + 1500 + rng() * 1000;
        return;
      }
    }
  }
  if (t < b.cT && b.gk !== BOT_GK_NONE) {
    if (b.gk === BOT_GK_ENEMY && t - b.pT > 700) {
      const gx = b.gx - b.lx;
      const gz = b.gz - b.lz;
      if (gx * gx + gz * gz > 9 || b.pi >= b.pn) bot_goTo(state, nav, a, b.lx, b.ly, b.lz, BOT_GK_ENEMY);
    }
    return;
  }
  // Push or hold: by who is near, by health, by nerve.
  let mates = 0;
  for (let k = 0; k < state.n; k++) {
    const m = state.a[k];
    if (!m.alive || !bot_mate(state, a, m)) continue;
    const mx = m.b.x - body.x;
    const mz = m.b.z - body.z;
    if (mx * mx + mz * mz < 225) mates++;
  }
  const adv = mates + 1 - (b.ns > 1 ? b.ns : 1) + (a.hp - 60) / 40 + (BOT_AGGR[skill] - 0.5) * 2 + (rng() - 0.5);
  const lo = BOT_RANGE_MIN[st.snd];
  const hi = BOT_RANGE_MAX[st.snd];
  let push;
  if (b.tv) {
    push = d > hi || d > st.range * 0.85 || (d > lo + 2 && adv > 0.5);
  } else {
    // Out of sight: go after it only with the upper hand (in a free-for-all, unless hurt); else
    // watch where it went for a moment and then let it go.
    if (t - b.tvT > b.gv) {
      b.tg = -1;
      b.wd = 99;
      bot_drop(b);
      return;
    }
    push = state.md === 1 ? a.hp >= BOT_WEAK_HP : adv > BOT_CHASE;
  }
  // The bomb mode has a job to do: the carrier never goes after anybody, the rest only after somebody near, and
  // nobody before the attack goes in.
  if (push && state.md === 2 && state.bm && state.bm.ph === 1) {
    const bm = state.bm;
    const wait = bm.pl && t < bm.pl.go;
    if (bm.bomb.s === 0 && bm.bomb.c === slot) push = false;
    else if (!b.tv) push = d < (wait ? 6 : 13);
    else if (wait) push = d < 10;
  }
  // Out of sight, now and then a flank instead of the straight way; always when a mate is already
  // going straight at the same place.
  if (push && !b.tv && (bot_mateGoing(state, a, b.lx, b.lz) || rng() < BOT_FLANK[skill] * (0.5 + b.pr))
    && bot_flankTo(state, nav, a, b.lx, b.ly, b.lz, rng() < 0.5 ? -1 : 1, 7 + rng() * 4, BOT_GK_ENEMY)) {
    b.gv = BOT_MEMORY_MS;
    b.hur = 1;
  } else if (push && bot_goTo(state, nav, a, b.lx, b.ly, b.lz, BOT_GK_ENEMY)) {
    b.cT = t + 700 + rng() * 900;
    b.gv = BOT_MEMORY_MS;
  } else {
    b.gk = BOT_GK_HOLD;
    b.pn = 0;
    b.cT = t + 600 + rng() * 800;
    if (b.tv || b.gv >= BOT_MEMORY_MS) b.gv = 1500 + rng() * 2000;
  }
}

function bot_think(state, world, nav, slot, a, rng) {
  const b = a.bot;
  const t = state.t;
  const body = a.b;
  const skill = bot_skillOf(state, a);
  const eye = bot_eye(a);
  const ex = eye[0];
  const ey = eye[1];
  const ez = eye[2];
  const fx = -Math.sin(a.yw);
  const fz = -Math.cos(a.yw);
  let best = -1;
  let bestS = 1e9;
  let bestHigh = 0;
  let seen = 0;
  const sights = bot_sights(state)[state.md === 1 ? 0 : a.team];
  for (let i = 0; i < state.n; i++) {
    const v = state.a[i];
    if (!v.alive || !mt_foe(state, a, v) || t < v.pT) continue;
    const vb = v.b;
    const dx = vb.x - ex;
    const dz = vb.z - ez;
    const h2 = dx * dx + dz * dz;
    if (h2 > BOT_SIGHT * BOT_SIGHT) continue;
    const d = Math.sqrt(h2);
    const tracked = i === b.tg && t - b.tvT < 1000;
    if (!tracked && d > BOT_NEAR) {
      if (dx * fx + dz * fz < BOT_FOV[skill] * d) continue;
      if (d > BOT_FAR_SKIP && rng() * d > BOT_FAR_SKIP) continue;
    }
    const eh = mt_eyeH(vb);
    // Down behind low cover it still knows it can rise and see its target.
    const oy = i === b.tg && b.lc && t - b.tvT < 1500 ? body.y + EYE_H : ey;
    let high = 0;
    if (!losClear(world, ex, oy, ez, vb.x + v.lnx * 0.5, vb.y + eh * 0.7, vb.z + v.lnz * 0.5)) {
      if (!losClear(world, ex, oy, ez, vb.x + v.lnx, vb.y + eh, vb.z + v.lnz)) continue;
      high = 1;
    }
    seen++;
    sights[i] = t;
    let s = d;
    if (i === b.tg) s *= 0.7;
    if (i === a.by && t - a.hurtT < 2000) s *= 0.6;
    if (s < bestS) {
      bestS = s;
      best = i;
      bestHigh = high;
    }
  }
  b.ns = seen;
  if (best >= 0) {
    const v = state.a[best];
    if (best !== b.tg || t - b.tvT > 1500) {
      // A new contact: the reaction time runs before the first shot. Turning from one enemy in
      // view to the next takes less than being surprised.
      let r = (BOT_REACT_MIN + rng() * (BOT_REACT_MAX - BOT_REACT_MIN)) * BOT_REACT[skill] * (0.85 + 0.3 * b.pr) * (bot_clutch(state, a) ? BOT_CLUTCH_REACT : 1);
      if (b.tg >= 0 && b.tv) r *= 0.45;
      else if (t - b.alT < 3000) r *= 0.8;
      if (state.off && state.md !== 1 && state.hm[a.team] > 0) r *= BOT_TEAM_REACT;
      b.t0 = t;
      b.fT = t + r;
      b.bn = 0;
      b.bT = 0;
      b.eT = 0;
      b.cT = 0;
      b.gv = BOT_MEMORY_MS;
      b.brT = b.fT + 250 + rng() * 450;
      if (b.gk !== BOT_GK_COVER) bot_drop(b);
    } else if (!b.tv && b.fT < t + 150) {
      b.fT = t + 150;
    }
    b.tg = best;
    b.tv = 1;
    b.tvT = t;
    b.ah = bestHigh;
    b.lx = v.b.x;
    b.ly = v.b.y;
    b.lz = v.b.z;
    b.alk = 0;
  } else {
    b.tv = 0;
    const hurry = state.md === 2 && state.bm && (state.bm.ph === 2 || (a.team === state.bm.at && (state.bm.end - t < 35000 || state.bm.bomb.c === slot)));
    if (b.tg >= 0 && (!state.a[b.tg].alive || t - b.tvT > (hurry ? (state.bm.ph === 2 && a.team !== state.bm.at ? 700 : 1600) : BOT_MEMORY_MS + (b.fk ? 4000 : 0)))) {
      b.tg = -1;
      b.wd = 99;
      if (b.gk !== BOT_GK_COVER) bot_drop(b);
    }
    bot_listen(state, slot, a, rng);
  }
  if (b.alk && t - b.alT > BOT_ALERT_MS) b.alk = 0;
  if (b.tg >= 0) bot_fightPlan(state, world, nav, slot, a, rng);
  else if (b.alk) bot_alertPlan(state, world, nav, slot, a, rng);
  else if (state.md === 2) bot_bombPlan(state, world, nav, slot, a, rng);
  else bot_roamPlan(state, world, nav, slot, a, rng);
  bot_stance(state, world, a);
  bot_look(state, world, bot_grid(state, world, nav), a, slot);
}

// Standing still in a fight: low cover against the target (down between bursts, up to fire), and
// a lean out round whatever hides the target or the place it was last seen.
function bot_stance(state, world, a) {
  const b = a.bot;
  const t = state.t;
  const body = a.b;
  if (t < b.pcT) return;              // a look round a corner has its own lean
  b.lc = 0;
  const still = b.pi >= b.pn && body.on === 1 && t >= b.nT;
  if (b.tg < 0 || !still || a.rlT > 0 || a.hp < BOT_WEAK_HP) {
    if (b.ln) bot_setLean(a, 0, 0);
    return;
  }
  const v = state.a[b.tg];
  const ex = body.x;
  const ey = body.y + mt_eyeH(body);
  const ez = body.z;
  let px = b.lx;
  let py = b.ly + 1.3;
  let pz = b.lz;
  if (b.tv && v.alive) {
    const vb = v.b;
    px = vb.x;
    py = vb.y + mt_eyeH(vb) * 0.8;
    pz = vb.z;
    // Low cover: the target sees this body's head standing, not crouched.
    const vy = vb.y + mt_eyeH(vb);
    if (b.gk !== BOT_GK_ENEMY && losClear(world, vb.x, vy, vb.z, body.x, body.y + EYE_H + 0.05, body.z)
      && !losClear(world, vb.x, vy, vb.z, body.x, body.y + 1.2, body.z)) {
      b.lc = 1;
      if (b.ln) bot_setLean(a, 0, 0);
      return;
    }
  }
  if (losClear(world, ex, ey, ez, px, py, pz)) {
    if (b.ln) bot_setLean(a, 0, 0);
    return;
  }
  const yaw = Math.atan2(-(px - ex), -(pz - ez));
  const c = Math.cos(yaw) * MT_LEAN_OFF;
  const s = Math.sin(yaw) * MT_LEAN_OFF;
  for (let k = 0; k < 2; k++) {
    const side = k === 0 ? b.ls : -b.ls;
    if (!bot_leanRoom(world, ex, ey, ez, yaw, side)) continue;
    if (losClear(world, ex + c * side, ey, ez - s * side, px, py, pz)) {
      b.ls = side;
      bot_setLean(a, side, yaw);
      return;
    }
  }
  if (b.ln) bot_setLean(a, 0, 0);
}

// Where the view wants to point, and one tick of turning toward it.
function bot_aim(state, slot, a, dt, rng) {
  const b = a.bot;
  const t = state.t;
  const body = a.b;
  const skill = bot_skillOf(state, a);
  const eye = bot_eye(a);
  const ex = eye[0];
  const ey = eye[1];
  const ez = eye[2];
  let wy = a.yw;
  let wp = 0;
  let onTarget = false;
  if (t < b.pcT) {
    // A look round the corner it is at.
    wy = b.pcY;
  } else if (b.tg >= 0) {
    const v = state.a[b.tg];
    if (b.tv && v.alive) {
      // Between two thinks the eye follows the target itself (and its head, when it leans out).
      const vb = v.b;
      const lead = BOT_LEAD[skill];
      const eh = mt_eyeH(vb);
      const lean = b.ah ? 1 : 0.5;
      const dx = vb.x + v.lnx * lean + vb.vx * lead - ex;
      const dz = vb.z + v.lnz * lean + vb.vz * lead - ez;
      const dy = vb.y + (b.ah ? eh : eh * BOT_AIM_H[skill]) - ey;
      const h = Math.sqrt(dx * dx + dz * dz) + 1e-6;
      b.lx = vb.x;
      b.ly = vb.y;
      b.lz = vb.z;
      b.td = Math.sqrt(h * h + dy * dy);
      if (t >= b.eT) {
        const own = Math.sqrt(body.vx * body.vx + body.vz * body.vz);
        const cross = Math.abs(vb.vx * dz - vb.vz * dx) / (h * h);
        const near = 0.75 + 4 / h;
        let sg = BOT_SIGMA[skill] * (near > 1.5 ? 1.5 : near) * (1 + 0.5 * own / SPEED_WALK)
          * (0.4 + 0.6 * Math.exp(-(t - b.t0) / (1000 * BOT_SETTLE[skill]))) + BOT_TRACK[skill] * cross;
        if (t - a.hurtT < 1000) sg *= 1.3;
        b.ux = b.ux * 0.6 + bot_gauss(rng) * sg * 0.8;
        b.uy = b.uy * 0.6 + bot_gauss(rng) * sg * 0.5;
        if (b.eT === 0) {
          b.ux = bot_gauss(rng) * sg;
          b.uy = bot_gauss(rng) * sg * 0.6;
          b.ex = b.ux;
          b.ey = b.uy;
        }
        b.eT = t + 180 + rng() * 240;
      }
      const k = dt * 6 < 1 ? dt * 6 : 1;
      b.ex += (b.ux - b.ex) * k;
      b.ey += (b.uy - b.ey) * k;
      wy = Math.atan2(-dx, -dz) + b.ex;
      wp = Math.atan2(dy, h) + b.ey;
      onTarget = true;
    } else {
      const dx = b.lx - ex;
      const dz = b.lz - ez;
      wy = Math.atan2(-dx, -dz);
      wp = Math.atan2(b.ly + 1.2 - ey, Math.sqrt(dx * dx + dz * dz) + 1e-6);
    }
  } else if (b.alk === 3 && t - b.alT < 2500) {
    const dx = b.alx - ex;
    const dz = b.alz - ez;
    wy = Math.atan2(-dx, -dz);
  } else if (b.pi < b.pn) {
    // Walking: the eye goes where the feet go, with a glance aside now and then.
    let k = b.pi * 3;
    let dx = b.p[k] - ex;
    let dz = b.p[k + 2] - ez;
    if (dx * dx + dz * dz < 2.25 && b.pi + 1 < b.pn) {
      k += 3;
      dx = b.p[k] - ex;
      dz = b.p[k + 2] - ez;
    }
    const h = Math.sqrt(dx * dx + dz * dz);
    if (h > 0.2) {
      wy = Math.atan2(-dx, -dz);
      wp = Math.atan2(b.p[k + 1] + 1.4 - ey, h + 2);
    }
    if (t >= b.glT) {
      b.gl = bot_glance(state, a, wy, rng);
      b.glE = t + 350 + rng() * 450;
      b.glT = b.glE + 1200 + rng() * 2600;
    }
    if (t < b.glE) wy += b.gl;
  } else {
    // Standing: look about; at a rest, about the side that is open.
    if (t >= b.syT) {
      b.sy = b.gk === BOT_GK_REST ? mx_wrap(b.ry + (rng() * 2 - 1) * 1.1) : mx_wrap(a.yw + (rng() * 2 - 1) * 1.8);
      b.syT = t + 600 + rng() * 900;
    }
    wy = b.sy;
  }
  const k = BOT_TURN[skill] * dt < 1 ? BOT_TURN[skill] * dt : 1;
  const most = BOT_TURN_MAX[skill] * dt;
  const gy = mx_angDiff(a.yw, wy);
  const gp = wp - a.pt;
  let sy = gy * k;
  let sp = gp * k;
  if (sy > most) sy = most; else if (sy < -most) sy = -most;
  if (sp > most) sp = most; else if (sp < -most) sp = -most;
  a.yw = mx_wrap(a.yw + sy);
  a.pt += sp;
  if (a.pt > 1.4) a.pt = 1.4; else if (a.pt < -1.4) a.pt = -1.4;
  b.cv = onTarget ? Math.sqrt((gy - sy) * (gy - sy) + (gp - sp) * (gp - sp)) : 9;
}

// A step of 0.8 m that way ends on ground at about this height, with room to stand.
function bot_canStep(world, body, dx, dz) {
  const x = body.x + dx * 0.8;
  const z = body.z + dz * 0.8;
  const g = groundY(world, x, z, body.y + STEP_H, BODY_R);
  return Math.abs(g - body.y) < 0.5 && bodyFits(world, x, g, z, BODY_R, BODY_H);
}

// It has reached a point of its way, and the next point is b.p[k]. At a sharp turn now and then:
// a stop of about half a second to look round the corner, leaning that way when there is room.
// True when it stops.
function bot_corner(state, world, a, k, rng) {
  const b = a.bot;
  const t = state.t;
  const p = b.p;
  // A way round a box turns in two short steps: the legs on each side are taken two points long
  // when one is short.
  let ax = p[k - 3] - p[k - 6];
  let az = p[k - 1] - p[k - 4];
  if (ax * ax + az * az < 2.25 && k >= 9) {
    ax = p[k - 3] - p[k - 9];
    az = p[k - 1] - p[k - 7];
  }
  let bx = p[k] - p[k - 3];
  let bz = p[k + 2] - p[k - 1];
  if (bx * bx + bz * bz < 4 && k + 3 < b.pn * 3) {
    bx = p[k + 3] - p[k - 3];
    bz = p[k + 5] - p[k - 1];
  }
  if (ax * ax + az * az < 2.25 || bx * bx + bz * bz < 4) return false;
  const ya = Math.atan2(-ax, -az);
  const yb = Math.atan2(-bx, -bz);
  const turn = mx_angDiff(ya, yb);
  if (turn < BOT_CORNER_TURN && turn > -BOT_CORNER_TURN) return false;
  b.pcN = t + 3000 + rng() * 4000;
  if (rng() >= BOT_CORNER[b.md === BOT_ALERT ? 1 : 0]) return false;
  b.pcT = t + 350 + rng() * 450;
  b.pcY = yb;
  b.bdT = b.pcT;
  // a turn to the left (the yaw grows) is looked round leaning left
  const side = turn > 0 ? -1 : 1;
  const body = a.b;
  if (bot_leanRoom(world, body.x, body.y + mt_eyeH(body), body.z, yb, side)) bot_setLean(a, side, yb);
  return true;
}

function bot_move(state, world, nav, slot, a, dt, rng) {
  const b = a.bot;
  const t = state.t;
  const body = a.b;
  const st = wp_stats(a.lo, a.w);
  let mvx = 0;
  let mvz = 0;
  let sprint = false;
  let crouch = t < b.cr;
  const fight = b.md === BOT_FIGHT && b.tg >= 0;
  if (fight && b.gk === BOT_GK_ENEMY && b.tv && b.td < BOT_RANGE_MIN[st.snd]) {
    // Near enough: no walking into the muzzle.
    b.gk = BOT_GK_HOLD;
    b.pn = 0;
    b.fk = 0;
  }
  if (t < b.pcT) {
    // Stopped at a corner to look round it.
  } else if (t < b.nT) {
    mvx = Math.cos(b.nd);
    mvz = Math.sin(b.nd);
  } else if (b.pi < b.pn) {
    let k = b.pi * 3;
    let dx = b.p[k] - body.x;
    let dz = b.p[k + 2] - body.z;
    let d2 = dx * dx + dz * dz;
    if (d2 < BOT_REACH2 && body.on && Math.abs(b.p[k + 1] - body.y) < 0.6) {
      b.pi++;
      b.bd = 1e6;
      b.bdT = t;
      b.sk = 0;
      if (b.pi < b.pn) {
        k = b.pi * 3;
        dx = b.p[k] - body.x;
        dz = b.p[k + 2] - body.z;
        d2 = dx * dx + dz * dz;
        if (!fight && b.pi >= 2 && t >= b.pcN && bot_corner(state, world, a, k, rng)) {
          mvx = 0;
          mvz = 0;
          k = -1;
        }
      }
    }
    if (k < 0) {
      // the look round the corner begins
    } else if (b.pi < b.pn) {
      const d = Math.sqrt(d2);
      if (d > 1e-4) {
        mvx = dx / d;
        mvz = dz / d;
      }
      if (d < b.bd - 0.15) {
        b.bd = d;
        b.bdT = t;
      } else if (t - b.bdT > BOT_STUCK_MS) {
        // No nearer for a second: another way, then another goal, and a blind step to get free.
        b.sk++;
        if (b.sk > 2 || !bot_goTo(state, nav, a, b.gx, b.gy, b.gz, b.gk)) {
          bot_drop(b);
          b.sk = 0;
          b.cT = 0;
          b.wT = 0;
        }
        b.nT = t + 250;
        b.nd = rng() * 6.283;
      }
      // Sprint along legs that are level and long; never into a fight in view.
      sprint = Math.abs(b.p[k + 1] - body.y) < 0.35 && d > 2 && !crouch && (fight ? !(b.tv || b.td < 12) : b.hur === 1);
      if (b.gk === BOT_GK_COVER) sprint = d > 1.5;
      if (fight && b.tv && b.gk === BOT_GK_ENEMY && !sprint) {
        // Pushing a target in view: a weave, not a straight line.
        if (t >= b.sT) {
          b.sd = rng() < 0.5 ? -1 : 1;
          b.sT = t + 350 + rng() * 500;
        }
        const px = -mvz * b.sd;
        const pz = mvx * b.sd;
        if (bot_canStep(world, body, px, pz)) {
          mvx = mvx * 0.75 + px * 0.65;
          mvz = mvz * 0.75 + pz * 0.65;
        } else {
          b.sd = -b.sd;
        }
      }
    } else if ((b.gk === BOT_GK_COVER || b.gk === BOT_GK_REST) && b.cc) {
      crouch = true;
    }
  } else if ((b.gk === BOT_GK_COVER || b.gk === BOT_GK_REST) && b.cc) {
    crouch = true;
  } else if (fight && b.gk === BOT_GK_HOLD) {
    // Holding: never a standing target. Sideways to the enemy, in short moves; back when too near,
    // or when reloading or hurt with no cover to go to. Still while leaning out, behind low cover,
    // and while holding the angle where a target went out of sight.
    const tx = b.lx - body.x;
    const tz = b.lz - body.z;
    const td = Math.sqrt(tx * tx + tz * tz);
    const back = a.rlT > 0 || a.hp < BOT_WEAK_HP;
    if (t >= b.sT) {
      const fire = t - a.hurtT < 2000 || (b.tv && t - state.a[b.tg].shT < 600);
      const r = rng();
      if (!b.tv && !back) {
        b.sd = 0;
        if (r < BOT_ANGLE_CROUCH[bot_skillOf(state, a)]) b.cr = t + 900 + rng() * 1200;
        b.sT = t + 700 + rng() * 600;
      } else {
        if (fire) b.sd = r < 0.5 ? -1 : 1;
        else b.sd = r < 0.1 ? 0 : (r < 0.55 ? -1 : 1);
        b.sT = t + 300 + rng() * 550;
        if (fire && !back && rng() < BOT_CROUCH[bot_skillOf(state, a)]) b.cr = t + 600 + rng() * 1000;
      }
    }
    if (back && td > 0.5) {
      let px = -tx / td * 0.85 - tz / td * b.sd * 0.5;
      let pz = -tz / td * 0.85 + tx / td * b.sd * 0.5;
      if (!bot_canStep(world, body, px, pz)) {
        px = -tz / td * (b.sd || 1);
        pz = tx / td * (b.sd || 1);
        if (!bot_canStep(world, body, px, pz)) {
          px = 0;
          pz = 0;
        }
      }
      mvx = px;
      mvz = pz;
    } else if (b.sd !== 0 && td > 0.5 && !b.ln && !b.lc) {
      let px = -tz / td * b.sd;
      let pz = tx / td * b.sd;
      if (td < BOT_RANGE_MIN[st.snd] * 0.6) {
        px = px * 0.7 - tx / td * 0.7;
        pz = pz * 0.7 - tz / td * 0.7;
      }
      if (!bot_canStep(world, body, px, pz)) {
        b.sd = -b.sd;
        px = -px;
        pz = -pz;
        if (!bot_canStep(world, body, px, pz)) {
          px = 0;
          pz = 0;
          b.sT = t + 200;
        }
      }
      mvx = px;
      mvz = pz;
    }
  }
  if (fight && b.lc) {
    // Behind low cover: down while it waits (reaction, the pause between bursts, a reload), up to fire.
    crouch = t < b.fT - 250 || t < b.bT - 200 || a.rlT > 0;
  }
  // Team mates keep apart (in a free-for-all, everybody).
  for (let i = 0; i < state.n; i++) {
    const m = state.a[i];
    if (m === a || !m.alive || !(state.md === 1 || m.team === a.team)) continue;
    const sx = body.x - m.b.x;
    const sz = body.z - m.b.z;
    const s2 = sx * sx + sz * sz;
    if (s2 < BOT_APART * BOT_APART && s2 > 1e-6) {
      const s = Math.sqrt(s2);
      const w = (BOT_APART - s) / BOT_APART;
      mvx += sx / s * w;
      mvz += sz / s * w;
    }
  }
  const len = Math.sqrt(mvx * mvx + mvz * mvz);
  if (len > 1) {
    mvx /= len;
    mvz /= len;
  }
  // A lean is for standing at a corner: walking on ends it.
  if (b.ln && len > 0.3 && t >= b.pcT) bot_setLean(a, 0, 0);
  const ads = fight && b.tv && t >= b.fT - 300 && (b.td > 10 || crouch) ? 1 : 0;
  b.ad = ads;
  const sy = Math.sin(a.yw);
  const cy = Math.cos(a.yw);
  const c = bot_cmd;
  c.mx = mvx * cy - mvz * sy;
  c.mz = -(mvx * sy + mvz * cy);
  c.yaw = a.yw;
  c.crouch = crouch;
  c.sprint = sprint && !ads;
  c.ads = ads === 1;
  // Nothing known about: a patrol's pace, not a walk to the bus.
  c.scale = b.md === BOT_ROAM && !b.hur ? st.scale * BOT_PATROL : st.scale;
  stepBody(world, body, c, dt);
  a.fl = (body.cr > 0.5 ? 1 : 0) | (body.spr ? 2 : 0) | (ads ? 4 : 0) | (body.on ? 8 : 0) | (b.ln < 0 ? 16 : b.ln > 0 ? 32 : 0) | (fight && b.tv && t >= b.fT - 350 ? 64 : 0);
  if (body.spr) a.sprT = state.t;
  // Standing in the open is how a bot dies: after a while, anything else.
  const v2 = body.vx * body.vx + body.vz * body.vz;
  if (v2 < 0.09) b.idle += dt * 1000;
  else b.idle = 0;
  if (b.gk === BOT_GK_SEARCH) b.wd += Math.sqrt(v2) * dt;
  if (b.idle > BOT_IDLE_MS && !((b.gk === BOT_GK_COVER || b.gk === BOT_GK_REST) && b.pi >= b.pn)) {
    b.idle = 0;
    bot_drop(b);
    b.wT = 0;
    b.cT = 0;
    if (fight && !b.tv) b.tg = -1;
  }
}

// A team mate stands in the line of fire.
function bot_mateInLine(state, a, ox, oy, oz, dx, dy, dz, reach) {
  if (state.md === 1) return false;
  for (let i = 0; i < state.n; i++) {
    const m = state.a[i];
    if (!m.alive || !bot_mate(state, a, m)) continue;
    const px = m.b.x - ox;
    const py = m.b.y + 1 - oy;
    const pz = m.b.z - oz;
    const along = px * dx + py * dy + pz * dz;
    if (along < 0.3 || along > reach) continue;
    const qx = px - dx * along;
    const qy = py - dy * along;
    const qz = pz - dz * along;
    if (qx * qx + qz * qz < 0.36 && qy * qy < 1.2) return true;
  }
  return false;
}

function bot_fire(state, slot, a, dt, rng) {
  const b = a.bot;
  const t = state.t;
  const body = a.b;
  const st = wp_stats(a.lo, a.w);
  b.bl = wp_bloomStep(st, b.bl, dt);
  if (b.tg < 0 || !b.tv || a.rlT > 0 || t < b.fT || t < b.bT) return;
  // out of a sprint the gun comes up first, as a person's does (match.js mt_shot)
  if (t - a.sprT < st.raise * 1000) return;
  if (!state.a[b.tg].alive) return;
  if (a.mg[a.w] <= 0) {
    mt_reload(state, slot);
    return;
  }
  const skill = bot_skillOf(state, a);
  if (b.td > st.range * 0.95 || b.cv > BOT_TOL[skill] + 0.25 / (b.td + 0.5)) return;
  // Down behind low cover it would only shoot the cover.
  if (b.lc && body.cr > 0.3) return;
  if (b.nf < t - TICK_MS) b.nf = t;
  if (t < b.nf) return;
  const cp = Math.cos(a.pt);
  const sp = Math.sin(a.pt);
  const sy = Math.sin(a.yw);
  const cy = Math.cos(a.yw);
  const fx = -sy * cp;
  const fy = sp;
  const fz = -cy * cp;
  const eye = bot_eye(a);
  const ox = eye[0];
  const oy = eye[1];
  const oz = eye[2];
  if (bot_mateInLine(state, a, ox, oy, oz, fx, fy, fz, b.td)) {
    b.sT = 0;
    return;
  }
  // right (cy, 0, -sy), up = right x forward
  const ux = sy * sp;
  const uy = cp;
  const uz = cy * sp;
  let fired = 0;
  while (t >= b.nf && fired < 2 && a.mg[a.w] > 0) {
    if (b.bn <= 0) {
      // A new burst: longer when near.
      if (st.burst > 1) b.bn = st.burst;
      else if (st.mode === 'single') b.bn = 1 + Math.floor(rng() * 2);
      else if (st.pellets > 1) b.bn = 1 + Math.floor(rng() * 2);
      else if (b.td < 8) b.bn = 6 + Math.floor(rng() * 6);
      else if (b.td < 20) b.bn = 3 + Math.floor(rng() * 4);
      else b.bn = 2 + Math.floor(rng() * 3);
    }
    mt_botRound(state, slot);
    const speed = Math.sqrt(body.vx * body.vx + body.vy * body.vy + body.vz * body.vz);
    const mult = wp_spreadMult(st, b.bl, b.ad, body.cr, speed);
    for (let p = 0; p < st.pellets; p++) {
      wp_spreadOffset(st, mult, b.ad, rng(), rng(), rng(), bot_off);
      let dx = fx + cy * bot_off[0] + ux * bot_off[1];
      let dy = fy + uy * bot_off[1];
      let dz = fz - sy * bot_off[0] + uz * bot_off[1];
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      dx *= inv;
      dy *= inv;
      dz *= inv;
      mt_fire(state, slot, ox, oy, oz, dx, dy, dz, p);
    }
    b.bl += st.recoil;
    if (b.bl > 50) b.bl = 50;
    fired++;
    b.bn--;
    if (st.mode === 'single') {
      // A finger, not a motor: a single-shot weapon is fired a few times a second at most.
      b.nf = t + Math.max(st.shotMs, 240 + rng() * 220);
    } else if (st.pellets > 1) {
      // A bot has no camera kick. Allow it time to recover between shells.
      b.nf = t + Math.max(st.shotMs, 350);
    } else {
      b.nf += st.shotMs;
    }
    if (b.bn <= 0) {
      b.bT = t + (st.burstPause * 1000 + 220 + rng() * 420) * BOT_PAUSE[skill];
      break;
    }
  }
}

// ---- the bomb mode (bomb.js) -----------------------------------------------------------------------------
// The attackers split and rush both sites at once; one of them plants, and then they all watch the bomb from round
// about. The defenders hold both sites, with one between; those who hear that a site is hit come
// over, and after a plant they go back in together and one defuses while the rest cover.
//
// state.bm.pl (made when the round starts): { site (the one the bomb goes to), go (when they go in: at once), hot (the site the defenders rotate to,
//   -1), hotT, sw (the attackers changed their mind once) }
// state.bm.as[slot]: defenders: the site it holds (0 | 1), 2 between them; attackers: the one it rushes
// In a bot: us 1 while its hands are on the bomb; bp the post it holds, bq until when; bd2 a delay of its own

const BOT_POSTS = 7;
const BOT_POST_NEAR = 3.5;
const BOT_POST_FAR = 15;
const BOT_ROTATE_MS = [4500, 3200, 2200, 1400, 1120];    // how long word of an attack takes to move them
const bot_postCache = {};

// For each site: sheltered places from which it is seen, the ground to plant on, and where an attack gathers.
function bot_posts(state, world, nav) {
  let pc = bot_postCache[state.map];
  if (pc) return pc;
  const sc = bot_mem(state, nav);
  const sites = bm_sites(state.map);
  const A = world.def.spawnsA[0];
  const B = world.def.spawnsB[0];
  pc = [];
  for (let s = 0; s < 2; s++) {
    const S = sites[s];
    const list = [];
    const plant = [];
    for (let i = 0; i < nav.n; i++) {
      if (nav.reg[i] !== nav.main || Math.abs(nav.y[i] - S[1]) > 5) continue;
      const dx = nav.x[i] - S[0];
      const dz = nav.z[i] - S[2];
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d < BM_SITE_R - 1 && Math.abs(nav.y[i] - S[1]) < 0.8) plant.push(i);
      if (d < BOT_POST_NEAR || d > BOT_POST_FAR) continue;
      if (!losClear(world, nav.x[i], nav.y[i] + 1.5, nav.z[i], S[0], S[1] + 0.7, S[2])) continue;
      const open = bot_open(sc, world, nav, i);
      list.push({ i, v: open + Math.abs(d - 9) * 0.25 });
    }
    list.sort((p, q) => p.v - q.v || p.i - q.i);
    const post = [];
    for (const far of [4.5, 2.2]) {
      for (let k = 0; k < list.length && post.length < BOT_POSTS; k++) {
        const i = list[k].i;
        let ok = true;
        for (let j = 0; j < post.length && ok; j++) {
          const dx = nav.x[i] - nav.x[post[j]];
          const dz = nav.z[i] - nav.z[post[j]];
          ok = dx * dx + dz * dz > far * far;
        }
        if (ok) post.push(i);
      }
    }
    if (!post.length) post.push(navNearest(nav, S[0], S[1], S[2]));
    if (!plant.length) plant.push(navNearest(nav, S[0], S[1], S[2]));
    // the place on the way in from which the site is not seen yet
    const way = [];
    const n = navPath(nav, A[0], A[1], A[2], S[0], S[1], S[2], way);
    let g = [A[0], A[1], A[2]];
    for (let k = n - 1; k > 0; k--) {
      const x = way[k * 3];
      const y = way[k * 3 + 1];
      const z = way[k * 3 + 2];
      const dx = x - S[0];
      const dz = z - S[2];
      if (dx * dx + dz * dz > 100 && !losClear(world, x, y + 1.5, z, S[0], S[1] + 1.2, S[2])) {
        g = [x, y, z];
        break;
      }
    }
    pc.push({ post, plant, gather: g });
  }
  // between the sites, on the defenders' side of the middle
  const mx = (sites[0][0] + sites[1][0]) / 2;
  const mz = (sites[0][2] + sites[1][2]) / 2;
  const m = navNearest(nav, mx * 0.7 + B[0] * 0.3, (sites[0][1] + sites[1][1]) / 2, mz * 0.7 + B[2] * 0.3);
  pc.push({ post: [m < 0 ? pc[0].post[0] : m], plant: [], gather: A });
  bot_postCache[state.map] = pc;
  return pc;
}

function bot_bombPlanNew(state, rng) {
  const bm = state.bm;
  const site = rng() < 0.5 ? 0 : 1;
  bm.pl = { site, go: state.t, hot: -1, hotT: 0, sw: 0, sus: [0, 0], calm: [0, 0], cl: [0, 0], cn: [0, 0], up: [], mv: [] };
  for (let i = 0; i < state.n; i++) { bm.pl.up.push(state.a[i].alive ? 1 : 0); bm.pl.mv.push(state.t - 60000); }
  const def = [];
  // the bomb's bots and every other one to its site, the rest to the other: nobody waits
  let k2 = bm.bomb.c >= 0 && state.a[bm.bomb.c].seat === 0 ? 1 : 0;
  for (let i = 0; i < state.n; i++) {
    bm.as[i] = 0;
    if (state.a[i].team === bm.at && state.a[i].seat === 0) bm.as[i] = i === bm.bomb.c ? site : k2++ & 1 ? 1 - site : site;
    if (state.a[i].team !== bm.at && state.a[i].alive) def.push(i);
  }
  for (let i = def.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    const h = def[i];
    def[i] = def[j];
    def[j] = h;
  }
  const first = rng() < 0.5 ? 0 : 1;
  for (let k = 0; k < def.length; k++) bm.as[def[k]] = k === 4 ? (rng() < 0.6 ? 2 : first) : (k & 1 ? 1 - first : first);
}

function bot_dist2(a, x, z) {
  return (a.b.x - x) * (a.b.x - x) + (a.b.z - z) * (a.b.z - z);
}

// Where the defenders think the attack is (pl.sus, per site): attackers seen, their shots heard, mates who fell. A site
// that a defender watches and where nothing happens grows calm (pl.calm, seconds), and then it is likely the other one.
function bot_bombGuess(state, sites, sights, cnt) {
  const bm = state.bm;
  const pl = bm.pl;
  const t = state.t;
  const loud = [0, 0];
  const held = [0, 0];
  for (let i = 0; i < state.n; i++) {
    const a = state.a[i];
    const was = pl.up[i];
    pl.up[i] = a.alive ? 1 : 0;
    const s = bot_dist2(a, sites[0][0], sites[0][2]) < bot_dist2(a, sites[1][0], sites[1][2]) ? 0 : 1;
    const d2 = bot_dist2(a, sites[s][0], sites[s][2]);
    if (a.team !== bm.at) {
      if (was && !a.alive && d2 < 900) pl.sus[s] += 2;
      if (a.alive && d2 < 260) held[s]++;
    } else if (a.alive && d2 < 1225) {
      if (t - (sights[i] || -1e7) < 1500) loud[s] += 0.5;
      else if (t - a.shT < 900 && bot_bombHeard(state, a)) loud[s] += 0.35;
    }
  }
  for (let s = 0; s < 2; s++) {
    const on = cnt[s] > 0 || loud[s] > 0;
    pl.calm[s] = on ? 0 : held[s] ? Math.min(20, pl.calm[s] + 0.5) : Math.max(0, pl.calm[s] - 0.7);
    pl.sus[s] = Math.min(5, (pl.sus[s] + loud[s]) * (on ? 1 : held[s] ? 0.88 : 0.97));
  }
}

function bot_bombHeard(state, a) {
  for (let i = 0; i < state.n; i++) {
    const m = state.a[i];
    if (m.alive && m.team !== a.team && bot_dist2(m, a.b.x, a.b.z) < BOT_HEAR * BOT_HEAR) return true;
  }
  return false;
}

// The site a defender should be at: not all at one while the other is open, the last one alive at the likelier one, and
// to the fight when it is clear where it is. It does not change its mind more than once in a few seconds.
function bot_bombDefend(state, slot, a, site, sites, skill) {
  const bm = state.bm;
  const pl = bm.pl;
  const t = state.t;
  if (t - pl.mv[slot] < 5000) return site;
  const at = [0, 0];
  let low = true;
  for (let i = 0; i < state.n; i++) {
    const m = state.a[i];
    if (i === slot || !m.alive || m.team !== a.team) continue;
    if (m.seat !== 0) {
      // a person goes where they like: they hold the site they stand at
      for (let s = 0; s < 2; s++) if (bot_dist2(m, sites[s][0], sites[s][2]) < 324) at[s]++;
    } else if (bm.as[i] === 0 || bm.as[i] === 1) {
      at[bm.as[i]]++;
      if (bm.as[i] === site && i < slot) low = false;
    }
  }
  const score = (s) => pl.sus[s] - pl.calm[s] * 0.13;
  if (site > 1) {
    if (at[0] && at[1] && Math.abs(score(0) - score(1)) < 1) return site;
    return !at[0] ? 0 : !at[1] ? 1 : score(0) > score(1) ? 0 : 1;
  }
  const o = 1 - site;
  const more = score(o) - score(site);
  const slow = (4 - skill) * 0.15 + a.bot.pr * 0.4;
  if (!at[site] && !at[o]) return more > 0.8 + slow ? o : site;
  if (!at[o]) return (low && pl.sus[site] < 1.5) || more > 1 ? o : site;
  if (!at[site]) return more > 2 + slow ? o : site;
  return more > 1.4 + slow ? o : site;
}

// Once a tick: what each side has learned.
function bot_bombTeam(state, world, nav, rng) {
  const bm = state.bm;
  const t = state.t;
  if (!bm.pl) bot_bombPlanNew(state, rng);
  if (bm.ph === 1 || bm.ph === 2) bot_bombClutch(state, rng);
  if (state.tk % 10 !== 0 || bm.ph !== 1) return;
  const pl = bm.pl;
  const sites = bm_sites(state.map);
  const sights = bot_sights(state)[1 - bm.at];
  // the defenders: two attackers, or the bomb, seen near a site
  const cnt = [0, 0];
  let alive = 0;
  for (let i = 0; i < state.n; i++) {
    const a = state.a[i];
    if (a.team !== bm.at) continue;
    if (!a.alive) continue;
    alive++;
    if (t - (sights[i] || -1e7) > 2500) continue;
    const w = bm.bomb.c === i ? 2 : 1;
    const d0 = bot_dist2(a, sites[0][0], sites[0][2]);
    const d1 = bot_dist2(a, sites[1][0], sites[1][2]);
    const s = d0 < d1 ? 0 : 1;
    if (Math.min(d0, d1) < 400) cnt[s] += w;
  }
  bot_bombGuess(state, sites, sights, cnt);
  const hot = cnt[0] >= 2 && cnt[0] > cnt[1] ? 0 : cnt[1] >= 2 && cnt[1] > cnt[0] ? 1 : -1;
  if (hot >= 0 && hot !== pl.hot) {
    pl.hot = hot;
    pl.hotT = t;
  } else if (hot < 0 && pl.hot >= 0 && t - pl.hotT > 16000) pl.hot = -1;
  // a person carries the bomb: the others follow to the site that person makes for
  const c = bm.bomb.c;
  if (c >= 0 && state.a[c].seat !== 0) {
    const near = bot_dist2(state.a[c], sites[0][0], sites[0][2]) < 225 ? 0 : bot_dist2(state.a[c], sites[1][0], sites[1][2]) < 225 ? 1 : -1;
    if (near >= 0) {
      pl.site = near;
    }
  }
  // few left, or little time: all that are left go where the bomb goes
  if (!pl.sw && (alive <= 2 || bm.end - t < 40000)) {
    pl.sw = 1;
    const c2 = bm.bomb.c;
    if (c2 >= 0 && state.a[c2].seat === 0) pl.site = bm.as[c2] === 1 ? 1 : 0;
    for (let i = 0; i < state.n; i++) if (state.a[i].team === bm.at) bm.as[i] = pl.site;
  }
}

// To a nav node (or near the point) and stay there, looking along ry.
function bot_bombGo(state, nav, a, x, y, z, ry, run, low) {
  const b = a.bot;
  b.hur = run ? 1 : 0;
  b.ry = ry;
  b.cc = low ? 1 : 0;
  const dx = b.gx - x;
  const dz = b.gz - z;
  if (b.gk === BOT_GK_REST && dx * dx + dz * dz < 0.25 && b.pn > 0) return true;
  if (bot_dist2(a, x, z) < 0.2) {
    b.gk = BOT_GK_REST;
    b.gx = x;
    b.gy = y;
    b.gz = z;
    b.pn = 1;
    b.pi = 1;
    return true;
  }
  return bot_goTo(state, nav, a, x, y, z, BOT_GK_REST);
}

// A post of a site that nobody of its side holds; kept for a while, then maybe another.
function bot_bombPost(state, slot, a, pc, site, rng) {
  const b = a.bot;
  const t = state.t;
  const n = pc[site].post.length;
  if (b.bs === site && b.bp >= 0 && b.bp < n && t < b.bq) return pc[site].post[b.bp];
  let pick = -1;
  for (let tries = 0; tries < 8; tries++) {
    const k = Math.min(n - 1, Math.floor(rng() * n));
    let busy = false;
    for (let i = 0; i < state.n && !busy; i++) {
      const m = state.a[i];
      busy = m !== a && m.alive && m.bot && m.team === a.team && m.bot.bs === site && m.bot.bp === k;
    }
    pick = k;
    if (!busy) break;
  }
  b.bs = site;
  b.bp = pick;
  // nobody grows roots: a defender looks from another place every few seconds, one on its own sooner still
  const bm = state.bm;
  if (bm.ph === 1 && a.team !== bm.at) {
    let mates = 0;
    for (let i = 0; i < state.n; i++) if (i !== slot && state.a[i].alive && state.a[i].team === a.team && state.a[i].bot && state.a[i].bot.bs === site) mates++;
    b.bq = t + (mates ? 6000 + rng() * 7000 : 4000 + rng() * 3500);
  } else b.bq = t + 12000 + rng() * 16000;
  return pc[site].post[pick];
}

function bot_bombHold(state, nav, slot, a, pc, site, look, run, rng) {
  const i = bot_bombPost(state, slot, a, pc, site, rng);
  const ry = Math.atan2(-(look[0] - nav.x[i]), -(look[2] - nav.z[i]));
  bot_bombGo(state, nav, a, nav.x[i], nav.y[i], nav.z[i], ry, run, (a.bot.bp & 1) === 0 && a.bot.pr > 0.35);
}

// Beside somebody whose hands are full: a place a few steps from the point, between it and where the danger is likely to
// come from, each helper its own side of it, looking outward. `who`: the one with the hands; far: how far out.
function bot_bombGuard(state, world, nav, slot, a, x, y, z, who, far, home) {
  let nth = 0;
  for (let i = 0; i < slot; i++) {
    const m = state.a[i];
    if (i !== who && m.alive && m.seat === 0 && m.team === a.team) nth++;
  }
  // the danger: the enemy seen last, else the way they come from
  const sights = bot_sights(state)[a.team];
  let dx = home[0] - x;
  let dz = home[2] - z;
  let last = state.t - 9000;
  for (let i = 0; i < state.n; i++) {
    const m = state.a[i];
    if (!m.alive || m.team === a.team || !(sights[i] > last)) continue;
    last = sights[i];
    dx = m.b.x - x;
    dz = m.b.z - z;
  }
  const base = Math.atan2(dz, dx) + (nth & 1 ? 1 : -1) * Math.ceil(nth / 2) * 1.5;
  let best = -1;
  let bestV = 1e9;
  for (let k = 0; k < 6; k++) {
    const ang = base + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * 0.55;
    const gx = x + Math.cos(ang) * far;
    const gz = z + Math.sin(ang) * far;
    const i = navNearest(nav, gx, y, gz);
    if (i < 0 || nav.reg[i] !== nav.main || Math.abs(nav.y[i] - y) > 1.5) continue;
    const off = Math.sqrt((nav.x[i] - gx) * (nav.x[i] - gx) + (nav.z[i] - gz) * (nav.z[i] - gz));
    const d = Math.sqrt((nav.x[i] - x) * (nav.x[i] - x) + (nav.z[i] - z) * (nav.z[i] - z));
    if (d < 1.2 || !losClear(world, nav.x[i], nav.y[i] + 1.3, nav.z[i], x, y + 0.8, z)) continue;
    const v = off + k * 0.5;
    if (v < bestV) { bestV = v; best = i; }
  }
  if (best < 0) return false;
  const ry = Math.atan2(-(nav.x[best] - x), -(nav.z[best] - z));
  bot_bombGo(state, nav, a, nav.x[best], nav.y[best], nav.z[best], ry, true, (nth & 1) === 1);
  return true;
}

// The nearest living one of its side to a point.
function bot_bombNearest(state, team, x, z, bots) {
  let best = -1;
  let bd = 1e9;
  for (let i = 0; i < state.n; i++) {
    const m = state.a[i];
    if (!m.alive || m.team !== team || (bots && m.seat !== 0)) continue;
    // a person may have other plans: a bot a little farther off goes
    const d = Math.sqrt(bot_dist2(m, x, z)) + (m.seat !== 0 ? 6 : 0);
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return best;
}

// Nobody to fight: what it does for the round. Takes the place of bot_roamPlan.
function bot_bombPlan(state, world, nav, slot, a, rng) {
  const b = a.bot;
  const t = state.t;
  const bm = state.bm;
  const pl = bm.pl;
  const bomb = bm.bomb;
  const pc = bot_posts(state, world, nav);
  const sites = bm_sites(state.map);
  const skill = bot_skillOf(state, a);
  b.md = BOT_ROAM;
  b.wT = 0;
  b.wd = 0;
  b.rs = 0;
  if (a.rlT === 0 && a.mg[0] < wp_stats(a.lo, 0).mag * 0.6) mt_reload(state, slot);
  if (bm.ph === 3 || !pl) return;
  const left = bm.end - t;
  const atk = a.team === bm.at;
  const home = atk ? world.def.spawnsA[0] : world.def.spawnsB[0];
  const there = atk ? world.def.spawnsB[0] : world.def.spawnsA[0];
  if (bm.ph === 2) {
    const d = Math.sqrt(bot_dist2(a, bomb.x, bomb.z));
    const need = Math.max(0, d - 1) / 5 * 1000 + (bm.act.k === 2 ? 0 : BM_DEFUSE_MS) + 300;
    // it cannot be stopped any more, or nobody is left to stop: out of the blast
    if ((atk && left < 5500) || (!atk && left < need && bm.act.k !== 2)) {
      if (d < BM_BLAST + 3) bot_bombGo(state, nav, a, home[0], home[1], home[2], 0, true, false);
      return;
    }
    if (atk) {
      // the sound of somebody at the bomb brings them in
      if (bm.act.k === 2 && t - bm.act.t0 > 500 + skill * -100 + b.pr * 900) {
        bot_bombGo(state, nav, a, bomb.x, bomb.y, bomb.z, 0, true, false);
        return;
      }
      bot_bombHold(state, nav, slot, a, pc, bomb.site, (slot & 1) ? [bomb.x, 0, bomb.z] : there, true, rng);
      return;
    }
    // Somebody is at it: the others stand round them and look outward.
    if (bm.act.k === 2 && bm.act.slot !== slot) {
      if (!bot_bombGuard(state, world, nav, slot, a, bomb.x, bomb.y, bomb.z, bm.act.slot, 2.4, there)) {
        bot_bombHold(state, nav, slot, a, pc, bomb.site, there, true, rng);
      }
      return;
    }
    // One goes for the bomb (the nearest; the one that has begun keeps it), the rest come with them. They wait for each
    // other a few steps off it only while there is time to spare and somebody is nearly there.
    const who = bot_bombNearest(state, a.team, bomb.x, bomb.z, true);
    let foes = 0;
    let coming = false;
    for (let i = 0; i < state.n; i++) {
      const m = state.a[i];
      if (!m.alive) continue;
      if (m.team === bm.at) foes++;
      else if (m.seat === 0 && i !== who) {
        const md = bot_dist2(m, bomb.x, bomb.z);
        if (md > 100 && md < 1225) coming = true;
      }
    }
    if (who === slot) {
      if (foes > 0 && coming && left > 22000 && d < 11 && d > 5) {
        bot_bombHold(state, nav, slot, a, pc, bomb.site, [bomb.x, 0, bomb.z], true, rng);
        return;
      }
      if (d < BM_REACH - 0.2) {
        b.us = 1;
        return;
      }
      bot_bombGo(state, nav, a, bomb.x, bomb.y, bomb.z, 0, true, false);
      return;
    }
    if (!bot_bombGuard(state, world, nav, slot, a, bomb.x, bomb.y, bomb.z, who, 2.8, there)) {
      bot_bombHold(state, nav, slot, a, pc, bomb.site, [bomb.x, 0, bomb.z], true, rng);
    }
    return;
  }
  if (atk) {
    if (bomb.s === 1) {
      const who = bot_bombNearest(state, a.team, bomb.x, bomb.z);
      if (who === slot) {
        bot_bombGo(state, nav, a, bomb.x, bomb.y, bomb.z, 0, true, false);
        return;
      }
    }
    const site = bm.as[slot] === 1 ? 1 : 0;
    if (bomb.s === 0 && bomb.c === slot) {
      // the carrier comes in behind the first ones
      if (t < pl.go + 900) return;
      if (bm_siteAt(state, a.b.x, a.b.y, a.b.z) === site && b.bs === site + 4 && b.gk === BOT_GK_REST && b.pi >= b.pn) {
        b.us = 1;
        return;
      }
      if (b.bs !== site + 4) {
        b.bs = site + 4;
        b.bp = Math.min(pc[site].plant.length - 1, Math.floor(rng() * pc[site].plant.length));
      }
      const i = pc[site].plant[b.bp];
      bot_bombGo(state, nav, a, nav.x[i], nav.y[i], nav.z[i], b.ry, true, true);
      return;
    }
    // the one who plants has company: those of its own site stand round it
    if (bm.act.k === 1 && bomb.c >= 0 && bomb.c !== slot && bot_dist2(a, state.a[bomb.c].b.x, state.a[bomb.c].b.z) < 400) {
      const p = state.a[bomb.c].b;
      if (bot_bombGuard(state, world, nav, slot, a, p.x, p.y, p.z, bomb.c, 3.4, there)) return;
    }
    bot_bombHold(state, nav, slot, a, pc, site, there, true, rng);
    return;
  }
  // a defender: its site, until word comes from the other one
  let site = bm.as[slot];
  if (pl.hot >= 0 && pl.hot !== site && t - pl.hotT > BOT_ROTATE_MS[skill] * (0.7 + 0.9 * b.pr)) {
    let stay = 0;
    for (let i = 0; i < state.n; i++) if (i !== slot && state.a[i].alive && state.a[i].team === a.team && bm.as[i] === site) stay++;
    if (site === 2 || stay > 0 || t - pl.hotT > 9000) {
      bm.as[slot] = pl.hot;
      pl.mv[slot] = t;
      site = pl.hot;
    }
  }
  if (site < 0) site = slot & 1;
  const go = bot_bombDefend(state, slot, a, site, sites, skill);
  if (go !== site) {
    bm.as[slot] = site = go;
    pl.mv[slot] = t;
  }
  bot_bombHold(state, nav, slot, a, pc, site, (slot & 1) && site < 2 ? sites[site] : there, t - bm.t0 < 9000 || pl.hot === site || t - pl.mv[slot] < 9000, rng);
}

// Hands on the bomb: down on one knee, eyes on the work; up again when it is in trouble and has the time.
function bot_bombHands(state, world, slot, a, dt, rng) {
  const b = a.bot;
  const t = state.t;
  const bm = state.bm;
  const bomb = bm.bomb;
  const plant = bm.ph === 1 && bomb.s === 0 && bomb.c === slot;
  const defuse = bm.ph === 2 && bomb.s === 2 && a.team !== bm.at;
  if (!plant && !defuse) {
    b.us = 0;
    return false;
  }
  const left = bm.end - t;
  const done = bm.act.k && bm.act.slot === slot ? t - bm.act.t0 : 0;
  const rest = (plant ? BM_PLANT_MS : BM_DEFUSE_MS) - done;
  const must = plant ? left < 5000 || rest < 700 : left < rest + 3500 || rest < 1200;
  let near = false;
  for (let i = 0; i < state.n && !near; i++) {
    const m = state.a[i];
    near = i !== slot && m.alive && m.team === a.team && bot_dist2(m, a.b.x, a.b.z) < 49;
  }
  const shot = !near && t - a.hurtT < 400;
  if (!must && (shot || (b.tg >= 0 && b.tv))) {
    b.us = 0;
    return false;
  }
  b.pn = 0;
  b.pi = 0;
  if (b.ln) bot_setLean(a, 0, 0);
  a.us = 1;
  const k = Math.min(1, dt * 6);
  if (defuse) a.yw = mx_wrap(a.yw + mx_angDiff(Math.atan2(-(bomb.x - a.b.x), -(bomb.z - a.b.z)), a.yw) * k);
  a.pt += (-0.95 - a.pt) * k;
  const c = bot_cmd;
  c.mx = 0;
  c.mz = 0;
  c.yaw = a.yw;
  c.crouch = true;
  c.sprint = false;
  c.ads = false;
  c.scale = 1;
  stepBody(world, a.b, c, dt);
  a.fl = (a.b.cr > 0.5 ? 1 : 0) | (a.b.on ? 8 : 0);
  b.idle = 0;
  return true;
}

export function bot_step(state, ms, rng) {
  if (!mt_live(state)) return;
  const world = getWorld(state.map);
  const nav = getNav(state.map);
  const n = state.n;
  const dt = ms / 1000;
  // Each tick the other way round: who is first has the first shot.
  const odd = state.tk & 1;
  const bm = state.md === 2 ? state.bm : null;
  if (state.md === 2 && (!bm || bm.ph === 0)) return;
  if (bm && !state.stand) bot_bombTeam(state, world, nav, rng);
  for (let q = 0; q < n; q++) {
    const slot = odd ? n - 1 - q : q;
    const a = state.a[slot];
    if (a.seat !== 0 || !a.alive) continue;
    if (state.stand) {
      stepBody(world, a.b, null, dt);
      continue;
    }
    if (!a.bot) a.bot = bot_new(state.t, rng);
    a.us = 0;
    if ((state.tk + slot) % BOT_THINK_EVERY === 0) bot_think(state, world, nav, slot, a, rng);
    if (a.bot.us && bot_bombHands(state, world, slot, a, dt, rng)) continue;
    bot_aim(state, slot, a, dt, rng);
    bot_move(state, world, nav, slot, a, dt, rng);
    bot_fire(state, slot, a, dt, rng);
  }
}
