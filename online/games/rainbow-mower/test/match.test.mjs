// Whole matches through the real netcode. OWNER: core. Extend it: items, goose, gold, feud, checkpoints, host change.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from './kit.mjs';

/** Stop the world, let the last packets arrive and compare every page with the host. */
async function sameLawn(g) {
  const w = g.world();
  w.frozen = true;
  g.drive.fill(null);
  await g.run(1500);
  for (const c of g.clients) {
    if (c.gone) continue;
    const { mirror } = c.debug();
    assert.equal(mirror.n, w.n);
    assert.deepEqual(mirror.truth, w.lawn.own);
    assert.deepEqual(mirror.lawn.own, w.lawn.own);
  }
}

test('three laggy players and three bots see the same lawn', async () => {
  const g = await play({ seats: 3, latency: 75, jitter: 25, loss: 0.05 });
  await g.start({ bots: 6 });
  await g.run(20000);
  const w = g.world();
  assert.equal(w.mode, 'rumble');
  assert.equal(w.mowers.filter(Boolean).length, 6);
  assert.ok(w.mowers.every((m) => !m || m.stat.cut > 100), 'everybody mows');
  await sameLawn(g);
  assert.deepEqual(g.room.errors, []);
  g.close();
});

test('a late friend takes over a bot and gets the whole lawn', async () => {
  const g = await play({ seats: 2, latency: 60 });
  await g.start({ bots: 4 });
  await g.run(9000);
  const late = await g.join('Late');
  const m = g.world().mowers.find((q) => q?.seat === late.net.me.id);
  assert.ok(m && !m.bot);
  await g.run(4000);
  assert.ok(m.stat.cut > 0);
  await sameLawn(g);
  g.close();
});

test('a feud is best of three in fresh worlds', async () => {
  const g = await play({ seats: 2, latency: 30 });
  await g.start({ mode: 'feud', bots: 0 });
  await g.run(5000);
  const first = g.world();
  assert.deepEqual([first.mode, first.mowers.filter(Boolean).map((m) => m.value).sort()], ['feud', [3, 6]]);
  for (let k = 0; k < 3 && g.host().net.shared.lobby.phase === 'play'; k++) {
    g.world().t = 74;
    await g.run(15500);
  }
  assert.equal(g.host().net.shared.lobby.phase, 'results');
  assert.ok(g.world().id > first.id && g.host().net.shared.lobby.results.title.includes('wins'));
  g.close();
});
test('the garden runs and pays into bales', async () => {
  const g = await play({ seats: 1, solo: true });
  await g.start({ mode: 'garden', bots: 4 });
  await g.run(12000);
  const w = g.world();
  assert.equal(w.mode, 'garden');
  assert.ok(w.lawn.count[1] > 400 && w.mowers.some((m) => m?.pack.length > 2));
  await sameLawn(g);
  g.close();
});
test('gold grows, rent is paid, the rush starts, and a late friend sees open gates', async () => {
  const g = await play({ seats: 1, solo: true });
  await g.start({ bots: 6 });
  await g.run(4000);
  const w = g.world(), kinds = () => new Set(g.seen[0].map((e) => e.type + (e.state ?? '')));
  w.t = 33.5;
  await g.run(9000);
  assert.ok(kinds().has('gold0') && kinds().has('gold1') && g.seen[0].some((e) => e.type === 'bale'));
  w.t = 59.5;
  await g.run(1500);
  assert.ok(kinds().has('rent') && w.mowers.some((m) => m?.coins > 0));
  w.t = 149.5;
  await g.run(1500);
  assert.ok(kinds().has('rush') && w.rush);
  g.close();

  const h = await play({ seats: 1 });
  await h.start({ mode: 'garden', bots: 4 });
  await h.run(3000);
  const k = h.world().arena.props.findIndex((p) => p.kind === 'gate');
  const { setProp } = await import('../src/sim/arenas.js');
  setProp(h.world().arena, k, false);
  const late = await h.join('Late');
  assert.equal(late.frame(0).arena.props[k].solid, false);
  assert.equal(h.clients[0].frame(0).arena.props[k].solid, false);
  h.close();
});
