import { createNet } from '/tmp/claude-0/s/473610495019/scratchpad/work/net2/shared/net.js';
import { createInterpolator } from '/home/games/online/shared/interp.js';
import { encode, decode, struct, list, uint, range } from '/home/games/online/shared/pack.js';
import { createLobby } from '/home/games/online/shared/lobby.js';
import note from '../note.txt';
const Snap = struct({ p: list(struct({ i: uint(4), x: range(0, 100, 0.01), y: range(0, 100, 0.01) }), 16) });
const lobby = createLobby({ minPlayers: 1, maxPlayers: 8, bots: { fill: 4 }, countdownMs: 800 });
export function mount(root, game) {
  const canvas = document.createElement('canvas'); root.append(canvas); canvas.width = 640; canvas.height = 360; const c = canvas.getContext('2d');
  const views = createInterpolator();
  const log = (window.__log = { events: [], files: null, errors: [] });
  if (__FORMAT__ === 'html') fetch('./assets/hello.txt').then((r) => r.text()).then((t) => (log.files = t), (e) => log.errors.push(String(e)));
  const net = createNet(game, {
    neutral: { x: 0, y: 0 },
    init: (ctx) => ({ lobby: lobby.init(ctx), p: {} }),
    restore: (saved, ctx, last) => ({ p: saved?.p ?? {}, lobby: lobby.restore(saved?.lobby, last.shared?.lobby, ctx) }),
    checkpoint: (s) => s,
    join(s, seat, ctx) { lobby.join(s.lobby, seat, ctx); s.p[seat.id] ??= { x: 50, y: 50, taps: 0 }; },
    leave(s, seat, ctx) { lobby.leave(s.lobby, seat, ctx); delete s.p[seat.id]; },
    input: (s, seat, d) => ({ x: Math.max(-1, Math.min(1, +d?.x || 0)), y: Math.max(-1, Math.min(1, +d?.y || 0)) }),
    action(s, seat, name, data, ctx) { if (lobby.owns(name)) return lobby.action(s.lobby, seat, name, data, ctx); if (name === 'tap') { s.p[seat.id].taps++; ctx.broadcast('tap', seat.index); return s.p[seat.id].taps; } throw Error('unknown'); },
    bot: (s, seat, dt, ctx) => ({ x: Math.cos(ctx.time / 700 + seat.index), y: Math.sin(ctx.time / 700 + seat.index) }),
    step(s, dt, ctx) { lobby.step(s.lobby, ctx); for (const seat of ctx.seats) { const i = ctx.input(seat), p = s.p[seat.id]; p.x = Math.max(0, Math.min(100, p.x + i.x * dt * 30)); p.y = Math.max(0, Math.min(100, p.y + i.y * dt * 30)); } },
    snapshot: (s, ctx) => encode(Snap, { p: ctx.seats.map((seat) => ({ i: seat.index, ...s.p[seat.id] })) }),
    shared: (s) => ({ lobby: lobby.view(s.lobby), taps: Object.fromEntries(Object.entries(s.p).map(([k, p]) => [k, p.taps])) }),
    onSnapshot(d, info) { const v = decode(Snap, d); if (info.reset) views.reset(); views.push(info.time, v.p.map((u) => [u.i, u])); },
    onEvent: (n, d) => log.events.push([n, d]),
  });
  window.net = net; window.view = () => [...views.sample(net.time() - net.delay)].map(([i, u]) => [i, u.x, u.y]);
  const keys = new Set(); addEventListener('keydown', (e) => keys.add(e.code)); addEventListener('keyup', (e) => keys.delete(e.code));
  const frame = () => { net.sendInput({ x: keys.has('KeyD') ? 1 : keys.has('KeyA') ? -1 : 0, y: 0 }); c.fillStyle = '#123'; c.fillRect(0, 0, 640, 360); for (const [i, x, y] of window.view()) { c.fillStyle = net.byIndex(i)?.color ?? '#fff'; c.fillRect(x * 6, y * 3.3, 24, 24); } c.fillStyle = '#fff'; c.fillText(net.phase + ' ' + note, 10, 340); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  return { ...net.handlers };
}
