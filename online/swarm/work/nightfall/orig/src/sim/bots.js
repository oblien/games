// Wind-ups. They perceive only what a person in the same seat would get (View, Mine, Shared) and act through the same requests. Owner: core.
// SKELETON: walks, works, helps, reports, kills, runs, votes by a simple suspicion. The core package grows it to DESIGN.md section 4
// (characters, reading each other, fairness, difficulty table, tunnels, buddy spoiling, better lies).
import { KILL, REACH } from '../data/config.js';
import { JOBS } from '../data/jobs.js';
import { KITS } from '../data/kits.js';
import { SABOTAGES } from '../data/sabotage.js';
import { POSES } from '../data/looks.js';
import { cleanAction, isMeeting } from '../net/protocol.js';
import { autoDuo } from '../jobs/duo.js';
import { motesAt } from './plankton.js';
import { rngOf, deckOf, planOf, openPlan, speedOf, dist, living } from './state.js';
import { ACTS } from './acts.js';

/** Difficulty table, DESIGN.md 4.5. react: ms to a body, job: factor on the typical time, vote: threshold, wrong: names the wrong room. */
export const LEVELS = {
  easy: { react: [1500, 3000], job: 1.5, vote: 70, wrong: 0.2, lurk: [6000, 14000], risk: 0.15 },
  normal: { react: [800, 1800], job: 1.2, vote: 60, wrong: 0.08, lurk: [2000, 8000], risk: 0.04 },
  hard: { react: [400, 1000], job: 1, vote: 52, wrong: 0.02, lurk: [0, 4000], risk: 0 },
};
const SHARED = new WeakMap();
const SWELL = POSES.indexOf('swell');

export function runBrain(s, a, dt, ctx, rules) {
  const rng = rngOf(s);
  const b = (a.brain ??= { at: s.now + (a.i * 37) % 200, path: [], goal: null, seen: {}, sus: {}, stuck: 0, plan: {}, lurk: 0 });
  if (s.now >= b.at) {
    b.at = s.now + 200;
    let known = SHARED.get(s);
    if (known?.now !== s.now) SHARED.set(s, (known = { now: s.now, value: rules.shared(s) }));
    const act = (name, data = {}) => {
      try {
        return ACTS[name](s, a, cleanAction(name, data), ctx) ?? true;
      } catch {
        return false;
      }
    };
    think({ s, a, b, rng, act, view: rules.viewOfActor(s, a), mine: rules.mineOfActor(s, a), shared: known.value, level: LEVELS[s.lobby.opts.level] ?? LEVELS.normal, deck: deckOf(s) });
  }
  walk(s, a, b, dt);
}

function go(m, x, y, near = 0.5) {
  const { s, a, b } = m;
  if (Math.hypot(x - a.x, y - a.y) <= near) return (b.path = []), true;
  if (!b.path.length || Math.hypot(b.to.x - x, b.to.y - y) > 0.8) {
    b.to = { x, y };
    b.path = a.alive ? (openPlan(s).route(a.x, a.y, x, y) ?? []) : [{ x, y }];
  }
  return false;
}
function walk(s, a, b, dt) {
  const v = speedOf(s, a), p = b.path[0];
  a.go = 0;
  if (!p || v <= 0 || b.wait > s.now) return;
  const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy), k = Math.min(1, (v * 0.96 * dt) / (d || 1));
  if (d < 0.15) return void b.path.shift();
  a.facing = Math.atan2(dy, dx);
  a.go = 1;
  if (!a.alive) return void ((a.x += dx * k), (a.y += dy * k));
  const to = planOf(s).slide(a.x, a.y, a.x + dx * k, a.y + dy * k), moved = Math.hypot(to.x - a.x, to.y - a.y);
  a.x = to.x;
  a.y = to.y;
  b.stuck = moved < v * dt * 0.3 ? b.stuck + dt : 0;
  if (b.stuck > 0.4) (a.holding = s.lab.shut.length > 0), b.stuck > 2 && ((b.path = []), (b.stuck = 0));
  else if (s.lab.shut.length === 0) a.holding = false;
}

