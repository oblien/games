// The real room: two people play from the invite to a running match. About 60 s. Owner: core. The full scenario is in docs/PLAN.md section 12.
import assert from 'node:assert/strict';
import { openLab } from '../../../testkit/lab.mjs';

const lab = await openLab({ game: 'league-of-football', players: 2, view: ['desktop', 'phone'], latency: 45, jitter: 15, seconds: 110 });
const began = Date.now(), step = (text) => console.log(((Date.now() - began) / 1000).toFixed(1) + ' s  ' + text);
try {
  const [host, guest] = lab.players;
  for (const p of lab.players) await p.until(() => window.__qa?.ready && window.__screen === 'lobby', null, 60000);
  step('both are in the lobby');
  await host.eval(() => window.__qa.start({ size: 2, half: 60 }));
  for (const p of lab.players) await p.until(() => window.__qa.frame.phase === 'play' && window.__screen === 'play', null, 20000);
  step('the match runs for both');
  const slots = await Promise.all(lab.players.map((p) => p.eval(() => window.__qa.client.me)));
  assert.notEqual(slots[0], slots[1]);
  assert.ok(slots.every((s) => s >= 0), 'both have a body');
  await host.eval(() => { const b = window.__qa.w.balls[0]; Object.assign(b, { owner: -1, last: 0, x: 0, y: 1, z: -25, vx: 0, vy: 0, vz: -22, shot: { by: 0, charge: 0, at: window.__qa.w.time, x: 0, z: -14, els: [], from: -1, kmh: 80 } }); });
  await guest.until(() => window.__qa.frame.info?.score[0] === 1, null, 8000);
  step('a goal of the host arrives on the phone');
  lab.assertClean();
  console.log('ok');
} finally { await lab.close(); }
