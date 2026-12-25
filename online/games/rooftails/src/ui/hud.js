// Everything on the glass while you play: clock, tails, vitals, buttons, crosshair, paws, warnings, names, speech, feed.
// Reads the Frame and writes only what changed. It decides nothing. Buttons come from tools.js, places from layout.js.
import { CATS, KINDS, SAY, TAUNT, TAUNTS } from '../core/tables.js';
import { HITS } from '../core/wire.js';
import { TEXT, fill } from '../strings.js';
import { at, clock, css, el, flag, html, kick, rows, show, svg, text } from './dom.js';
import { icon } from './icons.js';
import { keyFor, wheelAngle } from './mapping.js';
import { createNews, shorten } from './news.js';
import { whyNot } from './tools.js';

const TAU = Math.PI * 2, LIVE = new Set(['hide', 'hunt', 'tail', 'lobby']), wrap = (a) => a - TAU * Math.round(a / TAU);
/** Direction of a sound for the arc, clockwise from straight ahead, in steps of 20 degrees: helpful, not a wall hack */
export const bearing = (camera, x, z) => (Math.round(((wrap(Math.atan2(camera.x - x, camera.z - z) - camera.yaw) / TAU) * -360) / 20) * 20 + 360) % 360;

/** Water on a cat, with or without disguise. A fake is no hit: its answer is the backfire. */
export const metCat = (e) => !!e.hits?.some((h) => HITS[h] === 'hider' || HITS[h] === 'cat');

