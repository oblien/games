// node --test shared/test/gfx.test.mjs   (logic only, pictures are checked in a browser)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  addOutline, addRim, addWind, createAnimator, createCameraFx, createFollowCamera, createGround, createHitFlash, createParticles, createQuality,
  createScatter, createSquash, createTerrain, createTopDownCamera, createTrails, disposeScene, fitModel, LOOKS, makeBush, makeFlower, makeGrass,
  makeRock, makeTree, mergeStatic, painterlyMaterial, PARTICLES, patchMaterial, QUALITY_LEVELS, sunDirection, toonMaterial, mergeParts,
} from '../gfx.js';

const near = (actual, expected, slack = 1e-3, what = '') => assert.ok(Math.abs(actual - expected) <= slack, `${what} ${actual} is not ${expected} ± ${slack}`);

// ---------------------------------------------------------------- quality

function device({ phone = false, software = false, cost } = {}) {
  let tick = null;
  const gfx = { phone, software, scale: 1, fps: null, setPixelScale: (v) => (gfx.scale = v), showFps: (v) => (gfx.fps = v), frame: (fn) => ((tick = fn), () => (tick = null)) };
  /** Run `seconds` of frames that take cost[level] milliseconds, with a little noise. Returns the levels over time. */
  gfx.run = (quality, seconds) => {
    const history = [];
    let changes = 0;
    let last = quality.name;
    for (let time = 0, i = 0; time < seconds; i++) {
      const ms = (typeof cost === 'function' ? cost(quality.index) : cost) * (0.97 + ((i * 7) % 11) * 0.006);
      tick(0, 0, ms / 1000);
      time += ms / 1000;
      if (quality.name !== last) changes++;
      last = quality.name;
      history.push(last);
    }
    return { changes, history, share: (name) => history.filter((n) => n === name).length / history.length };
  };
  return gfx;
}

test('quality: starts by device and settles without flicker', () => {
  assert.equal(createQuality(device()).name, 'high');
  assert.equal(createQuality(device({ phone: true })).name, 'medium');
  assert.equal(createQuality(device({ software: true })).name, 'low');

  // A laptop that manages medium but not high.
  const laptop = device({ cost: (level) => [9, 15, 29, 44][level] });
  const quality = createQuality(laptop);
  const run = laptop.run(quality, 600);
  assert.equal(quality.name, 'medium');
  assert.ok(run.share('medium') > 0.85, 'mostly medium: ' + run.share('medium'));
  assert.ok(run.changes <= 12, 'few changes in ten minutes: ' + run.changes);
});

test('quality: climbs on strong devices, phones never use the top level', () => {
  const pc = device({ cost: 7 });
  const quality = createQuality(pc);
  pc.run(quality, 90);
  assert.equal(quality.name, 'ultra');
  const phone = device({ phone: true, cost: 8 });
  const small = createQuality(phone);
  phone.run(small, 200);
  assert.equal(small.name, 'high');
});

test('quality: a frame limit is not mistaken for a slow device', () => {
  // Low power mode: 30 fps whatever we do. Going down does not help, so the picture comes back.
  for (const phone of [true, false]) {
    const limited = device({ phone, cost: 33.4 });
    const quality = createQuality(limited);
    const first = quality.name;
    const run = limited.run(quality, 600);
    assert.equal(quality.name, first);
    assert.ok(run.share(first) > 0.93, 'only short tests: ' + run.share(first));
    assert.ok(run.changes <= 12, 'changes: ' + run.changes);
  }
  // A game that is slow by itself stays low, there is nothing to win back.
  const heavy = device({ cost: 60 });
  const quality = createQuality(heavy);
  heavy.run(quality, 60);
  assert.equal(quality.name, 'low');
});

test('quality: single hitches are ignored, a crawling device drops to the lowest level', () => {
  const gfx = device({ cost: 12 });
  const quality = createQuality(gfx);
  gfx.run(quality, 5);
  for (let i = 0; i < 6; i++) {
    quality.sample(2);
    gfx.run(quality, 1);
  }
  assert.notEqual(quality.name, 'low');
  const crawl = device({ cost: 900 });
  const slow = createQuality(crawl);
  crawl.run(slow, 6);
  assert.equal(slow.name, 'low');
});

