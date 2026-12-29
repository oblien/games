import { firingLane } from './arena-fixture.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { command, makeMatch, tick, zone } from '../mosslight/royale/match.js';
import { ARENA } from '../mosslight/royale/island-field.js';
import { grenade, bounce, nearbyGrenade } from '../mosslight/royale/grenades.js';
import { canRescue, fallen } from '../mosslight/royale/rescue.js';
import { hitCover, earn, hurt, defeat } from '../mosslight/royale/rules.js';
import { ai } from '../mosslight/royale/bots.js';
import { nav } from '../mosslight/royale/navigation.js';
import { ranger } from '../mosslight/royale/ranger.js';
import { impacts, positionGrenade } from '../mosslight/royale/impacts.js';
import { accept, encode, decode, joinSeats } from '../mosslight/royale/room.js';

const step = 0.025;
function duel() {
  const s = makeMatch(16, ['host', 'guest'], false, false, 1, ARENA);
  firingLane(s);
  return s;
}

test('Both throw controls and resent room commands follow the predicted arc to a single explosion', () => {
  for (const remote of [true, false]) {
    const s = duel(),
      [p, q] = s.players;
    const g = grenade(p, 0, -0.25);
    if (remote) {
      const packet = [s.seed, 0, 0, 0, -0.25, 0, 0, [[1, 2, 0, -0.25]]];
      accept(s, 'host', packet);
      accept(s, 'host', packet);
    } else command(s, p, 'frag', 0, -0.25);
    assert.equal(p.frag, 1);
    for (let i = 0; i < 70; i++) {
      bounce(s.field, g, step);
      tick(s, step);
      if (i < 69) assert.deepEqual(s.grenades[0], g);
    }
    assert.equal(g.fuse, 0);
    assert.equal(s.grenades.length, 0);
    const blasts = s.events.filter((e) => e[1] === 'blast');
    assert.equal(blasts.length, 1);
    assert.deepEqual(
      blasts[0].slice(2),
      [g.x, g.y, g.z].map((v) => Math.round(10 * v)),
    );
    assert.ok(q.hp < 100 && p.hp === 100);
  }
});

test('A bramble wall deflects a throw and absorbs the explosion that breaks it', () => {
  const s = duel(),
    [p, q] = s.players;
  command(s, p, 'wall');
  const g = grenade(p, 0, -0.25);
  for (let i = 0; i < 70; i++) bounce(s.field, g, step);
  assert.ok(g.z > p.z);
  const a = s.field.walls[0];
  s.grenades.push({ x: a.x, y: a.y + 0.13, z: a.z - 0.56, u: 0, v: 0, w: 0, by: q.index, fuse: 0.02 });
  tick(s, step);
  assert.equal(p.hp, 100);
  assert.equal(p.armor, 35);
  assert.equal(a.hp, 0);
});

test('A* finds a new route around a placed wall then takes the direct route again', () => {
  const s = duel(),
    [p, q] = s.players;
  const chart = nav(s.field);
  const direct = chart.find(p, q);
  assert.equal(direct.length, 1);
  command(s, p, 'wall');
  const detour = chart.find(p, q);
  assert.ok(detour.length > direct.length);
  assert.ok(detour.some((point) => Math.abs(point.x - p.x) > 2.3));
  assert.equal(nav(s.field), chart);
  hitCover(s, s.field.walls[0], 175);
  assert.deepEqual(chart.find(p, q), direct);
});

test('Duo bots can follow a shared waypoint, pick up a nearby egg, and ride to evade the ring', () => {
  const s = makeMatch(816, ['host'], true, true, 1, ARENA);
  for (let n = 0; n < 640; n++) tick(s, step);
  const [p, q] = s.players;
  Object.assign(q, {
    chute: false,
    grounded: true,
    y: s.field.ground(q.x, q.z),
    think: 0,
    focus: -1,
    goal: null,
  });
  const egg = s.loot.find((a) => a.k === 11 && !a.gone);
  Object.assign(egg, { x: q.x, z: q.z, y: q.y });
  command(s, p, 'pin', -2, 6);
  ai(s, q, zone(s), step, command);
  assert.equal(q.goal, s.markers[p.team]);
  assert.ok(q.bonds > 0 && egg.gone);
  assert.equal(q.mount, -1);
  s.time = 37;
  q.think = 0;
  ai(s, q, { ...zone(s), r: 8 }, step, command);
  assert.equal(q.mount, q.element);
  assert.equal(q.flight, 14);
});

