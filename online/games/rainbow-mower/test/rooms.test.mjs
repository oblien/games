// Joining, leaving, dropping out, new hosts, rematches and budgets through the real netcode. OWNER: core.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from './kit.mjs';
import { saveMatch, bytes } from '../src/net/save.js';
import { MOWERS, indexOf } from '../src/content.js';
import { CHECKPOINT_LIMIT } from '../src/protocol.js';
import { BOOST, IDLE_AFTER, JOIN, RAM } from '../src/tune.js';

/** Stop the world, let the last packets arrive and compare every page with the host. */
async function sameLawn(g) {
  const w = g.world(), before = [...g.drive];
  w.frozen = true;
  g.drive.fill(null);
  await g.run(1800);
  for (const c of g.clients) {
    if (c.gone) continue;
    const { mirror } = c.debug();
    assert.equal(mirror.world, w.id);
    assert.equal(mirror.n, w.n);
    assert.deepEqual(mirror.truth, w.lawn.own);
    assert.deepEqual(mirror.lawn.own, w.lawn.own);
  }
  w.frozen = false;
  g.drive.splice(0, g.drive.length, ...before);
}
const mower = (g, c) => g.world().mowers.find((m) => m?.seat === c.net.me.id);
const away = (c) => (c.gone = true);

test('every BOOST feels instant for a guest and the host agrees with it', async () => {
  const g = await play({ seats: 2, latency: 70, jitter: 15 });
  const guest = g.clients[1];
  for (const id of MOWERS.map((m) => m.id)) {
    await g.room.until(() => guest.net.phase === 'live');
    await g.ask(guest.act('look', { look: [0, indexOf(MOWERS, id), 0, 0, 0, 0, 0] }));
    if (g.host().net.shared.lobby.phase === 'lobby') await g.start({ bots: 0 });
    else await g.room.until(() => g.host().net.shared.lobby.phase === 'play', 40000);
    const kind = MOWERS[indexOf(MOWERS, id)].boost;
    g.drive[0] = null;
    g.drive[1] = (f, c) => c.steer(f.mowers[f.me] && f.mowers[f.me].x > 0 ? -1 : 1, 0.3);
    await g.run(6000);
    const m = mower(g, guest), epoch = m.epoch;
    let pressed = 0, local = 0, saw = 0, high = 0, apart = 0;
    assert.equal(m.type, indexOf(MOWERS, id));
    await g.run(1500, (f, c, i) => {
      if (i !== 1) return;
      const me = f.mowers[f.me];
      if (!pressed && c.boost()) pressed = f.time;
      if (f.events.some((e) => e.type === 'boost' && e.me)) local ||= f.time;
      saw += f.movers.some((o) => o.kind === 'saw' && o.by === f.me);
      high = Math.max(high, me.y);
      apart = Math.max(apart, Math.hypot(me.x - m.x, me.z - m.z));
    });
    assert.ok(local && local - pressed < 0.05, id + ' starts at once');
    assert.equal(m.epoch, epoch, id + ' is never pulled back');
    assert.ok(m.lastDash > 0 && m.charges === (kind.charges ?? 1) - 1, id + ' reached the host');
    assert.ok(apart < 5.5, id + ' apart by ' + apart);
    if (kind.kind === 'hop') assert.ok(high > 2.3, 'arc ' + high);
    else assert.equal(high, 0);
    assert.equal(saw > 20, kind.kind === 'throw');
    g.world().t = g.world().len - 0.1;
    await g.run(2500);
  }
  g.room.assertClean();
  g.close();
});

test('a guest gets the rocket start by their own clock', async () => {
  const g = await play({ seats: 2, latency: 110, jitter: 20 });
  await g.start({ bots: 0 });
  let done = false;
  g.drive[0] = null;
  g.drive[1] = (f, c) => {
    c.steer(0, f.mowers[f.me]?.z > 0 ? -1 : 1);
    if (!done && f.t > -0.2 && f.t < 0.25) done = c.boost();
  };
  await g.run(5500);
  const m = mower(g, g.clients[1]);
  assert.ok(done && m.rocket && m.charges === 1);
  for (const list of g.seen) assert.ok(list.some((e) => e.type === 'boost' && e.slot === m.slot && e.rocket === 1));
  assert.ok(m.stat.cut > 60 && m.epoch === 0);
  g.close();
});

