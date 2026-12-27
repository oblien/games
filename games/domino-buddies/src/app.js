// The page: screens, the players around the table, whose turn it is, results, reactions. The tiles themselves are in scene.js.
import * as R from './rules.js';
import { createScene } from './scene.js';
import { makeReferee } from './referee.js';
import { makeRoom, cleanCfg } from './room.js';
import { makeStore } from './store.js';
import { CHARS, NAMES, SHARED, THINGS, portrait } from './chars.js';
import { TILES, TABLES, byId, SPOTS } from './skins.js';
import { bakeSet, tilePicture, canvas, css } from './bake.js';
import { pointsOf, t, setLang, lang, lookName, saying } from './text.js';
import * as sound from './sound.js';

const $ = (sel, from = document) => from.querySelector(sel), $$ = (sel, from = document) => [...from.querySelectorAll(sel)];
const el = (tag, cls = '', text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), wait = (ms) => new Promise((r) => setTimeout(r, ms)), pick = (list) => list[Math.floor(Math.random() * list.length)];
const icon = (d, more = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"${more}>${d}</svg>`;
const ICONS = {
  menu: icon('<path d="M4 7h16M4 12h16M4 17h16"/>'), close: icon('<path d="M6 6l12 12M18 6L6 18"/>'), smile: icon('<circle cx="12" cy="12" r="9"/><path d="M8 14q4 4.500 8 0M9 9.500h.01M15 9.500h.01"/>'), talk: icon('<path d="M4 5h16v11H11l-5 4v-4H4Z"/><path d="M8 10.500h.01M12 10.500h.01M16 10.500h.01"/>'),
  sound: icon('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M15.500 9q2 3 0 6M18.300 6.500q4 5.500 0 11"/>'), mute: icon('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'), brush: icon('<path d="M4 20q0-5 4-5q3 0 3 3q0 2-7 2ZM10.500 14.500L19 4.500q1.500 1 .5 2.500L12.500 16"/>'), book: icon('<path d="M12 6q-3-2-8-2v14q5 0 8 2q3-2 8-2V4q-5 0-8 2ZM12 6v14"/>'),
  skip: icon('<path d="M5 6l7 6l-7 6ZM12 6l7 6l-7 6Z" fill="currentColor"/>'), pile: icon('<rect x="4" y="5" width="7" height="13" rx="1.500"/><path d="M14 5.500l4 .8a1.500 1.500 0 0 1 1.200 1.700l-1.700 9.500a1.500 1.500 0 0 1-1.700 1.200l-1.800-.3"/>'), friends: icon('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20q0-6 6.500-6t6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500q3.500 1 3.500 5.500"/>'), globe: icon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3q-5 9 0 18M12 3q5 9 0 18"/>'), crown: icon('<path d="M4 18L3 7l5 4l4-7l4 7l5-4l-1 11Z" fill="currentColor"/>'), home: icon('<path d="M4 11l8-7l8 7v9h-5v-6H9v6H4Z"/>'), play: icon('<path d="M7 4.500l13 7.500l-13 7.500Z" fill="currentColor"/>'),
};

export function startApp(onvo) {
  document.body.classList.add('ready');
  $('#shared').innerHTML = SHARED;
  const app = $('#app'), store = makeStore(onvo), quietMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = createScene({ table: $('#table'), tiles: $('#tiles'), fx: $('#fx'), sound });
  const prefs = { char: 'pasha', tile: 'ivory', table: 'emerald', sound: true, lang: '', cfg: cleanCfg({}) }, stats = { wins: 0, games: 0, streak: 0 };
  let screen = 'home', view = null, demo = null, room = null, queue = [], running = false, epoch = 0, inset = { top: 0, right: 0, bottom: 0, left: 0 }, size = { w: innerWidth, h: innerHeight }, spots = [], result = null, over = '', mineSent = -1, drew = 0;
  const locale = () => prefs.lang || (/^ar/i.test(navigator.language ?? '') ? 'ar' : 'en');

  // ---------------------------------------------------------------- where everything stands
  function place() {
    const W = size.w, H = size.h, tall = H > W * 0.95, top = Math.max(inset.top, 8), left = inset.left, right = inset.right, bottom = Math.max(inset.bottom, 0), n = view?.players ?? 3, p = {}, seats = [];
    const rail = Math.round(clamp(Math.min(W, H) * 0.062, 15, 58));
    if (tall) {
      const A = clamp(W * 0.145, 44, 92), hu = clamp(Math.min((W - 16) / 7.9, H * 0.066), 24, 92), over = clamp(A * 0.36, 20, 30), up = over - 3, name = A * 0.42, foot = A + 10 + up + bottom, others = n - 1; // over: how high the name over a head is
      p.over = over;
      p.hand = { x: 8, w: W - 16, y: H - foot - hu * 2.2 - 6, h: hu * 2.2 };
      const y0 = top + up + A * 0.62 + rail, y1 = p.hand.y - rail - 30;
      p.box = { x: rail + 7, y: y0, w: W - 2 * (rail + 7), h: y1 - y0, rail, r: Math.min(W * 0.2, 120) };
      p.handU = hu; const pu = hu * 0.42;
      p.pile = { x: p.box.x + pu * 2.3, y: p.box.y + p.box.h - pu * 1.9, u: pu };
      const py = top + up + A + name + hu * 0.75;
      p.play = { x: p.box.x + 8, w: p.box.w - 16, y: py, h: p.box.y + p.box.h - pu * 3.2 - py };
      p.tray = { x: p.box.x + 10, w: p.box.w - 20, y: p.play.y + p.play.h * 0.36, h: p.play.h * 0.64 + pu * 2.6 };
      seats.push({ x: left + 10, y: H - A - 10 - bottom, a: A, way: 'row me' });
      for (let i = 0; i < others; i++) { const cx = others === 1 ? W / 2 : others === 2 ? W * (i ? 0.74 : 0.26) : W * [0.18, 0.5, 0.82][i]; seats.push({ x: cx - A / 2, y: top + 4 + up, a: A, way: 'col', wide: Math.min(W / others, 2 * Math.min(cx, W - cx)) - 6, fan: { x: cx, y: top + up + A + name + 6 + hu * 0.2, u: hu * 0.34, w: W / others * 0.72 } }); }
      p.say = { x: W / 2, y: p.hand.y - 19 - hu * 0.32 };
      p.corner = { x: W - right - 12, y: H - 12 - bottom }; p.menu = { x: W - right - 12, y: H - 12 - bottom };
    } else {
      const A = clamp(H * 0.108, 42, 96), hu = clamp(H * 0.086, 25, 88), tight = H < 520, over = clamp(A * 0.34, 19, 30), up = over - 3;
      p.handU = hu; p.over = over;
      const box = { x: left + rail + W * (tight ? 0.055 : 0.052), y: Math.max(rail + 8, top * 0.42 + rail), rail }; box.w = W - right - box.x - rail - W * (tight ? 0.055 : 0.052); box.h = H - bottom - hu * (tight ? 1.15 : 1.28) - rail * 0.7 - box.y; box.r = Math.min(box.h * 0.42, 240); p.box = box;
      const side = A * 2.9 + 24;
      p.hand = { x: left + side, w: W - left - right - 2 * side, y: H - bottom - hu * 2.12 - (tight ? 5 : 10), h: hu * 2.12 };
      const pu = hu * 0.52, py = top + up + (tight ? A * 0.62 : A * 0.86) + 8;
      p.pile = { x: box.x + pu * 2.4, y: box.y + box.h * 0.54, u: pu };
      const px = box.x + pu * 4.6; p.play = { x: px, w: W - 2 * px + (left - right), y: py, h: p.hand.y - 12 - (tight ? 4 : 26) - py };
      p.tray = { x: px, w: p.play.w, y: p.play.y + p.play.h * 0.1, h: p.play.h * 0.88 };
      const fan = { u: A * 0.33, w: n === 4 ? Math.min(A * 1.9, (W - left - right) / 2 - A * 4.5) : A * 1.9 };
      const y1 = top + 6 + up, y2 = Math.max(8, tight ? 6 : top * 0.2) + up, mx = W / 2 - A * (tight && W < 760 ? 0.85 : 1.5); // on a small lying phone the middle one stands beside ONVO's bar, not under it
      const spot = { tl: { x: left + 14, y: y1, a: A, way: 'row', fan: { ...fan, x: left + 14 + A * 2.75 + fan.w / 2, y: y1 + A * 0.52 } }, tr: { x: W - right - 14, y: y1, a: A, way: 'row flip', fan: { ...fan, x: W - right - 14 - A * 2.75 - fan.w / 2, y: y1 + A * 0.52 } }, mid: { x: mx, y: y2, a: A, way: 'row', fan: { ...fan, x: mx + A * 2.85 + fan.w * 0.42, y: y2 + A * 0.52, w: A * 2 } } };
      seats.push({ x: left + 14, y: H - bottom - A - 14, a: A, way: 'row me' }, ...(n === 2 ? [spot.mid] : n === 3 ? [spot.tl, spot.tr] : [spot.tl, spot.mid, spot.tr]));
      if (n === 2 || n === 4) { const m = seats[n === 2 ? 1 : 2], d = m.y + A + 4; if (d + 6 > p.play.y) { p.play.h -= d + 6 - p.play.y; p.play.y = d + 6; } }
      p.say = { x: W / 2, y: p.hand.y - (tight ? 13 : 22) - hu * 0.2 };
      p.corner = { x: W - right - 14, y: H - bottom - 14 }; p.menu = { x: W - right - 14, y: 0 };
    }
    p.boardU = p.handU * 0.92; p.messU = p.handU * 0.72;
    p.seats = seats.map((s, i) => ({ ...s, over: p.over, x0: s.x, y0: s.y, x: s.way.includes('flip') ? s.x - s.a / 2 : s.x + s.a / 2, y: s.y + s.a / 2, fan: s.fan ?? { x: W / 2, y: H, u: 20, w: 100 } }));
    spots = p.seats;
    app.classList.toggle('tall', tall); app.classList.toggle('tight', !tall && H < 520);
    app.style.setProperty('--top', top + 'px'); app.style.setProperty('--bottom', bottom + 'px'); app.style.setProperty('--h', H + 'px');
    const at = (sel, x, y) => { const e = $(sel); e.style.left = x + 'px'; e.style.top = y + 'px'; };
    at('#pile', p.pile.x, p.pile.y + p.pile.u * 1.55); at('#say', p.say.x, p.say.y);
    at('#corner', p.corner.x, p.corner.y);
    let dpr = clamp(devicePixelRatio || 1, 1, 2.5);
    while (W * H * dpr * dpr > 5.2e6 && dpr > 1) dpr = Math.max(1, dpr - 0.25);
    scene.resize(W, H, dpr, p);
    seatsDraw();
    fit();
  }

  // ---------------------------------------------------------------- the people around the table
  const moods = new Map();
  let faces = [];
  const seatAt = (s) => (view ? (s - Math.max(0, view.me) + view.players) % view.players : 0);
  const isMe = (s) => !!view && view.me === s;
  const nameOf = (s) => { const x = view.seats[s]; return x.name || (isMe(s) ? t('you') : NAMES[lang()][x.char]); }; // everybody has the name they have on ONVO
  const sideOf = (s) => (view.cfg.teams ? s % 2 : s);
  function seatsDraw() {
    const box = $('#seats');
    if (!view) { box.replaceChildren(); faces = []; return; }
    if (faces.length !== view.players) {
      box.replaceChildren();
      faces = Array.from({ length: view.players }, (_, s) => {
        const e = el('div', 'seat');
        e.innerHTML = `<button class="face" type="button"><span class="art"></span><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="base" cx="50" cy="50" r="47"/><circle class="run" cx="50" cy="50" r="47" pathLength="100"/></svg><i class="count"></i></button><b class="name"></b><div class="plate"><span class="score"><em></em><i></i></span></div><p class="bubble" hidden></p>`;
        $('.face', e).onclick = () => (isMe(s) ? popup('react') : popup('toss', s));
        box.append(e);
        return e;
      });
    }
    faces.forEach((e, s) => {
      const p = spots[seatAt(s)];
      if (!p) return;
      e.className = `seat ${p.way}${view.cfg.teams ? ' team' + sideOf(s) : ''}`;
      e.style.left = p.x0 + 'px'; e.style.top = p.y0 + 'px'; e.style.setProperty('--a', p.a + 'px'); e.style.setProperty('--n', p.over + 'px'); e.style.setProperty('--wide', (p.wide ?? p.a * 2.57) + 'px');
    });
    hud();
  }
  const shownScore = [];
  function hud() { // names, points, tiles left, whose turn
    if (!view) return;
    faces.forEach((e, s) => {
      const who = view.seats[s], face = $('.art', e), mood = who.away ? 'sleep' : moods.get(s)?.mood ?? (view.phase === 'play' && view.turn === s && !isMe(s) ? 'think' : 'calm'), key = who.char + mood;
      if (face.dataset.key !== key) { face.dataset.key = key; face.innerHTML = portrait(who.char, mood); }
      $('.name', e).textContent = nameOf(s);
      $('.face', e).setAttribute('aria-label', nameOf(s));
      $('.count', e).textContent = view.counts[s]; $('.count', e).classList.toggle('low', view.counts[s] === 1 && view.phase === 'play');
      const total = shownScore[sideOf(s)] ?? view.score[sideOf(s)];
      $('.score em', e).textContent = `${total}/${view.cfg.target} ${t('points')}`; $('.score i', e).style.setProperty('--k', clamp(total / view.cfg.target, 0, 1));
      e.classList.toggle('on', view.phase === 'play' && view.turn === s); e.classList.toggle('away', who.away);
    });
    $('#pile b').textContent = view.bones; $('#pile span').textContent = t('boneyard'); $('#pile').classList.toggle('none', !view.bones || view.cfg.mode === 'block' && !view.bones);
  }
  function mood(s, m, ms = 2200) {
    if (!view || s < 0) return;
    clearTimeout(moods.get(s)?.timer);
    moods.set(s, { mood: m, timer: setTimeout(() => { moods.delete(s); hud(); }, ms) });
    faces[s]?.classList.remove('hop'); void faces[s]?.offsetWidth; faces[s]?.classList.add('hop');
    hud();
  }
  function bubble(s, text, ms = 2600) {
    const b = faces[s] && $('.bubble', faces[s]);
    if (!b || !text) return;
    b.textContent = text; b.hidden = false; b.classList.remove('in'); void b.offsetWidth; b.classList.add('in');
    clearTimeout(b.timer); b.timer = setTimeout(() => (b.hidden = true), ms);
    sound.play('pop');
  }
  function timer() { // the ring around the face
    faces.forEach((e, s) => {
      const run = $('.run', e), on = view.phase === 'play' && view.turn === s && view.limit > 0 && view.left > 0;
      e.classList.toggle('timed', on);
      run.style.animation = 'none';
      if (on) { void run.getBoundingClientRect(); run.style.animation = `drain ${Math.max(view.limit, view.left)}ms linear ${-(Math.max(view.limit, view.left) - view.left)}ms forwards`; }
    });
  }
  const say = (text, cls = '') => { const e = $('#say'); if (e.textContent !== text) { e.textContent = text; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } e.dataset.kind = cls; };
  const seatPoint = (s) => { const p = spots[seatAt(s)]; return { x: p.x, y: p.y, size: p.a }; };

  // ---------------------------------------------------------------- the match, step by step
  function step(v, events) { queue.push([v, events]); run(); }
  async function run() {
    if (running) return;
    running = true;
    const mine = epoch;
    while (queue.length) {
      const [v, ev] = queue.shift();
      if (screen !== 'game') { if (!v) continue; go('game'); }
      const dealt = ev?.[0]?.t === 'deal';
      try { if (!ev || queue.length > 4 || document.hidden || !dealt && (!view || v.players !== view.players || v.me !== view.me)) await showNow(v); else await present(v, ev, () => mine !== epoch); } catch (e) { if (mine !== epoch) return; console.error(e); await showNow(v); }
      if (mine !== epoch) return;
      after(v);
    }
    running = false;
  }
  // Another game begins, or none: what is still being shown of the old one stops here
  function drop() { queue = []; epoch++; running = false; }
  async function showNow(v) {
    const other = !view || view.players !== v.players || view.me !== v.me;
    view = v; result = null; v.score.forEach((x, i) => (shownScore[i] = x)); shownScore.length = v.score.length;
    if (other) { faces = []; scene.snap(null); place(); } else hud(); // other chairs: nothing of the old table may stay
    scene.snap(v);
    if (v.phase !== 'play') openResult(v); else if (panelName === 'result') closePanel();
  }
  async function present(v, ev, gone) {
    scene.turn(null); say('');
    for (const e of ev) {
      if (e.auto && isMe(e.s)) toast(t('timeUp'));
      if (e.t === 'deal') {
        if (v.no === 1) taught = null;
        drew = 0; over = ''; if (panelName === 'result') closePanel(); result = null; moods.clear();
        const other = !view || view.players !== v.players || view.me !== v.me;
        view = { ...v, line: [], phase: 'play' }; v.score.forEach((x, i) => (shownScore[i] = x)); shownScore.length = v.score.length;
        if (other) { faces = []; scene.snap(null); place(); } else hud();
        const pair = v.no === 1 && v.cfg.teams && v.me >= 0;
        timer(); toast(pair ? t('with', { name: nameOf((v.me + 2) % 4) }) : v.no === 1 ? goalLine(v.cfg) : t('round', { n: v.no }));
        await scene.deal({ ...v, line: v.line }); if (gone()) return;
        if (pair) toast(goalLine(v.cfg)); else if (v.must !== null && !isMe(v.turn)) toast(t('turnOf', { name: nameOf(v.turn) }));
        chat('start', v.turn, 0.5);
      } else if (e.t === 'play') {
        view = v; hud(); timer();
        await scene.lay(v, e.s, e.tile, e.arm); if (gone()) return;
        scene.fresh(); drew = 0;
      } else if (e.t === 'draw') {
        view = v; drew++; hud(); timer();
        await scene.take(v, e.s, e.i); if (gone()) return;
        if (drew === 3) { mood(e.s, 'shock'); chat('draw', e.s, 0.7); } else if (drew === 6) mood(e.s, 'sad');
      } else if (e.t === 'pass') {
        view = v; hud(); timer();
        if (e.gone) { await wait(200); if (gone()) return; continue; }
        mood(e.s, 'angry'); sound.play('pass'); bubble(e.s, t('pass'), 1500); chat('pass', e.s, 0.25, 900);
        await wait(620); if (gone()) return;
      } else { view = v; await ending(v, gone); if (gone()) return; }
    }
  }
  const goalLine = (cfg) => t(cfg.teams ? 'goalLineTeam' : 'goalLine', { n: cfg.target });
  const bump = (s) => { const e = faces[s]; if (!e) return; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); };
  const tileName = (x) => `${R.lo(x)}-${R.hi(x)}`;
  async function ending(v, gone) { // the round is over: who won, who has what left
    const { w, how, pts } = v.last, mine = v.me >= 0 && sideOf(v.me) === w;
    timer(); hud();
    v.seats.forEach((_, s) => mood(s, w < 0 ? 'shock' : sideOf(s) === w ? 'laugh' : how === 'blocked' ? 'angry' : 'sad', 6000));
    await wait(how === 'blocked' ? 500 : 350); if (gone()) return;
    if (w >= 0) { sound.play(mine || v.me < 0 ? 'win' : 'lose'); if (mine || v.me < 0) { scene.confetti(v.phase === 'match' ? 190 : 80); } }
    if (v.phase === 'match' && v.me >= 0 && over !== `${v.no}.${v.n}`) { over = `${v.no}.${v.n}`; stats.games++; if (mine) { stats.wins++; stats.streak++; } else stats.streak = 0; store.set('stats', { ...stats }); }
    if (w >= 0) chat(v.phase === 'match' ? 'win' : pick(['win', 'score']), v.last.s, 0.9, 500);
    if (pts) { // the points fly to whoever won them
      await scene.score('+' + pts, scene.where('last') ?? { x: size.w / 2, y: size.h / 2 }, seatPoint(v.last.s), true); if (gone()) return;
      shownScore[w] = v.score[w]; sound.play('coin'); v.seats.forEach((_, s) => sideOf(s) === w && bump(s)); hud();
    }
    await wait(pts ? 450 : 900); if (gone()) return;
    openResult(v);
  }
  let taught = null; // the turn in which this match explained what to press. Everybody knows it after that, so later turns only say whose turn it is
  const turnText = (v) => { taught ??= v.n; return v.must !== null ? t('mustStart', { t: tileName(v.must) }) : t(taught === v.n ? 'firstTurn' : 'yourTurn'); };
  function after(v) { // what I can do now
    view = v; v.score.forEach((x, i) => (shownScore[i] = x)); hud(); timer();
    if (queue.length) return;
    if (v.wait) { if (!panelName || panelName === 'result') openWait(); } else if (panelName === 'wait') closePanel();
    const my = v.phase === 'play' && !v.wait && v.turn === v.me && v.me >= 0, moves = my ? R.moves(v.hand, v.line, v.must) : [];
    const draw = my && !moves.length && v.cfg.mode !== 'block' && v.bones > 0;
    scene.openTray(draw); scene.turn(my && !draw ? moves : null);
    app.classList.toggle('drawing', draw);
    if (v.phase !== 'play' || v.wait) return say('');
    if (v.me < 0) return say(t(v.players < 4 && !v.cfg.teams ? 'watching' : 'watchFull'));
    if (draw) return say(t('drawNow'), 'draw');
    if (my) { if (v.n !== mineSent) sound.play('turn'); mineSent = v.n; return say(!moves.length ? t('passing') : turnText(v), 'mine'); }
    say(t('turnOf', { name: nameOf(v.turn) }));
  }
  const act = (a) => (room?.inRoom ? room.act(a, view.n) : demo?.act(view.me, a, view.n) || step(demo.view(0), null));
  scene.on({
    play(tile, arm) { if (!view || view.turn !== view.me || running && queue.length) return; say(''); scene.commit(tile, arm, [...view.line, [tile, arm, view.me]]); scene.turn(null); act({ t: 'play', tile, arm }); },
    draw(i) { if (view?.turn === view?.me) act({ t: 'draw', i }); },
    pick(tile, why) { if (why === 'no') { sound.play('no'); say(t('noFit'), 'no'); } else if (why === 'wait') { if (view?.phase === 'play' && view.turn !== view.me && view.me >= 0) say(t('wait')); } else if (view?.turn === view?.me && view?.phase === 'play') say(tile === null ? turnText(view) : t('pickEnd'), 'mine'); },
  });

  // ---------------------------------------------------------------- talk, faces, flying tomatoes
  function react(s, { k, x, to }) { // shows a reaction, mine or that of somebody else
    if (!view || !view.seats[s]) return;
    if (k === 'mood' && ['happy', 'laugh', 'sad', 'angry', 'shock', 'wink', 'sleep', 'cool'].includes(x)) { mood(s, x, 3000); sound.play('pop'); }
    if (k === 'say') bubble(s, typeof x === 'number' ? t('phrases')[x] : saying(...String(x).split('.')));
    if (k === 'toss' && Object.hasOwn(THINGS, x) && view.seats[to] && to !== s) { const b = seatPoint(to); scene.toss(x, seatPoint(s), b, b.size).then(() => { mood(to, { tomato: 'angry', slipper: 'shock', rose: 'happy', tea: 'cool' }[x], 3000); if (view?.seats[to] && (x === 'tomato' || x === 'slipper')) bubble(to, saying(view.seats[to].char, 'hit')); }); }
  }
  function send(s, what) { react(s, what); if (room?.inRoom) room.fun(s, what); }
  // The characters have a mind of their own: now and then they say something. The host's device picks when, so everybody reads the same
  function chat(what, s, chance, delay = 250) { if ((room?.inRoom ? room.state.hosting : demo) && view.seats[s] && !view.seats[s].away && Math.random() < chance) setTimeout(() => view?.seats[s] && send(s, { k: 'say', x: `${view.seats[s].char}.${what}` }), delay); }
  let calmUntil = 0;
  function mine(what) { if (view?.me >= 0 && performance.now() > calmUntil) { calmUntil = performance.now() + 700; send(view.me, what); } popup(null); }
  function popup(kind, to) {
    const p = $('#popup'), same = !p.hidden && p.dataset.kind === kind + (to ?? '');
    p.hidden = true; p.replaceChildren();
    if (!kind || same || !view || view.me < 0) return;
    p.dataset.kind = kind + (to ?? ''); p.className = kind;
    if (kind === 'toss') { p.append(el('h3', '', `${t('throwAt')} ${nameOf(to)}`)); for (const x of Object.keys(THINGS)) { const b = el('button'); b.type = 'button'; b.innerHTML = THINGS[x]; b.setAttribute('aria-label', x); b.onclick = () => mine({ k: 'toss', x, to }); p.append(b); } }
    if (kind === 'react') for (const m of ['laugh', 'happy', 'wink', 'cool', 'shock', 'sad', 'angry', 'sleep']) { const b = el('button'); b.type = 'button'; b.innerHTML = portrait(view.seats[view.me].char, m); b.setAttribute('aria-label', m); b.onclick = () => mine({ k: 'mood', x: m }); p.append(b); }
    if (kind === 'talk') t('phrases').forEach((text, i) => { const b = el('button', '', text); b.type = 'button'; b.onclick = () => mine({ k: 'say', x: i }); p.append(b); });
    p.hidden = false; p.style.left = p.style.top = '0px';
    const box = { width: p.offsetWidth, height: p.offsetHeight }, from = kind === 'toss' ? seatPoint(to) : isTouchMe(kind);
    p.style.left = clamp(from.x - box.width / 2, 8, size.w - box.width - 8) + 'px';
    p.style.top = clamp(from.y > size.h / 2 ? from.y - from.size / 2 - box.height - 10 : from.y + from.size / 2 + 12, 8, size.h - box.height - 8) + 'px';
    sound.play('press'); $('button', p)?.focus({ preventScroll: true });
  }
  const isTouchMe = (kind) => { const r = $(kind === 'talk' ? '#talk' : '#react').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, size: r.width }; };
  addEventListener('pointerdown', (e) => { sound.wake(); if (!$('#popup').hidden && !e.target.closest('#popup,.face,#react,#talk')) popup(null); }, true);

  // ---------------------------------------------------------------- panels over the table
  let panelName = '', before = null;
  function openPanel(name, fill, { wide = false, tight = true } = {}) {
    const p = $('#panel');
    if (!panelName) before = document.activeElement;
    panelName = name; popup(null);
    p.className = name + (wide ? ' wide' : ''); p.replaceChildren(); p.scrollTop = 0; p.hidden = false; app.classList.add('covered');
    fill(p); p.focus({ preventScroll: true });
  }
  function closePanel() { if (!panelName) return; const was = panelName; panelName = ''; clearInterval(count); $('#panel').hidden = true; app.classList.remove('covered'); before?.isConnected && before.focus({ preventScroll: true }); if (screen === 'home') homeDraw(); else if (view?.wait && was !== 'wait' && !queue.length) openWait(); }
  const button = (cls, html, fn) => { const b = el('button', cls); b.type = 'button'; b.innerHTML = html; b.onclick = () => { sound.play('press'); fn(b); }; return b; };
  const closer = (fn = closePanel) => { const b = button('x', ICONS.close, fn); b.setAttribute('aria-label', t('close')); return b; };
  const txt = (key, vars) => { const s = document.createElement('span'); s.textContent = t(key, vars); return s.outerHTML; };
  function mini(tile, px, face = scene.set) { const k = tilePicture(face, tile, 0), c = canvas(px * 2, px * 4); c.style.width = px + 'px'; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, c.width, c.height); c.className = 'mini'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', tile === null ? '' : tileName(tile)); return c; }

  function openRules() {
    openPanel('rules', (p) => {
      p.append(closer(), el('h2', '', t('rules')));
      const list = el('div', 'list');
      t('howTo').forEach(([head, body], i) => { const s = el('section'), h = el('h3'); h.append(el('b', 'nr', String(i + 1)), head); s.append(h, el('p', '', body)); if (example[i]) s.append(example[i]()); list.append(s); });
      const more = el('section'); more.append(el('h3', '', t('extra')[0]), ...t('extra').slice(1).map((x) => el('p', 'dot', x))); list.append(more);
      p.append(list);
    }, { wide: true });
  }
  const row = (...tiles) => { const d = el('div', 'example'); for (const x of tiles) if (typeof x === 'string') d.append(el('b', '', x)); else { const [n, turn] = x, k = tilePicture(scene.set, n, turn), c = canvas(k.width, k.height), lying = turn % 2; c.getContext('2d').drawImage(k, 0, 0); c.style.width = (lying ? 60 : 30) + 'px'; d.append(c); } return d; };
  const drawn = (html, cls = '') => { const d = el('div', 'example ' + cls); d.innerHTML = html; return d; };
  const who = (c) => `<span class="who">${portrait(c, 'happy')}</span>`, four = ['pasha', 'rusty', 'zizo', 'hoot'].map(who);
  const PICS = { alone: () => `<span class="pic apart">${four.join('')}</span>`, teams: () => `<span class="pic"><span class="two team0">${four[0]}${four[1]}</span><b class="vs">VS</b><span class="two team1">${four[2]}${four[3]}</span></span>` };
  const example = {
    0: () => row([36, 3], [66, 0], [46, 1], [24, 1]), 1: () => row([null, 0], [null, 0], [null, 0], '→', [46, 0]), 2: () => row([15, 0], [34, 0], '1 + 5 + 3 + 4 = 13'),
    3: () => drawn(`<span class="meter"><i></i><b>50</b></span>${ICONS.crown}`, 'win'), 5: () => drawn(PICS.teams(), 'ways'),
  };

  function openStyle() {
    openPanel('style', (p) => {
      const draw = () => {
        const top = p.scrollTop; p.replaceChildren(closer(), el('h2', '', t('style')));
        const group = (key, cls) => { const s = el('fieldset', 'swatches ' + cls), l = el('legend', '', t(key)); s.append(l); p.append(s); return s; };
        const opt = (box, on, label, art, fn) => { const b = button('swatch' + (on ? ' on' : ''), '', () => { fn(); savePrefs(); draw(); }); b.setAttribute('aria-pressed', on); b.append(art, el('span', '', label)); box.append(b); };
        const people = group('yourBuddy', 'faces');
        for (const c of CHARS) { const a = el('div', 'art'); a.innerHTML = portrait(c, c === prefs.char ? 'happy' : 'calm'); opt(people, c === prefs.char, NAMES[lang()][c], a, () => { prefs.char = c; room?.change(); }); }
        const sets = group('tiles', 'sets');
        for (const s of TILES) { const d = el('div', 'pair'), set = (small[s.id] ??= bakeSet(s, 60)); d.append(mini(56, 30, set), mini(null, 30, set)); opt(sets, s.id === prefs.tile, lookName('tiles', s.id), d, () => { prefs.tile = s.id; looks(); }); }
        const tables = group('table', 'tables');
        for (const s of TABLES) { const d = el('div', 'felt'); d.style.cssText = `--felt:${css(s.felt)};--deep:${css(s.deep)};--wood:${css(s.wood)};--dark:${css(s.dark)};--gold:${css(s.gold)};--floor:${css(s.floor)}`; opt(tables, s.id === prefs.table, lookName('tables', s.id), d, () => { prefs.table = s.id; looks(); }); }
        p.scrollTop = top;
      };
      draw();
    }, { wide: true });
  }
  const small = {};
  const looks = () => scene.look(byId(TILES, prefs.tile), byId(TABLES, prefs.table));

  function openMenu() {
    openPanel('menu', (p) => {
      const inRoom = room?.inRoom, host = inRoom && room.state.hosting;
      p.append(closer(), el('h2', '', t('menu')), button('main', ICONS.play + txt('back'), closePanel), button('plain', ICONS.brush + txt('style'), openStyle), button('plain', ICONS.book + txt('rules'), openRules));
      const both = el('div', 'both'); both.append(soundButton(), langButton(openMenu)); p.append(both);
      if (host) p.append(button('plain red', ICONS.home + txt('endForAll'), () => { closePanel(); room.lobby(); }));
    });
  }
  const soundButton = () => { const b = button('plain', '', () => { prefs.sound = !prefs.sound; sound.setSound(prefs.sound); draw(); savePrefs(); sound.play('press'); }), draw = () => { b.innerHTML = (prefs.sound ? ICONS.sound : ICONS.mute) + txt('sound'); b.setAttribute('aria-pressed', prefs.sound); b.classList.toggle('off', !prefs.sound); }; draw(); return b; };
  const langButton = (again) => button('plain', ICONS.globe + txt('language'), () => { prefs.lang = lang() === 'ar' ? 'en' : 'ar'; savePrefs(); words(); again(); });

  function openWait() { // too few people are left: the match stands still until somebody comes
    $('#toast').classList.remove('in'); // this window says it already
    openPanel('wait', (p) => {
      const names = view.seats.filter((x, s) => x.away && !isMe(s)), host = !room?.inRoom || room.state.hosting, crew = el('div', 'crew');
      crew.innerHTML = names.map((x) => portrait(x.char, 'sleep', { round: false })).join('');
      p.append(crew, el('h2', '', names.length === 1 ? t('waitOne', { name: names[0].name || NAMES[lang()][names[0].char] }) : t('waitMany')), el('p', 'why', t('waitInfo')));
      const foot = el('footer');
      if (onvo?.openRoom) foot.append(button('main', ICONS.friends + txt('invite'), () => onvo.openRoom()));
      if (host) foot.append(button('plain', ICONS.home + txt('toLobby'), () => { closePanel(); room?.lobby(); }));
      p.append(foot);
    });
  }

  // ---------------------------------------------------------------- the end of a round and of a match
  let count = 0;
  function openResult(v) {
    result = v;
    const { w, how, s: who, pts, hands, sums } = v.last, match = v.phase === 'match', mine = v.me >= 0 && sideOf(v.me) === w, winner = who >= 0 ? nameOf(who) : '';
    openPanel('result', (p) => {
      p.classList.toggle('match', match); p.classList.toggle('won', mine);
      const head = el('header'), team = v.cfg.teams;
      const title = w < 0 ? t('tie') : match ? (team ? t(mine ? 'teamWon' : 'otherWon') : mine ? t('youWon') : t('matchWon', { name: winner })) : team ? t(mine ? 'teamRound' : 'otherRound') : mine ? t('youRound') : t('roundWon', { name: winner });
      if (w >= 0) { const f = el('div', 'hero'); f.innerHTML = portrait(v.seats[who].char, 'laugh', { round: false }); if (match) f.insertAdjacentHTML('beforeend', `<span class="crown">${ICONS.crown}</span>`); head.append(f); }
      head.append(el('h2', '', title), el('p', 'why', t(w < 0 ? 'tieInfo' : how === 'blocked' ? 'blocked' : 'out')));
      if (pts) head.append(el('p', 'gain', t(how === 'blocked' ? 'gainBlocked' : 'gain', { p: pointsOf(pts) })));
      p.append(head);
      const list = el('div', 'rows'), order = v.seats.map((_, i) => i).sort((a, b) => (sideOf(b) === w) - (sideOf(a) === w) || v.score[sideOf(b)] - v.score[sideOf(a)] || sideOf(a) - sideOf(b));
      for (const s of order) {
        const r = el('div', 'row' + (sideOf(s) === w ? ' best' : '') + (isMe(s) ? ' me' : '') + (team ? ' team' + sideOf(s) : '')), f = el('div', 'pic'), left = el('div', 'left'), first = !team || order.find((x) => sideOf(x) === sideOf(s)) === s;
        f.innerHTML = portrait(v.seats[s].char, w < 0 ? 'shock' : sideOf(s) === w ? 'happy' : 'sad');
        const many = hands[s].length, px = clamp(210 / Math.max(1, many) - 3, 9, 19); for (const x of hands[s]) left.append(mini(x, px));
        left.append(many ? el('small', '', `= ${sums[s]}`) : el('em', '', '✓'));
        const n = el('div', 'nums'); if (first) n.append(el('b', '', String(v.score[sideOf(s)])), el('small', '', v.score[sideOf(s)] < v.cfg.target ? t('ofGoal', { n: v.cfg.target }) : t('points')));
        if (first && sideOf(s) === w && pts) n.append(el('i', 'plus', '+' + pts));
        const bar = el('span', 'bar'); bar.style.setProperty('--k', clamp(v.score[sideOf(s)] / v.cfg.target, 0, 1));
        const mid = el('div', 'mid'); const name = el('strong', '', nameOf(s)); if (isMe(s) && v.seats[s].name) name.append(el('em', 'self', t('you'))); mid.append(name, left, bar);
        r.append(f, mid, n); list.append(r);
      }
      p.append(list);
      const foot = el('footer'), host = !room?.inRoom || room.state.hosting;
      if (match) {
        if (mine) foot.append(el('p', 'streak', stats.streak > 1 ? t('streak', { n: stats.streak }) : t('wins', { n: stats.wins })));
        if (host) foot.append(button('main', ICONS.play + txt('again'), () => { closePanel(); if (room?.state.ready) room.start(); else room?.lobby(); }), button('plain', ICONS.friends + txt('toLobby'), () => { closePanel(); room?.lobby(); }));
        else foot.append(el('p', 'note', t('waitHost', { name: room.state.hostName })));
      } else {
        const note = el('p', 'note'), end = Date.now() + (v.left || 9000), tell = () => (note.textContent = t('nextIn', { n: Math.max(1, Math.ceil((end - Date.now()) / 1000)) })); tell(); clearInterval(count); count = setInterval(tell, 250); foot.append(note);
        if (host) foot.append(button('main', txt('next') + ICONS.play, () => (room?.referee ?? demo)?.nextRound()));
      }
      p.append(foot);
    });
  }

  // ---------------------------------------------------------------- the first screen, and the table with friends
  function homeDraw() {
    const h = $('#home'), st = room?.inRoom ? room.state : null, top = h.scrollTop, kind = st ? 'lobby' : 'first', again = h.dataset.kind === kind;
    h.className = (st ? 'lobby' : '') + (again ? ' again' : ''); h.dataset.kind = kind;
    h.replaceChildren();
    const logo = el('h1'); logo.setAttribute('aria-label', t('title'));
    const word = lang() === 'ar' ? ['دومينو'] : ['DO', 'MI', 'NO'], under = lang() === 'ar' ? 'الصحاب' : 'BUDDIES';
    logo.innerHTML = `<span class="blocks" aria-hidden="true">${word.map((x) => `<span class="block${x.length > 2 ? ' one' : ''}">${x.length > 2 ? `<i>${x}</i>` : [...x].map((c) => `<i>${c}</i>`).join('')}</span>`).join('')}</span><span class="under" aria-hidden="true">${under}</span>`;
    const parade = el('div', 'parade'); parade.setAttribute('aria-hidden', 'true');
    const crew = [prefs.char, ...CHARS.filter((c) => c !== prefs.char)].slice(0, 4), order = [crew[1], crew[0], crew[2], crew[3]];
    parade.innerHTML = order.map((c, i) => `<span style="--i:${i}">${portrait(c, ['happy', 'laugh', 'cool', 'wink'][i], { round: false })}</span>`).join('');
    const card = el('div', 'card'), go = el('div', 'go');
    if (st) lobby(card, go, st);
    else { // alone: how it works, and the way to the others
      const steps = el('ol', 'steps');
      t('steps').forEach((text, i) => { const li = el('li'), a = el('span', 'pic'); a.append(...[[mini(null, 22), mini(66, 22), mini(null, 22)], [...['rusty', 'mei', 'bruno'].map((c) => { const f = el('span', 'who'); f.innerHTML = portrait(c, 'happy'); return f; })], [mini(16, 22), mini(66, 22), mini(56, 22)]][i]); li.append(a, el('strong', '', `${i + 1}. ${text}`)); steps.append(li); });
      card.append(steps);
      if (onvo?.openRoom) go.append(button('main big', ICONS.friends + txt('online'), () => onvo.openRoom()), el('p', 'note', t('onlineInfo')));
      else go.append(el('p', 'note', t('onlyOnvo')));
      if (stats.wins) go.append(el('p', 'note won', t('wins', { n: stats.wins })));
    }
    card.append(go);
    const foot = el('nav'); foot.append(button('plain', ICONS.brush + txt('style'), openStyle), button('plain', ICONS.book + txt('rules'), openRules), soundButton(), langButton(homeDraw));
    const main = el('div', 'inner'), stack = el('div', 'stack'); stack.append(parade, card);
    main.append(logo, stack, foot); h.append(main);
    fit();
    h.scrollTop = top;
  }
  // The lobby gets smaller until everything is there in one look; on a small phone everything up to the big button
  function fit() {
    const h = $('#home'), go = $('.go', h), low = size.h > size.w && size.h < 720; if (screen !== 'home' || !go) return;
    for (const k of h.className.includes('lobby') ? [1, 0.94, 0.88, 0.82, 0.76, 0.7, 0.64] : [1]) { h.style.setProperty('--k', k); if ((low ? go.getBoundingClientRect().bottom + 14 <= size.h : h.scrollHeight <= h.clientHeight) && h.scrollWidth <= h.clientWidth && $$('.pick', h).every((x) => x.scrollWidth <= x.clientWidth)) break; }
  }
  // The lobby asks one simple thing after the other. The host answers; the others see what was chosen, and everybody can choose a friend
  let mateWas = null;
  function lobby(card, go, st) {
    const may = st.hosting, cfg = st.cfg, { teams } = cfg, set = (part) => { prefs.cfg = cleanCfg({ ...cfg, ...part }); savePrefs(); room.set(part); };
    const invite = onvo.openRoom ? () => onvo.openRoom() : null;
    const nameIn = (x) => x.name || (x.me ? t('you') : '…'), me = st.people.find((x) => x.me), missing = (teams ? 4 : 2) - st.count;
    let nr = 0;
    const ask = (cls, key, ...inside) => { const s = el('section', 'ask ' + cls), h = el('h3'); if (may) h.append(el('b', 'nr', String(++nr))); h.append(t(key)); s.append(h, ...inside.filter(Boolean)); return s; };
    const cards = (cls, list, now) => { const d = el('div', 'cards ' + cls); for (const [value, html, part] of list) { const b = button('way' + (value === now ? ' on' : ''), html, () => set(part)); b.setAttribute('aria-pressed', value === now); d.append(b); } return d; };
    const words = (a, b) => `<strong>${t(a)}</strong><small>${t(b)}</small>`;
    // ---- a chair: somebody, or a free one
    const chair = (x, { pick, mate } = {}) => {
      const d = el(!x && invite ? 'button' : 'div', 'guest' + (x ? '' : ' free') + (mate ? ' mate' : '')), f = el('div', 'pic');
      f.innerHTML = x ? portrait(x.char ?? 'pasha', x.me || mate ? 'happy' : 'calm') : '+';
      d.append(f, el('span', '', x ? nameIn(x) : invite ? t('inviteShort') : t('empty')));
      if (x?.host) d.insertAdjacentHTML('beforeend', `<i class="host">${ICONS.crown}</i>`);
      if (pick) { const b = button('pick', txt('playWith'), () => room.pair(x.o)); b.setAttribute('aria-label', t('pickPartner', { name: nameIn(x) })); d.append(b); }
      if (mate) d.append(el('em', '', t('withYou')));
      if (x?.me && x.name) d.append(el('em', 'self', t('you')));
      if (!x && invite) { d.type = 'button'; d.onclick = () => { sound.play('press'); invite(); }; }
      return d;
    };
    const how = may && ask('how', 'how', cards('', [[false, PICS.alone() + words('alone', 'aloneInfo'), { teams: false }], [true, PICS.teams() + words('teams', 'teamsInfo'), { teams: true }]], teams));
    let people;
    if (teams && me?.place >= 0) {
      const at = (i) => st.people.find((x) => x.place === i % 4), mate = at(me.place + 2), others = [at(me.place + 1), at(me.place + 3)], choose = others.some(Boolean), mine = me.place % 2;
      const box = (cls, key, ...two) => { const e = el('section', 'team ' + cls), d = el('div'); d.append(...two); e.append(el('h4', '', t(key)), d); return e; };
      const open = () => { const d = el('div', 'guest open'); d.append(el('div', 'pic', '?'), el('span', '', t('pickFriend'))); return d; };
      const mineBox = box('team' + mine, 'myTeam', chair(me), mate ? chair(mate, { mate: true }) : choose ? open() : chair(null)), pair = el('div', 'duo');
      if (mate && mateWas !== null && mateWas !== mate.o) mineBox.classList.add('new');
      mateWas = mate?.o ?? '';
      pair.append(mineBox, el('b', 'vs', 'VS'), box('team' + (1 - mine), 'otherTeam', ...others.map((x) => chair(x, { pick: !!x }))));
      people = ask('people', 'pickTitle', el('p', 'help' + (mate ? ' done' : ''), mate ? t('pairNow', { name: nameIn(mate) }) + (choose ? ' ' + t('pairOther', { b: t('playWith') }) : '') : t(choose ? 'pairHow' : 'pairAlone', { b: t('playWith') })), pair);
    } else { mateWas = null; const d = el('div', 'around'); for (let i = 0; i < 4; i++) d.append(chair(st.people[i])); people = ask('people', 'people', d); }
    const left = el('div', 'side'), right = el('div', 'side'); left.append(...[how, people].filter(Boolean));
    if (may) {
      const stuck = cards('stuck', R.MODES.map((m) => [m, '<span class="pic"></span>' + words(m + 'Way', m + 'WayInfo'), { mode: m }]), cfg.mode);
      $$('.pic', stuck).forEach((x, i) => (i ? (x.innerHTML = ICONS.skip) : x.append(mini(null, 15), mini(null, 15), mini(35, 15))));
      right.append(
        ask('goal', teams ? 'goalTeam' : 'goal', cards('three', [[50, 'short'], [100, 'middle'], [150, 'long']].map(([n, k]) => [n, `<strong><b>${n}</b> ${t('points')}</strong><small>${t(k)}</small>`, { target: n }]), cfg.target), el('p', 'help', t('pointsHow'))),
        ask('nofit', 'stuck', stuck));
    } else { const list = el('ul', 'chosen'); for (const [icon, text] of [[ICONS.friends, t(teams ? 'teams' : 'alone')], [ICONS.crown, goalLine(cfg)], [cfg.mode === 'draw' ? ICONS.pile : ICONS.skip, t(cfg.mode + 'Line')]]) { const li = el('li'); li.innerHTML = icon; li.append(el('span', '', text)); list.append(li); } right.append(ask('game', 'theGame', list)); }
    card.append(left, right);
    // ---- one clear thing to press
    if (may && missing <= 0) { const b = button('main big start', ICONS.play + txt('startRoom'), () => room.start()); b.disabled = st.connection !== 'connected'; go.append(b); }
    else if (may) { go.append(el('p', 'note', t('need')[missing])); if (invite) go.append(button('main big', ICONS.friends + txt('invite'), invite)); }
    else go.append(el('p', 'note', st.connection === 'joining' ? t('joining') : t('waitHost', { name: st.hostName || '…' })));
    if (invite && st.people.length < 4 && (!may || missing <= 0)) go.append(button('plain', ICONS.friends + txt('invite'), invite));
  }
  const toast = (text) => { const e = $('#toast'); e.textContent = text; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); };

  function go(to) {
    if (screen === to) return;
    screen = to; app.dataset.screen = to; popup(null);
    if (to === 'home') { view = null; faces = []; drop(); scene.snap(null); seatsDraw(); say(''); homeDraw(); }
    place();
  }
  // ---------------------------------------------------------------- the room
  let shownRoom = '';
  const enter = () => makeRoom(onvo, { store, me: () => ({ char: prefs.char }), settings: () => prefs.cfg, changed: roomChanged, step, fun: react, notice: (k, name) => screen === 'game' && toast(t(k, { name })) });
  function roomChanged() {
    if (!room) return;
    const st = room.state, inRoom = room.inRoom;
    if (inRoom && demo) { demo.stop(); demo = null; view = null; drop(); closePanel(); go('home'); }
    const veil = !inRoom ? '' : st.connection === 'reconnecting' ? t('reconnecting') : st.hostAway && !st.hosting ? t('hostAway') : '';
    $('#veil').textContent = veil; $('#veil').classList.toggle('on', !!veil);
    const mark = JSON.stringify([inRoom, st, lang()]);
    if (mark === shownRoom) return;
    const was = shownRoom ? JSON.parse(shownRoom) : null; shownRoom = mark;
    if (inRoom && st.stage !== 'game' && screen === 'game') { closePanel(); drop(); go('home'); }
    if (!inRoom && was?.[0]) { closePanel(); drop(); if (screen === 'game') go('home'); }
    if (screen === 'home' && !panelName) homeDraw();
  }

  // ---------------------------------------------------------------- keys, words, start
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!$('#popup').hidden) popup(null); else if (panelName && panelName !== 'result') closePanel(); else if (screen === 'game' && !panelName) openMenu(); return; }
    if (panelName === 'result' || panelName) { if (e.key === 'Tab') { const f = $$('button:not(:disabled)', $('#panel')); if (f.length) { const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus(); } } } return; }
    if (screen !== 'game' || !view || e.target.closest?.('button') && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (view.turn !== view.me || view.phase !== 'play') return;
    if (app.classList.contains('drawing')) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act({ t: 'draw', i: 0 }); } return; }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const x = scene.choose(e.key === 'ArrowRight' ? 1 : -1); if (x !== null) say(tileName(x) + (scene.picked.arms.length > 1 ? ` · 1–${scene.picked.arms.length}` : ''), 'mine'); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (scene.picked) scene.confirm(0); else scene.choose(1); }
    if (/^[1-4]$/.test(e.key) && scene.picked && +e.key <= scene.picked.arms.length) scene.confirm(+e.key - 1);
  });
  function words() {
    setLang(locale()); document.documentElement.lang = lang(); document.documentElement.dir = lang() === 'ar' ? 'rtl' : 'ltr'; document.title = t('title');
    for (const [id, i, k] of [['react', 'smile', 'react'], ['talk', 'talk', 'talk'], ['menu', 'menu', 'menu']]) { const b = $('#' + id); b.innerHTML = ICONS[i]; b.setAttribute('aria-label', t(k)); b.title = t(k); }
    if (screen === 'home') homeDraw(); else { hud(); if (view) after(view); }
  }
  $('#react').onclick = () => popup('react'); $('#talk').onclick = () => popup('talk'); $('#menu').onclick = () => { sound.play('press'); openMenu(); };
  const savePrefs = () => store.set('prefs', { ...prefs, v: 1 });
  const measure = () => { const r = app.getBoundingClientRect(); if (r.width && (Math.abs(r.width - size.w) > 0.5 || Math.abs(r.height - size.h) > 0.5)) { size = { w: r.width, h: r.height }; place(); } };
  new ResizeObserver(measure).observe(app);
  scene.calm(quietMotion.matches); quietMotion.addEventListener?.('change', () => scene.calm(quietMotion.matches));
  if (onvo) room = enter();
  setLang(locale()); looks(); measure(); place(); words(); if (room) room.change();
  (async () => {
    const [p, s] = await Promise.all(['prefs', 'stats'].map((k) => store.get(k).catch(() => null)));
    if (p?.v === 1) { Object.assign(prefs, { char: CHARS.includes(p.char) ? p.char : prefs.char, tile: byId(TILES, p.tile).id, table: byId(TABLES, p.table).id, sound: p.sound !== false, lang: ['ar', 'en'].includes(p.lang) ? p.lang : '', cfg: cleanCfg(p.cfg) }); sound.setSound(prefs.sound); looks(); }
    for (const k of ['wins', 'games', 'streak']) if (Number.isSafeInteger(s?.[k])) stats[k] = s[k];
    words(); room?.change(); api.loaded = true;
  })();
  document.fonts?.ready.then(() => { if (screen === 'home') homeDraw(); });

  const api = {
    loaded: false,
    viewport(v) { inset = { top: v.insets.top, right: v.insets.right, bottom: v.insets.bottom, left: v.insets.left }; const r = app.getBoundingClientRect(); size = { w: r.width || v.width, h: r.height || v.height }; place(); },
    focus() {}, sound(on) { sound.allowSound(on); }, change() { room?.change(); }, event(from, m) { room?.event(from, m); },
    // For the tests
    scene, onvo, get view() { return view; }, get demo() { return demo; }, get room() { return room; }, get busy() { return running || queue.length > 0; }, get prefs() { return prefs; }, get spots() { return spots; },
    // For tools/cover.mjs: a tile and a face to draw with, and another look
    pic(n, turn, size) { const k = tilePicture(scene.set, n, turn), c = canvas(k.width, k.height); c.getContext('2d').drawImage(k, 0, 0); c.style.width = size * (turn % 2 ? 2 : 1) + 'px'; c.style.display = 'block'; return c; },
    face: (id, mood) => portrait(id, mood, { round: false }), style(tile, table) { Object.assign(prefs, { tile, table }); looks(); },
    load(match) { // a table without others, only to look at a moment of a match
      demo?.stop(); drop(); closePanel();
      const seats = Array.from({ length: match.players }, (_, i) => ({ name: '', char: CHARS[i], key: String(i), away: false })), mine = (demo = makeReferee({ cfg: match.cfg, seats, match, step: (events) => step(mine.view(0), events) }));
      go('game'); step(mine.view(0), null); mine.begin();
    },
  };
  return api;
}
void SPOTS;
