import { costumes, wearable, upgrade, bare, slots, SHAPE } from '../src/wardrobe.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { conductor } from '../src/rules.js';
import { stations, spawns, hatches, approachPoint, cameras, rooms } from '../src/layout.js';
import { route, clear, nearStation, openLine, halt, stride, sees, shadows } from '../src/deck.js';
function room(n = 5) {
  let stamp = 0;
  const sim = conductor({ random: () => 0, stamp: () => String(++stamp) }),
    people = Array.from({ length: n }, (_, i) => 'diver' + i);
  const update = (players = people, reserved = players, host = people[0]) =>
    sim.update({ players, reserved, host });
  const view = (i = 0) => structuredClone(sim.snapshot('diver' + i));
  const send = (i, ...m) => sim.command('diver' + i, [sim.state.token, ...m]);
  const tick = (t) => {
    while (t > 0) {
      const d = Math.min(t, 0.05);
      sim.tick(d);
      t -= d;
    }
  };
  const begin = () => {
    send(0, 'begin');
    tick(3);
  };
  const move = (i, p) => {
    const a = sim.state.members[i];
    halt(a);
    a.x = p.x;
    a.y = p.y;
  };
  update();
  return { sim, view, send, tick, people, update, begin, move };
}
function steps({ layout: l, i }) {
  switch (i) {
    case 0:
    case 1:
      return l;
    case 2:
      return l.map((v, j) => v * 4 + j);
    case 3:
      return l.flatMap((v, j) => Array(4 - v).fill(j));
    case 4:
      return l.map((_, j) => l.indexOf(j));
    case 5:
      return [0, 1, 0, 1, 0, 1, 0, 1];
    case 6:
      return l;
  }
}
function finish(r, i, n) {
  const { send, view, move } = r;
  move(i, stations[n]);
  send(i, 'task');
  const w = view(i).work;
  assert.equal(w.i, n);
  for (const s of steps(w)) send(i, 'key', w.id, s);
  assert.equal(view(i).work, null);
}
test('Only connected ONVO seats. A single player can walk and use machines but cannot play a round', () => {
  const r = room(1);
  r.begin();
  assert.equal(r.view().phase, 'lobby');
  assert.equal(r.view().players.length, 1);
  r.send(0, 'walk', 0, 1, 1);
  r.tick(0.2);
  assert.ok(r.view().players[0].y > spawns[0].y);
  finish(r, 0, 0);
  assert.equal(r.view().score, 0);
});
test('Only host starts. Exactly one killer and the others have no access to role or off-screen data', () => {
  const r = room(8);
  r.send(1, 'begin');
  assert.equal(r.view().phase, 'lobby');
  r.begin();
  r.move(1, stations[1]);
  assert.equal(r.view(0).role, 'killer');
  for (let i = 1; i < 8; i++) {
    const s = r.view(i);
    assert.equal(s.role, 'crew');
    assert.ok(s.players.every((p) => !('role' in p) && !('id' in p) && !('bot' in p)));
    assert.equal(s.victim, undefined);
    assert.equal(s.final, null);
  }
  r.tick(2.1);
  assert.equal(r.view(1).players[0].x, undefined);
  assert.equal(r.view().players[1].y, undefined);
});
test('All stations, all eight approach positions, all spawn paths. No route crosses a solid', () => {
  for (const st of stations)
    for (let i = 0; i < 8; i++) {
      const a = approachPoint(i, st.id);
      assert.ok(clear(a.x, a.y));
      assert.equal(nearStation(a), st.id);
      for (const p of spawns) {
        const path = route(p, a.x, a.y);
        assert.deepEqual(path.at(-1), a);
        let at = p;
        for (const to of path) {
          assert.ok(openLine(at, to));
          at = to;
        }
      }
    }
});
test('Stale round and illegal movements are refused. Steering stops when the sender stops updating', () => {
  const r = room(),
    t = r.view().token;
  r.begin();
  const a = r.view().players[0];
  r.sim.command(r.people[0], [t, 'walk', 0, 1, 1]);
  r.send(0, 'walk', 2, -3, 2);
  r.send(0, 'go', NaN, 500, 3);
  r.tick(2);
  assert.deepEqual(r.view().players[0], a);
  r.send(0, 'walk', 0, 1, 4);
  r.tick(1);
  assert.equal(r.view().players[0].move, false);
  assert.equal(r.view().ack, 4);
});
test('Seven distinct tasks, private progress, fake work, duplicate prevention and a crew task win', () => {
  const r = room(4);
  r.begin();
  for (let j = 0; j < 7; j++) {
    finish(r, 1, j);
    assert.equal(r.view().score, j + 1);
    r.send(1, 'task');
    assert.equal(r.view(1).work, null);
  }
  finish(r, 0, 6);
  assert.equal(r.view().score, 7);
  r.move(2, stations[2]);
  r.send(2, 'task');
  assert.equal(r.view(1).work, null);
  const w = r.view(2).work;
  r.send(2, 'key', w.id + 1, steps(w)[0]);
  r.send(2, 'key', w.id, -1);
  assert.equal(r.view(2).work.step, 0);
  r.send(2, 'exit');
  finish(r, 2, 2);
  finish(r, 3, 6);
  assert.equal(r.view().phase, 'result');
  assert.ok(r.view().final.crew);
});
test('No kill before cooldown, through a machine, out of range or against a stale target', () => {
  const r = room();
  r.begin();
  r.send(0, 'kill', 2);
  assert.equal(r.view().bodies.length, 0);
  r.tick(10);
  r.move(0, { x: 218, y: 137 });
  r.move(1, { x: 218, y: 151 });
  r.send(0, 'kill', 1);
  assert.equal(r.view().bodies.length, 0);
  r.move(0, stations[2]);
  r.send(0, 'kill', 1);
  assert.equal(r.view().bodies.length, 0);
  r.move(1, stations[2]);
  r.send(0, 'kill', 4);
  assert.equal(r.view().bodies.length, 0);
  r.send(0, 'kill', 1);
  assert.ok(r.view(1).players[1].dead);
  r.move(3, stations[2]);
  r.send(0, 'kill', 3);
  assert.equal(r.view().bodies.length, 1);
  assert.equal(r.view(2).bodies.length, 0);
  assert.equal(r.view(2).players[1].dead, false);
  r.send(2, 'report');
  assert.equal(r.view().phase, 'play');
});
test('Kill interrupts work. Body stays, dead player finishes tasks but cannot call a meeting or vote', () => {
  const r = room();
  r.begin();
  r.tick(10);
  for (let i = 0; i < 2; i++) r.move(i, stations[6]);
  r.move(2, { x: 368, y: 219 });
  r.send(1, 'task');
  assert.ok(r.view(1).work);
  r.send(0, 'kill', 1);
  assert.ok(r.view(1).players[1].dead);
  assert.equal(r.view(1).work, null);
  r.send(1, 'report');
  assert.equal(r.view().phase, 'play');
  finish(r, 1, 4);
  assert.equal(r.view().score, 1);
  assert.equal(r.view(2).bodies[0].i, 1);
  r.send(2, 'report');
  const v = r.view().vote;
  assert.equal(v.body, 1);
  assert.equal(v.by, 2);
  r.send(1, 'ballot', 0, v.id);
  assert.equal(r.view().vote.cast.length, 0);
  r.send(0, 'ballot', 2, v.id);
  r.send(0, 'ballot', 3, v.id);
  assert.equal(r.view(0).vote.mine, 2);
  assert.equal(r.view(2).vote.mine, null);
  for (const i of [2, 3, 4]) r.send(i, 'ballot', 0, v.id);
  assert.equal(r.view().final.killer, 0);
  assert.ok(r.view().final.crew);
});
test('Meeting at Control, tie, skip, only one meeting per person, wrong vote and rematch', () => {
  const r = room(4);
  r.begin();
  r.tick(7);
  r.move(1, stations[7]);
  r.send(1, 'call');
  const id = r.view().vote.id;
  for (const i of [0, 1, 2, 3]) r.send(i, 'ballot', i % 2 ? -1 : 0, id);
  assert.equal(r.view().verdict.out, -1);
  r.tick(4);
  r.move(1, stations[7]);
  r.send(1, 'call');
  assert.equal(r.view().vote, null);
  r.move(2, stations[7]);
  r.send(2, 'call');
  const next = r.view().vote.id;
  r.send(0, 'ballot', 0, id);
  assert.equal(r.view().vote.cast.length, 0);
  for (const i of [0, 1, 2, 3]) r.send(i, 'ballot', 2, next);
  assert.ok(r.view(2).players[2].dead);
  r.tick(15);
  r.send(0, 'kill', 1);
  assert.equal(r.view().final.crew, false);
  const t = r.view().token;
  r.begin();
  assert.notEqual(r.view().token, t);
  assert.equal(r.view().score, 0);
  assert.equal(r.view().final, null);
});
test('Hatches and blackout require the killer and recharge, darkness cuts off positions', () => {
  const r = room();
  r.begin();
  r.tick(12);
  r.send(1, 'dark');
  assert.equal(r.view(1).dark, 0);
  r.send(0, 'dark');
  assert.ok(r.view(1).dark > 0);
  r.tick(8);
  r.send(0, 'dark');
  assert.equal(r.view(1).dark, 0);
  r.move(1, hatches[0]);
  r.send(1, 'hatch', 0);
  assert.equal(r.view(1).inside, undefined);
  assert.ok(r.view(2).players[1].x != null || r.view(1).players[1].x === hatches[0].x);
});
test('The killer hides in a tunnel, moves between them and climbs out', () => {
  const r = room();
  r.begin();
  r.tick(20);
  r.move(0, hatches[0]);
  r.move(1, { x: hatches[0].x - 8, y: hatches[0].y + 6 });
  assert.equal(r.view(1).players[0].x, hatches[0].x);
  assert.equal(r.view().victim, 1);
  r.send(0, 'hatch', 0);
  assert.equal(r.view().inside, 0);
  // Unseen, uncounted and unable to act on the deck.
  assert.equal(r.view(1).players[0].x, undefined);
  r.send(1, 'sonar');
  assert.equal(r.view(1).scan[0], 0);
  assert.equal(r.view().victim, -1);
  r.send(0, 'kill', 1);
  assert.equal(r.view(1).players[1].dead, false);
  r.send(0, 'walk', 1, 0, 1);
  r.send(0, 'go', 200, 150, 2);
  r.tick(1);
  assert.equal(r.view().players[0].x, hatches[0].x);
  // Any tunnel, in any order, for as long as they like.
  for (const i of [3, 1, 4, 2]) {
    r.send(0, 'hatch', i);
    assert.equal(r.view().inside, i);
    assert.equal(r.view().players[0].x, hatches[i].x);
  }
  r.send(0, 'hatch', 9);
  assert.equal(r.view().inside, 2);
  r.move(1, { x: hatches[2].x - 8, y: hatches[2].y });
  assert.equal(r.view(1).players[0].x, undefined);
  r.send(0, 'climb');
  assert.equal(r.view().inside, -1);
  assert.equal(r.view(1).players[0].x, hatches[2].x);
  r.send(0, 'hatch', 2);
  assert.equal(r.view().inside, -1);
  r.tick(6);
  r.send(0, 'hatch', 2);
  assert.equal(r.view().inside, 2);
  // A meeting brings everybody back to the table.
  r.move(2, stations[7]);
  r.send(2, 'call');
  assert.equal(r.view().phase, 'vote');
  for (let i = 0; i < 5; i++) r.send(i, 'ballot', -1, r.view(i).vote.id);
  r.tick(4);
  assert.equal(r.view().inside, -1);
  assert.ok(r.view(1).players[0].x != null);
});
test('A reported position is followed only if the diver could have walked there', () => {
  const r = room();
  r.begin();
  const at = () => r.view(1).players[1];
  const start = at();
  // A little ahead of the referee, as with any network delay.
  r.send(1, 'walk', 1, 0, 1, start.x + 6, start.y, start.transition);
  assert.equal(at().x, start.x + 6);
  assert.equal(at().transition, start.transition);
  // Never through a wall, into a prop or across the lab.
  for (const [x, y] of [
    [start.x + 6, 20],
    [60, 60],
    [NaN, 0],
    [stations[7].x, stations[7].y - 8],
  ]) {
    const before = at();
    r.send(1, 'walk', 0, 0, 2, x, y, before.transition);
    assert.equal(at().x, before.x);
    assert.equal(at().y, before.y);
  }
  // Repeated small steps cannot outrun a walking diver.
  const from = at();
  let x = from.x;
  for (let i = 0; i < 100; i++) {
    r.send(1, 'walk', 0, 0, 3 + i, (x -= 2), from.y, at().transition);
    r.tick(0.01);
  }
  assert.ok(from.x - at().x < 43 * 1.08 + 36);
  // A report from before a respawn or tunnel is out of date.
  const now = at();
  r.send(1, 'walk', 0, 0, 200, now.x - 3, now.y, now.transition - 1);
  assert.equal(at().x, now.x);
});
test('Walking straight at a door frame eases through the door', () => {
  const p = { x: 191.5, y: 104, dir: 0, path: [] };
  for (let i = 0; i < 40; i++) stride(p, 0, -1.5);
  assert.ok(p.y < 70, 'stuck at ' + p.x + ',' + p.y);
  // A plain wall still stops a diver.
  const q = { x: 225, y: 112 };
  for (let i = 0; i < 40; i++) stride(q, 0, -1.5);
  assert.ok(q.y > 100 && q.x === 225);
});
test('Reservations, late joins, host handoff and a permanently departed killer', () => {
  const r = room();
  r.begin();
  const t = r.view().token;
  r.update(r.people.slice(1), r.people, r.people[1]);
  assert.equal(r.view(1).host, true);
  assert.equal(r.view(1).final, null);
  r.update([...r.people, 'diver5']);
  assert.equal(r.view(5).me, -1);
  assert.equal(r.view(5).role, null);
  assert.equal(r.view().token, t);
  assert.ok(r.view(5).players.every((q) => q.x == null));
  r.update(r.people.slice(1), r.people.slice(1), r.people[1]);
  assert.equal(r.view(1).final.crew, true);
});
test('Hunt mode works with two or three actual players, no meeting deadlock', () => {
  for (const n of [2, 3]) {
    const r = room(n);
    r.begin();
    assert.equal(r.view().hunt, true);
    // Nobody alive is told who the killer is, not in a small round either.
    for (let i = 1; i < n; i++) assert.equal('danger' in r.view(i), false);
    for (let i = 1; i < n; i++) {
      r.tick(17);
      r.move(0, stations[i]);
      r.move(i, stations[i]);
      r.send(0, 'kill', i);
    }
    assert.equal(r.view().final.crew, false);
  }
});