test('leaving: a bot goes on with the land. Coming back gives everything back', async () => {
  const g = await play({ seats: 3, latency: 40 });
  await g.start({ bots: 4 });
  await g.run(9000);
  const c = g.clients[2], m = mower(g, c), land = g.world().lawn.count[m.value], look = m.type;
  assert.ok(land > 200);
  // The connection breaks: autopilot, the seat stays theirs.
  const id = c.net.me.id;
  g.room.drop(2);
  await g.run(1500);
  assert.ok(m.auto && m.seat === id && g.seen[0].some((e) => e.type === 'auto' && e.on));
  await g.run(4000);
  assert.ok(g.world().lawn.count[m.value] > 200, 'the autopilot mows');
  g.room.back(2);
  await g.run(2500);
  assert.ok(!m.auto && m.seat === id && c.net.phase === 'live');
  assert.equal(c.frame(0).me, m.slot);
  // Gone for good: a bot with its own name, same colour, same mower.
  g.room.leave(2);
  away(c);
  await g.run(1500);
  assert.ok(!m.seat && m.bot && m.auto && m.type === look && m.name !== 'Guest 3');
  assert.ok(g.world().lawn.count[m.value] > 200);
  await sameLawn(g);
  g.room.assertClean();
  g.close();
});

test('idle: the autopilot helps out until the next touch', async () => {
  const g = await play({ seats: 2, latency: 30 });
  await g.start({ bots: 0 });
  await g.run(4500);
  g.drive[1] = (f, c) => c.steer(0, 0);
  await g.run(IDLE_AFTER * 1000 + 1500);
  const m = mower(g, g.clients[1]);
  assert.ok(m.auto && m.seat, 'autopilot');
  const cut = m.stat.cut;
  await g.run(3000);
  assert.ok(m.stat.cut > cut);
  g.drive[1] = (f, c) => c.steer(1, 0);
  await g.run(600);
  assert.ok(!m.auto);
  g.close();
});

test('a room without bots: newcomers land at a free porch, late ones watch until the next round', async () => {
  const g = await play({ seats: 2, latency: 40 });
  await g.start({ bots: 0, length: 120 });
  await g.run(6000);
  g.world().mowers[0].taken = g.world().mowers[1].taken = 3;
  const c = await g.join('Third'), w = g.world(), m = mower(g, c);
  assert.ok(m && !m.auto && m.taken >= 2 && m.pack.length >= JOIN.bales);
  assert.equal(new Set(w.mowers.filter(Boolean).map((q) => q.value)).size, 3, 'a colour of their own');
  assert.ok(w.lawn.home.filter((v) => v === m.value).length > 60);
  await g.run(3000);
  assert.ok(m.stat.cut > 50);
  // Everybody knows that this patch is safe.
  for (const q of g.clients) assert.deepEqual(q.debug().mirror.lawn.home, w.lawn.home);
  await sameLawn(g);
  w.t = w.len - 12;
  const late = await g.join('Fourth');
  assert.equal(mower(g, late), undefined);
  const f = late.frame(0);
  assert.ok(f.me === -1 && f.mowers[f.view] && f.screen === 'play');
  // They cheer, but they can not play.
  await g.ask(late.act('tip', { slot: m.slot }));
  await assert.rejects(g.ask(late.act('card', { n: 0 })));
  await g.run(12000);
  assert.equal(f.screen, 'results');
  // Rematch: everybody votes, the watcher plays.
  await g.ask(...g.clients.map((q) => q.act('rematch')));
  await g.run(5000);
  assert.ok(g.world().id > w.id && mower(g, late) && late.frame(0).me >= 0);
  g.room.assertClean();
  g.close();
});

test('feud: a third player joins the smaller side, the other side gets a bot', async () => {
  const g = await play({ seats: 2, latency: 40 });
  await g.start({ mode: 'feud', bots: 0 });
  await g.run(5000);
  const c = await g.join('Third'), all = g.world().mowers.filter(Boolean);
  assert.equal(all.length, 4);
  assert.deepEqual([0, 1].map((t) => all.filter((m) => m.team === t).length), [2, 2]);
  assert.ok(mower(g, c) && all.filter((m) => m.bot).length === 1);
  await sameLawn(g);
  g.close();
});

