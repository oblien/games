// The player's side: prediction, events, the Frame. What you see at once must be what the host decides a moment later.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KIND, MOVER, ask, healthy, open, person, run } from './core-kit.mjs';
import { ACTS, EVENTS, FORMS, POSES } from '../../src/core/wire.js';
import { BLASTERS, HIDER, KINDS } from '../../src/core/tables.js';
import { yawTo } from '../../src/core/math.js';

const complaints = [];
console.error = (...a) => complaints.push(a.map((v) => v?.stack ?? String(v)).join(' '));
console.warn = console.error;
test.afterEach(() => assert.deepEqual(complaints.splice(0), []));

const cat0 = (g, p) => { const c = g.cat(p.frame.me.seat); return [c?.role, c?.kind, c?.body, c?.left]; };
const until = async (room, list, fn, ms, what = String(fn)) => assert.ok(await run(room, list, ms, () => !fn()), 'waited ' + ms / 1000 + ' s for ' + what);
const step = (p, controls) => (p.think = () => { p.think = null; return controls; });
const still = { move: { x: 0, y: 0, mag: 0 }, look: { dx: 0, dy: 0 } };
/** Two or three people in the hunt, bots asleep. hider and hunter are guests when there are enough */
async function hunt(options = {}, seats = 3) {
  const { room, list } = await open({ seats, latency: 60, jitter: 20, ...options }), [a] = list;
  await run(room, list, 300);
  await ask(room, a, 'start');
  await until(room, list, () => a.frame.match.phase === 'hide', 12000);
  for (let n = 0; n < 8; n++) {
    a.qa.phase('hunt');
    a.qa.calm();
    await run(room, list, 900);
    const hider = list.find((p) => p !== a && p.frame.me.role === 'hider'), hunter = list.find((p) => p !== a && p.frame.me.role === 'patrol');
    if (hider && hunter) return { room, list, a, hider, hunter, g: a.net.state.game };
    a.qa.phase('role');
    await run(room, list, 600);
  }
  throw Error('no guest hunts another guest');
}

test('thirty seconds of running, hiding and shooting: both sides agree, corrections stay small', async () => {
  const { room, list } = await open({ seats: 3, latency: 90, jitter: 40, loss: 0.05 }), [a, b, c] = list;
  list.forEach((p, i) => (p.think = person(60 + i)));
  await run(room, list, 400);
  await ask(room, a, 'start');
  await until(room, list, () => a.frame.match.phase === 'hide', 12000);
  a.qa.phase('hunt');
  await run(room, list, 1500);
  const seen = new Map(list.map((p) => [p, 0])), jumps = [], stats = a.rules.stats;
  const before = stats.corrections;
  await run(room, list, 30000, () => {
    for (const p of [b, c]) {
      const own = p.client.debug();
      for (const [clock, far] of own.corrections) if (clock > seen.get(p)) {
        seen.set(p, clock);
        jumps.push([p.frame.me.role, far]);
      }
    }
  });
  // Swats, warps after a swap and falling riders are decisions of the host, not mistakes. Walking must never cause one.
  assert.ok(stats.corrections - before <= 1, stats.corrections - before + ' poses refused, last ' + JSON.stringify(stats.last));
  for (const p of [b, c]) p.think = () => still;
  await run(room, list, 1500);
  for (const p of [b, c]) {
    const h = a.net.state.game.cat(p.frame.me.seat).body, m = p.frame.me;
    assert.ok(Math.hypot(h.x - m.x, h.y - m.y, h.z - m.z) < 0.06, m.role + ' ' + JSON.stringify([h.x, h.y, h.z, m.x, m.y, m.z]));
  }
  healthy(room, list);
});

