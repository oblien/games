// An in-memory ONVO room for Node tests. Virtual clock, so minutes of play take milliseconds.
// Follows the hosted contract: budgets, payload limits, newest-wins motion, checkpoint versions, reconnect and host change.
//
// const room = fakeRoom({ seats: 3, latency: 60, jitter: 20 });
// const nets = room.games.map((game) => { const net = createNet(game, rules()); room.attach(game, net.handlers); return net; });
// await room.advance(2000);

const PROFILES = {
  free: { playerHz: 15, roomHz: 120, playerEvents: 20, roomEvents: 160 },
  plus: { playerHz: 30, roomHz: 240, playerEvents: 40, roomEvents: 320 },
};
const bytes = (v) => Buffer.byteLength(JSON.stringify(v));
const copy = (v) => JSON.parse(JSON.stringify(v));
const refuse = (code) => Object.assign(new Error(code), { code });

/** Deterministic random so a failing test fails again. */
function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
class Bucket {
  constructor(rate, burstMs) {
    this.rate = rate;
    this.burst = this.tokens = Math.max(1, Math.ceil((rate * burstMs) / 1000));
    this.at = 0;
  }
  ready(now) {
    this.tokens = Math.min(this.burst, this.tokens + ((now - this.at) * this.rate) / 1000);
    this.at = now;
    return this.tokens >= 1;
  }
}

/**
 * @param {{seats?:number, latency?:number, jitter?:number, tier?:'free'|'plus', solo?:boolean, seed?:number, capacity?:number,
 *   data?:any, names?:string[], loss?:number, stall?:{every:number, ms:number}|null, graceMs?:number}} options
 *   latency/jitter: one-way ms to the server. loss: share of motion frames that never arrive (events are reliable).
 *   stall: a busy page or bad Wi-Fi. For `ms` out of `every` milliseconds a player's messages are held back and then arrive
 *   all at once, so the server refuses some events. { every: 1500, ms: 200 } is a bad but common connection.
 */