for (const mode of ['rumble', 'feud', 'garden'])
  test('a new host continues the running ' + mode + ' with the same lawn', async () => {
    const g = await play({ seats: 3, latency: 45, jitter: 10 });
    await g.start({ mode, bots: mode === 'feud' ? 4 : 6 });
    await g.run(13000);
    const old = g.world(), own = old.lawn.own.slice(), rows = old.mowers.map((m) => m && [m.seat, m.bot, m.value, m.coins, m.taken, m.type]);
    g.room.transfer(1);
    await g.run(2200);
    assert.equal(g.host(), g.clients[1]);
    const w = g.world();
    assert.ok(w.id > old.id && w.mode === mode);
    assert.ok(w.pause > 0 || w.t >= old.t - 0.2, 'goes on after 3, 2, 1');
    let same = 0;
    for (let i = 0; i < own.length; i++) same += own[i] === w.lawn.own[i];
    assert.ok(same / own.length > 0.985, 'same lawn: ' + same / own.length);
    assert.deepEqual(w.mowers.map((m) => m && m.seat), rows.map((r) => r && r[0]));
    w.mowers.forEach((m, i) => m && assert.deepEqual([m.bot, m.value, m.type], [rows[i][1], rows[i][2], rows[i][5]]));
    for (const c of g.clients) assert.equal(c.frame(0).me, w.mowers.find((m) => m?.seat === c.net.me.id).slot);
    await g.run(6000);
    assert.ok(w.t > old.t && w.t < old.t + 9 && w.mowers.every((m) => !m || m.stat.cut > 0));
    await sameLawn(g);
    // And back again.
    g.room.transfer(0);
    await g.run(5500);
    assert.equal(g.host(), g.clients[0]);
    assert.ok(g.world().id > w.id && g.world().t >= w.t - 0.5);
    await sameLawn(g);
    g.room.assertClean();
    g.close();
  });

test('a host who drops for a moment: everybody waits, then 3, 2, 1', async () => {
  const g = await play({ seats: 2, latency: 40 });
  await g.start({ bots: 4 });
  await g.run(8000);
  const w = g.world(), t = w.t;
  g.room.drop(0);
  await g.run(4000);
  assert.equal(g.clients[1].net.phase, 'host-away');
  assert.ok(w.t < t + 0.3, 'stands still');
  g.room.back(0);
  await g.run(400);
  assert.ok(w.pause > 1);
  const f = g.clients[1].frame(0);
  assert.ok(f.screen === 'countdown' && Math.abs(f.startsIn - w.pause) < 0.25, 'the guest counts with us: ' + f.startsIn + ' ' + w.pause);
  await g.run(5000);
  assert.ok(w.t > t + 1 && f.screen === 'play' && !w.mowers[0].held);
  await sameLawn(g);
  g.room.assertClean();
  g.close();
});

test('a host who reloads the page gets the match back from the checkpoint', async () => {
  const g = await play({ seats: 2, latency: 40 });
  await g.start({ bots: 4 });
  await g.run(14000);
  const w = g.world(), data = g.room.data, seats = g.room.games[0].snapshot.seats;
  assert.ok(data.app.world && bytes(data.app) <= CHECKPOINT_LIMIT);
  g.close();
  // The same document in a fresh room with the same seat ids
  const h = await play({ seats: 2, latency: 40, data });
  assert.deepEqual(h.room.games[0].snapshot.seats, seats);
  await h.run(2500);
  const v = h.world();
  assert.ok(v.id > w.id && v.mode === 'rumble' && v.t > 7 && v.t < w.t + 1);
  assert.equal(h.host().net.shared.lobby.phase, 'play');
  await h.run(5000);
  await sameLawn(h);
  h.close();
});

test('the results stay when the host changes, revenge and the next round follow', async () => {
  const g = await play({ seats: 2, latency: 40 });
  await g.start({ bots: 4 });
  await g.run(9000);
  const w = g.world(), [a, b] = [mower(g, g.clients[0]), mower(g, g.clients[1])];
  a.stat.by[b.slot] = 9;
  w.t = w.len - 0.2;
  await g.run(1500);
  assert.equal(g.host().net.shared.lobby.phase, 'results');
  const rows = g.host().net.shared.lobby.results.rows;
  assert.equal(rows.find((r) => r.slot === a.slot).robbed, b.slot);
  g.room.transfer(1);
  await g.run(2500);
  const f = g.clients[0].frame(0);
  assert.equal(f.screen, 'results');
  assert.deepEqual(f.lobby.results.rows, rows);
  await g.ask(...g.clients.map((q) => q.act('rematch')));
  await g.run(5000);
  assert.equal(g.host().net.shared.lobby.phase, 'play');
  const me = mower(g, g.clients[0]);
  assert.deepEqual([me.revenge, g.clients[1].frame(0).shared.slots[me.slot].revenge], [b.slot, b.slot]);
  g.room.assertClean();
  g.close();
});