test('quality: ONVO settings win, parts follow, tests are pinned', () => {
  const gfx = device({ cost: 40 });
  const quality = createQuality(gfx);
  const seen = [];
  quality.use({ quality: (q) => seen.push(q.name) }, null, { nothing: true });
  quality.handlers.graphics({ resolution: 'high', reflections: 'off', rain: false, fps: true });
  assert.equal(quality.name, 'ultra');
  assert.equal(quality.settings.reflections, false);
  assert.equal(quality.settings.rain, false);
  assert.equal(gfx.fps, true);
  gfx.run(quality, 20);
  assert.equal(quality.name, 'ultra', 'a chosen level stays, even when slow');
  quality.handlers.graphics({ resolution: 'low', reflections: 'auto', fps: false });
  assert.equal(quality.name, 'low');
  assert.equal(gfx.scale, QUALITY_LEVELS[0].pixels);
  assert.deepEqual(seen, ['high', 'ultra', 'low']);
  quality.handlers.graphics({ resolution: 'auto' });
  assert.equal(quality.auto, true);

  globalThis.__QA__ = true;
  try {
    const pinned = createQuality(device({ cost: 200, software: true }));
    assert.equal(pinned.name, 'high');
    assert.equal(createQuality(device({ cost: 200 }), { start: 'low' }).auto, false);
  } finally {
    delete globalThis.__QA__;
  }
});

// ---------------------------------------------------------------- merging and instancing

test('mergeStatic: fewer meshes, same triangles in the same place, colours baked, moving parts kept', () => {
  const root = new THREE.Group();
  root.position.set(5, 0, 0);
  const box = new THREE.BoxGeometry(1, 1, 1);
  for (let i = 0; i < 6; i++) {
    const mesh = new THREE.Mesh(box, new THREE.MeshLambertMaterial({ color: i % 2 ? '#ff0000' : '#0000ff' }));
    mesh.position.set(i * 2, 0, 0);
    root.add(mesh);
  }
  const mirrored = new THREE.Mesh(box, new THREE.MeshLambertMaterial({ color: '#00ff00' }));
  mirrored.scale.set(-1, 1, 1);
  mirrored.position.set(0, 5, 0);
  root.add(mirrored);
  const wheel = new THREE.Mesh(box, new THREE.MeshLambertMaterial());
  wheel.userData.dynamic = true;
  root.add(wheel);
  const textured = new THREE.Mesh(box, new THREE.MeshLambertMaterial({ map: new THREE.Texture() }));
  root.add(textured);
  const foreign = new THREE.MeshLambertMaterial();
  foreign.onBeforeCompile = () => {};
  root.add(new THREE.Mesh(box, foreign));

  const result = mergeStatic(root);
  assert.equal(result.before, 9);
  assert.equal(result.after, 3, 'plain colours share one mesh, the texture and the foreign shader stay apart');
  assert.equal(result.triangles, 9 * 12);
  assert.equal(wheel.parent, root);
  const merged = result.group.children.find((mesh) => mesh.material.vertexColors);
  const colors = new Set();
  const { color, position, normal } = merged.geometry.attributes;
  for (let i = 0; i < color.count; i++) colors.add([color.getX(i), color.getY(i), color.getZ(i)].map((v) => Math.round(v)).join());
  assert.deepEqual([...colors].sort(), ['0,0,1', '0,1,0', '1,0,0']);
  merged.geometry.computeBoundingBox();
  near(merged.geometry.boundingBox.max.x, 10.5, 1e-5);
  // Winding still matches the normals, also for the mirrored box.
  const { index } = merged.geometry;
  const [a, b, c, n] = Array.from({ length: 4 }, () => new THREE.Vector3());
  for (let i = 0; i < index.count; i += 3) {
    a.fromBufferAttribute(position, index.getX(i));
    b.fromBufferAttribute(position, index.getX(i + 1)).sub(a);
    c.fromBufferAttribute(position, index.getX(i + 2)).sub(a);
    n.fromBufferAttribute(normal, index.getX(i));
    assert.ok(b.cross(c).dot(n) > 0, 'triangle ' + i / 3 + ' faces outwards');
  }
});

