// A pretend ONVO room for tests on this computer. It follows ONVO's documents: messages
// take a moment, a lost seat is kept for 15 seconds, and a room without its host closes
// after a minute. What a real room did on 2026-12-25 is in here too: a person may send 20
// messages in a second, but of several that come at the same moment ONVO takes only two.

const size = (v) => new TextEncoder().encode(JSON.stringify(v)).length;
const fail = (code, more) => Object.assign(Error(code), { code, ...more });

// A clock for tests. An hour passes in a few seconds.
export class Clock {
  t = 0;
  #jobs = [];
  now = () => this.t;
  after = (ms, run) => {
    const job = { at: this.t + Math.max(0, ms), run };
    // Jobs of the same moment run in the order they were given.
    let i = this.#jobs.length;
    for (; i && this.#jobs[i - 1].at > job.at; i--);
    this.#jobs.splice(i, 0, job);
    return job;
  };
  wait = (ms) => new Promise((ok) => this.after(ms, ok));
  every = (ms, run) => {
    let on = true;
    const next = () => on && (run(), this.after(ms, next));
    this.after(ms, next);
    return () => (on = false);
  };
  async run(ms, each = () => {}) {
    for (const end = this.t + ms; this.t < end;) {
      this.t = Math.min(end, this.t + 10);
      while (this.#jobs[0]?.at <= this.t) this.#jobs.shift().run();
      each();
      await new Promise(setImmediate);
    }
  }
}

export class PretendRoom {
  members = new Map(); // seat → { owner, name, connected, view, handlers, … }
  docs = new Map();
  data = null;
  version = 0;
  host;
  closed = false;
  log = []; // every message: { at, from, bytes }
  refused = 0; // messages that came too fast
  #last = 0;

  // delay() is the time in ms that a message is on its way to or from ONVO.
  constructor({ now, after, delay = () => 40, collections = [{ name: 'copies', write: 'player' }], events = 20, all = 160 }) {
    Object.assign(this, { now, after, delay, collections, events, all });
    this.id = 'room-' + Math.random().toString(36).slice(2, 7);
  }

  // Someone comes in. The answer is what ONVO gives the game as `window.onvo`.
  join({ owner, name = 'Player ' + (this.#last + 1), handlers = {} }) {
    const seat = 'seat-' + ++this.#last,
      m = { seat, owner, name, handlers, connected: true, down: 0, up: 0, connection: [], people: [] };
    m.view = { session: 'solo-' + seat, roomId: null, connection: 'joining', self: seat, host: seat, players: [seat], seats: [seat], owners: {}, data: null, version: 0 };
    this.members.set(seat, m);
    this.host ??= seat;
    if (this.host === seat) delete this.hostReturnAt;
    this.#tellAll();
    return (m.game = this.#game(m));
  }
  // The person closes the page or presses Leave.
  leave(seat) {
    const m = this.members.get(seat);
    (this.members.delete(seat), (m.connected = false));
    this.#solo(m);
    this.host === seat ? this.#hostGone() : this.#tellAll();
  }
  // The internet connection breaks. back() brings it back, within 15 seconds.
  drop(seat) {
    const m = this.members.get(seat);
    ((m.connected = false), (m.epoch = (m.epoch ?? 0) + 1));
    this.#show(m, { ...m.view, connection: 'reconnecting' });
    const epoch = m.epoch;
    this.after(300, () => this.#tellAll());
    if (this.host === seat) this.#hostGone();
    else
      this.after(15000, () => {
        if (m.connected || m.epoch !== epoch || this.members.get(seat) !== m) return;
        (this.members.delete(seat), this.#solo(m), this.#tellAll());
      });
  }
  back(seat) {
    const m = this.members.get(seat);
    m.connected = true;
    if (this.host === seat) delete this.hostReturnAt;
    this.#tellAll();
  }
  // The page is loaded again. ONVO may give the same seat back or a new one.
  reload(seat, { same = true, handlers = {} } = {}) {
    const m = this.members.get(seat),
      host = this.host === seat;
    if (same) {
      Object.assign(m, { handlers, connection: [], people: [], connected: true, epoch: (m.epoch ?? 0) + 1 });
      m.view = { ...m.view, connection: 'joining', data: null, version: 0, session: m.view.session + "'" };
      if (host) delete this.hostReturnAt;
      this.#tellAll();
      return (m.game = this.#game(m));
    }
    (this.members.delete(seat), (m.connected = false));
    if (host) this.host = undefined;
    return this.join({ owner: m.owner, name: m.name, handlers });
  }
  transfer(seat) {
    ((this.host = seat), this.#tellAll());
  }
  close(why) {
    this.closed = true;
    for (const m of this.members.values()) this.#solo(m, why);
    this.members.clear();
  }

  #hostGone() {
    const until = (this.hostReturnAt = Date.now() + 60000);
    this.#tellAll();
    this.after(60000, () => this.hostReturnAt === until && this.close('host_timeout'));
  }
  #solo(m, leaveReason) {
    this.#show(m, { session: 'solo-again', roomId: null, connection: 'solo', self: m.seat, host: m.seat, players: [m.seat], seats: [m.seat], owners: {}, data: null, version: 0, leaveReason });
  }
  // To one person, in order, after a moment.
  #down(m, run) {
    const at = (m.down = Math.max(m.down, this.now() + this.delay()));
    const epoch = m.epoch;
    this.after(at - this.now(), () => m.connected && m.epoch === epoch && run());
  }
  #tellAll() {
    const all = [...this.members.values()],
      common = {
        roomId: this.id,
        host: this.host,
        seats: all.map((m) => m.seat),
        players: all.filter((m) => m.connected).map((m) => m.seat),
        owners: Object.fromEntries(all.map((m) => [m.seat, m.owner])),
        data: this.data === null ? null : structuredClone(this.data),
        version: this.version,
        hostReturnAt: this.hostReturnAt,
        collections: this.collections,
        rates: { playerHz: 15, roomHz: 120, playerEvents: this.events, roomEvents: this.all },
        names: Object.fromEntries(all.map((m) => [m.seat, m.name])),
      };
    for (const m of all)
      if (m.connected) this.#down(m, () => this.#show(m, { ...common, session: this.id + (m.epoch ?? ''), connection: 'connected', self: m.seat }));
  }
  #show(m, view) {
    const old = m.view;
    m.view = view;
    m.handlers.change?.(old);
    if (old.connection !== view.connection || old.host !== view.host || old.hostReturnAt !== view.hostReturnAt) for (const f of m.connection) f(view);
    if (String(old.players) !== String(view.players) || String(old.seats) !== String(view.seats)) for (const f of m.people) f(m.game?.players);
  }
  // From one person to the room. ONVO's answer comes back after a moment.
  #ask(m, run) {
    return new Promise((ok, no) => {
      if (!m.connected || m.view.connection !== 'connected') return this.after(1, () => no(fail('offline')));
      const at = (m.up = Math.max(m.up, this.now() + this.delay()));
      this.after(at - this.now(), () => {
        try {
          if (!m.connected || this.closed) throw fail('offline');
          const answer = run();
          this.#down(m, () => ok(answer));
        } catch (e) {
          this.after(this.delay(), () => no(e));
        }
      });
    });
  }
  #count(m, bytes) {
    const t = this.now();
    this.sent = (this.sent ?? []).filter((x) => x > t - 1000);
    m.room = Math.min(2, (m.room ?? 2) + ((t - (m.at ?? t)) * this.events) / 1000);
    m.at = t;
    if (m.room < 1 || this.sent.length >= this.all) throw (this.refused++, fail('rate_limited'));
    (m.room--, this.sent.push(t), this.log.push({ at: t, from: m.seat, bytes }));
  }

  #game(m) {
    const room = this,
      ask = (run) => this.#ask(m, run);
    return {
      get snapshot() {
        return m.view;
      },
      get player() {
        return this.players.find((p) => p.id === m.seat);
      },
      get players() {
        const v = m.view;
        return v.seats.map((id) => ({ id, identity: 'public', displayName: v.names?.[id] ?? 'Player', isHost: id === v.host, country: null, connected: v.players.includes(id) }));
      },
      onConnectionChanged: (f) => (m.connection.push(f), () => {}),
      onPlayersChanged: (f) => (m.people.push(f), () => {}),
      openRoom() {},
      emit(data, to) {
        const bytes = size(data);
        return ask(() => {
          if (bytes > 8192) throw fail('validation_failed');
          room.#count(m, bytes);
          if (to !== undefined && !room.members.get(to)?.connected) throw fail('unknown_member');
          for (const other of room.members.values())
            if (other !== m && other.connected && (to === undefined || to === other.seat)) {
              const text = JSON.stringify(data);
              room.#down(other, () => other.handlers.event?.(m.seat, JSON.parse(text)));
            }
        });
      },
      save(state) {
        const text = JSON.stringify(state);
        return ask(() => {
          if (room.host !== m.seat) throw fail('forbidden');
          if (text.length > 8192) throw fail('validation_failed');
          (room.#count(m, text.length), (room.data = JSON.parse(text)), room.version++, room.#tellAll());
        });
      },
      roomData(name) {
        if (!room.collections.some((c) => c.name === name)) throw fail('not_found');
        const at = (key) => name + '/' + key;
        return {
          get: (key) => ask(() => structuredClone(room.docs.get(at(key)) ?? null)),
          set: (key, value, revision) => {
            const text = JSON.stringify(value);
            return ask(() => {
              // The rule "player": everyone writes one key, the own owner.
              if (key !== m.owner) throw fail('forbidden');
              if (text.length > 131072) throw fail('validation_failed');
              if ((room.docs.get(at(key))?.revision ?? null) !== revision) throw fail('conflict');
              const doc = { key, owner: m.owner, value: JSON.parse(text), revision: Math.random().toString(36).slice(2), bytes: text.length };
              room.docs.set(at(key), doc);
              return { key, owner: m.owner, revision: doc.revision };
            });
          },
        };
      },
    };
  }
}
