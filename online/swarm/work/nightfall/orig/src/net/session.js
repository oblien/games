// One door to the room for everything on screen. Three ways to run the same rules behind it:
//   solo / host   net.js runs the rules here, every guest gets a sealed view (protocol.js)
//   guest         opens the own section of the host's frames
//   referee       an operator installed referee.mjs: the server runs the rules (snapshot.rulesOnly), this page only talks to '@rules'
// Owner: core.
import { createNet } from '../../../../shared/net.js';
import { NET } from '../data/config.js';
import { createRules } from '../sim/conductor.js';
import { encodeView, decodeView, encodeInput, decodeInput, sealViews, openView, sealInput, openInput } from './protocol.js';
import { newKeys, readKeys, toText, fromText, pressed, unpressed, squeeze, unsqueeze, chacha } from './seal.js';

/**
 * @typedef {object} Session
 * @property {object} handlers spread into what mount() returns
 * @property {'solo'|'host'|'guest'|'referee'} mode
 * @property {string} phase 'solo' | 'joining' | 'live' | 'reconnecting' | 'host-away'
 * @property {boolean} online @property {boolean} isHost
 * @property {string} me my seat id
 * @property {{id:string,index:number,name:string,connected:boolean,isHost:boolean}[]} players people in the room
 * @property {import('./protocol.js').Shared|null} shared @property {import('./protocol.js').Mine|null} mine
 * @property {() => number} time newest rule time, smooth @property {() => number} hostTime best guess of the rule time right now
 * @property {number} delay ms behind time() for smooth pictures @property {number} rtt
 * @property {string|undefined} leaveReason @property {number|null} hostReturnAt
 * @property {(seat:string) => string|undefined} nameOf the name this device shows for a seat
 * @property {(input:import('./protocol.js').Input) => void} input every frame, paced inside
 * @property {(name:string, data?:any) => Promise<any>} act resolves with the answer, rejects with Error(code), texts in data/strings.js
 * @property {any} [debug] host and solo only: the live state, for tests
 * @property {() => void} dispose
 */
/**
 * @param {any} game ONVO context @param {{onShared?:(shared:any, changed:string[])=>void, onMine?:(mine:any)=>void, onMotion?:(view:any, info:{time:number,local:boolean,reset:boolean})=>void,
 *   onEvent?:(name:string, data:any)=>void, onPhase?:(phase:string)=>void, onPlayers?:(players:any[])=>void}} on
 * @returns {Session}
 */
export function createSession(game, on = {}) {
  let door = null, disposed = false;
  const wanted = () => (game.snapshot.rulesOnly ? 'referee' : 'net');
  function choose() {
    const kind = wanted();
    if (door?.kind === kind) return;
    door?.dispose();
    door = kind === 'referee' ? refereeDoor(game, on) : netDoor(game, on);
    on.onPhase?.(door.phase);
  }
  choose();
  return {
    handlers: {
      change: () => (disposed ? undefined : (choose(), door.change())),
      signal: (from, data) => door.signal?.(from, data),
      event: (from, data) => door.event?.(from, data),
    },
    get mode() { return door.mode; },
    get phase() { return door.phase; },
    get online() { return game.snapshot.connection !== 'solo'; },
    get isHost() { return door.mode === 'solo' || game.snapshot.self === game.snapshot.host; },
    get me() { return game.snapshot.self; },
    get players() { return door.players; },
    get shared() { return door.shared; },
    get mine() { return door.mine; },
    get delay() { return door.delay; },
    get rtt() { return door.rtt; },
    get leaveReason() { return game.snapshot.connection === 'solo' ? game.snapshot.leaveReason : undefined; },
    get hostReturnAt() { return game.snapshot.hostReturnAt ?? null; },
    get debug() { return door.debug; },
    get net() { return door.net; },
    nameOf: (seat) => game.players?.find((p) => p.id === seat)?.displayName,
    time: () => door.time(),
    hostTime: () => door.hostTime(),
    input: (v) => door.input(v),
    act: (name, data) => door.act(name, data),
    dispose() {
      disposed = true;
      door.dispose();
    },
  };
}

