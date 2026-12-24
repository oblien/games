// OWNER: net. Local transport for testing co-op on one machine (same shape as mbLive.js, see transport.js):
// tabs talk over BroadcastChannel('archery-room-<code>'); the HOST tab also starts a dedicated module Worker
// (local-host.worker.js) that runs dist/rules.js at 20 Hz. The host tab is a client like any other.
// Options (for tools/net-test.mjs): { Channel, spawnHost(code, {seats, resources, hostCid}) -> {close()}, timers, cid, origin }.
import { makeCode } from './transport.js';

export function createLocalTransport(opts = {}) {
  const Channel = opts.Channel || (typeof BroadcastChannel !== 'undefined' ? BroadcastChannel : null);
  const T = opts.timers || { set: (f, ms) => setTimeout(f, ms), clear: id => clearTimeout(id), every: (f, ms) => setInterval(f, ms), stop: id => clearInterval(id) };
  const cid = opts.cid || 'c' + Math.random().toString(36).slice(2, 10);
  const spawnHost = opts.spawnHost || spawnWorkerHost;
  const L = { tick: new Set(), roster: new Set(), close: new Set() };
  const emit = (k, v) => { for (const f of [...L[k]]) { try { f(v); } catch (e) { console.error('[net] ' + k + ' listener failed', e); } } };
  let ch = null, code = null, seat = 0, seats = 0, host = null, name = null, pingT = 0, closed = true, lastRoster = null, pending = null;

  function open(c) {
    if (!Channel) throw Object.assign(new Error('BroadcastChannel is not available in this browser'), { reason: 'ROOM_UNREACHABLE' });
    if (!closed) shut('switch', false);
    code = c; closed = false; lastRoster = null; ch = new Channel('archery-room-' + c);
    ch.onmessage = ev => onMsg(ev.data);
  }
  function onMsg(m) {
    if (!m || closed) return;
    if (m.k === 'welcome' && m.cid === cid) {
      seat = m.seat; seats = m.seats;
      if (pending) { const p = pending; pending = null; p.resolve({ code, seat, seats, host: m.host }); }
    } else if (m.k === 'refuse' && m.cid === cid) {
      if (pending) { const p = pending; pending = null; p.reject(Object.assign(new Error('Room refused: ' + m.reason), { reason: m.reason })); }
      shut(m.reason, false);
    } else if (m.k === 'roster') {
      lastRoster = { room: code, seats: m.seats, mine: seat, started: m.started,
        present: m.present.map(p => ({ seat: p.seat, username: p.username, mine: p.cid === cid })), link: linkFor(code) };
      emit('roster', lastRoster);
    } else if (m.k === 'tick') {
      if (!seat) return;
      emit('tick', { t: m.t, tick: m.tick, dt: m.dt, seats: m.seats, waiting: m.waiting, view: m.views[seat] || null, done: m.done, error: m.error });
    } else if (m.k === 'close') shut(m.reason, true);
  }
  function hello(c, timeoutMs) {
    return new Promise((resolve, reject) => {
      const id = T.set(() => {
        if (!pending) return;
        pending = null; shut('not-found', false);
        reject(Object.assign(new Error('No room with the code ' + c), { reason: 'NOT_FOUND' }));
      }, timeoutMs);
      pending = { resolve: v => { T.clear(id); resolve(v); }, reject: e => { T.clear(id); reject(e); } };
      ch.postMessage({ k: 'hello', cid, name });
      pingT = T.every(() => { if (ch && !closed) ch.postMessage({ k: 'ping', cid }); }, 1000);
    });
  }
  function shut(reason, notify) {
    if (closed) return;
    closed = true; T.stop(pingT);
    if (host) { try { host.close(); } catch (e) {} host = null; }
    if (ch) { try { ch.close(); } catch (e) {} ch = null; }
    seat = 0;
    if (notify) emit('close', { code, reason });
  }
  const linkFor = c => (opts.origin !== undefined ? opts.origin : (typeof location !== 'undefined' ? location.origin + location.pathname : '')) + '?room=' + encodeURIComponent(c);

  return {
    kind: 'local', cid,
    setName(n) { name = n ? String(n).slice(0, 20) : null; }, // null -> the room calls you 'Player <seat>'
    /** Open a room (you host it, seat 1). Resolves { code, seat, seats, host:true, link }. */
    async create({ seats: n = 2, resources = {} } = {}) {
      const c = makeCode();
      open(c);
      try { host = await spawnHost(c, { seats: n, resources, hostCid: cid }); }
      catch (e) { shut('error', false); throw e; }
      const r = await hello(c, 4000);
      return { ...r, host: true, link: linkFor(c) };
    },
    /** Join a room by code. Rejects with reason NOT_FOUND after 2 s, ROOM_FULL when every seat is taken. */
    async join(c) {
      c = String(c || '').trim().toLowerCase();
      open(c);
      const r = await hello(c, 2000);
      return { ...r, host: false, link: linkFor(c) };
    },
    startNow() { if (!ch || !host) return false; ch.postMessage({ k: 'start', cid }); return true; },
    send(input) { if (ch && seat && !closed) ch.postMessage({ k: 'in', cid, input }); },
    onTick(f) { L.tick.add(f); return () => L.tick.delete(f); },
    onRoster(f) { L.roster.add(f); if (lastRoster) f(lastRoster); return () => L.roster.delete(f); },
    onClose(f) { L.close.add(f); return () => L.close.delete(f); },
    leave() { if (ch && !closed) ch.postMessage({ k: 'bye', cid }); shut('left', true); },
    info: () => ({ code, seat, seats, host: !!host, link: code ? linkFor(code) : null }),
  };
}

