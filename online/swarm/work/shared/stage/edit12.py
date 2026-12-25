p='/home/games/online/shared/stage.js'
s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:120]); s=s.replace(a,b)

# 1. render skips empty children exactly like h() does
rep("""/** Patch and put keyboard focus back if a moved node lost it. */
function render(parent, kids) {
  const focus = parent.contains(document.activeElement) ? document.activeElement : null;
  patch(parent, kids);
""","""/** Patch and put keyboard focus back if a moved node lost it. Empty children are skipped, as in h(). */
function render(parent, kids) {
  const focus = parent.contains(document.activeElement) ? document.activeElement : null;
  patch(parent, h('', null, kids).kids);
""")

# 2. generated type options
rep("{ family, src } to load a file, or { make: 'round', weight: 190 } for a generated typeface","{ family, src } to load a file, or { make: 'round', weight: 1.1, width: 1, slant: 0 } for a built-in display face: sans sport round comic nib tech pixel")

# 3. open seats next to a character select
rep("""          // Big cards show the open seats too.
          !picks && Array.from({ length: Math.max(0, Math.min(max, 8) - people.length - 1) },""","""          // Open seats, so that a small group does not look like an empty screen.
          Array.from({ length: Math.max(0, Math.min(max, picks ? 6 : 8) - people.length - (picks ? 0 : 1)) },""")

# 4. results: what happens when the time is up
rep("""   * @param {string} [o.id] identifies the match. A new id replays the animation
""","""   * @param {'play'|'lobby'} [o.after='play'] what follows when the time is up, for the text next to the timer
   * @param {string} [o.id] identifies the match. A new id replays the animation
""")
rep("auto > 0 && h('span', { key: 'auto' }, fmt(S.nextIn, { n: auto }))","auto > 0 && h('span', { key: 'auto' }, fmt(o.after === 'lobby' ? S.lobbyIn : S.nextIn, { n: auto }))")
rep("  nextIn: 'Next round in {n}',\n","  nextIn: 'Next round in {n}',\n  lobbyIn: 'Lobby in {n}',\n")

