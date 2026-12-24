import { CFG } from '../sim.js';

// A new board every Monday makes the platform's best-score rule work for
// weekly play. Use UTC so players in different time zones share one board.
const DAY = 86_400_000;
const SLOTS = ['league1', 'league2', 'league3', 'league4', 'league5'];
const CREST_AT = 100;
export const LEAGUE_TIERS = [
  { tier: 'Bronze', points: 0 },
  { tier: 'Silver', points: 50 },
  { tier: 'Gold', points: CREST_AT },
  { tier: 'Platinum', points: 200 },
  { tier: 'Diamond', points: 300 },
  { tier: 'Master', points: 375 },
  { tier: 'Grandmaster', points: 450 },
];
export const LEAGUE_RULES = 'Best 5 battles count. +20 to finish, +10 to win, +5 per kill and +2 per headshot (up to 10 each).';

const valid = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max;
const bestFirst = (a, b) => b - a;

function weekOf(date) {
  const midnight = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const monday = midnight - ((date.getUTCDay() + 6) % 7) * DAY;
  const week = Number(new Date(monday).toISOString().slice(0, 10).replaceAll('-', ''));
  return { week, resetAt: monday + 7 * DAY };
}

export function leagueState(stats, date = new Date()) {
  const { week, resetAt } = weekOf(date);
  const sameWeek = stats.leagueWeek === week;
  const scores = sameWeek ? SLOTS.map(k => stats[k]).filter(v => valid(v, 100) && v >= 20).sort(bestFirst) : [];
  const points = scores.reduce((total, score) => total + score, 0);
  const i = LEAGUE_TIERS.findLastIndex(t => points >= t.points);
  return {
    key: 'league_' + week, label: 'Weekly league', week, resetAt, points, scores,
    tier: LEAGUE_TIERS[i].tier, next: LEAGUE_TIERS[i + 1] ?? null,
    crestAt: CREST_AT, earned: sameWeek && stats.leagueEarned === 1,
    crests: valid(stats.leagueCrests, 1e9) ? stats.leagueCrests : 0,
  };
}

// Only completed battles can take a slot. Replacing the lowest result keeps
// points monotonic without giving unlimited attempts an unlimited score.
export function advanceLeague(stats, run, date = new Date()) {
  const { completed, kills, headshots = 0, won, mode = 'ffa', intro } = run;
  const limit = mode === 'team' ? CFG.TEAM_KILLS_TO_WIN : intro ? CFG.INTRO_KILLS : CFG.KILLS_TO_WIN;
  if (completed !== true || typeof won !== 'boolean' || !['ffa', 'team'].includes(mode) ||
      !valid(kills, limit) || !valid(headshots, 1000)) return {};
  const current = leagueState(stats, date);
  if (valid(stats.leagueWeek, 99991231) && stats.leagueWeek > current.week) return {};

  const score = 20 + Math.min(10, kills) * 5 + Math.min(10, headshots) * 2 + (won ? 10 : 0);
  const scores = [...current.scores, score].sort(bestFirst).slice(0, SLOTS.length);
  const points = scores.reduce((total, value) => total + value, 0);
  const earned = current.earned || points >= CREST_AT;
  // Keep the cosmetic across weeks. A separate per-week flag prevents a
  // second award on retries or when additional scores replace old ones.
  const changes = {
    leagueWeek: current.week, leagueEarned: Number(earned),
    leagueCrests: current.crests + Number(earned && !current.earned),
  };
  SLOTS.forEach((key, i) => { changes[key] = scores[i] ?? 0; });
  return changes;
}