test('become and lock are there at once, and the host agrees', async () => {
  const { room, list } = await open({ seats: 2, latency: 120, jitter: 30 }), [a, b] = list;
  await run(room, list, 400);
  await ask(room, a, 'start');
  await until(room, list, () => b.frame.match.phase === 'hide', 12000);
  a.qa.calm();
  const p = [a, b].find((x) => x.frame.me.role === 'hider' && x === b) ?? (a.qa.phase('role'), await until(room, list, () => b.frame.me.role === 'hider' && b.frame.match.phase === 'hide', 12000), b);
  const g = a.net.state.game, q = g.props.find((v) => KINDS[v.kind].cls === 'medium' && v.on < 0 && g.r.open[v.zone] && !g.loaded(v.id));
  const spot = g.freeSpot(q.x, q.z, q.y, { from: 1.1, reach: 2 });
  a.qa.place(p.frame.me.seat, { x: spot.x, z: spot.z, yaw: (yawTo(q.x - spot.x, q.z - spot.z) * 180) / Math.PI });
  await run(room, list, 900);
  p.client.face(yawTo(q.x - spot.x, q.z - spot.z), -0.2);
  await run(room, list, 100);
  assert.ok(p.frame.me.target?.ok, JSON.stringify([p.frame.me.target, p.frame.me, cat0(g, p), q]));
  const kind = p.frame.me.target.kind;
  step(p, { ...still, main: true });
  p.events.length = 0;
  await run(room, list, 40);
  assert.equal(p.frame.me.kind, kind, 'one picture later');
  assert.equal(g.cat(p.frame.me.seat).kind, -1, 'the host has not even heard of it');
  await run(room, list, 900);
  const cat = g.cat(p.frame.me.seat);
  assert.deepEqual([cat.kind, cat.mover], [kind, p.frame.me.mover]);
  assert.equal(p.events.filter((e) => e.type === 'poof' && e.to === kind && Math.hypot(e.at[0] - cat.body.x, e.at[2] - cat.body.z) < 1).length, 1, 'one poof, not two');
  assert.ok(p.frame.me.fit && p.frame.me.fit.paws >= 0);
  // Walk to a legal place, then lock: exactly there, on every screen.
  const free = g.space.settle(kind, spot.x, spot.y, spot.z, 0, { skip: MOVER + cat.mover, reach: 2.4 });
  a.qa.place(p.frame.me.seat, { x: free.x, z: free.z, yaw: 0 });
  await run(room, list, 700);
  step(p, { ...still, lock: true });
  await run(room, list, 40);
  assert.equal(p.frame.me.locked, true);
  const mine = { ...p.frame.me };
  await run(room, list, 1000);
  assert.ok(cat.locked);
  assert.ok(Math.hypot(cat.body.x - mine.x, cat.body.z - mine.z) < 0.02);
  const other = list.find((x) => x !== p).frame.movers.find((m) => m.id === cat.mover);
  if (other) assert.ok(Math.hypot(other.x - cat.body.x, other.z - cat.body.z) < 0.02);
  healthy(room, list);
});

test('a refused swap is undone', async () => {
  const { room, list, hider, g } = await hunt(), cat = g.cat(hider.frame.me.seat);
  cat.lastHit = g.time;
  cat.left.become = 0;
  // The screen believes it has charges because the news is still on its way.
  hider.controls = { ...still };
  const kind = cat.kind, near = g.props.filter((q) => q.kind !== kind && !q.hook).map((q) => [Math.hypot(q.x - cat.body.x, q.z - cat.body.z), q]).sort((x, y) => x[0] - y[0])[0][1];
  hider.net.press('become', { target: near.id });
  await run(room, list, 700);
  assert.ok(hider.events.some((e) => e.type === 'you.no' && e.action === 'become'));
  assert.equal(hider.frame.me.kind, kind);
  healthy(room, list);
});