test('The lobby host can tune the next round within bounds. A role or a later action cannot change it.', () => {
  const r = room();
  r.send(1, 'set', 'minutes', 6);
  r.send(0, 'set', 'minutes', 300);
  r.send(0, 'set', '__proto__', 19);
  assert.equal(r.view().options.minutes, 4);
  r.send(0, 'set', 'minutes', 6);
  r.send(0, 'set', 'radio', 'live');
  r.send(0, 'set', 'tasks', 4);
  r.begin();
  r.send(0, 'set', 'tasks', 2);
  assert.equal(r.view().target, 16);
  assert.equal(r.view().options.radio, 'live');
  assert.ok(r.view(1).left > 350);
});
test('Sonar gives one player anonymous room totals, expires, and cannot see through blackout', () => {
  const r = room();
  r.begin();
  r.send(1, 'sonar');
  assert.equal(r.view(1).scan[7], 4);
  assert.equal(r.view(2).scan, null);
  r.tick(7);
  r.send(1, 'sonar');
  assert.equal(r.view(1).scan, null);
  r.tick(2.4);
  r.send(0, 'dark');
  r.send(3, 'sonar');
  assert.equal(r.view(3).scan, null);
});
test('Flood requires both valves, checks range and life, and stops on a report or a coordinated repair', () => {
  const r = room();
  r.begin();
  r.send(0, 'breach');
  assert.equal(r.view().leak, null);
  r.tick(16);
  r.send(2, 'breach');
  assert.equal(r.view().leak, null);
  r.send(0, 'breach');
  r.send(1, 'seal');
  assert.equal(r.view(1).sealing, 0);
  r.move(1, stations[2]);
  r.move(2, stations[3]);
  r.send(1, 'seal');
  r.send(2, 'seal');
  r.send(1, 'walk', 0, 1, 1);
  r.tick(2.3);
  assert.deepEqual(r.view().leak.sites, [2]);
  r.move(1, stations[2]);
  r.send(1, 'seal');
  r.tick(2.3);
  assert.equal(r.view().leak, null);
  r.tick(76);
  r.send(0, 'breach');
  r.move(0, stations[2]);
  r.send(0, 'kill', 1);
  r.send(1, 'seal');
  r.tick(2.5);
  assert.deepEqual(r.view().leak.sites, [2, 3]);
  r.move(3, stations[2]);
  r.send(3, 'report');
  assert.equal(r.view(3).vote.age, 0);
  assert.equal(r.view().leak, null);
});
test('An unresolved pressure breach ends a hunt', () => {
  const r = room(2);
  r.begin();
  r.tick(17);
  r.send(0, 'breach');
  assert.deepEqual(r.view().leak.sites, [3]);
  r.tick(43);
  assert.equal(r.view().final.crew, false);
});