// ---- host, guest, solo -----------------------------------------------------------------------------------------

const VAULT = 'undertow-lab';
function netDoor(game, on) {
  const random = game.env?.random;
  const bytes = (n) => (random ? Uint8Array.from({ length: n }, () => Math.floor(random() * 256)) : crypto.getRandomValues(new Uint8Array(n)));
  const rules = createRules({ seed: new Uint32Array(bytes(4).buffer)[0] });
  /** Host: seat id -> { text, down, up, last }. A new key after every (re)connect, because frame numbers start again on a reloaded page. */
  const keys = new Map();
  let frame = 0, inputFrame = 0, inputSent = '', inputText = '', guestKeys = null, guestKeyText = '', vault = null, room = null, net = null;

  const keyOf = (id) => {
    let k = keys.get(id);
    if (!k) {
      const text = newKeys(() => bytes(64));
      keys.set(id, (k = { text, ...readKeys(text), last: 0 }));
    }
    return k;
  };
  /** The key of the sealed checkpoint lives on this device only. */
  function ownVault() {
    if (vault && room === game.snapshot.roomId) return vault;
    room = game.snapshot.roomId;
    vault = new Uint32Array(bytes(32).buffer);
    Promise.resolve(game.storage?.set(VAULT, { room, key: toText(new Uint8Array(vault.buffer)) })).catch(() => {});
    return vault;
  }
  const lock = (key, nonce, data) => chacha(key, new Uint32Array([nonce, 0x6c616221, 0]), data);
  function openVault(saved, key) {
    const data = fromText(saved.z);
    return data && key ? unpressed(lock(key, saved.n, data)) : null;
  }
  const replace = (state, next) => {
    for (const k of Object.keys(state)) delete state[k];
    Object.assign(state, next);
  };
  function wake(state, saved, ctx) {
    state.round.frozen = true;
    const done = (row) => {
      if (net?.state !== state || !state.round.frozen) return;
      const key = row?.value?.room === game.snapshot.roomId ? fromText(row.value.key) : null;
      const full = key && openVault(saved, new Uint32Array(key.slice().buffer));
      if (full) {
        vault = new Uint32Array(key.slice().buffer);
        room = game.snapshot.roomId;
        replace(state, rules.unpack(full, ctx));
      }
      state.round.frozen = false;
      ctx.save();
    };
    Promise.race([Promise.resolve(game.storage?.get(VAULT)), new Promise((r) => (game.env?.later ?? setTimeout)(() => r(null), 3000))]).then(done, () => done(null));
    return state;
  }

  net = createNet(game, {
    tick: NET.tick, snapshotHz: NET.snapshotHz, inputHz: NET.inputHz, checkpointMs: NET.checkpointMs, privateReplies: true, neutral: null,
    init: (ctx) => rules.init(ctx),
    restore(saved, ctx) {
      if (saved?.h) {
        const full = unsqueeze(saved.h);
        if (full) return rules.unpack(full, ctx);
      }
      if (saved?.z && vault && room === game.snapshot.roomId) {
        const full = openVault(saved, vault);
        if (full) return rules.unpack(full, ctx);
      }
      const state = rules.reopen(saved?.o, ctx);
      return saved?.z ? wake(state, saved, ctx) : state;
    },
    checkpoint(state) {
      if (state.round.frozen) return undefined;
      const n = new Uint32Array(bytes(4).buffer)[0];
      return { o: rules.open(state), n, z: toText(lock(ownVault(), n, pressed(rules.pack(state)))) };
    },
    handover: (state) => ({ h: squeeze(rules.pack(state)) }),
    join(s, seat, ctx) {
      keys.delete(seat.id);
      rules.join(s, seat, ctx);
    },
    leave(s, seat, ctx) {
      keys.delete(seat.id);
      rules.leave(s, seat, ctx);
    },
    presence(s, seat, connected, ctx) {
      keys.delete(seat.id);
      rules.presence(s, seat, connected, ctx);
    },
    input(s, seat, raw) {
      if (typeof raw !== 'string') {
        if (seat.id === game.snapshot.self && raw) rules.input(s, seat.id, decodeInput(encodeInput(raw)));
        return undefined;
      }
      const key = keyOf(seat.id), got = openInput(raw, key.up);
      if (!got || got.frame <= key.last) return undefined;
      key.last = got.frame;
      rules.input(s, seat.id, got.input);
      return undefined;
    },
    action: (s, seat, name, data, ctx) => rules.action(s, seat, name, data, ctx),
    step: (s, dt, ctx) => rules.step(s, dt, ctx),
    snapshot(s, ctx) {
      const sections = [];
      for (const seat of ctx.seats) if (!seat.isBot && seat.connected && seat.id !== game.snapshot.self) sections.push({ index: seat.index, key: keyOf(seat.id).down, body: encodeView(rules.view(s, seat.id)) });
      return sections.length ? sealViews(sections, ++frame) : '';
    },
    shared: (s) => rules.shared(s),
    privateView: (s, seat) => (seat.id === game.snapshot.self ? rules.mine(s, seat.id) : { ...rules.mine(s, seat.id), key: keyOf(seat.id).text }),
    onSnapshot(data, info) {
      if (info.local) return net && on.onMotion?.(decodeView(encodeView(rules.view(net.state, game.snapshot.self))), info);
      if (!guestKeys || typeof data !== 'string') return;
      const view = openView(data, net.me?.index ?? 99, guestKeys.down);
      if (view) on.onMotion?.(view, info);
    },
    onShared: (shared, changed) => on.onShared?.(shared, changed),
    onPrivate(mine) {
      if (mine?.key && mine.key !== guestKeyText) {
        guestKeyText = mine.key;
        guestKeys = readKeys(mine.key);
        inputFrame = 0;
        inputSent = '';
      }
      on.onMine?.(mine);
    },
    onEvent: (name, data) => on.onEvent?.(name, data),
    onPhase: (phase) => on.onPhase?.(phase),
    onPlayers: (players) => on.onPlayers?.(players),
  });

  return {
    kind: 'net', net,
    get mode() { return net.phase === 'solo' ? 'solo' : net.isHost ? 'host' : 'guest'; },
    get phase() { return net.phase; },
    get players() { return net.players.filter((p) => !p.isBot); },
    get shared() { return net.shared?.round ? net.shared : null; },
    get mine() { return net.private ?? null; },
    get delay() { return net.delay; },
    get rtt() { return net.rtt; },
    get debug() { return net.isHost ? { rules, state: net.state, ctx: net.ctx } : undefined; },
    time: () => net.time(),
    hostTime: () => net.hostTime(),
    change: () => net.handlers.change(),
    signal: (from, data) => net.handlers.signal(from, data),
    event: (from, data) => net.handlers.event(from, data),
    act: (name, data) => net.act(name, data),
    input(v) {
      if (net.isHost) return net.sendInput(v);
      if (!guestKeys) return;
      // The same position gives the same text, so an idle guest costs only the heartbeat.
      const plain = toText(encodeInput(v));
      if (plain !== inputSent) (inputSent = plain), (inputText = sealInput(v, guestKeys.up, ++inputFrame));
      net.sendInput(inputText);
    },
    dispose: () => net.dispose(),
  };
}

