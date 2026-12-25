// Wind-ups: how they walk, work, help, hunt, hide and run. DESIGN.md section 4. Owner: core.
//
//   runBrain(s, a, dt, ctx, rules)  the rule side: moves the body a little every step, and five times per second lets it think
//   think(m)                        the wind-up itself. m holds what a person on this seat gets and nothing else (see mind.js). It acts through the same ACTS as people.
//
// mind.js  memory and suspicion     talk.js  meetings     folk.js  the ten characters and the three levels
import { REACH, TIDE, RUN, WORK, HATCH } from '../data/config.js';
import { JOBS } from '../data/jobs.js';
import { KITS } from '../data/kits.js';
import { SABOTAGES } from '../data/sabotage.js';
import { EMOTES } from '../data/looks.js';
import { STATUS, cleanAction, isMeeting } from '../net/protocol.js';
import { autoDuo } from '../jobs/duo.js';
import { motesAt } from './plankton.js';
import { linkedHatches } from './reach.js';
import { rngOf, deckOf, planOf, speedOf } from './state.js';
import { ACTS } from './acts.js';
import { LEVELS, folkOf } from './folk.js';
import { P, HARD, createMind, notice, suspicion, rest, known } from './mind.js';
import { talk } from './talk.js';

export { LEVELS };
const SHARED = new WeakMap(), THINK = 200;

// ---- the rule side -------------------------------------------------------------------------------------------------

export function runBrain(s, a, dt, ctx, rules) {
  const rng = rngOf(s), b = (a.brain ??= createMind(rng, a.bot));
  b.bot = a.bot;
  if (s.now >= b.at) {
    // Spread over the steps, so that ten wind-ups never think at the same moment. A buddy job needs quicker hands.
    b.at = b.at && s.now - b.at < 400 ? b.at + (a.duo ? 70 : THINK) : s.now + 20 + ((a.i * 37) % THINK);
    let shared = SHARED.get(s);
    if (shared?.now !== s.now) SHARED.set(s, (shared = { now: s.now, value: rules.shared(s) }));
    const act = (name, data = {}) => {
      try {
        return ACTS[name](s, a, cleanAction(name, data), ctx) ?? true;
      } catch (e) {
        return (b.refused = e.message), false;
      }
    };
    const level = LEVELS[s.lobby.opts.level] ?? LEVELS.normal, run = a.duo && s.work.runs.find((r) => r.id === a.duo.id);
    think({
      b, rng, act, level, now: s.now, folk: folkOf(a.bot), deck: deckOf(s), shared: shared.value, view: rules.viewOfActor(s, a), mine: rules.mineOfActor(s, a), heard: s.heard ?? [],
      duo: () => run && autoDuo(run.d, a.duo.part, s.now, { late: level.late }, rng),
    });
    a.holding = b.hold;
  }
  walk(s, a, b, dt);
}
const TURN = Math.PI * 2;
const between = (from, to) => ((((to - from) % TURN) + TURN * 1.5) % TURN) - Math.PI;
function turn(a, to, speed) {
  const d = between(a.facing, to);
  a.facing += Math.max(-speed, Math.min(speed, d));
}
/** One step of the body: along the way points, with a little weight, making room for others, turning like somebody with a head. */
function walk(s, a, b, dt) {
  const top = speedOf(s, a) * (a.alive ? (b.pace ?? 1) : 1);
  while (b.path.length && Math.hypot(b.path[0].x - a.x, b.path[0].y - a.y) < (b.path.length > 1 ? 0.42 : 0.12)) b.path.shift();
  const p = b.path[0], going = p && top > 0 && b.pause <= s.now;
  if (!going) {
    b.v = 0;
    b.stuck = 0;
    a.go = 0;
    b.still = a.work || a.duo || a.spot || a.hold || a.hatch >= 0 || top <= 0 || s.round.phase !== 'tide' ? 0 : b.still + dt;
    if (b.look && top >= 0 && s.now >= a.stuck) turn(a, Math.atan2(b.look.y - a.y, b.look.x - a.x), dt * 7);
    if (top > 0 && a.alive && b.push && !a.work && !a.hold) shove(s, a, b.push.x * 1.3 * dt, b.push.y * 1.3 * dt);
    return;
  }
  const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy) || 1e-6, end = b.path.length === 1;
  b.v = Math.min(1, b.v + dt * 5.5) * (end && d < 0.45 ? 0.75 : 1);
  if (!a.alive) {
    const k = Math.min(1, (top * dt) / d);
    a.x += dx * k;
    a.y += dy * k;
    a.go = 1;
    return turn(a, Math.atan2(dy, dx), dt * 9);
  }
  // Nobody walks on a ruler. Close to a corner everybody does.
  const sway = d > 1.3 ? Math.sin(s.now / 330 + b.swing) * (b.sway ?? 0) + Math.sin(s.now / 910 + b.swing * 3) * 0.05 : 0, dir = Math.atan2(dy, dx) + sway;
  let vx = Math.cos(dir), vy = Math.sin(dir);
  if (b.push) (vx += b.push.x * 0.55), (vy += b.push.y * 0.55);
  const n = Math.hypot(vx, vy) || 1, step = Math.min(d, top * b.v * dt);
  const moved = shove(s, a, (vx / n) * step, (vy / n) * step);
  turn(a, Math.atan2(vy, vx), dt * 11);
  a.go = Math.min(1, 0.35 + b.v * 0.65);
  b.still = 0;
  b.stuck = moved < step * 0.35 ? b.stuck + dt : Math.max(0, b.stuck - dt * 2);
}
function shove(s, a, dx, dy) {
  const x = a.x, y = a.y, to = planOf(s).slide(x, y, x + dx, y + dy);
  a.x = to.x;
  a.y = to.y;
  return Math.hypot(a.x - x, a.y - y);
}

// ---- the wind-up itself --------------------------------------------------------------------------------------------

