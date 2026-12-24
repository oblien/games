import { onlineServer, createSocketTransport } from './socket.js';
// OWNER: net. The shared online town, client side: joins the 'town' pool room while you are in town, sends your
// position/look ~10x a second (and a heartbeat every 250 ms: an idle Mindblown room stops after 3 s without input),
// keeps the other players from each view and carries chat (rules: src/net/town-rules.js).
//   createTownNet(ctx, { transport? }) -> {
//     enter(), leave(), suspend()               // town mode on/off; suspend = leave and keep it off until enter()
//     update({ x, z, yaw, speed, yard? })       // town frame, 10 Hz plus draw/release edges
//     battle                                    // the battle behind the gate, over this same connection: the transport of
//                                               // net/index.js arena() { enter, send, onTick, onClose, leave }
//     say(text) -> bool                         // queue a chat line (false: offline, the caller echoes it locally)
//     players() -> Map(seat -> { seat, x, z, yaw, s, yard, look:{n,c,o,b,r,s,h,helmet,level,mastery,crests,cape}|null, at })
//     count(), seat(), status() -> 'off'|'connecting'|'online'|'solo', isOnline(), kind
//   }
// Bus events: town:presence { status, online, count, seat }, town:chat { id, from, name, text, t, mine },
//             town:chat-rejected { reason, detail, retryMs }.
// Chat delivery: one line in flight at a time, resent with the same id in every input until the view's ack equals it
// (only the last input per seat per tick survives), so nothing is lost; a server 'rate' refusal is retried once it may.
// Solo: no BroadcastChannel / SharedWorker / mb.live, or ?town=0 -> status 'solo' and the town works as before.
import { createLocalTownTransport } from './local.js';
import { createMbTownTransport } from './mbLive.js';
import { playerName, playerLook } from './look.js';

const SEND_MS = 100, BEAT_MS = 250, LOOK_EVERY = 20, RETRY_RATE = 3;
const YARD_STALE_MS = 600;
const r2 = v => Math.round(v * 100) / 100;

// Repeating the last release with a sequence number preserves short taps between
// room ticks. -1 means at rest, so a draw that just started (0 ms) is unambiguous.
function packYard(y) {
  const yaw = Math.atan2(Math.sin(y.shotYaw), Math.cos(y.shotYaw));
  return [Math.round(y.pitch * 1000), y.drawing ? Math.min(5000, Math.round(y.drawT * 1000)) : -1,
    y.seq, Math.round(y.power * 100), Math.round(yaw * 1000), Math.round(y.shotPitch * 1000)];
}
function unpackYard(code) {
  if (typeof code !== 'string' || !/^[a-z0-9]{18}$/.test(code)) return null;
  const word = (start, end) => parseInt(code.slice(start, end), 36);
  const draw = word(3, 6) - 1;
  return { pitch: (word(0, 3) - 1571) / 1000, drawing: draw >= 0, drawT: Math.max(0, draw) / 1000,
    seq: word(6, 10), power: word(10, 12) / 100, shotYaw: (word(12, 15) - 3142) / 1000, shotPitch: (word(15, 18) - 1571) / 1000 };
}

