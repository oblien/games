// A sheet of paper over the game: locker, house rules. Escape, the cross and a tap outside close it. Walking stops while it is open.
import { TEXT } from '../data/strings.js';
import { attr, button, el, play, show } from './dom.js';
import { icon } from './icons.js';

export function createModal(ctx, cls, title) {
  const back = el('div', 'sc-modal ' + cls, ctx.screens), sheet = el('div', 'sc-dialog', back);
  attr(sheet, 'role', 'dialog'), attr(sheet, 'aria-modal', 'true'), attr(sheet, 'aria-label', title);
  const top = el('header', '', sheet);
  el('h2', '', top, title);
  const shut = button('sc-x', top, { icon: icon('cross'), label: TEXT.close, sound: '', click: () => modal.close() });
  const body = el('div', 'sc-body', sheet);
  show(back, false);
  const keys = (e) => {
    if (e.key === 'Escape') e.stopPropagation(), modal.close();
  };
  back.addEventListener('click', (e) => e.target === back && modal.close());
  const modal = {
    body, sheet, open: false,
    show() {
      if (modal.open) return;
      modal.open = true;
      show(back, true);
      play(sheet, [{ transform: 'translateY(30px) rotate(2deg) scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260);
      ctx.sound('open');
      addEventListener('keydown', keys, true);
      if (ctx.device() !== 'touch') shut.focus({ preventScroll: true });
    },
    close() {
      if (!modal.open) return;
      modal.open = false;
      show(back, false);
      ctx.sound('close');
      removeEventListener('keydown', keys, true);
      modal.onclose?.();
    },
    dispose: () => (removeEventListener('keydown', keys, true), back.remove()),
  };
  return modal;
}
