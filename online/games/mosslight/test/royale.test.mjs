import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMatch, tick, zone, alive, command, defeat, input } from '../mosslight/royale/match.js';
import { fits, ground, sectors, obstruction } from '../mosslight/royale/map.js';
import { accept, encode, decode, joinSeats, session } from '../mosslight/royale/room.js';
import { gunOf, guns, ballistics, equip, reload, progress, makeSlot } from '../mosslight/royale/combat.js';

const seats = ['red', 'blue'];
const advance = (s, n) => {
  for (let i = 0; i < n; ++i) tick(s, 0.025);
};
function duel() {
  const s = makeMatch(271, seats, false, false);
  advance(s, 260);
  return s;
}
test('Canopy, sprint, jump and landing use the same arena coordinates', () => {
  const s = makeMatch(281, seats, false, false);
  const [p, q] = s.players;
  assert.ok(p.chute && q.chute);
  p.control.fast = true;
  p.control.fire = true;
  advance(s, 100);
  assert.equal(p.shots, 0);
  p.control.fire = false;
  advance(s, 29);
  assert.ok(p.grounded && !p.chute && q.chute);
  p.control.jump = true;
  advance(s, 5);
  assert.ok(p.y > ground(p.x, p.z));
  advance(s, 150);
  assert.ok(p.grounded && q.grounded);
  assert.equal(sectors.length, 6);
  assert.ok(fits(-13, -8, ground(-13, -8)));
  assert.ok(!fits(-13 + 4, -8, ground(-13, -8)));
  assert.ok(!fits(121, 1, 1));
});
test('Window, solid wall and doorway give different lines of fire', () => {
  const y = ground(-13, -8);
  assert.ok(obstruction(-13, y + 1.6, -7, 1, 0, 0, 6) >= 6);
  assert.ok(obstruction(-13, y + 0.6, -7, 1, 0, 0, 6) < 4);
  assert.ok(obstruction(-13, y + 1.6, -8, 0, 0, -1, 6) >= 6);
  assert.ok(obstruction(-11, y + 1.6, -8, 0, 0, -1, 6) < 4);
  const s = duel(),
    [a, b] = s.players;
  Object.assign(a, { x: 0, z: 8 });
  Object.assign(b, { x: 0, z: -8 });
  assert.equal(ballistics(s, a, 0, 0, true)[0].target, null);
});
test('Every weapon resolves an aimed headshot and the shotgun sends multiple pellets', () => {
  const s = duel(),
    [p, q] = s.players;
  for (const [id, g] of guns.entries()) {
    p.bag[0] = makeSlot(id);
    const hits = ballistics(s, p, 0, 0, true);
    assert.equal(hits.length, g.pellets || 1);
    assert.ok(hits[0].target === q && hits[0].head, g.name);
    assert.ok(hits[0].power > 0);
  }
  const body = ballistics(s, p, 0, -0.018, true)[0];
  assert.ok(body.target === q && !body.head);
});
test('Armor absorbs damage, elimination gives armor and victory freezes the round', () => {
  const s = duel(),
    [p, q] = s.players;
  Object.assign(p.control, { fire: true, aim: true, pitch: 0 });
  advance(s, 1);
  assert.ok(q.hp < 100 && q.armor < 35);
  assert.equal(p.bag[0].ammo, 29);
  advance(s, 80);
  assert.equal(q.hp, 0);
  assert.equal(q.rank, 2);
  assert.equal(p.kills, 1);
  assert.equal(s.winner, 0);
  assert.equal(p.damage, 135);
  assert.equal(p.armor, 50);
  assert.equal(s.loot.length, s.fixed + 1);
  const end = s.time;
  advance(s, 40);
  assert.equal(s.time, end);
});
test('Weapon swap cancels reload, reserves replenish magazines and a kit heals over time', () => {
  const s = duel(),
    [p] = s.players;
  p.bag[0].ammo = 8;
  reload(p);
  assert.ok(p.reload > 0);
  equip(p, 1);
  assert.equal(p.reload, 0);
  p.bag[1].ammo = 1;
  reload(p);
  progress(p, 3);
  assert.deepEqual(p.bag[1], makeSlot(1));
  equip(p, 0);
  reload(p);
  progress(p, 3);
  assert.deepEqual(p.bag[0], { id: 0, ammo: 30, stock: 68 });
  p.hp = 20;
  command(s, p, 'med');
  advance(s, 18);
  assert.equal(p.hp, 20);
  advance(s, 84);
  assert.equal(p.med, 1);
  assert.equal(p.hp, 85);
});
test('Loot replaces just the active slot and supply crates arrive on schedule', () => {
  const s = duel(),
    [p] = s.players;
  const item = s.loot[0];
  Object.assign(item, { x: p.x, z: p.z, y: p.y, k: 3 });
  command(s, p, 'get');
  assert.ok(item.gone);
  assert.equal(gunOf(p).name, 'Bramble');
  assert.equal(p.bag[1].id, 1);
  assert.ok(s.loot.at(-2).gone);
  advance(s, 1110);
  assert.ok(!s.loot.at(-2).gone && s.loot.at(-1).gone);
  assert.ok(s.events.some((e) => e[1] === 'drop'));
});
test('A thrown frag bounces, detonates once and harms nearby opponents', () => {
  const s = duel(),
    [a, b] = s.players;
  command(s, a, 'frag');
  command(s, a, 'frag');
  assert.equal(a.frag, 1);
  assert.equal(s.grenades.length, 1);
  advance(s, 65);
  const g = s.grenades[0];
  assert.ok(Number.isFinite(g.y));
  Object.assign(g, { x: b.x, y: b.y + 0.25, z: b.z, u: 0, v: 0, w: 0 });
  advance(s, 12);
  assert.ok(!s.grenades.length);
  assert.equal(s.events.filter((e) => e[1] === 'blast').length, 1);
  assert.equal(b.hp, 0);
  assert.equal(a.kills, 1);
});
test('Duos share pings, ignore friendly fire and win as a team', () => {
  const s = makeMatch(153, [...seats, 'gold', 'green'], true, false);
  advance(s, 258);
  const [p, q, a, b] = s.players;
  const y = ground(-7, 15);
  Object.assign(p, { x: -7, y, z: 15 });
  Object.assign(q, { x: -7, y, z: -15 });
  assert.notEqual(ballistics(s, p, 0, 0, true)[0].target?.id, 'blue');
  command(s, q, 'pin', 12, 44);
  command(s, q, 'pin', 130, 0);
  assert.equal(s.markers[p.team].z, 44);
  assert.equal(s.markers[a.team], undefined);
  defeat(s, a, p, 0);
  defeat(s, b, q, 0);
  tick(s, 0.025);
  assert.equal(s.winner, p.team);
  assert.equal(s.winner, q.team);
});
test('Storm shrinks all the way and even motionless opponents resolve a round', () => {
  const s = duel();
  let radius = 119;
  while (s.winner === null && s.time < 190) {
    const next = zone(s).r;
    assert.ok(next <= radius + 0.0001);
    radius = next;
    advance(s, 8);
  }
  assert.ok(s.winner !== null && alive(s).length <= 1);
  assert.equal(zone({ ...s, time: 180 }).r, 0);
  assert.equal(s.events.at(-1)[4], -1);
});
test('AI navigates, shoots and finishes a seeded twelve-player game', () => {
  const s = makeMatch(5002, ['player'], false, true, 1);
  advance(s, 7800);
  assert.equal(s.players.length, 12);
  assert.ok(s.players.some((p) => p.kills && p.shots));
  assert.ok(s.winner !== null && s.time < 190);
  assert.ok(alive(s).length <= 1);
  assert.ok(s.players.every((p) => Number.isFinite(p.x + p.y + p.z)));
});
test('State round trip keeps eight seats, grenades, drops and markers within the room limit', () => {
  const roster = Array.from({ length: 8 }, (_, n) => 'human-' + n);
  const s = makeMatch(912324, roster, false, true);
  advance(s, 258);
  for (const p of s.players.slice(0, 8)) {
    command(s, p, 'frag');
    command(s, p, 'pin', -44, 62);
  }
  const wire = encode(s, roster);
  assert.ok(Buffer.byteLength(JSON.stringify(wire)) < 2048);
  const next = decode(null, wire, roster);
  assert.deepEqual(encode(next, roster), wire);
  assert.deepEqual(
    next.players.slice(0, 8).map((p) => p.id),
    roster,
  );
  assert.equal(next.grenades.length, 8);
  assert.equal(decode(next, [], roster), null);
  const invalid = structuredClone(wire);
  invalid[6][0][2] = Infinity;
  assert.equal(decode(next, invalid, roster), null);
  advance(s, 4);
  assert.ok(decode(next, encode(s, roster), roster));
  assert.equal(decode(next, wire, roster), null);
});
test('Host rejects wrong seeds and impossible actions and applies a resent swap only once', () => {
  const s = duel(),
    [p, q] = s.players;
  const msg = [s.seed, 0.5, 0, 0, 0, 0, 0, [[1, 5, 0, 0]]];
  accept(s, 'red', [s.seed, 4, 0, 0, 0, 0, 0, msg[7]]);
  accept(s, 'red', [14, ...msg.slice(1)]);
  accept(s, 'outsider', msg);
  assert.equal(p.slot, 0);
  accept(s, 'red', msg);
  accept(s, 'red', msg);
  assert.equal(p.slot, 1);
  assert.equal(q.slot, 0);
  assert.equal(p.control.x, 0.5);
});
test('Short taps between simulation steps still fire exactly once', () => {
  const game = { snapshot: { online: false, connected: true, self: 'host' } };
  const room = session(game, () => {});
  room.launch();
  const p = room.local(),
    stick = { ...input(), pressed: true };
  advance(room.state, 260);
  room.update(0.008, 0, stick);
  room.update(0.009, 0.009, stick);
  room.update(0.011, 0.02, stick);
  assert.equal(p.shots, 1);
  room.update(0.22, 0.24, stick);
  assert.equal(p.shots, 1);
});
test('A joiner takes a live bot slot, departure restores AI and a private disconnect ends a duel', () => {
  const s = makeMatch(901, ['red']);
  joinSeats(s, { seats, players: seats });
  assert.equal(s.players[1].id, 'blue');
  assert.equal(s.players[1].bot, false);
  joinSeats(s, { seats: ['red'], players: ['red'] });
  assert.equal(s.players[1].bot, true);
  const other = duel();
  joinSeats(other, { seats: ['red'], players: ['red'] });
  advance(other, 1);
  assert.equal(other.winner, 0);
});
test('A crouched player can leave a roof without sticking inside the wall', () => {
  const s = duel(),
    p = s.players[0];
  Object.assign(p, { x: -13, z: -8, y: ground(-13, -8) + 4.1 });
  Object.assign(p.control, { crouch: true, x: 1 });
  advance(s, 110);
  assert.ok(p.x > -7 && p.grounded);
  assert.ok(Math.abs(p.y - ground(p.x, p.z)) < 0.01);
});

