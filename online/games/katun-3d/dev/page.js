// The page behind dev/look.mjs: one staged scene, drawn once per request.
import { createWorld } from '../src/world/world.js';
import { createActors } from '../src/actors/actors.js';
import { createFx } from '../src/fx/fx.js';
import { createPuppet, SCENE_NAMES } from '../src/dev/puppet.js';

const phone = innerWidth < 600;
let world, actors, fx;
window.__look = {
  scenes: SCENE_NAMES, ready: false, puppet: null,
  /** o: { shot, page, seconds, at:[x,z], distance, me } */
  draw(name, o = {}) {
    if (!world) {
      world = createWorld(document.body, { phone });
      world.fit(innerWidth, innerHeight);
      actors = createActors(world);
      fx = createFx(world);
    }
    const show = (window.__look.puppet = createPuppet(name, o)), { gpu } = world.ink;
    if (o.me !== undefined) show.view.myId = o.me;
    world.camera.shot = o.shot ?? null;
    let view;
    for (let t = 0; t < (o.seconds ?? 1.5); t += 1 / 30) {
      view = show.frame(1 / 30);
      if (o.at) view.me = { ...view.me, x: o.at[0], z: o.at[1], yaw: 0 };
      world.update(view, 1 / 30);
      actors.update(view, 1 / 30);
      for (const [event, data] of show.events()) {
        actors.event(event, data, view);
        fx.event(event, data, view);
      }
      fx.update(view, 1 / 30);
    }
    if (o.distance) {
      const c = world.ink.camera, p = view.me ?? { x: 0, z: 0 };
      c.position.set(p.x, view.ground.height(p.x, p.z) + o.distance * 0.6, p.z + o.distance);
      c.lookAt(p.x, view.ground.height(p.x, p.z) + 0.8, p.z);
    }
    const t0 = performance.now();
    world.render(1 / 60);
    gpu.getContext().finish();
    const url = world.canvas.toDataURL('image/jpeg', 0.9);
    return { url, ms: Math.round(performance.now() - t0), calls: gpu.info.render.calls, triangles: gpu.info.render.triangles, programs: gpu.info.programs.length, geometries: gpu.info.memory.geometries, textures: gpu.info.memory.textures };
  },
};
window.__look.ready = true;
