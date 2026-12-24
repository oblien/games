// screens_ranked.js: what Ranked and Casual look like (ranked.js runs them). Four things:
//   'play'    Find a match: the two queues with their waits, the mode, and beside them the player's rank, or, while
//             a search runs, the search itself: the clock against the usual wait and the places filling one by one
//   'found'   the match that was found: the map, both sides with their badges, a count to the start
//   'after'   the end of a matchmade match: the result, what it did to the rating line by line, the bar moving,
//             the new rank when there is one, the scoreboard, and the way straight back into the queue
//   the pill  a small search readout over every other menu screen, so a search can run while they look around
// The others in these matches are the emulated players of operatives.js. Ranked needs an account: a guest sees it locked.
//
//   createRankedScreens({ menu, ranked, sound, mapName, maps, createBoard, root, viewer, onAgain, onMenu })
//     -> { paintMe(), setResult({ kind, title, sub, board }) }     setResult: main.js, before it shows 'after'
// Styles: ui.css, classes .q-.

import { rankBadge, setBadge } from './rankart.js';
import { payStrip } from './coins.js';
import { rankAt, rankOf, ALL_RANKS, TIERS, PLACEMENTS, RANKS, STEP } from './rank.js';
import { FOUND_S, RANKED_MAP } from './ranked.js';
import { createPreview } from './previews.js';

const svg = (d) => '<svg viewBox="0 0 24 24">' + d + '</svg>';
const ICON_PLAY = svg('<circle cx="12" cy="12" r="7.5"/><path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5"/><circle class="dot" cx="12" cy="12" r="1.6"/>');
const ICON_CASUAL = svg('<path d="M4 9.5h11v5a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 4 14.5ZM15 11h2.500a2.500 2.500 0 0 1 0 5H15M7 3.500v2.500M11 3.500v2.500"/>');
const MODES = [['bomb', 'Bomb'], ['tdm', 'Team deathmatch'], ['ffa', 'Free for all'], ['any', 'Any mode']];
const RULES = 'In Ranked everybody has 125% health, and friendly fire is on.';
const LENGTHS = [['short', 'Short', 'First to 4 rounds'], ['long', 'Long', 'First to 7 rounds']];
const QUEUES = [
  ['casual', 'Casual', 'No rating. Any mode, any map, any rank. Try a weapon, warm up, have fun.'],
  ['ranked', 'Ranked', 'Five against five with the bomb. Your rating is on the line, against operatives near your own rank.'],
];
const modeName = (m) => (MODES.find((x) => x[0] === m) || MODES[1])[1];
const whatOf = (mode, len) => modeName(mode) + (mode === 'bomb' ? (len === 'long' || len === 7 ? ', long' : ', short') : '');

