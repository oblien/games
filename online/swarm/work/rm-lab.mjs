import { openLab } from '/home/games/online/testkit/lab.mjs';
const draw = process.argv[2] === 'draw' ? ['first', 'first'] : false;
const lab = await openLab({ game: 'rainbow-mower', players: 2, view: ['desktop', 'landscape'], draw, seconds: 80, label: 'rainbow-mower sync probe' });
try {
  const [host, guest] = lab.players;
  for (const p of lab.players) await p.until(() => window.__rm?.client.net.phase === 'live');
  await host.eval(() => window.__rm.client.act('start').catch((e) => String(e)));
  for (let k = 0; k < 9; k++) {
    await host.page.waitForTimeout(2200);
    const rows = await Promise.all(lab.players.map((p) => p.eval(() => { const c = window.__rm.client, d = c.debug(), m = d.mirror, f = window.__rm.frame(); const now = c.net.time() - c.net.delay; return { host: c.net.isHost, screen: f?.screen, t: +(f?.t ?? 0).toFixed(1), world: m.world, n: m.n, snapN: d.newest?.n, queue: m.queue.length, q0: m.queue[0] && [m.queue[0].n, Math.round(m.queue[0].time - now)], asking: m.asking, full: m.stats.full, rev: m.stats.reverted, rtt: c.net.rtt, delay: Math.round(c.net.delay), ev: c.net.stats.events, retries: c.net.stats.retries, warn: c.net.stats.warnings.slice(0, 3) }; })));
    console.log(rows.map((r) => JSON.stringify(r)).join('\n'));
  }
  console.log('errors', lab.players.map((p) => p.errors));
} finally { await lab.close(); }
