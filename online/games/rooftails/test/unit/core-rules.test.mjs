// Every verb: allowed, refused, on cooldown, broken and forged data. Calls the rules directly.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KIND, MOVER, table } from './core-kit.mjs';
import { BLASTERS, GHOST, HIDER, KINDS, NERVE, PATROL, POINTS, ROUNDS, TIMES } from '../../src/core/tables.js';
import { ACTIONS, FLAG } from '../../src/core/wire.js';
import { yawTo } from '../../src/core/math.js';

const near = (a, b, d = 0.02) => assert.ok(Math.abs(a - b) <= d, a + ' is not ' + b);
/** Hunt with one hider and one hunter, 2.6 m apart in the open, bots off */
function duel(kind = 'barrel', people = 2) {
  const t = table(people).start('hunt'), h = t.role('hider')[0], p = t.role('patrol')[0], y = t.g.layout.yard;
  t.g.calm = true;
  let best = null;
  for (let a = 0; a < 6.28 && !best; a += 0.2)
    for (let d = 1; d < 9 && !best; d += 0.5) {
      const x = y.x + Math.sin(a) * d, z = y.z + Math.cos(a) * d, s = t.g.space.settle(KIND[kind].index, x, t.g.space.floor(x, z)?.y ?? 0, z, 0, { reach: 0.4 });
      if (!s || t.g.shut(s.x, s.z)) continue;
      for (let b = 0; b < 6.28 && !best; b += 0.4) {
        const px = s.x + Math.sin(b) * 2.6, pz = s.z + Math.cos(b) * 2.6, f = t.g.space.floor(px, pz, s.y + 0.6);
        if (!f || Math.abs(f.y - s.y) > 0.05 || t.g.shut(px, pz) || t.g.space.blocked(px, f.y + 0.03, pz, 0.45, 0.6)) continue;
        const hit = t.g.space.ray(px, f.y + 0.74, pz, (s.x - px) / 2.6, -0.1, (s.z - pz) / 2.6, 2.5, { radius: 0.25 });
        if (hit.kind === 'none' || hit.kind === 'floor') best = { s, px, pz };
      }
    }
  assert.ok(best, 'an open place for ' + kind);
  t.put(h, best.s.x, best.s.z);
  t.put(p, best.px, best.pz);
  if (kind) {
    t.dress(h, kind);
    t.act(h.seat, 'lock', { x: h.body.x, y: h.body.y, z: h.body.z, yaw: h.body.yaw });
    assert.ok(h.locked, 'locked: ' + JSON.stringify(t.no(h.seat)));
  }
  const middle = () => ({ x: h.body.x, y: h.body.y + KIND[kind].h * 0.5, z: h.body.z });
  return { t, h, p, middle };
}

test('become: near things only, free while hiding, charges in the hunt', () => {
  const t = table(2).start('hide'), h = t.role('hider')[0], q = t.innocent((k) => k.cls === 'medium');
  t.put(h, q.x + 1.2, q.z);
  t.act(h.seat, 'become', { target: q.id });
  assert.equal(h.kind, q.kind);
  assert.equal(t.round.movers.get(h.mover).owner, h.seat);
  assert.equal(h.left.become, HIDER.become.charges, 'free while hiding');
  const far = t.g.props.find((p) => Math.hypot(p.x - q.x, p.z - q.z) > 9), id = h.mover;
  t.act(h.seat, 'become', { target: far.id });
  assert.equal(t.no(h.seat).why, 'far');
  t.g.flow.startHunt();
  const other = t.innocent((k, p) => p.id !== q.id && k.index !== q.kind && k.cls !== 'huge');
  for (let n = 1; n <= HIDER.become.charges; n++) {
    t.put(h, other.x + 1, other.z);
    t.act(h.seat, 'become', { target: other.id });
    assert.equal(h.left.become, HIDER.become.charges - n);
  }
  assert.equal(h.mover, id, 'the same number, or everybody could see who swapped');
  t.act(h.seat, 'become', { target: other.id });
  assert.equal(t.no(h.seat).why, 'charges');
  t.step(HIDER.become.every * 1000 + 100);
  assert.equal(h.left.become, 1, 'one swap comes back');
});