function h(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}
const put = (n, t) => { if (n.textContent !== t) n.textContent = t; };
const clockOf = (s) => { const v = Math.max(0, Math.round(s)); return Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'); };
const signed = (n) => (n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '±0');
const ordinal = (n) => { const k = n % 100; return n + (k >= 11 && k <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); };
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// One operative or the player (marked by the colour of the row): a badge, a name, a rating.
function person(o, me) {
  const r = h('div', 'q-man' + (me ? ' me' : ''));
  const nm = h('span', 'nm', o.name);
  if (me) nm.dataset.name = '1';             // the person's own name: masked in a recorded view
  r.append(rankBadge(o.rank), nm, h('b', 'rp', o.rp === null ? '' : String(o.rp)));
  return r;
}

// A bar from 0 to 1; was: where it stood before, drawn behind it.
function bar() {
  const box = h('div', 'q-bar');
  const fill = h('i');
  const ghost = h('u');
  box.append(ghost, fill);
  const x = (v) => 'scaleX(' + Math.max(0, Math.min(1, v || 0)).toFixed(4) + ')';
  return { el: box, set(frac, was) { fill.style.transform = x(frac); ghost.style.transform = x(was); } };
}

export function createRankedScreens(d) {
  const { menu, ranked, sound, mapName, root, maps } = d;
  const btn = (cls, label, fn, snd) => {
    const b = h('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', () => { if (snd !== '') sound(snd || 'click'); fn(b); });
    return b;
  };
  const nameOfMe = () => { try { const v = d.viewer(); return (v && v.name) || 'Guest'; } catch { return 'Guest'; } };
  // the queue that counts: a guest's is Casual, whatever was chosen before
  const queueNow = () => (ranked.allowed ? ranked.profile.queue : 'casual');
  const LOCKED = 'Ranked needs an account. Sign in on mindblown.ai to play it; Casual is open to everybody.';
  const meRow = () => { const m = ranked.me(); return { name: nameOfMe(), rank: m.shown, rp: m.placing ? null : m.rp }; };

  // ---- Find a match ------------------------------------------------------------------------------------------------
  menu.registerScreen('play', {
    label: 'Find a match', icon: ICON_PLAY, top: true,
    hint: 'Casual or Ranked', isNew: true,
    render(body, api) {
      const grid = h('div', 'm-split m-scroll q-play');
      const left = h('div', 'm-pane');
      const right = h('div', 'm-pane');
      grid.append(left, right);
      body.append(grid);

      const cards = QUEUES.map(([id, name, text]) => {
        const b = btn('q-queue ' + id, null, () => {
          if (ranked.now) return;
          if (id === 'ranked' && !ranked.allowed) { sound('error'); menu.toast(LOCKED, 4200); return; }
          sound('click');
          ranked.choose({ queue: id });
          paint();
        }, '');
        const est = h('b');
        const mine = h('span', 'yr');
        const here = h('span', 'in');
        const wait = h('span', 'wt');
        wait.append(h('span', 'lb', 'Average wait'), est, mine);
        const top = h('span', 'tp');
        const emblem = id === 'ranked' ? rankBadge(0) : h('span', 'cz');
        if (id === 'casual') emblem.innerHTML = ICON_CASUAL;
        const words = h('span', 'wd');
        words.append(h('span', 'nm', name), h('span', 'ds', text));
        top.append(emblem, words);
        b.append(top, wait, here);
        return { id, b, est, mine, here, emblem };
      });
      const qs = h('div', 'q-queues');
      qs.append(...cards.map((c) => c.b));
      // A choice as its moving picture: a still that plays while it is chosen, under the pointer or focused.
      const tile = (id, name, film, isNew, fn) => {
        const b = btn('q-tile', null, () => { if (ranked.now) return; fn(); paint(); });
        const pv = createPreview(film);
        b.append(pv.el, h('span', 'nm', name));
        if (isNew) b.append(h('i', 'm-new', 'New'));
        const t = { id, b, pv, near: false, play() { pv.play(t.near || b.getAttribute('aria-pressed') === 'true'); } };
        for (const [ev, on] of [['pointerenter', true], ['pointerleave', false], ['focus', true], ['blur', false]]) b.addEventListener(ev, () => { t.near = on; t.play(); });
        return t;
      };
      const tiles = (cls, list) => { const g = h('div', 'q-tiles ' + cls); g.append(...list.map((t) => t.b)); return g; };
      const modes = MODES.map(([id, name]) => tile(id, name, id === 'any' ? 'any_mode' : 'mode_' + id, id === 'bomb', () => ranked.choose({ mode: id })));
      const seg = tiles('four', modes);
      const row = (label, what) => { const f = h('div', 'm-field q-mode'); f.append(h('div', 'm-field-l', label), what); return f; };
      const modeRow = row('Mode', seg);
      const lseg = h('div', 'm-seg q-len');
      const lens = LENGTHS.map(([id, name, text]) => {
        const b = btn('m-opt', null, () => { if (ranked.now) return; ranked.choose({ len: id }); paint(); });
        b.append(h('span', 'ol', name), h('small', '', text));
        lseg.append(b);
        return { id, b };
      });
      const lenRow = row('Length', lseg);
      // Ranked is played on one map; Casual on any of them
      const only = h('div', 'q-only');
      const pv = createPreview(RANKED_MAP);
      const onlyWords = h('div', 'wd');
      onlyWords.append(h('b', '', mapName(RANKED_MAP)), h('span', '', 'The one map of ranked play. Two sites, three ways in.'));
      const onlyPic = h('div', 'pic');
      onlyPic.append(pv.el);
      only.append(onlyPic, onlyWords);
      const onlyRow = row('Map', only);
      const mapBs = [['', 'Any map'], ...(maps || []).map((m) => [m, mapName(m)])]
        .map(([id, name]) => tile(id, name, id || 'any_map', !!id && id === d.mapNew, () => ranked.choose({ map: id })));
      const mapRow = row('Map', tiles('three', mapBs));
      const rules = h('p', 'm-note q-rules');
      const warn = h('p', 'q-warn', RULES);
      left.append(h('h2', 'm-h2', 'Queue'), qs, modeRow, lenRow, onlyRow, mapRow, warn, rules);

      // the player's rank
      const card = h('div', 'q-me');
      const big = rankBadge(0, 'big');
      const words = h('div', 'wd');
      const rName = h('b', 'rn');
      const rRp = h('span', 'rp');
      const b1 = bar();
      const rNext = h('span', 'nx');
      words.append(rName, rRp, b1.el, rNext);
      card.append(big, words);
      const figs = h('div', 'm-record q-figs');
      const fig = (label) => { const f = h('div', 'fig'); const v = h('b'); f.append(v, h('span', '', label)); figs.append(f); return v; };
      const fWins = fig('Won and lost');
      const fStreak = fig('Streak');
      const fPlace = fig('On the ladder');
      const steps = h('div', 'q-steps');
      const dots = TIERS.map((t) => {
        const s = h('div', 'st');
        s.append(rankBadge(ALL_RANKS.find((r) => r.tier === t).index), h('span', '', t.name));
        steps.append(s);
        return s;
      });
      const near = h('div', 'q-near');
      const last = h('div', 'q-last');
      const mePane = h('div', 'q-mepane');
      mePane.append(h('h2', 'm-h2', 'Your rank'), card, figs, steps, near, last);

      // the search
      const sPane = h('div', 'q-search');
      const radar = h('div', 'q-radar');
      const radarBadge = rankBadge(0);
      radar.append(h('i'), h('i'), h('i'), h('u'), radarBadge);
      const sClock = h('b', 'ck', '0:00');
      const sUsual = h('span', 'us');
      const sBar = bar();
      const sHead = h('div', 'hd');
      const sWords = h('div', 'wd');
      const sTitle = h('span', 'ti');
      sWords.append(sTitle, sClock, sUsual, sBar.el);
      sHead.append(radar, sWords);
      const sCount = h('div', 'q-count');
      const sSeats = h('div', 'q-seats');
      sPane.append(sHead, sCount, sSeats, h('p', 'm-note', 'Look around the menus while you wait. The search goes on, and the match opens by itself.'));
      right.append(mePane, sPane);

      const go = btn('m-play', 'Find match', () => {
        if (ranked.now) { sound('back'); ranked.cancel(); } else { sound('deploy'); const p = ranked.profile; ranked.search({ queue: queueNow(), mode: p.mode, len: p.len, map: p.map }); }
      }, '');
      go.dataset.first = '1';
      api.foot(go);
      let seatsFor = null;
      let seatEls = [];

      function paintSearch() {
        const s = ranked.now;
        if (!s) return;
        if (seatsFor !== s) {
          seatsFor = s;
          seatEls = [{ e: person(meRow(), true), on: true }, ...s.squad.map((f) => ({ e: person({ name: f.op.name, rank: f.rank, rp: f.rank ? f.rp : null }, false), on: true }))];
          while (seatEls.length < s.need) {
            const e = h('div', 'q-man open');
            e.append(rankBadge(0), h('span', 'nm', 'Searching'));
            seatEls.push({ e, on: false });
          }
          sSeats.replaceChildren(...seatEls.map((x) => x.e));
          setBadge(radarBadge, s.queue === 'ranked' ? ranked.me().shown : 0);
          radarBadge.hidden = s.queue !== 'ranked';
          put(sTitle, (s.queue === 'ranked' ? 'Ranked' : 'Casual') + ', ' + whatOf(s.mode, s.len).toLowerCase());
        }
        s.joined.forEach((j, i) => {
          const at = seatEls[i + 1 + s.squad.length];
          if (!at || at.on) return;
          const e = person({ name: j.op.name, rank: j.rank, rp: j.rp }, false);
          e.classList.add('in');
          at.e.replaceWith(e);
          seatEls[i + 1 + s.squad.length] = { e, on: true };
        });
        put(sClock, clockOf(Math.floor(s.t)));
        put(sUsual, s.t > s.est + 4 ? 'A little longer than usual, widening the search' : 'Usually about ' + clockOf(s.est));
        sBar.set(s.t / Math.max(1, s.est));
        put(sCount, (s.joined.length + 1 + s.squad.length) + ' of ' + s.need + ' ready');
      }
      function paint() {
        const p = ranked.profile;
        const m = ranked.me();
        const s = ranked.now;
        const queue = s ? s.queue : queueNow();
        const mode = s ? s.mode : p.mode;
        grid.classList.toggle('busy', !!s);
        mePane.hidden = !!s;
        sPane.hidden = !s;
        for (const q of cards) {
          q.b.setAttribute('aria-pressed', String(queue === q.id));
          q.b.setAttribute('aria-disabled', String(!!s));
          put(q.est, '~' + clockOf(ranked.estimate(q.id)));
          const a = ranked.average(q.id);
          put(q.mine, a === null ? '' : 'Yours lately ' + clockOf(a));
          const shut = q.id === 'ranked' && !ranked.allowed;
          q.b.classList.toggle('shut', shut);
          put(q.here, shut ? 'Sign in on mindblown.ai to play Ranked' : q.id === 'ranked' ? 'Matched by rating' : 'Every rating plays here');
        }
        setBadge(cards.find((q) => q.id === 'ranked').emblem, m.shown);
        for (const x of modes) {
          x.b.setAttribute('aria-pressed', String(mode === x.id));
          x.b.setAttribute('aria-disabled', String(!!s));
        }
        const rated = queue === 'ranked';
        const len = s ? s.len : p.len;
        const map = s ? s.map : p.map;
        modeRow.hidden = mapRow.hidden = rated;
        onlyRow.hidden = !rated;
        warn.hidden = !rated;
        lenRow.hidden = !rated && mode !== 'bomb';
        pv.play(rated);
        for (const x of lens) { x.b.setAttribute('aria-pressed', String(len === x.id)); x.b.setAttribute('aria-disabled', String(!!s)); }
        for (const x of mapBs) { x.b.setAttribute('aria-pressed', String(map === x.id)); x.b.setAttribute('aria-disabled', String(!!s)); }
        for (const x of [...modes, ...mapBs]) if (rated) x.pv.play(false); else x.play();
        const bomb = 'Five against five, one life a round. Plant the bomb at A or B, or stop it; the sides change at half time. '
          + (len === 'long' ? 'First to 7 rounds; 6 : 6 goes on to 8.' : 'First to 4 rounds; 3 : 3 goes on to 5.');
        put(rules, rated ? bomb + (len === 'long' ? ' Counts a quarter more than a short match.' : '')
          : mode === 'bomb' ? bomb
            : mode === 'tdm' ? 'Four against four, first side to 30.'
              : mode === 'ffa' ? 'Eight on their own, first to 15.'
                : 'Whatever comes up: team deathmatch, free for all or the bomb.');
        put(go, s ? 'Cancel search' : 'Find match');
        go.classList.toggle('stop', !!s);
        setBadge(big, m.shown);
        if (m.placing) {
          const left = PLACEMENTS - m.played;
          put(rName, 'Unranked');
          put(rRp, 'Placement match ' + (m.played + 1) + ' of ' + PLACEMENTS);
          b1.set(m.played / PLACEMENTS);
          put(rNext, left + (left === 1 ? ' match' : ' matches') + ' until your rank is revealed');
        } else {
          const next = rankAt(m.rank.index + 1);
          put(rName, m.rank.name);
          put(rRp, m.rp + ' RP');
          b1.set(m.rank.frac);
          put(rNext, next ? m.rank.need + ' RP to ' + next.name : 'The top of the ladder');
        }
        put(fWins, p.wins + ' - ' + p.losses);
        put(fStreak, p.streak > 0 ? p.streak + (p.streak === 1 ? ' win' : ' wins') : p.streak < 0 ? -p.streak + (p.streak === -1 ? ' loss' : ' losses') : '–');
        put(fPlace, m.placing ? '–' : ordinal(m.place));
        const ti = TIERS.findIndex((t) => t.id === m.rank.tier.id);
        dots.forEach((x, i) => { x.classList.toggle('on', !m.placing && i === ti); x.classList.toggle('past', !m.placing && i < ti); });
        // the neighbours on the ladder
        near.replaceChildren();
        if (!m.placing) {
          const l = ranked.ladder();
          const from = Math.max(0, Math.min(l.rows.length - 3, l.mine.place - 2));
          for (const r of l.rows.slice(from, from + 3)) {
            const e = person({ name: r.op ? r.op.name : nameOfMe(), rank: rankOf(r.rp).index, rp: r.rp }, !r.op);
            e.prepend(h('span', 'no', String(r.place)));
            near.append(e);
          }
        }
        last.replaceChildren();
        const hist = p.hist.filter((x) => x.q === 'ranked').slice(0, 8);
        if (hist.length && !m.placing) {
          last.append(h('span', 'lb', 'Last matches'));
          for (const x of hist) {
            const e = h('span', 'ch ' + (x.res === 1 ? 'w' : x.res === 0 ? 'l' : 'd'), x.left ? 'Left' : signed(x.delta));
            e.title = modeName(x.mode) + (x.score ? ' ' + x.score : '') + ', ' + mapName(x.map) + ', ' + x.k + ' kills, ' + x.d + ' deaths';
            last.append(e);
          }
        }
        paintSearch();
      }
      paint();
      const off = ranked.on((what) => { if (what === 'tick' || what === 'join') paintSearch(); else if (what !== 'found' && what !== 'start') paint(); });
      const slow = setInterval(() => { if (!ranked.now) paint(); }, 15000);
      return () => { off(); clearInterval(slow); for (const x of [pv, ...modes.map((t) => t.pv), ...mapBs.map((t) => t.pv)]) x.dispose(); };
    },
  });

  // ---- the match that was found ----------------------------------------------------------------------------------------
  menu.registerScreen('found', {
    label: 'Match found', hidden: true, bare: 'q-found',
    render(body) {
      const s = ranked.now;
      if (!s || !s.match) { setTimeout(() => menu.show('play'), 0); return null; }
      const m = s.match;
      const box = h('div', 'q-fbox');
      const pv = createPreview(m.map);
      pv.play(true);
      const pic = h('div', 'pic');
      pic.append(pv.el);
      const head = h('div', 'hd');
      head.append(h('span', 'kd ' + m.queue, m.rated ? 'Ranked' : 'Casual'), h('h1', '', 'Match found'),
        h('p', 'mp', mapName(m.map) + '  ·  ' + whatOf(m.mode, m.rounds) + '  ·  first to ' + m.goal + (m.rounds ? ' rounds' : '')));
      const sides = h('div', 'sd' + (m.mode === 'ffa' ? ' ffa' : m.teamSize > 4 ? ' five' : ''));
      const side = (cls, title, list, avgRp) => {
        const c = h('div', 'cl ' + cls);
        const t = h('div', 'th');
        t.append(h('span', '', title));
        if (avgRp) {
          const a = h('span', 'av');
          a.append(rankBadge(rankOf(avgRp).index), h('span', '', 'Average ' + Math.round(avgRp)));
          t.append(a);
        }
        c.append(t, ...list);
        return c;
      };
      const man = (f) => person({ name: f.op.name, rank: f.rank, rp: f.real && !f.rank ? null : f.rp }, false);
      const mine = person(meRow(), true);
      if (m.mode === 'ffa') {
        const all = [...m.foes].sort((a, b) => b.rp - a.rp).map(man);
        sides.append(side('x', 'Everyone for themselves', [mine, ...all.slice(0, 3)], 0), side('x', '', all.slice(3), m.theirs));
      } else {
        // an unranked player's side keeps its average to itself: it would give the hidden rating away
        const hide = ranked.me().placing;
        sides.append(side('a', 'Your team', [mine, ...m.mates.map(man)], hide ? 0 : m.mine), h('div', 'vs', 'VS'), side('b', 'Enemy team', m.foes.map(man), hide ? 0 : m.theirs));
      }
      const leave = () => { ranked.cancel(); menu.show('play'); menu.toast('You left before the start. Nothing was counted.'); };
      const b = bar();
      const count = h('span', 'ct');
      const foot = h('div', 'ft');
      const go = btn('m-play', 'Go now', () => ranked.go(), 'deploy');
      go.dataset.first = '1';
      foot.append(btn('m-btn', 'Leave', leave, 'back'), b.el, count, go);
      box.append(pic, head);
      if (m.rated) box.append(h('p', 'q-warn', RULES));
      box.append(sides, foot);
      body.append(box);
      const tick = () => { const n = ranked.now; if (!n) return; b.set(n.left / FOUND_S); put(count, 'Starts in ' + Math.ceil(n.left)); };
      tick();
      const off = ranked.on((w) => { if (w === 'tick') tick(); });
      return { close: () => { off(); pv.dispose(); }, back: () => { sound('back'); leave(); } };
    },
  });

  // ---- after the match ---------------------------------------------------------------------------------------------------
  // The rank's side of it. Returns what stops its clocks.
  function changeOf(l, rank) {
    const r = l.report;
    const timers = [];
    let raf = 0;
    const stop = () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); };
    const later = (ms, fn) => timers.push(setTimeout(fn, still() ? 0 : ms));
    const ring = h('div', 'rg');
    ring.append(h('i'), h('i'));
    const next = h('span', 'nx');
    if (!r) {
      const m = ranked.me();
      const c = ranked.profile.casual;
      ring.append(rankBadge(m.shown, 'huge'));
      next.textContent = 'Casual matches never change your rank';
      rank.append(ring, h('b', 'rn', m.placing ? 'Unranked' : m.rank.name), next, h('span', 'lad', c.wins + ' of ' + c.games + ' casual matches won'));
      return stop;
    }
    const from = rankOf(r.before);
    const to = rankOf(r.after);
    const hidden = r.placing || r.placed;
    const badge = rankBadge(hidden ? 0 : from.index, 'huge');
    ring.append(badge);
    const name = h('b', 'rn', hidden ? 'Unranked' : from.name);
    const news = h('span', 'nw');
    const line = h('div', 'ln');
    const rp = h('span', 'rp');
    const b = bar();
    const parts = h('ul', 'pt');
    const ladder = h('span', 'lad');
    const tell = () => { const n = rankAt(to.index + 1); put(next, n ? to.need + ' RP to ' + n.name : 'The top of the ladder'); };
    line.append(rp);
    if (!hidden) line.append(h('b', 'dl ' + (r.delta >= 0 ? 'up' : 'dn'), signed(r.delta)));
    if (r.placing) {
      const pips = h('div', 'q-pips');
      for (let i = 0; i < PLACEMENTS; i++) pips.append(h('i', i < r.played ? 'on' : ''));
      const left = PLACEMENTS - r.played;
      rp.textContent = 'Placement matches';
      next.textContent = left + (left === 1 ? ' more match' : ' more matches') + ' to reveal your rank';
      rank.append(ring, name, line, pips, next);
      return stop;
    }
    const move = l.placeBefore - l.placeAfter;
    ladder.textContent = 'Ladder: ' + ordinal(l.placeAfter) + (r.placed || !move ? '' : move > 0 ? ', up ' + move : ', down ' + -move);
    rank.append(ring, name, news, line, b.el, next, parts, ladder);
    if (r.placed) {
      rp.textContent = 'All ' + PLACEMENTS + ' placement matches played';
      b.set(0);
      later(1100, () => {
        setBadge(badge, to.index);
        put(name, to.name);
        put(news, 'Your rank is in');
        rank.classList.add('pop', 'gain');
        sound('intro_hit');
        put(rp, r.after + ' RP');
        b.set(to.frac);
        tell();
      });
      return stop;
    }
    for (const [label, v] of r.parts) {
      const li = h('li');
      li.append(h('span', '', label), h('b', v >= 0 ? 'up' : 'dn', signed(v)));
      parts.append(li);
    }
    // the bar runs inside one rank at a time: to the end of this one, then on from the start of the next
    rp.textContent = r.before + ' RP';
    b.set(from.frac, from.frac);
    later(650, () => {
      const t0 = performance.now();
      let at = from.index;
      const run = () => {
        const k = still() ? 1 : Math.min(1, (performance.now() - t0) / 1300);
        const v = r.before + (r.after - r.before) * (1 - Math.pow(1 - k, 3));
        const now = k >= 1 ? to : rankOf(Math.round(v));
        put(rp, Math.round(v) + ' RP');
        b.set(now.index === RANKS ? 1 : (v - (now.index - 1) * STEP) / STEP, now.index === from.index ? from.frac : now.index > from.index ? 0 : 1);
        if (now.index !== at) {
          at = now.index;
          setBadge(badge, at);
          put(name, now.name);
          rank.classList.remove('pop');
          void rank.offsetWidth;
          rank.classList.add('pop', r.up ? 'gain' : 'loss');
          put(news, r.up ? (to.tier.id !== from.tier.id ? 'Promoted to ' + to.tier.name : 'Division up') : 'Division down');
          sound(r.up ? 'intro_hit' : 'back');
        }
        if (k < 1) raf = requestAnimationFrame(run);
        else { tell(); if (r.shield) put(news, 'Rank protected this time'); }
      };
      run();
    });
    return stop;
  }
  let res = null;
  menu.registerScreen('after', {
    label: 'After the match', hidden: true, bare: 'q-after',
    render(body) {
      const l = ranked.last;
      if (!l || !res) { setTimeout(() => d.onMenu(), 0); return null; }
      const box = h('div', 'q-abox');
      const head = h('div', 'hd ' + res.kind);
      head.append(h('span', 'kd ' + l.match.queue, l.match.rated ? 'Ranked' : 'Casual'), h('h1', '', res.title), h('p', 'mp', res.sub));
      const main = h('div', 'mn');
      const rank = h('div', 'q-change');
      const stop = changeOf(l, rank);
      const side = h('div', 'bd');
      const board = d.createBoard();
      board.set(res.board);
      side.append(board.el);
      main.append(rank, side);
      const foot = h('div', 'ft');
      const again = btn('m-play', 'Play again', () => d.onAgain(), 'deploy');
      again.dataset.first = '1';
      again.append(h('small', '', (l.match.rated ? 'Ranked' : 'Casual') + ', about ' + clockOf(ranked.estimate(l.match.queue))));
      foot.append(btn('m-btn', 'Main menu', () => d.onMenu(), 'back'), h('span', 'mid'), again);
      box.append(head);
      if (menu.pay) box.append(payStrip(menu.pay));
      box.append(main, foot);
      body.append(box);
      return { close: stop, back: () => { sound('back'); d.onMenu(); } };
    },
  });

  // ---- the search over the other screens ---------------------------------------------------------------------------------
  const pill = h('div', 'q-pill');
  const pText = btn('tx', null, () => menu.show('play'));
  const pK = h('span');
  const pT = h('b');
  const pN = h('span', 'n');
  pText.append(h('i'), pK, pT, pN);
  pill.append(pText, btn('cx', 'Cancel', () => ranked.cancel(), 'back'));
  pill.hidden = true;
  root.append(pill);
  function paintPill() {
    const s = ranked.now;
    const on = !!s && s.phase === 'search' && menu.screen !== 'play' && menu.screen !== '';
    if (pill.hidden === on) pill.hidden = !on;
    if (!on) return;
    put(pK, s.queue === 'ranked' ? 'Ranked' : 'Casual');
    put(pT, clockOf(Math.floor(s.t)));
    put(pN, (s.joined.length + 1) + ' of ' + s.need + ', about ' + clockOf(s.est));
  }

  function paintMe() {
    const m = ranked.me();
    if (!ranked.allowed) { menu.setRank({ index: 0, name: 'Guest', frac: 0, note: 'Sign in on mindblown.ai to play Ranked' }); return; }
    menu.setRank({
      index: m.shown, name: m.placing ? 'Unranked' : m.rank.name, frac: m.placing ? m.played / PLACEMENTS : m.rank.frac,
      note: m.placing ? 'Placement match ' + (m.played + 1) + ' of ' + PLACEMENTS : m.rp + ' RP, ' + ordinal(m.place) + ' of ' + m.total + ' on the ladder',
    });
  }
  ranked.on((what) => {
    if (what === 'join') sound('hover');
    if (what === 'found') { sound('intro_hit'); menu.show('found'); }
    if (what === 'profile') paintMe();
    paintPill();
  });
  paintMe();
  return { paintMe, setResult: (r) => { res = r; } };
}
