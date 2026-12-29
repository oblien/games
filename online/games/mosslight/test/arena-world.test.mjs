import test from 'node:test';
import assert from 'node:assert/strict';
import { terrain } from '../mosslight/island.js';
import { cameraPose } from '../mosslight/royale/combat.js';
import {
  dropHeight,
  dropTime,
  distribute,
  islandCircles,
  nearestSite,
  lift,
} from '../mosslight/royale/deployment.js';
import { ARENA, HUNT, CLASSIC, islandField, wall } from '../mosslight/royale/island-field.js';
import { distance } from '../mosslight/royale/map.js';
import { command, makeMatch, tick, zone } from '../mosslight/royale/match.js';
import { nav } from '../mosslight/royale/navigation.js';
import { accept, encode, decode } from '../mosslight/royale/room.js';

const seats = ['one', 'two'];
const duel = (seed) => makeMatch(seed, seats, false, false, 1, ARENA);
const dt = 1 / 40;
const step = (s, n) => {
  for (let i = 0; i < n; i++) tick(s, dt);
};
const field = islandField();
const near = (x, y) => assert.ok(Math.abs(x - y) < 0.011, x + ' / ' + y);

test('All shorelines, both roads and the Dragon Lands begin inside one playable circle', () => {
  const s = duel(6),
    ring = zone(s);
  assert.equal(ring.r, 296);
  assert.equal(ring.z, -82);
  for (let z = -386; z <= 220; z += 2)
    for (let x = -214; x <= 214; x += 2) {
      if (terrain(x, z) > 0) assert.ok(field.insideMap(x, z), 'lost terrain at ' + [x, z]);
      if (field.insideMap(x, z)) assert.ok(distance({ x, z }, ring) <= ring.r);
    }
  for (const [x, z] of [
    [0, -332],
    [0, 166],
    [-160, 0],
    [160, 0],
    [0, -202],
    [0, -61],
  ])
    assert.ok(field.insideMap(x, z));
  assert.equal(field.insideMap(0, -400), false);
  assert.equal(field.insideMap(215, 0), false);
  s.time = 55.99;
  assert.deepEqual([zone(s).x, zone(s).z, zone(s).r], [0, -82, 296]);
  for (const [mode, r] of [
    [HUNT, 58],
    [CLASSIC, 118],
  ]) {
    const game = makeMatch(6, seats, false, false, 1, mode);
    assert.equal(zone(game).r, r);
    assert.ok(!game.field.wide);
  }
});

test('All eighteen districts support open, dry landings and nearby supplies', () => {
  assert.equal(field.sites.length, 18);
  assert.equal(field.lootSpots.length, 144);
  assert.equal(field.crates.length, 16);
  for (const a of field.sites) {
    assert.ok(distance(a, a.mate) >= 5 && distance(a, a.mate) <= 11);
    for (const p of [a, a.mate]) {
      const y = field.ground(p.x, p.z);
      assert.ok(y > 0.2 && field.fits(p.x, p.z, y, 0.55, dropHeight), a.name);
    }
    assert.ok(field.lootSpots.filter(([x, z]) => distance(a, { x, z }) < 40).length >= 6, a.name);
  }
  for (const c of field.crates) {
    let approaches = 0;
    for (let j = 0; j < 8; j++) {
      const x = c.x + Math.sin((j * Math.PI) / 4) * 1.94,
        z = c.z + Math.cos((j * Math.PI) / 4) * 1.94;
      const y = field.ground(x, z);
      if (Math.abs(y - c.y) < 0.44 && field.fits(x, z, y)) approaches++;
    }
    assert.ok(approaches >= 3, 'inaccessible cache ' + c.index);
  }
});

test('Across 1,024 seeded draws duels start hundreds of metres apart, every rival has a separate district', () => {
  const opened = new Set();
  for (let seed = 1; seed <= 1024; seed++) {
    const sites = distribute(field, 12, seed);
    opened.add(sites[0]);
    assert.equal(new Set(sites).size, 12);
    assert.deepEqual(distribute(field, 2, seed), sites.slice(0, 2));
    assert.ok(distance(...sites.slice(0, 2)) >= 230);
    for (let i = 1; i < 12; i++) for (let j = 0; j < i; j++) assert.ok(distance(sites[i], sites[j]) >= 80);
  }
  assert.equal(opened.size, 18);
  for (const seed of [1, 51, 149, 803]) {
    const s = duel(seed);
    step(s, 640);
    assert.ok(distance(...s.players) >= 230);
    assert.ok(s.players.every((p) => p.grounded && !p.chute && !p.bot && p.hp === 100 && !p.shots));
  }
});

test('A live reservation moves the pair, can swap with bots and cannot move another human squad', () => {
  const ids = ['oak', 'sprout', 'seed'],
    s = makeMatch(122, ids, true, true, 1, ARENA),
    [p, q, v, , bot] = s.players;
  const index = (a) => s.field.sites.indexOf(nearestSite(s.field, a));
  const old = index(p),
    other = index(v),
    free = index(bot);
  const input = (i) => [s.seed, 0, 0, 0, 0, 0, 0, [[1, 14, i, 0]]];
  accept(s, 'sprout', input(free));
  assert.equal(index(q), free);
  assert.equal(index(p), free);
  assert.equal(index(bot), old);
  assert.ok(distance(p, q) < 11);
  accept(s, 'sprout', input(old));
  assert.equal(index(q), free);
  for (const i of [other, -1, 18, 1.3, NaN, Infinity]) {
    command(s, p, 'site', i);
    assert.equal(index(p), free);
    assert.equal(index(v), other);
  }
  const guest = decode(null, encode(s, ids), ids);
  for (let i = 0; i < s.players.length; i++) assert.ok(distance(guest.players[i], s.players[i]) < 0.01);
  step(s, dropTime * 40 + 1);
  command(s, p, 'site', old);
  assert.equal(index(p), free);
  step(s, 320);
  assert.ok(s.players.every((a) => a.grounded && !a.chute && a.hp === 100));
});

