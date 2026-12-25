// The rules of Undertow as one object. It runs in the host's browser (net/session.js) and in the operator's referee (net/referee.js) without a change.
// Pure: no DOM, no three.js, no Date, no Math.random. Time comes from ctx.time, chance from rngOf(state). Owner: core.
//
// createRules() -> rules
//   init(ctx) join(s, seat, ctx) leave(s, seat, ctx) presence(s, seat, connected, ctx)      room life, called by net.js or the referee
//   input(s, seatId, Input) action(s, seat, name, data, ctx) step(s, dt, ctx)                what players do, 30 steps per second
//   shared(s) -> Shared    mine(s, seatId) -> Mine    view(s, seatId) -> View                 the only three ways out
//   pack(s) -> small JSON of everything (secrets included)    unpack(saved, ctx) -> state     handover, sealed checkpoint
//   open(s) -> the part of a checkpoint everybody may read    reopen(saved, seen, ctx) -> state when only that part survived
// ctx: { time, seats:[{id,index,name,isBot,isHost,connected,owner}], seat(id), solo, save(), broadcast(name, data), send(seat, name, data) }
import { NET, WORK, GHOST } from '../data/config.js';
import { cleanAction, isMeeting, isFree } from '../net/protocol.js';
import { squeeze } from '../net/seal.js';
import { stepDuo } from '../jobs/duo.js';
import { motesAt } from './plankton.js';
import { lobby, createState, createActor, rngOf, deckOf, planOf, everyone, living, team, dist, fx, note, moveTo, speedOf, no } from './state.js';
import { viewOf } from './sight.js';
import { crowd, takeOver, goWindup, startRound, startTide, tideOver, floodOver, stepMeeting, stepRun, finish, tally, checkEnd, charge, openSpots } from './flow.js';
import { stepAlarm, stepHolds } from './alarm.js';
import { ACTS, die, release, climbOut } from './acts.js';
import { runBrain } from './bots.js';

const EMPTY_ACTOR = createActor(0, {}, 0, 0);
const LOBBY_ACTIONS = new Set(['ready', 'option', 'start', 'cancel', 'rematch', 'toLobby']);

