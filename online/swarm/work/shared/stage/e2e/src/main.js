// A complete small online game on the shared modules: lobby, bots, prediction-free movement, results, rematch, host change.
// Copy the structure, not the look. Build: node build.mjs. Real two-player test: node test/online.mjs
import { createNet } from '/home/games/online/shared/net.js';
import { createLobby } from '/home/games/online/shared/lobby.js';
import { createStage } from '/home/games/online/shared/stage.js';
import { createInput } from '/home/games/online/shared/input.js';
import { createInterpolator } from '/home/games/online/shared/interp.js';
import { createRng } from '/home/games/online/shared/rng.js';
const lobby = createLobby({ minPlayers: 2, maxPlayers: 8, bots: { fill: 4 }, countdownMs: 2500, resultsMs: 12000,
  options: [{ key: 'len', label: 'Round length', default: 12, values: [{ value: 12, label: '12 s' }, { value: 60, label: '1 min' }] }, { key: 'fast', label: 'Turbo', type: 'toggle', default: false, icon: 'bolt' }],
  picks: [{ id: 'fox', name: 'Finn', blurb: 'Fast and rude.', icon: '🦊', color: '#ff8a2b', stats: { Speed: 5, Power: 2 } }, { id: 'bear', name: 'Bruno', blurb: 'Takes his time.', icon: '🐻', color: '#8d6748', stats: { Speed: 2, Power: 5 } }] });
