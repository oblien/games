// The match on screen: clock and score, health, hats, abilities, crosshair, the sentence, name tags, pointers, feed, banners, defeat card, hecklers.
// Reads one ViewState per frame and writes to the page only what changed. Rules of the texts are in logic.js.
import { Vector3 } from 'three';
import { CFG, FLAG, TEAMS } from '../config.js';
import { FAIR_BOW, HERO, HEROES, SPECIAL } from '../data/heroes.js';
import { HATS, hatValue } from '../data/hats.js';
import { DECREES, FESTIVAL, MODES } from '../data/modes.js';
import { sweep } from '../sim/collide.js';
import { createDamage } from './damage.js';
import { clear, cssVar, fill, flag, h, html, kick, move, pool, show, text } from './dom.js';
import { crest, hatIcon, heroFace, icon, king } from './icons.js';
import { HINT, archer, arrowComing, boardRows, colorOf, createHints, defeatCard, feedLine, lootOf, nameOf, phaseBanner, ranking, secondsLeft, sentence, skillOf, standOf, teamOf, ultOf } from './logic.js';
import { T, clock, plural, say } from './strings.js';

const TAU = Math.PI * 2, wrapAngle = (a) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const EMOTE = { laugh: 'smile', wow: 'star', angry: 'boom', love: 'heart' };

/**
 * @param {HTMLElement} layer the hud layer of the stage
 * @param {{client:any, view:any, settings:any, act:(name:string,data?:any)=>void, sound:(name:string)=>void, onHints:(done:any)=>void, openLobby:()=>void, still:boolean}} parts
 */
