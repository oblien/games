// OWNER: net. Compact per-seat view format for co-op (docs/ARCHITECTURE.md "View").
//   encodeView(s, youId, opts) -> view (JSON, < 5 KB)    runs inside dist/rules.js (pure: the CODEC block is pasted there)
//   decodeView(prev, view, meId) -> state-shaped object   client side: world.js / hud.js / feel.js / camera.js read it as
//                                                          if it were the local Sim state (your id is renamed to meId).
// View fields: v (format), k (tick), t, you (your sim id), m (mode), tk (team kills), w ([wind x, y]), o (over 0/1),
//   wn (winner index), wt (winner team), p (one row per player, see ROW below), a (flying arrows), e (events),
//   S (static player data: only on full views), SK (stuck arrows: only when this seat just joined).
// Player row: [x, y, aimYaw, aimP, hp, flags(1 alive, 2 drawing, 4 bot, 8 armed, bits 4-6 ultimate charge), drawT, dodgeT, dodgeCd, invulnT, respawnT,
//   kills, deaths, streak, vx, vy, pins(flat [-1, id, dx, dy, z, ang, pitch, ...] or 0), best, lastKillerIndex(-1)]
// Arrow: [id, ownerIndex, x, y, z, vx, vy, vz, age, gravity]. Events: objects as the sim emits them, numbers rounded, player ids
//   replaced by indexes (fields id, by, winner, owner).
// CODEC-START
const VIEW_V = 1;
const VIEW_ID_KEYS = ['id', 'by', 'winner', 'owner', 'killer', 'victim'];
function r1(v) { return Math.round(v * 10) / 10; }
function r2(v) { return Math.round(v * 100) / 100; }
function r3(v) { return Math.round(v * 1000) / 1000; }
function encodeView(s, youId, opts) {
  const o = opts || {};
  const idx = {}; for (let i = 0; i < s.players.length; i++) idx[s.players[i].id] = i;
  const pi = id => (id in idx ? idx[id] : -1);
  const v = { v: VIEW_V, k: s.tick, t: r2(s.t), you: youId, m: s.mode || 'ffa', w: [r2(s.wind.x), r2(s.wind.y)], o: s.over ? 1 : 0 };
  if (s.mode === 'team') { v.tk = s.teamKills.slice(); if (s.over) v.wt = s.winnerTeam; }
  if (s.over) v.wn = pi(s.winner);
  v.p = s.players.map(p => {
    let pins = 0;
    if (p.pins.length) {
      pins = [-1];
      for (const q of p.pins) pins.push(q.id ?? pins.length, r3(q.dx ?? 0), r3(q.dy ?? 0), r3(q.z), r3(q.ang), r3(q.pitch ?? 0));
    }
    return [r2(p.x), r2(p.y), r3(Math.atan2(p.aimY, p.aimX)), r3(p.aimP), p.hp,
      (p.alive ? 1 : 0) | (p.drawing ? 2 : 0) | (p.bot ? 4 : 0) | (p.armed ? 8 : 0) | (p.ult << 4), r2(p.drawT), r2(Math.max(0, p.dodgeT)), r2(p.dodgeCd),
      r2(p.invulnT), r1(Math.max(0, p.respawnT)), p.kills, p.deaths, p.streak, r1(p.vx), r1(p.vy), pins, p.best,
      p.lastKiller ? pi(p.lastKiller) : -1];
  });
  v.a = s.arrows.map(a => [a.id, pi(a.owner), r2(a.x), r2(a.y), r2(a.z), r1(a.vx), r1(a.vy), r1(a.vz), r3(a.age), r2(a.gravity), a.ultimate ? 1 : 0]);
  v.e = s.events.map(e => {
    const out = {};
    for (const key in e) {
      const val = e[key];
      if (VIEW_ID_KEYS.indexOf(key) >= 0 && typeof val === 'string') out[key] = pi(val);
      else out[key] = typeof val === 'number' ? r2(val) : val;
    }
    return out;
  });
  if (o.full) {
    v.S = s.players.map(p => {
      const b = p.bow;
      return { id: p.id, n: p.name, c: p.color, tm: p.team, st: p.style || null, lk: p.look || null,
        b: [b.id, r3(b.drawMin), r3(b.drawFull), r2(b.vMin), r2(b.vMax), b.damage, b.headDamage, r2(b.moveSpeedDrawing)] };
    });
  }
  if (o.stuck) {
    const from = Math.max(0, s.stuck.length - (o.stuckMax || 40));
    v.SK = s.stuck.slice(from).map(q => [r2(q.x), r2(q.y), r2(q.z), r1(q.vx), r1(q.vy), r1(q.vz), pi(q.owner), q.wall]);
  }
  return v;
}
// CODEC-END

const TICK = 1 / 20, STUCK_MAX = 120;
/** Rebuild a Sim-shaped state from a view. prev = the last decoded state (or null). Returns null until a full view
 *  (with static data) arrives. The returned object reuses prev's arrays/objects where world.js compares identity. */