const far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
/** @param {any} m see runBrain */
export function think(m) {
  const { b, view, shared, now, folk } = m;
  m.phase = shared.round.phase;
  m.x = view.me.x;
  m.y = view.me.y;
  m.st = view.me.status;
  m.plan = m.deck.plan(shared.lab.wet);
  b.hold = false;
  b.push = null;
  b.pace = folk.pace;
  b.sway = folk.sway;
  if (b.stage !== m.phase) begin(m);
  notice(m);
  if (isMeeting(m.phase)) return talk(m);
  if (m.phase === 'lobby') return hangout(m);
  if (m.mine.dead) return m.phase === 'tide' ? drift(m) : undefined;
  if (m.phase === 'run') return elbow(m), flee(m);
  if (m.phase !== 'tide') return;
  elbow(m);
  play(m);
  // A shut door in the way: lean on it.
  if (!b.hold && b.stuck > 0.3 && shared.lab.shut.some(([i, until]) => until > now && doorNear(m, i))) b.hold = true;
  else if (b.stuck > 1.4) (b.path = []), (b.to = null), (b.stuck = 0), (b.lane = 0), ++b.jams > 3 && forget(m);
  // Whatever went wrong: nobody stands around for long without a reason.
  if (b.still > 6.5) (b.still = 0), forget(m);
}
function begin(m) {
  const { b, now, rng, shared, folk } = m;
  if (b.stage === 'tide') b.metAt = now;
  Object.assign(b, { stage: m.phase, since: now, path: [], to: null, look: null, pause: 0, stuck: 0, still: 0, jams: 0 });
  if (m.phase !== 'tide') return;
  rest(m);
  if (shared.round.tide !== b.tide) (b.duos = []), (b.fresh = true);
  Object.assign(b, { tide: shared.round.tide, task: null, busy: null, spot: null, duo: null, alarm: null, hunt: null, strike: null, tunnel: null, escape: null, corpse: null, fear: null, hotAt: 0, wait: now + rng.range(150, 1900) * folk.idle, bad: {}, under: b.under ?? -1e9, killRoom: -1, told: false });
  if (b.bot === 'biscuit' && !known(m).some((c) => c.i === b.friend)) {
    // The favourite is a person whenever there is one.
    const list = known(m).filter((c) => !m.mine.mates.includes(c.i)), people = list.filter((c) => c.seat);
    b.friend = (people.length && rng.chance(0.65) ? rng.pick(people) : list.length ? rng.pick(list) : { i: -1 }).i;
  }
}
/** Drop every plan and look for something new. */
function forget(m) {
  drop(m);
  Object.assign(m.b, { task: null, hunt: null, escape: null, corpse: null, path: [], to: null, jams: 0, wait: 0 });
}
/** Hands off whatever I am doing. */
function drop(m) {
  const { b } = m;
  if (b.busy) m.act('work', { id: -1 }), (b.busy = null);
  if (b.spot) m.act('duo', { id: -1 }), (b.spot = null);
}
/** Make room: two axolotls never stand in each other, shy ones keep more distance. */
function elbow(m) {
  const { b, folk } = m;
  let x = 0, y = 0;
  for (const o of m.people) {
    const r = Math.max(0.95, folk.space && m.b.stage === 'tide' ? folk.space : 0), d = far(o, m);
    if (d >= r) continue;
    const k = (r - d) / r / Math.max(0.15, d);
    x += (m.x - o.x) * k;
    y += (m.y - o.y) * k + 0.02;
  }
  const n = Math.hypot(x, y);
  b.push = n > 0.02 ? { x: x / Math.max(1, n), y: y / Math.max(1, n) } : null;
}
const doorNear = (m, i) => {
  const d = m.deck.doors[i];
  return Math.hypot(Math.max(d.x1, Math.min(d.x2, m.x)) - m.x, Math.max(d.y1, Math.min(d.y2, m.y)) - m.y) <= REACH.door;
};
const inside = (m, p, margin = 0.7) => m.plan.clear(p.x, p.y, margin > 0.45 ? 0.45 : margin);
/** Walk to a point. True when close enough. Everybody has a lane of their own, long ways sometimes get a little detour. */
export function go(m, x, y, near = 0.5) {
  const { b, rng } = m, ghost = m.st & STATUS.ghost;
  if (Math.hypot(x - m.x, y - m.y) <= near && (ghost || m.plan.sight(m.x, m.y, x, y))) return (b.path = []), (b.to = null), true;
  if (b.to && b.path.length && Math.hypot(b.to.x - x, b.to.y - y) < 0.7) return false;
  b.to = { x, y };
  if (ghost) return (b.path = [{ x, y }]), false;
  const way = m.plan.route(m.x, m.y, x, y);
  if (!way) return (b.path = []), (b.lost = (b.lost ?? 0) + 1) > 12 && ((b.lost = 0), forget(m)), false;
  const lane = b.lane + rng.range(-0.18, 0.18), from = { x: m.x, y: m.y };
  if (way.length === 1 && far(way[0], from) > 5 && rng.chance(0.3)) {
    const k = rng.range(0.3, 0.7), side = rng.sign() * rng.range(0.5, 1.4), d = far(way[0], from), p = { x: m.x + (x - m.x) * k - ((y - m.y) / d) * side, y: m.y + (y - m.y) * k + ((x - m.x) / d) * side };
    if (inside(m, p) && m.plan.walkable(m.x, m.y, p.x, p.y) && m.plan.walkable(p.x, p.y, x, y)) way.unshift(p);
  }
  for (let k = 0; k < way.length - 1; k++) {
    const last = k ? way[k - 1] : from, next = way[k + 1], at = Math.atan2(next.y - last.y, next.x - last.x) + Math.PI / 2, p = { x: way[k].x + Math.cos(at) * lane, y: way[k].y + Math.sin(at) * lane };
    if (inside(m, p) && m.plan.walkable(last.x, last.y, p.x, p.y) && m.plan.walkable(p.x, p.y, next.x, next.y)) way[k] = p;
  }
  b.path = way;
  return false;
}
/** Stand and look around. Somebody who comes by may get a wave. */
function idle(m) {
  const { b, now, rng } = m;
  if (b.fid > now) return;
  b.fid = now + rng.range(650, 1900);
  const o = m.people.length && rng.chance(0.55) ? rng.pick(m.people) : null, a = rng.range(0, TURN);
  b.look = o ? { x: o.x, y: o.y } : { x: m.x + Math.cos(a) * 4, y: m.y + Math.sin(a) * 4 };
  if (o && far(o, m) < 5 && rng.chance(0.07)) emote(m, 'wave');
}
function emote(m, name) {
  const { b, now } = m;
  if ((b.emoteAt ?? 0) > now) return;
  b.emoteAt = now + 9000;
  m.act('emote', { n: EMOTES.indexOf(name) });
}
/** Seen in a room lately, me not counted. */
const crowd = (m, r, ms = 12000) => Object.entries(m.b.seen).filter(([i, p]) => p.r === r && m.now - p.t < ms && !m.mine.mates.includes(Number(i))).length;