test('private recovery preserves a vote, rejects duplicate ballots and hides roles', () => {
  const r = room(5);
  r.begin();
  r.tick(7);
  r.move(1, stations[7]);
  r.send(1, 'call');
  const id = r.view().vote.id;
  r.send(0, 'ballot', 2, id);
  const saved = JSON.parse(JSON.stringify(r.sim.checkpoint()));
  const next = room(5);
  assert.throws(() => next.sim.restore({ ...saved, format: 2 }));
  next.sim.restore(saved);
  next.update();
  assert.equal(next.sim.state.killer, r.sim.state.killer);
  assert.equal(next.view(0).vote.mine, 2);
  assert.equal(next.view(1).vote.mine, null);
  assert.equal(next.view(1).vote.ballots, undefined);
  assert.equal(next.view(1).killer, undefined);
  next.send(0, 'ballot', 3, id);
  assert.equal(next.view(0).vote.mine, 2);
  for (const i of [1, 2, 3, 4]) next.send(i, 'ballot', 0, id);
  assert.equal(next.view(2).final.crew, true);
});
test('Furniture never hides anybody. A wall does, and the darkened floor shows where', () => {
  const r = room();
  r.begin();
  // On either side of the Control table, and of the pumps.
  for (const [a, b] of [
    [
      { x: 218, y: 130 },
      { x: 218, y: 156 },
    ],
    [
      { x: 60, y: 160 },
      { x: 84, y: 133 },
    ],
  ]) {
    r.move(0, a);
    r.move(1, b);
    assert.equal(r.view(0).players[1].x, b.x);
    assert.equal(r.view(1).players[0].x, a.x);
  }
  // Next door, behind a wall.
  r.move(0, { x: 180, y: 110 });
  r.move(1, { x: 160, y: 60 });
  r.tick(2.1);
  assert.equal(r.view(0).players[1].x, undefined);
  // Someone in the shadow is exactly someone the referee does not show.
  const covers = (shape, p) =>
    shape.every(([x, y], i) => {
      const [u, v] = shape[(i + 1) % shape.length];
      return (u - x) * (p.y - y) - (v - y) * (p.x - x) < 0;
    });
  let dark = 0;
  for (let n = 0; n < 200; n++) {
    const eye = { x: (n * 97.31) % 420, y: (n * 61.77) % 310 };
    if (!clear(eye.x, eye.y)) continue;
    const cast = shadows(eye);
    for (let m = 0; m < 200; m++) {
      const p = { x: (m * 53.93) % 420, y: (m * 37.41) % 310 };
      if (!clear(p.x, p.y)) continue;
      const shaded = cast.some((shape) => covers(shape, p));
      assert.equal(sees(eye, p, Infinity), !shaded, JSON.stringify([eye, p]));
      dark += shaded;
    }
  }
  assert.ok(dark > 100);
});
test('Nobody flickers while passing a wall. A last glimpse ends soon and never follows a tunnel, a kill or the dark', () => {
  const r = room();
  const open = { x: 190, y: 85 },
    behind = { x: 160, y: 60 };
  r.begin();
  r.tick(12);
  r.move(0, { x: 200, y: 110 });
  r.move(1, open);
  r.tick(0.1);
  // In and out of the line of sight, for under a second at a time.
  for (let n = 0; n < 6; n++) {
    r.move(1, n % 2 ? open : behind);
    for (let t = 0; t < 9; t++) {
      r.tick(0.1);
      assert.ok(r.view(0).players[1].x != null);
      assert.ok(r.view(1).players[0].x != null);
    }
  }
  r.move(1, behind);
  r.tick(2.1);
  assert.equal(r.view(0).players[1].x, undefined);
  // The dark hides everyone out of reach at once.
  r.move(1, open);
  r.move(2, { x: 230, y: 110 });
  r.tick(0.1);
  assert.ok(r.view(2).players[0].x != null);
  r.send(0, 'dark');
  assert.equal(r.view(2).players[0].x, undefined);
  r.tick(8);
  // A tunnel: gone at once, and climbing out elsewhere within a second gives nothing away.
  r.move(1, { x: hatches[0].x - 12, y: hatches[0].y + 8 });
  r.move(0, hatches[0]);
  r.tick(0.1);
  assert.ok(r.view(1).players[0].x != null);
  r.send(0, 'hatch', 0);
  assert.equal(r.view(1).players[0].x, undefined);
  r.send(0, 'hatch', 3);
  r.send(0, 'climb');
  assert.equal(r.view(0).inside, -1);
  assert.equal(r.view(1).players[0].x, undefined);
});
test('A ghost walks on and watches everybody near them: past walls, in the dark and in a tunnel. The living learn nothing', () => {
  const r = room();
  r.begin();
  r.tick(12);
  r.move(0, { x: 200, y: 110 });
  r.move(1, { x: 200, y: 118 });
  r.tick(0.1);
  r.send(0, 'kill', 1);
  assert.ok(r.view(1).players[1].dead);
  assert.equal(r.view(1).danger, 0);
  for (const i of [2, 3, 4]) {
    assert.equal(r.view(i).danger, undefined);
    assert.equal(r.view(i).players[1].dead, false);
    assert.equal(r.view(i).players[1].x, undefined);
  }
  // Still walks.
  const from = r.view(1).players[1].x;
  r.send(1, 'walk', 1, 0, 1);
  r.tick(0.4);
  assert.ok(r.view(1).players[1].x > from + 10);
  // Behind a wall, during a blackout.
  r.move(1, { x: 160, y: 60 });
  r.send(0, 'dark');
  assert.ok(r.view(1).players[0].x != null);
  assert.equal(r.view(1).bodies.length, 1);
  // In a tunnel.
  r.move(1, { x: 200, y: 30 });
  r.move(0, hatches[0]);
  r.send(0, 'hatch', 0);
  assert.equal(r.view(1).players[0].low, true);
  r.move(2, { x: hatches[0].x - 10, y: hatches[0].y + 8 });
  assert.equal(r.view(2).players[0].x, undefined);
  assert.equal(r.view(2).players[0].low, undefined);
  // Not the whole lab.
  r.move(1, { x: 380, y: 240 });
  r.tick(2.1);
  assert.equal(r.view(1).players[0].x, undefined);
});
test('The screens show who is in the filmed rooms, only to the one watching, and everybody sees the camera lights', () => {
  const r = room();
  r.begin();
  r.tick(12);
  assert.deepEqual(
    cameras.map((q) => rooms[q.room][4]),
    ['Aquarium', 'Sonar', 'Reactor', 'Cargo', 'Dock', 'Med bay'],
  );
  const middle = ([x, y, w, h]) => ({ x: x + w / 2, y: y + h - 14 });
  r.move(1, stations[8]);
  r.move(2, middle(rooms[2]));
  r.move(3, middle(rooms[3]));
  r.move(0, middle(rooms[6]));
  r.tick(2.1);
  assert.equal(r.view(1).players[2].x, undefined);
  assert.equal(r.view(0).watched, false);
  // Only at the screens.
  r.send(2, 'watch');
  assert.equal(r.view(2).watch, false);
  r.send(1, 'watch');
  assert.equal(r.view(1).watch, true);
  assert.ok(r.view(1).players[2].x != null);
  assert.ok(r.view(1).players[0].x != null);
  // No camera in Pumps. Nobody else sees more than before, apart from the light.
  assert.equal(r.view(1).players[3].x, undefined);
  assert.equal(r.view(2).players[0].x, undefined);
  assert.equal(r.view(2).watched, true);
  assert.equal(r.view(2).watch, false);
  // What they are doing, without telling a fake task from a real one.
  r.move(2, stations[2]);
  r.send(2, 'task');
  r.move(0, stations[6]);
  r.send(0, 'task');
  assert.equal(r.view(1).players[2].doing, true);
  assert.equal(r.view(1).players[0].doing, true);
  assert.equal(r.view(1).role, 'crew');
  assert.ok(!JSON.stringify(r.view(1).players).includes('killer'));
  r.send(0, 'exit');
  // A kill in front of a camera.
  r.move(4, { x: stations[6].x + 8, y: stations[6].y });
  r.send(0, 'kill', 4);
  assert.equal(r.view(1).bodies.length, 1);
  assert.equal(r.view(1).flash, 4);
  assert.equal(r.view(3).bodies.length, 0);
  // No power, no picture.
  r.send(0, 'dark');
  assert.equal(r.view(1).players[2].x, undefined);
  assert.equal(r.view(1).bodies.length, 0);
  r.tick(8);
  assert.ok(r.view(1).players[2].x != null);
  // A tunnel hides from cameras too.
  r.move(0, hatches[2]);
  r.send(0, 'hatch', 2);
  assert.equal(r.view(0).inside, 2);
  assert.equal(r.view(1).players[0].x, undefined);
  // A repeated stop changes nothing. Walking away ends it.
  r.send(1, 'walk', 0, 0, 1);
  assert.equal(r.view(1).watch, true);
  r.send(1, 'walk', 0, 1, 2);
  assert.equal(r.view(1).watch, false);
  assert.equal(r.view(2).watched, false);
  assert.equal(r.view(1).players[2].x, undefined);
});
test('The wall of screens shows people move without saying who, to those who can see it', () => {
  const r = room();
  r.begin();
  r.tick(12);
  r.move(1, { x: stations[8].x + 10, y: stations[8].y + 12 });
  r.move(2, { x: 240, y: 285 });
  r.move(3, { x: 60, y: 90 });
  r.move(0, { x: 180, y: 285 });
  r.move(4, { x: 60, y: 160 });
  r.tick(2.1);
  // Aquarium, then the Dock from left to right, whatever their seats. Pumps has no camera.
  assert.deepEqual(
    r.view(1).wall.map((q) => q.slice(0, 3)),
    [
      [0, 60, 90],
      [4, 180, 285],
      [4, 240, 285],
    ],
  );
  assert.equal(r.view(1).players[2].x, undefined);
  assert.equal(r.view(3).wall, null);
  assert.equal(r.view(1).watched, false);
  r.send(0, 'dark');
  assert.equal(r.view(1).wall, null);
});