test('your own shot: water at once, verdict later, the hider hears and bolts', async () => {
  const { room, list, a, hider, hunter, g } = await hunt(), h = g.cat(hider.frame.me.seat), p = g.cat(hunter.frame.me.seat);
  a.qa.dress(h.seat, 'barrel');
  await run(room, list, 500);
  // A free line of fire
  let at = null;
  for (let i = 0; i < 80 && !at; i++) {
    const s = g.freeSpot(h.body.x, h.body.z, h.body.y, { from: 1.8, reach: 3.4, turn: i * 0.31 }), d = Math.hypot(h.body.x - s.x, h.body.z - s.z), dir = [(h.body.x - s.x) / d, (h.body.z - s.z) / d], y = s.y + 0.74, aim = (h.body.y + KIND.barrel.h * 0.5 - y) / d, l = Math.hypot(1, aim);
    if (d > 1.5 && g.space.ray(s.x, y, s.z, dir[0] / l, aim / l, dir[1] / l, 8, { radius: 0.3 }).id === MOVER + h.mover) at = { ...s, yaw: yawTo(dir[0], dir[1]), pitch: Math.atan(aim) };
  }
  if (!at) return; // this room has no free line, the rules test covers the hit itself
  a.qa.place(p.seat, { x: at.x, z: at.z, yaw: (at.yaw * 180) / Math.PI });
  await run(room, list, 800);
  // Aim over the shoulder: turn until the crosshair rests on the barrel.
  for (let n = 0; n < 6; n++) {
    const c = hunter.frame.camera, k = c.boom, fx = -Math.sin(c.yaw) * Math.cos(c.pitch), fz = -Math.cos(c.yaw) * Math.cos(c.pitch), ox = c.x + fx * k, oy = c.y + Math.sin(c.pitch) * k, oz = c.z + fz * k;
    hunter.client.face(yawTo(h.body.x - ox, h.body.z - oz), Math.atan2(h.body.y + 0.36 - oy, Math.hypot(h.body.x - ox, h.body.z - oz)));
    await run(room, list, 40);
  }
  hunter.events.length = hider.events.length = 0;
  step(hunter, { ...still, main: true, mainHeld: true });
  await run(room, list, 40);
  const shot = hunter.events.find((e) => e.type === 'shot');
  assert.ok(shot && shot.sure === 0 && shot.s === hunter.frame.me.seat);
  assert.equal(hunter.frame.me.tank, BLASTERS[p.blaster].tank - 1);
  await run(room, list, 900);
  const verdict = hunter.events.filter((e) => e.type === 'verdict');
  assert.equal(verdict.length, 1);
  assert.equal(verdict[0].q, shot.q);
  assert.equal(hunter.events.filter((e) => e.type === 'shot' && e.s === shot.s).length, 1, 'the echo is not drawn again');
  assert.deepEqual(verdict[0].to.map((v) => v.map((x) => Math.round(x * 4))), shot.to.map((v) => v.map((x) => Math.round(x * 4))), 'the same spray');
  assert.equal(verdict[0].target, MOVER + h.mover);
  assert.ok(verdict[0].soak >= 25 && !verdict[0].back);
  assert.ok(hider.events.some((e) => e.type === 'you.hit' && e.by === p.seat));
  assert.equal(hider.frame.me.locked, false, 'legs decide faster than heads');
  assert.ok(hider.frame.me.dry < 1 && hider.frame.me.dry > 0.5);
  assert.ok(hider.events.some((e) => e.type === 'shot' && e.sure === undefined), 'everybody else sees the water when the picture gets there');
  healthy(room, list);
});

test('the Patrol sees nobody while they hide, and never who is who', async () => {
  const { room, list } = await open({ seats: 4, latency: 60, jitter: 20 }), [a] = list;
  list.forEach((p, i) => (p.think = person(80 + i)));
  await run(room, list, 400);
  await ask(room, a, 'start');
  let hides = 0, hunts = 0;
  const check = () => {
    for (const p of list) {
      const f = p.frame;
      if (f.me.role !== 'patrol') continue;
      assert.equal(f.crew.size, 0);
      if (f.match.phase === 'hide') {
        hides++;
        assert.equal(f.movers.length, 0);
        assert.ok(f.actors.every((x) => x.me), 'alone with the furniture');
        assert.equal(f.moved.size, 0);
      } else if (f.match.phase === 'hunt') {
        hunts++;
        for (const m of f.movers) {
          assert.deepEqual(Object.keys(m).sort(), ['act', 'color', 'id', 'kind', 'me', 'speed', 'x', 'y', 'yaw', 'z']);
          assert.equal(m.me, false);
        }
        for (const x of f.actors) if (x.form === 'cat') assert.equal(x.name, null);
        assert.ok(f.actors.every((x) => x.form !== 'ghost'), 'ghosts are for the others');
      }
    }
  };
  await until(room, list, () => (check(), a.frame.match.phase === 'hunt'), 40000);
  await run(room, list, 12000, () => (check(), true));
  assert.ok(hides > 100 && hunts > 100);
  healthy(room, list);
});

