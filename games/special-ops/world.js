// world.js: the list of rooms on the online screen. mindblown runs this file on its side (docs/mindblown/sdk.md
// "world"): one shared place for the whole page, which nobody can change from a browser.
//
// A room a person creates is a public pool of its own, named by makePool below (src/net/online.js joins it with
// mb.live.move). A quick match is the public pool '<map>', '<map>-ffa' or '<map>-bomb'. This file only remembers which of those
// pools have people in them, who opened them and how full they are:
//   act({ kind: 'host', pool, title, people, now? })   open the listing, or keep it alive (a page in the room sends
//                                                 it every 15 s). Map, seats, lock and bots are read from the pool
//                                                 name, never from the input, so a listing cannot disagree with the
//                                                 room it points to. Map, mode and health are the name's for the first
//                                                 round; a vote between rounds may change them, and `now` ({ map,
//                                                 mode: 'tdm' | 'ffa' | 'bomb', health }) says what the room plays now.
//                                                 Only the person who opened it renames it; a quick match is
//                                                 nobody's and is always called 'Quick match'.
//   act({ kind: 'list' })                          the rooms heard from in the last 45 s
//   act({ kind: 'leave', pool })                   a page left the room
//   act({ kind: 'notices', on? })                  { notices }: whether the person hears when somebody joins a room
//                                                 they opened; `on` (their own press, after mb.push.enable) sets it.
//                                                 A heartbeat that counts more people than the listing had, from
//                                                 somebody else, then sends the opener one world.notify (at most
//                                                 one a room every NOTICE_GAP_MS).
//   act({ kind: 'squad', do, ... })                squads: up to SQUAD_MAX people who go into matches together. Every answer
//                                                 is { squad: null | { code, members: [{ name, me, lead, on, rank, rp }],
//                                                 go, n }, invites: [{ from, code }] } or { refused }.
//     do 'poll' { rank, rp }     the page is here (every few seconds)      'new'      open a squad of one's own
//     'join' { code }            by a link or an invitation (it leaves the last squad)          'leave'
//     'invite' { name }          ask somebody who has opened this page before ('unknown' otherwise)   'no' { code }
//     'go' { pool, room, seats, meta }   the leader went into a match: the others' pages follow; { pool: '' } he left it
//                                                 A member silent for SQUAD_ALIVE_MS is out; the next one leads.
// A room's password never reaches this file: the page hands it to the room, and the listing only says 'locked'.
// Answers are values; a refusal is { refused: '<what>' }.

// r-<map>-<t|f|b|l>-<seats>-<l|o>[-n][-h<level>][-s<skill>]-<id>: t team deathmatch, f free for all, b the bomb to 4 rounds, l the
// bomb to 7; l has a password, o open; n: no
// bots, only people play (without it, as in every name made before bots could be turned off, bots fill the empty
// places); h25, h50, h125, h150, h200, h300: health as a share of the usual, hs: headshots only (without it, the usual
// 100 %); s0..s3: a squad's own match, every person on the first side against bots of that skill.
export const POOL_RE = /^r-([a-z][a-z0-9_]{0,23})-([tfbl])-([0-9]{1,2})-([lo])-(?:(n)-)?(?:h(25|50|125|150|200|300|s)-)?(?:s([0-3])-)?([a-z0-9]{6})$/;
// The health levels a room may be made with: % of the usual health, 0 headshots only.
export const HEALTH_LEVELS = [25, 50, 100, 125, 150, 200, 300, 0];
// A quick match: '<map>' (team deathmatch), '<map>-ffa' or '<map>-bomb' (five a side). The host seats a person in its fullest open room.
export const QUICK_RE = /^([a-z][a-z0-9_]{0,23})(-ffa|-bomb)?$/;
export const QUICK_SEATS = 8;
export const BOMB_SEATS = 10;
export const QUICK_TITLE = 'Quick match';
export const NAME_MAX = 40;       // the host's longest pool name
export const MODES = ['tdm', 'ffa', 'bomb'];
export const SEATS_MIN = 2;
export const SEATS_MAX = 12;
export const ALIVE_MS = 45000;
const FORGET_MS = 10 * 60000;     // a silent listing keeps its name this long, in case its people come back
const TITLE_MAX = 32;
const NOTICE_GAP_MS = 2 * 60000;

