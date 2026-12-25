// Everything that flashes, flies, explodes or shakes, and the camera.
//
// createFx(ctx) -> { rig, preload(), update(frame, dt), onEvent(event, frame), dispose() }
//
//   colors.js    ramps of light, cells of the sheets          recipes.js   what the pieces look like (numbers only)
//   batches.js   sprites puffs decals signs shells            ribbons.js   arcs, trails, lightning, beams      solids.js   crystals, stones, coins
//   kit.js       building blocks, places, strength, "later"   actors.js    projectiles, dashes, coins, meteors
//   moves.js     the picture of each of the 30 abilities      events.js    the answer to each event + juice    states.js   everything that lasts
//   camera.js    the rig
//
// Seven draw calls in total, fixed buffers, made in preload(). Friends' effects at 60%, mine and those that meet me at full strength.
import * as THREE from 'three';
import { has } from '../protocol.js';
import { createActors } from './actors.js';
import { createRig } from './camera.js';
import { createEvents } from './events.js';
import { createKit } from './kit.js';
import { createStates } from './states.js';

export function createFx(ctx) {
  const { engine } = ctx, rig = createRig(ctx), k = createKit(ctx);
  const m = { by: 0, to: null, what: '', u: null, foe: null, x: 0, y: 0, z: 0, yaw: 0, dx: 0, dz: 1, p: 1, step: 0, odd: 0, time: 0, how: 'plain', ult: false };
  let ready = false, slowLeft = 0, slowScale = 1, lastFrame = null;

  /** Fills the one moment object. x, z, yaw: where the blow starts, default: where the body stands and looks */
  function moment(what, by, to = null, x, z, yaw) {
    const u = k.unit(by), foe = k.unit(to);
    m.what = what; m.by = by ?? 0; m.to = to; m.u = u; m.foe = foe && foe.on ? foe : null;
    m.x = x ?? u?.x ?? 0; m.z = z ?? u?.z ?? 0; m.y = u?.y ?? 0;
    m.yaw = yaw ?? u?.yaw ?? 0;
    m.dx = Math.sin(m.yaw); m.dz = Math.cos(m.yaw);
    m.p = k.power(by, to);
    m.step = 0; m.odd = 0; m.time = 0; m.how = 'plain'; m.ult = false;
    return m;
  }
  const fx = {
    ctx, rig, kit: k, moment,
    /** Slow motion of the picture: scale and seconds of the player */
    slowFor(scale, seconds) {
      slowScale = scale;
      slowLeft = seconds;
      engine.gfx.timeScale = scale;
    },
    yolk: (slot, seconds) => void (states.own[slot] && (states.own[slot].yolk = seconds)),
    feathers: (slot, seconds) => void (states.own[slot] && (states.own[slot].feathers = seconds)),
    /** Does the closing fire touch this body */
    burning: (u) => Math.hypot(u.x, u.z * (30 / 36)) > k.frame.fire && !has(u, 'safe'),
    calm() {
      states.clear();
      actors.clear();
    },
  };
  const actors = (fx.actors = k.actors = createActors(k, moment)), events = (fx.events = createEvents(k, fx)), states = (fx.states = createStates(k, fx));

  const part = {
    rig, kit: k, events, actors, states,
    async preload() {
      await k.load(ctx.assets);
      engine.quality?.use?.({ quality: (q) => k.quality(q.particles ?? 1, engine.gfx.phone) });
      ready = true;
    },
    update(frame, dt) {
      // Real time for what must not slow down with the picture
      const real = Math.min(0.1, dt / (engine.gfx?.timeScale || 1));
      if (slowLeft > 0) {
        slowLeft -= real;
        // Back to full speed in the last quarter second
        engine.gfx.timeScale = slowLeft <= 0 ? 1 : slowLeft < 0.25 ? 1 + (slowScale - 1) * (slowLeft / 0.25) : slowScale;
      }
      lastFrame = frame;
      rig.update(frame, dt, real);
      k.begin(frame, dt);
      if (!ready) return;
      k.shared.uniforms.uSun.value.copy(engine.sun?.direction ?? SUN);
      states.update(frame, dt);
      actors.update(dt);
      k.end(dt);
    },
    onEvent(event, frame) {
      if (!ready) return;
      if (lastFrame !== frame) k.begin(frame, 0), (lastFrame = frame);
      events.on(event, frame);
    },
    dispose() {
      if (engine.gfx) engine.gfx.timeScale = 1;
      for (const mesh of k.meshes) mesh.removeFromParent(), mesh.geometry.dispose(), mesh.material.dispose();
    },
  };
  return part;
}
const SUN = new THREE.Vector3(-0.6, 0.62, -0.5).normalize();