test('A co-op island can visit the battle room and return with the same save', () => {
  const snapshot = {
    connected: true,
    online: true,
    session: 'coop',
    host: 'red',
    seats,
    players: seats,
    data: Object.freeze({ picked: [0], blocks: [] }),
  };
  const screens = [];
  const guest = session({ snapshot: { ...snapshot, self: 'blue' } }, (mode) => screens.push(mode));
  const game = {
    snapshot: { ...snapshot, self: 'red' },
    sync: (key, data) => guest.sync('red', key, data),
  };
  const host = session(game, () => {});
  assert.equal(guest.screen, 'island');
  guest.launch();
  guest.sync('stranger', 'br.mode', ['lobby', 0, 1, 1]);
  assert.equal(guest.screen, 'island');
  host.update(0.01, 1, input());
  host.show('lobby');
  host.update(0.01, 1.01, input());
  host.launch();
  host.update(0.05, 1.06, input());
  assert.equal(guest.local().id, 'blue');
  host.show('lobby');
  host.update(0.01, 1.07, input());
  host.show('island');
  host.update(0.01, 1.08, input());
  assert.deepEqual(screens, ['lobby', 'play', 'lobby', 'island']);
  assert.equal(host.state, null);
  assert.equal(guest.state, null);
  assert.equal(game.snapshot.data, snapshot.data);
  assert.deepEqual(snapshot.data.picked, [0]);
});

