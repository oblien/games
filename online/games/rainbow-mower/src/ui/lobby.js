// The lobby dock around the drivable lawn. It folds to one row while you drive, so the lawn is always the main thing.
import { h, art } from './dom.js';
import { icon, emblem } from './icons.js';
import { LAWN, COLORS, MODES, MOWERS, OPTIONS, GARDENERS, HATS } from '../content.js';
import { ARENAS } from '../sim/arenas.js';
import { T } from '../strings.js';
import { avatar, button, picker, stats } from './people.js';
import { inkOn, short, teamOf } from './util.js';

const OPTION = Object.fromEntries(OPTIONS.map((o) => [o.key, o]));
const labelOf = (key, value) => OPTION[key]?.values.find((v) => v.value === value)?.label ?? '';
/** Options that mean something in a mode. Everything else is hidden, so no switch does nothing. */
export const optionsFor = (mode, opts) => [...(mode === 'garden' ? ['hard'] : ['arena']), 'bots', ...(opts.bots !== 0 && mode !== 'garden' ? ['skill'] : []), ...(mode === 'rumble' ? ['length'] : [])];

/**
 * @param {object} o { frame, net, me (seat id), host (may change the match), solo, slim, portrait, look, act, onInvite, onLooks, onSettings, onBack, onLook(look), onOpen, onEmote }
 */
