import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, empty } from '../mosslight/island.js';
import { countyValid, driveAction, garage, releaseMissing, seatPlayer } from '../mosslight/drive.js';
import { Tour, ground } from '../mosslight/clover/tour.js';
import { encode, decode, convoy } from '../mosslight/clover/convoy.js';
import { driveable } from '../mosslight/clover/map.js';
import {
  delta,
  dist,
  profile,
  stamps,
  tracks,
  keyFor,
  deliveries,
  destinations,
  Samples,
  dock,
} from '../mosslight/clover/routes.js';
import { factory, nameOf } from '../mosslight/clover/garage.js';
import { bayGarden } from '../mosslight/clover/garden.js';
import { bayVillage } from '../mosslight/clover/village.js';
import { pin } from '../mosslight/clover/navigation.js';
import { tapeOK, ghostAt } from '../mosslight/clover/replay.js';
import { logbook } from '../mosslight/clover/logbook.js';

const dt = 1 / 60;
function forward(s, t, input = {}) {
  for (let i = 0; i < Math.round(t / dt); i++) s.step(dt, input);
}
const invalid = [null, '1', true, 1.3, -1, 32, NaN, Infinity];

// Only the windmill cloth uses a 2D context during terrain construction.
// The test checks the actual render-time collider lists without WebGL.
function build(tier) {
  const before = globalThis.document;
  try {
    globalThis.document = {
      createElement: () => ({
        getContext: () => ({
          fillRect() {},
          save() {},
          translate() {},
          createLinearGradient() {
            return { addColorStop() {} };
          },
          beginPath() {},
          moveTo() {},
          lineTo() {},
          closePath() {},
          fill() {},
          restore() {},
        }),
      }),
    };
    const objects = [];
    bayVillage(tier, objects);
    bayGarden(tier, objects);
    return objects;
  } finally {
    if (before === undefined) delete globalThis.document;
    else globalThis.document = before;
  }
}
const objects = build(0);
const tour = () => {
  const s = new Tour();
  s.setObstacles(objects);
  return s;
};

test('Every graphics setting keeps the same buildings, trees and passable roads', () => {
  assert.ok(objects.length >= 150);
  for (const tier of [1, 2]) assert.deepEqual(build(tier), objects);
  for (const car of [...stamps, ...destinations, ...tracks.flatMap((l) => l.gates)]) {
    assert.ok(driveable(car.x, car.z));
    assert.ok(
      objects.every((o) => dist(o, car) > o.r + 0.71),
      'object blocks ' + JSON.stringify(car),
    );
  }
  for (const t of tracks) {
    assert.equal(t.gates.length, 10);
    for (let i = 0; i < 100; i++) {
      const m = (t.total * i) / 100;
      const p = t.at(m);
      assert.ok(Math.abs(t.project(p).m - m) < 0.00001);
      assert.ok(dist(p, t.at(m - t.total)) < 0.00001);
    }
  }
});

