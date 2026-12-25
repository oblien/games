// The real thing: ONVO's player and room worker, one host and one phone guest, about a minute.
// node build.mjs && node test/online.mjs [folder for pictures] [--as core]   (--as: test the private build made with node build.mjs --as core)
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { openLab } from '../../../testkit/lab.mjs';

const at = process.argv.indexOf('--as'), game = at > 0 ? join(import.meta.dirname, '..', 'dist-' + process.argv[at + 1]) : 'archery';
const out = process.argv[2]?.startsWith('--') ? undefined : process.argv[2];
if (out) mkdirSync(out, { recursive: true });
const lab = await openLab({ game, players: 2, view: ['desktop', 'landscape'], draw: out ? 'first' : false, latency: 45, jitter: 15, seconds: 110, label: 'archery online' });
const shot = (p, name) => (out ? p.shot(join(out, name + '.jpg')) : null);
try {
  const [host, guest] = lab.players, all = lab.players;
  for (const p of all) await p.until(() => window.__net?.phase === 'live' && window.__qa?.state?.ready && !!window.__qa.state.me);
  await shot(host, '1-lobby');
  await host.eval(() => window.__net.act('option', { key: 'mode', value: 'heist' }));
  await host.eval(() => window.__net.act('start'));
  for (const p of all) await p.until(() => window.__qa.state.mode === 'heist' && window.__qa.ui.screen === 'play' && window.__qa.state.me?.alive);
  await guest.focusGame();
  const from = await guest.eval(() => ({ x: __qa.client.body.x, z: __qa.client.body.z }));
  await guest.hold('KeyW', 900);
  const to = await guest.eval(() => ({ x: __qa.client.body.x, z: __qa.client.body.z, slot: __qa.state.me.i }));
  assert.ok(Math.hypot(to.x - from.x, to.z - from.z) > 0.8, 'the guest can walk'); // one spawn has a wall two metres ahead
  await host.page.waitForTimeout(400);
  const seen = await host.eval((slot) => { const a = __qa.state.archers.find((x) => x.i === slot); return { x: a.x, z: a.z }; }, to.slot);
  const now = await guest.eval(() => ({ x: __qa.client.body.x, z: __qa.client.body.z }));
  assert.ok(Math.hypot(seen.x - now.x, seen.z - now.z) < 1.5, 'the host sees the guest where he is: ' + JSON.stringify([seen, now]));
  await shot(host, '2-host');
  await shot(guest, '3-guest');
  await host.page.waitForTimeout(6000);
  const facts = await host.eval(() => ({ ...window.__net.stats, archers: __qa.state.archers.length, arrows: __qa.world.nextArrow }));
  console.log(JSON.stringify(facts));
  assert.ok(facts.snapshotMax < 1700 && facts.archers === 6 && facts.arrows > 3);
  lab.assertClean();
  console.log('online ok');
} finally {
  await lab.close();
}
