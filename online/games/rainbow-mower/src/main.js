// Wires the parts together. OWNER: integrator. Keep it this small.
import { createClient } from './net/client.js';
import { createView } from './view/index.js';
import { createUI } from './ui/index.js';
import { createSound } from './audio/index.js';
import { createProfile } from './profile.js';

export function mount(root, game) {
  const profile = createProfile(game), sound = createSound(profile);
  let ui;
  const client = createClient(game, { onPhase: () => ui?.refresh(), onShared: () => ui?.refresh() });
  const view = createView(root, { settings: profile.data.settings });
  ui = createUI(root, { game, client, view, sound, profile });
  profile.ready.then(() => client.act('look', { look: profile.data.look }).catch(() => {}));

  let last = null;
  const stop = view.loop((dt) => {
    ui.poll(dt);
    const frame = client.frame(dt);
    if (!frame) return;
    last = frame;
    for (const e of frame.events) {
      view.event(e, frame);
      ui.event(e, frame);
      sound.event(e, frame);
    }
    view.frame(frame);
    ui.frame(frame);
    sound.frame(frame);
  });
  if (window.__QA__) window.__rm = { client, view, ui, sound, profile, frame: () => last };

  return {
    ...client.net.handlers,
    ...view.handlers,
    viewport: (v) => (ui.viewport(v), view.viewport(v)),
    focus: (on) => ui.focus(on),
    sound: (on) => sound.enabled(on),
    dispose() {
      stop?.();
      for (const part of [ui, view, sound, client]) part.dispose();
    },
  };
}
