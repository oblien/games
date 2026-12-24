// hud.js: what is drawn over the picture while the player is in the body, as DOM (styles: ui.css, classes .h-).
// The language is the body camera's own: text burnt into the picture with a one-pixel shadow, no panels.
// It imports nothing of the game: every value comes in through update() and the calls below.
//
// Exported API
//   createHud(root, deps?) -> hud
//       root   the element the display fills (#hud); it must cover the canvas exactly
//       deps   { input?, settings? }   both optional. input.device === 'touch' moves the health and ammunition
//              blocks to the middle of the bottom edge (thumbs cover the corners); settings 'showFps' is NOT
//              read here: the caller passes fps 0 to hide it.
//     hud.setVisible(on)            everything on or off (the mode is kept)
//     hud.setMode(mode)             'body'    the whole display: stamp, score, health, ammunition, feed, markers, tags
//                                   'camera'  only the kill feed and notes (surveillance cameras, the drop)
//                                   'off'     nothing
//     hud.update(dt, s)             once a frame. dt in seconds. Writes to the DOM only what changed.
//         s = { hp, armour, clip, reserve, weapon, fireMode, reloading, stance, scoreA, scoreB, myTeam,
//               msLeft, goal, supply, time, fps, ping, dead, respawnMs, ads?, ffa?, ffaMine?, ffaLead? }
//           ffa       true: the score shows the viewer's kills (ffaMine) and the leader's (ffaLead) instead of teams
//           hp        0..100
//           armour    plate level 0..2 (drawn as that many plates); a larger number is shown as a number
//           clip, reserve   rounds; reserve Infinity shows as '∞' (it is never used up); below 0 or NaN is not shown
//           weapon    its name as shown ('M4A1'); fireMode  text ('AUTO', 'SEMI', 'BURST')
//           stance    'stand' | 'crouch' | anything else is shown as written, in capitals; 'stand' shows nothing
//           scoreA, scoreB, myTeam (0 = A, 1 = B)   the player's team is always drawn on the left, in blue
//           msLeft    round time left in ms, or -1;  goal  kills to win, or 0 (a clock wins over a goal)
//           supply    supply points; a rise is shown for a moment beside the ammunition
//           time      epoch ms for the stamp's clock when above 1e11 (tests, replays); else the real clock is used
//           fps       0 hides it;  ping  ms, -1 hides it
//           dead      true: health, ammunition and the dot go; 1.0 s later (the fall) the lost-feed picture comes
//           respawnMs not drawn (the original shows no countdown on the lost feed); kept for callers
//           ads       optional: true hides the centre dot
//     hud.confirmKill(victim, headshot, points, count)   a medal and a line under the dot
//     hud.clearKills()             remove personal confirmations
//     hud.feed(entry)               entry = { killer, victim, weapon, headshot, killerTeam, victimTeam, mine }
//                                   mine: 'killer' | true (the viewer made the kill), 'victim' (the viewer died),
//                                   false. No killer, or killer === victim: the name and `how` (or "Died"). Rows fade after 6.5 s,
//                                   six at most, the newest lowest.
//     hud.marker(kind, dmg)         a hit mark at the dot: kind 'hit' (white) | 'head' (yellow) | 'kill' (red, a
//                                   head shot that kills too); dmg > 0 also floats the number in the same colour.
//                                   Settings 'hitMarkers' decides whether (main.js checks)
//     hud.hurt(fromAngle, amount, key?)  the hit direction: a red arc round the dot with an arrowhead, toward the
//                                   shooter. fromAngle in radians relative to the view: 0 from ahead, + clockwise (PI / 2
//                                   is from the right, PI from behind); amount is the damage (how strong it shows); key
//                                   names the shooter: its arc is renewed by its next hit and follows it (setHurtAim)
//     hud.setHurtAim(fn)            fn(key) -> the shooter's angle now (as fromAngle) or NaN: the arcs turn with the view
//     hud.clearHurts()              every arc gone (a death, a new round)
//     hud.aimPoint(x, y)            where the rounds go on screen now (CSS px; NaN: the middle): the hit marks stand there
//     hud.tags(list)                list = [{ bx, by, bw, bh, name, seen, mate }]: the friendly boxes. bx, by, bw, bh:
//                                   CSS pixels of the box, feet to head; the name sits over its top left corner in
//                                   small green monospace; seen false fades it (behind a wall); mate false draws
//                                   it in the enemy colour. Call every frame; an empty list hides them all.
//     hud.board(show, info)         the Tab board; info as for createBoard().set
//     hud.message(text, ms = 1600)  a note in the lower middle ('Reloading', 'Out of ammunition', a round start)
//     hud.maskRects() -> [{ x, y, width, height }]   CSS pixels of the canvas: what people's names cover right
//                                   now (tags, feed rows, board rows), for mb.recording.mask
//     hud.destroy()
//
//   createBoard() -> { el, set(info), nameRects(originX, originY, out) }
//       The scoreboard as an element (also used by menu.js for the end of a round).
//       info = { teams: [{ name, score, rows: [{ name, k, d, pts, me, bot, dead? }] }, { ... }], winner, nextInMs,
//                map?, msLeft?, mode? }
//         The team that holds the row with me: true is drawn first, in blue, as YOUR TEAM; the other as ENEMY TEAM.
//         Without such a row the teams keep their order and their own names. Rows are sorted by pts, then k (both
//         falling), then name. score defaults to the sum of the rows' k. map: title for the middle of the bar;
//         msLeft: the match clock; mode: the middle heading (default 'TEAM DEATHMATCH').

