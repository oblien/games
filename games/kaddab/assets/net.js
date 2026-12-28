// Who tells the referee what the players want: directly when you play alone, and through
// ONVO when friends are in a room. Both have the same functions, so the rest of the game
// does not care: wish(message), beat(), shown(), me, host, trouble.
//
// view gets the news: state(state), hand({ g, n, c }), refused(message, why),
// sign(person, message), glance(person, yaw, pitch), left(why), and gives mine() → { g, c, l } and
// wants() → { name, look, place }.
import { Table, cleanName, present } from './table.js';
import { stateOf } from './watch.js';

export class Solo {
  host = true;
  me = 0;
  trouble = null;
  constructor(view, bots) {
    Object.assign(this, { view, bots });
  }
  // Not in the constructor: the first news come at once, and then everybody has to know this one.
  start() {
    const { view, bots } = this;
    const { name, look, place } = view.wants();
    this.table = new Table({ save: (s) => view.state(s), hand: (_, m) => view.hand(m), alone: true });
    this.table.load(null, null, place);
    this.table.people({ players: ['me'], seats: ['me'], owners: { me: 'me' }, names: { me: name || 'Player' } });
    this.table.act('me', { t: 'me', name, look });
    this.table.act('me', { t: 'bots', count: bots }, true);
    this.table.act('me', { t: 'start' }, true);
  }
  wish(m) {
    if (m.t === 'sign') return this.view.sign(0, m);
    const why = this.table.act('me', m, true);
    if (why) this.view.refused(m, why);
  }
  shown() {
    this.table.ready();
  }
  beat() {
    this.table.tick();
  }
  glance() {}
  close() {}
}

