// Every request a player can make during a round. Arguments are already cleaned (net/protocol.js). Throw Error(code) to refuse. Owner: core.
import { REACH, HATCH, HEAR, KILL, MEET, SPEED, TIDE, WORK, TUBE, SABOTAGE } from '../data/config.js';
import { KITS } from '../data/kits.js';
import { JOBS, DUOS } from '../data/jobs.js';
import { STATUS } from '../net/protocol.js';
import { EMOTES } from '../data/looks.js';
import { check } from '../jobs/logic.js';
import { startDuo, turnDuo } from '../jobs/duo.js';
import { deckOf, planOf, openPlan, living, team, dist, fx, thing, note, no, moveTo, setPose, setMood, cardOf, everyone } from './state.js';
import { targetOf, kitTarget, sees } from './sight.js';
import { linkedHatches } from './reach.js';
import { startSabotage, fixTap, critical } from './alarm.js';
import { startMeeting, say, bonusJob, charge, checkEnd } from './flow.js';

const free = (s, a) => (s.round.phase === 'tide' && a.alive && a.aboard < 0) || no('not_now');
const able = (s, a) => free(s, a) && a.hatch < 0 && !a.eye && a.stuck <= s.now && a.blind <= s.now;
const wait = (s, n) => n * 1000 * (cardOf(s)?.n.wait ?? 1);

