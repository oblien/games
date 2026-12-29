import { firingLane } from './arena-fixture.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { base, bridges, deck, empty, floor, landmarks, river, trees, valid } from '../mosslight/island.js';
import { ARENA, HUNT, CLASSIC, islandField, wall } from '../mosslight/royale/island-field.js';
import { alive, command, makeMatch, tick, zone } from '../mosslight/royale/match.js';
import { ballistics, cameraPose, eye, gunOf, motion, trace } from '../mosslight/royale/combat.js';
import { danger, dragonFire, marks, sheltered } from '../mosslight/royale/encounter.js';
import { followBoss } from '../mosslight/royale/controls.js';
import { mounted, wingHealth } from '../mosslight/royale/kinetics.js';
import { earn, hitCover, hurt, defeat } from '../mosslight/royale/rules.js';
import { accept, decode, encode, joinSeats, session } from '../mosslight/royale/room.js';

const step = 0.025;
const close = (v, n, epsilon = 1e-5) => assert.ok(Math.abs(v - n) < epsilon, v + ' ≠ ' + n);
const play = (s, seconds, policy) => {
  for (let k = 0; k < Math.round(seconds / step) && s.winner === null; k++) {
    policy?.(s, k);
    tick(s, step);
  }
};
const hunt = (level = 1, seats = ['a'], save) => makeMatch(634, seats, true, true, level, HUNT, save);
function duel(save) {
  const s = makeMatch(16, ['a', 'b'], false, false, 1, ARENA, save);
  firingLane(s);
  return s;
}

test('Both new modes use the island shore, high ground, bridges, props and live build heights', () => {
  const save = {
    ...empty(),
    blocks: [
      [-2, 11, 0, 0],
      [-2, 11, 1, 0],
    ],
    bonds: 6,
  };
  assert.ok(valid(save));
  for (const bonds of [-1, 8, 0.5, Infinity, '1', {}]) assert.equal(valid({ ...save, bonds }), false);
  for (const s of [hunt(1, ['a'], save), duel(save)]) {
    const f = s.field;
    assert.ok(f.island);
    for (const z of bridges) close(f.ground(river(z), z), deck(river(z), z));
    for (let x = -32; x <= 36; x += 4)
      for (let z = -30; z <= 30; z += 3) close(f.ground(x, z), Math.max(-0.56, floor(x, z)));
    for (const [x, z] of landmarks) assert.equal(f.fits(x, z, f.ground(x, z)), false);
    for (const a of trees.slice(0, 8)) assert.equal(f.fits(a.x, a.z, a.y), false);
    assert.equal(f.fits(-2, 11, base(-2, 11)), false);
    close(f.floor(-2, 11), base(-2, 11) + 2);
    assert.equal(f.fits(-2, 11, base(-2, 11) + 2), true);
    assert.equal(f.fits(58, 0, 4), s.mode === ARENA);
  }
  assert.equal(!!makeMatch(3, ['a'], false, true, 0, CLASSIC).field.island, false);
  assert.equal(islandField().fits(-2, 11, base(-2, 11)), true);
});

test('A duel on the meadow road has a clear sight line and mirrored aim after deployment', () => {
  const s = duel();
  for (const [i, p] of s.players.entries()) {
    assert.equal(p.grounded, true);
    assert.equal(p.chute, false);
    assert.equal(p.bot, false);
    close(p.y, s.field.ground(p.x, p.z));
    const hit = ballistics(s, p, p.yaw, 0, true, true)[0];
    assert.equal(hit.target, s.players[1 - i]);
    assert.ok(hit.power > 0);
  }
});

test('Saved architecture stops bullets even when the over-shoulder camera sees past it', () => {
  const s = duel({
    ...empty(),
    blocks: [
      [-2, 16, 0, 0],
      [-2, 16, 1, 0],
    ],
  });
  const [p, q] = s.players;
  const cam = cameraPose(p, 0, 0, 0, s.field);
  const x = q.x - cam.x,
    y = q.y + eye(q) - cam.y,
    z = q.z - cam.z,
    d = Math.hypot(x, y, z);
  const shot = ballistics(s, p, Math.atan2(x, -z), Math.asin(y / d), false)[0];
  assert.equal(shot.target, null);
  assert.ok(shot.len < 4);
  const view = cameraPose(p, Math.PI, 0, 0, s.field);
  assert.ok(view.near < 3);
  assert.equal(s.field.blocks.length, 2);
  hitCover(s, s.field.blocks[0], 1000);
  assert.equal(s.field.fits(-2, 16, base(-2, 16)), false);
});

