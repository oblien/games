// All sixteen hero abilities: does it do what the card says, are mates safe, do the hats still add up. At the end the three that move other people, in a real room at 160 ms.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT, CFG } from '../src/config.js';
import { SPECIAL, ULTIMATE } from '../src/data/heroes.js';
import { getMap } from '../src/data/maps.js';
import { hatError, makeHat } from '../src/sim/hats.js';
import { addZone } from '../src/sim/abilities.js';
import { pushOut } from '../src/sim/collide.js';
import { drive, spawn } from '../src/sim/world.js';
import { field, openRoom, run, shot, still as calm } from './helpers.mjs';

const still = { mx: 0, mz: 0, yaw: 0, pitch: 0 };
const dress = (w, a, n) => {
  while (a.hats.length < n) a.hats.push(makeHat(w, a.hats.length, a.slot));
};
const names = (w, name) => w.events.filter((e) => e[0] === name).map((e) => e[1]);
const stuck = (w, a) => {
  const p = { x: a.x, y: a.y, z: a.z };
  pushOut(w.map, w.cut, p);
  return Math.hypot(p.x - a.x, p.z - a.z) > 0.01; // touching a wall is fine
};
/** Run and check the bookkeeping after every single step. */
const go = (w, seconds, think = () => still, each = null) =>
  run(w, seconds, think, (x) => {
    assert.equal(hatError(x), 0, 'hats add up');
    for (const a of x.archers) assert.ok(Number.isFinite(a.x + a.y + a.z + a.hp), 'numbers');
    each?.(x);
  });

test('gust blows rivals away, not mates, and draws loose hats closer', () => {
  const w = field([['fox', 0, 12, 16.5], ['fox', 1, 26, 16.5], ['fox', 0, 27, 17.5]]), [a, b, mate] = w.archers;
  go(w, 0.5);
  w.loose.push({ ...makeHat(w, 1), x: 24, y: 0, z: 16.5, from: 15, land: 0, until: 1e9, wait: 0 });
  shot(w, a, b, 1, 400, { k: 'special' });
  go(w, 0.8);
  assert.ok(b.x > 27.5, 'pushed to ' + b.x);
  assert.equal(b.hp, 100 - SPECIAL.gust.damage * 2, 'arrow and wind');
  assert.equal(mate.hp, 100);
  assert.ok(Math.abs(mate.x - 27) < 0.01);
  assert.ok(w.loose[0].x < 21, 'hat at ' + w.loose[0].x);
});
test('boom hurts by distance, lifts, and carries the shooter himself', () => {
  const w = field([['rook', 0, 12, 16.5], ['fox', 1, 24, 16.5], ['fox', 1, 25.4, 16.5], ['fox', 0, 24, 18]]), [a, b, far, mate] = w.archers;
  go(w, 0.5);
  shot(w, a, b, 1.1, 800, { k: 'special' });
  let top = 0;
  go(w, 1.2, () => still, () => (top = Math.max(top, b.y)));
  assert.ok(b.hp <= 65 && b.hp >= 50, 'centre ' + b.hp);
  assert.ok(far.hp > b.hp && far.hp < 100, 'edge ' + far.hp);
  assert.equal(mate.hp, 100);
  assert.ok(top > 0.4, 'lifted ' + top);
  go(w, 0.5);
  const from = { x: a.x, z: a.z };
  shot(w, a, { x: a.x + 1.2, y: 0, z: a.z }, 0, 800, { k: 'special' });
  go(w, 0.6);
  assert.equal(a.hp, 100 - SPECIAL.boom.self);
  assert.ok(Math.hypot(a.x - from.x, a.z - from.z) > 1.5, 'bomb jump');
});
test('bramble roots the one it hits and scratches rivals inside', () => {
  const w = field([['moss', 0, 12, 16.5], ['fox', 1, 24, 16.5], ['fox', 0, 24.5, 17.5]]), [a, b, mate] = w.archers;
  go(w, 0.5);
  shot(w, a, b, 1, 450, { k: 'special' });
  go(w, 0.3);
  const x = b.x;
  go(w, 0.6, (_, p) => (p === b ? { ...still, mx: 1 } : still));
  assert.ok(b.x - x < 0.1, 'rooted');
  go(w, 3);
  assert.ok(b.hp < 100 - SPECIAL.bramble.damage - 8, 'thorns ' + b.hp);
  assert.equal(mate.hp, 100);
});
test('ice slides everybody and pushes the one it hits', () => {
  const w = field([['snowdrop', 0, 12, 16.5], ['fox', 1, 24, 16.5]]), [a, b] = w.archers;
  go(w, 0.7);
  shot(w, a, b, 1, 650, { k: 'special' });
  go(w, 1);
  assert.equal(b.hp, 100 - SPECIAL.ice.damage);
  assert.ok(b.x > 26, 'slid to ' + b.x);
  assert.equal(w.zones[0].k, 'ice');
});
test('flare reveals rivals near it', () => {
  const w = field([['wren', 0, 12, 16.5], ['fox', 1, 24, 16.5], ['fox', 0, 24, 18]]), [a, b, mate] = w.archers;
  go(w, 0.7);
  shot(w, a, { x: 28, y: 0, z: 16.5 }, 0, 650, { k: 'special' });
  go(w, 0.5);
  assert.ok(b.st.revealed > w.time);
  assert.ok(!(mate.st.revealed > w.time));
  go(w, SPECIAL.flare.time);
  assert.ok(!(b.st.revealed > w.time));
});