test('every Frame is complete: known events, poses and acts, numbers everywhere', async () => {
  const { room, list } = await open({ seats: 3, latency: 60, jitter: 20 }), [a] = list, types = new Set();
  list.forEach((p, i) => (p.think = person(100 + i)));
  const finite = (o, keys, what) => { for (const k of keys) assert.ok(Number.isFinite(o[k]), what + '.' + k + ' = ' + o[k]); };
  const check = () => {
    for (const p of list) {
      const f = p.frame;
      finite(f, ['dt', 'clock', 'time'], 'frame');
      finite(f.camera, ['x', 'y', 'z', 'yaw', 'pitch', 'fov', 'boom'], 'camera');
      finite(f.me, ['x', 'y', 'z', 'yaw', 'lookYaw', 'lookPitch', 'dry', 'nerve', 'soaked', 'watched', 'danger', 'tank', 'tankMax', 'reload', 'energy', 'taunt'], 'me');
      finite(f.match, ['left', 'total', 'round', 'rounds', 'hiders', 'hidersMax'], 'match');
      for (const x of f.actors) {
        finite(x, ['x', 'y', 'z', 'yaw', 'pitch', 'speed', 'alpha'], 'actor');
        assert.ok(POSES.includes(x.pose) && FORMS.includes(x.form) && x.looks.length === 8, JSON.stringify(x));
      }
      for (const m of f.movers) {
        finite(m, ['x', 'y', 'z', 'yaw', 'speed', 'kind', 'color'], 'mover');
        assert.ok(ACTS.includes(m.act) && KINDS[m.kind]);
      }
      for (const e of f.events) {
        types.add(e.type);
        assert.ok(e.type in EVENTS, 'unknown event ' + e.type);
        assert.ok(Number.isFinite(e.time));
      }
      for (const [name, t] of Object.entries(f.me.tools)) assert.ok(typeof t.show === 'boolean' && Number.isFinite(t.wait) && t.wait >= 0 && Number.isFinite(t.left), name + JSON.stringify(t));
    }
    return true;
  };
  await run(room, list, 5000, check);
  await ask(room, a, 'start');
  await until(room, list, () => (check(), a.frame.match.phase === 'hide'), 12000);
  await run(room, list, 7000, check);
  a.qa.phase('hunt');
  await run(room, list, 30000, check);
  a.qa.phase('tail');
  await run(room, list, 6000, check);
  a.qa.phase('score');
  await run(room, list, 2500, check);
  a.qa.phase('podium');
  await run(room, list, 2000, check);
  assert.equal(list[1].frame.match.phase, 'podium');
  for (const name of ['shot', 'verdict', 'poof', 'settle', 'phase', 'taunt', 'caught', 'tail', 'over']) assert.ok(types.has(name), name + ' never happened, only ' + [...types]);
  healthy(room, list);
});

test('jump, jump: the wings open on the own screen first and the host lets them', async () => {
  const { room, list, a, hider, g } = await hunt(), seat = hider.frame.me.seat, y = g.layout.yard, cat = g.cat(seat);
  const free = g.freeSpot(y.x, y.z, y.y);
  if (!g.shut(free.x, free.z)) a.qa.place(seat, { x: free.x, z: free.z });
  a.qa.dress(seat, 'stool');
  await run(room, list, 800);
  step(hider, { ...still, jump: true, jumpHeld: true });
  await run(room, list, 40);
  assert.equal(hider.frame.me.locked, false, 'the first jump sets free');
  await run(room, list, 500);
  let top = -9;
  for (let n = 0; n < 60; n++) {
    hider.think = () => ({ ...still, move: { x: 0, y: -1, mag: 1 }, jump: n === 0 || n === 12, jumpHeld: true });
    await run(room, list, 33);
    top = Math.max(top, hider.frame.me.y);
  }
  assert.equal(hider.frame.me.kind, -1, 'a cat again');
  assert.equal(cat.kind, -1);
  assert.ok(top - free.y > 1.2, 'wings carry it up: ' + (top - free.y));
  hider.think = () => still;
  await run(room, list, 2500);
  assert.ok(Math.hypot(cat.body.x - hider.frame.me.x, cat.body.z - hider.frame.me.z) < 0.06);
  assert.ok(a.rules.stats.corrections <= 1, JSON.stringify(a.rules.stats.last));
  assert.ok(HIDER.burst.glide > 1);
  healthy(room, list);
});