test('A bramble wall blocks damage and movement, breaks under fire and cannot spend energy twice', () => {
  const s = duel(),
    [p, q] = s.players;
  command(s, p, 'wall');
  command(s, p, 'bloom');
  const cover = s.field.walls[0];
  assert.ok(cover);
  assert.equal(p.energy, 65);
  assert.equal(s.field.blooms.length, 0);
  assert.equal(s.field.fits(cover.x, cover.z, cover.y), false);
  const hit = ballistics(s, q, q.yaw, 0, true)[0];
  assert.equal(hit.cover, cover);
  assert.equal(hit.target, null);
  hitCover(s, cover, 174);
  assert.equal(s.field.visible(p, q), false);
  hitCover(s, cover, 1);
  assert.equal(s.field.visible(p, q), true);
  play(s, 0.6);
  assert.equal(s.field.walls.length, 0);
  assert.ok(p.energy > 65);
  command(s, p, 'wall');
  play(s, 0.65);
  const before = p.energy;
  command(s, p, 'wall');
  assert.equal(s.field.walls.length, 1);
  assert.equal(p.energy, before);
  assert.equal(s.events.at(-1)[1], 'blocked');
  play(s, 22);
  assert.equal(s.field.walls.length, 0);
  assert.equal(p.energy, 100);
});

test('All sixteen orientations use the same local coordinates for cover, bullets and cameras', () => {
  const s = duel(),
    f = s.field;
  for (let axis = 0; axis < 16; axis++) {
    const a = wall(-2, 15, axis, 0, 0);
    const other = f;
    other.walls.length = 0;
    other.walls.push(a);
    const x = a.x + 1.49 * a.c,
      z = a.z + 1.49 * a.s;
    assert.equal(other.fits(x, z, a.y), false);
    const hit = {};
    const len = other.obstruction(x - a.s * 1.25, a.y + 1, z + a.c * 1.25, a.s, 0, -a.c, 2.4, false, hit);
    assert.equal(hit.cover, a);
    close(len, 1.01);
    close(other.obstruction(x - a.s * 1.25, a.y + 1, z + a.c * 1.25, a.s, 0, -a.c, 2.4, true), 0.88);
  }
});

test('Sprinting into a slide carries momentum and allows a boosted jump to glide', () => {
  const s = duel(),
    p = s.players[0],
    i = p.control;
  Object.assign(i, { z: 1, fast: true, yaw: 0 });
  play(s, 0.32);
  assert.ok(-p.vz > 9);
  i.crouch = true;
  tick(s, step);
  assert.ok(p.slide > 0 && -p.vz > 11 && p.crouch);
  i.crouch = false;
  i.jump = true;
  tick(s, step);
  assert.ok(!p.grounded && p.vy > 8.3 && !p.slide);
  i.z = 0;
  i.lift = true;
  play(s, 0.76);
  assert.ok(p.glide && p.vy > -3);
  i.fire = true;
  tick(s, step);
  assert.equal(p.glide, false);
  i.lift = i.fire = false;
  play(s, 1.2);
  assert.ok(p.grounded);
});

