// Solo title over the live bots.
import { h, art } from './dom.js';
import { icon, RAINBOW } from './icons.js';
import { T } from '../strings.js';
import { button } from './people.js';

/** The two-line lettering of the original, bobbing letter by letter. */
export const logo = (cls = '') => {
  const [a, b] = T.title.split(' ');
  return h('div', { class: 'logo ' + cls, role: 'heading', 'aria-level': '1', 'aria-label': T.title },
    h('div', { class: 'logo-top', 'aria-hidden': 'true' }, [...a.toUpperCase()].map((c, i) => h('span', { key: i, style: { color: RAINBOW[i % 7], '--i': i } }, c))),
    h('div', { class: 'logo-main', 'aria-hidden': 'true' }, b.toUpperCase()));
};
export const levelChip = (p, onclick) =>
  h(onclick ? 'button' : 'div', { class: 'level' + (onclick ? ' btn-flat' : ''), onclick, 'aria-label': T.level(p.level) },
    h('b', { class: 'level-n' }, p.level), h('span', { class: 'level-b' }, h('small', {}, T.level(p.level)), h('span', { class: 'meter' }, h('i', { style: { transform: `scaleX(${p.part.toFixed(2)})` } }))));

export function titleScreen({ progress, onPlay, onGarden, onFriends, onCustom, onLooks, onSettings, note }) {
  return h('section', { class: 'screen title', key: 'title', 'aria-label': T.title },
    h('div', { class: 'title-head' }, logo(), h('p', { class: 'logo-tag' }, T.tagline)),
    h('div', { class: 'title-go' },
      note ? h('p', { class: 'note' }, note) : null,
      button('green big', 'play', T.play, onPlay, { id: 'rm-play' }),
      button('gold big', 'users', T.friends, onFriends),
      h('div', { class: 'title-row' }, button('blue mid', 'flower', T.garden, onGarden), button('white mid', 'wrench', T.custom, onCustom)),
      h('div', { class: 'title-foot' }, levelChip(progress, onLooks), button('white small', 'hat', T.looks, onLooks), h('button', { class: 'btn white small square', onclick: onSettings, 'aria-label': T.settings }, art(icon('gear'))))));
}
