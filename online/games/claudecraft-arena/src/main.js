// Glue. Creates the parts, connects them, runs the frame. No rules, no drawing in here.
import { createAssets } from '../../../shared/assets.js';
import { toWorld } from '../../../shared/input.js';
import { TEXT } from './data/strings.js';
import { createEngine } from './engine.js';
import { createFighters } from './fighters/index.js';
import { createFx } from './fx/index.js';
import { createSession } from './net/session.js';
import { createSound } from './sound/index.js';
import { createUi } from './ui/index.js';
import { createWorld3D } from './world/index.js';

export const mount = (root, game) => start(root, game);

/** makeSession: the demos in src/dev pass the mock session here. */
export function start(root, game, { makeSession = createSession, quality } = {}) {
  const engine = createEngine(root, { quality });
  let ratio = 0;
  const assets = createAssets({ base: './assets/', onProgress: (p) => (ratio = p.ratio) });
  const settings = { shake: 1, flashes: false, bigText: false, autoStrike: true, music: 1, effects: 1 };
  /** Shared by all parts. parts.* are filled one after the other, so always write ctx.parts.fx?.rig */
  const ctx = { root, game, engine, assets, settings, session: makeSession(game), parts: {} };
  const { session, parts } = ctx;
  parts.sound = createSound(ctx);
  parts.world = createWorld3D(ctx);
  parts.fighters = createFighters(ctx);
  parts.fx = createFx(ctx);
  parts.ui = createUi(ctx);
  const views = [parts.world, parts.fighters, parts.fx, parts.sound, parts.ui];

  session.onEvent((event, frame) => {
    for (const part of views) part.onEvent(event, frame);
  });
  session.onChange(() => parts.ui.refresh());

  let ready = false;
  const { stage } = parts.ui;
  async function load() {
    const first = session.frame.match.arena;
    await Promise.all([parts.fighters.preload(), parts.world.preload(first), parts.fx.preload()]);
    parts.world.show(first);
    await engine.gfx.warmup?.(engine.scene, engine.camera);
    ready = true;
    stage.loading(null);
    parts.ui.refresh();
    // The rest arrives while people pick their class.
    await parts.sound.preload();
    await parts.world.preload(first === 'tusk' ? 'lion' : 'tusk');
  }
  stage.loading(0, 'The gate opens', { tips: TEXT.loading });
  load().catch((error) => console.error('Loading failed', error));

  engine.frame((dt) => {
    if (!ready) stage.loading(ratio * 0.98);
    const rig = parts.fx.rig, input = parts.ui.controls.poll(dt), frame = session.frame;
    rig.look(input.look.dx, input.look.dy);
    const dir = toWorld(input.move, rig.yaw + Math.PI); // the camera looks along rig.yaw, three.js cameras look along -z
    const moving = Math.hypot(dir.x, dir.z) > 0.05, foe = frame.target;
    const facing = foe && frame.me && (input.strike || frame.me.act !== 'none') ? Math.atan2(foe.x - frame.me.x, foe.z - frame.me.z) : moving ? Math.atan2(dir.x, dir.z) : (frame.me?.yaw ?? 0);
    session.setIntent({ x: dir.x, z: dir.z, yaw: facing, strike: input.strike, flex: input.flex, look: rig.yaw });
    for (const button of input.presses) session.press(button);
    if (input.next) session.lock('next');
    session.update(dt);
    if (frame.match.arena && ready) parts.world.show(frame.match.arena);
    for (const part of views) part.update(frame, dt);
  });

  if (window.__QA__) window.__game = { ctx, session, engine, parts };
  return {
    ...session.handlers,
    ...engine.quality.handlers,
    viewport: (view) => parts.ui.viewport(view),
    focus: (on) => parts.ui.focus(on),
    look: (x, y) => parts.ui.lookSign(x, y),
    sound(on, view) {
      session.handlers.sound?.(on, view);
      parts.sound.enabled(on);
    },
    dispose() {
      session.dispose();
      for (const part of views) part.dispose();
      engine.dispose();
    },
  };
}