import { boxOf } from '../engine/turn.js';
import { HANDHELD } from '../engine/device.js';

// A new size is a new layout of the display, a new place is only a layer that moves: on a phone a friendly box keeps its
// size until the change is one to see.
const sizeSame = HANDHELD ? (a, b) => Math.abs(a - b) <= Math.max(1, b * 0.06) : (a, b) => a === b;
const FEED_MAX = 6;
const FEED_LIFE = 6.5;
const FEED_FADE = 0.5;
const FEED_OPACITY = [1, 0.94, 0.84, 0.7, 0.56, 0.42];
const DEATH_FALL = 1.0;           // the fall is seen through the camera before the feed is lost (spec 14.1)
const LOST_TICK = 1 / 30;
const LOST_COLOURS = ['#FFFFFF', '#6BF5FF', '#FF4FD8', '#9AA0A6', '#1E2A35'];
const DEVICE = 'BODYCAM 01  X5A2-10417';
const HURT_SLOTS = 4;

import { createMedals } from './medals.js';
import { rankBadge, setBadge } from './rankart.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}
// Write a text or a class only when it differs from what this module wrote last.
function put(node, text) {
  if (node.__t !== text) { node.__t = text; node.textContent = text; }
}
function flag(node, name, on) {
  const key = '__c' + name;
  on = !!on;
  if (node[key] !== on) { node[key] = on; node.classList.toggle(name, on); }
}
function show(node, on) {
  on = !!on;
  if (node.__on !== on) { node.__on = on; node.hidden = !on; }
}
const two = (n) => (n < 10 ? '0' : '') + n;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function clockText(ms) {
  if (!(ms >= 0)) return '';
  const s = Math.ceil(ms / 1000);
  return two(Math.floor(s / 60)) + ':' + two(s % 60);
}