test('Spring launch is shared, queued jumps only fire once and no permanent island action leaks', () => {
  const save = { ...empty(), bonds: 2, picked: [1] },
    snapshot = structuredClone(save);
  const s = duel(save),
    [p, q] = s.players;
  assert.equal(p.bonds, 0);
  command(s, p, 'ride');
  assert.equal(mounted(p), false);
  command(s, p, 'bloom');
  assert.equal(p.energy, 75);
  const bloom = s.field.blooms[0];
  tick(s, step);
  assert.ok(!p.grounded && p.vy > 14);
  Object.assign(q, { x: bloom.x, y: bloom.y, z: bloom.z, grounded: true });
  tick(s, step);
  assert.ok(!q.grounded && q.vy > 14);
  p.control.x = 1;
  play(s, 1.75);
  assert.ok(p.grounded);
  p.control.x = 0;
  Object.assign(p, { y: p.y + 0.15, vy: -2, grounded: false, grace: 0 });
  p.control.jump = true;
  play(s, 0.175);
  assert.ok(!p.grounded && p.vy > 4);
  play(s, 15);
  assert.equal(s.field.blooms.length, 0);
  assert.deepEqual(save, snapshot);
});

test('Cinder marks an attack before it hits. Cover, movement and a spring can prevent it', () => {
  for (const move of ['none', 'wall', 'run', 'bloom']) {
    const s = hunt(),
      p = s.players[0];
    play(s, 3.35);
    assert.ok(danger(s, p));
    assert.equal(p.armor, 35);
    if (move === 'wall') command(s, p, 'wall');
    if (move === 'run') p.control.z = -1;
    play(s, 1.18);
    if (move === 'bloom') command(s, p, 'bloom');
    play(s, 0.62);
    if (move === 'none') assert.ok(p.hp < 100 && p.armor < 35);
    else assert.deepEqual([p.hp, p.armor], [100, 35], move);
    if (move === 'wall') {
      assert.ok(sheltered(s.field, s.boss, p));
      assert.equal(s.field.walls[0].hp, 55);
    }
    const hp = p.hp;
    play(s, 0.64);
    if (move === 'none') assert.ok(p.hp < hp, 'standing in the blast still burns');
  }
  const b = { attack: { x: 1, y: 0, z: 1, angle: 0, r: 4 } };
  for (const id of [0, 1, 2]) assert.equal(marks({ ...b, id }).length, [1, 5, 3][id]);
});

test('Damage and frag grenades open only temporary caches and expose their reserved loot', () => {
  const s = duel(),
    p = s.players[0];
  const box = s.field.crates[0];
  const item = s.loot[s.cacheStart + box.index];
  assert.ok(item.gone);
  hitCover(s, box, 42);
  assert.equal(box.hp, 22);
  hitCover(s, box, 32);
  assert.equal(item.gone, false);
  assert.equal(item.k, 11);
  Object.assign(p, { x: box.x, y: box.y, z: box.z });
  command(s, p, 'get');
  assert.ok(item.gone && p.bonds);
  const next = s.field.crates[1];
  s.grenades.push({ x: next.x, y: next.y + 0.45, z: next.z, u: 0, v: 0, w: 0, by: 0, fuse: 0.01 });
  tick(s, step);
  assert.equal(next.hp, 0);
  assert.equal(s.loot[s.cacheStart + 1].gone, false);
  assert.equal(s.rewards, 0);
});

test('An Arena relic opens archived powers, the shield shatters, then recharge permits a new ride', () => {
  const s = duel({ ...empty(), bonds: 7 }),
    [p, q] = s.players;
  assert.equal(p.bonds, 0);
  earn(s, p, 1);
  assert.equal(p.bonds, 7);
  command(s, p, 'cycle');
  assert.equal(p.element, 2);
  command(s, p, 'ride');
  assert.equal(p.mount, 2);
  play(s, 0.7);
  assert.ok(p.y > 6);
  p.control.jump = true;
  tick(s, step);
  assert.ok(p.dash > 0);
  const count = s.grenades.length;
  command(s, p, 'frag');
  assert.equal(s.grenades.length, count);
  command(s, p, 'cycle');
  assert.equal(p.element, 2);
  hurt(s, q, p, wingHealth - 1, 0);
  assert.equal(p.wingHP, 1);
  hurt(s, q, p, 1, 0);
  assert.ok(!mounted(p) && p.rest > 0 && p.glide);
  assert.equal(p.hp, 100);
  command(s, p, 'ride');
  assert.equal(mounted(p), false);
  play(s, 17.1);
  command(s, p, 'ride');
  assert.equal(p.mount, 2);
  play(s, 14.05);
  assert.equal(mounted(p), false);
  assert.ok(p.rest > 16 && p.glide);
});

