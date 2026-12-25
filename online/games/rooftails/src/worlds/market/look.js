// Light, sky, rain and mood of the Lantern Market. Night plum above, warm pools at every door, cyan and pink from the signs.
// The numbers are read by src/view (mood.js). effects() adds what only this world has, see effects.js.
import { marketEffects } from './effects.js';

export default {
  /** The "sun" is the moon behind thin clouds: weak and blue, but it still draws the edges of things */
  sun: { azimuth: 208, elevation: 50, color: '#9db4ff', intensity: 0.85, shadow: 0.7 },
  sky: { light: '#7c6cb8', ground: '#4a2a4c', intensity: 1.0, inside: 0.42 },
  dome: { top: '#120a1f', horizon: '#6a3560', bottom: '#2a1530', clouds: 0.55, stars: 0.12, sunSize: 0 },
  fog: { color: '#42244a', near: 16, far: 92 },
  post: { exposure: 1.08, bloom: 0.62, saturation: 1.12, contrast: 1.06, vignette: 0.26, lift: '#0b0716', gain: '#fff6ee' },
  surface: { brush: 0.5, wet: 0.9, mirror: true, rim: '#a9b8ff', rimStrength: 0.42 },
  lampPower: 1.1,
  weather: { type: 'rain', amount: 0.7 },
  water: null,
  /** Last Tail: the warm lamps burn lower, the night turns blue */
  tail: { sun: { color: '#86b0ff', intensity: 1.05 }, sky: { light: '#4f63b8', ground: '#22284c', intensity: 0.8, inside: 0.34 }, dome: { top: '#070a1c', horizon: '#2b3a78' }, fog: { color: '#1d2850', near: 13, far: 78 }, post: { saturation: 1.0, vignette: 0.42, bloom: 0.75, gain: '#e6efff' }, lampPower: 0.8, weather: { amount: 1 } },
  /** Blackout: only what glows by itself is left */
  dark: { sun: { intensity: 0.3 }, sky: { intensity: 0.3, inside: 0.3 }, dome: { horizon: '#1c1230' }, fog: { near: 2.5, far: 15, color: '#0e0a18' }, lampPower: 0.12, post: { vignette: 0.5, saturation: 0.85 } },
  effects: marketEffects,
};