function think(m) {
  const { s, a, b, rng, act, view, mine, shared, level, deck } = m, now = s.now, phase = shared.round.phase;
  for (const o of view.actors) if (o.pose !== POSES.indexOf('ghost')) b.seen[o.i] = { t: now, r: deck.roomAt(o.x, o.y), x: o.x, y: o.y };
  if (b.phase !== phase) Object.assign(b, { phase, since: now, path: [], goal: null, wait: 0, delay: rng.range(1500, 6000), voteIn: rng.range(4000, 14000), talk: rng.range(2500, 9000) }), (a.holding = false);
  if (isMeeting(phase)) return a.alive ? talk(m) : undefined;
  if (phase === 'lobby') return stroll(m);
  if (!a.alive) return drift(m);
  if (phase === 'run') return flee(m);
  if (phase !== 'tide') return;

  if (a.duo) {
    const run = s.work.runs.find((r) => r.id === a.duo.id), next = run && autoDuo(run.d, a.duo.part, now, { late: 120 * level.job }, rng);
    if (next) act('turn', next);
    return;
  }
  const others = view.actors.filter((o) => o.i !== a.i && !mine.mates.includes(o.i));
  if (a.side === 'lurker' && hunt(m, others)) return;

  // A body: panic, then report.
  const body = view.bodies[0];
  if (body && (a.side !== 'lurker' || b.selfReport)) {
    b.bodyAt ??= now + rng.range(...level.react);
    for (const o of others) b.sus[o.i] = Math.max(b.sus[o.i] ?? 30, dist(o, body) < 8 ? 65 : 30);
    if (now >= b.bodyAt && go(m, body.x, body.y, REACH.report * 0.8)) act('report', { b: body.i });
    return;
  }
  b.bodyAt = undefined;
  const puffed = others.find((o) => o.pose === SWELL);
  if (puffed && a.side !== 'lurker') return void ((a.holding = go(m, puffed.x, puffed.y, REACH.burp * 0.8)), (a.work = null));
  const al = shared.alarm;
  if (al && (SABOTAGES[al.kind].critical || (a.i + al.sites.length) % 3 === 0)) {
    const site = [...al.sites].sort((p, q) => p.hands - p.need - (q.hands - q.need) || dist(a, p) - dist(a, q))[0], here = a.hold?.key.startsWith('fix') || site.hands < site.need;
    if (here) {
      if (go(m, site.x, site.y, 1.1)) al.kind === 'kraken' ? act('fix', { v: 0 }) : (a.holding = a.side !== 'lurker' || rng.chance(0.5));
      return;
    }
  }
  if (a.holding && !shared.lab.shut.length) a.holding = false;
  useKit(m, others);
  work(m, others);
}

