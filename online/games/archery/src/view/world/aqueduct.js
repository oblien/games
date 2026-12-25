import * as THREE from 'three';
import { EVENING } from './look.js';
import { boxes } from './plain.js';
export async function buildAqueduct({ map, M }) {
  return { root: boxes(map, M), look: EVENING, shadow: 60, still: true, centre: [0, 0], range: { seed: 9, x: 0, z: 0, drop: 14 } };
}