test('mergeStatic: patched materials merge when their values are equal, tiles split the result', () => {
  const root = new THREE.Group();
  const box = new THREE.BoxGeometry();
  for (const [x, strength] of [[0, 0.4], [40, 0.4], [80, 0.9]]) {
    const mesh = new THREE.Mesh(box, toonMaterial({ color: '#88aa44', rim: { strength } }));
    mesh.position.x = x;
    root.add(mesh);
  }
  const copy = root.clone();
  copy.traverse((node) => node.material && (node.material = node.material.clone()));
  assert.equal(mergeStatic(root).after, 2);
  assert.equal(mergeStatic(copy, { tile: 20 }).after, 3);
});

test('scatter: places, skips, packs ground colours, hides far tiles, thins by quality', () => {
  const scene = new THREE.Scene();
  const ground = createGround({ base: '#336622', accent: '#336622', variation: 0 });
  const grass = createScatter(scene, {
    geometry: makeGrass(), ground, count: 4000, area: [-50, -50, 50, 50], height: (x) => x * 0.1, distance: 30, tile: 20, seed: 4,
    place: (x, z, random, item) => {
      item.color.setRGB(0.5, 1, 1.5);
      return x > 0 ? undefined : false;
    },
  });
  assert.ok(grass.count > 1800 && grass.count < 2200);
  const matrix = new THREE.Matrix4();
  let total = 0;
  for (const mesh of grass.group.children) {
    total += mesh.instanceMatrix.count;
    mesh.getMatrixAt(0, matrix);
    near(matrix.elements[13], matrix.elements[12] * 0.1, 1e-4, 'stands on the ground');
    assert.ok(matrix.elements[12] > 0);
    const packed = mesh.instanceColor.array;
    const soil = new THREE.Color('#336622');
    near((Math.floor(packed[1]) / 1023) ** 2, soil.g, 0.002, 'ground colour');
    near((packed[0] % 1) * 2, 0.5, 0.001, 'tint red');
    near((packed[2] % 1) * 2, 1.5, 0.001, 'tint blue');
  }
  assert.equal(total, grass.count);
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(10, 2, 0);
  grass.update(camera);
  const drawn = () => grass.group.children.reduce((sum, mesh) => sum + (mesh.visible ? mesh.count : 0), 0);
  const all = drawn();
  assert.ok(all < grass.count, 'far tiles are hidden');
  assert.ok(all > 0);
  grass.quality({ scatter: 0.3, distance: 0.6 });
  grass.update(camera);
  assert.ok(drawn() < all * 0.6, 'lower level draws less');
  grass.dispose();
  assert.equal(scene.children.length, 0);
});

