// Lobby, ready, start, touch stick, results and rematch with two real pages, one of them a phone.
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { openLab } from '/home/games/online/testkit/lab.mjs';
const out = fileURLToPath(new URL('../out/', import.meta.url)), t = Date.now(), T = (m) => console.log(((Date.now() - t) / 1000).toFixed(1) + 's', m);
const lab = await openLab({ game: fileURLToPath(new URL('..', import.meta.url)), players: 2, view: ['wide', 'phone'], draw: 'first', latency: 40, jitter: 15, seconds: 110 });
try {
  const [a, b] = lab.players;
  for (const p of [a, b]) await p.until(() => window.__screen?.() === 'lobby');
  T('lobby ' + JSON.stringify(lab.timings));
  await Promise.all([a.shot(out + 'lobby-desktop.jpg'), b.shot(out + 'lobby-phone.jpg')]);
  // The guest readies up with a real tap, the host presses start with a real click.
  await b.click(/ready/i);
  await a.until(() => Object.values(window.__net.shared.lobby.seats).some((s) => s.ready));
  T('guest is ready');
  await a.click(/start/i);
  for (const p of [a, b]) await p.until(() => window.__screen() === 'play');
  T('playing');
  const box = b.page.viewportSize(), x0 = await b.eval(() => window.__net.byIndex(window.__net.me.index) && 1);
  const before = await a.eval((i) => window.__net.state.p[window.__net.byIndex(i).id].x, 1);
  await b.touch([{ id: 1, x: 90, y: box.height - 160 }], 'start'); await b.touch([{ id: 1, x: 160, y: box.height - 160 }], 'move');
  await a.page.waitForTimeout(1200);
  await b.shot(out + 'play-phone.jpg'); await a.shot(out + 'play-desktop.jpg');
  await b.touch([], 'end');
  const after = await a.eval((i) => window.__net.state.p[window.__net.byIndex(i).id].x, 1);
  T('touch stick moved the guest on the host from ' + before.toFixed(1) + ' to ' + after.toFixed(1)); assert.ok(after > before + 5);
  for (const p of [a, b]) await p.until(() => window.__screen() === 'results', null, { timeout: 45000 });
  await a.page.waitForTimeout(900); await Promise.all([a.shot(out + 'results-desktop.jpg'), b.shot(out + 'results-phone.jpg')]);
  T('results');
  for (const p of [a, b]) await p.eval(() => window.__net.act('rematch'));
  await b.until(() => window.__screen() === 'play' && window.__net.shared.lobby.round === 2);
  T('rematch runs'); lab.assertClean(); console.log('warnings', await a.eval(() => window.__net.stats.warnings));
} catch (e) { console.log('FAIL', e.message.slice(0, 900)); process.exitCode = 1; }
await lab.close();