test('become is refused for a second after a hit, and for the Patrol always', () => {
  const { t, h, p, middle } = duel();
  t.fire(p, middle());
  const q = t.g.props.map((v) => [Math.hypot(v.x - h.body.x, v.z - h.body.z), v]).sort((a, b) => a[0] - b[0])[0][1];
  t.act(h.seat, 'become', { target: q.id });
  assert.equal(t.no(h.seat).why, 'busy');
  t.act(p.seat, 'become', { target: q.id });
  assert.equal(p.kind, -1);
});

test('lock: taken exactly as sent, refused in walls, air and doorways', () => {
  const t = table(2).start('hide'), h = t.role('hider')[0], s = t.spot('barrel');
  t.put(h, s.x, s.z);
  t.dress(h, 'barrel');
  t.act(h.seat, 'lock', { x: s.x, y: s.y, z: s.z, yaw: 0.777 });
  assert.ok(h.locked);
  assert.deepEqual([h.body.x, h.body.z, h.body.yaw], [s.x, s.z, 0.777]);
  t.act(h.seat, 'unlock');
  assert.ok(!h.locked);
  const door = t.g.space.doors.find((d) => t.g.space.floor(d.x, d.z, d.y + 0.5) && !t.g.shut(d.x, d.z));
  t.put(h, door.x, door.z);
  t.act(h.seat, 'lock', { x: door.x, y: door.y, z: door.z, yaw: 0 });
  if (h.locked) assert.ok(Math.hypot(h.body.x - door.x, h.body.z - door.z) > 0.3, 'never in the doorway itself');
  else assert.ok(['door', 'prop', 'wall'].includes(t.no(h.seat).why), t.no(h.seat).why);
  // From the other side of the map: the host uses where it has the cat.
  t.act(h.seat, 'unlock');
  t.put(h, s.x, s.z);
  t.act(h.seat, 'lock', { x: s.x + 6, y: s.y, z: s.z, yaw: 0 });
  assert.ok(Math.hypot(h.body.x - s.x, h.body.z - s.z) < 0.4);
});

test('bolt: fast for a moment, then on cooldown. A hit bolts by itself', () => {
  const { t, h, p, middle } = duel(), slow = t.g.top(h);
  t.fire(p, middle());
  assert.ok(!h.locked && h.boltUntil > t.ctx.time, 'legs decide faster than heads');
  assert.ok(t.g.top(h) > slow * 1.4);
  assert.equal(t.sent.filter((e) => e.name === 'you.hit').length, 1);
  t.act(h.seat, 'lock', { ...h.body });
  assert.ok(h.locked);
  t.act(h.seat, 'bolt');
  const until = h.boltUntil;
  assert.ok(!h.locked);
  t.act(h.seat, 'lock', { ...h.body });
  t.step(1500);
  t.act(h.seat, 'bolt');
  assert.ok(!h.locked && h.boltUntil === until, 'too early for a second one, but it gets you free');
});

test('burst: the cat is back, wings need a break', () => {
  const { t, h } = duel(), id = h.mover;
  t.act(h.seat, 'burst');
  assert.equal(h.mover, -1);
  assert.ok(!t.round.movers.has(id));
  t.dress(h, 'stool');
  t.act(h.seat, 'burst');
  assert.equal(t.no(h.seat).action, 'burst');
  t.step(HIDER.burst.every * 1000);
  t.act(h.seat, 'burst');
  assert.equal(h.kind, -1);
});

test('decoy: the old number stays behind, whistles once, and hurts whoever believes it', () => {
  const { t, h, p, middle } = duel(), id = h.mover, spot = middle(), kind = h.kind;
  t.act(h.seat, 'decoy');
  assert.notEqual(h.mover, id);
  assert.equal(t.round.movers.get(id).owner, -1);
  assert.equal(t.round.movers.get(h.mover).kind, kind);
  assert.equal(h.left.decoy, HIDER.decoy.count - 1);
  assert.equal(t.sent.filter((e) => e.name === 'you.decoy')[0].m, id);
  t.step(HIDER.decoy.whistle[1] * 1000 + 200);
  assert.equal(t.log.filter((e) => e.name === 'taunt' && e.m === id).length, 1);
  t.put(h, h.body.x + 0.01, h.body.z);
  const dry = p.dry, nerve = h.nerve;
  p.lastBack = t.ctx.time;
  t.fire(p, spot);
  t.g.flush(true);
  assert.ok(t.log.some((e) => e.name === 'decoyhit' && e.m === id));
  near(dry - p.dry, HIDER.decoy.price / 100, 0.001);
  near(h.nerve - nerve, NERVE.decoy, 0.01);
  assert.ok(!t.round.movers.has(id));
});

