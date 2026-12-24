// platform.js: the mindblown features around play (docs/mindblown/sdk.md), every call through mb.js.
//   leaderboard  two boards: online, the kills of one round, written by the room's own rules (src/sim/match.js
//                boards.kills_room, proven); offline, the best kill streak of a match, sent from here at its end
//   run          main.js starts it at the drop into the body and ends it with the round or on leaving
//   matches      the service record: this account's recorded online rounds (places and scores from done())
//   measure      the five events of MEASURE, declared once at load
//   creations    the loadout published as a link; a link with ?loadout=<id> offers that loadout to whoever opens it
//   push         notices when somebody joins a room the person opened: only after their own press; world.js keeps
//                the wish (act { kind: 'notices' }) and sends them with world.notify
//   items        a picture the person keeps in this page's 'emblem' slot: beside their name on the scoreboard (a
//                CSS rule on the board's own row, .h-bd-row.me) and on the service record
//   go           back to the page the person came from (arrival.from)
// Off the host every call answers nothing and the screens (screens_mb.js) say why; nothing here can stop play.
//
//   createPlatform({ settings, menu }) -> platform
//     runStart(kind)  kill(headshot)  death()  runEnd(kind, { kills, deaths, seconds, finished })
//     joined(info)  roomCreated()
//     board(metric) -> Promise { rows, mine }          matches(cursor) -> Promise { items, nextCursor }
//     loadout() -> { lo, text }                        share() -> Promise link (rejects with a sentence)
//     offer -> null | { id, lo, text }                 equipOffer()  dismissOffer()
//     notices() -> Promise bool                        setNotices(on) -> Promise bool (rejects with a sentence)
//     emblem -> '' | the picture's address             from -> '' | a page's slug     goBack()
//     standing(force) -> Promise { percent } | null    the share of a board's players this person beats, handed
//                                                      to menu.setStanding (under the main menu's record); read
//                                                      again at most every 30 s unless forced (a result was posted)
//     on(fn) -> off()                                  fn() after the offer or the emblem changed

import { MB } from './mb.js';
import { wp_get, wp_part, wp_fitted, wp_cost, wp_validLoadout, wp_fromSaved, wp_toSaved, WP_ARMOUR } from '../sim/weapons.js';

export const SCREEN = { board: 'leaderboard', record: 'record', share: 'share', back: 'goback' };
export const BOARDS = [
  { metric: 'kills_room', title: 'Online', unit: 'Kills', label: 'Kills in one online round',
    note: 'The most kills in one online round. The room writes it down when the round ends.' },
  { metric: 'streak_offline', title: 'Against bots', unit: 'Streak', label: 'Best kill streak against bots',
    note: 'The most kills without dying in one offline match, sent when the match ends.' },
];
export const MEASURE = [
  { name: 'deployed', kind: 'step', label: 'Reached the fight' },
  { name: 'round_finished', kind: 'step', label: 'Played a round to its end' },
  { name: 'online_joined', kind: 'step', label: 'Joined an online match' },
  { name: 'room_created', kind: 'count', label: 'Rooms opened' },
  { name: 'run_kills', kind: 'value', label: 'Kills per run' },
];
const STREAK = BOARDS[1];
const SHARE_KIND = 'loadout';
const SHARE_VERSION = 1;
const SHARES_KEPT = 16;               // the host keeps 16 documents per account and page
const EMBLEM_SLOT = 'emblem';
const ID_RE = /^[A-Za-z0-9_-]{1,120}$/;
const STANDING_ROWS = 100;            // the most rows top() gives in one read
const STANDING_FRESH_MS = 30000;
const ROOM_RECORD_MS = 5000;          // after an online round ends, the room's board has the round by then