function work(m) {
  const { s, a, b, rng, act, mine, shared, level, deck } = m, now = s.now;
  if (a.spot) {
    if (now > b.waitDuo) act('duo', { id: -1 });
    return;
  }
  if (b.busy) {
    if (!a.work) return void (b.busy = null);
    act('step', { n: Math.min(20, Math.floor(((now - b.busy.from) / b.busy.ms) * JOBS[b.busy.kind].steps)) });
    if (now - b.busy.from >= b.busy.ms) act('job', { id: b.busy.id, proof: {} }), (b.busy = null), (b.wait = now + rng.range(600, 2600));
    return;
  }
  if (b.wait > now) return;
  const spot = shared.work.spots.find((x) => !x.busy && (x.hands === 1 || b.duoMood));
  if (spot && !b.goal && (spot.hands === 1 ? rng.chance(0.25) : true)) {
    const d = deck.duos[spot.at], p = [d.a, d.b][a.i % 2], q = [d.b, d.a][a.i % 2];
    if (Math.hypot(p.x - a.x, p.y - a.y) < 18) b.goal = { spot: spot.id, p, q, until: now + 15000 };
  }
  b.duoMood = rng.chance(0.02);
  if (b.goal?.spot) {
    if (now > b.goal.until || !shared.work.spots.some((x) => x.id === b.goal.spot && !x.busy)) return void (b.goal = null);
    if (go(m, b.goal.p.x, b.goal.p.y, 1)) {
      if (act('duo', { id: b.goal.spot, part: [0, 1][a.i % 2] })) (b.waitDuo = now + rng.range(8000, 16000)), (b.goal = null);
      else (b.goal = { ...b.goal, p: b.goal.q, q: b.goal.p }), (b.path = []);
    }
    return;
  }
  const job = mine.jobs.filter((j) => !j.done).sort((p, q) => dist(a, deck.stations[p.station]) - dist(a, deck.stations[q.station]))[0];
  if (!job) return stroll(m);
  const p = deck.stations[job.station];
  if (!go(m, p.x, p.y, 0.7)) return;
  const fake = a.side === 'crew' ? 1 : rng.range(0.6, 0.95);
  if (act('work', { id: job.id })) b.busy = { id: job.id, kind: job.kind, from: now, ms: Math.max(JOBS[job.kind].min * 1000 + 50, JOBS[job.kind].typical * 1000 * level.job * rng.range(0.85, 1.25) * fake) };
  else b.wait = now + 1500;
}
function stroll(m) {
  const { s, a, b, rng, deck } = m;
  if (b.wait > s.now) return;
  if (!b.goal || go(m, b.goal.x, b.goal.y, 0.6) || b.goal.until < s.now) {
    const lobby = s.round.phase === 'lobby', room = lobby ? deck.rooms[deck.roomIndex[deck.map.lobby]] : deck.rooms[rng.pick(openPlan(s).dryRooms)];
    b.goal = { x: room.x + 1 + rng() * (room.w - 2), y: room.y + 1 + rng() * (room.h - 2), until: s.now + 9000 };
    if (!openPlan(s).clear(b.goal.x, b.goal.y)) return void (b.goal = null);
    b.wait = s.now + rng.range(300, lobby ? 4000 : 1200);
  }
}
/** @returns {boolean} true when the kill has the brain's full attention */
function hunt(m, others) {
  const { s, a, b, rng, act, view, level, shared } = m, now = s.now;
  if (view.me.kill > 0) b.lurk = 0;
  else b.lurk ||= now + rng.range(...level.lurk);
  if (view.me.kill === 0 && now >= b.lurk && view.me.target >= 0) {
    const alone = others.length === 1 || (others.every((o) => o.i === view.me.target || dist(o, a) > 5) && rng.chance(level.risk));
    if (alone) {
      // Looks left and right first. People can read it.
      b.look ??= now + 600;
      if (now < b.look) return (b.path = []), true;
      if (act('kill', { t: view.me.target })) {
        b.look = undefined;
        const far = rng.shuffle(openPlan(s).dryRooms).map((r) => m.deck.rooms[r]).find((r) => Math.hypot(r.cx - a.x, r.cy - a.y) > 16);
        b.busy = b.goal = null;
        if (far) b.goal = { x: far.cx + 1, y: far.cy + 1, until: now + 12000 };
        b.selfReport = rng.chance(0.15);
        b.wait = now + KILL.lungeMs + KILL.stuckMs;
      }
      return true;
    }
  }
  b.look = undefined;
  if (view.me.sabo === 0 && !shared.alarm && rng.chance(0.02)) act('sabo', { k: rng.pick(['pressure', 'blackout', 'kraken']) });
  // Ready and nobody here: walk towards somebody who was seen alone.
  if (now >= b.lurk && b.lurk && !b.busy && !a.spot && rng.chance(0.3)) {
    const prey = Object.entries(b.seen).filter(([i, p]) => now - p.t < 15000 && s.actors[i]?.alive && !m.mine.mates.includes(Number(i))).sort((p, q) => dist(a, p[1]) - dist(a, q[1]))[0];
    if (prey) return go(m, prey[1].x, prey[1].y, 1.2), true;
  }
  return false;
}
function useKit(m, others) {
  const { a, act, view, rng } = m, id = a.kits[0], kit = KITS[id];
  if (!kit?.button || view.me.kit > 0 || a.charges[0] === 0 || !rng.chance(0.03)) return;
  if (kit.target === 'actor' && view.me.target < 0 && !(id === 'mimic' && others.length)) return;
  if (id === 'inkjet' || id === 'spark') return;
  act('kit', { n: 0, t: -1 });
}
function flee(m) {
  const { s, a, b, act, view, shared, deck } = m, run = shared.run;
  if (!run) return;
  if (a.side === 'lurker') {
    if (view.me.target >= 0 && view.me.kill === 0) return void act('kill', { t: view.me.target });
    const prey = view.actors.filter((o) => !run.lurkers.includes(o.i))[0], exit = [...run.exits].sort((p, q) => dist(a, p) - dist(a, q))[0];
    return void (prey ? go(m, prey.x, prey.y, 0.4) : go(m, exit.x, exit.y, 2.5));
  }
  const exit = [...run.exits].sort((p, q) => dist(a, p) - dist(a, q))[0], danger = view.actors.find((o) => run.lurkers.includes(o.i) && dist(o, a) < 4);
  if (danger && view.me.status & 2048) act('dash');
  a.holding = go(m, exit.x, exit.y, 1) && exit.open;
  if (!exit.open && danger && s.now % 3000 < 1500) (b.path = []), go(m, deck.rooms[deck.next[exit.room][0]].cx, deck.rooms[deck.next[exit.room][0]].cy);
}
const MOTES = new Float32Array(48);
function drift(m) {
  const { s, a, view, deck } = m;
  motesAt(deck, s.round.id, s.now + 500, MOTES);
  let best = -1, far = 1e9;
  for (let i = 0; i < 24; i++) if (((view.motes ?? 0) >> i) & 1) {
    const d = Math.hypot(MOTES[i * 2] - a.x, MOTES[i * 2 + 1] - a.y);
    if (d < far) (far = d), (best = i);
  }
  if (best >= 0) (m.b.path = []), go(m, MOTES[best * 2], MOTES[best * 2 + 1], 0.2);
}
function talk(m) {
  const { s, a, b, rng, act, mine, shared, level } = m, meet = shared.meet, t = s.now - b.since, phase = shared.round.phase;
  if (phase === 'alibi' && !s.meet.draft[a.i] && t > b.delay) {
    const lie = a.side !== 'crew' ? mine.alibis.find((x) => x.kind === 'safe') : null, truth = mine.truth ?? { r: 0, w: -1 };
    act('say', { c: { k: 'alibi', r: lie ? lie.r : rng.chance(level.wrong) ? rng.pick(openPlan(s).dryRooms) : truth.r, w: lie ? lie.w : truth.w } });
  }
  if (phase !== 'floor') return;
  if (!b.judged) {
    b.judged = true;
    for (const st of meet.strings) for (const i of [st.a, st.b]) if (i !== a.i) b.sus[i] = (b.sus[i] ?? 30 + rng.range(-8, 8)) + 15;
    if (mine.truth) for (const [i, c] of Object.entries(meet.alibis ?? {})) {
      const seen = b.seen[i];
      if (Number(i) !== a.i && seen && s.meet.began - seen.t < 6000 && seen.r !== c.r) b.sus[i] = (b.sus[i] ?? 30) + 40;
    }
  }
  const list = living(s).filter((o) => o !== a && !mine.mates.includes(o.i) && (!meet.runoff || meet.runoff.includes(o.i))).map((o) => [o.i, (b.sus[o.i] ??= 30 + rng.range(-8, 8))]).sort((x, y) => y[1] - x[1]);
  const top = list[0];
  if (t > b.talk && !b.spoke && top && a.said < 3) {
    b.spoke = true;
    if (top[1] >= 45) act('say', { c: { k: 'accuse', t: top[0], y: top[1] >= 65 ? 2 : meet.strings.length ? 1 : 4 } });
    else act('say', { c: { k: 'ask', t: top[0] } });
  }
  const people = living(s).filter((o) => o.seat && !o.auto), waiting = people.some((o) => o.vote === null);
  if (a.vote === null && (t > b.voteIn || (people.length && !waiting && t > 1500))) {
    act('vote', { t: top && (top[1] >= level.vote || meet.kind === 'last') ? top[0] : -1 });
    b.judged = b.spoke = false;
  }
}