test('Tactical support and grenades never grant a permanent dragon reward', () => {
  const s = duel(),
    [a, b] = s.players;
  earn(s, a, 0);
  command(s, a, 'ride');
  command(s, a, 'wall');
  command(s, a, 'frag');
  assert.equal(s.grenades.length, 0);
  assert.equal(s.field.walls.length, 0);
  command(s, b, 'wall');
  assert.equal(s.field.walls.length, 1);
  assert.equal(a.earned || 0, 0);
  assert.equal(s.rewards, 0);
});

test('A ranger braces to slide and compresses on landing without altering the physical pose', () => {
  const scene = new T.Scene(),
    actor = ranger(scene, 0),
    p = duel().players[0];
  const pose = Object.freeze({ ...p, move: true, vz: -11, fast: true });
  for (let j = 0; j < 20; j++) actor.update(pose, 1 / 60, j / 60, 0, false);
  assert.ok(actor.top.rotation.x < -0.14);
  const low = Object.freeze({ ...pose, fast: false, crouch: true, slide: 0.4 });
  for (let j = 20; j < 47; j++) actor.update(low, 1 / 60, j / 60, 0, false);
  assert.ok(actor.body.position.y < -0.4 && actor.top.rotation.x > 0.25);
  for (const { boot } of actor.legs) {
    const pos = boot.getWorldPosition(new T.Vector3());
    assert.ok(pos.y > p.y && pos.y < p.y + 0.25 && pos.z < p.z - 0.15);
  }
  actor.update({ ...p, grounded: false, vy: -15 }, 0.1, 0.9, 0, false);
  actor.update(p, 0.05, 0.95, 0, false);
  assert.ok(actor.body.position.y < -0.1);
  for (let j = 0; j < 40; j++) actor.update(p, 0.025, 1 + j * 0.025, 0, false);
  assert.ok(Math.abs(actor.body.position.y) < 0.003);
  assert.ok(Number.isFinite(actor.tip().x));
  assert.equal(p.y, pose.y);
});

test('Sustained volleys reuse capped effects and clear every visual between matches', () => {
  const scene = new T.Scene();
  const fx = impacts(scene, new T.Texture());
  const a = new T.Vector3(),
    b = new T.Vector3(11, 2, 16),
    p = duel().players[0];
  const count = scene.children.length;
  for (let round = 0; round < 130; round++) {
    fx.burst(a.x, a.y, a.z, round % 2 === 0);
    fx.tracer(a, b, p, false);
    fx.draw(1 / 120);
  }
  assert.equal(scene.children.length, count);
  for (const obj of scene.children.filter((m) => m.isInstancedMesh)) {
    assert.ok(obj.count > 0 && obj.count <= obj.instanceMatrix.count);
    assert.ok(obj.instanceMatrix.array.every(Number.isFinite));
  }
  fx.reset();
  assert.ok(scene.children.every((obj) => !obj.visible));
});

test('Close cover softens sparks and a defeat leaves the sight clearer than a grenade', () => {
  const scene = new T.Scene();
  const fx = impacts(scene, new T.Texture());
  const eye = new T.Vector3();
  const pos = new T.Matrix4(),
    size = new T.Vector3();
  const sample = (x, big, cyan) => {
    fx.reset();
    fx.burst(x, 0, 0, big, cyan);
    fx.draw(0, eye);
    const flash = scene.children.find((m) => m.isSprite && m.visible);
    const sparks = scene.children.find((m) => m.isInstancedMesh && m.visible);
    assert.ok(flash && sparks);
    sparks.getMatrixAt(0, pos);
    size.setFromMatrixScale(pos);
    return { alpha: flash.material.opacity, diameter: flash.scale.x, size: size.length() };
  };
  const far = sample(6, false, false);
  const close = sample(0.35, false, false);
  assert.ok(close.alpha < 0.2 && close.alpha > 0 && far.alpha > 0.8);
  assert.ok(close.size < far.size * 0.4);
  const defeat = sample(6, true, true);
  const grenade = sample(6, true, false);
  assert.ok(defeat.diameter > far.diameter && defeat.diameter < grenade.diameter / 2);
  assert.ok(defeat.size < grenade.size);
});

