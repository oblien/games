// Puts the parts together and owns the frame. No rules, no drawing. The integrator owns this file.
import { createNet } from '../../../shared/net.js';
import { createAuthority } from './net/authority.js';
import { createClient } from './net/client.js';
import { flow } from './modes/index.js';
import { think } from './bots/index.js';
import { createView } from './view/index.js';
import { createView as createPlainView } from './dev/plain.js';
import { createSound } from './audio/index.js';
import { createUI } from './ui/index.js';

export function mount(root, game) {
  const layer = (z) => { const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;z-index:' + z; root.append(c); return c; };
  const canvas = layer(0), overlay = layer(1); // WebGL picture, and the 2D drawing above it. The overlay receives touches and the mouse
  const sound = createSound({ game });
  const view = (window.__plain ? createPlainView : createView)({ root, canvas, overlay, game });
  let net = null, ui = null, client = null, raf = 0, last = 0, insets = { top: 0, right: 0, bottom: 0, left: 0 }, size = '';

  const refresh = () => ui && net && ui.refresh();
  const early = []; // net may call back while createNet is still running
  const later = (f) => (...a) => (client && ui ? f(...a) : early.push(() => f(...a)));
  net = createNet(game, {
    ...createAuthority({ flow, think }),
    onSnapshot: later((data, info) => client.snapshot(data, info)),
    onShared: later((shared, changed) => { client.shared(shared, changed); refresh(); }),
    onEvent: later((name, data, info) => { client.event?.(name, data, info); ui.event(name, data, client.state); sound.event(name, data, client.state); view.event?.(name, data, client.state); }),
    onPlayers: later(refresh),
    onPhase: later(refresh),
  });
  client = createClient({ net });
  ui = createUI(root, { game, net: () => net, client, view, sound, surface: overlay });
  if (net.shared) client.shared(net.shared, Object.keys(net.shared));
  early.splice(0).forEach((f) => f());
  refresh();

  function fit() {
    const w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight, now = w + 'x' + h + JSON.stringify(insets);
    if (now !== size) { size = now; view.resize(w, h, insets); }
  }
  function frame(time) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (time - last) / 1000));
    last = time;
    fit();
    const state = client.frame(dt, ui.poll(dt, client.state));
    view.enter(state.run.place, { seed: state.run.seed });
    if (state.run.next) view.prepare?.(state.run.next, { seed: state.run.seed });
    view.draw(state, dt);
    ui.update(state, dt);
    sound.update(state, dt);
    client.done();
  }
  raf = requestAnimationFrame((time) => { last = time; frame(time); });
  if (window.__QA__) window.__junak = { net, client, view, ui, sound }; // tests look behind the curtain

  return {
    ...net.handlers,
    ...(view.handlers ?? {}),
    viewport(v) { insets = { top: v?.top ?? 0, right: v?.right ?? 0, bottom: v?.bottom ?? 0, left: v?.left ?? 0 }; ui.viewport(v); },
    focus(on) { ui.focus(on); },
    sound: (on) => sound.enabled(on),
    dispose() { cancelAnimationFrame(raf); net.dispose(); ui.dispose(); view.dispose(); sound.dispose(); canvas.remove(); overlay.remove(); },
  };
}
