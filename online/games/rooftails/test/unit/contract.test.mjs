// Tests of the shared contract: tables, wire format, collision, dressing, movement, mesh builder, worlds. No browser, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AWARDS, KINDS, KIND, LOOK_KEYS, LOOK_LISTS, MODES, TAUNTS, kindName, levelOf, roundPlan } from '../../src/core/tables.js';
import { ACTIONS, checkAction, packInput, packSnapshot, unpackInput, unpackSnapshot } from '../../src/core/wire.js';
import { createSpace, MOVER, roomPieces } from '../../src/core/space.js';
import { buildRound, dress, openZones } from '../../src/core/dress.js';
import { VIGNETTES } from '../../src/core/vignettes.js';
import { createNav } from '../../src/core/nav.js';
import { createBody, moveBody, tuning } from '../../src/core/motor.js';
import { cameraRig } from '../../src/core/rig.js';
import { forward, lookDir, rotate, yawTo } from '../../src/core/math.js';
import { MeshBuilder } from '../../src/kit/mesh.js';
import { WORLDS, PLAYABLE } from '../../src/worlds/index.js';

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, a + ' is not close to ' + b);
/** 12 x 12 m of floor with nothing on it */
const empty = (extra = {}) => ({ id: 'empty', bounds: [-6, -6, 6, 6], killY: -3, zones: [{ id: 'z', name: 'Z', rect: [-6, -6, 6, 6], y: 0 }], floors: [{ rect: [-6, -6, 6, 6], y: 0, surface: 'stone' }], rooms: [], solids: [], places: [], singles: [], lanes: [], shutters: [], warm: [], bells: [], gates: { patrol: [], hiders: [] }, yard: { x: 0, y: 0, z: 0, r: 5 }, paths: [], lamps: [], ...extra });

test('one direction convention: yaw 0 looks along -z and turns left', () => {
  assert.deepEqual(forward(0).map((v) => v + 0), [0, -1]);
  near(forward(Math.PI / 2)[0], -1);
  const d = lookDir(0.7, 0), f = forward(0.7), r = rotate(0, -1, 0.7);
  near(d[0], f[0]);
  near(r[0], f[0]);
  near(r[1], f[1]);
  near(yawTo(...forward(1.1)), 1.1);
});

test('tables: ids are unique, 39 kinds, every seat count has a fair plan', () => {
  assert.equal(KINDS.length, 39);
  assert.equal(new Set(KINDS.map((k) => k.id)).size, 39);
  for (const k of KINDS) assert.ok(kindName(k.index, 'market') !== kindName(k.index, 'village'), k.id);
  for (let n = 2; n <= 12; n++) {
    const p = roundPlan(n);
    assert.equal(p.patrol + p.hiders, n);
    assert.ok(p.catch * p.hiders >= 70 * p.patrol && p.catch * p.hiders <= 80 * p.patrol);
  }
  assert.equal(levelOf(174).level, 1);
  assert.equal(levelOf(175).level, 2);
  assert.equal(levelOf(850).level, 5);
  assert.deepEqual(Object.keys(LOOK_LISTS), LOOK_KEYS);
  assert.ok(MODES.some((m) => m.ready) && AWARDS.at(-1).key === '');
});

