p='/home/games/online/shared/docs/stage.md'
s=open(p,encoding='utf8').read()
a=s.index("## Copy and paste: a whole game with net.js and lobby.js"); b=s.index("`stage.flow()` shows the right screen for the state and wires everything between two rounds:")
s=s[:a]+"""## Copy and paste: a whole game with net.js and lobby.js

This runs as it is (tap the button faster than the others). Replace the rules and draw your own scene.

```js
import { createNet } from '../../shared/net.js';
import { createLobby } from '../../shared/lobby.js';
import { createStage } from '../../shared/stage.js';

const lobby = createLobby({
  minPlayers: 2, maxPlayers: 8, bots: { fill: 4 },
  options: [
    { key: 'len', label: 'Round length', default: 20, values: [{ value: 20, label: '20 s' }, { value: 60, label: '1 min' }] },
    { key: 'mode', label: 'Mode', values: [{ value: 'ffa', label: 'Free for all', hint: 'Everyone alone', icon: 'sword' }, { value: 'duo', label: 'Teams', hint: 'Red against blue', icon: 'flag' }] },
    { key: 'power', label: 'Power-ups', hint: 'Every tenth tap counts double', type: 'toggle', default: true, icon: 'bolt' },
  ],
  teams: (opts) => (opts.mode === 'duo' ? [{ name: 'Red Foxes', color: '#ff4b5c' }, { name: 'Blue Whales', color: '#2f8dff' }] : null),
  picks: [
    { id: 'fox', name: 'Finn', blurb: 'Fast and rude.', icon: '🦊', color: '#ff8a2b', stats: { Speed: 5, Power: 2 } },
    { id: 'bear', name: 'Bruno', blurb: 'Takes his time.', icon: '🐻', color: '#b07a4a', stats: { Speed: 2, Power: 5 } },
  ],
});

export function mount(root, game) {
  const stage = createStage(root, {
    game, title: 'Fox Rush', tagline: 'Steal the henhouse',
    skin: 'comic', vars: { '--st-accent': '#ffd54a' },
    // art: { background: 'scene' },                       // your canvas behind the menus instead of the skin's own background
    // sound: (name) => sfx.ui(name),
  });
  let screen = null;

  const ui = () => stage.flow({
    net, def: lobby.def,
    title: { meta: ['2-8 players', 'Quick rounds'], how: [{ icon: 'hand', title: 'Tap', text: 'Every tap steals a hen.', keys: '[Space] Steal', touch: 'Tap the big button' }] },
    results: (r) => ({ ...r, columns: [{ key: 'score', label: 'Hens' }] }),
    onScreen(now) {                                        // the one place to switch controls, camera and music
      screen = now;
      if (now !== 'play') stage.hud.clear();
    },
  });

  const net = createNet(game, {
    init: (ctx) => ({ lobby: lobby.init(ctx), hens: {}, ends: 0 }),
    restore: (saved, ctx, last) => ({ hens: {}, ends: 0, ...saved, lobby: lobby.restore(saved?.lobby, last.shared?.lobby, ctx) }),
    join: (s, seat, ctx) => { lobby.join(s.lobby, seat, ctx); s.hens[seat.id] ??= 0; },
    leave: (s, seat, ctx) => { lobby.leave(s.lobby, seat, ctx); delete s.hens[seat.id]; },
    action(s, seat, name, data, ctx) {
      if (lobby.owns(name)) return lobby.action(s.lobby, seat, name, data, ctx);
      if (name === 'steal' && s.lobby.phase === 'play') {
        const n = ++s.hens[seat.id];
        if (s.lobby.opts.power && n % 10 === 0) s.hens[seat.id]++;
        if (n % 10 === 0) ctx.broadcast('streak', { id: seat.id, n });
      }
    },
    step(s, dt, ctx) {
      if (lobby.step(s.lobby, ctx) === 'play') {
        for (const id in s.hens) s.hens[id] = 0;
        s.ends = Math.round(ctx.time + s.lobby.opts.len * 1000);
      }
      if (s.lobby.phase !== 'play') return;
      for (const seat of ctx.seats) if (seat.isBot && ctx.tick % (9 + seat.index * 3) === 0) s.hens[seat.id]++;
      if (ctx.time < s.ends) return;
      const rows = ctx.seats.map((x) => ({ id: x.id, score: s.hens[x.id] })).sort((a, b) => b.score - a.score);
      lobby.finish(s.lobby, {
        title: ctx.seat(rows[0].id).name + ' wins!', rows,
        awards: [{ icon: 'fire', title: 'Quickest paws', player: rows[0].id, text: rows[0].score + ' hens' }],
      }, ctx);
    },
    snapshot: () => null,
    shared: (s) => ({ lobby: lobby.view(s.lobby), hens: s.hens, ends: s.ends }),
    onShared: () => ui(), onPlayers: () => ui(), onPhase: () => ui(),
    onEvent(name, d) {
      const who = net.players.find((p) => p.id === d.id);
      if (name === 'streak' && who) stage.feed({ left: who, icon: 'fire', right: d.n + ' hens', me: who.id === net.me?.id });
    },
  });
  ui();

  const steal = () => net.act('steal');
  const key = (e) => e.code === 'Space' && !e.repeat && screen === 'play' && steal();
  addEventListener('keydown', key);

  let frame = requestAnimationFrame(function draw() {      // cheap: the stage writes only what changed
    frame = requestAnimationFrame(draw);
    if (screen !== 'play') return;
    const { hens, ends } = net.shared;
    stage.hud.timer(Math.max(0, (ends - net.time()) / 1000));
    stage.hud.score({ list: net.players.map((p) => ({ id: p.id, name: p.name, color: p.color, score: hens[p.id] ?? 0, me: p.id === net.me?.id })).sort((a, b) => b.score - a.score) });
    stage.hud.ability('steal', { icon: 'hand', key: 'Space', label: 'Steal', big: true, onPress: steal });
    stage.hint({ key: '[Space] Steal a hen', touch: 'Tap the button to steal a hen' });
  });

  return {
    ...net.handlers,
    viewport: (view) => stage.viewport(view),              // required: keeps everything out of the ONVO bar and the notch
    dispose() { cancelAnimationFrame(frame); removeEventListener('keydown', key); net.dispose(); stage.dispose(); },
  };
}
```

"""+s[b:]
open(p,'w',encoding='utf8').write(s)