export function createRules({ seed = 1 } = {}) {
  /** Actor of a seat, or null while watching. */
  const mineOf = (s, id) => {
    const a = s.actors[s.seats[id]?.i ?? -1];
    return a?.seat === id ? a : null;
  };
  const rules = {
    init(ctx) {
      const s = createState(seed);
      s.now = ctx.time;
      crowd(s, ctx);
      return s;
    },
    join(s, seat, ctx) {
      lobby.join(s.lobby, seat, ctx);
      s.seats[seat.id] ??= { i: -1, look: null };
      if (s.lobby.phase === 'play') takeOver(s, seat);
      else crowd(s, ctx);
    },
    leave(s, seat, ctx) {
      lobby.leave(s.lobby, seat, ctx);
      if (s.lobby.phase === 'play' || s.lobby.phase === 'results') goWindup(s, seat.id);
      else (delete s.seats[seat.id], crowd(s, ctx));
    },
    presence(s, seat, connected) {
      const a = mineOf(s, seat.id);
      if (a) (a.leftAt = connected ? 0 : s.now), (a.holding = false), (a.claim = null);
    },

    /** @param {import('../net/protocol.js').Input} v */
    input(s, seatId, v) {
      const a = mineOf(s, seatId);
      if (!a || !v) return;
      const c = a.claim;
      if (!c || c.x !== v.x || c.y !== v.y || c.go !== v.go || v.hold !== a.holding || c.facing !== v.facing) a.movedAt = s.now;
      a.claim = { x: v.x, y: v.y, facing: v.facing, go: v.go, warp: v.warp, at: s.now };
      a.holding = v.hold;
      a.stick = [v.sx, v.sy];
    },
    action(s, seat, name, data, ctx) {
      if (LOBBY_ACTIONS.has(name)) {
        const reply = lobby.action(s.lobby, seat, name, data, ctx);
        if (name === 'option') (s.round.map = s.lobby.opts.map === 'trench' ? 'trench' : 'reef'), resetLobby(s, ctx);
        return reply;
      }
      const d = cleanAction(name, data), a = mineOf(s, seat.id);
      if (a) a.movedAt = s.now;
      if (name === 'look') {
        const row = s.seats[seat.id];
        const same = a && s.lobby.phase !== 'lobby' ? a.color : everyone(s).some((o) => o !== a && o.seat && o.color === d.color) ? (a?.color ?? 0) : d.color;
        row.look = { ...d, color: same };
        if (a) Object.assign(a, row.look);
        if (s.lobby.phase === 'lobby') crowd(s, ctx);
        return { color: same };
      }
      if (name === 'card') {
        if (s.lobby.phase !== 'results' || !s.night.offer.includes(d.id)) no('not_now');
        return void (s.night.votes[seat.id] = d.id);
      }
      if (name === 'wish') return ctx.solo ? void (s.wish = d.side) : no('not_now');
      if (name === 'emote') {
        if (!a || (s.emoteAt?.[a.i] ?? 0) > s.now) no('slow_down');
        (s.emoteAt ??= {})[a.i] = s.now + 1200;
        // Ghosts are heard by ghosts only.
        if (a.alive || s.round.phase === 'lobby' || s.round.phase === 'win') ctx.broadcast('emote', { i: a.i, n: d.n });
        else for (const o of everyone(s)) if (o.seat && !o.alive) ctx.send(o.seat, 'emote', { i: a.i, n: d.n });
        return;
      }
      if (!ACTS[name] || s.lobby.phase !== 'play') no('not_now');
      if (!a) no('watching');
      return ACTS[name](s, a, d, ctx) ?? null;
    },

    step(s, dt, ctx) {
      s.now = ctx.time;
      const change = s.round.frozen ? null : lobby.step(s.lobby, ctx);
      if (change === 'play') startRound(s, ctx);
      if (change === 'lobby') resetLobby(s, ctx);
      if (s.round.frozen) return;
      while (s.fx.length && s.now - s.fx[0].at > 600) s.fx.shift();
      s.things = s.things.filter((t) => t.until > s.now);
      const phase = s.round.phase;
      if (isFree(phase)) {
        brains(s, dt, ctx, rules);
        for (const a of everyone(s)) move(s, a, dt);
      } else if (isMeeting(phase)) brains(s, dt, ctx, rules);
      if (phase === 'lobby') return stepLobby(s, dt);
      if (s.round.until && s.now >= s.round.until) {
        if (phase === 'deal') return startTide(s, true);
        if (phase === 'tide') return tideOver(s);
        if (phase === 'flood') return floodOver(s);
        if (phase === 'win') {
          if (s.lobby.phase === 'play') lobby.finish(s.lobby, tally(s), ctx);
          return;
        }
      }
      if (isMeeting(phase)) return stepMeeting(s, ctx);
      if (phase === 'masks' || phase === 'run') {
        if (phase === 'run') stepHolds(s, dt), hatches(s);
        return stepRun(s);
      }
      if (phase === 'tide') stepTide(s, dt);
    },

    // ---- the only ways out -----------------------------------------------------------------------------------
    shared(s) {
      const m = s.meet, phase = s.round.phase, open = m && (s.round.card === 'ballot' || phase === 'reveal' || phase === 'exit');
      const known = (a) => a.out || (!a.alive && (isMeeting(phase) ? true : a.gone || phase === 'win'));
      return {
        lobby: lobby.view(s.lobby),
        cast: everyone(s).map((a) => ({
          i: a.i, seat: a.seat, name: a.name, color: a.color, hat: a.hat, boots: a.boots, style: a.style, dance: a.dance, bot: a.seat ? null : a.bot,
          crown: !!a.seat && a.seat === s.night.crown, nose: s.night.nose.includes(a.seat ?? 'bot:' + a.bot), gone: known(a),
        })),
        round: { id: s.round.id, mode: s.round.mode, map: s.round.map, phase, tide: s.round.tide, from: Math.round(s.round.from), until: Math.round(s.round.until), left: Math.round(phase === 'tide' ? 0 : s.round.left), card: s.round.card, frozen: s.round.frozen, win: phase === 'win' ? { ...s.win, roles: everyone(s).map((a) => ({ i: a.i, side: a.side, kit: a.kits[0], won: a.side === s.win.side || !!a.clowned })) } : null },
        lab: { wet: s.lab.wet, next: s.lab.next, shut: s.lab.shut.map(([d, t]) => [d, Math.round(t)]), weld: s.lab.weld, eyes: s.lab.eyes },
        work: { charge: s.work.shown, goal: s.work.goal, spots: s.work.spots.map((x) => ({ id: x.id, at: x.at, kind: x.kind, hands: x.who.filter((i) => i >= 0).length, busy: x.busy })) },
        alarm: s.alarm && { kind: s.alarm.kind, by: -1, from: Math.round(s.alarm.from), until: Math.round(s.alarm.until), sites: s.alarm.sites, hp: s.alarm.hp, shown: s.alarm.shown },
        meet: m && {
          id: m.id, kind: m.kind, by: m.by, body: m.body, room: m.room, facts: m.facts, fell: m.fell, alibis: m.alibis, log: m.log.slice(-12), strings: m.strings, spot: m.spot && { i: m.spot.i, until: Math.round(m.spot.until) },
          voted: m.voted, votes: open ? (m.result?.votes ?? Object.fromEntries(living(s).filter((a) => a.vote !== null).map((a) => [a.i, a.vote]))) : null, runoff: m.runoff, result: phase === 'reveal' || phase === 'exit' ? m.result : null,
        },
        run: s.run && (phase === 'masks' || phase === 'run' || phase === 'win') ? { kind: s.run.kind, opens: Math.round(s.run.opens), exits: s.run.exits, need: s.run.need, lurkers: everyone(s).filter((a) => a.side === 'lurker').map((a) => a.i) } : null,
        night: {
          board: Object.entries(s.night.board).map(([seat, b]) => ({ seat, ...b })).sort((x, y) => y.pearls - x.pearls).slice(0, 10), crown: s.night.crown, offer: s.night.offer,
          cardVotes: Object.values(s.night.votes).reduce((sum, id) => ((sum[id] = (sum[id] ?? 0) + 1), sum), {}), ball: s.score ?? [0, 0],
        },
      };
    },
    mine: (s, seatId) => rules.mineOfActor(s, mineOf(s, seatId)),
    mineOfActor(s, a) {
      const over = s.round.phase === 'win';
      const roles = () => everyone(s).filter((o) => o.side).map((o) => ({ i: o.i, side: o.side, kit: o.kits[0] }));
      const base = { i: a?.i ?? -1, dead: !!a && !a.alive, side: a?.side ?? null, kits: a?.kits ?? [], mates: [], jobs: [], charges: a?.charges ?? [], buttons: a?.buttons ?? 0, scanned: !!a?.scanned, truth: null, alibis: [], notes: [], duo: null, ghost: null, killer: null, took: null, roles: over || (a && !a.alive) ? roles() : null };
      if (!a || s.lobby.phase === 'lobby') return base;
      const run = a.duo && s.work.runs.find((r) => r.id === a.duo.id);
      return {
        ...base,
        mates: a.side === 'lurker' ? everyone(s).filter((o) => o.side === 'lurker' && o !== a).map((o) => o.i) : [],
        jobs: a.jobs.map((j) => ({ ...j })), truth: isMeeting(s.round.phase) ? a.truth : null, alibis: isMeeting(s.round.phase) && a.side !== 'crew' ? alibisFor(s, a) : [],
        notes: a.note.slice(-6), duo: run ? { id: run.id, part: a.duo.part, kind: run.kind, seed: run.d.seed, spoil: run.spoil[a.duo.part], mate: run.who[1 - a.duo.part] } : null,
        ghost: a.alive ? null : { motes: a.motes, units: a.units, haunt: 0, bet: a.bet }, killer: a.killer, took: a.took,
      };
    },
    view: (s, seatId) => viewOf(s, mineOf(s, seatId)),
    viewOfActor: viewOf,

    // ---- keeping ---------------------------------------------------------------------------------------------
    /** Everything, secrets included. Default values are left out, numbers are rounded, old lines of the log go first. At most NET.packMax characters after squeeze(). */
    pack(s) {
      s.rng = rngOf(s).state;
      const tidy = (k, v) => (typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : k === 'brain' || k === 'fx' || k === 'claim' ? null : v);
      const blank = createState(0);
      const actors = s.actors.map((a) => a && Object.fromEntries(Object.entries(a).filter(([k, v]) => k === 'i' || k === 'x' || k === 'y' || JSON.stringify(v) !== JSON.stringify(EMPTY_ACTOR[k]))));
      const out = { ...s, actors, lobby: { ...s.lobby, results: s.lobby.phase === 'results' ? s.lobby.results : null } };
      for (const k of Object.keys(out)) if (JSON.stringify(out[k]) === JSON.stringify(blank[k])) delete out[k];
      let saved = JSON.parse(JSON.stringify(out, tidy));
      // The log is the only part that grows. Oldest rows go first when the compressed state gets too long for a checkpoint.
      for (let guard = 0; guard < 12 && saved.log?.rows.length && squeeze(saved).length > NET.packMax; guard++) saved.log = { ...saved.log, rows: saved.log.rows.slice(Math.ceil(saved.log.rows.length / 5)), rooms: saved.log.rooms.map((r) => r.slice(-Math.ceil(r.length * 0.8))) };
      return saved;
    },
    unpack(saved, ctx) {
      const s = { ...createState(1), ...saved };
      s.actors = (s.actors ?? []).map((a) => a && { ...EMPTY_ACTOR, ...a, claim: null, brain: null });
      s.fx = [];
      shift(s, ctx.time - s.now);
      reconcile(s, ctx);
      return s;
    },
    crowd,
    open: (s) => ({ lobby: { ...lobby.view(s.lobby), results: null }, night: s.night, round: { id: s.round.id, map: s.round.map, phase: s.round.phase, tide: s.round.tide }, looks: Object.fromEntries(Object.entries(s.seats).map(([id, r]) => [id, r.look])) }),
    /** The secrets are gone (new device, lost key): scores and looks stay, the open round is a draw. */
    reopen(saved, ctx) {
      const s = createState(ctx.time | 1);
      s.now = ctx.time;
      if (saved) {
        s.lobby = lobby.restore({ ...saved.lobby, phase: 'lobby', results: null }, null, ctx);
        s.night = { ...s.night, ...saved.night, offer: [], votes: {} };
        s.round.id = (saved.round?.id ?? 0) + 1;
        for (const [id, look] of Object.entries(saved.looks ?? {})) s.seats[id] = { i: -1, look };
      }
      crowd(s, ctx);
      return s;
    },
    mineOf,
  };
  return rules;
}

