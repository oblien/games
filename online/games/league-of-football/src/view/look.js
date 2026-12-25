// Light and colours of the dusk stadium, one place. Owner: arena.
import { ELEMENTS } from '../data/heroes.js';

export const COLORS = { grass: ['#2f7a4a', '#4c9c5a'], line: '#f3e3b3', stone: '#0e1630', gold: '#e0b25a', lamp: '#4ae8ff', dusk: ['#1b1440', '#e07a4b'], team: ['#2e8bff', '#ff3b4e'], rim: '#6eb8ff', key: '#ffe0b0' };
/** One colour per element everywhere: ball, trail, impact, zone, HUD icon. */
export const ELEMENT = { none: '#ffffff', ...Object.fromEntries(Object.entries(ELEMENTS).map(([k, v]) => [k, v.color])) };

/**
 * A night match under floodlights: warm key from behind the camera, strong cool fill from the evening sky, so faces and kits stay readable.
 * The sun turns with the side of the player (camera.js), blue and red see the same light. keyAzimuth is measured from the direction we look from.
 */
export const LOOK = {
  azimuth: 38, elevation: 50, sun: '#ffe6bd', sunIntensity: 3.5, sky: '#aebfff', ground: '#7f8f78', ambient: 2.35,
  top: '#141a4a', mid: '#4b3378', horizon: '#d9765a', bottom: '#1b1440', sunSize: 0, glow: 0.5, clouds: 0, stars: 0.6,
  fog: '#33306e', fogNear: 46, fogFar: 330, exposure: 1.06, saturation: 1.1, contrast: 1.05, gain: '#fffaf0', lift: '#060818', bloom: 0.5, vignette: 0.2,
};
export const KEY_AZIMUTH = LOOK.azimuth;

/** The same stadium feeling in the two other arenas. createArena calls world.setLook(LOOK_OF[id]) when the arena changes. */
export const LOOK_OF = {
  colosseum: LOOK,
  skyforge: { ...LOOK, sun: '#ffd9ae', sky: '#c9e2ff', ground: '#b59a8c', ambient: 2.5, top: '#4f86c8', mid: '#e7b6b8', horizon: '#ffc9a0', bottom: '#f2b8a0', fog: '#eab9a8', fogNear: 60, fogFar: 420, stars: 0 },
  undercage: { ...LOOK, elevation: 62, sun: '#e2d2ff', sunIntensity: 3.2, sky: '#9a8cff', ground: '#2f6f72', ambient: 2.3, top: '#0d0820', mid: '#1a0f34', horizon: '#2b1650', bottom: '#080512', fog: '#160c2c', fogNear: 22, fogFar: 120, stars: 0, bloom: 0.62, vignette: 0.28 },
};