export function lobbyScreen(o) {
  const { frame: f, act, portrait } = o, L = f.lobby, opts = L.opts, mode = MODES.find((m) => m.id === opts.mode) ?? MODES[0];
  const slots = f.shared.slots ?? [], mine = slots[f.me], seat = L.seats[o.me], feud = mode.id === 'feud';
  const step = (key, by) => {
    const values = OPTION[key].values.map((v) => v.value), i = values.indexOf(opts[key]);
    act('option', { key, value: values[(i + by + values.length) % values.length] });
  };
  const people = slots.map((s, i) => ({ s, i })).filter((q) => q.s), ready = people.filter((q) => q.s.seat && L.seats[q.s.seat]?.ready).length, humans = people.filter((q) => q.s.seat).length;
  if (feud) people.sort((a, b) => a.s.team - b.s.team || a.i - b.i);
  const host = o.players.find((p) => p.isHost), arenaIcon = opts.arena === 'vote' ? 'dice' : 'star';

  const modeRow = h('div', { class: 'lob-mode panel', key: 'mode' },
    o.host ? h('button', { class: 'btn round pink', 'aria-label': 'Previous mode', onclick: () => step('mode', -1) }, art(icon('left'))) : null,
    h('div', { class: 'lob-mode-v', key: mode.id }, art(icon(mode.icon), 'ic lob-mode-ic'), h('span', {}, h('b', {}, mode.name), h('small', {}, mode.text))),
    o.host ? h('button', { class: 'btn round pink', 'aria-label': 'Next mode', onclick: () => step('mode', 1) }, art(icon('right'))) : null);
  const optRow = h('div', { class: 'lob-opts', key: 'opts' }, optionsFor(mode.id, opts).map((key) =>
    h(o.host ? 'button' : 'span', { class: 'opt', key, onclick: o.host ? () => step(key, 1) : null, 'aria-label': T.options[key] + ': ' + labelOf(key, opts[key]) },
      art(icon({ arena: arenaIcon, bots: 'bot', skill: 'strength', length: 'clock', hard: 'flame' }[key])), h('span', {}, h('small', {}, T.options[key]), h('b', { key: String(opts[key]) }, labelOf(key, opts[key]))))),
    !o.host && host ? h('span', { class: 'opt-note', key: 'note' }, T.hostPicks(short(host.name, 14))) : null);

  const chips = h('ul', { class: 'lob-people', key: 'people', 'data-feud': feud },
    people.map(({ s, i }) => {
      const c = feud ? teamOf(s.team) : LAWN[s.color], row = s.seat && L.seats[s.seat];
      return h('li', { class: 'chip', key: 's' + i + (s.seat ?? s.bot), 'data-me': i === f.me, 'data-ready': !!row?.ready, 'data-bot': !s.seat, style: { '--c': c.tip, '--on': inkOn(c.tip) } },
        avatar(portrait, s.look, s.color, 'small'), h('span', { class: 'chip-n' }, i === f.me ? T.you : short(s.seat ? s.name : s.name.split(' ').at(-1), 9)),
        row?.ready ? art(icon('check'), 'ic chip-r') : s.seat && s.seat === host?.id && !o.solo ? art(icon('crown'), 'ic chip-r') : null);
    }),
    !o.solo && people.length < 8 ? h('li', { class: 'chip chip-add', key: 'add' }, h('button', { onclick: o.onInvite, 'aria-label': T.invite }, art(icon('plus')), h('span', { class: 'chip-n' }, T.invite))) : null);

  const type = MOWERS[o.look[1]] ?? MOWERS[0];
  const meRow = h('div', { class: 'lob-me panel', key: 'me' },
    picker(T.mower, type.name, (by) => o.onLook(1, (o.look[1] + by + MOWERS.length) % MOWERS.length), { class: 'lob-mower', body: h('span', { class: 'lob-stats' }, stats(o.look[1]), h('small', { class: 'boost-is' }, T.boostIs, h('b', {}, type.hint))) }),
    h('div', { class: 'lob-look' },
      h('button', { class: 'look-b', onclick: o.onLooks, 'aria-label': T.looks }, avatar(portrait, o.look, mine?.color ?? 0, 'mid'), h('span', {}, h('b', {}, GARDENERS[o.look[0]].name), h('small', {}, HATS[o.look[2]].name))),
      feud ? button('white small', 'swap', T.team, () => act('team', { team: seat?.team === 1 ? 0 : 1 })) : swatches(o, L, mine)));

  const go = h('div', { class: 'lob-go', key: 'go' },
    o.solo ? h('button', { class: 'btn white square', onclick: o.onBack, 'aria-label': T.back }, art(icon('home'))) : h('button', { class: 'btn blue square lob-invite', onclick: o.onInvite, 'aria-label': T.invite }, art(icon('users'))),
    h('button', { class: 'btn white square', onclick: o.onSettings, 'aria-label': T.settings }, art(icon('gear'))),
    o.solo ? null : h('button', { class: 'btn white square', onclick: o.onEmote, 'aria-label': 'Emotes' }, art(icon('smile'))),
    o.host
      ? button('green mid lob-start' + (humans > 1 && ready >= humans - 1 ? ' pulse' : ''), 'play', T.start, () => act('start'), { id: 'rm-start' })
      : button((seat?.ready ? 'gold' : 'green pulse') + ' mid lob-start', seat?.ready ? 'check' : 'thumb', T.ready, () => act('ready', { ready: !seat?.ready }), { id: 'rm-start', 'aria-pressed': !!seat?.ready }));

  void ARENAS;
  return h('section', { class: 'screen lobby', key: 'lobby', 'data-slim': !!o.slim, 'aria-label': mode.name },
    h('div', { class: 'lob-top' }, modeRow, optRow, chips),
    h('div', { class: 'lob-bot' }, meRow, h('div', { class: 'lob-line' }, h('button', { class: 'lob-tab', onclick: o.onOpen, 'aria-label': 'Show the menu' }, art(icon('up'))), go)));
}
/** Eight colours, taken ones are crossed out. */
export function swatches(o, L, mine) {
  const taken = new Set(Object.entries(L?.seats ?? {}).filter(([id]) => id !== o.me).map(([, s]) => s.color));
  return h('div', { class: 'swatches', role: 'radiogroup', 'aria-label': T.colour }, LAWN.map((c, i) => {
    const mineNow = mine?.color === i, gone = taken.has(COLORS[i]);
    return h('button', { class: 'swatch', key: c.id, role: 'radio', 'aria-checked': mineNow, 'aria-label': c.name, disabled: gone, style: { '--c': c.tip, '--on': inkOn(c.tip) }, onclick: () => o.act('color', { color: COLORS[i] }) }, art(emblem(c.emblem), 'sw-e'));
  }));
}
