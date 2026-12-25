import { fakeInk, count } from '/home/games/online/games/katun-3d/dev/world-fake.mjs';
import { createPuppet, SCENE_NAMES } from '/home/games/online/games/katun-3d/src/dev/puppet.js';
import { buildValley } from '/home/games/online/games/katun-3d/src/world/valley.js';
import { createLight } from '/home/games/online/games/katun-3d/src/world/light.js';
import { createCamera } from '/home/games/online/games/katun-3d/src/world/camera.js';
import { createGrass } from '/home/games/online/games/katun-3d/src/world/grass.js';
import { createWeather } from '/home/games/online/games/katun-3d/src/world/weather.js';
for (const phone of [false, true]) for (const name of SCENE_NAMES) {
  const ink = fakeInk({ phone }), light = createLight(ink), cam = createCamera(ink), grass = createGrass(ink), weather = createWeather(ink), show = createPuppet(name);
  let view = show.frame(1 / 30);
  const parts = buildValley(ink, view.ground, grass, null);
  weather.settle(parts, view.ground);
  let cpu = 0;
  for (let i = 0; i < 90; i++) {
    view = show.frame(1 / 30);
    const t = performance.now();
    light.apply(view, 1 / 30); cam.update(view, 1 / 30, i / 30); grass.season(light.season, light.turning); grass.update(view, 1 / 30, cam.area, light.now); weather.update(view, 1 / 30, cam.area, light); parts.woods.update(view.shared.nodes, 1 / 30);
    cpu += performance.now() - t;
  }
  const c = count(ink);
  console.log(phone ? 'phone' : 'desk ', name.padEnd(8), c.draws, 'draws', c.triangles, 'tri', (cpu / 90).toFixed(2) + ' ms/frame', JSON.stringify(cam.area, (k, v) => typeof v === 'number' ? +v.toFixed(1) : v), JSON.stringify(c.by));
}