// ---- referee ---------------------------------------------------------------------------------------------------
// Messages: to '@rules' {t:'h'} {t:'a',id,name,data} {t:'i',v}. Back: {t:'w',o,s,p,m} {t:'s',s,m} {t:'p',p} {t:'v',v,m} {t:'r',id,ok,result} {t:'e',name,data} {t:'o',o}

function refereeDoor(game, on) {
  const now = () => (game.env?.now ?? (() => performance.now()))();
  let shared = {}, mine = null, live = false, roster = [], offset = null, helloAt = -1e9, sentAt = 0, sentText = '', nextId = 1, reset = true, last = '';
  const waiting = new Map();
  const send = (data) => game.emit(data, '@rules');
  const status = () => {
    const c = game.snapshot.connection;
    return c === 'connected' ? (live ? 'live' : 'joining') : c;
  };
  const tell = () => status() !== last && ((last = status()), on.onPhase?.(last));
  function pump() {
    if (game.snapshot.connection !== 'connected') return void ((live = false), tell());
    if (!live && now() - helloAt > 1500) (helloAt = now()), send({ t: 'h' }).catch(() => {});
    for (const [id, w] of waiting) if (now() - w.at > 6000) waiting.delete(id), w.reject(Error('timeout'));
  }
  const stop = (game.env?.ticker ?? ((fn, ms) => ((t) => () => clearInterval(t))(setInterval(fn, ms))))(pump, 200);
  const clock = (m) => {
    const d = now() - m;
    offset = offset === null || Math.abs(d - offset) > 400 ? d : Math.min(offset + 0.5, d);
  };
  const seat = (row) => ({ id: row[0], index: row[1], name: game.players?.find((p) => p.id === row[0])?.displayName ?? 'Player ' + (row[1] + 1), connected: game.snapshot.players.includes(row[0]), isHost: row[0] === game.snapshot.host, isBot: false });
  pump();
  return {
    kind: 'referee', mode: 'referee',
    get phase() { return status(); },
    get players() { return roster.map(seat); },
    get shared() { return shared.round ? shared : null; },
    get mine() { return mine; },
    delay: 1000 / NET.refereeViewHz + 40, rtt: 0,
    time: () => (offset === null ? 0 : now() - offset),
    hostTime: () => (offset === null ? 0 : now() - offset),
    change() {
      if (game.snapshot.connection !== 'connected') live = false;
      tell();
      pump();
      on.onPlayers?.(roster.map(seat));
    },
    event(from, d) {
      if (from !== '@rules' || !d || typeof d !== 'object') return;
      if (d.m) clock(d.m);
      if (d.o) (roster = d.o), on.onPlayers?.(roster.map(seat));
      if (d.t === 'w') (shared = {}), (live = true), (reset = true);
      if (d.s) {
        for (const [k, v] of Object.entries(d.s)) v === null && k !== 'alarm' && k !== 'meet' && k !== 'run' ? delete shared[k] : (shared[k] = v);
        on.onShared?.(shared, Object.keys(d.s));
      }
      if (d.p) (mine = d.p), on.onMine?.(mine);
      if (d.v && live) {
        const body = fromText(d.v);
        if (body) on.onMotion?.(decodeView(body), { time: d.m, local: false, reset }), (reset = false);
      }
      if (d.t === 'e') on.onEvent?.(d.name, d.data);
      if (d.t === 'r' && waiting.has(d.id)) {
        const w = waiting.get(d.id);
        waiting.delete(d.id);
        d.ok ? w.resolve(d.result) : w.reject(Error(String(d.result)));
      }
      tell();
    },
    act(name, data) {
      const p = new Promise((resolve, reject) => {
        if (!live) return reject(Error('not_connected'));
        const id = nextId++;
        waiting.set(id, { resolve, reject, at: now() });
        send({ t: 'a', id, name, data }).catch((e) => (waiting.delete(id), reject(e)));
      });
      p.catch(() => {});
      return p;
    },
    input(v) {
      if (!live) return;
      const text = toText(encodeInput(v));
      if (text === sentText || now() - sentAt < 1000 / NET.refereeInputHz) return;
      sentText = text;
      sentAt = now();
      send({ t: 'i', v: text }).catch(() => (sentText = ''));
    },
    dispose() {
      stop();
      for (const w of waiting.values()) w.reject(Error('session_changed'));
      waiting.clear();
    },
  };
}