test('snapshot: full room with 48 movers survives the trip and fits the frame', () => {
  const actors = Array.from({ length: 12 }, (_, seat) => ({ seat, form: seat < 3 ? 'patrol' : 'ghost', x: seat - 20.5, y: 1.23, z: 12.99 - seat, yaw: seat * 0.4 - 2, pitch: 0.31, pose: 'aim', blaster: seat % 3, tank: 8, wet: seat % 2 === 0 }));
  const movers = Array.from({ length: 48 }, (_, id) => ({ id, kind: id % 39, color: id % 3, x: id * 0.7 - 20, y: 0.56, z: id * 0.3 - 9, yaw: id * 0.13 - 3, act: 'hop', wet: id % 3 === 0 }));
  const text = packSnapshot({ actors, movers, vitals: actors.map((a) => ({ seat: a.seat, dry: 0.5, nerve: 0.4 })) }), back = unpackSnapshot(text);
  assert.ok(text.length < 700, text.length + ' characters');
  actors.forEach((a, i) => { near(a.x, back.actors[i].x, 0.006); near(a.yaw, back.actors[i].yaw, 0.013); assert.equal(back.actors[i].pose, 'aim'); assert.equal(back.actors[i].wet, a.wet); });
  movers.forEach((m, i) => { near(m.x, back.movers[i].x, 0.006); near(m.yaw, back.movers[i].yaw, 0.004); assert.equal(back.movers[i].kind, m.kind); assert.equal(back.movers[i].act, 'hop'); });
  assert.equal(unpackSnapshot(text.slice(0, 20)), null);
  assert.equal(unpackSnapshot({}), null);
});

test('input and actions: garbage never gets through', () => {
  const p = { warp: 2, x: 1.2345, y: 0.5, z: -3, yaw: 1, lookYaw: 2, lookPitch: -0.5, flags: 5, seen: 123456 };
  assert.deepEqual(unpackInput(packInput(p)), { ...p, x: 1.234 + (unpackInput(packInput(p)).x - 1.234) });
  for (const bad of [null, {}, 'x', [], [1, 2, 3], [0, NaN, 0, 0, 0, 0, 0, 0, 0], [0, 1e9, 0, 0, 0, 0, 0, 0, 0], ['0', 0, 0, 0, 0, 0, 0, 0, 0]]) assert.equal(unpackInput(bad), undefined);
  assert.ok(checkAction('fire', { q: 1, x: 0, y: 1, z: 0, yaw: 1, pitch: 0, seen: 5000 }));
  for (const [n, d] of [['fire', { q: 1 }], ['fire', null], ['become', { target: -1 }], ['become', { target: 1.5 }], ['say', { n: 99 }], ['haunt', { target: 3, how: 'explode' }], ['toString', {}], ['nope', {}], ['looks', { looks: [1] }]]) assert.equal(checkAction(n, d), false, n);
  assert.ok(Object.values(ACTIONS).every((a) => a.via === 'press' || a.via === 'act'));
  assert.ok(checkAction('taunt', { n: TAUNTS.length - 1 }));
});

test('space: walls stop, doors and windows let through, roofs do not hold', () => {
  const layout = empty({ rooms: [{ id: 'r', name: 'R', zone: 0, x: 0, z: 0, y: 0, w: 4, d: 4, openings: [{ side: 'n', at: 0, w: 1.2, kind: 'door' }, { side: 'e', at: 0, w: 1.4, kind: 'window' }] }] }), s = createSpace(layout);
  assert.equal(roomPieces(layout.rooms[0]).filter((p) => p.role === 'lintel').length, 2);
  const walk = (x, z, dx, dz) => { const b = { x, y: 0, z }; for (let i = 0; i < 60; i++) s.slide(b, dx / 60, dz / 60); return b; };
  near(walk(0, -4, 0, 4).z, 0, 1e-6);
  near(walk(1.5, -4, 0, 4).z, -2.36, 0.01);
  assert.equal(s.ray(0, 1.2, 0, 1, 0, 0, 10).kind, 'none');
  near(s.ray(0, 0.5, 0, 1, 0, 0, 10).t, 2, 1e-6);
  near(s.ray(0, 1, 5, 0, 0, -1, 10).t, 5 - 2.16, 1e-6);
  assert.deepEqual(s.ray(0, 1, 5, 0, 0, -1, 10).n.map((v) => v + 0), [0, 0, 1]);
  assert.equal(s.support(0, 0, 3.2, 0.1).tag, 'roof');
  assert.equal(s.fits(KIND.stool.index, 0, 0, -2.08, 0).why, 'door');
  assert.ok(!s.sees(0, 0.3, 0, 5, 0.3, 0) && s.sees(0, 1.2, 0, 5, 1.2, 0));
});

