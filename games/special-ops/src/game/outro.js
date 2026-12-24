// outro.js: what is drawn over the picture when a round ends, between the last kill and the vote (styles: ui.css,
// classes .o-). It imports nothing of the game and keeps no clock of its own: main.js runs the sequence (the last
// moments slowed, the result, the round's best three standing in a line, then the vote on the menu's round-end
// screen) and calls these.
//
// Exported API
//   createOutro(root) -> outro         root: the element over the canvas (#stage); the layer is added to it
//     outro.bars(on)                   the black bars top and bottom slide in (true) or out
//     outro.result(kind, title, sub)   the result across the middle: kind 'won' | 'lost' | 'draw' | 'over'
//                                      ('YOU WON' in the signal colour, 'YOU LOST' in red); sub: a line under it
//     outro.hideResult()               it goes (a short fade)
//     outro.lineup(list, heading)      the best three: list [{ name, k, d, pts, mvp, me, team (0 | 1 | -1) }],
//                                      in screen order left to right; each card is placed by place()
//     outro.place(i, x, y)             card i's anchor in CSS pixels of the root (the soldier's feet on screen):
//                                      the card stands under it
//     outro.hideLineup()
//     outro.clear()                    everything gone at once
//     outro.el                         the layer

import { rankBadge, setBadge } from './rankart.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = String(text);
  return n;
}

export function createOutro(root) {
  const layer = el('div', 'o-root');
  layer.setAttribute('aria-live', 'polite');
  const barTop = el('div', 'o-bar top');
  const barBot = el('div', 'o-bar bot');
  const res = el('div', 'o-res');
  const resRule = el('i', 'rule');
  const resTitle = el('h1', 't');
  const resSub = el('p', 's');
  res.append(resRule, resTitle, resSub);
  const line = el('div', 'o-line');
  const lineHead = el('div', 'o-line-h');
  line.append(lineHead);
  const cards = [];
  for (let i = 0; i < 3; i++) {
    const c = el('div', 'o-card');
    const badge = el('b', 'bd');
    const rank = el('span', 'rk');
    const name = el('span', 'nm');
    const rkb = rankBadge(0);
    name.dataset.name = '1';             // people's own names: masked like every other name in a recording
    const stats = el('span', 'st');
    c.append(badge, rank, rkb, name, stats);
    line.append(c);
    cards.push({ el: c, badge, rank, rkb, name, stats });
  }
  layer.append(barTop, barBot, res, line);
  root.append(layer);
  let resTimer = 0;

  function bars(on) {
    layer.classList.toggle('bars', !!on);
  }

  function result(kind, title, sub) {
    clearTimeout(resTimer);
    res.className = 'o-res ' + (kind === 'won' || kind === 'lost' || kind === 'draw' ? kind : 'over');
    resTitle.textContent = String(title || '');
    resTitle.dataset.t = String(title || '');
    resSub.textContent = String(sub || '');
    // restart the entrance
    void res.offsetWidth;
    res.classList.add('on');
  }

  function hideResult() {
    if (!res.classList.contains('on')) return;
    res.classList.add('out');
    clearTimeout(resTimer);
    resTimer = setTimeout(() => res.classList.remove('on', 'out'), 450);
  }

  const RANKS = ['1st', '2nd', '3rd'];
  function lineup(list, heading) {
    lineHead.textContent = String(heading || 'Best of the round');
    const n = Array.isArray(list) ? Math.min(3, list.length) : 0;
    for (let i = 0; i < 3; i++) {
      const c = cards[i];
      const p = i < n ? list[i] : null;
      c.el.hidden = !p;
      if (!p) continue;
      c.el.className = 'o-card' + (p.mvp ? ' mvp' : '') + (p.me ? ' me' : '') + (p.team === 0 ? ' ta' : p.team === 1 ? ' tb' : '');
      c.badge.textContent = p.mvp ? 'MVP' : '';
      c.badge.hidden = !p.mvp;
      c.rank.textContent = RANKS[p.place | 0] || '';
      c.rkb.hidden = !(p.rank > 0);
      if (p.rank > 0) setBadge(c.rkb, p.rank);
      c.name.textContent = String(p.name || 'Player');
      c.stats.textContent = (p.k | 0) + ' kills  ' + (p.d | 0) + ' deaths  ' + (p.pts | 0) + ' pts';
      c.el.style.animationDelay = (0.25 + (p.place | 0) * 0.22).toFixed(2) + 's';
    }
    void line.offsetWidth;
    line.classList.add('on');
  }

  function place(i, x, y) {
    const c = cards[i];
    if (!c) return;
    c.el.style.left = Math.round(x) + 'px';
    c.el.style.top = Math.round(y) + 'px';
  }

  function hideLineup() {
    line.classList.remove('on');
  }

  function clear() {
    clearTimeout(resTimer);
    layer.classList.remove('bars');
    res.classList.remove('on', 'out');
    line.classList.remove('on');
  }

  return { el: layer, bars, result, hideResult, lineup, place, hideLineup, clear };
}