test('scatter: two scatters can share a material', () => {
  const scene = new THREE.Scene();
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  addWind(material);
  const make = (distance) => createScatter(scene, { geometry: makeRock(), material, count: 20, area: [0, 0, 10, 10], distance });
  const a = make(20);
  const b = make(60);
  assert.notEqual(a.material, material);
  const reach = (scatter) => {
    const shader = { uniforms: {}, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>' };
    scatter.material.onBeforeCompile(shader, null);
    assert.ok(shader.uniforms.uSway, 'keeps the wind of the original');
    return shader.uniforms.uReach.value.y;
  };
  assert.equal(reach(a), 20);
  assert.equal(reach(b), 60);
});

test('generated shapes are valid geometry', () => {
  const shapes = { bush: makeBush({ berries: '#ff0000' }), rock: makeRock(), grass: makeGrass(), flower: makeFlower() };
  for (const kind of ['round', 'pine', 'birch', 'palm', 'dead']) for (const seed of [1, 7]) shapes[kind + seed] = makeTree({ kind, seed, height: 6 });
  for (const [name, geometry] of Object.entries(shapes)) {
    const { position, normal, color } = geometry.attributes;
    assert.ok(color && normal, name);
    for (const { array } of [position, normal, color]) assert.ok(array.every(Number.isFinite), name + ' has bad numbers');
    if (geometry.index) assert.ok(Math.max(...geometry.index.array) < position.count, name + ' index');
    geometry.computeBoundingBox();
    assert.ok(geometry.boundingBox.min.y > -0.6 && geometry.boundingBox.max.y > 0.1, name + ' stands on the ground');
    if (name.startsWith('round')) near(geometry.boundingBox.max.y, 6, 0.9, name + ' height');
    assert.ok((geometry.index?.count ?? position.count) / 3 < 1100, name + ' is cheap');
  }
});

test('terrain and ground colours', () => {
  const ground = createGround({ base: '#00ff00', accent: '#00ff00', sand: '#ffff00', rock: '#808080', sandHeight: [0, 0.5], variation: 0 });
  const mesh = createTerrain({ size: 20, segments: 10, height: (x, z) => x * 0.5, material: ground.material });
  assert.equal(mesh.geometry.attributes.position.count, 121);
  const n = new THREE.Vector3().fromBufferAttribute(mesh.geometry.attributes.normal, 60);
  near(n.x, -0.447, 0.01);
  near(n.y, 0.894, 0.01);
  assert.ok(ground.colorAt(3, 5, 3).r < 0.01, 'grass');
  assert.ok(ground.colorAt(3, -3, 3).r > 0.8, 'sand');
  const rock = ground.colorAt(3, 5, 3, 0.2);
  near(rock.r, rock.b, 0.02, 'rock is grey');
});

// ---------------------------------------------------------------- materials

const compile = (material) => {
  const shader = {
    uniforms: {}, vertexShader: '#include <common>\n#include <project_vertex>',
    fragmentShader: '#include <common>\n#include <color_fragment>\n#include <normal_fragment_maps>\n#include <opaque_fragment>',
  };
  material.onBeforeCompile(shader, null);
  return shader;
};

test('patchMaterial: stacks, replaces by key, keeps foreign hooks, survives clone', () => {
  const material = toonMaterial({ color: '#ff0000' });
  addWind(material, { amount: 0.1 });
  addWind(material, { amount: 0.4 });
  addRim(material, { strength: 0.9, hard: true });
  const shader = compile(material);
  assert.equal(shader.vertexShader.split('uniform vec3 uSway').length, 2, 'declared once');
  assert.equal(shader.fragmentShader.split('uniform vec3 uRimColor').length, 2);
  assert.equal(shader.uniforms.uSway.value.x, 0.4);
  assert.equal(shader.uniforms.uRim.value.x, 0.9);
  const copy = material.clone();
  assert.equal(compile(copy).uniforms.uSway.value.x, 0.4);
  assert.equal(copy.customProgramCacheKey(), material.customProgramCacheKey());

  const own = new THREE.MeshStandardMaterial();
  let calls = 0;
  own.onBeforeCompile = () => calls++;
  patchMaterial(own, 'mine', { color: 'diffuseColor.r = 1.0;', final: 'gl_FragColor.a = 0.5;' });
  const text = compile(own).fragmentShader;
  assert.match(text, /diffuseColor\.r = 1\.0/);
  assert.match(text, /opaque_fragment>\s*\{\s*gl_FragColor\.a = 0\.5/);
  compile(own.clone());
  assert.equal(calls, 2);
  assert.ok(painterlyMaterial({ color: '#fff' }).customProgramCacheKey().includes('paint'));
});

test('ground programs differ per texture layer', () => {
  const map = () => new THREE.Texture();
  const keys = [{}, { base: map() }, { rock: map() }, { sand: map() }, { base: map(), rock: map() }].map((maps) => createGround({ maps }).material.customProgramCacheKey());
  assert.equal(new Set(keys).size, keys.length);
});

test('outline and hit flash leave other instances alone', () => {
  const material = new THREE.MeshToonMaterial({ color: '#ffffff' });
  const a = new THREE.Mesh(new THREE.BoxGeometry(), material);
  const b = new THREE.Mesh(a.geometry, material);
  const flash = createHitFlash(a);
  assert.notEqual(a.material, b.material);
  flash.hit('#ff0000', 0.1, 1);
  flash.update(0.01);
  assert.ok(a.material.emissive.r > 0.5);
  assert.equal(b.material.emissive.r, 0);
  flash.update(0.2);
  assert.equal(a.material.emissive.r, 0, 'ends exactly where it began');
  const ink = addOutline(a);
  assert.equal(a.children.length, 1);
  ink.visible = false;
  assert.equal(a.children[0].visible, false);
  ink.dispose();
  assert.equal(a.children.length, 0);
});

// ---------------------------------------------------------------- particles

test('particles: counts, amounts, streams, recycling, unknown names', () => {
  const scene = new THREE.Scene();
  const particles = createParticles(scene, { max: 200 });
  const at = new THREE.Vector3(1, 2, 3);
  const alive = () => particles.mesh.geometry.instanceCount;
  particles.emit('dust', at);
  particles.update(0.016);
  assert.equal(alive(), PARTICLES.dust.count);
  particles.update(5);
  particles.update(0.016);
  assert.equal(alive(), 0, 'nothing is drawn when nothing lives');
  assert.equal(particles.mesh.visible, false);
  particles.emit('dust', at, { count: 3 });
  particles.update(0.016);
  assert.equal(alive(), 3);
  particles.update(5);
  particles.update(0.016);
  particles.emit('explosion', at, { count: 20 });
  particles.update(0.016);
  assert.ok(alive() >= 18 && alive() <= 26, 'count is the total of a layered effect: ' + alive());
  particles.update(9);
  particles.update(0.016);
  particles.emit('hit', at, { amount: 2 });
  particles.update(0.016);
  assert.equal(alive(), 1 + 20 + 10, 'amount doubles, the flash stays single');
  const stream = particles.stream('fire', { at, rate: 100 });
  for (let i = 0; i < 20; i++) particles.update(0.05);
  assert.ok(alive() > 60);
  stream.stop();
  for (let i = 0; i < 40; i++) particles.update(0.05);
  assert.equal(particles.mesh.visible, false);
  for (let i = 0; i < 30; i++) particles.emit('confetti', at);
  particles.update(0.016);
  assert.equal(alive(), 200, 'never more than max');
  assert.throws(() => particles.emit('dusst', at), /Unknown particle effect "dusst".*dust/);
  particles.define('mine', { sprite: 'coin', count: 2 });
  particles.emit('mine', at);
  particles.dispose();
  assert.equal(scene.children.length, 0);
});

// ---------------------------------------------------------------- cameras

test('follow camera: screen directions, walls, ground', () => {
  const camera = new THREE.PerspectiveCamera(50, 1.6, 0.1, 100);
  const player = new THREE.Vector3(0, 0, 0);
  const rig = createFollowCamera(camera, { distance: 6, pitch: 0.2, yaw: 0, height: 1.5 });
  rig.update(0.016, player);
  assert.ok(camera.position.z < -5, 'stands behind a character that faces +Z');
  const forward = rig.direction(0, 1);
  near(forward.z, 1);
  const right = rig.direction(1, 0);
  const onScreen = (p) => p.clone().project(camera);
  camera.updateMatrixWorld();
  assert.ok(onScreen(player.clone().addScaledVector(right, 1)).x > onScreen(player).x, 'stick right moves right on screen');
  rig.yaw = 1.1;
  rig.update(0.016, player);
  camera.updateMatrixWorld();
  assert.ok(onScreen(player.clone().add(rig.direction(1, 0))).x > onScreen(player).x + 0.05, 'also after turning');
  assert.ok(onScreen(player.clone().add(rig.direction(0, 1))).z > onScreen(player).z, 'forward goes away');

  for (const wall of [new THREE.Box3(new THREE.Vector3(-9, 0, -4), new THREE.Vector3(9, 6, -3)), () => 3]) {
    const free = createFollowCamera(camera, { distance: 8, pitch: 0, yaw: 0, colliders: [wall] });
    free.update(0.016, player);
    const gap = camera.position.distanceTo(new THREE.Vector3(0, 1.5, 0));
    assert.ok(gap <= 3.001 && gap > 1, 'pulled in front of the wall: ' + gap);
  }
  const hill = createFollowCamera(camera, { distance: 6, pitch: -0.3, yaw: 0, ground: () => 4 });
  hill.update(0.016, player);
  near(camera.position.y, 4.35);
  rig.invert(-1, 1);
  const before = rig.yaw;
  rig.look(0.1, 0);
  assert.ok(rig.yaw > before);
});

test('top-down camera keeps everybody in view', () => {
  const camera = new THREE.PerspectiveCamera(45, 1.6, 0.1, 300);
  const players = [new THREE.Vector3(-14, 0, -6), new THREE.Vector3(12, 0, 8), new THREE.Vector3(0, 0, 0)];
  for (const yaw of [0, 0.9, -2.5]) {
    const rig = createTopDownCamera(camera, { range: [10, 80], yaw });
    rig.update(0.016, players);
    camera.updateMatrixWorld();
    for (const player of players) {
      const p = player.clone().project(camera);
      assert.ok(Math.abs(p.x) < 1 && Math.abs(p.y) < 1, `yaw ${yaw}: ${p.x.toFixed(2)}, ${p.y.toFixed(2)}`);
    }
    const from = new THREE.Vector3().project(camera);
    assert.ok(rig.direction(1, 0).project(camera).x > from.x);
    assert.ok(rig.direction(0, 1).project(camera).y > from.y);
  }
});

test('camera effects return exactly to rest', () => {
  const camera = new THREE.PerspectiveCamera(50);
  camera.position.set(1, 2, 3);
  const fx = createCameraFx(camera);
  fx.shake(1);
  fx.fovKick(10);
  fx.punch(new THREE.Vector3(0, -1, 0), 0.3);
  fx.update(0.016);
  assert.ok(camera.position.distanceTo(new THREE.Vector3(1, 2, 3)) > 0.05);
  assert.ok(camera.fov > 57);
  for (let i = 0; i < 300; i++) fx.update(0.016);
  assert.deepEqual(camera.position.toArray(), [1, 2, 3], 'no drift without a rig');
  near(camera.fov, 50);
});

// ---------------------------------------------------------------- animation and models

function puppet() {
  const root = new THREE.Group();
  const arm = new THREE.Object3D();
  const leg = new THREE.Object3D();
  arm.name = 'arm';
  leg.name = 'leg';
  root.add(arm, leg);
  const clip = (name, seconds, armY, legY) =>
    new THREE.AnimationClip(name, seconds, [
      new THREE.VectorKeyframeTrack('arm.position', [0, seconds], [0, armY, 0, 0, armY, 0]),
      new THREE.VectorKeyframeTrack('leg.position', [0, seconds], [0, legY, 0, 0, legY, 0]),
    ]);
  return { root, arm, leg, clips: [clip('Armature|Idle', 1, 0, 0), clip('Armature|Run_Fast', 0.6, 1, 1), clip('Attack 1', 0.5, 5, 5), clip('Wave', 1, 9, 9)] };
}

test('animator: names, crossfade, one-shots, layers', () => {
  const { root, arm, leg, clips } = puppet();
  const animator = createAnimator(root, clips, { fade: 0.1, aliases: { hit: 'Attack 1' } });
  const run = (seconds) => {
    for (let t = 0; t < seconds - 1e-9; t += 0.02) animator.update(0.02);
  };
  assert.ok(animator.has('idle') && animator.has('run') && animator.has('hit') && !animator.has('fly'));
  assert.equal(animator.play('fly'), false);
  animator.play('idle');
  run(0.3);
  animator.play('run', { speed: 1.5 });
  run(0.04);
  assert.ok(arm.position.y > 0.1 && arm.position.y < 0.95, 'blends: ' + arm.position.y);
  run(0.3);
  near(arm.position.y, 1, 1e-3);

  let done = 0;
  near(animator.once('hit', { done: () => done++ }), 0.5);
  run(0.3);
  near(arm.position.y, 5, 1e-3, 'one-shot covers the loop');
  animator.play('idle'); // the game keeps calling play() while the attack runs
  run(0.6);
  assert.equal(done, 1);
  near(arm.position.y, 0, 1e-3, 'back in the latest loop');

  const stop = animator.layer('wave', { bones: /arm/, loop: true, weight: 1e4 });
  run(0.04);
  assert.ok(arm.position.y > 0 && leg.position.y === 0);
  run(0.3);
  near(arm.position.y, 9, 0.01);
  near(leg.position.y, 0, 1e-3, 'legs keep walking');
  stop();
  run(0.3);
  near(arm.position.y, 0, 1e-3);
});

test('animator: a clip used once can loop later, layers fade in', () => {
  const { root, arm, clips } = puppet();
  const animator = createAnimator(root, clips, { fade: 0.1 });
  const run = (seconds) => {
    for (let t = 0; t < seconds - 1e-9; t += 0.02) animator.update(0.02);
  };
  animator.play('idle');
  run(0.2);
  animator.once('run');
  animator.play('run', { speed: 1 });
  run(4);
  near(arm.position.y, 1, 1e-3, 'still running after several rounds');
  const running = animator.mixer._actions.filter((action) => action.isRunning() && action.getEffectiveWeight() > 0.5);
  assert.equal(running.length, 1);
  animator.play('idle');
  run(0.4);
  animator.layer('wave', { bones: ['arm'], loop: true, weight: 1 });
  run(0.02);
  assert.ok(arm.position.y < 4, 'no jump: ' + arm.position.y);
});

test('squash returns to rest, also at 15 fps', () => {
  for (const dt of [1 / 144, 1 / 60, 1 / 15]) {
    const object = new THREE.Object3D();
    object.scale.set(2, 2, 2);
    const squash = createSquash(object);
    squash.hit(-0.4);
    let low = 9;
    for (let t = 0; t < 2; t += dt) {
      squash.update(dt);
      low = Math.min(low, object.scale.y);
      near(object.scale.x * object.scale.y * object.scale.z, 8, 0.01, 'volume');
    }
    assert.ok(low < 1.8 && low > 0.8, `visible squash at ${dt.toFixed(3)}: ${low}`);
    assert.deepEqual(object.scale.toArray(), [2, 2, 2]);
  }
});

test('fitModel: height, feet on the ground, centred, turned', () => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 4, 2).translate(10, 7, -3), new THREE.MeshBasicMaterial());
  const model = fitModel(mesh, { height: 1.8, turn: Math.PI / 2 });
  const box = new THREE.Box3().setFromObject(model, true);
  near(box.min.y, 0, 1e-5);
  near(box.max.y, 1.8, 1e-5);
  near(box.min.x + box.max.x, 0, 1e-5);
  near(box.min.z + box.max.z, 0, 1e-5);
  near(box.max.x - box.min.x, 0.9, 1e-5, 'turned by 90 degrees');
});