// bots: false for a room only people play in; left out (or anything else) bots fill the empty places.
// health: one of HEALTH_LEVELS; left out (or 100, or anything unknown) the usual health, written as nothing.
// rounds: 7 for a long bomb match, anything else the short one.
// squad: 0..3, a squad's own match against bots of that skill; left out, an ordinary room.
export function makePool(map, mode, seats, locked, id, bots, health, rounds, squad) {
  const h = HEALTH_LEVELS.indexOf(health) >= 0 && health !== 100 ? 'h' + (health === 0 ? 's' : health) + '-' : '';
  return 'r-' + map + '-' + (mode === 'ffa' ? 'f' : mode === 'bomb' ? (rounds === 7 ? 'l' : 'b') : 't') + '-' + seats + '-' + (locked ? 'l' : 'o') + '-'
    + (bots === false ? 'n-' : '') + h + (Number.isInteger(squad) && squad >= 0 && squad <= 3 ? 's' + squad + '-' : '') + id;
}

// -> { map, mode, seats, locked, id, bots, health, quick }, or null for a name that is neither a room nor a quick match.
export function parsePool(pool) {
  if (typeof pool !== 'string' || pool.length > NAME_MAX) return null;
  const q = QUICK_RE.exec(pool);
  if (q) {
    const bomb = q[2] === '-bomb';
    return { map: q[1], mode: bomb ? 'bomb' : q[2] ? 'ffa' : 'tdm', rounds: bomb ? 4 : 0, seats: bomb ? BOMB_SEATS : QUICK_SEATS, locked: false, id: '', bots: true, health: 100, quick: true, squad: -1 };
  }
  const m = POOL_RE.exec(pool);
  if (!m) return null;
  const seats = Number(m[3]);
  if (!(seats >= SEATS_MIN && seats <= SEATS_MAX) || String(seats) !== m[3]) return null;
  const health = !m[6] ? 100 : m[6] === 's' ? 0 : Number(m[6]);
  return { map: m[1], mode: m[2] === 'f' ? 'ffa' : m[2] === 't' ? 'tdm' : 'bomb', rounds: m[2] === 'l' ? 7 : m[2] === 'b' ? 4 : 0, seats, locked: m[4] === 'l', id: m[8], bots: m[5] !== 'n', health, quick: false, squad: m[7] === undefined ? -1 : Number(m[7]) };
}

export function act(world, input) {
  const kind = input && typeof input === 'object' ? input.kind : '';
  if (kind === 'list') return listRooms(world);
  if (kind === 'host') return hostRoom(world, input);
  if (kind === 'leave') return leaveRoom(world, input);
  if (kind === 'notices') return notices(world, input);
  if (kind === 'squad') return squadAct(world, input);
  return { refused: 'kind' };
}

function notices(world, input) {
  const id = world.who && world.who.id;
  if (!id) return { refused: 'account' };
  const key = 'ping:' + keyPart(id);
  if (input.on === true) world.put(key, 1);
  else if (input.on === false) world.remove(key);
  return { notices: !!world.get(key) };
}

