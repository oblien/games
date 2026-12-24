// online.js: mindblown's live rooms (docs/mindblown/multiplayer.md is the contract) and the room list (world.js).
//
// The host runs the room and the rules (rules.js); this file only asks for a seat and passes on what the host
// says. Ways in:
//   quick(map, mode)        a public drop-in match: pool '<map>' (team deathmatch) or '<map>-ffa'; the host seats
//                           the person in the fullest open room of that pool, at once. Bots hold the places nobody
//                           has taken, and a person who comes in takes a bot's place. Listed as 'Quick match'.
//   createRoom(opts)        a room of one's own: a public pool of its own named by world.js's makePool
//                           ('r-<map>-<t|f>-<seats>-<l|o>[-n]-<id>', n: bots off), joined at once and listed
//   joinRoom(room, pass)    a room from the list (a quick match from the list is a quick match on its pool)
//   a link                  an address with ?room= joins by itself the moment match() is registered
// Every page in a listed room (a room made in the menu or a quick match) heartbeats its listing every 15 s.
// A room's password is never sent to the host or the world: it goes to createClient (contract 2), which hashes it
// for the room's rules. A seat the rules do not admit within 3 s sees lk: 1 in its view: onLocked fires.
//
// handlers:
//   onLobby(state)            a named room that is waiting: { room, seats, mine, present, link, refused }
//   onChannel(channel, info)  a match to play; info { how: 'quick' | 'room' | 'link', pool, mode, password, title,
//                             listed, mine, bots, quick }
//   onRooms(list)             while browsing: { state: 'ok' | 'guest' | 'unavailable' | 'error', rooms, text, at };
//                             a room is world.js's listing { pool, title, host, map, mode, health, seats, locked,
//                             bots, quick, people, full, since, mine }, bots and quick read from the pool name.
//                             'guest': somebody not signed in. The list of rooms needs an account (world.js), but a
//                             guest may take a public seat (docs/mindblown/multiplayer.md "Accounts"): the rows are
//                             then the public matches of every map and mode (people -1: not known), and a room of
//                             their own may still be made (it is listed once somebody signed in is in it).
// setNow({ map, mode, health })  what the room plays at the moment (a vote between rounds may change the pool name's):
//                             the heartbeat tells the list
//   onLocked()                the room refused this seat's password
//   onError(text)

import { MB } from '../game/mb.js';
import { makePool, parsePool, MODES, SEATS_MIN, SEATS_MAX, QUICK_SEATS, QUICK_TITLE, HEALTH_LEVELS } from '../../world.js';
import { MAP_ORDER } from '../sim/maps/index.js';

const NAME_RE = /^[a-z][a-z0-9_-]{0,39}$/;
const HEARTBEAT_MS = 15000;
const BROWSE_MS = 4000;
const ADMIT_MS = 3500;       // the rules decide a password within 3 s; a joiner is counted only after that

