// Host-authoritative netcode on top of the ONVO game context.
// One code path for solo, host and guest. The game supplies pure functions, this file does the plumbing.
// See docs/net.md for the guide.

/** Payload sizes that stay under ONVO's 2 KB motion and 8 KB event frames including every wrapper. */
export const LIMITS = Object.freeze({ snapshotBytes: 1700, inputBytes: 900, eventBytes: 7400, checkpointBytes: 7900 });
export const SEAT_COLORS = Object.freeze([
  '#ff5d5d', '#4aa8ff', '#ffd23f', '#5ed66b', '#c77dff', '#ff9a3d', '#3fe0d0', '#ff7ac6',
  '#a6e22e', '#8d9bff', '#f4f1de', '#b08968', '#00b894', '#e17055', '#74b9ff', '#fdcb6e',
]);
const BOT_NAMES = ['Pixel', 'Mochi', 'Biscuit', 'Ziggy', 'Pepper', 'Waffle', 'Comet', 'Noodle', 'Tango', 'Clover', 'Bumble', 'Sprout', 'Rocket', 'Maple', 'Domino', 'Fig'];
const DEFAULT_RATES = { playerHz: 15, roomHz: 120, playerEvents: 20, roomEvents: 160 };

const text = new TextEncoder();
const size = (s) => text.encode(s).length;
const copy = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const fail = (code) => Object.assign(new Error(code), { code });

/** Real clock and timers. Tests replace this through game.env. */
const browserEnv = {
  now: () => performance.now(),
  random: () => Math.random(),
  /** Calls fn about every ms, also in hidden tabs when a worker is allowed. */
  ticker(fn, ms) {
    const timer = setInterval(fn, ms);
    let worker, url;
    try {
      if (typeof __FORMAT__ !== 'undefined' && __FORMAT__ === 'script') throw 0;
      url = URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),' + ms + ')'], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = fn;
      worker.onerror = (e) => e.preventDefault?.();
    } catch {
      // The script format refuses workers. The interval above still runs, once a second in a hidden tab.
    }
    return () => {
      clearInterval(timer);
      worker?.terminate();
      if (url) URL.revokeObjectURL(url);
    };
  },
};

/** Token bucket that matches the server's refill, with a small margin. */
class Bucket {
  constructor(burst) {
    this.burst = this.tokens = burst;
    this.at = 0;
  }
  take(now, rate) {
    this.tokens = Math.min(this.burst, this.tokens + ((now - this.at) * rate) / 1000);
    this.at = now;
    if (this.tokens < 1) return false;
    this.tokens--;
    return true;
  }
}

/**
 * @typedef {{id:string,index:number,name:string,color:string,connected:boolean,isBot:boolean,isHost:boolean,country:string|null,owner:string|null}} Seat
 * @typedef {{tick:number,time:number,dt:number,seats:Seat[],input:(seat:Seat|string)=>any,broadcast:(name:string,data?:any)=>void,
 *   send:(seat:Seat|string,name:string,data?:any)=>void,seat:(id:string)=>Seat|undefined,addBot:(name?:string)=>Seat,removeBot:(id:string)=>void,
 *   save:()=>void,solo:boolean}} HostContext
 *
 * @typedef {object} NetOptions
 * @property {number} [tick=30] simulation steps per second on the authority
 * @property {number} [snapshotHz=15] wanted snapshots per second. The room's budget caps it
 * @property {number} [inputHz=15] wanted input frames per second from a guest. The room's budget caps it
 * @property {number} [checkpointMs=4000] minimum time between saved checkpoints
 * @property {number} [inputTimeoutMs=800] a silent player's input becomes `neutral` after this time
 * @property {any} [neutral=null] input of a player who is silent or has not sent anything
 * @property {boolean} [privateReplies=false] true: results of actions travel only to the player who acted. Needed with secrets
 * @property {(ctx:HostContext)=>any} init new state of a fresh room or solo game
 * @property {(saved:any, ctx:HostContext, last:{snapshot:any,shared:any})=>any} [restore] state from a checkpoint after a host change or reload
 * @property {(state:any)=>any} [checkpoint] JSON up to 7.9 KB, visible to EVERY player: no secrets
 * @property {boolean} [soloCheckpoint=false] also keep the checkpoint of a solo game on this device and continue from it next time
 * @property {(state:any,dt:number,ctx:HostContext)=>void} step one fixed simulation step
 * @property {(state:any,seat:Seat,input:any,ctx:HostContext)=>any} [input] validate a raw input. Return the accepted value, or undefined to ignore it
 * @property {(state:any,seat:Seat,name:string,data:any,ctx:HostContext)=>any} [action] reliable request. Return a result or throw Error(reason)
 * @property {(state:any,seat:Seat,dt:number,ctx:HostContext)=>any} [bot] input of a bot for this step
 * @property {(state:any,seat:Seat,ctx:HostContext)=>void} [join]
 * @property {(state:any,seat:Seat,ctx:HostContext)=>void} [leave] the seat is gone for good
 * @property {(state:any,seat:Seat,connected:boolean,ctx:HostContext)=>void} [presence] a reserved seat lost or regained its connection
 * @property {(state:any,ctx:HostContext)=>any} snapshot fast lossy public state, up to 1.7 KB of JSON. Must stand on its own
 * @property {(state:any,ctx:HostContext)=>object} [shared] slow reliable public state. Only changed top-level keys are sent
 * @property {(state:any,seat:Seat,ctx:HostContext)=>any} [privateView] reliable state for one player only, sent when it changes
 * @property {(state:any)=>any} [handover] complete state for a new host, sent privately to them when the host changes. Default: checkpoint(state).
 *   May contain secrets, the new host needs them. Up to 7 KB of JSON
 * @property {(state:any,seat:Seat,view:any,ctx:HostContext)=>void} [recover] after a host change every guest returns its last private view
 * @property {(data:any,info:{time:number,local:boolean,reset:boolean})=>void} [onSnapshot]
 * @property {(shared:any,changed:string[])=>void} [onShared]
 * @property {(view:any)=>void} [onPrivate]
 * @property {(name:string,data:any,info:{time:number})=>void} [onEvent]
 * @property {(phase:string,previous:string)=>void} [onPhase]
 * @property {(players:Seat[])=>void} [onPlayers]
 */

