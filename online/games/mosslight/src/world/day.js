// The light of a day: six moments, blended over six seconds. DESIGN 7.1, tuned by eye on the real island.
// az: 0 is south (+z), 90 east. The sun you see may stand lower than the light that throws the shadows: shadows stay readable.
import * as T from 'three';

const M = (o) => o;
export const MOMENTS = {
  dawn: M({
    az: 232, el: 9, light: 21, sun: '#ffc08a', power: 3.1, sky: '#a9c4ff', soil: '#e2a68c', fill: 2.35,
    top: '#4f93dc', mid: '#a5cbea', haze: '#f6d9c4', glow: '#ffb27c', near: 24, far: 250, cloud: '#fff0e2', shade: '#b9a5c9',
    shallow: '#7fdccf', deep: '#2b7f9f', night: 0.12, stars: 0, mist: 0.6, bloom: 0.42, gain: '#fff6ec', lift: '#0c0716',
  }),
  morning: M({
    az: 212, el: 30, light: 33, sun: '#ffeac6', power: 3.7, sky: '#9fcbff', soil: '#b7c078', fill: 2.05,
    top: '#1f86dc', mid: '#74c0f2', haze: '#c3e8f6', glow: '#fff0cc', near: 48, far: 330, cloud: '#ffffff', shade: '#a9c1e6',
    shallow: '#79e6d6', deep: '#16799f', night: 0, stars: 0, mist: 0, bloom: 0.3, gain: '#ffffff', lift: '#04050d',
  }),
  noon: M({
    az: 196, el: 60, light: 58, sun: '#fff5dd', power: 3.95, sky: '#93c8ff', soil: '#c3c983', fill: 1.95,
    top: '#0f74d4', mid: '#58b2f2', haze: '#b4e4fb', glow: '#ffffff', near: 60, far: 390, cloud: '#ffffff', shade: '#a4c4ee',
    shallow: '#74ecdc', deep: '#0f73a0', night: 0, stars: 0, mist: 0, bloom: 0.28, gain: '#ffffff', lift: '#02040c',
  }),
  golden: M({
    az: 146, el: 12, light: 23, sun: '#ffab52', power: 4.1, sky: '#b3b0f0', soil: '#eaa468', fill: 2.15,
    top: '#4a7ecb', mid: '#c8b4c4', haze: '#ffcf9d', glow: '#ff9c48', near: 34, far: 290, cloud: '#ffe3bd', shade: '#b389ae',
    shallow: '#93dcc0', deep: '#2f7391', night: 0.1, stars: 0, mist: 0.1, bloom: 0.46, gain: '#fff4e2', lift: '#0e0614',
  }),
  dusk: M({
    az: 126, el: 3, light: 20, sun: '#ff8f74', power: 2.5, sky: '#8d86de', soil: '#c07d92', fill: 2.05,
    top: '#36408f', mid: '#a46aa8', haze: '#eb9c9a', glow: '#ff7f62', near: 26, far: 250, cloud: '#ffb49f', shade: '#76558f',
    shallow: '#7fb4c0', deep: '#34507f', night: 0.55, stars: 0.35, mist: 0.2, bloom: 0.55, gain: '#fff0ee', lift: '#0c0620',
  }),
  night: M({
    az: 214, el: 38, light: 40, sun: '#a9c0ff', power: 1.55, sky: '#5a70c8', soil: '#38406e', fill: 1.75,
    top: '#0b1440', mid: '#1c2f70', haze: '#33457f', glow: '#6d86d8', near: 26, far: 230, cloud: '#6f82c4', shade: '#2a3570',
    shallow: '#2f8f9f', deep: '#122c5c', night: 1, stars: 1, mist: 0.15, bloom: 0.7, gain: '#f2f5ff', lift: '#040618', moon: true,
  }),
};
const TINTS = ['sun', 'sky', 'soil', 'top', 'mid', 'haze', 'glow', 'cloud', 'shade', 'shallow', 'deep', 'gain', 'lift'];
const NUMBERS = ['az', 'el', 'light', 'power', 'fill', 'near', 'far', 'night', 'stars', 'mist', 'bloom'];
const BLEND = 6;

/** Copy of a moment with colours as T.Color. */
export function read(name) {
  const m = MOMENTS[name] ?? MOMENTS.morning, out = { moon: m.moon ? 1 : 0, dim: 1 };
  for (const k of TINTS) out[k] = new T.Color(m[k]);
  for (const k of NUMBERS) out[k] = m[k];
  return out;
}

/** const day = createDay(); day.want('dusk'); every frame: const now = day.update(dt) */
export function createDay(start = 'morning') {
  let from = read(start), to = read(start), name = start, t = 1;
  const now = read(start), at = {};
  const day = {
    now,
    get name() { return name; },
    /** true while the light changes */
    get moving() { return t < 1; },
    want(next, jump = false) {
      if (!MOMENTS[next] || (next === name && !jump)) return;
      name = next;
      for (const k of TINTS) (from[k] = now[k].clone()), (to[k] = new T.Color(MOMENTS[next][k]));
      for (const k of NUMBERS) (from[k] = now[k]), (to[k] = MOMENTS[next][k]);
      from.moon = now.moon;
      to.moon = MOMENTS[next].moon ? 1 : 0;
      t = jump ? 1 : 0;
      if (jump) day.update(0, true);
    },
    update(dt, force = false) {
      if (t >= 1 && !force) return now;
      t = Math.min(1, t + dt / BLEND);
      const k = t * t * (3 - 2 * t);
      for (const c of TINTS) now[c].lerpColors(from[c], to[c], k);
      for (const c of NUMBERS) now[c] = from[c] + (to[c] - from[c]) * k;
      // Sun and moon never slide across the sky: one goes out, then the other comes up.
      now.dim = 1;
      if (from.moon !== to.moon) {
        const side = k < 0.5 ? from : to;
        now.az = side.az;
        now.el = side.el;
        now.light = side.light;
        now.moon = side.moon;
        now.dim = Math.abs(2 * k - 1);
      } else now.moon = to.moon;
      return now;
    },
    at,
  };
  return day;
}
