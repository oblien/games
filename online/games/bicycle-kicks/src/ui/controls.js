// Fingers, keys and pads -> Intent (contract/intent.js). Owned by the ui package.
import { createInput } from '../../../../shared/input.js';
import { idleIntent } from '../contract/intent.js';

export const BUTTONS = ['kick', 'pass', 'flick', 'burst'];
export function createControls(canvas, layer) {
  const input = createInput(canvas, {
    layer,
    actions: {
      kick: { keys: ['Space', 'KeyJ'], pad: ['X', 'RT'], button: { slot: 'a', icon: 'kick', label: 'KICK', hold: true } },
      pass: { keys: ['KeyK', 'KeyE'], pad: 'A', button: { slot: 'b', icon: 'pass', label: 'PASS', hold: true } },
      flick: { keys: ['KeyL', 'KeyQ'], pad: 'Y', button: { slot: 'c', icon: 'up', label: 'FLICK' } },
      burst: { keys: ['Shift'], pad: ['B', 'LT'], button: { slot: 'd', icon: 'bolt', label: 'BURST' } },
    },
    axes: { move: {} },
  });
  const since = {}, intent = idleIntent();
  // The exact moment of the finger, not the moment of the next frame.
  const down = {};
  input.on('press', (name) => { down[name] = performance.now(); });
  return {
    input,
    /** @returns {import('../contract/intent.js').Intent} */
    poll(dt) {
      const f = input.poll(dt), now = performance.now();
      intent.x = f.move.x; intent.y = f.move.y;
      intent.source = f.device === 'touch' ? 'touch' : f.device === 'gamepad' ? 'pad' : 'keys';
      intent.pressed = []; intent.released = []; intent.pick = intent.bubble = null;
      for (const name of BUTTONS) {
        if (f.pressed(name)) { since[name] = down[name] ?? now; intent.pressed.push({ name, t: since[name] }); }
        if (f.released(name) && since[name]) { if (name === 'kick' || name === 'pass') intent.released.push({ name, c: (now - since[name]) / 1000 }); since[name] = 0; }
        intent.held[name] = f.down(name);
      }
      return intent;
    },
  };
}
