// Host-side lobby and round flow: picks, teams, options, ready, bots, countdown, results, rematch.
// Pure functions on a JSON state, so it can live inside your checkpoint. stage.js draws it.
//
// const lobby = createLobby({ options: [...], teams: [...], picks: [...], minPlayers: 2, maxPlayers: 8, bots: { fill: 6 } });
// init: (ctx) => ({ lobby: lobby.init(ctx), ... })
// join: (s, seat, ctx) => lobby.join(s.lobby, seat, ctx)       leave: (s, seat, ctx) => lobby.leave(s.lobby, seat, ctx)
// action: (s, seat, name, data, ctx) => { if (lobby.owns(name)) return lobby.action(s.lobby, seat, name, data, ctx); ... }
// step: (s, dt, ctx) => { const change = lobby.step(s.lobby, ctx); if (change === 'play') startRound(s, ctx); if (change === 'lobby') clearRound(s); ... }
// when the round ends: lobby.finish(s.lobby, { title, rows, awards }, ctx)
// shared: (s) => ({ lobby: lobby.view(s.lobby), ... })
// restore: (saved, ctx, last) => ({ ...fresh(), ...saved, lobby: lobby.restore(saved?.lobby, last.shared?.lobby, ctx) })

const NAMES = new Set(['pick', 'color', 'team', 'ready', 'option', 'start', 'cancel', 'addBot', 'removeBot', 'rematch', 'toLobby', 'shuffleTeams']);
const no = (reason) => {
  throw new Error(reason);
};

/**
 * @param {{
 *   options?: {key:string,label:string,type?:'choice'|'toggle',values?:{value:any,label:string,hint?:string,icon?:string}[],default?:any}[],
 *   teams?: {name:string,color:string}[] | ((opts:any)=>{name:string,color:string}[]|null) | null,
 *   maxPerTeam?: number, picks?: {id:string,name:string}[], uniquePicks?: boolean, colors?: string[],
 *   minPlayers?: number, maxPlayers?: number,
 *   bots?: { fill?: number|((opts:any, people:number)=>number), max?: number, allowed?: boolean },
 *   countdownMs?: number, resultsMs?: number, afterResults?: 'lobby'|'play', readyStarts?: boolean
 * }} def
 *   bots.fill: total number of players a round should have, bots make up the difference at the start and leave afterwards.
 *   afterResults: 'play' starts the next round by itself, 'lobby' returns to the menu unless a majority asked for a rematch.
 */