// The percentage of a board's players ranked below this person: 100 x (players below) / (all players). A board
// gives each row its rank and no total, so the total is the rows one read returns; when that read is full the
// board may be longer, and the figure is a floor (more players below can only raise it). null: no row of theirs,
// fewer than two players, or a rank further down than one read reaches.
export function standingOf(me, rows) {
  if (!me || !(me.rank >= 1) || !Array.isArray(rows)) return null;
  const full = rows.length >= STANDING_ROWS;
  if (full && me.rank > rows.length) return null;
  const total = full ? rows.length : Math.max(rows.length, me.rank);
  if (total < 2) return null;
  const below = rows.filter((r) => r && r.rank > me.rank).length;
  return Math.round((100 * below) / total);
}

const uuid = () => {
  try { if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID(); } catch { /* not a secure context */ }
  let s = '';
  for (let i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16);
  return s.slice(0, 8) + '-' + s.slice(8, 12) + '-4' + s.slice(13, 16) + '-a' + s.slice(17, 20) + '-' + s.slice(20);
};

// A loadout in words: the weapons with what is fitted, the armour, the supply it costs.
export function describeLoadout(lo) {
  const c = wp_validLoadout(lo, 1e9);
  const gun = (slot) => {
    const w = wp_get(c[slot]);
    const parts = wp_fitted(c, slot).map((id) => (wp_part(id) || {}).name).filter(Boolean);
    return (w ? w.name : c[slot]) + (parts.length ? ' (' + parts.join(', ') + ')' : '');
  };
  const arm = WP_ARMOUR[c[3]];
  return { primary: gun(0), secondary: gun(1), armour: arm ? arm.name : '', cost: wp_cost(c) };
}

// The picture's address in whatever the host answers for a kept picture: a string, or the first address among
// its usual fields (inventory.md is not in this repo, so the shape is read loosely). Only https, blob and image data.
export function pictureUrl(item, depth = 0) {
  if (depth > 2) return '';
  if (!item) return '';
  if (typeof item === 'string') return /^(https:\/\/|blob:|data:image\/)/i.test(item) && item.length < 4096 ? item : '';
  if (typeof item !== 'object') return '';
  for (const k of ['url', 'src', 'image', 'picture', 'thumbnail', 'href']) {
    const u = pictureUrl(item[k], depth + 1);
    if (u) return u;
  }
  return '';
}

// A shared document as a loadout array, or null when it is not one of ours.
export function loadoutOfCreation(doc) {
  if (!doc || doc.kind !== SHARE_KIND || doc.schemaVersion !== SHARE_VERSION) return null;
  const lo = doc.value && doc.value.lo;
  if (!Array.isArray(lo) || lo.length !== 6 || !wp_get(lo[0]) || !wp_get(lo[1])) return null;
  return wp_validLoadout(lo, 1e9);
}

function shareText(err) {
  const r = err && err.reason;
  if (r === 'NO_HOST') return 'Sharing works when the game is opened on mindblown.ai.';
  if (r === 'ACCOUNT_REQUIRED' || (err && err.status === 401)) return 'Sign in to share a loadout.';
  if (r === 'PUBLICATION_PENDING') return 'The last try is still being published. Wait a moment, then share again.';
  const m = err && typeof err.message === 'string' && err.message !== r ? err.message.slice(0, 140) : '';
  return 'The loadout could not be shared' + (m ? ': ' + m : '.');
}

function noticeText(err) {
  switch (err && err.reason) {
    case 'NO_HOST': return 'Notices work when the game is opened on mindblown.ai.';
    case 'ACCOUNT_REQUIRED': return 'Sign in first: notices go to your account.';
    case 'UNSUPPORTED': return 'This browser cannot show notices. On an iPhone, add the page to the home screen first.';
    case 'DENIED': return 'Notices are blocked for this page. Only the browser\'s own settings can allow them again.';
    case 'NO_WORLD': return 'Notices are not available on this page right now.';
    default: return 'That did not work' + (err && err.message ? ': ' + String(err.message).slice(0, 120) : '.');
  }
}

