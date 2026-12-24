import { BOW_STATS } from '../war/bows.js';

// One number per bow, using the same save format as level and yard records.
// The finish is purely visual. Never change the bow's combat data here.
const stages = [
  { title: 'Unmarked', floor: 0 },
  { title: 'Gilded', floor: 10 },
  { title: 'Runebound', floor: 35 },
  { title: 'Ascendant', floor: 80 },
];
export { stages as MASTERY_STAGES };
const max = stages.at(-1).floor;
const valid = id => typeof id === 'string' && Object.hasOwn(BOW_STATS, id);
const pointsOf = value => Number.isSafeInteger(value) && value >= 0 ? Math.min(max, value) : 0;
export const masteryKey = id => 'mastery_' + id;
export function tierForPoints(value) {
  const points = pointsOf(value);
  for (let n = stages.length - 1; n > 0; n--) if (points >= stages[n].floor) return n;
  return 0;
}

export function bowMastery(stats, bowId) {
  const points = valid(bowId) ? pointsOf(stats?.[masteryKey(bowId)]) : 0;
  const tier = tierForPoints(points);
  const following = stages[tier + 1];
  return { tier, points, ...stages[tier], next: following?.floor ?? null, nextTitle: following?.title ?? null };
}

export function advanceMastery(stats, bowId, run) {
  if (!valid(bowId) || run?.completed !== true || !Number.isSafeInteger(run.kills) || run.kills < 0) return {};
  const key = masteryKey(bowId);
  const before = pointsOf(stats?.[key]);
  const earned = 3 + Math.min(5, run.kills) + (run.won === true ? 2 : 0);
  return before === max ? {} : { [key]: Math.min(max, before + earned) };
}
