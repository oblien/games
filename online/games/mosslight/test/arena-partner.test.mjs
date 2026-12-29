import { firingLane } from './arena-fixture.mjs';
import { empty, valid } from '../mosslight/island.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { aimPin } from '../mosslight/royale/controls.js';
import { makeMatch, command, tick } from '../mosslight/royale/match.js';
import { ARENA, HUNT, CLASSIC } from '../mosslight/royale/island-field.js';
import { defeat } from '../mosslight/royale/rules.js';
import { session } from '../mosslight/royale/room.js';
import { distance } from '../mosslight/royale/map.js';

const step = 0.025;

test('Bot duo rematches keep the pairing, with independent solo, room and Hunt choices', () => {
  const snapshot = {
    connected: true,
    self: 'me',
    online: false,
    players: ['me'],
    seats: ['me'],
    host: 'me',
  };
  const room = session({ snapshot }, () => {});
  room.settings.partner = true;
  for (let n = 0; n < 2; n++) {
    room.launch();
    const s = room.state;
    assert.equal(s.duos, true);
    assert.equal(s.players.length, 12);
    assert.equal(new Set(s.players.map((p) => p.team)).size, 6);
    assert.equal(s.players[1].team, room.local().team);
    assert.ok(s.players[1].bot);
  }
  for (const mode of [HUNT, CLASSIC]) {
    room.settings.mode = mode;
    room.launch();
    assert.equal(room.state.duos, false);
    assert.equal(room.state.players.length, mode === HUNT ? 1 : 12);
  }
  room.settings.mode = ARENA;
  snapshot.online = true;
  snapshot.players = snapshot.seats = ['me', 'friend'];
  room.launch();
  assert.equal(room.state.duos, false);
  room.settings.duos = true;
  room.launch();
  assert.equal(room.state.duos, true);
  assert.equal(room.state.players[1].id, 'friend');
  assert.equal(room.state.players[1].bot, false);
  snapshot.online = false;
  room.settings.partner = false;
  room.launch();
  assert.equal(room.state.duos, false);
});

function onGround(p, s, x, z) {
  Object.assign(p, { x, z, y: s.field.ground(x, z), vx: 0, vz: 0, vy: 0, grounded: true, chute: false });
}

test('A crosshair ping stops on cover, leaves no damage and stays inside either map', () => {
  for (const mode of [ARENA, CLASSIC]) {
    const s = makeMatch(25, ['me', 'guest'], false, false, 1, mode);
    const [p, q] = s.players;
    if (mode === ARENA) firingLane(s);
    onGround(p, s, p.x, p.z);
    const sky = aimPin(s, p, { yaw: Math.PI, pitch: 1.13, first: false });
    assert.ok(mode === ARENA ? s.field.insideMap(sky.x, sky.z) : Math.hypot(sky.x, sky.z) < 121);
    if (mode === CLASSIC) continue;
    onGround(q, s, q.x, q.z);
    const pose = { yaw: 0, pitch: 0, aim: true };
    const far = aimPin(s, p, pose);
    assert.ok(distance(p, far) > 9);
    command(s, p, 'wall');
    const wall = s.field.walls[0];
    const hp = wall.hp;
    const near = aimPin(s, p, pose);
    assert.ok(distance(wall, near) < 0.8 && distance(p, near) < 3);
    assert.equal(wall.hp, hp);
    assert.equal(q.hp, 100);
    assert.equal(p.shots, 0);
  }
});

test('A bot interrupts its supply route for a new ping and returns to rescue its fallen partner', () => {
  const s = makeMatch(194, ['me'], true, true, 1, ARENA);
  const [p, partner, foe] = s.players;
  // Isolate rescue navigation from the rest of the firefight. Keep
  // a live competitor so the test cannot finish as a one-team match.
  for (const a of s.players.slice(3)) a.hp = 0;
  Object.assign(foe, { bot: false, id: 'foe' });
  onGround(foe, s, -34, -10);
  onGround(p, s, -2, 18);
  onGround(partner, s, -2, 15);
  for (let n = 0; n < 10; n++) tick(s, step);
  command(s, p, 'pin', -2, 4);
  tick(s, step);
  const flag = s.markers[p.team];
  assert.equal(partner.goal, flag);
  for (let n = 0; n < 240 && distance(partner, flag) > 3; n++) tick(s, step);
  assert.ok(distance(partner, flag) < 3.2);
  assert.ok(distance(partner, p) > 6);
  defeat(s, p, foe, 0);
  let progress = false;
  for (let n = 0; n < 620 && !p.hp; n++) {
    tick(s, step);
    if (partner.rescuing && partner.heal > 0) progress = true;
  }
  assert.equal(progress, true);
  assert.equal(p.hp, 55);
  assert.ok(p.rescued);
  assert.ok(distance(partner, p) < 3.2);
  assert.equal(partner.med, 2);
  assert.ok(s.events.some((e) => e[1] === 'revive'));
});

test('Older island saves can earn a crown without losing progress. Invalid awards are rejected', () => {
  const old = { ...empty(), picked: [0], blocks: [[-2, 11, 0, 0]], bonds: 3 };
  assert.ok(valid(old));
  assert.ok(valid({ ...old, crown: true }));
  for (const crown of [1, 'true', null, [], {}]) assert.equal(valid({ ...old, crown }), false);
});