/**
 * Create the network layer. Call it synchronously inside mount and return net.handlers with your own handlers.
 * @param {any} game ONVO game context
 * @param {NetOptions} options
 */
export function createNet(game, options) {
  const env = { ...browserEnv, ...(game.env ?? {}) };
  const o = { tick: 30, snapshotHz: 15, inputHz: 15, checkpointMs: 4000, inputTimeoutMs: 800, neutral: null, privateReplies: false, ...options };
  const stepMs = 1000 / o.tick;

  let phase = 'joining';
  let authority = false; // this page runs the simulation
  let session = null,
    hostId = null;
  let state, epoch = 0, tick = 0, simTime = 0, acc = 0, lastPump = env.now();
  let disposed = false,
    reset = true;
  /** @type {Map<string, any>} */
  let seats = new Map();
  let shared = {},
    view,
    welcomed = false,
    lastSnapshot = null;

  // Authority side
  const inbox = new Map(); // seat id -> { n, at, value, p, results }
  let sharedText = new Map(),
    sharedRev = new Map(),
    sharedAt = 0,
    sharedDirty = true;
  let viewText = new Map(),
    viewAt = 0;
  let lane = newLane();
  const direct = new Map(); // seat id -> lane
  let snapshotNumber = 0,
    snapshotAt = 0,
    snapshotTick = -1,
    snapshotData,
    localTick = -1;
  let savedText = '',
    saving = false,
    saveAt = 0,
    saveNow = false,
    checkpointAt = 0;
  let localPresses = [];

  // Player side
  let inputNumber = 0,
    inputAt = 0,
    inputValue,
    inputText = '',
    inputSent = '';
  let pressNumber = 0,
    presses = [];
  const inputTimes = new Map();
  let actionNumber = Math.floor(env.random() * 1e8);
  const waiting = new Map();
  let actionQueue = [];
  let helloAt = -1e9,
    helloTries = 0;
  let lastSeen = { epoch: 0, n: -1 };
  let offset = null,
    offsets = [],
    rtt = 0,
    jitter = 0,
    lastArrival = 0;
  const revisions = new Map();

  const motion = new Bucket(2);
  // Event packets and saves share one budget that the server checks on arrival: a free room takes two at once, then one
  // every 50 ms. A connection that stalls delivers several at once. So packets are spaced, wider while some are refused,
  // and refused packets go first, in their old order.
  const resend = [];
  let eventAt = -1e9,
    gap = 0,
    sendNumber = 0,
    castTurn = false;
  // Every packet of the host is numbered, per receiver and for everybody. Guests apply them in this order.
  let castSent = 0;
  const directSent = new Map();
  let nextCast = 1,
    nextDirect = 1;
  const held = [];
  let handoverUntil = 0,
    oldHost = null;
  let backoff = 0;
  const stats = { steps: 0, dropped: 0, snapshotBytes: 0, snapshotMax: 0, snapshots: 0, inputs: 0, events: 0, retries: 0, checkpointBytes: 0, stepMs: 0, warnings: [] };

  // Callbacks usually read the variable that receives this function's result. Hold them back until it is assigned.
  let ready = false;
  const early = [];
  function tell(name, ...args) {
    if (ready) o[name]?.(...args);
    else early.push([name, args]);
  }

  const rates = () => game.snapshot.rates ?? DEFAULT_RATES;
  const warned = new Set();
  function warn(key, message) {
    if (warned.has(key)) return;
    warned.add(key);
    stats.warnings.push(message);
    console.warn('[net] ' + message);
  }
  function newLane() {
    return { shared: new Map(), events: [], replies: [], roster: false, view: false, welcome: false };
  }
  const busy = (l) => l.shared.size || l.events.length || l.replies.length || l.roster || l.view || l.welcome;

  // ---- seats -------------------------------------------------------------------------------------------------

  function makeSeat(id, index, bot) {
    const seat = {
      id,
      index,
      isBot: !!bot,
      botName: bot || null,
      get name() {
        return bot || game.players.find((p) => p.id === id)?.displayName || 'Player ' + (index + 1);
      },
      get color() {
        return SEAT_COLORS[index % SEAT_COLORS.length];
      },
      get country() {
        return game.snapshot.countries?.[id] ?? null;
      },
      get owner() {
        return game.snapshot.owners?.[id] ?? null;
      },
      get isHost() {
        return !bot && id === game.snapshot.host;
      },
      connected: true,
    };
    return seat;
  }
  function freeIndex() {
    const used = new Set([...seats.values()].map((s) => s.index));
    let i = 0;
    while (used.has(i)) i++;
    return i;
  }
  const roster = () => [...seats.values()].map((s) => [s.id, s.index, s.botName || 0]);
  const list = () => [...seats.values()].sort((a, b) => a.index - b.index);
  function readRoster(rows) {
    if (!Array.isArray(rows)) return;
    const next = new Map();
    for (const row of rows.slice(0, 64)) {
      if (!Array.isArray(row) || typeof row[0] !== 'string' || !Number.isInteger(row[1])) continue;
      const old = seats.get(row[0]);
      next.set(row[0], old && old.index === row[1] ? old : makeSeat(row[0], row[1], row[2] || null));
    }
    seats = next;
    refreshPresence();
    tell('onPlayers', list());
  }
  function refreshPresence() {
    const online = new Set(game.snapshot.players);
    let changed = false;
    for (const s of seats.values()) {
      const c = s.isBot || !game.snapshot.online || online.has(s.id);
      if (c !== s.connected) {
        s.connected = c;
        changed = true;
      }
    }
    return changed;
  }

  // ---- authority ---------------------------------------------------------------------------------------------

  const ctx = {
    get tick() {
      return tick;
    },
    get time() {
      return simTime;
    },
    dt: stepMs / 1000,
    get seats() {
      return list();
    },
    get solo() {
      return !game.snapshot.online;
    },
    seat: (id) => seats.get(id),
    input(seat) {
      const id = typeof seat === 'string' ? seat : seat.id;
      const box = inbox.get(id);
      if (!box || box.value === undefined) return o.neutral;
      if (!box.local && env.now() - box.at > o.inputTimeoutMs) return o.neutral;
      return box.value;
    },
    broadcast(name, data) {
      const row = [Math.round(simTime), name, data === undefined ? 0 : data];
      if (online()) lane.events.push(row);
      const local = copy(row);
      queueMicrotask(() => !disposed && tell('onEvent', local[1], local[2], { time: local[0] }));
    },
    send(seat, name, data) {
      const id = typeof seat === 'string' ? seat : seat.id;
      const row = [Math.round(simTime), name, data === undefined ? 0 : data];
      if (id === game.snapshot.self) {
        const local = copy(row);
        queueMicrotask(() => !disposed && tell('onEvent', local[1], local[2], { time: local[0] }));
      } else if (seats.has(id) && !seats.get(id).isBot) laneOf(id).events.push(row);
    },
    addBot(name) {
      const index = freeIndex();
      const id = 'bot-' + index;
      const taken = new Set([...seats.values()].map((s) => s.botName));
      const seat = makeSeat(id, index, name || BOT_NAMES.find((n) => !taken.has(n)) || 'Bot ' + index);
      seats.set(id, seat);
      rosterChanged();
      o.join?.(state, seat, ctx);
      return seat;
    },
    removeBot(id) {
      const seat = seats.get(id);
      if (!seat?.isBot) return;
      seats.delete(id);
      inbox.delete(id);
      o.leave?.(state, seat, ctx);
      rosterChanged();
    },
    save() {
      saveNow = true;
    },
  };
  const online = () => game.snapshot.connection === 'connected';
  function laneOf(id) {
    let l = direct.get(id);
    if (!l) direct.set(id, (l = newLane()));
    return l;
  }
  function rosterChanged() {
    lane.roster = true;
    sharedDirty = true;
    tell('onPlayers', list());
  }

  function start(saved) {
    authority = true;
    epoch = 1 + Math.floor(env.random() * 1e9);
    tick = 0;
    acc = 0;
    lastPump = env.now();
    inbox.clear();
    direct.clear();
    lane = newLane();
    sharedText = new Map();
    sharedRev = new Map();
    viewText = new Map();
    sharedDirty = true;
    snapshotTick = localTick = -1;
    snapshotData = undefined;
    localPresses = [];
    savedText = '';
    checkpointAt = env.now();
    const previous = { snapshot: lastSnapshot, shared: copy(shared) };
    const old = seats;
    seats = new Map();
    const rows = saved ? (saved.roster ?? []) : [];
    // Prefer the newest roster this page knows. A checkpoint can be a few seconds old.
    for (const row of old.size && saved ? [...old.values()].map((s) => [s.id, s.index, s.botName || 0]) : rows)
      seats.set(row[0], makeSeat(row[0], row[1], row[2] || null));
    simTime = saved ? Math.max(saved.time || 0, lastSnapshot ? lastSeen.time || 0 : 0) : 0;
    shared = {};
    revisions.clear();
    view = undefined;
    reset = true;
    const known = new Set(seats.keys());
    state = saved && o.restore ? o.restore(copy(saved.app), ctx, previous) : o.init(ctx);
    if (!saved || !o.restore) {
      seats = new Map([...seats].filter(([, s]) => s.isBot && false));
      known.clear();
    }
    syncSeats(known);
    welcomed = true;
    refreshShared(true);
    if (online()) {
      lane.roster = true;
      send({ t: 'n', e: epoch });
    }
    tell('onPlayers', list());
  }

  /** Bring the seat list in line with ONVO's roster. */
  function syncSeats(known = new Set(seats.keys())) {
    const view = game.snapshot;
    const ids = view.online ? view.seats : [view.self];
    let changed = false;
    for (const [id, seat] of [...seats])
      if (!seat.isBot && !ids.includes(id)) {
        seats.delete(id);
        inbox.delete(id);
        direct.delete(id);
        viewText.delete(id);
        o.leave?.(state, seat, ctx);
        changed = true;
      }
    for (const id of ids) {
      if (seats.has(id)) continue;
      const seat = makeSeat(id, freeIndex(), null);
      seat.connected = !view.online || view.players.includes(id);
      seats.set(id, seat);
      o.join?.(state, seat, ctx);
      if (id !== view.self) welcome(id);
      changed = true;
    }
    const before = new Map([...seats].map(([id, s]) => [id, s.connected]));
    if (refreshPresence()) {
      for (const [id, s] of seats)
        if (s.connected !== before.get(id)) {
          if (known.has(id)) o.presence?.(state, s, s.connected, ctx);
          if (s.connected && id !== view.self) welcome(id);
          if (!s.connected) inbox.delete(id);
        }
      changed = true;
    }
    if (changed) rosterChanged();
  }
  function welcome(id) {
    const l = laneOf(id);
    l.welcome = true;
    viewText.delete(id);
  }

  function runAction(seat, name, data) {
    if (typeof name !== 'string' || !o.action) throw fail('unknown_action');
    const result = o.action(state, seat, name, data, ctx);
    sharedDirty = true;
    return result === undefined ? null : result;
  }

  function stepOnce() {
    for (const [name, data] of localPresses.splice(0)) {
      const me = seats.get(game.snapshot.self);
      if (me) quietly(() => runAction(me, name, data));
    }
    if (o.bot)
      for (const s of seats.values())
        if (s.isBot) {
          const value = o.bot(state, s, stepMs / 1000, ctx);
          if (value !== undefined) inbox.set(s.id, { value, at: env.now(), local: true });
        }
    tick++;
    simTime += stepMs;
    o.step(state, stepMs / 1000, ctx);
    stats.steps++;
  }
  function quietly(fn) {
    try {
      return fn();
    } catch (e) {
      if (!e?.code && !(e instanceof Error && e.message && e.message.length < 60)) console.error(e);
      return undefined;
    }
  }

  function buildSnapshot() {
    if (snapshotTick !== tick || snapshotData === undefined) {
      snapshotData = o.snapshot(state, ctx);
      snapshotTick = tick;
    }
    return snapshotData;
  }

  function refreshShared(force) {
    if (!o.shared) return;
    const now = env.now();
    if (!force && !sharedDirty && now - sharedAt < 100) return;
    sharedAt = now;
    sharedDirty = false;
    const next = o.shared(state, ctx) ?? {};
    const changed = [];
    for (const key of new Set([...Object.keys(next), ...sharedText.keys()])) {
      const s = next[key] === undefined ? undefined : JSON.stringify(next[key]);
      if (s === sharedText.get(key)) continue;
      if (s === undefined) sharedText.delete(key);
      else sharedText.set(key, s);
      sharedRev.set(key, (sharedRev.get(key) ?? 0) + 1);
      changed.push(key);
      if (online()) lane.shared.set(key, true);
      if (s === undefined) delete shared[key];
      else shared[key] = JSON.parse(s);
    }
    if (changed.length) tell('onShared', shared, changed);
  }
  function refreshViews() {
    if (!o.privateView) return;
    const now = env.now();
    if (now - viewAt < 100) return;
    viewAt = now;
    for (const s of seats.values()) {
      if (s.isBot || !s.connected) continue;
      const value = o.privateView(state, s, ctx);
      const json = JSON.stringify(value === undefined ? null : value);
      if (viewText.get(s.id) === json) continue;
      viewText.set(s.id, json);
      if (s.id === game.snapshot.self) {
        view = JSON.parse(json);
        tell('onPrivate', view);
      } else laneOf(s.id).view = true;
    }
  }

  // ---- outgoing ----------------------------------------------------------------------------------------------

  /** Move as much of a lane as fits into one packet. */
  function pack(l, id) {
    const packet = { t: 'b', e: epoch, i: 0 };
    if (id) {
      packet.i = (directSent.get(id) ?? 0) + 1;
      packet.c = castSent;
      directSent.set(id, packet.i);
    } else packet.i = ++castSent;
    let room = LIMITS.eventBytes;
    const fits = (json) => {
      const n = size(json) + 8;
      if (n > room) return false;
      room -= n;
      return true;
    };
    if (l.welcome) {
      // Everything a joining or returning player needs. Shared keys follow in later packets when they do not fit.
      packet.w = 1;
      l.roster = l.view = true;
      // Nobody becomes live before they know their own secrets.
      const seat = seats.get(id);
      if (o.privateView && seat) viewText.set(id, JSON.stringify(o.privateView(state, seat, ctx) ?? null));
      for (const key of sharedText.keys()) l.shared.set(key, true);
      l.welcome = false;
    }
    if (l.roster) {
      const rows = roster();
      if (fits(JSON.stringify(rows))) {
        packet.o = rows;
        l.roster = false;
      }
    }
    if (l.view) {
      const json = viewText.get(id);
      if (json === undefined) l.view = false;
      else if (fits(json)) {
        packet.v = JSON.parse(json);
        l.view = false;
      } else if (size(json) > LIMITS.eventBytes - 200) {
        warn('view', 'privateView is larger than ' + LIMITS.eventBytes + ' bytes and cannot be sent');
        l.view = false;
      }
    }
    while (l.replies.length && fits(JSON.stringify(l.replies[0]))) (packet.r ??= []).push(l.replies.shift());
    for (const key of [...l.shared.keys()]) {
      const json = sharedText.get(key);
      if (json !== undefined && size(json) > LIMITS.eventBytes - 200) {
        warn('shared:' + key, 'shared key "' + key + '" is ' + size(json) + ' bytes and cannot be sent. Split it');
        l.shared.delete(key);
        continue;
      }
      if (!fits((json ?? '') + key)) break;
      (packet.s ??= {})[key] = json === undefined ? [sharedRev.get(key)] : [sharedRev.get(key), JSON.parse(json)];
      l.shared.delete(key);
    }
    while (l.events.length) {
      const json = JSON.stringify(l.events[0]);
      if (size(json) > LIMITS.eventBytes - 200) {
        warn('event', 'event "' + l.events[0][1] + '" is too large and was dropped');
        l.events.shift();
        continue;
      }
      if (!fits(json)) break;
      (packet.m ??= []).push(l.events.shift());
    }
    return packet;
  }

  const emitGap = () => Math.max(gap, 1000 / (rates().playerEvents * 0.9));
  const mayEmit = (now) => now >= backoff && now - eventAt >= emitGap();
  function refused(now) {
    stats.retries++;
    gap = Math.min(300, Math.max(emitGap() * 1.35, 1600 / rates().playerEvents));
    backoff = now + 100;
  }

  /** Reliable: refused or lost packets are sent again until the session ends. */
  function send(packet, to) {
    emit({ packet, to, n: ++sendNumber, at: env.now(), session });
  }
  function emit(job) {
    eventAt = env.now();
    stats.events++;
    game.emit(job.packet, job.to).then(
      () => (gap *= 0.985),
      (error) => {
        if (disposed || session !== job.session || !['rate_limited', 'timeout', 'busy'].includes(error?.code)) return;
        refused(env.now());
        resend.push(job);
        resend.sort((a, b) => a.n - b.n);
      },
    );
  }

  function flushEvents(now) {
    if (!online()) return;
    while (resend.length && (resend[0].session !== session || now - resend[0].at > 15000)) resend.shift();
    if (!mayEmit(now)) return;
    if (resend.length) return emit(resend.shift());
    if (authority) {
      const others = game.snapshot.players.length > 1;
      if (!others) {
        lane = newLane();
        direct.clear();
        return;
      }
      // Everybody's lane and the lanes of single players take turns, so a busy game cannot lock out somebody who joins.
      const single = [...direct].find(([id, l]) => busy(l) && seats.get(id)?.connected);
      if (busy(lane) && !(single && castTurn)) {
        castTurn = true;
        send(pack(lane, null));
      } else if (single) {
        castTurn = false;
        direct.delete(single[0]);
        direct.set(single[0], single[1]);
        send(pack(single[1], single[0]), single[0]);
      }
    } else if (actionQueue.length && welcomed) {
      const batch = [];
      let room = LIMITS.eventBytes;
      while (actionQueue.length) {
        const n = size(JSON.stringify(actionQueue[0])) + 2;
        if (n > room && batch.length) break;
        room -= n;
        batch.push(actionQueue.shift());
      }
      send({ t: 'a', q: batch }, hostId);
    }
  }

  function flushMotion(now) {
    if (!online()) return;
    const r = rates();
    const connected = Math.max(1, game.snapshot.players.length);
    if (authority) {
      if (connected < 2) return;
      const hz = Math.min(o.snapshotHz, r.playerHz);
      if (now - snapshotAt < 1000 / hz - 2 || !motion.take(now, r.playerHz)) return;
      snapshotAt = Math.max(snapshotAt + 1000 / hz, now - 1000 / hz);
      const acks = [];
      for (const [id, box] of inbox) {
        if (!box.fresh || !seats.has(id)) continue;
        box.fresh = false;
        acks.push(seats.get(id).index, box.n, box.p, Math.round(now - box.at));
      }
      const frame = { t: 's', e: epoch, n: ++snapshotNumber, m: Math.round(simTime), d: buildSnapshot() };
      if (acks.length) frame.a = acks;
      const bytes = size(JSON.stringify(frame));
      stats.snapshotBytes += (bytes - stats.snapshotBytes) * (stats.snapshots ? 0.05 : 1);
      stats.snapshotMax = Math.max(stats.snapshotMax, bytes);
      stats.snapshots++;
      if (bytes > LIMITS.snapshotBytes + 200)
        return warn('snapshot', 'snapshot is ' + bytes + ' bytes, over the ' + LIMITS.snapshotBytes + ' limit, and was not sent. Pack it or move slow data to shared()');
      if (bytes > LIMITS.snapshotBytes) warn('snapshot-size', 'snapshot is ' + bytes + ' bytes, close to the hard limit');
      game.signal(frame);
      return;
    }
    if (!welcomed || inputValue === undefined) return;
    // The host keeps its full rate. Guests share what is left of the room budget.
    const hz = Math.max(4, Math.min(o.inputHz, r.playerHz, (r.roomHz * 0.95 - Math.min(o.snapshotHz, r.playerHz)) / Math.max(1, connected - 1)));
    const changed = inputText !== inputSent || presses.length;
    // An idle player still sends a few frames per second, as a heartbeat and for the clock.
    if (now - inputAt < (changed ? 1000 / hz : 250) - 2 || !motion.take(now, r.playerHz)) return;
    inputAt = Math.max(inputAt + 1000 / hz, now - 1000 / hz);
    const n = ++inputNumber;
    inputTimes.set(n, now);
    if (inputTimes.size > 60) inputTimes.delete(inputTimes.keys().next().value);
    const frame = { t: 'i', n, d: inputValue };
    if (presses.length) frame.p = presses.slice(0, 8);
    inputSent = inputText;
    stats.inputs++;
    game.signal(frame);
  }

  function flushCheckpoint(now) {
    if (!authority || !o.checkpoint || saving || !(online() || (o.soloCheckpoint && ctx.solo))) return;
    if (!saveNow && now - checkpointAt < o.checkpointMs) return;
    if (saveNow && now - saveAt < 700) return;
    // A save costs one event of the same budget.
    if (online() && !mayEmit(now)) return;
    checkpointAt = saveAt = now;
    saveNow = false;
    const app = o.checkpoint(state, ctx);
    if (app === undefined) return;
    const body = JSON.stringify({ app, roster: roster() });
    if (body === savedText) return;
    const bytes = size(body);
    stats.checkpointBytes = bytes;
    if (bytes > LIMITS.checkpointBytes) return warn('checkpoint', 'checkpoint is ' + bytes + ' bytes, over ' + LIMITS.checkpointBytes + ', and was not saved');
    saving = true;
    if (online()) eventAt = now;
    const from = session;
    game.save({ net: 1, time: Math.round(simTime), ...JSON.parse(body) }).then(
      () => {
        saving = false;
        if (session === from) savedText = body;
      },
      (error) => {
        saving = false;
        if (error?.code === 'rate_limited') refused(env.now());
        saveNow = session === from && authority;
      },
    );
  }

  // ---- main loop ---------------------------------------------------------------------------------------------

  function pump() {
    if (disposed) return;
    const now = env.now();
    if (handoverUntil && now > handoverUntil) takeOver(null);
    const live = phase === 'solo' || phase === 'live';
    if (authority && live) {
      acc += Math.min(now - lastPump, 1500);
      const began = env.now();
      let n = 0;
      while (acc >= stepMs) {
        stepOnce();
        acc -= stepMs;
        n++;
        // A device that cannot keep up slows down instead of freezing.
        if (env.now() - began > 120) {
          stats.dropped += Math.floor(acc / stepMs);
          acc = 0;
        }
      }
      if (n) stats.stepMs += ((env.now() - began) / n - stats.stepMs) * 0.1;
      if (n || sharedDirty) refreshShared();
      if (n) refreshViews();
      if (n && localTick !== tick) {
        localTick = tick;
        const data = copy(buildSnapshot());
        tell('onSnapshot', data, { time: simTime, local: true, reset });
        reset = false;
      }
    }
    lastPump = now;
    if (!authority && phase !== 'solo' && online() && !welcomed && now - helloAt > (helloTries < 3 ? 700 : 2000)) hello(now);
    for (const [id, w] of waiting)
      if (now - w.at > 1500) {
        if (++w.tries > 5) {
          waiting.delete(id);
          w.reject(fail('timeout'));
        } else {
          w.at = now;
          actionQueue.push(w.row);
        }
      }
    if (held.length) unblock(now);
    flushMotion(now);
    flushCheckpoint(now); // before events, or a busy game would never save
    flushEvents(now);
  }
  function hello(now) {
    helloAt = now;
    helloTries++;
    send({ t: 'h', ...(view === undefined ? {} : { v: view }) }, hostId);
  }

  // ---- incoming ----------------------------------------------------------------------------------------------

  function onSignal(from, data) {
    if (disposed || !data || typeof data !== 'object') return;
    if (data.t === 's' && !authority && from === hostId) return readSnapshot(data);
    if (data.t === 'i' && authority) return readInput(from, data);
  }
  function readInput(from, data) {
    const seat = seats.get(from);
    if (!seat || !Number.isInteger(data.n)) return;
    let box = inbox.get(from);
    if (!box) inbox.set(from, (box = { n: 0, p: 0, at: 0, value: undefined, fresh: false }));
    // A reloaded page starts counting again. Accept it once the old numbers are clearly gone.
    if (data.n <= box.n && !(data.n < box.n - 30)) return;
    if (data.n < box.n) box.p = 0;
    box.n = data.n;
    box.at = env.now();
    box.fresh = true;
    if (Array.isArray(data.p))
      for (const row of data.p.slice(0, 8)) {
        if (!Array.isArray(row) || !Number.isInteger(row[0]) || row[0] <= box.p || typeof row[1] !== 'string') continue;
        box.p = row[0];
        quietly(() => runAction(seat, row[1], row[2]));
      }
    const value = o.input ? quietly(() => o.input(state, seat, data.d, ctx)) : data.d;
    if (value !== undefined) box.value = value;
  }

  function readSnapshot(data) {
    if (!Number.isInteger(data.n) || !Number.isFinite(data.m)) return;
    const now = env.now();
    if (data.e !== lastSeen.epoch) {
      lastSeen = { epoch: data.e, n: -1 };
      offsets = [];
      offset = null;
      reset = true;
      if (welcomed && data.e !== epoch) {
        // The host restarted. Its roster and shared state may differ from ours.
        welcomed = false;
        helloTries = 0;
        helloAt = -1e9;
        setPhase();
      }
    }
    if (data.n <= lastSeen.n) return;
    const gap = now - lastArrival,
      expected = data.m - (lastSeen.time ?? data.m);
    if (lastArrival && gap < 1000) jitter += (Math.abs(gap - expected) - jitter) * 0.08;
    lastArrival = now;
    lastSeen.n = data.n;
    lastSeen.time = data.m;
    // The smallest delay seen recently is the best estimate of the clock difference.
    offsets.push(now - data.m);
    if (offsets.length > 45) offsets.shift();
    const best = Math.min(...offsets);
    offset = offset === null || Math.abs(best - offset) > 400 ? best : offset + (best - offset) * 0.15;
    const me = seats.get(game.snapshot.self)?.index;
    if (Array.isArray(data.a) && me !== undefined)
      for (let i = 0; i + 3 < data.a.length; i += 4)
        if (data.a[i] === me) {
          const sent = inputTimes.get(data.a[i + 1]);
          if (sent !== undefined) {
            const sample = Math.max(0, now - sent - data.a[i + 3]);
            rtt = rtt ? rtt + (sample - rtt) * 0.15 : sample;
          }
          presses = presses.filter((p) => p[0] > data.a[i + 2]);
        }
    lastSnapshot = data.d;
    if (!welcomed) return;
    tell('onSnapshot', data.d, { time: data.m, local: false, reset });
    reset = false;
  }

  function takeOver(packet) {
    handoverUntil = 0;
    const v = game.snapshot;
    const saved = packet ? { app: packet.app, roster: packet.o, time: packet.m } : v.data && v.data.net === 1 ? v.data : null;
    start(saved ?? (lastSnapshot && o.restore ? { app: null, roster: [], time: 0 } : null));
    ctx.save();
    setPhase();
  }

  function onEvent(from, data) {
    if (disposed || !data || typeof data !== 'object') return;
    if (authority) {
      const seat = seats.get(from);
      if (!seat) return;
      if (data.t === 'h') {
        if (data.v !== undefined && o.recover) quietly(() => o.recover(state, seat, data.v, ctx));
        return welcome(from);
      }
      if (data.t === 'a' && Array.isArray(data.q))
        for (const row of data.q.slice(0, 24)) if (Array.isArray(row) && Number.isInteger(row[0])) answer(seat, row);
      return;
    }
    // The previous host hands over its exact state.
    if (data.t === 'x' && handoverUntil && from === oldHost && data.app !== undefined) return takeOver(data);
    if (from !== hostId) return;
    if (data.t === 'n') {
      // A new authority introduced itself.
      welcomed = false;
      helloTries = 0;
      helloAt = -1e9;
      setPhase();
      return;
    }
    if (data.t !== 'b' || !Number.isInteger(data.i)) return;
    if (accept(data)) drain();
    else if (held.length < 120) held.push({ data, at: env.now() });
  }

  /** Apply a packet of the host if it is its turn. Returns false when an earlier one is still missing. */
  function accept(data) {
    const single = data.c !== undefined;
    if (data.w && (!welcomed || data.e !== epoch)) {
      // A welcome contains everything up to now.
      nextDirect = data.i;
      nextCast = data.c + 1;
    } else {
      if (!welcomed) return false;
      if (data.e !== epoch || data.i < (single ? nextDirect : nextCast)) return true; // another world, or a copy
      if (single ? data.i > nextDirect || data.c >= nextCast : data.i > nextCast) return false;
    }
    if (single) nextDirect = data.i + 1;
    else nextCast = data.i + 1;
    apply(data);
    return true;
  }
  function drain() {
    for (let i = 0; i < held.length; i++)
      if (accept(held[i].data)) {
        held.splice(i, 1);
        i = -1;
      }
  }
  /** A packet that does not come within two seconds is skipped. */
  function unblock(now) {
    const { data, at } = held[0];
    if (!welcomed || now - at < 2000) return;
    const casts = held.filter((h) => h.data.c === undefined && h.data.e === epoch).map((h) => h.data.i);
    const first = casts.length ? Math.min(...casts) : Infinity;
    if (data.c === undefined || first <= data.c) nextCast = Math.max(nextCast, first);
    else if (data.c >= nextCast) nextCast = data.c + 1;
    else nextDirect = data.i;
    drain();
  }

  function apply(data) {
    if (data.w) {
      if (data.e !== epoch) {
        revisions.clear();
        shared = {};
      }
      epoch = data.e;
    }
    if (data.o) readRoster(data.o);
    if (data.v !== undefined) view = data.v;
    const changed = [];
    if (data.s && typeof data.s === 'object')
      for (const [key, row] of Object.entries(data.s)) {
        if (!Array.isArray(row) || (revisions.get(key) ?? 0) >= row[0]) continue;
        revisions.set(key, row[0]);
        if (row.length < 2) delete shared[key];
        else shared[key] = row[1];
        changed.push(key);
      }
    if (data.w && !welcomed) {
      welcomed = true;
      reset = true;
      setPhase();
    }
    if (changed.length) tell('onShared', shared, changed);
    if (data.v !== undefined) tell('onPrivate', view);
    const me = seats.get(game.snapshot.self)?.index;
    if (Array.isArray(data.r))
      for (const [index, id, ok, result] of data.r)
        if (index === me && waiting.has(id)) {
          const w = waiting.get(id);
          waiting.delete(id);
          if (ok) w.resolve(result);
          else w.reject(fail(String(result)));
        }
    if (Array.isArray(data.m)) for (const [time, name, value] of data.m) tell('onEvent', name, value, { time });
  }
  function answer(seat, [id, name, data]) {
    let box = inbox.get(seat.id);
    if (!box) inbox.set(seat.id, (box = { n: 0, p: 0, at: 0, value: undefined, fresh: false }));
    box.results ??= new Map();
    let row = box.results.get(id);
    if (!row) {
      try {
        row = [seat.index, id, 1, runAction(seat, name, data)];
      } catch (e) {
        if (!(e instanceof Error) || e instanceof TypeError || e instanceof ReferenceError || e instanceof RangeError) console.error(e);
        row = [seat.index, id, 0, String(e?.message || 'failed').slice(0, 120)];
      }
      box.results.set(id, row);
      if (box.results.size > 64) box.results.delete(box.results.keys().next().value);
    }
    (o.privateReplies ? laneOf(seat.id) : lane).replies.push(row);
  }

  // ---- connection --------------------------------------------------------------------------------------------

  function setPhase() {
    const v = game.snapshot;
    let next;
    if (v.connection === 'solo') next = 'solo';
    else if (v.connection === 'joining') next = 'joining';
    else if (v.connection === 'reconnecting') next = 'reconnecting';
    else if (!authority && (v.hostReturnAt || !v.players.includes(v.host))) next = 'host-away';
    else next = authority || welcomed ? 'live' : 'joining';
    if (next === phase) return;
    const previous = phase;
    phase = next;
    acc = 0;
    lastPump = env.now();
    tell('onPhase', next, previous);
  }
  function clearPlayer(reason) {
    for (const w of waiting.values()) w.reject(fail(reason));
    waiting.clear();
    actionQueue = [];
    presses = [];
    inputTimes.clear();
    offset = null;
    offsets = [];
    lastArrival = 0;
  }
  function follow() {
    const v = game.snapshot;
    const sameRoom = session === v.session;
    const solo = v.connection === 'solo';
    const mine = solo || (v.connection === 'connected' && v.self === v.host);
    if (!sameRoom) {
      session = v.session;
      hostId = v.host;
      clearPlayer('session_changed');
      authority = false;
      welcomed = false;
      seats = new Map();
      shared = {};
      revisions.clear();
      held.length = resend.length = 0;
      gap = backoff = 0;
      view = undefined;
      lastSnapshot = null;
      lastSeen = { epoch: 0, n: -1 };
      helloTries = 0;
      helloAt = -1e9;
      reset = true;
      inputNumber = 0;
      inputSent = '';
      handoverUntil = 0;
    }
    if (v.connection === 'joining') return setPhase();
    if (mine && !authority && handoverUntil) return setPhase();
    if (mine && !authority) {
      clearPlayer('host_changed');
      // The old host is normally still here and sends its exact state in a moment.
      if (sameRoom && hostId !== v.host && v.players.includes(hostId)) {
        oldHost = hostId;
        hostId = v.host;
        welcomed = false;
        handoverUntil = env.now() + 1200;
        return setPhase();
      }
      hostId = v.host;
      const saved = v.data && v.data.net === 1 ? v.data : null;
      start(saved ?? (sameRoom && lastSnapshot && o.restore ? { app: null, roster: [], time: 0 } : null));
    } else if (!mine && v.connection === 'connected' && (authority || hostId !== v.host)) {
      // Someone else runs the room now.
      if (authority && (o.handover || o.checkpoint)) {
        const app = (o.handover ?? o.checkpoint)(state, ctx);
        const packet = { t: 'x', m: Math.round(simTime), o: roster(), app };
        if (app !== undefined && size(JSON.stringify(packet)) <= LIMITS.eventBytes) send(packet, v.host);
        else warn('handover', 'handover state is too large, the new host starts from the last checkpoint');
      }
      authority = false;
      hostId = v.host;
      welcomed = false;
      helloTries = 0;
      helloAt = -1e9;
      clearPlayer('host_changed');
    } else if (authority && v.connection === 'connected') syncSeats();
    else if (!authority) {
      if (refreshPresence()) tell('onPlayers', list());
      if (v.connection === 'reconnecting') {
        welcomed = false;
        helloTries = 0;
        helloAt = -1e9;
      }
    }
    setPhase();
  }

  const stop = env.ticker(pump, Math.max(8, Math.min(16, stepMs / 2)));

  const net = {
    /** Merge into the object you return from mount: return { ...net.handlers, viewport, focus, sound } */
    handlers: {
      change() {
        if (!disposed) follow();
      },
      signal: onSignal,
      event: onEvent,
    },
    /** 'solo' | 'joining' | 'live' | 'reconnecting' | 'host-away' */
    get phase() {
      return phase;
    },
    /** True on the page that runs the simulation, including solo. */
    get isHost() {
      return authority;
    },
    get online() {
      return game.snapshot.connection !== 'solo';
    },
    /** @returns {Seat|undefined} your seat. Undefined until the host has welcomed you */
    get me() {
      return seats.get(game.snapshot.self);
    },
    /** @returns {Seat[]} people and bots ordered by index */
    get players() {
      return list();
    },
    player: (id) => seats.get(id),
    byIndex: (index) => [...seats.values()].find((s) => s.index === index),
    /** Latest reliable public state, merged from shared(). */
    get shared() {
      return shared;
    },
    /** Latest private state for this player. */
    get private() {
      return view;
    },
    /** Authority only: the live simulation state. Rendering should use snapshots instead. */
    get state() {
      return authority ? state : undefined;
    },
    /** Continuous input. Call every frame. Only the newest value counts. */
    sendInput(value) {
      inputValue = value;
      inputText = JSON.stringify(value);
      if (authority) {
        const me = seats.get(game.snapshot.self);
        if (!me) return;
        const accepted = o.input ? quietly(() => o.input(state, me, JSON.parse(inputText), ctx)) : JSON.parse(inputText);
        if (accepted !== undefined) inbox.set(me.id, { value: accepted, at: env.now(), local: true });
      } else if (size(inputText) > LIMITS.inputBytes) warn('input', 'input is over ' + LIMITS.inputBytes + ' bytes');
    },
    /** One-shot button (jump, shoot, dash). Travels with the next input frame, repeated until received, no reply. */
    press(name, data) {
      if (authority) localPresses.push([name, copy(data)]);
      else if (phase === 'live') {
        presses.push(data === undefined ? [++pressNumber, name] : [++pressNumber, name, data]);
        if (presses.length > 16) presses.shift();
        inputAt = Math.min(inputAt, env.now() - 40);
      }
    },
    /** Reliable request to the host. Resolves with the result of action(), rejects with its reason. */
    act(name, data) {
      let promise;
      if (authority) {
        promise = new Promise((resolve, reject) => {
          const me = seats.get(game.snapshot.self);
          try {
            if (!me) throw fail('not_ready');
            const result = copy(runAction(me, name, copy(data)));
            queueMicrotask(() => resolve(result));
          } catch (e) {
            reject(e);
          }
        });
      } else if (phase !== 'live') promise = Promise.reject(fail(phase === 'host-away' ? 'host_away' : 'not_connected'));
      else
        promise = new Promise((resolve, reject) => {
          const id = ++actionNumber;
          const row = data === undefined ? [id, name] : [id, name, data];
          waiting.set(id, { resolve, reject, row, at: env.now(), tries: 0 });
          actionQueue.push(row);
          flushEvents(env.now());
        });
      // An ignored refusal must not show up as an uncaught error.
      promise.catch(() => {});
      return promise;
    },
    /** Newest known simulation time in ms, advancing smoothly. Compare with info.time and times inside your state. */
    time() {
      if (authority) return simTime + Math.min(stepMs, phase === 'live' || phase === 'solo' ? env.now() - lastPump + acc : 0);
      return offset === null ? 0 : env.now() - offset;
    },
    /** Best guess of the host's simulation time right now, including the trip of the message. */
    hostTime() {
      return net.time() + (authority ? 0 : rtt / 2);
    },
    /** Suggested interpolation delay in ms: hides snapshot spacing and jitter. */
    get delay() {
      if (authority) return stepMs * 1.5;
      const hz = Math.min(o.snapshotHz, rates().playerHz);
      return Math.min(280, 1000 / hz + 25 + jitter * 2);
    },
    get rtt() {
      return Math.round(rtt);
    },
    /** Why the last room ended, for example 'host_timeout'. Undefined while everything is fine. */
    get leaveReason() {
      return game.snapshot.connection === 'solo' ? game.snapshot.leaveReason : undefined;
    },
    /** Host only: host context for menus and tools that act outside step/action. */
    ctx,
    stats,
    /** Optional: call from your animation frame to step with the display instead of the timer. */
    pump,
    dispose() {
      if (disposed) return;
      disposed = true;
      clearPlayer('disposed');
      stop();
    },
  };
  phase = '';
  follow();
  if (!phase) setPhase();
  if (typeof window !== 'undefined' && window.__QA__) window.__net = net;
  queueMicrotask(() => {
    ready = true;
    if (!disposed) for (const [name, args] of early.splice(0)) o[name]?.(...args);
  });
  return net;
}
