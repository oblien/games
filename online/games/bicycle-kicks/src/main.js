// Start-up and the frame loop. Owned by the integrator: the packages only change their own folders.
import { createEngine } from './engine/index.js';
import { createNullEngine } from './engine/null.js';
import { unzip } from './engine/load.js';
import { createClips } from './cast/clips.js';
import { createActors } from './cast/index.js';
import { createCameras } from './view/camera.js';
import { createSceneBuilder } from './view/scene.js';
import { createPresenter } from './view/presenter.js';
import { createFx } from './fx/index.js';
import { createSound } from './audio/index.js';
import { createUI } from './ui/index.js';
import { createGameNet } from './net/game.js';

export function mount(root, game) {
  root.style.cssText = 'position:relative;width:100vw;height:100vh;overflow:hidden;background:#fef7dd';
  const canvas = root.appendChild(document.createElement('canvas'));
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  const sound = createSound(), ui = createUI(root, { game, canvas, sound: sound.ui }), presenter = createPresenter(), cameras = createCameras(), build = createSceneBuilder();
  let engine = null, actors = null, fx = null, raf = 0, last = performance.now(), pitch = '', size = '', disposed = false, quality = 'high';

  const net = createGameNet(game, { ...presenter.callbacks, onShared: () => ui.refresh(), onPhase: () => ui.refresh(), onPlayers: () => ui.refresh() });
  presenter.attach(net);
  ui.attach(net);

  async function load() {
    ui.loading(0.02);
    // The first painted frame compiles the shaders and blocks this thread. ONVO's shell must have finished its handshake before that.
    await new Promise((r) => setTimeout(r, window.__QA__ ? 2500 : 250));
    // Tests without a picture (window.__qaMode === false) and browsers without WebGL 2 get the flat sketch, the game itself is the same.
    if (window.__qaMode === false) engine = createNullEngine(canvas);
    else engine = await createEngine(canvas, { quality, onProgress: (p) => ui.loading(p * 0.9) }).catch((e) => { console.warn('flat drawing: ' + e.message); return createNullEngine(canvas); });
    const clips = createClips(await unzip(new Uint8Array(await (await fetch('./assets/clips.bin.gz')).arrayBuffer())));
    if (disposed) return;
    actors = createActors(clips);
    fx = createFx(engine);
    ui.loading(1);
    ui.ready();
    if (window.__QA__) window.__game = { engine, actors, presenter, ui, net, sound };
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    if (!fx) return;
    const w = root.clientWidth, h = root.clientHeight, portrait = h > w * 1.08;
    if (size !== w + 'x' + h) { size = w + 'x' + h; engine.resize(w, h, devicePixelRatio || 1); }
    const V = presenter.update(dt, { screen: ui.screen, portrait, intent: ui.controls.poll(dt) });
    const p = [V.field.halfLen, V.field.halfWid, V.goals.half, V.goals.height, portrait, V.rules.place].join();
    if (pitch !== p) { pitch = p; engine.setPitch({ halfLen: V.field.halfLen, halfWid: V.field.halfWid, goalHalf: V.goals.half, goalH: V.goals.height, portrait, surface: { park: 0, sand: 1, court: 2 }[V.rules.place] }); }
    const cam = cameras.update(V, dt, w, h);
    actors.update(V, dt);
    const F = { V, dt, w, h, cam, cameras, actors, engine, insets: ui.insets };
    engine.frame(build(F), dt);
    fx.update(F);
    ui.update(F);
    sound.update(F);
  }
  load().catch((e) => { console.error(e); ui.stage.toast('Could not load the street. Please reload.', { tone: 'bad', ms: 20000 }); });
  raf = requestAnimationFrame(frame);
  if (window.__QA__) window.__screen = () => { ui.refresh(); return ui.screen; };

  return {
    ...net.handlers,
    viewport: (v) => ui.viewport(v),
    focus: (active) => ui.focus(active),
    sound: sound.audio.enabled,
    graphics(choice = {}) { const next = { low: 'low', balanced: 'medium', high: 'high', auto: 'high' }[choice.resolution]; if (next && next !== quality) { quality = next; engine?.setQuality?.(next); } },
    dispose() { disposed = true; cancelAnimationFrame(raf); net.dispose(); ui.dispose(); sound.audio.dispose(); engine?.dispose?.(); },
  };
}
