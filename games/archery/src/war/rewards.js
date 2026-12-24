// OWNER: net (was gameplay). Coins for a finished war match (pure; no DOM).
// FFA: 10 per kill + placement bonus. Team mode: 10 per kill + team bonus (win 50, draw 25, loss 10); place 1 = won.
export const COINS_PER_KILL = 10;
export const PLACEMENT_BONUS = [50, 30, 20, 10, 5, 0];
export const TEAM_BONUS = { win: 50, draw: 25, loss: 10 };
/** Ranking rule = sim endMatch: kills desc, then deaths asc. */
export function rankPlayers(state) { return state.players.slice().sort((a, b) => b.kills - a.kills || a.deaths - b.deaths); }
export function matchRewards(state, id) {
  const rows = rankPlayers(state), place = rows.findIndex(p => p.id === id) + 1, p = rows[place - 1];
  if (!p) return { place: 0, kills: 0, killCoins: 0, placeCoins: 0, total: 0 };
  const killCoins = p.kills * COINS_PER_KILL;
  if (state.mode === 'team') {
    const wt = state.winnerTeam, res = wt === -1 || wt === null || wt === undefined ? 'draw' : wt === p.team ? 'win' : 'loss';
    const placeCoins = TEAM_BONUS[res];
    return { place: res === 'win' ? 1 : res === 'draw' ? 1 : 2, kills: p.kills, killCoins, placeCoins, total: killCoins + placeCoins, team: p.team, result: res };
  }
  const placeCoins = PLACEMENT_BONUS[place - 1] || 0;
  return { place, kills: p.kills, killCoins, placeCoins, total: killCoins + placeCoins };
}
