import test from 'node:test';
import assert from 'node:assert/strict';
import { direction, paintDirections } from '../mosslight/royale/direction.js';
import { pixelScale, playerOptions } from '../mosslight/resolution.js';
import { deck, river } from '../mosslight/island.js';

const actor = (index = 0) => ({
  x: 0,
  z: 0,
  y: 2,
  index,
  team: index,
  mount: -1,
  move: true,
  grounded: true,
  bag: [{ id: 1 }],
  slot: 0,
});
function sample() {
  const p = actor(),
    a = actor(1),
    f = { island: true, visible: () => true };
  const calls = [];
  const sounds = {};
  for (const key of ['step', 'shot', 'breath']) sounds[key] = (...args) => calls.push([key, ...args]);
  const m = direction(sounds);
  const hear = (now = 0, shot = false, yaw = 0) => m.hear(a, p, f, yaw, shot, now, 0.18);
  return { a, p, f, calls, hear, m };
}

test('Moving feet have stereo direction. Pushing against a wall and distant steps stay quiet', () => {
  const { a, calls, hear, m } = sample();
  for (let n = 0; n < 40; n++) hear();
  assert.equal(calls.length, 0);
  a.x = 2.3;
  hear(1);
  assert.equal(calls[0][0], 'step');
  assert.equal(calls[0][2], 1);
  assert.equal(calls[0][3], 'grass');
  const cue = m.cues[1];
  assert.ok(cue && !cue.shot);
  a.x = 2.45;
  hear(1.05);
  assert.equal(cue.x, 2.3);
  assert.equal(cue.end, 1.51);
  a.x = 22;
  hear(3);
  a.x = 24.4;
  hear(4);
  assert.equal(calls.length, 1);
  m.reset();
  assert.equal(m.cues.length, 0);
});

test('Soft steps, friends, gliding and changing seats do not reveal a player', () => {
  for (const alter of [{ crouch: true }, { team: 0 }, { grounded: false }, { chute: true }, { mount: 0 }]) {
    const { a, calls, hear, m } = sample();
    Object.assign(a, alter);
    hear();
    a.x = 2.36;
    hear(1);
    assert.equal(m.cues.length, 0);
    if (!a.grounded || a.chute || a.mount === 0) assert.equal(calls.length, 0);
  }
  const { a, p, f, calls, m } = sample();
  m.hear(a, p, f, 0, false, 0, 0.18);
  m.hear({ ...a, x: 2.5 }, p, f, 0, false, 1, 0.18);
  assert.equal(calls.length, 0);
});

test('Timber, swimming and sliding use distinct contact effects', () => {
  for (const surface of ['wood', 'water', 'slide']) {
    const { a, p, hear, calls } = sample();
    p.z = a.z = 29;
    p.y = a.y = deck(river(29), 29);
    p.x = a.x = river(29) - 4.5;
    a.swim = surface === 'water';
    a.slide = surface === 'slide';
    hear();
    a.x += 2;
    hear(0.18);
    a.x += 2.5;
    a.y = deck(a.x, a.z);
    hear(0.36);
    assert.ok(calls.some((c) => c[3] === surface));
  }
});

test('Shots pan with the listener and are muffled by cover. A step does not erase a shot', () => {
  const { a, p, f, calls, hear, m } = sample();
  a.x = -3;
  hear(0, true);
  assert.equal(calls[0][0], 'shot');
  assert.equal(calls[0][3], -1);
  f.visible = () => false;
  hear(0.2, true, Math.PI);
  assert.ok(calls[1][2] < calls[0][2]);
  assert.equal(calls[1][3], 1);
  a.x = -5.4;
  hear(0.4);
  assert.equal(m.cues[1].shot, true);
  assert.equal(m.cues[1].x, -3);
  let count = 0;
  const c = {
    save() {},
    restore() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    fill() {
      count++;
    },
  };
  p.yaw = -Math.PI * 0.5;
  paintDirections(c, m.cues, p, 0.5);
  assert.equal(count, 1);
  p.yaw = Math.PI * 0.5;
  paintDirections(c, m.cues, p, 0.5);
  assert.equal(count, 3);
  paintDirections(c, m.cues, p, 2);
  assert.equal(count, 3);
  a.mount = 2;
  hear(3, true);
  assert.equal(calls.at(-1)[0], 'breath');
  const near = actor(2);
  m.hear(a, near, f, 0, false, 4, 0.18);
  assert.equal(m.cues.length, 0);
});

