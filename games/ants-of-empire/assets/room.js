// A room on ONVO, where friends play together. ONVO itself makes the room, the invitation
// and the chat. This file keeps the table in it: the map, who plays which colony, and
// whether a battle is running. The host writes the table with game.save() and everybody
// reads it. The battle itself is in online.js.
//
// There is no page in here either. index-….js draws the room and gives the functions that
// are called when something happens (`view`).
import { Shared, newBattle, SPEEDS } from './online.js';
import { playing, PAIRS } from './field.js';
import { pack, unpack } from './save.js';

const LEVELS = ['Easy', 'Normal', 'Hard', 'Brutal'];
// Who comes to which colony. Two against two: the second one is the ally of the host.
const ORDER = { 2: [0, 1], 22: [0, 3, 1, 2], 4: [0, 1, 2, 3] };
const PART = 3000; // longer messages are sent in parts
const GAP = 60; // the time in ms between two messages
const REFUSED = ['rate_limited', 'rate_limit', 'backpressure']; // what ONVO says when they come too fast
const COPIES = 'copies'; // the ONVO collection for copies of a battle

// A name as people typed it: one line, no signs that turn the writing direction, 24 letters.
export const nameFrom = (x) =>
  typeof x === 'string' ? [...x.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, 24).join('') : '';

// The table comes from another device, so nothing in it is taken for granted.
export function tableOf(d) {
  const players = ORDER[d?.players] ? d.players : 2,
    seat = (w) => (Array.isArray(w) && typeof w[0] === 'string' ? [w[0], String(w[1])] : null),
    list = (from, read) => ORDER[players].map((_, i) => read(Array.isArray(from) ? from[i] : null));
  return {
    v: 1,
    phase: d?.phase === 'battle' && typeof d.b === 'string' ? 'battle' : 'lobby',
    b: typeof d?.b === 'string' ? d.b : '',
    map: [1, 2, 3].includes(d?.map) ? d.map : 1,
    players,
    difficulty: LEVELS.includes(d?.difficulty) ? d.difficulty : 'Normal',
    who: list(d?.who, seat), // [seat, owner] of the person in every colony. null is a bot
    was: list(d?.was, (o) => (typeof o === 'string' ? o : null)), // the owner who had the colony before the bot
    // seat → the name this person has chosen in the game. ONVO itself gives only a label
    // such as "Player F296" for somebody with an account.
    names: Object.fromEntries(
      Object.entries(d?.names && typeof d.names === 'object' ? d.names : {}).slice(0, 12).flatMap(([seat, x]) => (nameFrom(x) ? [[seat, nameFrom(x)]] : [])),
    ),
  };
}

