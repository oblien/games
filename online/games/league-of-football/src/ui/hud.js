// Everything over the pitch while people play: scoreboard, charge and fuse, coach, my plate, feed, call-outs, arrows, name tags. Owner: interface.
import { clockText } from '../../../../shared/stage.js';
import { COMBOS } from '../data/awards.js';
import { BOOSTS } from '../data/boosts.js';
import { heroOf } from '../data/heroes.js';
import { TEAMS } from '../data/modes.js';
import { TEXT, fill } from '../data/strings.js';
import { CHAIN, ULT } from '../data/tuning.js';
import { ELEMENT_IDS, FLAG, teamOf } from '../protocol.js';
import { css, el, flag, kick, pic, show, svg, text } from './dom.js';
import { coachKey, names, statusOf } from './logic.js';

const SHAPE = ['●', '◆']; // circle and diamond: colour is never the only signal
const short = (name) => (name ?? '').split(' ').at(-1).toUpperCase();
const elVar = (name) => (name && name !== 'none' ? `var(--el-${name})` : 'var(--lf-gold)');

/** @param {{ stage:any, view:any, client:any, faces:Record<string,string>, art:Record<string,string>, onEmote:()=>void, onSettings:()=>void }} o */
export function createHud({ stage, view, client, faces, art, onEmote, onSettings }) {
  const root = el('div.lf-hud'), world = el('div.lf-world');
  stage.layer('hud').append(root); stage.layer('world').prepend(world);

  // ---- scoreboard and charge
  const side = (i) => { const t = { name: el('bdi.lf-tname'), score: el('b.lf-score') }; t.node = el(`div.lf-team.lf-team${i}`, {}, ...(i ? [t.score, t.name] : [t.name, t.score])); return t; };
  const teams = [side(0), side(1)], clock = el('b.lf-clock'), half = el('small.lf-half'), series = el('small.lf-series');
  const gems = [0, 1, 2].map(() => el('i.lf-gem')), fuse = el('b.lf-fuse'), word = el('span.lf-word'), chain = el('div.lf-chain', {}, el('span.lf-gems', {}, ...gems), fuse, word), burn = el('div.lf-burn', {}, el('i'));
  const board = el('div.lf-board', {}, teams[0].node, el('div.lf-hex', {}, clock, half), teams[1].node, chain), coach = el('div.lf-coach', { role: 'status' });
  root.append(el('div.lf-top', {}, board, series, burn, coach));

  // ---- my plate
  const face = el('span.lf-face-p'), myName = el('bdi.lf-myname'), flux = el('i.lf-flux'), ultBar = el('i.lf-ultbar'), boosts = el('span.lf-boosts');
  const plate = el('button.lf-plate', { type: 'button', 'aria-label': 'Emotes', tabindex: -1, onclick: () => onEmote() }, face, myName, el('span.lf-bar', {}, flux, el('small', {}, 'FLUX')), el('span.lf-bar.lf-bar-u', {}, ultBar), boosts);
  const gear = el('button.lf-gear', { type: 'button', 'aria-label': TEXT.lobby.settings, tabindex: -1, onclick: () => onSettings() }, svg('gear'));
  root.append(plate, gear);

  // ---- feed, status, ultimate and goal banner
  const feedBox = el('div.lf-feed', { 'aria-hidden': 'true' }), status = { icon: el('span.lf-st-i'), title: el('b'), sub: el('small'), bar: el('i') };
  status.node = el('div.lf-status', { role: 'status', hidden: true }, status.icon, el('span', {}, status.title, status.sub), el('span.lf-st-bar', {}, status.bar));
  const ult = { face: el('span.lf-ult-f'), who: el('small'), name: el('b') };
  ult.node = el('div.lf-ultb', { hidden: true }, ult.face, el('span', {}, ult.who, ult.name));
  const goal = { word: el('b.lf-goal-w'), face: el('span.lf-goal-f'), by: el('span.lf-goal-by'), pass: el('span'), facts: el('span.lf-goal-k'), plus: el('b.lf-goal-p') };
  goal.node = el('div.lf-goal', { role: 'status', hidden: true }, el('i.lf-goal-bg'), goal.word, el('div.lf-goal-row', {}, goal.face, el('div', {}, goal.by, goal.pass, goal.facts), goal.plus));
  root.append(feedBox, status.node, ult.node, goal.node);

  // ---- things that live in the world: tags and arrows
  const tags = Array.from({ length: 8 }, () => { const t = { name: el('bdi'), extra: el('small'), node: null, p: {} }; t.node = el('div.lf-tag', { hidden: true }, t.name, t.extra, el('i')); world.append(t.node); return t; });
  const arrows = {};
  const arrow = (id) => (arrows[id] ??= (() => { const a = { node: el('div.lf-arrow', { hidden: true }), tip: el('i'), icon: el('span'), label: el('small') }; a.node.append(a.tip, a.icon, a.label); world.append(a.node); return a; })());
  const talks = Array(8).fill(null), spot = {};

  let free = { l: 0, t: 0, r: 1, b: 1 }, els = [], line = null, lineAt = 0, seenScore = null, timers = {}, lowFlux = false, wasPhase = '';
  const later = (id, ms, fn) => { clearTimeout(timers[id]); timers[id] = setTimeout(fn, ms); };
  const setFace = (n, hero) => { if (n.dataset.h === hero) return; n.dataset.h = hero; n.style.backgroundImage = faces[hero] ? `url("${faces[hero]}")` : 'none'; n.innerHTML = ''; if (!faces[hero]) n.append(svg('shield')); css(n, '--el', elVar(heroOf(hero).element)); };
  const rowOf = (slot) => client.live.roster.find((r) => r.slot === slot);
  const who = (slot) => { const r = rowOf(slot); return r ? { name: r.seat >= 0 && slot === client.me ? TEXT.you : r.name, color: TEAMS[r.team].color, me: slot === client.me, team: r.team } : { name: '?', color: '#fff', team: 0 }; };
  const place = (slot, part = 'head') => { const b = client.live.bodies[slot]; if (!b) return null; const p = view.screenOf?.(slot, part, spot) ?? view.project(b.x, b.y + 1.9 * b.size, b.z, spot); return p && !p.behind ? p : null; };

  /** One feed line. a, b: slot, text or null. */
  function feed(a, icon, b, tone) {
    const cell = (v) => { if (v === null || v === undefined) return null; if (typeof v !== 'number') return el('span', {}, v); const w = who(v); return el('bdi' + (w.me ? '.me' : ''), { style: `--c:${w.color}` }, w.name); };
    const n = el('div.lf-line' + (a === client.me || b === client.me ? '.me' : ''), tone ? { style: `--c:${tone}` } : {}, cell(a), svg(icon), cell(b));
    feedBox.append(n);
    const max = stage.root.dataset.form === 'wide' ? 5 : 3;
    while (feedBox.children.length > max) feedBox.firstChild.remove();
    setTimeout(() => { n.dataset.out = ''; setTimeout(() => n.remove(), 260); }, 4600);
  }
  /** A word that pops up at a body or a point of the pitch. */
  function pop(at, message, tone, big = false) {
    const p = typeof at === 'number' ? place(at) : at ? view.project(at[0], at[1] + 0.6, at[2], spot) : null;
    if (!p || p.behind) return;
    const s = stage.safe;
    stage.pop(Math.min(s.x + s.width - 70, Math.max(s.x + 70, p.x)), Math.min(s.y + s.height - 40, Math.max(free.t + 26, p.y - 14)), message, { tone, big });
  }
  function say(slot, message, ms, color) {
    const p = place(slot);
    if (!p) return;
    talks[slot] = { until: performance.now() + ms, b: stage.bubble(p.x, p.y - 8, message, { id: 'lf' + slot, ms, color }) };
  }
  function showUlt(d) {
    const hero = heroOf(d.h), w = who(d.s);
    setFace(ult.face, d.h); text(ult.name, hero.ult.name); text(ult.who, w.name);
    css(ult.node, '--c', w.color); css(ult.node, '--el', elVar(hero.element)); flag(ult.node, 'data-team', w.team);
    show(ult.node, true);
    kick(ult.node, [{ opacity: 0, translate: (w.team ? 60 : -60) + 'px 0' }, { opacity: 1, translate: '0 0', offset: 0.1 }, { opacity: 1, translate: '0 0', offset: 0.86 }, { opacity: 0, translate: (w.team ? -40 : 40) + 'px 0' }], { duration: 2300, easing: 'ease-out' });
    later('ult', 2280, () => show(ult.node, false));
  }
  function showGoal(d) {
    const E = TEXT.events, G = TEXT.goal, c = TEAMS[d.team].color, by = d.s >= 0 ? who(d.s) : null;
    text(goal.word, d.golden ? E.golden : d.own ? E.own : d.value > 1 ? E.flux : E.goal);
    flag(goal.node, 'data-flux', d.value > 1); flag(goal.node, 'data-gold', d.golden); css(goal.node, '--c', c);
    if (by) { setFace(goal.face, rowOf(d.s)?.hero ?? 'warden'); text(goal.by, fill(G.by, { name: by.name })); }
    show(goal.face, !!by);
    const chainNames = (d.chain ?? []).map((s) => who(s).name);
    text(goal.pass, chainNames.length ? fill(G.pass, { names: names(chainNames) }) : ''); show(goal.pass, chainNames.length > 0);
    text(goal.facts, [d.kmh ? fill(G.kmh, { n: Math.round(d.kmh) }) : '', d.dist > 6 ? fill(G.dist, { n: Math.round(d.dist) }) : ''].filter(Boolean).join('  '));
    text(goal.plus, fill(G.plus, { n: d.value }));
    show(goal.node, true);
    kick(goal.word, [{ scale: 2.4, opacity: 0 }, { scale: 0.94, opacity: 1, offset: 0.6 }, { scale: 1, opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' });
    later('goal', 3500, () => show(goal.node, false));
    if (d.combo && COMBOS[d.combo]) setTimeout(() => stage.announce(COMBOS[d.combo].name, { tone: 'var(--lf-gold)', sub: COMBOS[d.combo].text, ms: 1500, icon: 'star' }), 1500);
  }

  const api = {
    root, pop, feed, say, place, who, free: () => free, tagOf: (slot) => tags[slot].node, setFace,
    /** Where arrows and prompts may be: not under the scoreboard, not under the thumbs. */
    layout(touch) {
      const s = stage.safe, form = stage.root.dataset.form, u = stage.unit;
      free = { l: s.x + 34, r: s.x + s.width - 34, t: s.y + (form === 'tall' ? 150 : form === 'short' ? 96 : 176 * u), b: s.y + s.height - (touch && form === 'tall' ? 222 : form === 'short' ? 40 : 120 * u) };
      if (touch && form !== 'tall') { free.r -= 210; free.l += 130; }
    },
    art() { for (const [k, v] of Object.entries(art)) if (v) stage.root.style.setProperty('--art-' + k, `url("${v}")`); },
    clear() { for (const t of Object.values(timers)) clearTimeout(t); show(goal.node, false); show(ult.node, false); show(status.node, false); els = []; seenScore = null; feedBox.replaceChildren(); },
    /** @param {{ on:boolean, coach:boolean }} o f: what is drawn, live: the match (differs only during a replay) */
    frame(dt, f, live, o) {
      const m = live.info, me = live.me >= 0 ? live.bodies[live.me] : null, warm = live.phase === 'warmup', now = performance.now();
      flag(root, 'data-warm', warm); flag(root, 'data-replay', f.replay); flag(root, 'data-phase', live.phase);
      show(root, o.on); show(world, o.on);
      if (!o.on) return;
      if (wasPhase !== live.phase) { wasPhase = live.phase; if (live.phase === 'kickoff' || live.phase === 'intro') { els = []; show(goal.node, false); } }
      // ---- top
      text(clock, clockText(live.phase === 'golden' ? live.clock : Math.ceil(live.clock)));
      flag(clock, 'data-low', live.phase === 'play' && live.clock < 10.05);
      if (m) {
        text(half, m.golden ? 'GOLD' : live.surge ? 'SURGE' : '');
        flag(board, 'data-surge', live.surge); flag(board, 'data-gold', m.golden);
        for (const i of [0, 1]) {
          text(teams[i].name, short(m.names?.[i] || TEAMS[i].name));
          flag(teams[i].node, 'data-me', live.me >= 0 && live.team === i);
          if (seenScore && seenScore[i] !== m.score[i]) kick(teams[i].score, [{ scale: 2.6, color: '#fff' }, { scale: 0.9, offset: 0.7 }, { scale: 1 }], { duration: 650, easing: 'cubic-bezier(.2,.9,.3,1)' });
          text(teams[i].score, String(m.score[i]));
        }
        seenScore = [...m.score];
        const s = m.series ?? [0, 0];
        text(series, s[0] + s[1] ? fill(TEXT.lobby.series, { a: s[0], b: s[1] }) : '');
      }
      // ---- charge
      const ball = f.ball, c = ball?.charge ?? 0, burning = c >= 3 && ball.fuse > 0, full = live.surge ? CHAIN.fuseSurge : CHAIN.fuse;
      if (els.length > c) els.length = c;
      gems.forEach((g, i) => { const on = i < c; if (on !== (g.dataset.on === '')) { flag(g, 'data-on', on); if (on) kick(g, [{ scale: 0.2 }, { scale: 1.7, offset: 0.5 }, { scale: 1 }], { duration: 340 }); } css(g, '--el', on ? elVar(els[i] ?? ELEMENT_IDS[ball.el]) : 'transparent'); });
      flag(chain, 'data-c', c); flag(chain, 'data-urgent', burning && ball.fuse < 1.8); show(burn, burning);
      text(fuse, burning ? ball.fuse.toFixed(1) : ''); text(word, TEXT.charge[c]);
      if (burning) { css(burn, '--v', Math.min(1, ball.fuse / full).toFixed(3)); css(burn, '--t', Math.max(0.09, ball.fuse / 14).toFixed(2) + 's'); }
      // ---- coach: a new line waits a moment, so it never flickers
      const key = o.coach && !f.replay ? coachKey(live, me) : null;
      if (key !== line && (now - lineAt > 420 || key === 'run' || key === 'bomb')) { line = key; lineAt = now; const say2 = key ? TEXT.coach[key] : ''; text(coach, say2); show(coach, !!say2); flag(coach, 'data-hot', key === 'bomb' || key === 'run' || key === 'theirBomb' || key === 'near' || key === 'dive'); if (say2) kick(coach, [{ opacity: 0, translate: '0 -6px' }, { opacity: 1, translate: '0 0' }], { duration: 160 }); }
      // ---- my plate
      show(plate, !!me && !f.replay);
      if (me) {
        const hero = heroOf(me.hero);
        setFace(face, me.hero); text(myName, client.net.me?.name ?? me.name); flag(plate, 'data-team', me.team);
        css(flux, '--v', (me.flux / 100).toFixed(2)); flag(flux, 'data-low', me.flux < 25); css(ultBar, '--v', Math.min(1, me.ult / ULT.max).toFixed(2)); flag(ultBar, 'data-full', me.ult >= ULT.max); css(ultBar, '--el', elVar(hero.element));
        const empty = me.flux < 3; if (empty && !lowFlux) kick(flux.parentNode, [{ translate: '-3px 0' }, { translate: '3px 0' }, { translate: '0 0' }], { duration: 200, iterations: 2 }); lowFlux = empty;
        const mine = me.boosts.join(); if (boosts.dataset.v !== mine) { boosts.dataset.v = mine; boosts.replaceChildren(...me.boosts.map((id) => el('span' + (BOOSTS[id]?.wild ? '.wild' : ''), { title: BOOSTS[id]?.name }, svg(BOOSTS[id]?.icon ?? 'star')))); }
      }
      // ---- why nothing happens when I press
      const st = me && !f.replay ? (statusOf(me) !== 'none' ? statusOf(me) : me.auto ? 'auto' : null) : null, words = TEXT.status[st];
      show(status.node, !!words);
      if (words) { flag(status.node, 'data-st', st); text(status.title, words[0]); text(status.sub, words[1]); pic(status.icon, { frozen: 'snow', knocked: 'down', zapped: 'bolt', lifted: 'up', pancake: 'down', auto: 'bot' }[st]); css(status.bar, '--v', st === 'auto' ? '0' : Math.min(1, me.left / 2).toFixed(2)); }
      drawTags(f, live);
      drawArrows(f, live, me);
      for (let i = 0; i < 8; i++) { const t = talks[i]; if (!t) continue; if (now > t.until) { talks[i] = null; continue; } const p = place(i); if (p) t.b.move(p.x, p.y - 8); }
    },
    event(name, d, info) {
      const E = TEXT.events, F = TEXT.feed, mine = client.me, cyan = 'var(--lf-lamp)', gold = 'var(--lf-gold)', bad = 'var(--st-bad)';
      if (name === 'trap' && d.plus > 0) { els = els.slice(0, Math.max(0, d.c - d.plus)); for (let i = els.length; i < d.c; i++) els.push(ELEMENT_IDS[d.el]); }
      if (info.replay) return;
      if (name === 'trap') { if (d.why === 'crowd') stage.toast(E.crowd, { icon: 'users' }); if (d.why === 'wall' && d.plus && d.s === mine) pop(d.s, E.wallPass, cyan); if (d.plus && d.why === 'pass') pop(d.s, '+' + d.plus, elVar(ELEMENT_IDS[d.el]), d.c >= 3); }
      else if (name === 'kick') { if (d.q && d.s === mine) pop(d.s, E.perfect, gold, true); }
      else if (name === 'steal') { feed(d.s, d.how === 'slide' ? 'boot' : 'hand', d.from >= 0 ? d.from : null); if (d.s === mine) pop(d.s, d.c >= 3 ? E.bomb : E.nice, cyan, d.c >= 3); if (d.from === mine) pop(d.from, E.robbed, bad, true); }
      else if (name === 'ankle') { pop(d.s, E.ankle, cyan, true); if (d.s === mine || d.by === mine) feed(d.s, 'swap', d.by); }
      else if (name === 'save') { pop(d.p, E.saved, TEAMS[teamOf(d.s)].color, true); feed(d.s, 'hand', d.by >= 0 ? d.by : null); }
      else if (name === 'post') pop(d.p, E.post, '#fff', true);
      else if (name === 'block') { pop(d.p, E.block, TEAMS[teamOf(d.s)].color, d.c >= 2); if (d.c >= 3) feed(d.s, 'shield', F.block); }
      else if (name === 'clash') { pop(d.p, E.clash, cyan, true); feed(d.a, 'bolt', d.b); }
      else if (name === 'help') { feed(d.by, 'heart', d.s, 'var(--st-good)'); }
      else if (name === 'overload') {
        const hit = d.hit ?? [], others = hit.filter((s) => s !== d.s);
        stage.announce(E.overload, { tone: '#ff8a3d', sub: d.s >= 0 ? who(d.s).name + ' ' + (others.length ? F.overload + ' ' + names(others.slice(0, 3).map((s) => who(s).name)) : F.alone) : hit.length ? names(hit.slice(0, 3).map((s) => who(s).name)) : '', ms: 1700 });
        if (d.s >= 0) feed(d.s, 'bomb', others.length === 1 ? others[0] : others.length ? fill(F.friends, { n: others.length }) : F.alone, '#ff8a3d'); else for (const s of hit.slice(0, 2)) feed(null, 'bomb', s, '#ff8a3d');
      } else if (name === 'goal') { if (d.value) { showGoal(d); if (d.s >= 0) feed(d.s, d.value > 1 ? 'bomb' : 'ball', d.own ? F.own : d.value > 1 ? F.flux : F.goal, TEAMS[d.team].color); } else if (d.s === mine || d.s < 0) pop(d.p, E.goal, gold, true); }
      else if (name === 'ult') showUlt(d);
      else if (name === 'combo') { if (COMBOS[d.id]) { stage.announce(COMBOS[d.id].name, { tone: gold, sub: who(d.s).name + ': ' + COMBOS[d.id].text, ms: 1600, icon: 'star' }); feed(d.s, 'star', COMBOS[d.id].name, gold); } }
      else if (name === 'surge') stage.announce(TEXT.phases.surge, { tone: cyan, sub: TEXT.phases.surgeSub, icon: 'bolt' });
      else if (name === 'nets') stage.announce(TEXT.phases.emptyNets, { tone: '#ff8a3d', sub: TEXT.phases.netsSub, icon: 'warn' });
      else if (name === 'phase' && d.p === 'golden') stage.announce(TEXT.phases.goldenGoal, { tone: gold, sub: TEXT.phases.goldenSub, icon: 'trophy' });
      else if (name === 'boost') { if (client.live.phase !== 'half') feed(d.s, 'star', BOOSTS[d.id]?.name ?? ''); }
      else if (name === 'emote') { const e = TEXT.emotes[d.id]; if (e) say(d.s, e.say, 1900, TEAMS[teamOf(d.s)].color); }
      else if (name === 'say') say(d.s, d.text, 2100, TEAMS[teamOf(d.s)].color);
      else if (name === 'joined') feed(d.s, 'plus', F.joined); else if (name === 'left') { if (d.name) feed(d.name, 'x', F.left); }
    },
    dispose() { for (const t of Object.values(timers)) clearTimeout(t); root.remove(); world.remove(); },
  };

  function drawTags(f, live) {
    for (let i = 0; i < 8; i++) {
      const b = f.bodies[i], t = tags[i], mine = i === live.me, p = b && (view.screenOf?.(i, 'head', t.p) ?? view.project(b.x, b.y + 1.95 * b.size, b.z, t.p));
      const on = !!p && !p.behind && f.phase !== 'intro' && f.phase !== 'half' && p.x > -40 && p.x < stage.root.clientWidth + 40 && p.y > free.t - 40;
      show(t.node, on);
      if (!on) continue;
      css(t.node, 'translate', `${Math.round(p.x)}px ${Math.round(p.y)}px`);
      flag(t.node, 'data-me', mine && !f.replay); flag(t.node, 'data-team', b.team); flag(t.node, 'data-bot', !b.human);
      text(t.name, mine && !f.replay ? '' : (b.human || f.replay ? SHAPE[b.team] + ' ' : '') + b.name);
      text(t.extra, b.auto ? TEXT.auto : b.flags & FLAG.calling ? TEXT.call : '');
      flag(t.node, 'data-call', !!(b.flags & FLAG.calling));
    }
  }
  function point(id, x, y, z, o) {
    const a = arrow(id);
    if (!o) { show(a.node, false); return; }
    const p = view.project(x, y, z, spot), cx = (free.l + free.r) / 2, cy = (free.t + free.b) / 2;
    let dx = p.x - cx, dy = p.y - cy;
    if (p.behind) { dx = -dx; dy = Math.abs(dy) + 2000; }
    const k = Math.max(Math.abs(dx) / Math.max(1, (free.r - free.l) / 2), Math.abs(dy) / Math.max(1, (free.b - free.t) / 2)), s = stage.safe, seen = !p.behind && p.x > s.x + 8 && p.x < s.x + s.width - 8 && p.y > s.y + 40 && p.y < s.y + s.height - 8;
    show(a.node, !seen);
    if (seen) return;
    css(a.node, 'translate', `${Math.round(cx + dx / k)}px ${Math.round(cy + dy / k)}px`); css(a.tip, 'rotate', Math.round((Math.atan2(dy, dx) * 180) / Math.PI) + 'deg');
    css(a.node, '--c', o.color); pic(a.icon, o.icon); text(a.label, o.label ?? ''); flag(a.node, 'data-hot', !!o.hot);
  }
  function drawArrows(f, live, me) {
    const on = !f.replay && !!me && (live.phase === 'play' || live.phase === 'golden' || live.phase === 'warmup' || live.phase === 'kickoff'), o = live.ball, bomb = o?.charge >= 3;
    point('ball', o?.x, o?.y, o?.z, on && o && o.owner !== live.me ? { color: bomb ? '#ff8a3d' : '#ffffff', icon: bomb ? 'bomb' : 'ball', label: bomb && o.fuse ? o.fuse.toFixed(1) : '', hot: bomb } : null);
    for (let i = 0; i < 8; i++) { const b = live.bodies[i], call = on && b && i !== live.me && b.team === live.team && b.flags & FLAG.calling; if (call || arrows['call' + i]) point('call' + i, b?.x, 1.6, b?.z, call ? { color: TEAMS[b.team].color, icon: 'flag', label: b.name } : null); }
  }
  return api;
}