// ---- a tide ------------------------------------------------------------------------------------------------------

function play(m) {
  const { b, mine } = m, side = mine.side;
  if (mine.duo) return crank(m);
  if (b.duo) buddyDone(m);
  if (m.st & STATUS.tunnel) return crawl(m);
  if (m.view.me.speed <= 0 && !(m.st & STATUS.working) && !b.spot) return;
  if (m.st & STATUS.swollen) return swollen(m);
  if (side === 'lurker' && prowl(m)) return;
  if (corpse(m)) return;
  if (burp(m)) return;
  if (alarm(m)) return;
  if (side !== 'lurker' && afraid(m)) return;
  kit(m);
  if (side !== 'lurker' && button(m)) return;
  work(m);
}

/** A buddy job runs: play my end. A Lurker decides once whether to spoil it, never the first one. */
function crank(m) {
  const { b, mine, rng, now } = m;
  if (b.duo?.id !== mine.duo.id) {
    b.spot = b.task = b.busy = null;
    b.duo = { id: mine.duo.id, i: mine.duo.mate, t: now, tide: b.tide, r: m.deck.roomAt(m.x, m.y) };
    b.path = [];
    b.count++;
    if (mine.side === 'lurker' && b.count > 1 && rng.chance(0.35)) m.act('spoil', { on: true });
  }
  const p = m.deck.duos.find((d) => far(d.a, m) < 2.2 || far(d.b, m) < 2.2);
  if (p) b.look = far(p.a, m) < far(p.b, m) ? p.a : p.b;
  const next = m.duo();
  if (next) m.act('turn', next);
}
function buddyDone(m) {
  const { b, now, rng } = m;
  b.duos.push(b.duo);
  b.wait = now + rng.range(300, 1500);
  // Now alone with somebody who trusts me.
  if (m.mine.side === 'lurker' && b.hotAt) b.hotAt = Math.min(b.hotAt, now + 500);
  b.duo = null;
}

function work(m) {
  const { b, now, rng, mine, shared, deck, level, folk } = m;
  if (b.busy) return panel(m);
  if (b.spot) {
    // Waiting at a handle, the beam is on. After a while nobody comes any more.
    if (now > b.spot.until || !shared.work.spots.some((x) => x.id === b.spot.id)) return m.act('duo', { id: -1 }), (b.bad['s' + b.spot.id] = now + 14000), (b.spot = null), void (b.wait = now + rng.range(200, 900));
    return idle(m);
  }
  if (b.wait > now) return idle(m);
  b.task ??= choose(m);
  const t = b.task;
  if (!t || now > t.until) return (b.task = null), void (b.wait = now + 500);
  if (t.k === 'job') {
    if (!mine.jobs.some((j) => j.id === t.id && !j.done)) return void (b.task = null);
    if (b.bot === 'turnip' && b.path.length && rng.chance(0.012)) return (b.pause = now + rng.range(900, 2200)), idle(m);
    if (!go(m, t.x, t.y, t.near)) return;
    b.look = { x: t.x, y: t.y };
    b.task = null;
    if (!m.act('work', { id: t.id })) return (b.bad[t.id] = now + 8000), void (b.wait = now + rng.range(300, 1200));
    const kind = JOBS[t.kind], fake = mine.side === 'crew' ? 1 : rng.range(...level.fake);
    b.busy = { id: t.id, kind: t.kind, from: now, n: 0, ms: Math.max(kind.min * 1000 + 60, kind.typical * 1000 * level.job * rng.range(0.85, 1.25) * fake) };
  } else if (t.k === 'duo') {
    const spot = shared.work.spots.find((x) => x.id === t.id);
    if (!spot || spot.busy) return void (b.task = null);
    if (!go(m, t.p.x, t.p.y, t.near)) return;
    b.look = t.p;
    if (m.act('duo', { id: t.id, part: t.part })) (b.spot = { id: t.id, until: now + rng.range(9000, 15000) * (shared.round.tide >= 3 ? 0.7 : 1) }), (b.task = null);
    else if (t.tried) (b.bad['s' + t.id] = now + 9000), (b.task = null);
    else Object.assign(t, { tried: true, p: t.q, q: t.p, part: 1 - t.part });
  } else {
    // A place to be: a doorway, the noodle pot, a friend.
    const f = t.i >= 0 ? b.seen[t.i] : null;
    if (f && now - f.t < 6000) (t.x = f.x), (t.y = f.y);
    if (!go(m, t.x, t.y, t.near)) return;
    t.leave ??= now + t.stay;
    if (now >= t.leave) b.task = null;
    else idle(m);
  }
}
function panel(m) {
  const { b, now, rng, mine, folk } = m, w = b.busy;
  if (!(m.st & STATUS.working)) return (b.busy = null), void (b.wait = now + rng.range(200, 800));
  const steps = JOBS[w.kind].steps, n = Math.min(steps, Math.floor(((now - w.from) / w.ms) * steps));
  if (n !== w.n) m.act('step', { n: (w.n = n) });
  if (now - w.from < w.ms) return;
  if (!m.act('job', { id: w.id, proof: {} })) m.act('work', { id: -1 });
  b.busy = null;
  b.wait = now + rng.range(800, 3000) * folk.idle * (m.shared.round.tide >= 3 ? 0.6 : 1);
  // Everybody learns this sooner or later: no dance, no job.
  if (b.bot === 'pickle' && mine.side === 'crew') (b.emoteAt = 0), emote(m, 'dance');
}
/** What next? Mostly the nearest job, sometimes a buddy job, sometimes a habit. */
function choose(m) {
  const { b, now, rng, mine, shared, deck, folk } = m, habit = custom(m);
  if (habit) return habit;
  const list = [], late = shared.round.tide >= 3 || b.dead >= 2, handsOn = !mine.jobs.some((j) => !j.done && !j.bonus);
  for (const j of mine.jobs) {
    if (j.done || b.bad[j.id] > now) continue;
    const p = deck.stations[j.station], people = crowd(m, j.room);
    // Late in a round nobody likes to be alone. The shy one never likes company.
    list.push({ k: 'job', id: j.id, kind: j.kind, x: p.x, y: p.y, near: rng.range(0.5, 0.95), until: now + 32000, cost: far(p, m) * 1.2 + rng.range(0, 5) - (late && mine.side === 'crew' ? Math.min(2, people) * 5 : 0) + (folk.space ? people * 7 : 0) });
  }
  const jobs = list.length;
  for (const spot of shared.work.spots) {
    if (spot.busy || b.bad['s' + spot.id] > now) continue;
    const d = deck.duos[spot.at], first = far(d.a, m) <= far(d.b, m), p = first ? d.a : d.b, q = first ? d.b : d.a, way = far(p, m);
    const there = m.people.filter((o) => far(o, d.a) < 3 || far(o, d.b) < 3);
    if (there.length > 1 || (mine.side === 'crew' && there.some((o) => suspicion(m, o.i) >= 50))) continue;
    // Somebody waits: hurry. An open one pays three times as much as a solo job.
    if (spot.hands ? way > 20 : way > 16 || rng.chance(0.45)) continue;
    list.push({ k: 'duo', id: spot.id, p, q, part: first ? 0 : 1, near: rng.range(0.4, 0.8), until: now + 26000, cost: way * 1.1 + rng.range(0, 6) - (spot.hands ? 11 : 4) * folk.join - (handsOn ? 6 : 0) });
  }
  if (!list.length) return stroll(m);
  if (folk.near === 0 && rng.chance(0.8) && jobs) return list.slice(0, jobs).sort((x, y) => y.cost - x.cost)[0];
  list.sort((x, y) => x.cost - y.cost);
  return rng.chance(folk.near || 0.7) ? list[0] : rng.pick(list.slice(0, 3));
}
const place = (m, x, y, stay, near = 0.6, i = -1) => ({ k: 'place', x, y, stay, near, i, until: m.now + 24000 });
function stroll(m) {
  const { rng, deck, plan } = m, room = deck.rooms[rng.pick(plan.dryRooms)];
  for (let k = 0; k < 6; k++) {
    const p = { x: room.x + rng.range(1, room.w - 1), y: room.y + rng.range(1, room.h - 1) };
    if (inside(m, p)) return place(m, p.x, p.y, rng.range(400, 2000));
  }
  return null;
}
/** The one habit of a character. */
function custom(m) {
  const { b, rng, deck, plan, now } = m;
  if (b.bot === 'noodle' && rng.chance(0.4)) {
    const r = deck.rooms[deck.roomIndex.galley ?? deck.roomIndex.mess];
    if (r && plan.roomDry(r.index)) return place(m, r.cx + rng.range(-1.6, 1.6), r.cy + rng.range(-0.5, 1.2), rng.range(1500, 4000));
  }
  if (b.bot === 'biscuit' && b.seen[b.friend] && now - b.seen[b.friend].t < 20000 && rng.chance(0.5)) return place(m, b.seen[b.friend].x, b.seen[b.friend].y, rng.range(2500, 6500), 1.9, b.friend);
  if (b.bot === 'rascal' && rng.chance(0.4)) {
    const here = deck.areaAt(m.x, m.y), doors = deck.openings.filter((o) => (o.a === here?.index || o.b === here?.index) && plan.dry[o.a] && plan.dry[o.b]);
    if (doors.length) return ((d) => place(m, d.cx, d.cy, rng.range(2200, 5000), 0.35))(rng.pick(doors));
  }
  if (b.bot === 'dot' && m.people.length && rng.chance(0.45)) return ((o) => place(m, o.x, o.y, rng.range(1500, 4500), 1.4, o.i))([...m.people].sort((x, y) => far(x, m) - far(y, m))[0]);
  if (m.mine.side === 'drifter' && m.people.length && rng.chance(0.4)) return ((o) => place(m, o.x, o.y, rng.range(2500, 6000), 1.1, o.i))(rng.pick(m.people));
  return null;
}