# 5. flow
a=s.index("  /* everything between the rounds */"); b=s.index("  listen(window, 'blur', () => hud.blur());")
s=s[:a]+"""  /* everything between the rounds */
  let practice = false; // false, true, or 'starting' while a round without a lobby is on its way
  let flowed = null; // what flow() returned last
  let held = null; // a flow() call that waits for the loading screen
  let flowTimer = 0;
  /**
   * Title, lobby, countdown, connection overlays and results in one call, for games built on net.js and lobby.js.
   * Call it whenever something changed: onShared, onPlayers and onPhase. Clocks run by themselves.
   * @param {object} o
   * @param {object} o.net from createNet
   * @param {object} o.def lobby.def
   * @param {object} [o.state] lobby.view(). Defaults to net.shared.lobby
   * @param {object} [o.title] more fields for stage.title, e.g. { how, meta, backdrop }
   * @param {object} [o.lobby] more fields for stage.lobby, e.g. { backdrop, numbers }
   * @param {object|((results: any, state: any) => object)} [o.results] more fields for stage.results, or a function that makes them from state.results
   * @param {boolean} [o.soloLobby=true] false starts practice at once instead of showing the lobby first
   * @param {(screen: string, before: string|null) => void} [o.onScreen] runs whenever the screen changes, also when a button of the stage did it ("Practice with bots", back). Switch controls, camera and music here
   * @returns {'loading'|'title'|'joining'|'lobby'|'countdown'|'play'|'results'} what is on screen now
   */
  function flow(o) {
    const now = flowScreen(o);
    if (now !== flowed) {
      const before = flowed;
      flowed = now;
      o.onScreen?.(now, before);
    }
    return now;
  }
  function flowScreen(o) {
    const { net, def = {} } = o;
    cancel(flowTimer);
    // A loading screen stays until it is done, then this call is repeated.
    held = open.has('loading') ? o : null;
    if (held) return 'loading';
    const state = o.state ?? net.shared?.lobby;
    const act = (name, data) => {
      const reply = net.act(name, data);
      // Refusals written for people are shown, codes such as 'not_ready' are not.
      reply?.catch?.((error) => !dead && /\\s/.test(error?.message || '') && toast(error.message, { icon: 'info', tone: 'warn' }));
      return reply;
    };
    const quick = o.soloLobby === false;
    connection(net);
    if (net.online) practice = false;
    else {
      // Without a lobby for practice the title takes its place.
      if (quick && practice === true && state?.phase === 'lobby') practice = false;
      if (!practice) {
        countdown(null);
        title({
          ...o.title,
          onSolo() {
            practice = quick ? 'starting' : true;
            o.title?.onSolo?.();
            if (quick)
              Promise.resolve(act('start')).catch(() => {
                practice = false;
                if (!dead) flow(o);
              });
            flow(o);
          },
        });
        return 'title';
      }
    }
    if (!state?.phase || net.phase === 'joining') return 'joining';
    const players = arr(net.players).map((p) => {
      const seat = state.seats?.[p.id];
      const pick = seat && arr(def.picks).find((x) => x.id === seat.pick);
      return { ...p, color: seat?.color ?? p.color, icon: isPortrait(pick?.icon) ? pick.icon : undefined };
    });
    const now = () => net.time();
    const shared = { players, me: net.me, isHost: net.isHost, now };
    if (state.phase === 'results') {
      const extra = typeof o.results === 'function' ? o.results(state.results, state) : { ...state.results, ...o.results };
      const total = players.filter((p) => !p.isBot && p.connected !== false).length;
      const wish = Object.values(state.votes || {}).filter(Boolean).length;
      results({
        ...shared,
        id: 'round' + state.round,
        votes: state.votes,
        total,
        endsAt: state.endsAt,
        after: def.afterResults === 'play' || wish * 2 > total ? 'play' : 'lobby',
        onRematch: () => act('rematch'),
        onLobby: net.isHost ? () => act('toLobby') : undefined,
        ...extra,
      });
      return 'results';
    }
    if (state.phase === 'play') {
      practice &&= true;
      if (current || flowed !== 'play') playNow();
      if (flowed === 'countdown' && o.lobby?.numbers !== false) countdown(S.go);
      return 'play';
    }
    if (quick && !net.online) {
      // Practice without a lobby: only the numbers.
      if (current) playNow();
      const left = state.phase === 'countdown' ? secondsTo(state.startsAt, now) : null;
      if (left != null) practice = true;
      if (left > 0 && o.lobby?.numbers !== false) countdown(left);
      flowTimer = later(() => flow(o), 200);
      return 'countdown';
    }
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

"""+s[b:]
rep("""    if (progress == null || progress >= 1) return hide('loading');
""","""    if (progress == null || progress >= 1) {
      const was = hide('loading');
      if (held) flow(held);
      return was;
    }
""")
open(p,'w',encoding='utf8').write(s)

p='/home/games/online/shared/stage-css.js'
s=open(p,encoding='utf8').read()
# emoji and letters fill the portrait at any size
rep(".st-ava .st-pic{position:relative;width:100%;height:100%}",".st-ava{container-type:size}\n.st-ava .st-pic{position:relative;width:100%;height:100%}\n.st-ava .st-pic-txt{font-size:62cqmin}")
# open seats beside a character select, only where there is room
rep(".st:not([data-form=tall]) .st-empty{display:grid}",""".st:not([data-form=tall]) .st-empty{display:grid}
.st:not([data-form=wide]) .st-lobby[data-picks] .st-empty{display:none}
.st[data-form=wide] .st-lobby[data-picks] .st-empty{display:flex;align-items:center;gap:calc(10*var(--u));min-height:calc(52*var(--u));padding-inline:calc(9*var(--u));opacity:.42}
.st-lobby[data-picks] .st-empty::before{width:calc(36*var(--u));height:calc(36*var(--u));flex:none}
.st-lobby[data-picks] .st-empty::after{content:"";width:38%;height:.62em;border-radius:99px;background:var(--st-panel2)}""")
# the rules hug their content
rep(".st-rules{animation-delay:.12s}",".st-rules{animation-delay:.12s}\n.st[data-form=wide] .st-rules{align-self:start;max-height:100%;grid-template-rows:auto;overflow:hidden}\n.st[data-form=wide] .st-rules>.st-scroll{min-height:0}")
# parchment: the lettering has no paper on the loading screen
rep("[data-skin=parchment] .st-logo::after{","[data-skin=parchment] .st-loading .st-logo-text .st-l{color:#f3dcaa;text-shadow:0 2px 0 rgb(30 12 0/.7),0 0 .5em rgb(255 200 110/.25)}\n[data-skin=parchment] .st-logo::after{")
open(p,'w',encoding='utf8').write(s)
