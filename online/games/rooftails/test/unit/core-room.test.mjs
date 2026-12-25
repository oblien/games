// Whole matches in a fake ONVO room: bad connections, people who come late, drop, return, reload and hand over the host.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ask, fakeRoom, healthy, open, person, run, sit, wiretap } from './core-kit.mjs';
import { TIMES } from '../../src/core/tables.js';

const BAD = { latency: 120, jitter: 40, loss: 0.05 };
/** Nothing may complain on the console either */
const complaints = [];
console.error = (...a) => complaints.push(a.map((v) => v?.stack ?? String(v)).join(' '));
console.warn = console.error;
test.afterEach(() => assert.deepEqual(complaints.splice(0), []));

const settle = async (room, list, ms = 700) => run(room, list, ms);
async function options(room, host, opts) {
  for (const [key, value] of Object.entries(opts)) assert.equal(await ask(room, host, 'option', { key, value }), 'ok');
}
const until = async (room, list, fn, ms, what = String(fn)) => assert.ok(await run(room, list, ms, () => !fn()), 'waited ' + ms / 1000 + ' s for ' + what);
const roles = (p) => Object.fromEntries(p.frame.seats.map((s) => [s.seat, s.role]));

test('two people and four bots on a bad connection: lobby, two rounds, podium, rematch', async () => {
  const { room, list } = await open({ seats: 2, ...BAD }), [a, b] = list;
  a.think = person(1);
  b.think = person(2);
  await settle(room, list, 2500);
  assert.equal(b.frame.me.role, 'yard');
  assert.equal(b.frame.match.phase, 'lobby');
  await options(room, a, { rounds: 2, length: 0.7 });
  assert.equal(await ask(room, b, 'start'), 'Only the host can do that');
  assert.equal(await ask(room, a, 'start'), 'ok');
  // The first round at full length, the second one in a hurry.
  await until(room, list, () => b.frame.match.round === 2 && b.frame.match.phase === 'hide', 220000, 'the second round');
  a.qa.phase('hunt', 15);
  await until(room, list, () => b.frame.match.phase === 'podium', 70000, 'the podium');
  for (const p of list) assert.deepEqual(p.phases.filter((v) => v !== 'tail'), ['lobby', 'role', 'hide', 'hunt', 'reveal', 'score', 'role', 'hide', 'hunt', 'reveal', 'score', 'podium']);
  const { result } = b.frame.match;
  assert.equal(result.kind, 'match');
  assert.equal(result.rows.length, 6);
  assert.equal(new Set(result.awards.map((v) => v.seat)).size, 6);
  assert.deepEqual(result.rows, a.frame.match.result.rows);
  for (const p of [a, b]) assert.equal(await ask(room, p, 'rematch', {}), 'ok');
  await until(room, list, () => b.frame.match.phase === 'role', 9000, 'the next match');
  assert.equal(b.frame.match.round, 1);
  healthy(room, list);
});

test('one person and eleven bots: a whole match and the next one', async () => {
  const { room, list } = await open({ seats: 1 }), [a] = list;
  a.think = person(3);
  await settle(room, list, 300);
  await options(room, a, { rounds: 2, length: 0.7, fill: 12 });
  assert.equal(await ask(room, a, 'start'), 'ok');
  await until(room, list, () => a.frame.match.round === 2, 260000, 'the second round');
  a.qa.phase('hunt', 12);
  await until(room, list, () => a.frame.match.phase === 'podium', 70000, 'the podium');
  assert.equal(a.frame.match.result.rows.length, 12);
  assert.equal(a.frame.seats.filter((s) => s.isBot).length, 11);
  assert.equal(await ask(room, a, 'rematch', {}), 'ok');
  await until(room, list, () => a.frame.match.phase === 'hide', 12000, 'hiding again');
  assert.equal(a.frame.seats.length, 12);
  healthy(room, list);
});

