// Faces and mower facts shared by the title, the lobby, the looks sheet and the results.
import { h, art } from './dom.js';
import { icon, emblem, face } from './icons.js';
import { GARDENERS, HATS, LAWN, MOWERS } from '../content.js';
import { T } from '../strings.js';
import { inkOn } from './util.js';

/** Pictures of the 3D gardeners as data URLs. While a look has none, the drawn face stands in. */
export function createPortraits(view) {
  const made = new Map();
  let quiet = 0;
  return (look, color) => {
    const key = look.slice(0, 3).join() + ':' + color;
    const have = made.get(key);
    if (have) return have;
    const now = performance.now();
    if (now < quiet) return null;
    let url = null;
    try {
      const c = view.portrait(look, LAWN[color].tip);
      url = c?.toDataURL ? c.toDataURL() : null;
    } catch {
      url = null; // no picture is fine, the drawn face stays
    }
    quiet = now + (url ? 60 : 3000); // one picture at a time, no stutter when eight people join
    if (url) made.set(key, url);
    return url;
  };
}

/** Round picture of a player on the colour of the lawn. */
export function avatar(portrait, look, color, cls = '') {
  const c = LAWN[color] ?? LAWN[0], url = portrait(look, color);
  return h('span', { class: 'ava ' + cls, style: { '--c': c.tip, '--on': inkOn(c.tip) } },
    url ? h('img', { src: url, alt: '', draggable: 'false' }) : [art(face(GARDENERS[look[0]]?.id), 'face'), look[2] ? h('i', { class: 'ava-hat', title: HATS[look[2]]?.name, html: icon('hat') }) : null],
    h('i', { class: 'ava-e', html: emblem(c.emblem) }));
}
const RANGE = { speed: [6, 8.6], saw: [2, 3.1], pack: [8, 19], mass: [0.5, 1.6] };
/** Four bars: how a mower plays. */
export const stats = (type) => {
  const m = MOWERS[type] ?? MOWERS[0];
  return h('span', { class: 'stats' }, Object.keys(RANGE).map((k) => {
    const [lo, hi] = RANGE[k], v = (m[k] - lo) / (hi - lo);
    return h('span', { class: 'stat', key: k }, h('small', {}, T.stats[k]), h('span', { class: 'stat-b' }, h('i', { style: { transform: `scaleX(${Math.max(0.08, Math.min(1, v)).toFixed(2)})` } })));
  }));
};
/** < value > */
export const picker = (label, value, move, more = {}) =>
  h('div', { class: 'picker ' + (more.class ?? ''), key: more.key ?? label },
    h('button', { class: 'btn round', 'aria-label': 'Previous ' + label, onclick: () => move(-1) }, art(icon('left'))),
    h('div', { class: 'picker-v' }, more.icon ? art(icon(more.icon), 'ic picker-ic') : null, h('span', { class: 'picker-t' }, h('b', {}, value), more.sub ? h('small', { class: more.locked ? 'locked' : '' }, more.locked ? art(icon('lock'), 'ic tiny') : null, more.sub) : null), more.body),
    h('button', { class: 'btn round', 'aria-label': 'Next ' + label, onclick: () => move(1) }, art(icon('right'))));

export const button = (cls, pic, label, onclick, more = {}) => h('button', { class: 'btn ' + cls, onclick, ...more }, pic ? art(icon(pic)) : null, label != null ? h('span', { class: 'lbl' }, label) : null, more.after);
