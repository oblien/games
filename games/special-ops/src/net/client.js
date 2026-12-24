// client.js: what the page keeps of a match. One of these per channel, online or offline alike
// (docs/PROTOCOL.md is the contract with the room).
//
//   createClient(channel, opts) -> client
//     channel   { seat, room, send(input), on('tick' | 'close', fn), close() }: a mindblown channel or a LocalRoom
//     opts      { delayMs (how far behind the room's clock other actors are drawn; default 100),
//                 password (plain text, for a room with a password; '' or missing: none),
//                 pool (the room's pool, which the password is hashed with; default channel.pool,
//                 channel.room.pool, or ''. Every page of a room must hash with the same pool) }
//               The plain password never leaves the page: every input carries pw, a hash of pool and
//               password (docs/PROTOCOL.md "Rooms with a password").
//
//   client.update(dtMs)                 once a frame: sends the input when a tick's worth of time has passed,
//                                       moves the drawn state of every actor forward
//   client.setInput(fn)                 fn(out) fills this frame's report: out.p, out.yw, out.pt, out.f, out.w
//   client.shoot(w, o, e, victim, h)    reports a shot; returns its id. Resent until the room acknowledges it
//   client.unacked                      shots the room has not answered yet (0: its ammunition count is ours too)
//   client.reload() / client.deploy()   count the reload / Play presses up
//   client.setLoadout(lo)               [primary id, secondary id, sight id or '', armour 0..2, part bits]; a
//                                       missing fifth field stays out, which the room reads as "the foregrip
//                                       the weapon is issued with"
//   client.setConfig(cfg)
//   client.vote(i)                      between two rounds: this seat's choice of the room's ways to play the next
//                                       one (client.vote.options), sent with every input until the next round
//   client.health                       the room's health level (% of the usual; 0 headshots only)
//   client.md                           0 team deathmatch, 1 free-for-all (a vote may change it between rounds)
//   client.votes                        between two rounds { options: [[md, hl], ...], counts: [...], mine }, else null
//   client.on(name, fn)                'event' (one event array, each id once; a shot event of this seat's own
//                                       actor is never passed on: the page drew that shot when it fired),
//                                       'tick' (the raw tick), 'spawn' (this seat's actor was put into the
//                                       match: { x, y, z, yaw }), 'fix' (the room refused our position:
//                                       { x, y, z }), 'round' (the rd array, six fields), 'close'
//                                       ({ code, reason }), 'error' (text: the rules threw)
//   After a spawn the room looks at no position until one comes from within 2 m of the spawn place: until the
//   page's own body is there, the spawn place is reported in its stead.
//   client.actors[slot]                 the drawn state: { slot, team, seat, bot, empty, alive, crouch, sprint, aim,
//                                       reload, prot, ground, leanL, leanR, x, y, z, yaw, pitch, vx, vz, speed, hp, wi,
//                                       k, d, pts, name, fresh (true on the frame it appeared or was moved by a
//                                       spawn) }; empty: a place nobody plays in a room with bots off (no row on a board)
//   client.me / .map / .teamSize / .score / .round / .self / .ready / .time / .tickAgeMs / .stats
//   client.locked                       true when the room has a password and has not let this seat in
//                                       for 3 s (a wrong password, or none): it will never get a slot
//   client.waitFor                      [people in, people needed] while a room with bots off waits for its
//                                       people (no clock, nothing to win yet), else null
//   client.nameOf(slot)                 a bot's name, or the person's name as the host gives it
//   client.dispose()

const TICK_MS = 50;
const MAX_SHOTS = 24;
const HISTORY = 24;          // snapshots kept per actor (1.2 s)
const SNAP_DIST = 4;         // a jump further than this between two ticks is a spawn, not a run
const LAND_NEAR = 2;         // m: the room's MT_LAND_NEAR
const LAND_MS = 3000;        // the room's MT_LAND_MS

