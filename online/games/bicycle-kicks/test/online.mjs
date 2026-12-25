// One real room with two people, without drawing (the flat engine), about a minute: lobby, start, play, results, rematch.
//   node build.mjs && node test/online.mjs
// Baseline by the technical director. The integrator extends it to the scenario of docs/PLAN.md section 9.
import assert from 'node:assert/strict';
import { openLab } from '../../../testkit/lab.mjs';

const t = Date.now(), T = (m) => console.log(((Date.now() - t) / 1000).toFixed(1) + 's', m);
const lab = await openLab({ game: 'bicycle-kicks', players: 2, view: ['desktop', 'phone'], draw: false, latency: 40, jitter: 15, seconds: 100 });
try {
  const [a, b] = lab.players;
  for (const p of [a, b]) await p.until(() => window.__screen?.() === 'lobby', null, { timeout: 40000 });
  T('lobby ' + JSON.stringify(lab.timings));
  await a.click(/start/i);
  for (const p of [a, b]) await p.until(() => window.__screen() === 'play', null, { timeout: 20000 });
  T('playing');
  const view = (p) => p.eval(() => { const V = window.__game.presenter.view; return { kids: V.kids.length, keepers: V.keepers.length, me: V.me && [V.me.x, V.me.z], side: V.side, ball: !!V.ball, clock: V.clock, phase: V.phase }; });
  const one = await view(b);
  assert.equal(one.kids, 4); assert.equal(one.keepers, 2); assert.ok(one.me && one.ball);
  assert.notEqual((await view(a)).side, one.side, 'two people start as rivals');
  await b.page.keyboard.down('KeyD');
  await a.page.waitForTimeout(1500);
  await b.page.keyboard.up('KeyD');
  const two = await view(b);
  T('guest ran from ' + one.me[0].toFixed(1) + ' to ' + two.me[0].toFixed(1) + ', clock ' + two.clock.toFixed(1));
  assert.ok(two.me[0] > one.me[0] + 1, 'right is right for both sides');
  await a.eval(() => { window.__game.net.state.W.clock = 0.5; });
  for (const p of [a, b]) await p.until(() => window.__screen() === 'results', null, { timeout: 20000 });
  T('results');
  for (const p of [a, b]) await p.eval(() => window.__game.net.act('rematch'));
  for (const p of [a, b]) await p.until(() => window.__screen() === 'play' && window.__game.net.shared.lobby.round === 2, null, { timeout: 20000 });
  T('rematch runs');
  lab.assertClean();
  console.log('warnings', JSON.stringify(await a.eval(() => window.__game.net.stats.warnings)));
} catch (e) { console.log('FAIL', String(e.stack ?? e).slice(0, 1500)); process.exitCode = 1; }
await lab.close();
