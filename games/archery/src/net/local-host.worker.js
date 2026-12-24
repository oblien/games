// OWNER: net. Host Worker for local co-op rooms: runs dist/rules.js at 20 Hz and talks to every tab (the host tab too)
// over BroadcastChannel('archery-room-' + code). Workers are not throttled like hidden tabs' timers, so the room keeps
// ticking when the host tab is in the background. Started by src/net/local.js; message 'open' {code, seats, resources, hostCid}.
import * as rules from '../../dist/rules.js';
import { createRoomHost, TICK_MS } from './local-room.js';

let room = null, ch = null, timer = 0;
self.onmessage = ev => {
  const m = ev.data || {};
  if (m.k === 'open' && !room) {
    ch = new BroadcastChannel('archery-room-' + m.code);
    room = createRoomHost({ code: m.code, seats: m.seats, resources: m.resources, rules, channel: ch,
      now: () => performance.now(), hostCid: m.hostCid });
    ch.onmessage = e => room.handle(e.data);
    // drift-corrected 20 Hz: catch up at most 4 ticks after a stall
    let next = performance.now() + TICK_MS;
    timer = setInterval(() => {
      const t = performance.now(); let n = 0;
      while (t >= next && n < 4) { room.tick(); next += TICK_MS; n++; }
      if (t - next > TICK_MS * 4) next = t + TICK_MS;
      if (room.isClosed()) { clearInterval(timer); self.postMessage({ k: 'closed' }); }
    }, 10);
    self.postMessage({ k: 'ready', code: m.code });
  } else if (m.k === 'close' && room) { room.close('closed'); clearInterval(timer); }
};