test('hairball: only cats in front, not twice', () => {
  const { t, h, p } = duel(), yaw = yawTo(p.body.x - h.body.x, p.body.z - h.body.z);
  t.act(h.seat, 'hairball', { yaw: yaw + 2 });
  assert.equal(p.jamUntil, 0, 'behind the back');
  t.act(h.seat, 'hairball', { yaw });
  assert.equal(t.no(h.seat).action, 'hairball');
  for (let n = 0; n < HIDER.hairball.every; n += 5) t.pose(p.seat).step(5000);
  t.act(h.seat, 'hairball', { yaw });
  assert.ok(p.jamUntil > t.ctx.time && p.slowUntil > t.ctx.time);
  t.fire(p, h.body);
  assert.equal(t.no(p.seat).why, 'jam');
  t.g.flush(true);
  assert.equal(t.log.filter((e) => e.name === 'hairball').at(-1).s, -1, 'nobody learns who it was');
});

test('taunt: pays only when somebody could hear it, half for a repeat', () => {
  const { t, h, p } = duel();
  t.act(h.seat, 'taunt', { n: 3 });
  const first = h.nerve;
  assert.ok(first >= 4 && first < 5);
  t.act(h.seat, 'taunt', { n: 3 });
  assert.equal(h.nerve, first, 'still whistling');
  t.step(2600);
  const before = h.nerve;
  t.act(h.seat, 'taunt', { n: 3 });
  near(h.nerve - before, 2, 0.01);
  t.put(p, t.g.layout.gates.patrol[0].x, t.g.layout.gates.patrol[0].z);
  if (Math.hypot(p.body.x - h.body.x, p.body.z - h.body.z) > 10) {
    t.step(2600);
    const now = h.nerve;
    t.act(h.seat, 'taunt', { n: 0 });
    near(h.nerve, now, 0.001);
  }
});

test('fire: soak, tank, rate, reload, catch and points', () => {
  const { t, h, p, middle } = duel('barrel'), b = BLASTERS[0];
  t.fire(p, middle());
  near(h.dry, 1 - b.soak / KIND.barrel.dry, 0.001);
  assert.equal(p.tank, b.tank - 1);
  t.fire(p, middle());
  t.fire(p, middle());
  t.fire(p, middle());
  assert.equal(t.no(p.seat).why, 'rate');
  assert.equal(p.tank, b.tank - 2, 'two pulls may arrive together, not four');
  for (let n = 0; n < 4 && !h.out; n++) {
    t.step(b.every * 1000 + 40);
    t.fire(p, middle());
  }
  assert.ok(h.out);
  const share = t.round.plan.catch;
  assert.equal(p.gain, share);
  t.g.flush(true);
  assert.deepEqual([t.log.find((e) => e.name === 'caught').s, t.log.find((e) => e.name === 'caught').by], [h.seat, p.seat]);
  t.step(100);
  assert.equal(h.role, 'ghost');
  assert.equal(t.round.winner, 'patrol');
});

test('fire at an innocent: burp, wet face, minus two, once per pull. Five empty tanks later you sit down', () => {
  const t = table(2).start('hunt'), p = t.role('patrol')[0], q = t.innocent((k, v) => k.cls === 'medium' && !!t.facing(p, v.id));
  t.g.calm = true;
  p.gain = 10;
  p.blaster = 1;
  p.tank = 4;
  const to = t.facing(p, q.id);
  assert.ok(to, 'room next to it');
  t.fire(p, to);
  assert.equal(p.stats.backfires, 1);
  near(1 - p.dry, BLASTERS[1].backfire / 100, 0.001);
  assert.equal(p.gain, 10 + POINTS.backfire);
  p.dry = 0.1;
  t.step(900);
  t.fire(p, to);
  assert.ok(p.soakedUntil > t.ctx.time);
  t.step(900);
  t.fire(p, { x: q.x, y: q.y, z: q.z });
  assert.equal(t.no(p.seat).why, 'soaked');
  t.step(TIMES.soaked * 1000);
  near(p.dry, PATROL.drying.after / 100, 0.03);
});