export const ACTS = {
  // ---- work
  work(s, a, { id }) {
    if (id < 0) return void (a.work = null);
    free(s, a);
    const job = a.jobs.find((j) => j.id === id && !j.done) ?? no('not_now'), p = deckOf(s).stations[job.station];
    if (dist(a, p) > REACH.use + 0.5) no('too_far');
    if (job.kind === 'scan' && living(s).some((o) => o !== a && o.work?.kind === 'scan')) no('occupied');
    a.work = { id, kind: job.kind, from: s.now, n: 0 };
    a.duo = a.spot = null;
  },
  step(s, a, { n }) {
    if (a.work) (a.work.n = n), fx(s, 'step', a.x, a.y, a.i, 3);
  },
  job(s, a, { id, proof }) {
    free(s, a);
    const job = a.jobs.find((j) => j.id === id && !j.done) ?? no('not_now'), w = a.work;
    if (w?.id !== id) no('not_now');
    if (dist(a, deckOf(s).stations[job.station]) > REACH.use + 0.8) no('too_far');
    if (s.now - w.from < JOBS[job.kind].min * 1000 - 150) no('too_fast');
    if (a.seat && !a.auto && !check(job.kind, job.seed, proof)) no('wrong');
    return finishJob(s, a, job);
  },
  duo(s, a, { id, part }) {
    const w = s.work;
    if (id < 0) return leaveSpot(s, a);
    if (!able(s, a)) no('not_now');
    const spot = w.spots.find((x) => x.id === id && !x.busy) ?? no('not_now'), d = deckOf(s).duos[spot.at];
    if (dist(a, part ? d.b : d.a) > REACH.use + 0.4) part = 1 - part;
    if (dist(a, part ? d.b : d.a) > REACH.use + 0.4) no('too_far');
    if (spot.who[part] >= 0 && spot.who[part] !== a.i) no('occupied');
    leaveSpot(s, a);
    spot.who[part] = a.i;
    a.spot = { id, part };
    a.work = null;
    // The first one lights the beam (shared.work.spots, cue spot). A high five takes two.
    if (spot.who.every((i) => i >= 0)) {
      for (const i of spot.who) fx(s, 'highfive', s.actors[i].x, s.actors[i].y, i, 8);
      spot.busy = true;
      w.runs.push({ id, at: spot.at, kind: spot.kind, who: [...spot.who], d: startDuo(spot.kind, (s.round.id * 7919 + id) & 0xffff, s.now), from: s.now, spoil: [false, false] });
      spot.who.forEach((i, k) => Object.assign(s.actors[i], { duo: { id, part: k }, spot: null }));
    }
  },
  turn(s, a, { k, v }) {
    const run = s.work.runs.find((r) => r.id === a.duo?.id) ?? no('not_now'), p = a.duo.part, got = turnDuo(run.d, p, k, v, s.now);
    if (got) fx(s, got === 'ok' ? 'step' : 'fail', a.x, a.y, a.i, 4);
    return { ok: got === 'ok' };
  },
  spoil(s, a, { on }) {
    if (a.side !== 'lurker') no('not_now');
    const run = s.work.runs.find((r) => r.id === a.duo?.id) ?? no('not_now');
    run.spoil[a.duo.part] = on;
  },

  // ---- hunting and reporting
  kill(s, a, { t }) {
    if (a.side !== 'lurker' || !a.alive || !(s.round.phase === 'tide' || s.round.phase === 'run')) no('not_now');
    if (a.hatch >= 0 || a.eye || a.duo || a.stuck > s.now || a.blind > s.now || Math.max(a.killAt, a.calm) > s.now) no('not_ready');
    const o = s.actors[t], best = targetOf(s, a);
    if (!o || !best || (best !== o && dist(a, o) > dist(a, best) + 0.8) || o.side === 'lurker' || !o.alive || o.aboard >= 0) no('too_far');
    const cooldown = s.round.phase === 'run' ? (s.run.kind === 'launch' ? 8 : 6) * 1000 : wait(s, s.table.cooldown);
    a.killAt = s.now + cooldown;
    a.work = null;
    if (o.shield >= 0) {
      const medic = s.actors[o.shield];
      o.shield = -1;
      a.killAt = s.now + KITS.medic.n.popWait * 1000;
      const k = 1 / Math.max(0.3, dist(a, o)), p = planOf(s), back = (m, dx, dy) => ((dx = p.slide(m.x, m.y, m.x + dx, m.y + dy)), moveTo(m, dx.x, dx.y));
      const dx = (o.x - a.x) * k, dy = (o.y - a.y) * k;
      back(o, dx, dy), back(a, -dx, -dy);
      fx(s, 'pop', o.x, o.y, o.i, HEAR.shield);
      medic?.note.push({ k: 'shield', i: o.i, t: Math.round(s.now) });
      if (medic) note(s, 'shield', medic.i, { o: o.i });
      note(s, 'popped', a.i, { o: o.i });
      return { shield: true };
    }
    if (a.kits.includes('puffer') && s.round.phase === 'tide') {
      o.swell = { at: s.now + KITS.puffer.n.swellAfter * 1000, pop: s.now + (KITS.puffer.n.swellAfter + KITS.puffer.n.popAfter) * 1000, by: a.i };
      note(s, 'swell', a.i, { o: o.i });
      fx(s, 'dart', a.x, a.y, a.i, 0);
      return { dart: true };
    }
    moveTo(a, o.x, o.y);
    a.stuck = s.now + KILL.lungeMs + KILL.stuckMs;
    setPose(a, 'lunge', a.stuck);
    die(s, o, a);
    return { killed: true };
  },
  report(s, a, { b }) {
    if (s.round.phase !== 'tide' || !a.alive || a.hatch >= 0) no('not_now');
    const body = s.bodies.find((x) => x.i === b && !x.hidden) ?? no('not_now');
    if (dist(a, body) > REACH.report + 0.5) no('too_far');
    note(s, 'report', a.i, { o: b });
    startMeeting(s, 'body', a.i, b);
  },
  button(s, a) {
    if (!able(s, a) || a.buttons < 1 || s.now - s.round.from < TIDE.noButton * 1000 || critical(s) || s.alarm?.kind === 'kraken') no('not_now');
    if (dist(a, deckOf(s).button) > REACH.button + 0.4) no('too_far');
    a.buttons--;
    note(s, 'button', a.i);
    startMeeting(s, 'button', a.i, -1);
  },

  // ---- kits
  kit(s, a, { n, t }) {
    const id = a.kits[n], kit = KITS[id];
    if (!kit?.button || !able(s, a)) no('not_now');
    if (a.kitAt[n] > s.now || a.charges[n] === 0) no('not_ready');
    let target = null;
    if (kit.target === 'actor') target = (t >= 0 && s.actors[t]?.alive && dist(a, s.actors[t]) <= kit.range + 0.6 ? s.actors[t] : kitTarget(s, a, n)) ?? no('too_far');
    KIT[id](s, a, target, kit);
    a.kitAt[n] = s.now + wait(s, kit.wait);
    if (a.charges[n] > 0) a.charges[n]--;
  },
  sabo(s, a, { k }) {
    if (a.side !== 'lurker') no('not_now');
    if (s.round.phase !== 'tide' || !a.alive) no('not_now');
    startSabotage(s, a, k);
  },
  fix(s, a) {
    if (!able(s, a)) no('not_now');
    fixTap(s, a);
  },

  // ---- ways
  hatch(s, a, { to }) {
    const phase = s.round.phase, deck = deckOf(s), plumber = a.kits.includes('plumber');
    if (!a.alive || !(phase === 'tide' || phase === 'run') || (a.side !== 'lurker' && !plumber)) no('not_now');
    if (a.hatchBusy > s.now) no('not_ready');
    if (a.hatch < 0) {
      if (to < 0 || a.stuck > s.now || a.duo) no('not_now');
      const h = deck.hatches[to] ?? no('not_now');
      if (dist(a, h) > REACH.hatch + 0.5) no('too_far');
      if (s.lab.weld.includes(to)) no('welded');
      if (a.hatchWait > s.now) no('not_ready');
      moveTo(a, h.x, h.y);
      Object.assign(a, { hatch: to, hatchBusy: s.now + HATCH.enterMs, hatchOut: s.now + (plumber ? HATCH.plumberHide : HATCH.hide) * 1000, work: null, hold: null });
      setPose(a, 'enter', s.now + HATCH.enterMs);
      return clank(s, a);
    }
    if (to < 0 || to === a.hatch) return climbOut(s, a);
    if (!linkedHatches(deck, openPlan(s), a.hatch, s.lab.weld).includes(to)) no('not_now');
    a.hatch = to;
    a.hatchBusy = s.now + HATCH.travelMs;
    moveTo(a, deck.hatches[to].x, deck.hatches[to].y);
  },
  ride(s, a, { id }) {
    const t = deckOf(s).map.tubes[id] ?? no('not_now');
    if (!able(s, a)) no('not_now');
    if (dist(a, { x: t.a[0], y: t.a[1] }) > REACH.use + 0.5) no('too_far');
    moveTo(a, t.b[0], t.b[1]);
    a.stuck = s.now + TUBE.rideMs;
    fx(s, 'whoosh', t.a[0], t.a[1], a.i, 12);
  },
  watch(s, a, { eye }) {
    if (eye && (!able(s, a) && !a.eye)) no('not_now');
    const w = deckOf(s).map.watch;
    if (eye && (w.kind !== 'cameras' || dist(a, { x: w.console[0], y: w.console[1] }) > REACH.use + 0.5)) no('too_far');
    a.eye = eye;
    s.lab.eyes = living(s).reduce((m, o) => m | (o.eye ? 1 << o.eye : 0), 0);
  },
  read(s, a, { what }) {
    const map = deckOf(s).map, p = what === 'log' ? map.watch.console : map.vitals;
    if (!able(s, a) || dist(a, { x: p[0], y: p[1] }) > REACH.use + 0.5) no('too_far');
    if (what === 'log') return { rows: (s.passes ?? []).slice(-8).map((q) => ({ gate: q.g, i: q.i, ago: Math.round((s.now - q.at) / 1000) })) };
    return { alive: Array.from({ length: 10 }, (_, i) => (s.actors[i] ? s.actors[i].alive : null)) };
  },
  board(s, a) {
    if (s.round.phase !== 'run') no('not_now');
    a.holding = true; // the hold itself is checked by the rules (alarm.js)
  },
  dash(s, a) {
    if (a.alive) {
      if (s.round.phase !== 'run' || a.dashes < 1) no('not_ready');
      a.dashes--;
      a.dash = s.now + SPEED.dashMs;
    } else {
      if (a.dash + SPEED.ghostDashWait * 1000 > s.now) no('not_ready');
      a.dash = s.now + SPEED.ghostDashMs;
    }
    fx(s, 'whoosh', a.x, a.y, a.i, a.alive ? 6 : 0);
  },

  // ---- talking
  say(s, a, { c }) {
    const phase = s.round.phase;
    if (!a.alive || !(phase === 'alibi' || phase === 'floor')) no('not_now');
    if (c.k === 'alibi') return { ok: say(s, a, c) };
    if (phase !== 'floor') no('not_now');
    const spot = s.meet.spot?.i === a.i && s.meet.spot.until > s.now;
    if (!spot && (a.said >= MEET.claims || a.saidAt + MEET.claimEveryMs > s.now)) no('slow_down');
    if (!spot) a.said++;
    a.saidAt = s.now;
    say(s, a, c);
  },
  vote(s, a, { t }) {
    const m = s.meet;
    if (!a.alive || s.round.phase !== 'floor') no('not_now');
    if (a.vote !== null && s.round.card !== 'ballot') no('voted');
    if (t >= 0 && (!s.actors[t]?.alive || (m.runoff && !m.runoff.includes(t)))) no('not_now');
    if (t < 0 && m.kind === 'last') no('not_now');
    a.vote = t;
    if (!m.voted.includes(a.i)) m.voted.push(a.i);
    fx(s, 'step', a.x, a.y, a.i, 99);
  },
  words(s, a, { n }) {
    const m = s.meet;
    if (m?.result?.out !== a.i || m.result.words >= 0 || (s.round.phase === 'exit' && s.now - s.round.from > MEET.wordsMs)) no('not_now');
    // "It was {name}!": the one they voted for or spoke against. Said by their own choice only.
    const last = m.log.findLast((x) => x.i === a.i && x.c.k === 'accuse')?.c.t ?? -1;
    m.result = { ...m.result, words: n, blame: n === 1 ? (a.vote >= 0 && a.vote !== a.i ? a.vote : last) : -1 };
  },
  bet(s, a, { t }) {
    if (a.alive || !s.meet || a.bet > -2 || !['slam', 'alibi', 'floor'].includes(s.round.phase) || (t >= 0 && !s.actors[t]?.alive)) no('not_now');
    a.bet = t;
  },
  /** A wave, a laugh, a dance. Ghosts are heard by ghosts only. Everybody near sees it on the body, too. */
  emote(s, a, { n }, ctx) {
    if (a.emoteAt > s.now) no('slow_down');
    a.emoteAt = s.now + 1200;
    if (a.alive || s.round.phase === 'lobby' || s.round.phase === 'win') {
      ctx.broadcast('emote', { i: a.i, n });
      s.heard = [...(s.heard ?? []).filter((h) => s.now - h.at < 2500), { i: a.i, n, at: s.now }];
    } else for (const o of everyone(s)) if (o.seat && !o.alive) ctx.send(o.seat, 'emote', { i: a.i, n });
    const [pose, face, ms] = GESTURE[EMOTES[n]] ?? [];
    if (face) setMood(a, face, s.now + 1500);
    if (pose && a.go < 0.2 && a.alive && !a.work && !a.duo && !a.hold && a.hatch < 0) setPose(a, pose, s.now + ms);
  },
  taunt(s, a, { n }, ctx) {
    if (a.alive || a.taunted || !a.killer) no('not_now');
    a.taunted = true;
    const killer = s.actors[a.killer.by];
    if (killer?.seat) ctx.send(killer.seat, 'taunt', { i: a.i, n });
  },
};