/** A body: scream, run in a circle, then report. One in ten fetches a friend first. */
function corpse(m) {
  const { b, now, rng, view, mine, level, act } = m, body = view.bodies[0];
  if (!body && !b.corpse) return false;
  if (body && b.corpse?.i !== body.i) {
    if (b.passed === body.i) return false;
    const mineToo = mine.side === 'lurker', drifter = mine.side === 'drifter';
    // A Lurker reports only sometimes: its own (it decided that before) or the work of a partner. The clownfish loves to be found next to one.
    if ((mineToo && !(b.selfReport || rng.chance(0.2))) || (drifter && rng.chance(0.6))) return (b.passed = body.i), drifter && (b.task = place(m, body.x + 1, body.y, 5000, 1.2)), false;
    drop(m);
    const o = m.others.length ? null : Object.entries(b.seen).filter(([i, p]) => now - p.t < 15000 && far(p, m) > 7 && Number(i) !== body.i && known(m).some((c) => c.i === Number(i))).sort((x, y) => far(x[1], m) - far(y[1], m))[0];
    b.corpse = { i: body.i, x: body.x, y: body.y, at: now + rng.range(...level.react) * (b.bot === 'fizz' ? 1.5 : 1), away: o && rng.chance(b.bot === 'fizz' ? 0.3 : 0.1) ? o[1] : null, until: now + 30000, side: rng.sign() };
    b.path = [];
  }
  const c = b.corpse;
  if (now > c.until) return (b.passed = c.i), (b.corpse = null), false;
  if (now < c.at) {
    // Arms up, a small circle, always with an eye on the thing on the floor.
    const at = Math.atan2(m.y - c.y, m.x - c.x) + c.side * 1.1, p = { x: c.x + Math.cos(at) * 2.7, y: c.y + Math.sin(at) * 2.7 };
    b.look = c;
    if (!b.path.length && inside(m, p)) go(m, p.x, p.y, 0.3);
    return true;
  }
  if (c.away) {
    if (go(m, c.away.x, c.away.y, 2.5) || now > c.at + 6000) c.away = null;
    return true;
  }
  if (go(m, c.x, c.y, REACH.report * 0.85)) {
    if (!body && far(c, m) < 2) return (b.passed = c.i), (b.corpse = null), true;
    act('report', { b: c.i });
  }
  return true;
}
/** Somebody is a balloon. Hold tight and squeeze. */
function burp(m) {
  const { b, now, rng, mine } = m, o = m.people.find((x) => x.pose === P.swell);
  if (!o || (mine.side === 'lurker' && b.passed !== 'puff' + o.i && rng.chance(0.03) === false)) return (b.puff = null), false;
  b.puff ??= now + rng.range(300, 1300);
  if (now < b.puff) return (b.look = o), (b.path = []), true;
  // Two helpers are enough.
  if (m.people.filter((x) => x !== o && x.pose === P.hold && far(x, o) < 1.9).length > 1) return false;
  drop(m);
  b.look = o;
  if (go(m, o.x, o.y, REACH.burp * 0.75)) b.hold = true;
  return true;
}
/** I am a balloon. Where is everybody? */
function swollen(m) {
  const { b, now, deck } = m;
  drop(m);
  const o = [...m.people].sort((x, y) => far(x, m) - far(y, m))[0] ?? Object.values(b.seen).filter((p) => now - p.t < 25000).sort((x, y) => far(x, m) - far(y, m))[0] ?? deck.button;
  go(m, o.x, o.y, 0.9);
}

