// Between two rounds: three or four painted cards. One tap takes a card, another tap changes your mind until the time is up.
// Everybody sees what the others took.
import { BOON } from '../data/boons.js';
import { CLASSES } from '../data/classes.js';
import { TEAMS } from '../data/palette.js';
import { ROUND } from '../data/rules.js';
import { fill, TEXT } from '../data/strings.js';
import { face, glyph, icon } from './art.js';
import { css, el, h, render } from './dom.js';

export function createDraft({ layer, pick, sound }) {
  const root = el('df', null), body = el('df-in', root), time = el('df-time', root), bar = el('', time, 'i');
  let open = false, drawn = '', mine = null, wish = null, cards = [], over = 0;

  function draw(frame) {
    const d = frame.draft, me = frame.me, m = frame.match, taken = frame.units.filter((u) => u.on && d.picked[u.slot]), waiting = frame.units.filter((u) => u.on && !u.isBot && !d.picked[u.slot]);
    cards = me ? d.cards[me.slot] ?? [] : [];
    mine = wish ?? (me ? d.picked[me.slot] : null);
    const behind = cards.length > ROUND.draftCards, score = !m.ffa && m.score.length === 2;
    render(
      body,
      h('header', { class: 'df-h' },
        score && h('div', { class: 'df-score' }, [0, 1].map((t) => [t ? h('i', null, ':') : null, h('span', { class: 'df-team', style: { '--c': TEAMS[t].color } }, t ? null : glyph(TEAMS[t].shape), h('b', null, m.score[t]), t ? glyph(TEAMS[t].shape) : null)])),
        h('h2', null, cards.length ? TEXT.draft.title : TEXT.draft.watch),
        behind && h('p', { class: 'df-behind' }, TEXT.draft.behind),
      ),
      cards.length > 0 && h('div', { class: 'df-cards', 'data-n': cards.length, 'data-picked': mine ? '' : null, role: 'radiogroup', 'aria-label': TEXT.draft.title },
        cards.map((id, i) => {
          const b = BOON[id];
          if (!b) return null;
          return h('button', { class: 'cd', key: id, role: 'radio', 'aria-checked': String(mine === id), 'data-cls': b.cls ?? null, style: { '--c': b.cls ? CLASSES[b.cls].color : '#d3a044', '--i': String(i) }, onclick: () => choose(id) },
            h('span', { class: 'cd-art' }, icon(b.icon)),
            h('span', { class: 'cd-t' }, h('b', null, b.name), h('span', null, b.text)),
            b.cls && h('small', { class: 'cd-c' }, CLASSES[b.cls].name),
            h('kbd', { class: 'kbd cd-k' }, i + 1),
            h('span', { class: 'cd-ok' }, glyph('check')),
          );
        })),
      h('footer', { class: 'df-f' },
        h('div', { class: 'df-took' }, taken.map((u) => h('span', { class: 'df-who', key: u.slot, style: { '--c': u.color }, title: u.name }, face(u.cls), icon(BOON[d.picked[u.slot]]?.icon), h('small', null, u.name)))),
        waiting.length > 0 && (mine || !cards.length) && h('p', null, TEXT.draft.wait),
      ),
    );
  }
  function choose(id) {
    if (!cards.includes(id) || id === mine) return;
    wish = id;
    sound?.('pick');
    pick(id);
    drawn = '';
  }
  return {
    get open() {
      return open;
    },
    /** Every frame. Draws only when a card or a pick changed. */
    update(frame, now) {
      const d = frame.draft;
      if (!d || frame.screen !== 'play') {
        if (open) (open = false), (root.dataset.out = ''), setTimeout(() => open || root.remove(), 260);
        wish = null;
        return;
      }
      if (!open) {
        open = true;
        drawn = '';
        wish = null;
        delete root.dataset.out;
        layer.append(root);
        sound?.('open');
        over = Math.max(1, d.endsAt - now);
      }
      if (wish && frame.me && d.picked[frame.me.slot] === wish) wish = null;
      const key = [d.cards[frame.me?.slot ?? 99], wish, d.picked, frame.match.score, frame.units.map((u) => (u.on ? u.name : ''))].join('|');
      if (key !== drawn) (drawn = key), draw(frame);
      css(bar, 'transform', 'scaleX(' + Math.min(1, Math.max(0, (d.endsAt - now) / Math.max(over, ROUND.draft * 1000))).toFixed(3) + ')');
      root.toggleAttribute('data-hurry', d.endsAt - now < 3000 && !mine);
    },
    /** The match is over or left. */
    close() {
      if (open) (open = false), root.remove();
      wish = null;
    },
    /** Digits on a keyboard. */
    key(i) {
      if (open && cards[i]) choose(cards[i]);
    },
    dispose: () => root.remove(),
  };
}