function hostRoom(world, input) {
  const spec = parsePool(input.pool);
  if (!spec || spec.squad >= 0) return { refused: 'pool' };
  const key = 'room:' + input.pool;
  const who = world.who || { id: '', name: '' };
  const people = whole(input.people, 1, 0, spec.seats);
  let rec = world.get(key);
  if (!rec && spec.quick) {
    // A quick match is nobody's: no owner, a fixed title, and it takes nobody's own room off the list.
    rec = { pool: input.pool, title: QUICK_TITLE, host: '', owner: '', people, since: world.now, at: world.now };
    nowPlaying(rec, input.now);
  } else if (!rec) {
    // One listing per person: opening a new room takes their last one off the list.
    const ownKey = 'own:' + keyPart(who.id);
    const old = world.get(ownKey);
    if (typeof old === 'string' && old !== input.pool) {
      const was = world.get('room:' + old);
      if (was && was.owner === who.id) world.remove('room:' + old);
    }
    world.put(ownKey, input.pool);
    rec = { pool: input.pool, title: titleOf(world, input.title, who.name), host: String(who.name || ''), owner: who.id, people, since: world.now, at: world.now };
    nowPlaying(rec, input.now);
  } else {
    if (!spec.quick && rec.owner && rec.owner === who.id && typeof input.title === 'string') rec.title = titleOf(world, input.title, who.name);
    const more = people > (rec.people | 0);
    rec.people = people;
    rec.at = world.now;
    nowPlaying(rec, input.now);
    // somebody new in a room whose opener asked to hear of it
    if (more && rec.owner && who.id && who.id !== rec.owner && !(world.now - (rec.told || 0) < NOTICE_GAP_MS)
      && typeof world.notify === 'function' && world.get('ping:' + keyPart(rec.owner))) {
      rec.told = world.now;
      world.notify(rec.owner, (who.name || 'Somebody') + ' joined your room "' + rec.title + '"');
    }
  }
  world.put(key, rec);
  return { room: shown(rec, world) };
}

// ---- squads ----------------------------------------------------------------------------------------------------------
// 'sq:<code>' { code, m: [{ id, nm, rk, rp, at }], go, n }: the first member leads. 'me:<id>' { c, inv: [{ c, from, at }] }.
// 'nm:<name>' -> id, for invitations by name. No id is ever told to a page.
export const SQUAD_MAX = 5;
export const SQUAD_ALIVE_MS = 90000;
const INVITE_MS = 10 * 60000;
const CODE_RE = /^[a-z0-9]{6}$/;
const META_MAX = 4000;