test('swap trades places with rivals and mates, never into a wall, and a fall afterwards counts for Hawk', () => {
  const w = field([['hawk', 0, 12, 16.5], ['fox', 1, 30, 16.5], ['fox', 0, 12, 24]]), [a, b, mate] = w.archers;
  go(w, 0.5);
  dress(w, b, 4);
  shot(w, a, b, 1, 300, { k: 'special' });
  go(w, 0.6);
  assert.ok(Math.abs(a.x - 30) < 0.1 && Math.abs(b.x - 12) < 0.1, a.x + ' ' + b.x);
  assert.equal(b.hp, 100 - SPECIAL.swap.damage);
  assert.equal(b.hats.length, 4, 'swapping takes no hats');
  assert.equal(b.lastBy.slot, a.slot);
  assert.deepEqual(names(w, 'warp').map((e) => e.why), ['swap', 'swap']);
  // A mate
  spawn(w, a, { x: 12, z: 16.5 }, { safe: 0 });
  spawn(w, b, { x: 30, z: 16.5 }, { safe: 0 });
  go(w, 0.5);
  const before = a.c.hits;
  shot(w, a, mate, 1, 300, { k: 'special' });
  go(w, 0.5);
  assert.ok(Math.abs(a.z - 24) < 0.1 && Math.abs(mate.z - 16.5) < 0.1);
  assert.equal(mate.hp, 100);
  assert.equal(a.c.hits, before, 'a mate is no hit');
  // Walls everywhere on every map: he always stands free
  for (const id of ['sunCourt', 'galleryKeep', 'aqueduct']) {
    const v = field([['hawk', 0, 0, 0]], { map: id }), h = v.archers[0];
    for (const s of getMap(id).spawns[0])
      for (let k = 0; k < 16; k++) {
        spawn(v, h, s, { safe: 0 });
        go(v, 0.1);
        shot(v, h, { x: s.x + Math.cos(k * 0.393) * 9, y: 0, z: s.z + Math.sin(k * 0.393) * 9 }, k % 3, 300, { k: 'special' });
        go(v, 0.5);
        assert.equal(stuck(v, h), false, id + ' ' + k);
        h.shotAt = -1e9;
        if (!h.alive) spawn(v, h, s, { safe: 0 });
      }
  }
});
test('swap reaches 30 m and no further', () => {
  const w = field([['hawk', 0, 8, 16.5], ['fox', 1, 45, 16.5]]), [a, b] = w.archers;
  go(w, 0.5);
  shot(w, a, b, 1, 300, { k: 'special' });
  go(w, 1);
  assert.equal(b.hp, 100);
  assert.ok(Math.abs(a.x - 8) < 0.01);
});
test('lightning rod strikes him and HIS mates, each loses the top hat', () => {
  const w = field([['kite', 0, 12, 16.5], ['fox', 1, 26, 16.5], ['fox', 1, 27, 18], ['fox', 1, 36, 16.5], ['fox', 0, 27, 15]]), [a, b, near, far, mine] = w.archers;
  for (const p of w.archers) dress(w, p, 3);
  go(w, 0.6);
  shot(w, a, b, 1, 500, { k: 'special' });
  go(w, 0.4);
  assert.equal(b.hp, 100, 'nothing yet');
  assert.ok(b.st.crackle > w.time);
  assert.equal(w.zones[0].k, 'rod');
  assert.equal(w.zones[0].on, b.slot);
  go(w, SPECIAL.rod.fuse);
  assert.equal(b.hp, 100 - SPECIAL.rod.damage);
  assert.equal(near.hp, 100 - SPECIAL.rod.splash);
  assert.deepEqual([b.hats.length, near.hats.length, far.hats.length, mine.hats.length], [2, 2, 3, 3]);
  assert.equal(far.hp + mine.hp, 200);
  assert.equal(w.zones.length, 0);
});
test('magnet pops two hats and lays every loose hat in one pile', () => {
  const w = field([['raven', 0, 12, 16.5], ['fox', 1, 28, 16.5]]), [a, b] = w.archers;
  dress(w, b, 5);
  go(w, 0.7);
  for (let i = 0; i < 4; i++) w.loose.push({ ...makeHat(w, 1), x: 24 + i, y: 0, z: 12 + i, from: 15, land: 0, until: w.time + 9000, wait: 0 });
  w.loose.push({ ...makeHat(w, 1), x: 40, y: 0, z: 24, from: 15, land: 0, until: w.time + 9000, wait: 0 });
  shot(w, a, b, 1, 650, { k: 'special' });
  go(w, 0.4);
  assert.equal(b.hp, 100 - SPECIAL.magnet.damage);
  assert.equal(b.hats.length, 3);
  assert.equal(w.loose.length, 7);
  const pile = w.loose.filter((h) => h.x < 39), cx = pile.reduce((n, h) => n + h.x, 0) / pile.length, cz = pile.reduce((n, h) => n + h.z, 0) / pile.length;
  assert.equal(pile.length, 6);
  for (const h of pile) assert.ok(Math.hypot(h.x - cx, h.z - cz) < 1.2, 'one neat pile');
  assert.ok(cx < 27.2 && cx > 24, 'between them, ' + cx);
});

