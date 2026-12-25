// The host's side of net.js: seats, lobby, world, what is sent. No DOM. Tests run it in the fake room. Owner: core.
import { createLobby } from '../../../../shared/lobby.js';
import { ARENAS, autoArena } from '../data/arenas.js';
import { LEVELS } from '../data/bots.js';
import { lobbyDef, MODES, NAME_A, NAME_B, perTeamFor, READY_ARENAS, TEAMS } from '../data/modes.js';
import { LIVE, NEUTRAL, PRESSES, STATUS, encodeSnapshot, readInput, readPress, teamOf } from '../protocol.js';
import { bodies, createWorld, dropBody, fillTeams, lineUp, pickCard, press, results, resumeMatch, setPhase, snapshotOf, startMatch, step, takeBody } from '../sim/index.js';

/** Settings for createNet that both sides must share. */
export const NET = { tick: 60, snapshotHz: 15, inputHz: 15, neutral: NEUTRAL, inputTimeoutMs: 800 };
/** Moments worth a checkpoint of their own. */
const SAVE_AT = new Set(['goal', 'phase', 'boost']);

export function createRules(lobby = createLobby(lobbyDef())) {
  const bodyOf = (s, seat) => { for (const b of s.w.bodies) if (b?.seat === seat.id) return b; };
  const need = (ok, text) => { if (!ok) throw Error(text); };
  const teamSize = (s, ctx, t) => ctx.seats.filter((x) => s.lobby.seats[x.id]?.team === t).length;

  /** Who stands in goal: volunteers of the lobby, else the person of a full team with the fewest turns. */
  function people(s, ctx, perTeam) {
    const rows = ctx.seats.map((x) => ({ seat: x.id, name: x.name, team: s.lobby.seats[x.id]?.team ?? 0, hero: s.lobby.seats[x.id]?.pick, keeper: s.keepers.includes(x.id) }));
    for (const team of [0, 1]) {
      const mine = rows.filter((r) => r.team === team);
      if (mine.length <= perTeam || mine.some((r) => r.keeper)) continue;
      mine.reduce((a, b) => ((s.turns[b.seat] ?? 0) <= (s.turns[a.seat] ?? 0) ? b : a)).keeper = true;
    }
    return rows;
  }
  function newWorld(s, ctx, phase) {
    const L = s.lobby, mode = MODES[L.opts.mode]?.ready ? L.opts.mode : 'league', perTeam = perTeamFor({ ...L.opts, mode }, teamSize(s, ctx, 0), teamSize(s, ctx, 1));
    const wanted = autoArena(perTeam), arena = ARENAS[L.opts.arena] ? L.opts.arena : READY_ARENAS.includes(wanted) ? wanted : READY_ARENAS[0], auto = !LEVELS.includes(L.opts.bots);
    s.w = createWorld({ seed: (Math.round(ctx.time) * 7919 + L.round * 104729 + 17) >>> 0, time: ctx.time, mode, arena, perTeam, half: L.opts.half, level: auto ? autoLevel(s, ctx) : L.opts.bots, boosts: L.opts.boosts, phase });
    s.w.autoLevel = auto;
    s.w.stayKeepers = s.keepers.filter(Boolean);
    fillTeams(s.w, people(s, ctx, perTeam));
    s.sign = signature(s, ctx);
    return s.w;
  }
  /** Auto: rookies while everybody finds the buttons, then what the last results asked for. */
  const autoLevel = (s, ctx) => LEVELS[s.level ?? (s.lobby.round <= 1 && (ctx.solo || ctx.seats.length <= 2) ? 0 : 1)];
  /** People against bots only: a clear win makes the bots better, a clear defeat worse. */
  function learn(s, r) {
    const human = [0, 1].map((t) => bodies(s.w).some((b) => b.team === t && b.seat !== null)), diff = r.score[0] - r.score[1], now = LEVELS.indexOf(s.w.level);
    s.level = Math.max(now, 1);
    if (human[0] !== human[1]) { const mine = (human[0] ? 1 : -1) * diff; s.level = Math.min(2, Math.max(0, now + (mine >= 3 ? 1 : mine <= -3 ? -1 : 0))); }
  }
  /** While the lobby is open the warm-up pitch follows teams, heroes and size. */
  const signature = (s, ctx) => JSON.stringify([s.lobby.opts, s.keepers, ctx.seats.map((x) => [x.id, s.lobby.seats[x.id]?.team, s.lobby.seats[x.id]?.pick])]);
  function warmup(s, ctx) {
    // Whoever is already running around stays where he is when only somebody else changed something.
    const old = s.w?.phase === 'warmup' ? new Map(bodies(s.w).filter((b) => b.seat !== null).map((b) => [b.seat, b])) : new Map();
    newWorld(s, ctx, 'warmup');
    lineUp(s.w, 2);
    s.w.balls = [];
    setPhase(s.w, 'warmup');
    for (const b of bodies(s.w)) { const was = old.get(b.seat); if (was && was.slot === b.slot) Object.assign(b, { x: was.x, y: was.y, z: was.z, vx: was.vx, vy: was.vy, vz: was.vz, yaw: was.yaw }); }
  }
  function names(s, rng) {
    const pick = () => rng.pick(NAME_A) + ' ' + rng.pick(NAME_B);
    s.names = [pick(), pick()];
    if (s.names[0] === s.names[1]) s.names[1] = pick();
  }
  /** Somebody left between two rounds and one side has two people more: the last one to arrive changes sides. A team everybody chose stays. */
  function even(s, ctx) {
    if (s.quit) for (let guard = 0; guard < 4; guard++) {
      const size = [0, 1].map((t) => teamSize(s, ctx, t)), big = size[0] > size[1] ? 0 : 1;
      if (size[big] - size[1 - big] < 2) break;
      s.lobby.seats[ctx.seats.filter((x) => s.lobby.seats[x.id]?.team === big).at(-1).id].team = 1 - big;
    }
    s.quit = false;
    tidy(s);
  }
  /** Volunteers for the goal must still sit in that team. */
  function tidy(s) { s.keepers = s.keepers.map((id, t) => (id && s.lobby.seats[id]?.team === t ? id : null)); }

  return {
    lobby,
    ...NET,
    init(ctx) {
      const s = { lobby: lobby.init(ctx), w: null, names: ['', ''], series: [0, 0], sign: '', keepers: [null, null], turns: {}, level: undefined, quit: false };
      warmup(s, ctx);
      names(s, s.w.rng);
      return s;
    },
    join(s, seat, ctx) { lobby.join(s.lobby, seat, ctx); },
    leave(s, seat, ctx) {
      if (s.lobby.phase !== 'lobby') s.quit = true;
      lobby.leave(s.lobby, seat, ctx); dropBody(s.w, seat.id); delete s.turns[seat.id]; tidy(s);
    },
    /** Connection lost: the bot takes the wheel at once. Back again: the stick does. */
    presence(s, seat, connected) { const b = bodyOf(s, seat); if (b) { b.auto = !connected; b.idleAt = s.w.time; } },
    input: (s, seat, raw) => readInput(raw),
    action(s, seat, name, data, ctx) {
      if (lobby.owns(name)) {
        const done = lobby.action(s.lobby, seat, name, data, ctx);
        if (name === 'team' || name === 'option' || name === 'shuffleTeams') tidy(s);
        return done;
      }
      const w = s.w, b = bodyOf(s, seat);
      if (PRESSES.includes(name)) {
        const d = readPress(name, data);
        if (b && d && (LIVE.has(w.phase) || name === 'emote')) { b.auto = false; b.idleAt = w.time; if (w.phase !== 'kickoff' || name === 'emote' || name === 'call') press(w, b, name, d); }
        return null;
      }
      const L = s.lobby.seats[seat.id];
      need(L, 'not_ready');
      if (name === 'jumpIn') {
        need(s.lobby.phase === 'play' && w.phase !== 'end', 'The match is over');
        need(!b, 'You already play');
        const count = (t) => bodies(w).filter((o) => o.seat !== null && o.team === t).length, wish = Number.isInteger(data?.slot) ? data.slot & 7 : -1, first = wish >= 0 ? teamOf(wish) : count(0) === count(1) ? (w.score[0] <= w.score[1] ? 0 : 1) : count(0) < count(1) ? 0 : 1;
        for (const [team, slot] of [[first, wish], [first, -1], [1 - first, -1]]) {
          const at = takeBody(w, seat.id, seat.name, team, L.pick, slot);
          if (at < 0) continue;
          L.team = team;
          return { slot: at, hero: w.bodies[at].hero, next: w.bodies[at].wantHero };
        }
        need(false, 'Everybody is on the pitch');
      }
      if (name === 'watch') { dropBody(w, seat.id); return null; }
      if (name === 'hero') { need(lobby.def.picks.some((p) => p.id === data?.hero), 'Unknown hero'); L.pick = data.hero; if (b) { if (b.keeper) b.pick = data.hero; else b.wantHero = data.hero === b.hero ? null : data.hero; } return { when: b && s.lobby.phase === 'play' ? 'next' : 'now' }; }
      if (name === 'keeper') {
        need(s.lobby.phase === 'lobby' || s.lobby.phase === 'results', 'Between rounds only');
        const on = data?.on !== false, other = s.keepers[L.team];
        need(!on || !other || other === seat.id, 'Your team has a Warden');
        s.keepers = s.keepers.map((id, t) => (id === seat.id ? null : on && t === L.team ? seat.id : id));
        return null;
      }
      if (name === 'card') { need(b && w.draft && pickCard(w, b, data?.i | 0), 'Too late'); return null; }
      if (name === 'skip') { if (b && w.phase === 'goal') w.skip[b.slot] = true; return null; }
      if (name === 'reroll') { need(seat.isHost || ctx.solo, 'Only the host can do that'); need(s.lobby.phase !== 'play', 'Between rounds only'); names(s, w.rng); return null; }
      throw Error('Not possible now');
    },
    step(s, dt, ctx) {
      const change = lobby.step(s.lobby, ctx);
      if (change === 'play') {
        even(s, ctx);
        newWorld(s, ctx, 'intro');
        startMatch(s.w, { first: s.lobby.round <= 1 });
      } else if (change === 'lobby') { warmup(s, ctx); names(s, s.w.rng); }
      else if (s.lobby.phase === 'lobby' && s.sign !== signature(s, ctx)) warmup(s, ctx);
      const w = s.w;
      w.time = ctx.time - dt * 1000;
      const done = step(w, dt, (slot) => { const seat = ctx.seat(w.bodies[slot].seat); return seat && seat.connected ? ctx.input(seat) : null; });
      if (w.events.length) for (const [name, data] of w.events.splice(0)) { ctx.broadcast(name, data); if (SAVE_AT.has(name) && s.lobby.phase === 'play') ctx.save(); }
      if (done === 'end' && s.lobby.phase === 'play') {
        const r = results(w);
        s.series[r.win]++;
        for (const b of bodies(w)) if (b.seat !== null) s.turns[b.seat] = (s.turns[b.seat] ?? 0) + b.wardenTurns;
        learn(s, r);
        lobby.finish(s.lobby, r, ctx);
      }
    },
    snapshot: (s) => encodeSnapshot(snapshotOf(s.w)),
    shared(s, ctx) {
      const w = s.w, all = bodies(w), voters = all.filter((b) => b.seat !== null && !b.auto);
      return {
        lobby: lobby.view(s.lobby),
        match: { mode: w.mode, arena: w.arena, perTeam: w.perTeam, half: w.half, score: [...w.score], series: s.series, names: s.names, colors: TEAMS.map((t) => t.color), golden: w.golden, emptyNets: w.emptyNets, skipVotes: voters.filter((b) => w.skip[b.slot]).length, skipNeed: voters.length, keepers: s.keepers, level: w.level },
        roster: all.map((b) => ({ slot: b.slot, team: b.team, keeper: b.keeper, hero: b.hero, seat: ctx.seat(b.seat)?.index ?? -1, name: b.name, bot: b.seat === null, auto: b.auto, boosts: b.boosts, points: b.stats.points, goals: b.stats.goals, ...(b.wantHero ? { next: b.wantHero } : {}) })),
        draft: w.draft ? { until: Math.round(w.draft.until), seats: w.draft.seats } : null, // keyed by slot
      };
    },
    /** Small on purpose: the match continues with a jump ball after a short count. Handover adds places and the ball. */
    checkpoint: (s) => save(s, false),
    handover: (s) => save(s, true),
    restore(saved, ctx, last) {
      const seen = last?.shared?.match, s = { lobby: lobby.restore(saved?.lobby, last?.shared?.lobby, ctx), w: null, names: saved?.names ?? seen?.names ?? ['', ''], series: saved?.series ?? seen?.series ?? [0, 0], sign: '', keepers: saved?.keepers ?? seen?.keepers ?? [null, null], turns: saved?.turns ?? {}, level: saved?.level ?? undefined, quit: false };
      if (saved?.w && s.lobby.phase !== 'lobby' && s.lobby.phase !== 'countdown') load(s, saved.w, ctx);
      else { warmup(s, ctx); if (s.lobby.phase === 'play') { newWorld(s, ctx, 'intro'); startMatch(s.w); } }
      if (!s.names[0]) names(s, s.w.rng);
      return s;
    },
  };
}
const r1 = (v) => Math.round(v * 10) / 10;
const trim = (list) => { let n = list.length; while (n && !list[n - 1]) n--; return list.slice(0, n); };
function save(s, exact) {
  const w = s.w;
  return {
    lobby: { ...s.lobby, results: s.lobby.phase === 'results' ? s.lobby.results : null }, names: s.names, series: s.series, keepers: s.keepers, turns: s.turns, level: s.level,
    w: s.lobby.phase === 'lobby' || s.lobby.phase === 'results' ? null : {
      mode: w.mode, arena: w.arena, perTeam: w.perTeam, halfTime: w.halfTime, level: w.level, autoLevel: w.autoLevel, useBoosts: w.useBoosts, clock: r1(w.clock), half: w.half, score: w.score, golden: w.golden, surge: w.surge, best: w.best, lastGoal: w.lastGoal, phase: w.phase, seed: w.seed + w.tick, draft: w.draft?.seats,
      bodies: bodies(w).map((b) => ({ slot: b.slot, hero: b.hero, seat: b.seat, name: b.name, bot: [b.bot.level, b.bot.habit, b.bot.line, b.bot.name], ult: Math.round(b.ult), flux: Math.round(b.flux), ...(b.boosts.length ? { boosts: b.boosts } : {}), ...(b.pick ? { pick: b.pick } : {}), ...(b.wantHero ? { wantHero: b.wantHero } : {}), ...(b.wardenTurns ? { wardenTurns: b.wardenTurns } : {}), stats: trim(Object.values(b.stats).map(r1)), ...(exact ? { at: [r1(b.x), r1(b.z), r1(b.yaw)] } : {}) })),
      ...(exact ? { balls: w.balls.filter((o) => !o.fake).map((o) => ({ x: r1(o.x), y: r1(o.y), z: r1(o.z), vx: r1(o.vx), vy: r1(o.vy), vz: r1(o.vz), owner: o.owner, charge: o.charge, els: o.els, chain: o.chain, hands: !!w.bodies[o.owner]?.hands })) } : {}),
    },
  };
}
function load(s, d, ctx) {
  const w = (s.w = createWorld({ seed: d.seed, time: ctx.time, mode: d.mode, arena: d.arena, perTeam: d.perTeam, half: d.halfTime, level: d.level, boosts: d.useBoosts }));
  fillTeams(w);
  for (const r of d.bodies ?? []) {
    const b = w.bodies[r.slot];
    if (!b) continue;
    const { stats, at, bot, ...rest } = r;
    Object.assign(b, rest, { bot: { level: bot[0], habit: bot[1], line: bot[2], name: bot[3] }, idleAt: w.time });
    if (b.seat !== null && !ctx.seat(b.seat)) { b.seat = null; b.name = b.bot.name; }
    Object.keys(b.stats).forEach((k, i) => { b.stats[k] = stats[i] ?? 0; });
  }
  Object.assign(w, { half: d.half, clock: d.clock, score: d.score, golden: d.golden, surge: d.surge, best: d.best, lastGoal: d.lastGoal ?? null, autoLevel: !!d.autoLevel, stayKeepers: s.keepers.filter(Boolean) });
  resumeMatch(w, d);
}
export { STATUS };