test('fire with a forged nozzle comes out of the real one, and a rewind ends after 350 ms', () => {
  const { t, h, p, middle } = duel(), to = middle();
  t.put(p, p.body.x, p.body.z);
  const far = t.g.layout.gates.patrol[0];
  t.put(p, far.x, far.z);
  if (!t.g.space.sees(far.x, far.y + 0.7, far.z, to.x, to.y, to.z)) {
    t.act(p.seat, 'fire', { q: 1, x: to.x + 1, y: to.y + 0.2, z: to.z, yaw: yawTo(-1, 0), pitch: -0.15, seen: t.ctx.time });
    assert.equal(h.dry, 1, 'the nozzle stood next to the hider only in the message');
  }
  const again = duel();
  again.t.step(400);
  const was = again.middle();
  again.t.act(again.h.seat, 'unlock');
  again.t.put(again.h, again.t.g.layout.gates.hiders[0].x, again.t.g.layout.gates.hiders[0].z);
  again.t.step(120);
  again.t.fire(again.p, was, { seen: again.t.ctx.time - 200 });
  assert.ok(again.h.dry < 1, 'hit where the shooter saw it');
  const dry = again.h.dry;
  again.t.step(600);
  again.t.fire(again.p, was, { seen: 0 });
  assert.equal(again.h.dry, dry, 'nobody shoots into the distant past');
});

test('stomp: who hops in time stays quiet, who does not is heard', () => {
  const { t, h, p } = duel();
  t.act(p.seat, 'stomp');
  t.g.flush(true);
  const e = t.log.find((v) => v.name === 'stomp');
  assert.ok(e.id > 0 && e.reach === PATROL.stomp.reach);
  t.act(p.seat, 'stomp');
  assert.equal(t.no(p.seat).why, 'wait');
  t.act(h.seat, 'hop', { id: e.id, e: 90 });
  t.step(2500);
  assert.ok(!t.log.some((v) => v.name === 'late'));
  assert.equal(h.nerve >= NERVE.hop, true);
  t.step(PATROL.stomp.every * 1000);
  t.act(p.seat, 'stomp');
  t.step(2500);
  assert.equal(t.log.filter((v) => v.name === 'late' && v.m === h.mover).length, 1);
});

test('swat: small things fly, hiders get wet, big things do not care', () => {
  const t = table(2).start('hunt'), p = t.role('patrol')[0], q = t.g.props.find((v) => KINDS[v.kind].cls === 'tiny' && !v.hook && t.round.open[v.zone] && !t.g.loaded(v.id) && Math.abs(v.y - (t.g.space.floor(v.x, v.z, v.y + 0.1)?.y ?? -9)) < 1.2);
  t.g.calm = true;
  t.put(p, q.x + 0.5, q.z);
  p.body.y = q.y;
  t.act(p.seat, 'swat', { target: q.id });
  assert.ok(t.round.moved.has(q.id), JSON.stringify(t.no(p.seat)));
  const m = t.round.moved.get(q.id);
  assert.ok(Math.hypot(m.x - q.x, m.z - q.z) <= PATROL.swat.throw + 0.01);
  const big = t.innocent((k) => k.cls === 'large');
  t.step(600);
  t.put(p, big.x + 1, big.z);
  t.act(p.seat, 'swat', { target: big.id });
  assert.ok(!t.round.moved.has(big.id));
});

