// A picture of the scripted feed (src/dev/fake.js) with the real camera, cast, effects and HUD.
//   node dev/shot.mjs out.jpg "view=freeze&t=2.1&flat=1" 960x600 view        flat=1: sketch instead of the painted street, ready in 2 s
//   view, states, role, side, place, size, dusk, up=1 see createFakeFeed.  t: seconds on the script, ui=0: no HUD, quality, frames
import { createEngine } from '../src/engine/index.js';
import { createNullEngine } from '../src/engine/null.js';
import { unzip } from '../src/engine/load.js';
import { createClips } from '../src/cast/clips.js';
import { createActors } from '../src/cast/index.js';
import { createCameras } from '../src/view/camera.js';
import { createSceneBuilder } from '../src/view/scene.js';
import { createFx } from '../src/fx/index.js';
import { createUI } from '../src/ui/index.js';
import { createFakeFeed } from '../src/dev/fake.js';
import css from '../src/style.css';

const q = new URL(location.href).searchParams, W = innerWidth, H = innerHeight, get = (k, d) => q.get(k) ?? d, num = (k, d) => Number(get(k, d));
document.head.appendChild(document.createElement('style')).textContent = css;
const root = document.body.appendChild(document.createElement('div'));
root.style.cssText = 'position:fixed;inset:0;overflow:hidden;background:#fef7dd';
const canvas = root.appendChild(document.createElement('canvas'));
canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
const solo = { connection: 'solo', self: 'seat-0', host: 'seat-0', players: ['seat-0'], seats: ['seat-0'], online: false, connected: true };
const game = { snapshot: solo, players: [], player: null, ui: { openProfile() {} }, onConnectionChanged: () => () => {}, onPlayersChanged: () => () => {}, openRoom() {}, storage: { get: async () => null, set: async () => ({}) } };
try {
  const portrait = get('up', H > W ? '1' : '0') === '1', engine = get('flat') === '1' ? createNullEngine(canvas) : await createEngine(canvas, { quality: get('quality', 'high') });
  const clips = createClips(await unzip(new Uint8Array(await (await fetch('./assets/clips.bin.gz')).arrayBuffer())));
  const feed = createFakeFeed({ view: get('view', 'play'), portrait, size: get('size', undefined), place: get('place', 'park'), dusk: num('dusk', 0), states: get('states', 'idle'), role: get('role', 'kicker'), side: num('side', 0) });
  const actors = createActors(clips), cameras = createCameras(), build = createSceneBuilder(), fx = createFx(engine), ui = get('ui', '1') === '1' ? createUI(root, { game, canvas, sound() {} }) : null, f = feed.view.field;
  ui?.preview?.();
  engine.resize(W, H, num('dpr', 1));
  engine.setPitch({ halfLen: f.halfLen, halfWid: f.halfWid, goalHalf: f.goalHalf, goalH: f.goalH, portrait, surface: { park: 0, sand: 1, court: 2 }[get('place', 'park')] });
  const steps = Math.max(1, Math.round(num('t', 1) * 60)), dt = 1 / 60;
  let F = null;
  for (let i = 0; i < steps; i++) {
    const V = feed.update(dt), cam = cameras.update(V, dt, W, H);
    actors.update(V, dt);
    F = { V, dt, w: W, h: H, cam, cameras, actors, engine, insets: { top: 56, right: 0, bottom: 0, left: 0 } };
    const scene = build(F);
    if (engine.kind === 'null' || i >= steps - num('frames', 1)) engine.frame(scene, dt);
    fx.update(F);
    ui?.update(F);
  }
  engine.frame(build(F), 0.001);
  console.log('stats ' + JSON.stringify(engine.stats) + ' gl error ' + (engine.gl?.getError() ?? 0));
  await new Promise((r) => setTimeout(r, 700));
} catch (e) { console.log('FAILED ' + (e.stack ?? e)); }
window.done = true;