test('With meetings off nobody can report, call or vote, and the round goes on', () => {
  const r = room();
  r.send(1, 'set', 'meetings', 'off');
  assert.equal(r.view().options.meetings, 'on');
  r.send(0, 'set', 'meetings', 'off');
  r.begin();
  r.tick(12);
  r.move(0, { x: 60, y: 90 });
  r.move(1, { x: 64, y: 90 });
  r.move(2, { x: 68, y: 90 });
  r.send(0, 'kill', 1);
  assert.equal(r.sim.state.members[1].dead, true);
  assert.equal(r.view(2).bodies.length, 1);
  assert.equal(r.view(2).report, -1);
  r.send(2, 'report');
  assert.equal(r.view(2).phase, 'play');
  r.move(2, { x: stations[7].x, y: stations[7].y + 12 });
  assert.equal(r.view(2).call, false);
  r.send(2, 'call');
  assert.equal(r.view(2).phase, 'play');
  assert.equal(r.view(2).vote, null);
  // The body stays where it fell, and the round still ends in the usual way.
  assert.equal(r.sim.state.bodies.length, 1);
  r.tick(20);
  r.move(0, { x: 60, y: 90 });
  r.move(3, { x: 64, y: 90 });
  r.send(0, 'kill', 3);
  r.tick(20);
  r.move(4, { x: 64, y: 90 });
  r.send(0, 'kill', 4);
  assert.equal(r.view(2).final.crew, false);
});