test('ghosts: energy, one prank per corner, never next to a friend, and the bill goes to the shooter', () => {
  const { t, h, p } = duel('barrel', 3), other = t.role('hider').find((c) => c !== h);
  t.enter();
  t.g.verbs.caught(t.g, h, p);
  t.step(TIMES.ghostAfter * 1000 + 100);
  const q = t.innocent((k, v) => k.cls === 'medium' && Math.hypot(v.x - other.body.x, v.z - other.body.z) > 4 && !!t.facing(p, v.id));
  Object.assign(h.body, { x: q.x, y: q.y + 1, z: q.z });
  t.act(h.seat, 'haunt', { target: q.id, how: 'twitch' });
  t.g.flush(true);
  assert.equal(t.log.filter((e) => e.name === 'haunt').length, 1);
  t.act(h.seat, 'haunt', { target: q.id, how: 'twitch' });
  assert.equal(t.no(h.seat).why, 'wait');
  const gain = h.gain;
  t.fire(p, t.facing(p, q.id));
  assert.equal(h.gain, gain + POINTS.haunt);
  t.step(GHOST.zoneRest * 1000);
  t.act(h.seat, 'haunt', { target: q.id, how: 'hop' });
  t.step(GHOST.zoneRest * 1000);
  t.act(h.seat, 'haunt', { target: q.id, how: 'hop' });
  assert.equal(t.no(h.seat).why, 'energy');
  t.step(12000);
  t.put(other, q.x + 0.8, q.z);
  t.act(h.seat, 'haunt', { target: q.id, how: 'twitch' });
  assert.equal(t.no(h.seat).why, 'friend');
  t.act(p.seat, 'haunt', { target: q.id, how: 'twitch' });
  assert.equal(t.no(p.seat).action, 'haunt');
});

test('nerve gives tools back every twenty', () => {
  const { t, h } = duel();
  h.left.decoy = 0;
  h.left.become = 0;
  h.at.hairball = 1e9;
  t.enter();
  t.g.nerve(h, 21, 'test');
  assert.deepEqual([h.left.decoy, h.left.become, h.at.hairball <= t.ctx.time], [1, 1, true]);
});

test('walking: too fast or through a wall is sent back, the honest way is taken as it is', () => {
  const t = table(2).start('hunt'), h = t.role('hider')[0], y = t.g.layout.yard, s = t.g.freeSpot(y.x, y.z, y.y);
  t.put(h, s.x, s.z);
  t.pose(h.seat);
  t.step();
  const b = { ...h.body }, warp = h.warp[0];
  let dir = null;
  for (let a = 0; a < 6.28 && !dir; a += 0.3) if ([0.3, 0.6].every((d) => !t.g.space.blocked(b.x + Math.sin(a) * d, b.y + 0.03, b.z + Math.cos(a) * d, 0.2, 0.4))) dir = [Math.sin(a), Math.cos(a)];
  t.pose(h.seat, { x: b.x + dir[0] * 0.3, z: b.z + dir[1] * 0.3 });
  t.step(66);
  near(h.body.x, b.x + dir[0] * 0.3, 0.001);
  assert.equal(h.warp[0], warp);
  t.pose(h.seat, { x: h.body.x + dir[0] * 9, z: h.body.z + dir[1] * 9 });
  t.step(66);
  assert.ok(h.warp[0] > warp, 'a new teleport number');
  assert.ok(Math.hypot(h.body.x - b.x, h.body.z - b.z) < 1);
  const old = h.warp[0], x = h.body.x;
  t.pose(h.seat, { warp: old - 1, x: x + 0.1 });
  t.step(66);
  assert.equal(h.body.x, x, 'poses from before the teleport do not count');
});

test('broken and forged messages change nothing and never throw anything but a refusal', () => {
  const t = table(3).start('hunt'), junk = [undefined, null, 0, 'x', [], {}, { target: -1 }, { target: 1e9 }, { target: 'a' }, { n: 99 }, { n: NaN }, { yaw: NaN }, { x: Infinity, y: 0, z: 0, yaw: 0 }, { id: 5, e: 1e9 }, { how: 'explode', target: 1 }, { looks: [1] }, { blaster: 99 }, { __proto__: { target: 1 } }];
  t.g.calm = true;
  for (const seat of [0, 1, 2])
    for (const name of [...Object.keys(ACTIONS), 'nonsense', 'constructor', '__proto__', 'toString'])
      for (const data of junk)
        try {
          t.act(seat, name, data);
        } catch (e) {
          assert.equal(e.constructor, Error, name + ' ' + JSON.stringify(data) + ' ' + e.stack);
        }
  for (const raw of [null, 5, 'x', [], [1, 2], Array(9).fill(NaN), Array(9).fill('1'), [0, 99, 0, 0, 0, 0, 0, 0, 0], {}]) assert.equal(t.rules.input(t.state, t.seats[0], raw, t.ctx), undefined);
  t.step(200);
  for (const c of t.round.cats.values()) assert.ok([c.body.x, c.body.y, c.body.z, c.dry, c.nerve, c.gain].every(Number.isFinite));
  assert.ok(t.rules.snapshot(t.state, t.ctx).length < 1700);
});

