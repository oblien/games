// The locker: aprons with one plus and one minus, colours with a shape, hats. Everybody sees the change on the clerk at once.
import { APRONS, APRON, BADGES, CLERK_COLORS, HATS } from '../data/people.js';
import { TEXT } from '../data/strings.js';
import { attr, button, css, el, html, on, play, set } from './dom.js';
import { badge, hatIcon, head, icon } from './icons.js';
import { createModal } from './modal.js';

export function createLocker(ctx) {
  const { model, act } = ctx, modal = createModal(ctx, 'sc-locker', TEXT.locker), { body } = modal;
  const door = el('div', 'sc-lockerdoor', body), face = el('div', 'sc-lockerface', door), who = el('bdi', '', door), kind = el('b', '', door), blurb = el('p', '', door);
  const plus = el('p', 'sc-plus', door), minus = el('p', 'sc-minus', door);
  const side = el('div', 'sc-lockerside', body);
  const part = (title) => {
    const s = el('section', '', side);
    el('h3', '', s, title);
    return el('div', 'sc-choices', s);
  };
  const aprons = part(TEXT.apron), colours = part(TEXT.colour), hats = part(TEXT.hat);
  aprons.classList.add('aprons'), hats.classList.add('hats'), colours.classList.add('colours');
  /** What I just tapped, shown until the host has answered. */
  let wish = {}, wishFor = 0;
  const me = () => ({ apron: 'stocker', color: CLERK_COLORS[0], hat: 0, ...model.people.get(model.meId), ...wish });
  const choose = (part1, value) => {
    wish = { ...wish, [part1]: value }, (wishFor = 1.2);
    ctx.profile.set({ [part1]: value });
    draw();
    play(face, [{ rotate: '-5deg', scale: 0.92 }, { rotate: '3deg', scale: 1.05 }, { rotate: '0deg', scale: 1 }], 320);
  };
  APRONS.forEach((a) => {
    const b = button('sc-apron', aprons, { icon: icon(a.icon), text: a.name, label: a.name + '. ' + a.plus + '. ' + a.minus, sound: 'pick', async click() {
      choose('apron', a.id);
      if (!(await act('apron', { id: a.id }))) act('pick', { pick: a.id });
    } });
    b.val = a.id;
  });
  CLERK_COLORS.forEach((c, i) => {
    const b = button('sc-colour', colours, { icon: badge(i, c), label: TEXT.colour + ' ' + BADGES[i], sound: 'pick', click: () => (choose('color', c), act('color', { color: c })) });
    b.val = c;
  });
  HATS.forEach((h, i) => {
    const b = button('sc-hat', hats, { icon: hatIcon(i, CLERK_COLORS[0]), label: TEXT.hats[h] ?? h, sound: 'pick', click: () => (choose('hat', i), act('look', { hat: i })) });
    b.val = i;
  });
  const foot = el('div', 'sc-lockerfoot', body);
  button('sc-btn sun', foot, { icon: icon('check'), text: TEXT.done, sound: '', click: () => modal.close() });

  function draw() {
    const m = me(), a = APRON[m.apron] ?? APRONS[0], used = new Map([...model.people].filter(([id]) => id !== model.meId).map(([, p]) => [p.color.toLowerCase(), p.name]));
    html(face, ctx.portraitOf({ apron: a.id, color: m.color, hat: m.hat, pose: 'proud' }, 220) ?? head({ color: m.color, hat: m.hat, mood: 'proud' }));
    css(door, '--c', m.color);
    set(who, model.name(model.meId)), set(kind, a.name), set(blurb, a.blurb), set(plus, a.plus), set(minus, a.minus);
    for (const b of aprons.children) on(b, 'on', b.val === a.id), attr(b, 'aria-pressed', String(b.val === a.id));
    for (const b of colours.children) {
      const by = used.get(b.val.toLowerCase());
      on(b, 'on', b.val.toLowerCase() === m.color.toLowerCase()), on(b, 'taken', !!by);
      b.disabled = !!by;
      attr(b, 'title', by ? TEXT.taken + ': ' + by : null);
    }
    for (const b of hats.children) on(b, 'on', b.val === m.hat), html(b.icon, hatIcon(b.val, m.color));
  }
  let every = 0;
  return {
    show: () => (draw(), modal.show()),
    get open() { return modal.open; },
    close: modal.close,
    update(dt) {
      if (!modal.open) return;
      if (wishFor > 0 && (wishFor -= dt) <= 0) wish = {};
      if ((every -= dt) <= 0) (every = 0.25), draw();
    },
    dispose: modal.dispose,
  };
}