const FL_ALIVE = 1, FL_BOT = 2, FL_CROUCH = 4, FL_SPRINT = 8, FL_AIM = 16, FL_RELOAD = 32, FL_PROT = 64, FL_GROUND = 128, FL_LEANL = 256, FL_LEANR = 512, FL_UP = 2048;
const FL_EMPTY = 1024;         // a place nobody plays in a room with bots off: no person, no bot

// SHA-256 of a string (as UTF-8), as hex. Synchronous, so the first input already carries the
// password's hash (crypto.subtle answers only in a promise).
const SHA_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

export function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text));
  const total = ((bytes.length + 9 + 63) >> 6) << 6;
  const msg = new Uint8Array(total);
  msg.set(bytes);
  msg[bytes.length] = 0x80;
  const bits = bytes.length * 8;
  const view = new DataView(msg.buffer);
  view.setUint32(total - 8, Math.floor(bits / 0x100000000));
  view.setUint32(total - 4, bits >>> 0);
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const W = new Uint32Array(64);
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rot(W[i - 15], 7) ^ rot(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rot(W[i - 2], 17) ^ rot(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = W[i - 16] + s0 + W[i - 7] + s1;
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + SHA_K[i] + W[i]) >>> 0;
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
  }
  let hex = '';
  for (let i = 0; i < 8; i++) hex += H[i].toString(16).padStart(8, '0');
  return hex;
}

// What a seat sends for a room's password: never the password itself, and not the same string in
// two rooms. 32 hex digits (128 bits) are plenty for a game room and keep every input short.
export function roomPasswordHash(pool, password) {
  if (typeof password !== 'string' || password === '') return '';
  return sha256Hex('soi-room\n' + String(pool || '') + '\n' + password).slice(0, 32);
}