test('Original saves can use all 32 garage combinations. Only the driver can repaint, and parking persists', () => {
  const driver = 'a'.repeat(20),
    rider = 'b'.repeat(20),
    p = spawn(),
    q = spawn(1);
  const submit = (data, cmd, who = driver) =>
    driveAction(data, cmd, who === driver ? p : q, who, [driver, rider], (id) => (id === driver ? p : q));
  assert.equal(garage.length, factory.length);
  assert.equal(countyValid({ fleet: garage }), true);
  let d = submit(empty(), { kind: 'board', id: 0, ride: false });
  seatPlayer(p, garage[0], 0);
  d = submit(d, { kind: 'board', id: 0, ride: true }, rider);
  seatPlayer(q, garage[0], 0);
  for (const id of invalid) {
    assert.equal(submit(d, { kind: 'customize', id }), undefined);
    assert.equal(countyValid({ fleet: d.fleet.map((v, i) => (i ? v : { ...v, skin: id })) }), false);
  }
  assert.equal(submit(d, { kind: 'customize', id: 19 }, rider), undefined);
  for (let id = 0; id < 32; id++) {
    d = submit(d, { kind: 'customize', id });
    assert.ok(countyValid(d));
    assert.equal(d.fleet[0].skin, id);
    assert.equal(d.fleet[0].rider, rider);
    assert.ok(!nameOf(id).includes('undefined'));
  }
  assert.equal(releaseMissing(d.fleet, [rider], () => p)[0].skin, 31);
  const parked = submit(d, { kind: 'park' });
  assert.equal(parked.fleet[0].skin, 31);
  assert.equal(parked.fleet[0].driver, null);
  assert.equal(parked.fleet[0].rider, null);
});
test('Settings, stamps and lap records stay within the local profile schema', () => {
  for (const skin of invalid) assert.equal(profile({ skin }).skin, 1);
  const bad = profile({
    quality: 'max',
    skin: 3,
    pro: 1,
    course: 22,
    found: [0, 0, 9, 11, 12, 10.5, NaN, {}, -1],
    wins: [3, 1, 1],
    best: { '0-1-0': 18, '0-2-0': Infinity, '0-1-2': 3, invalid: 0 },
  });
  assert.equal(bad.quality, 'auto');
  assert.equal(bad.pro, false);
  assert.deepEqual(bad.best, { '0-1-0': 18 });
  assert.deepEqual(bad.wins, [1]);
  assert.deepEqual(bad.found, [0, 9, 11]);
  assert.deepEqual(profile(JSON.parse(JSON.stringify(bad))), bad);
});
test('Assisted and manual driving can win every one- and two-lap race on the real terrain', () => {
  for (const i of [0, 1, 2])
    for (const laps of [1, 2])
      for (const pro of [false, true]) {
        const s = tour(),
          summary = [i, laps, pro].join('/');
        const events = [];
        s.emit = (name) => events.push(name);
        s.travel(1);
        const home = { ...s.p };
        assert.ok(s.begin(i, laps, pro));
        forward(s, 2.9, { z: -1, boost: true });
        assert.equal(s.elapsed, 0);
        assert.equal(s.p.speed, 0);
        for (let tick = 0; tick < 60 * 56 && s.phase !== 'result'; tick++) {
          const c = { z: -1, boost: true };
          if (pro) {
            const p = s.p,
              t = s.line.at(s.trackMetres + Math.min(11, 4 + p.speed * 0.35));
            c.x = Math.max(
              -1,
              Math.min(1, 2.1 * delta(p.yaw, Math.atan2(t.x - p.x, p.z - t.z)) - 0.25 * p.steer),
            );
          }
          s.step(dt, c);
        }
        assert.equal(s.phase, 'result', summary);
        assert.equal(s.place, 1, summary);
        assert.equal(events.filter((v) => v === 'gate').length, laps * 9);
        assert.equal(events.filter((v) => v === 'lap').length, laps - 1);
        assert.equal(events.filter((v) => v === 'finish').length, 1);
        assert.ok(s.elapsed > 12 * laps && s.elapsed < 20 * laps);
        assert.equal(s.options.best[keyFor(i, laps, pro)], s.elapsed);
        assert.deepEqual(s.options.wins, [i]);
        s.roam();
        assert.equal(dist(s.p, home), 0);
        assert.equal(s.phase, 'roam');
        assert.equal(s.p.speed, 0);
      }
});
test('Device storage restores a racing ghost after a reload and merges faster times across tabs', async () => {
  let doc = null,
    revision = 0,
    failed = 0;
  const storage = {
    mode: 'device',
    async get() {
      return structuredClone(doc);
    },
    async set(key, value, prior) {
      assert.equal(key, 'mosslight.clover.1');
      if (prior !== (doc?.revision ?? null)) throw Error('conflict');
      if (JSON.stringify(value).length > 131072) throw Error('quota_exceeded');
      doc = { revision: String(++revision), value: structuredClone(value) };
      return doc;
    },
  };
  const open = async () => {
    const book = logbook(storage, () => failed++);
    await book.open;
    return book;
  };
  const a = await open(),
    b = await open();
  for (const book of [a, b]) {
    const o = book.options;
    o.skin = book === a ? 10 : 21;
    const sim = new Tour(o, 0, book.records);
    sim.begin(0);
    forward(sim, 40, { z: -1, boost: book === a });
    assert.ok(sim.savedRun);
    o.found.push(book === a ? 2 : 11);
    await book.save();
  }
  const c = await open();
  assert.equal(failed, 0);
  assert.equal(c.options.skin, 21);
  assert.equal(c.options.found.length, 2);
  const next = new Tour(c.options, 0, c.records);
  assert.ok(next.begin(0, 1, false, true));
  assert.equal(next.ghost.skin, 10);
  assert.equal(next.ghost.time, a.options.best['0-1-0']);
  storage.mode = 'account';
  await c.save();
  assert.equal(revision, 2);
  assert.equal(failed, 1);
});
test('All dragons can fly the entire mail route using normal ascent, steering and throttle', () => {
  for (let dragon = 0; dragon < 3; dragon++) {
    const s = tour();
    s.options.dragon = dragon;
    s.startJob(2);
    for (let i = 0; i < 60 * 15 && s.job; i++) {
      const climb = s.target.y - s.p.y - 2;
      s.step(dt, { z: -1, yaw: 0, vertical: Math.abs(climb) > 0.4 ? Math.sign(climb) : 0 });
    }
    assert.ok(s.p.flying);
    assert.equal(s.p.dragon, dragon);
    assert.deepEqual(s.options.done, [2]);
  }
});
test('A stalled offline storage response retries and recovers the saved car', async () => {
  let calls = 0;
  const book = logbook(
    {
      mode: 'device',
      async get() {
        if (!calls++) throw Error('timeout');
        return { revision: 'r', value: { options: { skin: 20, quality: 'lite' } } };
      },
    },
    () => assert.fail('read failed'),
  );
  await book.open;
  assert.equal(book.options.skin, 20);
  assert.equal(book.options.quality, 'lite');
});
test('Easy cruise gives a close finish. Manual input takes over, and Pro never self-steers', () => {
  for (const i of [0, 1, 2]) {
    const s = tour();
    s.begin(i);
    assert.ok(s.cruiseOn());
    forward(s, 30);
    assert.equal(s.phase, 'result');
    assert.ok(s.place > 1 && s.place < 4);
    s.begin(i, 1, true);
    assert.equal(s.cruiseOn(), false);
    s.roam();
    assert.ok(s.cruiseOn());
    forward(s, 1);
    assert.ok(s.p.speed > 5);
    s.step(dt, { x: 0.8 });
    assert.equal(s.cruise, false);
  }
});
test('Missed gates, reversing and reset cannot skip the sequence or wipe a best time', () => {
  const s = tour();
  const events = [];
  s.emit = (id) => events.push(id);
  s.begin(0);
  forward(s, 3.2);
  const cross = (m, dir = 1, offset = 0) => {
    const start = s.line.at(m - dir * 0.3, offset);
    Object.assign(s.p, s.line.at(m + dir * 0.2, offset));
    s.score(dt, start);
  };
  cross(s.line.total);
  cross(s.line.spacing, -1);
  cross(s.line.spacing, 1, 6.11);
  assert.equal(events.at(-1), 'miss');
  assert.equal(s.next, 0);
  cross(s.line.spacing);
  assert.equal(s.next, 1);
  const elapsed = s.elapsed;
  s.reset();
  assert.equal(s.next, 1);
  assert.equal(s.elapsed, elapsed);
  assert.ok(dist(s.p, s.line.gates[0]) < 1.1);
  s.options.best['0-1-0'] = 12.3;
  s.cruiseOn();
  forward(s, 35);
  assert.equal(s.phase, 'result');
  assert.equal(s.personalBest, false);
  assert.equal(s.options.best['0-1-0'], 12.3);
});
test('Draft and drift recharge boost without reducing steering authority. Overtakes leave room', () => {
  const s = tour();
  s.begin(1, 1, true);
  forward(s, 3);
  const d = s.drivers[0],
    p = s.p;
  Object.assign(p, s.line.at(0), { speed: 14, slip: 0 });
  d.pose = { ...s.line.at(6), speed: 15 };
  s.fuel = 0.25;
  s.lastBoost = s.time;
  s.engine(dt, { z: -1 });
  assert.equal(s.charge, 'Draft');
  assert.ok(s.fuel > 0.25);
  d.pose = { ...s.line.at(6, 3), speed: 14 };
  s.engine(dt, { z: -1 });
  assert.equal(s.charge, '');
  p.slip = p.yaw + 0.4;
  const before = s.fuel;
  s.engine(dt, { z: -1, x: 1, slide: true });
  assert.equal(s.charge, 'Drift');
  assert.ok(s.fuel > before && p.steer > 0);
  s.begin(0);
  forward(s, 3.98);
  for (const car of s.drivers) {
    assert.ok(Math.abs(car.offset) <= 3.48);
    if (Math.abs(car.travel) < 3) assert.ok(dist(car.pose, s.p) > 2.1);
  }
});
test('All stamps refill boost only once. Deliveries require ordered stops, and mail requires a dragon', () => {
  const s = tour();
  for (const p of stamps) {
    s.snap(p);
    s.fuel = 0.4;
    s.step(dt);
    assert.equal(s.fuel, 1);
    s.fuel = 0.3;
    s.step(dt);
    assert.ok(s.fuel < 0.5);
  }
  assert.equal(new Tour(profile(s.options)).unlocked.size, 12);
  for (const [id, d] of deliveries.entries()) {
    s.startJob(id);
    assert.equal(s.target, d.stops[0]);
    Object.assign(s.p, d.stops.at(-1));
    s.explore();
    assert.equal(s.stop, 0);
    for (const p of d.stops) {
      if (d.flight) {
        Object.assign(s.p, { x: p.x, y: p.y - 2, z: p.z, dragon: -1, flying: true });
        s.explore();
        assert.equal(s.target, p);
        s.p.dragon = 0;
      } else s.snap({ ...p, yaw: 0 });
      s.explore();
    }
    assert.equal(s.task, -1);
    assert.ok(s.options.done.includes(id));
  }
});
test('Walking, jumping, wing flight, all dragons, race return and reboarding preserve the parked car', () => {
  for (const dragon of [-1, 0, 1, 2]) {
    const s = tour();
    assert.ok(s.park());
    const parked = { ...s.car };
    s.step(dt, { jump: true });
    assert.ok(!s.p.grounded);
    forward(s, 1.4);
    assert.ok(s.p.grounded);
    s.fly(dragon);
    forward(s, 1.2, { vertical: 1 });
    s.dash();
    assert.ok(s.p.boost > 0);
    forward(s, 0.75, { z: -1, yaw: 0 });
    assert.ok(s.p.y > ground(s.p.x, s.p.z) + 3);
    const location = { ...s.p };
    s.begin(2, 2);
    forward(s, 6, { z: -1 });
    s.reset();
    s.roam();
    assert.equal(s.p.dragon, dragon);
    assert.equal(dist(s.p, location), 0);
    assert.deepEqual(s.car, parked);
    s.board();
    assert.equal(s.p.vehicle, 0);
    assert.equal(dist(s.p, parked), 0);
  }
});
test('Traffic interpolation wraps yaw and retains a bounded history', () => {
  const b = new Samples();
  for (let i = 0; i < 40; i++)
    b.push({ time: i, x: i, z: 0, yaw: i % 2 ? 3.13 : -3.13, speed: i, steer: 0 });
  assert.equal(b.frames.length, 6);
  assert.ok(Math.abs(b.sample(38.5).yaw) > 3);
  assert.equal(b.sample(38.5).x, 38.5);
  assert.equal(b.sample(99).x, 39);
});

