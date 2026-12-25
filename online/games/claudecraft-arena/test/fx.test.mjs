// Effects and camera without a screen: is there a picture for everything, are the numbers sane, does nothing explode in a long fight.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { toWorld } from '../../../shared/input.js';
import { ABILITIES } from '../src/data/abilities.js';
import { CLASS_IDS, CLASSES } from '../src/data/classes.js';
import { MARKS } from '../src/data/marks.js';
import { HUSH } from '../src/data/palette.js';
import { SOURCES } from '../src/data/abilities.js';
import { createMockSession } from '../src/dev/mock.js';
import { EVENTS } from '../src/protocol.js';
import { FIELD } from '../src/data/arenas.js';
import { backRoom, CAMERA, createRig, portraitShare, toFence } from '../src/fx/camera.js';
import { linear, RAMP_IDS, RAMPS } from '../src/fx/colors.js';
import { JUICE, SILENT, SOURCE_LOOK } from '../src/fx/events.js';
import { createFx } from '../src/fx/index.js';
import { MOVES, SHOT_OF, SHOTS } from '../src/fx/moves.js';
import { B, G, H, N, P } from '../src/fx/recipes.js';
import { castShare, ringRadius } from '../src/fx/states.js';

const MARK_IDS = Object.keys(MARKS).filter((id) => id !== 'none');

// ---------------------------------------------------------------- a stage without a screen
export function fakeStage({ width = 1280, height = 720, phone = false, share = 1, ...mock } = {}) {
  const calls = { shake: 0, punch: 0, kick: 0, flash: 0, split: 0, freeze: [], squash: [], paint: [], dim: [] };
  const camera = new THREE.PerspectiveCamera(55, width / height, 0.15, 900);
  camera.position.set(0, 5, 20);
  const engine = {
    scene: new THREE.Scene(), camera, sun: { direction: new THREE.Vector3(-0.6, 0.62, -0.5).normalize() },
    gfx: { width, height, phone, timeScale: 1, software: false, onResize: (fn) => (fn(width, height, 1), () => {}) },
    fx: { shake: (k) => (calls.shake += k), punch: (v, m) => (assert.ok(Number.isFinite(v.x + v.y + v.z + m)), calls.punch++), fovKick: () => calls.kick++ },
    post: { flash: () => calls.flash++, punch: () => calls.split++ },
    quality: { use: (part) => part.quality({ particles: share }, null) },
  };
  const session = createMockSession(null, mock);
  const ctx = { engine, session, assets: { texture: async () => new THREE.Texture() }, settings: { shake: 1, flashes: false }, parts: {} };
  ctx.parts.fighters = { freeze: (slot, ms) => calls.freeze.push([slot, ms]), squash: (slot, k) => calls.squash.push([slot, k]), flash: (slot, color, ms) => calls.paint.push([slot, color, ms]) };
  ctx.parts.world = { dim: (share_, ms) => calls.dim.push([share_, ms]), height: () => 0 };
  const fx = createFx(ctx);
  ctx.parts.fx = fx;
  session.onEvent((e, frame) => fx.onEvent(e, frame));
  let most = { sprites: 0, puffs: 0, draws: 0, solids: 0, signs: 0 };
  return {
    ctx, calls, session, fx, frame: session.frame, camera,
    get most() {
      return most;
    },
    step(seconds, dt = 1 / 60, each = null) {
      for (let t = 0; t < seconds; t += dt) {
        session.update(dt * engine.gfx.timeScale);
        fx.update(session.frame, dt * engine.gfx.timeScale);
        engine.fx.update?.(dt);
        camera.updateMatrixWorld();
        const c = fx.kit.count();
        for (const key in most) most[key] = Math.max(most[key], c[key]);
        each?.(c);
      }
    },
  };
}
/** Every number that goes to the graphics card */
function assertClean(fx, label) {
  for (const mesh of fx.kit.meshes)
    for (const [name, a] of Object.entries(mesh.geometry.attributes)) {
      const array = a.data?.array ?? a.array;
      for (let i = 0; i < array.length; i++) if (!Number.isFinite(array[i])) assert.fail(`${label}: ${mesh.name || mesh.material.name}.${name}[${i}] is ${array[i]}`);
    }
}