test('falcon steals three hats and brings them home, a hit makes it drop them', () => {
  const w = field([['fox', 0, 12, 16.5], ['fox', 1, 34, 17.5], ['fox', 0, 24, 16.5]]), [a, b, mate] = w.archers;
  dress(w, b, 5);
  dress(w, mate, 4);
  go(w, 0.5);
  shot(w, a, b, 1, 450, { k: 'ult' });
  assert.equal(a.ult, 0);
  go(w, 0.4);
  assert.equal(b.hats.length, 5, 'half a second to see it coming');
  let carried = 0;
  go(w, 1.4, () => still, () => (carried = Math.max(carried, w.movers[0]?.hats?.length ?? 0)));
  assert.equal(carried, 3);
  assert.equal(b.hats.length, 2);
  assert.equal(b.hp, 60);
  assert.equal(mate.hats.length, 4);
  go(w, 1.6);
  assert.equal(a.hats.length, 4);
  assert.equal(w.movers.length, 0);
  // Shot down on the way
  shot(w, a, b, 1, 450, { k: 'ult' });
  let done = false;
  go(w, 3, () => still, () => {
    const m = w.movers[0];
    if (done || !m || m.phase !== 'back' || m.t < 0.3) return;
    done = true;
    b.shotAt = -1e9;
    shot(w, b, { x: m.x + (m.x - m.past.at(-2).x) * 2, y: m.y, z: m.z }, 0, 450);
  });
  assert.ok(done);
  assert.equal(a.hats.length, 4, 'nothing delivered');
  assert.ok(w.loose.length >= 1, 'hats on the floor');
});
test('falcon flies over the keep and comes back empty when nobody is there', () => {
  const w = field([['fox', 0, 12, 16.5], ['fox', 0, 20, 16.5]]), a = w.archers[0];
  go(w, 0.5);
  shot(w, a, { x: 40, y: 0, z: 26 }, 1, 450, { k: 'ult' });
  let low = Infinity;
  go(w, 4, () => still, () => {
    const m = w.movers[0];
    if (m) low = Math.min(low, pushOut(w.map, 0, { x: m.x, y: m.y, z: m.z }, 0.3) ? -1 : 1);
  });
  assert.equal(low, 1, 'never inside a wall');
  assert.equal(w.movers.length, 0);
  assert.equal(a.hats.length, 1);
});
test('dragon: a warning of 1.1 s, 95 in the middle, survivors fly', () => {
  const w = field([['rook', 0, 12, 16.5], ['fox', 1, 26, 16.5], ['fox', 1, 29.6, 16.5], ['fox', 0, 26, 18]]), [a, b, edge, mate] = w.archers;
  go(w, 0.9);
  shot(w, a, { x: 26, y: 0, z: 16.5 }, 0, 800, { k: 'ult' });
  const z = w.zones[0];
  assert.ok(Math.hypot(z.x - 26, z.z - 16.5) < 0.3, 'lands where the crosshair meets the ground');
  go(w, 1);
  assert.equal(b.hp, 100);
  let top = 0;
  go(w, 1, () => still, () => (top = Math.max(top, edge.y)));
  assert.ok(b.hp <= 25, 'centre ' + b.hp);
  assert.ok(edge.hp > 25 && edge.hp <= 50, 'edge ' + edge.hp);
  assert.ok(top > 2, 'flew ' + top);
  assert.equal(mate.hp, 100);
  // Whoever walks away in time is fine
  const v = field([['rook', 0, 12, 16.5], ['fox', 1, 26, 16.5]]);
  go(v, 0.9);
  shot(v, v.archers[0], { x: 26, y: 0, z: 16.5 }, 0, 800, { k: 'ult' });
  go(v, 1.5, (_, p) => (p.slot === 1 ? { ...still, mx: 1 } : still));
  assert.equal(v.archers[1].hp, 100);
});
test('sunbeam goes through walls and people after 0.8 s, slowly turning', () => {
  const w = field([['wren', 0, 12, 16.5], ['fox', 1, 24, 16.5], ['fox', 1, 40, 16.5], ['fox', 0, 30, 16.5]]), [a, b, c, mate] = w.archers;
  go(w, 0.7);
  const aim = () => ({ ...still, pitch: Math.atan2(-0.5, 11.6) });
  shot(w, a, b, 1, 650, { k: 'ult' });
  go(w, 0.7, aim);
  assert.equal(b.hp, 100);
  go(w, 0.3, aim);
  assert.equal(b.hp, 20);
  assert.equal(c.hp, 20);
  assert.equal(mate.hp, 100);
  // A turn of 90 degrees in that time: the beam follows by 16 at most
  spawn(w, b, { x: 24, z: 16.5 }, { safe: 0 });
  go(w, 0.7);
  shot(w, a, b, 1, 650, { k: 'ult' });
  go(w, 1, (_, p) => (p === a ? { ...still, yaw: Math.PI / 2 } : still));
  const beam = names(w, 'blast').filter((e) => e.k === 'sunbeam');
  assert.equal(beam.length, 2);
  assert.equal(b.hp, 100, 'swept past him');
  const z = w.zones.find((q) => q.k === 'beam');
  assert.ok(!z || Math.abs(Math.atan2(z.ez - z.z, z.ex - z.x)) < 0.3);
  // Through a wall
  const s = w.map.solids.find((q) => q.type === 'box' && q.h > 2.4 && q.x0 > 40), mid = (s.z0 + s.z1) / 2;
  spawn(w, a, { x: s.x0 - 4, z: mid }, { safe: 0 });
  spawn(w, b, { x: s.x1 + 2, z: mid }, { safe: 0 });
  go(w, 0.7);
  shot(w, a, { x: b.x, y: 0, z: b.z }, 1.7, 650, { k: 'ult' });
  go(w, 1.1);
  assert.equal(b.alive, false, 'a wall between them, and 140 for the head');
  // She falls: no beam
  spawn(w, b, { x: s.x1 + 2, z: mid }, { safe: 0 });
  go(w, 0.7);
  shot(w, a, { x: b.x, y: 0, z: b.z }, 1, 650, { k: 'ult' });
  a.alive = false;
  a.respawnAt = Infinity;
  go(w, 1);
  assert.equal(b.hp, 100);
});
test('monkey business: two fakes that shoot nothing, a popped one leaves peels, peels are slippery', () => {
  const w = field([['hawk', 0, 20, 16.5], ['fox', 1, 32, 16.5]]), [a, b] = w.archers;
  dress(w, a, 3);
  go(w, 0.5);
  shot(w, a, b, 1, 300, { k: 'ult' });
  assert.equal(w.movers.filter((m) => m.k === 'fake').length, 2);
  let walked = 0, last = null, shots = 0;
  go(w, 4, () => still, () => {
    const m = w.movers[0];
    if (m && last) walked += Math.hypot(m.x - last.x, m.z - last.z);
    last = m && { x: m.x, z: m.z };
    shots += names(w, 'shot').filter((e) => e.n === -1).length;
    w.events.length = 0;
  });
  assert.ok(walked > 4, 'walked ' + walked);
  assert.ok(shots >= 3, 'shots ' + shots); // about one per second and fake, once they see somebody
  assert.equal(b.hp, 100, 'harmless');
  assert.equal(b.hats.length, 1);
  const fake = w.movers.find((m) => m.k === 'fake');
  b.shotAt = -1e9;
  shot(w, b, fake, 1, 450);
  go(w, 0.4);
  assert.equal(w.movers.filter((m) => m.k === 'fake').length, 1);
  const peels = w.movers.filter((m) => m.k === 'peel');
  assert.equal(peels.length, 3);
  // Hawk walks over them, his rival does not
  spawn(w, a, { x: peels[0].x - 1.2, z: peels[0].z }, { safe: 0 });
  go(w, 0.5, (_, p) => (p === a ? { ...still, mx: 1 } : still));
  assert.equal(w.movers.filter((m) => m.k === 'peel').length, 3);
  spawn(w, b, { x: peels[0].x - 1.2, z: peels[0].z }, { safe: 0 });
  let slipped = 0;
  go(w, 1.6, (_, p) => (p === b ? { ...still, mx: 1 } : still), () => (slipped += b.act === ACT.SLIP ? 1 : 0));
  assert.ok(slipped >= CFG.SLIP_T * CFG.TICK - 2, 'slipped ' + slipped);
  assert.ok(w.movers.filter((m) => m.k === 'peel').length < 3);
  go(w, 11);
  assert.equal(w.movers.length, 0);
});
test('royal hedge stops arrows of the others only, heals mates, breaks after 300 damage', () => {
  const w = field([['moss', 0, 20, 16.5], ['wren', 1, 40, 16.5], ['fox', 0, 21, 17.5]]), [a, b, mate] = w.archers;
  go(w, 0.7);
  mate.hp = 40;
  shot(w, a, { x: 25, y: 0, z: 16.5 }, 0, 450, { k: 'ult' });
  const z = w.zones[0];
  assert.equal(z.k, 'hedge');
  go(w, 0.6);
  shot(w, b, a, 1, 650);
  go(w, 0.4);
  assert.equal(a.hp, 100, 'stopped');
  assert.ok(z.hp < 1);
  a.shotAt = -1e9;
  shot(w, a, b, 1, 450);
  go(w, 0.4);
  assert.equal(b.hp, 70, 'our own arrows pass');
  spawn(w, mate, { x: z.x - 1.5, z: z.z + 1 }, { safe: 0 });
  mate.hp = 40;
  go(w, 2);
  assert.ok(mate.hp >= 60 && mate.hp <= 68, 'healed to ' + mate.hp);
  // Feet pass
  spawn(w, b, { x: z.x + 2, z: z.z }, { safe: 0 });
  go(w, 0.8, (_, p) => (p === b ? { ...still, mx: -1 } : still));
  assert.ok(b.x < z.x - 0.5, 'walked through');
  spawn(w, b, { x: 40, z: 16.5 }, { safe: 0 });
  for (let i = 0; i < 10 && w.zones.includes(z); i++) {
    b.shotAt = -1e9;
    go(w, 0.1);
    shot(w, b, a, 1, 650);
    go(w, 0.3);
  }
  assert.ok(!w.zones.includes(z), 'shot to pieces');
  assert.equal(names(w, 'blast').filter((e) => e.k === 'hedge').length, 1);
});
test('snowball rolls people up, bursts, and mates can shoot it open', () => {
  const w = field([['snowdrop', 0, 10, 16.5], ['fox', 1, 20, 16.5], ['fox', 1, 26, 17], ['fox', 0, 23, 16.5], ['wren', 1, 30, 24]]), [a, b, c, mate, helper] = w.archers;
  dress(w, b, 4);
  dress(w, c, 1);
  go(w, 0.7);
  shot(w, a, b, 1, 650, { k: 'ult' });
  go(w, 0.4);
  assert.equal(b.ball, 0, 'forming');
  go(w, 1.5);
  assert.ok(b.ball && c.ball, 'both inside');
  assert.equal(b.act, ACT.BALL);
  assert.equal(mate.ball, 0);
  const m = w.movers[0];
  assert.ok(Math.hypot(b.x - m.x, b.z - m.z) < 0.1, 'moves along');
  assert.equal(b.hp, 100);
  go(w, 2.2);
  assert.equal(w.movers.length, 0);
  assert.equal(b.ball + c.ball, 0);
  assert.deepEqual([b.hp, c.hp, mate.hp], [45, 45, 100]);
  assert.equal(b.hats.length, 2);
  assert.equal(stuck(w, b), false);
  assert.ok(b.x > 35, 'carried to ' + b.x);
  // Again, and this time the helper has a good day
  w.loose.length && w.loose.splice(0).forEach(() => w.lost++);
  spawn(w, b, { x: 20, z: 16.5 }, { safe: 0 });
  spawn(w, c, { x: 50, z: 40 }, { safe: 0 });
  go(w, 0.7);
  b.hp = 100;
  shot(w, a, b, 1, 650, { k: 'ult' });
  go(w, 1.2);
  assert.ok(b.ball);
  const ball = w.movers[0];
  for (let i = 0; i < 6 && !ball.gone; i++) {
    helper.shotAt = -1e9;
    shot(w, helper, { x: ball.x + 0.8, y: 0, z: ball.z }, 1.6, 650);
    go(w, 0.13);
  }
  assert.ok(ball.gone && !b.ball, 'open');
  assert.equal(b.hp, 100, 'and unhurt');
});
test('snowball takes people over the rim of the Aqueduct', () => {
  const map = getMap('aqueduct'), s = map.spawns[0][0], w = field([['snowdrop', 0, s.x, s.z], ['fox', 1, s.x, s.z]], { map: 'aqueduct' }), [a, b] = w.archers;
  // From the middle of the bridge across its narrow side
  const c = map.centre;
  spawn(w, a, { x: c.x, z: c.z }, { safe: 0 });
  spawn(w, b, { x: c.x, z: c.z + 2.6 }, { safe: 0 });
  go(w, 0.7);
  shot(w, a, { x: c.x, y: 0, z: c.z + 30 }, 1, 650, { k: 'ult' });
  let fell = null;
  go(w, 5, () => still, () => (fell ??= names(w, 'defeat').find((e) => e.i === b.slot)));
  assert.ok(fell, 'splash');
  assert.equal(fell.by, a.slot);
  assert.equal(w.movers.length, 0);
});
test('storm cloud strikes the tallest tower first', () => {
  const w = field([['kite', 0, 12, 16.5], ['fox', 1, 28, 16.5], ['fox', 1, 30, 17.5], ['fox', 0, 29, 15.5]]), [a, b, tall, mate] = w.archers;
  dress(w, tall, 5);
  dress(w, mate, 8);
  go(w, 0.6);
  shot(w, a, { x: 29, y: 0, z: 16.5 }, 0, 500, { k: 'ult' });
  go(w, 0.6);
  assert.equal(names(w, 'blast').length, 0, 'only a warning');
  go(w, 0.8);
  assert.equal(tall.hp, 100 - 2 * ULTIMATE.cloud.damage);
  assert.equal(b.hp, 100);
  go(w, 2.6);
  assert.equal(tall.alive, false);
  assert.ok(b.hp < 100, 'then the next');
  go(w, 4);
  assert.equal(mate.hp, 100);
  assert.equal(w.zones.length, 0);
});
test('the rift pulls rivals in and closes with a bang', () => {
  const w = field([['raven', 0, 12, 16.5], ['fox', 1, 24, 16.5], ['fox', 1, 34, 16.5], ['fox', 0, 26, 18]]), [a, b, far, mate] = w.archers;
  go(w, 0.7);
  shot(w, a, { x: 28, y: 0, z: 16.5 }, 0, 650, { k: 'ult' });
  go(w, 0.55);
  assert.ok(Math.abs(b.x - 24) < 0.05, 'spin-up');
  go(w, 1.5);
  assert.ok(Math.hypot(b.x - 28, b.z - 16.5) < 1, 'pulled to ' + b.x);
  assert.ok(Math.abs(mate.x - 26) < 0.05);
  go(w, 0.6);
  assert.equal(b.hp, 100 - ULTIMATE.rift.damage);
  assert.equal(mate.hp, 100);
  assert.ok(far.hp <= 100);
  // Running away wins, slowly
  const v = field([['raven', 0, 12, 16.5], ['fox', 1, 31.5, 16.5]]);
  go(v, 0.7);
  shot(v, v.archers[0], { x: 28, y: 0, z: 16.5 }, 0, 650, { k: 'ult' });
  go(v, 2.6, (_, p) => (p.slot === 1 ? { ...still, mx: 1 } : still));
  assert.equal(v.archers[1].hp, 100);
});
test('protected and rolling archers are left alone, by every ultimate', () => {
  for (const [hero, wait] of [['rook', 1.1], ['wren', 0.8], ['kite', 0.7], ['raven', 2.2], ['snowdrop', 1], ['fox', 0.9]]) {
    const w = field([[hero, 0, 12, 16.5], ['fox', 1, 24, 16.5]]), [a, b] = w.archers;
    dress(w, b, 3);
    go(w, 0.8);
    b.safeUntil = w.time + 5000;
    shot(w, a, { x: 24, y: 0, z: 16.5 }, hero === 'wren' || hero === 'fox' ? 1 : 0, 800, { k: 'ult' });
    go(w, wait + 1.2);
    assert.equal(b.hp, 100, hero);
    assert.equal(b.hats.length, 3, hero);
    assert.equal(b.ball, 0, hero);
  }
  // A roll at the right moment
  const w = field([['rook', 0, 12, 16.5], ['fox', 1, 24, 16.5]]), [a, b] = w.archers;
  go(w, 0.9);
  shot(w, a, { x: 24, y: 0, z: 16.5 }, 0, 800, { k: 'ult' });
  go(w, 1.0);
  go(w, 0.4, (_, p) => (p === b ? { ...still, mz: 1, roll: true } : still));
  assert.equal(b.hp, 100);
  assert.ok(names(w, 'dodge').some((e) => e.i === b.slot));
});
test('a snowball that is still rolling when the field changes loses nobody', () => {
  const w = field([['snowdrop', 0, 10, 16.5], ['fox', 1, 20, 16.5]]), [a, b] = w.archers;
  go(w, 0.7);
  shot(w, a, b, 1, 650, { k: 'ult' });
  go(w, 1.2);
  assert.ok(b.ball);
  spawn(w, b, { x: 20, z: 24 }, { safe: 0 });
  go(w, 3);
  assert.equal(b.ball, 0);
  assert.ok(Math.abs(b.x - 20) < 0.1 && b.hp === 100);
  // Patches never push a running ultimate out of the list
  const z = addZone(w, 'cloud', 30, 0, 16, 5, 60, a, { tick: { next: 1e12 } });
  for (let i = 0; i < 30; i++) addZone(w, 'ice', 30, 0, 16, 5, 60, a);
  assert.ok(w.zones.includes(z));
  assert.equal(new Set(w.zones.map((q) => q.id)).size, w.zones.length);
  void drive;
});