test('twelve people: everything fits into a free room, all see the same', async () => {
  const { room, list } = await open({ seats: 12, latency: 60, jitter: 30, loss: 0.02 }), [a] = list;
  list.forEach((p, i) => (p.think = person(20 + i)));
  await run(room, list, 1500, null, 50);
  await options(room, a, { fill: 0 });
  assert.equal(await ask(room, a, 'start'), 'ok');
  assert.ok(await run(room, list, 45000, () => a.frame.match.phase !== 'hunt', 50));
  Object.assign(room.counters, { limited: 0, events: 0, signals: 0 });
  await run(room, list, 25000, null, 50);
  assert.equal(list.filter((p) => p.frame.me.role === 'patrol').length, 3);
  const left = new Set(list.map((p) => p.frame.match.hiders));
  assert.ok(left.size <= 2, 'the same number of tails everywhere');
  const waits = list.flatMap((p) => p.events.filter((e) => e.type === 'shot' && e.s !== p.frame.me.seat)).length;
  assert.ok(waits > 0, 'shots of others arrive');
  a.qa.phase('score');
  await run(room, list, 1500, null, 50);
  assert.ok(list.every((p) => p.frame.match.result?.rows.length === 12));
  healthy(room, list);
});

test('late: into the yard, among the hiders, as a ghost, as a spectator', async () => {
  const { room, list } = await open({ seats: 2, latency: 60, jitter: 20 }), [a, b] = list;
  const add = async (name) => {
    const p = sit(room, await room.join(name));
    list.push(p);
    await until(room, list, () => p.net.phase === 'live' && p.frame?.match.lobby, 3000, name);
    await settle(room, list, 500);
    return p;
  };
  await settle(room, list, 300);
  const yard = await add('Yard');
  assert.equal(yard.frame.me.role, 'yard');
  assert.equal(await ask(room, a, 'start'), 'ok');
  await until(room, list, () => b.frame.match.phase === 'role', 5000);
  const early = await add('Early');
  assert.equal(early.frame.me.role, 'hider');
  assert.ok(early.frame.round.key === a.frame.round.key, 'the same furniture');
  await until(room, list, () => b.frame.match.phase === 'hide', 5000);
  const hiding = await add('Hiding');
  assert.equal(hiding.frame.me.role, 'hider');
  a.qa.phase('hunt');
  await settle(room, list, 1000);
  const first = await add('First');
  assert.equal(first.frame.me.role, 'hider', 'the first seconds of a hunt');
  assert.ok(!a.frame.actors.some((x) => x.seat === first.frame.me.seat), 'nobody sees him yet');
  await run(room, list, TIMES.joinHunt * 1000);
  const late = await add('Late');
  assert.equal(late.frame.me.role, 'ghost');
  const start = { ...late.frame.me };
  late.controls = { move: { x: 0, y: -1, mag: 1 } };
  await settle(room, list, 800);
  assert.ok(Math.hypot(late.frame.me.x - start.x, late.frame.me.z - start.z) > 1.5, 'and flies at once');
  a.qa.phase('reveal');
  await settle(room, list, 300);
  const end = await add('End');
  assert.equal(end.frame.me.role, 'watch');
  a.qa.phase('score');
  await until(room, list, () => a.frame.match.phase === 'role', 12000, 'the next round');
  await settle(room, list, 600);
  assert.equal(list.length, 8);
  assert.deepEqual(list.map((p) => ['hider', 'patrol'].includes(p.frame.me.role) || [p.game?.snapshot?.players?.length, p.net.phase, p.frame.me.role]), list.map(() => true), 'everybody plays the next round');
  assert.equal(new Set(list.map((p) => p.frame.me.seat)).size, 8);
  healthy(room, list);
});

