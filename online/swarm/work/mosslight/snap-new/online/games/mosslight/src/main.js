// Mosslight. mount() wires the packages together and runs the loop. Nothing is decided here.
import { createSession } from './play/session.js';
import { createControls } from './play/controls.js';
import { createCamera } from './play/camera.js';
import { createIsland } from './world/index.js';
import { createCast } from './cast/index.js';
import { createSound } from './audio/index.js';
import { createUi } from './ui/index.js';
import { DEFS } from './events/index.js';
import { setTempo } from './core/tempo.js';

/** @type {import('onvo/game').MountGame} */
export function mount(root, game) {
  root.style.overflow = 'hidden';
  let views = null, dead = false, focused = true;
  // The network starts first and synchronously, the picture follows when it is ready.
  const session = createSession(game, {
    defs: DEFS,
    on: {
      fx: (name, args) => views?.forEach((v) => v.event?.(name, args, session.frame)),
      element: (hit) => island.element?.(hit, session.frame),
    },
  });
  const island = createIsland({ root, game }), rig = createCamera(island.camera);
  const cast = createCast({ island }), sound = createSound({ game });
  const ui = createUi({ root, game, session, island, cast, sound, defs: DEFS });
  const controls = createControls({ canvas: island.canvas, layer: ui.layer, session, rig });
  island.riders = cast.root;
  session.self.onWarp = () => rig.snap();

  async function boot() {
    ui.loading(0.02);
    await island.load((r, label) => ui.loading(r * 0.8, label));
    await cast.load((r) => ui.loading(0.8 + r * 0.19));
    if (dead) return;
    ui.loading(1);
    views = [island, cast, sound, ui];
    island.gfx.frame(loop);
  }
  // The loop of the shared renderer, so that gfx.hitStop() also stops your own body for a moment. dt is clamped.
  function loop(dt) {
    if (dead) return;
    const free = focused && !ui.blocked(), frame = session.update(dt, controls.read(dt, free));
    rig.update(frame);
    for (const v of views) v.update(frame);
    if (focused) island.render(frame);
  }
  boot().catch((e) => console.error(e));

  if (globalThis.__QA__) globalThis.__qa = { session, island, cast, ui, rig, controls, setTempo, frame: session.frame };
  return {
    ...session.handlers,
    ...island.handlers,
    viewport: (v) => (ui.viewport(v), controls.viewport(v)),
    focus: (on) => ((focused = on), controls.focus(on)),
    sound: (on) => sound.enable(on),
    look: (x, y) => controls.look(x, y),
    dispose() {
      dead = true;
      for (const v of [controls, ui, sound, cast, island, session]) v.dispose();
    },
  };
}
