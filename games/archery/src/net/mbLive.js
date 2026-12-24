// OWNER: net. Transport over window.mindblown.live (Mindblown rooms), same shape as local.js (see transport.js).
// Written against https://mindblown.ai/multiplayer.md and the page script itself (https://mindblown.ai/pod.js), read 2026-12-17.
// Kept thin on purpose: every Mindblown call is in this file. Facts from the page script that shape it:
//   - live.play() returns the SAME room while one is open, also after its match has ended: leave() before asking for another.
//   - registering match() joins the ?room= of the address by itself; a later play({ room }) returns that same promise and
//     lobby() does not fire again, so a request resolves from play()'s promise, never from a lobby event.
//   - live.leave() only frees a seat taken with play(). The town seat (live.move) is freed with room.leave(name).
//   - live.move() writes the town room into the address as ?room=. A reload would open it as a co-op room: take it out.
let townLeft = Promise.resolve();      // settles when the town seat is free again; a co-op request waits for it

const asError = e => {
  const reason = (e && (e.reason || e.code || e.message)) || 'ROOM_UNREACHABLE', needsAccount = !!(e && e.needsAccount);
  return Object.assign(new Error(needsAccount ? 'Sign in to Mindblown to play with friends, then try again.' : 'Could not open the room (' + reason + ').'), { reason, needsAccount });
};

export function createMbLiveTransport(mb = (typeof window !== 'undefined' ? window.mindblown : null)) {
  const live = mb && mb.live;
  if (!live) throw new Error('window.mindblown.live is not available');
  const L = { tick: new Set(), roster: new Set(), close: new Set() };
  const emit = (k, v) => { for (const f of [...L[k]]) { try { f(v); } catch (e) { console.error('[net/mb] ' + k + ' listener failed', e); } } };
  let channel = null, lobby = null, started = false, open = false;

  function roster() {
    if (lobby) emit('roster', { room: lobby.room, seats: lobby.seats, mine: lobby.mine, started, present: lobby.present || [], link: lobby.link || shareUrl(lobby.room) });
  }
  live.lobby(state => {
    if (!state) return;
    if (state.refused) {                       // a refused request rejects through play(); this is a room lost while waiting
      if (open && !started) { open = false; lobby = null; emit('close', { reason: 'closed' }); }
      return;
    }
    lobby = state; roster();
  });
  live.match(ch => {
    channel = ch; started = true; roster();
    ch.on('tick', t => { if (channel === ch) emit('tick', { t: t.t, tick: t.tick, dt: t.dt, seats: t.seats, waiting: t.waiting, view: t.view, done: t.done, error: t.error }); });
    ch.on('close', c => { if (channel !== ch) return; channel = null; started = open = false; emit('close', { code: c && c.code, reason: (c && c.reason) || 'closed' }); });
  });
  function shareUrl(room) { try { return mb.shareUrl ? mb.shareUrl(room ? { room } : undefined) : location.href; } catch (e) { return location.href; } }
  function free() { channel = null; lobby = null; started = open = false; try { return Promise.resolve(live.leave()).catch(() => {}); } catch (e) { return Promise.resolve(); } }
  async function ask(args, keep) {
    await townLeft;
    if (!keep) await free();
    let ch;
    try { ch = await live.play(args); } catch (e) { throw asError(e); }
    open = true;
    setTimeout(roster, 0);                     // the caller has its room by then: show who is already here
    const r = ch.room || {};
    return { code: r.name, seat: ch.seat, seats: r.seats, link: shareUrl(r.name) };
  }
  const linked = () => { try { return new URLSearchParams(location.search).get('room'); } catch (e) { return null; } };
  return {
    kind: 'mb',
    setName() {},                                      // Mindblown shows its own usernames; the look input carries the name
    create({ seats = 2 } = {}) { return ask({ seats }); },                 // the platform names the room
    join(code) { code = String(code || '').toLowerCase(); return ask({ room: code }, code === linked()); },
    startNow() { return false; },                    // Mindblown starts a room only when every seat is connected
    send(input) { if (channel) channel.send(input); },
    onTick(f) { L.tick.add(f); return () => L.tick.delete(f); },
    onRoster(f) { L.roster.add(f); return () => L.roster.delete(f); },
    onClose(f) { L.close.add(f); return () => L.close.delete(f); },
    leave() { free(); emit('close', { reason: 'left' }); },
    info: () => ({ code: lobby && lobby.room, seat: channel ? channel.seat : lobby && lobby.mine, seats: lobby && lobby.seats, host: false, link: shareUrl(lobby && lobby.room) }),
  };
}

/** The shared town: mb.live.move({ pool: 'town', seats }) returns a channel at once (public, fullest town room with a free
 *  seat); the room ticks from the first seat, late joiners get a full view on their first tick. Same shape as the local
 *  town transport: enter(name), send, onTick, onClose, leave(). The seat number comes from the channel. */
export function createMbTownTransport(mb = (typeof window !== 'undefined' ? window.mindblown : null), { seats = 50 } = {}) {
  const live = mb && mb.live;
  if (!live || typeof live.move !== 'function') throw new Error('window.mindblown.live.move is not available');
  const L = { tick: new Set(), close: new Set() };
  const emit = (k, v) => { for (const f of [...L[k]]) { try { f(v); } catch (e) { console.error('[net/mb town] ' + k + ' listener failed', e); } } };
  let channel = null, gen = 0;
  function cleanAddress() {
    try {
      const u = new URL(location.href);
      if (u.searchParams.has('room')) { u.searchParams.delete('room'); history.replaceState(history.state, '', u.toString()); }
    } catch (e) {}
  }
  function release(ch) {
    try { ch.close(); } catch (e) {}
    const name = ch.room && ch.room.name;
    try { if (name && mb.room && mb.room.leave) townLeft = Promise.resolve(mb.room.leave(name)).catch(() => {}); } catch (e) {}
  }
  return {
    kind: 'mb', town: true,
    async enter() {
      const my = ++gen;
      await townLeft;
      let timer;
      const late = new Promise((_, reject) => { timer = setTimeout(() => reject(Object.assign(new Error('No town room'), { reason: 'ROOM_UNREACHABLE' })), 12000); });
      const asked = Promise.resolve(live.move({ pool: 'town', seats }));
      let dropped = false;
      asked.then(ch => { cleanAddress(); if (dropped) release(ch); }, () => {});
      let ch;
      try { ch = await Promise.race([asked, late]); } catch (e) { dropped = true; throw asError(e); } finally { clearTimeout(timer); }
      if (my !== gen) { release(ch); throw Object.assign(new Error('Left the town'), { reason: 'LEFT' }); }
      channel = ch;
      ch.on('tick', t => { if (channel === ch) emit('tick', { t: t.t, tick: t.tick, dt: t.dt, seats: t.seats, waiting: t.waiting, view: t.view, done: t.done, error: t.error }); });
      ch.on('close', c => { if (channel !== ch) return; channel = null; emit('close', { code: c && c.code, reason: (c && c.reason) || 'closed' }); });
      const room = ch.room || {};
      return { code: room.name || 'town', seat: ch.seat, seats: room.seats || seats };
    },
    setName() {},
    send(input) { if (channel) channel.send(input); },
    onTick(f) { L.tick.add(f); return () => L.tick.delete(f); },
    onRoster() { return () => {}; },
    onClose(f) { L.close.add(f); return () => L.close.delete(f); },
    leave() { gen++; const ch = channel; channel = null; if (ch) release(ch); },
    info: () => ({ code: channel && channel.room && channel.room.name, seat: channel && channel.seat }),
  };
}
