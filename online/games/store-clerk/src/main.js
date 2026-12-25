// Entry of the game: connects rules, network, views and interface. Owned by the integrator. Runs against the skeleton from the first minute.
import { createNet } from '../../../shared/net.js';
import { createStage } from '../../../shared/stage.js';
import { createClient } from './client/client.js';
import { gameRules } from './net/game.js';
import { createScene3 } from './view/scene.js';
import { createDirector } from './view/director.js';
import { createWorldView } from './view/world/index.js';
import { createPeopleView } from './view/people/index.js';
import { createFx } from './view/fx/index.js';
import { createControls } from './ui/controls.js';
import { createSounds } from './ui/audio.js';
import { createUi } from './ui/index.js';
import { STAGE } from './ui/look.js';

export function mount(root, game) {
  root.classList.add('sc-root');
  const scene3 = createScene3(root);
  const client = createClient(), { model } = client;
  const sounds = createSounds({ model, scene3 });
  const stage = createStage(root, { game, ...STAGE, sound: sounds.ui });
  const net = createNet(game, gameRules(client.hooks));
  client.attach(net);

  const controls = createControls({ canvas: scene3.gfx.canvas, stage, scene3, model });
  const world = createWorldView({ scene3, model }), people = createPeopleView({ scene3, model }), fx = createFx({ scene3, model });
  const director = createDirector({ scene3, model });
  const ui = createUi({ stage, scene3, model, net, client, controls, sounds, people, game });
  const parts = [world, people, fx];

  const stop = scene3.frame((dt, time) => {
    client.update(dt, controls.poll(dt));
    for (const p of parts) p.update(dt, time);
    director.update(dt, ui.screen);
    ui.update(dt);
    sounds.update(dt);
  });

  if (globalThis.__QA__) window.__qa = { net, model, client, scene3, ui, stage };
  return {
    ...net.handlers, ...scene3.quality.handlers, ...sounds.handlers,
    viewport(view) {
      stage.viewport(view);
      controls.input.viewport(view);
    },
    focus: (active) => controls.input.focus(active),
    dispose() {
      stop();
      for (const p of [ui, ...parts, sounds, controls.input, net, stage, scene3]) p.dispose?.();
    },
  };
}
