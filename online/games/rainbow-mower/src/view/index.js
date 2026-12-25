// The 3D view: renderer, camera, light and the parts that draw. Reads the Frame, never changes it. OWNER: world.
import * as THREE from 'three';
import { createRenderer, createQuality, createCameraFx, disposeScene, toonMaterial } from '../../../../shared/gfx.js';
import { createGrass } from './grass.js';
import { createYard } from './yard.js';
import { createScenery } from './scenery.js';
import { createSky } from './sky.js';
import { createCamera } from './camera.js';
import { createActors } from './actors.js';
import { createFx } from './fx.js';
import { worldUniforms } from './world/shade.js';

/**
 * What every part gets when it is created.
 * @typedef {object} Stage3D
 * @property {object} gfx            shared/gfx.js createRenderer(): renderer, phone, software, width, height
 * @property {THREE.Scene} scene
 * @property {THREE.PerspectiveCamera} camera
 * @property {object} fx             createCameraFx(): shake(0..1), punch(direction, metres), fovKick(degrees). Respects the shake setting
 * @property {Record<string, {value:any}>} uniforms  shared by all shaders: uTime (s), uT (match seconds, same clock as lawn.at),
 *   uSun (direction to the sun), uSunColor, uAmbient, uDusk (0 noon .. 1 sunset), uFocus (x, z of the followed mower), uRegrow (s),
 *   uTint (daylight for unlit shaders, multiply with it), uFogColor, uFog (near, far), uWind (x, z, strength), and those of world/shade.js
 * @property {(params?:object)=>THREE.Material} toon  THE material of this game: 4 steps, rim light. toon({ color }) or toon({ vertexColors: true })
 * @property {THREE.DirectionalLight} sun @property {THREE.HemisphereLight} sky  the only lights. sky.js moves and tints them
 * @property {{shake:boolean, motion:boolean, patterns:boolean, left:boolean}} settings  live values from the settings screen
 *
 * What every part returns. All functions are optional.
 * @typedef {object} Part
 * @property {(frame:import('../protocol.js').Frame)=>void} [arena]   a new world: rebuild. frame.arena and frame.lawn are fresh
 * @property {(frame:import('../protocol.js').Frame)=>void} [frame]   every rendered frame
 * @property {(e:object, frame:import('../protocol.js').Frame)=>void} [event]  see EVENTS in protocol.js
 * @property {(settings:object)=>void} [quality]  { name, particles, scatter, shadows, post } from shared/gfx.js
 * @property {()=>void} [dispose]
 */

export function createView(root, { settings }) {
  const gfx = createRenderer(root, { toneMapping: 'none', shadows: false, antialias: true, background: '#8fd6ff' });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.5, 400), fx = createCameraFx(camera);
  const uniforms = {
    uTime: { value: 0 }, uT: { value: 0 }, uSun: { value: new THREE.Vector3(0.45, 0.8, 0.4).normalize() }, uSunColor: { value: new THREE.Color('#fff4dc') },
    uAmbient: { value: new THREE.Color('#9fb6e8') }, uDusk: { value: 0 }, uFocus: { value: new THREE.Vector2() }, uRegrow: { value: 8 },
  };
  worldUniforms(uniforms);
  const sun = new THREE.DirectionalLight('#fff4dc', 2.2), sky = new THREE.HemisphereLight('#ffffff', '#8fae7a', 1.6);
  sun.position.copy(uniforms.uSun.value).multiplyScalar(50);
  scene.add(sun, sun.target, sky);
  /** @type {Stage3D} */
  const stage = { gfx, scene, camera, fx, uniforms, settings, sun, sky, toon: (params = {}) => toonMaterial({ steps: 4, ...params }) };
  const rig = createCamera(stage);
  /** @type {Part[]} */
  const parts = [createSky(stage), createScenery(stage), createYard(stage), createGrass(stage), createActors(stage), createFx(stage)];
  const quality = createQuality(gfx, window.__START_QUALITY ? { start: window.__START_QUALITY } : {}); // tests can pin a level
  for (const p of parts) if (p.quality) quality.use(p);
  let worldId = -1;
  const v = new THREE.Vector3();
  return {
    gfx,
    canvas: gfx.renderer.domElement,
    handlers: quality.handlers,
    /** fn(dt) runs once per displayed frame. Call view.frame() inside. */
    loop: (fn) => gfx.frame(fn),
    frame(f) {
      uniforms.uTime.value = f.time;
      uniforms.uT.value = f.t;
      if (f.worldId !== worldId) {
        worldId = f.worldId;
        for (const p of parts) p.arena?.(f);
        rig.arena?.(f);
      }
      rig.frame(f);
      for (const p of parts) p.frame?.(f);
      fx.strength = settings.shake ? 1 : 0;
      fx.update(f.dt);
      if (!window.__noDraw) gfx.render(scene, camera);
    },
    event(e, f) {
      for (const p of parts) p.event?.(e, f);
      rig.event?.(e, f);
    },
    /** Where a world point is on the screen, in CSS pixels. For name tags, arrows and floating numbers. */
    project(x, y, z) {
      v.set(x, y, z).project(camera);
      return { x: ((v.x + 1) / 2) * gfx.width, y: ((1 - v.y) / 2) * gfx.height, behind: v.z > 1 };
    },
    /** Top of the hay tower or head of a mower, in world metres. */
    top: (slot) => parts[4].top?.(slot) ?? 2.4,
    /** A round picture of a look for player chips and results: a canvas, or null while it is not available. */
    portrait: (look, color) => parts[4].portrait?.(look, color) ?? null,
    /** Free screen area, so the camera can keep the mower in its middle. */
    viewport: (view) => rig.viewport?.(view),
    dispose() {
      for (const p of parts) p.dispose?.();
      disposeScene(scene);
      gfx.dispose();
    },
  };
}
