// Playing with friends in an ONVO room. The device of the host is the referee: it shuffles, deals and checks every move.
// Each player gets only the own tiles, in messages of their own. What everybody may see is also kept in the checkpoint of
// the room, so whoever comes late, or comes back, sees the table at once.
import * as R from './rules.js';
import { makeReferee } from './referee.js';
import { CHARS } from './chars.js';

const letters = typeof Intl.Segmenter === 'function' ? (s) => Array.from(new Intl.Segmenter().segment(s), (x) => x.segment) : (s) => [...s];
export const cleanName = (name) => (typeof name === 'string' ? letters(name.slice(0, 200).replace(/(?![\u200c\u200d])[\p{C}\p{Zl}\p{Zp}\s]+/gu, ' ').trim()).slice(0, 18).filter((x) => x.length < 16).join('').trim() : '');
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => (x % 36).toString(36)).join('');
const whole = (x, max = 1e6) => Number.isSafeInteger(x) && x >= 0 && x <= max;
const LIMIT = 25000, BREAK = 9000;

export function cleanCfg(c) {
  return { mode: R.MODES.includes(c?.mode) ? c.mode : 'draw', teams: !!c?.teams, target: [50, 100, 150].includes(c?.target) ? c.target : 50 };
}
// The four chairs in the lobby, by owner. In a game of two against two 0 and 2 are the blue team, 1 and 3 the red one
const chairs = (x) => [0, 1, 2, 3].map((i) => (typeof x?.[i] === 'string' ? x[i] : null));
const points = (x) => Object.fromEntries(Object.entries(x && typeof x === 'object' ? x : {}).filter(([, n]) => whole(n)).slice(-8)); // of those who left
// A view that comes from another device: only if everything in it is what it should be
export function cleanView(v) {
  const tile = (t) => whole(t, 66) && t % 10 <= 6 && t % 10 >= Math.floor(t / 10), nums = (a, n, max = 1e6) => Array.isArray(a) && a.length === n && a.every((x) => whole(x, max));
  if (!v || typeof v !== 'object' || ![2, 3, 4].includes(v.players) || !R.MODES.includes(v.cfg?.mode) || !whole(v.cfg.target) || !['play', 'round', 'match'].includes(v.phase)) return null;
  const n = v.players;
  if (!whole(v.n) || !whole(v.no) || !whole(v.turn, n - 1) || !nums(v.score, v.cfg.teams ? 2 : n) || !nums(v.counts, n, 28) || !whole(v.bones, 28) || !Number.isInteger(v.me) || v.me < -1 || v.me >= n) return null;
  if (!Array.isArray(v.hand) || !v.hand.every(tile) || !Array.isArray(v.line) || v.line.length > 28 || !v.line.every((x) => Array.isArray(x) && tile(x[0]) && ['c', 'l', 'r'].includes(x[1]) && whole(x[2], n - 1))) return null;
  if (!Array.isArray(v.seats) || v.seats.length !== n || !v.seats.every((s) => s && CHARS.includes(s.char))) return null;
  if (v.phase !== 'play' && !(v.last && Array.isArray(v.last.hands) && v.last.hands.length === n && v.last.hands.every((h) => Array.isArray(h) && h.every(tile)) && nums(v.last.sums, n) && Number.isInteger(v.last.w) && Number.isInteger(v.last.s))) return null;
  return { ...v, seats: v.seats.map((s) => ({ name: cleanName(s.name), char: s.char, away: !!s.away })), wait: !!v.wait, miss: [], left: whole(v.left, 60000) ? v.left : 0, limit: whole(v.limit, 60000) ? v.limit : 0 };
}

