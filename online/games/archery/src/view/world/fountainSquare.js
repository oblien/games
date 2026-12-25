import { DAY } from './look.js';
import { boxes } from './plain.js';
export async function buildFountainSquare({ map, M }) {
  return { root: boxes(map, M), look: DAY, shadow: 62, still: true, centre: [0, 0], range: { seed: 7, x: 0, z: 0 } };
}