// ---- in a room, 160 ms there and back ------------------------------------------------------------------------------

/** Two people from different houses far away from the bots. Returns the host's archers of both. */
async function pair(hero, at, seed = 3) {
  const { all, play } = await openRoom({ seats: 3, latency: 80, jitter: 15, seed });
  await play(1500);
  const [host, shooter, target] = all, w = () => host.client.net.state.w, slot = (p) => w().archers.find((a) => a.seat === p.game.snapshot.self);
  slot(shooter).hero = hero;
  slot(shooter).team = 0;
  slot(target).team = 1;
  spawn(w(), slot(shooter), at[0], { safe: 0 });
  spawn(w(), slot(target), at[1], { safe: 0 });
  spawn(w(), slot(host), { x: 60, z: 40 });
  await play(900);
  slot(shooter).ult = 100;
  await play(300);
  return { play, w: w(), shooter, target, a: slot(shooter), b: slot(target) };
}
const apart = (p, a) => Math.hypot(p.client.body.x - a.x, p.client.body.z - a.z);
const aimAt = (p, x, z, up = 1) => {
  p.client.look.yaw = Math.atan2(z - p.client.body.z, x - p.client.body.x);
  p.client.look.pitch = Math.atan2(up - CFG.BOW_Y, Math.hypot(x - p.client.body.x, z - p.client.body.z));
};
/** Arm, draw for a second, let go. */
async function loose(r, button, x, z, up) {
  let n = 0;
  r.shooter.hands = () => {
    aimAt(r.shooter, x(), z(), up);
    n++;
    return { ...calm, [button]: n === 2, draw: n > 6 && n < 60 };
  };
  await r.play(1000);
}

