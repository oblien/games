// Wiring only. Owner: integrator.
import { createMatch } from './net/match.js';
import { createBoard } from './view/board.js';
import { createUi } from './ui/ui.js';
import { createSound } from './audio/sound.js';
import { demoBattle } from './net/demo.js';

export function mount(root, game) {
  root.style.cssText += ';position:relative;overflow:hidden';
  const sound = createSound(), board = createBoard(root, { reduced: matchMedia('(prefers-reduced-motion: reduce)').matches });
  let ui = null, demo = demoBattle(1), last = performance.now(), frameId = 0, dead = false, size = '', view = null;
  const match = createMatch(game, {
    onChange: () => ui?.menus(),
    onPhase: () => ui?.menus(),
    onSay: (...a) => ui?.say(...a),
    onBattle: (battle) => {
      if (battle) board.show(battle, match.side);
      else demo = demoBattle(demo.seed + 1);
    },
  });
  ui = createUi(root, { game, match, board, sound });
  ui.menus();

  function fit() {
    // the map keeps clear of the ONVO bar, the notch (view.insets) and of our own HUD (ui.cover)
    const w = root.clientWidth, h = root.clientHeight, i = view?.insets ?? {}, c = ui?.cover() ?? {}, sum = (k) => Math.round((i[k] ?? 0) + (c[k] ?? 0));
    const covered = { top: sum('top'), right: sum('right'), bottom: sum('bottom'), left: sum('left') }, key = w + 'x' + h + JSON.stringify(covered);
    if (key === size || !w || !h) return;
    size = key;
    board.resize(w, h, covered);
  }
  function frame(now) {
    if (dead) return;
    frameId = requestAnimationFrame(frame);
    const ms = Math.min(100, now - last);
    last = now;
    fit();
    board.before();
    match.frame();
    const battle = match.battle;
    if (battle) {
      board.show(battle, match.side);
      const list = battle.take();
      board.events(list);
      sound.events(list, (p) => Math.max(-1, Math.min(1, (board.screen(p).x / Math.max(1, root.clientWidth)) * 2 - 1)));
      ui.events(list);
      board.paint({ fraction: match.fraction, slot: match.slot, select: ui.select });
    } else if (match.net.phase !== 'joining') {
      // the living valley behind the title and the lobby. Painting a land blocks for a second, so never while the room is being joined
      demo.frame(ms);
      board.show(demo.battle, 0);
      board.events(demo.battle.take());
      board.paint({ fraction: demo.fraction, slot: null });
    }
    ui.frame(ms);
  }
  frameId = requestAnimationFrame(frame);
  if (globalThis.__QA__) globalThis.__qa = { match, board, ui, get battle() { return match.battle; }, act: match.act };

  return {
    ...match.handlers,
    sound: sound.audio.enabled,
    viewport(v) {
      view = v;
      ui.viewport(v);
    },
    focus: (on) => ui.focus(on),
    graphicsOptions: ['resolution', 'fps'],
    graphics: (choice) => board.graphics(choice),
    dispose() {
      dead = true;
      cancelAnimationFrame(frameId);
      match.dispose();
      ui.dispose();
      board.dispose();
      sound.dispose();
    },
  };
}