test('Everybody sees what a player wears. Unknown things are refused and nobody changes mid-round.', () => {
  const r = room();
  const santa = ['santa', '', 'santabeard', 'santa', 'sack', 'shark'],
    fairy = ['flowers', 'heart', '', 'fairy', 'fairywings', 'bowl'];
  assert.ok(costumes.flatMap(([, list]) => list).every(([, look]) => wearable([...look, ''])));
  assert.deepEqual(r.view(2).looks[1].slice(0, SHAPE), bare.slice(0, SHAPE));
  r.send(1, 'dress', santa);
  assert.deepEqual(r.view(2).looks[1], santa);
  for (const bad of [
    ['nothing', '', '', '', '', ''],
    ['', '', '', '', '', 'dragon'],
    ['santa'],
    ['__proto__', '', '', '', '', ''],
    ['', '', '', '', '', 'constructor'],
    [1, 2, 3, 4, 5, 6],
    santa.slice(0, 5),
    'santa',
    null,
    [...santa, ''],
  ]) {
    r.send(1, 'dress', bad);
    assert.deepEqual(r.view(2).looks[1], santa);
  }
  r.begin();
  assert.deepEqual(r.view(2).looks[1], santa);
  r.send(1, 'dress', fairy);
  assert.deepEqual(r.view(2).looks[1], santa);
  assert.deepEqual(r.view(1).wears, fairy);
  assert.equal(r.view(2).wears.join(''), '');
  // A replacement worker still knows, and the next round uses the new look.
  const next = conductor();
  next.restore(structuredClone(r.sim.checkpoint()));
  next.update({ players: r.people, reserved: r.people, host: r.people[0] });
  assert.deepEqual(next.snapshot('diver2').looks[1], santa);
  r.update(
    r.people.filter((_, i) => i !== 0),
    r.people.filter((_, i) => i !== 0),
    'diver1',
  );
  assert.equal(r.view(1).phase, 'result');
  r.sim.command('diver1', [r.sim.state.token, 'lobby']);
  assert.deepEqual(r.view(2).looks[0], fairy);
});

