// Bodies without a screen: clips, act table, feet, chickens, hats. node --test test/fighters.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { CLASSES, CLASS_IDS } from '../src/data/classes.js';
import { BOONS } from '../src/data/boons.js';
import { HAT_IDS } from '../src/data/awards.js';
import { FLINCH, moveOf, MOVES, STANCE } from '../src/fighters/acts.js';
import { Animator } from '../src/fighters/animator.js';
import { Bird } from '../src/fighters/chicken.js';
import { decodeClips, POSE_SIZE, samplePose } from '../src/fighters/clips.js';
import { Cloth } from '../src/fighters/cloth.js';
import { hatGeometry } from '../src/fighters/hats.js';
import { ELSEWHERE, PROP_LOOKS } from '../src/fighters/props.js';
import { Rig } from '../src/fighters/rig.js';
import { ACTS } from '../src/protocol.js';

const file = (name) => readFileSync(new URL('../art/export/fighters/' + name, import.meta.url)), bin = file('clips.bin');
const lib = decodeClips(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length), JSON.parse(file('clips.json')));
const stage = (cls) => {
  const model = CLASSES[cls].model, rig = new Rig(lib.classes[model].bones), body = new Animator(model, lib, rig), cloth = new Cloth(body, lib.classes[model]);
  const view = { x: 0, y: 0, z: 0, yaw: 0, grounded: true, dead: false, stunned: false, stealth: false, window: null, hover: false };
  /** Runs for some seconds. each(dt) moves the view. Returns the worst numbers. */
  const run = (seconds, each = () => {}) => {
    let slip = 0, jump = 0, low = 9, old = null;
    const head = rig.index.head * 3, { wp, wq } = body.pose;
    for (let i = 0; i < seconds * 60; i++) {
      each(1 / 60, i / 60);
      body.update(1 / 60, view, { x: 3, y: 1.5, z: 6 });
      cloth.update(1 / 60, body.jumped);
      assert.ok(wp.every(Number.isFinite) && wq.every(Number.isFinite), cls + ': numbers stay finite');
      if (old) jump = Math.max(jump, Math.hypot(wp[head] - old[0], wp[head + 1] - old[1], wp[head + 2] - old[2]));
      old = [wp[head], wp[head + 1], wp[head + 2]];
      slip = Math.max(slip, body.slip);
      low = Math.min(low, wp[rig.index.ball_l * 3 + 1], wp[rig.index.ball_r * 3 + 1]);
    }
    return { slip, jump, low };
  };
  return { rig, body, cloth, view, run };
};

test('clips decode to unit quaternions and sane hips', () => {
  const pose = new Float32Array(POSE_SIZE);
  let n = 0;
  for (const cls of CLASS_IDS)
    for (const name of lib.names(CLASSES[cls].model)) {
      const clip = lib.get(CLASSES[cls].model, name);
      n++;
      assert.ok(clip.dur > 0 && clip.n > 1, name);
      for (const t of [0, clip.dur * 0.37, clip.dur]) {
        samplePose(clip, t, pose);
        assert.ok(pose[1] > 0.02 && pose[1] < 2.5, `${cls} ${name}: hips at ${pose[1]}`);
        for (let i = 3; i < POSE_SIZE; i += 4) assert.ok(Math.abs(Math.hypot(pose[i], pose[i + 1], pose[i + 2], pose[i + 3]) - 1) < 1e-3, name);
      }
    }
  assert.ok(n > 200, n + ' clips');
});

test('every act of every class has a move, and its clips exist', () => {
  for (const cls of CLASS_IDS) {
    assert.deepEqual(Object.keys(MOVES[cls]), ACTS);
    const has = (name) => lib.get(CLASSES[cls].model, name);
    for (const act of ACTS) {
      const m = moveOf(cls, act);
      assert.ok(m.mode || m.clip || m.rush || m.air, `${cls} ${act} does something`);
      for (const name of [m.clip, m.by, m.then]) if (name) assert.ok(has(name), `${cls} ${act}: clip ${name}`);
      if (m.clip && m.hit > 0 && !m.loop) assert.ok(has(m.clip).hitAt > 0, `${cls} ${act}: ${m.clip} has a moment of the blow`);
    }
    for (const name of [STANCE[cls] + '_idle', STANCE.unarmed + '_idle', STANCE.unarmed + '_run', FLINCH.light, FLINCH.heavy, 'block_hit', 'intro', 'rest', 'knockdown', 'death', 'stun_loop', 'avvaepning_hit']) assert.ok(has(name), `${cls}: ${name}`);
  }
});