test('disposeScene frees every resource once and keeps shared ones', () => {
  const scene = new THREE.Scene();
  const freed = [];
  const watch = (item, name) => (item.addEventListener('dispose', () => freed.push(name)), item);
  const map = watch(new THREE.Texture(), 'map');
  const shared = watch(new THREE.Texture(), 'shared');
  shared.userData.shared = true;
  const material = watch(new THREE.MeshStandardMaterial({ map, roughnessMap: shared }), 'material');
  const geometry = watch(new THREE.BoxGeometry(), 'geometry');
  scene.add(new THREE.Mesh(geometry, material), new THREE.Mesh(geometry, material));
  disposeScene(scene);
  assert.deepEqual(freed.sort(), ['geometry', 'map', 'material']);
  assert.equal(scene.children.length, 0);
});

test('looks are complete and the sun is where it says', () => {
  for (const [name, look] of Object.entries(LOOKS))
    for (const field of ['azimuth', 'elevation', 'sun', 'sunIntensity', 'sky', 'ground', 'ambient', 'top', 'horizon', 'bottom', 'clouds', 'fogNear', 'fogFar', 'exposure', 'bloom'])
      assert.ok(look[field] !== undefined, name + ' has no ' + field);
  const d = sunDirection(90, 0);
  near(d.x, 1);
  near(sunDirection(0, 45).z, Math.SQRT1_2);
});

