// The island as three.js sees it. First version: every render module of the old game, driven from the Frame.
// The world package replaces light, water, ground cover, sky, shadows and post, and loads in stages. See docs/PLAN.md.
import * as T from 'three';
import { createScene } from './scene.js';
import { skyScene } from './sky-scene.js';
import { countryScene } from './county-scene.js';
import { dragonScene } from './dragon-scene.js';
import { coupe, particles as waterDrops } from './vehicle.js';
import { cars } from '../rules/county.js';
import { garage } from '../rules/drive.js';
import { flock, floor } from '../rules/island.js';
import { HOURS } from '../core/tempo.js';
import { createRenderer, createParticles, createCameraFx, createQuality } from '../../../../shared/gfx.js';

/** An Actor in the words of the old render modules. */
export function legacyPose(a, out = {}) {
  return Object.assign(out, {
    playerId: a.id, x: a.x, y: a.y, z: a.z, yaw: a.yaw, vy: a.vy, walk: a.walk ?? 0, bank: a.bank ?? 0, grounded: a.grounded, glide: a.mode === 'glide',
    flying: a.mode === 'fly' || (a.mode === 'dragon' && !a.grounded), boost: a.boost, armed: a.armed, cast: a.cast, wave: a.emote === 1, wingSpeed: a.speed,
    vehicle: a.car ? a.car.id : -1, speed: a.car?.speed ?? 0, steer: a.car?.steer ?? 0, brake: !!a.car?.brake, dragon: a.dragon, downed: false,
  });
}

/** @param {{root:HTMLElement, game:any}} o @returns {import('../core/types.js').IslandView & {riders:(i:number)=>any}} */
export function createIsland({ root }) {
  // toneMapping 'none' and no post: the old shaders write display colours. See "Colours" in docs/PLAN.md before you add post.
  // Tests render in software: without MSAA a picture takes seconds instead of a minute.
  const gfx = createRenderer(root, { toneMapping: 'none', antialias: !globalThis.__QA__, background: '#8fc7ee', ...(globalThis.__QA__ ? { pixelBudgetDesktop: 4e5, pixelBudgetPhone: 3e5 } : {}) }), { canvas } = gfx;
  canvas.tabIndex = 0;
  const camera = new T.PerspectiveCamera(54, 1, 0.065, 430);
  let env, sky, country, north, drops, autos, light, world, night = 0;
  const scene = new T.Scene(), poses = new Map(), mine = {};
  const particles = createParticles(scene, { max: 700 }), fx = createCameraFx(camera), quality = createQuality(gfx);
  quality.use(particles);
  gfx.onResize((w, h) => {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });

  const island = {
    canvas, scene, camera, gfx, particles, fx, quality, handlers: quality.handlers,
    /** 0 day to 1 night, for lanterns and glowing things. */
    get night() { return night; },
    /** Skeleton only: the old dragons carry the old avatar themselves. The final way round is saddle(). */
    riders: () => null,
    saddle: () => null,
    async load(progress) {
      progress(0.05, 'Planting trees');
      await null;
      env = createScene();
      scene.add(env.scene);
      scene.background = env.scene.background;
      const sun = new T.DirectionalLight(0xffecc9, 2.58), fill = new T.HemisphereLight(0xfff3dd, 0xb6d5f2, 1.99);
      sun.position.set(-7, 12, -6);
      scene.add(sun, fill);
      light = (n) => ((sun.intensity = 2.58 - n * 1.6), (fill.intensity = 1.99 - n * 0.78));
      progress(0.5, 'Filling the creek');
      await new Promise((r) => setTimeout(r));
      sky = skyScene(env.scene, env.paint);
      country = countryScene(env.scene, env.paint);
      autos = cars.map((_, i) => coupe(env.scene, env.paint, i));
      drops = waterDrops(env.scene, env.paint);
      north = dragonScene(env.scene, env.paint);
      progress(1);
    },
    update(f) {
      const a = f.me;
      if (!a) return;
      if (world !== f.field) {
        env.rebuild(f.field);
        sky.rebuild(f.field, !!world);
        world = f.field;
      }
      const hour = HOURS[f.fest?.hour] ?? 0.2, dark = Math.max(0, (hour - 0.6) / 0.32);
      night += (dark - night) * (1 - Math.exp(-f.dt * 0.8));
      const u = env.paint.uniforms, p = legacyPose(a, mine);
      u.night.value = night;
      u.lamps.value.set(a.x, a.z, a.car ? Math.sin(a.yaw) : 0, a.car ? -Math.cos(a.yaw) : 0);
      u.pixelScale.value = canvas.height / (2 * Math.tan((camera.fov * Math.PI) / 360));
      light(night);
      const others = new Map(), ids = f.actors.map((o) => o.id);
      for (const o of f.actors) {
        if (o.me || !o.seen) continue;
        if (!poses.has(o.i)) poses.set(o.i, {});
        others.set(o.id, { pending: true, pose: legacyPose(o, poses.get(o.i)), model: { root: island.riders(o.i) } });
      }
      const lookup = (id) => (id === a.id ? p : others.get(id)?.pose);
      env.update(p, f.clock, camera, f.spot);
      country(p, f.clock, f.world, false);
      drops.update(f.dt, p);
      sky.update(p, f.clock, f.dt);
      env.wildlife(f.clock, f.dt, flock(f.world, ids), lookup, f.world);
      north.update(p, { root: island.riders(a.i) }, others, f.world, f.clock, f.dt, f.now, ids);
      // A car is drawn under whoever drives it, else where it is parked.
      const fleet = f.world.fleet ?? garage;
      autos.forEach((draw, i) => {
        const d = f.actors.find((o) => o.seen && o.mode === 'car' && o.car?.id === i);
        draw(d ? { x: d.x, y: d.y, z: d.z, yaw: d.yaw, speed: d.car.speed, steer: d.car.steer, brake: d.car.brake } : { ...fleet[i], y: floor(fleet[i].x, fleet[i].z), speed: 0, steer: 0 }, p, f.dt);
      });
    },
    /** After the camera rig. */
    render(f) {
      particles.update(f.dt);
      fx.update(f.dt);
      gfx.render(scene, camera);
    },
    /** A stream of water: called by the cast for every shot it shows. */
    splash: (start, end) => drops?.splash({ start, end }),
    burst: (x, y, z, n, tone) => sky?.burst(x, y, z, n, tone),
    element: (hit, f) => north?.cast(f.actors.find((o) => o.i === hit.from)?.id, hit, f.clock),
    event() {},
    dispose() {
      gfx.dispose();
    },
  };
  return island;
}