/** Exactly the hands that are needed, plus one. Everybody estimates who is closer, and looks at the numbers on the panel again. */
function alarm(m) {
  const { b, now, rng, shared, mine, folk, act } = m, al = shared.alarm;
  if (!al) return (b.alarm = null), false;
  if (b.alarm?.from !== al.from) b.alarm = { from: al.from, at: now + rng.range(900, 3600) / Math.min(2, folk.help), site: -1, again: 0, fake: rng.chance(0.55), nerve: rng.range(-3, 3) };
  const q = b.alarm, critical = SABOTAGES[al.kind].critical, left = (al.until - now) / 1000;
  if (now < q.at) return false;
  if (now >= q.again) {
    q.again = now + 1600;
    q.site = -1;
    const rows = al.sites.map((p, n) => ({ n, p, d: far(p, m), miss: p.need - p.hands })), missing = rows.reduce((sum, r) => sum + Math.max(0, r.miss), 0);
    const reach = Math.min(...rows.map((r) => r.d)), wanted = al.sites.reduce((sum, p) => sum + p.need, 0) + 1 + (critical && missing && left < 20 ? 2 : 0) + (critical && missing && left < 12 ? 9 : 0);
    // How many are probably closer than I am? Whoever I have not seen for a while counts as somewhere in the middle.
    let closer = 0;
    for (const c of known(m)) {
      const seen = b.seen[c.i], d = seen && now - seen.t < 16000 ? Math.min(...al.sites.map((p) => far(p, seen))) : 21;
      if (d < reach + q.nerve) closer++;
    }
    const holding = b.hands >= 0 && far(al.sites[b.hands] ?? { x: -99, y: 0 }, m) < REACH.use + 0.4;
    if (!holding && folk.help < 3 && closer >= wanted) return false;
    if (!critical && reach > 26 && folk.help < 3) return false;
    // At which end is a hand missing? People split up by who is closer to which end.
    const open = rows.filter((r) => r.miss > 0 || (holding && r.n === b.hands));
    q.site = (holding ? rows[b.hands] : (open.length ? open : rows).sort((x, y) => x.d + crowdAt(m, x.p) * 5 - (y.d + crowdAt(m, y.p) * 5))[0]).n;
    if (!open.length && !holding) q.site = -1;
  }
  if (q.site < 0) return (b.hands = -1), false;
  const p = al.sites[q.site];
  if (mine.side === 'lurker' && critical && left < 14 && !q.fake) q.fake = true;
  drop(m);
  if (b.hands !== q.site) b.hands = q.site;
  // The arm slaps everybody within 2.5 m. Clever ones hit it from outside.
  const near = al.kind === 'kraken' ? (m.level.vote < 55 || b.swing > 3 ? 2.95 : 1.9) : 1.15;
  b.look = p;
  if (!go(m, p.x, p.y, near)) return true;
  if (al.kind === 'kraken') act('fix', { v: 0 });
  // A Lurker can stand here and only pretend. The panel shows how many hands are really on it.
  else b.hold = mine.side !== 'lurker' || !q.fake;
  return true;
}
const crowdAt = (m, p) => m.people.filter((o) => far(o, p) < 3).length;

/** Alone with somebody I do not trust: to the others, quickly. */
function afraid(m) {
  const { b, now, deck, plan, folk, view, act, mine } = m, o = m.others.length === 1 ? m.others[0] : null;
  if (b.fear && now < b.fear.until) return go(m, b.fear.x, b.fear.y, 2) ? ((b.fear = null), false) : true;
  b.fear = null;
  if (!o || far(o, m) > 6 || suspicion(m, o.i) < (b.bot === 'fizz' ? 47 : 61)) return false;
  if (mine.kits.includes('spark') && view.me.kit === 0 && far(o, m) < 4.5) act('kit', { n: 0 });
  drop(m);
  const rooms = plan.dryRooms.map((r) => ({ r, n: Object.entries(b.seen).filter(([i, p]) => p.r === r && Number(i) !== o.i && now - p.t < 20000).length, d: far({ x: deck.rooms[r].cx, y: deck.rooms[r].cy }, m) })).filter((x) => x.r !== deck.roomAt(m.x, m.y));
  const best = rooms.sort((x, y) => y.n * 12 - y.d - (x.n * 12 - x.d))[0];
  if (!best) return false;
  b.fear = { x: deck.rooms[best.r].cx, y: deck.rooms[best.r].cy, until: now + 5500 };
  return true;
}
/** I know something, and nobody lies around to be reported: press the button. */
function button(m) {
  const { b, now, rng, mine, shared, deck, folk, act } = m;
  if (!b.news || mine.buttons < 1 || shared.alarm?.kind === 'kraken' || (shared.alarm && SABOTAGES[shared.alarm.kind].critical)) return false;
  if (b.news.go === undefined) b.news.go = suspicion(m, b.news.i) >= folk.button && rng.chance(folk.help > 3 ? 0.95 : 0.6);
  if (!b.news.go || shared.round.until - now < 9000) return false;
  drop(m);
  if (go(m, deck.button.x, deck.button.y, REACH.button * 0.8) && now - shared.round.from > TIDE.noButton * 1000 + 100) act('button') || (b.news = null);
  return true;
}

