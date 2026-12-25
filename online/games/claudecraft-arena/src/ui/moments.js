// The one place for big words, plus the takedown feed, the teaching line and the small "not possible" line.
// Important things push lighter ones away, equal ones replace each other, light ones wait a moment or are dropped.
import { ABILITIES } from '../data/abilities.js';
import { TEXT } from '../data/strings.js';
import { faceAt, glyph, icon, MARK_ART } from './art.js';
import { attr, css, el, h, render, text } from './dom.js';

/** '[E] Open' becomes a key cap and words. */
export const keyed = (line) => String(line).split(/(\[[^\]]+\])/).filter(Boolean).map((part) => (part[0] === '[' ? h('kbd', { class: 'kbd' }, part.slice(1, -1)) : part));

export function createMoments({ stage, sound }) {
  const layer = stage.layer('top'), zone = el('mz', layer), feedBox = el('fd', stage.layer('hud')), hintBox = el('ht', stage.layer('hud')), deny = el('dn', stage.layer('hud')), timers = new Set();
  let now = null, pending = null, number = null, hint = null, lines = [], most = 4;
  const later = (fn, ms) => {
    const t = setTimeout(() => (timers.delete(t), fn()), ms);
    timers.add(t);
    return t;
  };
  const cancel = (t) => (clearTimeout(t), timers.delete(t));

  function leave(node, ms = 220) {
    if (!node) return;
    node.dataset.out = '';
    later(() => node.remove(), ms);
  }
  function end() {
    if (!now) return;
    cancel(now.timer);
    leave(now.node);
    now = null;
    const next = pending;
    pending = null;
    if (next && performance.now() - next.asked < 1400) show(next);
  }
  /** @param {{ text: string, sub?: string, tone?: string, weight?: number, ms?: number, people?: object[], style?: string, cls?: string, mark?: string }|null} b see story.js */
  function show(b) {
    if (!b?.text) return;
    const t = performance.now(), weight = b.weight ?? 3;
    if (now && t < now.until) {
      const age = t - now.at;
      if (weight < now.weight || (weight === now.weight && age < 420)) {
        if (weight >= 5 && (!pending || pending.weight <= weight)) pending = { ...b, asked: b.asked ?? t };
        return;
      }
    }
    if (now) cancel(now.timer), leave(now.node, 120);
    const node = el('bn', zone), long = Math.max(...b.text.split(' ').map((w) => w.length), b.text.length * 0.62);
    node.dataset.style = b.style ?? 'plain';
    css(node, '--c', b.tone ?? '#ffd76a');
    css(node, '--n', String(Math.max(8, Math.ceil(long))));
    node.setAttribute('role', 'status');
    render(
      node,
      b.style === 'ult' && h('i', { class: 'fc bn-face', style: { 'background-position': faceAt(b.cls) } }),
      h('div', { class: 'bn-in' },
        h('div', { class: 'bn-t', 'data-t': b.text }, b.mark && h('span', { class: 'gl bn-m', html: MARK_ART[b.mark] }), h('span', null, b.text)),
        b.people?.length ? h('div', { class: 'bn-p' }, b.people.map((p, i) => [i > 0 && h('i', null, b.style === 'combo' ? '+' : '·'), h('b', { style: { '--p': p.color } }, p.name)])) : null,
        b.sub && h('div', { class: 'bn-s' }, b.sub),
      ),
    );
    now = { node, weight, at: t, until: t + b.ms, timer: later(end, b.ms) };
  }

  return {
    show,
    /** 3, 2, 1 before a match or a round. null takes it away. */
    count(n) {
      if (number?.value === n || (n == null && !number)) return;
      number?.node.remove();
      number = null;
      if (n == null) return;
      const node = el('cn', zone);
      node.textContent = n;
      number = { value: n, node };
      sound?.('tick');
    },
    /** One line of what happened to whom, see feed() in story.js. */
    feed(line) {
      if (!line) return;
      const node = el('fd-l', feedBox), ability = line.icon.startsWith('ability:') ? ABILITIES[line.icon.slice(8)] : null, name = (p) => p && h('b', { style: { '--p': p.color } }, p.name);
      attr(node, 'data-mine', line.mine);
      render(node, name(line.left), line.help && line.help.slot !== line.left?.slot && [h('i', null, '+'), name(line.help)], ability ? icon(ability.icon, 'fd-i') : glyph(line.icon, 'fd-g', { color: line.tone }), name(line.right));
      lines.push(node);
      while (lines.length > most) leave(lines.shift(), 150);
      later(() => {
        const i = lines.indexOf(node);
        if (i >= 0) lines.splice(i, 1), leave(node);
      }, 5200);
    },
    /** The teaching line. id decides whether anything changed. */
    hint(id, device) {
      const key = id ? id + device : null;
      if (hint === key) return;
      hint = key;
      attr(hintBox, 'data-on', !!id);
      if (!id) return;
      render(hintBox, h('span', { key }, keyed(TEXT.hints[id][device === 'touch' ? 1 : 0])));
      hintBox.dataset.id = id;
    },
    deny(why) {
      if (!why) return;
      text(deny, why);
      attr(deny, 'data-on', false);
      cancel(deny.__off);
      cancel(deny.__on);
      deny.__on = later(() => attr(deny, 'data-on', true), 16);
      deny.__off = later(() => attr(deny, 'data-on', false), 950);
    },
    layout: ({ form }) => (most = form === 'wide' ? 4 : form === 'short' ? 2 : 1),
    clear() {
      if (now) cancel(now.timer), now.node.remove(), (now = null);
      pending = null;
      for (const n of lines) n.remove();
      lines = [];
      this.hint(null);
      this.count(null);
    },
    get text() {
      return now?.node.querySelector('.bn-t')?.dataset.t ?? null;
    },
    dispose() {
      for (const t of timers) clearTimeout(t);
      for (const n of [zone, feedBox, hintBox, deny]) n.remove();
    },
  };
}