export function createPlatform({ settings, menu }) {
  const fns = new Set();
  const emit = () => { for (const fn of fns) { try { fn(); } catch (err) { console.warn(err); } } };
  let streak = 0;
  let best = 0;
  let shares = {};                  // loadout key -> creation id, so the same loadout keeps one link
  const pending = new Map();        // loadout key -> the publish request, kept until it succeeds (sdk.md)
  let sharesRead = null;
  let standingRead = null;          // the last standing read (a promise of { percent } or null), and when it began
  let standingAt = 0;
  const p = {
    offer: null,
    emblem: '',
    from: MB.arrivalFrom(),
    on(fn) { fns.add(fn); return () => fns.delete(fn); },

    // ---- the match --------------------------------------------------------------------------------------------
    runStart(kind) {
      streak = 0;
      best = 0;
      MB.event('deployed', { mode: kind === 'online' ? 'online' : 'offline' });
    },
    kill() { streak++; if (streak > best) best = streak; },
    death() { streak = 0; },
    runEnd(kind, r) {
      const mode = kind === 'online' ? 'online' : 'offline';
      const kills = Math.max(0, (r && r.kills) | 0);
      MB.event('run_kills', { value: kills, mode });
      if (r && r.finished) MB.event('round_finished', { mode, kills, deaths: Math.max(0, r.deaths | 0) });
      // online the room writes its own board; a browser's number goes only on the offline one
      if (mode === 'offline' && best > 0) MB.submitScore(STREAK.metric, best, STREAK.label).then((ok) => { if (ok) p.standing(true); });
      else if (mode === 'online' && r && r.finished) setTimeout(() => p.standing(true), ROOM_RECORD_MS);
      streak = 0;
      best = 0;
    },
    joined(info) { MB.event('online_joined', { quick: !!(info && info.quick), mine: !!(info && info.mine) }); },
    roomCreated() { MB.event('room_created'); },

    // ---- boards and the service record --------------------------------------------------------------------------
    board(metric) { return MB.board(metric, 10); },
    matches(cursor) { return MB.matches(20, cursor); },

    // ---- loadouts ------------------------------------------------------------------------------------------------
    loadout() {
      const lo = wp_fromSaved(settings.get('loadout'));
      return { lo, text: describeLoadout(lo) };
    },
    async share() {
      const lo = wp_fromSaved(settings.get('loadout'));
      const key = lo.join(',');
      if (!sharesRead) sharesRead = MB.load('shares').then((v) => { if (v && typeof v === 'object') shares = Object.assign({}, v, shares); });
      await sharesRead;
      let id = typeof shares[key] === 'string' ? shares[key] : '';
      if (!id) {
        if (MB.present() && !MB.viewer().signedIn) throw new Error(shareText({ reason: 'ACCOUNT_REQUIRED' }));
        let req = pending.get(key);
        if (!req) { req = { kind: SHARE_KIND, schemaVersion: SHARE_VERSION, value: { lo }, requestId: uuid() }; pending.set(key, req); }
        let doc = null;
        try { doc = await MB.publish(req); } catch (err) {
          if (err && err.reason === 'IDEMPOTENCY_CONFLICT') pending.delete(key);
          throw new Error(shareText(err));
        }
        if (!doc || typeof doc.id !== 'string' || !ID_RE.test(doc.id)) throw new Error(shareText(null));
        pending.delete(key);
        id = doc.id;
        const keys = Object.keys(shares);
        if (keys.length >= SHARES_KEPT) delete shares[keys[0]];
        shares[key] = id;
        MB.save('shares', shares);
      }
      return MB.shareUrl({ loadout: id, room: null, pool: null });
    },
    equipOffer() {
      const o = p.offer;
      if (!o) return false;
      const old = settings.get('loadout') || {};
      settings.set('loadout', wp_toSaved(o.lo, old.parts));
      try { menu.setDeploy({ loadout: o.lo }); } catch { /* the menu keeps its own copy until it is shown */ }
      p.offer = null;
      emit();
      return true;
    },
    dismissOffer() { p.offer = null; emit(); },

    // ---- notices ---------------------------------------------------------------------------------------------------
    async notices() {
      if (!MB.viewer().signedIn || !MB.hasWorld()) return false;
      try { const a = await MB.world({ kind: 'notices' }); return !!(a && a.notices); } catch { return false; }
    },
    async setNotices(on) {
      try {
        if (on) await MB.pushEnable();               // the browser asks the person, after their own press
        const a = await MB.world({ kind: 'notices', on: !!on });
        if (!a || a.refused) throw Object.assign(new Error('refused'), { reason: a && a.refused === 'account' ? 'ACCOUNT_REQUIRED' : '' });
        return !!a.notices;
      } catch (err) { throw new Error(noticeText(err)); }
    },

    goBack() { return p.from ? MB.go(p.from) : false; },

    // ---- standing under the main menu's record ---------------------------------------------------------------------
    // The online board first (people, rounds the room wrote down), then the offline one.
    standing(force) {
      if (typeof menu.setStanding !== 'function') return Promise.resolve(null);
      const now = performance.now();
      if (!force && standingRead && now - standingAt < STANDING_FRESH_MS) return standingRead;
      standingAt = now;
      const read = standingRead = (async () => {
        if (!MB.present()) return null;
        for (const b of BOARDS) {
          let r = null;
          try { r = await MB.board(b.metric, STANDING_ROWS); } catch { return null; }
          const percent = standingOf(r.mine, r.rows);
          if (percent !== null) return { percent };
        }
        return null;
      })().then((info) => {
        if (read === standingRead) { try { menu.setStanding(info); } catch { /* the menu's problem */ } }
        return info;
      });
      return read;
    },
  };

  MB.measure(MEASURE);
  MB.onViewer(() => p.standing(true));   // now, and again when somebody signs in or out

  // The emblem: a picture the person keeps in this page's slot (slots.json declares it, kind image).
  const applyEmblem = (item) => {
    const url = pictureUrl(item);
    const doc = document.documentElement;
    if (!url) { p.emblem = null; doc.classList.remove('soi-emblem'); emit(); return; }
    p.emblem = url;
    doc.style.setProperty('--soi-emblem', 'url("' + url.replace(/["\\\n\r]/g, (c) => '\\' + c.charCodeAt(0).toString(16) + ' ') + '")');
    doc.classList.add('soi-emblem');
    if (!document.getElementById('soi-emblem-css')) {
      const st = document.createElement('style');
      st.id = 'soi-emblem-css';
      st.textContent = 'html.soi-emblem .h-bd-row.me .nm::before{content:"";flex:none;width:1.2em;height:1.2em;'
        + 'background:var(--soi-emblem) center/cover no-repeat;box-shadow:0 0 0 1px rgba(236,234,226,.35)}';
      document.head.append(st);
    }
    emit();
  };
  MB.item(EMBLEM_SLOT).then(applyEmblem);
  // The host's picker: the person's own pictures and everyone's shared ones. Resolves true when one was chosen.
  p.canChooseEmblem = () => MB.canPick;
  p.chooseEmblem = async () => {
    const a = await MB.pickItem(EMBLEM_SLOT);
    if (!a || a.cancelled) return false;
    applyEmblem(await MB.item(EMBLEM_SLOT));
    return true;
  };

  // A link to a shared loadout: read the document (a public read), offer it when it is ours and not worn already.
  const shareId = String(MB.arrivalParams().loadout || '');
  if (ID_RE.test(shareId)) {
    MB.creation(shareId).then((doc) => {
      const lo = loadoutOfCreation(doc);
      if (!lo || lo.join(',') === wp_fromSaved(settings.get('loadout')).join(',')) return;
      p.offer = { id: shareId, lo, text: describeLoadout(lo) };
      emit();
      const tell = () => {
        if (!p.offer) return;
        if (menu.screen === 'main') { try { menu.show(SCREEN.share); } catch { /* the screen is not registered */ } }
        if (menu.screen !== SCREEN.share) menu.toast('A loadout was shared with you. Open Share loadout in the main menu to equip it.', 6000);
      };
      if (menu.screen === 'boot' || menu.screen === 'title' || !menu.screen) {
        const off = menu.on('titleDone', () => { off(); setTimeout(tell, 700); });
      } else tell();
    }).catch(() => { /* removed, missing, or off the host: nothing to offer */ });
  }
  return p;
}
