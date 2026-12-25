import re,sys
p='/home/games/online/shared/stage.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:90])
    s=s.replace(a,b)

# strings
rep("  startAnyway: 'Start anyway',\n","  startAnyway: 'Start anyway',\n  starting: 'Starting',\n  cancel: 'Cancel',\n  shuffle: 'Shuffle teams',\n  taken: 'Taken by {name}',\n")
# unused helper
rep("""  const button = (cls, label, onclick, extra = {}) =>
    h('button', { class: 'st-btn ' + cls, onclick, ...extra }, extra.icon ? pic(extra.icon) : null, h('span', { class: 'st-btn-t' }, label));
  const btn = (cls, ico, label, onclick, extra) => {
    const v = h('button', { class: 'st-btn ' + cls, onclick, ...extra }, pic(ico), label != null && h('span', { class: 'st-btn-t' }, label));
    return v;
  };
""","""  const btn = (cls, ico, label, onclick, extra) =>
    h('button', { class: 'st-btn ' + cls, onclick, ...extra }, pic(ico), label != null && h('span', { class: 'st-btn-t' }, label));
""")
# clock helper + lobby shapes
rep("""  /* lobby */
  let wanted = null;""","""  /* Whole seconds until a moment on the caller's clock. null when there is no such moment, NaN when no clock fits. */
  const secondsTo = (at, clock) => {
    if (!at) return null;
    const now = typeof clock === 'function' ? clock() : (clock ?? Date.now());
    // A simulation time compared with the wall clock would be nonsense.
    if (clock == null && at < 1e11) return NaN;
    return Math.max(0, Math.ceil((at - now) / 1000 - 0.05));
  };
  /** Redraw a screen while a clock runs on it. One timer per screen. */
  const again = (s, fn, on) => {
    cancel(s.timer);
    if (on) s.timer = later(() => [...open.values()].includes(s) && fn(), 200);
  };

  /* lobby */
  let wanted = null;""")
