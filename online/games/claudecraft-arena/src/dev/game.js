// Demo: the whole game with the scripted mock session. node tools/preview.mjs game --view wide,phone
//   __demo.calm()  __demo.play('mage.big')  __demo.fire('bonk', {...})  __demo.screen('lobby')  __demo.arena('lion')  __demo.pause(true)
import { start } from '../main.js';
import { createMockSession } from './mock.js';

export function mount(root, game) {
  let session;
  const handlers = start(root, game, { quality: { start: 'medium' }, makeSession: (g) => (session = createMockSession(g)) });
  window.__demo = Object.assign(session.demo, { parts: window.__game?.parts });
  // Pictures wait until everything is on screen.
  Object.defineProperty(window.__demo, 'ready', { get: () => !!session.demo.loaded });
  const wait = setInterval(() => {
    if (document.querySelector('canvas') && window.__game?.parts.ui.stage.screen !== 'loading' && session.frame.time > 1) (session.demo.loaded = true), clearInterval(wait);
  }, 200);
  return handlers;
}