test('Single taps do not become automatic bursts across a long frame or delayed network input', () => {
  const match = session({ snapshot: { online: false, connected: true, self: 'host' } }, () => {});
  match.launch();
  advance(match.state, 260);
  const local = match.local();
  const tap = { ...input(), pressed: true };
  match.update(0.18, 0, tap);
  assert.equal(local.shots, 1);
  match.update(0.18, 0.18, tap);
  assert.equal(local.shots, 1);
  tap.fire = true;
  match.update(0.18, 0.36, tap);
  assert.equal(local.shots, 3);
  const s = duel(),
    p = s.players[1];
  const push = (flags, press, serial, x = 0) =>
    accept(s, p.id, [s.seed, x, 0, Math.PI, 0, flags, press, [], serial]);
  push(0, 1, 2);
  advance(s, 8);
  assert.equal(p.shots, 1);
  push(0, 1, 2);
  push(16, 0, 1, 1);
  push(16, 1, 2, 1);
  push(16, 1.8, 4, 1);
  push(16, 5, 4, 1);
  assert.equal(p.control.x, 0);
  advance(s, 8);
  assert.equal(p.shots, 1);
  push(0, 4, 5);
  advance(s, 8);
  assert.equal(p.shots, 2);
  push(0, 4, 6);
  push(16, 1, 4, 1);
  advance(s, 8);
  assert.equal(p.shots, 2);
  assert.equal(p.control.x, 0);
});
