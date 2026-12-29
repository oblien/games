import { HUNT, modes } from './island-field.js';

// Team placement belongs to both rangers, even if the surviving partner
// secured the victory. Within a live match, keep rivals' health private.
export function standings(s) {
  const hunt = s.mode === HUNT;
  const teams = new Map();
  for (const p of s.players) {
    if (!teams.has(p.team)) teams.set(p.team, { id: p.team, kills: 0, damage: 0, rank: 0, players: [] });
    const group = teams.get(p.team);
    group.players.push(p);
    group.kills += p.kills;
    group.damage += p.damage;
    if (p.rank) group.rank = group.rank ? Math.min(p.rank, group.rank) : p.rank;
  }
  for (const g of teams.values()) {
    const alive = g.players.some((p) => p.hp);
    if (alive) g.rank = s.winner === g.id ? 1 : 0;
    if (hunt) g.players.sort((a, b) => b.damage - a.damage || a.index - b.index);
  }
  return [...teams.values()].sort(
    (a, b) => a.rank - b.rank || b.kills - a.kills || b.damage - a.damage || a.id - b.id,
  );
}

export function paintBoard($, s, me, name) {
  const hunt = s.mode === HUNT;
  $('scoreMode').textContent = modes[s.mode] + (s.duos ? ' · Duos' : '');
  $('scoreTitle').textContent = hunt
    ? 'Hunting party'
    : s.winner === null
      ? 'Standings'
      : 'Final standings';
  const table = $('ranking');
  const body = document.createDocumentFragment();
  function line(...strings) {
    const row = document.createElement('tr');
    for (const text of strings) {
      const cell = document.createElement(body.childElementCount ? 'td' : 'th');
      cell.textContent = text;
      row.append(cell);
    }
    body.append(row);
    return row;
  }
  line(hunt ? 'HP' : 'Rank', 'Ranger', hunt ? 'Bonds' : 'KOs', 'Damage');
  for (const g of standings(s)) {
    for (const p of g.players) {
      const status = hunt ? p.hp : g.rank ? '#' + g.rank : p.hp ? 'Live' : 'Out';
      const bonds = (p.earned || 0).toString(2).split('1').length - 1;
      const row = line(status, p.bot || p.id ? name(p) : 'Left room', hunt ? bonds : p.kills, p.damage);
      if (p === me) row.className = 'mine';
      else if (me && p.team === me.team) row.className = 'friend';
      if (!p.hp) row.classList.add('out');
      if (!hunt && g.rank === 1 && s.winner === p.team) row.classList.add('champion');
      if (s.duos || p.bot) {
        const tag = document.createElement('small');
        tag.textContent = s.duos ? 'Pair ' + (p.team + 1) : 'Bot';
        row.children[1].prepend(tag);
      }
    }
  }
  table.replaceChildren(body);
}