// ---------------------------------------------------------------- is there a picture for everything
test('every event has a reaction or stands on the silent list', async () => {
  const { fx } = fakeStage();
  for (const name of Object.keys(EVENTS)) assert.ok(name in fx.events.REACT || name in SILENT, 'no picture for event ' + name);
  for (const name of Object.keys(SILENT)) assert.ok((name in EVENTS || name === 'deny') && !(name in fx.events.REACT), name + ' is silent and has a picture'); // deny is made on the device, never sent
  for (const name of Object.keys(fx.events.REACT)) assert.ok(name in EVENTS, 'reaction to an unknown event ' + name);
});

test('every ability and strike has its moves', () => {
  for (const id of [...Object.keys(ABILITIES), ...CLASS_IDS.map((c) => c + '.strike')]) {
    const move = MOVES[id], a = ABILITIES[id];
    assert.ok(move, 'no move for ' + id);
    if (!a) {
      assert.ok(CLASSES[id.split('.')[0]].strike.ranged ? SHOTS[move.shot] : move.use, id);
      continue;
    }
    if (a.button === 'smash') assert.equal(typeof move.blow, 'function', id + ' has no blow');
    if (a.button === 'ult') assert.ok(move.ult && move.aura, id + ' needs a start and an aura');
    if (a.button === 'big') assert.ok(move.casting, id + ' shows nothing while casting');
    if (a.button === 'dash') assert.ok(move.trail || move.blink, id);
    if (a.damage) assert.ok(move.hit || move.blow, id + ' hits nobody');
  }
  for (const id in MOVES) assert.ok(id in ABILITIES || id.endsWith('.strike'), id + ' does not exist');
  for (const [id, shot] of Object.entries(SHOT_OF ?? {})) assert.ok(SHOTS[shot], id);
});

test('every source of damage outside of the classes has a look', () => {
  for (const what of SOURCES) if (!what.includes('.')) assert.ok(SOURCE_LOOK[what], 'no look for ' + what);
  for (const [what, look] of Object.entries(SOURCE_LOOK)) assert.ok(RAMP_IDS.includes(look.ramp) && look.k > 0, what);
});

test('five pops', () => {
  const { fx } = fakeStage();
  for (const mark of MARK_IDS) assert.equal(typeof fx.events.POPS[mark], 'function', mark);
});

// ---------------------------------------------------------------- numbers
test('all recipes are finite and in range', () => {
  const walk = (value, path) => {
    if (typeof value === 'number') assert.ok(Number.isFinite(value), path);
    else if (value && typeof value === 'object') for (const key in value) walk(value[key], path + '.' + key);
  };
  for (const [name, table] of Object.entries({ N, P, G, B, H, JUICE, SOURCE_LOOK })) {
    walk(table, name);
    for (const [key, e] of Object.entries(table)) if (e.life) assert.ok([].concat(e.life).every((t) => t > 0 && t < 8), name + '.' + key + ' lives too long or not at all');
  }
  for (const [name, j] of Object.entries(JUICE)) assert.ok(j.stop <= 200 && j.shake <= 0.5 && (j.squash ?? 1) >= 0.7, name + ' is out of the table');
});