export function createTownNet(ctx, opts = {}) {
  const { bus } = ctx;
  // opts.now / opts.every / opts.stop: test clock and interval timers (tools/net-test.mjs); browser defaults otherwise
  const clock = opts.now || (() => performance.now());
  const every = opts.every || ((f, ms) => setInterval(f, ms)), stop = opts.stop || (id => clearInterval(id));
  const off = typeof location !== 'undefined' && /[?&]town=0\b/.test(location.search);
  const mb = !opts.transport && typeof window !== 'undefined' && window.mindblown && window.mindblown.live ? window.mindblown : null;
  let tr = opts.transport || (!mb && onlineServer ? createSocketTransport() : null), status = 'off', want = false, seat = 0, count = 0, gen = 0, beat = 0;
  let me = null, lastSend = 0, sent = 0, chatSeen = 0, nextId = 1 + Math.floor(Math.random() * 1e6), unsub = [];
  let updatedAt = -Infinity, lastYard = null, lastYardBow = null, refreshLook = 0;
  let battle = false, asked = 0; const B = { tick: new Set(), close: new Set() };   // in (or asking for) the battle behind the gate
  const players = new Map(), looks = new Map(), queue = [];
  let shownCount = -1;
  const kind = mb ? 'mb' : tr?.kind || 'local';

  function transport() {
    if (tr) return tr;
    tr = mb ? createMbTownTransport(mb) : createLocalTownTransport();
    return tr;
  }
  function setStatus(s) {
    status = s; shownCount = count;
    bus.emit('town:presence', { status, online: status === 'online', count: status === 'online' ? count : 1, seat });
  }

  async function enter() {
    want = true;
    if (status === 'online') setStatus('online');   // still connected after a battle: tell the chat panel
    if (status === 'online' || status === 'connecting') return;
    if (off) { setStatus('solo'); return; }
    const my = ++gen;
    setStatus('connecting');
    let t;
    try { t = transport(); } catch (e) { setStatus('solo'); return; }
    for (const u of unsub) u(); unsub = [];
    unsub.push(t.onTick(onTick), t.onClose(c => { if (my !== gen) return; reset(); if (want) { setStatus('solo'); retryLater(); } dropBattle(); }));
    try {
      const r = await t.enter(playerName(ctx.profile?.get()));
      if (my !== gen || !want) { t.leave(); return; }
      seat = r.seat; count = 1; sent = 0; chatSeen = 0; lastSend = 0;
      setStatus('online');
      stop(beat); beat = every(heartbeat, BEAT_MS);
    } catch (e) {
      if (my !== gen) return;
      if (e && e.reason !== 'NO_SHARED_WORKER') console.warn('[town] online town unavailable, playing solo:', e && (e.reason || e.message));
      setStatus('solo');
      if (e && e.reason !== 'NO_SHARED_WORKER' && e.reason !== 'NOT_BUILT') retryLater(15000);   // e.g. too many new rooms just now
    }
  }
  function dropBattle() { if (battle) { battle = false; for (const f of [...B.close]) f({ reason: 'closed' }); } }
  let retryT = 0;
  function retryLater(ms = 5000) { clearTimeout(retryT); retryT = setTimeout(() => { if (want && status === 'solo') enter(); }, ms); }
  function reset() {
    stop(beat); beat = 0; players.clear(); looks.clear(); seat = 0; count = 0;
    updatedAt = -Infinity; lastYard = lastYardBow = null; refreshLook = 0;
  }
  function leave(keepSeat) {
    want = false; gen++; clearTimeout(retryT);
    if (tr && (status === 'online' || status === 'connecting')) { try { tr.leave(keepSeat); } catch (e) {} }
    reset(); queue.length = 0; setStatus('off'); dropBattle();
  }

  function onTick(tk) {
    const v = tk && tk.view;
    if (!v || !v.town || status !== 'online') return;
    if (v.ar) {
      if (battle && v.w) for (const f of [...B.tick]) f({ ...tk, view: v.w, done: v.w.o ? { over: 1 } : null });
      return;
    }
    count = v.n || 1;
    if (v.you && v.you !== seat) seat = v.you;
    if (v.L) for (const k in v.L) {
      const a = v.L[k];
      looks.set(Number(k), {
        n: a[0], c: a[1], o: a[2], b: a[3], r: a[4] || 'human', s: a[5] || 0,
        h: a[6] || 0, helmet: !!a[7], level: a[8] || 1, mastery: a[9] || 0, crests: a[10] || 0, cape: a[11] === 1,
      });
    }
    const now = clock(), here = new Set();
    for (const a of v.P || []) {
      const s = a[0]; here.add(s);
      let p = players.get(s);
      if (!p) { p = { seat: s, x: a[1], z: a[2], yaw: a[3], s: a[4], look: null, at: now }; players.set(s, p); }
      p.x = a[1]; p.z = a[2]; p.yaw = a[3]; p.s = a[4]; p.at = now; p.look = looks.get(s) || null;
      if (!p.yard || p.yardCode !== a[5]) { p.yardCode = a[5]; p.yard = unpackYard(a[5]); }
    }
    for (const s of [...players.keys()]) if (!here.has(s)) players.delete(s);
    for (const s of [...looks.keys()]) if (!here.has(s)) looks.delete(s);   // a seat that comes back sends its look again
    for (const c of v.C || []) {
      const [id, from, name, text] = c;
      if (id <= chatSeen) continue;
      chatSeen = id;
      const mine = from === seat;
      bus.emit('town:chat', { id: 't' + id, from: mine ? 'me' : 'p' + from + ':' + name, name, text, t: Date.now(), mine });
    }
    // chat delivery: the room processed our line (accepted or refused)
    const q = queue[0];
    if (q && v.ack === q.i) {
      queue.shift();
      if (v.rej && v.rej.i === q.i) {
        if (v.rej.r === 'spam' && v.rej.d === 'rate' && q.tries < RETRY_RATE) {
          q.tries++; q.i = nextId++; q.wait = now + Math.max(300, v.rej.ms || 1000); queue.unshift(q);
        } else bus.emit('town:chat-rejected', { reason: v.rej.r, detail: v.rej.d, retryMs: v.rej.ms || 0 });
      }
    }
    if (count !== shownCount) { shownCount = count; bus.emit('town:presence', { status, online: true, count, seat }); }
  }

  function input() {
    if (!me) return null;
    const out = { x: r2(me.x), z: r2(me.z), y: r2(me.yaw), s: Math.round((me.speed || 0) * 10) / 10, k: chatSeen };
    // A background tab keeps its seat by heartbeat, but cannot keep a bow drawn forever.
    if (me.yard && clock() - updatedAt < YARD_STALE_MS) out.yd = packYard(me.yard);
    // Precision can lend a different bow without changing the player's saved equipment.
    // Repeat the change briefly in case another input supersedes the first in one tick.
    const yardBow = out.yd && me.yard.bowId || null;
    if (yardBow !== lastYardBow) { lastYardBow = yardBow; refreshLook = 3; }
    if (refreshLook || sent < 10 || sent % LOOK_EVERY === 0) {
      out.lk = playerLook(ctx);
      if (yardBow && yardBow !== out.lk.b) {
        out.lk.b = yardBow;
        const tier = ctx.cosmetics?.masteryTier?.(yardBow);
        out.lk.mastery = Number.isInteger(tier) && tier > 0 ? Math.min(3, tier) : 0;
      }
      if (refreshLook) refreshLook--;
    }
    const q = queue[0];
    if (q && !(q.wait > clock())) out.ch = { i: q.i, t: q.text };
    return out;
  }
  function send() {
    if (status !== 'online' || !tr || battle) return;
    const inp = input(); if (!inp) return;
    sent++; lastSend = clock(); lastYard = inp.yd || null;
    tr.send(inp);
  }
  function sendBattle(i) { if (status === 'online' && tr && battle) { lastSend = clock(); tr.send({ ...i, ar: 1 }); } }
  const battleTransport = {
    async enter() {
      const my = ++asked;
      if (status === 'off' || status === 'solo') await enter();
      for (let i = 0; i < 80 && status === 'connecting'; i++) await new Promise(r => setTimeout(r, 100));
      if (status !== 'online') throw Object.assign(new Error('The town is offline'), { reason: 'ROOM_UNREACHABLE' });
      if (my !== asked) throw Object.assign(new Error('Left the arena'), { reason: 'LEFT' });
      battle = true; sendBattle({ lk: playerLook(ctx) });
      return { code: 'arena', seat };
    },
    send: sendBattle,
    onTick(f) { B.tick.add(f); return () => B.tick.delete(f); },
    onRoster() { return () => {}; },
    onClose(f) { B.close.add(f); return () => B.close.delete(f); },
    // Back in town on the same connection. It is kept behind the results screen too (that leads to town or the next battle).
    leave() {
      asked++;
      if (!battle) return;
      battle = false; sent = 0;
      if (ctx.getMode && ctx.getMode() === 'menu') leave(false); else send();
    },
  };
  function heartbeat() {
    if (battle) { if (clock() - lastSend >= BEAT_MS - 10) sendBattle({}); return; }
    if (clock() - lastSend >= BEAT_MS - 10) send();
  }

  if (!opts.transport && typeof addEventListener === 'function') {
    // local rooms: say goodbye so the others see you leave at once (Mindblown frees the seat itself; no leave() on unload)
    addEventListener('pagehide', () => { if (kind === 'local' && tr && status === 'online') { try { tr.leave(); } catch (e) {} } });
  }
  // A co-op room is opened from the town (results "Play co-op again"): the town seat must go first; come back after.
  bus.on('net:end', () => { if (!want && ctx.getMode && ctx.getMode() === 'town') enter(); });
  bus.on('net:error', () => { if (!want && ctx.getMode && ctx.getMode() === 'town') enter(); });

  return {
    kind,
    battle: battleTransport,
    enter, leave: () => { if (!battle) leave(false); }, suspend: () => leave(kind === 'mb'),
    update(p) {
      me = p; updatedAt = clock();
      const edge = p.yard ? !lastYard || (p.yard.bowId || null) !== lastYardBow ||
        p.yard.seq !== lastYard[2] || p.yard.drawing !== (lastYard[1] >= 0) : !!lastYard;
      if (status === 'online' && (edge || updatedAt - lastSend >= SEND_MS)) send();
    },
    say(text) {
      if (status !== 'online') return false;
      queue.push({ i: nextId++, text: String(text), tries: 0, wait: 0 });
      if (queue.length > 6) queue.splice(1, 1);     // never more than a few lines waiting
      send();
      return true;
    },
    players() {
      const now = clock();
      for (const p of players.values()) if (p.yard && now - p.at >= YARD_STALE_MS) p.yard = null;
      return players;
    },
    count: () => (status === 'online' ? count : 1),
    seat: () => seat,
    status: () => status,
    isOnline: () => status === 'online',
  };
}
