// The card before a shift: which day, which store, one line of news, what we need, three pictures. The last three seconds count down.
import { TEXT, fill } from '../data/strings.js';
import { MAPS } from '../data/maps.js';
import { DAYS } from '../data/shift.js';
import { attr, bump, el, html, play, rows, set, show, slam } from './dom.js';
import { icon } from './icons.js';
import { floorplan } from './floorplan.js';
import { money } from './logic.js';

export function createCard(ctx) {
  const { model, screens } = ctx;
  const box = el('div', 'sc-card', screens), paper = el('div', 'sc-poster', box);
  const leaf = el('div', 'sc-leaf', paper), leafTop = el('small', '', leaf), leafDay = el('b', '', leaf), leafN = el('span', '', leaf);
  const head = el('div', 'sc-cardhead', paper), title = el('h2', '', head), store = el('p', '', head);
  const plan = el('img', 'sc-cardplan', paper);
  attr(plan, 'alt', '');
  const news = el('p', 'sc-news', paper);
  el('b', '', news, TEXT.newsTag);
  const newsText = el('span', '', news);
  const goal = el('div', 'sc-goal', paper), goalText = el('p', '', goal), prices = el('div', 'sc-prices', goal);
  const pics = el('ol', 'sc-pics', paper);
  [['box', 'shelf'], ['cash', 'till'], ['mop', 'boss']].forEach(([a], i) => {
    const li = el('li', '', pics);
    html(el('span', 'sc-i', li), icon(a));
    const t = el('span', '', li);
    el('b', '', t, TEXT.pictures[i][0]), el('small', '', t, TEXT.pictures[i][1]);
  });
  const count = el('div', 'sc-cardcount', box);
  show(box, false), show(count, false);
  let shown = -1, last = 0;

  function fillIn() {
    const r = model.round, map = MAPS[r.map] ?? MAPS['corner-shop'], day = DAYS[r.day] ?? DAYS[0], team = r.mode === 'team';
    set(leafTop, team ? TEXT.shift : r.mode === 'rival' ? TEXT.wins : TEXT.shift);
    set(leafDay, team ? day.name : r.mode === 'rival' ? r.wins?.join(' : ') : '$');
    set(leafN, team && model.lobby?.opts?.length !== 'day' ? fill(TEXT.dayOf, { n: r.day + 1, total: 6 }) : r.mode === 'rival' ? fill(TEXT.bestOf, { n: 3 }) : '');
    set(title, team ? day.title : map.name);
    set(store, team ? map.name : r.mode === 'rival' ? "Henrietta's : Foxley's" : 'Clerk of the Month');
    plan.src = floorplan(r.map, 320, 210);
    set(newsText, map.twist && TEXT.twists[map.twist] ? TEXT.twists[map.twist] : map.news);
    set(goalText, team ? TEXT.prices : r.mode === 'rival' ? TEXT.goalRival : TEXT.goalMonth);
    rows(prices, team ? (r.stars ?? []).map((v, i) => ({ v, i })) : [], (p) => p.i, () => {
      const n = el('span', 'sc-price');
      n.stars = el('span', 'sc-i', n), n.val = el('b', '', n);
      return n;
    }, (n, p) => (html(n.stars, Array.from({ length: p.i + 1 }, () => icon('star')).join('')), set(n.val, '$' + money(p.v))));
    [leaf, head, plan, news, goal, pics].forEach((n, i) => play(n, [{ transform: `translateY(${i % 2 ? 26 : -26}px) scale(.8)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 320, 'cubic-bezier(.2,1.5,.4,1)', { delay: 90 * i, fill: 'backwards' }));
  }
  return {
    el: box,
    update(dt, screen) {
      show(box, screen === 'card');
      if (screen !== 'card') return void ((shown = -1), (last = 0));
      const r = model.round;
      if (shown !== r.n) (shown = r.n), fillIn(), ctx.sound('paper');
      const left = ((r.opensAt || r.until) - model.clock) / 1000, n = left > 0 && left <= 3.05 ? Math.ceil(left) : 0;
      if (n === last) return;
      last = n;
      show(count, n > 0);
      attr(box, 'data-count', n || null);
      if (n) set(count, n), slam(count, n % 2 ? 7 : -8), bump(paper, 1.03, 260), ctx.sound('count');
    },
  };
}
