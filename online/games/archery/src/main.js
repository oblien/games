// Entry point: puts client, view and UI together and hands ONVO its handlers.
import { createAssets } from '../../../shared/assets.js';
import { createClient } from './net/client.js';
import { createView } from './view/index.js';
import { createUI } from './ui/index.js';

export function mount(root, game) {
  root.style.position ||= 'relative';
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#cfe6f5';
  root.append(host);
  let ui = null, frameId = 0, last = performance.now(), state = null;
  const refresh = () => ui?.refresh();
  const client = createClient(game, { onShared: refresh, onPhase: refresh, onPlayers: refresh });
  const assets = createAssets({ base: './assets/', onProgress: (p) => ui?.loading(p.ratio < 1 ? p.ratio : null) });
  const view = createView(host, { assets, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches });
  ui = createUI(host, { game, client, view });
  ui.refresh();

  function frame(now) {
    frameId = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    client.net.pump();
    state = client.frame(dt, ui.controls(dt), view.eye);
    view.render(state, dt);
    ui.update(state, dt);
  }
  frameId = requestAnimationFrame(frame);

  if (window.__QA__) window.__qa = { client, view, ui, get state() { return state; }, get world() { return client.net.state?.w; } };
  return {
    ...client.net.handlers,
    ...view.handlers,
    viewport(v) { ui.viewport(v); view.resize(); },
    focus: (active) => ui.focus(active),
    sound: (on) => ui.sound(on),
    look: (x, y) => ui.look(x, y),
    dispose() {
      cancelAnimationFrame(frameId);
      ui.dispose();
      view.dispose();
      client.net.dispose();
      host.remove();
    },
  };
}
