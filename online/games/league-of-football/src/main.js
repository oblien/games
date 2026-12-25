// Wires the packages together. Owner: integrator.
import { createClient } from './net/client.js';
import { createSound } from './audio/index.js';
import { createUi } from './ui/index.js';
import { createView } from './view/index.js';
import { installQa } from './dev/qa.js';

export function mount(root, game) {
  let ui = null;
  const client = createClient(game, { changed: () => ui?.changed() });
  const view = createView(root), sound = createSound();
  ui = createUi(root, { game, client, view, sound, canvas: view.world.gfx.canvas });
  client.on((name, data, info) => { view.event(name, data, info); sound.event(name, data, info); ui.event(name, data, info); });
  Promise.all([view.load((ratio) => ui.loading(ratio)), ui.load()]).then(() => ui.ready());
  view.loop((dt, raw, time) => {
    const frame = client.frame(raw, ui.poll(raw, client.live));
    view.draw(dt, frame, time);
    ui.frame(raw, frame);
    sound.frame(raw, frame, ui.screen);
  });
  installQa({ client, view, ui, sound });
  return {
    ...client.handlers, ...view.handlers, ...ui.handlers, sound: sound.enabled,
    dispose() { ui.dispose(); sound.dispose(); view.dispose(); client.dispose(); },
  };
}