// A clock that keeps its pace while the page is hidden. Browsers slow down ordinary timers
// there, and the friends would wait for the host.
export function ticker(beat, ms) {
  let id = setInterval(beat, ms),
    worker;
  try {
    const address = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${ms})`], { type: 'text/javascript' }));
    worker = new Worker(address);
    worker.onmessage = () => {
      if (id) ((id = clearInterval(id)), URL.revokeObjectURL(address));
      beat();
    };
    worker.onerror = () => {};
  } catch {
    // The ordinary timer goes on.
  }
  return () => (clearInterval(id), worker?.terminate());
}

export class Room {
  battle; // the shared battle, when one is running and this device takes part in it
  host = false;
  inside = false;

  // view: { enter, draw, battle(shared), closed, left(shared, why), wrong(text), swapped }.
  // came(name) and went(name) tell about people without a colony in a running battle, and
  // about everybody before it. Call look() once when the page is ready for these.
  constructor(game, view, { now, wait, clock = ticker } = {}) {
    Object.assign(this, { game, view, clock });
    this.now = now ?? (() => performance.now());
    this.wait = wait ?? ((ms) => new Promise((ok) => setTimeout(ok, ms)));
    (game.onConnectionChanged(() => this.look()), game.onPlayersChanged(() => this.look()));
  }

  #mine; // the table while this device is the host. Only the host writes it
  #saving = false;
  #session;
  #sign;
  #lobby = false; // the room was seen without a battle, so the next one is seen from its start
  #seen; // the battle that was running when the table was looked at last
  #away; // the battle this person has left or finished
  #queue = []; // messages that wait: { n, data, to }
  #count = 0;
  #flying = 0; // messages without an answer from ONVO
  #next = 0; // when the next message may go
  #refused = 0; // how many were refused, one after the other
  #turns = false; // the last message had turns in it
  #parts = new Map();
  #part = 0;
  #copies = {};
  #stop;
  #been = false; // ONVO has let this device in
  #name = ''; // what this person wants to be called
  #nameAt = 0;
  #known; // the people in the room: seat → { name, at, told, sits }

  get table() {
    return tableOf((this.host && this.#mine) || this.game.snapshot.data);
  }
  teamOf(seat) {
    const team = this.table.who.findIndex((w) => w && w[0] === seat);
    return team < 0 ? undefined : team;
  }
  get me() {
    return this.teamOf(this.game.snapshot.self);
  }
  nameOf(seat, names = this.table.names) {
    return names[seat] || nameFrom(this.game.players.find((p) => p.id === seat)?.displayName) || undefined;
  }
  // Everyone at the table, and the people who have no colony.
  get people() {
    const s = this.game.snapshot,
      { who, names } = this.table;
    return who.map((w, team) => ({
      team,
      bot: !w,
      me: w?.[0] === s.self,
      host: w?.[0] === s.host,
      away: !!w && !s.players.includes(w[0]),
      name: w ? this.nameOf(w[0], names) : undefined,
    }));
  }
  get guests() {
    return this.game.snapshot.players.filter((seat) => this.teamOf(seat) === undefined);
  }
  // Is anybody here besides this person?
  get alone() {
    const s = this.game.snapshot;
    return !s.seats.some((seat) => seat !== s.self);
  }

  /* ---- What a person can do ---- */

  // What the others call this person. beat() brings it to the host.
  rename(name) {
    ((this.#name = nameFrom(name)), (this.#nameAt = 0));
  }
  // The host changes the map, the number of colonies or the difficulty.
  set(change) {
    const t = this.table;
    if (!this.host || t.phase !== 'lobby') return;
    const next = tableOf({ ...t, ...change });
    if (next.players !== t.players) {
      // Everyone sits down again, in the same order.
      const people = ORDER[t.players].map((team) => t.who[team]).filter(Boolean);
      ((next.who = next.who.map(() => null)), (next.was = next.was.map(() => null)));
      ORDER[next.players].forEach((team, i) => (next.who[team] = people[i] ?? null));
    }
    this.#save(next);
  }
  // Takes a colony that a bot plays, before a battle or in the middle of it.
  sit(team) {
    this.#away = undefined;
    this.host ? this.#sit(this.game.snapshot.self, team) : this.say(this.game.snapshot.host, { t: 'sit', team });
  }
  // Two against two: the host brings the person in colony `team` over to the other side. A bot
  // makes room there. Without one, two people change places, but never the host.
  swap(team) {
    const t = this.table;
    if (!this.host || t.phase !== 'lobby' || t.players !== 22 || !t.who[team]) return;
    const there = ORDER[22].filter((i) => PAIRS[i] !== PAIRS[team]),
      to = there.find((i) => !t.who[i]) ?? there.find((i) => t.who[i][0] !== this.game.snapshot.self);
    [t.who[team], t.who[to]] = [t.who[to], t.who[team]];
    this.#save(t);
  }
  start() {
    const t = this.table;
    if (!this.host || t.phase !== 'lobby') return;
    this.#save({ ...t, phase: 'battle', b: Math.random().toString(36).slice(2, 9), was: t.who.map(() => null) });
  }
  // Leaves the battle and stays in the room. The host ends the battle for everyone.
  leave() {
    if (this.host) return this.#save({ ...this.table, phase: 'lobby' });
    this.battle && !this.battle.over && this.say(this.game.snapshot.host, { t: 'leave' });
    ((this.#away = this.table.b), this.look());
  }
  speed(speed) {
    this.battle?.system({ type: 'speed', speed });
  }
  nextSpeed() {
    const now = this.battle?.asked ?? 1;
    this.host && this.speed(SPEEDS[(SPEEDS.indexOf(now) + 1) % SPEEDS.length]);
  }

  /* ---- What happens in the room ---- */

  // Called whenever something may have changed. It compares and acts.
  look() {
    const s = this.game.snapshot,
      was = this.inside;
    this.inside = s.connection !== 'solo';
    if (!this.inside) return was && this.#left(s.leaveReason);
    if (!was) {
      Object.assign(this, { host: false, battle: undefined });
      ((this.#mine = this.#seen = this.#away = undefined), (this.#lobby = this.#been = false), (this.#known = undefined));
      ((this.#stop = this.clock(() => this.beat(), 50)), this.view.enter());
    }
    if (s.session !== this.#session) {
      ((this.#session = s.session), this.#parts.clear(), this.#queue.splice(0));
      ((this.#copies = {}), (this.#flying = this.#refused = this.#next = 0));
    }
    if (s.connection !== 'connected') return this.view.draw();
    this.#been = true;
    const host = s.self === s.host,
      turned = host !== this.host;
    this.host = host;
    if (this.battle) this.battle.host = s.host;
    if (turned) {
      this.#mine = host ? tableOf(s.data) : undefined;
      if (this.battle) host ? this.#lead(this.battle) : this.battle.follow();
    }
    host && this.#tidy();
    this.#follow();
    this.#greet();
    this.view.draw();
  }
  // Who has come, and who has gone? Somebody new is announced after a moment, because the
  // name that was chosen in the game comes a little later than the person.
  #greet() {
    const s = this.game.snapshot,
      names = this.table.names,
      t = this.now(),
      first = !this.#known,
      fight = this.table.phase === 'battle',
      known = (this.#known ??= new Map());
    for (const seat of s.seats) {
      if (seat === s.self) continue;
      let p = known.get(seat);
      p || known.set(seat, (p = { at: t, told: first }));
      ((p.name = this.nameOf(seat, names) ?? p.name), (p.sits = this.teamOf(seat) !== undefined));
      if (p.told || t - p.at < 1000) continue;
      p.told = true;
      // In a battle the rules say who plays which colony now.
      (fight && p.sits) || this.view.came?.(p.name);
    }
    for (const [seat, p] of known)
      if (!s.seats.includes(seat)) (known.delete(seat), p.told && !(fight && p.sits) && this.view.went?.(p.name));
  }
  // Opens and closes the battle on this device, as the table says.
  #follow() {
    const t = this.table,
      b = this.battle;
    if (t.phase === 'lobby') {
      ((this.#lobby = true), (this.#seen = this.#away = undefined));
      return b && this.#close();
    }
    const fresh = this.#seen !== t.b && this.#lobby;
    ((this.#seen = t.b), (this.#lobby = false));
    if (b && b.id !== t.b) this.#close();
    const me = this.#away === t.b ? undefined : this.me;
    if (this.battle) {
      // The host keeps the battle for the others, also without a colony.
      if (me === undefined && !this.host) this.#close();
      else if (me !== this.battle.me) ((this.battle.me = me), this.view.battle(this.battle));
    } else if (me !== undefined || (this.host && this.#away !== t.b)) this.#open(t, me, fresh);
  }
  #open(t, me, fresh) {
    const s = this.game.snapshot;
    const b = (this.battle = new Shared({
      id: t.b,
      me,
      say: (to, m) => this.say(to, { ...m, b: t.b }),
      busy: (seat) => this.#queue.some((x) => x.to === seat),
      keep: (copy) => this.#keep(copy),
      get: (at) => this.#get(at),
      others: () => {
        const now = this.game.snapshot;
        return this.table.who.flatMap((w) => (w && w[0] !== now.self && now.players.includes(w[0]) ? [w[0]] : []));
      },
      now: this.now,
      wait: this.wait,
      events: { wrong: (text) => this.view.wrong(text), swapped: () => this.view.swapped() },
    }));
    b.host = s.host;
    if (fresh) b.set(newBattle(t));
    if (this.host) fresh ? b.begin() : this.#lead(b);
    this.view.battle(b);
  }
  async #lead(b) {
    if (await b.lead()) return this.#tidy();
    // Everyone has lost it, so there is nothing to go on with.
    if (this.battle === b && this.host) this.#save({ ...this.table, phase: 'lobby' });
  }
  #close() {
    const b = this.battle;
    (b.follow(), (this.battle = undefined), this.view.closed(b));
  }
  #left(why) {
    const b = this.battle;
    (this.#stop?.(), this.#queue.splice(0));
    Object.assign(this, { battle: undefined, host: false });
    this.view.left(b?.state && !b.over ? b : undefined, this.#been ? why : 'never');
  }

  // The host keeps the table in order: new people get a colony, and the colonies of people
  // who have left go to bots. ONVO keeps a lost seat for a while, so a short break is fine.
  #tidy() {
    const s = this.game.snapshot,
      t = this.table,
      fight = t.phase === 'battle',
      sits = (seat) => t.who.some((w) => w?.[0] === seat);
    let changed = false;
    for (const seat in t.names) if (!s.seats.includes(seat)) (delete t.names[seat], (changed = true));
    t.who.forEach((w, team) => {
      if (!w || s.seats.includes(w[0])) return;
      changed = true;
      const back = s.players.find((seat) => s.owners[seat] === w[1] && !sits(seat));
      t.who[team] = back ? [back, w[1]] : null;
      if (!back && fight) ((t.was[team] = w[1]), this.battle?.system({ type: 'bot', team }));
    });
    for (const seat of [s.host, ...s.players]) {
      if (sits(seat) || !s.players.includes(seat)) continue;
      const owner = String(s.owners[seat] ?? seat),
        // In a battle only those who come back get their colony by themselves.
        team = ORDER[t.players].find((i) => !t.who[i] && (!fight || t.was[i] === owner));
      if (team === undefined || (fight && !this.#return(team))) continue;
      ((t.who[team] = [seat, owner]), (changed = true));
    }
    changed && this.#save(t);
  }
  // Takes a colony back from its bot. False when its nest is gone.
  #return(team) {
    if (!this.battle?.state || this.battle.over || !playing(this.battle.state, team)) return false;
    return (this.battle.system({ type: 'person', team }), true);
  }
  #sit(seat, team) {
    const t = this.table,
      now = this.teamOf(seat),
      s = this.game.snapshot;
    if (t.who[team] !== null || !s.players.includes(seat)) return;
    if (t.phase === 'battle') {
      if (now !== undefined || !this.#return(team)) return;
    } else if (now !== undefined) t.who[now] = null;
    t.who[team] = [seat, String(s.owners[seat] ?? seat)];
    this.#save(t);
  }
  #call(seat, name) {
    const t = this.table;
    if ((t.names[seat] ?? '') === name) return;
    name ? (t.names[seat] = name) : delete t.names[seat];
    this.#save(t);
  }
  #gone(seat) {
    const t = this.table,
      team = this.teamOf(seat);
    if (t.phase !== 'battle' || team === undefined) return;
    ((t.who[team] = null), (t.was[team] = null), this.battle?.system({ type: 'bot', team }));
    this.#save(t);
  }
  // Writes the newest table. One write at a time.
  async #save(t) {
    ((this.#mine = t), this.look());
    if (this.#saving) return;
    this.#saving = true;
    for (let done; this.host && this.#mine !== done;) {
      const next = this.#mine;
      try {
        this.#next = this.now() + GAP;
        (await this.game.save(next), (done = next));
      } catch (e) {
        if (this.game.snapshot.connection !== 'connected') await this.wait(500);
        await this.wait(e?.retryAfterMs ?? 500);
        if (!this.inside) break;
      }
    }
    this.#saving = false;
  }

  /* ---- Messages ---- */

  beat() {
    const s = this.game.snapshot,
      sign = [s.session, s.version, s.connection, s.host, s.hostReturnAt, s.players, s.seats].join('|');
    if (sign !== this.#sign) ((this.#sign = sign), this.look());
    if (s.connection === 'connected' && this.inside) {
      const t = this.now();
      if (this.#known) for (const p of this.#known.values()) if (!p.told && t - p.at >= 1000) { this.#greet(); break; }
      if (t > this.#nameAt && (this.table.names[s.self] ?? '') !== this.#name) {
        this.#nameAt = t + 2500;
        this.host ? this.#call(s.self, this.#name) : this.say(s.host, { t: 'name', name: this.#name });
      }
    }
    (this.battle?.beat(), this.#pump(), this.view.beat?.());
  }
  // Something another device has sent. ONVO says who it was.
  event(from, data) {
    const s = this.game.snapshot;
    if (from === s.self || !s.seats.includes(from)) return;
    const m = data?.p ? this.#join(from, data) : unpack(data);
    if (!m) return;
    if (m.t === 'sit') return this.host && this.#sit(from, m.team);
    if (m.t === 'name') return this.host && this.#call(from, nameFrom(m.name));
    if (m.b !== undefined && m.b !== this.battle?.id) return;
    if (m.t === 'leave') return this.host && this.#gone(from);
    this.battle?.hear(from, m, this.teamOf(from));
  }
  #join(from, { p, s }) {
    if (!Array.isArray(p) || typeof s !== 'string' || !(p[2] <= 60) || !(p[1] >= 0 && p[1] < p[2])) return;
    const key = from + ' ' + p[0],
      parts = this.#parts.get(key) ?? [];
    ((parts[p[1]] = s), this.#parts.set(key, parts));
    if (this.#parts.size > 20) this.#parts.delete(this.#parts.keys().next().value);
    for (let i = 0; i < p[2]; i++) if (parts[i] === undefined) return;
    this.#parts.delete(key);
    try {
      return unpack(JSON.parse(parts.join('')));
    } catch {
      return;
    }
  }
  say(to, message) {
    if (this.game.snapshot.connection !== 'connected') return;
    for (const data of this.#cut(message)) this.#queue.push({ n: this.#count++, data, to });
    this.#pump();
  }
  #cut(message) {
    const small = pack(message),
      text = JSON.stringify(small),
      n = Math.ceil(text.length / PART);
    if (n === 1) return [small];
    const id = ++this.#part;
    return Array.from({ length: n }, (_, i) => ({ p: [id, i, n], s: text.slice(i * PART, (i + 1) * PART) }));
  }
  // ONVO takes twenty messages in a second, but of those that come at the same moment only
  // two. So they leave one by one, and never more than two are on their way: they could
  // still come together. beat() asks for the next one, because a hidden page has no timer
  // that is good enough.
  #pump() {
    if (this.now() < this.#next || this.#flying > 1 || this.game.snapshot.connection !== 'connected') return;
    const b = this.battle,
      // The turns go first, but the rest gets every second place.
      turns = this.#turns && this.#queue.length ? undefined : b?.news();
    this.#turns = !!turns;
    if (turns) {
      const parts = this.#cut({ ...turns, b: b.id });
      if (parts.length === 1) return this.#send(parts[0], undefined, () => b.untold(turns));
      for (const data of parts) this.#queue.push({ n: this.#count++, data });
    }
    const x = this.#queue.shift();
    x && this.#send(x.data, x.to, () => (this.#queue.push(x), this.#queue.sort((a, b) => a.n - b.n)));
  }
  #send(data, to, back) {
    const session = this.#session;
    (this.#flying++, (this.#next = this.now() + GAP));
    this.game.emit(data, to).then(
      () => session === this.#session && (this.#flying--, (this.#refused = 0), this.#pump()),
      (e) => {
        if (session !== this.#session) return;
        this.#flying--;
        // Only what was refused is sent again, after a while. Whatever else has happened,
        // the message may have arrived, and the others ask for what they miss.
        if (REFUSED.includes(e?.code)) (back(), (this.#next = this.now() + Math.min(2000, 200 * 2 ** this.#refused++)));
      },
    );
  }

  /* ---- Copies of the battle, in ONVO's room storage ---- */

  async #keep(value) {
    const s = this.game.snapshot,
      store = this.game.roomData(COPIES),
      key = s.owners[s.self];
    for (let i = 0; ; i++)
      try {
        if (this.#copies.revision === undefined) this.#copies.revision = (await store.get(key))?.revision ?? null;
        this.#copies.revision = (await store.set(key, value, this.#copies.revision)).revision;
        return key;
      } catch (e) {
        if (i > 3) throw e;
        ((this.#copies.revision = undefined), await this.wait(400 * (i + 1)));
      }
  }
  async #get(key) {
    for (let i = 0; ; i++)
      try {
        return (await this.game.roomData(COPIES).get(key))?.value;
      } catch (e) {
        if (i > 2) throw e;
        await this.wait(400 * (i + 1));
      }
  }

  // What to tell the person who has to wait: { what, left }.
  get trouble() {
    const s = this.game.snapshot;
    if (s.connection === 'reconnecting') return { what: 'lost' };
    if (s.hostReturnAt && !this.battle?.over) return { what: 'away', left: Math.max(0, Math.min(60, Math.ceil((s.hostReturnAt - Date.now()) / 1000))) };
    const what = this.battle?.waiting;
    if (what) return { what, left: what === 'start' ? this.battle.missing.length : undefined };
  }
}
