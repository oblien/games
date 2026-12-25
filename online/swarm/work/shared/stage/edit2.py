p='/home/games/online/shared/stage.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:90])
    s=s.replace(a,b)

rep("""const isImage = (v) => !!v && (v.nodeType ? true : IMAGE.test(String(v)));
""","""const isImage = (v) => !!v && (v.nodeType ? true : IMAGE.test(String(v)));
/** Pictures, drawings and emoji can stand for a person. A plain symbol from ICONS cannot. */
const isPortrait = (v) => !!v && (!!v.nodeType || !Object.hasOwn(ICONS, String(v)));
""")
rep("avatar({ ...p, icon: isImage(p.pick?.icon) ? p.pick.icon : null }),","avatar({ ...p, icon: isPortrait(p.pick?.icon) ? p.pick.icon : p.icon }),")
rep("""   * @param {Array<object>} [o.rows] ranking, best first
""","""   * @param {Array<object>} [o.rows] ranking, best first: { id, name, color, score, ... }
   * @param {Array<object>} [o.players] net.players. Rows, winners and awards may then name people by id alone
""")
rep("""    const rows = arr(o.rows).map((r, i) => ({ ...r, color: colorOf(r.color ?? i, colors), me: r.me ?? (meId != null && r.id === meId) }));
    const winners = (o.winners?.length ? arr(o.winners) : rows.slice(0, 1)).map((w, i) => ({ ...(rows.find((r) => r.id != null && r.id === w.id) || {}), ...w, color: colorOf(w.color ?? rows.find((r) => r.id === w.id)?.color ?? i, colors) }));
""","""    const known = (x) => {
      const id = typeof x === 'object' && x ? x.id : x;
      return id == null ? null : arr(o.players).find((p) => p.id === id);
    };
    const person = (x) => ({ ...known(x), ...(typeof x === 'object' ? x : { id: x, name: known(x)?.name ?? x }) });
    const rows = arr(o.rows).map((x, i) => {
      const r = person(x);
      return { ...r, color: colorOf(r.color ?? i, colors), me: r.me ?? (meId != null && r.id === meId) };
    });
    const winners = (arr(o.winners).length ? arr(o.winners) : rows.slice(0, 1)).map((x, i) => {
      const w = person(x);
      const r = rows.find((q) => q.id != null && q.id === w.id);
      return { ...r, ...w, color: colorOf(w.color ?? r?.color ?? i, colors) };
    });
    const mvp = o.mvp == null ? null : person(o.mvp);
""")
rep("""            (o.awards?.length || o.mvp) &&
""","""            (o.awards?.length || mvp) &&
""")
rep("""                o.mvp && h('li', { class: 'st-award st-award-mvp', key: 'mvp', style: { '--c': o.mvp.color || 'var(--st-accent)', '--i': 0 } }, h('span', { class: 'st-award-i' }, o.mvp.icon ? pic(o.mvp.icon) : pic('star')), h('span', { class: 'st-award-t' }, h('small', {}, S.mvp), h('bdi', {}, o.mvp.name), o.mvp.text && h('span', {}, o.mvp.text))),
""","""                mvp && h('li', { class: 'st-award st-award-mvp', key: 'mvp', style: { '--c': mvp.color || 'var(--st-accent)', '--i': 0 } }, h('span', { class: 'st-award-i' }, pic(mvp.icon || 'star')), h('span', { class: 'st-award-t' }, h('small', {}, S.mvp), h('bdi', {}, mvp.name), mvp.text && h('span', {}, mvp.text))),
""")
rep("const who = rows.find((r) => r.name === a.player || r.id === a.player);","const who = rows.find((r) => r.name === a.player || r.id === a.player) || known(a.player);")

rep("""  listen(window, 'blur', () => hud.blur());
""","""  /* everything between the rounds */
  let practice = false;
  /**
   * Title, lobby, countdown, connection overlays and results in one call, for games built on net.js and lobby.js.
   * Call it whenever something changed: onShared, onPlayers, onPhase and game.onConnectionChanged. Clocks run by themselves.
   * @param {object} o
   * @param {object} o.net from createNet
   * @param {object} o.def lobby.def
   * @param {object} [o.state] lobby.view(). Defaults to net.shared.lobby
   * @param {object} [o.title] more fields for stage.title, e.g. { how, meta, backdrop }
   * @param {object} [o.lobby] more fields for stage.lobby, e.g. { backdrop }
   * @param {object|((results: any, state: any) => object)} [o.results] more fields for stage.results, or a function that makes them from state.results
   * @param {boolean} [o.soloLobby=true] false starts practice at once instead of showing the lobby first
   * @returns {'title'|'joining'|'lobby'|'countdown'|'play'|'results'} what is on screen now
   */
  function flow(o) {
    const { net, def = {} } = o;
    const state = o.state ?? net.shared?.lobby;
    const act = (name, data) => net.act(name, data);
    if (net.online) practice = false;
    else if (!practice) {
      title({
        ...o.title,
        onSolo() {
          practice = true;
          o.title?.onSolo?.();
          if (o.soloLobby === false) act('start');
          flow(o);
        },
      });
      return 'title';
    }
    connection(net);
    if (!state?.phase || net.phase === 'joining') return 'joining';
    const players = arr(net.players).map((p) => {
      const seat = state.seats?.[p.id];
      const pick = seat && arr(def.picks).find((x) => x.id === seat.pick);
      return { ...p, color: seat?.color ?? p.color, icon: isPortrait(pick?.icon) ? pick.icon : undefined };
    });
    const shared = { players, me: net.me, isHost: net.isHost, now: () => net.time() };
    if (state.phase === 'results') {
      const extra = typeof o.results === 'function' ? o.results(state.results, state) : { ...state.results, ...o.results };
      results({
        ...shared,
        id: 'round' + state.round,
        votes: state.votes,
        total: players.filter((p) => !p.isBot && p.connected !== false).length,
        endsAt: state.endsAt,
        onRematch: () => act('rematch'),
        onLobby: net.isHost ? () => act('toLobby') : undefined,
        ...extra,
      });
    } else if (state.phase === 'play') playNow();
    else
      lobby({
        ...shared,
        def,
        state,
        act,
        onBack: net.online
          ? undefined
          : () => {
              practice = false;
              flow(o);
            },
        ...o.lobby,
      });
    return state.phase;
  }

  listen(window, 'blur', () => hud.blur());
""")
rep("""    title,
    lobby,
    play: playNow,
""","""    title,
    lobby,
    flow,
    play: playNow,
""")
open(p,'w',encoding='utf8').write(s)
