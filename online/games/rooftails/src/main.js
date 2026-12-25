// Rooftails. Wires rules, network, view, HUD and sound together. All decisions live in the packages, nothing is decided here.
import { createNet } from '../../../shared/net.js';
import { createClient, createRules } from './core/index.js';
import { createQa } from './core/qa.js';
import { createView } from './view/index.js';
import { createUI } from './ui/index.js';
import { createSound } from './audio/index.js';
import { PLAYABLE, WORLDS } from './worlds/index.js';

/** The second listing is the same game with another front door. The builder sets __VARIANT__. */
export const DEFAULT_WORLD = typeof __VARIANT__ !== 'undefined' && __VARIANT__ === 'village' ? 'village' : 'market';

export function mount(root, game) {
  const about = { game, worlds: WORLDS, playable: PLAYABLE, defaultWorld: DEFAULT_WORLD };
  const client = createClient(about);
  const net = createNet(game, { ...createRules(about), ...client.handlers });
  client.bind(net, game);
  const sound = createSound(about);
  let ui;
  const view = createView(root, { ...about, onProgress: (share, label) => ui?.loading(share, label), onReady: (key) => ui?.ready(key) });
  ui = createUI(root, { ...about, net, client, view, sound });
  let last;
  view.start((dt) => {
    last = client.update(dt, ui.controls(dt), { portrait: view.portrait });
    ui.update(last);
    sound.update(last);
    return last;
  });
  if (globalThis.__QA__) globalThis.__qa = { ...createQa(net, client), client, view, ui, sound, frame: () => last };
  return {
    ...net.handlers,
    ...view.handlers,
    viewport(v) {
      view.viewport(v);
      ui.viewport(v);
    },
    focus(active) {
      ui.focus(active);
      view.focus(active);
      sound.focus(active);
    },
    sound: (on) => sound.enabled(on),
  };
}