// A clock that keeps its pace while the page is hidden. Browsers slow down ordinary timers
// there, and the friends would wait for the host.
export function ticker(beat, ms) {
  let id = setInterval(beat, ms), worker;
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

const GAP = 60; // the time in ms between two messages: ONVO refuses three at the same moment
const REFUSED = ['rate_limited', 'rate_limit', 'backpressure'];
const SECRET = 'referee'; // the host's own ONVO storage: the cards, for the case of a reload

export class Room {
  host = false;
  inside = false;
  state = null;
  #queue = [];
  #flying = 0;
  #next = 0;
  #refused = 0;
  #session;
  #sign;
  #saved = 0; // the version of the state that was read last
  #mine; // the newest state while this device is the host
  #saving = false;
  #leading = 0;
  #hand = { g: 0, n: 0, c: [] };
  #odd = 0; // since when the own cards do not fit the numbers
  #asked = 0;
  #named = 0;
  #tries = 0;
  #secret = null;
  #secretAt = 0;
  #secretBusy = false;
  #revision;

  constructor(onvo, view, { now = () => performance.now(), wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), clock = ticker } = {}) {
    Object.assign(this, { onvo, view, now, wait });
    (onvo.onConnectionChanged(() => this.look()), onvo.onPlayersChanged(() => this.look()));
    this.stop = clock(() => this.beat(), 50);
  }
  get self() {
    return this.onvo.snapshot.self;
  }
  get me() {
    return this.state ? this.state.who.findIndex((w) => present(w) && w.seat === this.self) : -1;
  }
  // What the people should read while something does not work.
  get trouble() {
    const s = this.onvo.snapshot;
    if (!this.inside) return null;
    if (s.connection !== 'connected') return { what: 'reconnect' };
    if (!s.players.includes(s.host)) return { what: 'hostGone', left: s.hostReturnAt ? Math.max(0, Math.ceil((s.hostReturnAt - Date.now()) / 1000)) : 0 };
    if (this.table?.collect) return { what: 'collect' };
    if (this.state?.phase === 'play' && this.state.who.filter((w, p) => present(w) && this.state.game.alive[p]).length < 2) return { what: 'lonely' };
    return null;
  }
  // Is the person on this chair connected?
  here(w) {
    return w.bot || this.onvo.snapshot.players.includes(w.seat);
  }
  shown() {}
  // My cards as the referee told them last.
  get cards() {
    return this.#hand;
  }

  /* ---- What happens in the room ---- */

  look() {
    const s = this.onvo.snapshot, was = this.inside;
    this.inside = s.connection !== 'solo';
    if (!this.inside) {
      if (was) {
        this.#drop();
        ((this.state = null), (this.#mine = undefined), (this.#saved = 0));
        this.view.left(s.leaveReason);
      }
      return;
    }
    if (s.session !== this.#session) {
      this.#session = s.session;
      ((this.#queue = []), (this.#flying = 0), (this.#next = 0), (this.#refused = 0), (this.#saved = 0), (this.#tries = 0), (this.#named = 0));
    }
    if (s.connection !== 'connected') return void this.view.draw?.();
    const host = s.self === s.host;
    if (host !== this.host) {
      this.host = host;
      host ? this.#lead() : this.#drop();
    }
    if (this.host) this.table?.people(this.#people());
    else if (s.version !== this.#saved) {
      this.#saved = s.version;
      const state = stateOf(s.data);
      if (state) this.#show(state);
    }
    this.view.draw?.();
  }
  #people() {
    const s = this.onvo.snapshot;
    return { players: s.players, seats: s.seats, owners: s.owners, names: Object.fromEntries(this.onvo.players.map((p) => [p.id, cleanName(p.name ?? p.displayName)])) };
  }
  #show(state) {
    this.state = state;
    this.view.state(state);
  }
  #drop() {
    ((this.host = false), (this.table = null), this.#leading++, (this.#mine = undefined));
  }
  // This device is the referee now, from the beginning or because the old host has left.
  async #lead() {
    const turn = ++this.#leading;
    let secret = null;
    try {
      const doc = await Promise.race([this.onvo.storage.get(SECRET), this.wait(1500)]);
      ((secret = doc?.value ?? null), (this.#revision = doc ? doc.revision : null));
    } catch {
      this.#revision = undefined;
    }
    if (turn !== this.#leading || !this.host) return;
    const table = new Table({
      save: (state) => this.#save(state),
      hand: (seat, m) => (seat === this.self ? this.#cards(m) : this.#say(m, seat)),
      secret: (x) => (this.#secret = x),
      ask: (m) => {
        this.#say(m);
        const mine = this.view.mine();
        table.collect && table.given(this.self, { ...mine, g: mine.g });
      },
      now: this.now,
    });
    const old = stateOf(this.onvo.snapshot.data) ?? this.state;
    this.table = table;
    table.load(old, secret, this.view.wants().place);
    table.people(this.#people());
    if (!old) this.#save(structuredClone(table.state));
    else this.#show(structuredClone(table.state));
  }
  // Writes the newest state. One write at a time.
  async #save(state) {
    this.#mine = state;
    this.#show(state);
    if (this.#saving) return;
    this.#saving = true;
    for (let done; this.host && this.#mine && this.#mine !== done; ) {
      const next = this.#mine;
      const rest = this.#next - this.now();
      if (rest > 0) {
        await this.wait(rest);
        continue;
      }
      try {
        this.#next = this.now() + GAP;
        await this.onvo.save(next);
        done = next;
      } catch (e) {
        await this.wait(e?.retryAfterMs ?? 400);
        if (!this.inside) break;
      }
    }
    this.#saving = false;
  }
  #cards(m) {
    if (!Array.isArray(m.c) || !m.c.every((c) => Number.isInteger(c) && c >= 0 && c < 20)) return;
    this.#hand = { g: m.g, n: m.n, c: m.c };
    this.view.hand(this.#hand);
  }

  /* ---- Messages ---- */

  wish(m) {
    if (m.t === 'sign') return (this.view.sign(this.me, m), this.#say(m));
    if (this.host) {
      const why = this.table ? this.table.act(this.self, m, true) : 'late';
      if (why) this.view.refused(m, why);
    } else this.#say(m, this.onvo.snapshot.host);
  }
  event(from, m) {
    const s = this.onvo.snapshot;
    if (from === s.self || !m || typeof m !== 'object' || !s.seats.includes(from)) return;
    if (m.t === 'sign' || m.t === 'eye') {
      const p = this.state?.who.findIndex((w) => !w.bot && w.seat === from) ?? -1;
      if (p < 0) return;
      if (m.t === 'sign') return this.view.sign(p, m);
      return Number.isFinite(m.y) && Number.isFinite(m.p) && this.view.glance(p, Math.max(-1.3, Math.min(1.3, m.y / 100)), Math.max(-0.6, Math.min(0.6, m.p / 100)));
    }
    if (from === s.host) {
      if (m.t === 'hand') return this.#cards(m);
      if (m.t === 'no') return this.view.refused(m.m ?? {}, String(m.why));
      if (m.t === 'give') return this.#say({ t: 'mine', ...this.view.mine() }, from);
    }
    if (!this.host || !this.table) return;
    const why = this.table.act(from, m, false);
    if (why && ['play', 'call', 'pull'].includes(m.t)) this.#say({ t: 'no', m: { t: m.t, n: m.n }, why }, from);
  }
  // Where I look, so that the others see my head turn. It only goes out when nothing else wants to,
  // at most six times a second, and only when it has changed.
  glance(yaw, pitch) {
    const y = Math.round(yaw * 100), p = Math.round(pitch * 100), now = this.now();
    if (now < this.#eyeAt || this.#queue.length || Math.abs(y - this.#eye[0]) + Math.abs(p - this.#eye[1]) < 4 || this.onvo.snapshot.players.length < 2) return;
    ((this.#eyeAt = now + 160), (this.#eye = [y, p]));
    this.#say({ t: 'eye', y, p });
  }
  #eye = [0, 0];
  #eyeAt = 0;
  #say(data, to) {
    if (this.onvo.snapshot.connection !== 'connected') return;
    this.#queue.push({ data, to });
    if (this.#queue.length > 60) this.#queue.shift();
    this.#pump();
  }
  #pump() {
    if (!this.#queue.length || this.#flying > 1 || this.now() < this.#next || this.onvo.snapshot.connection !== 'connected') return;
    const x = this.#queue.shift(), session = this.#session;
    (this.#flying++, (this.#next = this.now() + GAP));
    this.onvo.emit(x.data, x.to).then(
      () => session === this.#session && (this.#flying--, (this.#refused = 0), this.#pump()),
      (e) => {
        if (session !== this.#session) return;
        this.#flying--;
        // Only what was refused goes out again. Everything else may have arrived.
        if (REFUSED.includes(e?.code)) (this.#queue.unshift(x), (this.#next = this.now() + Math.min(2000, 200 * 2 ** this.#refused++)));
      },
    );
  }

  /* ---- The clock ---- */

  beat() {
    const s = this.onvo.snapshot,
      sign = [s.session, s.version, s.connection, s.host, s.hostReturnAt, s.players, s.seats].join('|');
    if (sign !== this.#sign) ((this.#sign = sign), this.look());
    if (!this.inside || s.connection !== 'connected') return;
    this.table?.tick();
    this.#pump();
    this.#keep();
    const now = this.now(), state = this.state, me = this.me;
    if (!state || me < 0) return;
    // Tell the others the name and the face.
    const mine = state.who[me], { name, look } = this.view.wants(),
      other = (name && cleanName(name) !== mine.name) || (look !== mine.look && this.#tries < 2 && state.phase === 'lobby');
    if (other && now > this.#named) {
      this.#named = now + 2500;
      this.#tries++;
      this.wish({ t: 'me', name, look });
    }
    // A message with cards was lost? Ask again.
    const fits = state.phase !== 'play' || (this.#hand.g === state.g && this.#hand.c.length === state.game.counts[me]);
    if (fits) this.#odd = 0;
    else if (!this.#odd) this.#odd = now;
    else if (now - this.#odd > 1500 && now - this.#asked > 2500) ((this.#asked = now), this.wish({ t: 'hand?' }));
  }
  // A new face was chosen, so it is worth trying again.
  again() {
    ((this.#tries = 0), (this.#named = 0));
  }
  // The host keeps the hidden cards in the own ONVO storage, at most every three seconds.
  async #keep() {
    if (!this.host || !this.#secret || this.#secretBusy || this.now() < this.#secretAt) return;
    const value = this.#secret;
    ((this.#secret = null), (this.#secretBusy = true), (this.#secretAt = this.now() + 3000));
    try {
      if (this.#revision === undefined) this.#revision = (await this.onvo.storage.get(SECRET))?.revision ?? null;
      this.#revision = (await this.onvo.storage.set(SECRET, value, this.#revision)).revision;
    } catch {
      this.#revision = undefined;
      this.#secretAt = this.now() + 8000;
    }
    this.#secretBusy = false;
  }
}
