// squadui.js: the squad at the top right of the menus: who is in it, the press that invites, and what comes in. The
// squad itself is net/squad.js.
//
//   createSquadUi({ root, squad, sound, toast, onJoin }) -> ui
//     ui.place(screen)      the menu's screen now ('' none): shown on the screens of MENUS
//     ui.alert({ text, yes, fn })   one line under the bar with a button (the leader is in a match)      ui.alert(null)
//   onJoin()                the press 'Join them': the leader is in a match this page is not in

import { boxOf, pageW } from '../engine/turn.js';
import { rankBadge } from './rankart.js';

const MENUS = new Set(['main', 'play', 'offline', 'online', 'create', 'leaderboard', 'record', 'credits', 'settings', 'found', 'after', 'news']);
const SEATS = 5;
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>';
const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

export function createSquadUi(d) {
  const { root, squad, sound, toast } = d;
  const btn = (cls, text, fn) => { const b = h('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const bar = h('div', 'm-squad');
  bar.hidden = true;
  const men = h('div', 'men');
  const plus = btn('add', null, () => { sound('click'); open(panel.hidden); });
  const plusPic = h('i');
  plusPic.innerHTML = PLUS;
  const plusText = h('span', '', 'Invite');
  const count = h('em');
  plus.append(plusPic, plusText, count);
  plus.setAttribute('aria-expanded', 'false');
  bar.append(men, plus);
  const panel = h('div', 'm-squadbox');
  panel.hidden = true;
  const note = h('div', 'm-squadnote');
  note.hidden = true;
  root.append(bar, panel, note);

  const say = (text) => { if (text) { sound('error'); toast(text, 3600); } return !text; };
  let busy = false;
  const doing = (fn) => async () => { if (busy) return; busy = true; panel.classList.add('busy'); try { await fn(); } finally { busy = false; panel.classList.remove('busy'); paint(); } };

  // ---- the box under the bar
  const title = h('h2', '', 'Squad');
  const text = h('p', 'tx');
  const list = h('div', 'ls');
  const asks = h('div', 'as');
  const row = h('div', 'rw');
  const name = h('input', 'm-input');
  name.type = 'text';
  name.maxLength = 40;
  name.placeholder = 'Player name';
  name.autocomplete = 'off';
  name.spellcheck = false;
  const send = btn('m-btn', 'Invite', doing(async () => {
    const who = name.value.trim();
    if (!who) { name.focus(); return; }
    sound('click');
    if (say(await squad.invite(who))) { toast('Invitation sent to ' + who + '.'); name.value = ''; }
  }));
  name.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); send.click(); } else if (e.key === 'Escape') { e.preventDefault(); open(false); plus.focus(); }
  });
  row.append(name, send);
  const copy = btn('m-btn', 'Copy squad link', doing(async () => {
    sound('click');
    if (!squad.now && !say(await squad.create())) return;
    const link = squad.link();
    try { await navigator.clipboard.writeText(link); toast('Link copied. Whoever opens it joins your squad.', 3600); } catch { row2.textContent = link; }
  }));
  const leave = btn('m-btn', 'Leave squad', doing(async () => { sound('back'); say(await squad.leave()); }));
  const row2 = h('p', 'lk');
  const foot = h('div', 'ft');
  foot.append(copy, leave);
  panel.append(title, text, asks, list, row, foot, row2);

  function open(yes) {
    panel.hidden = !yes || bar.hidden;
    plus.setAttribute('aria-expanded', String(!panel.hidden));
    row2.textContent = '';
    if (!panel.hidden) { paint(); place(); if (!(typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) && !row.hidden) setTimeout(() => name.focus(), 0); }
  }
  addEventListener('pointerdown', (e) => { if (!panel.hidden && !panel.contains(e.target) && !bar.contains(e.target)) open(false); }, true);

  function man(m) {
    const e = h('span', 'mn' + (m.lead ? ' ld' : '') + (m.me ? ' me' : '') + (m.on ? '' : ' off'));
    e.append(rankBadge(m.rank | 0), h('span', 'nm', m.name));
    e.title = m.name + (m.lead ? ', leads the squad' : '');
    return e;
  }
  function paint() {
    const sq = squad.now;
    const mem = sq ? sq.members : [];
    const inv = squad.invites;
    men.replaceChildren(...(mem.length > 1 ? mem.map(man) : []));
    count.textContent = mem.length > 1 ? mem.length + '/' + SEATS : '';
    plus.classList.toggle('hot', inv.length > 0);
    plusText.textContent = inv.length ? 'Invited' : mem.length >= SEATS ? 'Squad' : 'Invite';
    plusPic.hidden = mem.length >= SEATS || inv.length > 0;
    if (!panel.hidden) {
      const can = squad.available && squad.signedIn;
      text.textContent = !squad.available ? 'Squads work on the game\'s own page on mindblown.ai.'
        : !squad.signedIn ? 'Sign in on mindblown.ai to play in a squad.'
          : mem.length > 1 ? (squad.lead ? 'You lead. Whatever you start, the squad plays with you, on one side.' : mem[0].name + ' leads and picks the match. You follow by yourself.')
            : 'Play every mode together: up to five, always on one side.';
      list.replaceChildren(...mem.map((m) => { const e = man(m); if (m.lead) e.append(h('b', '', 'Leader')); return e; }));
      list.hidden = mem.length < 2;
      asks.replaceChildren(...(can ? inv : []).map((i) => {
        const e = h('div', 'ak');
        e.append(h('span', '', i.from + ' invites you'),
          btn('m-btn go', 'Join', doing(async () => { sound('deploy'); if (say(await squad.join(i.code))) toast('You are in the squad of ' + i.from + '.'); })),
          btn('m-btn', 'No', doing(async () => { sound('back'); await squad.refuse(i.code); })));
        return e;
      }));
      row.hidden = !can || mem.length >= SEATS;
      copy.hidden = !can || mem.length >= SEATS;
      leave.hidden = !(can && mem.length > 1);
      foot.hidden = copy.hidden && leave.hidden;
    }
    place();
  }
  // left of the coins, or at the edge where there are none
  function place() {
    const p = root.querySelector('.m-purse');
    const W = root.clientWidth || pageW();
    const r = p && !p.hidden ? boxOf(p) : null;
    const off = boxOf(root);
    const right = r && r.width ? Math.round(off.right - r.left + 10) : 0;
    bar.style.right = right ? right + 'px' : '';
    const b = boxOf(bar);
    const edge = r && r.width ? Math.round(off.right - r.right) : Math.round(off.right - b.right);
    panel.style.right = note.style.right = Math.max(8, Math.min(edge, W - 240)) + 'px';
    panel.style.top = note.style.top = Math.round(b.bottom - off.top + 8) + 'px';
  }
  addEventListener('resize', () => { if (!bar.hidden) place(); });

  squad.on((what, x) => {
    if (what === 'change') paint();
    else if (what === 'invite') { sound('whoosh'); toast(x.from + ' invites you to a squad. Look at the top right.', 5200); } else if (what === 'join') { sound('whoosh'); toast(x + ' joined the squad.'); } else if (what === 'leave') toast(x + ' left the squad.');
  });
  paint();
  let at = null;
  return {
    place(screen) {
      if (screen === at) return;
      at = screen;
      bar.hidden = !MENUS.has(screen || '');
      if (bar.hidden) { open(false); note.hidden = true; } else { note.hidden = !note.firstChild; requestAnimationFrame(paint); }
    },
    alert(a) {
      note.replaceChildren();
      if (a) note.append(h('span', '', a.text), btn('m-btn go', a.yes, () => { sound('deploy'); a.fn(); }));
      note.hidden = !a || bar.hidden;
      if (!note.hidden) place();
    },
    get open() { return !panel.hidden; },
  };
}
