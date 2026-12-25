// WORLD. The stage everybody else draws on: renderer, valley, light, water, weather, camera, quality.
import { Vector3 } from 'three';
import { createQuality } from '../../../../shared/gfx.js';
import { createInk } from '../engine/ink.js';
import { lightOf } from '../sim/state.js';
import { buildValley } from './valley.js';
import { createLight } from './light.js';
import { createCamera } from './camera.js';
import { createGrass } from './grass.js';
import { createWeather } from './weather.js';

/**
 * @param {HTMLElement} host element that receives the canvas
 * @param {{phone?:boolean}} [options]
 */
export function createWorld(host, { phone = false } = {}) {
  const ink = createInk({ phone }), camera = createCamera(ink), quality = createQuality(ink), light = createLight(ink), grass = createGrass(ink), weather = createWeather(ink);
  ink.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block';
  host.append(ink.canvas);
  quality.use(ink, grass, weather);
  const v = new Vector3(), ray = new Vector3();
  /** Rings that run through the grass, newest last: x, z, age, reach, strength */
  const rings = [];
  let loaded = null, parts = null, clock = 0, frozen = 0;
  const world = {
    canvas: ink.canvas, ink, camera, quality, grass, weather, light,
    /** Handles of the valley other modules may read: water, homes, field, woods, smoke */
    get parts() {
      return parts;
    },
    /** Size of the picture in CSS pixels */
    fit(width, height) {
      ink.fit(width, height);
    },
    /** Before the figures are updated: valley, light, water, camera. @param {import('../net/client.js').View} view */
    update(view, dt) {
      if (loaded !== view.ground) {
        loaded = view.ground;
        parts = buildValley(ink, view.ground, grass, parts);
        weather.settle(parts, view.ground);
        camera.cut();
        quality.hold(3);
      }
      clock += dt;
      light.apply(view, dt);
      const homes = view.shared.homes ?? [];
      ink.uniforms.fires.value.forEach((f, i) => {
        const home = homes[i], at = view.ground.map.homes[i], r = home ? lightOf(home) : 0;
        // The circle glides to its new size, so nobody misses that it shrinks.
        if (r > 0) f.set(at.fire.x, at.fire.z, f.w > 0 ? f.z + (r - f.z) * (1 - Math.exp(-5 * dt)) : r, 1);
        else f.set(0, 0, 0, 0);
      });
      for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].age += dt) > rings[i].life) rings.splice(i, 1);
      ink.uniforms.rings.value.forEach((r, i) => {
        const o = rings[i];
        if (!o) return void r.set(0, 0, -9, 0);
        const k = o.age / o.life;
        r.set(o.x, o.z, 0.6 + o.reach * (1 - (1 - k) * (1 - k)), o.power * (1 - k));
      });
      camera.update(view, dt, clock);
      grass.season(light.season, light.turning);
      grass.update(view, dt, camera.area, light.now);
      weather.update(view, dt, camera.area, light);
      parts.woods.update(view.shared.nodes, dt);
    },
    /** After everything was updated. raw: real seconds since the last frame */
    render(raw) {
      ink.render(clock, raw);
    },
    /** A ring through the grass: shouts, big landings */
    ring(x, z, reach = 8, power = 0.9, life = 0.7) {
      if (rings.length >= 4) rings.shift();
      rings.push({ x, z, reach, power, life, age: 0 });
    },
    /** World point to CSS pixels. @returns {{x:number,y:number,behind:boolean}} */
    project(x, y, z, out = {}) {
      v.set(x, y, z).project(ink.camera);
      const { width, height } = ink.size;
      out.x = (v.x * 0.5 + 0.5) * width;
      out.y = (0.5 - v.y * 0.5) * height;
      out.behind = v.z > 1;
      return out;
    },
    /** Ground under a CSS pixel, for click to walk */
    pick(px, py, out = {}) {
      const { width, height } = ink.size, eye = ink.camera.position;
      ray.set((px / width) * 2 - 1, 1 - (py / height) * 2, 0.5).unproject(ink.camera).sub(eye).normalize();
      let y = 0;
      for (let i = 0; i < 4; i++) {
        const t = (y - eye.y) / Math.min(-0.02, ray.y);
        out.x = eye.x + ray.x * t;
        out.z = eye.z + ray.z * t;
        y = loaded ? loaded.height(out.x, out.z) : 0;
      }
      return out;
    },
    /** Hit-stop: the picture holds its breath. Returns the time scale of this frame for the figures. */
    freeze(ms) {
      frozen = Math.max(frozen, ms / 1000);
    },
    /** @returns {number} dt to animate with, 0 while frozen */
    pace(dt) {
      frozen = Math.max(0, frozen - dt);
      return frozen > 0 ? 0 : dt;
    },
    dispose: () => ink.dispose(),
  };
  return world;
}
/** @typedef {ReturnType<typeof createWorld>} World */