test('Flame splashes, frost slows and lightning chains across foes but respects teammates', () => {
  for (const id of [0, 1, 2]) {
    const s = makeMatch(65, ['a', 'b', 'c', 'd'], true, false, 1, ARENA);
    const [p, ally, q, r] = s.players;
    for (const [j, h] of s.players.entries())
      Object.assign(h, {
        x: [-2, -2.62, -2, -0.25][j],
        y: 8,
        z: [19, 6, 6, 6][j],
        chute: false,
        yaw: 0,
        pitch: 0,
      });
    earn(s, p, id);
    command(s, p, 'ride');
    p.control.aim = true;
    // The target may be seen from an offset mounted camera.
    const cam = cameraPose(p, 0, 0, 1, s.field);
    const yaw = Math.atan2(q.x - cam.x, cam.z - q.z);
    const pitch = Math.atan2(q.y + 0.9 - cam.y, cam.z - q.z);
    dragonFire(s, p, { yaw, pitch, aim: true });
    assert.ok(q.hp < 100, 'primary target ' + id);
    assert.equal(ally.hp, 100);
    if (id === 0) assert.ok(r.hp < 100);
    if (id === 1) assert.ok(q.chill > 1);
    if (id === 2) assert.ok(s.events.some((e) => e[1] === 'chain'));
    assert.equal(p.bag[p.slot].ammo, gunOf(p).mag);
  }
});

function finishHunt(level, evade) {
  const s = hunt(level),
    p = s.players[0];
  play(s, 110, ({ boss }, n) => {
    const i = p.control;
    if (boss?.hp && s.cleared && !mounted(p) && !p.rest) command(s, p, 'ride');
    if (n % 4 === 0) followBoss(s, p, i, 0.1);
    i.x = evade && danger(s, p) ? (s.cleared % 2 ? -1 : 1) : 0;
    i.fire = !!boss?.hp;
  });
  return s;
}
test('Real controls can win all three hunts, a stationary shooter can lose, and timeout is final', () => {
  for (const level of [0, 1, 2]) {
    const win = finishHunt(level, true);
    assert.equal(win.winner, 0, 'difficulty ' + level);
    assert.equal(win.rewards, 7);
    assert.equal(win.cleared, 3);
    assert.equal(win.players[0].bonds, 7);
    assert.ok(win.time < 90);
    assert.ok(win.players[0].damage > 1000);
  }
  assert.equal(finishHunt(1, false).winner, -1);
  const s = hunt();
  s.time = 239.99;
  tick(s, step);
  assert.equal(s.winner, -1);
  const time = s.time;
  tick(s, step);
  assert.equal(s.time, time);
});

test('Hunt checkpoint revives connected allies only. A late arrival joins the same battle', () => {
  const s = hunt(1, ['a', 'b', 'c']);
  assert.ok(!s.duos && !s.bots && s.players.every((p) => p.team === 0));
  const [p, q, r] = s.players;
  defeat(s, q, null, -4);
  joinSeats(s, { players: ['a', 'b'], seats: ['a', 'b'] });
  assert.equal(r.id, '');
  hurt(s, p, s.boss, s.boss.hp, 0);
  assert.equal(s.rewards, 1);
  assert.equal(q.hp, 63); // Revive plus the team heal.
  assert.ok(!q.rank && q.bonds === 1);
  assert.equal(r.hp, 0);
  joinSeats(s, { players: ['a', 'b', 'd'], seats: ['a', 'b', 'd'] });
  assert.equal(s.players[2].id, 'd');
  assert.equal(s.players[2].bonds, 1);
  assert.equal(alive(s).length, 3);
  play(s, 5);
  assert.equal(s.boss.id, 1);
});

