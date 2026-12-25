// Everything the behaviour tests need, on window.lib
globalThis.Buffer ??= { byteLength: (s) => new TextEncoder().encode(s).length };
import * as stageLib from '/home/games/online/shared/stage.js';
import * as cssLib from '/home/games/online/shared/stage-css.js';
import { createLobby } from '/home/games/online/shared/lobby.js';
import { createNet } from '/home/games/online/shared/net.js';
import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { def, teams, people } from '../demo.js';
window.lib = { ...stageLib, cssLib, createLobby, createNet, fakeRoom, demoDef: def, demoTeams: teams, people };
window.demo?.stage?.dispose?.();

/** A tiny real game on net.js + lobby.js. Returns { net, stage, screens, ui } for one seat. */
window.play = function play(room, game, root, { skin = 'glass', lobbyDef = {}, flow = {}, stage: stageOptions = {} } = {}) {
  const lobby = createLobby({
    minPlayers: 2, maxPlayers: 6, countdownMs: 3000, resultsMs: 12000, bots: { fill: 4 },
    options: [{ key: 'mode', label: 'Mode', values: [{ value: 'a', label: 'Alpha', hint: 'First' }, { value: 'b', label: 'Beta', hint: 'Second' }] }, { key: 'turbo', label: 'Turbo', type: 'toggle', default: false }],
    picks: [{ id: 'fox', name: 'Finn', icon: '🦊', color: '#ff8a2b', stats: { Speed: 5 } }, { id: 'bear', name: 'Bruno', icon: '🐻', stats: { Speed: 2 } }, { id: 'owl', name: 'Olga', icon: '🦉', stats: { Speed: 3 } }],
    ...lobbyDef,
  });
  const out = { screens: [], lobby, returned: null };
  let ready = false;
  out.ui = () => {
    if (!ready) return;
    out.returned = out.stage.flow({ net: out.net, def: lobby.def, onScreen: (now, before) => out.screens.push([before, now]), results: (r) => ({ ...r, columns: [{ key: 'score', label: 'Coins' }] }), ...flow });
  };
  out.stage = stageLib.createStage(root, { game, title: 'Coin Rush', tagline: 'Shiny', skin, ...stageOptions });
  out.net = createNet(game, {
    init: (ctx) => ({ lobby: lobby.init(ctx), ends: 0 }),
    restore: (saved, ctx, last) => ({ ends: 0, ...saved, lobby: lobby.restore(saved?.lobby, last.shared?.lobby, ctx) }),
    join: (s, seat, ctx) => void lobby.join(s.lobby, seat, ctx),
    leave: (s, seat, ctx) => lobby.leave(s.lobby, seat, ctx),
    action: (s, seat, name, data, ctx) => { if (lobby.owns(name)) return lobby.action(s.lobby, seat, name, data, ctx); throw Error('nope'); },
    step(s, dt, ctx) {
      if (lobby.step(s.lobby, ctx) === 'play') s.ends = ctx.time + 4000;
      if (s.lobby.phase === 'play' && ctx.time > s.ends) lobby.finish(s.lobby, { title: ctx.seats[0].name + ' wins!', rows: ctx.seats.map((x, i) => ({ id: x.id, score: 10 - i })), awards: [{ icon: 'fire', title: 'Greedy', player: ctx.seats[0].id, text: '7 coins' }] }, ctx);
    },
    snapshot: () => ({ a: 1 }),
    shared: (s) => ({ lobby: lobby.view(s.lobby), ends: s.ends }),
    onShared: () => out.ui(), onPlayers: () => out.ui(), onPhase: () => out.ui(),
  });
  room.attach(game, out.net.handlers);
  ready = true;
  out.ui();
  return out;
};
