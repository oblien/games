// localroom.js: the rules (src/sim) run in the page, for offline play.
//
// It hands out the same channel a mindblown room does ({ seat, room, send, on, close }), calls
// step 20 times a second of GAME time and gives the page what view returns, passed through JSON
// exactly as a network would. So the page cannot tell an offline match from an online one, and
// the offline match is a test of the online one.
//
// The page drives it: call update(dtMs) once a frame. A hidden tab stops calling, so the match
// stands still, which is what pausing an offline match means.

const TICK_MS = 50;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// rules: the module (or object) with init, step, view, done and optionally waiting.
// opts:
//   pool       the map id handed to init as context.pool
//   local      offline-only settings handed to init as context.local ({ teamSize, botSkill, endless, ... })
//   username   shown for seat 1
//   seed       makes a match repeatable
//   lagMs, loss   pretend connection: delay each way in ms, share of inputs and ticks dropped (0..1)
//   strict     save and restore the state through JSON every tick (what the host may do at any time)
export function createLocalRoom(rules, opts) {
  const o = opts || {};
  const seed = (o.seed !== undefined && o.seed !== null) ? (o.seed | 0) : ((Date.now() ^ (Math.random() * 0x7fffffff)) | 0);
  const rng = mulberry32(seed);
  const netRng = mulberry32(seed ^ 0x5bd1e995);   // the pretend connection must not disturb the match's dice
  const seat = 1;
  const seats = [seat];
  const lagMs = Math.max(0, Number(o.lagMs) || 0);
  const loss = Math.min(0.9, Math.max(0, Number(o.loss) || 0));
  const context = Object.freeze({ resources: Object.freeze({}), pool: o.pool || '', local: Object.freeze(Object.assign({}, o.local || {})) });

  const listeners = { tick: new Set(), close: new Set() };
  let state = null;
  let latestInput = null;      // the room keeps the LAST input of a tick
  let acc = 0;                 // game time not yet turned into ticks
  let clock = 0;               // room time, ms
  let tickNo = 0;
  let closed = false;
  let paused = false;
  let lastError = '';
  const inbox = [];            // delayed inputs  { at, input }
  const outbox = [];           // delayed ticks   { at, tick }
  let wall = 0;                // time as the pretend connection sees it
  const stats = { stepMs: 0, viewBytes: 0, ticks: 0 };

  const emit = (name, payload) => { for (const fn of listeners[name]) { try { fn(payload); } catch (err) { console.error(err); } } };

  function runTick() {
    tickNo++;
    clock += TICK_MS;
    const inputs = {};
    if (latestInput !== null) { inputs[seat] = latestInput; latestInput = null; }
    const tick = { t: clock, tick: tickNo, dt: TICK_MS, seats: seats.slice(), waiting: [], view: null, done: null };
    const t0 = performance.now();
    try {
      if (state === null) state = rules.init(seats.slice(), rng, context);
      const next = rules.step(state, inputs, TICK_MS, rng, seats.slice());
      if (next !== undefined && next !== null) state = next;
      if (o.strict) state = JSON.parse(JSON.stringify(state));
      const view = rules.view(state, seat);
      const json = JSON.stringify(view);
      stats.viewBytes = json.length;
      tick.view = JSON.parse(json);
      if (typeof rules.waiting === 'function') tick.waiting = rules.waiting(state, seats.slice()) || [];
      const d = rules.done(state);
      tick.done = d ? JSON.parse(JSON.stringify(d)) : null;
      lastError = '';
    } catch (err) {
      // A room reports a throw to every seat on every tick, with no view, and stands still.
      tick.view = undefined;
      tick.error = String((err && err.message) || err);
      if (tick.error !== lastError) { console.error('rules threw:', err); lastError = tick.error; }
    }
    stats.stepMs = stats.stepMs * 0.95 + (performance.now() - t0) * 0.05;
    stats.ticks = tickNo;
    if (lagMs > 0 || loss > 0) {
      if (netRng() >= loss) outbox.push({ at: wall + lagMs * (0.75 + netRng() * 0.5), tick });
    } else {
      emit('tick', tick);
    }
  }

  const channel = {
    seat,
    room: { name: 'local', seats: 1, seated: [{ seat, username: o.username || '', mine: true, online: true }] },
    local: true,
    stats,

    send(input) {
      if (closed) return;
      // Through JSON, as the wire would: a value that cannot cross it must fail here, not on the host.
      const copy = JSON.parse(JSON.stringify(input));
      if (lagMs > 0 || loss > 0) {
        if (netRng() >= loss) inbox.push({ at: wall + lagMs * (0.75 + netRng() * 0.5), input: copy });
      } else {
        latestInput = copy;
      }
    },
    on(name, fn) {
      if (!listeners[name]) return () => {};
      listeners[name].add(fn);
      return () => listeners[name].delete(fn);
    },
    close() {
      if (closed) return;
      closed = true;
      emit('close', { code: 1000, reason: 'closed' });
    },

    // Called by the page once a frame with the frame's time in ms.
    update(dtMs) {
      if (closed || paused) return;
      const dt = Math.min(250, Math.max(0, dtMs));   // a long stall plays on from here, it does not fast-forward
      wall += dt;
      while (inbox.length && inbox[0].at <= wall) latestInput = inbox.shift().input;
      acc += dt;
      let guard = 0;
      while (acc >= TICK_MS && guard++ < 5) { acc -= TICK_MS; runTick(); }
      if (acc >= TICK_MS) acc = 0;
      while (outbox.length && outbox[0].at <= wall) emit('tick', outbox.shift().tick);
    },
    pause() { paused = true; },
    resume() { paused = false; },
    get paused() { return paused; },
    // For tests and the debug object only.
    get state() { return state; },
    get seed() { return seed; },
  };
  return channel;
}
