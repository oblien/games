// Players made of code. They get what a person gets and need as long as a person needs: a reaction time, a queue for several
// surprises at once, lapses, misread traps, shaky timing. skill 0 is a beginner, 0.5 a friend on the sofa, 1 somebody very good.
import { DIVE, HZ, RUN, ticks } from '../config.js';
import { ACT, NEED, laneBit } from './blocks.js';
import { WINDUP, contactAt, laneAt, nextContact, threat } from './dive.js';
import { distK, speedK } from './pace.js';
import { KEY, plan, poseOf } from './route.js';
import { bodyPress, bodyTick, layTrap, maskRoad, noticed, openOffsets, startDive, steerMask } from './run.js';
import { makeTrap } from './traps.js';

const taste = new Float32Array(28 * 3);
const mix = (a, b, t) => a + (b - a) * t;
export function traits(skill) {
  return {
    skill,
    rt: mix(0.5, 0.33, skill), // seconds from seeing a trap to a finger that moves
    rtsd: mix(0.1, 0.05, skill),
    queue: mix(0.32, 0.18, skill), // one surprise after the other
    lapse: mix(0.08, 0.015, skill), // looks somewhere else
    misread: mix(0.06, 0.01, skill), // wrong idea about a trap
    jitter: mix(0.085, 0.04, skill),
    look: Math.round(mix(11, 17, skill)), // planning horizon in tenths of a second
    smart: mix(0.1, 0.8, skill), // as a mask: how often the stone goes where it hurts instead of where the runner is
    // The duel. A runner either jumps aside at once or keeps still until the last moment
    late: mix(0.15, 0.85, skill), // share of dives in which the runner waits for the last moment
    last: mix(0.34, 0.24, skill), // how long before contact that moment is
    lastsd: mix(0.11, 0.05, skill),
    aim: mix(0.2, 0.75, skill), // as a mask: share of dives with a late guess instead of simple following
    wait: mix(0.1, 0.7, skill), // as a mask: how often it waits for a narrow place
  };
}
export const makeBrain = (skill = 0.5, style = null) => ({ t: { ...traits(skill), ...style }, dives: {}, seen: {}, busy: 0, next: 0, todo: null, mask: null, own: null });