/** Seats may have come or gone while the state was asleep. */
function reconcile(s, ctx) {
  const here = ctx.seats.filter((p) => !p.isBot);
  for (const id of Object.keys(s.seats)) if (!here.some((p) => p.id === id)) goWindup(s, id);
  if (s.round.phase === 'lobby') return crowd(s, ctx);
  for (const p of here) if (!s.seats[p.id]) (lobby.join(s.lobby, p, ctx), takeOver(s, p));
}
/** After a handover the clock of the new host may differ: move every absolute time. */
function shift(s, by) {
  if (Math.abs(by) < 1) return void (s.now += by);
  const move = (o, keys) => keys.forEach((k) => o && o[k] > 0 && (o[k] += by));
  s.now += by;
  move(s.round, ['from', 'until']);
  move(s, ['saboAt']);
  move(s.log, ['start']);
  move(s.alarm, ['from', 'until', 'slapAt']);
  move(s.run, ['opens']);
  move(s.meet, ['began']);
  move(s.lobby, ['startsAt', 'endsAt']);
  move(s.work, ['shownAt', 'again']);
  s.lab.shut.forEach((d) => (d[1] += by));
  s.things.forEach((t) => (t.until += by));
  s.work.runs.forEach((r) => (move(r.d, ['last', 'at', 'miss']), move(r, ['from'])));
  if (s.motesBack) s.motesBack = s.motesBack.map((t) => (t ? t + by : 0));
  for (const a of everyone(s)) {
    move(a, ['killAt', 'slamAt', 'stuck', 'blind', 'calm', 'sprint', 'dash', 'hatchBusy', 'hatchOut', 'hatchWait', 'wet', 'sonar', 'seenBody', 'saidAt', 'deadAt', 'movedAt', 'leftAt', 'late']);
    a.kitAt = a.kitAt.map((t) => (t ? t + by : 0));
    move(a.swell, ['at', 'pop']), move(a.mask, ['until']), move(a.tag, ['until']), move(a.act, ['until']), move(a.mood, ['until']), move(a.work, ['from']), move(a.killer, ['at']);
  }
}
function resetLobby(s, ctx) {
  const map = s.lobby.opts.map === 'trench' ? 'trench' : 'reef';
  Object.assign(s.round, { phase: 'lobby', map, tide: 1, from: s.now, until: 0, left: 0, card: null });
  Object.assign(s, { lab: { wet: [], next: null, shut: [], weld: [], eyes: 0 }, bodies: [], things: [], alarm: null, meet: null, run: null, log: null, win: null });
  for (const a of everyone(s)) if (a.seat) s.seats[a.seat].i = -1;
  s.actors = [];
  crowd(s, ctx);
}
/** The puffer ball of the lobby. */
function stepLobby(s, dt) {
  const b = (s.ball ??= { x: deckOf(s).button.x, y: deckOf(s).button.y + 14, vx: 0, vy: 0 }), plan = planOf(s);
  if (!plan.clear(b.x, b.y, 0.3)) Object.assign(b, { x: s.actors.find(Boolean)?.x ?? 30, y: (s.actors.find(Boolean)?.y ?? 36) - 0.8, vx: 0, vy: 0 });
  for (const a of living(s)) {
    const d = dist(a, b);
    if (d < 0.75 && d > 0.01 && Math.hypot(b.vx, b.vy) < 3) {
      const v = 5 + a.go * 3;
      b.vx = ((b.x - a.x) / d) * v;
      b.vy = ((b.y - a.y) / d) * v;
      fx(s, 'kick', b.x, b.y, a.i, 20);
    }
  }
  const to = plan.slide(b.x, b.y, b.x + b.vx * dt, b.y + b.vy * dt, 0.32);
  if (Math.abs(to.x - b.x - b.vx * dt) > 0.01) b.vx *= -0.8;
  if (Math.abs(to.y - b.y - b.vy * dt) > 0.01) b.vy *= -0.8;
  Object.assign(b, { x: to.x, y: to.y, vx: b.vx * (1 - dt * 0.9), vy: b.vy * (1 - dt * 0.9) });
  s.things = [...s.things.filter((t) => t.kind !== 'ball'), { kind: 'ball', id: 0, x: b.x, y: b.y, a: 0, until: Infinity }];
}
/** Wind-ups, leavers after 3 s and people who fell asleep play by themselves. */
function brains(s, dt, ctx, rules) {
  for (const a of everyone(s)) {
    const quiet = s.now - (a.movedAt || s.now), online = a.seat && a.leftAt === 0;
    a.idle = !!a.seat && quiet > NET.idleMs && s.round.phase === 'tide';
    a.auto = (!!a.seat && (quiet > NET.sleepMs || (a.leftAt > 0 && s.now - a.leftAt > NET.leaveMs)) && s.round.phase !== 'lobby') || a.late > s.now;
    if (online && !a.auto) continue;
    if (!a.seat && a.leftAt && s.now - a.leftAt < NET.leaveMs) continue;
    runBrain(s, a, dt, ctx, rules);
  }
}