/** @param {{parent:HTMLElement, world:HTMLElement, view:any, attach:(el:HTMLElement, verb:string) => void, onMenu:() => void, onTaunt:(n:number, el:HTMLElement) => void, onSay:(n:number) => void}} o */
export function createHud({ parent, world, view, attach, onMenu, onTaunt, onSay }) {
  const root = el('rt', parent), tags = el('rt rt-tags', world), near = el('rt-near', root), splash = el('rt-splash', root), watch = el('rt-watch', root), sag = el('rt-sag', root), box = el('rt-box', root);
  // top left
  const time = el('rt-clock rt-plate', box), digits = el('rt-num', time), tails = el('rt-tails', time), round = el('rt-round', box);
  const feed = el('rt-feed', box), gear = el('rt-gear', box, 'button', icon('gear')), line = el('rt-line rt-plate', box), lineA = el('', line, 'b'), lineB = el('', line, 'small'), lineP = el('', line, 'i');
  gear.setAttribute('aria-label', TEXT.play.settings);
  gear.addEventListener('click', onMenu);
  // vitals
  const bars = el('rt-bars', root), dry = el('rt-bar rt-dry', bars, 'div', icon('drop') + '<i><i></i></i>'), nerve = el('rt-bar rt-nerve', bars, 'div', icon('nerve') + '<i><i></i></i>'), pips = el('rt-pips', bars), pipText = el('', null, 'span');
  // middle
  const aim = el('rt-aim', root), gauge = el('', aim, 'span'), dot = el('rt-dot', aim), aimT = el('rt-aim-t', aim), aimA = el('', aimT, 'span'), aimB = el('', aimT, 'small'), hit = el('rt-hit', aim, 'div', svg('<path d="M4 4l5 5M20 4l-5 5M4 20l5-5M20 20l-5-5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'));
  const eye = el('rt-eye', root, 'div', icon('eye')), eyeT = el('', eye, 'span'), arcs = el('', root), pops = el('rt-tags', root);
  const paws = el('rt-paws', root), pawR = el('rt-paws-r', paws, 'div', [0, 1, 2].map(() => '<i>' + icon('paw') + '</i>').join('')), pawT = el('', paws, 'span'), pawB = el('', paws, 'small');
  const hop = el('rt-hop', root, 'div', '<i></i><i class="rt-hop-r"></i>'), hopT = el('', hop, 'b'), hopRing = hop.children[1];
  const tools = el('rt-tools', root), tip = el('rt-tip', root), tipT = el('', tip, 'span'), click = el('rt-click rt-plate', root), wheel = el('rt-wheel', root);
  text(click, TEXT.hud.click);
  text(hopT, TEXT.hud.hop);
  const news = createNews(), buttons = new Map(), names = new Map(), bubbles = new Map(), centre = new Map();
  let layout = null, touch = false, size = { w: 0, h: 0 }, was = { phase: '', role: '', dry: 1, nerve: 0, hiders: 0, score: null, golden: false, seat: -1 }, whyFor = 0, whyText = '', watchedFor = 0, wheelOpen = null, taught = null, shout = null, second = -1, pointsSum = 0, pointsWait = 0, gaugeFor = '', closeAt = -9, escaped = -9;

  const say = (message, { tone = '', sub = '', ms = 2000 } = {}) => {
    shout?.remove();
    const n = (shout = el('rt-shout', root));
    if (tone) n.dataset.tone = tone;
    n.append(message);
    if (sub) el('', n, 'small').append(sub);
    n.style.animationDuration = ms + 'ms';
    setTimeout(() => n.remove(), ms);
  };
  const pop = (x, y, message, tone) => {
    if (pops.childElementCount > 7) pops.firstChild.remove();
    const n = el('rt-pop', pops, 'div');
    n.dataset.tone = tone;
    el('', n, 'span').append(message);
    n.style.left = Math.round(x) + 'px';
    n.style.top = Math.round(y) + 'px';
    setTimeout(() => n.remove(), 1100);
  };
  const tell = (item) => {
    if (!item) return;
    const most = size.h < 480 || touch ? 3 : 5, live = [...feed.children].filter((n) => !('old' in n.dataset));
    for (const n of live.slice(0, Math.max(0, live.length - most + 1))) n.remove();
    const n = el('rt-plate', feed);
    if (item.tone) n.dataset.tone = item.tone;
    n.append(item.text);
    setTimeout(() => (n.dataset.old = ''), 4600);
    setTimeout(() => n.remove(), 5000);
  };
  const arc = (degrees) => {
    if (arcs.childElementCount > 4) arcs.firstChild.remove();
    const n = el('rt-arc', arcs, 'div', '<svg viewBox="0 0 92 30"><path d="M6 24Q46 -4 86 24" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M20 30Q46 12 72 30" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" opacity=".7"/></svg>'), r = Math.min(size.w * 0.42, size.h * 0.34, 300);
    n.style.transform = 'rotate(' + degrees + 'deg) translateY(' + -r + 'px)';
    setTimeout(() => n.remove(), 1700);
  };

  /** Ring around the crosshair: one mark per shot, a sweep while the blaster reloads */
  function drawGauge(me) {
    const patrol = me.role === 'patrol' && me.tankMax > 0, loading = patrol && me.reload < 1 && (me.tank <= 0 || me.reload > 0), key = patrol ? (loading ? 'r' + Math.round(me.reload * 40) : 't' + me.tank + '/' + me.tankMax) : '';
    if (key === gaugeFor) return;
    gaugeFor = key;
    if (!key) return void (gauge.innerHTML = '');
    const r = 25, spot = (a) => (29 + Math.sin(a) * r).toFixed(1) + ' ' + (29 - Math.cos(a) * r).toFixed(1);
    if (loading) gauge.innerHTML = '<svg class="rt-gauge" viewBox="0 0 58 58" style="width:58px;height:58px"><circle cx="29" cy="29" r="25" pathLength="100" stroke-dasharray="' + (me.reload * 100).toFixed(0) + ' 100" transform="rotate(-90 29 29)"/></svg>';
    else {
      const n = me.tankMax, step = TAU / n, gap = Math.min(0.17, step * 0.3);
      gauge.innerHTML = '<svg class="rt-gauge" viewBox="0 0 58 58" style="width:58px;height:58px">' + Array.from({ length: n }, (_, i) => '<path d="M' + spot(i * step + gap) + 'A' + r + ' ' + r + ' 0 0 1 ' + spot((i + 1) * step - gap) + '"' + (i < me.tank ? '' : ' data-off') + '/>').join('') + '</svg>';
    }
  }

  function place(width, height) {
    size = { w: width, h: height };
  }
  /** Buttons of tools.js. Reuses elements by verb, so a held button never loses its finger. */
  function drawTools(list) {
    const seen = new Set();
    for (const t of list) {
      const id = t.verb === 'main' || t.verb === 'lock' ? t.verb : t.verb;
      seen.add(id);
      let b = buttons.get(id);
      if (!b) {
        const n = el('rt-b', tools, 'button', '<span class="rt-b-i"></span><b class="rt-b-l"></b><small class="rt-b-n"></small><em class="rt-b-c" hidden></em><span class="rt-b-w" hidden></span><kbd></kbd>' + (id === 'lock' ? '<span class="rt-slide">' + icon('left') + icon('right') + '</span>' : ''));
        n.dataset.verb = id;
        b = { n, i: n.children[0], l: n.children[1], s: n.children[2], c: n.children[3], w: n.children[4], k: n.children[5] };
        buttons.set(id, b);
        attach(n, id);
      }
      show(b.n, true);
      html(b.i, icon(t.icon));
      text(b.l, t.label);
      text(b.s, t.name);
      text(b.k, t.key);
      show(b.k, !!t.key);
      show(b.c, t.count !== '');
      text(b.c, t.count);
      const wait = t.wait > 0.05;
      show(b.w, wait);
      if (wait) {
        text(b.w, t.wait >= 1 ? Math.ceil(t.wait) : '');
        css(b.w, '--v', (t.of > 0 ? Math.min(1, t.wait / t.of) : 1).toFixed(2));
      }
      flag(b.n, 'slot', t.slot);
      flag(b.n, 'tone', t.tone || null);
      flag(b.n, 'dim', t.dim || wait);
      flag(b.n, 'glow', t.glow);
      b.n.setAttribute('aria-label', t.label + (t.name ? ' ' + t.name : ''));
      const s = layout?.slots[t.slot];
      if (touch && s) {
        css(b.n, '--r', s.r.toFixed(1) + 'px');
        const place = 'translate3d(' + (s.x - s.r).toFixed(1) + 'px,' + (s.y - s.r).toFixed(1) + 'px,0)';
        css(b.n, '--at', place);
        css(b.n, 'transform', place);
        centre.set(t.verb, s);
      } else css(b.n, '--r', '28px');
    }
    for (const [id, b] of buttons) if (!seen.has(id)) show(b.n, false), centre.delete(id);
  }

  /** One prompt on the thing it talks about */
  function drawTip(now, message) {
    show(tip, !!now);
    const b = now ? buttons.get(now.anchor) : null, el2 = b && !b.n.hidden ? b.n : null;
    if (taught !== el2) {
      taught?.classList.remove('rt-taught');
      el2?.classList.add('rt-taught');
      taught = el2;
    }
    if (!now) return;
    text(tipT, message);
    const w = tipT.offsetWidth || 160, h = tipT.offsetHeight || 34, safe = layout.safe;
    let x = size.w / 2, y = size.h * 0.5 + 62, to = 'none';
    if (el2) {
      const r = el2.getBoundingClientRect(), o = root.getBoundingClientRect();
      [x, y, to] = [r.left - o.left + r.width / 2, r.top - o.top - 14 - h, 'down'];
      if (r.width > 70 && touch) y -= 4;
    } else if (now.anchor === 'stick' && touch) [x, y, to] = [layout.stick.x, layout.stick.y - layout.stick.r - 12 - h, 'down'];
    else if (now.anchor === 'stick') y = size.h * 0.66;
    const left = Math.max(safe.left + 8, Math.min(safe.right - 8 - w, x - w / 2));
    at(tip, left, y);
    css(tipT, '--ax', Math.round(Math.max(14, Math.min(w - 14, x - left))) + 'px');
    flag(tip, 'to', to);
  }

  /** @param {{kind:'taunt'|'say', index:number, sticky:boolean, x?:number, y?:number}|null} o */
  function drawWheel(o, me, mine, unlockedAt) {
    show(wheel, !!o);
    if (!o) return void (wheelOpen = null);
    const taunts = o.kind === 'taunt', list = taunts ? TAUNTS.map((t) => t.name) : SAY[me.role === 'patrol' ? 'patrol' : 'hider'];
    if (wheelOpen !== o.kind) {
      wheelOpen = o.kind;
      wheel.replaceChildren();
      list.forEach((name, i) => {
        const a = wheelAngle(i, list.length), n = el('', wheel, 'button'), b = el('', n, 'span');
        b.append(name);
        n.style.transform = 'translate(' + Math.round(Math.sin(a) * 91) + 'px,' + Math.round(-Math.cos(a) * 95) + 'px)';
        const shut = taunts && !unlockedAt(i);
        if (shut) n.dataset.shut = '', el('', n, 'small', '').append(fill(TEXT.hud.level, { n: TAUNTS[i].level }));
        if (taunts && i === mine) n.dataset.mine = '';
        n.addEventListener('click', (e) => {
          e.stopPropagation();
          taunts ? onTaunt(i, n) : onSay(i);
        });
      });
    }
    const safe = layout.safe, r = 142;
    at(wheel, Math.max(safe.left + r, Math.min(safe.right - r, o.x ?? size.w / 2)), Math.max(safe.top + r, Math.min(safe.bottom - r, o.y ?? size.h / 2)));
    [...wheel.children].forEach((n, i) => flag(n, 'on', i === o.index));
  }

  /** A word above my own body */
  const overMe = (f, words, tone) => {
    const p = view.project(f.me.x, f.me.y + (f.me.kind >= 0 ? KINDS[f.me.kind].h : 0.6) + 0.15, f.me.z);
    pop(p.ok ? p.x : size.w / 2, Math.max((layout?.safe.top ?? 0) + 70, p.ok ? p.y : size.h * 0.4), words, tone);
  };
  function events(f, { options, words = {} }) {
    const { me } = f, mine = (seat) => seat === me.seat && me.seat >= 0;
    for (const e of f.events) {
      tell(news.line(e, f));
      if (e.type === 'you.hit') {
        kick(splash, 'rt-on');
        kick(dry, 'rt-hurt');
      } else if (e.type === 'you.near') {
        kick(near, 'rt-on');
        if (f.clock - closeAt > 4) overMe(f, TEXT.hud.near, 'close'), (closeAt = f.clock);
      }
      else if (e.type === 'you.no') {
        whyText = TEXT.no[e.why] ?? '';
        whyFor = whyText ? 1.2 : 0;
      } else if (e.type === 'you.nerve' && e.n >= 1) {
        if (e.why === 'hop') overMe(f, TEXT.hud.perfect, 'points');
        const r = nerve.getBoundingClientRect(), o = root.getBoundingClientRect();
        if (r.width) pop(r.right - o.left - 12, r.top - o.top - 18, fill(TEXT.hud.points, { n: Math.round(e.n) }), 'nerve');
      } else if (e.type === 'you.hat') say(TEXT.hat, { ms: 1800 });
      else if ((e.type === 'verdict' || (e.type === 'shot' && mine(e.s) && e.sure !== 0)) && metCat(e)) {
        hit.dataset.kind = 'hit';
        kick(hit, 'rt-on');
      } else if (e.type === 'verdict' && e.back) kick(splash, 'rt-on');
      if (e.type === 'caught') {
        const by = f.seats.find((s) => s.seat === e.by), who = f.seats.find((s) => s.seat === e.s);
        if (mine(e.by)) {
          hit.dataset.kind = 'catch';
          kick(hit, 'rt-on');
          pop(size.w / 2, size.h * 0.5 - 86, (who?.name ?? '') + '!', 'role');
        } else if (mine(e.s)) say(TEXT.caught.title, { tone: 'role', sub: by ? fill(TEXT.caught.by, { name: by.name }) : '', ms: 2200 });
        const i = tails.children[Math.max(0, e.left)];
        if (i?.tagName === 'I') kick(i, 'rt-fall');
      }
      if (e.type === 'escape') say(TEXT.over.escape, { tone: 'role', sub: f.seats.find((s) => s.seat === e.s)?.name ?? '', ms: 2600 }), (escaped = f.clock);
      if (e.type === 'over' && f.clock - escaped > 3) {
        const n = f.match.hiders;
        say(TEXT.over[e.winner] ?? '', { tone: e.winner, sub: e.winner === 'patrol' ? TEXT.over.all : n === 1 ? TEXT.over.one : n > 1 ? fill(TEXT.over.dry, { n }) : '', ms: 2300 });
      }
      if (e.type === 'late' && me.mover >= 0 && e.m === me.mover) overMe(f, TEXT.hud.late, 'bad');
      if (e.type === 'world' && words[e.id]) say(words[e.id], { ms: 2200 });
      if (e.type === 'say' && !(me.role === 'patrol' && e.side === 'hider')) {
        const list = SAY[e.side] ?? SAY.hider;
        speak(e.s, TEXT.hud.mark[e.mark] ?? list[e.n] ?? '', e.side, !!TEXT.hud.mark[e.mark]);
      }
      // Whistles within hearing, for phones and for ears that do not work as pairs
      if (options.arcs && (e.type === 'taunt' || (e.type === 'haunt' && e.how === 'whistle'))) {
        const [x, y, z] = e.type === 'taunt' ? e.at : e.to, reach = e.auto ? TAUNT.autoHear : (TAUNTS[e.n]?.hear ?? 12), own = e.type === 'taunt' && e.m >= 0 && e.m === me.mover, d = Math.hypot(x - f.camera.x, y - f.camera.y, z - f.camera.z);
        if (!own && d < reach + (f.camera.boom ?? 0) && d > 1.5) arc(bearing(f.camera, x, z));
      }
    }
  }
  /** mark = only '?' or '!' over the head of a suspicious bot */
  const speak = (seat, words, side, mark = false) => {
    if (mark && bubbles.has(seat) && !bubbles.get(seat).mark) return;
    bubbles.get(seat)?.n.remove();
    const n = el('rt-bubble', tags);
    n.dataset.side = side;
    if (mark) n.dataset.mark = '';
    el('', n, 'span').append(words);
    bubbles.set(seat, { n, until: mark ? 1.1 : 2.7, seat, mark });
  };

  /** Where a player's body is, or null when this player must not know */
  function bodyOf(f, seat) {
    const a = f.actors.find((v) => v.seat === seat);
    if (a) return { x: a.x, y: a.y + (CATS[a.form]?.h ?? 0.8), z: a.z };
    if (f.me.role === 'patrol') return null;
    for (const m of f.movers) if (f.crew.get(m.id) === seat || (m.me && seat === f.me.seat)) return { x: m.x, y: m.y + KINDS[m.kind].h, z: m.z };
    return null;
  }
  function people(f, dt) {
    const wanted = [];
    if (f.me.role !== 'patrol' || f.match.phase === 'lobby') {
      const add = (seat, x, y, z) => {
        const s = f.seats.find((v) => v.seat === seat), p = s && !s.me && seat !== f.me.seat ? view.project(x, y + 0.28, z) : null, far = p?.ok ? Math.hypot(x - f.camera.x, z - f.camera.z) : 99;
        if (p?.ok && far < 26) wanted.push({ id: seat, name: s.name, color: s.color, x: p.x, y: p.y, far });
      };
      for (const a of f.actors) if (!a.me && a.name && a.seat >= 0) add(a.seat, a.x, a.y + (CATS[a.form]?.h ?? 0.8), a.z);
      if (f.me.role !== 'patrol') for (const m of f.movers) if (!m.me && f.crew.has(m.id)) add(f.crew.get(m.id), m.x, m.y + KINDS[m.kind].h, m.z);
    } else for (const a of f.actors) if (!a.me && a.name && a.form === 'patrol') {
      const p = view.project(a.x, a.y + 1.1, a.z), far = Math.hypot(a.x - f.camera.x, a.z - f.camera.z);
      if (p.ok && far < 18) wanted.push({ id: a.seat, name: a.name, color: f.seats.find((s) => s.seat === a.seat)?.color, x: p.x, y: p.y, far });
    }
    wanted.sort((a, b) => a.far - b.far);
    const seen = new Set();
    for (const t of wanted.slice(0, 7)) {
      let n = names.get(t.id);
      if (!n) names.set(t.id, (n = el('rt-tag', tags, 'div', '<span><b></b></span>')));
      seen.add(t.id);
      text(n.firstChild.firstChild, shorten(t.name, 12));
      css(n.firstChild, '--c', t.color ?? '#fff');
      css(n, 'opacity', (t.far < 14 ? 1 : 1 - (t.far - 14) / 14).toFixed(2));
      at(n, t.x, t.y);
    }
    for (const [id, n] of names) if (!seen.has(id)) n.remove(), names.delete(id);
    for (const [id, b] of bubbles) {
      b.until -= dt;
      const body = bodyOf(f, b.seat), p = body && view.project(body.x, body.y + 0.42, body.z);
      if (b.until <= 0 || !body) {
        b.n.remove();
        bubbles.delete(id);
        continue;
      }
      const m = 70;
      if (p.ok || b.seat === f.me.seat) at(b.n, Math.max(m, Math.min(size.w - m, p.ok ? p.x : size.w / 2)), Math.max((layout?.safe.top ?? 0) + 60, Math.min(size.h - 60, p.ok ? p.y : size.h * 0.36)));
      css(b.n, 'opacity', p.ok || b.seat === f.me.seat ? '1' : '0');
    }
  }

  return {
    root, buttons,
    /** @param {{layout:any, touch:boolean, width:number, height:number, device:string}} o */
    arrange(o) {
      layout = o.layout;
      touch = o.touch;
      place(o.width, o.height);
      flag(root, 'input', o.touch ? 'touch' : o.device === 'touch' ? 'keyboard' : o.device);
      if (o.touch) at(bars, o.layout.bars.x, o.layout.bars.y);
      else css(bars, 'transform', 'none');
      const s = o.layout.safe;
      css(bars, 'margin', o.touch ? '0' : '0 0 ' + (o.height - s.bottom + 12) + 'px ' + (s.left + 14) + 'px');
      css(tools, 'inset', o.touch ? '0' : 'auto ' + (o.width - s.right + 14) + 'px ' + (o.height - s.bottom + 16) + 'px auto');
    },
    say, pop, tell,
    /**
     * @param {any} f Frame
     * @param {{list:any[], tip:any, tipText:string, wheel:any, tauntNow:number, canTaunt:(n:number) => boolean, options:any, locked:boolean, menu:boolean, calm:boolean}} o
     */
    update(f, o) {
      const { me, match, dt } = f, phase = match.phase, live = LIVE.has(phase), ghost = me.role === 'ghost' || me.role === 'watch', patrol = me.role === 'patrol', yard = me.role === 'yard', prop = me.kind >= 0, inRound = phase === 'hide' || phase === 'hunt' || phase === 'tail';
      flag(root, 'role', me.role);
      flag(tags, 'role', me.role);
      flag(root, 'menu', o.menu);
      flag(root, 'calm', o.calm);
      if (phase !== was.phase) {
        if (phase === 'hide' && patrol === false && me.role === 'hider') say(TEXT.hide.title, { tone: 'role', sub: TEXT.hide.soon, ms: 2000 });
        if (phase === 'hunt') say(patrol ? TEXT.hunt.patrol : TEXT.hunt.hider, { tone: patrol ? 'role' : '', ms: 1700 });
        if (phase === 'role' || phase === 'lobby') news.reset(), feed.replaceChildren();
        was.score = null;
      }
      events(f, o);

      // clock and tails
      show(time, inRound);
      show(round, inRound && match.rounds > 1 && size.h > 420);
      if (inRound) {
        const left = clock(match.left), s = Math.ceil(match.left);
        text(digits, left);
        flag(time, 'hurry', s <= 10 && phase !== 'hide');
        const few = match.hidersMax <= (size.w < 420 ? 6 : 8), key = few ? match.hidersMax : -1;
        rows(tails, few ? Array.from({ length: key }, (_, i) => i) : [0], (v) => v, () => el('', null, 'i', icon('tail')), (n, i) => flag(n, 'gone', few && i >= match.hiders));
        if (!few) {
          tails.__n ??= el('', null, 'span');
          tails.append(tails.__n);
          text(tails.__n, match.hiders);
        } else tails.__n?.remove();
        text(round, fill(match.golden ? TEXT.card.golden.split('.')[0] : TEXT.card.round, { n: match.round, of: match.rounds }));
        // Last seconds before the Patrol comes
        if (phase === 'hide' && s <= 3 && s > 0 && s !== second) {
          const n = el('rt-tick', root);
          n.append(String(s));
          setTimeout(() => n.remove(), 900);
        }
        second = s;
      }

      // one line at the top
      const tail = phase === 'tail' ? match.tail : null, bossLine = tail ? 'tail' : phase === 'hide' && patrol ? 'role' : '';
      show(line, !!bossLine);
      if (bossLine) {
        flag(line, 'tone', bossLine);
        const last = tail && f.seats.find((s) => s.seat === tail.seat), isMe = tail?.seat === me.seat;
        text(lineA, tail ? (isMe ? TEXT.tail.short + '!' : fill(TEXT.tail.title, { name: last?.name ?? '' })) : TEXT.caseThePlace);
        text(lineB, tail ? (tail.ring > 0 ? TEXT.tail.ring : isMe ? TEXT.tail.me : patrol ? TEXT.tail.patrol : ghost ? TEXT.tail.ghost : '') : '');
        show(lineB, !!lineB.textContent);
        show(lineP, !!tail && tail.ring > 0);
        if (tail) css(lineP, '--v', Math.min(1, tail.ring ?? 0).toFixed(2));
      }

      // vitals
      show(bars, live && (inRound || (yard && (me.dry < 1 || prop))));
      show(dry, !ghost);
      css(dry, '--v', me.dry.toFixed(3));
      flag(dry, 'low', me.dry < 0.35 && inRound);
      show(nerve, me.role === 'hider');
      css(nerve, '--v', Math.min(1, me.nerve).toFixed(3));
      if (me.role === 'hider' && was.nerve > 0.6 && me.nerve < was.nerve - 0.4) {
        kick(nerve, 'rt-full');
        const r = nerve.getBoundingClientRect(), b = root.getBoundingClientRect();
        if (r.width) pop(Math.max(120, r.left - b.left + 90), r.top - b.top - 22, TEXT.hud.refill, 'nerve');
      }
      show(pips, ghost && me.role === 'ghost' && inRound);
      if (ghost && !pips.hidden) {
        rows(pips, [0, 1, 2], (v) => v, () => el('', null, 'i', icon('ghost')), (n, i) => flag(n, 'on', i < Math.floor(me.energy + 0.01)));
        pips.append(pipText);
        text(pipText, TEXT.hud.energy);
      }
      show(sag, me.soaked > 0);

      // crosshair
      const aiming = live && me.role !== 'watch' && !o.wheel;
      show(aim, aiming);
      if (aiming) {
        drawGauge(me);
        const t = me.target, ok = !!t?.ok;
        flag(aim, 'form', me.role);
        flag(aim, 'ok', ok && !patrol);
        whyFor -= dt;
        const why = whyFor > 0 ? whyText : me.soaked > 0 ? TEXT.soaked : whyNot(me), showName = !patrol && t && (ok || why);
        text(aimA, me.soaked > 0 ? TEXT.soaked : showName ? t.name : '');
        text(aimB, me.soaked > 0 ? '' : why);
        show(aimB, !!aimB.textContent);
      }

      // paws under my own body
      const placing = me.role === 'hider' && prop && !!me.fit && inRound && !(me.locked && me.watched > 0.3), foot = placing ? view.project(me.x, me.y - 0.06, me.z) : null;
      show(paws, !!foot?.ok);
      if (foot?.ok) {
        flag(paws, 'n', me.fit.paws);
        [...pawR.children].forEach((n, i) => flag(n, 'on', i < me.fit.paws));
        text(pawT, TEXT.fit[me.fit.paws]);
        text(pawB, me.locked ? '' : (TEXT.fitTips[me.fit.tip] ?? ''));
        at(paws, Math.max(90, Math.min(size.w - 90, foot.x)), Math.min(foot.y + 8, (touch ? layout.stick.y - layout.stick.r : layout.safe.bottom - 80) - 70));
      }

      // eyes on me
      watchedFor = me.watched > 0.25 ? watchedFor + dt : Math.max(0, watchedFor - dt * 2);
      const seen = me.role === 'hider' && inRound ? me.watched : 0;
      css(watch, '--v', (seen * 0.85).toFixed(2));
      css(eye, 'opacity', Math.min(1, seen * 1.6).toFixed(2));
      css(eye, '--open', Math.max(0.12, Math.min(1, seen * 1.3)).toFixed(2));
      text(eyeT, watchedFor > 0.5 && prop ? TEXT.watched : '');

      // the hop after a stomp
      const cue = me.hopCue, body = cue && view.project(me.target && ghost ? me.target.x : me.x, (me.target && ghost ? me.target.y : me.y) + (prop ? KINDS[me.kind].h / 2 : 0.4), me.target && ghost ? me.target.z : me.z);
      show(hop, !!cue && (body?.ok ?? false));
      if (cue && body?.ok) {
        at(hop, body.x, body.y);
        css(hopRing, '--s', (1 + Math.max(0, cue.at) / Math.max(0.2, cue.seconds) * 1.25).toFixed(2));
        flag(hop, 'now', Math.abs(cue.at) < 0.16);
      }

      // points of my own seat, small change is added up first
      const mine = f.seats.find((s) => s.seat === me.seat);
      if (mine && inRound) {
        if (was.score != null && mine.score > was.score && was.seat === me.seat) pointsSum += mine.score - was.score;
        was.score = mine.score;
        if (pointsSum >= 3 && (pointsWait -= dt) <= 0) {
          pop(size.w / 2 + 62, size.h / 2 - 34, fill(TEXT.hud.points, { n: Math.round(pointsSum) }), 'points');
          pointsSum = 0;
          pointsWait = 0.5;
        }
      } else pointsSum = 0;

      show(tools, live);
      drawTools(live ? o.list : []);
      drawTip(live && !o.wheel ? o.tip : null, o.tipText);
      drawWheel(live ? o.wheel : null, me, o.tauntNow, o.canTaunt);
      show(click, live && !touch && !o.locked && o.askLock);
      show(gear, o.menu && phase !== 'role');
      people(f, dt);
      Object.assign(was, { phase, role: me.role, nerve: me.nerve, seat: me.seat });
    },
    /** Centre of a button in px, for wheels */
    spot: (verb) => centre.get(verb) ?? null,
    hide(on) {
      show(root, !on);
      show(tags, !on);
    },
  };
}