/** Runner. Call once per body tick, before bodyTick */
export function runnerThink(run, body, brain, rng, delay = 0.05) {
  const b = body.b, k = b.k, t = brain.t;
  if (brain.own !== body.id + '/' + body.e) {
    // A new body: old plans are void, the first look at the road takes a moment
    brain.own = body.id + '/' + body.e;
    brain.todo = null;
    brain.busy = k + ticks(0.5);
    brain.next = brain.busy;
    for (const trap of run.traps) brain.seen[trap.id] ??= { k: brain.busy };
  }
  for (const trap of run.traps) {
    if (brain.seen[trap.id]) continue;
    const at = k + ticks(delay);
    noticed(run, body, trap, at);
    let know = at + ticks(Math.max(0.2, rng.gauss(t.rt, t.rtsd)));
    if (rng.chance(t.lapse)) know += ticks(rng.range(0.3, 0.65));
    know = Math.max(know, brain.busy + ticks(t.queue));
    brain.busy = know;
    brain.seen[trap.id] = { k: know, wrong: rng.chance(t.misread) ? rng.int(1, 2) : 0 };
    brain.next = Math.min(brain.next, know);
  }
  if (brain.todo && k >= brain.todo.at) {
    bodyPress(run, body, brain.todo.move);
    brain.todo = null;
    brain.next = k + 5;
    return;
  }
  if (k < brain.next || brain.todo) return;
  brain.next = k + 6;
  const s = distK(k) + b.d, v = speedK(k);
  const blocks = run.field.ahead(s, v * (t.look / 10 + 0.3));
  for (const trap of run.traps) {
    const note = brain.seen[trap.id];
    if (!note || trap.s1 < s - 1 || trap.skip[body.id]) continue;
    if (k < note.k) {
      brain.next = Math.min(brain.next, note.k);
      continue;
    }
    if (note.wrong === 1) continue; // did not register at all
    blocks.push(note.wrong === 2 ? { ...trap, lanes: ((trap.lanes << 1) | (trap.lanes >> 2)) & 7 } : trap);
  }
  // Masks that come for us
  let dodge = null;
  for (const m of run.masks) {
    const d = m.dive;
    if (!d) continue;
    const at = contactAt(d, b.d);
    if (at < k + 2) continue;
    const eye = (brain.dives[d.id] ??= { lag: ticks(delay + Math.max(0.18, rng.gauss(t.rt * 0.86, t.rtsd))) + (rng.chance(t.lapse) ? ticks(0.4) : 0), late: rng.chance(t.late), last: ticks(Math.max(0.08, rng.gauss(t.last, t.lastsd))), done: false });
    if (k - eye.lag < d.k) {
      brain.next = Math.min(brain.next, d.k + eye.lag);
      continue;
    }
    const lane = laneAt(d, k - eye.lag), here = distK(at) + b.d, wall = { need: NEED.solid, lanes: threat(lane, d.gold), s0: here - 1, s1: here + 1 };
    if (!eye.late) blocks.push(wall); // jumps aside at once and trusts what it saw
    else if (k < at - eye.last) brain.next = Math.min(brain.next, at - eye.last);
    else if (!eye.done) {
      eye.done = true;
      dodge = { at, wall, lane };
    }
  }
  if (dodge) {
    // The last moment: stay or jump, never the same twice
    const way = (l) => (l < -1 || l > 1 ? false : !blocks.some((x) => x.lanes & laneBit(l) && x.need !== NEED.low && x.need !== NEED.high && x.s0 < dodge.wall.s1 + v * 0.25 && x.s1 > s - 1));
    const lanes = [b.lane - 1, b.lane, b.lane + 1].filter(way), w = lanes.map((l) => (dodge.wall.lanes & laneBit(l) ? 0.55 : 1));
    let r = rng.range(0, 1) * w.reduce((x, y) => x + y, 0), to = b.lane;
    for (let i = 0; i < lanes.length; i++) if ((r -= w[i]) <= 0) { to = lanes[i]; break; }
    if (to !== b.lane) {
      bodyPress(run, body, to < b.lane ? 'l' : 'r');
      brain.next = k + 5;
      return;
    }
  }
  // Coins pull, charged masks above a lane push
  taste.fill(0);
  for (const c of run.field.coins(s, s + v * 1.5)) taste[Math.min(26, Math.floor(((c.s - s) / v) * 10)) * 3 + c.lane + 1] -= c.y < 2 ? 0.28 : 0;
  for (const m of run.masks) if (m.charge > 0.8) for (let i = 5; i < 13; i++) taste[i * 3 + m.lane + 1] += 0.05;
  const found = plan({ k, d: b.d, lane: b.lane, pose: poseOf(b) }, blocks, t.look, taste);
  if (!found) {
    // Cornered: a wild move, like everybody
    if (rng.chance(0.5)) brain.todo = { move: rng.pick(['l', 'r', 'u']), at: k + ticks(rng.range(0.03, 0.12)) };
    return;
  }
  if (found.move && found.wait <= 6) brain.todo = { move: KEY[found.move], at: k + Math.max(0, Math.round(found.wait + rng.gauss(0, t.jitter) * HZ)) };
  else if (b.act === ACT.run && rng.chance(0.25 * t.skill + 0.08)) {
    // Rough play: somebody next to me who can be pushed, or right in front of my feet
    const o = run.bodies.find((x) => x !== body && Math.abs(x.b.d - b.d) < 1.8 && Math.abs(x.b.lane - b.lane) === 1);
    const front = run.bodies.find((x) => x !== body && x.b.lane === b.lane && x.b.d - b.d > 0.5 && x.b.d - b.d < 3.2);
    const free = (lane) => !blocks.some((x) => x.lanes & laneBit(lane) && x.s0 < s + v * 0.6);
    if (o && free(o.b.lane)) brain.todo = { move: o.b.lane > b.lane ? 'r' : 'l', at: k + 2 };
    else if (front && free(b.lane)) brain.todo = { move: 'd', at: k + 2 };
  }
}