export function createOnline(handlers) {
  const h = handlers || {};
  let current = null;        // the channel we hold
  let info = null;           // what we know of its room
  let registered = false;
  let busy = false;
  let beat = 0;              // heartbeat timer
  let firstBeat = 0;
  let people = 1;
  let locked = false;
  let browseTimer = 0;
  let askPass = null;          // a link to a locked room: the room to ask the password for
  let listing = false;
  let lastList = null;
  let playing = null;          // { mode, health } the room plays now, or null: the pool name's

  const say = (text) => { if (h.onError) h.onError(text); };

  const stopBeat = () => { clearInterval(beat); clearTimeout(firstBeat); beat = 0; firstBeat = 0; };
  function heartbeat() {
    if (!info || !info.listed || locked) return;
    const spec = parsePool(info.pool);
    if (!spec) return;
    // a guest's heartbeat is refused (no account): the room is listed by whoever in it has one
    MB.world({
      kind: 'host', pool: info.pool, title: info.mine ? info.title : undefined,
      map: spec.map, mode: spec.mode, seats: spec.seats, locked: spec.locked, people,
      now: playing || undefined,
    }).catch(() => { /* the listing lapses by itself; the match is unaffected */ });
  }
  function startBeat(now) {
    stopBeat();
    if (now) heartbeat(); else firstBeat = setTimeout(heartbeat, ADMIT_MS);
    beat = setInterval(heartbeat, HEARTBEAT_MS);
  }

  const adopt = (channel, how, extra) => {
    if (!channel) return;
    if (current && current.room && channel.room && current.room.name === channel.room.name) return;   // the same room, told twice
    current = channel;
    playing = null;
    info = Object.assign({ how, pool: '', mode: 'tdm', password: '', title: '', listed: false, mine: false, bots: true, quick: false }, extra || {});
    const spec = parsePool(info.pool);
    if (spec) { info.bots = spec.bots; info.quick = spec.quick; if (spec.quick) info.title = QUICK_TITLE; }
    locked = false;
    people = Math.max(1, (channel.room && Array.isArray(channel.room.seated) && channel.room.seated.length) || 1);
    try {
      channel.on('tick', (t) => {
        if (current !== channel || !t) return;
        if (Array.isArray(t.seats) && t.seats.length) people = t.seats.length;
        if (!locked && t.view && t.view.lk === 1) {
          locked = true;
          stopBeat();
          if (h.onLocked) h.onLocked();
        }
      });
      channel.on('close', () => { if (current === channel) { current = null; stopBeat(); } });
    } catch { /* */ }
    // the creator's and a quick match's listing at once; anybody else's after the password had its 3 s
    if (info.listed) startBeat(info.mine || info.quick);
    if (h.onChannel) h.onChannel(channel, info);
  };

  async function move(pool, seats, how, extra, room) {
    const live = MB.live();
    if (!live || busy || !NAME_RE.test(pool)) return null;
    busy = true;
    try {
      const ask = { pool, seats };
      if (room && NAME_RE.test(room)) ask.room = room;
      const channel = await live.move(ask);
      adopt(channel, how, Object.assign({ pool }, extra || {}));
      return channel;
    } catch (err) {
      say(refusalText(err));
      return null;
    } finally {
      busy = false;
    }
  }

  async function list() {
    if (!MB.live() || !MB.hasWorld()) { lastList = { state: 'unavailable', rooms: [], at: performance.now() }; return lastList; }
    try {
      const answer = await MB.world({ kind: 'list' });
      const rooms = [];
      for (const r of (answer && Array.isArray(answer.rooms) ? answer.rooms : [])) {
        const spec = r ? parsePool(r.pool) : null;
        if (spec) rooms.push(Object.assign({}, r, { bots: spec.bots, quick: spec.quick }));
      }
      lastList = { state: 'ok', rooms, at: performance.now() };
    } catch (err) {
      const reason = (err && err.reason) || '';
      lastList = reason === 'ACCOUNT_REQUIRED'
        ? { state: 'guest', rooms: publicMatches(), at: performance.now() }
        : { state: 'error', rooms: [], text: reason === 'RATE_LIMITED' || reason === 'WORLD_BUSY' ? 'The room list is busy. It refreshes by itself.' : 'The room list could not be read (' + (reason || 'no answer') + ').', at: performance.now() };
    }
    return lastList;
  }

  // A guest's list: the public match of every map, every mode. Anybody may take a public seat;
  // how many play in each is not known without the list (people -1).
  function publicMatches() {
    const rooms = [];
    for (const map of MAP_ORDER) {
      for (const mode of MODES) {
        const pool = mode === 'tdm' ? map : map + '-' + mode;
        const spec = parsePool(pool);
        if (!spec || !spec.quick) continue;
        rooms.push({ pool, title: QUICK_TITLE, host: '', map, mode, health: 100, seats: spec.seats, locked: false, bots: true, quick: true, people: -1, full: 0, since: 0, mine: false, guest: true });
      }
    }
    return rooms;
  }
  async function refresh() {
    if (listing) return lastList;
    listing = true;
    try {
      const r = await list();
      if (h.onRooms) h.onRooms(r);
      return r;
    } finally {
      listing = false;
    }
  }

  const api = {
    // True when the page runs where rooms exist.
    get available() { return !!MB.live(); },
    get channel() { return current; },
    // What the page knows of the room it is in: { how, pool, mode, password, title, listed, mine }, or null.
    get info() { return current ? info : null; },
    get password() { return current && info ? info.password : ''; },
    get rooms() { return lastList; },

    // Call once, on every load, before anything else: a link joins the moment match() is registered.
    register() {
      const live = MB.live();
      if (!live || registered) return false;
      registered = true;
      try {
        live.lobby((state) => { if (h.onLobby) h.onLobby(state || {}); });
        live.match((channel) => adopt(channel, 'link', null));
      } catch (err) {
        say(String((err && err.message) || err));
      }
      // A link to a public match carries its pool beside the room, so the person drops straight in
      // instead of waiting in a lobby for a room that never needs to be full.
      const params = MB.arrivalParams();
      if (params && typeof params.room === 'string' && typeof params.pool === 'string' && NAME_RE.test(params.pool)) {
        const spec = parsePool(params.pool);
        if (spec && spec.locked) {
          // a locked room needs its password: the page asks for it first (main.js reads askPass after the boot)
          askPass = { pool: params.pool, title: 'Room with a password', map: spec.map, mode: spec.mode, seats: spec.seats, people: 0, locked: true, bots: spec.bots, quick: false };
          return false;
        }
        move(params.pool, spec ? spec.seats : 8, 'link', spec ? { mode: spec.mode, listed: true } : { mode: 'tdm' }, params.room);
        return true;
      }
      return !!(params && typeof params.room === 'string' && params.room);
    },

    // A public match on one map, real people and bots in their places. Resolves to the channel, or null when refused.
    quick(map, mode) {
      const pool = mode === 'ffa' || mode === 'bomb' ? map + '-' + mode : map;
      const spec = parsePool(pool);
      return move(pool, spec ? spec.seats : QUICK_SEATS, 'quick', { mode: spec ? spec.mode : 'tdm', title: QUICK_TITLE, listed: !!(spec && spec.quick) });
    },

    // A room of one's own: { title, map, mode, rounds, seats, password, bots }. bots: false for a room only people play in
    // (left out: bots fill the empty places). Resolves to the channel, or null.
    async createRoom(o) {
      const seats = Math.max(SEATS_MIN, Math.min(SEATS_MAX, (o && o.seats) | 0));
      const password = o && typeof o.password === 'string' ? o.password : '';
      const mode = o && MODES.indexOf(o.mode) >= 0 ? o.mode : 'tdm';
      const bots = !(o && o.bots === false);
      const health = o && HEALTH_LEVELS.indexOf(o.health) >= 0 ? o.health : 100;
      const pool = makePool(String(o && o.map), mode, seats, password.length > 0, roomId(), bots, health, o && o.rounds);
      const spec = NAME_RE.test(pool) ? parsePool(pool) : null;
      if (!spec || spec.quick) { say('That map cannot hold a room.'); return null; }
      const title = String((o && o.title) || '').trim().slice(0, 32);
      return move(pool, seats, 'room', { mode, password, title, listed: true, mine: true });
    },

    // A squad's own match against bots: { map, mode, rounds, seats, health, skill 0..3, match }, not on the list. The rest of
    // the squad follows by its pool and name. Resolves to the channel, or null.
    squadRoom(o) {
      const pool = makePool(String(o.map), o.mode, o.seats, false, roomId(), true, o.health, o.rounds, Math.max(0, Math.min(3, o.skill | 0)));
      if (!NAME_RE.test(pool) || !parsePool(pool)) { say('That map cannot hold a squad.'); return Promise.resolve(null); }
      return move(pool, o.seats, 'squad', { mode: o.mode, title: 'Squad', listed: false, match: o.match || null });
    },
    // Where the squad's leader went: { pool, room, match }.
    follow(g) {
      const spec = parsePool(g.pool);
      if (!spec) return Promise.resolve(null);
      return move(g.pool, spec.seats, 'squad', { mode: spec.mode, title: spec.quick ? QUICK_TITLE : '', listed: spec.squad < 0, match: g.match || null }, g.room);
    },

    // A room from the list ({ pool, title, ... } as world.js lists it), with its password when it has one.
    // A quick match from the list is a quick match on its pool: the host seats the person where there is room.
    get askPass() { return askPass; },
    joinRoom(room, password) {
      askPass = null;
      const spec = room ? parsePool(room.pool) : null;
      if (!spec) { say('That room is gone.'); return Promise.resolve(null); }
      if (spec.quick) return move(room.pool, spec.seats, 'quick', { mode: spec.mode, title: QUICK_TITLE, listed: true });
      return move(room.pool, spec.seats, 'room', { mode: spec.mode, password: spec.locked ? String(password || '') : '', title: String(room.title || ''), listed: true, mine: !!room.mine });
    },

    // What the room plays now ({ mode: 'tdm' | 'ffa' | 'bomb', health }), from the room's own view; the next heartbeat says it.
    setNow(now) {
      const next = now && MODES.indexOf(now.mode) >= 0
        ? { map: MAP_ORDER.indexOf(now.map) >= 0 ? now.map : undefined, mode: now.mode, health: HEALTH_LEVELS.indexOf(now.health) >= 0 ? now.health : 100 } : null;
      const changed = !!next !== !!playing || (next && (next.mode !== playing.mode || next.health !== playing.health || next.map !== playing.map));
      playing = next;
      if (changed && current && beat) heartbeat();
    },

    // While the online screen is open: the list now and every few seconds.
    browse(on) {
      clearInterval(browseTimer);
      browseTimer = 0;
      if (!on) return;
      refresh();
      browseTimer = setInterval(refresh, BROWSE_MS);
    },
    refresh,

    // Who waits in a public room of this pool right now. For showing only.
    async waiting(pool) {
      const live = MB.live();
      if (!live || typeof live.waiting !== 'function') return [];
      try { return (await live.waiting(pool ? { pool } : undefined)) || []; } catch { return []; }
    },

    // The link to hand somebody: the room, and for a public match its pool.
    link(pool) {
      const name = current && current.room && current.room.name;
      if (!name) return '';
      return MB.shareUrl(pool ? { room: name, pool } : { room: name });
    },

    invite(roomName) { return MB.invite(roomName); },

    // A button, never a lifecycle event: gives the seat back and tells the list.
    leave() {
      const live = MB.live();
      const c = current;
      const was = info;
      current = null;
      info = null;
      playing = null;
      stopBeat();
      if (was && was.listed && !locked && parsePool(was.pool)) MB.world({ kind: 'leave', pool: was.pool }).catch(() => {});
      try { if (c) c.close(); } catch { /* */ }
      try { if (live) live.leave(); } catch { /* */ }
    },
  };
  return api;
}

