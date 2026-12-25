// The end of a match: who won, one award for everybody, the table, the night score, your Fame, and Rematch.
import { HATS } from '../data/awards.js';
import { TEAMS } from '../data/palette.js';
import { fill, TEXT } from '../data/strings.js';
import { face, glyph, hatArt, icon, SHAPES } from './art.js';
import { el, h, render } from './dom.js';
import { awardLine, nightLine, number } from './story.js';

const T = TEXT.results;
/**
 * Columns that say something in this match, never more than fit.
 * @param {object[]} rows @param {boolean} small
 */
export function columns(rows, small) {
  const has = (key) => rows.some((r) => Number(r[key]) > 0), list = ['takedowns'];
  if (has('combos')) list.push('combos');
  if (!small || !has('combos')) list.push('damage');
  if (has('healing')) list.push('healing');
  list.push('fame');
  return list.filter((key) => rows.some((r) => r[key] !== undefined));
}

export function createResults({ layer, act, sound, openHats }) {
  const root = el('rs', null);
  let open = false, shown = '';

  /** @param {{ L: object, players: object[], me: object, isHost: boolean, solo: boolean, night: object, ffa: boolean, form: string, report: object|null, left: number }} o L: lobby.view() */
  function draw(o) {
    const { L, players, me, form } = o, R = L.results ?? {}, person = (id) => players.find((p) => p.id === id), nameOf = (id) => person(id)?.name ?? R.rows?.find((r) => r.id === id)?.name ?? '';
    const color = (id) => { const p = person(id); return o.ffa ? p?.color ?? '#d3a044' : TEAMS[L.seats[id]?.team]?.color ?? p?.color ?? '#d3a044'; };
    const won = (id) => (R.winners ?? []).includes(id), winner = R.winners?.[0], side = !o.ffa && winner != null ? TEAMS[L.seats[winner]?.team] : null, cls = (id) => L.seats[id]?.pick ?? 'warrior';
    const awards = (R.awards ?? []).map((a) => ({ ...awardLine(a, nameOf), player: a.player, with: a.with })).filter((a) => a.title), mine = awards.find((a) => a.player === me?.id || a.with === me?.id), rest = awards.filter((a) => a !== mine);
    const rows = R.rows ?? [], cols = columns(rows, form !== 'wide'), votes = Object.values(L.votes ?? {}).filter(Boolean).length, total = players.filter((p) => !p.isBot && p.connected !== false).length, voted = !!L.votes?.[me?.id], night = nightLine(o.night), rep = o.report;
    const award = (a, big) => h('li', { class: 'aw' + (big ? ' aw-me' : ''), key: a.id, style: { '--c': color(a.player) } }, icon(a.icon, 'aw-i'), h('span', { class: 'aw-t' }, h('b', null, a.title), h('span', null, a.line), h('small', null, a.people.join(' + '))), h('span', { class: 'aw-f' }, face(cls(a.player)), a.with && face(cls(a.with))));
    render(
      root,
      h('i', { class: 'rs-veil', key: 'veil' }),
      h('header', { class: 'rs-h', key: 'h', style: { '--c': side?.color ?? color(winner) } },
        side && h('span', { class: 'gl rs-shape', html: SHAPES[side.shape] }),
        h('h1', { 'data-t': R.title ?? '' }, R.title ?? ''),
        night ? h('p', { style: { '--p': night.color } }, night.text) : R.subtitle && h('p', null, R.subtitle),
      ),
      h('div', { class: 'rs-win', key: 'win' }),
      h('div', { class: 'rs-a', key: 'a' }, h('ul', null, mine && award(mine, true), rest.map((a) => award(a)))),
      h('div', { class: 'rs-t', key: 't' },
        h('div', { class: 'tr th' }, h('span'), cols.map((c) => h('span', { key: c }, T.columns[c] ?? c))),
        rows.map((r) => h('div', { class: 'tr', key: r.id, 'data-me': r.id === me?.id ? '' : null, 'data-won': won(r.id) ? '' : null, style: { '--c': color(r.id) } },
          h('span', { class: 'tr-n' }, face(cls(r.id)), h('bdi', null, nameOf(r.id)), won(r.id) && glyph('crown')), cols.map((c) => h('span', { key: c }, number(r[c])))))),
      h('footer', { class: 'rs-f', key: 'f' },
        rep?.counted && h('div', { class: 'fa', 'data-hat': rep.hats.length ? '' : null },
          h('span', { class: 'fa-l' }, h('b', null, fill(T.fame, { n: rep.gained })), h('small', null, fill(T.level, { n: rep.after.level }))),
          h('span', { class: 'fa-b' }, h('i', { style: { '--a': String(rep.before.level === rep.after.level ? rep.before.into / rep.before.need : 0), '--b': String(rep.after.into / rep.after.need) } })),
          rep.hats.length > 0 && h('button', { class: 'bt bt-gold fa-h', onclick: () => openHats(rep.hats.at(-1)) }, hatArt(rep.hats.at(-1)), h('span', null, fill(T.unlocked, { name: HATS.find((x) => x.id === rep.hats.at(-1))?.name ?? '' }))),
        ),
        h('div', { class: 'rs-go' },
          h('p', { class: 'rs-s' }, voted && !o.isHost ? T.want : total > 1 && votes ? fill(T.votes, { n: votes, total }) : o.left > 0 ? fill(votes * 2 > total ? T.next : T.back, { n: o.left }) : ''),
          (o.isHost || o.solo) && h('button', { class: 'bt', onclick: () => (sound?.('tap'), act('toLobby')) }, glyph('gear'), h('span', null, T.lobby)),
          h('button', { class: 'bt bt-hot', 'data-on': voted ? '' : null, onclick: () => (sound?.('ready'), act('rematch')) }, glyph(voted ? 'check' : 'refresh'), h('span', null, T.again)),
        ),
      ),
    );
  }
  return {
    get open() {
      return open;
    },
    show(o) {
      const first = !open;
      if (first) {
        open = true;
        delete root.dataset.out;
        layer.append(root);
      }
      const key = JSON.stringify([o.L.results?.title, o.L.votes, o.left, o.form, o.report?.gained, o.players.map((p) => [p.id, p.name, p.connected]), o.isHost, o.night]);
      if (key !== shown) (shown = key), draw(o);
      if (first) sound?.('win');
    },
    hide() {
      if (!open) return;
      open = false;
      shown = '';
      root.dataset.out = '';
      setTimeout(() => open || root.remove(), 260);
    },
    dispose: () => root.remove(),
  };
}
