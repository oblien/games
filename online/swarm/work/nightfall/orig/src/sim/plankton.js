// Plankton Rush: where the 24 motes are at a given time. The same on host and guest, so only a bit mask travels. Pure. Owner: core.
import { GHOST } from '../data/config.js';
import { hash } from '../../../../shared/rng.js';

/** @param {number} seed round id @param {number} ms rule time @param {Float32Array} [out] x, y pairs */
export function motesAt(deck, seed, ms, out = new Float32Array(GHOST.motes * 2)) {
  const per = GHOST.motes / GHOST.swarms, t = ms / 1000;
  for (let k = 0; k < GHOST.swarms; k++) {
    const p = (hash(seed, k) % 1000) / 159, u = 0.055 + (hash(seed, k, 1) % 100) / 5000;
    const cx = deck.width * (0.5 + 0.42 * Math.sin(t * u * 2 + p)), cy = deck.height * (0.5 + 0.4 * Math.sin(t * u * 3 + p * 1.7 + 1));
    for (let i = 0; i < per; i++) {
      const a = t * (1.1 + k * 0.17) + (i / per) * Math.PI * 2, r = 1.6 + 0.9 * Math.sin(t * 0.8 + i * 1.9 + p);
      out[(k * per + i) * 2] = cx + Math.cos(a) * r;
      out[(k * per + i) * 2 + 1] = cy + Math.sin(a) * r;
    }
  }
  return out;
}
