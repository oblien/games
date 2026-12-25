import { openLab } from '/home/games/online/testkit/lab.mjs';
const t = Date.now(), T = (m) => console.log(((Date.now() - t) / 1000).toFixed(1) + 's', m);
const lab = await openLab({ game: process.cwd(), players: 2, view: ['wide', process.argv[2] ?? 'phone'], draw: 'first', latency: 40, jitter: 15, seconds: 55 });
T('open ' + JSON.stringify(lab.timings));
for (let i = 0; i < 5; i++) {
  await lab.host.page.waitForTimeout(2500);
  for (const p of lab.players) {
    const s = await p.eval(() => ({ screen: window.__screen?.(), phase: window.__net?.phase, players: window.__net?.players?.length, reason: window.__net?.leaveReason, stats: window.__net?.stats })).catch((e) => ({ err: e.message.slice(0, 120) }));
    T('p' + p.index + ' ' + JSON.stringify(s).slice(0, 420) + ' closes=' + JSON.stringify(p.closes) + ' errors=' + JSON.stringify(p.errors).slice(0, 300));
  }
}
for (const p of lab.players) console.log('logs', p.index, p.logs.slice(-6).join('\n   ').slice(0, 900));
await lab.close();
