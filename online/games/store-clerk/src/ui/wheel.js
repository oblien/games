// Shout something: six calls and eight emotes around a ring. Hold CALL and point, or tap once for the smart call.
import { CALLS } from '../data/people.js';
import { TEXT } from '../data/strings.js';
import { attr, button, el, on, play, show } from './dom.js';
import { CALL_ICONS, EMOTES, icon } from './icons.js';

export function createWheel(ctx) {
  const box = el('div', 'sc-wheel', ctx.root), ring = el('div', 'sc-ring', box), list = [];
  attr(ring, 'aria-label', TEXT.wheel);
  const add = (kind, i, pic, label, n, total, r) => {
    const b = button('sc-shout ' + kind, ring, { icon: pic, text: label, sound: 'pick', click: () => wheel.choose(list.indexOf(entry)) }), a = (n / total) * Math.PI * 2 - Math.PI / 2;
    b.style.setProperty('--x', (Math.cos(a) * r).toFixed(3)), b.style.setProperty('--y', (Math.sin(a) * r).toFixed(3));
    const entry = { kind, i, a, r, b };
    list.push(entry);
  };
  CALLS.slice(1).forEach((c, k) => add('call', k + 1, icon(CALL_ICONS[k + 1]), c.label.replace('!', ''), k, 6, 1));
  EMOTES.forEach((e, k) => add('emote', k, e, TEXT.emotes[k], k + 0.5, 8, 1.72));
  show(box, false);
  let at = -1;
  const wheel = {
    open: false, picked: null, left: 0,
    show() {
      if (wheel.open) return;
      wheel.open = true, wheel.left = 0, at = -1;
      show(box, true);
      play(ring, [{ scale: 0.4, rotate: '-20deg', opacity: 0 }, { scale: 1, rotate: '0deg', opacity: 1 }], 220);
      ctx.sound('open');
    },
    /** Direction from the stick, the mouse or a finger. x right, y down, length up to 1. */
    point(x, y) {
      if (!wheel.open) return;
      const d = Math.hypot(x, y), kind = d > 0.9 ? 'emote' : 'call';
      let best = -1, far = 9;
      if (d > 0.35) list.forEach((e, i) => {
        if (e.kind !== kind) return;
        const q = Math.abs(((Math.atan2(y, x) - e.a + Math.PI * 5) % (Math.PI * 2)) - Math.PI);
        if (q < far) (far = q), (best = i);
      });
      if (best !== at) (at = best), best >= 0 && ctx.sound('tap');
      list.forEach((e, i) => on(e.b, 'on', i === at));
    },
    choose(i) {
      const e = list[i];
      if (e) wheel.picked = { kind: e.kind, i: e.i };
      wheel.hide();
    },
    /** Finger or key let go: take what is pointed at. stay: on touch the ring waits for a tap */
    release(stay = false) {
      if (!wheel.open) return;
      if (at >= 0) wheel.choose(at);
      else if (stay) wheel.left = 4;
      else wheel.hide();
    },
    update(dt) {
      if (wheel.open && wheel.left > 0 && (wheel.left -= dt) <= 0) wheel.hide();
    },
    hide() {
      wheel.open = false, at = -1;
      list.forEach((e) => on(e.b, 'on', false));
      show(box, false);
    },
    take() {
      const p = wheel.picked;
      wheel.picked = null;
      return p;
    },
  };
  return wheel;
}
