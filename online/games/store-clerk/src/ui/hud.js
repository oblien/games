// What you see while the store is open: jobs receipt, clock, cash tape with stars, complaint spike, loudspeaker ticker, key pills, scan belt, my small status.
import { LABELS, TEXT, fill } from '../data/strings.js';
import { GOODS } from '../data/goods.js';
import { TEAMS } from '../data/people.js';
import { DAYS, INCIDENTS, RIVAL } from '../data/shift.js';
import { TUNE } from '../data/tune.js';
import { FX, PHASE } from '../protocol.js';
import { attr, bump, css, el, html, keyed, on, play, rows, set, show, slam } from './dom.js';
import { head, icon, jobIcon, thingIcon } from './icons.js';
import { babble, clamp, clock, goodName, holding, jobText, lineText, money, sortJobs, statusOf } from './logic.js';

const LINE = TUNE.till.line / TUNE.till.item; // where the red line is on the belt, 0 to 1

export function createHud(ctx) {
  const { model, root, stage, scene3, act, who, off } = ctx;
  const box = el('div', 'sc-hud', root);
  const myTeam = () => model.people.get(model.meId)?.team ?? 0;

  // ---- jobs receipt
  const jobs = el('section', 'sc-jobs sc-receipt', box), sheet = el('div', 'sc-sheet', jobs);
  const jobHead = el('h3', '', sheet);
  el('span', '', jobHead, TEXT.jobs);
  const jobDay = el('small', '', jobHead);
  const jobList = el('div', 'sc-joblist', sheet), jobMore = el('div', 'sc-chips', sheet);
  attr(jobs, 'aria-label', TEXT.jobs);
  let jobClock = 0, claimed = 0;
  function drawJobs() {
    const list = sortJobs(model.jobs, model.meId, myTeam(), model.clock), most = ctx.compact() ? 2 : 4;
    claimed = list.find((j) => j.by?.includes(model.meId))?.id ?? 0;
    ctx.job = list.find((j) => j.id === claimed) ?? list[0] ?? null;
    const shown = list.slice(0, most), rest = list.slice(most);
    rows(jobList, shown.length ? shown : [{ id: 'clear' }], (j) => j.id, (j) => {
      if (j.id === 'clear') return el('p', 'sc-clear', null, TEXT.allClear);
      const n = el('button', 'sc-job');
      n.pic = html(el('span', 'sc-i', n), jobIcon(j));
      n.words = el('span', 'sc-t', n);
      n.by = el('span', 'sc-by', n);
      n.time = el('i', 'sc-time', n);
      n.addEventListener('click', () => {
        ctx.sound('tap');
        n.blur();
        act('claim', { job: claimed === j.id ? 0 : j.id });
      });
      play(n, [{ transform: 'translateX(-30px) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 280);
      return n;
    }, (n, j) => {
      if (j.id === 'clear') return;
      html(n.pic, jobIcon(j));
      set(n.words, jobText(j));
      on(n, 'mine', j.id === claimed);
      const left = j.until ? (j.until - model.clock) / 1000 : 0, full = (INCIDENTS[j.k] ?? INCIDENTS.big).time ?? 45;
      show(n.time, !!j.until);
      on(n, 'hot', j.k === 'thief' || (j.until && left < 10));
      if (j.until) css(n.time, '--v', (Math.round(clamp(left / full, 0, 1) * 30) / 30).toFixed(2)), attr(n.time, 'data-s', Math.max(0, Math.ceil(left)));
      const by = (j.by ?? []).slice(0, 3);
      rows(n.by, by, (id) => id, (id) => html(el('span', 'sc-head'), head(who(id))), (h, id) => css(h, '--c', model.color(id)));
    });
    const kinds = new Map();
    for (const j of rest) kinds.set(j.k, { j, n: (kinds.get(j.k)?.n ?? 0) + 1 });
    rows(jobMore, [...kinds.values()].slice(0, 5), (r) => r.j.k, (r) => {
      const n = el('span', 'sc-chip');
      html(el('span', 'sc-i', n), jobIcon(r.j));
      n.num = el('b', '', n);
      return n;
    }, (n, r) => set(n.num, r.n));
    set(jobDay, DAYS[model.round.day]?.name && model.round.mode === 'team' ? DAYS[model.round.day].name : '');
  }

  // ---- clock
  const dial = el('div', 'sc-clock', box), dialText = el('b', '', dial), dialSmall = el('i', '', dial);
  let lastSec = -1;
  function drawClock() {
    const r = model.round, closing = r.phase === PHASE.CLOSING, left = Math.max(0, ((closing ? r.until : r.closesAt) - model.clock) / 1000), sec = Math.ceil(left);
    if (sec === lastSec) return;
    lastSec = sec;
    set(dialText, clock(left));
    set(dialSmall, closing ? TEXT.closedClock : r.mode === 'team' ? DAYS[r.day]?.name ?? TEXT.shift : TEXT.shift);
    const hurry = left > 0 && left <= TUNE_LAST;
    on(dial, 'hurry', hurry || closing);
    if (hurry && sec <= 10 && r.phase === PHASE.OPEN) ctx.sound('tick'), bump(dial, 1.12, 300);
  }
  const TUNE_LAST = 20;

  // ---- cash tape
  const tape = el('div', 'sc-tape', box), cashRow = el('div', 'sc-cash', tape);
  html(el('span', 'sc-coin', cashRow), icon('coin'));
  const cashText = el('b', '', cashRow), toGo = el('small', '', cashRow);
  const bar = el('div', 'sc-bar', tape);
  el('i', 'sc-fill', bar);
  const ticks = [0, 1, 2].map((i) => {
    const t = el('span', 'sc-tick', bar);
    html(el('span', 'sc-star', t), icon('star'));
    t.price = el('small', '', t);
    t.dataset.n = i;
    return t;
  });
  let cash = 0, shownCash = -1, reached = -1, tapeAt = null;
  function drawCash(dt) {
    const want = model.cash[myTeam()] ?? 0;
    cash = Math.abs(want - cash) < 1 ? want : cash + (want - cash) * Math.min(1, dt * 9);
    const n = Math.round(cash);
    if (n === shownCash) return;
    shownCash = n;
    set(cashText, '$' + money(n));
    const s = model.round.stars ?? [0, 0, 0], top = Math.max(1, s[2] * 1.04), got = s.filter((v) => v > 0 && want >= v).length;
    css(bar, '--v', (Math.round(clamp(n / top, 0, 1) * 300) / 300).toFixed(3));
    const next = s[got];
    set(toGo, next > 0 && got < 3 ? fill(TEXT.goalStar, { n: '$' + money(Math.max(0, next - n)) }) : '');
    if (got !== reached) {
      ticks.forEach((t, i) => on(t, 'got', i < got));
      if (reached >= 0 && got > reached) bump(ticks[got - 1], 1.9, 500);
      reached = got;
    }
  }
  function drawTicks() {
    const s = model.round.stars ?? [0, 0, 0], top = Math.max(1, s[2] * 1.04);
    ticks.forEach((t, i) => (css(t, '--x', ((s[i] / top) * 100).toFixed(1) + '%'), set(t.price, money(s[i])), show(t, s[i] > 0)));
    reached = shownCash = -1;
  }

  // ---- complaint spike
  const spike = el('div', 'sc-spike', box), slipRow = el('div', 'sc-slips', spike);
  attr(spike, 'aria-label', TEXT.complaints);
  html(el('span', 'sc-i sc-rage', spike), icon('rage')); // first child by CSS order
  let slipKey = '';
  function drawSlips() {
    const n = model.slips[myTeam()] ?? 0, limit = model.round.limit || 5, key = n + '/' + limit;
    if (key === slipKey) return;
    const before = Number(slipKey.split('/')[0]);
    slipKey = key;
    rows(slipRow, Array.from({ length: limit }, (_, i) => i), (i) => i, () => el('span', 'sc-slip'), (s, i) => {
      on(s, 'full', i < n);
      on(s, 'last', i === limit - 1 && n === limit - 1);
      if (i === n - 1 && n > before) slam(s, i % 2 ? 7 : -6);
    });
    on(spike, 'warn', n === limit - 1);
    attr(spike, 'data-n', n + '/' + limit);
  }

  // ---- Rival Stores and Clerk of the Month
  const rope = el('div', 'sc-rope', box), ropeA = el('b', 'a', rope), ropeBar = el('div', 'sc-ropebar', rope), ropeB = el('b', 'b', rope), wins = el('div', 'sc-wins', rope);
  el('i', '', ropeBar), html(el('span', 'sc-knot', ropeBar), icon('fox'));
  TEAMS.forEach((t, i) => css(rope, '--t' + i, t.color));
  const top3 = el('ol', 'sc-top3', box);
  let ropeKey = '', rankKey = '';
  function drawMode() {
    const mode = model.round.mode;
    show(rope, mode === 'rival'), show(top3, mode === 'month'), show(tape, mode === 'team');
    if (mode === 'rival') {
      const [a, b] = model.cash, key = a + '/' + b + '/' + model.round.wins;
      if (key === ropeKey) return;
      ropeKey = key;
      set(ropeA, '$' + money(a)), set(ropeB, '$' + money(b));
      css(ropeBar, '--v', clamp(0.5 + (a - b) / Math.max(300, (a + b) * 0.8), 0.06, 0.94).toFixed(3));
      on(rope, 'mineA', myTeam() === 0), on(rope, 'mineB', myTeam() === 1);
      const need = Math.ceil(RIVAL.best / 2), list = [0, 1].flatMap((t) => Array.from({ length: need }, (_, i) => ({ t, i, full: (model.round.wins?.[t] ?? 0) > i })));
      rows(wins, list, (w) => w.t + '-' + w.i, (w) => el('i', 't' + w.t), (n, w) => on(n, 'full', w.full));
    } else if (mode === 'month') {
      const list = ranking(), key = list.map((r) => r.id + ':' + r.v).join() + model.meId;
      if (key === rankKey) return;
      rankKey = key;
      const at = list.findIndex((r) => r.id === model.meId), rowsNow = list.slice(0, 3);
      if (at > 2) rowsNow[2] = list[at];
      rows(top3, rowsNow, (r) => r.id, (r) => {
        const n = el('li', '');
        n.pos = el('i', '', n), n.pic = html(el('span', 'sc-head', n), head(who(r.id))), n.name = el('bdi', '', n), n.val = el('b', '', n);
        return n;
      }, (n, r) => (set(n.pos, list.indexOf(r) + 1), set(n.name, model.name(r.id)), set(n.val, '$' + money(r.v)), css(n, '--c', model.color(r.id)), on(n, 'me', r.id === model.meId)));
    }
  }
  const ranking = () => [...model.people.keys()].map((id) => ({ id, v: Math.round(model.values?.[id] ?? 0) })).sort((a, b) => b.v - a.v || a.id - b.id);

  // ---- loudspeaker
  const ticker = el('div', 'sc-ticker', box);
  html(el('span', 'sc-i', ticker), icon('megaphone'));
  const line = el('p', '', ticker);
  attr(ticker, 'role', 'status');
  show(ticker, false);
  let tickerLeft = 0;
  function say(data, late) {
    const text = lineText(data, model.name);
    if (!text) return;
    const beats = babble(text), id = data.a?.name, name = id >= 0 ? model.name(id) : '';
    line.replaceChildren();
    let k = 0;
    const words = text.split(' '), times = words.map((w) => {
      const t = beats[Math.min(k, beats.length - 1)]?.[0] ?? 0;
      k += Math.max(1, (w.toLowerCase().replace(/e\b/, '').match(/[aeiouy]+/g) ?? []).length);
      return t;
    });
    words.forEach((w, i) => {
      const n = el('span', name && w.includes(name.split(' ')[0]) ? 'sc-who' : '', line, w + ' ');
      if (n.className) css(n, '--c', model.color(id));
      n.style.animationDelay = (0.28 + times[i]).toFixed(2) + 's';
    });
    show(ticker, true);
    play(ticker, [{ transform: 'translate(-50%,-14px) rotate(-1.5deg) scale(.9)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }], 240);
    tickerLeft = 2.6 + (beats.at(-1)?.[0] ?? 1);
    if (late < 1500) ctx.sounds?.voice?.(text);
  }

  // ---- keys for the keyboard and the gamepad
  const keys = el('div', 'sc-keys', box);
  const pill = (cls, key, label) => {
    const n = el('span', 'sc-pill ' + cls, keys);
    n.key = el('kbd', '', n, key), n.label = el('span', '', n, label);
    return n;
  };
  const walk = pill('walk', 'WASD', TEXT.keysWalk), kGrab = pill('grab', 'J', LABELS.none), kShove = pill('shove', 'K', LABELS.shove), kSlap = pill('slap', 'L', LABELS.slap), kCall = pill('call', 'E', LABELS.call);
  const PADS = { gamepad: ['L', 'A', 'X', 'B', 'Y'], keyboard: ['WASD', 'J', 'K', 'L', 'E'] };
  function drawKeys() {
    const h = model.hands, names = PADS[ctx.device() === 'gamepad' ? 'gamepad' : 'keyboard'];
    [walk, kGrab, kShove, kSlap, kCall].forEach((n, i) => set(n.key, names[i]));
    set(kGrab.label, ctx.label());
    css(kGrab, '--w', (h.wind || 0).toFixed(1));
    on(kGrab, 'warn', h.kind === 'wrong'), on(kGrab, 'use', h.kind !== 'none');
    css(kShove, '--cd', (Math.round(clamp((h.shoveCd || 0) / TUNE.shove.cd, 0, 1) * 8) / 8).toString());
    css(kSlap, '--cd', (Math.round(clamp((h.slapCd || 0) / TUNE.slap.cd, 0, 1) * 8) / 8).toString());
  }

  // ---- scan belt
  const belt = el('div', 'sc-belt', box), beltTop = el('b', '', belt), track = el('div', 'sc-track', belt);
  el('i', 'sc-zone', track), el('i', 'sc-red', track);
  const parcel = el('span', 'sc-parcel', track), beltLeft = el('small', '', belt);
  css(belt, '--line', LINE * 100 + '%');
  css(belt, '--zone', ((TUNE.till.window * 2) / TUNE.till.item) * 100 + '%');
  // On a phone the belt itself is the biggest button there is.
  const loose = ctx.input?.attach(belt, 'grab', { hold: true });
  if (loose) off(loose);
  let flashFor = 0;
  function drawBelt(dt) {
    const t = model.me ? model.tills.find((q) => q.cashier === model.meId) : null;
    show(belt, !!t && model.round.phase !== PHASE.BREAK);
    ctx.scanning = !!t && t.npc >= 0 && !t.need;
    if (!t) return;
    const need = t.need > 0, good = GOODS[t.cur - 1];
    on(belt, 'need', need), on(belt, 'jam', !!t.jam), on(belt, 'idle', t.npc < 0);
    keyed(beltTop, t.jam ? TEXT.beltJam : need ? fill(TEXT.beltNeed, { item: goodName(t.need - 1).toUpperCase() }) : t.npc < 0 ? TEXT.beltIdle : TEXT.beltHint[ctx.device() === 'touch' ? 0 : 1]);
    show(parcel, t.npc >= 0 && !!(need ? GOODS[t.need - 1] : good));
    html(parcel, need ? icon(GOODS[t.need - 1]?.id) : good ? icon(good.id) : '');
    parcel.style.left = (need ? LINE : clamp(t.p, 0, 1)) * 100 + '%';
    set(beltLeft, t.npc >= 0 && t.left > 0 ? '+' + t.left : '');
    if (flashFor > 0 && (flashFor -= dt) <= 0) attr(belt, 'data-q', null);
  }

  // ---- my status
  const status = el('div', 'sc-status', box), statusPic = el('span', 'sc-i', status), statusText = el('span', 'sc-t', status), statusBar = el('i', '', status);
  let henFrom = 0, henFor = TUNE.suit.time, statusKey = '-';
  function drawStatus() {
    const me = model.me, key = statusOf(me, model.hands);
    const hen = me && me.fx & FX.HEN;
    if (hen && !henFrom) henFrom = model.clock;
    if (!hen) henFrom = 0;
    if (key !== statusKey) {
      statusKey = key;
      show(status, !!key);
      html(statusPic, icon({ hen: 'hen', held: 'grab', down: 'grab', nap: 'zzz', tug: 'grab', gold: 'crown', favourite: 'boss', sticky: 'jam' }[key] ?? 'warn'));
      set(statusText, TEXT.status[key] ?? '');
      on(status, 'mash', key === 'held' || key === 'down' || key === 'tug');
      attr(status, 'data-k', key || null);
      if (key) play(status, [{ scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1 }], 240);
    }
    show(statusBar, key === 'hen');
    if (key === 'hen') css(statusBar, '--v', (Math.round(clamp(1 - (model.clock - henFrom) / 1000 / henFor, 0, 1) * 40) / 40).toString());
  }

  // ---- big stamps
  const stampBox = el('div', 'sc-stamps', box), queue = [];
  let stampLeft = 0;
  function stamp(text, { icon: pic = '', tone = 'berry', ms = 1500, first = false } = {}) {
    first ? queue.unshift({ text, pic, tone, ms }) : queue.push({ text, pic, tone, ms });
    if (queue.length > 3) queue.length = 3;
  }
  function drawStamps(dt) {
    if (stampLeft > 0 && (stampLeft -= dt) > (queue.length ? 0.55 : 0)) return;
    if (!queue.length) return;
    const s = queue.shift();
    stampLeft = s.ms / 1000 + 0.1;
    const n = el('div', 'sc-stamp ' + s.tone, stampBox);
    if (s.pic) html(el('span', 'sc-i', n), icon(s.pic));
    el('span', '', n, s.text);
    n.style.animationDuration = s.ms + 'ms';
    n.addEventListener('animationend', () => n.remove(), { once: true });
    ctx.later(() => n.remove(), s.ms + 400);
  }

  // ---- coins and papers that fly from the world to the HUD
  const flying = el('div', 'sc-fly', box);
  const target = (n) => {
    const a = n.getBoundingClientRect(), z = box.getBoundingClientRect();
    return { x: a.left - z.left + Math.min(a.width / 2, 20), y: a.top - z.top + a.height / 2, ox: z.left, oy: z.top };
  };
  let spikeAt = null;
  function fly(cls, pic, x, z, to, { delay = 0, spread = 0, done } = {}) {
    if (flying.childElementCount > 14) return done?.();
    const p = scene3.project(x, 1.6, z), n = html(el('span', cls, flying), icon(pic));
    const x0 = clamp(p.x - to.ox, 0, scene3.gfx.width) + (Math.random() - 0.5) * spread, y0 = clamp(p.y - to.oy, 0, scene3.gfx.height) + (Math.random() - 0.5) * spread;
    const a = n.animate([
      { transform: `translate(${x0}px,${y0}px) scale(.3)`, opacity: 0 }, { transform: `translate(${x0}px,${y0 - 34}px) scale(1.15)`, opacity: 1, offset: 0.25 }, { transform: `translate(${to.x}px,${to.y}px) scale(.8)`, opacity: 1 },
    ], { duration: 640, delay, easing: 'cubic-bezier(.5,.1,.6,1)', fill: 'both' });
    a.onfinish = () => (n.remove(), done?.());
  }

  const mineOnly = (d) => d.team === undefined || d.team === myTeam();
  off(
    model.on('sale', (d, late) => {
      if (late > 700 || !mineOnly(d) || model.round.mode === 'month') return;
      tapeAt ??= target(model.round.mode === 'rival' ? (d.team ? ropeB : ropeA) : cashRow);
      for (let i = 0; i < Math.min(5, 2 + Math.round((d.cash + d.tip) / 40)); i++) fly('sc-flycoin', 'coin', d.x, d.z, tapeAt, { delay: i * 55, spread: 26, done: i ? undefined : () => bump(cashRow, 1.14, 220) });
      const p = scene3.project(d.x, 2, d.z);
      if (p.in) stage.pop(p.x, p.y, '+$' + Math.round(d.cash + d.tip), { tone: '#9be15d' });
    }),
    model.on('paper', (d, late) => {
      if (!mineOnly(d)) return;
      const limit = model.round.limit || 5;
      if (late < 700) (spikeAt ??= target(spike)), fly('sc-flypaper', 'rage', d.x, d.z, spikeAt, { done: () => bump(spike, 1.25) });
      if (limit - d.n === 1) stamp(TEXT.lastSlip, { icon: 'rage', ms: 1700 });
    }),
    model.on('torn', (d) => mineOnly(d) && ctx.toast(TEXT.torn, 'heart')),
    model.on('star', (d) => stamp(TEXT.starGot[clamp((d.n || 1) - 1, 0, 2)], { icon: 'star', tone: 'sun', ms: 1500 })),
    model.on('rush', () => model.round.phase === PHASE.OPEN && stamp(TEXT.rush, { icon: 'users', tone: 'coral' })),
    model.on('lastCall', () => stamp(TEXT.lastCall, { icon: 'clock', ms: 1700, first: true })),
    model.on('allHands', () => stamp(TEXT.allHands, { icon: 'hand', tone: 'sun' })),
    model.on('open', () => stamp(TEXT.opened, { icon: 'door', tone: 'lime', ms: 1200, first: true })),
    model.on('close', () => stamp(TEXT.closed, { icon: 'lock', tone: 'teal', ms: 1700, first: true })),
    model.on('shut', (d) => stamp(TEXT.shutStamp, { icon: 'rage', ms: 2400, first: true })),
    model.on('sale2', (d) => stamp(TEXT.sale, { icon: GOODS[d.t]?.id ?? 'star', tone: 'sun' })),
    model.on('golden', () => stamp(TEXT.golden, { icon: 'crown', tone: 'sun', ms: 2000, first: true })),
    model.on('say', say),
    model.on('scan', (d, late) => {
      if (d.by !== model.meId || late > 500) return;
      attr(belt, 'data-q', d.q);
      flashFor = 0.35;
      bump(parcel, 1.5, 200);
    }),
    model.on('blamed', (d) => d.who === model.meId && (henFrom = 0, henFor = TUNE.suit.time)),
    model.on('bossSlip', () => (henFor = TUNE.suit.long)),
  );

  let n = -1, was = '', slow = 0;
  return {
    el: box, stamp, ranking,
    /** The size of the page changed: measure again when the next coin flies. */
    layout: () => ((tapeAt = spikeAt = null), (jobClock = 0), (lastSec = -1)),
    update(dt, screen) {
      const on1 = screen === 'play' || screen === 'closing' || screen === 'watch', room = screen === 'break' || screen === 'vote';
      show(box, on1 || room || screen === 'card');
      attr(box, 'data-on', on1 ? 'shift' : room ? 'room' : 'card');
      drawStamps(dt);
      if (tickerLeft > 0 && (tickerLeft -= dt) <= 0) show(ticker, false);
      if (!on1 && !room) return;
      drawKeys();
      drawStatus();
      if (!on1) return void show(belt, false);
      const r = model.round;
      if (r.n !== n || r.mode + r.stars !== was) {
        n = r.n, was = r.mode + r.stars;
        cash = model.cash[myTeam()] ?? 0;
        slipKey = '', ropeKey = '', rankKey = '', tapeAt = spikeAt = null, lastSec = -1;
        drawTicks();
      }
      drawClock();
      if (r.mode === 'team') drawCash(dt);
      drawSlips();
      drawBelt(dt);
      if ((jobClock -= dt) <= 0) (jobClock = 0.2), drawJobs();
      if ((slow -= dt) <= 0) (slow = 0.15), drawMode();
      css(box, '--last', r.last ? '1' : '0');
      on(box, 'lastcall', !!r.last);
    },
    holding: () => holding(model.me?.hold),
    pic: thingIcon,
  };
}
