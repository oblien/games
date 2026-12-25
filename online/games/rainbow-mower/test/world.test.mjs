// The 3D stage without a DOM: the lawn as a texture, painted ground, plans of the scenery, liquids, camera distances, budgets.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildArena, homesFor, setProp, ARENAS, GARDENS } from '../src/sim/arenas.js';
import { Lawn, paintHomes, markHome, NEVER, GOLDEN } from '../src/sim/lawn.js';
import { TURF, RUMBLE } from '../src/tune.js';
import { LAWN } from '../src/content.js';
import { GRASS } from '../src/content-garden.js';
import { LawnState, readCell, clockOf, STEP, FLAG } from '../src/view/world/state.js';
import { bakePaint, bakeFixed, insideArena, MARGIN } from '../src/view/world/paint.js';
import { planScenery } from '../src/view/world/plan.js';
import { THEMES, themeOf, rgbOf } from '../src/view/world/themes.js';
import { bakeMarks, PATTERNS, EMBLEMS } from '../src/view/world/patterns.js';
import { liquidGeometry, riverGeometry } from '../src/view/world/liquid.js';
import { lawnUniforms, worldUniforms } from '../src/view/world/shade.js';
import { thud } from '../src/view/world/flock.js';
import { MODELS, sceneryBatches, heroBatch } from '../src/view/scenery.js';
import { DETAIL, tuftGeometry } from '../src/view/grass.js';
import { stallModel, shedModel } from '../src/view/yard.js';
import { Batch } from '../src/view/world/kit.js';
import { CAMERA, distanceFor } from '../src/view/camera.js';
import { hourOf } from '../src/view/sky.js';

const VERSUS = Object.keys(ARENAS), ALL = [...VERSUS.flatMap((id) => ['s', 'm', 'l', 'xl', 'f1', 'f2', 'f3', 'porch'].map((size) => [id, size])), ...Object.keys(GARDENS).flatMap((id) => ['g1', 'g4', 'g8'].map((size) => [id, size]))];
const slots = (n) => Array.from({ length: n }, (_, i) => ({ team: i % 2 }));

test('state texture: owner, former owner and the time of a cut', () => {
  const a = buildArena('acre', 's'), lawn = new Lawn(a), s = new LawnState(lawn), i = lawn.index(3, 3);
  assert.deepEqual(readCell(s.data, i, clockOf(0)), { own: 0, home: false, sleeper: false, was: 0, hp: 1, age: 1e4 });
  s.bands();
  lawn.set(i, 4, 12.5);
  s.apply(lawn.take(), 12.5);
  let c = readCell(s.data, i, clockOf(12.5));
  assert.equal(c.own, 4);
  assert.equal(c.was, 0);
  assert.ok(c.age >= 0 && c.age <= 2 * STEP, 'cut in this frame: ' + c.age);
  c = readCell(s.data, i, clockOf(20.5));
  assert.ok(Math.abs(c.age - 8) < 0.05, 'eight seconds later: ' + c.age);
  // Somebody else takes it: the former owner stays readable for the flip. Mowing your own again keeps it.
  lawn.set(i, 7, 30);
  s.apply(lawn.take(), 30);
  assert.equal(readCell(s.data, i, clockOf(30)).was, 4);
  lawn.set(i, 7, 40);
  s.apply(lawn.take(), 40);
  assert.equal(readCell(s.data, i, clockOf(40)).was, 4);
  assert.ok(readCell(s.data, i, clockOf(40)).age < 0.05);
});