test('The packed room update carries a full battle, recent hits, hazards and loot under the sync limit', () => {
  const seats = Array.from('abcdefgh');
  const s = makeMatch(9999999, seats, false, true, 2, ARENA);
  s.time = 26.4;
  tick(s, step);
  for (const [j, p] of s.players.entries()) {
    p.lastImpact = { x: 78.54, y: 121.92, z: -32.13 };
    p.damage = 3456;
    p.attack = 0;
    p.shots = 302;
    p.chute = false;
    p.cause = -6;
    p.bonds = 7;
    p.element = 2;
    p.mount = 2;
    p.flight = 14;
    p.wingHP = 95;
    p.vx = 7.21;
    p.vy = -4.15;
    p.vz = -1.24;
    s.markers[j] = { x: -22.11, z: 12.45, end: 39 };
    s.loot.push({ x: -2, y: 3, z: -2, k: 6, gone: false });
  }
  for (let i = 0; i < 14; i++) s.field.walls.push(wall(i - 4, -2, i, i % 12, 9.21, 122));
  for (let j = 0; j < 8; j++) {
    s.field.blooms.push({ x: j, y: 4, z: 3, owner: j, born: 10 });
    s.grenades.push({ x: j, y: 4, z: 8, by: j, fuse: 1 });
  }
  s.field.crates[7].hp = 11;
  s.loot[4].gone = true;
  const attack = { x: -19, y: 3, z: 17, angle: -0.755, r: 4.5, at: 28.33, fury: true, hit: false };
  s.boss.attack = attack;
  s.events = Array.from({ length: 7 }, (_, i) => [i + 1, 'hit', i, 12, 123, 1]);
  const packet = encode(s, seats);
  assert.ok(Buffer.byteLength(JSON.stringify(packet)) <= 2048);
  const a = decode(null, JSON.parse(JSON.stringify(packet)), seats);
  assert.ok(a);
  assert.equal(a.mode, ARENA);
  assert.equal(a.players.length, 12);
  assert.equal(a.field.crates[7].hp, 11);
  assert.equal(a.field.walls[13].axis, 13);
  assert.equal(a.field.blooms.length, 8);
  assert.equal(a.grenades.length, 8);
  assert.equal(a.markers[11].x, -22.11);
  assert.equal(a.boss.hp, s.boss.hp);
  assert.ok(a.boss.attack.fury);
  assert.equal(a.boss.attack.x, attack.x);
  assert.equal(a.loot.length, s.loot.length);
  assert.ok(a.loot[4].gone);
  assert.equal(a.players[1].vx, 7.21);
  assert.equal(a.players[1].vy, -4.15);
  assert.equal(a.players[1].damage, 3456);
  assert.equal(a.players[1].cause, -6);
  assert.equal(a.players[1].shots, 302);
  assert.equal(a.players[5].lastImpact.z, -32.13);
  assert.equal(a.players[7].mount, 2);
  assert.deepEqual(a.events, s.events);
  const bad = [...packet];
  bad[4] -= 50;
  assert.equal(decode(a, bad, seats), null);
  for (const payload of [
    null,
    NaN,
    '',
    '!',
    'a'.repeat(2048),
    packet.at(-1).slice(0, -12),
    packet.at(-1) + 'AA',
  ]) {
    assert.equal(decode(a, [...packet.slice(0, 7), payload], seats), null);
  }
  assert.equal(a.players[1].hp, 100);
});

test('Guest commands remain host-authoritative, idempotent and tied to the correct match', () => {
  const s = duel(),
    p = s.players[1];
  const msg = [
    s.seed,
    0,
    0,
    Math.PI,
    0,
    128,
    0,
    [
      [1, 9, 0, 0],
      [2, 6, 9, 8],
    ],
  ];
  accept(s, 'a-stranger', msg);
  accept(s, 'b', [s.seed + 1, ...msg.slice(1)]);
  accept(s, 'b', [s.seed, 1.1, ...msg.slice(2)]);
  assert.equal(p.energy, 100);
  accept(s, 'b', msg);
  assert.equal(p.energy, 65);
  assert.equal(s.markers[p.team].z, 8);
  assert.equal(p.control.lift, true);
  play(s, 0.7);
  const energy = p.energy;
  accept(s, 'b', msg);
  assert.equal(p.energy, energy);
  assert.equal(s.field.walls.length, 1);
  assert.equal(p.hp, 100);
  const corrupt = [s.seed, NaN, 0, 0, 0, 16, 1, [[3, 11, 0, 0]]];
  accept(s, 'b', corrupt);
  assert.equal(p.control.fire, false);
  assert.equal(p.mount, -1);
});

