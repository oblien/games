// What the result screen, the hat debt and the experience are made of. Runs once on the host when a mode sets w.result = { win, why, score, hats? }.
import { SLOT_COLORS, TEAMS } from '../config.js';
import { AWARDS } from '../data/awards.js';
import { HATS, HAT_INDEX } from '../data/hats.js';

/**
 * Shape of the result, also the contract with ui/results. Must stay below 6 KB: it travels in the lobby state.
 * @typedef {object} Result
 * @property {string} mode  @property {string} title "Blue wins"  @property {string} [sub] one short line, why
 * @property {number} win team, slot, or -1 for a draw  @property {string} why 'target'|'time'|'overtime'|'bald'|'hats'|'defeats'|'draw'|'festival'  @property {number[]|null} score per team
 * @property {{id:string|null,slot:number,name:string,hero:string,bot:0|1,team:number|null,color:string,place:number,score:number,hats:number,banked:number,robbed:number,saved:number,defeats:number,downs:number,heads:number}[]} rows best first. id: ONVO seat, null for a bot without one
 * @property {{id:string,slot:number,player:string|null,n:number}[]} awards id from data/awards.js
 * @property {{from:string,to:string,k:number}[]} debt seat ids: `to` wears the hat (kind k) of `from` until the next match is over. to is '' when no winner has a seat
 * @property {{i:number,won:0|1}} [road] Rival Road: number of the rival from 0, and whether the blue side beat him
 * @returns {Result}
 */
export function summary(w) {
  const r = w.result, teams = w.rules.teams, draw = r.win === -1 || r.win === undefined, cast = w.archers.filter((a) => !a.free), won = (a) => !draw && (teams ? a.team === r.win : a.slot === r.win);
  const rows = cast.map((a) => ({
    id: a.seat, slot: a.slot, name: a.name, hero: a.hero, bot: a.person ? 0 : 1, team: a.team, color: teams ? TEAMS[a.team].color : SLOT_COLORS[a.slot % 8], place: 0,
    score: worth(w, a, r), hats: r.hats?.[a.slot] ?? a.hats.length, banked: a.c.banked, robbed: a.c.robbed, saved: a.c.saved, defeats: a.c.defeats, downs: a.c.downs, heads: a.c.heads,
  })).sort((a, b) => b.score - a.score || b.defeats - a.defeats || a.downs - b.downs || a.slot - b.slot);
  // Without teams the winner stands on top whatever the numbers say: a tie was broken by the mode.
  if (!teams && !draw) rows.sort((a, b) => (b.slot === r.win) - (a.slot === r.win));
  rows.forEach((row, i) => (row.place = i && rows[i - 1].score === row.score && !(i === 1 && !teams && !draw) ? rows[i - 1].place : i + 1));
  return {
    mode: w.mode.id, title: draw ? 'A royal draw' : (teams ? TEAMS[r.win].name : (w.archers[r.win]?.name ?? 'Nobody')) + ' wins', sub: subOf(w, r), win: draw ? -1 : r.win, why: r.why, score: r.score ?? null,
    rows, awards: awardsFor(rows, w, won), debt: draw ? [] : debts(rows, w, won), ...(r.road ? { road: r.road } : {}),
  };
}
/** What an archer did for his side, one number per mode. */
function worth(w, a, r) {
  const c = a.c;
  if (r.hats) return r.hats[a.slot] ?? 0;
  if (w.mode.id === 'heist' && w.m.by !== 'defeats') return c.banked * 2 + c.robbed + c.saved + c.defeats;
  return c.defeats * 2 + c.heads + c.saved;
}
const hatsOf = (n) => n + (n === 1 ? ' hat' : ' hats');
function subOf(w, r) {
  const s = r.score ?? [], top = Math.max(...s, 0), low = Math.min(...s, 99), round = w.m?.round;
  if (r.sub) return r.sub;
  const unit = w.m?.by === 'defeats' ? 'defeats' : 'hats';
  if (r.why === 'target') return unit === 'hats' ? hatsOf(top) + ' safely at home' : top + ' defeats, that will do';
  if (r.why === 'time') return top + ' to ' + low + ' at the bell';
  if (r.why === 'overtime') return unit === 'hats' ? 'With the very last hat' : 'With the very last arrow';
  if (r.why === 'bald') return 'Every hat taken in round ' + round;
  if (r.why === 'hats') return hatsOf(top) + ' to ' + low + ' after round ' + round;
  if (r.why === 'defeats') return 'Level on hats, ahead on defeats';
  if (r.why === 'festival') return 'With a tower of ' + hatsOf(r.hats?.[r.win] ?? 0);
  return 'Nobody could decide it';
}

/** Everybody gets exactly one, nobody gets the same. The losing side chooses first, and within a side the rarest award goes to whoever deserves it most. */
function awardsFor(rows, w, won) {
  const out = new Map(), given = new Set();
  for (const group of [rows.filter((r) => !won(w.archers[r.slot])), rows.filter((r) => won(w.archers[r.slot]))]) {
    for (const award of AWARDS) {
      if (given.has(award.id)) continue;
      let best = null, n = -1;
      for (const row of group) {
        if (out.has(row.slot)) continue;
        const score = award.score(w.archers[row.slot].c);
        // People before bots when both fit: the evening is about them.
        if (score !== null && Number.isFinite(score) && score + (row.bot ? 0 : 1e6) > n) (n = score + (row.bot ? 0 : 1e6)), (best = row);
      }
      if (!best) continue;
      given.add(award.id);
      out.set(best.slot, { id: award.id, slot: best.slot, player: best.id, n: Math.round(n >= 1e6 ? n - 1e6 : n) });
    }
  }
  return rows.map((r) => out.get(r.slot)).filter(Boolean);
}

/** The hat debt: every loser's own hat goes to a winner, people first. The losers stay bald until the next match is over. */
function debts(rows, w, won) {
  const winners = rows.filter((r) => won(w.archers[r.slot]) && r.id), people = winners.filter((r) => !r.bot), to = people.length ? people : winners;
  const lost = rows.filter((r) => !won(w.archers[r.slot]) && r.id).sort((a, b) => a.bot - b.bot);
  return lost.map((r, i) => ({ from: r.id, to: to[i % (to.length || 1)]?.id ?? '', k: HAT_INDEX[w.archers[r.slot].hat] ?? 0 }));
}
export { HATS };