const squad = ['p', 'q', 'a', 'b'];
function duo() {
  const s = makeMatch(52, squad, true, false, 1, ARENA);
  for (let n = 0; n < 640; n++) tick(s, step);
  for (const [i, p] of s.players.entries()) {
    const x = -2,
      z = 19 - i * 2.7;
    Object.assign(p, { x, z, y: s.field.ground(x, z), grounded: true });
  }
  return s;
}
test('A duo rescue is shared with late joiners, costs no pack and is available only once', () => {
  const s = duo(),
    [p, q, a] = s.players;
  defeat(s, q, a, 1);
  assert.equal(fallen(s, p), q);
  assert.ok(canRescue(s, p));
  assert.ok(!canRescue(s, a));
  const drops = s.loot.length;
  command(s, p, 'get');
  assert.ok(p.rescuing);
  for (let i = 0; i < 80; i++) tick(s, step);
  const remote = decode(null, encode(s, squad), squad);
  assert.ok(remote.players[0].rescuing);
  assert.ok(canRescue(remote, remote.players[0]));
  assert.equal(q.hp, 0);
  for (let i = 0; i < 8; i++) tick(s, step);
  assert.equal(q.hp, 55);
  assert.equal(q.rank, 0);
  assert.equal(p.med, 2);
  assert.ok(!p.heal && !p.rescuing);
  assert.ok(s.events.some((e) => e[1] === 'revive'));
  const next = decode(remote, encode(s, squad), squad);
  assert.equal(next.players[1].hp, 55);
  assert.equal(next.players[1].rescueUntil, 0);
  defeat(s, q, a, 2);
  assert.ok(!canRescue(s, p));
  assert.equal(s.loot.length, drops);
  defeat(s, p, a, 0);
  tick(s, step);
  assert.equal(s.winner, a.team);
});

test('Moving away, taking damage, and a private-room disconnect interrupt a rescue', () => {
  for (const cancel of ['move', 'shot', 'storm', 'leave', 'switch', 'repeat']) {
    const s = duo(),
      [p, q, a] = s.players;
    defeat(s, q, a, 1);
    command(s, p, 'get');
    tick(s, step);
    assert.ok(p.rescuing);
    if (cancel === 'move') p.z += 5;
    if (cancel === 'shot') hurt(s, a, p, 6, 0);
    if (cancel === 'storm') hurt(s, null, p, 3, -1);
    if (cancel === 'switch') command(s, p, 'slot');
    if (cancel === 'repeat') command(s, p, 'get');
    if (cancel === 'leave') joinSeats(s, { players: ['p', 'a', 'b'], seats: ['p', 'a', 'b'] });
    for (let i = 0; i < 95; i++) tick(s, step);
    assert.equal(q.hp, 0, cancel);
    assert.ok(!p.heal && !p.rescuing, cancel);
    assert.equal(p.med, 2);
  }
});

test('Rescues cannot pass through a wall or outlast their deadline', () => {
  const s = duo(),
    [p, q, a] = s.players;
  defeat(s, q, a, 0);
  assert.ok(canRescue(s, p));
  const x = p.x,
    z = (p.z + q.z) / 2,
    y = s.field.ground(x, z);
  s.field.walls.push({ x, y, z, rx: 1.9, rz: 0.24, b: y - 0.58, t: y + 2.35, hp: 175, born: s.time });
  assert.ok(!canRescue(s, p));
  s.field.walls.length = 0;
  s.time = q.rescueUntil - 0.75;
  command(s, p, 'get');
  for (let i = 0; i < 110; i++) tick(s, step);
  assert.ok(!canRescue(s, p));
  assert.equal(q.hp, 0);
});

test('Holding jump catches a low wall once. A tap or tall barrier leaves the ranger on the approach side', () => {
  for (const [lift, extra, shouldClimb] of [
    [true, 0, true],
    [false, 0, false],
    [true, 2, false],
  ]) {
    const s = duel(),
      p = s.players[0];
    command(s, p, 'wall');
    const w = s.field.walls[0];
    w.t += extra;
    Object.assign(p.control, { jump: true, lift, fast: true, z: 1 });
    let rising = false,
      climbs = 0,
      peak = p.y;
    for (let n = 0; n < 65; n++) {
      const before = p.y;
      tick(s, step);
      peak = Math.max(peak, p.y);
      assert.ok(Math.abs(p.y - before) < 0.31, 'never teleport up a wall');
      assert.ok(s.field.fits(p.x, p.z, p.y, 0.39));
      if (p.mantle && !rising) {
        climbs++;
        const seats = ['host', 'guest'];
        const a = decode(null, encode(s, seats), seats);
        const remote = a.players[0];
        assert.equal(remote.climbed, true);
        assert.ok(Math.abs(remote.mantle - p.mantle) < 0.006);
      }
      rising = !!p.mantle;
    }
    assert.equal(climbs, +shouldClimb);
    assert.equal(peak > w.t, shouldClimb);
    assert.equal(p.z < w.z, shouldClimb);
  }
});