export function createBoard() {
  const box = el('div', 'h-board');
  const top = el('div', 'h-bd-top');
  const body = el('div', 'h-bd-body');
  const sides = ['a', 'b'].map((c) => {
    const sd = el('div', 'sd ' + c);
    const txt = el('div');
    const t = el('div', 't');
    const p = el('div', 'p');
    const b = el('b');
    txt.append(t, p);
    sd.append(txt, b);
    const team = el('div', 'h-bd-team ' + c);
    const hd = el('div', 'h-bd-hd');
    const hn = el('span');
    hd.append(hn, el('span', '', 'SCORE'), el('span', '', 'K'), el('span', '', 'D'), el('span', '', 'K/D'));
    team.append(hd);
    return { sd, t, p, b, team, hn, rows: [] };
  });
  const mid = el('div', 'md');
  const mode = el('div', 'm');
  const clock = el('div', 'c');
  mid.append(mode, clock);
  top.append(sides[0].sd, mid, sides[1].sd);
  body.append(sides[0].team, sides[1].team);
  box.append(top, body);

  function row(side) {
    const r = el('div', 'h-bd-row');
    const nm = el('div', 'nm');
    const name = el('span');
    const tag = el('em');
    const rk = rankBadge(0);
    show(rk, false);
    nm.append(rk, name, tag);
    const pts = el('div', 'num');
    const k = el('div', 'num dim');
    const d = el('div', 'num dim');
    const kd = el('div', 'num dim');
    r.append(nm, pts, k, d, kd);
    side.team.append(r);
    const o = { r, rk, name, tag, pts, k, d, kd };
    side.rows.push(o);
    return o;
  }

  function set(info) {
    const teams = (info && Array.isArray(info.teams) ? info.teams : []).slice(0, 2);
    const mine = teams.findIndex((t) => t && Array.isArray(t.rows) && t.rows.some((r) => r && r.me));
    const order = mine === 1 ? [teams[1], teams[0]] : teams;
    for (let i = 0; i < 2; i++) {
      const side = sides[i];
      const t = order[i] || { rows: [] };
      const rows = (Array.isArray(t.rows) ? t.rows.filter(Boolean) : []).slice().sort((x, y) =>
        ((y.pts | 0) - (x.pts | 0)) || ((y.k | 0) - (x.k | 0)) || String(x.name).localeCompare(String(y.name)));
      const ffa = !!(info && info.ffa);
      const label = ffa ? (i === 0 ? 'FREE FOR ALL' : 'LEADER') : mine >= 0 ? (i === 0 ? 'YOUR TEAM' : 'ENEMY TEAM') : String(t.name || (i === 0 ? 'TEAM A' : 'TEAM B')).toUpperCase();
      const score = Number.isFinite(t.score) ? t.score : rows.reduce((n, r) => n + (r.k | 0), 0);
      put(side.t, label);
      put(side.hn, label);
      put(side.p, rows.length + (rows.length === 1 ? ' PLAYER' : ' PLAYERS'));
      put(side.b, String(score));
      for (let j = 0; j < rows.length; j++) {
        const o = side.rows[j] || row(side);
        const r = rows[j];
        show(o.r, true);
        flag(o.r, 'me', r.me);
        flag(o.r, 'dead', r.dead);
        put(o.name, String(r.name === undefined || r.name === null ? '' : r.name));
        show(o.rk, r.rank > 0);
        if (r.rank > 0) setBadge(o.rk, r.rank);
        const tagText = r.dead ? 'DOWN' : '';
        put(o.tag, tagText);
        show(o.tag, !!tagText);
        flag(o.tag, 'dn', !!r.dead);
        put(o.pts, String(r.pts | 0));
        put(o.k, String(r.k | 0));
        put(o.d, String(r.d | 0));
        // kills over deaths, two decimals; with no deaths yet, the kills themselves
        put(o.kd, (r.d | 0) > 0 ? ((r.k | 0) / (r.d | 0)).toFixed(2) : String(r.k | 0));
      }
      for (let j = rows.length; j < side.rows.length; j++) show(side.rows[j].r, false);
    }
    put(mode, String((info && info.mode) || 'TEAM DEATHMATCH').toUpperCase());
    const parts = [];
    if (info && info.map) parts.push(String(info.map).toUpperCase());
    if (info && info.msLeft >= 0) parts.push(clockText(info.msLeft));
    put(clock, parts.join('  ·  '));
    show(clock, parts.length > 0);
  }

  // The rectangles of the names in the rows, relative to (originX, originY). Reads layout: call it rarely.
  function nameRects(originX, originY, out) {
    for (const side of sides) {
      for (const o of side.rows) {
        if (!o.r.__on) continue;
        const b = boxOf(o.name);
        if (b.width > 0) out.push({ x: b.left - originX - 2, y: b.top - originY - 2, width: b.width + 4, height: b.height + 4 });
      }
    }
    return out;
  }

  return { el: box, set, nameRects };
}

// One small tile of video snow, made once: the lost-feed picture jumps it about instead of drawing 420 flecks.
function snowTile() {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const img = g.createImageData(128, 128);
    let seed = 0x2F6E2B1;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const on = (seed >>> 24) < 26;
      const v = 64 + ((seed >>> 8) & 0xBF);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = on ? 40 + ((seed >>> 16) & 0x7F) : 0;
    }
    g.putImageData(img, 0, 0);
    return 'url(' + c.toDataURL('image/png') + ')';
  } catch {
    return 'none';
  }
}

