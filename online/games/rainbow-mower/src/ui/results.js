// Results: the lawn is counted colour by colour from last to first, then awards, who robbed you, XP, the next garden and the rematch.
import { h, art } from './dom.js';
import { icon, emblem } from './icons.js';
import { AWARDS, LAWN } from '../content.js';
import { ARENAS, GARDENS } from '../sim/arenas.js';
import { T } from '../strings.js';
import { avatar, button } from './people.js';
import { inkOn, paintOf, short, teamOf } from './util.js';

const award = (row) => {
  const a = AWARDS.find((q) => q.id === row.award) ?? AWARDS.at(-1);
  return { ...a, text: a.text.replace('{n}', String(row.n ?? '')) };
};
/** Seconds of the show. The whole results phase is 16 s, so voting has at least 8 of them. */
export function plan(rows, mode) {
  const n = rows.length, start = 0.7, gap = mode === 'garden' ? 0.2 : Math.min(0.75, 4.6 / Math.max(1, n));
  // Last place first, the winner after a drum roll.
  const at = rows.map((_, i) => start + (n - 1 - i) * gap + (i === 0 && n > 1 && mode !== 'garden' ? 0.8 : 0));
  const done = (at[0] ?? start) + (mode === 'garden' ? 1.6 : 0.9);
  return { at, gap, done, award: done + 0.7, next: done + 1.3 };
}

/**
 * @param {object} o { frame, results, age (s since the results opened), left (s to the next round), solo, host, portrait, gain (from profile.finish), voted, wanted, names(slot), onVote(i), onAgain, onLobby, onLooks }
 */