// Six letters and digits for a room's own pool name.
function roomId() {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(6);
  try { crypto.getRandomValues(bytes); } catch { for (let i = 0; i < 6; i++) bytes[i] = (Math.random() * 256) | 0; }
  let s = '';
  for (const b of bytes) s += abc[b % 36];
  return s;
}

// A refusal as a sentence for the person.
export function refusalText(reasonOrError) {
  const r = typeof reasonOrError === 'string' ? reasonOrError : ((reasonOrError && (reasonOrError.reason || reasonOrError.message)) || '');
  switch (r) {
    case 'NO_SEAT': return 'The seat was lost. Try again.';
    case 'OPENED_ELSEWHERE': return 'This room is open in another window of yours.';
    case 'ROOM_UNREACHABLE': return 'The room could not be reached. Try again.';
    case 'ROOM_CLOSED': return 'That room has ended.';
    case 'ROOM_FULL': return 'That room is full.';
    case 'NOT_INVITED': return 'That room is for the people its owner invited.';
    case 'SERVICE_UNAVAILABLE': return 'Online play is not available right now.';
    case 'TOO_MANY_POOLS': return 'All room slots are in use right now. Join a room from the list or play a quick match.';
    case 'BAD_POOL': case 'BAD_ASK': case 'ROOM_SIZE': return 'Online play could not start (' + r + ').';
    case 'ACCOUNT_REQUIRED': return 'Sign in to play online.';
    case 'WRONG_PASSWORD': return 'That password is wrong. Ask the room\'s owner for it and try again.';
    // A seat link (?mb_seat=) is good only for its own seat in its own room, and only until it expires.
    case 'BAD_PASS': return 'This seat link has expired or belongs to another room. Open the game from its page to play online.';
    default: return r ? 'Online play could not start (' + r + ').' : 'Online play could not start.';
  }
}
