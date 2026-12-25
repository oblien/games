// Between two days: three cards for three mats. Heads show who stands where. Shoving is allowed, so the picture changes until the last second.
import { TEXT, fill } from '../data/strings.js';
import { TEAMS } from '../data/people.js';
import { DAYS } from '../data/shift.js';
import { UPGRADE } from '../data/upgrades.js';
import { attr, bump, css, el, html, on, rows, set, show, slam } from './dom.js';
import { head, icon } from './icons.js';
import { leading, standing } from './logic.js';

const REACH = 1.05; // the same circle the rules use, life/flow.js

export function createVote(ctx) {
  const { model, scene3, root, off } = ctx;
  const box = el('div', 'sc-vote', root), top = el('div', 'sc-votetop', box);
  el('h2', 'sc-h', top, TEXT.vote);
  const time = el('p', 'sc-votetime', top), week = el('div', 'sc-week', top);
  const cards = el('div', 'sc-votecards', box), pins = el('div', 'sc-pins', box), have = el('div', 'sc-have', box);
  let every = 0, lead = -1, last = -1, picked = null;
  off(model.on('picked', (d) => (picked = d.id, ctx.later(() => (picked = null), 2500), ctx.toast(UPGRADE[d.id]?.name ?? '', UPGRADE[d.id]?.icon))));

  function draw() {
    const r = model.round, clerks = [...model.clerks.values()].filter((c) => model.people.has(c.id)), on1 = standing(r.mats, clerks, REACH), first = leading(on1);
    const card = (parent, small) => rows(parent, r.mats, (m) => m.id, (m) => {
      const u = UPGRADE[m.id] ?? { name: m.id, icon: 'star', good: '', bad: '' }, n = el('div', small ? 'sc-pin' : 'sc-votecard');
      html(el('span', 'sc-i', n), icon(u.icon));
      if (!small) {
        const words = el('div', 'sc-votewords', n);
        el('b', '', words, u.name), el('p', 'sc-plus', words, u.good), el('p', 'sc-minus', words, u.bad);
      }
      n.heads = el('div', 'sc-heads', n);
      return n;
    }, (n, m, i) => {
      on(n, 'lead', i === first), on(n, 'won', picked === m.id);
      if (small) attr(n, 'data-n', on1[i].length);
      rows(n.heads, on1[i], (id) => id, (id) => html(el('span', 'sc-head'), head(ctx.who(id))), (h, id) => css(h, '--c', model.color(id)));
    });
    card(cards, false), card(pins, true);
    if (first !== lead) {
      if (first >= 0 && cards.children[first]) bump(cards.children[first], 1.06, 260), ctx.sound('pick');
      lead = first;
    }
    show(week, r.mode === 'team');
    if (r.mode === 'team') rows(week, DAYS, (d) => d.id, (d) => {
      const n = el('span', 'sc-day');
      el('b', '', n, d.name), (n.st = el('span', 'sc-i', n));
      return n;
    }, (n, d, i) => {
      const s = r.week?.[i];
      on(n, 'past', s != null), on(n, 'now', i === r.day + 1);
      html(n.st, s != null ? Array.from({ length: 3 }, (_, k) => `<i class="${k < s ? 'got' : ''}">${icon('star')}</i>`).join('') : '');
    });
    const team = model.people.get(model.meId)?.team ?? 0, mine = r.upgrades?.[r.mode === 'rival' ? team : 0] ?? [];
    show(have, mine.length > 0);
    if (mine.length) rows(have, mine, (id) => id, (id) => {
      const n = html(el('span', 'sc-i'), icon(UPGRADE[id]?.icon));
      n.title = UPGRADE[id]?.name ?? id;
      return n;
    });
    css(have, '--c', TEAMS[team].color);
  }
  return {
    el: box,
    update(dt, screen) {
      const on2 = screen === 'vote' && model.round.mats?.length > 0;
      show(box, on2);
      if (!on2) return void ((lead = -1), (last = -1));
      if ((every -= dt) <= 0) (every = 0.1), draw();
      const left = Math.max(0, Math.ceil((model.round.until - model.clock) / 1000));
      if (left !== last) {
        last = left;
        set(time, fill(TEXT.voteTime, { n: left }));
        on(time, 'hurry', left <= 5);
        if (left <= 5 && left > 0) bump(time, 1.2, 240), ctx.sound('tick');
        if (left === 0 && lead >= 0) slam(cards.children[lead], 0);
      }
      model.round.mats.forEach((m, i) => {
        const n = pins.children[i], p = n && scene3.project(m.x, 1.3, m.z);
        if (p) n.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`;
      });
    },
  };
}