test('Automatic and fast descents ease continuously to the shoulder camera in every district', () => {
  for (const fast of [false, true])
    for (const i of field.sites.keys()) {
      const s = makeMatch(i + 1, ['me'], false, true, 0, ARENA);
      const a = s.field.sites[i],
        p = s.players[0];
      command(s, p, 'site', i);
      s.time = dropTime - 0.05;
      p.control.fast = fast;
      const h = p.y;
      tick(s, dt);
      assert.equal(p.y, h);
      let pose,
        last = 1;
      for (let n = 0; n < 360 && p.chute; n++) {
        tick(s, dt);
        const v = lift(p, s.field);
        const cam = cameraPose(p, p.yaw, -0.085 - 0.69 * v, 0, s.field);
        assert.ok(v <= last + 0.00001 && last - v < 0.02, a.name);
        if (pose)
          assert.ok(
            Math.hypot(cam.x - pose.x, cam.y - pose.y, cam.z - pose.z) < 1.02,
            'camera step ' + a.name,
          );
        pose = cam;
        last = v;
      }
      assert.equal(last, 0);
      assert.ok(!p.chute && p.grounded && distance(a, p) < 0.01, a.name);
      near(p.y, s.field.ground(a.x, a.z));
      const duration = s.time - dropTime;
      assert.ok(fast ? duration > 3 && duration < 5 : duration > 6 && duration < 9);
    }
});

test('Storm phases are nested, ease in and out and finish on unobstructed ground', () => {
  const s = duel(1);
  for (let seed = 1; seed <= 2048; seed++) {
    s.plan = islandCircles(seed, field);
    for (let j = 1; j < s.plan.length; j++) {
      const prev = s.plan[j - 1],
        now = s.plan[j];
      assert.ok(distance(prev, now) + now.r <= prev.r + 0.001);
      if (now.r <= 33) {
        const y = field.ground(now.x, now.z);
        assert.ok(y > 0.2 && field.fits(now.x, now.z, y));
      }
      for (const [t, expected] of [
        [now.wait + 0.01, prev],
        [now.end - 0.01, now],
      ]) {
        s.time = t;
        const r = zone(s);
        assert.ok(distance(r, expected) < 0.001 && Math.abs(r.r - expected.r) < 0.001);
      }
    }
  }
});

test('A northern snapshot retains high ground, hit marks, grenades, loot, temporary cover and boss positions', () => {
  const s = duel(18),
    p = s.players[0];
  s.time = 26.5;
  tick(s, dt);
  Object.assign(p, { x: 0, z: -332, y: 91.75, altitude: 47.25, lastImpact: { x: 1, y: 5, z: -350.12 } });
  s.loot.push({ x: 1, z: -351.5, y: 2, k: 6, gone: false });
  s.markers[0] = { x: -1, z: -341.75, end: 61 };
  s.grenades.push({ x: 1, y: 21.12, z: -334.21, fuse: 0.75, by: 1 });
  s.field.blooms.push({ x: 1, y: 11, z: -350.03, owner: 0, born: 26 });
  s.field.walls.push(wall(2, -339.12, 3, 0, 26));
  Object.assign(s.boss, {
    x: 1,
    z: -353.88,
    attack: { x: 1, y: 24, z: -342.12, angle: 0, r: 4.5, at: 28, fury: false, hit: false },
  });
  const packet = encode(s, seats);
  assert.ok(Buffer.byteLength(JSON.stringify(packet)) <= 2048);
  const g = decode(null, packet, seats);
  assert.ok(g);
  for (const [a, b] of [
    [p, g.players[0]],
    [p.lastImpact, g.players[0].lastImpact],
    [s.loot.at(-1), g.loot.at(-1)],
    [s.boss, g.boss],
    [s.boss.attack, g.boss.attack],
    [s.markers[0], g.markers[0]],
    [s.grenades[0], g.grenades[0]],
    [s.field.blooms[0], g.field.blooms[0]],
    [s.field.walls[0], g.field.walls[0]],
  ])
    near(a.z, b.z);
  near(g.players[0].y, p.y);
  near(g.players[0].altitude, p.altitude);
});

test('Bot routes use the full northern and coastal coordinates', () => {
  const chart = nav(field);
  for (const [i, j] of [
    [0, 1],
    [1, 0],
    [7, 6],
    [9, 10],
    [4, 12],
    [13, 3],
  ]) {
    const start = field.sites[i],
      goal = field.sites[j];
    const route = chart.find(start, goal);
    assert.ok(route.length);
    assert.ok(distance(route[0], goal) < 4, start.name + ' to ' + goal.name);
    for (const a of route) assert.ok(field.fits(a.x, a.z, field.ground(a.x, a.z), 0.52));
  }
});