test('Device graphics, sound indicators and look speed are validated, saved locally and independent of rooms', () => {
  let saved = { speed: 12, cues: [], graphics: 1 };
  const game = {
    readMosslightOptions: () => saved,
    saveMosslightOptions: (data) => {
      saved = data;
    },
  };
  let opts = playerOptions(game);
  assert.equal(opts.preset, 1);
  assert.equal(opts.sensitivity, 1);
  assert.ok(opts.hints);
  assert.equal(opts.cycle('graphics'), 'Performance');
  assert.equal(opts.cycle('speed'), 'High');
  assert.equal(opts.cycle('cues'), 'Off');
  opts = playerOptions(game);
  assert.equal(opts.preset, 2);
  assert.equal(opts.sensitivity, 1.35);
  assert.ok(!opts.hints);
  assert.equal(opts.cycle('graphics'), 'Auto');
  assert.equal(playerOptions({}).label('graphics'), 'Auto');
  for (const preset of [0, 1, 2]) {
    const pixels = 3840 * 2160;
    const r = pixelScale(preset, 0.91, 3840, 2160, 2);
    assert.ok(r > 0 && r * r * pixels <= 3200001);
  }
  assert.equal(pixelScale(0, 0.76, 980, 550, 1), 0.76);
  assert.equal(pixelScale(1, 0.76, 980, 550, 1), 1.5);
  assert.equal(pixelScale(2, 0.76, 980, 550, 1), 0.62);
});

import * as T from 'three';
import { ranger, rangerDetail, weapon } from '../mosslight/royale/ranger.js';

function triangles(root) {
  let count = 0;
  root.traverseVisible((o) => {
    if (o.geometry) count += o.geometry.attributes.position.count / 3;
  });
  return count;
}
test('A distant ranger preserves muzzle position and animation while switching meshes independently', () => {
  const root = new T.Group();
  const a = ranger(root, 0);
  const p = {
    ...actor(),
    yaw: 0,
    pitch: 0,
    hp: 100,
    move: false,
    bag: [{ id: 0 }, { id: 1 }],
    vx: 0,
    vz: 0,
  };
  const frame = (distant = false) => a.update(p, 0, 1, 0, false, distant);
  frame();
  const muzzle = a.tip(),
    head = a.head;
  const full = triangles(root);
  frame(true);
  assert.ok(triangles(root) < full * 0.52);
  assert.equal(head, a.head);
  assert.ok(muzzle.distanceTo(a.tip()) < 1e-6);
  p.slot = 1;
  frame(true);
  const simple = triangles(root);
  const tip = a.tip();
  frame();
  assert.ok(simple < triangles(root) * 0.52);
  assert.ok(tip.distanceTo(a.tip()) < 1e-6);
  p.slot = 0;
  frame();
  assert.equal(triangles(root), full);
  const one = weapon(0),
    two = weapon(0);
  const original = triangles(one);
  rangerDetail(one, true);
  assert.ok(triangles(one) < original * 0.6);
  assert.equal(triangles(two), original);
  rangerDetail(one, false);
  assert.equal(triangles(one), original);
});

import { triggerFeedback } from '../mosslight/royale/direction.js';
test('Local flash and recoil are immediate and a confirmation cannot repeat the shot', () => {
  const cue = triggerFeedback();
  const me = { ...actor(), id: 'me', bag: [{ id: 0, ammo: 2 }], hp: 100, shots: 4 };
  assert.ok(cue(me, 1, true, false));
  assert.equal(me.shots, 4);
  assert.equal(me.bag[0].ammo, 2);
  assert.equal(cue(me, 1.015, true, false), false);
  me.shots++;
  assert.equal(cue(me, 1.103, false, true), false);
  me.shots++;
  assert.ok(cue(me, 1.23, false, true));
  assert.ok(cue(me, 1.49, true, false));
  me.shots += 2;
  assert.ok(cue(me, 1.75, false, true), 'a later burst is still audible after a lost frame');
  assert.ok(cue(me, 2, true, false));
  assert.ok(cue(me, 2.52, true, false), 'rejected input expires');
  assert.ok(cue({ ...me, id: 'new', shots: me.shots + 1 }, 2.63, false, true));
  for (const change of [
    { chute: true },
    { cool: 0.08 },
    { mount: 0 },
    { reload: 1 },
    { heal: 0.5 },
    { cut: 0.25 },
    { hp: 0 },
    { bag: [{ id: 0, ammo: 0 }] },
  ]) {
    assert.equal(cue({ ...me, ...change }, 3, true, false), false);
  }
});
