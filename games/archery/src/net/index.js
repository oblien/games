import { onlineServer, createSocketTransport } from './socket.js';
// OWNER: net. Co-op rooms for the UI and the war client (contract: docs/ARCHITECTURE.md "Co-op / net").
//   createNet(ctx) -> {
//     kind,                                   // 'mb' (window.mindblown.live present) | 'local' (BroadcastChannel + Worker host)
//     create({ seats, mode, teams, difficulty, size }) -> Promise<{ code, link }>   // you host; seats = human seats 2..6
//     join(code) -> Promise<{ code, link }>  // code = room name, e.g. 'oak-41' (also read from ?room=)
//     arena() -> Promise                      // the battle behind the town gate (over the town connection, town.js): resolves when you are in it
//     startNow() -> bool                      // LOCAL ONLY (host): start before every seat is present; bots fill
//     leave()                                 // frees your seat; emits net:end {reason:'left'}
//     room() -> { code, link, seats, you, host, kind, present:[...] } | null
//     send(input)                             // war client, once per tick: {mx,my,ax,ay,ap,draw,dodge,ultimate}
//     onTick(fn({ t, tick, dt, seats, waiting, view, done, error })) -> unsubscribe
//     isOnline() -> bool                      // a co-op match is running
//   }
// Emits on ctx.bus: net:room, net:roster, net:start, net:end, net:error (payloads in ARCHITECTURE.md).
// Room options travel as Mindblown room resources { mode, size, difficulty }; the local host passes them to rules.init.
// On Mindblown, play() cannot carry resources, so a real online room always uses the defaults (team, 6, normal).
import { createLocalTransport } from './local.js';
import { createMbLiveTransport } from './mbLive.js';
import { playerName, playerLook } from './look.js';

const r3 = v => Math.round(v * 1000) / 1000;

