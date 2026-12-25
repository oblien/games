// Demo: both arenas in every state, without rules. node tools/preview.mjs world --assets world --run "__demo.view('ring')"
//   __demo.arena('lion')            __demo.view('gate'|'middle'|'pillar'|'high'|'crowd'|'barricade'|'statue'|'north'|'side')   or  __demo.look([x, y, z], [tx, ty, tz], fov)
//   __demo.fire(20)  99 = none      __demo.ring('off'|'idle'|'red'|'blue'|'fight'|'move')     __demo.gates('intro'|'shut'|'barrels')
//   __demo.things(true)             __demo.dim(0.9)     __demo.heat(1)     __demo.event('stage', { kind: 'warn', ms: 2500 })     __demo.go(seconds)
import * as THREE from 'three';
import { createAssets } from '../../../../shared/assets.js';
import { isPhone } from '../../../../shared/gfx.js';
import { unitColor } from '../data/palette.js';
import { createEngine } from '../engine.js';
import { emptyFrame } from '../protocol.js';
import { createWorld3D } from '../world/index.js';

export function mount(root) {
  const phone = isPhone(), engine = createEngine(root, { quality: { start: phone ? 'medium' : 'high' } }), assets = createAssets({ base: './assets/', maxTextureSize: phone ? 1024 : 0 }), frame = emptyFrame();
  const ctx = { root, engine, assets, session: { frame }, parts: {}, settings: {} }, world = (ctx.parts.world = createWorld3D(ctx)), units = frame.units;
  const demo = (window.__demo = { ready: false, world, engine, frame, assets });
  Object.assign(frame, { screen: 'play', fire: 99, heat: 0.15 });
  Object.assign(frame.match, { phase: 'fight', arena: 'tusk', ffa: false, round: 2 });

  // Stand-ins with the size of fighters, to judge light, shadow and scale.
  const dummies = [];
  for (let i = 0; i < 6; i++) {
    const color = unitColor(i % 2, i, false), g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color, roughness: 0.7 }), a = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.0, 6, 14), skin), b = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), new THREE.MeshStandardMaterial({ color: '#c98d62', roughness: 0.8 }));
    a.position.y = 0.92, b.position.y = 1.95;
    for (const m of [a, b]) (m.castShadow = m.receiveShadow = true), g.add(m);
    engine.scene.add(g);
    dummies.push(g);
    Object.assign(units[i], { on: true, slot: i, team: i % 2, color, hp: 1, form: 'fighter', x: 0, y: 0, z: 0 });
  }
  const spots = { fight: [[-1.6, 3], [1.4, 1.2], [4, -3], [-5, -2], [8, 6], [-9, 9]], ring: [[-1.6, 3], [1.4, 1.2], [3, -3], [-3, -2], [22, 6], [-21, 9]] };
  const stand = (list) => list.forEach(([x, z], i) => Object.assign(units[i], { x, z }));
  stand(spots.fight);
  frame.me = frame.watch = units[0];

  const views = {
    gate: [[0, 3.4, 31], [0, 2.6, 0]], middle: [[0, 3.6, 9.5], [0, 1.5, -8]], pillar: [[-7, 1.1, 21], [-13, 3.6, 8]], high: [[0, 46, 34], [0, 0, 2]], crowd: [[-6, 3.2, 6], [-30, 4.6, -8]], barricade: [[10.5, 2.6, 7], [18, 0.9, -1]],
    statue: [[2, 2.4, 3.5], [9.5, 4.4, -8]], north: [[4, 3.2, -14], [0, 3.2, -36]], side: [[-14, 3, 4], [30, 4, -6]], sun: [[10, 3, 12], [-14, 5, -16]], ring: [[7, 5.5, 14], [0, 0.4, 0]], far: [[26, 13, 30], [0, 0, 0]],
  };
  demo.look = (from, to, fov) => {
    engine.camera.position.set(...from);
    if (fov) engine.gfx.fit(engine.camera, { fov });
    engine.camera.lookAt(...to);
  };
  demo.view = (name) => demo.look(...views[name]);
  demo.arena = async (id) => {
    demo.ready = false;
    const before = performance.now();
    await world.preload(id);
    frame.match.arena = id;
    world.show(id);
    await new Promise((done) => setTimeout(done, 50));
    demo.ready = true;
    return Math.round(performance.now() - before) + ' ms';
  };
  demo.fire = (r) => (frame.fire = r);
  demo.heat = (v) => (frame.heat = v);
  demo.dim = (share, ms) => world.dim(share, ms);
  demo.event = (name, data) => world.onEvent({ name, at: frame.time * 1000, ...data }, frame);
  demo.ring = (how) => {
    const m = frame.match;
    m.mode = how === 'off' ? 'arena' : 'ring';
    m.ring = how === 'off' ? null : { x: 0, z: 0, next: how === 'move' ? [0, 22] : null, at: 0 };
    stand(spots.ring);
    for (const u of units.slice(0, 4)) if (how === 'idle' || (how === 'red' && u.team === 1) || (how === 'blue' && u.team === 0)) u.x += 24;
  };
  demo.gates = (how) => {
    if (how === 'intro') Object.assign(frame.match, { phase: 'intro', round: 1 });
    if (how === 'shut') Object.assign(frame.match, { phase: 'fight', round: 2 });
    if (how === 'barrels') demo.event('stage', { kind: 'warn', x: 0, z: -34, ms: 2500 });
  };
  let rolling = false;
  demo.things = (on = true) => {
    rolling = on;
    frame.things = on
      ? [...[-6, -2.5, 1, 4.5, 8].map((x, i) => ({ id: 10 + i, kind: 'barrel', x, y: 0, z: -2 - i * 2.2, yaw: 0.1, state: 0, team: 2 })), { id: 20, kind: 'drumstick', x: 2.6, y: 0, z: 4.5, yaw: 0, state: 0, team: 2 }, { id: 21, kind: 'totem', x: -3.6, y: 0, z: 4, yaw: 0.4, state: 0, team: 0 }, { id: 22, kind: 'totem', x: 5.4, y: 0, z: 3, yaw: -0.4, state: 0, team: 1 }]
      : [];
  };
  /** Counts what this package draws: draw calls and triangles of the visible arena in the current view, without fighters, shadows and effects. */
  demo.count = () => {
    const box = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(engine.camera.projectionMatrix, engine.camera.matrixWorldInverse)), out = { calls: 0, triangles: 0, big: {} };
    world.debug.arena?.root.traverseVisible((o) => {
      if (!o.geometry || (o.frustumCulled && !box.intersectsObject(o))) return;
      const g = o.geometry, n = (o.isPoints ? 0 : (g.index?.count ?? g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? g.instanceCount : 1);
      out.calls++;
      out.triangles += n;
      const key = o.name.replace(/_.*|\d/g, '');
      out.big[key] = Math.round((out.big[key] ?? 0) + n);
    });
    return JSON.stringify(out);
  };
  demo.memory = () => JSON.stringify({ ...engine.gfx.renderer.info.memory, programs: engine.gfx.renderer.info.programs.length });
  const step = (dt) => {
    frame.time += dt;
    frame.clock += dt;
    frame.dt = dt;
    if (rolling) for (const t of frame.things) if (t.kind === 'barrel') (t.z += dt * 7), t.z > 30 && (t.z = -30);
    world.update(frame, dt);
  };
  /** Moves time without drawing. */
  demo.go = (seconds) => {
    for (let t = 0; t < seconds; t += 1 / 30) step(1 / 30);
  };
  demo.view('gate');
  demo.arena(window.name === 'lion' ? 'lion' : 'tusk').catch((e) => console.error(e));
  engine.frame((dt) => {
    dummies.forEach((g, i) => (g.position.set(units[i].x, 0, units[i].z), (g.visible = demo.people !== false)));
    step(Math.min(dt, 0.05));
  });
  return {};
}