test('nonsense from a page changes nothing', async () => {
  const g = await play({ seats: 2, latency: 20 });
  const c = g.clients[1], bad = (name, data) => assert.rejects(g.ask(c.act(name, data)), undefined, name);
  await g.room.until(() => c.net.phase === 'live');
  await bad('start'), await bad('option', { key: 'mode', value: 'feud' }), await bad('nope'), await bad('__proto__'), await bad('constructor', {}), await bad('vote', { arena: 7 }), await bad('card', { n: 0 }), await bad('toLobby'), await bad('tip', { slot: 0 }), await bad('draft', { card: 'arms' }), await bad('buy', { id: 'power' });
  await g.start({ bots: 4 });
  await g.run(5000);
  const w = g.world(), m = mower(g, c);
  await bad('team', { team: 1 }), await bad('ready', { ready: true }), await bad('rematch'), await bad('card', { n: 1 });
  for (const junk of [null, 'x', [], [1, 2, 3], { x: 1 }, [1e300, 0, 0, 0, 0, 0, 0], ['a', 0, 0, 0, 0, 0, 0]]) c.net.sendInput(junk), await g.room.advance(80);
  for (const name of ['boost', 'item', 'honk', 'emote', 'kick']) for (const data of [null, {}, 'x', 1e9, [[]]]) c.net.press(name, data);
  await g.run(1000);
  assert.ok(Number.isFinite(m.x) && Number.isFinite(m.z) && m.item === 0 && w.mowers.filter(Boolean).length === 4);
  await c.act('look', { look: 'x' }).catch(() => {});
  // Flooding: most of it is refused, the others do not notice.
  let refused = 0;
  const flood = Array.from({ length: 80 }, () => c.act('emote', { id: 1 }).catch((e) => (refused += /fast/i.test(e.message))));
  await g.run(2000);
  await g.ask(...flood);
  assert.ok(refused > 20, 'refused ' + refused);
  g.room.assertClean();
  g.close();
});

test('eight people: within the budget, nothing refused, everybody drives', async () => {
  const g = await play({ seats: 8, latency: 50, jitter: 0 });
  await g.start({ bots: 8 });
  const boosts = (f, c, s) => (c.steer(Math.sin(s * 0.8 + f.me), Math.cos(s * 0.6 + f.me * 2)), f.t > 1 && Math.sin(s * 3 + f.me) > 0.99 && c.boost(), f.mowers[f.me]?.item && c.item());
  g.drive.fill(boosts);
  await g.run(3000);
  const { counters } = g.room, before = { ...counters }, seconds = 15;
  await g.run(seconds * 1000);
  const rate = (k) => (counters[k] - before[k]) / seconds;
  assert.equal(counters.limited - before.limited, 0, 'refused packets');
  assert.ok(rate('signals') < 118, 'motion ' + rate('signals'));
  assert.ok(rate('events') < 14, 'events ' + rate('events'));
  assert.ok(g.world().mowers.every((m) => m.seat && !m.auto && m.stat.cut > 100));
  assert.equal(counters.tooLarge, 0);
  await sameLawn(g);
  g.room.assertClean();
  g.close();
});

test('the checkpoint fits even with the worst lawn', async () => {
  for (const mode of ['rumble', 'feud', 'garden']) {
    const g = await play({ seats: 8, latency: 20 });
    await g.start({ mode, bots: 8 });
    await g.run(4500);
    const s = g.host().net.state, w = s.world, { lawn } = w;
    for (let i = 0; i < lawn.N; i++) lawn.set(i, mode === 'garden' ? (i * 7919) % 3 & 1 : 1 + ((i * 7919) % 8), 5);
    for (const m of w.mowers) Object.assign(m, { coins: 2222, taken: 7, level: [4, 3, 3, 2, 2] }), (m.pack = Array(30).fill(3)), (m.tower = '3'.repeat(30)), Object.keys(m.stat).forEach((k) => k !== 'by' && (m.stat[k] = 1234)), (m.stat.by = Array(8).fill(33)), (m.cards = mode === 'feud' ? ['whisper', 'fingers'] : []);
    for (const limit of [CHECKPOINT_LIMIT, 6900]) assert.ok(bytes(saveMatch(s, limit)) <= limit, mode + ' ' + bytes(saveMatch(s, limit)));
    s.lobby.phase = 'results';
    s.lobby.results = { title: 'Somebody with a long name wins!', subtitle: 'PURPLE 33.3%', mode, winners: [1], team: -1, stars: 0, rows: w.mowers.map((m) => ({ slot: m.slot, seat: m.seat, name: 'Somebody Longname', color: 3, share: 12.5, coins: 2222, stolen: 33, loops: 12, award: 'rainbow', n: 1234, best: 4.4, robbed: 3 })) };
    assert.ok(bytes(saveMatch(s, CHECKPOINT_LIMIT)) <= CHECKPOINT_LIMIT, 'results');
    g.close();
  }
});
void [BOOST, RAM];