test('trails: a ribbon never twists over, a tip makes it span the blade, dead trails are not drawn', () => {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(0, 1.2, 9);
  const trails = createTrails(scene, { max: 3, points: 20 });
  const ball = new THREE.Vector3();
  const hilt = new THREE.Object3D();
  const tip = new THREE.Vector3(0, 2, 0);
  trails.add(ball, { width: 0.2, life: 5 });
  const swing = trails.add(hilt, { tip, life: 5 });
  // A circle seen from the side turns through the view direction twice.
  for (let i = 0; i < 60; i++) {
    ball.set(Math.cos(i / 6), 1, Math.sin(i / 6));
    hilt.position.set(i / 60, 0, 0);
    tip.set(i / 60, 2, 0);
    hilt.updateMatrixWorld();
    trails.update(1 / 60, camera);
  }
  const at = trails.mesh.geometry.attributes.position;
  const across = (row) => new THREE.Vector3().fromBufferAttribute(at, row * 2).sub(new THREE.Vector3().fromBufferAttribute(at, row * 2 + 1));
  for (let row = 1; row < 20; row++) assert.ok(across(row).dot(across(row - 1)) > 0, 'edge ' + row + ' stays on its side');
  const blade = across(20);
  assert.ok(Math.abs(blade.length() - 2) < 1e-6 && Math.abs(blade.x) < 1e-6, 'spans from hilt to tip');
  assert.equal(trails.mesh.visible, true);
  swing.remove();
  const first = trails.mesh.geometry.attributes.color;
  trails.update(1 / 60, camera);
  assert.equal(first.getW(40), 0, 'the removed trail is transparent');
  for (let i = 0; i < 3; i++) assert.ok(trails.add(ball) !== null || i === 2);
  assert.equal(trails.add(ball), null, 'all taken');
  trails.dispose();
  assert.equal(scene.children.length, 0);
});

