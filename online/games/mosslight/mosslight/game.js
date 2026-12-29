import { mount as mountIsland } from './main.js';
import { createBattle } from './royale/main.js';
import { session } from './royale/room.js';

// One island per player session. An arena round borrows focus, never the
// island save. Both worlds keep their WebGL resources for the return trip.
/** @type {import('onvo/game').MountGame} */
export function mount(root, game) {
  const island = document.createElement('div');
  const arena = document.createElement('div');
  island.id = 'islandGame';
  arena.id = 'battleGame';
  root.append(island);
  document.body.classList.toggle(
    'mobile',
    matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 0,
  );
  let focused = true;
  const room = session(game, (mode) => battle.showScreen(mode));
  const exploring = () => room.screen === 'island';
  const world = mountIsland(island, game, () => {
    if (room.host()) room.show(game.snapshot.online ? 'lobby' : 'home');
  });
  const battle = createBattle(arena, game, room, (explore) => {
    island.hidden = !explore;
    if (explore) arena.remove();
    else if (!arena.isConnected) root.append(arena);
    world.focus(focused && explore);
  });
  return {
    change(previous) {
      room.change(previous);
      world.change(previous);
    },
    sync(from, key, data) {
      if (key.startsWith('br.')) room.sync(from, key, data);
      else if (exploring()) world.sync(from, key, data);
    },
    event(from, data) {
      if (exploring()) world.event(from, data);
    },
    signal(from, data) {
      if (exploring()) world.signal(from, data);
    },
    viewport(view) {
      for (const edge of ['top', 'right', 'bottom', 'left'])
        root.style.setProperty('--onvo-' + edge, view.insets[edge] + 'px');
      world.viewport(view);
    },
    focus(active) {
      focused = active;
      world.focus(active && exploring());
      battle.focus(active);
    },
    look(x, y) {
      world.look(x, y);
      battle.look(x, y);
    },
    sound(on) {
      world.sound(on);
      battle.sound(on);
    },
  };
}