/** How many lanes a runner can use at the moment of contact, and which */
function openLanes(run, metre) {
  let shut = 0;
  for (const x of [...run.field.ahead(metre - 3, 8), ...run.traps]) if ((x.need === NEED.solid || x.need === NEED.hole) && x.s0 < metre + 3.5 && x.s1 > metre - 1.5) shut |= x.lanes;
  return [-1, 0, 1].filter((l) => !(shut & laneBit(l)));
}
/** Loose mask. Call once per host tick */
export function maskThink(run, m, brain, rng, delay = 0.08) {
  const k = run.k, t = brain.t, mem = (brain.mask ??= {});
  if (mem.since !== m.since) Object.assign(mem, { since: m.since, next: k + ticks(0.8), stone: null, want: m.lane, mode: null, trail: {} });
  if (!run.bodies.length) return;
  // What the eye saw a reaction time ago
  const lag = ticks(delay + t.rt * 0.86);
  for (const b of run.bodies) {
    const list = (mem.trail[b.id] ??= []);
    if (!list.length || list.at(-1)[1] !== b.b.lane) list.push([k, b.b.lane]);
    if (list.length > 6) list.shift();
  }
  const saw = (b) => { let l = b.b.lane; for (const [at, x] of mem.trail[b.id] ?? []) if (at <= k - lag) l = x; return l; };
  const d = m.dive;
  if (d) {
    if (mem.dive !== d.id) {
      // A late guess or simple following
      Object.assign(mem, { dive: d.id, guess: rng.chance(t.aim) ? Math.max(1, Math.round(ticks(0.03) + Math.abs(rng.gauss(0.05, 0.045)) * HZ)) : 0, next: k });
    }
    const contact = nextContact(d, k, openOffsets(run));
    if (contact === Infinity) return;
    const prey = run.bodies.reduce((a, b) => (Math.abs(contactAt(d, b.b.d) - contact) < Math.abs(contactAt(d, a.b.d) - contact) ? b : a));
    if (mem.guess && k >= contact - ticks(DIVE.commit) - mem.guess && mem.guessed !== contact) {
      mem.guessed = contact;
      const lanes = openLanes(run, distK(contact) + prey.b.d), here = saw(prey);
      const near = lanes.filter((l) => Math.abs(l - here) <= 1 && (Math.abs(l - m.lane) <= 1 || m.gold));
      if (m.gold) mem.want = rng.chance(0.4) && here ? here : rng.sign();
      else if (near.length) mem.want = rng.chance(0.4) && near.includes(here) ? here : rng.pick(near);
    } else if (!mem.guess && k >= mem.next) {
      mem.want = saw(prey);
      mem.next = k + ticks(0.16);
    }
    if (m.gold && !mem.want) return; // the middle is covered anyway
    if (m.lane !== mem.want) steerMask(run, m.who, Math.sign(mem.want - m.lane));
    return;
  }
  if (k < mem.next || m.home > k) return;
  mem.next = k + 6;
  const open = run.bodies.filter((b) => b.b.safe < k + ticks(DIVE.windup + DIVE.flight));
  // Dive
  if (m.charge >= 1 && open.length) {
    const lead = open.reduce((a, b) => (b.b.d > a.b.d ? b : a)), lane = saw(lead);
    mem.patience ??= rng.chance(t.wait) ? k + ticks(rng.range(1, 2.4)) : k + ticks(rng.range(0.05, 0.5));
    const metre = distK(k + WINDUP + ticks(DIVE.flight)) + lead.b.d;
    if (k >= mem.patience || (rng.chance(t.wait) && openLanes(run, metre).length < 3)) {
      if (m.lane !== lane && !(m.gold && !lane)) return void steerMask(run, m.who, Math.sign(lane - m.lane));
      if (startDive(run, m.who)) mem.patience = undefined;
      return;
    }
  } else mem.patience = undefined;
  // Stone or wrath
  if (!mem.stone && (m.stone >= 1 || m.wrath >= 1) && open.length) {
    const target = rng.pick(open), big = m.wrath >= 1 && rng.chance(0.35), kinds = big ? [run.players[m.who].family] : ['raise'];
    let best = { kind: rng.pick(kinds), lane: target.b.lane, score: -1 };
    if ((big || m.stone >= 1) && rng.chance(t.smart)) {
      const s = maskRoad(run), here = distK(k), blocks = [...run.field.ahead(here - 15, 100), ...run.traps];
      const from = { k, d: target.b.d, lane: target.b.lane, pose: poseOf(target.b) }, base = plan(from, blocks, 18)?.cost ?? 0;
      for (const kind of kinds) for (const lane of [-1, 0, 1]) {
        const cost = plan(from, [...blocks, makeTrap(kind, lane, s, k, m.who)], 18)?.cost;
        const score = cost === undefined ? 0.5 : cost - base + rng.range(0, 0.5);
        if (score > best.score) best = { kind, lane, score };
      }
    }
    mem.stone = { ...best, at: k + ticks(rng.range(0.15, 0.5)), until: k + ticks(1.6) };
    mem.want = best.lane;
  } else if (!mem.stone && rng.chance(0.12)) mem.want = saw(rng.pick(run.bodies));
  if (m.gold) mem.want ||= m.lane;
  if (m.lane !== mem.want) return void steerMask(run, m.who, Math.sign(mem.want - m.lane));
  if (mem.stone && k >= mem.stone.at && (layTrap(run, m.who, mem.stone.kind, m.lane) || k > mem.stone.until)) mem.stone = null;
}

/** Everybody is a bot: used by tests, by the title screen and by tools/prove.mjs */
export function stepBots(run, brains, rng, tick) {
  tick(run);
  for (const m of [...run.masks]) maskThink(run, m, brains[m.who], rng);
  for (const body of [...run.bodies]) {
    while (body.b.k < run.k && run.bodies.includes(body)) {
      runnerThink(run, body, brains[body.who], rng);
      bodyTick(run, body);
    }
  }
}