test('a hider drops: the furniture stays put, he returns into it. A hunter drops: a bot hunts for him', async () => {
  const { room, list } = await open({ seats: 3, latency: 60, jitter: 20 }), [a] = list;
  await options(room, a, { fill: 6 });
  assert.equal(await ask(room, a, 'start'), 'ok');
  await until(room, list, () => a.frame?.match.phase === 'hide', 12000);
  a.qa.phase('hunt');
  await settle(room, list, 600);
  a.qa.calm();
  const g = a.net.state.game, hider = list.find((p) => p !== a && p.frame.me.role === 'hider') ?? null;
  assert.ok(hider, 'one of the guests hides');
  const h = g.cat(hider.frame.me.seat), mover = h.mover, at = { ...h.body };
  assert.ok(mover >= 0 && h.locked, 'furniture since the last call');
  h.gain = 7;
  const index = list.indexOf(hider);
  room.drop(index);
  hider.away = true;
  await run(room, list, 5000);
  assert.deepEqual([h.mover, h.locked, h.driven], [mover, true, false]);
  assert.ok(g.r.movers.has(mover));
  await run(room, list, 12000);
  assert.equal(h.driven, true, 'after 15 s a quiet bot sits in there');
  room.back(index);
  hider.away = false;
  await until(room, list, () => hider.net.phase === 'live', 4000);
  await settle(room, list, 1000);
  assert.equal(hider.frame.me.mover, mover);
  assert.equal(hider.frame.me.locked, true);
  assert.equal(h.driven, false);
  assert.ok(Math.hypot(hider.frame.me.x - at.x, hider.frame.me.z - at.z) < 0.05);
  assert.equal(h.gain, 7);
  // Now somebody of the Patrol
  a.qa.phase('role');
  await until(room, list, () => a.frame.match.phase === 'hide', 6000);
  a.qa.phase('hunt');
  a.qa.calm(false);
  await settle(room, list, 600);
  let hunter = list.find((p) => p !== a && p.frame.me.role === 'patrol');
  for (let n = 0; n < 4 && !hunter; n++) {
    a.qa.phase('role');
    await settle(room, list, 500);
    a.qa.phase('hunt');
    await settle(room, list, 600);
    hunter = list.find((p) => p !== a && p.frame.me.role === 'patrol');
  }
  assert.ok(hunter, 'a guest hunts');
  const c = a.net.state.game.cat(hunter.frame.me.seat), from = { ...c.body }, i = list.indexOf(hunter);
  room.drop(i);
  hunter.away = true;
  await run(room, list, 9000);
  assert.equal(c.driven, true);
  assert.ok(Math.hypot(c.body.x - from.x, c.body.z - from.z) > 0.5 || c.stats.backfires > 0, 'the hunt goes on');
  room.back(i);
  hunter.away = false;
  await until(room, list, () => hunter.net.phase === 'live', 4000);
  await settle(room, list, 800);
  assert.equal(c.driven, false);
  assert.ok(Math.hypot(hunter.frame.me.x - c.body.x, hunter.frame.me.z - c.body.z) < 0.3, 'he stands where the bot has walked to');
  healthy(room, list);
});

test('"Make host" in the middle of the hunt: clock, furniture, roles and points go on', async () => {
  const { room, list } = await open({ seats: 3, latency: 60, jitter: 20 }), [a, b, c] = list;
  assert.equal(await ask(room, a, 'start'), 'ok');
  await until(room, list, () => a.frame?.match.phase === 'hide', 12000);
  a.qa.phase('hunt');
  await run(room, list, 14000);
  const old = a.net.state.game, before = { left: c.frame.match.left, roles: roles(c), movers: [...old.r.movers.values()].map((m) => [m.id, m.owner, m.kind]), gains: [...old.r.cats.values()].map((x) => [x.seat, Math.round(x.gain)]), minds: [...old.r.cats.values()].filter((x) => x.mind && x.role === 'hider').map((x) => [x.seat, x.mind.char]) };
  room.transfer(1);
  await until(room, list, () => b.net.isHost && list.every((p) => p.net.phase === 'live'), 5000, 'the new host');
  await settle(room, list, 400);
  const g = b.net.state.game;
  assert.equal(a.net.isHost, false);
  assert.equal(c.frame.match.phase, 'hunt');
  assert.ok(Math.abs(before.left - c.frame.match.left) < 2.5, before.left + ' -> ' + c.frame.match.left);
  assert.deepEqual(roles(c), before.roles);
  for (const [id, owner, kind] of before.movers) if (g.r.movers.has(id) && owner >= 0) assert.deepEqual([g.r.movers.get(id).owner, g.r.movers.get(id).kind], [owner, kind]);
  assert.ok(before.movers.filter(([id]) => g.r.movers.has(id)).length >= before.movers.length - 1);
  for (const [seat, gain] of before.gains) assert.ok(g.cat(seat).gain >= gain - 2, 'points of ' + seat);
  await run(room, list, 3000);
  for (const [seat, char] of before.minds) if (g.cat(seat)?.mind && !g.cat(seat).out) assert.equal(g.cat(seat).mind.char, char, 'bots keep their character');
  b.qa.phase('score');
  await until(room, list, () => c.frame.match.phase === 'role', 12000, 'the next round');
  assert.equal(c.frame.match.round, 2);
  room.transfer(2);
  await until(room, list, () => c.net.isHost && list.every((p) => p.net.phase === 'live'), 5000, 'the third host');
  await run(room, list, 5000);
  assert.equal(a.frame.match.phase, 'hide');
  healthy(room, list);
});

