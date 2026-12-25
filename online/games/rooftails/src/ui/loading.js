// The loading game: five pieces of furniture, one of them is a cat and blinks. Tap it. It teaches the whole game in one second.
import { TEXT, fill, pick } from '../strings.js';
import { css, el, flag, kick, text } from './dom.js';
import { FURNITURE_COUNT, furniture } from './icons.js';
import { brand } from './menus.js';

const PAINT = [['#e0633c', '#8f3322'], ['#4f9aa8', '#1f5563'], ['#f0c257', '#9a6a1e'], ['#c9784a', '#7d4226'], ['#a77cc4', '#5b3f7c']];
/** @param {{parent:HTMLElement, sound:(name:string) => void, still?:boolean}} o */
export function createLoading({ parent, sound }) {
  const root = el('rt-load', parent), head = brand(root, false), stage = el('rt-stage', root), words = el('rt-load-t', root), line = el('', words, 'b'), joke = el('', words, 'span'), grow = el('rt-grow', root, 'div', '<svg viewBox="0 0 380 54" preserveAspectRatio="none"><path pathLength="100" d="M12 30C70 58 110 2 170 28S280 52 368 22"/><path pathLength="100" d="M12 30C70 58 110 2 170 28S280 52 368 22"/></svg>');
  let cat = 2, order = [0, 1, 2, 3, 4], found = 0, gone = false, since = 0, tipAt = 0;
  void head;
  const draw = () => {
    stage.replaceChildren();
    order.forEach((shape, i) => {
      const b = el('', stage, 'button', furniture(shape, PAINT[shape], i === cat));
      b.setAttribute('aria-label', TEXT.loading.game);
      b.addEventListener('pointerdown', () => {
        if (i !== cat) return kick(b, 'rt-nope');
        found++;
        kick(b, 'rt-yelp');
        sound('squeak');
        text(joke, pick(TEXT.loading.found, found - 1) + '  ' + fill(TEXT.loading.count, { n: found }));
        tipAt = since + 2;
        setTimeout(() => {
          if (gone) return;
          let next = cat;
          while (next === cat) next = Math.floor(Math.random() * FURNITURE_COUNT);
          cat = next;
          order = order.map((v, k) => [v, ((k * 7 + found * 3) % 5) + k * 0.1]).sort((a, c) => a[1] - c[1]).map(([v]) => v);
          draw();
        }, 460);
      });
    });
  };
  draw();
  text(joke, TEXT.loading.game);
  return {
    /** @param {number} share 0..1 @param {string} [label] */
    update(share, label) {
      const now = performance.now() / 1000;
      since ||= now;
      if (gone) this.open();
      css(grow, '--v', Math.max(0.03, Math.min(1, share)).toFixed(3));
      text(line, label || TEXT.loading.label);
      if (now > (tipAt || since + 4)) {
        text(joke, pick(TEXT.loading.tips, Math.floor(now / 4)));
        tipAt = now + 4;
      }
    },
    open() {
      gone = false;
      since = tipAt = 0;
      flag(root, 'done', false);
      root.hidden = false;
      text(joke, TEXT.loading.game);
      draw();
    },
    close() {
      if (gone) return;
      gone = true;
      flag(root, 'done', true);
      setTimeout(() => gone && (root.hidden = true), 480);
    },
    get active() { return !gone; },
    root,
  };
}
