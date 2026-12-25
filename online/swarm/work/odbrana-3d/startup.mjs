// Where does the time go when the room opens? Runs the real player, prints marks, long tasks and frame rates of both pages.
import { openLab } from '/home/games/online/testkit/lab.mjs';
import { loadavg } from 'node:os';
const began = Date.now(), mark = (text) => console.log(((Date.now() - began) / 1000).toFixed(1) + ' s  ' + text + '   load ' + loadavg()[0].toFixed(0));
const long = (p) => p.eval(() => new Promise((r) => {
  const out = []; let o;
  try { o = new PerformanceObserver((l) => { for (const e of l.getEntries()) out.push([Math.round(e.startTime), Math.round(e.duration)]); }); o.observe({ type: 'longtask', buffered: true }); } catch {}
  setTimeout(() => { o?.disconnect(); const total = out.reduce((n, e) => n + e[1], 0); r({ now: Math.round(performance.now()), count: out.length, total, worst: out.sort((a, b) => b[1] - a[1]).slice(0, 8), res: performance.getEntriesByType('resource').map((e) => [e.name.split('/').at(-1).slice(0, 24), Math.round(e.startTime), Math.round(e.duration)]).slice(0, 12), mem: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6) }); }, 400);
}));
const lab = await openLab({ game: 'odbrana-3d', players: 2, view: ['desktop', 'phone'], draw: false, latency: 45, jitter: 20, seconds: 100 });
try {
  mark('lab ready ' + JSON.stringify(lab.timings));
  const [host, guest] = lab.players;
  console.log('host', JSON.stringify(await long(host)));
  console.log('guest', JSON.stringify(await long(guest)));
  for (const p of lab.players) await p.until(() => window.__qa?.match.net.phase === 'live');
  mark('both live');
  console.log('fps lobby', (await host.fps(1500)).toFixed(1), (await guest.fps(1500)).toFixed(1));
  await host.eval(() => window.__qa.match.lobbyAct('option', { key: 'map', value: 0 }));
  await host.eval(() => window.__qa.match.lobbyAct('start'));
  for (const p of lab.players) await p.until(() => !!window.__qa.battle);
  mark('battle on both');
  console.log('host', JSON.stringify(await long(host)));
  console.log('guest', JSON.stringify(await long(guest)));
  for (let i = 0; i < 6; i++) {
    await new Promise((r) => setTimeout(r, 2500));
    const d = await Promise.all(lab.players.map((p) => p.eval(() => { const m = window.__qa.match; return { ...m.debug, clock: undefined, rtt: Math.round(m.net.rtt), step: +m.net.stats.stepMs.toFixed(2), drop: m.net.stats.dropped, tick2: window.__qaTick, t: Math.round(performance.now()) }; })));
    mark(JSON.stringify(d));
  }
  console.log('host', JSON.stringify(await long(host)));
  console.log('guest', JSON.stringify(await long(guest)));
  lab.assertClean();
  mark('done');
} catch (e) { console.log('FAILED', e.message); process.exitCode = 1; } finally { await lab.close(); }
