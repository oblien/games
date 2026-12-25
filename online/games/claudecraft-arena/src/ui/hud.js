// The fight on screen: name plates, marks, cast bars, numbers, arrows, bubbles, team portraits, clock, my health and Hype, target, minimap.
// Built once, then only transform, opacity and short texts change. Nothing here reads the layout of the page.
import { Vector3 } from 'three';
import { ABILITIES } from '../data/abilities.js';
import { FIELD } from '../data/arenas.js';
import { BOON } from '../data/boons.js';
import { CLASSES } from '../data/classes.js';
import { TEAMS } from '../data/palette.js';
import { RING, ROUND } from '../data/rules.js';
import { fill, TEXT } from '../data/strings.js';
import { has, LINES } from '../protocol.js';
import { faceAt, glyphHtml, iconAt, MARK_ART, SHAPES } from './art.js';
import { attr, clamp, css, el, place, replay, text } from './dom.js';

const PLATES = 8, NUMBERS = 12, SIGNS = 6, ARROWS = 5;
/** Status bits worth a small picture above a head, most important first. */
const STATES = [['stun', 'sparkle'], ['down', 'sparkle'], ['root', 'snow'], ['unarmed', 'fist'], ['burn', 'fire'], ['poison', 'potion'], ['slow', 'wind'], ['weak', 'shield'], ['immune', 'star'], ['safe', 'star']];
/** Kinds of damage numbers, weakest first. */
const DAMAGE = ['hit', 'heavy', 'crit', 'pop'];
const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const shapeOf = (match, team) => (match.ffa ? 'square' : TEAMS[team]?.shape ?? 'square');

