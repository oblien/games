// Plain numbers in profile.stats keep the same format across local and cloud saves.
export const UNLOCKS = [
  { level: 3, name: 'Aurora dye', outfit: 'aurora' },
  { level: 5, name: 'Comet trail' },
  { level: 7, name: 'Flight mantle' },
  { level: 10, name: 'Astral armor', outfit: 'astral' },
  { level: 15, name: 'Solar halo' },
  { level: 20, name: 'Sovereign armor', outfit: 'sovereign' },
  { level: 30, name: 'Victory laurels' },
];
// A save that already earned progress on the original set finishes that set
// until midnight. This keeps both partial progress and paid thresholds intact.
const LEGACY_MISSIONS = [
  { id: 'kills', label: 'Eliminate 5 opponents', target: 5, reward: 50, stat: 'dailyKills' },
  { id: 'headshots', label: 'Land 3 headshots', target: 3, reward: 75, stat: 'dailyHeadshots' },
  { id: 'wins', label: 'Win a battle', target: 1, reward: 100, stat: 'dailyWins' },
];
// One completed battle, even a loss, covers the gap between the intro bonus
// and Eclipse. Optional goals plus the yard's 30 keep the daily cap at 225.
const finish = { id: 'battles', label: 'Finish a battle', target: 1, reward: 50, stat: 'dailyBattles' };
const trial = { id: 'showcase', label: 'Finish the Bow Trial', target: 1, reward: 60, stat: 'dailyShowcase' };
const aim = { id: 'headshots', label: 'Land a headshot', target: 1, reward: 60, stat: 'dailyHeadshots' };
const pair = { id: 'kills', label: 'Get 2 kills', target: 2, reward: 60, stat: 'dailyKills' };
const precision = { ...aim, label: 'Land 2 headshots', target: 2, reward: 85 };
const hunt = { ...pair, label: 'Get 4 kills', target: 4, reward: 85 };
const burst = { id: 'bestKills', label: '3 kills in one battle', target: 3, reward: 85, stat: 'dailyBestKills' };
const victory = { id: 'wins', label: 'Win a battle', target: 1, reward: 85, stat: 'dailyWins' };
// Eight days so players who only play on weekends see different goals too.
const ROTATION = [
  [finish, trial, hunt], [finish, aim, victory], [finish, pair, precision], [finish, trial, burst],
  [finish, aim, hunt], [finish, pair, victory], [finish, trial, precision], [finish, aim, burst],
];
const MAX_LEVEL = 30;
const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;

export function experience(value) {
  const xp = count(value);
  let level = 1, into = xp, needed = 100;
  while (level < MAX_LEVEL && into >= needed) {
    into -= needed;
    level++;
    needed += 10;
  }
  const max = level === MAX_LEVEL;
  return {
    level, xp, max, into: max ? 0 : into, needed: max ? 0 : needed,
    unlocks: UNLOCKS, nextUnlock: UNLOCKS.find(item => item.level > level) || null,
  };
}

// Calendar dates keep midnight local even on 23- and 25-hour days.
export function localDay(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

// Ignore corrupt timestamps outside the YYYYMMDD range in restored saves.
function savedDay(stats) {
  const day = count(stats.dailyDay);
  return day <= 99991231 ? day : 0;
}

function dailySet(stats, day) {
  // If the clock moves back, keep showing the same goals as the saved run.
  const date = Math.max(day, savedDay(stats));
  if (stats.dailyDay === date && stats.dailyBattles === undefined) return LEGACY_MISSIONS;
  // Use UTC only to count calendar dates, not to determine local midnight.
  const ordinal = Date.UTC(Math.floor(date / 10000), Math.floor(date / 100) % 100 - 1, date % 100) / 86400000;
  return ROTATION[((ordinal % ROTATION.length) + ROTATION.length) % ROTATION.length];
}

export function missions(stats, day = localDay()) {
  return dailySet(stats, day).map(({ stat, ...mission }) => {
    const current = savedDay(stats) >= day ? Math.min(mission.target, count(stats[stat])) : 0;
    return { ...mission, current, done: current === mission.target };
  });
}

export function needsIntro(stats) {
  return !count(stats.introDone) && !count(stats.wins) && count(stats.bestKills) < 4;
}

// Input has been validated by the run listener. Only the first crossing of a
// mission threshold pays. An earlier date cannot reopen yesterday's rewards.
export function advance(stats, run, day = localDay()) {
  const { completed, kills, headshots, won, intro } = run;
  const wins = Number(completed && won);
  const xpEarned = kills * 10 + headshots * 5 + (completed ? 50 : 0) + wins * 20;
  const xp = count(stats.xp) + xpEarned;
  const changes = { xp, level: experience(xp).level };
  const introCoins = completed && intro && needsIntro(stats) ? 100 : 0;
  if (completed && intro) changes.introDone = 1;
  let dailyCoins = 0;
  if (completed && day >= savedDay(stats)) {
    const progress = { battles: 1, showcase: Number(!!run.showcase), kills, headshots, wins };
    changes.dailyDay = day;
    for (const { id, target, reward, stat } of dailySet(stats, day)) {
      const prev = stats.dailyDay === day ? count(stats[stat]) : 0;
      const next = id === 'bestKills' ? Math.max(prev, kills) : prev + progress[id];
      changes[stat] = Math.min(target, next);
      if (prev < target && changes[stat] === target) dailyCoins += reward;
    }
  }
  return { changes, xpEarned, introCoins, dailyCoins, bonusCoins: introCoins + dailyCoins };
}
