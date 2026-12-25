// All travellers and things side by side. The cast package makes this its workbench.
import { createIsland } from '../../src/world/index.js';
import { createCast } from '../../src/cast/index.js';
import { still } from './live.js';

export async function mount(root, game) {
  const island = createIsland({ root, game }), cast = createCast({ island }), frame = still();
  await island.load(() => {});
  await cast.load(() => {});
  island.gfx.frame((dt) => {
    frame.dt = dt;
    frame.clock += dt;
    frame.now += dt * 1000;
    island.camera.position.set(frame.view.x, frame.view.y, frame.view.z);
    island.camera.lookAt(frame.view.x, frame.view.y - 2, frame.view.z - 9);
    island.update(frame);
    cast.update(frame);
    island.render(frame);
    globalThis.__ready = true;
  });
  return { viewport() {} };
}