export function createLobby(def = {}) {
  const d = { options: [], picks: [], minPlayers: 1, maxPlayers: 16, countdownMs: 3500, resultsMs: 16000, afterResults: 'lobby', readyStarts: true, ...def };
  const bots = { allowed: true, max: 15, ...(d.bots ?? {}) };
  const teamsOf = (L) => (typeof d.teams === 'function' ? d.teams(L.opts) : d.teams) || null;
  const valuesOf = (option) => (option.type === 'toggle' ? [false, true] : option.values.map((v) => v.value));
  const people = (ctx) => ctx.seats.filter((s) => !s.isBot && s.connected);
  const count = (L, team) => Object.values(L.seats).filter((s) => s.team === team).length;

  function smallestTeam(L) {
    const teams = teamsOf(L);
    if (!teams) return null;
    let best = 0;
    for (let i = 1; i < teams.length; i++) if (count(L, i) < count(L, best)) best = i;
    return best;
  }
  function freePick(L, wanted) {
    if (!d.picks.length) return null;
    const taken = new Set(d.uniquePicks ? Object.values(L.seats).map((s) => s.pick) : []);
    if (wanted && d.picks.some((p) => p.id === wanted) && !taken.has(wanted)) return wanted;
    return (d.picks.find((p) => !taken.has(p.id)) ?? d.picks[0]).id;
  }
  function freeColor(L, wanted) {
    if (!d.colors) return null;
    const taken = new Set(Object.values(L.seats).map((s) => s.color));
    if (wanted && d.colors.includes(wanted) && !taken.has(wanted)) return wanted;
    return d.colors.find((c) => !taken.has(c)) ?? d.colors[0];
  }
  function countdown(L, ctx) {
    // Phase changes are saved at once, so a new host continues from the right screen.
    ctx.save();
    L.phase = 'countdown';
    L.startsAt = Math.round(ctx.time + d.countdownMs);
    L.results = null;
    L.votes = {};
  }
  function fill(L, ctx) {
    if (!bots.allowed || bots.fill === undefined) return;
    const humans = ctx.seats.filter((s) => !s.isBot).length;
    const wanted = Math.min(d.maxPlayers, typeof bots.fill === 'function' ? bots.fill(L.opts, humans) : bots.fill);
    // Extra bots leave first, bots the host added by hand stay.
    while (ctx.seats.length > wanted) {
      const extra = ctx.seats.filter((s) => s.isBot && L.seats[s.id]?.filled).at(-1);
      if (!extra) break;
      ctx.removeBot(extra.id);
    }
    while (ctx.seats.length < wanted && ctx.seats.filter((s) => s.isBot).length < bots.max) {
      const seat = ctx.addBot();
      if (L.seats[seat.id]) L.seats[seat.id].filled = true;
      else break;
    }
  }
  /** Move bots, never people, until team sizes differ by at most one. */
  function balance(L, ctx) {
    const teams = teamsOf(L);
    if (!teams) return;
    for (let guard = 0; guard < 32; guard++) {
      const sizes = teams.map((_, i) => count(L, i));
      const big = sizes.indexOf(Math.max(...sizes)), small = sizes.indexOf(Math.min(...sizes));
      if (sizes[big] - sizes[small] < 2) return;
      const bot = ctx.seats.find((s) => s.isBot && L.seats[s.id]?.team === big);
      if (!bot) return;
      L.seats[bot.id].team = small;
    }
  }
  const enough = (L, ctx) => ctx.seats.length >= d.minPlayers || (bots.allowed && bots.fill !== undefined);
  const voters = (L, ctx) => people(ctx).filter((s) => L.votes[s.id]).length;

  return {
    def: d,
    owns: (name) => NAMES.has(name),
    init: () => ({ phase: 'lobby', opts: Object.fromEntries(d.options.map((o) => [o.key, o.default ?? valuesOf(o)[0]])), seats: {}, gone: {}, startsAt: 0, endsAt: 0, round: 0, votes: {}, results: null }),
    join(L, seat) {
      const old = (seat.owner && L.gone[seat.owner]) || {};
      if (seat.owner) delete L.gone[seat.owner];
      L.seats[seat.id] ??= {
        team: teamsOf(L)?.[old.team] && count(L, old.team) <= count(L, smallestTeam(L)) ? old.team : smallestTeam(L),
        pick: freePick(L, old.pick ?? (seat.isBot && d.picks.length ? d.picks[(seat.index * 5 + 3) % d.picks.length].id : null)),
        color: freeColor(L, old.color),
        ready: seat.isBot,
      };
      return L.seats[seat.id];
    },
    leave(L, seat) {
      const row = L.seats[seat.id];
      if (row && seat.owner) L.gone[seat.owner] = { team: row.team, pick: row.pick, color: row.color };
      const keys = Object.keys(L.gone);
      if (keys.length > 16) delete L.gone[keys[0]];
      delete L.seats[seat.id];
      delete L.votes[seat.id];
    },
    action(L, seat, name, data, ctx) {
      const row = L.seats[seat.id] ?? no('not_ready');
      const boss = () => seat.isHost || ctx.solo || no('Only the host can do that');
      const waiting = () => L.phase === 'lobby' || no('The round has started');
      if (name === 'pick') {
        if (L.phase === 'play') no('Pick between rounds');
        const id = data?.pick;
        if (!d.picks.some((p) => p.id === id)) no('Unknown choice');
        if (d.uniquePicks && Object.entries(L.seats).some(([k, s]) => k !== seat.id && s.pick === id)) no('Already taken');
        row.pick = id;
      } else if (name === 'color') {
        if (!d.colors?.includes(data?.color)) no('Unknown color');
        if (Object.entries(L.seats).some(([k, s]) => k !== seat.id && s.color === data.color)) no('Already taken');
        row.color = data.color;
      } else if (name === 'team') {
        waiting();
        const teams = teamsOf(L) ?? no('No teams in this mode');
        const team = data?.team;
        if (!Number.isInteger(team) || !teams[team]) no('Unknown team');
        const limit = d.maxPerTeam ?? Math.ceil(d.maxPlayers / teams.length);
        if (team !== row.team && count(L, team) >= limit) {
          // A bot gives up its place for a person.
          const bot = ctx.seats.find((s) => s.isBot && L.seats[s.id]?.team === team);
          if (!bot) no('That team is full');
          L.seats[bot.id].team = row.team;
        }
        row.team = team;
      } else if (name === 'ready') {
        waiting();
        row.ready = !!data?.ready;
      } else if (name === 'option') {
        boss();
        waiting();
        const option = d.options.find((o) => o.key === data?.key) ?? no('Unknown option');
        if (!valuesOf(option).includes(data.value)) no('Unknown value');
        L.opts[option.key] = data.value;
        const teams = teamsOf(L);
        for (const s of ctx.seats) if (L.seats[s.id]) L.seats[s.id].team = null;
        for (const s of ctx.seats) if (L.seats[s.id] && teams) L.seats[s.id].team = smallestTeam(L);
      } else if (name === 'shuffleTeams') {
        boss();
        waiting();
        if (!teamsOf(L)) no('No teams in this mode');
        const order = [...ctx.seats].sort((a, b) => ((a.index * 7919 + L.round * 31 + Math.round(ctx.time)) % 101) - ((b.index * 7919 + L.round * 31 + Math.round(ctx.time)) % 101));
        for (const s of order) L.seats[s.id].team = null;
        for (const s of order) L.seats[s.id].team = smallestTeam(L);
      } else if (name === 'start') {
        boss();
        waiting();
        if (!enough(L, ctx)) no('Needs ' + d.minPlayers + ' players');
        countdown(L, ctx);
      } else if (name === 'cancel') {
        boss();
        if (L.phase === 'countdown') L.phase = 'lobby';
        for (const s of Object.values(L.seats)) s.ready = false;
      } else if (name === 'addBot') {
        boss();
        waiting();
        if (!bots.allowed) no('No bots in this game');
        if (ctx.seats.length >= d.maxPlayers) no('The room is full');
        ctx.addBot();
      } else if (name === 'removeBot') {
        boss();
        waiting();
        const bot = data?.id ? ctx.seat(data.id) : ctx.seats.filter((s) => s.isBot).at(-1);
        if (!bot?.isBot) no('No bot to remove');
        ctx.removeBot(bot.id);
      } else if (name === 'rematch') {
        if (L.phase !== 'results') no('Not now');
        L.votes[seat.id] = data?.vote !== false;
      } else if (name === 'toLobby') {
        boss();
        if (L.phase === 'results') L.endsAt = 0;
        else no('Not now');
        L.votes = {};
      }
      return null;
    },
    /** Call once per simulation step. Returns 'countdown', 'play' or 'lobby' on the step where the phase changes. */
    step(L, ctx) {
      if (L.phase === 'lobby') {
        const here = people(ctx);
        if (d.readyStarts && here.length && !ctx.solo && here.length >= Math.min(2, d.minPlayers) && here.every((s) => L.seats[s.id]?.ready) && enough(L, ctx)) {
          countdown(L, ctx);
          return 'countdown';
        }
      } else if (L.phase === 'countdown') {
        if (!enough(L, ctx)) {
          L.phase = 'lobby';
          return 'lobby';
        }
        if (ctx.time >= L.startsAt) {
          fill(L, ctx);
          balance(L, ctx);
          L.phase = 'play';
          L.round++;
          ctx.save();
          return 'play';
        }
      } else if (L.phase === 'results') {
        const here = people(ctx).length, votes = voters(L, ctx);
        if (here && votes === here) {
          countdown(L, ctx);
          return 'countdown';
        }
        if (ctx.time >= L.endsAt) {
          if (d.afterResults === 'play' || votes * 2 > here) {
            countdown(L, ctx);
            return 'countdown';
          }
          L.phase = 'lobby';
          L.results = null;
          ctx.save();
          for (const s of ctx.seats.filter((x) => x.isBot && L.seats[x.id]?.filled)) ctx.removeBot(s.id);
          for (const s of ctx.seats) if (L.seats[s.id]) L.seats[s.id].ready = s.isBot;
          return 'lobby';
        }
      }
      return null;
    },
    /** End the round. results is any small JSON your results screen needs. */
    finish(L, results, ctx) {
      ctx.save();
      L.phase = 'results';
      L.results = results ?? {};
      L.votes = {};
      L.endsAt = Math.round(ctx.time + d.resultsMs);
    },
    /** In your restore(saved, ctx, last): lobby.restore(saved?.lobby, last.shared?.lobby, ctx).
     * The public view this player received is newer than the last checkpoint, so it wins. */
    restore(saved, seen, ctx) {
      const L = { ...this.init(ctx), ...(saved ?? {}), ...(seen ?? {}) };
      L.gone ??= {};
      return L;
    },
    /** Everything the screens need. Public. */
    view: (L) => ({ phase: L.phase, opts: L.opts, seats: L.seats, startsAt: L.startsAt, endsAt: L.endsAt, round: L.round, votes: L.votes, results: L.results }),
  };
}
