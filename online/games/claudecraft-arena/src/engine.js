// Renderer, scene, camera, light, sky, post, particles and quality levels: shared/gfx.js createWorld() with the mood of our arenas.
// Owned by the world package. Everybody else only reads: engine.scene, engine.camera, engine.particles, engine.fx, engine.gfx, engine.post, engine.quality.
import { createWorld } from '../../../shared/gfx.js';
import { ARENAS } from './data/arenas.js';

const degrees = 180 / Math.PI;
/** Sun angles of the captured arenas, as azimuth (0 = +z, 90 = +x) and elevation. */
export function sunAngles(arena) {
  const [x, y, z] = ARENAS[arena].sun.dir;
  return { azimuth: Math.atan2(x, z) * degrees, elevation: Math.atan2(y, Math.hypot(x, z)) * degrees };
}
export const MOODS = {
  tusk: { ...sunAngles('tusk'), sun: '#ffd9a0', sunIntensity: 3.6, sky: '#9fd6e2', ground: '#b4693a', ambient: 0.9, top: '#2f93b4', mid: '#8fd0cf', horizon: '#ffdcae', bottom: '#c9743a', clouds: 0.35, cloud: '#fff0dc', cloudShade: '#b9a0a4', fogNear: 60, fogFar: 520, exposure: 1.05, saturation: 1.08, contrast: 1.07, gain: '#fff6e8', lift: '#0a0a12', bloom: 0.45, vignette: 0.22 },
  lion: { ...sunAngles('lion'), sun: '#ffc68c', sunIntensity: 3.4, sky: '#b8cdee', ground: '#8b93a8', ambient: 1.0, top: '#4c86c4', mid: '#b9cfe0', horizon: '#ffd9b0', bottom: '#a8b6c8', clouds: 0.45, cloud: '#fff1e4', cloudShade: '#9aa6c2', fogNear: 60, fogFar: 620, exposure: 1.02, saturation: 1.05, contrast: 1.06, gain: '#fff8ee', lift: '#080c16', bloom: 0.45, vignette: 0.24 },
};

/** @returns what createWorld() of shared/gfx.js returns, see shared/docs/gfx.md. engine.sky is null: the painted panorama of src/world is the sky. */
export function createEngine(root, { quality } = {}) {
  const engine = createWorld(root, { look: MOODS.tusk, fov: 55, near: 0.15, far: 900, shadowArea: 44, particles: 1600, sky: false, quality });
  engine.mood = (arena) => engine.setLook(MOODS[arena] ?? MOODS.tusk);
  return engine;
}