const GESTURE = { wave: ['wave', 'happy', 1200], laugh: ['shrug', 'laughing', 900], shock: [null, 'shocked'], cry: [null, 'crying'], angry: ['bang', 'angry', 900], dance: ['dance', 'laughing', 1800], point: ['point', 'suspicious', 1200], shrug: ['shrug', 'neutral', 1000] };

const KIT = {
  deckhand: (s, a, _, kit) => ((a.sonar = s.now + kit.n.lasts * 1000), fx(s, 'sonar', a.x, a.y, a.i, 3)),
  medic(s, a, o) {
    o.shield = a.i;
    fx(s, 'finish', a.x, a.y, a.i, 0);
  },
  plumber(s, a, _, kit) {
    const h = deckOf(s).hatches.find((x) => dist(a, x) <= kit.range) ?? no('too_far');
    if (s.lab.weld.includes(h.index)) no('welded');
    a.stuck = s.now + kit.n.weld * 1000;
    setPose(a, 'kneel', a.stuck);
    s.lab.weld.push(h.index);
    fx(s, 'weld', h.x, h.y, a.i, 6);
  },
  spark(s, a, _, kit) {
    fx(s, 'flash', a.x, a.y, a.i, 10);
    for (const o of living(s)) {
      if (o === a || dist(a, o) > kit.range || !planOf(s).sight(a.x, a.y, o.x, o.y)) continue;
      o.blind = s.now + kit.n.blind * 1000;
      if (o.side === 'lurker') o.calm = s.now + kit.n.noKill * 1000;
    }
  },
  tracker(s, a, o, kit) {
    a.tag = { t: o.i, until: s.now + kit.n.lasts * 1000 };
    fx(s, 'tagged', a.x, a.y, a.i, 0);
  },
  stalker(s, a, _, kit) {
    a.sprint = s.now + kit.n.lasts * 1000;
    fx(s, 'whoosh', a.x, a.y, a.i, 5);
  },
  inkjet(s, a, _, kit) {
    thing(s, 'ink', a.x, a.y, kit.n.lasts * 1000);
    fx(s, 'ink', a.x, a.y, -1, 8);
  },
  mimic(s, a, o, kit) {
    a.mask = { as: o.i, until: s.now + (kit.n.change + kit.n.lasts) * 1000 };
    a.stuck = s.now + kit.n.change * 1000;
    thing(s, 'puddle', a.x, a.y, kit.n.puddle * 1000);
    fx(s, 'slurp', a.x, a.y, -1, HEAR.slurp);
  },
  clownfish: (s, a) => fx(s, s.now % 2 ? 'clank' : 'thump', a.x, a.y, -1, HEAR.hatch),
};