export function mount(root, game) {
  root.style.cssText = 'position:relative;width:100vw;height:100vh;overflow:hidden';
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; root.append(canvas);
  const c = canvas.getContext('2d');
  const stage = createStage(root, { game, title: 'Coin Rush', tagline: 'Shiny things. Sharp elbows.', skin: 'comic', art: { background: 'scene' } });
  const input = createInput(canvas, { layer: stage.layer('world'), actions: { dash: { keys: ['Space'], button: { slot: 'a', icon: 'dash', label: 'Dash' } } }, axes: { move: {} } });
  const units = createInterpolator();
  const fresh = () => ({ p: {}, coins: [], rng: 7, ends: 0 });
  const place = (s) => { const r = createRng({ state: s.rng }); const v = [Math.round(r.range(5, 95)), Math.round(r.range(5, 95))]; s.rng = r.state; return v; };
  const net = createNet(game, {
    neutral: { x: 0, y: 0 },
    init: (ctx) => ({ ...fresh(), lobby: lobby.init(ctx) }),
    checkpoint: (s) => s, restore: (saved, ctx, last) => ({ ...fresh(), ...saved, lobby: lobby.restore(saved?.lobby, last.shared?.lobby, ctx) }),
    join(s, seat, ctx) { lobby.join(s.lobby, seat, ctx); s.p[seat.id] ??= { x: 20 + seat.index * 12, y: 50, n: 0, dash: 0 }; },
    leave(s, seat, ctx) { lobby.leave(s.lobby, seat, ctx); delete s.p[seat.id]; },
    input: (s, seat, d) => { const l = Math.max(1, Math.hypot(+d?.x || 0, +d?.y || 0)); return { x: (+d?.x || 0) / l, y: (+d?.y || 0) / l }; },
    action(s, seat, name, data, ctx) { if (lobby.owns(name)) return lobby.action(s.lobby, seat, name, data, ctx); if (name === 'dash' && ctx.time > s.p[seat.id].dash) { s.p[seat.id].dash = ctx.time + 2000; s.p[seat.id].boost = ctx.time + 250; return; } throw Error('Not yet'); },
    bot(s, seat) { const p = s.p[seat.id], t = s.coins[seat.index % Math.max(1, s.coins.length)] ?? [50, 50]; return { x: Math.sign(t[0] - p.x), y: Math.sign(t[1] - p.y) }; },
    step(s, dt, ctx) {
      if (lobby.step(s.lobby, ctx) === 'play') { s.ends = Math.round(ctx.time + s.lobby.opts.len * 1000); s.coins = [0, 1, 2, 3, 4, 5].map(() => place(s)); for (const p of Object.values(s.p)) p.n = 0; }
      if (s.lobby.phase !== 'play') return;
      for (const seat of ctx.seats) { const p = s.p[seat.id], i = ctx.input(seat), v = (p.boost > ctx.time ? 90 : 26) * dt; p.x = Math.max(2, Math.min(98, p.x + i.x * v)); p.y = Math.max(2, Math.min(98, p.y + i.y * v));
        s.coins.forEach((k, j) => { if (Math.hypot(k[0] - p.x, k[1] - p.y) < 5) { p.n++; s.coins[j] = place(s); ctx.broadcast('coin', { i: seat.index, x: k[0], y: k[1] }); } }); }
      if (ctx.time > s.ends) { const rows = ctx.seats.map((x) => ({ id: x.id, score: s.p[x.id].n })).sort((a, b) => b.score - a.score); lobby.finish(s.lobby, { title: ctx.seat(rows[0].id).name + ' wins!', rows, awards: [{ icon: 'fire', title: 'Greedy', player: rows[0].id, text: rows[0].score + ' coins' }] }, ctx); }
    },
    snapshot: (s, ctx) => ({ p: ctx.seats.map((x) => [x.index, +s.p[x.id].x.toFixed(1), +s.p[x.id].y.toFixed(1)]), k: s.coins }),
    shared: (s, ctx) => ({ lobby: lobby.view(s.lobby), ends: s.ends, score: Object.fromEntries(Object.entries(s.p).map(([k, p]) => [k, p.n])) }),
    onSnapshot(d, info) { if (info.reset) units.reset(); units.push(info.time, d.p.map(([i, x, y]) => [i, { x, y }])); coins = d.k; },
    onEvent(name, d) { if (name === 'coin') { const [x, y] = at(d.x, d.y); stage.pop(x, y, '+1', { tone: 'accent' }); } },
    onShared: () => ui(), onPlayers: () => ui(), onPhase: () => ui(),
  });
  let coins = [];
  const size = () => { canvas.width = root.clientWidth; canvas.height = root.clientHeight; };
  const at = (x, y) => [stage.safe.x + (x / 100) * stage.safe.width, stage.safe.y + (y / 100) * stage.safe.height];
  let screen;
  function ui() { if (!net) return; screen = stage.flow({ net, def: lobby.def, title: { meta: ['2-8 players'], how: [{ icon: 'pad', title: 'Run', text: 'Grab coins.', keys: '[WASD] Move  [Space] Dash', touch: 'Left thumb runs' }] }, results: (r) => ({ ...r, columns: [{ key: 'score', label: 'Coins' }] }) }); input.enabled(screen === 'play'); }
  size(); ui();
  let last = performance.now();
  const frame = (t) => { const dt = Math.min(0.1, (t - last) / 1000); last = t; const f = input.poll(dt); net.sendInput({ x: +f.move.x.toFixed(2), y: +f.move.y.toFixed(2) }); if (f.pressed('dash')) net.press('dash');
    if (canvas.width !== root.clientWidth || canvas.height !== root.clientHeight) size();
    c.fillStyle = '#5fae57'; c.fillRect(0, 0, canvas.width, canvas.height);
    for (const [x, y] of coins ?? []) { const [a, b] = at(x, y); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(a, b, 9, 0, 7); c.fill(); }
    for (const [i, u] of units.sample(net.time() - net.delay)) { const who = net.byIndex(i), [a, b] = at(u.x, u.y); c.fillStyle = who?.color ?? '#fff'; c.beginPath(); c.arc(a, b, 18, 0, 7); c.fill(); if (who) stage.hud.tag(i, { x: a, y: b - 24, name: who.name, color: who.color, me: who === net.me }); }
    if (screen === 'play') { stage.hud.timer(Math.max(0, (net.shared.ends - net.time()) / 1000)); stage.hud.score({ list: net.players.map((p) => ({ id: p.id, name: p.name, color: p.color, score: net.shared.score?.[p.id] ?? 0, me: p === net.me })) }); }
    requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  if (window.__QA__) window.__screen = () => { ui(); return screen; }; // tests read what is on screen
  return { ...net.handlers, viewport: (v) => { stage.viewport(v); input.viewport(v); size(); }, focus: (a) => input.focus(a) };
}