/** Browser: start the room Worker. Resolves once it listens (rejects with reason NOT_BUILT when dist/rules.js is missing). */
function spawnWorkerHost(code, { seats, resources, hostCid }) {
  return new Promise((resolve, reject) => {
    let w;
    try { w = new Worker(new URL('./local-host.worker.js', import.meta.url), { type: 'module' }); }
    catch (e) { reject(Object.assign(new Error('Could not start the room worker'), { reason: 'NOT_BUILT' })); return; }
    w.onerror = e => {
      try { w.terminate(); } catch (er) {}
      reject(Object.assign(new Error('Room worker failed (is dist/rules.js built? node tools/build-rules.mjs) ' + (e && e.message || '')), { reason: 'NOT_BUILT' }));
    };
    w.onmessage = ev => {
      if (!ev.data || ev.data.k !== 'ready') return;
      w.onerror = e => console.error('[net] room worker error', e && e.message);
      resolve({ close() { try { w.postMessage({ k: 'close' }); } catch (e) {} setTimeout(() => w.terminate(), 300); } });
    };
    w.postMessage({ k: 'open', code, seats, resources, hostCid });
  });
}

/** Local town (testing on one machine): every tab joins the room 'town' hosted by ONE SharedWorker
 *  (dist/town-host.js, built from town-host.sharedworker.js with no imports: some browsers block a SharedWorker's fetches), so tabs meet automatically and no tab owns the room. Same transport shape as above plus
 *  enter(name) -> Promise<{ code, seat, seats }>. Rejects with reason 'NO_SHARED_WORKER' where SharedWorker is missing
 *  (e.g. Android Chrome): the town then stays solo. opts.ensureHost (tests) replaces the SharedWorker start. */
export function createLocalTownTransport(opts = {}) {
  const base = createLocalTransport(opts);
  let sw = null;
  const ensureHost = opts.ensureHost || (() => new Promise((resolve, reject) => {
    if (sw) { resolve(); return; }
    if (typeof SharedWorker === 'undefined') { reject(Object.assign(new Error('SharedWorker is not available'), { reason: 'NO_SHARED_WORKER' })); return; }
    let w;
    try { w = new SharedWorker(new URL('../../dist/town-host.js', import.meta.url), { type: 'module', name: 'archery-world' }); }
    catch (e) { reject(Object.assign(new Error('Could not start the town worker'), { reason: 'NOT_BUILT' })); return; }
    const to = setTimeout(() => reject(Object.assign(new Error('Town worker did not answer'), { reason: 'NOT_BUILT' })), 4000);
    w.onerror = () => { clearTimeout(to); reject(Object.assign(new Error('Town worker failed (is dist/rules.js built?)'), { reason: 'NOT_BUILT' })); };
    w.port.onmessage = ev => {
      const m = ev.data || {};
      if (m.k === 'ready') { clearTimeout(to); sw = w; resolve(); }
      else if (m.k === 'fail') { clearTimeout(to); reject(Object.assign(new Error(m.message), { reason: 'NOT_BUILT' })); }
    };
    w.port.start();
  }));
  return {
    ...base, kind: 'local', town: true,
    async enter(name) { await ensureHost(); base.setName(name); return base.join('town'); },
  };
}