test('Whoever does not choose a character is given one, and nobody twice while others are free.', () => {
  const names = Object.keys(slots[SHAPE]);
  assert.equal(names.length, 8);
  const r = room(8),
    who = (viewer = 0) => r.view(viewer).looks.map((look) => look[SHAPE]);
  assert.deepEqual([...who()].sort(), [...names].sort());
  // What the player asked for stays "random", so their own browser has nothing to correct.
  assert.deepEqual(r.view(3).wears, bare);
  const pick = (i, name) =>
    r.send(
      i,
      'dress',
      bare.map((_, n) => (n === SHAPE ? name : '')),
    );
  // Two people may want the same one.
  pick(1, 'crab');
  pick(2, 'crab');
  assert.deepEqual([who()[1], who()[2]], ['crab', 'crab']);
  // Clothes do not change who somebody is.
  const before = who()[4];
  r.send(4, 'dress', ['santa', '', '', 'santa', '', '']);
  assert.equal(who()[4], before);
  // Back to random: one that is free, not the crab again.
  pick(1, '');
  assert.ok(names.includes(who()[1]) && who()[1] !== 'crab');
  assert.equal(new Set(who().filter((_, i) => i !== 2)).size, 7);
  // Also when everybody else has all the others, and when it was theirs alone.
  for (const name of names) {
    pick(7, name);
    pick(7, '');
    assert.notEqual(who()[7], name);
  }
  const lobby = who(5);
  r.begin();
  assert.deepEqual(who(5), lobby);
  // In a round everybody stays who they are.
  pick(5, 'crab');
  assert.deepEqual(who(6), lobby);
});