export function resultsScreen(o) {
  const { frame: f, results: r, age } = o, rows = r.rows ?? [], show = plan(rows, r.mode), done = age >= show.done, mine = rows.find((q) => q.slot === f.me);
  const infoOf = (row) => f.shared.slots?.[row.slot] ?? { name: row.name, color: row.color, team: 0, look: [0, 0, 0, 0, 0, 0, 0] };
  const top = Math.max(1, ...rows.map((q) => q.share)), feud = r.mode === 'feud', garden = r.mode === 'garden', won = !!mine && r.winners?.includes(mine.slot);
  const first = rows[0], winner = r.winners?.length === 1 ? rows.find((q) => q.slot === r.winners[0]) : null;
  const headline = garden ? r.title || (r.stars ? T.res.done : T.res.soClose) : feud ? (r.team >= 0 ? T.res.teamWins(teamOf(r.team).name) : T.res.draw) : won ? T.res.youWin : T.res.wins(short(winner?.name ?? first?.name ?? '', 12).toUpperCase());
  const tint = garden ? '#ffd23a' : feud && r.team >= 0 ? teamOf(r.team).tip : LAWN[winner?.color ?? first?.color ?? 0].tip;

  const title = h('header', { class: 'res-h', key: done ? 'won' : 'count', 'data-done': done, style: { '--c': tint, '--n': Math.max(8, (done ? headline : T.res.count).length) } },
    done && !garden ? art(icon(feud ? 'trophy' : 'crown'), 'ic res-crown') : null,
    h('h1', {}, done ? headline : garden ? r.title : T.res.count), done && r.subtitle ? h('p', {}, r.subtitle) : null);
  const stars = garden ? h('div', { class: 'res-stars', key: 'stars' }, [0, 1, 2].map((i) => h('i', { class: 'ic', key: i, 'data-on': i < r.stars && age > 0.9 + i * 0.5, html: icon('star') }))) : null;
  const duel = feud ? h('div', { class: 'res-duel', key: 'duel' }, [0, 1].map((i) => {
    const t = teamOf(i), wins = f.shared.mode?.wins?.[i] ?? 0;
    return h('div', { class: 'duel', key: i, 'data-won': done && r.team === i, style: { '--c': t.tip, '--on': inkOn(t.tip) } }, art(emblem(t.emblem), 'duel-e'), h('b', {}, t.name), h('span', { class: 'duel-w' }, [0, 1].map((k) => h('i', { key: k, 'data-on': k < wins && age > 0.8 + k * 0.7 }))));
  })) : null;

  const table = h('ol', { class: 'res-rows', key: 'rows', 'data-n': rows.length }, rows.map((row, i) => {
    const info = infoOf(row), c = paintOf(r.mode, info), open = age >= show.at[i], a = award(row), part = Math.min(1, Math.max(0, (age - show.at[i]) / 0.6));
    const value = garden ? row.coins : part >= 1 ? row.share.toFixed(1) : Math.round(row.share * (1 - (1 - part) ** 3));
    return h('li', { class: 'res-row', key: row.slot, 'data-open': open, 'data-me': row.slot === f.me, 'data-first': done && !garden && r.winners?.includes(row.slot), style: { '--c': c.tip, '--on': inkOn(c.tip), '--w': open ? Math.max(0.03, garden ? 1 : row.share / top).toFixed(3) : 0 } },
      h('span', { class: 'res-place' }, garden ? art(icon('thumb')) : feud ? art(emblem(c.emblem), 'res-e') : i + 1),
      avatar(o.portrait, info.look, row.color, 'small'),
      h('span', { class: 'res-bar' }, h('i'), h('b', { class: 'res-name' }, row.slot === f.me ? T.you : short(row.name, 13)), h('small', { class: 'res-award', 'data-show': age > show.award }, a.title)),
      garden ? null : h('b', { class: 'res-value' }, value + '%'));
  }));

  const a = mine && award(mine), thief = mine && mine.robbed >= 0 && mine.robbed !== mine.slot ? rows.find((q) => q.slot === mine.robbed) : null, g = o.gain;
  const own = a && age > show.award ? h('div', { class: 'res-own panel', key: 'own' },
    art(icon(garden ? 'star' : 'trophy'), 'ic res-own-ic'),
    h('div', { class: 'res-own-t' }, h('b', {}, a.title), h('small', {}, a.text), garden ? null : thief ? h('small', { class: 'res-thief' }, T.res.robbed(short(thief.name, 12)) + ' ', h('b', {}, T.res.revenge)) : h('small', { class: 'res-clean' }, T.res.clean)),
    g ? h('button', { class: 'res-xp btn-flat', onclick: o.onLooks, 'data-up': g.after.level > g.before.level }, h('b', {}, T.res.xp(g.xp.total)), h('span', { class: 'meter' }, h('i', { style: { transform: `scaleX(${g.after.part.toFixed(2)})` } })), h('small', {}, g.after.level > g.before.level ? T.res.levelUp : T.level(g.after.level))) : null) : null;
  const news = g?.unlocked?.length && age > show.next ? h('button', { class: 'res-news btn-flat', key: 'news', onclick: o.onLooks }, art(icon('hat')), T.res.unlocked(g.unlocked.map((q) => q.item.name).join(', '))) : null;

  const next = f.shared.next, votes = Object.values(next?.votes ?? {});
  const vote = next?.arenas?.length > 1 && !garden && f.lobby.opts?.arena === 'vote' && age > 1.5 ? h('div', { class: 'res-vote', key: 'vote' }, h('small', {}, T.res.next), h('div', { class: 'vote-row' }, next.arenas.slice(0, 2).map((id, i) => {
    const arena = ARENAS[id] ?? GARDENS[id], n = votes.filter((v) => v === i).length;
    return h('button', { class: 'vote theme-' + (arena?.theme ?? ''), key: id, 'aria-pressed': o.voted === i, onclick: () => o.onVote(i) }, h('b', {}, arena?.name ?? id), h('span', { class: 'vote-n' }, n ? Array.from({ length: Math.min(8, n) }, (_, k) => h('i', { key: k })) : h('small', {}, T.res.votes)));
  }))) : null;

  const seconds = Math.max(0, Math.ceil(o.left)), label = garden && !r.stars ? T.res.retry : o.solo ? T.res.again2 : o.wanted ? T.res.inIt : T.res.again;
  const go = h('div', { class: 'res-go', key: 'go' },
    o.solo || o.host ? h('button', { class: 'btn white square', onclick: o.onLobby, 'aria-label': o.solo ? T.menu : T.res.lobby }, art(icon('home'))) : null,
    h('button', { class: 'btn mid res-again ' + (o.wanted ? 'gold' : 'green'), id: 'rm-again', onclick: o.onAgain }, art(icon(o.wanted ? 'check' : 'again')), h('span', { class: 'lbl' }, label), h('span', { class: 'res-clock' }, '0:' + String(seconds).padStart(2, '0'))));
  return h('section', { class: 'screen results', key: 'results', 'data-mode': r.mode, 'data-done': done, 'aria-label': headline }, title, stars, duel, table, h('div', { class: 'res-foot', key: 'foot' }, own, news, vote, go));
}
void button;
