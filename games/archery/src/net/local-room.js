// OWNER: net. The local room server: what Mindblown's room does, for testing co-op on one machine.
// No DOM, no timers of its own: the host Worker (local-host.worker.js) calls tick() at 20 Hz; tools/net-test.mjs drives
// it by hand with a mock channel and clock. It talks over a BroadcastChannel-like object ({ postMessage, onmessage }).
//
// Messages (all carry k = kind; cid = a client id, random per tab):
//   client -> room: hello {cid, name}   in {cid, input}   start {cid} (host only)   ping {cid}   bye {cid}
//   room -> client: welcome {cid, seat, seats, code, host}   refuse {cid, reason}   roster {present:[{seat, username, cid}], seats, started}
//                   tick {tick, t, dt, seats, waiting, views:{[seat]: view}, done}   close {reason}
// Rules (same as Mindblown): seats are numbered from 1; the match starts when every seat is connected (or the host
// sends start); only the last input per seat per tick is kept; a seat silent for ABSENT_MS is left out of `seats`
// (a bot plays it); its reservation is kept RESERVE_MS so the same tab gets the same seat back.
export const TICK_MS = 50, ABSENT_MS = 4000, RESERVE_MS = 60000;

// pool (optional): a public pool room like Mindblown's move({pool}) -- the town. It starts with the first seat (rules.init
// gets context.pool), late joiners are seated while it runs, and it has no host to close it (hostCid null).
export function createRoomHost({ code, seats, resources, rules, channel, now, hostCid, rng = Math.random, pool = null }) {
  const bySeat = new Map();   // seat -> { cid, name, last, gone }
  let inputs = {}, state = null, started = false, closed = false, tickN = 0, lastRoster = -1e9, lastT = now();
  const post = m => { if (!closed) channel.postMessage(m); };
  const seatOf = cid => { for (const [s, c] of bySeat) if (c.cid === cid) return s; return 0; };
  const connected = () => { const t = now(), out = []; for (const [s, c] of bySeat) if (!c.gone && t - c.last < ABSENT_MS) out.push(s); return out.sort((a, b) => a - b); };
  function roster() {
    lastRoster = now();
    const live = connected();
    post({ k: 'roster', code, seats, started, present: live.map(s => ({ seat: s, username: bySeat.get(s).name, cid: bySeat.get(s).cid })) });
  }
  function start() {
    if (started || closed) return false;
    started = true;
    state = rules.init(connected(), rng, { resources: resources || {}, pool });
    roster();
    return true;
  }
  function close(reason) { if (closed) return; post({ k: 'close', code, reason }); closed = true; }
  function handle(m) {
    if (!m || typeof m !== 'object' || closed) return;
    const t = now();
    if (m.k === 'hello') {
      let s = seatOf(m.cid);
      if (!s) {
        for (let i = 1; i <= seats; i++) {
          const c = bySeat.get(i);
          if (!c || (c.gone || t - c.last > RESERVE_MS)) { s = i; break; }
        }
      }
      if (!s) { post({ k: 'refuse', cid: m.cid, code, reason: 'ROOM_FULL' }); return; }
      bySeat.set(s, { cid: m.cid, name: String(m.name || 'Player ' + s).slice(0, 20), last: t, gone: false });
      post({ k: 'welcome', cid: m.cid, code, seat: s, seats, host: m.cid === hostCid, started });
      roster();
      if (!started && (pool || connected().length >= seats)) start();
      return;
    }
    const s = seatOf(m.cid); if (!s) return;
    const c = bySeat.get(s);
    const wasAway = c.gone || t - c.last >= ABSENT_MS;
    c.last = t;
    if (m.k === 'bye') { c.gone = true; if (hostCid && m.cid === hostCid) close('host-left'); else roster(); return; }
    if (wasAway) { c.gone = false; roster(); }
    if (m.k === 'in') inputs[s] = m.input;
    else if (m.k === 'start' && m.cid === hostCid) start();
  }
  /** One room tick (call every TICK_MS). Returns the done() result when the match ended this tick. */
  function tick() {
    if (closed) return null;
    const t = now();
    if (!started) { if (t - lastRoster > 1000) roster(); return null; }
    const live = connected();
    const dt = Math.round(t - lastT) || TICK_MS; lastT = t;
    let err = null;
    try { state = rules.step(state, inputs, dt, rng, live); } catch (e) { err = String(e && e.message || e); }
    inputs = {}; tickN++;
    const views = {};
    if (!err) for (const s of live) views[s] = rules.view(state, s);
    const done = err ? null : rules.done(state) || null;
    const waiting = rules.waiting ? rules.waiting(state, live) : [];
    post({ k: 'tick', code, tick: tickN, t, dt, seats: live, waiting, views, done, error: err || undefined });
    if (t - lastRoster > 1000) roster();
    if (done) close('over');
    return done;
  }
  return { handle, tick, start, close, isStarted: () => started, isClosed: () => closed, connected, state: () => state };
}