test('the host reloads his page: the checkpoint brings the round back, guests keep their furniture', async () => {
  const { room, list } = await open({ seats: 3, latency: 60, jitter: 20 }), [a, b, c] = list;
  assert.equal(await ask(room, a, 'start'), 'ok');
  await until(room, list, () => a.frame?.match.phase === 'hide', 12000);
  a.qa.phase('hunt');
  a.qa.calm();
  await run(room, list, 6000);
  const old = a.net.state.game, own = [...old.r.cats.values()].filter((x) => x.mover >= 0).map((x) => [x.seat, x.mover]), before = { roles: roles(c), left: c.frame.match.left, seat: a.frame.me.seat, role: a.frame.me.role };
  room.drop(0);
  a.net.dispose();
  await run(room, [b, c], 1500);
  assert.equal(b.frame.match.net, 'host-away');
  const fresh = sit(room, room.games[0]);
  list[0] = fresh;
  room.back(0);
  await until(room, list, () => list.every((p) => p.net.phase === 'live'), 5000, 'everybody back');
  const g = fresh.net.state.game;
  g.calm = true;
  await run(room, list, 2500);
  assert.equal(c.frame.match.phase, 'hunt');
  assert.deepEqual(roles(c), before.roles);
  assert.deepEqual([fresh.frame.me.seat, fresh.frame.me.role], [before.seat, before.role]);
  assert.ok(Math.abs(before.left - c.frame.match.left) < 7, before.left + ' -> ' + c.frame.match.left);
  for (const [seat, mover] of own) if (seat === b.frame.me.seat || seat === c.frame.me.seat) assert.equal(g.cat(seat).mover, mover, 'guest ' + seat + ' keeps his place');
  for (const cat of g.r.cats.values()) assert.ok(!cat.lost && (cat.role !== 'hider' || cat.out || cat.mover >= 0), 'nobody is left without furniture');
  g.calm = false;
  await run(room, list, 4000);
  healthy(room, list);
});

test('nothing public says who sits in which furniture', async () => {
  const room = fakeRoom({ seats: 4, latency: 40, jitter: 10 }), heard = room.games.map(wiretap), list = room.games.map((game) => sit(room, game)), [a] = list;
  list.forEach((p, i) => (p.think = person(40 + i)));
  await until(room, list, () => list.every((p) => p.net.phase === 'live'), 6000);
  await options(room, a, { fill: 8, whistles: 'often' });
  assert.equal(await ask(room, a, 'start'), 'ok');
  await until(room, list, () => a.frame.match.phase === 'hunt', 45000);
  heard.forEach((h) => (h.length = 0));
  const g = a.net.state.game, owners = new Map(), decoys = new Set();
  await run(room, list, 60000, () => {
    for (const m of g.r.movers.values()) m.owner >= 0 ? owners.set(m.id + ':' + m.owner, 1) : decoys.add(m.id);
    return g.r.phase === 'hunt' || g.r.phase === 'tail';
  });
  const names = new Set(), secret = /"(crew|owner|decoy|mover|mind|char|lock)":/;
  for (const [kind, data] of heard[0]) {
    const json = JSON.stringify(data);
    assert.ok(!secret.test(json), kind + ' ' + json.slice(0, 300));
    if (kind === 'event') for (const [, name, e] of data.m ?? []) {
      names.add(name);
      assert.ok(!name.startsWith('you.'), name);
      if (name === 'say') assert.notEqual(e.side, 'hider', 'hider lines stay among hiders');
      // A cat that bursts out stands there in plain sight, that is the one moment when both may be told.
      if (name !== 'burst') assert.ok(!(e.s >= 0 && e.m >= 0), name + ' ' + JSON.stringify(e));
    }
    if (kind === 'save') {
      for (const cat of data.app.round.cats) if (cat.h) assert.ok(!('b' in cat) && !('i' in cat) && !('k' in cat) && !('M' in cat) && !('L' in cat), JSON.stringify(cat));
      for (const m of data.app.round.movers) assert.equal(m.length, 7, 'number, kind, colour and place, nothing else');
      assert.ok(JSON.stringify(data).length < 7900);
    }
  }
  assert.ok(names.has('taunt') && names.has('shot'), [...names].join());
  assert.ok(owners.size >= 5 && heard[0].some(([k]) => k === 'save'));
  // The Patrol's own screen does not know more either.
  for (const p of list) if (p.frame.me.role === 'patrol') assert.equal(p.frame.crew.size, 0);
  assert.ok(heard.slice(1).flat().every(([, d]) => !secret.test(JSON.stringify(d))));
  healthy(room, list);
});
