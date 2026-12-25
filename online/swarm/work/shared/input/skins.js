// The controls inside a real stage, in every skin, next to the ability buttons of the stage for comparison.
import { createStage } from '/home/games/online/shared/stage.js';
import { createInput } from '/home/games/online/shared/input.js';
export function mount(root) {
  const opt = window.OPTIONS;
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#6c9 center/cover';
  wrap.style.backgroundImage = 'url(' + opt.picture + ')';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  wrap.append(canvas);
  root.append(wrap);
  const game = { snapshot: { connection: 'solo', self: 'a', host: 'a', players: ['a'], seats: ['a'], session: 's' }, player: { id: 'a', displayName: 'Mina' }, players: [], onConnectionChanged: () => () => {}, onPlayersChanged: () => () => {} };
  const stage = createStage(wrap, { game, title: 'Demo', skin: opt.extra.skin, auto: false });
  const input = createInput(canvas, {
    layer: stage.layer('world'),
    actions: {
      attack: { button: { slot: 'a', icon: 'sword', label: 'Slash' } }, jump: { button: { slot: 'b', icon: 'jump', label: 'Jump' } }, dash: { button: { slot: 'c', icon: 'dash', label: 'Dash' } },
      bomb: { button: { slot: 'd', icon: 'bomb', count: 3 } }, ult: { button: { slot: 'e', icon: 'fire', glow: true, aim: true } }, wave: { button: { slot: 'lb', icon: 'smile' } }, sprint: {},
      kick: { button: { slot: 'f', icon: 'kick', disabled: true } },
    },
    axes: { move: { ring: 'sprint' }, look: {} },
  });
  input.setButton('dash', { cooldown: [4, 6] });
  if (opt.extra.charge) input.setButton('attack', { charge: 0.7 });
  if (opt.extra.compare) {
    stage.hud.ability('q', { icon: 'sword', key: 'Q', label: 'Slash', at: 'top' });
    stage.hud.ability('w', { icon: 'bolt', key: 'W', label: 'Zap', cooldown: 4, total: 6, at: 'top' });
    stage.hud.ability('e', { icon: 'heart', key: 'E', label: 'Heal', count: 3, active: true, at: 'top' });
  }
  window.T = { frames: 0, input, stage, hud: stage.layer('world'), canvas };
  const view = { width: innerWidth, height: innerHeight, insets: { top: opt.extra.top ?? 0, right: 0, bottom: 0, left: 0 } };
  stage.viewport(view); input.viewport(view);
  const step = () => { T.frames++; input.poll(0.016); requestAnimationFrame(step); };
  step();
  return {};
}
