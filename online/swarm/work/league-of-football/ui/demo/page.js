// Demo of the interface without WebGL: real client, real rules, fake room, flat 2D picture. Only for pictures while building.
import './shim.js';
import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { createClient } from '/home/games/online/games/league-of-football/src/net/client.js';
import { createUi } from '/home/games/online/games/league-of-football/src/ui/index.js';
import * as sim from '/home/games/online/games/league-of-football/src/sim/index.js';
import { ARENAS } from '/home/games/online/games/league-of-football/src/data/arenas.js';
import { attackZ, yawOf } from '/home/games/online/games/league-of-football/src/protocol.js';

function fakeView(root) {
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; root.append(canvas);
  const c = canvas.getContext('2d'), cam = { x: 0, y: 6, z: 10, tx: 0, ty: 1, tz: 0, f: 1 };
  let side = 1, W = 0, H = 0, kind = 'match', basis = null;
  const size = () => { W = canvas.width = root.clientWidth; H = canvas.height = root.clientHeight; };
  size(); addEventListener('resize', size);
  function aimCam(f) {
    const tall = H > W, me = f.bodies[f.me], o = f.ball ?? { x: 0, z: 0 }; side = f.team === 1 ? -1 : 1;
    let x = me ? me.x * 0.65 + o.x * 0.35 : o.x * 0.8, z = me ? me.z * 0.65 + o.z * 0.35 : o.z;
    x = Math.max(-12, Math.min(12, x));
    const up = tall ? 11 : 6.2, back = tall ? 12 : 11, fov = tall ? 70 : 48;
    Object.assign(cam, { x, y: up, z: z + back * side, tx: x, ty: 1.1, tz: z - 3.2 * side, f: H / 2 / Math.tan((fov * Math.PI) / 360) });
    const fx = cam.tx - cam.x, fy = cam.ty - cam.y, fz = cam.tz - cam.z, l = Math.hypot(fx, fy, fz), F = [fx / l, fy / l, fz / l], R = [-F[2] / Math.hypot(F[0], F[2]), 0, F[0] / Math.hypot(F[0], F[2])];
    basis = { F, R, U: [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]] };
  }
  const project = (x, y, z, out = {}) => {
    const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, { F, R, U } = basis, d = dx * F[0] + dy * F[1] + dz * F[2], k = cam.f / Math.max(0.05, d);
    out.behind = d < 0.05; out.x = W / 2 + (dx * R[0] + dz * R[2]) * k; out.y = H / 2 - (dx * U[0] + dy * U[1] + dz * U[2]) * k; out.k = k; return out;
  };
  const near = (z) => { const lim = cam.z - 1.2 * side; return side > 0 ? Math.min(z, lim) : Math.max(z, lim); };
  const quad = (pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach(([x, y, z], i) => { const p = project(x, y, near(z)); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.closePath(); c.fill(); };
  return {
    ctx: { assets: { url: async (p) => (globalThis.__ASSETS.includes(p) ? 'http://demo.local/assets/' + p : Promise.reject(Error(p))) } }, world: { gfx: { canvas } },
    async load() {}, options() {}, show(k) { kind = k; }, viewport() {}, event() {}, handlers: {},
    toWorld: (x, y) => ({ x: x * side, z: y * side }),
    aim: (nx, ny, from, f) => ({ yaw: yawOf(nx * 6 * side, attackZ(f.team) * 10), h: ny > 0.2 ? 0.6 : null }), project,
    screenOf(slot, part, out) { const b = this.last?.bodies[slot]; return b ? project(b.x, b.y + 2.1 * b.size, b.z, out) : null; },
    draw(f) {
      this.last = f; if (!W) size(); aimCam(f);
      const g = c.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, '#141a4a'); g.addColorStop(0.7, '#4b3378'); g.addColorStop(1, '#d9765a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const a = ARENAS[f.arena], w = a.halfW, L = a.halfL;
      quad([[-w - 9, 0, -L - 14], [w + 9, 0, -L - 14], [w + 9, 0, L + 14], [-w - 9, 0, L + 14]], '#1b2550');
      for (let i = 0; i < 10; i++) quad([[-w, 0, -L + (i * L) / 5], [w, 0, -L + (i * L) / 5], [w, 0, -L + ((i + 1) * L) / 5], [-w, 0, -L + ((i + 1) * L) / 5]], i & 1 ? '#2f7a4a' : '#4c9c5a');
      for (const s of [-1, 1]) { const z = s * L; for (const [x1, y1, x2, y2] of [[-f.goalW / 2, 0, -f.goalW / 2, f.goalH], [f.goalW / 2, 0, f.goalW / 2, f.goalH], [-f.goalW / 2, f.goalH, f.goalW / 2, f.goalH]]) { const p = project(x1, y1, z), px = p.x, py = p.y, bh = p.behind, q = project(x2, y2, z); if (bh || q.behind) continue; c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, q.k * 0.12); c.beginPath(); c.moveTo(px, py); c.lineTo(q.x, q.y); c.stroke(); } }
      for (const b of f.bodies.filter(Boolean).sort((p, q) => (p.z - q.z) * side)) { const p = project(b.x, b.y, b.z); if (p.behind) continue; const k = p.k, x = p.x, y = p.y; c.fillStyle = b.team ? '#ff3b4e' : '#2e8bff'; c.beginPath(); c.roundRect(x - 0.3 * k, y - 1.45 * k * b.size, 0.6 * k, 1.45 * k * b.size, 0.25 * k); c.fill(); c.fillStyle = '#e9c39b'; c.beginPath(); c.arc(x, y - 1.62 * k * b.size, 0.2 * k, 0, 7); c.fill(); }
      for (const o of f.balls) { const p = project(o.x, o.y, o.z); if (p.behind) continue; c.fillStyle = o.charge > 2 ? '#ff8a1f' : '#fff'; c.shadowColor = '#ffb24a'; c.shadowBlur = o.charge * 14; c.beginPath(); c.arc(p.x, p.y, 0.24 * p.k, 0, 7); c.fill(); c.shadowBlur = 0; }
      return kind;
    },
  };
}
let S = null;
window.demo = {
  sim, get s() { return S; },
  async open({ seats = 1, solo = seats === 1, who = 0, insets = { top: 0, right: 0, bottom: 0, left: 0 }, names = ['Lena', 'Mia', 'Omar', 'Tariq', 'Bogdana'], load = 1 } = {}) {
    if (S) { S.ui.dispose(); S.clients.forEach((c) => c.dispose()); }
    document.body.replaceChildren();
    const root = document.createElement('div'); root.style.cssText = 'position:relative;width:100vw;height:100vh;overflow:hidden'; document.body.append(root);
    const room = fakeRoom({ seats, solo, latency: 25, jitter: 5, names }), clients = [], log = [];
    let ui = null;
    const view = fakeView(root), sound = { ui: (n) => log.push(n), audio: null };
    room.games.forEach((game, i) => { const c = createClient(game, { changed: () => { if (i === who) ui?.changed(); } }); room.attach(game, c.handlers); clients.push(c); });
    const client = clients[who], game = room.games[who];
    game.storage.set('profile', { v: 1, matches: 9, seen: {}, combos: ['fullHouse', 'demolition', 'tookOne'], career: { matches: 14, wins: 8, goals: 31, flux: 12, assists: 19, saves: 4, overloads: 9, longest: 27 }, set: {} });
    ui = createUi(root, { game, client, view, sound, canvas: view.world.gfx.canvas });
    client.on((n, d, i) => { log.push(n); ui.event(n, d, i); });
    S = { room, clients, client, ui, view, root, log, game };
    ui.handlers.viewport({ insets });
    ui.loading(0.4);
    await ui.load();
    if (load < 1) { ui.loading(load); return; }
    ui.ready();
    await this.run(400);
  },
  /** Virtual time. control(i, live) for the clients without a screen */
  async run(ms, control = () => ({ x: 0, z: 0, sprint: false, load: false, aim: 0 })) {
    const { clients, client, ui, view, room } = S;
    for (let t = 0; t < ms; t += 33) {
      clients.forEach((c, i) => { if (c !== client) c.frame(0.033, control(i, c.live)); });
      const f = client.frame(0.033, ui.poll(0.033, client.live));
      view.draw(f); ui.frame(0.033, f);
      await room.advance(33);
    }
  },
  /** Draw again with real time only, for animations */
  async settle(n = 12) { for (let i = 0; i < n; i++) { S.ui.frame(0.016, S.view.last); await new Promise((r) => requestAnimationFrame(r)); } },
  get w() { return S.clients[0].net.state.w; },
  async start(opts = {}, phase = 'play') {
    const h = S.clients[0];
    for (const [key, value] of Object.entries(opts)) { h.act('option', { key, value }); await this.run(120); }
    h.act('start'); await this.run(200);
    h.net.state.lobby.startsAt = 0; await this.run(200);
    if (phase === 'intro') return;
    for (let i = 0; i < 60 && this.w.phase !== phase; i++) { this.w.phaseUntil = Math.min(this.w.phaseUntil, this.w.time); await this.run(66); }
  },
  calm(on = true) { for (const b of this.w.bodies) if (b) b.bot.calm = on; },
  ball(slot, charge = 0, els = ['frost', 'void', 'volt'], fuse = 5) { const b = this.w.balls[0]; Object.assign(b, { owner: slot, last: slot, charge, els: els.slice(0, charge), fuseAt: charge === 3 ? this.w.time + fuse * 1000 : 0, shot: null, pass: null }); this.w.bodies[slot].graceUntil = this.w.time + 9000; },
  put(slot, v) { Object.assign(this.w.bodies[slot], v); },
  fire(name, d) { S.ui.event(name, d, { time: 0, own: false, replay: false }); },
  tap(text) { const b = [...document.querySelectorAll('button')].find((x) => x.getBoundingClientRect().width && x.textContent.toLowerCase().includes(text.toLowerCase())); b?.click(); return !!b; },
};
