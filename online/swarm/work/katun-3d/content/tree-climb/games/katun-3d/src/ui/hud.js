// UI. The board at the top (year ring, houses), call-outs, feed, first-step hints, and the four medallions of the keyboard.
import { HOUSES } from '../data/rules.js';
import { SEASONS } from '../data/seasons.js';
import { shield, svg } from './icons.js';
import { appear, bump, css, el, flag, html, icon, leave, play, shake, text } from './dom.js';
import { DEMAND_ICON, standings, yearAt } from './logic.js';
import { ARIA, CALLS, DEMAND, fill, HINTS, HUD } from '../strings.js';

const RING = ['#8fb84f', '#e8b93c', '#cf6a2c', '#a9cfe6'], R = 41;
const arc = (from, to, r = R) => {
  const p = (k) => [(50 + Math.sin(k * 6.28319) * r).toFixed(2), (50 - Math.cos(k * 6.28319) * r).toFixed(2)];
  return 'M' + p(from).join(' ') + 'A' + r + ' ' + r + ' 0 ' + (to - from > 0.5 ? 1 : 0) + ' 1 ' + p(to).join(' ');
};

/** @param {{layer:HTMLElement, sound:any}} o */
export function createHud({ layer, sound }) {
  const root = el('k-hud', layer), top = el('k-top', root), bar = el('k-bar', top);

  // ---- year ring
  const clock = el('k-clock', bar);
  clock.setAttribute('role', 'timer');
  clock.setAttribute('aria-label', ARIA.clock);
  clock.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#3a2310"/><circle cx="50" cy="50" r="47" fill="#d9ac58"/><circle cx="50" cy="50" r="45.500" fill="#4a2f15"/>'
    + RING.map((c, i) => '<path class="k-arc" fill="none" stroke="' + c + '" stroke-width="9" d="' + arc(i / 4 + 0.012, (i + 1) / 4 - 0.012) + '"/>').join('')
    + '<circle class="k-face" cx="50" cy="50" r="33"/><circle cx="50" cy="50" r="33" fill="none" stroke="#d9ac58" stroke-width="2"/>'
    + '<g class="k-hand"><path fill="#fff6dc" stroke="#3a2310" stroke-width="2" stroke-linejoin="round" d="M50 1.500 56 15H44z"/></g></svg><b></b>';
  const arcs = [...clock.querySelectorAll('.k-arc')], hand = clock.querySelector('.k-hand'), digits = clock.querySelector('b');

  // ---- houses
  const crests = HOUSES.map((house, i) => {
    const n = el('k-crest', bar);
    n.dataset.pattern = house.collar;
    css(n, '--c', house.color);
    html(el('k-crest-i', n, 'span'), shield(house));
    const crown = el('k-crest-c', n, 'span');
    icon(crown, 'crown');
    return { n, banked: el('k-crest-b', n, 'b'), stake: el('k-crest-s', n, 'small'), crown, shown: null, goal: 0, i };
  });
  const demand = el('k-demand', bar);
  demand.innerHTML = '<span class="k-demand-i"></span><span class="k-demand-t"><b></b> <small></small></span><span class="k-demand-b"><i></i></span><span class="k-demand-h"></span>';
  const [dIcon, dText, dBar, dHearths] = demand.children;
  const season = el('k-season', top);

  // ---- call-outs: one line, one at a time
  const calls = el('k-calls', top), queue = [];
  calls.setAttribute('role', 'status');
  let call = null, last = '', lastAt = -1e9;
  function nextCall(now) {
    const c = queue.shift();
    if (!c) return;
    const n = el('k-call', calls);
    if (c.tone) n.dataset.tone = c.tone;
    html(el('k-call-i', n, 'span'), svg(c.icon ?? 'bell'));
    text(el('k-call-t', n, 'span'), c.text);
    appear(n, 'translateY(-10px) scale(.7)');
    call = { n, until: now + (queue.length ? 1300 : 2500) };
    sound?.ui(c.tone === 'bad' ? 'callBad' : 'call');
  }

  // ---- feed
  const feed = el('k-feed', root);
  feed.setAttribute('aria-hidden', 'true');

  // ---- first steps
  const hint = el('k-hint', root);
  hint.setAttribute('role', 'status');
  let hinted = null;

  // ---- keyboard medallions
  const dock = el('k-dock', root);
  dock.setAttribute('aria-hidden', 'true');
  const keys = Object.fromEntries(['big', 'shout', 'shove', 'use'].map((verb) => {
    const n = el('k-key', dock);
    n.dataset.verb = verb;
    return [verb, { n, face: el('k-key-f', n, 'span'), i: null, cool: null, word: el('k-key-w', n, 'span'), cap: el('k-key-c', n, 'kbd') }];
  }));
  for (const k of Object.values(keys)) {
    k.i = el('k-key-i', k.face, 'span');
    k.cool = el('k-key-o', k.face, 'i');
  }

  return {
    root,
    /** Rectangle under the board, in px of the layer */
    get head() {
      return top.offsetTop + bar.offsetHeight + season.offsetHeight;
    },
    crest: (h) => crests[h]?.n,
    /** Every frame while playing */
    update(view, now) {
      const m = view.match;
      if (!m) return;
      // clock
      const left = Number.isFinite(view.left) ? Math.ceil(view.left) : null, hot = m.kind === 'season' && left !== null && left <= 10 && view.left > 0;
      if (digits.__t !== String(left ?? '')) {
        text(digits, String(left ?? ''));
        if (hot) {
          bump(digits, 1.45);
          if (left <= 5) sound?.ui('tick');
        }
      }
      flag(clock, 'data-hot', hot);
      css(hand, 'transform', 'rotate(' + Math.round(yearAt(m, view.t) * 3600) / 10 + 'deg)');
      arcs.forEach((a, i) => flag(a, 'data-on', i === m.season));
      const village = m.mode === 'village';
      flag(demand, 'hidden', !village || !view.shared.demand);
      text(season, SEASONS[m.season].name + ' · ' + (village ? fill(HUD.generation, { n: m.gen }) : fill(HUD.year, { n: m.year })));
      // houses
      const rows = view.shared.houses, order = rows ? standings(rows, m.houses) : [], lead = order.length > 1 && order[0].banked > order[1].banked ? order[0].house : -1;
      for (const c of crests) {
        const row = rows?.[c.i], here = !village && !!row && c.i < m.houses;
        flag(c.n, 'hidden', !here);
        if (!here) continue;
        flag(c.n, 'data-me', view.me?.info.house === c.i);
        flag(c.crown, 'hidden', lead !== c.i);
        if (c.shown === null || Math.abs(row.banked - c.shown) > 60) c.shown = row.banked;
        if (c.goal !== row.banked && c.shown !== row.banked) bump(c.banked, 1.35);
        c.goal = row.banked;
        // Numbers climb, they never jump.
        if (c.shown !== row.banked) c.shown += Math.sign(row.banked - c.shown) * Math.min(Math.abs(row.banked - c.shown), Math.max(0.12, Math.abs(row.banked - c.shown) * 0.06));
        text(c.banked, String(Math.round(c.shown)));
        text(c.stake, row.stake > 0 ? '+' + row.stake : '');
        flag(c.n, 'aria-label', fill(HUD.score, { h: HOUSES[c.i].name, n: row.banked, m: row.stake }));
      }
      const d = view.shared.demand;
      if (village && d) {
        icon(dIcon, DEMAND_ICON[d.id] ?? 'heart');
        text(dText.children[0], d.have + ' / ' + d.need);
        text(dText.children[1], DEMAND[d.id] ?? '');
        css(dBar.firstChild, 'transform', 'scaleX(' + Math.min(1, d.have / Math.max(1, d.need)).toFixed(3) + ')');
        flag(demand, 'data-done', d.have >= d.need);
        html(dHearths, (d.hearths ?? []).map((on) => '<i' + (on ? '' : ' data-out') + '>' + svg('fire') + '</i>').join(''));
      }
      // call-outs and feed
      if (call && now > call.until) {
        leave(call.n, 160);
        call = null;
      }
      if (!call && queue.length) nextCall(now);
      for (const n of [...feed.children]) if (now > n.__until) leave(n);
    },
    /** One line at the top. The same line twice within six seconds is said once. @param {string} id key of CALLS */
    call(id, now, values) {
      const c = CALLS[id];
      if (!c) return;
      const line = fill(c.text, values);
      if (line === last && now - lastAt < 6000) return;
      last = line;
      lastAt = now;
      queue.push({ ...c, text: line });
      if (queue.length > 3) queue.splice(0, queue.length - 3);
      if (call && call.until - now > 900) call.until = now + 900;
    },
    /** @param {{parts:any[],icon:string,mine:boolean,tone?:string}} line */
    feed(line, now) {
      const n = el('k-line');
      if (line.mine) n.dataset.me = '';
      if (line.tone) n.dataset.tone = line.tone;
      html(el('k-line-i', n, 'span'), svg(line.icon));
      const t = el('k-line-t', n, 'span');
      for (const p of line.parts) {
        if (typeof p === 'string') t.append(p);
        else {
          const who = el('k-who', t, 'bdi');
          text(who, p.name);
          if (p.house >= 0) css(who, '--c', HOUSES[p.house]?.color ?? '#6d4a22');
        }
      }
      n.__until = now + 4000 + (line.mine ? 1200 : 0);
      feed.prepend(n);
      appear(n, 'translateX(-26px)');
      const live = [...feed.children].filter((x) => !x.__gone);
      for (const old of live.slice(3)) leave(old, 120);
    },
    /** @param {string|null} id key of HINTS @param {boolean} touch */
    hint(id, touch) {
      const key = id ? id + touch : null;
      if (hinted === key) return;
      hinted = key;
      flag(hint, 'hidden', !id);
      if (!id) return;
      const words = HINTS[id][touch ? 'touch' : 'key'];
      hint.replaceChildren(...words.split(/(\[[^\]]+\])/).filter(Boolean).map((w) => (w[0] === '[' ? Object.assign(document.createElement('kbd'), { textContent: w.slice(1, -1) }) : Object.assign(document.createElement('span'), { textContent: w }))));
      flag(hint, 'data-at', id === 'walk' && touch ? 'stick' : null);
      appear(hint, 'translateY(12px) scale(.9)');
    },
    /** The medallion of a verb: { icon, word, cap, left, total, live, glow } */
    key(verb, o) {
      const k = keys[verb];
      icon(k.i, o.icon);
      text(k.word, o.word);
      text(k.cap, o.cap);
      flag(k.n, 'data-dim', o.live === false);
      flag(k.n, 'data-warn', o.warn);
      const v = o.total ? Math.ceil(Math.min(1, Math.max(0, o.left) / o.total) * 60) / 60 : 0;
      if (k.v > 0 && v === 0) bump(k.face, 1.2);
      k.v = v;
      css(k.cool, '--v', String(v));
      flag(k.n, 'data-cool', v > 0);
      flag(k.n, 'data-down', o.down);
    },
    nope: (verb) => shake(keys[verb].n),
    dock: (on) => flag(dock, 'hidden', !on),
    /** A star flies from a point of the picture into the crest of a house. x, y: px of the whole picture */
    star(h, x, y, n, sky) {
      const target = crests[h]?.n;
      if (!target || target.hidden) return;
      const a = sky.getBoundingClientRect(), b = target.getBoundingClientRect(), to = [b.left + b.width / 2 - a.left, b.top + b.height / 2 - a.top];
      for (let i = 0; i < Math.min(5, Math.max(1, Math.ceil(n / 2))); i++) {
        const s = el('k-fly', sky);
        html(s, svg('star'));
        const sx = x + (Math.random() - 0.5) * 46, sy = y - 20 + (Math.random() - 0.5) * 30;
        const fly = play(s, [
          { transform: 'translate(' + x + 'px,' + y + 'px) scale(.2)', opacity: 0 },
          { transform: 'translate(' + sx + 'px,' + (sy - 26) + 'px) scale(1.25)', opacity: 1, offset: 0.28, easing: 'cubic-bezier(.6,0,.9,.5)' },
          { transform: 'translate(' + to[0] + 'px,' + to[1] + 'px) scale(.7)', opacity: 1 },
        ], { duration: 720 + i * 70, easing: 'ease-out', fill: 'both' });
        if (!fly) s.remove();
        else fly.onfinish = () => {
          s.remove();
          if (!i) bump(target, 1.12);
        };
      }
    },
    /** Between matches: nothing old stays */
    clear() {
      queue.length = 0;
      call?.n.remove();
      call = null;
      last = '';
      feed.replaceChildren();
      for (const c of crests) c.shown = null;
    },
    show: (on) => flag(root, 'hidden', !on),
  };
}