test('The thorn blade hits once per swing and waits for contact even after a repeated multiplayer command', () => {
  const s = duel(),
    [p, q] = s.players;
  const seats = ['host', 'guest'];
  Object.assign(p.bag[0], { ammo: 0, stock: 0 });
  q.x = p.x;
  q.z = p.z - 1.94;
  q.y = s.field.ground(q.x, q.z);
  const slash = [s.seed, 0, 0, 0, 0, 0, 0, [[1, 13, 0, 0]]];
  accept(s, p.id, slash);
  for (let n = 0; n < 5; n++) tick(s, step);
  assert.equal(q.hp, 100);
  assert.ok(p.cut);
  assert.ok(Math.abs(decode(null, encode(s, seats), seats).players[0].cut - p.cut) < 0.006);
  const start = q.z;
  for (let n = 0; n < 30; n++) {
    if (n === 10 || n === 25) accept(s, p.id, slash);
    tick(s, step);
  }
  assert.equal(p.damage, 46);
  assert.equal(q.hp + q.armor, 135 - 46);
  assert.ok(q.z < start);
  assert.equal(p.shots, 0);
  assert.equal(s.events.filter((e) => e[1] === 'slash').length, 1);
  q.hp = 8;
  q.armor = 0;
  q.z = p.z - 2;
  command(s, p, 'cut');
  for (let n = 0; n < 10; n++) tick(s, step);
  assert.equal(p.kills, 1);
  assert.equal(s.winner, p.team);
  assert.equal(decode(null, encode(s, seats), seats).players[1].cause, 9);
});
test('A thorn blade opens a cache in one cut and breaks a wall in two without hitting through it', () => {
  const s = duel(),
    [p, q] = s.players;
  const c = s.field.crates[0];
  Object.assign(p, { x: c.x, z: c.z + 1.94 });
  p.y = s.field.ground(p.x, p.z);
  command(s, p, 'cut');
  for (let n = 0; n < 26; n++) tick(s, step);
  assert.equal(c.hp, 0);
  assert.equal(s.loot[s.cacheStart].gone, false);
  Object.assign(p, { x: -2, z: 19 });
  p.y = s.field.ground(p.x, p.z);
  command(s, p, 'wall');
  const w = s.field.walls[0];
  p.z = w.z + 1.04;
  q.z = w.z - 0.91;
  for (let i = 0; i < 2; i++) {
    command(s, p, 'cut');
    for (let n = 0; n < 26; n++) tick(s, step);
    assert.equal(q.hp + q.armor, 135);
    assert.equal(w.hp, i ? 0 : 83);
  }
  command(s, p, 'cut');
  for (let n = 0; n < 11; n++) tick(s, step);
  assert.equal(q.hp + q.armor, 89);
});
test('A cut ignores teammates, actors behind you, long range, mounted swings and parachuting targets', () => {
  for (const reason of ['team', 'rear', 'range', 'dragon', 'chute']) {
    const s = duel(),
      [p, q] = s.players;
    q.x = p.x;
    q.z = p.z + (reason === 'rear' ? 1.72 : reason === 'range' ? -3.2 : -1.72);
    q.y = s.field.ground(q.x, q.z);
    if (reason === 'team') q.team = p.team;
    if (reason === 'dragon') {
      earn(s, p, 1);
      command(s, p, 'ride');
      p.cool = 0;
    }
    if (reason === 'chute') {
      q.chute = true;
      q.y += 2.6;
      q.grounded = false;
    }
    command(s, p, 'cut');
    for (let n = 0; n < 20; n++) tick(s, step);
    assert.equal(p.damage, 0, reason);
    assert.equal(q.hp + q.armor, 135, reason);
    if (reason === 'dragon') assert.equal(p.cut || 0, 0);
  }
});

test('An existing guest sees the last short movement to a rescue beacon immediately and snaps back on revive', () => {
  const seats = ['oak', 'moss', 'shore'];
  const s = makeMatch(691, seats, true, false, 1, ARENA);
  for (let n = 0; n < 640; n++) tick(s, step);
  const guest = decode(null, encode(s, seats), seats);
  const [friend, p, enemy] = s.players;
  assert.ok(Math.hypot(friend.x - p.x, friend.z - p.z) > 3.15);
  friend.x = p.x;
  friend.z = p.z - 2.1;
  friend.y = s.field.ground(friend.x, friend.z);
  defeat(s, friend, enemy, 0);
  tick(s, step);
  const update = () => assert.equal(decode(guest, encode(s, seats), seats), guest);
  update();
  const [target, local] = guest.players;
  assert.equal(target.hp, 0);
  assert.ok(canRescue(guest, local));
  assert.ok(Math.abs(target.x - friend.x) < 0.006);
  command(s, p, 'get');
  for (let n = 0; n < 90; n++) tick(s, step);
  friend.x += 1.2;
  update();
  assert.equal(target.hp, 55);
  assert.ok(Math.abs(target.x - friend.x) < 0.006);
});