test('space: props carry, block, turn with their yaw and can be moved', () => {
  const s = createSpace(empty()), table = KIND.table, bowl = KIND.bowl;
  s.put(1, table.index, 0, 0, 0, Math.PI / 2);
  near(s.ray(-3, 0.3, 0, 1, 0, 0, 9).t, 3 - table.d / 2, 1e-6);
  near(s.ray(0, 0.3, -3, 0, 0, 1, 9).t, 3 - table.w / 2, 1e-6);
  assert.ok(s.fits(bowl.index, 0, table.h, 0.3, 0).ok);
  assert.equal(s.fits(bowl.index, 0, table.h, 0.54, 0).why, 'edge');
  assert.equal(s.fits(bowl.index, 2, 0.5, 0, 0).why, 'air');
  assert.equal(s.fits(KIND.crate.index, 0.3, 0, 0, 0).why, 'prop');
  assert.equal(s.support(0, 0, 0.6, 0.1).id, 1);
  const spot = s.settle(KIND.crate.index, 0.5, 0, 0, 0);
  assert.ok(spot && s.fits(KIND.crate.index, spot.x, spot.y, spot.z, 0).ok);
  s.put(1, table.index, 4, 0, 4, 0);
  assert.equal(s.ray(-3, 0.3, 0, 1, 0, 0, 6).kind, 'none');
  s.take(1);
  assert.equal(s.props.size, 0);
  s.put(MOVER + 3, KIND.barrel.index, 0, 0, 0, 0);
  near(s.ray(-3, 0.3, 0, 1, 0, 0, 9).t, 2.7, 1e-6);
  assert.equal(s.ray(-3, 0.3, 0, 1, 0, 0, 9, { skip: MOVER + 3 }).kind, 'none');
});

test('every vignette fits into an empty room without losing a piece', () => {
  for (const [v, scene] of Object.entries(VIGNETTES))
    for (const yaw of [0, 90, 180, -90, 33])
      for (let seed = 1; seed <= 6; seed++) {
        const { props, dropped } = dress(empty({ places: [{ v, x: 0, z: 0, yaw }] }), seed);
        assert.deepEqual(dropped, [], v + ' ' + yaw + ' ' + seed);
        const least = scene.pieces.filter((p) => !p[4]?.opt).length;
        assert.ok(props.length >= least && props.length <= scene.pieces.length, v);
      }
});

test('dressing is the same on every device and different for every seed', () => {
  const { layout } = WORLDS.greybox, a = dress(layout, 5).props, b = dress(layout, 5).props, c = dress(layout, 6).props;
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.map((p) => p.x), c.map((p) => p.x));
  const open = openZones(layout, 3, 9), round = buildRound(WORLDS.greybox, 9, open);
  assert.equal(open.filter(Boolean).length, 3);
  const copies = KINDS.map((k) => round.props.filter((p) => p.kind === k.index && open[p.zone]).length);
  assert.ok(copies.filter((n) => n === 1 || n === 2).length <= 3, 'rare kinds ' + copies);
});

test('motor: jump height, walking off an edge, stairs, furniture does not squeeze through walls', () => {
  const s = createSpace(empty({ floors: [{ rect: [-6, -6, 6, 0], y: 0, surface: 'stone' }, { rect: [-6, 0, 6, 3], y: 0, y1: 1, axis: 'z', surface: 'wood' }, { rect: [-6, 3, 6, 6], y: 1, surface: 'stone' }] })), t = tuning('hider');
  const b = createBody(0, 0, -3), still = { x: 0, z: 0 };
  let top = 0;
  for (let i = 0; i < 60; i++) { moveBody(b, { ...still, jump: i === 0 }, 1 / 60, s, t); top = Math.max(top, b.y); }
  near(top, 1.23, 0.08);
  assert.ok(b.ground && b.y === 0);
  for (let i = 0; i < 80; i++) moveBody(b, { x: 0, z: 1, run: true }, 1 / 60, s, t);
  near(b.y, 1, 0.01);
  assert.ok(b.z > 4 && b.z < 6);
  let fell = false;
  for (let i = 0; i < 200 && !fell; i++) fell = moveBody(b, { x: 0, z: 1, run: true }, 1 / 60, s, t).fell;
  assert.ok(fell && b.y === 1 && b.z < 6.2, 'back on the last safe spot');
  const wings = createBody(0, 0, -3);
  for (let i = 0; i < 50; i++) moveBody(wings, { x: 1, z: 0, run: true, jump: i === 0 || i === 20, hold: true }, 1 / 60, s, t);
  assert.ok(wings.flap && wings.y > 1.3, 'wings carry');
});