test('stacks: a small one rides on a big one and falls when it leaves', () => {
  const t = table(3).start('hide'), [a, b] = t.role('hider'), s = t.spot('table');
  t.put(a, s.x, s.z);
  t.dress(a, 'table');
  t.act(a.seat, 'lock', { ...s });
  assert.ok(a.locked, JSON.stringify(t.no(a.seat)));
  t.put(b, s.x, s.z);
  t.dress(b, 'teapot');
  b.body.y = a.body.y + KIND.table.h;
  t.g.sync(b);
  t.act(b.seat, 'lock', { x: b.body.x, y: b.body.y, z: b.body.z, yaw: 0.2 });
  assert.ok(b.locked, JSON.stringify(t.no(b.seat)));
  assert.equal(t.round.movers.get(b.mover).carrier, a.mover);
  t.act(a.seat, 'burst');
  assert.ok(!b.locked, 'no table, no tea');
});

test('everybody hunts in turn, somebody always hides, and everyone gets exactly one award', () => {
  for (const [people, fill] of [[1, 6], [2, 6], [3, 6], [4, 0], [5, 0], [7, 0], [9, 0], [12, 0]]) {
    const t = table(people, { fill }).start('role'), hunted = Array(people).fill(0);
    t.g.calm = true;
    const rounds = t.state.match.rounds;
    assert.equal(rounds, people === 5 ? 5 : ROUNDS[people], 'five people without bots hunt alone, so it takes five rounds');
    for (let n = 1; n <= rounds; n++) {
      const patrol = t.role('patrol'), hiders = t.role('hider');
      assert.ok(patrol.length && hiders.length);
      for (const c of patrol) if (c.seat < people) hunted[c.seat]++;
      t.enter();
      t.g.flow.startHunt();
      t.g.flow.finish('hiders');
      t.g.flow.startReveal();
      const result = t.round.result;
      assert.equal(result.rows.length, t.seats.length);
      if (n === rounds) {
        assert.equal(result.kind, 'match');
        assert.equal(new Set(result.awards.map((a) => a.seat)).size, t.seats.length);
        assert.equal(result.awards.length, t.seats.length);
        break;
      }
      assert.equal(Object.values(result.next).filter((v) => v === 'patrol').length, result.next && t.state.match.next.length);
      t.g.flow.startRound();
    }
    assert.ok(hunted.every((n) => n > 0), people + ' people: ' + hunted);
  }
});

test('last tail: the bell rings after a second and a half of standing still in the open', () => {
  const t = table(5).start('hunt'), hiders = t.role('hider');
  t.g.calm = true;
  t.enter();
  for (const h of hiders.slice(1)) t.g.verbs.caught(t.g, h, t.role('patrol')[0]);
  t.step(100);
  assert.equal(t.round.phase, 'tail');
  const bell = t.g.layout.bells[t.round.tail.bell], h = hiders[0];
  t.put(h, bell.x, bell.z);
  t.step(700);
  assert.ok(t.log.some((e) => e.name === 'ring' && e.p > 0));
  assert.ok(!t.round.over);
  t.step(1100);
  assert.equal(t.round.winner, 'hiders');
  assert.equal(t.round.escaped, h.seat);
  assert.ok(h.gain >= POINTS.escape);
});

test('the yard: everybody transforms and squirts, nothing is lost, flags of a pose survive', () => {
  const t = table(2), [a, b] = [t.cat(0), t.cat(1)];
  t.step(200);
  const q = t.g.props.find((v) => v.on < 0 && !v.hook && KINDS[v.kind].cls === 'medium');
  t.put(a, q.x + 1, q.z);
  t.act(0, 'become', { target: q.id });
  assert.equal(a.kind, q.kind);
  t.put(b, a.body.x + 1.5, a.body.z);
  t.fire(b, { x: a.body.x, y: a.body.y + 0.2, z: a.body.z });
  if (a.kind < 0) assert.equal(a.dry, 1);
  assert.equal(t.round.phase, 'lobby');
  t.pose(0, { flags: FLAG.ground | FLAG.run | FLAG.moving });
  t.step();
  assert.ok(t.rules.snapshot(t.state, t.ctx).length > 10);
});