test('mergeParts reads interleaved, quantised and RGBA attributes', () => {
  const plain = new THREE.BoxGeometry(1, 2, 3);
  const wanted = mergeParts([plain.clone()]);
  // The same box the way GLB files store it: position and normal interleaved, colours as normalised bytes with alpha.
  const { position, normal } = plain.attributes;
  const mixed = new THREE.InterleavedBuffer(new Float32Array(position.count * 6), 6);
  for (let i = 0; i < position.count; i++) mixed.array.set([position.getX(i), position.getY(i), position.getZ(i), normal.getX(i), normal.getY(i), normal.getZ(i)], i * 6);
  const packed = new THREE.BufferGeometry();
  packed.setAttribute('position', new THREE.InterleavedBufferAttribute(mixed, 3, 0));
  packed.setAttribute('normal', new THREE.InterleavedBufferAttribute(mixed, 3, 3));
  packed.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(position.count * 4).fill(255).map((v, i) => (i % 4 === 1 ? 0 : v)), 4, true));
  packed.setIndex(plain.index.clone());
  const got = mergeParts([packed]);
  assert.deepEqual([...got.attributes.position.array], [...wanted.attributes.position.array]);
  assert.deepEqual([...got.attributes.normal.array], [...wanted.attributes.normal.array]);
  assert.deepEqual([...got.index.array], [...wanted.index.array]);
  assert.deepEqual([...got.attributes.color.array.slice(0, 6)], [1, 0, 1, 1, 0, 1]);
});