test('state texture: only the changed rows are uploaded, in a few bands', () => {
  const a = buildArena('acre', 's'), lawn = new Lawn(a), s = new LawnState(lawn);
  s.bands();
  assert.equal(s.bands(), null);
  for (const z of [-15, -14.5, 0, 0.5, 14]) lawn.set(lawn.index(10, z), 2, 5);
  s.apply(lawn.take(), 5);
  const bands = s.bands();
  assert.equal(bands.length, 3);
  assert.ok(bands.reduce((n, [p, q]) => n + q - p, 0) < 12);
  for (let k = 0; k < a.H; k += 6) lawn.set(k * a.W + 40, 3, 6);
  s.apply(lawn.take(), 6);
  const many = s.bands();
  assert.ok(many.length <= 4);
  for (let k = 0; k < a.H; k += 6) assert.ok(many.some(([p, q]) => k >= p && k < q), 'row ' + k + ' is missing');
});

test('late joiners see the final picture without anything flipping', () => {
  const a = buildArena('moat', 'xl'), lawn = new Lawn(a), homes = homesFor(a, slots(8)).map((h, i) => ({ ...h, value: i + 1 }));
  paintHomes(lawn, homes, TURF.home);
  lawn.take();
  const s = new LawnState(lawn);
  s.bands();
  // The whole lawn arrives in one message with unknown times (see Mirror.full).
  let n = 0;
  for (let i = 0; i < lawn.N; i++) if (a.grass[i] && !lawn.home[i] && i % 3) lawn.set(i, 1 + (i % 8), NEVER), n++;
  s.apply(lawn.take(), 95);
  assert.ok(n > 4000);
  for (let i = 0; i < lawn.N; i++) if (a.grass[i]) { const c = readCell(s.data, i, clockOf(95)); assert.equal(c.own, lawn.own[i]); assert.ok(c.age > 1000, 'old land, full grown'); }
});

test('a porch that is added later is marked for the shader', () => {
  const a = buildArena('greens', 'm'), lawn = new Lawn(a), s = new LawnState(lawn);
  s.bands();
  markHome(lawn, 6, 6, 5, TURF.home);
  s.homes(20);
  const i = lawn.index(6, 6);
  assert.ok(s.data[i * 4] & FLAG.home);
  assert.ok(s.bands());
  assert.ok(!(s.data[lawn.index(-9, -3) * 4] & FLAG.home));
});

test('cells under the lava river and the growing ice are marked, and only where grass grows', () => {
  for (const [id, kind] of [['lava', 'river'], ['glacier', 'freeze']]) {
    const a = buildArena(id, 'xl'), s = new LawnState(new Lawn(a));
    let n = 0;
    for (let i = 0; i < a.N; i++) if (s.data[i * 4] & FLAG.sleeper) { n++; assert.ok(a.grass[i]); }
    assert.ok(n > 60, id + ': ' + n);
    // The rules cover exactly the same cells when it happens.
    const index = a.props.map((p, i) => (p.kind === kind ? i : -1)).filter((i) => i >= 0);
    for (const i of index) setProp(a, i, true);
    let covered = 0;
    for (let i = 0; i < a.N; i++) if (a.grass[i] && (a.what[i] === 3 || a.what[i] === 8)) covered++;
    assert.equal(covered, n);
  }
  const s = new LawnState(new Lawn(buildArena('acre', 'xl')));
  assert.ok(!s.data.some((v, k) => k % 4 === 0 && v & FLAG.sleeper));
});

test('garden: hits make tough grass shorter without a new owner, also far away from the mowers', () => {
  const a = buildArena('prism', 'g2'), lawn = new Lawn(a), s = new LawnState(lawn, true);
  s.bands();
  const near = lawn.index(1, 5), far = lawn.index(-25, -18);
  for (const i of [near, far]) { assert.ok(a.grass[i]); lawn.hp[i] = 0.4; lawn.hit[i] = 10; }
  s.scan([{ x: 1, z: 4, width: 2.6 }], 10);
  assert.ok(Math.abs(readCell(s.data, near, clockOf(10), true).hp - 0.4) < 0.01);
  for (let k = 0; k < Math.ceil(a.H / 6); k++) s.scan([], 10);
  assert.ok(Math.abs(readCell(s.data, far, clockOf(10), true).hp - 0.4) < 0.01);
  lawn.set(near, 1, 11);
  s.apply(lawn.take(), 11);
  assert.equal(readCell(s.data, near, clockOf(11), true).own, 1);
});