/** Slide towards where the player's own client has the body, never faster than allowed and never through a wall. */
function move(s, a, dt) {
  const v = speedOf(s, a), c = a.claim;
  if (!a.seat || a.auto) return; // moved by its brain
  if (!c || c.warp !== a.warp || v <= 0) return void (a.go = 0);
  a.facing = c.facing;
  a.go = c.go;
  const age = Math.min(160, s.now - c.at) / 1000, dx = c.x + Math.cos(c.facing) * c.go * v * age - a.x, dy = c.y + Math.sin(c.facing) * c.go * v * age - a.y, d = Math.hypot(dx, dy);
  a.spare = Math.min(v * 0.6, (a.spare ?? 0) + v * 1.12 * dt);
  const k = d > 0.004 ? Math.min(1, a.spare / d) : 0;
  a.spare -= d * k;
  if (!a.alive) {
    a.x = Math.max(0.5, Math.min(deckOf(s).width - 0.5, a.x + dx * k));
    a.y = Math.max(0.5, Math.min(deckOf(s).height - 0.5, a.y + dy * k));
    return;
  }
  const to = planOf(s).slide(a.x, a.y, a.x + dx * k, a.y + dy * k);
  a.x = to.x;
  a.y = to.y;
  if (a.work && Math.hypot(a.x - deckOf(s).stations[a.jobs.find((j) => j.id === a.work.id)?.station ?? 0].x, a.y - deckOf(s).stations[a.jobs.find((j) => j.id === a.work.id)?.station ?? 0].y) > 2.4) a.work = null;
  // The client is somewhere the host does not allow: bring it back.
  a.farAt = Math.hypot(c.x - a.x, c.y - a.y) > 1.6 ? a.farAt || s.now : 0;
  if (a.farAt && s.now - a.farAt > 500) (a.farAt = 0), moveTo(a, a.x, a.y);
}
function hatches(s) {
  for (const a of living(s)) if (a.hatch >= 0 && s.now >= a.hatchOut && a.hatchBusy <= s.now) climbOut(s, a);
}
function stepTide(s, dt) {
  const w = s.work, deck = deckOf(s);
  stepHolds(s, dt);
  if (stepAlarm(s, dt)) return finish(s, 'lurker', 'alarm');
  hatches(s);
  for (const a of living(s)) {
    if (a.swell && s.now >= a.swell.pop) {
      const by = s.actors[a.swell.by];
      fx(s, 'balloon', a.x, a.y, a.i, 20);
      die(s, a, by, 1);
      if (s.round.phase !== 'tide') return;
    }
    if (a.mask && a.mask.until <= s.now) (a.mask = null), fx(s, 'slurp', a.x, a.y, -1, 6);
    if (a.tag && (a.tag.until <= s.now || !s.actors[a.tag.t]?.alive)) a.tag = null;
    if (a.spot && dist(a, w.spots.find((x) => x.id === a.spot.id) ? (a.spot.part ? deck.duos[w.spots.find((x) => x.id === a.spot.id).at].b : deck.duos[w.spots.find((x) => x.id === a.spot.id).at].a) : a) > 2.4) ACTS.duo(s, a, { id: -1 });
  }
  for (const run of [...w.runs]) {
    if (stepDuo(run.d, s.now) === 'done') {
      const bad = run.who.some((i, k) => run.spoil[k] && s.actors[i].side === 'lurker');
      charge(s, bad ? WORK.spoil : WORK.duo);
      bad ? w.spoiled++ : w.clean++;
      for (const [k, i] of run.who.entries()) {
        fx(s, 'highfive', s.actors[i].x, s.actors[i].y, i, 8);
        note(s, bad && run.spoil[k] ? 'spoil' : 'duo', i, { o: run.who[1 - k] });
      }
      release(s, run);
      w.runs = w.runs.filter((r) => r !== run);
    } else if (s.now - run.from > 40000) {
      release(s, run);
      w.runs = w.runs.filter((r) => r !== run);
    }
  }
  if (w.again && s.now >= w.again) (w.again = 0), openSpots(s);
  if (s.now >= w.shownAt) {
    w.shownAt = s.now + WORK.publicMs;
    w.shown = Math.min(100, Math.floor((w.units / w.goal) * 100));
  }
  plankton(s, deck);
  diary(s, deck);
  checkEnd(s);
}
const MOTES = new Float32Array(GHOST.motes * 2);
function plankton(s, deck) {
  const ghosts = everyone(s).filter((a) => !a.alive);
  if (!ghosts.length) return;
  motesAt(deck, s.round.id, s.now, MOTES);
  let mask = 0;
  for (let i = 0; i < GHOST.motes; i++) if (s.motesBack[i] <= s.now) mask |= 1 << i;
  for (const a of ghosts)
    for (let i = 0; i < GHOST.motes; i++) {
      if (!((mask >> i) & 1) || Math.hypot(MOTES[i * 2] - a.x, MOTES[i * 2 + 1] - a.y) > GHOST.reach) continue;
      mask &= ~(1 << i);
      s.motesBack[i] = s.now + 7000;
      a.combo = [...a.combo.filter((t) => s.now - t < GHOST.comboMs), s.now];
      a.motes += a.combo.length >= GHOST.combo ? 2 : 1;
      note(s, 'mote', a.i);
      while (a.motes >= WORK.motesPerUnit && (a.side === 'lurker' || a.units < WORK.ghostUnits * s.round.tide)) {
        a.motes -= WORK.motesPerUnit;
        a.units++;
        if (a.side === 'lurker') for (const o of team(s, 'lurker')) o.killAt -= GHOST.lurkerUnit * 1000;
        else charge(s, WORK.ghost);
      }
    }
  s.motes = mask >>> 0;
}
/** Once per second: who was where, and who was alone with whom. */
function diary(s, deck) {
  if (s.diaryAt > s.now) return;
  s.diaryAt = s.now + 1000;
  const t = Math.round((s.now - s.log.start) / 1000), rooms = new Map();
  for (const a of living(s)) {
    const r = deck.roomAt(a.x, a.y), row = s.log.rooms[a.i];
    if (row.at(-1)?.[1] !== r) row.push([t, r]);
    if (deck.inRoom(a.x, a.y)) rooms.set(r, [...(rooms.get(r) ?? []), a.i]);
  }
  const pairs = new Set([...rooms.values()].filter((l) => l.length === 2).map((l) => l.join('-')));
  for (const key of pairs) s.alone[key] ??= t;
  for (const [key, from] of Object.entries(s.alone))
    if (!pairs.has(key)) {
      const [i, o] = key.split('-').map(Number);
      if (t - from >= 15) note(s, 'alone', i, { o, v: t - from });
      delete s.alone[key];
    }
}
/** Suggestions for liars. Built only from what this player saw. */
function alibisFor(s, a) {
  const deck = deckOf(s), t = a.truth ?? { r: 0, w: -1 }, near = deck.next[t.r].filter((r) => planOf(s).roomDry(r));
  const out = [{ kind: 'true', r: t.r, w: t.w }];
  if (near[0] !== undefined) out.push({ kind: 'safe', r: near[(a.i + s.round.tide) % near.length], w: -1 });
  const other = living(s).find((o) => o !== a && o.i !== t.w);
  if (other) out.push({ kind: 'bold', r: near[(a.i + 1) % Math.max(1, near.length)] ?? t.r, w: other.i });
  return out;
}