test('A replacement worker keeps every character, also from before there were any.', () => {
  const r = room();
  r.send(1, 'dress', ['', '', '', '', '', 'penguin']);
  r.begin();
  const saved = structuredClone(r.sim.checkpoint()),
    looks = r.view().looks;
  const resume = (checkpoint, random) => {
    const next = conductor({ random });
    next.restore(checkpoint);
    next.update({ players: r.people, reserved: r.people, host: r.people[0] });
    return next;
  };
  const next = resume(structuredClone(saved), () => 0.99);
  assert.deepEqual(next.snapshot('diver0').looks, looks);
  // Sending the same wish again changes nothing.
  next.command('diver0', [next.state.token, 'dress', [...bare]]);
  assert.deepEqual(next.snapshot('diver0').looks, looks);
  for (const p of saved.game.members) {
    p.look = p.look.slice(0, SHAPE);
    delete p.shape;
  }
  const old = resume(saved, () => 0).snapshot('diver0').looks;
  assert.ok(old.every((look) => look.length === slots.length && slots[SHAPE][look[SHAPE]]));
  assert.equal(new Set(old.map((look) => look[SHAPE])).size, 5);
  assert.deepEqual(upgrade(['santa', '', '', '', '']), ['santa', '', '', '', '', '']);
  assert.equal(upgrade(['nothing', '', '', '', '']), null);
  assert.equal(upgrade(undefined), null);
});
test('The first step of a round counts, however long the lobby or the round before took', () => {
  const r = room(3);
  r.tick(75);
  for (let round = 0; round < 2; round++) {
    r.begin();
    for (const p of r.sim.state.members) {
      const { x, y, transition } = p;
      r.send(p.i, 'walk', 0, 1, 1, x, y + 1, transition);
      assert.deepEqual([p.transition, p.y], [transition, y + 1]);
    }
    r.tick(400);
    assert.equal(r.view().phase, 'result');
  }
});