test('Co-op host saves each new bond exactly once and friends receive a self-contained snapshot', () => {
  const seats = ['a', 'b'];
  const snapshot = {
    session: 'room',
    host: 'a',
    players: seats,
    seats,
    connected: true,
    online: true,
    data: empty(),
  };
  const rewards = [];
  let packet;
  const host = session(
    {
      snapshot: { ...snapshot, self: 'a' },
      sync(key, data) {
        if (key === 'br.state') packet = data;
      },
    },
    () => {},
    (value) => rewards.push(value),
  );
  const guest = session(
    { snapshot: { ...snapshot, self: 'b' }, sync() {} },
    () => {},
    () => assert.fail('guest saved'),
  );
  host.settings.mode = HUNT;
  host.launch();
  const s = host.state,
    p = host.local();
  for (let i = 0; i < 3; i++) {
    if (i > 0) play(s, 4.7);
    hurt(s, p, s.boss, s.boss.maxHP, 0);
    for (let n = 0; n < 6; n++) host.update(0.025, 100 * i + n, {});
    guest.sync('stranger', 'br.state', packet);
    assert.equal(guest.state?.cleared ?? 0, i);
    guest.sync('a', 'br.state', packet);
    assert.equal(guest.screen, 'play');
    assert.equal(guest.state.cleared, i + 1);
    assert.equal(guest.local().id, 'b');
    assert.equal(guest.local().bonds, (1 << (i + 1)) - 1);
  }
  assert.deepEqual(rewards, [1, 3, 7]);
  host.show('island');
  guest.sync('a', 'br.mode', ['island', 0, 0, 1, HUNT]);
  assert.equal(guest.state, null);
});

test('Flight, release and sprint never let a remote player exit the combat island', () => {
  const s = duel(),
    p = s.players[0];
  earn(s, p, 0);
  command(s, p, 'ride');
  const c = { ...p.control, z: -1, fast: true, lift: true };
  for (let j = 0; j < 1200; j++) {
    c.jump = j % 114 === 0;
    motion(p, c, step, s);
    assert.ok(s.field.insideMap(p.x, p.z));
    assert.ok(Number.isFinite(p.y) && p.y >= -0.56);
  }
  assert.equal(p.grounded, true);
  c.z = 1;
  for (let j = 0; j < 16; j++) motion(p, c, step, s);
  assert.ok(p.vz < 0);
});

test('The boss has a head weak spot and gun hits never register through a wall or an ally', () => {
  const s = hunt(),
    p = s.players[0];
  const origin = { x: p.x, y: p.y + eye(p), z: p.z };
  const b = s.boss;
  const x = b.x - origin.x,
    y = b.y + 1.43 * b.scale - origin.y,
    z = b.z + 3.43 * b.scale - origin.z,
    d = Math.hypot(x, y, z);
  const direction = { x: x / d, y: y / d, z: z / d };
  const hit = trace(s.players, p, origin, direction, 50, s);
  assert.equal(hit.target, b);
  assert.equal(hit.head, true);
  b.hp = 0;
  assert.equal(trace(s.players, p, origin, direction, 50, s).target, null);
  const r = duel();
  r.players[1].team = r.players[0].team;
  assert.equal(ballistics(r, r.players[0], 0, 0, true)[0].target, null);
});

