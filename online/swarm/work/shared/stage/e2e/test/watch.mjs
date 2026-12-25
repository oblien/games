import { fileURLToPath } from 'node:url';
import { openLab } from '/home/games/online/testkit/lab.mjs';
const t = Date.now(), T = (...m) => console.log(((Date.now() - t) / 1000).toFixed(1) + 's', ...m);
const lab = await openLab({ game: fileURLToPath(new URL('..', import.meta.url)), players: 2, view: ['wide', 'phone'], draw: 'first', latency: 40, jitter: 15, seconds: 58 });
try {
  const [a, b] = lab.players;
  for (const p of [a, b]) await p.until(() => window.__screen?.() === 'lobby');
  T('lobby');
  await b.click(/ready/i);
  await a.until(() => Object.values(window.__net.shared.lobby.seats).some((s) => s.ready));
  await a.click(/start/i);
  for (let i = 0; i < 24; i++) {
    const look = () => { const l = window.__net.shared.lobby; return [window.__screen(), l?.phase, Math.round(window.__net.time()), 'ends', Math.round(window.__net.shared.ends), 'resEnds', l?.endsAt, window.__net.phase, document.querySelector('.st-screen')?.className].join(' '); };
    const [x, y] = await Promise.all([a.eval(look), b.eval(look)]);
    T('A', x, '| B', y);
    if (/results/.test(x) && /results/.test(y)) break;
    await a.page.waitForTimeout(800);
  }
  try { lab.assertClean(); T('clean'); } catch (e) { T('NOT CLEAN', e.message.slice(0, 900)); }
} catch (e) { console.log('FAIL', e.message.slice(0, 900)); }
await lab.close();
