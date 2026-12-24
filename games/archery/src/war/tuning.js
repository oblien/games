// OWNER: gameplay. Prototype feel sliders. Values live in profile.tuning; the ui settings screen renders TUNE.
import { CFG } from '../sim.js';
export const TUNE = [
  { k: 'DRAW_FULL', label: 'Time to full draw', min: 0.15, max: 1.2, step: 0.05, unit: ' s' },
  { k: 'DRAW_SPEED', label: 'Move speed while drawing', min: 1.5, max: 5.5, step: 0.1, unit: ' m/s' },
  { k: 'DODGE_CD', label: 'Dodge cooldown', min: 0.3, max: 2, step: 0.1, unit: ' s' },
  { k: 'RESPAWN', label: 'Respawn time', min: 1, max: 5, step: 0.5, unit: ' s' },
];
/** Apply a {key: number} map onto the sim CFG (same rule as v0.1: DRAW_MIN <= DRAW_FULL / 3). */
export function applyTuning(values) {
  if (!values) return;
  for (const t of TUNE) if (typeof values[t.k] === 'number' && isFinite(values[t.k])) CFG[t.k] = values[t.k];
  CFG.DRAW_MIN = Math.min(CFG.DRAW_MIN, CFG.DRAW_FULL / 3);
}
export const currentTuning = () => Object.fromEntries(TUNE.map(t => [t.k, CFG[t.k]]));
