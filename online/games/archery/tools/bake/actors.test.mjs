// Node tests for the archers and their hats. Run: node --test tools/bake/actors.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as THREE from 'three';
import { ACT, CFG, FLAG } from '../../src/config.js';
import { HATS } from '../../src/data/hats.js';
import { HEROES } from '../../src/data/heroes.js';
import { getMap } from '../../src/data/maps.js';
import { HatField } from '../../src/view/actors/hats/field.js';
import { buildHat, MODELS } from '../../src/view/actors/hats/models.js';
import { newPose, Tower } from '../../src/view/actors/hats/tower.js';
import { createRig, Pose } from '../../src/view/actors/pose.js';
import { unpack } from '../../src/view/actors/unpack.js';

const DIR = resolve(import.meta.dirname, '../../art/export/heroes');
const open = (f) => { const b = readFileSync(resolve(DIR, f)); return unpack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rig = createRig(await open('rig.bin'));

// ---- hats
test('every hat has a model of at most 400 triangles and a lighter one', () => {
  assert.deepEqual(Object.keys(MODELS).sort(), HATS.map((h) => h.id).sort());
  for (const h of HATS) for (const detail of [1, 0.5]) {
    const g = buildHat(h.id, detail);
    assert.ok(g.triangles <= 400, `${h.id} ${g.triangles}`);
    assert.ok(g.triangles > 30, h.id);
    assert.ok(g.position.every(Number.isFinite) && g.normal.every(Number.isFinite), h.id);
    assert.ok(g.index.every((i) => i < g.position.length / 3), h.id);
    if (detail === 1) { const far = buildHat(h.id, 0.5); assert.ok(far.triangles <= g.triangles, h.id); }
    let low = 1e9; for (let i = 1; i < g.position.length; i += 3) low = Math.min(low, g.position[i]);
    assert.ok(Math.abs(low) < 0.11, `${h.id} stands on ${low}`);
  }
});

test('a tower never leans more than 35 degrees and never comes apart', () => {
  const t = new Tower(), hats = Array.from({ length: 12 }, (_, i) => ({ k: i, o: 1 })), poses = [], head = { x: 0, y: 1.7, z: 0, ux: 0, uy: 1, uz: 0, yaw: 0 };
  let x = 0, v = 0, most = 0, swing = 0;
  for (let f = 0; f < 1200; f++) {
    v = f % 90 < 45 ? 6.6 : f % 180 < 90 ? 0 : -6.6;
    x += v / 60;
    t.step(1 / 60, x, 0, 12, { rolling: f % 300 < 20 ? 1 : 0 });
    if (f % 200 === 0) t.bump(1);
    t.layout({ ...head, x }, hats, poses);
    for (let i = 1; i < 12; i++) {
      const a = poses[i - 1], b = poses[i], gap = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      assert.ok(gap < CFG.HAT.SIZE * 1.25, `gap ${gap} at hat ${i}`);
      assert.ok(gap > CFG.HAT.SIZE * 0.5, `squeezed ${gap}`);
    }
    const top = poses[11];
    assert.ok(Number.isFinite(top.x + top.y + top.z + top.ux + top.uy));
    most = Math.max(most, Math.atan2(Math.hypot(top.x - x, top.z), top.y - 1.7));
    swing = Math.max(swing, Math.abs(top.x - x));
  }
  assert.ok(most < (36.5 * Math.PI) / 180, `lean ${(most * 180) / Math.PI}`);
  assert.ok(swing > 0.35, `a tower of twelve must swing, only ${swing} m`);
  for (let f = 0; f < 400; f++) t.step(1 / 60, x, 0, 12), t.layout({ ...head, x }, hats, poses);
  assert.ok(Math.abs(poses[11].x - x) < 0.12, 'comes to rest');
});

// ---- where hats are
const base = (o = {}) => ({ n: 1, archers: [], loose: [], stands: [{ team: 0, x: 0, z: 0, open: true, hats: [] }, { team: 1, x: 20, z: 0, open: true, hats: [] }], events: [], ...o });
const archer = (i, hats, x = 5) => ({ i, x, y: 0, z: 0, alive: true, out: false, hats });
function stage() {
  const field = new HatField(), tops = new Map();
  const head = (view) => (slot) => {
    const a = view.archers.find((q) => q.i === slot);
    if (!a) return null;
    const t = tops.get(slot) ?? { poses: [] };
    tops.set(slot, t);
    a.hats.forEach((_, i) => (t.poses[i] = Object.assign(t.poses[i] ?? newPose(), { x: a.x, y: 1.7 + i * CFG.HAT.SIZE, z: a.z })));
    return { hats: a.hats, poses: t.poses, visible: a.alive, chest: { ...newPose(), x: a.x, y: 1.1, z: a.z }, head: { x: a.x, y: 1.7, z: a.z } };
  };
  return { field, run(view, dt = 1 / 60) { field.update(view, dt, head(view)); view.events = []; const seen = field.drawn.slice(0, field.used).map((d) => ({ k: d.k, o: d.o, where: d.where, x: d.pose.x, y: d.pose.y, z: d.pose.z })); for (const d of seen) assert.ok([d.x, d.y, d.z].every(Number.isFinite)); return seen; } };
}
const count = (seen, k, o) => seen.filter((d) => d.k === k && d.o === o).length;

test('defeat: hats leave a head whose picture is late, each one stays visible exactly once', () => {
  const { run } = stage(), hats = [{ k: 1, o: 1 }, { k: 2, o: 2 }, { k: 2, o: 2 }, { k: 3, o: 3 }], v = base({ archers: [archer(1, hats)] });
  for (let i = 0; i < 5; i++) assert.equal(run(v).length, 4);
  // The floor knows first, the head follows 130 ms later
  v.loose = hats.map((h, i) => ({ id: 10 + i, ...h, x: 6 + i, y: 0, z: 1, f: 1, s: 0 }));
  for (let i = 0; i < 90; i++) {
    if (i === 8) v.archers = [{ ...archer(1, []), alive: false }];
    if (i === 40) for (const l of v.loose) l.s = 1;
    const seen = run(v);
    assert.equal(seen.length, 4, `frame ${i}: ${JSON.stringify(seen)}`);
    assert.equal(count(seen, 2, 2), 2);
  }
  assert.ok(run(v).every((d) => d.where === 'floor'));
});

test('grab: floor to head without a gap or a double, whichever message comes first', () => {
  for (const [event, head] of [[0, 8], [8, 8], [4, 12], [8, 4], [3, 1]]) {
    const { run } = stage(), v = base({ archers: [archer(1, [{ k: 5, o: 1 }])], loose: [{ id: 3, k: 7, o: 2, x: 5.5, y: 0, z: 0, f: 2, s: 1 }] });
    for (let i = 0; i < 5; i++) run(v);
    v.loose = [];
    for (let i = 0; i < 60; i++) {
      if (i === event) v.events = [{ name: 'grab', i: 1, k: 7, o: 2, id: 3, n: 2 }];
      if (i === head) v.archers = [archer(1, [{ k: 5, o: 1 }, { k: 7, o: 2 }])];
      const seen = run(v);
      assert.equal(count(seen, 7, 2), 1, `event ${event}, head ${head}, frame ${i}: ${JSON.stringify(seen)}`);
      assert.equal(count(seen, 5, 1), 1);
    }
  }
});

test('bank: head to stand, once, in every order of messages', () => {
  for (const [event, stand, head] of [[8, 0, 8], [0, 6, 8], [8, 0, 12], [10, 0, 6], [8, 14, 4], [2, 14, 10]]) {
    const { run } = stage(), v = base({ archers: [archer(1, [{ k: 5, o: 1 }, { k: 7, o: 2 }], 1.5)] });
    v.stands[0].hats = [[9, 3]];
    for (let i = 0; i < 5; i++) run(v);
    for (let i = 0; i < 80; i++) {
      if (i === event) v.events = [{ name: 'bank', i: 1, t: 0, k: 7, o: 2, n: 2, row: 1 }];
      if (i === stand) v.stands = [{ ...v.stands[0], hats: [[9, 3], [7, 2]] }, v.stands[1]];
      if (i === head) v.archers = [archer(1, [{ k: 5, o: 1 }], 1.5)];
      const seen = run(v);
      assert.ok(count(seen, 7, 2) === 1, `event ${event}, stand ${stand}, head ${head}, frame ${i}: ${JSON.stringify(seen.filter((d) => d.k === 7))}`);
      assert.equal(count(seen, 9, 3), 1);
    }
  }
});

test('rob: stand to head', () => {
  const { run } = stage(), v = base({ archers: [archer(1, [], 1.5)] });
  v.stands[0].hats = [[9, 3], [7, 2]];
  for (let i = 0; i < 5; i++) run(v);
  v.stands = [{ ...v.stands[0], hats: [[9, 3]] }, v.stands[1]];
  for (let i = 0; i < 60; i++) {
    if (i === 8) (v.events = [{ name: 'rob', i: 1, t: 0, k: 7, o: 2, n: 1, row: 1 }]), (v.archers = [archer(1, [{ k: 7, o: 2 }], 1.5)]);
    const seen = run(v);
    assert.equal(count(seen, 7, 2), 1, `frame ${i}: ${JSON.stringify(seen)}`);
  }
});

test('late join and a new round start clean', () => {
  const { run } = stage(), v = base({ archers: [archer(1, [{ k: 5, o: 1 }])], loose: [{ id: 3, k: 7, o: 2, x: 5, y: 0, z: 0, f: 2, s: 0 }] });
  assert.equal(run(v).length, 2);
  v.n = 2;
  v.loose = [];
  assert.equal(run(v).length, 1);
});

// ---- bodies
const still = { x: 3, y: 0, z: -2, yaw: 0.7, pitch: 0, speed: 0, travel: 0, draw: 0, drawTime: 0.45, act: ACT.RUN, actTime: 0, alive: true, flags: FLAG.ALIVE };
function finite(p) { for (const b of p.bones) for (const e of b.matrixWorld.elements) assert.ok(Number.isFinite(e)); }

test('all heroes aim with both hands on the bow', async () => {
  for (const h of HEROES) {
    const p = new Pose(rig, h.id);
    p.setBow((await open(h.id + '.bin')).head.bow);
    for (const pitch of [-0.6, 0, 0.5]) {
      for (let f = 0; f < 90; f++) p.update(1 / 60, { ...still, draw: Math.min(1, f / 30), pitch });
      finite(p);
      assert.ok(p.bow.held && p.bow.flex > 0.95, `${h.id} holds the string, flex ${p.bow.flex}`);
      const hand = new THREE.Vector3().setFromMatrixPosition(p.b.FistL.matrixWorld).lerp(new THREE.Vector3().setFromMatrixPosition(p.b.Fist1L.matrixWorld), 0.84);
      assert.ok(hand.distanceTo(p.bow.nock) < 0.1, `${h.id} pitch ${pitch}: fingers ${hand.distanceTo(p.bow.nock).toFixed(3)} m from the string`);
      const bow = new THREE.Vector3().setFromMatrixPosition(p.prop.matrixWorld), fist = new THREE.Vector3().setFromMatrixPosition(p.b.FistR.matrixWorld);
      assert.ok(bow.distanceTo(fist) < 0.2, `${h.id}: bow ${bow.distanceTo(fist).toFixed(3)} m from the hand`);
      // The arrow points where he aims
      const want = new THREE.Vector3(Math.cos(0.7) * Math.cos(pitch), Math.sin(pitch), Math.sin(0.7) * Math.cos(pitch));
      assert.ok(p.bow.dir.angleTo(want) < 0.02, `${h.id}: arrow ${p.bow.dir.angleTo(want)}`);
      const out = bow.sub(p.root.position).dot(want.setY(0).normalize());
      assert.ok(out > 0.3, `${h.id}: the bow is ${out} m in front`);
      p.revive();
    }
  }
});

test('every state is finite, heads are at the right height, feet on the ground', () => {
  for (const h of HEROES) {
    const p = new Pose(rig, h.id), top = new THREE.Vector3(), up = new THREE.Vector3();
    p.setBow({ rest: [0, -0.15, -0.08], tips: { rest: [[0.3, -0.7, 0], [0.3, 0.7, 0]], bent: [[0.36, -0.55, 0], [0.36, 0.55, 0]] } });
    for (let f = 0; f < 60; f++) p.update(1 / 60, still);
    p.crown(top, up);
    assert.ok(Math.abs(top.y - CFG.BODY_H) < 0.09, `${h.id} is ${top.y.toFixed(3)} m tall`);
    assert.ok(up.y > 0.9);
    const foot = Math.min(...['FootL', 'FootR'].map((n) => new THREE.Vector3().setFromMatrixPosition(p.bones[rig.at[n]].matrixWorld).y));
    assert.ok(foot > -0.02 && foot < 0.25, `${h.id} foot ${foot}`);
    for (const act of Object.values(ACT)) for (const flags of [1, FLAG.ALIVE | FLAG.DIZZY | FLAG.TIPPING]) for (let f = 0; f < 50; f++) {
      if (act === ACT.ROLL && !f) p.roll(1);
      p.update(1 / 60, { ...still, act, actTime: f / 60, flags, speed: 5, travel: 2, teeter: act === 0, draw: f % 20 > 12 ? 0.6 : 0, look: 1, cheer: 1, sulk: 0.5 });
      if (f % 10 === 0) finite(p);
    }
    p.hit(); p.shoot();
    for (let f = 0; f < 100; f++) p.update(1 / 60, { ...still, alive: false });
    finite(p);
    p.crown(top, up);
    assert.ok(top.y < 0.75, `${h.id} lies down, head at ${top.y}`);
    p.revive();
    for (let f = 0; f < 60; f++) p.update(1 / 60, still);
    p.crown(top, up);
    assert.ok(top.y > 1.6, 'stands again');
  }
});

test('running feet do not slide', () => {
  const p = new Pose(rig, 'fox'), a = new THREE.Vector3(), last = {};
  p.setBow({ rest: [0, -0.15, -0.08], tips: { rest: [[0.3, -0.7, 0], [0.3, 0.7, 0]], bent: [[0.36, -0.55, 0], [0.36, 0.55, 0]] } });
  for (const speed of [1.5, 3.6, 6.6]) {
    let x = 0, slide = 0, n = 0;
    const all = [];
    for (let f = 0; f < 240; f++) {
      x += speed / 60;
      p.update(1 / 60, { ...still, x, z: 0, yaw: 0, speed, travel: 0 });
      if (f > 60) for (const s of ['FootL', 'FootR']) {
        a.setFromMatrixPosition(p.bones[rig.at[s]].matrixWorld);
        const l = last[s];
        if (l) all.push([a.y, Math.abs(a.x - l.x) * 60]);
        last[s] = a.clone();
      }
    }
    all.sort((p, q) => p[0] - q[0]);
    for (const [, d] of all.slice(0, all.length * 0.2)) (slide += d), n++;
    console.log(`  ${speed} m/s: a standing foot moves ${(slide / n).toFixed(2)} m/s`);
    assert.ok(slide / n < speed * 0.62, `slides ${slide / n} at ${speed}`);
  }
});

test('eight archers cost little', () => {
  const list = HEROES.map((h) => { const p = new Pose(rig, h.id); p.setBow({ rest: [0, -0.15, -0.08], tips: { rest: [[0.3, -0.7, 0], [0.3, 0.7, 0]], bent: [[0.36, -0.55, 0], [0.36, 0.55, 0]] } }); return p; });
  for (let f = 0; f < 100; f++) list.forEach((p, i) => p.update(1 / 60, { ...still, speed: i, draw: i % 2 }));
  const t = process.cpuUsage();
  for (let f = 0; f < 300; f++) list.forEach((p, i) => p.update(1 / 60, { ...still, speed: i, draw: i % 2 }));
  const ms = process.cpuUsage(t).user / 1000 / 300;
  console.log(`  eight poses: ${ms.toFixed(2)} ms per frame`);
  assert.ok(ms < 6, `${ms} ms`);
});

test('maps are known here', () => assert.ok(getMap('aqueduct')));
