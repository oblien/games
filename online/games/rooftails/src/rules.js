import { floor, neighborhood } from './district.js';

export const modes = ['Classic', 'Lantern Rush', 'Pack Hunt'];
export const details = [
  'Search the market one hiding place at a time. Tag every cat before the bell.',
  'Hiders can win early by lighting three rooftop lanterns. Seekers can intercept at the next lantern.',
  'Tagged cats join the seekers. Be the last hider and survive the bell.',
];
export const choices = {
  mode: [0, 1, 2],
  head: [5, 12, 20],
  chase: [45, 85, 120],
  flight: [4, 7, 10],
};
export const defaults = Object.freeze({ mode: 0, head: 12, chase: 85, flight: 7 });
export function validRules(value) {
  return value && Object.keys(choices).every((key) => choices[key].includes(value[key]));
}
export function encodeRules(value) {
  return [value.mode, value.head, value.chase, value.flight];
}
export function parseRules(payload) {
  if (!Array.isArray(payload) || payload.length !== 4) return;
  const [mode, head, chase, flight] = payload;
  const rules = { mode, head, chase, flight };
  if (validRules(rules)) return rules;
}

// One active lantern at a time. Both sides see the same destination. A
// seed derived from the round keeps migration and late joins deterministic.
export const lanterns = [
  [-12.5, 9.5],
  [1, -10.5],
  [13.5, 8.5],
  [15.5, -16.5],
  [-16.5, -13],
  [0, -1.15],
].map(([x, z]) => ({ x, z, y: floor(x, z), name: neighborhood(x, z) }));
const runs = [
  [0, 4, 3],
  [2, 1, 4],
  [5, 3, 2],
  [4, 2, 0],
  [3, 0, 1],
  [1, 2, 4],
];
export function objective(world) {
  if (world.rules.mode !== 1 || world.lit >= 3 || world.phase === 'roam' || world.phase === 'end') return;
  return lanterns[runs[(world.round - 1 + runs.length) % runs.length][world.lit]];
}