export function fakeRoom({ seats = 2, latency = 40, jitter = 10, tier = 'free', solo = false, seed = 1, capacity = 16, data = null, names = [], loss = 0, stall = null, graceMs = 60000 } = {}) {
  const rnd = random(seed);
  const rates = PROFILES[tier];
  let now = 1000,
    order = 0;
  const queue = [];
  const at = (time, fn) => {
    queue.push({ time: Math.max(time, now), order: order++, fn });
  };
  const repeat = (fn, ms) => {
    let stopped = false;
    const run = () => {
      if (stopped) return;
      fn();
      at(now + ms, run);
    };
    at(now + ms, run);
    return () => (stopped = true);
  };
  const room = { host: null, data, version: data ? 1 : 0, hostReturnAt: undefined, members: new Map(), session: 0, open: !solo };
  const budget = { movement: new Bucket(rates.roomHz, 200), events: new Bucket(rates.roomEvents, 200) };
  const counters = { signals: 0, coalesced: 0, delivered: 0, events: 0, limited: 0, saves: 0, conflicts: 0, tooLarge: 0, bytes: 0 };
  const errors = [];
  let made = 0;

  const lag = () => latency + rnd() * jitter;
  function viewOf(m) {
    if (!room.open || !m.inRoom || m.solo)
      return Object.freeze({
        session: 'solo-' + m.id + m.soloSession, roomId: null, connection: 'solo', leaveReason: m.leaveReason, group: null, groupScope: null, voiceRange: null, rulesOnly: false,
        roomExpiresAt: null, owners: {}, countries: { [m.id]: 'ba' }, creatorCountry: null, allowedCountries: [], collections: [],
        self: m.id, host: m.id, players: [m.id], seats: [m.id], data: m.soloData ?? null, version: m.soloVersion ?? 0, online: false, connected: true,
      });
    const members = [...room.members.values()].filter((x) => x.inRoom);
    return Object.freeze({
      session: 'room-' + room.session + '-' + m.id, roomId: 'room', connection: m.online ? 'connected' : 'reconnecting', hostReturnAt: room.hostReturnAt, group: null, groupScope: null,
      voiceRange: null, rulesOnly: false, rates, roomExpiresAt: null, owners: Object.fromEntries(members.map((x) => [x.id, 'owner-' + x.owner])),
      countries: Object.fromEntries(members.map((x) => [x.id, 'ba'])), creatorCountry: null, allowedCountries: [], collections: [],
      self: m.id, host: room.host, players: members.filter((x) => x.online).map((x) => x.id), seats: members.map((x) => x.id),
      data: m.seenData, version: m.seenVersion, online: true, connected: m.online,
    });
  }
  const names_ = (m) => m.name;
  function refresh(m) {
    const old = m.view;
    m.view = viewOf(m);
    const key = JSON.stringify([m.view.session, m.view.host, m.view.seats, m.view.players]);
    if (key !== m.rosterKey) {
      m.rosterKey = key;
      m.players = Object.freeze(m.view.seats.map((id) => Object.freeze({ id, identity: 'guest', isSignedIn: false, displayName: names_(byId(id) ?? m), isHost: id === m.view.host, country: 'ba', connected: m.view.players.includes(id) })));
      for (const fn of m.rosterListeners) safely(m, () => fn(m.players));
    }
    if (old && (old.connection !== m.view.connection || old.hostReturnAt !== m.view.hostReturnAt)) for (const fn of m.listeners) safely(m, () => fn(m.view));
    if (old) safely(m, () => m.handlers?.change?.(old));
  }
  function safely(m, fn) {
    try {
      return fn();
    } catch (e) {
      errors.push({ seat: m.id, error: e });
    }
  }
  const byId = (id) => room.members.get(id);
  /** Room facts travel to every member with their own latency. */
  function publish(except) {
    for (const m of room.members.values()) if (m.inRoom && m.online && m !== except) deliver(m, () => refresh(m));
  }
  function deliver(m, fn) {
    const time = Math.max(m.downAt, now + lag());
    m.downAt = time;
    const life = m.life;
    at(time, () => m.life === life && fn());
  }
  function upstream(m, fn) {
    const into = stall ? (now + m.owner * 370) % stall.every : Infinity;
    const time = Math.max(m.upAt, now + lag(), stall && into < stall.ms ? now + stall.ms - into + latency : 0);
    m.upAt = time;
    const life = m.life;
    at(time, () => m.life === life && m.online && fn());
  }
  function take(m, kind) {
    const own = m.budget[kind];
    if (!own.ready(now) || !budget[kind].ready(now)) return false;
    own.tokens--;
    budget[kind].tokens--;
    return true;
  }

  function member(index) {
    const id = (++made).toString(16).padStart(20, 'a'); // 20 hex digits, like real seats
    const m = {
      id, owner: made, name: names[index] ?? 'Guest ' + (made), online: true, inRoom: !solo, life: 0, soloSession: 0, downAt: 0, upAt: 0, seenData: room.data ? copy(room.data) : null, seenVersion: room.version,
      listeners: new Set(), rosterListeners: new Set(), handlers: null, pendingMotion: new Map(), storage: new Map(),
      budget: { movement: new Bucket(rates.playerHz, 150), events: new Bucket(rates.playerEvents, 100) },
    };
    const motion = (name, payload) => {
      if (!m.view.online || !m.view.connected) return false;
      if (bytes(payload) > 1960) {
        counters.tooLarge++;
        errors.push({ seat: id, error: Error('motion payload of ' + bytes(payload) + ' bytes is over the limit') });
        return true;
      }
      const body = copy(payload);
      upstream(m, () => {
        counters.signals++;
        if (m.pendingMotion.has(name)) counters.coalesced++;
        m.pendingMotion.set(name, body);
        if (m.pendingMotion.size > 4) m.pendingMotion.delete(m.pendingMotion.keys().next().value);
      });
      return true;
    };
    const command = (fn) =>
      new Promise((resolve, reject) => {
        if (!m.view.connected) return reject(refuse('reconnecting'));
        const life = m.life;
        let done = false;
        const settle = (f) => (value) => {
          if (done) return;
          done = true;
          f(value);
        };
        at(now + 8500, settle(() => reject(refuse('timeout'))));
        upstream(m, () => {
          let result;
          try {
            result = fn();
          } catch (e) {
            return deliver(m, settle(() => reject(e)));
          }
          deliver(m, settle(() => resolve(result)));
        });
        if (life !== m.life) settle(reject)(refuse('reconnecting'));
      });
    m.game = {
      env: { now: () => now, random: rnd, ticker: repeat, setTimeout: (f, ms) => at(now + ms, f) },
      get snapshot() {
        return m.view;
      },
      get player() {
        return m.players.find((p) => p.id === id);
      },
      get players() {
        return m.players;
      },
      ui: { openProfile() {} },
      onConnectionChanged(fn) {
        m.listeners.add(fn);
        return () => m.listeners.delete(fn);
      },
      onPlayersChanged(fn) {
        m.rosterListeners.add(fn);
        return () => m.rosterListeners.delete(fn);
      },
      openRoom() {
        counters.openRoom = (counters.openRoom ?? 0) + 1;
      },
      openChat() {},
      storage: {
        mode: 'device',
        list: async () => [...m.storage].map(([key, v]) => ({ key, revision: v.revision })),
        get: async (key) => (m.storage.has(key) ? copy(m.storage.get(key)) : null),
        set: async (key, value) => {
          const revision = (m.storage.get(key)?.revision ?? 0) + 1;
          m.storage.set(key, { value: copy(value), revision });
          return { revision };
        },
        delete: async (key) => void m.storage.delete(key),
      },
      shared: { list: async () => [], get: async () => null },
      roomData: () => ({ list: async () => [], get: async () => null, set: async () => ({ revision: 1 }), delete: async () => {} }),
      positions() {},
      signal: (payload) => motion('', payload),
      sync: (name, payload) => motion('sync:' + name, payload),
      emit(payload, to) {
        if (!m.view.online) return Promise.reject(refuse('offline'));
        if (bytes(payload) > 8192) {
          counters.tooLarge++;
          return Promise.reject(refuse('validation_failed'));
        }
        const body = copy(payload);
        return command(() => {
          if (!take(m, 'events')) {
            counters.limited++;
            throw refuse('rate_limited');
          }
          const target = to === undefined ? null : byId(to);
          if (to !== undefined && !(target?.inRoom && target.online)) throw refuse('unavailable');
          counters.events++;
          for (const x of target ? [target] : [...room.members.values()].filter((x) => x !== m && x.inRoom && x.online))
            deliver(x, () => safely(x, () => x.handlers?.event?.(id, copy(body))));
        });
      },
      save(payload) {
        if (!m.view.online) {
          m.soloData = copy(payload);
          m.soloVersion = (m.soloVersion ?? 0) + 1;
          return Promise.resolve().then(() => refresh(m));
        }
        if (bytes(payload) > 8192) {
          counters.tooLarge++;
          return Promise.reject(refuse('validation_failed'));
        }
        const version = m.view.version,
          body = copy(payload);
        return command(() => {
          if (room.host !== id) throw refuse('forbidden');
          if (version !== room.version) {
            counters.conflicts++;
            throw refuse('conflict');
          }
          // The server charges a save like an event.
          if (!take(m, 'events')) {
            counters.limited++;
            throw refuse('rate_limited');
          }
          room.data = body;
          room.version++;
          counters.saves++;
          for (const x of room.members.values())
            if (x.inRoom && x.online) {
              const v = room.version;
              deliver(x, () => {
                x.seenData = copy(body);
                x.seenVersion = v;
                refresh(x);
              });
            }
        });
      },
    };
    room.members.set(id, m);
    if (!room.host) room.host = id;
    return m;
  }

  // Motion leaves the server in small batches, within every budget. The newest value per stream wins.
  repeat(() => {
    for (const m of room.members.values())
      for (const [name, body] of [...m.pendingMotion]) {
        if (!m.online || !m.inRoom) {
          m.pendingMotion.delete(name);
          continue;
        }
        if (!take(m, 'movement')) break;
        m.pendingMotion.delete(name);
        counters.bytes += bytes(body);
        for (const x of room.members.values()) {
          if (x === m || !x.inRoom || !x.online || rnd() < loss) continue;
          counters.delivered++;
          deliver(x, () =>
            safely(x, () => (name ? x.handlers?.sync?.(m.id, name.slice(5), copy(body)) : x.handlers?.signal?.(m.id, copy(body)))),
          );
        }
      }
  }, 16);

  const people = Array.from({ length: seats }, (_, i) => member(i));
  for (const m of people) refresh(m);
  const of = (x) => (typeof x === 'number' ? people[x] : byId(typeof x === 'string' ? x : x.snapshot.self));

  const api = {
    /** One ONVO game context per seat. Index 0 is the host. */
    games: people.map((m) => m.game),
    counters,
    /** Errors thrown inside your handlers, and payloads over the platform limits. */
    errors,
    get now() {
      return now;
    },
    get host() {
      return room.host;
    },
    get data() {
      return room.data;
    },
    attach(game, handlers) {
      of(game).handlers = handlers;
    },
    /** Run virtual time. */
    async advance(ms) {
      const end = now + ms;
      for (;;) {
        for (let i = 0; i < 6; i++) await null;
        let best = -1;
        for (let i = 0; i < queue.length; i++)
          if (queue[i].time <= end && (best < 0 || queue[i].time < queue[best].time || (queue[i].time === queue[best].time && queue[i].order < queue[best].order))) best = i;
        if (best < 0) break;
        const job = queue.splice(best, 1)[0];
        if (job.time <= now) { globalThis.__same = (globalThis.__same ?? 0) + 1; if (globalThis.__same > 200000) { console.log(String(job.fn).slice(0, 400)); throw Error('stuck at ' + now); } } else globalThis.__same = 0;
        now = Math.max(now, job.time);
        job.fn();
      }
      now = end;
      for (let i = 0; i < 6; i++) await null;
    },
    /** Advance until fn() is truthy. Throws after timeout ms of virtual time. */
    async until(fn, timeout = 10000, label = fn.toString().slice(0, 120)) {
      const end = now + timeout;
      for (;;) {
        const value = fn();
        if (value) return value;
        if (now >= end) throw Error('Timed out after ' + timeout + ' virtual ms: ' + label + (errors.length ? '\n' + errors.map((e) => e.error?.stack ?? e).slice(0, 3).join('\n') : ''));
        await api.advance(16);
      }
    },
    /** Move the clock without running timers, like a frozen or sleeping device. */
    freeze(ms) {
      now += ms;
    },
    async join(name) {
      if (room.members.size >= capacity) throw Error('Room is full');
      if (name) names[people.length] = name;
      const m = member(people.length);
      people.push(m);
      m.view = undefined;
      m.view = viewOf(m);
      refresh(m);
      publish(m);
      api.games.push(m.game);
      return m.game;
    },
    /** Leave through ONVO's menu. Like the real platform, a leaving host is NOT replaced: the room waits for them, then closes.
     * Use transfer() for a real host change. */
    leave(x, reason = 'left') {
      const m = of(x);
      if (room.host === m.id) {
        api.drop(m.id);
        m.solo = true;
      } else {
        m.inRoom = false;
        publish();
      }
      m.life++;
      m.online = true;
      m.soloSession++;
      m.leaveReason = reason;
      refresh(m);
    },
    /** The room ends for everyone, as after host_timeout. */
    close(reason = 'host_timeout') {
      room.hostReturnAt = undefined;
      for (const m of room.members.values()) {
        if (!m.inRoom) continue;
        Object.assign(m, { inRoom: false, online: true, solo: false, leaveReason: reason });
        m.life++;
        m.soloSession++;
      }
      for (const m of room.members.values()) at(now + lag(), () => refresh(m));
    },
    /** Connection lost. The seat stays reserved. */
    drop(x) {
      const m = of(x);
      m.life++;
      m.online = false;
      m.pendingMotion.clear();
      if (room.host === m.id) {
        room.hostReturnAt = Date.now() + graceMs;
        const deadline = (room.deadline = now + graceMs);
        at(deadline, () => room.hostReturnAt && room.deadline === deadline && api.close('host_timeout'));
      }
      publish(m);
      at(now + 30, () => refresh(m));
    },
    back(x) {
      const m = of(x);
      m.online = true;
      m.solo = false;
      m.life++;
      m.downAt = m.upAt = now;
      if (room.host === m.id) room.hostReturnAt = undefined;
      m.seenData = room.data ? copy(room.data) : null;
      m.seenVersion = room.version;
      publish(m);
      deliver(m, () => refresh(m));
    },
    /** The host pressed "Make host" on somebody. The only way a room changes its host. */
    transfer(x) {
      room.host = of(x).id;
      room.hostReturnAt = undefined;
      publish();
    },
    setNetwork(next) {
      ({ latency = latency, jitter = jitter, loss = loss, stall = stall } = next);
    },
    /** Throw if a handler failed or a payload was too large. */
    assertClean() {
      if (errors.length) throw errors[0].error instanceof Error ? errors[0].error : Error(JSON.stringify(errors[0]));
    },
  };
  return api;
}