test('nothing but the Hush ring is Hush yellow', () => {
  const hue = ([r, g, b]) => {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (max < 1e-6 || d / max < 0.35) return null;
    return ((max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360;
  };
  const own = hue(linear(HUSH));
  for (const [name, stops] of Object.entries(RAMPS)) {
    if (name === 'hush') continue;
    // The middle stop paints most of the shape
    const h = hue(linear(stops[1]));
    if (h != null) assert.ok(Math.abs(h - own) > 9, `${name} has hue ${h.toFixed(0)}, Hush has ${own.toFixed(0)}`);
  }
});

test('the ring fills with the cast and grows with distance', () => {
  const u = { form: 'fighter', cls: 'mage', act: 'cast', actT: 0.7, castT: 1.4 };
  assert.ok(Math.abs(castShare(u) - 0.5) < 1e-6);
  assert.equal(castShare({ ...u, act: 'none' }), -1);
  assert.equal(castShare({ ...u, form: 'chicken' }), -1);
  assert.ok(Math.abs(castShare({ ...u, cls: 'warrior', act: 'channel', castT: 0, actT: 1.2 }) - 0.5) < 1e-6, 'the whirl has no castT');
  for (const cls of CLASS_IDS) assert.ok(ringRadius(cls, 1, 25) > ringRadius(cls, 1, 8) && ringRadius(cls, 1, 40) < 2.4, cls);
});

test('what hangs on nothing is visible: anchor 0 is the world', async () => {
  const s = fakeStage({ size: 2 });
  await s.fx.preload();
  s.session.demo.calm();
  s.step(0.2);
  const { kit } = s.fx, zero = kit.shared.anchors[0];
  assert.deepEqual([zero.x, zero.y, zero.z, zero.w], [0, 0, 0, 0], 'w = 1 would hide every spark, puff, wave and bolt that is not tied to a body');
  // Strokes ask the anchor on the processor: a wave has to make triangles
  kit.clear();
  kit.wave(0, 0, 4, kit.R.ember);
  s.fx.update(s.frame, 1 / 60);
  assert.ok(kit.ribbons.count > 20, 'a wave draws nothing');
});

// ---------------------------------------------------------------- a long fight
for (const [label, options, limit] of [
  ['desktop', { size: 4, width: 1280, height: 720 }, 1600],
  ['phone', { size: 4, width: 390, height: 780, phone: true, share: 0.75 }, 500],
  ['lion court', { size: 3, arena: 'lion' }, 1600],
])
  test('a minute of everything at once: ' + label, async () => {
    const s = fakeStage(options);
    await s.fx.preload();
    s.step(66, 1 / 40);
    assertClean(s.fx, label);
    const { most } = s;
    assert.ok(most.draws <= 12, most.draws + ' draw calls');
    assert.ok(most.sprites + most.puffs <= limit, `${most.sprites} sprites + ${most.puffs} puffs`);
    assert.ok(most.sprites > limit * 0.15, 'suspiciously empty: ' + most.sprites);
    assert.ok(Number.isFinite(s.camera.position.length()));
  });

test('each ability alone, near and far, on the same spot too', async () => {
  const s = fakeStage({ size: 3 });
  await s.fx.preload();
  s.session.demo.calm();
  for (const id of [...Object.keys(ABILITIES), ...CLASS_IDS.map((c) => c + '.strike')]) {
    const by = s.frame.units.findIndex((u) => u.on && u.cls === id.split('.')[0]), to = s.frame.units.findIndex((u) => u.on && u.team !== s.frame.units[by].team);
    for (const far of [0, 2.2, 9]) {
      s.session.demo.place(by, 0, 0, 0);
      s.session.demo.place(to, 0, far, Math.PI);
      s.session.demo.play(id, by, to);
      let seen = 0;
      s.step(1.1, 1 / 30, (c) => (seen = Math.max(seen, c.sprites + c.puffs + c.signs + c.sections + c.solids)));
      assert.ok(seen > 0, id + ' shows nothing');
    }
    assertClean(s.fx, id);
  }
});

test('every event with strange and missing numbers', async () => {
  const s = fakeStage({ size: 2 });
  await s.fx.preload();
  s.session.demo.calm();
  s.step(0.2);
  const base = { by: 0, to: 1, from: 2, what: 'mage.smash', x: 0, z: 0, yaw: 0, ms: 500, vx: 9, vz: 3, amount: 40, how: 'plain', kind: 'stun', mark: 'frozen', owner: 0, as: 'chicken', r: 3, angle: 1, ok: 1, on: 1, boon: 'confetti', line: 'smash', why: 'steal', n: 1, winner: 0, shape: 'circle', id: 1, team: 0, cls: 'mage' };
  const kinds = { hit: SOURCES.flatMap((what) => ['plain', 'heavy', 'back', 'ambush', 'splash', 'tick', 'shield', 'immune'].map((how) => ({ what, how }))), pop: MARK_IDS.flatMap((mark) => ['own', 'friend', 'stolen'].map((how) => ({ mark, how }))), mark: MARK_IDS.map((mark) => ({ mark })), cc: ['stun', 'root', 'down', 'disarm', 'chicken', 'slow', 'immune'].map((kind) => ({ kind })), stage: ['warn', 'barrels', 'roar', 'drumstick', 'burn', 'eggs', 'boo', 'overtime'].map((kind) => ({ kind })), round: ['intro', 'ready', 'go', 'end', 'over'].map((kind) => ({ kind })), bonk: ['spikes', 'fence', 'pillar', 'statue', 'brazier'].map((kind) => ({ kind })), castEnd: ['done', 'hushed', 'cancel'].map((how) => ({ how, what: 'shaman.big' })), hush: [{ ok: 1 }, { ok: 0 }], hatch: ['chicken', 'fighter', 'hen'].map((as) => ({ as })), flex: ['start', 'done', 'fail'].map((how) => ({ how })), hype: ['steal', 'butter', 'drain', 'combo'].map((why) => ({ why })) };
  for (const name of Object.keys(EVENTS))
    for (const extra of [...(kinds[name] ?? [{}])])
      for (const who of [{}, { by: null }, { to: null }, { by: 1, to: 1 }, { by: 7, to: 9, from: 11 }]) s.fx.onEvent({ name, at: 0, local: false, ...base, ...extra, ...who }, s.frame);
  s.step(2.5, 1 / 30);
  assertClean(s.fx, 'events');
});

test('juice: only the bodies involved stop, my own blows shake more, the setting switches it off', async () => {
  const s = fakeStage({ size: 3 });
  await s.fx.preload();
  s.session.demo.calm();
  s.step(0.1);
  s.fx.onEvent({ name: 'pop', by: 0, to: 1, mark: 'frozen', owner: 2, how: 'friend', amount: 90 }, s.frame);
  assert.deepEqual([...new Set(s.calls.freeze.map(([slot]) => slot))].sort(), [0, 1]);
  assert.ok(s.calls.freeze.every(([, ms]) => ms === 120));
  const mine = s.calls.shake;
  s.calls.shake = 0;
  s.fx.onEvent({ name: 'pop', by: 2, to: 3, mark: 'frozen', owner: 4, how: 'friend', amount: 90 }, s.frame);
  assert.ok(s.calls.shake < mine * 0.6, 'a combo of others shakes as much as mine');
  s.ctx.settings.shake = 0;
  s.calls.shake = 0;
  s.fx.onEvent({ name: 'pop', by: 0, to: 1, mark: 'frozen', owner: 2, how: 'friend', amount: 90 }, s.frame);
  assert.equal(s.calls.shake, 0);
});

test('slow motion at the last takedown ends after 1.2 seconds of the player', async () => {
  const s = fakeStage({ size: 1 });
  await s.fx.preload();
  s.session.demo.calm();
  s.step(0.2);
  const { gfx } = s.ctx.engine;
  s.fx.onEvent({ name: 'fall', to: 1, by: 0, help: null, what: 'warrior.smash' }, s.frame);
  assert.ok(Math.abs(gfx.timeScale - 0.35) < 1e-6, 'no slow motion');
  s.step(0.8);
  assert.ok(gfx.timeScale < 0.5);
  s.step(0.6);
  assert.equal(gfx.timeScale, 1);
});

// ---------------------------------------------------------------- camera
test('controls and camera agree: up on the stick walks away from the camera', () => {
  const s = fakeStage({ size: 1 });
  s.session.demo.calm();
  s.step(0.1);
  for (const yaw of [0, 1, 2.5, -2]) {
    s.fx.rig.yaw = yaw;
    s.fx.rig.look(0.0001, 0);
    s.step(0.1);
    const dir = toWorld({ x: 0, y: -1 }, s.fx.rig.yaw + Math.PI), look = s.camera.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
    assert.ok(dir.x * look.x + dir.z * look.z > 0.98, `yaw ${yaw}: stick ${dir.x.toFixed(2)},${dir.z.toFixed(2)} camera ${look.x.toFixed(2)},${look.z.toFixed(2)}`);
  }
});

test('the camera never goes through a pillar or the fence', () => {
  for (const arena of ['tusk', 'lion'])
    for (let i = 0; i < 600; i++) {
      const a = i * 0.7, r = ((i % 30) / 30) * 0.98, x = Math.sin(a) * (FIELD.rx - 0.5) * r, z = Math.cos(a) * (FIELD.rz - 0.5) * r, yaw = i * 1.3, room = backRoom(arena, x, 1.35, z, yaw, 8.3, 3.4);
      assert.ok(room >= 0 && room <= 8.3 && Number.isFinite(room));
      const cx = x - Math.sin(yaw) * room, cz = z - Math.cos(yaw) * room;
      assert.ok((cx / FIELD.rx) ** 2 + (cz / FIELD.rz) ** 2 < 1, `${arena} outside at ${cx.toFixed(1)}, ${cz.toFixed(1)}`);
    }
  assert.ok(Math.abs(toFence(0, 0, 1, 0, 0) - FIELD.rx) < 0.01);
  assert.ok(Math.abs(toFence(0, 0, 0, -1, 0) - FIELD.rz) < 0.01);
  assert.ok(toFence(0, 41, 0, 1) < 6, 'the start room has a back wall');
});

test('camera: distance, lens and turning follow the design', () => {
  const s = fakeStage({ size: 1 }), { demo } = s.session, V = new THREE.Vector3();
  demo.calm();
  demo.place(0, 0, 8, Math.PI);
  demo.place(1, 0, 0, 0);
  s.session.lock(1);
  s.step(2, 1 / 60, () => (demo.place(0, 0, 8, Math.PI), demo.place(1, 0, 0, 0)));
  const d = s.camera.position.distanceTo(V.set(0, 1.35, 8));
  assert.ok(Math.abs(d - CAMERA.distance[0]) < 1.3, 'distance ' + d.toFixed(2));
  assert.ok(Math.abs(s.camera.userData.fov - 55) < 1, 'lens ' + s.camera.userData.fov);
  // The enemy walks a little to the side: no turning. Far to the side: the camera follows, at most 200 degrees per second
  let yaw = s.fx.rig.yaw;
  s.step(0.5, 1 / 60, () => (demo.place(0, 0, 8, Math.PI), demo.place(1, 1.5, 0, 0)));
  assert.ok(Math.abs(s.fx.rig.yaw - yaw) < 0.02, 'turns although the enemy is in the middle');
  let fastest = 0;
  s.step(2, 1 / 60, () => {
    demo.place(0, 0, 8, Math.PI);
    demo.place(1, 9, 8, 0);
    fastest = Math.max(fastest, Math.abs(s.fx.rig.yaw - yaw) * 60);
    yaw = s.fx.rig.yaw;
  });
  assert.ok(fastest > 0.5 && fastest <= CAMERA.turn + 0.01, 'speed ' + fastest.toFixed(2));
  V.set(9, 1.2, 8).project(s.camera);
  assert.ok(Math.abs(V.x) < CAMERA.middle && V.z < 1, 'the enemy is still at ' + V.x.toFixed(2));
  // Next to me: never dizzy
  yaw = s.fx.rig.yaw;
  s.step(1, 1 / 60, () => (demo.place(0, 0, 8, Math.PI), demo.place(1, Math.sin(s.frame.time * 6) * 1.2, 8 + Math.cos(s.frame.time * 6) * 1.2, 0)));
  assert.ok(Math.abs(s.fx.rig.yaw - yaw) < 0.12, 'spins at close range: ' + Math.abs(s.fx.rig.yaw - yaw).toFixed(2));
});

test('camera: by hand for 2.5 seconds, then automatic again', () => {
  const s = fakeStage({ size: 1 }), { demo } = s.session, hold = () => (demo.place(0, 0, 8, Math.PI), demo.place(1, 0, 0, 0));
  demo.calm();
  s.session.lock(1);
  hold();
  s.step(1, 1 / 60, hold);
  s.fx.rig.look(1.6, 0);
  const turned = s.fx.rig.yaw;
  s.step(2.3, 1 / 60, hold);
  assert.ok(Math.abs(s.fx.rig.yaw - turned) < 1e-6);
  s.step(2, 1 / 60, hold);
  assert.ok(Math.abs(s.fx.rig.yaw - turned) > 0.5);
});

test('camera: portrait is further away, higher and wider, and a chicken is watched from low', () => {
  const s = fakeStage({ size: 1, width: 390, height: 780 }), { demo } = s.session, hold = () => (demo.place(0, 0, 8, Math.PI), demo.place(1, 0, 2, 0)), V = new THREE.Vector3(0, 1.35, 8);
  demo.calm();
  s.session.lock(1);
  s.step(2.5, 1 / 60, hold);
  assert.equal(portraitShare(390, 780), 1);
  assert.ok(s.camera.position.distanceTo(V) > 10.2 && Math.abs(s.camera.userData.fov - 68) < 1);
  const height = s.camera.position.y;
  s.frame.me.form = 'chicken';
  s.step(2.5, 1 / 60, hold);
  assert.ok(s.camera.position.y < height * 0.55, s.camera.position.y.toFixed(2));
  assert.ok(s.camera.position.y > 0.3);
});

test('camera: every screen and every phase gives a finite picture', () => {
  for (const [width, height] of [[1280, 720], [390, 780], [780, 360], [320, 568], [1024, 1024]]) {
    const s = fakeStage({ size: 4, width, height }), { demo } = s.session;
    const check = (label) => {
      const e = s.camera.matrixWorld.elements;
      assert.ok(e.every(Number.isFinite), label);
      assert.ok(s.camera.position.y > 0.2, label + ' under the floor');
      assert.ok(s.camera.userData.fov > 25 && s.camera.userData.fov < 95, label + ' lens ' + s.camera.userData.fov);
    };
    s.ctx.parts.ui = { window: () => ({ x0: 0, y0: 0.1, x1: width > height ? 0.55 : 1, y1: width > height ? 1 : 0.5 }) };
    for (const screen of ['title', 'lobby', 'countdown', 'results', 'draft', 'play']) {
      demo.screen(screen);
      s.step(0.6);
      check(screen + ' ' + width);
    }
    for (const phase of ['intro', 'ready', 'fight', 'end', 'over']) {
      s.frame.match.phase = phase;
      s.frame.match.winner = 0;
      for (const clock of [-5, -4, -2.6, -1.5, -0.4, 1]) {
        s.session.update(1 / 60);
        if (phase === 'intro') for (const u of s.frame.units) u.z = (u.team ? -1 : 1) * 41;
        s.frame.clock = clock;
        s.fx.update(s.frame, 1 / 60);
        s.camera.updateMatrixWorld();
        check(`${phase} ${clock} ${width}`);
      }
    }
  }
});

test('camera: watching others cuts softly and never breaks when everybody is gone', () => {
  const s = fakeStage({ size: 3 }), { demo } = s.session;
  demo.calm();
  s.step(0.5);
  for (const slot of [1, 4, 5]) {
    s.frame.watch = s.frame.units[slot];
    let jump = 0, last = s.camera.position.clone();
    s.step(1.2, 1 / 60, () => {
      jump = Math.max(jump, last.distanceTo(s.camera.position));
      last.copy(s.camera.position);
    });
    assert.ok(Number.isFinite(jump));
    const u = s.frame.units[slot];
    assert.ok(Math.hypot(u.x - s.camera.position.x, u.z - s.camera.position.z) < 16);
  }
  s.frame.watch = null;
  s.step(0.2);
  assert.ok(Number.isFinite(s.camera.position.x));
});

test('a rig of its own works with the smallest engine', () => {
  const rig = createRig({ engine: { camera: new THREE.PerspectiveCamera(), gfx: { width: 800, height: 600 } }, parts: {}, settings: {} });
  rig.shake(0.5);
  rig.look(0.1, 0.1);
  rig.snap();
  assert.ok(Number.isFinite(rig.yaw));
});