test('the clock of the texture wraps without flashes in a long lobby', () => {
  const a = buildArena('acre', 'porch'), lawn = new Lawn(a), s = new LawnState(lawn), i = lawn.index(8, 8);
  lawn.set(i, 3, 100);
  s.apply(lawn.take(), 100);
  for (let t = 100; t < 4200; t += 5) { s.scan([], t); const { age } = readCell(s.data, i, clockOf(t)); assert.ok(t - 100 < 15 || age > 14, t + ' s: ' + age); }
});

test('ground: every arena can be painted, bare where nothing grows, and the picture stays small', () => {
  for (const [id, size] of ALL.filter(([, size]) => ['m', 'xl', 'f2', 'g8', 'porch'].includes(size)).filter((_, i) => i % 3 === 0 || i > 28)) {
    const a = buildArena(id, size), p = bakePaint(a, planScenery(a).marks, 3), fixed = bakeFixed(a, p), inside = insideArena(a);
    assert.ok(p.w * p.h < 330000, id + size + ' ' + p.w + ' x ' + p.h);
    assert.equal(p.rect[2], a.w + MARGIN * 2);
    let bare = 0, green = 0;
    for (let i = 0; i < a.N; i++) {
      const x = ((i % a.W) + 0.5) / 2 - a.w / 2, z = (Math.floor(i / a.W) + 0.5) / 2 - a.h / 2, k = (Math.floor((z - p.rect[1]) * 3) * p.w + Math.floor((x - p.rect[0]) * 3)) * 4 + 3;
      assert.equal(fixed[i * 4], a.grass[i]);
      if (inside(x, z) < 1) continue;
      if (a.grass[i]) (green += p.data[k] > 100 ? 1 : 0), (bare += p.data[k] > 100 ? 0 : 1);
    }
    assert.ok(bare < green * 0.09, id + size + ': bare ground under ' + bare + ' of ' + green + ' tufts');
  }
});

