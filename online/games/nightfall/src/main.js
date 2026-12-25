// Undertow. Wires the parts, owns the loop. The parts come in under short names, build.mjs decides which ones (see client/parts.js). Owner: the integrator.
import { createWorldView } from '@world';
import { createActors } from '@actors';
import { createHud } from '@hud';
import { openJob } from '@jobs';
import { createSound } from '@audio';
import { createSession } from './net/session.js';
import { createModel } from './client/model.js';
import { createDirector } from './client/director.js';
import { createProgress } from './story/progress.js';
import { createScenes } from '../dev/scenes.js';

export function mount(root, game) {
  let ready = false, disposed = false, look = '';
  const model = createModel();
  const session = createSession(game, model.on);
  model.attach(session);
  const progress = createProgress(game), sound = createSound(game), world = createWorldView(root, { game }), actors = createActors(world, { game });
  const hud = createHud(root, { game, session, model, world, actors, sound, jobs: { openJob }, progress });
  const director = createDirector({ model, actors, hud, sound });

  /** The saved clothes go to the host whenever this seat is new there. */
  function dress() {
    const mine = session.mine, key = session.mode + session.me + (mine?.i ?? -1);
    if (!ready || !mine || mine.i < 0 || key === look) return;
    look = key;
    const wish = progress.look(), row = session.shared?.cast.find((c) => c.i === mine.i);
    session.act('look', { ...wish, color: wish.color < 0 ? (row?.color ?? 0) : wish.color }).catch(() => (look = ''));
  }
  const stop = world.loop((dt, clock, raw) => {
    const f = model.update(dt, hud.poll(raw), raw);
    if (f) {
      dress();
      director.frame(f);
      world.frame(f);
      actors.frame(f);
    }
    hud.frame(f);
    sound.frame(f);
  });
  hud.loading(0.05);
  Promise.all([progress.ready, world.warm((v) => hud.loading(0.05 + v * 0.75)).then(() => actors.warm())])
    .catch((e) => console.error('Undertow could not prepare everything', e))
    .then(() => {
      if (disposed) return;
      ready = true;
      sound.volumes(progress.data.settings);
      hud.loading(1);
      if (window.__QA__) window.__qa = { session, model, world, actors, hud, sound, progress, ready: true, scene: createScenes({ session, model }) };
    });

  return {
    ...session.handlers,
    ...world.handlers,
    sound: (on) => sound.enabled(on),
    viewport(view) {
      world.viewport(view);
      hud.viewport(view);
    },
    focus: (active) => hud.focus(active),
    dispose() {
      disposed = true;
      stop();
      director.stop();
      hud.dispose();
      actors.dispose();
      world.dispose();
      sound.dispose();
      session.dispose();
    },
  };
}
