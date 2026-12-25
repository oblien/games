// One real ONVO room, about a minute: host on a desktop, guest on a phone, second guest. Start, walk, flood, meeting, vote, lost connection, run, results, rematch.
// node test/online.mjs [--lab plain] [--referee]   Owner: the integrator. SKELETON: uses __qa for most requests. Replace them with real clicks and taps once the HUD is in.
import assert from 'node:assert/strict';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openLab } from '../../../testkit/lab.mjs';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), part = args.includes('--lab') ? args[args.indexOf('--lab') + 1] : null, trusted = args.includes('--referee');
const lab = await openLab({ game: part ? join(dir, 'dist-lab', part) : dir, players: 3, view: ['desktop', 'phone', 'desktop'], draw: ['first', 'first', false], latency: 40, jitter: 20, seconds: 170, label: 'undertow online', ...(trusted ? { rules: join(dir, 'dist/referee.mjs') } : {}) });
const step = (text) => console.log(((performance.now() - t0) / 1000).toFixed(1).padStart(6), text), t0 = performance.now();
try {
  const all = lab.players, [host, phone, third] = all, every = (fn, arg, o) => Promise.all(all.map((p) => p.until(fn, arg, o)));
  const phase = (name) => every((n) => window.__qa.model.frame.phase === n, name, { timeout: 45000, label: 'phase ' + name });
  await every(() => window.__qa?.ready && window.__qa.session.phase === 'live' && window.__qa.session.mine?.i >= 0, null, { timeout: 40000, label: 'everybody live' });
  step('live: ' + (await Promise.all(all.map((p) => p.eval(() => window.__qa.session.mode + ' as ' + window.__qa.session.mine.i)))).join(', '));
  for (const p of [phone, third]) await p.eval(() => window.__qa.session.act('ready', { ready: true }));
  await host.eval(() => window.__qa.session.act('start')).catch(() => {});
  await phase('tide');
  const sides = await Promise.all(all.map((p) => p.eval(() => window.__qa.session.mine.side)));
  step('tide, sides ' + sides);
  // A guest walks with real keys, the others see it where it is.
  await third.focusGame();
  const where = () => third.eval(() => [window.__qa.model.frame.me.x, window.__qa.model.frame.me.y, window.__qa.session.mine.i]);
  const from = await where();
  // On a busy computer a page may draw only a few pictures per second, so keep walking until it shows.
  let to = from, gap = 99;
  for (const key of ['KeyA', 'KeyS', 'KeyD', 'KeyW', 'KeyA', 'KeyS']) if (Math.hypot(to[0] - from[0], to[1] - from[1]) < 1.2) await third.hold(key, 900), (to = await where());
  assert.ok(Math.hypot(to[0] - from[0], to[1] - from[1]) > 1, 'the guest walked ' + JSON.stringify([from, to, await third.eval(() => [window.__qa.model.frame.me.status, window.__qa.model.frame.view.me.speed, document.hasFocus()])]) + ' at ' + (await third.fps(1000)).toFixed(1) + ' fps');
  // The host needs a moment on a busy computer, then both have to agree.
  for (let k = 0; !trusted && k < 25 && gap > 0.6; k++) {
    await host.page.waitForTimeout(200);
    to = await where();
    const seen = await host.eval((i) => { const a = window.__qa.session.debug.state.actors[i]; return [a.x, a.y, a.warp, a.claim?.warp, a.auto]; }, to[2]);
    gap = Math.hypot(seen[0] - to[0], seen[1] - to[1]);
    if (k === 24) console.log('guest', to, 'host', seen);
  }
  assert.ok(trusted || gap <= 0.6, 'the host has the guest at the same place');
  step('walked ' + Math.hypot(to[0] - from[0], to[1] - from[1]).toFixed(1) + ' m');
  if (!trusted) {
    await host.eval(() => { const s = window.__qa.session.debug.state; s.round.until = s.now + 200; });
    await phase('alibi');
    await every(() => { const { session } = window.__qa, t = session.mine.truth; return t && session.act('say', { c: { k: 'alibi', r: t.r, w: t.w } }).then(() => true); });
    await phase('floor');
    step('talking');
    await every(() => window.__qa.session.act('vote', { t: -1 }).then(() => true));
    await phase('tide');
    step('back in the lab, wet: ' + (await phone.eval(() => window.__qa.session.shared.lab.wet)));
    const before = await phone.eval(() => [window.__qa.session.mine.i, window.__qa.session.mine.side]);
    await phone.drop();
    await phone.until(() => window.__qa.session.phase !== 'live', null, { label: 'connection lost' });
    await phone.until(() => window.__qa.session.phase === 'live' && window.__qa.model.frame.phase === 'tide', null, { timeout: 25000, label: 'back again' });
    assert.deepEqual(await phone.eval(() => [window.__qa.session.mine.i, window.__qa.session.mine.side]), before);
    step('reconnected with the same body');
    await host.eval(() => { const s = window.__qa.session.debug.state; s.work.units = s.work.goal; });
    await phase('run');
    step('masks off');
    await host.eval(() => { const s = window.__qa.session.debug.state; s.round.until = s.now; });
    await every(() => window.__qa.session.shared.lobby.phase === 'results', null, { timeout: 20000, label: 'results' });
    const titles = await Promise.all(all.map((p) => p.eval(() => window.__qa.session.shared.lobby.results.title)));
    assert.equal(new Set(titles).size, 1);
    step('results: ' + titles[0]);
    await host.shot(join(dir, 'test/out/online-results.jpg'));
    await every(() => window.__qa.session.act('rematch').then(() => true));
    await every(() => window.__qa.session.shared.lobby.phase !== 'results', null, { timeout: 30000, label: 'rematch' });
    step('rematch');
  }
  const net = await host.eval(() => { const n = window.__qa.session.net?.stats; return n && { snapshot: n.snapshotMax, checkpoint: n.checkpointBytes, warnings: n.warnings }; });
  step('budgets ' + JSON.stringify(net));
  lab.assertClean();
  console.log('ONLINE OK' + (trusted ? ' with the trusted referee' : ''));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await lab.close();
}