/** The one special thing of the role, used when it makes sense. */
function kit(m) {
  const { b, now, rng, view, mine, act, shared, deck } = m, id = mine.kits[0], k = KITS[id];
  if (!k?.button || k.side === 'lurker' || view.me.kit > 0 || mine.charges[0] === 0 || now - b.since < 6000) return;
  if (id === 'deckhand') return void (rng.chance(0.02) && act('kit', { n: 0 }));
  if (id === 'medic') {
    const o = m.people.find((x) => x.i === view.me.target);
    if (o && suspicion(m, o.i) < 42 && rng.chance(now - b.since > 25000 ? 0.1 : 0.03)) act('kit', { n: 0, t: o.i });
  }
  if (id === 'tracker') {
    const o = m.people.find((x) => x.i === view.me.target), high = Math.max(0, ...known(m).map((c) => suspicion(m, c.i)));
    if (o && (suspicion(m, o.i) >= Math.min(high, 48) || rng.chance(0.01))) act('kit', { n: 0, t: o.i });
  }
  if (id === 'plumber') {
    // Weld the hatch I pass anyway.
    const h = deck.hatches.find((x) => far(x, m) < REACH.use && !shared.lab.weld.includes(x.index));
    if (h && rng.chance(0.15)) act('kit', { n: 0 });
    else if (!b.task && rng.chance(0.05)) {
      const near = deck.hatches.filter((x) => m.plan.roomDry(x.room) && !shared.lab.weld.includes(x.index) && far(x, m) < 9).sort((x, y) => far(x, m) - far(y, m))[0];
      if (near) b.task = place(m, near.x, near.y, 1500, 0.8);
    }
  }
  if (id === 'spark' && m.others.some((o) => far(o, m) < 4.5 && b.sus[o.i] >= HARD + 10) && rng.chance(0.3)) act('kit', { n: 0 });
  if (id === 'clownfish' && m.people.some((o) => far(o, m) < 7) && rng.chance(0.03)) act('kit', { n: 0 });
}

// ---- the Lurker ----------------------------------------------------------------------------------------------------

/** @returns {boolean} true when the hunt needs the whole body */
function prowl(m) {
  const { b, now, rng, view, level, shared } = m, me = view.me, ready = me.kill === 0;
  if (!ready) b.hotAt = 0;
  else if (!b.hotAt) b.hotAt = now + rng.range(...level.lurk);
  const hot = ready && now >= b.hotAt && now - b.since > 2500;
  if (b.strike) return strike(m);
  if (b.escape) return escape(m);
  if (shared.round.until - now > 6000) mischief(m, hot);
  disguise(m, hot);
  if (!hot) return false;
  if (me.target >= 0 && lonely(m, me.target)) {
    drop(m);
    const o = m.people.find((x) => x.i === me.target);
    b.path = [];
    b.strike = { t: me.target, at: now + (o && b.seen[o.i]?.moved ? 260 : 600), base: o ? Math.atan2(o.y - m.y, o.x - m.x) : 0, side: rng.sign() };
    // Two in a room and the doors go shut. Bad sign.
    if (me.slam === 0 && rng.chance(0.14) && m.deck.inRoom(m.x, m.y)) m.act('sabo', { k: 'slam' });
    return true;
  }
  return stalk(m);
}
/** Nobody but the victim in my own view. On lower levels it sometimes misjudges the distance. */
function lonely(m, t) {
  const { b, now, rng, level } = m, others = m.others.filter((o) => o.i !== t);
  if (!others.length) return true;
  if (others.some((o) => far(o, m) < 5)) return false;
  if (!(b.dare?.until > now)) b.dare = { until: now + 6000, ok: rng.chance(level.risk) };
  return b.dare.ok;
}
/** The look to the left and to the right. People can read it. Then the lunge. */
function strike(m) {
  const { b, now, rng, view, act, deck, level, mine } = m, k = b.strike;
  if (view.me.target !== k.t || !lonely(m, k.t)) return (b.strike = null), (b.hotAt = now + rng.range(700, 2600)), false;
  const at = k.base + (k.at - now > 300 ? 1.25 : -1.25) * k.side;
  b.look = { x: m.x + Math.cos(at) * 3, y: m.y + Math.sin(at) * 3 };
  const prey = m.people.find((o) => o.i === k.t);
  if (prey && b.seen[k.t]?.moved) go(m, prey.x, prey.y, 0.8);
  if (now < k.at) return true;
  const got = act('kill', { t: k.t });
  b.strike = b.hunt = null;
  if (!got) return (b.hotAt = now + 900), true;
  const dart = got.dart === true;
  Object.assign(b, { killed: dart ? now + 14000 : now, killRoom: deck.roomAt(m.x, m.y), selfReport: false, corpse: null, busy: null, task: null, spot: null });
  // Away: through the floor if a hatch is close and nobody looks, else far away on foot. Now and then it screams first and reports its own work.
  if (!got.shield && !dart && !m.others.some((o) => o.i !== k.t) && rng.chance(level.lie === 'any' ? 0.08 : 0.15)) b.selfReport = true;
  else b.escape = plan(m, dart);
  if (mine.kits.includes('inkjet') && !dart && rng.chance(0.4)) b.inkAt = now + 900;
  return true;
}
function plan(m, calm) {
  const { deck, plan: lab, shared, rng, now } = m;
  const h = calm ? null : deck.hatches.filter((x) => lab.roomDry(x.room) && !shared.lab.weld.includes(x.index) && far(x, m) < 5.5 && lab.sight(m.x, m.y, x.x, x.y)).sort((x, y) => far(x, m) - far(y, m))[0];
  const rooms = lab.dryRooms.map((r) => deck.rooms[r]).filter((r) => far({ x: r.cx, y: r.cy }, m) > 13), r = rooms.length ? rng.pick(rooms) : deck.rooms[rng.pick(lab.dryRooms)];
  return { hatch: h && rng.chance(0.75) ? h.index : -1, x: r.cx + rng.range(-2, 2), y: r.cy + rng.range(-1, 1), until: now + 11000 };
}
function escape(m) {
  const { b, now, rng, deck, level, act, view, mine } = m, e = b.escape;
  if (now > e.until) return (b.escape = null), false;
  if (b.inkAt && now >= b.inkAt) (b.inkAt = 0), trick(m, 'inkjet');
  if (e.hatch >= 0) {
    const h = deck.hatches[e.hatch];
    if (m.others.length && !rng.chance(level.open)) e.hatch = -1;
    else if (go(m, h.x, h.y, REACH.hatch * 0.8)) {
      if (act('hatch', { to: e.hatch })) (b.tunnel = { from: now, moved: 0, away: true }), (b.escape = null), (b.under = now);
      else e.hatch = -1;
    }
    return true;
  }
  if (!m.others.length && mine.kits.includes('stalker')) trick(m, 'stalker');
  void view;
  if (go(m, e.x, e.y, 1.6)) return (b.escape = null), false;
  return true;
}
/** Use one of my kits by name, if it is ready. */
function trick(m, id, t = -1) {
  const n = m.mine.kits.indexOf(id);
  return n >= 0 && (n ? m.view.me.kit2 : m.view.me.kit) === 0 && m.act('kit', { n, t });
}
/** Under the floor: to another hatch, then peek, then out when nobody looks. */
function crawl(m) {
  const { b, now, rng, deck, shared, view, level, act } = m, t = (b.tunnel ??= { from: now, moved: 0, away: false });
  b.under = now;
  const links = linkedHatches(deck, m.plan, view.me.hatch, shared.lab.weld);
  if (!t.moved && links.length) {
    // Away from the thing I did, or to the room of the next victim.
    const to = t.to >= 0 && links.includes(t.to) ? t.to : links.sort((x, y) => (t.away ? far(deck.hatches[y], m) - far(deck.hatches[x], m) : 0) + rng.range(-4, 4))[0];
    if (act('hatch', { to })) t.moved = now;
    return;
  }
  t.moved ||= now;
  if (now - t.moved < HATCH.travelMs + 150) return;
  if (!m.others.length || now - t.from > 8600 || rng.chance(level.open * 0.15)) return void (act('hatch', { to: -1 }) && ((b.tunnel = null), (b.task = null), (b.wait = now + 200)));
  // Somebody stands up there. Try the next one.
  if (!t.again && now - t.moved > 3200 && links.length) (t.again = true), act('hatch', { to: rng.pick(links) }) && (t.moved = now);
}
/** Ready, and nobody here: walk to somebody who was alone when I saw them last. */
function stalk(m) {
  const { b, now, rng, view, deck, shared, mine, act } = m;
  if (b.hunt && (now > b.hunt.until || !b.seen[b.hunt.i] || !known(m).some((c) => c.i === b.hunt.i))) (b.hunt = null), (b.hotAt = now + rng.range(2500, 6500));
  if (now < b.hotAt) return false;
  if (!b.hunt) {
    const i = prey(m);
    if (i < 0) return false;
    b.hunt = { i, until: now + 15000, crowd: 0 };
  }
  const h = b.hunt, seen = b.seen[h.i], o = m.people.find((x) => x.i === h.i), others = m.others.filter((x) => x.i !== h.i);
  if (others.length) {
    // Too many eyes. Be a good colleague for a while.
    h.crowd ||= now;
    if (now - h.crowd > 2600) (b.hunt = null), (b.hotAt = now + rng.range(2500, 6000));
    return false;
  }
  h.crowd = 0;
  if (!o && now - seen.t > 11000) return (b.hunt = null), false;
  // A shortcut nobody expects.
  if (!o && far(seen, m) > 13 && !m.others.length && !b.shortcut) {
    const at = deck.hatches.find((x) => far(x, m) < 4 && !shared.lab.weld.includes(x.index)), to = seen.r;
    if (at && linkedHatches(deck, m.plan, at.index, shared.lab.weld).includes(to) && rng.chance(0.5)) {
      drop(m);
      if (go(m, at.x, at.y, REACH.hatch * 0.8) && act('hatch', { to: at.index })) (b.tunnel = { from: now, moved: 0, away: false, to }), (b.shortcut = true);
      return true;
    }
  }
  drop(m);
  b.task = null;
  const p = o ?? seen, d = far(p, m);
  if (o && d > 3 && d < 7.5 && seen.moved && mine.kits.includes('stalker')) trick(m, 'stalker');
  if (go(m, p.x, p.y, o ? 0.95 : 1.4) && !o) b.hunt = null;
  void view;
  return true;
}
function prey(m) {
  const { b, now, mine, level, shared } = m, first = !shared.cast.some((c) => c.gone) && shared.round.tide === 1;
  let best = -1, least = 27;
  for (const [key, p] of Object.entries(b.seen)) {
    const i = Number(key), row = shared.cast.find((c) => c.i === i);
    if (!row || row.gone || i === mine.i || mine.mates.includes(i) || now - p.t > 13000) continue;
    const company = Object.entries(b.with[i] ?? {}).filter(([q, t]) => now - t < 5000 && !mine.mates.includes(Number(q))).length;
    // Nobody wants to be out after half a minute: the first victim is more often a wind-up.
    const cost = far(p, m) + company * 10 + (now - p.t) / 800 + (first && row.seat ? level.mercy : 0);
    if (cost < least) (least = cost), (best = i);
  }
  return best;
}
/** Sabotage: to split a group while I am ready, or just to make trouble. */
function mischief(m, hot) {
  const { b, now, rng, view, shared, act } = m;
  if (view.me.sabo > 0 || shared.alarm || now - b.since < 5000 || !rng.chance(hot ? 0.03 : 0.007)) return;
  const kinds = [['pressure', 4], ['blackout', hot ? 5 : 2], ['kraken', b.killed > b.since ? 4 : 2]];
  act('sabo', { k: rng.weighted(kinds) });
}
/** A Mimic borrows a face shortly before it is ready, and never in front of others. */
function disguise(m, hot) {
  const { b, now, rng, view } = m;
  if (!m.mine.kits.includes('mimic') || now - b.since < 8000 || !(hot || (view.me.kill > 0 && view.me.kill < 6)) || m.others.length !== 1 || far(m.others[0], m) > 2.2) return;
  if (rng.chance(0.25)) trick(m, 'mimic', m.others[0].i);
}