export function createNet(ctx, opts = {}) {
  const { bus } = ctx;
  const mb = opts.transport ? null : (typeof window !== 'undefined' && window.mindblown && window.mindblown.live ? window.mindblown : null);
  let tr = opts.transport || (!mb && onlineServer ? createSocketTransport() : null);
  // Mindblown wants lobby()/match() registered on every load: build that transport now; the local one lazily.
  if (mb) { try { tr = createMbLiveTransport(mb); } catch (e) { console.warn('[net] mb.live unavailable', e); } }
  const kind = tr ? tr.kind : 'local';
  const tickFns = new Set();
  let room = null, online = false, ended = false, sent = 0, main = tr, entering = null;
  const wired = new Set();

  function transport() {
    return use(main || (main = createLocalTransport()));
  }
  function use(t) {
    tr = t;
    if (!wired.has(t)) { wired.add(t); wire(t); }
    return t;
  }
  function wire(t) {
    t.onRoster(r => {
      if (tr !== t || !room || room.arena) return;
      room.present = (r.present || []).map(p => ({ seat: p.seat, name: p.username, team: teamOfSeat(p.seat), me: !!p.mine }));
      const here = new Set(room.present.map(p => p.seat)), waiting = [];
      for (let s = 1; s <= room.seats; s++) if (!here.has(s)) waiting.push(s);
      bus.emit('net:roster', { code: room.code, seats: room.seats, present: room.present, waiting });
    });
    t.onTick(tk => {
      if (tr !== t || !room) return;
      if (tk.error) console.warn('[net] room error', tk.error);
      // arena between two matches: wait for the next one (the input keeps the room awake)
      if (room.arena && !online && tk.view && (tk.view.o || !tk.view.S)) { t.send({}); return; }
      if (!online && !ended && tk.view && tk.view.S) {
        online = true;
        const S = tk.view.S, me = S.find(q => q.id === tk.view.you);
        room.started = true; room.mode = tk.view.m;
        bus.emit('net:start', { code: room.code, seat: room.you, team: me ? me.tm : null, mode: tk.view.m, seats: room.seats, arena: !!room.arena });
        if (entering) entering.resolve();
      }
      if (!online) return;
      for (const f of [...tickFns]) { try { f(tk); } catch (e) { console.error('[net] tick listener failed', e); } }
      // Only the final view can produce results. A close or done message by
      // itself would otherwise strand the player in a frozen match.
      if ((tk.done || tk.view?.o) && !ended) {
        ended = true; online = false;
        bus.emit('net:end', { reason: tk.view?.o ? 'over' : 'closed', result: tk.done });
        if (room?.arena) leaveArena();
      }
    });
    t.onClose(c => {
      if (tr !== t) return;
      if (entering) entering.reject(Object.assign(new Error('The arena closed'), { reason: 'ROOM_UNREACHABLE' }));
      const was = room; room = null;
      online = false;
      if (ended || !was) { ended = false; return; }
      bus.emit('net:end', { reason: c.reason === 'left' ? 'left' : 'closed' });
    });
  }
  // Seat -> team rule of the rules adapter (team mode, default size 6): first half Blue, then Red.
  function teamOfSeat(s) { const size = Math.max(6, room ? room.size || 6 : 6); return s <= size / 2 ? 0 : 1; }
  // The profile's default name is 'You' (fine solo, confusing for the others): then the room names you 'Player <seat>'.
  function myName() { return playerName(ctx.profile?.get()); }
  // One seat per page on Mindblown: free the town seat before opening a co-op room (town.js re-enters after net:end).
  function leaveTown() { if (ctx.townNet && ctx.townNet.status() !== 'off') ctx.townNet.suspend(); }
  // Out of the battle, the town connection stays. After a match it stays quiet.
  function leaveArena() {
    const playing = online && !ended, t = tr;
    room = null; online = ended = false;
    if (entering) entering.reject(Object.assign(new Error('Left the arena'), { reason: 'LEFT' }));
    t.leave();
    if (playing) bus.emit('net:end', { reason: 'left' });
  }
  async function arena() {
    if (room) api.leave();
    const t = use(opts.arenaTransport || ctx.townNet.battle), mine = {};
    let timer;
    const started = new Promise((resolve, reject) => {
      mine.resolve = resolve; mine.reject = reject;
      timer = setTimeout(() => reject(Object.assign(new Error('The arena did not answer'), { reason: 'ROOM_UNREACHABLE' })), 12000);
    });
    started.catch(() => {});
    entering = mine;
    // seated before the reply is read: the first tick (with the full view) may come right behind it
    room = { arena: true, code: 'arena', link: null, seats: 6, you: 0, host: false, kind, present: [], size: 6, started: false };
    const here = room; ended = false; online = false; sent = 0;
    try {
      const r = await Promise.race([t.enter(myName()), started.then(() => null)]);
      if (r) { here.code = r.code; here.you = r.seat; }
      await started;
    } catch (e) {
      if (room === here) { room = null; online = false; entering = null; t.leave(); }
      throw e;
    } finally { clearTimeout(timer); if (entering === mine) entering = null; }
  }
  function fail(e) {
    const reason = (e && e.reason) || 'ROOM_UNREACHABLE';
    const message = reason === 'NOT_FOUND' ? 'No room with that code. Check the code and that the host is still in the room.'
      : reason === 'ROOM_FULL' ? 'That room is full.' : reason === 'NOT_BUILT' ? 'Co-op could not start (room code missing on this build).'
      : (e && e.message) || 'Could not reach the room.';
    bus.emit('net:error', { reason, message });
    throw Object.assign(new Error(message), { reason });
  }
  function opened(r, host, extra) {
    room = { code: r.code, link: r.link, seats: r.seats, you: r.seat, host, kind, present: [], size: extra.size || 6, started: false };
    ended = false; online = false; sent = 0;
    bus.emit('net:room', { code: room.code, link: room.link, seats: room.seats, you: room.you, host, kind });
    return { code: room.code, link: room.link };
  }
  const api = {
    kind, arena,
    async create({ seats = 2, mode = 'team', difficulty, size = 6 } = {}) {
      if (room && room.arena) leaveArena();
      leaveTown();
      const t = transport(); if (t.setName) t.setName(myName());
      const diff = difficulty || (ctx.profile && ctx.profile.get().prefs && ctx.profile.get().prefs.difficulty) || 'normal';
      const n = Math.max(1, Math.min(12, seats | 0 || 2));
      try { return opened(await t.create({ seats: n, resources: { mode: mode === 'ffa' ? 'ffa' : 'team', size: Math.max(size, n), difficulty: diff } }), true, { size: Math.max(size, n) }); }
      catch (e) { return fail(e); }
    },
    async join(code) {
      if (room && room.arena) leaveArena();
      leaveTown();
      const t = transport(); if (t.setName) t.setName(myName());
      try { return opened(await t.join(code), false, {}); }
      catch (e) { return fail(e); }
    },
    startNow() { return !!(room && room.host && !online && tr && tr.startNow()); },
    leave() { if (!tr || !room) return; if (room.arena) leaveArena(); else tr.leave(); },
    room: () => (room ? { ...room, present: room.present.slice() } : null),
    /** Send this tick's input. Numbers are rounded to 3 dp; the first 40 inputs (and every 100th) carry your name and
     *  look (lk) so the room can show your character, outfit, bow and race. */
    send(input) {
      if (!tr || !online || !input) return;
      const out = { mx: r3(input.mx || 0), my: r3(input.my || 0), ax: r3(input.ax || 0), ay: r3(input.ay || 0), ap: r3(input.ap || 0),
        draw: input.draw ? 1 : 0, dodge: input.dodge ? 1 : 0, ultimate: input.ultimate ? 1 : 0 };
      if (input.tap) out.tap = input.tap;
      if (sent < 40 || sent % 100 === 0) out.lk = playerLook(ctx);
      sent++;
      tr.send(out);
    },
    onTick(fn) { tickFns.add(fn); return () => tickFns.delete(fn); },
    isOnline: () => online,
  };
  return api;
}
