import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng, createNoise, hash } from '../rng.js';
import { angle, bool, cells, decode, encode, int, list, maybe, oneOf, range, struct, uint, varint } from '../pack.js';
import { angleDelta, createHistory, createInterpolator, createMoveGuard, createSelf } from '../interp.js';
import { createLobby } from '../lobby.js';
import { createNet } from '../net.js';
import { fakeRoom } from '../../testkit/fake-room.mjs';

test('random is repeatable, restorable and even', () => {
  const a = createRng('x'), b = createRng('x');
  for (let i = 0; i < 50; i++) assert.equal(a(), b());
  const saved = a.state, next = [a(), a()];
  a.state = saved;
  assert.deepEqual([a(), a()], next);
  const counts = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 60000; i++) counts[a.int(0, 5)]++;
  for (const c of counts) assert.ok(Math.abs(c - 10000) < 500, String(counts));
  assert.deepEqual([...a.shuffle([1, 2, 3, 4])].sort(), [1, 2, 3, 4]);
  assert.notEqual(hash('a', 1), hash('a', 2));
  const n = createNoise(3);
  for (let i = 0; i < 500; i++) assert.ok(n.fbm(i * 0.37, i * 0.11) >= 0 && n.fbm(i * 0.37, i * 0.11) <= 1);
});

test('packing round-trips within precision and refuses damage', () => {
  const Unit = struct({ id: uint(6), x: range(-60, 60, 0.01), yaw: angle(8), up: bool, anim: oneOf(['idle', 'run', 'hit']), hp: maybe(uint(7)), n: varint, s: int(5) });
  const Snap = struct({ units: list(Unit, 40), grid: cells(3, 200) });
  const rng = createRng(4);
  for (let round = 0; round < 60; round++) {
    const value = {
      units: Array.from({ length: rng.int(0, 40) }, (_, i) => ({ id: i, x: rng.range(-60, 60), yaw: rng.range(-9, 9), up: rng.chance(0.5), anim: rng.pick(['idle', 'run', 'hit']), hp: rng.chance(0.3) ? null : rng.int(0, 127), n: rng.int(0, 1e6), s: rng.int(-16, 15) })),
      grid: Uint8Array.from({ length: 200 }, () => (round % 2 ? rng.int(0, 7) : 2)),
    };
    const text = encode(Snap, value), back = decode(Snap, text);
    assert.equal(JSON.stringify(text).length, text.length + 2, 'needs no JSON escapes');
    assert.equal(back.units.length, value.units.length);
    back.units.forEach((u, i) => {
      const v = value.units[i];
      assert.ok(Math.abs(u.x - v.x) <= 0.0051 && Math.abs(angleDelta(u.yaw, v.yaw)) < 0.0125);
      assert.deepEqual([u.id, u.up, u.anim, u.hp, u.n, u.s], [v.id, v.up, v.anim, v.hp, v.n, v.s]);
    });
    assert.deepEqual([...back.grid], [...value.grid]);
  }
  const crowd = encode(list(Unit, 40), Array.from({ length: 40 }, (_, i) => ({ id: i, x: i, yaw: 1, up: true, anim: 'run', hp: 100, n: 3, s: 1 })));
  assert.ok(crowd.length < 320, '40 units take ' + crowd.length + ' characters');
  for (const bad of [null, 5, '"', 'a', '~~~~~', 'é'.repeat(9), '']) assert.equal(decode(Snap, bad), null);
});

test('interpolation is smooth, wraps angles and does not slide across teleports', () => {
  const it = createInterpolator({ yaw: 'angle' }, { snap: 5 });
  it.push(0, [['a', { x: 0, yaw: 3.1, hp: 5 }], ['b', { x: 1 }]]);
  it.push(100, [['a', { x: 1, yaw: -3.1, hp: 4 }]]);
  let v = it.sample(50);
  assert.equal(v.get('a').x, 0.5);
  assert.ok(Math.abs(Math.abs(v.get('a').yaw) - Math.PI) < 0.02);
  assert.equal(v.get('a').hp, 5);
  assert.ok(v.has('b'));
  v = it.sample(150);
  assert.ok(!v.has('b'));
  assert.ok(Math.abs(v.get('a').x - 1.5) < 1e-9, 'continues for a moment');
  assert.ok(it.sample(900).get('a').x < 2.3, 'then waits');
  it.push(200, [['a', { x: 50 }]]);
  assert.equal(it.sample(140).get('a').x, 1);
  assert.equal(it.sample(160).get('a').x, 50);
});

test('own movement is corrected gently, large errors snap', () => {
  const self = createSelf();
  for (let t = 0; t <= 500; t += 16) self.record(t, { x: t / 100 });
  assert.deepEqual(self.correct({ x: 4 }, 500, 100), { x: 0, y: 0, z: 0, snapped: false });
  const small = self.correct({ x: 3.5 }, 500, 100);
  assert.ok(small.x < 0 && small.x > -0.2 && !small.snapped);
  assert.ok(self.correct({ x: 40 }, 500, 100).snapped);
});

test('move guard allows lag bursts and stops speed hacks', () => {
  const guard = createMoveGuard({ maxSpeed: 6 });
  let p = { x: 0, z: 0 };
  const m = {};
  for (let t = 0; t <= 3000; t += 66) p = guard(m, p, { x: p.x + 0.38, z: 0 }, t);
  assert.equal(p.corrected, false);
  const x = p.x;
  p = guard(m, p, { x: x + 3, z: 0 }, 3500);
  assert.equal(p.corrected, false, 'half a second of silence, then 3 m');
  p = guard(m, p, { x: 500, z: NaN }, 3566);
  assert.ok(p.x < x + 8 && p.corrected && p.z === 0);
  guard.allow(m, 10);
  const before = p.x;
  p = guard(m, p, { x: before + 9, z: 0 }, 3600);
  assert.equal(p.corrected, false);
});

