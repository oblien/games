// One run is a match. Deaths inside it lead to respawns, so only a final
// result, leaving the match or leaving the page closes the run.
export function createRunTracker(ctx, meId, page = window) {
  const { bus } = ctx;
  const params = new URLSearchParams(page.location.search);
  const testing = ctx.testMode || params.has('test') || params.has('profile');
  let run = null;

  // No account identifiers, names, room codes or chat in event data. The
  // local bus also works with the SDK absent and during automated tests.
  function send(name, props) {
    if (testing) return;
    try {
      if (page.mindblown?.event) page.mindblown.event(name, props);
      else if (page.location.hostname.endsWith('.mindblown.ai')) {
        const mb = page.mindblown ||= {};
        const queue = mb.events ||= [];
        if (queue.length < 100) queue.push([name, props]);
      }
    } catch { /* telemetry must never interrupt the match */ }
  }
  function end(reason, won = false) {
    if (!run) return;
    const { mode, online, kills, deaths, headshots, intro, difficulty, elapsed, rule } = run;
    run = null;
    const summary = { mode, online, kills, deaths, headshots, intro, reason, completed: reason === 'over', won };
    send('game_end', { ...summary, difficulty, seconds: elapsed });
    if (rule) send('bow_trial_end', { rule, completed: summary.completed, seconds: elapsed });
    if (online && summary.completed) send('multiplayer_complete', { mode, won });
    bus.emit('run:summary', summary);
  }
  bus.on('war:start', ({ mode, online, difficulty = 'normal', intro = false, showcase }) => {
    end('restart');
    run = { mode, online, difficulty, intro, rule:showcase?.rule, kills: 0, deaths: 0, headshots: 0,
      elapsed: 0, startTime: 0, paused: false, shot: false, hit: false, ready: !online };
    send('game_start', { mode, online, difficulty, intro });
    if (showcase) send('bow_trial_start', { bow:showcase.bow, rule:showcase.rule });
    if (online) send('multiplayer_join', { mode });
  });
  bus.on('tutorial:complete', () => send('tutorial_complete', {}));
  bus.on('precision:round', ({ score, hits }) => send('precision_round', { score, hits }));
  bus.on('tutorial:skip', () => send('tutorial_skip', {}));
  bus.on('net:room', ({ host }) => send(host ? 'room_create' : 'room_join', {}));
  bus.on('ui:stack', ({ depth }) => {
    if (!run || run.online || run.paused === !!depth) return;
    run.paused = !!depth;
    send(depth ? 'game_pause' : 'game_resume', {});
  });
  bus.on('net:end', ({ reason }) => {
    if (run?.online && reason !== 'over') end(reason === 'left' ? 'left' : 'disconnect');
  });
  page.addEventListener('pagehide', e => {
    // A cached page can resume this very match. Do not credit it twice.
    if (!e.persisted) end('pagehide');
  });

  function milestone(name, extra) {
    const { mode, online, difficulty, intro, elapsed } = run;
    const props = { mode, online, difficulty, intro, seconds: elapsed, ...extra };
    send(name, props);
    bus.emit('run:' + name, props);
  }
  function observe(state) {
    if (!run) return;
    const me = state.players.find(p => p.id === meId);
    if (!me || (Number.isInteger(state.tick) && state.tick === run.lastTick)) return;
    run.lastTick = state.tick;
    // Join-in-progress can inherit another occupant's stats. Count changes
    // from our first snapshot, including deaths between dropped packets.
    if (!run.ready) {
      run.priorKills = me.kills;
      run.priorDeaths = me.deaths;
      run.startTime = state.t || 0;
      run.ready = true;
    } else {
      run.elapsed = Math.max(0, Math.round(((state.t || 0) - run.startTime) * 10) / 10);
      for (const event of state.events) {
        if (!run.shot && event.type === 'shot' && event.id === meId) {
          run.shot = true;
          milestone('first_shot');
        }
        if (event.type === 'hit' && event.by === meId && event.id !== meId && !event.arc) {
          if (event.head) run.headshots++;
          if (!run.hit) {
            run.hit = true;
            milestone('first_hit', { head: !!event.head });
          }
        }
      }
    }
    const kills = me.kills - (run.priorKills || 0);
    if (kills > 0 && !run.kills) milestone('first_kill');
    run.kills = Math.max(run.kills, kills);
    const deaths = me.deaths - (run.priorDeaths || 0);
    while (run.deaths < deaths) {
      run.deaths++;
      milestone('death', { number: run.deaths });
      if (run.deaths === 1) milestone('first_death', { beforeHit: !run.hit, beforeKill: !run.kills });
    }
    if (state.over) end('over', state.mode === 'team' ? state.winnerTeam === me.team : state.winner === meId);
  }
  return { observe, end };
}
