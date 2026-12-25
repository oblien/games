// WORLD. The stage everybody else draws on: renderer, valley, light, water, weather, camera, quality.
import { Vector3 } from 'three';
import { createQuality } from '../../../../shared/gfx.js';
import { createInk } from '../engine/ink.js';
import { buildValley } from './valley.js';
import { applyLight } from './light.js';
import { createCamera } from './camera.js';
import { SPAN } from '../data/seasons.js';
import { EFFECTS } from '../data/blueprints.js';

/**
 * @param {HTMLElement} host element that receives the canvas
 * @param {{phone?:boolean}} [options]
 */
export function createWorld(host, { phone = false } = {}) {
  const ink = createInk({ phone }), camera = createCamera(ink), quality = createQuality(ink);
  ink.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block';
  host.append(ink.canvas);
  quality.use(ink);
  const v = new Vector3(), ray = new Vector3();
  let loaded = null, parts = null, clock = 0, frozen = 0;
  const world = {
    canvas: ink.canvas, ink, camera, quality,
    /** Handles of the valley other modules may read, for example parts.homes[0].stack */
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
        parts = buildValley(ink, view.ground);
        quality.hold(3);
      }
      clock += dt;
      applyLight(ink, view);
      parts.water.position.y = view.ground.waterLevel(view.el);
      const homes = view.shared.homes ?? [];
      ink.uniforms.fires.value.forEach((f, i) => {
        const home = homes[i], at = view.ground.map.homes[i];
        if (home?.fire > 0) f.set(at.fire.x, at.fire.z, Math.min(SPAN.lightMax, SPAN.lightBase + SPAN.lightPerLog * home.fire + (home.built.includes('campfire') ? EFFECTS.campfire.light : 0)), 1);
        else f.set(0, 0, 0, 0);
      });
      camera.update(view, dt, clock);
    },
    /** After everything was updated. raw: real seconds since the last frame */
    render(raw) {
      ink.render(clock, raw);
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
