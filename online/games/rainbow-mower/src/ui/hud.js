// The round HUD: share bar, clock, own place, coins, combo, upgrade cards, buttons. Feud and garden parts are in modes.js.
// Everything is built once. frame() compares and writes only what changed.
import { el, drawn, text, style, flag, picture, play } from './dom.js';
import { icon, emblem } from './icons.js';
import { LAWN, ITEMS, PICKS, MOWERS } from '../content.js';
import { COMBO, PICK_TIME } from '../tune.js';
import { F } from '../protocol.js';
import { T } from '../strings.js';
import { barLayout, clock, inkOn, nextPick, paintOf, percent, teamOf, clamp } from './util.js';

export function createHud(host, { client, input, sound, moments }) {
  const top = el('div', 'top'), row = (cls, ...kids) => el('div', cls, ...kids);
  host.append(top);

  // ---- share bar
  const share = el('div', 'share'), bar = el('div', 'share-bar'), crown = drawn(icon('crown'), 'ic share-crown'), secret = el('div', 'share-secret', T.secretBar);
  const segs = Array.from({ length: 8 }, () => {
    const n = el('div', 'seg'), sign = el('i', 'seg-e'), b = el('b');
    n.append(sign, b);
    n.hidden = true;
    bar.append(n);
    return { n, sign, b };
  });
  bar.append(secret);
  share.append(bar, crown);
  const wins = [0, 1].map((i) => {
    const n = el('div', 'wins wins-' + i, el('i'), el('i'));
    share.append(n);
    return n;
  });

  // ---- clock, me, coins
  const time = el('div', 'clock', el('b'), el('small'));
  const me = el('div', 'me'), meSign = el('i', 'me-e'), mePct = el('b', 'me-p'), mePlace = el('span', 'me-n');
  me.append(meSign, mePct, mePlace);
  const purse = el('div', 'purse'), coins = el('b'), next = el('i', 'purse-next');
  purse.append(drawn(icon('coin'), 'ic purse-ic'), coins, el('span', 'purse-bar', next));

  // ---- combo
  const combo = el('div', 'combo'), comboT = el('b', 'combo-t'), comboF = el('i', 'combo-f');
  combo.append(el('span', 'combo-bar', comboF, ...COMBO.steps.map((s) => {
    const n = el('i', 'combo-s');
    n.style.left = s * 100 + '%';
    return n;
  })), comboT);
  combo.dataset.off = '';

  top.append(share, time, me, purse, combo, moments.feedBox);

  // ---- upgrade cards. Attached as buttons of input.js, so a second finger can press them while the first one steers
  const deal = el('div', 'deal'), ring = el('div', 'deal-ring', el('b'));
  const cards = [0, 1].map((k) => {
    const n = el('button', 'up'), pic = el('i', 'up-ic'), name = el('b', 'up-n'), info = el('span', 'up-t'), pips = el('span', 'up-l');
    n.append(pic, el('span', 'up-b', name, info, pips), el('kbd', 'key', String(k + 1)));
    deal.append(n);
    input.attach(n, k ? 'right' : 'left');
    return { n, pic, name, info, pips };
  });
  deal.append(ring);
  deal.hidden = true;
  host.append(deal);
  let offer = '', offerAt = 0, chosen = -1;

  // ---- buttons
  const pads = el('div', 'pads');
  const pad = (name, pic, label) => {
    const n = el('button', 'pad pad-' + name), sweep = el('i', 'pad-ring'), art = drawn(icon(pic), 'ic pad-ic'), t = el('span', 'pad-t', label), key = el('kbd', 'key');
    n.setAttribute('aria-label', label);
    n.append(sweep, art, t, key);
    pads.append(n);
    input.attach(n, name);
    return { n, sweep, art, t, key, v: 1 };
  };
  const boost = pad('boost', 'dash', T.boost), item = pad('item', 'star', ''), honk = pad('honk', 'horn', T.honk);
  const pips = el('span', 'pad-pips', el('i'), el('i'));
  boost.n.append(pips);
  item.n.hidden = true;
  host.append(pads);
  const keys = () => {
    for (const [p, a] of [[boost, 'boost'], [item, 'item'], [honk, 'honk']]) text(p.key, input.hint(a));
  };
  input.on('device', keys);
  keys();

  let shareAt = 0, shownCoins = 0, place = 0, step = 0, purseSpot = null, frozen = null, lastSecond = -1;

  function drawShare(f, m) {
    if (f.mode === 'feud') {
      flag(share, 'data-duel', true);
      const p = [0, 1].map((i) => f.share[teamOf(i).lawn + 1]), info = f.shared.mode;
      const min = 13, free = 100 - 2 * min;
      segs.forEach((s, i) => {
        s.n.hidden = i > 1;
        if (i > 1) return;
        const c = teamOf(i), width = min + p[i] * free;
        style(s.n, 'left', (i ? 100 - width : 0).toFixed(1) + '%');
        style(s.n, 'width', width.toFixed(1) + '%');
        style(s.n, '--c', c.tip);
        style(s.n, '--on', inkOn(c.tip));
        picture(s.sign, c.emblem, emblem(c.emblem));
        text(s.b, f.hush ? T.secret : percent(p[i]) + '%');
        flag(s.n, 'data-me', m?.info.team === i);
        flag(s.n, 'data-pattern', c.pattern);
        wins[i].hidden = false;
        [...wins[i].children].forEach((n, k) => flag(n, 'data-on', (info?.wins?.[i] ?? 0) > k));
      });
      crown.hidden = true;
      return;
    }
    flag(share, 'data-duel', false);
    wins.forEach((n) => (n.hidden = true));
    if (f.hush && !frozen) frozen = f.order.map((slot) => ({ slot, share: f.share[f.mowers[slot].value] }));
    if (!f.hush) frozen = null;
    const list = frozen ?? f.order.map((slot) => ({ slot, share: f.share[f.mowers[slot].value] }));
    const layout = barLayout(list, Math.max(0, 1 - list.reduce((sum, q) => sum + q.share, 0))), wide = bar.clientWidth || 300;
    for (const s of segs) s.used = false;
    for (const q of layout) {
      if (q.slot < 0) continue;
      const s = segs[q.slot], o = f.mowers[q.slot];
      if (!o) continue;
      s.used = true;
      const c = LAWN[o.info.color], px = (q.width / 100) * wide;
      s.n.hidden = false;
      style(s.n, 'left', q.left.toFixed(1) + '%');
      style(s.n, 'width', q.width.toFixed(1) + '%');
      style(s.n, '--c', c.tip);
      style(s.n, '--on', inkOn(c.tip));
      picture(s.sign, c.emblem, emblem(c.emblem));
      text(s.b, px > 38 && !f.hush ? percent(f.share[o.value]) : '');
      flag(s.n, 'data-me', q.slot === f.me);
      flag(s.n, 'data-pattern', c.pattern);
    }
    for (const s of segs) if (!s.used) s.n.hidden = true;
    crown.hidden = f.hush || !list.length || list[0].share < 0.03;
  }

  function drawCards(f, m) {
    const key = m?.offerA && m.offerB && f.screen === 'play' ? m.offerA + ',' + m.offerB : '';
    if (key !== offer) {
      if (key) {
        [m.offerA - 1, m.offerB - 1].forEach((p, k) => {
          const c = PICKS[p], card = cards[k], level = m.info.level[p] ?? 0;
          style(card.n, '--c', c.color);
          picture(card.pic, c.icon, icon(c.icon));
          text(card.name, c.name);
          text(card.info, c.text);
          card.pips.replaceChildren(...Array.from({ length: c.max }, (_, i) => {
            const n = el('i');
            if (i < level) n.dataset.on = '';
            if (i === level) n.dataset.next = '';
            return n;
          }));
          flag(card.n, 'data-taken', false);
          flag(card.n, 'data-lost', false);
        });
        offerAt = f.time + (Math.min(PICK_TIME, m.offerT) - PICK_TIME);
        chosen = -1;
        deal.hidden = false;
        flag(deal, 'data-out', false);
        sound.ui('deal');
      } else if (!deal.hidden) {
        flag(deal, 'data-out', true);
        const was = deal;
        setTimeout(() => !offer && (was.hidden = true), 260);
      }
      offer = key;
    }
    if (!key) return;
    const left = clamp(1 - (f.time - offerAt) / PICK_TIME);
    style(ring, '--v', left.toFixed(2));
    text(ring.firstChild, Math.max(1, Math.ceil(left * PICK_TIME)));
    flag(ring, 'data-hurry', left < 0.35);
  }

  return {
    top, pads, cards: deal,
    /** Card k was pressed. The card answers at once, the host confirms with a `pick` event. */
    choose(k) {
      if (!offer || chosen >= 0) return;
      chosen = k;
      flag(cards[k].n, 'data-taken', true);
      flag(cards[1 - k].n, 'data-lost', true);
      sound.ui('pickCard');
      client.act('card', { n: k }).catch(() => {
        chosen = -1;
        cards.forEach((c) => (flag(c.n, 'data-taken', false), flag(c.n, 'data-lost', false)));
      });
    },
    get choosing() {
      return !!offer;
    },
    /** Coins fly from a place on the screen into the purse. */
    fly(n, x, y) {
      const to = (purseSpot ??= purse.firstChild.getBoundingClientRect()), base = host.getBoundingClientRect();
      if (!to.width) return void (purseSpot = null);
      for (let i = 0; i < Math.min(8, n); i++) {
        const c = drawn(icon('coin'), 'ic coin-fly'), ax = x + (Math.random() - 0.5) * 60, ay = y + (Math.random() - 0.5) * 40;
        host.append(c);
        const tx = to.left - base.left + to.width / 2, ty = to.top - base.top + to.height / 2;
        const at = (px, py, s) => `translate3d(${px}px,${py}px,0) translate(-50%,-50%) scale(${s})`;
        const a = play(c, [{ transform: at(x, y, 0.3) }, { transform: at(ax, ay, 1), offset: 0.3, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: at(tx, ty, 0.8) }], { duration: 520 + i * 45, delay: i * 38, fill: 'backwards', easing: 'ease-out' });
        const done = () => (c.remove(), i % 2 || play(purse, [{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], 160));
        a ? (a.onfinish = done) : done();
      }
    },
    nope(name) {
      const p = { boost, item }[name];
      if (p) play(p.n, [{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], 180);
    },
    kick() {
      play(boost.art, [{ transform: 'translateX(0) scale(1)' }, { transform: 'translateX(30%) scale(1.25)', offset: 0.35 }, { transform: 'none' }], 320);
    },
    relayout: () => ((purseSpot = null), (shareAt = 0)),
    /** Buttons work in the lobby too, the rest only in a round. */
    buttons(f, on) {
      flag(pads, 'data-off', !on);
      const m = f.mowers[f.me];
      if (!m) return;
      const type = MOWERS[m.info.look[1]], double = type.boost.charges === 2 || m.info.cards?.includes('twin');
      boost.v += (m.cool - boost.v) * Math.min(1, f.dt * (m.cool < boost.v ? 30 : 12));
      if (m.cool >= 1) boost.v = 1;
      const v = Math.round(boost.v * 50) / 50;
      style(boost.sweep, '--v', v);
      if (flag(boost.n, 'data-ready', m.charges > 0) && m.charges > 0 && f.screen === 'play') play(boost.n, [{ filter: 'brightness(1.5)' }, { filter: 'none' }], 260);
      flag(boost.n, 'data-dash', !!(m.flags & F.BOOST));
      pips.hidden = !double;
      if (double) [...pips.children].forEach((n, i) => flag(n, 'data-on', m.charges > i));
      const it = f.screen === 'play' ? ITEMS[m.item - 1] : null;
      if (it) {
        style(item.n, '--c', it.color);
        picture(item.art, it.icon, icon(it.icon));
        text(item.t, it.name);
      }
      if (item.n.hidden === !!it) {
        item.n.hidden = !it;
        if (it) play(item.n, [{ transform: 'scale(.2) rotate(-40deg)' }, { transform: 'scale(1.18) rotate(6deg)', offset: 0.6 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
      }
    },
    frame(f) {
      const m = f.mowers[f.me], versus = f.mode === 'rumble' || f.mode === 'feud';
      flag(host, 'data-mode', f.mode);
      // clock
      const over = f.left <= 0;
      text(time.firstChild, clock(f.left));
      flag(time, 'data-late', f.left <= 10 && !over);
      const second = Math.ceil(f.left);
      if (second !== lastSecond) {
        lastSecond = second;
        if (f.left <= 10 && f.left > 0) play(time, [{ transform: 'scale(1.16)' }, { transform: 'scale(1)' }], 300);
      }
      share.hidden = !versus;
      if (versus && f.time - shareAt > 0.2) {
        shareAt = f.time;
        drawShare(f, m);
      }
      flag(share, 'data-hush', !!f.hush);
      // me
      me.hidden = !m || !versus;
      if (m && versus) {
        const c = paintOf(f.mode, m.info), rank = f.mode === 'feud' ? (f.share[m.value] >= f.share[f.mode === 'feud' ? teamOf(1 - (m.info.team === 1 ? 1 : 0)).lawn + 1 : 0] ? 1 : 2) : f.order.indexOf(f.me) + 1;
        style(me, '--c', c.tip);
        style(me, '--on', inkOn(c.tip));
        picture(meSign, c.emblem, emblem(c.emblem));
        text(mePct, f.hush ? T.secret : percent(f.share[m.value]) + '%');
        text(mePlace, f.hush ? '' : f.mode === 'feud' ? '' : T.place(rank));
        flag(me, 'data-first', rank === 1 && !f.hush);
        if (rank !== place && !f.hush) {
          if (place && f.t > 8) play(me, [{ transform: rank < place ? 'scale(1.3)' : 'scale(.85)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.2,1.6,.4,1)' });
          place = rank;
        }
      }
      // money
      const money = f.mode === 'garden' ? f.shared.mode?.till ?? 0 : m?.coins ?? 0;
      purse.hidden = !m && f.mode !== 'garden';
      if (Math.abs(money - shownCoins) < 1) shownCoins = money;
      else shownCoins += (money - shownCoins) * Math.min(1, f.dt * 9);
      text(coins, Math.round(shownCoins));
      const to = versus && m ? nextPick(shownCoins) : null;
      flag(purse, 'data-plain', !to);
      if (to) style(next, 'transform', `scaleX(${to.part.toFixed(2)})`);
      // combo
      const c = m && versus ? m.combo : 0, wild = !!(m && m.flags & F.FRENZY), on = versus && (wild || c > 0.1);
      flag(combo, 'data-off', !on);
      if (on) {
        const now = wild ? 5 : COMBO.steps.filter((s) => c >= s).length;
        style(comboF, 'transform', `scaleX(${c.toFixed(2)})`);
        flag(combo, 'data-step', now);
        text(comboT, wild ? T.frenzy : now ? T.combo[now - 1] : '');
        if (now > step && now) play(comboT, [{ transform: 'scale(1.7) rotate(-6deg)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.2,1.6,.4,1)' });
        step = now;
      } else step = 0;
      drawCards(f, m);
    },
    reset() {
      shownCoins = place = step = 0;
      frozen = null;
      offer = '';
      deal.hidden = true;
    },
    row,
  };
}