test('A complete seeded Arena round narrows to a result, stays finite, and syncs for late arrivals', () => {
  for (const seed of [27, 162]) {
    const s = makeMatch(seed, ['host', 'mate'], seed % 2 === 0, true, 1, ARENA);
    const seats = ['host', 'mate'];
    let guest,
      rad = s.field.radius;
    play(s, 245, (_, n) => {
      if (n % 31) return;
      const ring = zone(s);
      assert.ok(ring.r <= rad);
      rad = ring.r;
      const message = encode(s, seats);
      assert.ok(Buffer.byteLength(JSON.stringify(message)) < 2048);
      guest = decode(n % 93 ? guest : null, message, seats);
      assert.ok(guest, 'late join at ' + s.time);
      for (const p of s.players) {
        assert.ok(Number.isFinite(p.x + p.y + p.z + p.vx + p.vy + p.vz + p.yaw));
        assert.ok(p.hp >= 0 && p.hp <= 100);
        assert.ok(s.field.insideMap(p.x, p.z));
      }
    });
    assert.notEqual(s.winner, null);
    assert.ok(alive(s).every((p) => p.team === s.winner));
  }
});

test('Replicated cover stops the guest, blocks both sight lines and clears immediately when destroyed', () => {
  const s = duel(),
    seats = ['a', 'b'];
  let guest = decode(null, encode(s, seats), seats);
  const old = guest.field.walls;
  command(s, s.players[0], 'wall');
  play(s, 0.1);
  guest = decode(guest, encode(s, seats), seats);
  assert.equal(guest.field.walls, old);
  const cover = guest.field.walls[0];
  assert.ok(cover);
  for (const state of [s, guest]) {
    const [p, q] = state.players;
    assert.equal(state.field.fits(cover.x, cover.z, cover.y), false);
    assert.equal(state.field.visible(p, q), false);
    for (const shooter of state.players) {
      const impact = ballistics(state, shooter, shooter.yaw, 0, true)[0];
      assert.equal(impact.cover, state.field.walls[0]);
      assert.equal(impact.target, null);
    }
  }
  hitCover(s, s.field.walls[0], 176);
  play(s, 0.1);
  guest = decode(guest, encode(s, seats), seats);
  assert.equal(guest.field.walls.length, 0);
  assert.equal(guest.field.fits(cover.x, cover.z, cover.y), true);
  assert.ok(guest.field.visible(...guest.players));
});

test('Local rewards follow victories even when the host already owns the dragon', () => {
  const seats = ['a', 'b'];
  const snapshot = {
    session: 'room',
    host: 'a',
    players: seats,
    seats,
    connected: true,
    online: true,
    data: { ...empty(), bonds: 7 },
  };
  const home = [[], []];
  let packet;
  const [host, guest] = seats.map((self, k) =>
    session(
      {
        snapshot: { ...snapshot, self },
        earnBonds: (n) => home[k].push(n),
        sync(key, data) {
          if (key === 'br.state') packet = data;
        },
      },
      () => {},
    ),
  );
  host.settings.mode = HUNT;
  host.launch();
  const s = host.state,
    p = host.local();
  for (let i = 0; i < 3; i++) {
    if (i > 0) play(s, 4.7);
    hurt(s, p, s.boss, s.boss.maxHP, 0);
    for (let n = 0; n < 6; n++) host.update(0.025, 100 * i + n, {});
    guest.sync('a', 'br.state', packet);
    guest.sync('a', 'br.state', packet);
  }
  assert.deepEqual(home, [
    [1, 3, 7],
    [1, 3, 7],
  ]);
  const round = duel();
  play(round, 11);
  hurt(round, round.players[1], round.boss, round.boss.hp, 0);
  assert.equal(round.players[0].earned || 0, 0);
  assert.ok(round.players[1].earned);
});

test('Guest prediction timers and large rotations survive repeated room updates', () => {
  const s = duel(),
    seats = ['a', 'b'],
    p = s.players[0];
  play(s, 11);
  Object.assign(p, { slideWait: 0.95, springWait: 1.62, heldCrouch: true, yaw: -Math.PI * 24 - 0.18 });
  s.boss.yaw = Math.PI * 16 + 0.74;
  const a = decode(null, encode(s, seats), seats);
  assert.ok(a);
  close(a.players[0].goal.yaw, -0.18, 0.001);
  close(a.boss.yaw, 0.74, 0.001);
  assert.equal(a.players[0].heldCrouch, true);
  close(a.players[0].slideWait, 0.95);
  close(a.players[0].springWait, 1.62);
  const old = a.players[0].hp;
  for (const event of [
    [1, 'slain', 0, 87, 1],
    [1, 'impact', 9, 0, 0, 0],
    [1, 'get', 0, -2],
    [1, 'out', 0, 1, -7],
    [1, 'out', 0, 1, 0, 16],
    [1, 'bond', 0, 99],
  ]) {
    s.events = [event];
    assert.equal(decode(a, encode(s, seats), seats), null);
    assert.equal(a.players[0].hp, old);
  }
  s.events = [];
  s.players[1].cause = -9;
  assert.equal(decode(a, encode(s, seats), seats), null);
});