// changed(): look at `state` again.  step(view, events): the table moved, events null: show it as it is.  fun(seat, what): a reaction
export function makeRoom(onvo, { store, me, settings, changed, step, fun, notice }) {
  const see = () => onvo.snapshot, owner = (seat) => see().owners?.[seat] ?? seat;
  const here = () => (see().players ?? []).map((seat) => ({ seat, o: owner(seat) }));
  let session = null, rec = null, ref = null, wasHost = false, clock = 0, shownN = -1, shownId = '', behind = 0, greeted = '', saving = false, dirty = false, keepAt = 0, bell = {};
  const hosting = () => see().self === see().host;
  const live = () => session && see().connection === 'connected' && see().session === session;
  const nameOf = (seat) => cleanName((onvo.players ?? []).find((p) => p.id === seat)?.name ?? (seat === see().self ? onvo.player?.name : '')) || '';
  const lines = new Map(); // one line of messages to every seat, in order
  function tell(seat, msg) {
    const mine = session, before = lines.get(seat) ?? Promise.resolve();
    lines.set(seat, before.then(async () => { for (let k = 0; k < 4 && session === mine && see().players.includes(seat); k++) { try { await onvo.emit(msg, seat); return; } catch { await new Promise((r) => setTimeout(r, 200 * 2 ** k)); } } }));
  }
  async function save() { // the newest record of the table, one write at a time
    dirty = true;
    if (saving) return;
    saving = true;
    for (let k = 0; dirty && live() && hosting(); ) { dirty = false; try { await onvo.save(record()); k = 0; await new Promise((r) => setTimeout(r, 60)); } catch { dirty = true; await new Promise((r) => setTimeout(r, Math.min(4000, 200 * 2 ** k++))); } }
    saving = false;
  }
  const record = () => ({ v: 1, stage: rec.stage, id: rec.id, cfg: rec.cfg, people: rec.people, places: rec.places, old: rec.old, seats: ref ? ref.seats.map((s) => s.key ?? null) : [], ...(ref?.match ? { view: ref.view(-1), ev: rec.ev ?? null } : {}) });

  // ---------------------------------------------------------------- the host
  function adoptPeople() { // everybody who is here, with the character they chose
    const before = JSON.stringify([rec.people, rec.places]), people = {}, used = new Set(), all = here().map(({ seat, o }) => { const old = rec.people[o], want = seat === see().self ? me().char : old?.w ?? CHARS[0]; return { o, n: nameOf(seat), w: want, c: old?.w === want && CHARS.includes(old.c) ? old.c : want, old: old?.w === want }; });
    // everybody looks different: who chose first keeps the character, the next one gets a free one
    for (const x of [...all].sort((a, b) => b.old - a.old)) { if (used.has(x.c)) x.c = CHARS.find((c) => !used.has(c)) ?? x.c; used.add(x.c); }
    for (const { o, n, w, c } of all) people[o] = { n, w, c };
    rec.people = people;
    // everybody has a chair in the lobby; who is new gets the first free one, so the teams fill up evenly
    rec.places = rec.places.map((o) => (o && Object.hasOwn(people, o) ? o : null));
    for (const { o } of all) if (!rec.places.includes(o) && rec.places.includes(null)) rec.places[rec.places.indexOf(null)] = o;
    return JSON.stringify([rec.people, rec.places]) !== before;
  }
  function pair(a, b) { // a wants to play with b: b comes to the chair across from a, and whoever sat there takes the chair of b
    const i = rec?.places.indexOf(a) ?? -1, j = rec?.places.indexOf(b) ?? -1, to = (i + 2) % 4;
    if (rec?.stage !== 'lobby' || i < 0 || j < 0 || i === j || j === to) return;
    [rec.places[to], rec.places[j]] = [b, rec.places[to]]; save(); changed();
  }
  const seatOf = (o) => (ref ? ref.seats.findIndex((s) => s.key === o) : -1);
  function stepped(events) {
    rec.ev = events;
    for (const { seat, o } of here()) { const i = seatOf(o); if (seat !== see().self && i >= 0) tell(seat, { t: 'step', id: rec.id, ev: events, view: ref.view(i) }); }
    save(); keep();
    const i = seatOf(owner(see().self));
    lookAround();
    step(ref.view(i), events);
    changed();
  }
  function sync(seat) { const i = seatOf(owner(seat)); if (ref && i >= 0) tell(seat, { t: 'step', id: rec.id, ev: null, view: ref.view(i) }); }
  function keep() { // for the case that the host loads the page again
    if (keepAt) return;
    keepAt = setTimeout(() => { keepAt = 0; if (ref && hosting() && session) store.set('room', { v: 1, room: see().roomId, id: rec.id, cfg: rec.cfg, match: ref.match, seats: ref.seats, stage: rec.stage, old: rec.old }); }, 1500);
  }
  const unseated = () => here().filter(({ o }) => seatOf(o) < 0).map(({ seat, o }) => ({ key: o, away: false, name: rec.people[o]?.n || nameOf(seat), char: rec.people[o]?.c ?? CHARS[0] }));
  function lookAround() { // who left, who is back? An empty chair keeps its tiles
    if (!ref) return;
    let news = false;
    ref.seats.forEach((s) => {
      const away = !(see().seats ?? []).some((x) => owner(x) === s.key), p = rec.people[s.key];
      if (away !== !!s.away) { s.away = away; news = true; notice(away ? 'went' : 'came', s.name); }
      if (p && !away && (p.n && p.n !== s.name || p.c !== s.char)) { s.name = p.n || s.name; s.char = p.c; news = true; }
    });
    // the match stands still because too few are left, but somebody is watching: they take the empty chair
    if (ref.waiting) for (const x of unseated()) { const i = ref.seats.findIndex((y) => y.away), s = ref.seats[i]; if (!s) break; if (!ref.match.cfg.teams) rec.old[s.key] = ref.match.score[i]; Object.assign(s, x); news = true; notice('came', x.name); }
    if (news) { ref.again(); rec.ev = null; save(); for (const { seat } of here()) if (seat !== see().self) sync(seat); step(ref.view(seatOf(owner(see().self))), null); changed(); }
  }
  function sameChairs() { if (ref?.match?.cfg.teams) { rec.places = chairs(ref.seats.map((s) => s.key)); adoptPeople(); } } // after a match the teams stay together
  function regroup() { // before a new round: empty chairs go, and whoever has been watching sits down
    const { seats, match } = ref, fresh = unseated();
    if (match.cfg.teams) { for (const s of seats) if (s.away && fresh.length) Object.assign(s, fresh.shift()); return true; }
    const keep = seats.flatMap((s, i) => (s.away ? [] : [i])), add = fresh.slice(0, 4 - keep.length);
    if (keep.length + add.length < 2) return false;
    if (keep.length === seats.length && !add.length) return true;
    seats.forEach((s, i) => { if (s.away) rec.old = Object.fromEntries([...Object.entries(rec.old), [s.key, match.score[i]]].slice(-8)); }); // whoever comes back finds the old points
    if (!R.regroup(match, keep, add.map((x) => rec.old[x.key] ?? 0))) return false;
    seats.splice(0, seats.length, ...keep.map((i) => seats[i]), ...add);
    return true;
  }
  async function open() { // the first look at the room as its host
    const data = see().data, mine = session;
    rec = data?.v === 1 && data.people ? { stage: data.stage === 'game' ? 'game' : 'lobby', id: String(data.id ?? newId()), cfg: cleanCfg(data.cfg), people: data.people, places: chairs(data.places), old: points(data.old), ev: null } : { stage: 'lobby', id: newId(), cfg: cleanCfg(settings()), people: {}, places: chairs(), old: {}, ev: null };
    ref?.stop(); ref = null;
    adoptPeople();
    if (rec.stage === 'game') {
      const kept = await store.get('room').catch(() => null);
      if (session !== mine || !hosting()) return;
      if (kept?.v === 1 && kept.room === see().roomId && kept.id === rec.id && kept.match?.hands) { rec.old = points(kept.old); begin(kept.seats, kept.match); }
      else { // somebody else was the host until now: nobody here knows the hidden tiles, so this round is dealt again
        const old = cleanView(data.view);
        if (!old || old.phase === 'match' || !old.seats.every((_, i) => typeof data.seats?.[i] === 'string')) { rec.stage = 'lobby'; } else {
          const m = R.newMatch(rec.cfg, old.players); m.score = [...old.score]; m.no = old.no; m.lead = old.turn;
          begin(old.seats.map((s, i) => ({ ...s, key: data.seats[i] })), m, true);
        }
      }
    }
    save(); changed();
  }
  function begin(seats, match, again) {
    ref?.stop();
    ref = makeReferee({ cfg: rec.cfg, seats, match, step: stepped, limit: LIMIT, breaks: BREAK, before: regroup });
    rec.stage = 'game';
    if (match && !again) { ref.begin(); step(ref.view(seatOf(owner(see().self))), null); for (const { seat } of here()) if (seat !== see().self) sync(seat); lookAround(); } else if (again) { ref.begin(); ref.redeal(); } else ref.begin();
  }

  // ---------------------------------------------------------------- everybody
  function show(id, view, events) { // only what is newer than what is on the screen; whole pictures always
    if (!view) return;
    const next = shownId === id && events && view.n === shownN + 1;
    if (shownId === id && events && view.n <= shownN) return;
    shownId = id; shownN = view.n; behind = 0;
    step(view, next || (events?.[0]?.t === 'deal') ? events : null);
  }
  function read() { // the public record, for those who are not the host
    const d = see().data;
    if (d?.v !== 1) return;
    rec = { stage: d.stage === 'game' ? 'game' : 'lobby', id: String(d.id), cfg: cleanCfg(d.cfg), people: d.people && typeof d.people === 'object' ? d.people : {}, places: chairs(d.places), seats: Array.isArray(d.seats) ? d.seats : [], view: d.view };
    if (rec.stage === 'game' && !rec.seats.includes(owner(see().self))) show(rec.id, cleanView({ ...d.view, me: -1, hand: [] }), Array.isArray(d.ev) ? d.ev : null); // only watching
  }
  function update() {
    const s = see();
    if (s.connection === 'solo' || s.connection === 'joining') {
      if (session) { session = null; ref?.stop(); ref = null; rec = null; wasHost = false; shownN = -1; shownId = ''; greeted = ''; clearInterval(clock); clock = 0; }
      return changed();
    }
    if (session !== s.session) { session = s.session; ref?.stop(); ref = null; rec = null; wasHost = false; shownN = -1; shownId = ''; greeted = ''; lines.clear(); clearInterval(clock); clock = setInterval(tick, 1000); }
    if (s.connection === 'connected') {
      if (hosting()) {
        if (!wasHost) { wasHost = true; open(); } else if (rec) { ref?.pause(false); if (adoptPeople()) { save(); } lookAround(); }
      } else { if (wasHost) { wasHost = false; ref?.stop(); ref = null; } read(); hello(); }
    } else ref?.pause(true);
    changed();
  }
  function hello(force) {
    const mark = [session, see().host, me().char].join();
    if (!force && greeted === mark) return;
    greeted = mark;
    tell(see().host, { t: 'hi', c: me().char });
  }
  function tick() { // now and then: did a message get lost?
    if (!live()) return;
    if (hosting()) { if (rec && adoptPeople()) { save(); changed(); } lookAround(); return; }
    if (rec?.stage === 'game' && rec.seats.includes(owner(see().self)) && see().players.includes(see().host)) { const n = rec.view?.n ?? 0; if (rec.id !== shownId || n > shownN) { if (++behind >= 2) { behind = 0; hello(true); } } else behind = 0; }
  }
  onvo.onConnectionChanged(update);
  onvo.onPlayersChanged(update);

  return {
    change: update,
    event(from, m) { // messages of others are looked at before anything happens with them
      if (!live() || from === see().self || !m || typeof m !== 'object') return;
      const o = owner(from);
      if (m.t === 'fun') {
        const seats = hosting() ? ref?.seats.map((s) => s.key ?? null) : rec?.seats, s = m.s, own = m.k === 'say' && typeof m.x === 'string'; // own: words of a character itself, the host picks them
        if (!seats || !whole(s, seats.length - 1) || !(seats[s] === o || (own && from === see().host))) return;
        const now = Date.now(), who = own ? 'host' : from; if (now - (bell[who] ?? 0) < 250) return; bell[who] = now;
        return fun(s, { k: String(m.k), x: typeof m.x === 'number' || typeof m.x === 'string' ? m.x : 0, to: whole(m.to, seats.length - 1) ? m.to : 0 });
      }
      if (!hosting()) { if (from === see().host && m.t === 'step') { const v = cleanView(m.view); if (v) { if (rec) rec.stage = 'game'; show(String(m.id), v, Array.isArray(m.ev) ? m.ev : null); changed(); } } return; }
      if (!rec) return;
      if (m.t === 'hi') { if (CHARS.includes(m.c) && rec.people[o]?.w !== m.c) rec.people[o] = { n: nameOf(from), w: m.c, c: '' }; adoptPeople(); save(); lookAround(); sync(from); changed(); }
      if (m.t === 'pair' && typeof m.o === 'string') pair(o, m.o);
      if (m.t === 'act' && ref) { const i = seatOf(o), a = m.a; if (i < 0 || m.id !== rec.id || !a || !ref.act(i, { t: a.t, tile: a.tile, arm: a.arm, i: a.i }, whole(m.n) ? m.n : -1)) sync(from); }
    },
    act(a, n) { if (hosting()) { const i = seatOf(owner(see().self)); if (!ref?.act(i, a, n)) step(ref.view(i), null); } else tell(see().host, { t: 'act', id: shownId, n, a }); },
    fun(s, what) { if (live()) onvo.emit({ t: 'fun', s, ...what }).catch(() => {}); },
    pair(o) { if (hosting()) pair(owner(see().self), o); else tell(see().host, { t: 'pair', o }); }, // everybody can choose a friend
    // ---- the host decides
    set(cfg) { if (hosting() && rec?.stage === 'lobby') { rec.cfg = cleanCfg({ ...rec.cfg, ...cfg }); save(); changed(); } },
    start() {
      if (!hosting() || !rec || !this.state.ready) return;
      sameChairs(); ref?.stop(); ref = null;
      let seats = R.shuffle(unseated()).slice(0, 4);
      if (rec.cfg.teams && seats.length === 4) seats = rec.places.map((o) => seats.find((x) => x.key === o)); // the teams as they stand in the lobby
      else seats.push(...seats.splice(0, seats.findIndex((x) => x.key === owner(see().self)))); // the order around the table is drawn
      rec.cfg = { ...rec.cfg, teams: rec.cfg.teams && seats.length === 4 }; rec.id = newId(); rec.ev = null; rec.old = {};
      begin(seats);
    },
    lobby() { if (hosting() && rec) { sameChairs(); ref?.stop(); ref = null; rec.stage = 'lobby'; rec.ev = null; rec.id = newId(); save(); changed(); } },
    get inRoom() { return see().connection !== 'solo'; },
    get state() {
      const s = see(), people = here().map(({ seat, o }) => ({ seat, o, place: rec?.places?.indexOf(o) ?? -1, name: nameOf(seat) || rec?.people?.[o]?.n || '', char: rec?.people?.[o]?.c, me: seat === s.self, host: seat === s.host })), cfg = rec?.cfg ?? cleanCfg(settings()), count = Math.min(4, people.length);
      return { connection: s.connection, hosting: hosting(), hostAway: !!s.hostReturnAt, stage: rec?.stage ?? 'wait', people, cfg, count, ready: count >= (cfg.teams ? 4 : 2), mine: ref ? seatOf(owner(s.self)) : (rec?.seats ?? []).indexOf(owner(s.self)), hostName: nameOf(s.host), seats: ref ? ref.seats.map((x) => x.key ?? null) : rec?.seats ?? [] };
    },
    get referee() { return ref; },
  };
}
