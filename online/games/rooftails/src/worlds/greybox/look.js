// The data every world's look.js has to deliver. Colours are sRGB hex, angles in degrees. The view reads it, see docs/PLAN.md "Look".
export default {
  sun: { azimuth: 40, elevation: 48, color: '#fff0d6', intensity: 2.6, shadow: 0.8 },
  /** hemisphere outside. inside = light left in the darkest corner of a room before lamps are added */
  sky: { light: '#b9dcff', ground: '#7f8f5e', intensity: 1.1, inside: 0.35 },
  dome: { top: '#4a90d9', horizon: '#c4e8ff', bottom: '#9cc9dc', clouds: 0.4, stars: 0, sunSize: 2.6 },
  fog: { color: '#c4e8ff', near: 30, far: 120 },
  post: { exposure: 1, bloom: 0.4, saturation: 1.05, contrast: 1.04, vignette: 0.22, lift: '#06090f', gain: '#ffffff' },
  /** how strongly the painted surface shows, wet ground 0..1, planar mirror on the ground */
  surface: { brush: 0.5, wet: 0, mirror: false, rim: '#fff4dc', rimStrength: 0.3 },
  lampPower: 1,
  /** weather: 'none' | 'rain' | 'pollen'. amount 0..1 */
  weather: { type: 'none', amount: 0 },
  water: null,
  /** Overrides while Last Tail and the Dark event run, blended in over two seconds */
  tail: { sun: { color: '#8fb4ff', intensity: 1 }, sky: { intensity: 0.6 }, post: { saturation: 0.9, vignette: 0.45 } },
  dark: { sun: { intensity: 0.15 }, sky: { intensity: 0.18 }, fog: { near: 3, far: 9, color: '#10131c' }, lampPower: 0.25 },
  /** optional: extra scene objects of this world. (ctx) => ({ update(dt, frame), quality?(level), dispose() }) */
  effects: null,
};