test('swap at 160 ms: both pages and the host agree one second later', async () => {
  const r = await pair('hawk', [{ x: 12, z: 16.4 }, { x: 28, z: 16.4 }]);
  await loose(r, 'special', () => r.target.client.body.x, () => r.target.client.body.z, 1);
  await r.play(1000);
  assert.ok(Math.abs(r.a.x - 28) < 0.6 && Math.abs(r.b.x - 12) < 0.6, 'swapped: ' + r.a.x + ' ' + r.b.x);
  assert.ok(apart(r.shooter, r.a) < 0.5 && apart(r.target, r.b) < 0.5, apart(r.shooter, r.a) + ' ' + apart(r.target, r.b));
  assert.equal(r.target.seen.warp.filter((e) => e.why === 'speed').length, 0);
});
test('snowball at 160 ms: the victim travels with the ball on his own page', async () => {
  const r = await pair('snowdrop', [{ x: 10, z: 16.4 }, { x: 20, z: 16.4 }]);
  let worst = 0, inside = 0;
  r.target.watch = (v) => {
    const m = r.w.movers.find((q) => q.k === 'snowball');
    if (r.b.ball && r.target.client.body.act === ACT.BALL && m) {
      inside++;
      worst = Math.max(worst, Math.hypot(r.target.client.body.x - m.x, r.target.client.body.z - m.z));
    }
  };
  await loose(r, 'ult', () => 20, () => 16.4, 1);
  await r.play(3400);
  assert.ok(inside > 40, 'inside for ' + inside + ' frames');
  console.log('    snowball: own page at most', worst.toFixed(2), 'm behind the ball');
  assert.ok(worst < 3.2);
  assert.equal(r.b.ball, 0);
  await r.play(700);
  assert.ok(r.b.x > 33, 'carried to ' + r.b.x);
  assert.ok(apart(r.target, r.b) < 0.5, 'apart ' + apart(r.target, r.b));
  assert.equal(r.target.client.body.act, ACT.RUN);
  assert.equal(r.target.seen.warp.filter((e) => e.why === 'speed').length, 0);
});
test('rift at 160 ms: the pull is smooth on the page of the victim', async () => {
  const r = await pair('raven', [{ x: 12, z: 16.4 }, { x: 24, z: 16.4 }]);
  let jump = 0, last = null;
  r.target.watch = () => {
    const b = r.target.client.body;
    if (last) jump = Math.max(jump, Math.hypot(b.x - last.x, b.z - last.z));
    last = { x: b.x, z: b.z };
  };
  await loose(r, 'ult', () => 28, () => 16.4, 0);
  let near = 99;
  await r.play(1800);
  near = Math.min(near, Math.hypot(r.target.client.body.x - 28, r.target.client.body.z - 16.4));
  assert.ok(near < 2.4, 'pulled to ' + near);
  await r.play(1400);
  assert.ok(r.target.seen.hit?.some((e) => e.k === 'rift' && e.i === r.b.slot), 'and hurt');
  assert.ok(apart(r.target, r.b) < 0.5, 'apart ' + apart(r.target, r.b));
  assert.ok(jump < 0.6, 'biggest step in one frame ' + jump);
  assert.equal(r.target.seen.warp.filter((e) => e.why === 'speed').length, 0);
});
