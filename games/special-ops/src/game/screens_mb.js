// screens_mb.js: the menu screens of the mindblown features (platform.js holds the calls and the state):
// Leaderboard, Service record, Share loadout, and Back to <page> for a person who came from another page.
// menu.js builds each one's main-menu entry, its frame and Back (menu.registerScreen); these fill the body with
// ui.css's own classes. A person's name carries data-name, so menu.maskRects() keeps it out of recordings.
//
//   registerPlatformScreens(menu, platform, settings) -> true when the menu took the screens
//   makeScreens(platform, settings, toast) -> { id: { label, hint, icon, render(el, api) } }   (scripted checks)
// render runs at every opening: it fills the body, reads the host again, and returns the closer.

import { rankBadge } from './rankart.js';
import { rankOf } from './rank.js';
import { MB } from './mb.js';
import { SCREEN, BOARDS } from './platform.js';

const svg = (d) => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" '
  + 'stroke-linecap="square" aria-hidden="true">' + d + '</svg>';
const ICON = {
  board: svg('<path d="M3 20h18M5 20v-6h4v6M10 20V8h4v12M15 20v-9h4v9"/>'),
  record: svg('<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/>'),
  share: svg('<circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8.2 10.9l7.6-3.8M8.2 13.1l7.6 3.8"/>'),
  back: svg('<path d="M10 6l-6 6 6 6M4 12h16"/>'),
};
function h(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}
function btn(label, fn, cls) {
  const b = h('button', 'm-btn' + (cls ? ' ' + cls : ''), label);
  b.type = 'button';
  b.addEventListener('click', fn);
  return b;
}
function empty(title, text) {
  const e = h('div', 'm-empty');
  e.append(h('b', '', title), h('span', '', text));
  return e;
}
// One line of a list, in the lobby's seat style: a number, a name, a tag, a figure; `here` draws the bar.
function line(no, name, tag, figure, here) {
  const r = h('div', 'm-seat' + (here ? ' here' : ''));
  r.append(h('span', 'no', no), name);
  if (tag) r.append(h('span', 'tg', tag));
  if (figure) r.append(h('b', '', figure));
  return r;
}
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? String(Math.round(v * 100) / 100) : '');
function ordinal(n) {
  const k = n % 100;
  return n + (k >= 11 && k <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
}
function when(iso) {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ', ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}
function played(seconds) {
  const s = Math.max(0, seconds | 0);
  const hr = Math.floor(s / 3600);
  const mn = Math.floor((s % 3600) / 60);
  return hr > 0 ? hr + 'h ' + mn + 'm' : mn + 'm';
}
// The person's own picture, when they keep one in the emblem slot.
function emblem(platform) {
  if (!platform.emblem) return null;
  const i = h('img');
  i.src = platform.emblem;
  i.alt = '';
  i.style.cssText = 'width:calc(5 * var(--g));height:calc(5 * var(--g));object-fit:cover;flex:none;box-shadow:0 0 0 1px var(--rule-hi)';
  return i;
}
// A board row's name, linked to the person's profile (the host builds the address; a guest has none).
function personName(entry) {
  const name = entry && entry.username ? String(entry.username) : entry && entry.mine ? MB.viewer().name : 'Guest';
  const url = entry && typeof entry.profile_url === 'string' && /^https:\/\//.test(entry.profile_url) ? entry.profile_url : '';
  const n = h(url ? 'a' : 'span', 'nm', name);
  if (url) { n.href = url; n.target = '_blank'; n.rel = 'noopener noreferrer'; }
  if (entry && entry.username) n.dataset.name = '1';         // a person's name: masked in a recorded view
  return n;
}
// One build at a time per screen body: a change in platform (the offer, the emblem) builds it again, and an
// answer that comes back for an older build, or after the screen closed, is dropped. Returns the closer.
let GEN = 0;
function mount(el, platform, build) {
  const paint = () => { const gen = ++GEN; el.__mbGen = gen; el.replaceChildren(build(gen)); };
  const off = platform.on(paint);
  paint();
  return () => { off(); el.__mbGen = 0; };
}
const live = (el, gen) => el.__mbGen === gen;

// The ranked ladder (ranked.js): its first places, then the player's own neighbours. Everyone else on it is one of
// the emulated players of operatives.js.
function ladderPane(ranked) {
  const pane = h('div', 'm-pane');
  const head = h('div', 'm-h2row');
  head.append(h('h2', 'm-h2', 'Ranked ladder'), h('span', 'm-note', 'Rating'));
  const rows = h('div', 'm-seats');
  const b = ranked.ladder();
  const me = ranked.me();
  const at = b.mine.place - 1;
  const add = (r) => {
    const nm = h('span', 'nm');
    nm.append(rankBadge(r.op ? rankOf(r.rp).index : me.shown), document.createTextNode(r.op ? r.op.name : MB.viewer().name));
    nm.classList.add('q-nm');
    const l = line(String(r.place), nm, '', num(r.rp) + ' RP', !r.op);
    rows.append(l);
  };
  const top = Math.min(5, b.rows.length);
  for (let i = 0; i < top; i++) add(b.rows[i]);
  const from = Math.max(top, at - 2);
  if (at >= top) {
    if (from > top) rows.append(h('div', 'q-gap', '···'));
    for (let i = from; i < Math.min(b.rows.length, at + 3); i++) add(b.rows[i]);
  }
  pane.append(head, rows,
    h('p', 'm-note', !MB.viewer().signedIn ? 'Ranked needs an account. Sign in on mindblown.ai to take your place.' : me.placing ? 'Your rank shows after ' + me.of + ' placement matches. You have played ' + me.played + '.' : 'Your place: ' + ordinal(b.mine.place) + ' of ' + b.total + '.'));
  return pane;
}
// The player's rank and the last matches found for them, for the service record.
function rankBlock(ranked) {
  const box = h('div', 'q-recrank');
  const me = ranked.me();
  const p = ranked.profile;
  const words = h('div');
  words.append(h('b', '', me.placing ? 'Unranked' : me.rank.name), h('span', '', me.placing ? 'Placement match ' + Math.min(me.of, me.played + 1) + ' of ' + me.of : num(me.rp) + ' RP, best ' + num(Math.max(p.peak, me.rp))),
    h('span', '', p.wins + ' won, ' + p.losses + ' lost' + (p.draws ? ', ' + p.draws + ' drawn' : '')));
  box.append(rankBadge(me.shown), words);
  return box;
}
function recentRows(ranked, mapName) {
  const rows = h('div', 'm-seats');
  const list = ranked.profile.hist.slice(0, 6);
  if (!list.length) rows.append(empty('No matches found yet', 'Find a match from the main menu. Each result is kept here.'));
  for (const m of list) {
    const res = m.left ? 'Left' : m.mode === 'ffa' && m.place ? ordinal(m.place) : m.res === 1 ? 'Won' : m.res === 0.5 ? 'Drew' : 'Lost';
    const what = [m.q === 'ranked' ? 'Ranked' : 'Casual', mapName(m.map), m.score || '', m.k + ' kills'].filter(Boolean).join(' · ');
    rows.append(line(res, h('span', 'nm', what), '', m.q === 'ranked' ? (m.delta > 0 ? '+' : '') + m.delta + ' RP' : '', m.res === 1 && !m.left));
  }
  return rows;
}

export function makeScreens(platform, settings, toast, extra) {
  const ranked = () => (extra && extra.ranked ? extra.ranked() : null);
  const mapName = (extra && extra.mapName) || ((id) => id);
  const say = (t) => { try { if (toast) toast(t); } catch { /* */ } };
  const screens = {};

  screens[SCREEN.board] = {
    label: 'Leaderboard', hint: 'Who leads, online and against bots', icon: ICON.board,
    render(el) {
      return mount(el, platform, (gen) => {
        const grid = h('div', 'm-split m-scroll' + (ranked() ? ' three' : ''));
        if (ranked()) grid.append(ladderPane(ranked()));
        for (const b of BOARDS) {
          const pane = h('div', 'm-pane');
          const head = h('div', 'm-h2row');
          head.append(h('h2', 'm-h2', b.title), h('span', 'm-note', b.label));
          const rows = h('div', 'm-seats');
          rows.append(empty('Reading the board', 'One moment.'));
          const mine = h('p', 'm-note');
          pane.append(head, h('p', 'm-note', b.note), rows, mine);
          grid.append(pane);
          platform.board(b.metric).then((r) => {
            if (!live(el, gen)) return;
            rows.replaceChildren();
            if (!r.rows.length) {
              rows.append(empty('Nobody yet', b.metric === BOARDS[0].metric
                ? 'Finish an online round: the room writes every player\'s kills down.'
                : 'Practice with bots: your best streak is sent when it ends.'));
            }
            for (const e of r.rows) rows.append(line(String(e.rank), personName(e), '', num(e.value) + ' ' + b.unit.toLowerCase(), e.mine));
            const me = r.mine;
            mine.textContent = me && me.rank > 0 ? 'Your place: ' + ordinal(me.rank) + ', with ' + num(me.value) + '.' : 'You are not on this board yet.';
          }).catch((err) => {
            if (!live(el, gen)) return;
            rows.replaceChildren(err && err.reason === 'NO_HOST'
              ? empty('Boards live on mindblown.ai', 'Open the game there to see who leads.')
              : empty('The board could not be read', 'Try again in a moment.'));
          });
        }
        return grid;
      });
    },
  };

  screens[SCREEN.record] = {
    label: 'Service record', hint: 'Your figures and your online rounds', icon: ICON.record,
    render(el) {
      return mount(el, platform, (gen) => {
        const grid = h('div', 'm-split m-scroll');
        const left = h('div', 'm-pane');
        const right = h('div', 'm-pane');
        grid.append(left, right);

        // who, and the lifetime figures settings.js keeps
        const v = MB.viewer();
        const who = h('div', 'm-h2row');
        who.style.justifyContent = 'flex-start';
        const pic = emblem(platform);
        if (pic) who.append(pic);
        const name = h('h2', 'm-h2', v.name);
        if (v.signedIn && v.username) name.dataset.name = '1';
        who.append(name);
        // the host's own picker for the emblem slot (only where the host offers one)
        if (typeof platform.canChooseEmblem === 'function' && platform.canChooseEmblem()) {
          const pickBtn = btn(platform.emblem ? 'Change emblem' : 'Choose emblem', () => { platform.chooseEmblem().catch(() => {}); });
          pickBtn.style.marginLeft = 'auto';
          who.append(pickBtn);
        }
        const st = settings && settings.stats ? settings.stats() : null;
        const k = st ? st.kills | 0 : 0;
        const figs = [
          ['Kills', String(k)],
          ['Deaths', String(st ? st.deaths | 0 : 0)],
          ['K/D', (k / Math.max(1, st ? st.deaths | 0 : 0)).toFixed(2)],
          ['Headshot rate', (k > 0 ? Math.round(((st.headshots | 0) / k) * 100) : 0) + '%'],
          ['Matches', String(st ? st.matches | 0 : 0)],
          ['Time played', played(st ? st.secondsPlayed : 0)],
        ];
        // two rows of three: a short screen shows only the first three figures of one .m-record (the main menu's)
        const records = [h('div', 'm-record'), h('div', 'm-record')];
        records[1].style.marginTop = '0';
        records[1].style.borderTop = '0';
        figs.forEach(([label, value], i) => {
          const f = h('div', 'fig');
          f.append(h('b', '', value), h('span', '', label));
          records[i < 3 ? 0 : 1].append(f);
        });
        left.append(who);
        if (ranked()) left.append(rankBlock(ranked()));
        left.append(...records, h('p', 'm-note', 'Every match, offline and online, from your first.'));

        // notices: only after this press, and only for rooms the person opened
        const nHead = h('h2', 'm-h2', 'Notices');
        nHead.style.marginTop = 'calc(4 * var(--g))';
        const nNote = h('p', 'm-note', 'A notice on your phone when somebody joins a room you opened, even with the game closed.');
        const nBtn = btn('Tell me when someone joins my room', () => {});
        const acts = h('div', 'm-acts');
        acts.append(nBtn);
        const nState = h('p', 'm-note');
        left.append(nHead, nNote, acts, nState);
        let on = false;
        let busy = false;
        const can = MB.present() && v.signedIn;
        const paintN = () => {
          nBtn.textContent = on ? 'Stop the notices' : 'Tell me when someone joins my room';
          nBtn.setAttribute('aria-disabled', can && !busy ? 'false' : 'true');
          nState.textContent = !MB.present() ? 'Notices work when the game is opened on mindblown.ai.'
            : !v.signedIn ? 'Sign in first: notices go to your account.'
              : on ? 'On. Rooms you open tell you when somebody comes in.' : 'Off. The button asks your browser to allow notices from this page.';
        };
        nBtn.addEventListener('click', () => {
          if (!can || busy) return;
          busy = true;
          paintN();
          platform.setNotices(!on).then((now) => { on = now; say(on ? 'We will tell you.' : 'Notices are off.'); })
            .catch((err) => { say(err.message); })
            .finally(() => { busy = false; if (live(el, gen)) { paintN(); } });
        });
        paintN();
        if (can) platform.notices().then((now) => { if (live(el, gen)) { on = now; paintN(); } });

        if (ranked()) {
          const rh = h('div', 'm-h2row');
          rh.append(h('h2', 'm-h2', 'Found matches'), h('span', 'm-note', 'Newest first'));
          const rr = recentRows(ranked(), mapName);
          rr.style.marginBottom = 'calc(4 * var(--g))';
          right.append(rh, rr);
        }
        // the recorded online rounds (mb.matches)
        const head = h('div', 'm-h2row');
        head.append(h('h2', 'm-h2', 'Online rounds'), h('span', 'm-note', 'Newest first'));
        const rows = h('div', 'm-seats');
        const more = h('div', 'm-acts');
        right.append(head, h('p', 'm-note', 'Your place in each round, and your score, as the room wrote them down.'), rows, more);
        const load = (cursor) => {
          more.replaceChildren();
          if (!cursor) rows.replaceChildren(empty('Reading your record', 'One moment.'));
          platform.matches(cursor).then((r) => {
            if (!live(el, gen)) return;
            if (!cursor) rows.replaceChildren();
            if (!cursor && !r.items.length) rows.append(empty('No online rounds yet', 'Play an online round to its end: the room writes down your place and score.'));
            for (const m of r.items) {
              const outs = Array.isArray(m.outcomes) ? m.outcomes : [];
              const o = outs.slice().sort((a, b) => (b.won ? 1 : 0) - (a.won ? 1 : 0) || (a.place || 99) - (b.place || 99))[0] || {};
              const mins = m.durationMs > 0 ? ' · ' + Math.max(1, Math.round(m.durationMs / 60000)) + ' min' : '';
              const what = [when(m.endedAt), String(m.room || '').slice(0, 40)].filter(Boolean).join(' · ') + mins;
              rows.append(line(o.place > 0 ? ordinal(o.place) : '–', h('span', 'nm', what), o.won ? 'Won' : '',
                typeof o.score === 'number' ? num(o.score) + ' pts' : '', !!o.won));
            }
            if (r.nextCursor) more.append(btn('Older rounds', () => load(r.nextCursor), 'sm'));
          }).catch((err) => {
            if (!live(el, gen)) return;
            const reason = err && err.reason;
            const box = reason === 'NO_HOST' ? empty('Your record of online rounds lives on mindblown.ai', 'Open the game there and play online: every round you finish is written down.')
              : reason === 'ACCOUNT_REQUIRED' || (!v.signedIn && MB.present()) ? empty('Sign in to keep a record', 'Online rounds are written down for an account.')
                : empty('The record could not be read', 'Try again in a moment.');
            if (cursor) more.append(btn('Older rounds', () => load(cursor), 'sm')); else rows.replaceChildren(box);
          });
        };
        load(null);
        return grid;
      });
    },
  };

  screens[SCREEN.share] = {
    label: 'Share loadout', hint: 'Send your kit as a link', icon: ICON.share,
    render(el) {
      return mount(el, platform, () => {
        const grid = h('div', 'm-split m-scroll');
        const left = h('div', 'm-pane');
        const right = h('div', 'm-pane');
        grid.append(left, right);
        const kit = (pane, t) => pane.append(h('p', 'm-lede', t.primary), h('p', 'm-note', t.secondary),
          h('p', 'm-note', t.armour + ' · costs ' + t.cost + ' supply'));

        left.append(h('h2', 'm-h2', 'Your loadout'));
        kit(left, platform.loadout().text);
        const link = h('div', 'm-link');
        link.hidden = true;
        const status = h('p', 'm-note', 'The link shows this loadout as it is now. Change it in the deploy screen.');
        const copy = btn('Copy link', () => {
          const fail = () => say('Copying did not work here. Select the link and copy it by hand.');
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link.textContent).then(() => say('Link copied.'), fail);
            else fail();
          } catch { fail(); }
        });
        copy.hidden = true;
        let busy = false;
        const share = btn('Share loadout', () => {
          if (busy) return;
          busy = true;
          share.setAttribute('aria-disabled', 'true');
          status.textContent = 'Publishing…';
          platform.share().then((url) => {
            link.textContent = url;
            link.hidden = false;
            copy.hidden = false;
            status.textContent = 'Anyone who opens the link is offered this loadout.';
          }).catch((err) => { status.textContent = err.message; })
            .finally(() => { busy = false; share.setAttribute('aria-disabled', 'false'); });
        });
        const acts = h('div', 'm-acts');
        acts.append(share, copy);
        left.append(acts, link, status);

        const o = platform.offer;
        if (o) {
          right.append(h('h2', 'm-h2', 'Shared with you'));
          kit(right, o.text);
          const take = h('div', 'm-acts');
          take.append(btn('Equip', () => { if (platform.equipOffer()) say('Loadout equipped.'); }),
            btn('Not now', () => platform.dismissOffer()));
          right.append(take, h('p', 'm-note', 'Equipping replaces the loadout you carry now.'));
        } else {
          right.append(h('h2', 'm-h2', 'How links work'),
            h('p', 'm-note', 'A shared loadout is a link. Whoever opens it is offered the weapons, parts and armour in it, and equips them with one press.'),
            h('p', 'm-note', 'Sharing needs an account on mindblown.ai. The same loadout keeps the same link.'));
        }
        return grid;
      });
    },
  };

  // From Mindytown, the menu's own Go to Mindytown row is the way back; a second row would do the same.
  if (platform.from && platform.from !== 'mindytown') {
    const where = String(platform.from).slice(0, 40);
    screens[SCREEN.back] = {
      label: 'Back to ' + where, hint: 'The page you came from', icon: ICON.back,
      render(el) {
        const pane = h('div', 'm-pane one');
        const acts = h('div', 'm-acts');
        acts.append(btn('Go to ' + where, () => { if (!platform.goBack()) say('That page cannot be opened from here.'); }));
        pane.append(h('p', 'm-lede', 'You came here from ' + where + '.'), acts, h('p', 'm-note', 'It opens in place of this game. Your settings and record stay here.'));
        el.replaceChildren(pane);
      },
    };
  }
  return screens;
}

export function registerPlatformScreens(menu, platform, settings, extra) {
  if (!menu || typeof menu.registerScreen !== 'function' || !platform) return false;
  const list = makeScreens(platform, settings, (t) => menu.toast(t), extra);
  for (const id of Object.keys(list)) {
    try { menu.registerScreen(id, list[id]); } catch (err) { console.warn('the ' + id + ' screen is off: ' + (err && err.message)); }
  }
  return true;
}
