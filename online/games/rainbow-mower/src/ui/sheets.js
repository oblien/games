// The two sheets over every screen: looks and settings.
import { h, art } from './dom.js';
import { icon } from './icons.js';
import { CLIPS, GARDENERS, HATS, HORNS, MAX_LEVEL, MOWERS, SAWS, TITLES } from '../content.js';
import { T } from '../strings.js';
import { avatar, button, picker, stats } from './people.js';

const sheet = (name, title, onClose, ...body) =>
  h('div', { class: 'veil', key: name, 'data-modal': '', onclick: (e) => e.target === e.currentTarget && onClose() },
    h('section', { class: 'sheet panel sheet-' + name, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h('header', { class: 'sheet-h' }, h('h2', {}, title), h('button', { class: 'btn round pink sheet-x', onclick: onClose, 'aria-label': T.close }, art(icon('x')))),
      h('div', { class: 'sheet-b' }, body)));

/** Order inside a look: gardener, mower, hat, saw, horn, clippings, title. */
export const TABLES = [GARDENERS, MOWERS, HATS, SAWS, HORNS, CLIPS, TITLES];
const PICS = ['smile', 'mower', 'hat', 'gear', 'horn', 'leaf', 'star'];

/** o: { look (what is shown, may contain locked things), level, progress, color, portrait, onMove(slot, by), onHorn, onClose } */
export function looksSheet(o) {
  const names = [T.gardener, T.mower, T.hat, T.saw, T.horn, T.clip, T.badge], p = o.progress;
  const row = (slot, more) => {
    const list = TABLES[slot], item = list[o.look[slot]], locked = (item.level ?? 1) > p.level;
    const free = list.filter((q) => (q.level ?? 1) <= p.level).length;
    return picker(names[slot], item.name || T.noTitle, (by) => o.onMove(slot, by), { key: 'l' + slot, icon: PICS[slot], class: locked ? 'is-locked' : '', locked, sub: locked ? T.unlocks(item.level) : slot < 2 ? names[slot] : names[slot] + ' ' + free + '/' + list.length, ...more });
  };
  return sheet('looks', T.looks, o.onClose,
    h('div', { class: 'looks-top' },
      avatar(o.portrait, o.look, o.color, 'huge'),
      h('div', { class: 'looks-me' },
        h('div', { class: 'level wide' }, h('b', { class: 'level-n' }, p.level), h('span', { class: 'level-b' }, h('small', {}, p.level >= MAX_LEVEL ? T.maxLevel : T.xp(p.have, p.need)), h('span', { class: 'meter' }, h('i', { style: { transform: `scaleX(${p.part.toFixed(2)})` } })))),
        stats(o.look[1]), h('small', { class: 'boost-is' }, T.boostIs, h('b', {}, MOWERS[o.look[1]].hint)))),
    h('div', { class: 'looks-rows' }, row(0), row(1), row(2), row(3), row(4), row(5), p.level >= 29 ? row(6) : null));
}

/** o: { settings, onToggle(key), onClose, onLeave?, leaveLabel, note } */
export function settingsSheet(o) {
  const pics = { shake: 'shake', motion: 'motion', patterns: 'pattern', left: 'hand' };
  return sheet('settings', T.settings, o.onClose,
    h('div', { class: 'set-rows' }, Object.entries(T.set).map(([k, [name, text]]) =>
      h('button', { class: 'set', key: k, role: 'switch', 'aria-checked': !!o.settings[k], onclick: () => o.onToggle(k) }, art(icon(pics[k])), h('span', { class: 'set-t' }, h('b', {}, name), h('small', {}, text)), h('i', { class: 'switch' })))),
    o.keys ? h('div', { class: 'keys' }, o.keys.map(([key, text]) => h('span', { key: text }, h('kbd', { class: 'key' }, key), text))) : null,
    o.note ? h('p', { class: 'note' }, o.note) : null,
    o.onLeave ? h('div', { class: 'sheet-f' }, button('white mid', 'home', o.leaveLabel, o.onLeave), button('green mid', 'play', T.play, o.onClose)) : null);
}
