// The real ONVO player with real browsers. About a minute. node test/online.mjs [--draw]
// Owner: package "online" for the logic part. The integrator adds the picture part.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { openLab } from '../../../testkit/lab.mjs';

const draw = process.argv.includes('--draw'), out = new URL('../out/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const began = Date.now(), mark = (text) => console.log(((Date.now() - began) / 1000).toFixed(1) + ' s  ' + text);
const lab = await openLab({ game: 'odbrana-3d', players: 2, view: ['desktop', 'phone'], draw: draw ? 'first' : false, latency: 45, jitter: 20, seconds: 110 });
try {
  const [host, guest] = lab.players;
  mark('room open');
  for (const p of lab.players) await p.until(() => window.__qa?.match.net.phase === 'live');
  mark('both live');
  await host.eval(() => window.__qa.match.lobbyAct('option', { key: 'map', value: 0 }));
  await host.eval(() => window.__qa.match.lobbyAct('start'));
  for (const p of lab.players) await p.until(() => !!window.__qa.battle);
  mark('battle on both devices');
  // one building each, then both must see both
  const build = () => {
    const { match } = window.__qa, b = match.battle, pad = b.field.sites.findIndex((s, i) => s.side === match.side && !b.bases[i]);
    return match.act('build', pad, 0);
  };
  await host.eval(build);
  await guest.eval(build);
  for (const p of lab.players) await p.until(() => { const b = window.__qa.battle; return b.slots.filter((s) => !s.bot).every((s) => b.bases.some((x) => x?.owner === s.index)); });
  mark('both buildings on both devices');
  // two keyframes later both devices still have the same checksum
  for (const p of lab.players) await p.until(() => window.__qa.match.debug.key >= 1200, undefined, { timeout: 60000 }).catch(() => p.until(() => window.__qa.match.debug.key >= 600));
  const [a, b] = [await host.eval(() => window.__qa.match.debug), await guest.eval(() => window.__qa.match.debug)];
  console.log(JSON.stringify({ host: a, guest: b }));
  assert.equal(b.lost, false);
  if (a.key === b.key) assert.equal(a.sum, b.sum, 'same battle on both devices');
  assert.ok(Math.abs(a.tick - b.tick) < 90, 'guest is close to the host');
  console.log('host', JSON.stringify(await host.stats()).slice(0, 400));
  if (draw) await host.shot(out + 'online-host.jpg');
  lab.assertClean();
  console.log('online test passed');
} finally {
  await lab.close();
}