export function finishJob(s, a, job) {
  job.done = true;
  a.work = null;
  fx(s, 'finish', a.x, a.y, a.i, 6);
  note(s, job.kind === 'scan' ? 'scan' : 'job', a.i, { v: job.room });
  if (job.kind === 'scan') a.scanned = true;
  if (a.side === 'crew') charge(s, job.bonus ? WORK.bonus : WORK.solo);
  if (a.jobs.every((j) => j.done)) bonusJob(s, a);
  return { ok: true };
}
export function leaveSpot(s, a) {
  for (const spot of s.work.spots) spot.who = spot.who.map((i) => (i === a.i && !spot.busy ? -1 : i));
  a.spot = null;
}
function clank(s, a) {
  s.clanks++;
  fx(s, 'clank', a.x, a.y, a.i, HEAR.hatch);
  note(s, 'hatch', a.i);
}
export function climbOut(s, a) {
  const plumber = a.kits.includes('plumber');
  Object.assign(a, { hatch: -1, hatchWait: s.now + (plumber ? HATCH.plumberWait : HATCH.wait) * 1000, wet: s.now + HATCH.prints * 1000, stuck: s.now + 300 });
  setPose(a, 'exit', s.now + 300);
  clank(s, a);
}
export function die(s, o, killer, style = killer?.style ?? 0) {
  const split = critical(s);
  Object.assign(o, { alive: false, deadAt: s.now, swell: null, work: null, duo: null, spot: null, hatch: -1, eye: 0, hold: null, holding: false, killer: { by: killer?.i ?? -1, style, at: Math.round(s.now) } });
  s.bodies.push({ i: o.i, x: o.x, y: o.y, at: s.now });
  s.fell.push(o.i);
  s.work.runs = s.work.runs.filter((r) => !r.who.includes(o.i) || void release(s, r));
  leaveSpot(s, o);
  fx(s, 'thump', o.x, o.y, o.i, HEAR.kill);
  note(s, 'kill', killer?.i ?? -1, split ? { o: o.i, v: 1 } : { o: o.i });
  checkEnd(s);
}
export function release(s, run) {
  for (const i of run.who) if (s.actors[i]) s.actors[i].duo = null;
  s.work.spots = s.work.spots.filter((x) => x.id !== run.id);
  s.work.again = s.now + WORK.duoWaitMs;
}
export { STATUS, team, everyone, SABOTAGE, DUOS };