export function createHud({ stage, ctx, lock }) {
  const world = el('hw', stage.layer('world')), hud = el('hh', stage.layer('hud')), v = new Vector3();
  const tints = el('hv', world), low = el('hv-low', tints), hurt = el('hv-hurt', tints);
  let view = { w: 1, h: 1, top: 0, bottom: 0, left: 0, right: 0 }, form = 'wide', touch = false, plan = null, roster = '', time = 0;
  const spot = Array.from({ length: 16 }, () => ({ x: 0, y: 0, on: false, d: 99 }));

  // ---- pools
  const plates = Array.from({ length: PLATES }, () => {
    const n = el('pl', world), mark = el('pl-mark', n), art = el('gl', mark, 'span'), ring = el('pl-ring', mark, 'i'), cast = el('pl-cast', n), castFill = el('', cast, 'i'), castName = el('', cast, 'span');
    const name = el('pl-name', n), shape = el('gl', name, 'span'), label = el('', name, 'bdi'), bar = el('pl-bar', n), ghost = el('gh', bar, 'i'), hp = el('hp', bar, 'i'), shield = el('sl', bar, 'i'), states = el('pl-st', n);
    return { n, mark, art, ring, cast, castFill, castName, name, shape, label, bar, ghost, hp, shield, states, slot: -1, seen: 1, was: 'none', st: '' };
  });
  const numbers = Array.from({ length: NUMBERS }, () => ({ n: el('nb', world), slot: -1, born: -9, sum: 0, kind: '', dx: 0 }));
  for (const p of numbers) p.b = el('', p.n, 'b');
  const signs = Array.from({ length: SIGNS }, () => ({ n: el('sg', world), slot: -1, born: -9 }));
  for (const p of signs) p.b = el('', p.n, 'b');
  const arrows = Array.from({ length: ARROWS }, () => {
    const n = el('ar', world), turn = el('ar-t', n), head = el('gl', turn, 'span'), pic = el('fc', n, 'i');
    head.innerHTML = glyphHtml('arrow');
    return { n, turn, pic };
  });
  const goal = el('rg', world), goalTurn = el('ar-t', goal), goalCrown = el('gl', goal, 'span'), goalText = el('', goal, 'b');
  el('gl', goalTurn, 'span').innerHTML = glyphHtml('arrow');
  goalCrown.innerHTML = glyphHtml('crown');
  const bubbles = new Map();

  // ---- fixed parts
  const top = el('tb', hud), sides = [el('tb-side', top), el('tb-mid', top), el('tb-side', top)], mid = sides[1];
  const clockBox = el('tb-clock', mid), clockIcon = el('gl', clockBox, 'span'), clockText = el('', clockBox, 'b'), midText = el('tb-sub', mid, 'span');
  clockIcon.innerHTML = glyphHtml('fire');
  const chips = new Map(), pips = [el('tb-pips tb-p0', null), el('tb-pips tb-p1', null)];
  const own = el('me', hud), ownFace = el('fc me-face', own, 'i'), ownIn = el('me-in', own), ownCast = el('me-cast', ownIn), ownCastFill = el('', ownCast, 'i'), ownCastName = el('', ownCast, 'span'), ownStates = el('me-st', ownIn);
  const hpBar = el('me-hp', ownIn), hpGhost = el('gh', hpBar, 'i'), hpFill = el('hp', hpBar, 'i'), hpShield = el('sl', hpBar, 'i'), hpText = el('', hpBar, 'b');
  const hype = el('me-hype', ownIn), hypeFill = el('', hype, 'i'), hypeIcon = el('gl', hype, 'span'), hypeText = el('', hype, 'b'), note = el('me-note', ownIn);
  hypeIcon.innerHTML = glyphHtml('fire');
  const foe = el('tg', hud), foeFace = el('fc me-face', foe, 'i'), foeIn = el('me-in', foe), foeName = el('tg-name', foeIn), foeBar = el('me-hp', foeIn), foeFill = el('hp', foeBar, 'i'), foeShield = el('sl', foeBar, 'i'), foeText = el('', foeBar, 'b'), foeCast = el('me-cast', foeIn), foeCastFill = el('', foeCast, 'i'), foeCastName = el('', foeCast, 'span');
  const map = el('mm', hud), dots = Array.from({ length: 12 }, () => el('mm-d', map)), mapRing = el('mm-r', map);
  let ghostMe = 1, ghostT = 0, mapTick = 0, hot = 0;

  // ---- team portraits
  function chip(slot) {
    const n = el('ch', null, 'button'), pic = el('ch-p', n), face = el('fc', pic, 'i'), bird = el('gl ch-b', pic, 'span'), free = el('gl ch-f', n, 'span'), crown = el('gl ch-c', n, 'span'), bar = el('ch-h', n), hp = el('hp', bar, 'i'), name = el('ch-n', n, 'bdi'), boons = el('ch-o', n), points = el('ch-s', n, 'b');
    n.dataset.ui = '';
    n.tabIndex = -1;
    bird.innerHTML = glyphHtml('chicken');
    free.innerHTML = glyphHtml('fist');
    crown.innerHTML = glyphHtml('crown');
    n.addEventListener('pointerdown', (e) => (e.preventDefault(), lock(slot)));
    return { n, face, hp, name, boons, points, list: '' };
  }
  /** Runs only when somebody comes, goes or changes sides. */
  function seat(frame) {
    const m = frame.match, mine = frame.me?.team ?? 0, people = frame.units.filter((u) => u.on);
    const next = [m.mode, m.ffa, mine, m.goal, form, ...people.map((u) => u.slot + u.cls + u.team + u.name + u.seat)].join('|');
    if (next === roster) return;
    roster = next;
    for (const c of chips.values()) c.n.remove();
    chips.clear();
    const order = m.ffa ? people : people.sort((a, b) => a.slot - b.slot), half = Math.ceil(order.length / 2);
    top.dataset.many = String(m.ffa ? half : Math.max(1, people.filter((u) => u.team === mine).length, people.filter((u) => u.team !== mine).length));
    order.forEach((u, i) => {
      const c = chip(u.slot), side = m.ffa ? (i < half ? 0 : 2) : u.team === mine ? 0 : 2;
      css(c.n, '--c', u.color);
      css(c.face, 'background-position', faceAt(u.cls));
      text(c.name, u.name);
      c.n.setAttribute('aria-label', u.name);
      attr(c.n, 'data-me', u.me);
      sides[side].append(c.n);
      chips.set(u.slot, c);
    });
    for (const i of [0, 1]) {
      const side = m.ffa ? null : i ? 1 - mine : mine;
      pips[i].replaceChildren();
      pips[i].remove();
      if (side == null) continue;
      css(pips[i], '--c', TEAMS[side].color);
      pips[i].dataset.team = side;
      if (m.mode === 'arena') for (let k = 0; k < m.goal; k++) el('gl', pips[i], 'span').innerHTML = SHAPES[TEAMS[side].shape];
      else el('tb-points', pips[i], 'b');
      i ? mid.append(pips[1]) : mid.prepend(pips[0]);
    }
  }
  function portraits(frame) {
    const m = frame.match;
    for (const [slot, c] of chips) {
      const u = frame.units[slot], down = u.form !== 'fighter';
      css(c.hp, 'transform', 'scaleX(' + (down ? 0 : u.hp).toFixed(2) + ')');
      attr(c.n, 'data-down', down);
      attr(c.n, 'data-low', !down && u.hp < 0.3);
      attr(c.n, 'data-target', frame.target?.slot === slot);
      attr(c.n, 'data-free', !u.ally && has(u, 'breakReady'));
      attr(c.n, 'data-king', has(u, 'crown') || m.king === slot);
      const list = u.boons.join();
      if (c.list !== list) {
        c.list = list;
        c.boons.replaceChildren();
        for (const id of u.boons.slice(-4)) css(el('ic', c.boons, 'i'), 'background-position', iconAt(BOON[id]?.icon));
      }
      text(c.points, m.ffa && m.mode !== 'arena' ? Math.floor(m.points[slot] ?? 0) : m.ffa ? m.score[slot] ?? 0 : '');
    }
    if (!m.ffa) for (const i of [0, 1]) {
      const side = Number(pips[i].dataset.team ?? i);
      if (m.mode === 'arena') [...pips[i].children].forEach((n, k) => attr(n, 'data-on', k < (m.score[side] ?? 0)));
      else if (pips[i].firstChild) text(pips[i].firstChild, Math.floor((m.mode === 'ring' ? m.points[side] : m.score[side]) ?? 0));
    }
  }
  function clocks(frame) {
    const m = frame.match, running = m.phase === 'fight';
    let left = 0, burning = false, sub = '';
    if (m.mode === 'arena') {
      left = ROUND.burnAt - Math.max(0, frame.clock);
      burning = running && left <= 0;
      if (running && frame.dampen > 0.02) sub = fill(TEXT.hud.noHeal, { n: Math.round(frame.dampen * 100) });
      else if (m.score.some((s) => s > 0) === false) sub = fill(TEXT.hud.toGoal, { n: m.goal });
    } else {
      left = (m.mode === 'rush' ? 240 : RING.limit) - Math.max(0, frame.clock);
      sub = fill(TEXT.hud.toGoal, { n: m.goal });
    }
    attr(clockBox, 'data-burn', burning);
    attr(clockBox, 'data-hot', running && left > 0 && left <= 10);
    text(clockText, burning ? clock(-left) : clock(Math.max(0, Math.ceil(left))));
    text(midText, sub);
  }

  // ---- the world
  function locate(frame) {
    const { camera } = ctx.engine, fighters = ctx.parts.fighters, eye = frame.watch ?? frame.me;
    camera.updateMatrixWorld();
    for (const u of frame.units) {
      const s = spot[u.slot];
      s.on = false;
      if (!u.on || u.form === 'out') continue;
      if (!fighters?.position?.(u.slot, v, 'over')) v.set(u.x, u.y + CLASSES[u.cls].height + 0.45, u.z);
      s.d = Math.hypot(camera.position.x - v.x, camera.position.z - v.z);
      v.project(camera);
      s.behind = v.z > 1 || v.z < -1;
      s.x = (v.x * 0.5 + 0.5) * view.w;
      s.y = (0.5 - v.y * 0.5) * view.h;
      s.on = !s.behind && s.x > -30 && s.x < view.w + 30 && s.y > view.top - 30 && s.y < view.h + 20;
      s.near = eye ? Math.hypot(u.x - eye.x, u.z - eye.z) : 0;
    }
  }
  function drawPlates(frame, dt) {
    const target = frame.target?.slot ?? -1, list = frame.units.filter((u) => u.on && u.form !== 'out' && spot[u.slot].on);
    if (list.length > PLATES) list.sort((a, b) => (b.slot === target) - (a.slot === target) || b.me - a.me || spot[a.slot].near - spot[b.slot].near).length = PLATES;
    for (const p of plates) if (p.slot >= 0 && !list.some((u) => u.slot === p.slot)) (p.slot = -1), attr(p.n, 'data-on', false);
    for (const u of list) {
      let p = plates.find((x) => x.slot === u.slot);
      if (!p) {
        p = plates.find((x) => x.slot < 0);
        if (!p) continue;
        p.slot = u.slot;
        p.seen = u.hp;
        p.was = u.mark;
        attr(p.n, 'data-on', true);
        css(p.n, '--c', u.color);
      }
      const s = spot[u.slot], fighter = u.form === 'fighter', scale = clamp(1.16 - s.d * 0.018, 0.7, 1);
      css(p.n, '--c', u.color);
      place(p.n, s.x, Math.max(view.top + 46, s.y), scale);
      css(p.n, 'z-index', String(u.slot === target ? 60 : Math.round(50 - s.d)));
      attr(p.n, 'data-side', u.me ? 'me' : u.ally ? 'ally' : 'enemy');
      attr(p.n, 'data-target', u.slot === target);
      attr(p.n, 'data-bird', !fighter);
      text(p.label, u.name);
      const shape = shapeOf(frame.match, u.team);
      if (p.shape.__s !== shape) p.shape.innerHTML = SHAPES[(p.shape.__s = shape)];
      if (fighter && !u.me) {
        p.seen = u.hp > p.seen ? u.hp : p.seen + (u.hp - p.seen) * Math.min(1, dt * 4);
        css(p.hp, 'transform', 'scaleX(' + u.hp.toFixed(3) + ')');
        css(p.ghost, 'transform', 'scaleX(' + p.seen.toFixed(3) + ')');
        css(p.shield, 'transform', 'scaleX(' + Math.min(1, u.shield).toFixed(2) + ')');
        attr(p.bar, 'data-low', u.hp < 0.3);
      }
      // The mark stamps in, then stays as big as a thumb nail.
      const mark = fighter ? u.mark : 'none';
      if (p.was !== mark || p.drawn !== mark) {
        if (mark !== 'none' && MARK_ART[mark]) {
          if (p.drawn !== mark) p.art.innerHTML = MARK_ART[mark];
          replay(p.mark, 'stamp');
        }
        p.was = p.drawn = mark;
        attr(p.mark, 'data-on', mark !== 'none');
      }
      if (mark !== 'none') attr(p.mark, 'data-late', u.markT < 1.5);
      const casting = fighter && u.act === 'cast' && u.castT > 0;
      attr(p.cast, 'data-on', casting && !u.me);
      if (casting) {
        css(p.castFill, 'transform', 'scaleX(' + clamp(u.actT / u.castT, 0, 1).toFixed(3) + ')');
        text(p.castName, ABILITIES[u.cls + '.big']?.name ?? '');
      }
      const states = fighter ? STATES.filter(([id]) => has(u, id)).slice(0, 3).map(([, glyph]) => glyph).filter((g, i, all) => all.indexOf(g) === i).join() : '';
      if (p.st !== states) {
        p.st = states;
        p.states.innerHTML = states ? states.split(',').map((g) => '<span class="gl" data-g="' + g + '">' + glyphHtml(g) + '</span>').join('') : '';
      }
    }
  }
  /** One number per target and kind. Hits that follow quickly add up and pop again. */
  function number(slot, amount, kind) {
    if (!(amount > 0)) return;
    const strong = DAMAGE.indexOf(kind);
    let p = numbers.find((x) => x.slot === slot && time - x.born < 0.34 && (x.kind === kind || (strong >= 0 && DAMAGE.includes(x.kind))));
    if (p) {
      p.sum += amount;
      if (strong > DAMAGE.indexOf(p.kind)) p.kind = kind;
    } else {
      const mine = numbers.filter((x) => x.slot === slot && time - x.born < 0.8).length;
      p = numbers.reduce((a, b) => (a.born <= b.born ? a : b));
      Object.assign(p, { sum: amount, slot, kind, dx: (kind === 'heal' ? -34 : 0) + [0, 40, -40][mine % 3], dy: [34, 16, 22][mine % 3] });
    }
    kind = p.kind;
    p.born = time;
    text(p.b, (kind === 'heal' ? '+' : '') + Math.round(p.sum));
    attr(p.n, 'data-kind', kind);
    attr(p.n, 'data-big', p.sum >= 130);
    replay(p.n, 'run');
  }
  function sign(slot, words, tone, big) {
    if (slot == null || !words) return;
    const p = signs.find((x) => x.slot === slot && x.words === words && time - x.born < 0.8) ?? signs.reduce((a, b) => (a.born <= b.born ? a : b));
    if (p.slot === slot && p.words === words && time - p.born < 0.8) return;
    Object.assign(p, { slot, words, born: time });
    text(p.b, words);
    css(p.n, '--c', tone);
    attr(p.n, 'data-big', !!big);
    replay(p.n, 'run');
  }
  function float() {
    for (const p of numbers) if (p.slot >= 0) {
      const s = spot[p.slot], alive = time - p.born < 1.05 && s?.on;
      attr(p.n, 'data-on', alive);
      if (!alive) {
        if (time - p.born > 1.05) p.slot = -1;
        continue;
      }
      place(p.n, clamp(s.x + p.dx, 34, view.w - 34), s.y + p.dy);
    }
    for (const p of signs) if (p.slot >= 0) {
      const s = spot[p.slot], alive = time - p.born < 1.25 && s?.on;
      attr(p.n, 'data-on', alive);
      if (!alive) {
        if (time - p.born > 1.25) p.slot = -1;
        continue;
      }
      place(p.n, clamp(s.x, 70, view.w - 70), Math.max(view.top + 90, s.y - 26));
    }
    for (const [slot, b] of bubbles) {
      if (time > b.until) {
        b.n.remove();
        bubbles.delete(slot);
        continue;
      }
      const s = spot[slot];
      attr(b.n, 'data-on', !!s?.on);
      if (s?.on) place(b.n, clamp(s.x, 60, view.w - 60), Math.max(view.top + 80, s.y - (b.lift ?? 40)));
    }
  }
  function say(slot, line) {
    const row = LINES.find((l) => l.id === line);
    if (!row || slot == null) return;
    bubbles.get(slot)?.n.remove();
    const n = el('bb', world), body = el('', n, 'span');
    body.textContent = row.text;
    bubbles.set(slot, { n, until: time + 2.4 });
  }

  /** Where the line from the middle to a point outside meets the free part of the screen. */
  const edge = { x: 0, y: 0, a: 0 };
  function rim(s) {
    let dx = s.x - view.w / 2, dy = s.y - view.h * 0.48;
    if (s.behind) (dx = -dx), (dy = Math.abs(dy) + 40);
    const pad = touch ? 26 : 34, x1 = view.w / 2 - pad - Math.max(view.left, view.right), down = plan && touch ? (plan.portrait ? plan.bar.y - 60 : view.h * 0.6) - view.h * 0.48 : view.h * 0.3, up = view.h * 0.48 - view.top - (form === 'wide' ? 96 : 84);
    const k = Math.min(x1 / Math.max(1, Math.abs(dx)), (dy > 0 ? down : up) / Math.max(1, Math.abs(dy)));
    edge.x = view.w / 2 + dx * k;
    edge.y = view.h * 0.48 + dy * k;
    edge.a = Math.atan2(dx, -dy);
    return edge;
  }
  function drawArrows(frame) {
    let i = 0;
    if (frame.me?.on) for (const u of frame.units) {
      if (i >= ARROWS) break;
      if (!u.on || u.ally || u.form !== 'fighter' || spot[u.slot].on || has(u, 'fade')) continue;
      const a = arrows[i++], at = rim(spot[u.slot]);
      attr(a.n, 'data-on', true);
      attr(a.n, 'data-cast', u.act === 'cast');
      attr(a.n, 'data-target', frame.target?.slot === u.slot);
      css(a.n, '--c', u.color);
      place(a.n, at.x, at.y, clamp(1.1 - spot[u.slot].near * 0.012, 0.72, 1));
      css(a.turn, 'transform', 'rotate(' + at.a.toFixed(2) + 'rad)');
      css(a.pic, 'background-position', faceAt(u.cls));
    }
    for (; i < ARROWS; i++) attr(arrows[i].n, 'data-on', false);
    // King of the Ring: where the circle is and what happens there.
    const ring = frame.match.mode === 'ring' ? frame.match.ring : null, me = frame.me;
    if (!ring || !me?.on) return attr(goal, 'data-on', false);
    const d = Math.hypot(me.x - ring.x, me.z - ring.z), inside = d <= RING.radius, { camera } = ctx.engine;
    let foes = 0;
    for (const u of frame.units) if (u.on && !u.ally && u.form === 'fighter' && Math.hypot(u.x - ring.x, u.z - ring.z) <= RING.radius) foes++;
    attr(goal, 'data-on', true);
    attr(goal, 'data-in', inside && me.form === 'fighter');
    attr(goal, 'data-fight', inside && foes > 0);
    if (inside) {
      text(goalText, foes ? TEXT.hud.contested : TEXT.hud.inRing);
      place(goal, view.w / 2, view.top + (form === 'wide' ? 100 : 86));
      return;
    }
    v.set(ring.x, 0.6, ring.z).project(camera);
    const s = { x: (v.x * 0.5 + 0.5) * view.w, y: (0.5 - v.y * 0.5) * view.h, behind: v.z > 1 }, on = !s.behind && s.x > 40 && s.x < view.w - 40 && s.y > view.top + 90 && s.y < view.h * 0.62;
    const at = on ? s : rim(s);
    text(goalText, fill(TEXT.hud.ringTo, { n: Math.max(1, Math.round(d - RING.radius)) }));
    place(goal, at.x, at.y);
    css(goalTurn, 'transform', on ? 'rotate(3.142rad)' : 'rotate(' + edge.a.toFixed(2) + 'rad)');
  }

  // ---- me
  function mine(frame, dt) {
    const me = frame.me, m = frame.match, fighter = me?.on && me.form === 'fighter';
    attr(own, 'data-off', !me?.on);
    if (!me?.on) return;
    css(own, '--c', me.color);
    css(ownFace, 'background-position', faceAt(me.cls));
    attr(own, 'data-bird', !fighter);
    const points = Math.max(0, Math.round(me.hp * me.hpMax));
    if (me.hp < ghostMe) {
      ghostT += dt;
      if (ghostT > 0.35) ghostMe += (me.hp - ghostMe) * Math.min(1, dt * 5);
    } else (ghostMe = me.hp), (ghostT = 0);
    css(hpFill, 'transform', 'scaleX(' + me.hp.toFixed(3) + ')');
    css(hpGhost, 'transform', 'scaleX(' + ghostMe.toFixed(3) + ')');
    css(hpShield, 'transform', 'scaleX(' + Math.min(1, me.shield).toFixed(2) + ')');
    text(hpText, points);
    attr(hpBar, 'data-low', me.hp < 0.3);
    css(hypeFill, 'transform', 'scaleX(' + (me.hype / 100).toFixed(2) + ')');
    attr(hype, 'data-full', me.hype >= 100);
    text(hypeText, Math.floor(me.hype));
    if (Math.floor(me.hype / 10) > hot) replay(hype, 'up');
    hot = Math.floor(me.hype / 10);
    const cast = fighter && ((me.act === 'cast' && me.castT > 0) || me.act === 'channel');
    attr(ownCast, 'data-on', cast);
    if (cast) {
      const all = me.act === 'cast' ? me.castT : ABILITIES[me.cls + '.big'].channel?.time ?? 2.4, k = clamp(me.actT / all, 0, 1);
      css(ownCastFill, 'transform', 'scaleX(' + (me.act === 'cast' ? k : 1 - k).toFixed(3) + ')');
      text(ownCastName, ABILITIES[me.cls + '.big'].name);
    }
    const states = fighter ? STATES.filter(([id]) => has(me, id)).map(([id, g]) => id + ':' + g).slice(0, 4).join() : '';
    if (ownStates.__s !== states) {
      ownStates.__s = states;
      ownStates.innerHTML = states ? states.split(',').map((s) => '<span class="gl" data-g="' + s.split(':')[1] + '">' + glyphHtml(s.split(':')[1]) + '</span>').join('') : '';
    }
    text(note, fighter ? '' : m.mode === 'arena' && m.phase === 'fight' ? (me.form === 'egg' ? TEXT.hud.hatching : TEXT.hud.nextRound) : '');
    css(low, 'opacity', fighter && me.hp < 0.35 && m.phase === 'fight' ? ((0.35 - me.hp) * 2.4).toFixed(2) : '0');
  }
  function aim(frame) {
    const t = form === 'wide' && !touch ? frame.target : null, on = !!t?.on && frame.match.phase !== 'draft';
    attr(foe, 'data-off', !on);
    if (!on) return;
    css(foe, '--c', t.color);
    css(foeFace, 'background-position', faceAt(t.cls));
    text(foeName, t.name);
    css(foeFill, 'transform', 'scaleX(' + t.hp.toFixed(3) + ')');
    css(foeShield, 'transform', 'scaleX(' + Math.min(1, t.shield).toFixed(2) + ')');
    text(foeText, Math.max(0, Math.round(t.hp * t.hpMax)));
    attr(foeBar, 'data-low', t.hp < 0.3);
    const cast = t.act === 'cast' && t.castT > 0;
    attr(foeCast, 'data-on', cast);
    if (cast) css(foeCastFill, 'transform', 'scaleX(' + clamp(t.actT / t.castT, 0, 1).toFixed(3) + ')'), text(foeCastName, ABILITIES[t.cls + '.big'].name);
  }
  function minimap(frame, dt) {
    const show = form === 'wide' && !touch;
    attr(map, 'data-off', !show);
    if (!show || (mapTick -= dt) > 0) return;
    mapTick = 0.066;
    css(map, 'background-image', 'var(--img-map-' + frame.match.arena + ')');
    // The painted map: 97 of 256 px are 30 m, the middle sits at 129, 128.
    const k = 97 / 256 / FIELD.rx, at = (x, z) => [129 / 256 + x * k, 0.5 + z * k];
    frame.units.forEach((u, i) => {
      const d = dots[i], on = u.on && u.form !== 'out' && (u.ally || !has(u, 'fade'));
      attr(d, 'data-on', on);
      if (!on) return;
      const [x, y] = at(u.x, u.z);
      css(d, 'transform', 'translate(calc(var(--m)*' + x.toFixed(3) + '),calc(var(--m)*' + y.toFixed(3) + ')) rotate(' + (Math.PI - u.yaw).toFixed(2) + 'rad)');
      css(d, '--c', u.color);
      attr(d, 'data-me', u.me);
      attr(d, 'data-bird', u.form !== 'fighter');
    });
    const ring = frame.match.mode === 'ring' ? frame.match.ring : null;
    attr(mapRing, 'data-on', !!ring || frame.fire < 40);
    if (ring || frame.fire < 40) {
      const [x, y] = ring ? at(ring.x, ring.z) : at(0, 0), r = (ring ? RING.radius : Math.max(0.5, frame.fire)) * k;
      attr(mapRing, 'data-fire', !ring);
      css(mapRing, 'transform', 'translate(calc(var(--m)*' + x.toFixed(3) + '),calc(var(--m)*' + y.toFixed(3) + ')) scale(' + (r * 2).toFixed(3) + ')');
    }
  }

  return {
    root: hud,
    world,
    layout(next) {
      ({ view, form, touch, plan } = next);
      hud.dataset.touch = touch ? '1' : '0';
      world.dataset.touch = touch ? '1' : '0';
      roster = '';
      if (plan && touch) {
        css(own, '--bx', plan.bar.x.toFixed(1) + 'px');
        css(own, '--by', plan.bar.y.toFixed(1) + 'px');
        css(own, '--bw', plan.bar.w.toFixed(1) + 'px');
      }
    },
    show(on) {
      attr(hud, 'data-off', !on);
      attr(world, 'data-off', !on);
      if (!on) roster = '';
    },
    update(frame, dt) {
      time = frame.time;
      seat(frame);
      portraits(frame);
      clocks(frame);
      locate(frame);
      drawPlates(frame, dt);
      float();
      drawArrows(frame);
      mine(frame, dt);
      aim(frame);
      minimap(frame, dt);
    },
    number,
    sign,
    say,
    /** Red edge where the blow came from. angle: radians, 0 is ahead of the camera */
    hurt(angle, strength) {
      css(hurt, '--a', (angle ?? 0).toFixed(2) + 'rad');
      css(hurt, '--o', clamp(strength, 0.25, 0.85).toFixed(2));
      replay(hurt, 'run');
    },
    /** Slot of the body under a point of the screen, for taps. */
    at(x, y, units) {
      let best = null, far = touch ? 70 : 46;
      for (const u of units) {
        const s = spot[u.slot];
        if (!u.on || u.ally || u.form !== 'fighter' || !s.on) continue;
        // From the head down along the body: closer bodies are taller.
        const tall = clamp(900 / Math.max(3, s.d), 40, 240), d = Math.hypot(x - s.x, Math.max(0, s.y - y, y - (s.y + tall)));
        if (d < far) (far = d), (best = u.slot);
      }
      return best;
    },
    spot,
    clear() {
      for (const p of numbers) (p.slot = -1), attr(p.n, 'data-on', false);
      for (const p of signs) (p.slot = -1), attr(p.n, 'data-on', false);
      for (const b of bubbles.values()) b.n.remove();
      bubbles.clear();
      ghostMe = 1;
    },
    dispose() {
      world.remove();
      hud.remove();
    },
  };
}