export function createHud(root, deps) {
  const d = deps || {};
  const box = el('div', 'h-root');
  box.dataset.mode = 'body';

  // ---- build ---------------------------------------------------------------------------------------------
  const osd = el('div', 'h-osd');
  const stamp = el('span', 'st');
  const stampText = document.createTextNode('');
  stamp.append(el('i'), stampText);
  osd.append(stamp, el('span', 'dv', DEVICE));

  const medals = createMedals(el);
  const feedBox = el('div', 'h-feed');

  const score = el('div', 'h-score');
  const scoreMine = el('b', 'a', '0');
  const scoreMid = el('span');
  const scoreFoe = el('b', 'b', '0');
  score.append(scoreMine, scoreMid, scoreFoe);

  const perf = el('div', 'h-perf');

  const dot = el('div', 'h-dot');
  const markEl = el('div', 'h-mark');
  for (let i = 0; i < 4; i++) markEl.append(el('i'));
  const dmgEls = [];
  for (let i = 0; i < 6; i++) { const d = el('div', 'h-dmgn'); dmgEls.push(d); }
  // the hit direction: an arc round the dot and an arrowhead outside it, turned toward whoever shot (one per shooter)
  const hurtBox = el('div', 'h-hurt');
  const hurts = [];
  for (let i = 0; i < HURT_SLOTS; i++) {
    const h = el('i');
    h.append(el('b'), el('s'));
    h.style.opacity = '0';
    hurtBox.append(h);
    hurts.push({ el: h, key: null, life: 0, amount: 0, angle: 0, shown: -1 });
  }

  const vit = el('div', 'h-vit');
  const hpRow = el('div', 'hp');
  const hpText = el('span');
  const hpSegs = el('span', 'segs');
  const segs = [];
  for (let i = 0; i < 10; i++) { const s = el('i'); hpSegs.append(s); segs.push(s); }
  hpRow.append(hpText, hpSegs);
  const arRow = el('div', 'ar');
  const arText = el('span');
  const arPl = el('span', 'pl');
  const plates = [el('i'), el('i'), el('i')];
  arPl.append(...plates);
  arRow.append(arText, arPl);
  const stance = el('div', 'sn');
  vit.append(stance, arRow, hpRow);

  const ammo = el('div', 'h-ammo');
  const supplyNote = el('div', 'su');
  const clipRow = el('div', 'cl');
  const clipText = document.createTextNode('');
  const reserveText = el('small');
  clipRow.append(clipText, reserveText);
  const weaponRow = el('div', 'wp');
  ammo.append(supplyNote, clipRow, weaponRow);

  const msg = el('div', 'h-msg');
  const tagBox = el('div', 'h-tags');

  const lost = el('div', 'h-lost');
  const lostDark = el('div', 'dk');
  const lostSnow = el('div', 'sw');
  const lostLines = el('div', 'sl');
  const bands = [];
  for (let i = 0; i < 16; i++) { const b = el('div', 'bn'); bands.push(b); }
  const lostTx = el('div', 'tx');
  const lostTitle = el('h2', '', 'CAMERA DISCONNECTED');
  lostTitle.dataset.t = 'CAMERA DISCONNECTED';
  const lostSub = el('p');
  const lostDots = el('span');
  lostSub.append(document.createTextNode('NO SIGNAL  -  RECONNECTING'), lostDots);
  lostTx.append(lostTitle, lostSub);
  lost.append(lostDark, lostSnow, ...bands, lostLines, lostTx);
  lost.hidden = true;
  lost.__on = false;

  box.append(tagBox, hurtBox, dot, markEl, ...dmgEls, osd, score, perf, feedBox, vit, ammo, medals.row, medals.lines, msg, lost);
  root.append(box);
  if (!document.getElementById('h-fb-style')) {
    // the friendly box: one thin green line, the name in small monospace over its top left corner
    const css = el('style');
    css.id = 'h-fb-style';
    css.textContent = '.h-fb{position:absolute;left:0;top:0;box-sizing:border-box;border:1px solid rgba(64,255,86,.82);'
      + 'box-shadow:0 0 0 1px rgba(0,0,0,.22);will-change:transform;pointer-events:none}'
      + '.h-fb b{position:absolute;left:-1px;bottom:100%;margin-bottom:3px;font:400 clamp(10px,1.45vh,13px)/1.1 ui-monospace,Consolas,Menlo,monospace;'
      + 'color:rgba(80,255,98,.96);text-shadow:1px 1px 0 rgba(0,0,0,.85);white-space:nowrap;letter-spacing:.03em}'
      + '.h-fb.dim{opacity:.32}.h-fb.foe{border-color:rgba(255,89,101,.8)}.h-fb.foe b{color:rgba(255,89,101,.95)}';
    document.head.append(css);
  }

  // ---- state ---------------------------------------------------------------------------------------------
  let visible = true;
  let mode = 'body';
  let myTeam = 0;
  let lastSec = -1;
  let lastSupply = null;
  let supplyUntil = 0;
  let perfAt = 0;
  let deadFor = 0;
  let lostTickAt = 0;
  let snowReady = false;
  let msgTimer = 0;
  let hurtAim = null;
  let board = null;
  let boardOn = false;
  let boardDirty = true;
  let feedDirty = true;
  let feedNarrow = false;
  let originX = 0;
  let originY = 0;
  let viewW = root.clientWidth || 1280;
  let viewH = root.clientHeight || 720;
  let originDirty = true;
  const feedRows = [];          // { el, age, out, rect }
  const tagPool = [];           // { el, name, dist, bar, fill, x, y, w, h, on, dirty }
  let tagCount = 0;
  const rectsOut = [];
  const boardRects = [];

  const onResize = () => { originDirty = true; feedDirty = true; boardDirty = true; for (const t of tagPool) t.dirty = true; };
  let observer = null;
  if (typeof ResizeObserver === 'function') {
    observer = new ResizeObserver((entries) => {
      const r = entries[0] && entries[0].contentRect;
      if (r) { viewW = r.width || viewW; viewH = r.height || viewH; }
      onResize();
    });
    observer.observe(root);
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onResize, true);

  function applyMode() {
    const body = visible && mode === 'body';
    box.dataset.mode = mode;
    show(box, visible && mode !== 'off');
    for (const n of [osd, score, perf, dot, hurtBox, vit, ammo, tagBox]) show(n, body);
    if (!body) { medals.clearKills(); show(lost, false); deadFor = 0; }
    feedDirty = true;
  }

  // ---- kill feed -----------------------------------------------------------------------------------------
  function restack() {
    const n = feedRows.length;
    for (let i = 0; i < n; i++) {
      const r = feedRows[i];
      if (!r.out) r.el.style.opacity = String(FEED_OPACITY[Math.min(n - 1 - i, FEED_OPACITY.length - 1)]);
    }
    feedDirty = true;
  }
  function nameSpan(text, me, team) {
    return el('span', me ? 'me' : (team === myTeam ? 'mate' : 'foe'), String(text === undefined || text === null ? '' : text));
  }
  function feed(entry) {
    if (!entry) return;
    const row = el('div', 'h-kill');
    const mine = entry.mine === true ? 'killer' : entry.mine;
    const self = !entry.killer || entry.killer === entry.victim;
    const weapon = String(entry.weapon || '');
    if (mine) row.classList.add('mine');
    if (entry.headshot) row.classList.add('hs');
    if (self) {
      row.append(nameSpan(entry.victim, mine === 'victim' || mine === 'killer', entry.victimTeam), el('span', 'w', entry.how || 'Died'));
    } else {
      row.append(nameSpan(entry.killer, mine === 'killer', entry.killerTeam));
      if (entry.headshot) row.append(el('span', 'hd'));
      if (weapon) row.append(el('span', 'w', weapon));
      row.append(nameSpan(entry.victim, mine === 'victim', entry.victimTeam));
    }
    feedBox.append(row);
    feedRows.push({ el: row, age: 0, out: false });
    while (feedRows.length > FEED_MAX) feedRows.shift().el.remove();
    restack();
  }
  function ageFeed(dt) {
    let changed = false;
    for (let i = feedRows.length - 1; i >= 0; i--) {
      const r = feedRows[i];
      r.age += dt;
      if (!r.out && r.age > FEED_LIFE) { r.out = true; r.el.classList.add('out'); }
      if (r.age > FEED_LIFE + FEED_FADE) { r.el.remove(); feedRows.splice(i, 1); changed = true; }
    }
    if (changed) restack();
  }

  // ---- the lost feed ---------------------------------------------------------------------------------------
  function lostFrame(t) {
    const strength = smooth(0, 0.22, t);
    const u = Math.max(Math.min(viewH / 1080, viewW / 1640), 0.2);
    lostDark.style.opacity = String(0.35 + (0.97 - 0.35) * strength);
    if (!snowReady) { snowReady = true; lostSnow.style.backgroundImage = snowTile(); }
    lostSnow.style.opacity = String(0.9 * strength);
    lostSnow.style.transform = 'translate(' + Math.round(Math.random() * 64) + 'px,' + Math.round(Math.random() * 64) + 'px)';
    lostLines.style.opacity = String(0.22 * strength);
    const early = t < 0.45;
    const count = early ? 16 : 5;
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i];
      if (i >= count) { if (b.__v !== false) { b.__v = false; b.style.opacity = '0'; } continue; }
      b.__v = true;
      const h = (early ? 2 + Math.random() * 44 : 2 + Math.random() * 12) * u;
      const x = (-0.25 + Math.random() * 0.5) * viewW;
      const w = 0.3 + Math.random() * 0.8;
      const a = (early ? 0.10 + Math.random() * 0.45 : 0.10 + Math.random() * 0.12) * Math.max(strength, 0.3);
      b.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(Math.random() * viewH) + 'px) scale(' + w.toFixed(3) + ',' + (h / 2).toFixed(2) + ')';
      b.style.background = LOST_COLOURS[(Math.random() * LOST_COLOURS.length) | 0];
      b.style.opacity = a.toFixed(3);
    }
    show(lostTx, t >= 0.1);
    const jump = t < 0.5 || Math.random() < 0.12;
    flag(lostTitle, 'gh', jump);
    lostTitle.style.transform = jump
      ? 'translate(' + Math.round((Math.random() * 36 - 18) * u) + 'px,' + Math.round((Math.random() * 10 - 5) * u) + 'px)'
      : 'none';
    lostTitle.style.opacity = Math.random() < 0.06 ? '0.45' : '1';
    put(lostDots, '...'.slice(0, Math.floor(t * 3) % 4));
  }

  // ---- per frame -------------------------------------------------------------------------------------------
  function update(dt, s) {
    dt = dt > 0 ? Math.min(dt, 0.25) : 0;
    ageFeed(dt);
    ageHurts(dt);
    if (!visible || mode === 'off' || !s) return;
    const touch = d.input && d.input.device === 'touch';
    if (box.__touch !== touch) { box.__touch = touch; box.dataset.touch = touch ? '1' : '0'; feedDirty = true; }
    if (s.myTeam === 0 || s.myTeam === 1) myTeam = s.myTeam;
    if (mode !== 'body') return;

    // The stamp: UTC, one write a second.
    const ms = s.time > 1e11 ? s.time : Date.now();
    const sec = Math.floor(ms / 1000);
    if (sec !== lastSec) {
      lastSec = sec;
      const t = new Date(sec * 1000);
      stampText.data = t.getUTCFullYear() + '-' + two(t.getUTCMonth() + 1) + '-' + two(t.getUTCDate())
        + ' T' + two(t.getUTCHours()) + ':' + two(t.getUTCMinutes()) + ':' + two(t.getUTCSeconds()) + 'Z';
    }

    if (s.ffa) {
      // free for all: the viewer's kills against the leader's
      put(scoreMine, 'YOU ' + (s.ffaMine | 0));
      put(scoreFoe, (s.ffaLead | 0) + ' LEAD');
    } else {
      const mine = myTeam === 1 ? s.scoreB : s.scoreA;
      const foe = myTeam === 1 ? s.scoreA : s.scoreB;
      put(scoreMine, String(mine | 0));
      put(scoreFoe, String(foe | 0));
    }
    const mid = s.msLeft >= 0 ? clockText(s.msLeft) : (s.goal > 0 ? 'TO ' + (s.goal | 0) : '');
    put(scoreMid, mid);
    show(scoreMid, mid !== '');

    perfAt -= dt;
    if (perfAt <= 0) {
      perfAt = 0.5;
      const a = s.fps > 0 ? Math.round(s.fps) + ' FPS' : '';
      const b = s.ping >= 0 ? Math.round(s.ping) + ' MS' : '';
      put(perf, a && b ? a + '  ' + b : a + b);
    }

    const dead = !!s.dead;
    deadFor = dead ? deadFor + dt : 0;
    show(vit, !dead);
    show(ammo, !dead);
    show(dot, !dead && !s.ads);
    if (dead && deadFor >= DEATH_FALL) {
      show(lost, true);
      lostTickAt -= dt;
      if (lostTickAt <= 0) { lostTickAt = LOST_TICK; lostFrame(deadFor - DEATH_FALL); }
    } else {
      show(lost, false);
      lostTickAt = 0;
    }
    if (dead) return;

    const hp = clamp(Math.ceil(s.hp || 0), 0, 999);
    put(hpText, 'HP ' + hp);
    const lit = clamp(Math.ceil(hp / 10), 0, 10);
    if (hpSegs.__lit !== lit) {
      hpSegs.__lit = lit;
      for (let i = 0; i < 10; i++) flag(segs[i], 'off', i >= lit);
    }
    flag(vit, 'low', hp <= 30);
    const armour = Math.max(0, s.armour | 0);
    show(arRow, armour > 0);
    if (armour > 0) {
      const asPlates = armour <= 3;
      put(arText, asPlates ? 'PLATES' : 'ARMOUR ' + armour);
      show(arPl, asPlates);
      if (asPlates && arPl.__n !== armour) { arPl.__n = armour; for (let i = 0; i < 3; i++) show(plates[i], i < armour); }
    }
    const st = s.stance && s.stance !== 'stand' ? String(s.stance).toUpperCase() : '';
    put(stance, st);

    const clip = Math.max(0, s.clip | 0);
    const text = String(clip);
    if (clipText.data !== text) clipText.data = text;
    // the rounds carried are never used up (as in the original): they show as an infinity sign
    put(reserveText, s.reserve === Infinity ? ' / ∞' : Number.isFinite(s.reserve) && s.reserve >= 0 ? ' / ' + (s.reserve | 0) : '');
    flag(ammo, 'dry', clip === 0 && !s.reloading);
    put(weaponRow, (s.weapon ? String(s.weapon) : '') + (s.reloading ? '  RELOADING' : (s.fireMode ? '  ' + String(s.fireMode).toUpperCase() : '')));

    if (typeof s.supply === 'number') {
      if (lastSupply !== null && s.supply > lastSupply) {
        put(supplyNote, 'SUPPLY ' + s.supply + '  +' + (s.supply - lastSupply));
        supplyUntil = 2.5;
        flag(supplyNote, 'on', true);
      }
      lastSupply = s.supply;
    }
    if (supplyUntil > 0) { supplyUntil -= dt; if (supplyUntil <= 0) flag(supplyNote, 'on', false); }
  }

  // Hit marks, as the player has them in the settings (the caller checks): an X at the dot, white for a hit, yellow
  // for the head, red for a kill, and the damage as a number in the same colour that rises and fades when dmg > 0.
  let dmgNext = 0;
  function marker(kind, dmg) {
    if (typeof markEl.animate !== 'function') return;
    markEl.className = 'h-mark' + (kind === 'head' ? ' head' : kind === 'kill' ? ' kill' : '');
    // small, with only a little pop: a kill a touch bigger than a hit, a head hit between the two
    const big = kind === 'kill' ? 1.2 : kind === 'head' ? 1.1 : 1;
    markEl.animate([
      { opacity: 1, transform: 'scale(' + (big * 1.18) + ')' },
      { opacity: 1, transform: 'scale(' + big + ')', offset: 0.25 },
      { opacity: 0, transform: 'scale(' + big + ')' },
    ], { duration: kind === 'kill' ? 520 : 300, easing: 'ease-out' });
    const n = Math.round(Number(dmg) || 0);
    if (n <= 0) return;
    const d = dmgEls[dmgNext];
    dmgNext = (dmgNext + 1) % dmgEls.length;
    d.textContent = String(n);
    d.className = 'h-dmgn' + (kind === 'head' ? ' head' : kind === 'kill' ? ' kill' : '');
    const dx = (Math.random() - 0.5) * 3.2;
    d.animate([
      { opacity: 0, transform: 'translate(' + dx + 'cqh, -1cqh) scale(1.3)' },
      { opacity: 1, transform: 'translate(' + dx + 'cqh, -2.2cqh) scale(1)', offset: 0.15 },
      { opacity: 0, transform: 'translate(' + (dx * 1.4) + 'cqh, -6cqh) scale(0.9)' },
    ], { duration: 900, easing: 'ease-out' });
  }

  // One indicator per shooter (key): a second hit from the same one renews it and turns it; it follows the shooter
  // (hurtAim) as the player turns, held a moment and fading over HURT_LIFE.
  const HURT_LIFE = 2.2;
  function hurt(fromAngle, amount, key) {
    const k = key === undefined || key === null ? -1 : key;
    let h = k !== -1 ? hurts.find((x) => x.key === k && x.life > 0) : null;
    if (!h) {
      h = hurts[0];
      for (const x of hurts) if (x.life < h.life) h = x;
    }
    h.key = k;
    h.life = HURT_LIFE;
    h.amount = clamp(0.55 + (Number(amount) || 0) / 40, 0.55, 1);
    h.angle = Number(fromAngle) || 0;
    h.el.classList.remove('pop');
    void h.el.offsetWidth;
    h.el.classList.add('pop');
  }
  function ageHurts(dt) {
    for (const h of hurts) {
      if (h.life <= 0) {
        if (h.shown !== 0) { h.shown = 0; h.el.style.opacity = '0'; }
        continue;
      }
      h.life = Math.max(0, h.life - dt);
      if (hurtAim && h.key !== -1) {
        const a = hurtAim(h.key);
        if (Number.isFinite(a)) h.angle = a;
      }
      // held for the first part, then fading
      const t = h.life / HURT_LIFE;
      const op = Math.round(h.amount * Math.min(1, t / 0.55) * 100) / 100;
      if (op !== h.shown) { h.shown = op; h.el.style.opacity = String(op); }
      const deg = Math.round(h.angle * 180 / Math.PI * 10) / 10;
      if (deg !== h.deg) { h.deg = deg; h.el.style.transform = 'rotate(' + deg + 'deg)'; }
    }
  }
  // Where the rounds go on the screen now (CSS pixels of the root; NaN: the middle): the hit mark stands there, on the
  // sight's dot when aimed, so a mark never shows away from where the shot went.
  let aimX = NaN;
  let aimY = NaN;
  function aimPoint(x, y) {
    const nx = Number.isFinite(x) ? Math.round(x) : NaN;
    const ny = Number.isFinite(y) ? Math.round(y) : NaN;
    if (nx === aimX && ny === aimY) return;
    if (Number.isNaN(nx) && Number.isNaN(aimX)) return;
    aimX = nx;
    aimY = ny;
    const left = Number.isFinite(nx) ? nx + 'px' : '';
    const top = Number.isFinite(ny) ? ny + 'px' : '';
    markEl.style.left = left;
    markEl.style.top = top;
    for (const d of dmgEls) {
      d.style.left = Number.isFinite(nx) ? 'calc(' + nx + 'px + max(1.4cqh, 10px))' : '';
      d.style.top = Number.isFinite(ny) ? 'calc(' + ny + 'px - max(1cqh, 7px))' : '';
    }
  }

  function clearHurts() {
    for (const h of hurts) { h.life = 0; h.key = null; }
    ageHurts(0);
  }

  function message(text, ms, bad) {
    flag(msg, 'bad', !!bad);
    put(msg, String(text === undefined || text === null ? '' : text));
    flag(msg, 'on', !!text);
    clearTimeout(msgTimer);
    if (text) msgTimer = setTimeout(() => flag(msg, 'on', false), ms > 0 ? ms : 1600);
  }

  // ---- friendly boxes: the overlay's thin green rectangle, feet to head, the name over its corner ----------------
  function tag(i) {
    let t = tagPool[i];
    if (t) return t;
    const e = el('div', 'h-fb');
    const label = el('b');
    const name = document.createTextNode('');
    const rk = rankBadge(0);
    rk.hidden = true;
    label.append(rk, name);
    e.append(label);
    tagBox.append(e);
    t = { el: e, label, name, rk, rank: 0, x: NaN, y: NaN, bw: -1, bh: -1, w: 0, h: 0, on: true, dirty: true, dim: null };
    tagPool[i] = t;
    return t;
  }
  function tags(list) {
    const n = Array.isArray(list) ? list.length : 0;
    for (let i = 0; i < n; i++) {
      const src = list[i];
      const t = tag(i);
      if (!t.on) { t.on = true; t.el.hidden = false; }
      const rank = src.rank | 0;
      if (t.rank !== rank) { t.rank = rank; t.rk.hidden = !rank; if (rank) setBadge(t.rk, rank); t.dirty = true; }
      // a caller without a box (x, y over the head only) still gets a small one under the point
      let bw = Math.max(4, Math.round(Number.isFinite(src.bw) ? src.bw : 24));
      let bh = Math.max(4, Math.round(Number.isFinite(src.bh) ? src.bh : 60));
      if (sizeSame(bw, t.bw) && sizeSame(bh, t.bh)) { bw = t.bw; bh = t.bh; }
      const x = Math.round(Number.isFinite(src.bx) ? src.bx : src.x - bw / 2);
      const y = Math.round(Number.isFinite(src.by) ? src.by : src.y);
      if (x !== t.x || y !== t.y) {
        t.x = x; t.y = y;
        t.el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      }
      if (bw !== t.bw) { t.bw = bw; t.el.style.width = bw + 'px'; }
      if (bh !== t.bh) { t.bh = bh; t.el.style.height = bh + 'px'; }
      const name = String(src.name === undefined || src.name === null ? '' : src.name);
      if (t.name.data !== name) { t.name.data = name; t.dirty = true; }
      const dim = src.seen === false;
      if (t.dim !== dim) { t.dim = dim; flag(t.el, 'dim', dim); }
      flag(t.el, 'foe', src.mate === false);
    }
    for (let i = n; i < tagCount; i++) {
      const t = tagPool[i];
      if (t.on) { t.on = false; t.el.hidden = true; }
    }
    tagCount = n;
  }

  // ---- scoreboard --------------------------------------------------------------------------------------------
  function boardShow(on, info) {
    on = !!on;
    if (on && !board) {
      board = createBoard();
      box.insertBefore(board.el, lost);
    }
    if (!board) return;
    if (on && info) { board.set(info); boardDirty = true; }
    if (on !== boardOn) { boardOn = on; board.el.hidden = !on; boardDirty = true; box.classList.toggle('board-on', on); }
  }

  // ---- where the names are -------------------------------------------------------------------------------
  function maskRects() {
    rectsOut.length = 0;
    if (!visible || mode === 'off') return rectsOut;
    if (originDirty) {
      originDirty = false;
      const r = boxOf(root);
      originX = r.left; originY = r.top;
    }
    if (mode === 'body') {
      medals.maskNames(rectsOut, viewW, viewH);
      // the names over the friendly boxes (the box itself names nobody)
      for (let i = 0; i < tagCount; i++) {
        const t = tagPool[i];
        if (t.dirty) { t.dirty = false; t.w = t.label.offsetWidth; t.h = t.label.offsetHeight; }
        rectsOut.push({ x: t.x - 4, y: t.y - t.h - 6, width: t.w + 8, height: t.h + 8 });
      }
    }
    // The feed gives the medals room. Its names can grow wider when the last medal expires.
    const narrow = !!medals.row.firstChild;
    if (feedDirty || narrow !== feedNarrow) {
      feedNarrow = narrow;
      feedDirty = false;
      for (const r of feedRows) {
        const b = boxOf(r.el);
        r.rect = { x: b.left - originX, y: b.top - originY, width: b.width, height: b.height };
      }
    }
    for (const r of feedRows) if (r.rect && !r.out) rectsOut.push(r.rect);
    if (boardOn && board) {
      if (boardDirty) { boardDirty = false; boardRects.length = 0; board.nameRects(originX, originY, boardRects); }
      for (const r of boardRects) rectsOut.push(r);
    }
    return rectsOut;
  }

  applyMode();

  return {
    setVisible(on) { visible = !!on; applyMode(); },
    setMode(m) { mode = m === 'camera' || m === 'off' ? m : 'body'; applyMode(); },
    update,
    feed,
    confirmKill: medals.confirmKill,
    clearKills: medals.clearKills,
    marker,
    hurt,
    clearHurts,
    aimPoint,
    setHurtAim(fn) { hurtAim = typeof fn === 'function' ? fn : null; },
    tags,
    board: boardShow,
    message,
    maskRects,
    destroy() {
      clearTimeout(msgTimer);
      if (observer) observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onResize, true);
      box.remove();
    },
  };
}