test('the blow of an action lands when the rules say so', () => {
  for (const cls of CLASS_IDS)
    for (const act of ['strike1', 'strike2', 'strike3', 'mark', 'smash', 'hush', 'ult']) {
      const { body, run } = stage(cls), m = moveOf(cls, act);
      run(0.3);
      const playing = body.play(m.clip, { hitIn: Math.max(0.03, m.hit), full: m.full });
      let at = null;
      run(0.7, (dt, t) => {
        if (at === null && body.act === playing && playing.t >= playing.hit - 1e-6) at = t;
      });
      assert.ok(at !== null && Math.abs(at - m.hit) < 0.05, `${cls} ${act}: lands after ${at}, wanted ${m.hit}`);
    }
});

test('feet stand still while they carry the body, nothing pops', () => {
  for (const cls of CLASS_IDS) {
    const { body, view, run } = stage(cls), v = CLASSES[cls].speed;
    const worst = [
      run(0.5), run(1.2, (dt) => (view.z += v * dt)), run(1.2, (dt) => (view.x += v * dt)), run(1, (dt) => (view.z -= v * 0.65 * dt)), run(0.6),
      run(1, (dt, t) => ((view.yaw += dt * 2.5), (view.x += Math.sin(view.yaw) * v * dt), (view.z += Math.cos(view.yaw) * v * dt))),
      (body.play('attack_1', { hitIn: 0.12 }), run(1, (dt) => (view.z += v * 0.9 * dt))), (body.impulse(1, 1), run(0.4)), ((view.stunned = true), run(0.7)), ((view.stunned = false), run(0.5)),
    ];
    const slip = Math.max(...worst.map((w) => w.slip)), jump = Math.max(...worst.map((w) => w.jump)), low = Math.min(...worst.map((w) => w.low));
    assert.ok(slip < 0.045, `${cls}: a standing foot moves ${slip.toFixed(3)} m in a frame`);
    assert.ok(jump < 0.2, `${cls}: the head jumps ${jump.toFixed(3)} m in a frame`);
    assert.ok(low > -0.02, `${cls}: a foot is ${low.toFixed(3)} m under the floor`);
  }
});

test('knock down, get up, fall, come back, dash', () => {
  for (const cls of CLASS_IDS) {
    const { body, view, run } = stage(cls), head = body.rig.index.head * 3 + 1;
    run(0.3);
    const standing = body.pose.wp[head];
    body.fly(0.4);
    run(0.75, (dt, t) => {
      const k = t / 0.4;
      view.x += k < 1 ? 9 * dt : 0;
      view.y = k < 1 ? 3.6 * k * (1 - k) : 0;
      view.grounded = view.y < 0.05;
    });
    assert.ok(body.pose.wp[head] < standing * 0.6, `${cls} lies down: ${body.pose.wp[head].toFixed(2)} of ${standing.toFixed(2)}`);
    run(1.4);
    assert.ok(body.pose.wp[head] > standing * 0.85, cls + ' got up');
    view.dead = true;
    run(2.2);
    assert.ok(body.pose.wp[head] < standing * 0.6, `${cls} fell: ${body.pose.wp[head].toFixed(2)}`);
    view.dead = false;
    body.first = true;
    run(0.5);
    assert.ok(body.pose.wp[head] > standing * 0.85, cls + ' is back');
    body.chargeT = 0.4;
    run(0.4, (dt) => (view.z += 24 * dt));
    assert.equal(body.style, 'charge');
  }
});

test('chickens keep their shape in every act', () => {
  const bird = new Bird();
  for (const act of ACTS)
    for (let i = 0; i < 40; i++) {
      bird.update(1 / 60, { x: 1, y: act === 'dizzy' && i < 20 ? 1 : 0, z: 2, yaw: 1, speed: i % 9, act, t: i / 60, panic: i % 2 === 0 });
      assert.ok(bird.skeleton.boneMatrices.every((v) => Number.isFinite(v) && Math.abs(v) < 4), act);
    }
  bird.dispose();
});

test('every hat and every boon has a look', () => {
  for (const id of HAT_IDS) if (id !== 'none') assert.ok(hatGeometry(id).attributes.position.count > 100, id);
  assert.ok(hatGeometry('king') && hatGeometry('none') === null);
  for (const boon of BOONS) if (boon.look) assert.ok(PROP_LOOKS.includes(boon.look) || ELSEWHERE.includes(boon.look), boon.id + ' looks like ' + boon.look);
});
