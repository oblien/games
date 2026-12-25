// After the shift, in three beats: the receipt with its stars, THE TRUTH, one sticker for every clerk. Side by side on wide screens, page by page on phones.
import { TEXT, fill } from '../data/strings.js';
import { MAPS } from '../data/maps.js';
import { TEAMS } from '../data/people.js';
import { attr, button, bump, css, el, html, isCalm, on, play, rows, set, show, slam } from './dom.js';
import { head, icon } from './icons.js';
import { awardOf, isShut, money, shortText, truthRows } from './logic.js';

const BEATS = [0, 4.6, 9.2]; // seconds until each part starts by itself

export function createResults(ctx) {
  const { model, net, act } = ctx;
  const box = el('div', 'sc-results', ctx.screens), stagebox = el('div', 'sc-beats', box);
  show(box, false);
  // beat 1
  const one = el('section', 'sc-beat sc-bill', stagebox), roll = el('div', 'sc-roll sc-receipt', one), sheet = el('div', 'sc-sheet', roll);
  const brand = el('b', 'sc-brand', sheet, TEXT.receipt), sub = el('small', 'sc-sub', sheet), title = el('h2', '', sheet), lines = el('dl', '', sheet), total = el('p', 'sc-total', sheet);
  el('span', '', total, TEXT.total);
  const totalN = el('b', '', total), stars = el('div', 'sc-stars', sheet), short = el('p', 'sc-short', sheet), bestLine = el('p', 'sc-bestline', sheet);
  el('small', 'sc-thanks', sheet, TEXT.thanks);
  const closedStamp = el('div', 'sc-bigstamp', one, TEXT.closedTitle);
  // beat 2
  const two = el('section', 'sc-beat sc-truth', stagebox);
  el('h2', 'sc-h', two, TEXT.truth);
  const truthList = el('div', 'sc-cases', two);
  // beat 3
  const three = el('section', 'sc-beat sc-awards', stagebox), threeHead = el('h2', 'sc-h', three, TEXT.awards), podium = el('div', 'sc-podium', three), stickers = el('div', 'sc-stickers', three);
  const dots = el('div', 'sc-dots', box);
  [0, 1, 2].forEach((i) => button('', dots, { label: String(i + 1), click: () => go(i, true) }));
  // buttons
  const foot = el('footer', 'sc-resultbar', box), wait = el('p', 'sc-waitline', foot), btns = el('div', 'sc-btns', foot);
  const againB = button('sc-btn sky', btns, { icon: icon('rights'), text: TEXT.again, sound: 'stamp', click: () => press('again') });
  const nextB = button('sc-btn sun big', btns, { icon: icon('door'), text: TEXT.next, sound: 'stamp', click: () => press('next') });
  const changeB = button('sc-btn white', btns, { icon: icon('map'), text: TEXT.change, sound: 'back', click: () => act('next', { go: 'stop' }) });
  for (const b of [againB, nextB]) b.heads = el('span', 'sc-heads', b);

  let shown = null, t = 0, beat = -1, plan = [], r = null, mine = '', page = 0, handled = false;
  const final = () => model.lobby?.phase === 'results';
  function press(what) {
    mine = what;
    if (final() && !canRepeat()) act('rematch', { vote: true });
    else act('next', { go: what });
    draw();
  }
  /** One day only: the last page offers the next day and the same day again. */
  const canRepeat = () => !r?.final || (model.round.mode === 'team' && !r.week);
  const at = (time, fn) => plan.push([time, fn]);

  function begin(result) {
    r = result, t = 0, beat = -1, plan = [], mine = '', handled = false;
    const mode = model.round.mode, shut = isShut(r), team = mode === 'team' && !r.week, name = (id) => model.people.get(id)?.name ?? r.rows?.find((q) => q.id === id)?.name ?? model.name(id);
    attr(box, 'data-tone', shut ? 'shut' : r.final ? 'final' : r.stars >= 3 ? 'great' : null);
    attr(box, 'data-mode', mode);
    set(brand, mode === 'rival' && r.winner >= 0 ? TEAMS[r.winner].name.toUpperCase() : TEXT.receipt);
    set(sub, r.sub || MAPS[r.map]?.name || '');
    set(title, r.title ?? '');
    // The clerk's own commission is the last line of the receipt.
    const list = (r.lines ?? []).slice(0, 7);
    rows(lines, list.map((l, i) => ({ l, i })), (q) => shownKey(r) + q.i, () => {
      const n = el('div', '');
      n.k = el('dt', '', n), n.v = el('dd', '', n);
      return n;
    }, (n, q) => (set(n.k, q.l[0]), set(n.v, q.l[1]), css(n, 'visibility', 'hidden')));
    let time = 0.45;
    [...lines.children].forEach((n) => at((time += 0.24), () => (css(n, 'visibility', 'visible'), play(n, [{ transform: 'translateY(-10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 160, 'ease-out'), ctx.sound('print'))));
    show(total, mode !== 'rival' && !r.week);
    css(total, 'visibility', 'hidden');
    const sum = mode === 'month' ? r.rows?.[0]?.value ?? 0 : r.cash;
    at((time += 0.35), () => (css(total, 'visibility', 'visible'), countUp(totalN, sum, 700), ctx.sound('register')));
    // stars
    show(stars, team || !!r.week), show(short, team || !!r.week), show(bestLine, false);
    set(short, ''), show(closedStamp, false);
    const want = r.week ? r.stars : r.stars;
    rows(stars, [0, 1, 2], (i) => i, () => html(el('span', 'sc-slot'), icon('star') + '<i></i>'), (n, i) => (on(n, 'got', false), html(n.lastChild, i < want ? icon('star') : '')));
    time += 0.5;
    for (let i = 0; i < want && !shut; i++) at((time += 0.42), () => (on(stars.children[i], 'got', true), slam(stars.children[i].lastChild, [-12, 4, 14][i]), bump(sheet, 1.02, 200), ctx.sound('star' + i)));
    if (shut) at((time += 0.3), () => (show(closedStamp, true), slam(closedStamp, -11), ctx.sound('closedStamp')));
    at((time += 0.45), () => {
      set(short, r.week ? fill(TEXT.starsOf, { n: r.week.reduce((a, b) => a + (b || 0), 0), total: r.week.filter((v) => v != null).length * 3 }) : shut ? TEXT.closedText : shortText(r));
      if (short.textContent) play(short, [{ scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1 }], 280);
      if (!team || shut) return;
      const old = ctx.profile.data.best[r.map], fresh = ctx.profile.best({ ...r, final: false }) === 'new';
      if (!fresh && !old) return;
      set(bestLine, fresh ? TEXT.newBest : fill(TEXT.oldBest, { n: '$' + money(old.cash) }).replace('$$', '$'));
      on(bestLine, 'new', fresh), show(bestLine, true);
      if (fresh) slam(bestLine, -4), ctx.stage.confetti?.({ count: 60 });
    });
    // the truth
    const cases = truthRows(r.truth, name, ctx.compact() ? 3 : 4);
    rows(truthList, cases.length ? cases : [{ empty: true }], (c, i) => shownKey(r) + (c.empty ? 'e' : i), (c) => {
      if (c.empty) return el('p', 'sc-notruth', null, TEXT.truthClean);
      const n = el('article', 'sc-case ' + (c.fair ? 'fair' : 'unjust'));
      el('h3', '', n, c.what);
      const side = (id, label, mood, cls) => {
        const s = el('div', 'sc-suspect ' + cls, n);
        html(el('span', 'sc-head', s), id < 0 ? icon('help') : ctx.portrait(id, 128, mood) ?? head({ ...ctx.who(id), mood }));
        el('small', '', s, label);
        const b = el('bdi', '', s, id < 0 ? TEXT.nobody : name(id));
        if (id >= 0) css(s, '--c', model.color(id)), css(b, '--c', model.color(id));
        return s;
      };
      side(c.blamed, TEXT.wasBlamed, c.fair ? 'proud' : 'sad', 'blamed');
      if (!c.fair) html(el('span', 'sc-vs', n), icon('rights')), side(c.by, TEXT.wasIt, 'proud', 'did');
      n.stamp = el('b', 'sc-verdict', n, c.fair ? TEXT.guilty : TEXT.innocent);
      return n;
    });
    const caseList = [...truthList.children];
    const tw = BEATS[1] + 0.2;
    caseList.forEach((n, i) => {
      css(n, 'visibility', 'hidden');
      at(tw + i * 0.85, () => (css(n, 'visibility', 'visible'), play(n, [{ transform: `translateX(${i % 2 ? 60 : -60}px) rotate(${i % 2 ? 5 : -5}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 260), ctx.sound('flip')));
      if (n.stamp) css(n.stamp, 'visibility', 'hidden'), at(tw + i * 0.85 + 0.5, () => (css(n.stamp, 'visibility', 'visible'), slam(n.stamp, i % 2 ? 9 : -11), ctx.sound('verdict')));
    });
    // the stickers
    set(threeHead, r.final && !canRepeat() ? TEXT.podium : TEXT.awards);
    const winners = r.final && mode !== 'team' ? podiumOf() : [];
    show(podium, winners.length > 0);
    rows(podium, winners, (w) => shownKey(r) + w.id, (w) => {
      const n = el('div', 'sc-step' + w.place);
      html(el('span', 'sc-head', n), ctx.portrait(w.id, 160, 'proud') ?? head({ ...ctx.who(w.id), mood: 'proud' }));
      const b = el('div', 'sc-block', n);
      el('i', '', b, w.place), el('bdi', '', b, w.name), w.value !== '' && el('b', '', b, w.value);
      css(n, '--c', w.color);
      return n;
    });
    const awards = r.awards ?? [];
    attr(stickers, 'data-n', awards.length);
    rows(stickers, awards, (a) => shownKey(r) + a.clerk, (a) => {
      const w = awardOf(a.id), n = el('div', 'sc-sticker');
      html(el('span', 'sc-i', n), icon(w.icon));
      const words = el('div', '', n);
      el('b', '', words, w.name), el('small', '', words, fill(w.text, { n: a.n }));
      const who = el('span', 'sc-owner', n);
      html(el('span', 'sc-head', who), head(ctx.who(a.clerk)));
      el('bdi', '', who, name(a.clerk));
      css(n, '--c', model.people.get(a.clerk)?.color ?? r.rows?.find((q) => q.id === a.clerk)?.color ?? '#ffc83d');
      on(n, 'me', a.clerk === model.meId);
      return n;
    });
    [...podium.children, ...stickers.children].forEach((n, i) => {
      css(n, 'visibility', 'hidden');
      at(BEATS[2] + 0.2 + i * 0.32, () => (css(n, 'visibility', 'visible'), slam(n, 0), ctx.sound('sticker')));
    });
    if (r.final && !canRepeat()) at(BEATS[2] + 0.3, () => (ctx.stage.confetti?.({ count: 110 }), ctx.sound('fanfare')));
    plan.sort((a, b) => a[0] - b[0]);
    [one, two, three].forEach((n) => on(n, 'on', false));
    go(0);
  }
  const shownKey = (q) => (q.final ? 'f' : 'd') + q.day + '-' + model.round.n + '-';
  function podiumOf() {
    if (model.round.mode === 'rival') return [];
    return (r.rows ?? []).slice(0, 3).map((q, i) => ({ id: q.id, name: q.name, color: q.color, value: '$' + money(q.value), place: i + 1 }));
  }
  function countUp(n, to, ms) {
    if (isCalm()) return void set(n, '$' + money(to));
    const from = performance.now();
    const tickUp = () => {
      const k = Math.min(1, (performance.now() - from) / ms);
      set(n, '$' + money(to * (1 - (1 - k) ** 3)));
      if (k < 1 && shown) requestAnimationFrame(tickUp);
    };
    tickUp();
  }
  /** Show a beat. by: the player asked for it, so everything before it is finished at once. */
  function go(i, by = false) {
    if (by) handled = true;
    page = i;
    if (i > beat) {
      beat = i;
      if (by && t < BEATS[i]) {
        for (const p of plan) if (p[0] < BEATS[i] && !p.done) (p.done = true), p[1]();
        t = BEATS[i];
      }
    }
    [one, two, three].forEach((n, k) => (on(n, 'on', k <= beat), on(n, 'page', k === page)));
    [...dots.children].forEach((d, k) => on(d, 'on', k === page));
  }
  stagebox.addEventListener('click', () => {
    const last = Math.max(...plan.filter((p) => p[0] < (BEATS[page + 1] ?? 99)).map((p) => p[0]), 0);
    if (page === beat && t < last) {
      // First tap finishes the part that is still being printed.
      for (const p of plan) if (p[0] <= last && !p.done) (p.done = true), p[1]();
      t = last;
    } else if (page < 2) go(page + 1, true);
  });

  function draw() {
    const votes = final() ? model.lobby?.votes ?? {} : model.round.pressed ?? {}, people = net.players.filter((p) => !p.isBot && p.connected !== false), seat = net.me?.id;
    const chose = (what) => people.filter((p) => (votes[p.id] === true ? what === 'next' : votes[p.id] === what) || (p.id === seat && mine === what && !votes[p.id]));
    const shut = isShut(r), repeat = canRepeat(), solo = net.phase === 'solo';
    show(againB, repeat);
    set(againB.text, shut ? TEXT.retry : TEXT.again);
    html(againB.icon, icon('timecard'));
    set(nextB.text, !repeat ? (solo ? TEXT.rematchSolo : TEXT.rematch) : shut ? TEXT.moveOn : r.next || !r.final ? TEXT.next : TEXT.again);
    on(againB, 'big', shut), on(nextB, 'big', !shut);
    show(changeB, !!net.isHost || solo);
    set(changeB.text, r.final ? TEXT.change : TEXT.finish);
    for (const [b, what] of [[againB, 'again'], [nextB, 'next']]) {
      const by = chose(what);
      rows(b.heads, by.slice(0, 5), (p) => p.id, () => el('span', 'sc-head'), (n, p) => html(n, head(ctx.who(p.index))));
      on(b, 'on', by.some((p) => p.id === seat));
    }
    const until = final() ? model.lobby.endsAt : model.round.until, left = Math.max(0, Math.ceil((until - (final() ? net.time?.() ?? model.clock : model.clock)) / 1000));
    const missing = people.filter((p) => !votes[p.id] && !(p.id === seat && mine));
    set(wait, mine && missing.length && missing.length < people.length ? fill(TEXT.waitFor, { names: missing.slice(0, 2).map((p) => p.name).join(', ') + (missing.length > 2 ? ' ' + fill(TEXT.others, { n: missing.length - 2 }) : '') }) + '  ' + left : left < 60 ? fill(TEXT.nextIn, { n: left }) : '');
  }

  let every = 0;
  return {
    el: box,
    update(dt, screen) {
      const result = screen === 'results' ? (final() ? model.lobby.results : null) ?? model.round.result : null, key = result && shownKey(result);
      show(box, !!result);
      if (!result) return void ((shown = null), (plan = []));
      if (key !== shown) (shown = key), begin(result);
      t += dt;
      for (const p of plan) if (p[0] <= t && !p.done) (p.done = true), p[1]();
      for (let i = beat + 1; i < 3; i++) if (t >= BEATS[i]) handled ? (beat = i, on([one, two, three][i], 'on', true)) : go(i);
      if ((every -= dt) <= 0) (every = 0.2), draw();
    },
  };
}