function squadAct(world, input) {
  const who = world.who;
  if (!who || !who.id) return { refused: 'account' };
  const meKey = 'me:' + keyPart(who.id);
  const was = world.get(meKey);
  const me = was || { c: '', inv: [] };
  const name = String(who.name || 'Player').slice(0, 40);
  const nameKey = 'nm:' + keyPart(name.toLowerCase());
  if (world.get(nameKey) !== who.id) world.put(nameKey, who.id);
  let dirty = !was;
  const inv = (me.inv || []).filter((i) => i && CODE_RE.test(i.c) && world.now - i.at < INVITE_MS);
  if (inv.length !== (me.inv || []).length) dirty = true;
  me.inv = inv;
  let sq = me.c ? readSquad(world, me.c) : null;
  if (sq && !sq.m.some((x) => x.id === who.id)) sq = null;
  if (me.c && !sq) { me.c = ''; dirty = true; }
  const doing = input.do;
  let refused = '';
  const row = () => ({ id: who.id, nm: name, rk: 0, rp: 0, at: world.now });
  const quit = () => {
    if (!sq) return;
    const led = sq.m[0].id === who.id;
    sq.m = sq.m.filter((x) => x.id !== who.id);
    if (led) sq.go = null;
    if (sq.m.length) world.put('sq:' + sq.code, sq); else world.remove('sq:' + sq.code);
    sq = null;
    me.c = '';
    dirty = true;
  };
  const open = () => {
    let code = '';
    for (let t = 0; t < 5; t++) {
      code = '';
      for (let i = 0; i < 6; i++) code += 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(world.rng() * 31) % 31];
      if (!world.get('sq:' + code)) break;
    }
    sq = { code, m: [row()], go: null, n: 0 };
    world.put('sq:' + code, sq);
    me.c = code;
    dirty = true;
  };
  if (doing === 'poll') {
    if (sq) {
      const mine = sq.m.find((x) => x.id === who.id);
      const rk = whole(input.rank, 0, 0, 99);
      const rp = whole(input.rp, 0, 0, 9999);
      if (world.now - mine.at > 10000 || mine.rk !== rk || mine.rp !== rp) {
        mine.at = world.now;
        mine.rk = rk;
        mine.rp = rp;
        world.put('sq:' + sq.code, sq);
      }
    }
  } else if (doing === 'new') {
    if (!sq) open();
  } else if (doing === 'join') {
    const code = typeof input.code === 'string' ? input.code : '';
    const to = CODE_RE.test(code) ? readSquad(world, code) : null;
    me.inv = me.inv.filter((i) => i.c !== code);
    dirty = true;
    if (!to) refused = 'gone';
    else if (!to.m.some((x) => x.id === who.id)) {
      if (to.m.length >= SQUAD_MAX) refused = 'full';
      else {
        quit();
        to.m.push(row());
        world.put('sq:' + code, to);
        sq = to;
        me.c = code;
      }
    }
  } else if (doing === 'leave') {
    quit();
  } else if (doing === 'no') {
    me.inv = me.inv.filter((i) => i.c !== input.code);
    dirty = true;
  } else if (doing === 'invite') {
    const want = typeof input.name === 'string' ? input.name.trim().replace(/^@/, '').toLowerCase().slice(0, 40) : '';
    const id = want ? world.get('nm:' + keyPart(want)) : null;
    if (typeof id !== 'string') refused = 'unknown';
    else if (id === who.id) refused = 'self';
    else {
      if (!sq) open();
      if (sq.m.some((x) => x.id === id)) refused = 'already';
      else if (sq.m.length >= SQUAD_MAX) refused = 'full';
      else {
        const key = 'me:' + keyPart(id);
        const them = world.get(key) || { c: '', inv: [] };
        const old = (them.inv || []).find((i) => i.c === sq.code);
        them.inv = (them.inv || []).filter((i) => i.c !== sq.code).slice(-4).concat([{ c: sq.code, from: name, at: world.now }]);
        world.put(key, them);
        if (!(old && world.now - old.at < 60000) && typeof world.notify === 'function') {
          try { world.notify(id, name + ' invites you to a squad'); } catch { /* the invitation waits in the page */ }
        }
      }
    }
  } else if (doing === 'go') {
    if (!sq) refused = 'none';
    else if (sq.m[0].id !== who.id) refused = 'lead';
    else {
      const spec = input.pool ? parsePool(input.pool) : null;
      const meta = typeof input.meta === 'string' && input.meta.length <= META_MAX ? (typeof world.clean === 'function' ? String(world.clean(input.meta)) : input.meta) : '';
      const room = typeof input.room === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(input.room) ? input.room : '';
      if (input.pool && !spec) refused = 'pool';
      else {
        if (spec) sq.n = (sq.n | 0) + 1;
        sq.go = spec ? { n: sq.n, pool: input.pool, room, at: world.now, meta } : null;
        world.put('sq:' + sq.code, sq);
      }
    }
  } else return { refused: 'do' };
  if (dirty) world.put(meKey, me);
  const out = {
    squad: sq ? {
      code: sq.code, go: sq.go ? { n: sq.go.n, pool: sq.go.pool, room: sq.go.room, age: world.now - sq.go.at, meta: sq.go.meta } : null,
      members: sq.m.map((x, i) => ({ name: x.nm, me: x.id === who.id, lead: i === 0, on: world.now - x.at < 45000, rank: x.rk | 0, rp: x.rp | 0 })),
    } : null,
    invites: me.inv.map((i) => ({ from: i.from, code: i.c })),
  };
  if (refused) out.refused = refused;
  return out;
}