test('Doing a quarter of the damage earns a bond when a bot gets the kill, without giving two teams health', () => {
  for (const share of [0.24, 0.25, 0.5]) {
    const s = duel();
    play(s, 11);
    const [p, bot] = s.players;
    bot.id = '';
    bot.bot = true;
    const b = s.boss;
    const mask = 1 << b.id;
    p.hp = bot.hp = 40;
    p.armor = bot.armor = 20;
    hurt(s, p, b, Math.ceil(b.maxHP * share), 0);
    hurt(s, bot, b, b.hp, 2);
    assert.equal(b.hp, 0);
    const earned = share >= 0.25 ? mask : 0;
    assert.equal(s.rewards, earned);
    assert.equal(p.earned || 0, earned);
    assert.equal(p.hp, 40);
    assert.equal(p.armor, 20);
    assert.equal(p.bonds, 0);
    assert.equal(bot.hp, 65);
    assert.equal(bot.bonds, mask);
    assert.equal(decode(null, encode(s, ['a']), ['a']).players[0].earned, earned);
  }
});

test('The last second of a Hunt counts. Watching the final dragon land cannot turn a win into a timeout', () => {
  const s = hunt(),
    p = s.players[0];
  for (let n = 0; n < 3; n++) {
    if (n === 2) s.time = 239.35;
    hurt(s, p, s.boss, s.boss.hp, 0);
    play(s, n === 2 ? 2 : 4.7);
  }
  assert.equal(s.cleared, 3);
  assert.equal(s.winner, 0);
  assert.equal(s.rewards, 7);
  const room = decode(null, encode(s, ['a']), ['a']);
  assert.equal(room.winner, 0);
  const lost = hunt();
  lost.time = 239.99;
  tick(lost, step);
  assert.equal(lost.winner, -1);
});

test('A bot partner can finish the wild dragon for the duo. Enemy bots cannot grant a free bond', () => {
  for (const seat of [1, 2]) {
    const s = makeMatch(41, ['me'], true, true, 1, ARENA);
    const [me, partner, foe] = s.players;
    assert.ok(partner.bot && foe.bot && me.team === partner.team && me.team !== foe.team);
    // Keep fighters in their starting lanes until the dragon has arrived.
    for (const a of s.players) a.bot = false;
    play(s, 26.5);
    for (const a of s.players.slice(1)) a.bot = true;
    const mask = 1 << s.boss.id;
    hurt(s, s.players[seat], s.boss, s.boss.hp, 0);
    const credit = seat === 1 ? mask : 0;
    assert.equal(s.rewards, credit);
    assert.equal(me.earned || 0, credit);
    assert.equal(me.bonds, credit);
    assert.equal(decode(null, encode(s, ['me']), ['me']).players[0].earned, credit);
  }
});

test('Elimination feedback reports actual armor gained and prioritizes a new combat dragon', () => {
  for (const armor of [0, 70, 75]) {
    const s = duel();
    const [p, q] = s.players;
    p.armor = armor;
    p.kills = 1;
    defeat(s, q, p, 0);
    assert.equal(p.armor, Math.min(75, armor + 15));
    const guest = decode(null, encode(s, ['a', 'b']), ['a', 'b']);
    const [out, bond] = guest.events.slice(-2);
    assert.deepEqual(out.slice(1), ['out', 1, 0, 0, p.armor - armor]);
    assert.deepEqual(bond.slice(1), ['bond', 0, p.element]);
    assert.equal(guest.players[0].bonds, 1 << p.element);
  }
});