rep("""   * @param {object} o.def { options, teams, picks, colors, bots, minPlayers, maxPlayers }
   * @param {object} o.state { phase, opts, seats: { [id]: { team, pick, color, ready } }, startsAt, round }
   * @param {Array<object>} o.players [{ id, index, name, color, connected, isHost, bot, country }]
   * @param {string|object} o.me own seat id
   * @param {boolean} o.isHost
   * @param {(name: string, data?: object) => void} o.act receives 'pick' 'color' 'team' 'ready' 'option' 'start' 'addBot' 'removeBot'
   * @param {string} [o.note] replaces the status line, e.g. for people who wait for the next round
   * @param {number|(() => number)} [o.now] clock used with state.startsAt, defaults to Date.now
""","""   * @param {object} o.def { options, teams, picks, colors, bots, minPlayers, maxPlayers }, the same object lobby.js takes
   * @param {object} o.state { phase, opts, seats: { [id]: { team, pick, color, ready } }, startsAt, round }, i.e. lobby.view()
   * @param {Array<object>} o.players [{ id, index, name, color, connected, isHost, isBot }], i.e. net.players
   * @param {string|object} o.me own seat or its id
   * @param {boolean} o.isHost
   * @param {(name: string, data?: object) => void} o.act receives 'pick' 'color' 'team' 'ready' 'option' 'start' 'cancel' 'shuffleTeams' 'addBot' 'removeBot'
   * @param {string} [o.note] replaces the status line, e.g. for people who wait for the next round
   * @param {number|(() => number)} [o.now] clock of state.startsAt: net.time with net.js. Defaults to Date.now
   * @param {boolean} [o.numbers=true] show the big 3, 2, 1 while state.phase is 'countdown'
""")
rep("""    const teams = def.teams?.length ? def.teams.map((t, i) => ({ ...t, id: t.id ?? i, color: t.color || colors[i] })) : null;
""","""    const teamList = typeof def.teams === 'function' ? def.teams(state.opts || {}) : def.teams;
    const teams = teamList?.length ? teamList.map((t, i) => ({ ...t, id: t.id ?? i, color: t.color || colors[i] })) : null;
""")
rep("""        team,
        pick,
        ready: !!(seat.ready || p.bot || p.isHost),
""","""        bot: !!(p.bot ?? p.isBot),
        team,
        pick,
        ready: !!(seat.ready || p.bot || p.isBot || p.isHost),
""")
rep("""    const missing = Math.max(0, min - present.length);
""","""    const bots = def.bots !== false && def.bots?.allowed !== false;
    // With automatic bots a round can always start.
    const missing = bots && def.bots?.fill != null ? 0 : Math.max(0, min - present.length);
""")
rep("""    const now = typeof o.now === 'function' ? o.now() : (o.now ?? Date.now());
    const left = state.startsAt ? Math.max(0, Math.ceil((state.startsAt - now) / 1000)) : null;
    if (left) later(() => open.has('lobby') && open.get('lobby').again?.(), 250);
""","""    const left = state.phase && state.phase !== 'countdown' ? null : secondsTo(state.startsAt, o.now);
    const soon = left > 0 ? fmt(S.startingIn, { n: left }) : S.starting;
""")
rep("""          isHost && def.bots !== false && h('button', { class: 'st-seat', onclick: () => (play('tap'), send('addBot', {})) }, pic('bot'), h('span', {}, S.addBot)),
""","""          isHost && bots && h('button', { class: 'st-seat', onclick: () => (play('tap'), send('addBot', {})) }, pic('bot'), h('span', {}, S.addBot)),
""")
rep("""          people.some((p) => !p.team) && h('ul', { class: 'st-people st-unassigned' }, people.filter((p) => !p.team).map(row)),
""","""          people.some((p) => !p.team) && h('ul', { class: 'st-people st-unassigned' }, people.filter((p) => !p.team).map(row)),
          isHost && people.length > 2 && btn('st-ghost st-small st-shuffle', 'swap', S.shuffle, () => (play('tap'), send('shuffleTeams', {})), { disabled: left != null }),
""")
rep("""      const take = (i) => {
        const next = picks[(i + picks.length) % picks.length];
        if (next.id === seat.pick && wanted == null) return;
""","""      const owner = (x) => def.uniquePicks && people.find((q) => q.pick === x && !q.me);
      const take = (i, step = 0) => {
        let n = (i + picks.length) % picks.length;
        // The arrows skip characters that cannot be chosen.
        for (let k = 0; step && k < picks.length && (picks[n].locked || owner(picks[n])); k++) n = (n + step + picks.length) % picks.length;
        const next = picks[n];
        if (next.locked || owner(next) || (next.id === seat.pick && wanted == null)) return;
""")
rep("if (Math.abs(dx) > 44) take(at + (dx < 0 ? 1 : -1));","if (Math.abs(dx) > 44) take(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);")
rep("onclick: () => take(at - 1) }","onclick: () => take(at - 1, -1) }")
rep("onclick: () => take(at + 1) }","onclick: () => take(at + 1, 1) }")
rep("""            const who = people.filter((q) => q.pick === x && !q.me);
""","""            const who = people.filter((q) => q.pick === x && !q.me);
            const taken = owner(x);
""")
rep("""                title: x.name,
                style: { '--c': x.color || 'var(--st-accent)' },
                disabled: !!x.locked,
""","""                title: taken ? fmt(S.taken, { name: taken.name }) : x.name,
                style: { '--c': x.color || 'var(--st-accent)' },
                disabled: !!x.locked || !!taken,
""")
rep("""                  const n = (i + step + picks.length) % picks.length;
                  take(n);
                  this.parentNode.children[n]?.focus();
""","""                  take(i + step, step);
                  this.parentNode.querySelector('[aria-checked=true]')?.focus();
""")
rep("""    else if (left != null) status = fmt(S.startingIn, { n: left });
""","""    else if (left != null) status = soon;
""")
rep("""    const go = isHost
      ? btn('st-primary st-xl st-go', 'play', left != null ? fmt(S.startingIn, { n: left }) : late.length && !missing ? S.startAnyway : S.start, () => (play('start'), send('start', {})), {
          disabled: missing > 0 || left != null,
          'data-hot': !missing && !late.length && left == null ? '' : null,
        })
      : me &&
""","""    const go = isHost
      ? left != null
        ? btn('st-second st-xl st-go', 'x', S.cancel, () => (play('close'), send('cancel', {})), { key: 'stop' })
        : btn('st-primary st-xl st-go', 'play', late.length && !missing ? S.startAnyway : S.start, () => (play('start'), send('start', {})), {
            key: 'go',
            disabled: missing > 0,
            'data-hot': !missing && !late.length ? '' : null,
          })
      : me &&
""")
rep("""          'aria-pressed': !!seat.ready,
          'data-hot': seat.ready ? null : '',
        });
""","""          key: 'go',
          'aria-pressed': !!seat.ready,
          'data-hot': seat.ready ? null : '',
        });
""")
rep("""    s.again = () => lobby(o);
  }
""","""    if (state.phase === 'countdown' && o.numbers !== false && left > 0) countdown(left);
    else if (state.phase === 'lobby' && typeof count?.value === 'number') countdown(null);
    again(s, () => lobby(o), left != null);
  }
""")
# team score cleanup
rep("""          b.teams ||= [];
          part('teams', b.node, () => make('st-none', null));
""","""          part('teams', b.node, (rec) => {
            b.teams = [];
            rec.end = () => b.teams.splice(0).forEach((n) => n.remove());
            return make('st-none', null);
          });
""")
# hint and banner after clear
rep("    if (hintNode?.__m === value) return;\n    if (!hintNode)","    if (hintNode?.isConnected && hintNode.__m === value) return;\n    if (!hintNode?.isConnected)")
rep("    if (!bannerNode) {\n","    if (!bannerNode?.isConnected) {\n")
# results clock
rep("""   * @param {number} [o.autoIn] seconds until the next round starts, or a UTC timestamp in ms
""","""   * @param {number} [o.autoIn] seconds until the next round starts
   * @param {number} [o.endsAt] or the moment itself on the clock o.now, the way lobby.js reports it
   * @param {number|(() => number)} [o.now] net.time with net.js. Defaults to Date.now
""")
rep("""    const auto = o.autoIn == null ? null : o.autoIn > 1e9 ? Math.max(0, Math.ceil((o.autoIn - Date.now()) / 1000)) : Math.max(0, Math.ceil(o.autoIn));
""","""    const auto = o.endsAt ? secondsTo(o.endsAt, o.now) : o.autoIn == null ? null : Math.max(0, Math.ceil(o.autoIn));
""")
rep("""    s.again = () => open.get('results') === s && results(o);
    if (auto != null && o.autoIn > 1e9) {
      cancel(s.timer);
      s.timer = later(s.again, 500);
    }
""","""    again(s, () => results(o), !!o.endsAt && auto > 0);
""")
rep("auto != null && h('span', { key: 'auto' }, fmt(S.nextIn, { n: auto }))","auto > 0 && h('span', { key: 'auto' }, fmt(S.nextIn, { n: auto }))")
rep("const total = o.total ?? (rows.filter((r) => !r.bot).length || winners.length);","const total = o.total ?? (rows.filter((r) => !(r.bot ?? r.isBot)).length || winners.length);")
rep("p.icon ? pic(p.icon) : h('span', { class: 'st-pic st-face', html: face(p.id || p.name || '', { mood, bot: p.bot }) }),","p.icon ? pic(p.icon) : h('span', { class: 'st-pic st-face', html: face(p.id || p.name || '', { mood, bot: p.bot ?? p.isBot }) }),")
# connection
rep("""   * Overlays for joining, reconnecting and an absent host. Called automatically when a game was passed to createStage.
   * @param {object} source a net object or a snapshot
""","""   * Overlays for joining, reconnecting and an absent host. Called automatically when a game was passed to createStage.
   * @param {object} [source] net from net.js, a game or a snapshot. Defaults to the game passed to createStage
""")
rep("""    const s = source?.snapshot ?? source?.game?.snapshot ?? source ?? snapshot() ?? {};
    let kind = null;
    if (s.connection === 'joining') kind = 'joining';
    else if (s.connection === 'reconnecting') kind = 'reconnecting';
""","""    const s = source?.snapshot ?? (source && 'connection' in source ? source : snapshot()) ?? {};
    const phase = source?.handlers ? source.phase : null; // net.js knows when the host has really let us in
    let kind = null;
    if (s.connection === 'joining' || phase === 'joining') kind = 'joining';
    else if (s.connection === 'reconnecting') kind = 'reconnecting';
""")
open(p,'w',encoding='utf8').write(s)