test('camera: never inside a wall, crosshair starts next to the head', () => {
  const s = createSpace(empty({ solids: [{ x: 0, y: 0, z: 2, w: 6, h: 3, d: 0.4, tag: 'wall' }] }));
  const { camera, aim } = cameraRig({ role: 'patrol', kind: -1, locked: false, x: 0, y: 0, z: 1, zoom: 0, portrait: false, mover: -1 }, 0, 0, s);
  assert.ok(camera.z < 1.8 && camera.z > 1);
  near(aim.x, 0.42, 0.01);
  near(aim.dz, -1);
});

test('nav: finds the way through doors and over ramps', () => {
  const { space } = dress(WORLDS.greybox.layout, 1), nav = createNav(space), way = nav.path(0, 12, -17.3, 9.6);
  assert.ok(way.length > 1 && Math.hypot(way.at(-1)[0] + 17.3, way.at(-1)[1] - 9.6) < 0.5);
  assert.equal(nav.path(0, 12, 60, 60), null);
});

test('mesh builder: closed shapes face outwards', () => {
  const volume = (m) => { let v = 0; const p = m.pos; for (let i = 0; i < m.index.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => m.index[i + k] * 3); v += (p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c])) / 6; } return v; };
  for (const detail of [0, 1]) {
    near(volume(new MeshBuilder({ detail }).box(0, 0, 0, 1, 0.5, 0.6, 0xffffff).build()), 0.3, 0.006);
    near(volume(new MeshBuilder({ detail }).at(1, 1, 1, { yaw: 30, pitch: 20 }, (m) => m.cyl(0, 0, 0, 0.3, 0.7, 0xffffff, { sides: 24 })).build()), 0.198, 0.01);
    near(volume(new MeshBuilder({ detail }).ball(0, 0, 0, 0.3, 0.2, 0.4, 0xffffff, { sides: 20, rings: 14 }).build()), 0.1, 0.01);
    const m = new MeshBuilder({ detail }).box(0, 0, 0, 1, 0.5, 0.6, 1).quad([0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], 1).ball(0, 0, 0, 1, 1, 1, 1, { jitter: 0.2 }).sheet(2, 2, (u, v) => [u, u * v, -v], 1).prism([[0, 0], [1, 0], [1, 1]], 0, 1, 1).build();
    for (let i = 0; i < m.normal.length; i += 3) near(Math.hypot(m.normal[i], m.normal[i + 1], m.normal[i + 2]), 1, 0.001);
  }
});

test('worlds deliver everything the view asks for', () => {
  for (const id of PLAYABLE) {
    const { layout, kit, look, theme } = WORLDS[id];
    assert.equal(layout.id, id);
    for (const k of KINDS) for (const d of [0, 1]) assert.ok(kit.prop(k.id, 0, d).triangles > 0);
    assert.ok(kit.scene(layout).length > 0);
    for (const key of ['sun', 'sky', 'dome', 'fog', 'post', 'surface', 'weather', 'tail', 'dark']) assert.ok(look[key], id + ' look.' + key);
    assert.ok(theme.colors.hider && theme.colors.patrol && theme.music && theme.title);
  }
});
