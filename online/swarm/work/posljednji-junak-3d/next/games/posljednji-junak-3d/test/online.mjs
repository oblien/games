// Real ONVO player, real room worker, real Chromium. About a minute. node test/online.mjs
// STARTER by the technical director: two people meet, walk and start. The integrator adds the steps of docs/PLAN.md section 11.
import assert from 'node:assert/strict';
import { openLab } from '../../../testkit/lab.mjs';

const lab = await openLab({ game: 'posljednji-junak-3d', players: 2, view: ['desktop', 'phone'], draw: false, latency: 45, jitter: 15, seconds: 170 });
const step = (text) => console.log(((performance.now() - began) / 1000).toFixed(1) + ' s', text);
const began = performance.now();
const me = () => { const s = window.__junak.client.state, h = s.heroes[s.me]; return h && { slot: s.me, x: Math.round(h.x), y: Math.round(h.y), act: h.act, hp: Math.round(h.hp), place: s.run.place, foes: s.foes.filter((f) => f.on).length, crew: s.crew.map((c) => c.name + (c.bot ? '*' : '')) }; };
try {
  const [host, guest] = lab.players;
  for (const p of [host, guest]) await p.until(() => window.__junak?.net.phase === 'live' && window.__junak.client.state.me >= 0, null, { timeout: 90000, label: 'live with a hero' });
  const spots = [await host.eval(me), await guest.eval(me)];
  step('both are in the camp ' + JSON.stringify(spots));
  assert.ok(Math.hypot(spots[0].x - spots[1].x, spots[0].y - spots[1].y) > 30, 'everybody has an own spot');
  await host.eval(() => { window.__junak.net.act('start').catch((e) => { window.__startError = String(e); }); });
  for (const p of [host, guest]) await p.until(() => /^map:/.test(window.__junak.client.state.run.place), null, { timeout: 40000, label: 'mission place' });
  step('mission started ' + JSON.stringify(await guest.eval(me)));
  const before = await host.eval(() => ({ ...window.__junak.client.state.heroes[window.__junak.client.state.me] }.x));
  await host.focusGame(); await host.hold('KeyD', 900);
  const slot = (await host.eval(me)).slot, after = (await host.eval(me)).x;
  assert.ok(after - before > 40, 'host walks: ' + before + ' -> ' + after);
  await guest.until(([s, x]) => Math.abs(window.__junak.client.state.heroes[s].x - x) < 60, [slot, after], { timeout: 15000, label: 'guest sees the walk' });
  step('guest sees the host walk');
  await guest.until(() => window.__junak.client.state.foes.some((f) => f.on), null, { timeout: 40000, label: 'soldiers on the guest' });
  step('soldiers on both screens ' + JSON.stringify(await guest.eval(me)));
  lab.assertClean();
  step('clean');
} finally { await lab.close(); }
