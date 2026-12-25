import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
const which = process.argv[2];
const { createNet } = await import(which === 'before' ? './shared/net-before.js' : './shared/net.js');
const pct = (a, p) => a.length ? Math.round(a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))]) : NaN;
async function run(name, { seats, stall, latency = 50, jitter = 30, every = 3, views = false, join = false, seconds = 20, tier = 'free' }) {
  const sum = { refused: 0, ok: 0, disorder: 0, lost: 0, delay: [], join: [], saves: 0, actions: [], limited: 0, dupe: 0 };
  for (let seed = 1; seed <= 6; seed++) {
    const room = fakeRoom({ seats, latency, jitter, stall, seed, tier });
    const got = new Map(); let sent = 0, stop = false; const order = [];
    const add = (game) => {
      const mine = []; let net;
      net = createNet(game, {
        neutral: 0, checkpointMs: 2000,
        init: () => ({ v: 0, seen: {} }), restore: (s) => s ?? { v: 0, seen: {} }, checkpoint: (s) => ({ v: s.v }),
        step(s, dt, ctx) { s.v++; if (!stop && ctx.tick % every === 0) ctx.broadcast('n', [++sent, room.now, 'x'.repeat(60)]); },
        snapshot: (s) => s.v, shared: (s) => ({ slow: Math.floor(s.v / 45) }),
        ...(views ? { privateView: (s, seat) => ({ me: seat.index, v: Math.floor(s.v / 30) }) } : {}),
        action(s, seat, name, d) { (s.seen[seat.index] ??= []).push(d); return d; },
        onEvent: (n, d) => n === 'n' && mine.push([d[0], room.now - d[1]]),
      });
      room.attach(game, net.handlers); got.set(net, mine); return net;
    };
    const nets = room.games.map(add);
    await room.advance(2000);
    const c0 = { ...room.counters }; for (const m of got.values()) m.length = 0;
    const from = sent;
    let late, joined;
    if (join) { late = add(await room.join('Late')); const t0 = room.now; for (let i = 0; i < 200 && late.phase !== 'live'; i++) await room.advance(50); sum.join.push(late.phase === 'live' ? room.now - t0 : 99999); }
    const guest = nets[1]; let k = 0;
    for (let i = 0; i < seconds; i++) { for (let j = 0; j < 3; j++) { const t = room.now; guest.act('a', ++k).then(() => sum.actions.push(room.now - t), () => sum.lost++); } await room.advance(1000); }
    stop = true; await room.advance(4000);
    sum.refused += room.counters.limited - c0.limited; sum.ok += room.counters.events - c0.events; sum.saves += room.counters.saves - c0.saves;
    for (const [net, m] of got) { if (net.isHost || net === late) continue; const n = m.map(([a]) => a).filter((a) => a > from + 10); for (let i = 1; i < n.length; i++) if (n[i] < n[i - 1]) sum.disorder++; sum.lost += sent - from - 10 - new Set(n).size; sum.dupe += n.length - new Set(n).size; sum.delay.push(...m.map(([, d]) => d)); }
    const seen = nets[0].state.seen[1] ?? []; for (let i = 1; i < seen.length; i++) if (seen[i] !== seen[i - 1] + 1) order.push(seen[i]); sum.disorderAct = (sum.disorderAct ?? 0) + order.length;
    room.assertClean();
  }
  console.log(which.padEnd(7), name.padEnd(34), 'refused', ((100 * sum.refused) / (sum.refused + sum.ok)).toFixed(1).padStart(5) + '%', ' out of order', String(sum.disorder).padStart(4), ' lost', String(sum.lost).padStart(4), ' event ms p50/p95/max', [pct(sum.delay, 0.5), pct(sum.delay, 0.95), pct(sum.delay, 1)].join('/').padEnd(14), ' action p50/p95', [pct(sum.actions, 0.5), pct(sum.actions, 0.95)].join('/').padEnd(9), 'act disorder', sum.disorderAct, ' saves/min', Math.round((sum.saves / 6 / seconds) * 60), join ? ' join ms ' + sum.join.join(' ') : '');
}
await run('good line, 3 seats', { seats: 3, stall: null, latency: 35, jitter: 15 });
await run('wifi hiccups 120 ms, 3 seats', { seats: 3, stall: { every: 1100, ms: 120 } });
await run('bad wifi 220 ms, 3 seats', { seats: 3, stall: { every: 1500, ms: 220 } });
await run('awful 500 ms, 3 seats', { seats: 3, stall: { every: 2500, ms: 500 }, latency: 90, jitter: 60 });
await run('bad wifi, 8 seats, private views', { seats: 8, stall: { every: 1500, ms: 220 }, views: true, seconds: 12 });
await run('constant events, late join', { seats: 3, stall: { every: 1500, ms: 220 }, every: 1, join: true, seconds: 10 });
await run('PLUS room, bad wifi, 8 seats', { seats: 8, stall: { every: 1500, ms: 220 }, views: true, tier: 'plus', seconds: 12 });