export function decodeView(prev, v, meId = 'you') {
  if (!v || !v.p) return prev || null;
  const S = v.S || (prev && prev._S);
  if (!S) return null;
  const ids = S.map(q => (q.id === v.you ? meId : q.id));
  const idOf = i => (i >= 0 && i < ids.length ? ids[i] : null);
  const st = prev && prev._S && prev.players.length === S.length ? prev : {
    t: 0, tick: 0, players: [], arrows: [], stuck: [], feed: [], events: [], wind: { x: 0, y: 0 },
    over: false, winner: null, mode: 'ffa', teamKills: null, winnerTeam: null, online: true,
  };
  const dtView = st !== prev ? 0 : Math.max(0, v.t - st.t);
  st._S = S; st.you = v.you; st.youIndex = S.findIndex(q => q.id === v.you);
  st.t = v.t; st.tick = v.k; st.mode = v.m; st.wind.x = v.w[0]; st.wind.y = v.w[1];
  st.over = !!v.o; st.winner = v.o ? idOf(v.wn) : null;
  st.teamKills = v.tk ? v.tk.slice() : null; st.winnerTeam = v.wt === undefined ? null : v.wt;
  st.teams = v.m === 'team' ? 2 : undefined;
  // players (objects reused across ticks so px/py = the previous view's position)
  for (let i = 0; i < S.length; i++) {
    const sd = S[i], r = v.p[i]; if (!r) continue;
    let p = st.players[i];
    if (!p) p = st.players[i] = { pins: [], brain: null };
    const wasAlive = p.alive, alive = !!(r[5] & 1);
    if (v.S || !p.bow) {
      const b = sd.b;
      p.bow = { id: b[0], drawMin: b[1], drawFull: b[2], vMin: b[3], vMax: b[4], damage: b[5], headDamage: b[6], moveSpeedDrawing: b[7] };
      p.name = sd.n; p.color = sd.c; p.team = sd.tm; p.style = sd.st; p.look = sd.lk;
    }
    p.id = ids[i];
    const teleport = p.x === undefined || (alive && !wasAlive);
    p.px = teleport ? r[0] : p.x; p.py = teleport ? r[1] : p.y;
    p.x = r[0]; p.y = r[1]; p.aimX = Math.cos(r[2]); p.aimY = Math.sin(r[2]); p.aimP = r[3]; p.hp = r[4];
    p.armed = !!(r[5] & 8); p.ult = (r[5] >> 4) & 7;
    p.alive = alive; p.drawing = !!(r[5] & 2); p.bot = (r[5] & 4) ? 'bot' : null;
    p.drawT = r[6]; p.dodgeT = r[7]; p.dodgeCd = r[8]; p.invulnT = r[9]; p.respawnT = r[10];
    p.kills = r[11]; p.deaths = r[12]; p.streak = r[13]; p.vx = r[14]; p.vy = r[15];
    const pins = r[16] || [];
    if (pins.length % 2 && pins[0] === -1) {
      if (p.pins.length * 6 + 1 !== pins.length || p.pins.at(-1)?.id !== pins[pins.length - 6]) {
        p.pins = [];
        for (let j = 1; j < pins.length; j += 6) p.pins.push({ id: pins[j], dx: pins[j+1], dy: pins[j+2],
          z: pins[j+3], ang: pins[j+4], pitch: pins[j+5] });
      }
    } else if (pins.length || p.pins.length) {
      // Old snapshots only carried angle and height.
      p.pins = [];
      for (let j = 0; j < pins.length; j += 2) p.pins.push({ id: j, ang: pins[j], z: pins[j + 1] });
    }
    p.best = r[17]; p.lastKiller = idOf(r[18]);
  }
  // flying arrows (px = previous view position; a new arrow starts one tick back along its velocity)
  const old = new Map(); for (const a of st.arrows) old.set(a.id, a);
  st.arrows = v.a.map(r => {
    const o = old.get(r[0]);
    return { id: r[0], owner: idOf(r[1]), x: r[2], y: r[3], z: r[4], vx: r[5], vy: r[6], vz: r[7], age: r[8], gravity: r[9], ultimate: !!r[10],
      px: o ? o.x : r[2] - r[5] * TICK, py: o ? o.y : r[3] - r[6] * TICK, pz: o ? o.z : r[4] - r[7] * TICK };
  });
  // events (ids back to strings), stuck arrows and the kill feed are rebuilt from them
  st.events = v.e.map(e => {
    const o = {};
    for (const k in e) o[k] = VIEW_ID_KEYS.indexOf(k) >= 0 && typeof e[k] === 'number' ? idOf(e[k]) : e[k];
    return o;
  });
  if (v.SK) {
    st.stuck.length = 0;
    for (const q of v.SK) st.stuck.push({ x: q[0], y: q[1], z: q[2], vx: q[3], vy: q[4], vz: q[5], owner: idOf(q[6]), wall: q[7] });
  }
  for (const f of st.feed) f.age += dtView;
  for (const e of st.events) {
    if (e.type === 'stick' && !v.SK) {
      st.stuck.push({ x: e.x, y: e.y, z: e.z, vx: e.vx || 0, vy: e.vy || 0, vz: e.vz || -1, owner: e.owner, wall: e.wall });
      if (st.stuck.length > STUCK_MAX) st.stuck.shift();
    } else if (e.type === 'kill') st.feed.push({ killer: e.by, victim: e.id, head: e.head, age: 0 });
  }
  if (st.feed.length && st.feed[0].age >= 5) st.feed = st.feed.filter(f => f.age < 5);
  return st;
}
export { encodeView, VIEW_V };