// ---- the run, the dead, the lobby --------------------------------------------------------------------------------------

function flee(m) {
  const { b, now, rng, view, mine, shared, deck, act } = m, run = shared.run;
  if (!run) return;
  b.pace = 1;
  const hunters = m.people.filter((o) => run.lurkers.includes(o.i));
  if (mine.side === 'lurker') {
    if (view.me.kill === 0 && view.me.target >= 0) return void act('kill', { t: view.me.target });
    const food = m.people.filter((o) => !run.lurkers.includes(o.i)), rank = run.lurkers.indexOf(mine.i), exits = [...run.exits.keys()];
    // Partners share the exits. While the blade is cold: stand in the way.
    const post = run.exits[exits[Math.max(0, rank) % exits.length]], close = food.map((o) => ({ o, c: far(o, m) + far(o, post) * 0.5 })).sort((x, y) => x.c - y.c)[0]?.o;
    if (close && (view.me.kill < 2.5 || far(close, m) < 3)) return void go(m, close.x, close.y, 0.4);
    return void go(m, post.x, post.y, 1.5);
  }
  for (const h of hunters) if (h.pose === P.lunge) b.safe = now + RUN[run.kind].cooldown * 1000 - 1200;
  if (view.fx.some((f) => f.kind === 'thump')) b.safe = Math.max(b.safe ?? 0, now + 2500);
  b.nerve ??= rng.range(3500, 13000);
  const guard = (e) => run.lurkers.some((i) => (hunters.some((h) => h.i === i) || now - (b.seen[i]?.t ?? -1e9) < 2500) && far(b.seen[i], e) < 5.5);
  if (!b.exit || now > b.exit.until) b.exit = { until: now + 1800, n: run.exits.map((e, n) => ({ n, c: far(e, m) + (guard(e) ? 17 : 0) + rng.range(0, 3) })).sort((x, y) => x.c - y.c)[0].n };
  const e = run.exits[b.exit.n], danger = [...hunters].sort((x, y) => far(x, m) - far(y, m))[0], close = danger ? far(danger, m) : 99;
  if (view.me.status & STATUS.dash && (close < 2.6 || (e.open && far(e, m) < 9 && far(e, m) > 4 && close < 6))) act('dash');
  const brave = now < (b.safe ?? 0) || (e.open && now - Math.max(run.opens, shared.round.from) > b.nerve) || !guard(e);
  if (e.open && brave) {
    b.hold = far(e, m) < REACH.board - 0.15;
    return void go(m, e.x, e.y, REACH.board * 0.55);
  }
  // Closed, or guarded: stay out of reach, but not too far away.
  if (close < 5.5) {
    b.path = [];
    b.to = null;
    let best = null, most = -1;
    for (let k = 0; k < 8; k++) {
      const at = (k / 8) * TURN + b.swing, p = { x: m.x + Math.cos(at) * 4, y: m.y + Math.sin(at) * 4 };
      if (!m.plan.walkable(m.x, m.y, p.x, p.y)) continue;
      const score = Math.min(...hunters.map((h) => far(h, p))) - far(e, p) * 0.15;
      if (score > most) (most = score), (best = p);
    }
    if (best) return void go(m, best.x, best.y, 0.4);
    const out = deck.rooms[deck.next[deck.roomAt(m.x, m.y)].filter((r) => m.plan.roomDry(r)).map((r) => ({ r, d: far({ x: deck.rooms[r].cx, y: deck.rooms[r].cy }, danger) })).sort((x, y) => y.d - x.d)[0]?.r ?? 0];
    return void go(m, out.cx, out.cy, 1);
  }
  const wait = b.lurkSpot?.n === b.exit.n && now < b.lurkSpot.until ? b.lurkSpot : (b.lurkSpot = { n: b.exit.n, until: now + 5000, a: rng.range(0, TURN), r: guard(e) ? 7.5 : 3.2 }), p = { x: e.x + Math.cos(wait.a) * wait.r, y: e.y + Math.sin(wait.a) * wait.r };
  if (inside(m, p) && m.plan.route(m.x, m.y, p.x, p.y)) go(m, p.x, p.y, 0.8);
  else (wait.until = 0), far(e, m) > 5 && go(m, e.x, e.y, 3.5);
}
const MOTES = new Float32Array(48);
/** A ghost works too: after the plankton, with a dash when it is far. */
function drift(m) {
  const { b, now, view, deck, shared, act } = m;
  motesAt(deck, shared.round.id, now + 350, MOTES);
  let best = -1, least = 1e9;
  for (let i = 0; i < 24; i++)
    if (((view.motes ?? 0) >> i) & 1) {
      const d = Math.hypot(MOTES[i * 2] - m.x, MOTES[i * 2 + 1] - m.y);
      if (d < least) (least = d), (best = i);
    }
  if (best < 0) return;
  // Wind-ups are lazy ghosts: people should win the prize for the best dead.
  if (b.lazy > now) return;
  if (m.rng.chance(0.03)) b.lazy = now + m.rng.range(900, 2600);
  if (least > 4 && m.st & STATUS.dash && m.rng.chance(0.2)) act('dash');
  b.path = [];
  go(m, MOTES[best * 2], MOTES[best * 2 + 1], 0.15);
}
/** The lobby: football with the puffer, a chat at the wardrobe, and waving back. */
function hangout(m) {
  const { b, now, rng, deck, view, heard, mine } = m, room = deck.rooms[deck.roomIndex[deck.map.lobby]], ball = view.things.find((t) => t.kind === 'ball');
  elbow(m);
  const call = heard.find((h) => h.i !== mine.i && now - h.at < 1500 && h.at > (b.answered ?? 0));
  if (call) {
    b.answered = call.at;
    const o = m.people.find((p) => p.i === call.i);
    if (o && far(o, m) < 9 && !m.shared.cast.find((c) => c.i === call.i)?.bot && rng.chance(0.6)) b.greet = { at: now + rng.range(300, 1300), o, n: call.n };
  }
  if (b.greet && now >= b.greet.at) (b.look = b.greet.o), (b.emoteAt = 0), m.act('emote', { n: rng.chance(0.7) ? b.greet.n : 1 }), (b.greet = null), (b.path = []), (b.wait = now + 900);
  if (b.wait > now) return idle(m);
  const t = (b.task ??= ball && rng.chance(b.bot === 'pearl' ? 0.1 : 0.4) ? { k: 'ball', until: now + rng.range(4000, 9000) } : null);
  if (t?.k === 'ball' && ball && now < t.until) {
    // Behind the ball, then through it.
    const goals = deck.map.goals, goal = goals?.[mine.i % goals.length] ?? [room.cx, room.y], d = Math.hypot(goal[0] - ball.x, goal[1] - ball.y) || 1, p = { x: ball.x - ((goal[0] - ball.x) / d) * 1.1, y: ball.y - ((goal[1] - ball.y) / d) * 1.1 };
    b.to = null;
    b.path = [];
    if (far(p, m) < 0.55 || !inside(m, p) || t.kick > now) (t.kick = t.kick > now ? t.kick : now + 500), go(m, ball.x, ball.y, 0.1);
    else go(m, p.x, p.y, 0.3);
    return;
  }
  if (t && (t.k === 'ball' || now > t.until)) return (b.task = null), void (b.wait = now + rng.range(400, 3000));
  if (!t) {
    for (let k = 0; k < 6; k++) {
      const p = { x: room.x + rng.range(1, room.w - 1), y: room.y + rng.range(1, room.h - 1) };
      if (inside(m, p)) return void (b.task = place(m, p.x, p.y, rng.range(500, 5000)));
    }
    return;
  }
  if (go(m, t.x, t.y, 0.6)) (t.leave ??= now + t.stay), now >= t.leave ? (b.task = null) : idle(m);
}
void WORK;
