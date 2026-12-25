// Katun. Puts the parts together, owns the frame. No game rules, no drawing here.
import { createNet } from '../../../shared/net.js';
import { createClient } from './net/client.js';
import { createRules, lobby } from './net/rules.js';
import { createWorld } from './world/world.js';
import { createActors } from './actors/actors.js';
import { createFx } from './fx/fx.js';
import { createUI } from './ui/ui.js';
import { createSound } from './audio/sound.js';
import { NO_WEBGL } from './strings.js';

export function mount(root, game) {
  root.classList.add('katun');
  const phone = matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 600;
  let world;
  try {
    world = createWorld(root, { phone });
  } catch (error) {
    if (error?.message !== 'no_webgl') throw error;
    root.append(Object.assign(document.createElement('p'), { className: 'katun-sorry', textContent: NO_WEBGL }));
    return {};
  }
  const rules = createRules(), client = createClient(() => net), sound = createSound();
  const actors = createActors(world), fx = createFx(world), parts = [actors, fx, sound];
  let net = null, ui = null, raf = 0, last = 0;
  const refresh = () => net && ui?.refresh();
  net = createNet(game, {
    ...rules,
    onSnapshot: client.onSnapshot,
    onShared(shared) {
      client.onShared(shared);
      refresh();
    },
    onEvent(name, data) {
      for (const part of parts) part.event(name, data, client.view);
      ui?.event(name, data, client.view);
    },
    onPlayers: refresh,
    onPhase: refresh,
  });
  ui = createUI(root, { game, net: () => net, client, world, actors, sound, lobby });
  if (net.shared) client.onShared(net.shared);
  refresh();

  const fit = () => world.fit(root.clientWidth, root.clientHeight);
  world.quality.onChange?.((q) => parts.forEach((p) => p.quality?.(q)));
  fit();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const raw = (now - last) / 1000, dt = Math.min(0.1, Math.max(0, raw));
    last = now;
    if (root.clientWidth !== world.ink.size.width || root.clientHeight !== world.ink.size.height) fit();
    const view = client.frame(dt), pace = world.pace(dt);
    ui.update(view, dt);
    if (!view.ready || !view.match) return;
    world.update(view, dt);
    for (const part of parts) part.update(view, pace);
    world.render(raw);
  }
  raf = requestAnimationFrame((now) => {
    last = now;
    frame(now);
  });
  if (window.__QA__) window.__katun = { net, client, world, ui, rules, sound }; // tests look behind the curtain

  return {
    ...net.handlers,
    ...world.quality.handlers,
    viewport(v) {
      ui.viewport(v);
      fit();
    },
    focus(on) {
      ui.focus(on);
      sound.audio.focus?.(on);
    },
    sound: sound.enabled,
    dispose() {
      cancelAnimationFrame(raf);
      net.dispose();
      ui.dispose();
      world.dispose();
    },
  };
}