test('history gives the position a shooter saw', () => {
  const h = createHistory({ keepMs: 300 });
  for (let t = 0; t <= 1000; t += 50) h.record(t, [['a', { x: t / 10 }]]);
  assert.ok(Math.abs(h.at(925).get('a').x - 92.5) < 1e-9);
  assert.equal(h.at(0).get('a').x, 70, 'clamped to the window');
  assert.equal(h.at(5000).get('a').x, 100);
});

function lobbyGame(def) {
  const lobby = createLobby(def);
  return {
    lobby,
    options: () => ({
      init: (ctx) => ({ lobby: lobby.init(ctx), started: 0 }),
      restore: (saved, ctx, last) => ({ started: 0, ...saved, lobby: lobby.restore(saved?.lobby, last.shared?.lobby, ctx) }),
      checkpoint: (s) => s,
      join: (s, seat, ctx) => lobby.join(s.lobby, seat, ctx),
      leave: (s, seat, ctx) => lobby.leave(s.lobby, seat, ctx),
      action: (s, seat, name, data, ctx) => (lobby.owns(name) ? lobby.action(s.lobby, seat, name, data, ctx) : lobby.finish(s.lobby, { title: 'done' }, ctx)),
      step: (s, dt, ctx) => { if (lobby.step(s.lobby, ctx) === 'play') s.started++; },
      snapshot: () => 0,
      shared: (s) => ({ lobby: lobby.view(s.lobby), started: s.started }),
    }),
  };
}
async function lobbyRoom(def, seats) {
  const room = fakeRoom({ seats });
  const g = lobbyGame(def);
  const nets = room.games.map((game) => {
    const net = createNet(game, g.options());
    room.attach(game, net.handlers);
    return net;
  });
  await room.until(() => nets.every((n) => n.phase === 'live'));
  return { room, nets };
}
const settled = async (room, promise) => (await Promise.allSettled([promise, room.advance(700)]))[0];

test('lobby: teams, host rights, bots, countdown, results, rematch', async () => {
  const def = {
    options: [{ key: 'map', label: 'Map', values: [{ value: 'market' }, { value: 'village' }], default: 'market' }],
    teams: [{ name: 'Red' }, { name: 'Blue' }], picks: [{ id: 'cat' }, { id: 'dog' }], minPlayers: 2, maxPlayers: 6, bots: { fill: 6 }, countdownMs: 1000, resultsMs: 5000,
  };
  const { room, nets } = await lobbyRoom(def, 3);
  const L = () => nets[2].shared.lobby;
  await room.advance(300);
  assert.deepEqual(Object.values(L().seats).map((s) => s.team).sort(), [0, 0, 1]);
  assert.match((await settled(room, nets[1].act('option', { key: 'map', value: 'village' }))).reason.message, /host/);
  assert.equal((await settled(room, nets[0].act('option', { key: 'map', value: 'village' }))).status, 'fulfilled');
  assert.match((await settled(room, nets[0].act('option', { key: 'map', value: 'hack' }))).reason.message, /Unknown/);
  await settled(room, nets[1].act('pick', { pick: 'dog' }));
  assert.equal(L().opts.map, 'village');
  assert.equal(L().seats[nets[1].me.id].pick, 'dog');
  for (const n of nets) await settled(room, n.act('ready', { ready: true }));
  await room.until(() => L().phase === 'play', 4000);
  await room.advance(300);
  assert.equal(nets[2].players.length, 6);
  assert.deepEqual([0, 1].map((t) => Object.values(L().seats).filter((s) => s.team === t).length), [3, 3]);
  await settled(room, nets[0].act('end'));
  assert.equal(L().phase, 'results');
  for (const n of nets) n.act('rematch');
  await room.until(() => L().phase === 'play' && L().round === 2, 5000);
  await settled(room, nets[0].act('end'));
  await room.until(() => L().phase === 'lobby', 7000);
  await room.advance(300);
  assert.equal(nets[2].players.length, 3, 'filled bots left');
  room.transfer(1);
  await room.until(() => nets[1].isHost && nets.every((n) => n.phase === 'live'), 4000);
  room.leave(0);
  await room.advance(300);
  assert.equal((await settled(room, nets[1].act('start'))).status, 'fulfilled');
  await room.until(() => nets[2].shared.lobby.phase === 'play', 4000);
  room.assertClean();
});

test('lobby: a person takes a bot place in a full team, unique picks hold', async () => {
  const { room, nets } = await lobbyRoom({ teams: [{ name: 'A' }, { name: 'B' }], maxPlayers: 4, picks: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }], uniquePicks: true }, 2);
  await settled(room, nets[0].act('addBot'));
  await settled(room, nets[0].act('addBot'));
  assert.match((await settled(room, nets[0].act('addBot'))).reason.message, /full/);
  await settled(room, nets[1].act('team', { team: 0 }));
  const L = nets[1].shared.lobby;
  assert.equal(L.seats[nets[0].me.id].team, 0);
  assert.equal(L.seats[nets[1].me.id].team, 0);
  assert.equal(new Set(Object.values(L.seats).map((s) => s.pick)).size, 4);
  assert.match((await settled(room, nets[1].act('pick', { pick: L.seats[nets[0].me.id].pick }))).reason.message, /taken/);
});