export function createHud(layer, { client, view, settings, act, sound, onHints, openLobby, still }) {
  const el = {}, keep = (name, node) => (el[name] = node);
  const part = (name, ...children) => keep(name, h('div.ar-' + name, {}, ...children));

  // ---- parts -------------------------------------------------------------------------------------------------------
  const tags = pool(8, () => {
    const t = { crest: h('i'), name: h('b'), bar: h('u'), say: h('em', { hidden: true }) };
    t.node = h('div.ar-tag', { hidden: true }, t.say, h('span', {}, t.crest, t.name), h('s', {}, t.bar));
    return t;
  }).all;
  const pointers = ['home', 'theirs', 'goal'].map((kind) => {
    const p = { kind, pic: h('i'), dist: h('b'), arrow: h('em', { html: icon('right') }) };
    p.node = h('div.ar-ptr', { hidden: true, data: { kind } }, p.arrow, p.pic, p.dist);
    return p;
  });
  const arcs = pool(4, () => h('div.ar-dir', { hidden: true }, h('i')));
  part('cross');
  el.cross.innerHTML = '<svg viewBox="-50 -50 100 100"><circle class="base" r="27"/><circle class="draw" r="27" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90)"/><path class="gold" d="M0-34V-40M34 0H40M0 34V40M-34 0H-40"/><path class="tick" d="M0-9V-15M9 0H15M0 9V15M-9 0H-15"/><circle class="dot" r="1.9"/></svg>';
  const ring = el.cross.querySelector('.draw');
  keep('armed', h('div.ar-armed', { hidden: true }));
  keep('hit', h('div.ar-hit', { html: '<svg viewBox="-30 -30 60 60"><path d="M-9-9-19-19M9-9 19-19M-9 9-19 19M9 9 19 19"/></svg>' }));
  el.cross.append(el.armed, el.hit);
  keep('sayIcon', h('i')), keep('sayText', h('span'));
  part('say', el.sayIcon, el.sayText);
  part('edge'), part('splats');

  // Clock and score
  const side = (team) => {
    const s = { crest: h('i', { html: crest(team) }), name: h('small', {}, TEAMS[team].name), n: h('b'), bar: h('u'), pips: h('span.pips') };
    s.node = h('div.ar-side', { data: { team } }, s.crest, h('div', {}, s.name, h('s', {}, s.bar), s.pips), s.n);
    return s;
  };
  const sides = [side(0), side(1)];
  keep('time', h('b')), keep('under', h('small'));
  keep('clock', h('button.ar-clock', { 'aria-label': 'Scoreboard', type: 'button' }, h('i', { html: '<svg viewBox="-75 -2 150 66" preserveAspectRatio="none"><path d="M-73 0H73L56 53 0 60-56 53z"/></svg>' }), el.time, el.under));
  part('top', sides[0].node, el.clock, sides[1].node);
  part('feed'), part('rank');
  keep('king', h('i')), keep('decName', h('b')), keep('decText', h('small')), keep('decTime', h('em'));
  part('decree', el.king, h('div', {}, el.decName, el.decText), el.decTime);

  // Own archer
  keep('hp', h('u')), keep('hpLag', h('s')), keep('hpNum', h('b'));
  keep('hats', h('div.ar-hats')), keep('hatNum', h('b.ar-hatn'));
  const skill = (name, key) => {
    const s = { icon: h('i'), key: h('kbd', {}, key), time: h('b'), name: h('span') };
    s.node = h('div.ar-skill', { data: { name } }, h('div', {}, h('u'), s.icon, s.time), s.key, s.name);
    return s;
  };
  const skills = { special: skill('special', 'E'), ult: skill('ult', 'Q') };
  keep('skills', h('div.ar-skills', {}, skills.special.node, skills.ult.node));
  keep('health', h('div.ar-health', {}, h('i', { html: icon('heart') }), h('div', {}, el.hpLag, el.hp), el.hpNum));
  part('self', h('div.ar-stack', {}, h('div.ar-hatrow', {}, el.hats, el.hatNum), el.health), el.skills);

  // Round buttons for thumbs. input.js attaches them to their actions.
  const round = (name, pic, label) => {
    const b = { icon: h('i', { html: icon(pic) }), time: h('b') };
    b.node = h('button.ar-btn', { type: 'button', 'aria-label': label, data: { name } }, h('u'), b.icon, b.time);
    return b;
  };
  const buttons = { fire: round('fire', 'bow', T.btn.fire), roll: round('roll', 'roll', T.btn.roll), special: round('special', 'gust', T.btn.special), ult: round('ult', 'falcon', T.btn.ult), tip: round('tip', 'hat', T.btn.tip) };
  part('buttons', Object.values(buttons).map((b) => b.node));

  // Defeated
  keep('cardFace', h('i')), keep('cardTitle', h('h3')), keep('cardText', h('p')), keep('cardLost', h('small')), keep('cardBack', h('b'));
  keep('picks', h('div.ar-picks'));
  const picks = HEROES.map((hero, i) => {
    const b = h('button', { type: 'button', 'aria-label': hero.name, onclick: () => choose(hero.id) }, h('i', { html: heroFace(hero.id) }), h('span', {}, hero.name), h('kbd', {}, String(i + 1)));
    el.picks.append(b);
    return { b, id: hero.id };
  });
  keep('pickNote', h('small'));
  part('card', el.cardFace, h('div', {}, el.cardTitle, el.cardText), h('div.ar-cardside', {}, el.cardBack, el.cardLost));
  part('change', el.pickNote, el.picks);

  // Hecklers
  const act2 = (name, pic, label, key) => h('button.ar-heck', { type: 'button', data: { name } }, h('i', { html: icon(pic) }), h('span', {}, label), h('kbd', {}, key));
  const heck = { boo: act2('boo', 'x', T.boo, '1'), cheer: act2('cheer', 'heart', T.cheer, '2'), throw: act2('throw', 'tomato', T.throw, '') };
  heck.boo.addEventListener('click', () => yell('boo'));
  heck.cheer.addEventListener('click', () => yell('cheer'));
  heck.throw.addEventListener('click', () => throwTomato());
  keep('outText', h('small'));
  part('out', h('b', {}, T.out), el.outText);
  part('heckle', heck.boo, heck.cheer, heck.throw);

  keep('banOver', h('small')), keep('banTitle', h('h2')), keep('banSub', h('p')), keep('banPic', h('i'));
  part('banner', el.banPic, h('div', {}, el.banOver, el.banTitle, el.banSub));
  part('tip', h('span')), part('prompt', h('i', { html: icon('target') }), h('span')), part('toasts'), part('board');
  keep('wait', h('button.ar-wait', { type: 'button', onclick: openLobby }));

  const world = h('div.ar-world', {}, tags.map((t) => t.node), pointers.map((p) => p.node));
  const safe = keep('safe', h('div.ar-safe', {}, el.top, el.feed, h('div.ar-right', {}, el.decree, el.rank), el.self, el.card, el.change, el.out, el.heckle, el.wait, el.buttons));
  const root = h('div.ar-hud', { hidden: true }, el.edge, world, arcs.all, el.cross, el.say, el.toasts, safe, el.splats, el.banner, el.tip, el.prompt, el.board);
  layer.append(root);
  const damage = createDamage(world, { still });
  for (const name of ['card', 'change', 'out', 'heckle', 'banner', 'tip', 'prompt', 'board', 'wait', 'decree', 'rank']) el[name].hidden = true;

  // ---- state of the interface itself ---------------------------------------------------------------------------------
  const point = new Vector3(), S = { size: { w: 960, h: 540 }, defeat: null, defeatAt: 0, wantHero: '', tomatoAt: -1e9, yellAt: -1e9, boardOn: false, last: {}, seen: new Map(), hurtAt: 0, robAt: -1e9, quick: 0, shotAt: 0, lootAt: 0, readyAt: 0, shakes: 0, taps: 0, me: null, clock: 0 };
  const hints = createHints(settings.hintsDone ?? {}, { onChange: onHints });
  const banners = [];
  let shown = null, feed = [], toasts = [], touch = false, phaseKey = '', aiming = true, bump = 0;

  // ---- banners, toasts, feed --------------------------------------------------------------------------------------------
  /** @param {{title:string,sub?:string,over?:string,tone?:string,pic?:string,ms?:number,rank?:number}} b rank: a higher one may interrupt */
  function banner(b) {
    if (shown && (b.rank ?? 1) < (shown.b.rank ?? 1)) return void banners.push(b);
    if (shown && performance.now() - shown.at < 500 && (b.rank ?? 1) === (shown.b.rank ?? 1)) return void banners.push(b);
    openBanner(b);
  }
  function openBanner(b) {
    shown = { b, at: performance.now(), until: performance.now() + (b.ms ?? 2100) };
    text(el.banOver, b.over ?? ''), text(el.banTitle, b.title), text(el.banSub, b.sub ?? '');
    show(el.banOver, !!b.over), show(el.banSub, !!b.sub), show(el.banPic, !!b.pic);
    if (b.pic) el.banPic.innerHTML = b.pic;
    el.banner.dataset.tone = b.tone ?? 'gold';
    el.banner.hidden = false;
    delete el.banner.dataset.off;
    kick(el.banner, 'in');
  }
  function stepBanner(now) {
    if (!shown) return banners.length ? openBanner(banners.shift()) : undefined;
    if (banners.length > 3) banners.splice(0, banners.length - 3);
    const end = banners.length ? Math.min(shown.until, shown.at + 1100) : shown.until;
    if (now > end + 220) (shown = null), (el.banner.hidden = true);
    else if (now > end) el.banner.dataset.off = '';
  }
  function toast(message, pic = 'star', tone = '') {
    const old = toasts.find((t) => t.message === message);
    if (old) return void (old.until = performance.now() + 2600);
    const node = h('div.ar-toast', { data: { tone } }, h('i', { html: icon(pic) }), h('span', {}, message));
    el.toasts.append(node);
    toasts.push({ message, node, until: performance.now() + 2600 });
    while (toasts.length > 2) toasts.shift().node.remove();
  }
  function feedIn(line, state) {
    const now = performance.now(), old = feed.find((f) => f.line.key === line.key && now - f.at < 2200);
    if (old && line.n) {
      old.line.n += line.n;
      old.at = now;
      old.count.textContent = '×' + old.line.n;
      old.count.hidden = false;
      kick(old.count, 'bump');
      return;
    }
    const who = (p) => p && h('b', { style: 'color:' + bright(colorOf(state, p.i)) }, p.name), count = h('em', { hidden: line.n < 2 }, line.n > 1 ? '×' + line.n : '');
    const node = h('div.ar-line', { data: line.mine ? { mine: '' } : {} }, who(line.a), h('i', { html: icon(line.icon) }), line.text && h('span', {}, line.text), who(line.b), count);
    el.feed.append(node);
    feed.push({ line, node, count, at: now });
    while (feed.length > (S.size.h < 480 || S.size.w < 480 ? 3 : 5)) feed.shift().node.remove();
  }
  const bright = (c) => (c === TEAMS[0].color ? '#8ec0ff' : c === TEAMS[1].color ? '#ff9a86' : c);

  // ---- actions of the player that never pass through the bow -----------------------------------------------------------
  function choose(id) {
    const { me } = S;
    if (!me || !HERO[id]) return;
    S.wantHero = id;
    act('hero', { hero: id });
    sound('pick');
    toastPick();
  }
  const toastPick = () => picks.forEach((p) => flag(p.b, 'on', p.id === (S.wantHero || S.me?.hero)));
  function seatIndex() {
    const seats = view.eye && S.map?.seats;
    if (!seats?.length) return 0;
    let best = 0, near = Infinity;
    seats.forEach((s, i) => {
      const d = (s.x - view.eye.x) ** 2 + (s.z - view.eye.z) ** 2;
      if (d < near) (near = d), (best = i);
    });
    return best;
  }
  function throwTomato() {
    if (performance.now() - S.tomatoAt < CFG.TOMATO.EVERY * 1000) return void sound('error');
    S.tomatoAt = performance.now();
    client.net.press('tomato', { a: client.look.yaw, p: client.look.pitch, s: seatIndex() });
    sound('throw');
  }
  function yell(k) {
    if (performance.now() - S.yellAt < 900) return;
    S.yellAt = performance.now();
    client.net.press('yell', { k });
  }

  // ---- events ------------------------------------------------------------------------------------------------------------
  function onEvent(e, state) {
    const { me } = state, i = me?.i, mine = me && e.by === i && e.i !== i, atMe = me && e.i === i;
    const line = feedLine(e, state);
    if (line) feedIn(line, state);
    switch (e.name) {
      case 'hit': {
        const at = archer(state, e.i), from = archer(state, e.by);
        if (mine) {
          el.hit.dataset.kind = e.hp <= 0 ? 'kill' : e.h ? 'head' : 'body';
          kick(el.hit, 'go');
        }
        if (at && mine) {
          const p = place(e.i, at);
          if (p && !p.behind) damage.show({ amount: e.d, x: p.x, y: p.y, head: !!e.h, kill: e.hp <= 0, ice: e.k !== 'arrow' && !!SPECIAL[e.k], width: S.size.w });
        }
        if (atMe && e.d > 0) {
          S.hurtAt = performance.now();
          el.edge.dataset.kind = 'hurt';
          cssVar(el.edge, '--a', clamp(0.35 + e.d / 90, 0.4, 1).toFixed(2));
          kick(el.edge, 'go');
          if (from && e.by !== i) {
            const a = arcs.next();
            a.hidden = false;
            S.arcs = [...(S.arcs ?? []).filter((q) => q.node !== a), { node: a, yaw: Math.atan2(from.z - state.body.z, from.x - state.body.x), until: performance.now() + 1300 }];
            kick(a, 'go');
          }
        }
        break;
      }
      case 'dodge':
        if (atMe) toast(T.dodged + '!', 'roll', 'good'), (S.dodges = (S.dodges ?? 0) + 1);
        break;
      case 'pop':
        if (mine && e.n >= 2) toast(say(T.hatsOff, { n: e.n }), 'hat', 'gold');
        break;
      case 'defeat':
        if (atMe) {
          S.defeat = e;
          S.defeatAt = performance.now();
          S.wantHero = '';
          S.back = e.back;
        }
        if (e.dbl && (mine || atMe)) banner({ title: T.doubleKo, tone: 'gold', rank: 2, ms: 1500 });
        break;
      case 'spawn':
        if (atMe) S.defeat = null;
        break;
      case 'bank':
      case 'rob':
        if (e.t !== undefined && sides[e.t]) bump = 1, kick(sides[e.t].n, 'bump');
        if (e.name === 'rob' && me && me.team === 1 - e.t) flagRob(e.t);
        if (e.name === 'rob' && me && e.t === me.team) robbed();
        break;
      case 'heal':
        if (atMe) toast(say(T.pie, { n: e.n }), 'heart', 'good');
        break;
      case 'take':
        if (atMe && e.k === 'crate' && e.s) toast(say(T.crate, { name: SPECIAL[e.s]?.name ?? '' }), 'star', 'gold');
        break;
      case 'lastcall':
        banner({ title: T.lastCall, sub: T.lastCallSub, tone: 'bad', rank: 3, ms: 2600, pic: icon('bell') });
        break;
      case 'bell':
        banner({ title: T.bell, tone: 'gold', rank: 4, ms: 1500 });
        break;
      case 'decree':
        if (e.on === 1 && DECREES[e.k]) banner({ title: DECREES[e.k].name, sub: DECREES[e.k].text, over: 'The king wants', tone: 'king', pic: king(e.k === 'ice' ? 'bored' : e.k === 'boom' || e.k === 'heads' ? 'outraged' : 'pleased'), rank: 2, ms: 2600 });
        break;
      case 'segment':
        S.shake = e.on === 1 ? e.n : 0;
        if (e.on === 1) toast(T.bridge, 'arrow', 'bad');
        break;
      case 'splat':
        if (atMe) splat();
        break;
      case 'join':
        if (!atMe) toast(say(T.dropped, { name: e.who }), 'users');
        else if (e.how === 'takeover') banner({ title: say(T.takeover, { name: HERO[archer(state, e.i)?.hero]?.name ?? 'a bot' }), sub: me.team === null ? '' : TEAMS[me.team].name + ' needs you', tone: 'gold', rank: 3 });
        break;
      case 'left':
        toast(say(T.left, { name: e.who }), 'users');
        break;
      case 'emote':
        S.emote = { ...(S.emote ?? {}), [e.i]: { k: e.k, until: performance.now() + 2200 } };
        break;
      case 'my:shot': {
        S.quick = e.part < 0.35 ? S.quick + 1 : 0;
        S.shotAt = performance.now();
        S.didShoot = true;
        S.didHold = e.part >= 0.95;
        if (e.k !== 'arrow') SPECIAL[e.k] ? (S.didSpecial = true) : (S.didUlt = true);
        if (e.o) kick(el.cross, 'golden');
        break;
      }
      case 'my:roll':
        S.didRoll = true;
        break;
      case 'grab':
        if (atMe && e.o !== i) (S.didGrab = true), kick(el.hatNum, 'bump');
        break;
    }
    if (atMe && e.name === 'bank') S.didHome = true;
    if (atMe && e.name === 'rob') S.didRob = true;
  }
  const flagRob = () => {};
  function robbed() {
    S.robAt = performance.now();
    el.edge.dataset.kind = 'rob';
    cssVar(el.edge, '--a', '1');
    kick(el.edge, 'go');
  }
  /** Tomato on the lens: in one of the four quarters, never on the crosshair. */
  function splat() {
    const q = (S.splats = (S.splats ?? 0) + 1) % 4, small = still ? 0.6 : 1, d = Math.min(S.size.w, S.size.h) * 0.42 * small;
    const x = (q % 2 ? 0.8 : 0.2) * S.size.w, y = (q < 2 ? 0.26 : 0.72) * S.size.h;
    const node = h('div.ar-splat', { html: '<svg viewBox="0 0 100 100"><path d="M50 14c8-14 18-6 14 6 12-10 24 0 14 12 14 0 16 14 4 18 12 8 4 22-8 16 4 14-10 18-16 8-4 12-18 10-18-2-10 8-22-2-14-12-14 0-16-14-4-18-12-8-2-22 10-16-2-12 12-20 18-12z" fill="#d8321f"/><path d="M46 28c8-6 22 0 24 12s-8 24-22 24-24-10-20-22c2-6 10-10 18-14z" fill="#f0573a"/><g fill="#ffd9a0"><circle cx="44" cy="42" r="2.4"/><circle cx="56" cy="38" r="2"/><circle cx="52" cy="52" r="2.3"/></g><path d="M40 74c1 8-1 15-3 20M62 72c2 8 1 12 3 18" stroke="#d8321f" stroke-width="5" stroke-linecap="round"/></svg>', style: `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px;rotate:${q * 47}deg` });
    el.splats.append(node);
    setTimeout(() => node.remove(), CFG.TOMATO.SPLAT * 1000 + 250);
  }

  /** Screen position above an archer's head, or null. */
  function place(slot, at) {
    let ok = false;
    try { ok = view.head?.(slot, point); } catch { /* models are still loading */ }
    if (!ok) point.set(at.x ?? 0, (at.y ?? 0) + 2.1, at.z ?? 0);
    return view.project(point.x, point.y, point.z);
  }

  // ---- once per frame ------------------------------------------------------------------------------------------------------
  function update(state, dt, { screen, device, locked, hidden, lobbyLine }) {
    const now = performance.now(), { me, status = {}, mode, map } = state, on = screen === 'play' || hidden;
    show(root, on);
    S.me = me;
    S.map = map;
    touch = device === 'touch';
    flag(root, 'hand', touch ? 'touch' : device === 'gamepad' ? 'pad' : 'keys');
    for (const e of state.events ?? []) if (on || e.name === 'emote') onEvent(e, state);
    if (!on) return;
    S.clock += dt;
    if (state.shake === undefined && S.shake) state = { ...state, shake: S.shake };
    const alive = me?.alive && !me.out;
    flag(root, 'mode', mode);
    flag(root, 'state', me?.out ? 'out' : alive ? 'alive' : 'down');
    aim(state, alive, dt);
    line(state);
    top(state);
    self(state, alive, dt);
    decree(state);
    ranks(state);
    names(state, now);
    point3(state);
    down(state, now);
    heckler(state, now);
    phase(state);
    stepBanner(now);
    for (const f of feed) if (now - f.at > 6000) f.node.dataset.out = '';
    if (feed[0] && now - feed[0].at > 6400) feed.shift().node.remove();
    if (toasts[0] && now > toasts[0].until) toasts.shift().node.remove();
    for (const q of S.arcs ?? []) {
      cssVar(q.node, '--r', ((wrapAngle(q.yaw - state.look.yaw) * 180) / Math.PI).toFixed(0) + 'deg');
      if (now > q.until) q.node.hidden = true;
    }
    S.arcs = (S.arcs ?? []).filter((q) => now <= q.until);
    tip(state, now, alive);
    const ask = !touch && device !== 'gamepad' && !locked && !S.boardOn;
    show(el.prompt, ask && (alive || me?.out));
    if (ask) text(el.prompt.lastChild, S.wasLocked ? T.paused : T.clickAim);
    if (locked) S.wasLocked = true;
    show(el.wait, !!lobbyLine);
    if (lobbyLine) text(el.wait, lobbyLine);
    if (S.boardOn) board(state, now);
    const low = alive && me.hp < (state.rules?.hp ?? CFG.HP) * 0.3;
    flag(el.edge, 'low', low);
  }

  function aim(state, alive, dt) {
    const { me } = state, hero = HERO[me?.hero], bow = state.rules?.sameBow ? FAIR_BOW : hero, full = (bow?.draw ?? 0.5) * 1000, held = state.holding ?? 0;
    const spread = clamp(held / full, 0, 1), gold = held > 0 && held >= full && held <= full + CFG.GOLDEN * 1000, sway = held > full + CFG.SWAY_AFTER * 1000;
    show(el.cross, !!(alive || me?.out));
    const dash = (spread * 100).toFixed(0) + ' 100';
    if (S.last.dash !== dash) ring.setAttribute('stroke-dasharray', (S.last.dash = dash));
    if (gold && !S.last.gold) kick(el.cross, 'full'), sound('full');
    if (held > 0 && !S.last.held) sound('draw');
    S.last.gold = gold;
    S.last.held = held > 0;
    flag(el.cross, 'gold', gold), flag(el.cross, 'sway', sway && !still), flag(el.cross, 'drawing', held > 0);
    const armed = state.armed && hero ? (state.armed === 'ult' ? hero.ult : skillOf(me.hero, lent(state))) : null;
    show(el.armed, !!armed);
    if (armed) html(el.armed, icon(armed.id)), cssVar(el.cross, '--c', hero.color);
    flag(el.cross, 'armed', state.armed || false);
  }
  /** Special from a crate, if the host tells. */
  const lent = (state) => state.me?.lent ?? state.status?.lent?.[state.me?.i] ?? null;

  function line(state) {
    const s = sentence(state);
    show(el.say, !!s);
    S.goal = s?.at ?? null;
    S.goalIcon = s?.icon;
    if (!s) return;
    if (S.last.say !== s.id) {
      S.last.say = s.id;
      kick(el.say, 'new');
      el.sayIcon.innerHTML = s.icon ? icon(s.icon) : '';
    }
    text(el.sayText, s.text);
    flag(el.say, 'tone', s.tone);
  }

  function top(state) {
    const { status = {}, me, mode, rules = {} } = state, left = secondsLeft(state), teams = !!rules.teams && Array.isArray(status.score);
    show(el.top, mode !== 'warmup');
    if (mode === 'warmup') return;
    text(el.time, left === null ? '–' : clock(left));
    const urgent = left !== null && left <= 10 && status.phase !== 'intro' && status.phase !== 'ready' && status.phase !== 'after' && status.phase !== 'podium';
    flag(el.clock, 'tone', urgent ? 'bad' : status.last || status.over ? 'gold' : false);
    if (urgent && Math.ceil(left) !== S.last.tick && left > 0) (S.last.tick = Math.ceil(left)), sound('tick'), kick(el.time, 'beat');
    text(el.under, status.over ? T.overtime : status.last ? T.lastCall : mode === 'festival' ? FESTIVAL.events[status.event]?.name ?? '' : status.round ? (status.round >= (status.of ?? 8) ? T.lastRound : say(T.round, { n: status.round })) : status.target ? say(T.target, { n: status.target }) : MODES[mode]?.name ?? '');
    const duel = mode === 'showdown' || mode === 'road', pair = duel ? status.hats ?? status.score : status.score;
    sides.forEach((s, i) => {
      show(s.node, Array.isArray(pair));
      if (!Array.isArray(pair)) return;
      text(s.n, String(pair[i] ?? 0));
      flag(s.node, 'mine', me?.team === i);
      text(s.name, me?.team === i ? T.you : TEAMS[i].name);
      cssVar(s.bar, '--v', String(clamp((pair[i] ?? 0) / (status.target || Math.max(1, pair[0] + pair[1])), 0, 1).toFixed(3)));
      const crew = duel ? (state.archers ?? []).filter((a) => a.team === i) : [];
      const pips = crew.map((a) => (a.alive && !a.out ? '1' : '0')).sort().reverse().join('');
      if (S.last['pips' + i] !== pips) (S.last['pips' + i] = pips), fill(s.pips, [...pips].map((p) => h('i', { data: { on: p } })));
    });
    flag(el.top, 'solo', !teams && !Array.isArray(pair));
  }

  function self(state, alive, dt) {
    const { me } = state, max = state.rules?.hp || CFG.HP;
    show(el.self, !!alive), show(el.buttons, touch && !!alive);
    if (!alive) return;
    const hp = clamp(me.hp / max, 0, 1);
    S.lag = Math.max(hp, (S.lag ?? hp) - dt * 0.55);
    cssVar(el.hp, '--v', hp.toFixed(3)), cssVar(el.hpLag, '--v', S.lag.toFixed(3));
    text(el.hpNum, String(Math.ceil(me.hp)));
    flag(el.health, 'low', hp < 0.3);
    const list = me.hats ?? [], sig = list.map((x) => x.k + ':' + x.o).join() + me.i;
    if (S.last.hats !== sig) {
      S.last.hats = sig;
      const own = list.some((x) => x.o === me.i), stolen = list.filter((x) => x.o !== me.i), few = stolen.slice(-6);
      fill(el.hats, h('i', { data: { own: own ? '1' : '0' }, html: hatIcon(own ? list.find((x) => x.o === me.i).k : me.hat ?? 0) }), few.map((x) => h('i', { style: '--c:' + colorOf(state, x.o), html: hatIcon(x.k) })));
      const worth = lootOf(state, me) || hatValue(stolen);
      text(el.hatNum, worth ? '×' + worth : '');
    }
    const plain = state.rules?.plain, hero = HERO[me.hero], special = skillOf(me.hero, lent(state)), ult = ultOf(me.hero), cool = me.cool ?? 0, share = special ? clamp(cool / special.cooldown, 0, 1) : 0, charge = clamp((me.ult ?? 0) / 100, 0, 1);
    for (const [name, set] of [['special', [skills.special, buttons.special]], ['ult', [skills.ult, buttons.ult]]]) {
      const isUlt = name === 'ult', def = isUlt ? ult : special, ready = isUlt ? charge >= 1 : cool <= 0;
      for (const s of set) {
        show(s.node, !plain);
        html(s.icon, icon(def?.id ?? 'star'));
        cssVar(s.node, '--v', (isUlt ? charge : 1 - share).toFixed(3));
        cssVar(s.node, '--c', hero?.color ?? '#DCB97E');
        flag(s.node, 'ready', ready), flag(s.node, 'armed', state.armed === name);
        text(s.time, ready ? '' : isUlt ? Math.floor(charge * 100) + '%' : String(Math.ceil(cool)));
        if (s.name) text(s.name, def?.name ?? '');
      }
      if (ready && S.last['rdy' + name] === false) for (const s of set) kick(s.node, 'pop');
      if (ready && isUlt && S.last.rdyult === false) sound('ultReady');
      S.last['rdy' + name] = ready;
    }
    flag(buttons.fire.node, 'armed', state.armed || false);
    cssVar(buttons.fire.node, '--c', hero?.color ?? '#DCB97E');
    cssVar(buttons.fire.node, '--v', clamp((state.holding ?? 0) / ((state.rules?.sameBow ? FAIR_BOW.draw : hero?.draw ?? 0.5) * 1000), 0, 1).toFixed(2));
  }

  function decree(state) {
    const d = state.status?.dec, def = d && DECREES[d.k], begun = def && state.host >= d.from, over = def && d.until && state.host > d.until;
    show(el.decree, !!def && !over);
    if (!def || over) return void (S.last.dec = '');
    if (S.last.dec !== d.k) (S.last.dec = d.k), (el.king.innerHTML = king(d.k === 'ice' ? 'bored' : d.k === 'boom' ? 'outraged' : 'pleased'));
    text(el.decName, def.name), text(el.decText, def.text);
    text(el.decTime, begun ? (d.until ? clock((d.until - state.host) / 1000) : '') : 'in ' + Math.max(1, Math.ceil((d.from - state.host) / 1000)));
    flag(el.decree, 'soon', !begun);
  }

  function ranks(state) {
    const on = state.mode === 'festival' && state.status?.phase !== 'podium';
    show(el.rank, on);
    if (!on) return;
    const all = ranking(state), room = S.size.h < 480 || S.size.w < 480 ? 4 : 6, mine = all.findIndex((r) => r.me), list = all.slice(0, room);
    if (mine >= room) list[room - 1] = all[mine];
    const sig = list.map((r) => [r.i, r.n, r.total, r.out].join(':')).join('|');
    if (S.last.rank === sig) return;
    S.last.rank = sig;
    fill(el.rank, list.map((r) => h('div', { data: { ...(r.me ? { me: '' } : {}), ...(r.out ? { out: '' } : {}) }, style: '--c:' + r.color }, h('em', {}, String(all.indexOf(r) + 1)), h('span', {}, r.name), h('b', {}, String(r.n)), h('small', {}, '★' + r.total))));
  }

  function names(state, now) {
    const { me, archers = [], map } = state, eye = view.eye ?? { x: 0, y: 2, z: 0 };
    let n = 0;
    for (const a of archers) {
      const emote = S.emote?.[a.i], talk = emote && now < emote.until;
      if ((a.me && !talk) || a.out || (!a.alive && !talk)) continue;
      const t = tags[n], mate = me && a.team !== null && a.team === me.team && !a.me, d = Math.hypot(a.x - eye.x, a.z - eye.z);
      if (!t) break;
      const p = place(a.i, a);
      if (!p || p.behind || p.x < -40 || p.x > S.size.w + 40 || p.y < 0 || d > 75) continue;
      // Rivals behind a wall have no name. Looked up ten times a second per archer.
      let seen = S.seen.get(a.i);
      if (!seen || now - seen.at > 100) S.seen.set(a.i, (seen = { at: now, free: sweep(map, state.cut ?? 0, eye.x, eye.y, eye.z, a.x, (a.y ?? 0) + 1.55, a.z) > 1 }));
      if (a.flags & FLAG.HIDDEN && !mate) continue;
      if (!mate && !a.me && !seen.free && !(a.flags & FLAG.REVEALED)) continue;
      n++;
      t.node.hidden = false;
      const scale = clamp(1.12 - d / 90, 0.62, 1.05);
      move(t.node, p.x, Math.max(26, p.y - 8), ` translate(-50%,-100%) scale(${scale.toFixed(2)})`);
      text(t.name, a.name);
      cssVar(t.node, '--c', bright(colorOf(state, a.i)));
      flag(t.node, 'team', a.team === 0 ? '0' : a.team === 1 ? '1' : false), flag(t.node, 'mate', !!mate), flag(t.node, 'far', d > 32 && !mate), flag(t.node, 'away', !!(a.flags & FLAG.AWAY) && !a.bot);
      cssVar(t.bar, '--v', clamp(a.hp / (state.rules?.hp || CFG.HP), 0, 1).toFixed(2));
      show(t.bar.parentNode, a.hp < (state.rules?.hp || CFG.HP) || !!mate);
      show(t.say, !!talk);
      if (talk) html(t.say, icon(EMOTE[emote.k] ?? 'smile'));
      if (S.last['crest' + n] !== a.team) (S.last['crest' + n] = a.team), (t.crest.innerHTML = a.team === null ? '' : crest(a.team));
    }
    for (; n < tags.length; n++) tags[n].node.hidden = true;
  }

  /** Crests at the stands and an arrow to whatever the sentence talks about. Outside the picture they stick to its edge. */
  function point3(state) {
    const { me, stands = [] } = state, home = me && standOf(state, me.team), theirs = me && me.team !== null && standOf(state, 1 - me.team), alive = me?.alive && !me.out;
    const goal = S.goal && S.goal !== home && S.goal !== theirs ? S.goal : null, loot = lootOf(state, me);
    const want = { home: home ?? (state.mode === 'warmup' ? stands[0] : null), theirs, goal };
    for (const p of pointers) {
      const at = alive ? want[p.kind] : null;
      if (!at) {
        p.node.hidden = true;
        continue;
      }
      const d = Math.hypot(at.x - me.x, at.z - me.z), key = p.kind !== 'goal' && S.goal === at, hush = p.kind !== 'goal' && !key && (d < 7 || S.size.w < 480);
      if (hush || (p.kind === 'goal' && d < 2)) {
        p.node.hidden = true;
        continue;
      }
      const w = S.size.w, hh = S.size.h, m = 34, q = view.project(at.x, p.kind === 'goal' ? (at.y ?? 0) + 1.2 : 5.2, at.z), top0 = S.insetTop + 86;
      const inside = !q.behind && q.x > m && q.x < w - m && q.y > top0 - 20 && q.y < hh - 90;
      let x = q.x, y = q.y, turn = 90;
      if (!inside) {
        const rel = wrapAngle(Math.atan2(at.z - me.z, at.x - me.x) - state.look.yaw), k = clamp((Math.abs(rel) - 0.5) / 2.6, 0, 1), right = rel > 0;
        x = right ? w - m - S.insetRight : m + S.insetLeft;
        y = !q.behind && q.x > 0 && q.x < w ? clamp(q.y, top0, hh * 0.5) : hh * (0.42 + 0.1 * k);
        if (!q.behind && q.x > m && q.x < w - m) x = q.x;
        turn = !q.behind && q.x > m && q.x < w - m ? -90 : right ? 0 : 180;
      }
      // Never on top of the crosshair or the sentence.
      if (Math.abs(x - w / 2) < 60 && Math.abs(y - hh / 2) < 48) y = hh / 2 - 58;
      p.node.hidden = false;
      move(p.node, x, y, ' translate(-50%,-50%)');
      cssVar(p.arrow, '--r', turn + 'deg');
      flag(p.node, 'key', key || p.kind === 'goal'), flag(p.node, 'edge', !inside), flag(p.node, 'open', !!at.open);
      text(p.dist, d > 9 ? Math.round(d) + ' m' : '');
      const pic = p.kind === 'goal' ? S.goalIcon : 'crest' + (at.team ?? 'x') + (at.open ? 'o' : '');
      if (S.last['ptr' + p.kind] !== pic) (S.last['ptr' + p.kind] = pic), (p.pic.innerHTML = p.kind === 'goal' ? icon(S.goalIcon) : at.team === 0 || at.team === 1 ? crest(at.team) : icon('home'));
      flag(p.node, 'loot', p.kind === 'home' && loot > 0);
    }
  }

  function down(state, now) {
    const { me } = state, on = !!me && !me.alive && !me.out && state.mode !== 'warmup' && !!S.defeat;
    show(el.card, on);
    const pick = on && now - S.defeatAt > 450 && state.rules?.respawn !== null;
    show(el.change, pick);
    if (!on) return;
    const c = defeatCard(state, S.defeat);
    text(el.cardTitle, c.title), text(el.cardText, c.text), text(el.cardLost, c.lost);
    show(el.cardFace, !!c.hero);
    if (c.hero && S.last.killer !== c.hero) (S.last.killer = c.hero), (el.cardFace.innerHTML = heroFace(c.hero));
    if (S.defeat.by >= 0) cssVar(el.card, '--c', colorOf(state, S.defeat.by));
    const left = (S.back ?? CFG.RESPAWN) - (now - S.defeatAt) / 1000;
    text(el.cardBack, !S.back ? T.nextRound : left > 0.05 ? say(T.backIn, { n: Math.ceil(left) }) : 'Now');
    text(el.pickNote, S.wantHero ? say(T.changed, { name: HERO[S.wantHero].name }) : touch ? T.change : T.change + '. ' + T.changeKeys);
    toastPick();
  }

  function heckler(state, now) {
    const { me, status = {} } = state, on = !!me?.out;
    show(el.out, on), show(el.heckle, on);
    if (!on) return;
    text(el.outText, status.round ? say(T.round, { n: status.round }) + ', ' + T.outSub.toLowerCase() : T.outSub);
    const wait = clamp((now - S.tomatoAt) / (CFG.TOMATO.EVERY * 1000), 0, 1);
    cssVar(heck.throw, '--v', wait.toFixed(2)), flag(heck.throw, 'ready', wait >= 1);
  }

  function phase(state) {
    const { mode, status = {}, me } = state, key = state.n + '|' + mode + '|' + (status.phase ?? '') + '|' + (status.round ?? '') + '|' + (status.event ?? '');
    if (key === phaseKey || mode === 'warmup') return void (phaseKey = mode === 'warmup' ? '' : key);
    phaseKey = key;
    S.shake = 0;
    const b = phaseBanner(state);
    if (b) banner({ ...b, tone: b.tone, rank: b.short ? 1 : 2, ms: b.short ? 900 : 2400, pic: b.tone?.startsWith('team') ? crest(+b.tone.slice(4)) : undefined });
    else if (mode === 'heist' && me && !status.last) banner({ title: say(T.yourSide, { team: TEAMS[me.team]?.name ?? '' }), sub: status.target ? 'First to ' + status.target + ' hats at the stand' : MODES.heist.goal, tone: 'team' + me.team, pic: crest(me.team), rank: 2, ms: 2600 });
    if (status.over && !S.last.over) banner({ title: T.overtime, sub: T.overtimeSub, tone: 'bad', rank: 3 });
    S.last.over = !!status.over;
  }

  // ---- hints of the first minute -------------------------------------------------------------------------------------------
  function tip(state, now, alive) {
    if (!settings.hints || !alive || state.mode === 'road') return void ((el.tip.hidden = true), pulse(null));
    const { me, body } = state, loot = lootOf(state, me), theirs = me.team !== null && standOf(state, 1 - me.team), hats = me.hats?.length ?? 0;
    if (!S.shotAt) S.shotAt = now;
    if (loot >= 2) S.lootAt ||= now;
    else S.lootAt = 0;
    if ((me.cool ?? 1) <= 0 && !state.rules?.plain) S.readyAt ||= now;
    else S.readyAt = 0;
    const near = (state.loose ?? []).some((x) => x.s !== 0 && x.o !== me.i && Math.hypot(x.x - me.x, x.z - me.z) < 8);
    const wall = hats >= 2 && (state.map?.solids ?? []).some((s) => s.type === 'box' && s.h > 2 && s.h < 2.3 && me.x > s.x0 - 1.3 && me.x < s.x1 + 1.3 && me.z > s.z0 - 1.3 && me.z < s.z1 + 1.3);
    const want = {
      roll: arrowComing(state), shoot: now - S.shotAt > 4000 && !(state.holding > 0) && !near, hold: S.quick >= 3, grab: near, rob: !!theirs?.open && theirs.hats?.length > 0 && Math.hypot(theirs.x - me.x, theirs.z - me.z) < 15,
      home: !!S.lootAt && now - S.lootAt > 6000 && !!standOf(state, me.team), peek: wall && state.mode !== 'warmup', ult: (me.ult ?? 0) >= 100 && !state.rules?.plain && !state.armed, special: !!S.readyAt && now - S.readyAt > 10000 && state.mode !== 'warmup' && !state.armed,
    };
    const id = hints.step(want, { shoot: S.didShoot, hold: S.didHold && S.didShoot, roll: S.didRoll, grab: S.didGrab, home: S.didHome, rob: S.didRob, ult: S.didUlt, special: S.didSpecial, peek: hints.current === 'peek' && !wall }, now);
    S.didShoot = S.didHold = S.didRoll = S.didGrab = S.didHome = S.didRob = S.didUlt = S.didSpecial = false;
    const hint = HINT[id];
    show(el.tip, !!hint);
    pulse(hint?.at);
    if (!hint) return;
    text(el.tip.firstChild, touch && hint.touch ? hint.touch : hint.text);
    // On the thing it talks about: the button under the thumb, the hat on the floor, the crest at the edge.
    const w = S.size.w, hh = S.size.h, btn = touch && buttons[hint.at]?.node;
    if (btn) {
      const r = S.rects?.[hint.at] ?? (S.rects = Object.fromEntries(Object.entries(buttons).map(([n, b]) => [n, b.node.getBoundingClientRect()])))[hint.at], base = S.base ?? (S.base = root.getBoundingClientRect());
      const x = r.left - base.left + r.width / 2, y = r.top - base.top;
      flag(el.tip, 'side', settings.leftHanded ? 'left' : 'right');
      move(el.tip, clamp(x, 90, w - 14), y - 12, settings.leftHanded ? ' translate(-20%,-100%)' : ' translate(-80%,-100%)');
    } else {
      flag(el.tip, 'side', 'mid');
      let y = hh / 2 - 74;
      const ptr = hint.at === 'home' || hint.at === 'theirs' ? pointers.find((p) => p.kind === hint.at) : null;
      if (hint.at === 'hat') {
        const hat = (state.loose ?? []).filter((x) => x.s !== 0 && x.o !== me.i).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0], q = hat && view.project(hat.x, hat.y + 0.9, hat.z);
        if (q && !q.behind && q.x > 60 && q.x < w - 60 && q.y > 90 && q.y < hh - 60 && !(Math.abs(q.x - w / 2) < 90 && Math.abs(q.y - hh / 2) < 110)) return move(el.tip, q.x, q.y, ' translate(-50%,-100%)');
      }
      if (ptr && !ptr.node.hidden) kick2(ptr);
      move(el.tip, w / 2, y, ' translate(-50%,-100%)');
    }
  }
  const kick2 = (p) => flag(p.node, 'key', true);
  let pulsing = null;
  function pulse(name) {
    const next = touch ? (buttons[name] ? name : null) : skills[name] ? name : null;
    if (next === pulsing) return;
    for (const set of [buttons, skills]) if (set[pulsing]) flag(set[pulsing].node, 'pulse', false);
    pulsing = next;
    for (const set of [buttons, skills]) if (set[pulsing]) flag(set[pulsing].node, 'pulse', true);
  }

  // ---- scoreboard --------------------------------------------------------------------------------------------------------------
  function board(state, now) {
    if (now - (S.boardAt ?? -1e9) < 250) return;
    S.boardAt = now;
    const teams = boardRows(state), cols = state.mode === 'heist' ? ['defeats', 'banked', 'robbed', 'saved'] : ['defeats', 'downs', 'heads', 'hats'], small = S.size.w < 480;
    const use = small ? cols.slice(0, 3) : cols;
    const table = (rows, team) => h('section', { data: teams.length > 1 ? { team } : {} }, h('header', {}, teams.length > 1 ? [h('i', { html: crest(team) }), h('b', {}, TEAMS[team].name)] : h('b', {}, MODES[state.mode]?.name ?? T.warmup), use.map((c) => h('small', {}, T.board[c]))),
      rows.map((r) => h('div', { data: { ...(r.me ? { me: '' } : {}), ...(r.alive && !r.out ? {} : { down: '' }) } }, h('i', { html: heroFace(r.hero) }), h('span', { style: 'color:' + bright(r.color) }, r.name, r.away && h('em', {}, ' away')), use.map((c) => h('b', {}, String(r[c]))))));
    fill(el.board, h('div.ar-boardin', {}, teams.map(table)));
  }
  function setBoard(on) {
    if (S.boardOn === on) return;
    S.boardOn = on;
    S.boardAt = -1e9;
    show(el.board, on);
  }
  el.clock.addEventListener('click', () => setBoard(!S.boardOn));
  el.board.addEventListener('click', () => setBoard(false));

  return {
    root, buttons: Object.fromEntries(Object.entries(buttons).map(([n, b]) => [n, b.node])), update, banner, toast, board: setBoard, choose, throwTomato, yell,
    get defeated() { return !el.change.hidden; },
    get outNow() { return !el.heckle.hidden; },
    /** @param {{w:number,h:number}} size @param {{x:number,y:number,width:number,height:number}} area safe area */
    layout(size, area) {
      S.size = size;
      S.insetTop = area.y;
      S.insetLeft = area.x;
      S.insetRight = Math.max(0, size.w - area.x - area.width);
      S.rects = S.base = null;
    },
    /** A new match or the way back to the menu: forget everything about the old one. */
    reset() {
      S.defeat = null;
      S.shake = 0;
      S.shotAt = S.lootAt = S.readyAt = 0;
      banners.length = 0;
      shown = null;
      el.banner.hidden = true;
      clear(el.splats);
      for (const f of feed.splice(0)) f.node.remove();
      for (const t of toasts.splice(0)) t.node.remove();
      setBoard(false);
    },
    settings() { S.rects = null; if (!settings.hints) hints.stop(); },
    dispose() { root.remove(); },
  };
}
export { HATS, nameOf, plural, teamOf };