test('Race my best follows the actual lap, handles resets and records split times', () => {
  const s = tour(),
    poses = [];
  assert.equal(s.begin(0, 1, false, true), false);
  s.begin(0);
  forward(s, 3);
  for (let i = 1; i <= 1800 && s.phase !== 'result'; i++) {
    s.step(dt, { z: -1 });
    if (i % 6 === 0 && s.phase === 'racing') poses.push({ t: s.elapsed, x: s.p.x, z: s.p.z });
  }
  const saved = s.savedRun;
  assert.ok(tapeOK(saved, s.elapsed, 1));
  assert.ok(!tapeOK({ ...saved, frames: [NaN] }, s.elapsed, 1));
  assert.ok(!tapeOK({ ...saved, gates: saved.gates.slice().reverse() }, s.elapsed, 1));
  for (const p of poses) assert.ok(dist(ghostAt(saved, p.t), p) < 0.012);
  assert.ok(s.begin(0, 1, false, true));
  assert.equal(s.drivers.length, 0);
  s.horn();
  forward(s, 6, { z: -1, boost: true });
  assert.ok(s.split < 0);
  assert.ok(dist(s.echo, ghostAt(saved, s.elapsed)) < 0.001);
  const prior = s.elapsed;
  s.reset();
  assert.equal(prior, s.elapsed);
  assert.equal(s.ghost, saved);
  s.begin(0, 1, false, true);
  forward(s, 30, { z: -1, boost: true });
  assert.equal(s.place, 1);
  assert.ok(s.personalBest);
  assert.ok(s.elapsed < saved.time);
  assert.notEqual(s.savedRun, saved);
  assert.deepEqual(s.options.wins, []);
  s.roam();
  assert.equal(s.drivers.length, 3);
  assert.equal(s.echo, null);
});
test('A destination draws a road route, updates after travel and switches to direct flight', () => {
  const s = tour();
  assert.equal(pin(122, -121), undefined);
  s.nav = pin(96.88, 11.18);
  const first = s.directions();
  assert.ok(first.points.length > 20);
  assert.ok(first.distance > dist(s.p, s.nav));
  assert.equal(first.goal, s.nav);
  s.travel(3);
  assert.ok(s.directions().distance < first.distance);
  s.fly(0);
  assert.equal(s.directions().next, s.nav);
  assert.equal(s.directions().points.length, 2);
  s.startJob(0);
  assert.equal(s.nav, null);
  assert.equal(s.directions().goal, s.job.stops[0]);
  s.begin(2);
  assert.equal(s.directions(), null);
});
test('Route cruise drives to all five landmarks and completes both road jobs from every start', () => {
  const starts = [undefined, ...destinations, dock];
  for (const start of starts)
    for (const goal of [0, 1, ...destinations]) {
      const s = tour(),
        events = [];
      s.emit = (name) => events.push(name);
      if (start) s.snap(start);
      if (typeof goal === 'number') s.startJob(goal);
      else s.nav = pin(goal.x, goal.z);
      assert.ok(s.target);
      assert.ok(s.cruiseOn());
      for (let i = 0; i < 60 * 39 && s.cruise; i++) s.step(dt);
      const label = (start?.name ?? 'Spawn or pier') + ' to ' + (goal.name ?? goal);
      assert.equal(s.cruise, false, label);
      assert.equal(s.target, null, label);
      assert.ok(!events.includes('blocked'), label);
      assert.ok(events.includes(typeof goal === 'number' ? 'delivered' : 'arrive'), label);
      if (typeof goal === 'number') assert.deepEqual(s.options.done, [goal]);
    }
});
test('Free-roam pose validation rejects impossible transforms. Private laps publish no positions', () => {
  const s = tour();
  for (const mode of [0, 1, 2, 3]) {
    if (mode === 1) s.park();
    if (mode > 1) s.fly(mode - 3);
    forward(s, 0.4, { z: -1 });
    const arr = encode(s);
    assert.equal(JSON.stringify(arr).length < 180, true);
    const r = decode(arr);
    assert.equal(r.pose.vehicle, s.p.vehicle);
    assert.equal(r.pose.dragon, s.p.dragon);
    assert.ok(dist(r.pose, s.p) < 0.002);
    for (let i = 0; i < arr.length; i++) {
      const invalid = arr.slice();
      invalid[i] = NaN;
      assert.equal(decode(invalid), undefined);
      invalid[i] = 1e8;
      assert.equal(decode(invalid), undefined);
    }
  }
  for (const a of [null, '', 'true', true, {}, [], [1, 2, 3]]) assert.equal(decode(a), undefined);
  s.begin(1);
  assert.deepEqual(encode(s), [1]);
});
test('Passenger handoff follows a moving car and cleans up on room changes', () => {
  const host = new Tour(),
    guest = new Tour(profile(), 1);
  const seats = ['Host', 'Guest'];
  const clients = {};
  function make(self, sim) {
    const game = {
      players: seats.map((id) => ({ id, displayName: id })),
      snapshot: { self, connected: true, online: true, session: 'a', players: seats, seats },
      sync(key, data) {
        assert.equal(key, 'bay');
        clients[seats.find((s) => s !== self)].sync(self, data);
        return true;
      },
      async emit(msg, to) {
        clients[to].event(self, msg.op);
      },
    };
    return (clients[self] = convoy(
      game,
      () => sim,
      () => {},
    ));
  }
  const a = make('Host', host),
    b = make('Guest', guest);
  const origin = { ...guest.p };
  guest.park();
  const t = performance.now();
  a.step(t, 0.02);
  b.step(t, 0.02);
  let heard = 0;
  guest.emit = (name) => {
    if (name === 'reply') heard++;
  };
  a.honk();
  a.honk();
  assert.equal(heard, 1);
  assert.equal(b.near(), 'Host');
  b.ride();
  assert.equal(host.rider, 'Guest');
  assert.equal(guest.passenger, 'Host');
  assert.equal(host.begin(0), false);
  forward(host, 0.7, { z: -1 });
  a.step(t + 120, 0.1);
  b.step(t + 120, 0.1);
  b.step(t + 320, 0.2);
  assert.ok(dist(host.p, guest.p) < 0.2);
  a.leave();
  assert.equal(guest.passenger, null);
  assert.equal(guest.p.vehicle, -1);
  assert.equal(guest.p.y, ground(guest.p.x, guest.p.z));
  assert.equal(dist(guest.car, origin), 0);
  assert.equal(b.away('Host'), false);
});