test('All eleven bots plan for a simultaneous landing within six ticks, at most two per tick', () => {
  const s = makeMatch(672, ['human'], false, true, 1, ARENA);
  const crowd = s.players.slice(1);
  for (const a of crowd) Object.assign(a, { chute: false, grounded: true, y: s.field.ground(a.x, a.z) });
  for (let n = 0; n < 6; n++) {
    s.time += step;
    for (const a of crowd) ai(s, a, zone(s), step, command);
    assert.ok(s.routes <= 2);
    assert.equal(crowd.filter((a) => a.path).length, Math.min(11, 2 * n + 2));
  }
});

test('A bot presses and holds jump to climb first, then tries a spring when it lands against the same obstacle', () => {
  const s = duel();
  const a = s.players[1];
  Object.assign(a, { bot: true, id: '', think: 6, goal: { x: a.x, z: a.z - 10 }, move: true, free: 0.23 });
  const first = ai(s, a, zone(s), step, command);
  assert.ok(first.jump && first.lift);
  assert.equal(s.field.blooms.length, 0);
  s.time += 0.27;
  Object.assign(a, { grounded: false, vy: 1 });
  const up = ai(s, a, zone(s), step, command);
  assert.ok(!up.jump && up.lift);
  s.time += 0.84;
  Object.assign(a, { grounded: true, vy: 0, free: 0.23 });
  ai(s, a, zone(s), step, command);
  assert.equal(s.field.blooms.length, 1);
  assert.equal(a.energy, 75);
  tick(s, step);
  assert.ok(a.vy > 14 && !a.grounded);
});

test('Outgoing throws stay quiet. A wall rebound warns both host and guest with time to move', () => {
  for (const rebound of [false, true]) {
    const s = duel(),
      [p] = s.players;
    if (rebound) command(s, p, 'wall');
    const g = grenade(p, 0, -0.25);
    s.grenades.push(g);
    for (let n = 0; n < 21; n++) {
      if (n < 20) assert.equal(nearbyGrenade(s, p), null);
      bounce(s.field, g, step);
    }
    const guest = decode(null, encode(s, ['host', 'guest']), ['host', 'guest']);
    assert.ok(g.fuse > 1);
    assert.equal(!!nearbyGrenade(s, p), rebound);
    assert.equal(!!nearbyGrenade(guest, guest.players[0]), rebound);
  }
  const s = duel(),
    [p, q] = s.players;
  const incoming = { ...grenade(p), by: q.index };
  s.grenades = [incoming];
  assert.equal(nearbyGrenade(s, p), incoming);
  q.team = p.team;
  assert.equal(nearbyGrenade(s, p), null);
  const own = { ...grenade(p), fuse: 0.4 };
  s.grenades.push({ ...own, fuse: 0.75 }, own);
  assert.equal(nearbyGrenade(s, p), own);
});

test('The first-person release stays clear of the lens and rejoins the unmodified arc', () => {
  const mesh = new T.Mesh();
  mesh.add(new T.Sprite());
  for (const [fov, aspect] of [
    [62, 16 / 9],
    [42, 9 / 16],
    [18, 1.3],
  ]) {
    const eye = new T.PerspectiveCamera(fov, aspect, 0.01, 500);
    eye.position.set(-5.4, 1.8, -12);
    eye.rotation.set(-0.42, 0.84, 0.05, 'YXZ');
    eye.updateMatrixWorld();
    for (const age of [0, 0.025, 0.05, 0.1, 0.16, 0.28, 0.8]) {
      const expected = new T.Vector3(0, age, -22 * age).applyMatrix4(eye.matrixWorld);
      const g = Object.freeze({ x: expected.x, y: expected.y, z: expected.z, fuse: 1.75 - age });
      positionGrenade(mesh, g, eye, age, true);
      const local = mesh.position.clone().applyMatrix4(eye.matrixWorldInverse);
      assert.ok(-local.z > 0.5);
      assert.ok((0.37 * mesh.scale.x * eye.projectionMatrix.elements[5]) / (-2 * local.z) < 0.075);
      if (age === 0) assert.ok(local.x > 0 && local.y < 0);
      if (age >= 0.16) assert.ok(mesh.position.distanceTo(expected) < 1e-8);
      positionGrenade(mesh, g, eye, age, false);
      assert.ok(mesh.position.distanceTo(expected) < 1e-8);
    }
  }
});