// A squad without the people who went quiet; null when nobody is left.
function readSquad(world, code) {
  const sq = world.get('sq:' + code);
  if (!sq || !Array.isArray(sq.m)) return null;
  const lead = sq.m[0] && sq.m[0].id;
  sq.m = sq.m.filter((x) => world.now - x.at < SQUAD_ALIVE_MS);
  if (!sq.m.length) { world.remove('sq:' + code); return null; }
  if (sq.m[0].id !== lead) sq.go = null;
  return sq;
}

function leaveRoom(world, input) {
  const spec = parsePool(input.pool);
  if (!spec) return { refused: 'pool' };
  const key = 'room:' + input.pool;
  const rec = world.get(key);
  if (!rec) return { ok: true };
  // The last one out of a quick match, or the creator out of an otherwise empty room, takes it off the list.
  if (rec.people <= 1 && (spec.quick || (rec.owner && rec.owner === (world.who && world.who.id)))) {
    world.remove(key);
  } else {
    rec.people = Math.max(0, (rec.people | 0) - 1);
    world.put(key, rec);
  }
  return { ok: true };
}

function listRooms(world) {
  const rooms = [];
  let removed = 0;
  for (const { key, value } of world.list('room:', '', 100) || []) {
    const rec = value;
    if (!rec || !parsePool(rec.pool)) { if (removed < 32) { world.remove(key); removed++; } continue; }
    const age = world.now - (rec.at || 0);
    if (age > FORGET_MS) { if (removed < 32) { world.remove(key); removed++; } continue; }
    if (age > ALIVE_MS) continue;
    rooms.push(shown(rec, world));
  }
  // Rooms with a free place first, then the fullest of those, then the newest.
  rooms.sort((a, b) => (a.full - b.full) || (b.people - a.people) || (b.since - a.since));
  return { rooms };
}

// What every page may see of a listing: never the owner's id, never anything about a password but 'locked'.
// A quick match is never full: when its room is, the host opens another one of the same pool.
function shown(rec, world) {
  const spec = parsePool(rec.pool);
  const people = whole(rec.people, 0, 0, spec.seats);
  return {
    pool: rec.pool, title: spec.quick ? QUICK_TITLE : String(rec.title || ''), host: String(rec.host || ''), map: rec.mp || spec.map,
    mode: MODES.indexOf(rec.md) >= 0 ? rec.md : spec.mode,
    health: HEALTH_LEVELS.indexOf(rec.hl) >= 0 ? rec.hl : spec.health,
    seats: spec.seats, locked: spec.locked, bots: spec.bots, quick: spec.quick, people,
    full: !spec.quick && people >= spec.seats ? 1 : 0, since: rec.since || 0,
    mine: !!(!spec.quick && rec.owner && world.who && rec.owner === world.who.id),
  };
}

// What the room plays at the moment, as a heartbeat says it (a vote between rounds may have changed the name's).
function nowPlaying(rec, now) {
  if (!now || typeof now !== 'object') return;
  if (MODES.indexOf(now.mode) >= 0) rec.md = now.mode;
  if (typeof now.map === 'string' && /^[a-z][a-z0-9_]{0,23}$/.test(now.map)) rec.mp = now.map;
  if (HEALTH_LEVELS.indexOf(now.health) >= 0) rec.hl = now.health;
}

function titleOf(world, text, name) {
  let t = typeof text === 'string' ? text.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/\s+/g, ' ').trim() : '';
  t = Array.from(t).slice(0, TITLE_MAX).join('');
  if (!t) t = (name ? String(name) : 'Someone') + '\'s room';
  return typeof world.clean === 'function' ? String(world.clean(t)) : t;
}

function whole(v, def, lo, hi) {
  const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : def;
  return n < lo ? lo : n > hi ? hi : n;
}

// A record key is 1-128 letters, digits, '_', ':', '.' or '-'.
function keyPart(id) {
  return String(id || 'nobody').replace(/[^A-Za-z0-9_:.-]/g, '_').slice(0, 100);
}