test('particles: clear and emit in one frame upload everything, so nothing old survives', () => {
  const scene = new THREE.Scene();
  const particles = createParticles(scene, { max: 100 });
  const buffer = particles.mesh.geometry.attributes.aPos.data;
  const at = new THREE.Vector3();
  particles.emit('confetti', at, { count: 40 });
  particles.update(1 / 60);
  buffer.clearUpdateRanges(); // what the renderer does after an upload
  particles.clear();
  assert.equal(particles.mesh.visible, false, 'gone at once');
  particles.emit('dust', at, { count: 5 });
  particles.update(1 / 60);
  assert.equal(particles.mesh.visible, true);
  assert.deepEqual(buffer.updateRanges, [{ start: 0, count: buffer.array.length }]);
  const alive = Array.from({ length: 100 }, (_, i) => buffer.array[i * 28 + 7]).filter((life) => life > 0.01).length;
  assert.equal(alive, 5);
  particles.dispose();
});

test('hit flash keeps shader hooks of the original material', () => {
  const material = new THREE.MeshStandardMaterial({ emissive: '#102030' });
  material.onBeforeCompile = () => {};
  material.customProgramCacheKey = () => 'mine';
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(), material);
  createHitFlash(mesh);
  assert.notEqual(mesh.material, material);
  assert.equal(mesh.material.onBeforeCompile, material.onBeforeCompile);
  assert.equal(mesh.material.customProgramCacheKey(), 'mine');
});