function angLerp(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

function makeActor(slot) {
  return {
    slot, team: 0, seat: 0, bot: true, empty: false, alive: false, crouch: false, sprint: false, aim: false, reload: false, prot: false,
    ground: true, leanL: false, leanR: false, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, speed: 0,
    hp: 0, wi: 0, k: 0, d: 0, pts: 0, name: '', fresh: false, known: false,
    // ring of snapshots: t, x, y, z, yaw, pitch, alive
    hist: new Float64Array(HISTORY * 7), head: 0, count: 0,
  };
}

export function createClient(channel, opts) {
  const o = opts || {};
  const listeners = { event: [], tick: [], spawn: [], fix: [], round: [], close: [], error: [] };
  const emit = (name, a) => { const l = listeners[name]; for (let i = 0; i < l.length; i++) l[i](a); };

  const client = {
    channel,
    seat: channel.seat,
    me: -1,
    map: '',
    teamSize: 4,
    score: [0, 0],
    round: [1, 0, -1, 0, -1, 0],
    health: 100,
    md: 0,
    votes: null,
    self: null,
    locked: false,
    waitFor: null,           // a room with bots off waiting for people: [in, needed] (view.wt)
    ready: false,            // true once the first view has arrived
    time: 0,                 // the room's clock as drawn (already behind by the delay), ms
    tickAgeMs: 0,
    actors: [],
    stats: { ticks: 0, late: 0, sent: 0, viewBytes: 0, delayMs: 0, unacked: 0, dropped: 0 },
    on(name, fn) { if (listeners[name]) listeners[name].push(fn); return () => { const l = listeners[name]; const i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); }; },
  };

  let inputFn = null;
  let sendAcc = TICK_MS;      // send on the first frame
  let seq = 0;
  let shotId = 0;
  const shots = [];           // unacknowledged, oldest first
  let rl = 0;
  let dep = 0;
  let lo = null;
  let cfg = null;
  let vote = -1;              // this seat's vote between two rounds (-1: none)
  let lastEventId = 0;
  let firstTick = true;
  let lastSn = -1;
  let lastFx = -1;
  let lastRoundKey = '';
  const botNames = [];
  const ranks = [];           // by slot: the rank beside the name (rank.js index; 0: none)
  let squad = 0;              // the squad's number (setSquad), sent with the input
  let cast = null;            // setCast
  let rank = 0;               // this person's own, sent with the input
  const report = { p: [0, 0, 0], yw: 0, pt: 0, f: 8, w: 0 };
  const out = { n: 0, p: [0, 0, 0], yw: 0, pt: 0, f: 0, w: 0, sh: shots, rl: 0, dep: 0 };
  // A room with a password lets a seat in on the hash it sends with every input (the room may
  // have saved its state and forgotten nobody, but a seat that left and came back shows it again).
  const roomPool = typeof o.pool === 'string' ? o.pool
    : typeof channel.pool === 'string' ? channel.pool
      : (channel.room && typeof channel.room.pool === 'string' ? channel.room.pool : '');
  const pwHash = roomPasswordHash(roomPool, o.password);
  if (pwHash) out.pw = pwHash;
  const land = [0, 0, 0];     // where the latest spawn put us
  let landMs = 0;             // > 0: the page's body has not been seen there yet

  // The room's clock, estimated from when ticks arrive: local time + offset. The offset follows the
  // quickest recent tick (a late tick says nothing about the clock), so jitter does not shake it.
  let now = 0;                // local time, ms, advanced by update()
  let offset = 0;
  let haveClock = false;
  let ahead = 0;              // ticks in a row that came much later than the estimate
  let jitter = 0;
  let lastArrive = 0;
  let delay = o.delayMs || 100;

  const offTick = channel.on('tick', (tick) => {
    client.stats.ticks++;
    client.tickAgeMs = 0;
    if (tick.error) { emit('error', tick.error); emit('tick', tick); return; }
    const v = tick.view;
    if (!v) { emit('tick', tick); return; }

    const off = v.t - now;
    if (!haveClock) { offset = off; haveClock = true; } else if (off > offset) offset = off; else offset += (off - offset) * 0.02;
    // far ahead of the room for several ticks on end (it stood still, or the page's clock ran on): start over from here
    ahead = offset - off > 250 ? ahead + 1 : 0;
    if (ahead >= 4) { offset = off; ahead = 0; }
    if (lastArrive) { const gap = Math.abs((now - lastArrive) - TICK_MS); jitter += (gap - jitter) * 0.1; }
    lastArrive = now;
    const want = Math.min(250, Math.max(o.delayMs || 100, TICK_MS + 10 + jitter * 2.5));
    delay += (want - delay) * 0.05;
    client.stats.delayMs = delay;

    client.map = v.map;
    client.me = v.me;
    client.locked = v.lk === 1;
    // a room with bots off waiting for people: [in, needed], else null
    client.waitFor = Array.isArray(v.wt) ? v.wt : null;
    client.teamSize = v.ts || 4;
    client.score = v.sc || client.score;
    client.self = v.s || null;
    if (typeof v.hl === 'number') client.health = v.hl;
    if (v.md !== undefined) client.md = v.md | 0;
    client.cx = v.cx | 0;                               // the cameras that are out, a bit each
    client.bm = Array.isArray(v.bm) ? v.bm : null;      // the bomb mode's round (sim/bomb.js bm_view)
    if (Array.isArray(v.vo) && Array.isArray(v.vc)) {
      client.votes = { options: v.vo, counts: v.vc, mine: vote >= 0 ? vote : typeof v.vm === 'number' ? v.vm : -1 };
    } else {
      client.votes = null;
      vote = -1;
    }
    if (v.rd) {
      client.round = v.rd;
      const key = v.rd[0] + ':' + v.rd[1];
      if (key !== lastRoundKey) { lastRoundKey = key; emit('round', v.rd); }
    }
    if (v.nm) {
      for (let i = 0; i < v.nm.length; i++) botNames[i] = v.nm[i];
      for (let i = 0; i < v.nm.length; i++) ranks[i] = (v.rk && v.rk[i] | 0) || (cast && cast[i] ? cast[i].rank | 0 : 0);      // both come twice a second
    }

    const list = v.a || [];
    while (client.actors.length < list.length) client.actors.push(makeActor(client.actors.length));
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      const c = client.actors[i];
      const fl = a[0] | 0;
      c.team = i < client.teamSize ? 0 : 1;
      c.bot = (fl & FL_BOT) !== 0;
      c.empty = (fl & FL_EMPTY) !== 0;
      c.crouch = (fl & FL_CROUCH) !== 0;
      c.sprint = (fl & FL_SPRINT) !== 0;
      c.aim = (fl & FL_AIM) !== 0;
      c.up = (fl & FL_UP) !== 0;
      c.reload = (fl & FL_RELOAD) !== 0;
      c.prot = (fl & FL_PROT) !== 0;
      c.ground = (fl & FL_GROUND) !== 0;
      c.leanL = (fl & FL_LEANL) !== 0;
      c.leanR = (fl & FL_LEANR) !== 0;
      c.hp = a[6]; c.wi = a[7]; c.seat = a[8]; c.k = a[9]; c.d = a[10]; c.pts = a[11];
      c.name = client.nameOf(i);
      c.rank = ranks[i] | 0;
      const h = c.hist;
      const at = c.head * 7;
      h[at] = v.t; h[at + 1] = a[1]; h[at + 2] = a[2]; h[at + 3] = a[3]; h[at + 4] = a[4]; h[at + 5] = a[5]; h[at + 6] = fl & FL_ALIVE;
      c.head = (c.head + 1) % HISTORY;
      if (c.count < HISTORY) c.count++;
    }

    // Our own actor: spawns and corrections.
    const s = v.s;
    if (s) {
      if (s.sa !== undefined) { while (shots.length && shots[0][0] <= s.sa) shots.shift(); }
      if (s.sn !== undefined && s.sn !== lastSn) {
        const first = lastSn < 0;
        lastSn = s.sn;
        if (s.st && (!first || (v.me >= 0 && list[v.me] && (list[v.me][0] & FL_ALIVE)))) {
          land[0] = s.st[0]; land[1] = s.st[1]; land[2] = s.st[2];
          landMs = LAND_MS;
          emit('spawn', { x: s.st[0], y: s.st[1], z: s.st[2], yaw: s.st[3] });
        }
      }
      if (s.fx && s.fx[0] !== lastFx) {
        const first = lastFx < 0;
        lastFx = s.fx[0];
        if (!first) emit('fix', { x: s.fx[1], y: s.fx[2], z: s.fx[3] });
      }
    }
    client.stats.unacked = shots.length;

    // Events: each id once. The room repeats an event for over a second, so a lost tick loses nothing.
    const ev = v.ev || [];
    if (firstTick) {
      // What happened before we arrived is not ours to replay (kills would re-enter the feed).
      for (let i = 0; i < ev.length; i++) if (ev[i][0] > lastEventId) lastEventId = ev[i][0];
      firstTick = false;
    } else {
      for (let i = 0; i < ev.length; i++) {
        const e = ev[i];
        if (e[0] > lastEventId) {
          lastEventId = e[0];
          // The room sends a seat no shot of its own; one that came anyway would be drawn twice.
          if (e[1] === 1 && e[2] === v.me) continue;
          emit('event', e);
        }
      }
    }
    client.ready = true;
    emit('tick', tick);
  });
  const offClose = channel.on('close', (info) => emit('close', info || {}));

  client.nameOf = (slot) => {
    const c = client.actors[slot];
    if (c && c.seat > 0) {
      const seated = (channel.room && channel.room.seated) || [];
      for (let i = 0; i < seated.length; i++) if (seated[i].seat === c.seat && seated[i].username) return seated[i].username;
      return c.seat === client.seat && o.myName ? o.myName : 'Guest ' + c.seat;      // a guest has no name of their own
    }
    return (cast && cast[slot] && cast[slot].name) || botNames[slot] || '';
  };

  // A squad's found match: who the bots are by slot ([{ name, rank } | null]), the same on every page of the squad.
  client.setCast = (list) => { cast = Array.isArray(list) ? list : null; };
  client.setInput = (fn) => { inputFn = fn; };
  // the rank shown beside this person's name, for everybody in the room (rank.js index; 0: none)
  client.setRank = (n) => { rank = n | 0; };
  // the squad this person came with (a number of its code; 0: none): the room keeps a squad on one side
  client.setSquad = (n) => { squad = n | 0; };
  client.reload = () => { rl++; };
  client.deploy = () => { dep++; };
  client.setLoadout = (l) => {
    if (!Array.isArray(l)) { lo = null; return; }
    const armour = l[3] === 0 || l[3] === 1 || l[3] === 2 ? l[3] : 1;
    lo = [String(l[0] || ''), String(l[1] || ''), typeof l[2] === 'string' ? l[2] : '', armour, Number.isFinite(l[4]) ? (l[4] & 8191) : -1,
      Number.isFinite(l[5]) ? (l[5] & 63) : 0];
    // without the fifth field the primary keeps the foregrip it is issued with (and the secondary goes bare)
    if (lo[4] < 0) lo.length = 4;
  };
  client.setConfig = (c) => { cfg = c; };
  client.vote = (i) => {
    const n = client.votes ? client.votes.options.length : 0;
    if (Number.isInteger(i) && i >= 0 && i < n) {
      vote = i;
      // drawn at once as the page's own: the room's count catches up with the next tick
      client.votes.mine = i;
    }
  };

  // w: 0 primary, 1 secondary; o, e, h: [x, y, z]; victim: a slot or -1.
  client.shoot = (w, origin, end, victim, hit) => {
    shotId++;
    if (shots.length >= MAX_SHOTS) { shots.shift(); client.stats.dropped++; }
    const r = (n) => Math.round(n * 1000) / 1000;
    shots.push([shotId, w, r(origin[0]), r(origin[1]), r(origin[2]), r(end[0]), r(end[1]), r(end[2]), victim, victim >= 0 ? r(hit[0]) : 0, victim >= 0 ? r(hit[1]) : 0, victim >= 0 ? r(hit[2]) : 0]);
    return shotId;
  };

  client.update = (dtMs) => {
    const dt = Math.min(250, Math.max(0, dtMs));
    now += dt;
    client.tickAgeMs += dt;

    // One input per tick, never more: the room keeps only the last one of a tick.
    sendAcc += dt;
    if (sendAcc >= TICK_MS) {
      sendAcc = Math.min(sendAcc - TICK_MS, TICK_MS);
      if (inputFn) inputFn(report);
      const r = (n) => Math.round(n * 1000) / 1000;
      out.n = ++seq;
      out.p[0] = r(report.p[0]); out.p[1] = r(report.p[1]); out.p[2] = r(report.p[2]);
      if (landMs > 0) {
        // What the page's body reports until it has been put at the spawn is where it stood before.
        const dx = report.p[0] - land[0];
        const dy = report.p[1] - land[1];
        const dz = report.p[2] - land[2];
        landMs -= TICK_MS;
        if (dx * dx + dy * dy + dz * dz <= LAND_NEAR * LAND_NEAR) landMs = 0;
        else { out.p[0] = r(land[0]); out.p[1] = r(land[1]); out.p[2] = r(land[2]); }
      }
      out.yw = r(report.yw); out.pt = r(report.pt);
      out.f = report.f | 0; out.w = report.w | 0;
      out.rl = rl; out.dep = dep;
      if (report.us) out.us = report.us; else delete out.us;
      if (lo) out.lo = lo; else delete out.lo;
      if (cfg) out.cfg = cfg; else delete out.cfg;
      if (vote >= 0) out.vt = vote; else delete out.vt;
      if (rank > 0) out.rk = rank; else delete out.rk;
      if (squad > 0) out.sq = squad; else delete out.sq;
      try { channel.send(out); client.stats.sent++; } catch { /* a closed channel says so through 'close' */ }
    }

    // Draw every other actor a little behind the room's clock, between the two snapshots around that moment.
    if (!haveClock) return;
    const t = now + offset - delay;
    client.time = t;
    for (let i = 0; i < client.actors.length; i++) {
      const c = client.actors[i];
      if (!c.count) continue;
      const h = c.hist;
      let newer = -1;
      let older = -1;
      for (let k = 0; k < c.count; k++) {            // newest first
        const ix = ((c.head - 1 - k + HISTORY * 2) % HISTORY) * 7;
        if (h[ix] <= t) { older = ix; break; }
        newer = ix;
      }
      let alive;
      c.fresh = false;
      if (older < 0) {                                // everything we hold is newer: show the oldest of it
        const ix = newer;
        c.x = h[ix + 1]; c.y = h[ix + 2]; c.z = h[ix + 3]; c.yaw = h[ix + 4]; c.pitch = h[ix + 5]; alive = h[ix + 6] !== 0;
      } else if (newer < 0) {                         // starved: hold the last, carried forward for at most 100 ms
        const ix = older;
        const on = Math.min(100, t - h[ix]) / 1000;
        // the pace of its last two ticks, so that it goes on walking instead of gliding
        const pv = c.count > 1 ? ((c.head - 2 + HISTORY * 2) % HISTORY) * 7 : -1;
        const step = pv >= 0 ? h[ix] - h[pv] : 0;
        if (step > 0 && step < 400 && h[pv + 6] !== 0 && h[ix + 6] !== 0 && t - h[ix] < 600) {
          const ex = h[ix + 1] - h[pv + 1];
          const ez = h[ix + 3] - h[pv + 3];
          if (ex * ex + ez * ez < SNAP_DIST * SNAP_DIST) { c.vx = ex / (step / 1000); c.vz = ez / (step / 1000); }
        } else { c.vx = 0; c.vz = 0; }
        c.x = h[ix + 1] + c.vx * on; c.y = h[ix + 2]; c.z = h[ix + 3] + c.vz * on; c.yaw = h[ix + 4]; c.pitch = h[ix + 5]; alive = h[ix + 6] !== 0;
        if (t - h[ix] > 150) client.stats.late++;
      } else {
        const span = h[newer] - h[older];
        const f = span > 0 ? (t - h[older]) / span : 1;
        const dx = h[newer + 1] - h[older + 1];
        const dy = h[newer + 2] - h[older + 2];
        const dz = h[newer + 3] - h[older + 3];
        const jumped = dx * dx + dy * dy + dz * dz > SNAP_DIST * SNAP_DIST || (h[older + 6] === 0 && h[newer + 6] !== 0);
        if (jumped) {                                  // a spawn: be there, do not slide there
          const ix = f < 0.5 ? older : newer;
          c.x = h[ix + 1]; c.y = h[ix + 2]; c.z = h[ix + 3]; c.yaw = h[ix + 4]; c.pitch = h[ix + 5]; alive = h[ix + 6] !== 0;
          if (f >= 0.5 && !c.freshDone) { c.fresh = true; c.freshDone = true; }
        } else {
          c.freshDone = false;
          c.x = h[older + 1] + dx * f; c.y = h[older + 2] + dy * f; c.z = h[older + 3] + dz * f;
          c.yaw = angLerp(h[older + 4], h[newer + 4], f); c.pitch = h[older + 5] + (h[newer + 5] - h[older + 5]) * f;
          alive = (f < 1 ? h[older + 6] : h[newer + 6]) !== 0;
          if (span > 0) { c.vx = dx / (span / 1000); c.vz = dz / (span / 1000); }
        }
      }
      if (!c.known) { c.known = true; c.fresh = true; }
      if (alive && !c.alive) c.fresh = true;
      c.alive = alive;
      if (c.fresh) { c.vx = 0; c.vz = 0; }
      c.speed = Math.hypot(c.vx, c.vz);
    }
  };

  Object.defineProperty(client, 'unacked', { get: () => shots.length });

  client.dispose = () => { offTick(); offClose(); inputFn = null; };
  return client;
}