test('themes: six complete sets of colours', () => {
  for (const [name, t] of Object.entries(THEMES)) {
    for (const key of ['ground', 'ground2', 'soil', 'path', 'edge', 'sand', 'shore', 'rock', 'cloud']) assert.match(t[key], /^#[0-9a-f]{6}$/, name + '.' + key);
    for (const key of ['top', 'horizon', 'fog', 'tint', 'sun', 'sky', 'earth']) assert.match(t.noon[key], /^#[0-9a-f]{6}$/, name + '.noon.' + key);
    assert.ok(t.leaf.length > 1 && t.flower.length > 1 && t.bloom.length > 1 && t.hill.length === 2);
    assert.ok(['wood', 'hedge', 'stone'].includes(t.fence.kind));
  }
  for (const def of [...Object.values(ARENAS), ...Object.values(GARDENS)]) assert.ok(THEMES[def.theme], def.name);
});

test('patterns and emblems: one of each per colour, tileable, neither empty nor full', () => {
  const { data, size } = bakeMarks(64);
  for (let layer = 0; layer < 16; layer++) {
    let sum = 0;
    for (let i = 0; i < size * size; i++) sum += data[layer * size * size + i];
    const part = sum / size / size / 255;
    assert.ok(part > 0.12 && part < 0.72, layer + ': ' + part.toFixed(2));
  }
  assert.equal(new Set(LAWN.map((c) => c.pattern)).size, 8);
  assert.equal(new Set(LAWN.map((c) => c.emblem)).size, 8);
  for (const c of LAWN) {
    assert.ok(EMBLEMS[c.emblem]);
    for (let k = 0; k < 40; k++) {
      const u = (k + 0.5) / 40, ink = (x, y) => Math.max(-0.01, Math.min(0.01, PATTERNS[c.pattern](x, y))); // what is drawn: a soft edge around 0
      assert.ok(Math.abs(ink(0.0001, u) - ink(0.9999, u)) < 0.006 && Math.abs(ink(u, 0.0001) - ink(u, 0.9999)) < 0.006, c.pattern + ' has a seam at ' + u);
    }
  }
});

test('scenery: nothing stands on the lawn or between the camera and the lawn', () => {
  const low = new Set(['bush', 'flowers', 'rock', 'crystal', 'mushroom', 'sled', 'sunflower', 'dog', 'grill']);
  for (const [id, size] of ALL) {
    const a = buildArena(id, size), p = planScenery(a), inside = insideArena(a);
    assert.ok(p.items.length > 40, id + size + ': ' + p.items.length + ' items');
    for (const o of p.items) {
      assert.ok(MODELS[o.model], o.model);
      assert.ok(inside(o.x, o.z) < -0.9, id + size + ' ' + o.model + ' stands ' + inside(o.x, o.z).toFixed(1));
      if (o.z > a.h / 2 + 1 && Math.abs(o.x) < a.w * 0.3 && inside(o.x, o.z) > -12) assert.ok(low.has(o.model), id + size + ': ' + o.model + ' hides the lawn');
    }
    assert.ok(p.hero.z < -a.h / 2 - 12);
    assert.deepEqual(planScenery(buildArena(id, size)).items, p.items, 'the same on every device');
  }
});

test('budget: scenery and hero of every arena', () => {
  for (const [id, size] of ALL) {
    const a = buildArena(id, size), sides = sceneryBatches(a).map((b) => b.triangles), hero = heroBatch(a).triangles;
    assert.ok(Math.max(...sides) < 48000, id + size + ' ' + sides);
    assert.ok(hero > 300 && hero < 9000, id + ' hero ' + hero);
  }
});

test('models are finite and closed', () => {
  for (const id of VERSUS) {
    const T = themeOf(buildArena(id, 's'));
    for (const [name, model] of Object.entries(MODELS)) {
      const b = new Batch();
      model(b.at(0, 0, 0), 3, T);
      assert.ok(b.count > 20, name);
      const n = b.count * 3;
      for (const key of ['position', 'out']) assert.ok(b.list[key].subarray(0, n).every(Number.isFinite), name + ' ' + key);
      assert.ok(Math.max(...b.index) < b.count, name);
    }
  }
  const b = new Batch();
  stallModel(b, { x: 0, z: 0, rx: 3, rz: 2, pay: 1.5, team: -1 });
  for (let c = 0; c < 8; c++) shedModel(b.at(c * 5, 0, 0), c);
  assert.ok(b.triangles < 14000, 'stall and eight sheds: ' + b.triangles);
});

test('liquids: ponds lie where the rules have them, the river ends at the fence and runs over its boxes', () => {
  for (const id of VERSUS) {
    const a = buildArena(id, 'xl'), g = liquidGeometry(a.props), wet = a.props.filter((p) => ['water', 'lava', 'ice'].includes(p.kind)).length;
    assert.equal(g.position.length / 3, wet * (5 * 44 + 1));
    assert.ok(g.index.every((i) => i < g.position.length / 3));
  }
  assert.equal(riverGeometry(buildArena('acre', 'xl')).index.length, 0);
  for (const size of ['s', 'xl']) {
    const a = buildArena('lava', size), r = riverGeometry(a), inside = insideArena(a), boxes = a.props.filter((p) => p.kind === 'river');
    assert.ok(r.index.length > 300);
    const n = r.position.length / 3;
    for (let k = 0; k < n; k++) {
      const x = r.position[k * 3], z = r.position[k * 3 + 2];
      assert.ok(inside(x, z) > -2, 'outside of the fence');
      const d = Math.min(...boxes.map((p) => { const dx = x - p.x, dz = z - p.z, c = Math.cos(p.turn), s = Math.sin(p.turn); return Math.max(Math.abs(dx * c - dz * s) - p.rx, Math.abs(dx * s + dz * c) - p.rz); }));
      assert.ok(d < 0.45, 'river leaves its box by ' + d.toFixed(2));
    }
    assert.ok(r.index.every((i) => i < n));
  }
});

test('camera: enough lawn in every window', () => {
  const RAD = Math.PI / 180;
  for (const [w, h] of [[390, 844], [360, 640], [844, 390], [1280, 720], [1920, 1080], [768, 1024], [2560, 1080]]) {
    const aspect = w / h, c = aspect < 1 ? CAMERA.tall : CAMERA.wide, far = distanceFor(aspect), half = (c.fov / 2) * RAD, p = c.pitch * RAD;
    const across = 2 * far * Math.tan(half) * aspect;
    assert.ok(across >= c.width - 0.01, w + ' x ' + h + ': ' + across.toFixed(1) + ' m wide');
    if (aspect >= 1) {
      const deep = far * Math.sin(p) * (1 / Math.tan(p - half) - 1 / Math.tan(p + half));
      assert.ok(deep >= 25.9, w + ' x ' + h + ': ' + deep.toFixed(1) + ' m deep');
    }
    assert.ok(far < 48, w + ' x ' + h + ': ' + far.toFixed(0) + ' m away');
  }
});

test('light: noon, golden hour, sunset, dusk', () => {
  const f = (screen, mode, t, len) => ({ screen, mode, t, left: Math.max(0, len - t) });
  assert.equal(hourOf(f('play', 'rumble', 10, 180)), 0);
  assert.ok(hourOf(f('play', 'rumble', 120, 180)) >= 1);
  assert.equal(hourOf(f('play', 'rumble', 180 - RUMBLE.rushFor + 1, 180)), 2);
  assert.equal(hourOf(f('results', 'rumble', 180, 180)), 3);
  assert.equal(hourOf(f('countdown', 'rumble', -2, 180)), 0);
  for (let t = 0, was = 0; t < 180; t++) { const h = hourOf(f('play', 'rumble', t, 180)); assert.ok(h >= was); was = h; }
});

test('grass: levels of detail stay inside the triangle budget', () => {
  // Tufts per square metre 4, visible lawn at most: phone 24 x 45 m, desktop 46 x 30 m plus the far rows.
  for (const [name, area, most] of [['low', 900, 60000], ['medium', 1000, 150000], ['high', 1500, 460000]]) {
    const list = DETAIL[name].map((d) => tuftGeometry(d.blades, d.segments).index.count / 3);
    assert.ok(list[0] >= list[1] && list[1] >= list[2]);
    assert.ok(list[1] * area * 4 < most, name + ': ' + list + ' = ' + list[1] * area * 4);
  }
  for (const key of ['uBedTips', 'uBedRoots', 'uBedMown', 'uBedTall']) assert.equal(lawnUniforms()[key].value.length, GRASS.length);
  assert.equal(lawnUniforms().uTips.value.length, GOLDEN + 1);
  assert.equal(worldUniforms({}).uMowA.value.length, 8);
});

test('things that fall end on the ground', () => {
  assert.equal(thud(0), 0);
  assert.equal(thud(1), 1);
  for (let t = 0; t <= 1; t += 0.01) assert.ok(thud(t) >= 0 && thud(t) <= 1.0001);
});

test('player colours can be told apart from wild grass and from each other', () => {
  // OKLab distance of the tips, times 100.
  const lab = (hex) => {
    const [r, g, b] = rgbOf(hex).map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const all = [...LAWN.map((c) => c.tip), '#2c8a45'].map(lab);
  for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(...all[i].map((v, k) => v - all[j][k])) * 100 > 14, i + ' and ' + j);
});
