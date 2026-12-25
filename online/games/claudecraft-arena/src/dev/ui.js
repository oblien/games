// The interface alone with the scripted mock session, without WebGL, so it starts at once and does not depend on the other packages.
//   node art/tools/ui-shots.mjs                                      every screen in every size in one short browser run
//   node tools/preview.mjs ui --view phone --run "__demo.loadDone();__demo.screen('draft')"
// With the real 3D scene: node tools/preview.mjs game. Everything of the mock is in __demo (screen, fire, play, calm, place, status), plus __demo.ui.
import { PerspectiveCamera, Vector3 } from 'three';
import { createAssets } from '../../../../shared/assets.js';
import { ARENAS } from '../data/arenas.js';
import { CLASSES } from '../data/classes.js';
import { TEXT } from '../data/strings.js';
import { createUi } from '../ui/index.js';
import { createMockSession } from './mock.js';

/** No 3D: bodies are painted pegs on a flat floor, seen by the same kind of camera, so that plates and arrows sit where they would. */
export function mount(root, game) {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d'), camera = new PerspectiveCamera(55, 1, 0.1, 200), gfx = { canvas, width: 1, height: 1 }, v = new Vector3(), at = new Vector3();
  Object.assign(canvas.style, { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' });
  root.style.cssText = 'position:fixed;inset:0;overflow:hidden';
  root.append(canvas);
  const session = createMockSession(game, { screen: 'title', size: window.__FLAT__?.size ?? 3 });
  const settings = { shake: 1, flashes: false, bigText: false, autoStrike: true, music: 1, effects: 1 };
  let yaw = Math.PI, stop = false, last = performance.now(), held = false;
  const fighters = {
    position(slot, out, where) {
      const u = session.frame.units[slot];
      return out.set(u.x, u.y + (where === 'over' ? (u.form === 'fighter' ? CLASSES[u.cls].height + 0.4 : 1) : where === 'feet' ? 0 : 1), u.z);
    },
  };
  const ctx = { root, game, settings, session, assets: createAssets({ base: './assets/' }), engine: { gfx, camera }, parts: { fighters, fx: { rig: { get yaw() { return yaw; }, look() {} } } } };
  const ui = (ctx.parts.ui = createUi(ctx));
  session.onEvent((e, frame) => ui.onEvent(e, frame));
  session.onChange(() => ui.refresh());

  const project = (x, y, z) => {
    v.set(x, y, z).project(camera);
    return [(v.x * 0.5 + 0.5) * gfx.width, (0.5 - v.y * 0.5) * gfx.height, v.z];
  };
  function paint(frame) {
    const w = gfx.width, h = gfx.height, snow = frame.match.arena === 'lion', horizon = Math.min(h, Math.max(0, project(camera.position.x + Math.sin(yaw) * 60, 0, camera.position.z + Math.cos(yaw) * 60)[1]));
    let grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, snow ? '#7fa3c4' : '#7fb0c9');
    grad.addColorStop(Math.max(0.01, horizon / h - 0.12), snow ? '#c9d8e6' : '#e8cf9b');
    grad.addColorStop(Math.max(0.02, horizon / h - 0.1), snow ? '#6f7f92' : '#7a4f33');
    grad.addColorStop(Math.max(0.03, horizon / h), snow ? '#56637a' : '#5b3823');
    grad.addColorStop(Math.min(1, horizon / h + 0.01), snow ? '#c5d2df' : '#c08a50');
    grad.addColorStop(1, snow ? '#eef4fa' : '#e0b070');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (const p of ARENAS[frame.match.arena].cover ?? []) {
      const [x, y, z] = project(p.x, 0, p.z), top = project(p.x, 4, p.z)[1];
      if (z < 1) (g.fillStyle = snow ? '#5f6e86' : '#6b4327'), g.fillRect(x - (y - top) * 0.18, top, (y - top) * 0.36, y - top);
    }
    for (const zone of frame.zones) {
      const [x, y, z] = project(zone.x, 0, zone.z), side = project(zone.x + Math.cos(yaw) * zone.r, 0, zone.z - Math.sin(yaw) * zone.r);
      if (z < 1 && side[2] < 1) (g.fillStyle = 'rgb(255 80 40/.35)'), g.beginPath(), g.ellipse(x, y, Math.abs(side[0] - x), Math.abs(side[0] - x) * 0.4, 0, 0, 7), g.fill();
    }
    const list = frame.units.filter((u) => u.on && u.form !== 'out').map((u) => ({ u, d: Math.hypot(u.x - camera.position.x, u.z - camera.position.z) })).sort((a, b) => b.d - a.d);
    for (const { u } of list) {
      const tall = u.form === 'fighter' ? CLASSES[u.cls].height : 0.7, [x, y, z] = project(u.x, 0, u.z), top = project(u.x, tall, u.z)[1], k = y - top;
      if (z > 1 || k <= 0) continue;
      g.fillStyle = 'rgb(0 0 0/.3)';
      g.beginPath(), g.ellipse(x, y, k * 0.3, k * 0.1, 0, 0, 7), g.fill();
      if (u.act === 'cast') (g.strokeStyle = '#e8ff3a'), (g.lineWidth = 4), g.beginPath(), g.ellipse(x, y, k * 0.5, k * 0.18, 0, 0, 7), g.stroke();
      g.fillStyle = u.form === 'fighter' ? CLASSES[u.cls].dark : '#fff6e2';
      g.beginPath(), g.roundRect(x - k * 0.2, top + k * 0.2, k * 0.4, k * 0.8, k * 0.12), g.fill();
      g.fillStyle = u.form === 'fighter' ? CLASSES[u.cls].color : '#ffb02e';
      g.beginPath(), g.arc(x, top + k * 0.14, k * 0.14, 0, 7), g.fill();
    }
  }
  function look(frame) {
    const portrait = gfx.height > gfx.width, free = ui.window(), me = frame.watch ?? frame.me;
    camera.fov = portrait ? 62 : 50;
    camera.aspect = gfx.width / gfx.height;
    if (frame.screen === 'play' && me) {
      const foe = frame.target, wish = foe ? Math.atan2(foe.x - me.x, foe.z - me.z) : yaw, far = portrait ? 11.5 : 9;
      yaw += Math.atan2(Math.sin(wish - yaw), Math.cos(wish - yaw)) * 0.05;
      at.set(me.x, 1.35, me.z);
      camera.position.set(at.x - Math.sin(yaw) * Math.cos(0.4) * far, 1.35 + Math.sin(0.4) * far, at.z - Math.cos(yaw) * Math.cos(0.4) * far);
      camera.lookAt(at);
      camera.clearViewOffset();
    } else {
      // The line-up fills the window that the menus leave free.
      const cx = (free.x0 + free.x1) / 2, cy = (free.y0 + free.y1) / 2, part = Math.min((free.x1 - free.x0) * camera.aspect * 0.42, (free.y1 - free.y0) * 0.8), r = Math.min(26, 2.9 / (2 * Math.tan((camera.fov * Math.PI) / 360) * Math.max(0.08, part)));
      yaw = Math.PI;
      camera.position.set(0, 1.5, r);
      camera.lookAt(0, 1.15, 0);
      camera.setViewOffset(gfx.width, gfx.height, (0.5 - cx) * gfx.width, (0.5 - cy) * gfx.height, gfx.width, gfx.height);
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function step(dt) {
    const w = root.clientWidth, h = root.clientHeight;
    if (w !== gfx.width || h !== gfx.height) (gfx.width = canvas.width = w), (gfx.height = canvas.height = h);
    ui.controls.poll(dt);
    session.setIntent({ x: 0, z: 0, yaw: 0, strike: false, flex: false });
    session.update(dt);
    look(session.frame);
    paint(session.frame);
    ui.update(session.frame, dt);
  }
  function loop(now) {
    if (stop) return;
    if (!held) step(Math.min(0.1, (now - last) / 1000));
    last = now;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  ui.stage.loading(0.02, TEXT.opening, { tips: TEXT.loading });
  window.__demo = Object.assign(session.demo, {
    ui, session, step,
    /** Time stands still, only step() moves it. */
    hold: (on) => (held = on),
    run(seconds) {
      for (let t = 0; t < seconds; t += 0.05) step(0.05);
    },
    loadTo: (p) => ui.stage.loading(p),
    loadDone: () => ui.stage.loading(null),
  });
  return {
    viewport: (view) => ui.viewport(view),
    focus: (on) => ui.focus(on),
    dispose() {
      stop = true;
      ui.dispose();
    },
  };
}
