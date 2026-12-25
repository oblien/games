// Gallery of the effects: one ability on two bodies, jump to any moment, and contact sheets.
//
//   node tools/preview.mjs fx --shots 4 --every 250 --run "__demo.play('mage.smash')"
//   __demo.play(id, { far, by, to })     runs in real time            __demo.at('mage.smash', 0.55)   stops at that moment
//   __demo.view('side' | 'game' | 'top' | 'low')                       __demo.arena('lion')
//   await __demo.sheet([{ id, at, far, view, title, run }], { w, h, cols })   many moments in one picture, returns a data URL. Draws only
//   what is in the picture, so twelve moments cost about as much as one film of a second
import * as THREE from 'three';
import { createAssets } from '../../../../shared/assets.js';
import { CLASS_IDS } from '../data/classes.js';
import { createEngine } from '../engine.js';
import { createFighters } from '../fighters/index.js';
import { createFx } from '../fx/index.js';
import { bits } from '../protocol.js';
import { createMockSession } from './mock.js';

export function mount(root, game) {
  const box = document.createElement('div');
  Object.assign(box.style, { position: 'absolute', inset: '0' });
  root.append(box);
  const engine = createEngine(box, { quality: { start: 'medium', auto: false } });
  const assets = createAssets({ base: './assets/' }), settings = { shake: 1, flashes: false }, session = createMockSession(game, { size: 4 }), { demo, frame } = session;
  const ctx = { root, game, engine, assets, settings, session, parts: {} }, broken = [];
  const make = (name, fn) => {
    try {
      ctx.parts[name] = fn(ctx);
    } catch (error) {
      broken.push(name + ': ' + error.message);
    }
  };
  // A floor of its own: quick to draw, and the gallery works while the arenas are being rebuilt
  make('world', () => ({ height: () => 0, dim: (share) => (dimmed = share) }));
  make('fighters', createFighters);
  make('fx', createFx);
  const { fx } = ctx.parts, focus = new THREE.Vector3();
  let manual = false, mute = false, angle = 'side', watch = null, dimmed = 0, places = [];
  session.onEvent((event) => {
    if (mute) return;
    for (const p of places) if ((event.name === 'knock' && event.to === p.slot) || (event.name === 'use' && event.by === p.slot && event.what.endsWith('.dash'))) p.free = true;
    for (const name of ['world', 'fighters', 'fx']) ctx.parts[name]?.onEvent?.(event, frame);
  });
  demo.calm();

  // ---- a stage for two
  function clean() {
    mute = true;
    places = [];
    for (let i = 0; i < 180; i++) session.update(0.1);
    mute = false;
    fx.actors.clear();
    fx.states.clear();
    fx.kit.clear();
    engine.gfx.timeScale = 1;
    for (const u of frame.units) if (u.slot < 8) Object.assign(u, { on: u.slot < 2, form: 'fighter', status: 0, mark: 'none', markT: 0, act: 'none', actT: 0, castT: 0, hp: 1, hype: 30, shield: 0, size: 1, y: 0 });
    frame.zones.length = frame.things.length = 0;
    frame.match.phase = 'fight';
    frame.fire = 99;
  }
  /** Attacker in slot 0 (me), victim in slot 1 */
  function stage(cls, other, far, x = 0, z = 0) {
    Object.assign(frame.units[0], { cls, on: true });
    Object.assign(frame.units[1], { cls: other, on: true });
    places = [{ slot: 0, x, z: z + far / 2, yaw: Math.PI, free: false }, { slot: 1, x, z: z - far / 2, yaw: 0, free: false }];
    demo.place(0, x, z + far / 2, Math.PI);
    demo.place(1, x, z - far / 2, 0);
    session.lock(1);
    session.update(1e-4);
  }
  const VIEWS = {
    side: (a, b, d) => ({ eye: [(a.x + b.x) / 2 + 5 + d * 0.42, 2.5, (a.z + b.z) / 2 + 1.6], aim: [(a.x + b.x) / 2, 1.05, (a.z + b.z) / 2], fov: 46 }),
    top: (a, b, d) => ({ eye: [(a.x + b.x) / 2, 9 + d, (a.z + b.z) / 2 + 5], aim: [(a.x + b.x) / 2, 0, (a.z + b.z) / 2], fov: 46 }),
    low: (a, b, d) => ({ eye: [(a.x + b.x) / 2 + 3 + d * 0.3, 0.8, a.z + 2.6], aim: [(a.x + b.x) / 2, 1.3, (a.z + b.z) / 2], fov: 52 }),
    victim: (a, b) => ({ eye: [b.x + 3.1, 1.9, b.z + 2.6], aim: [b.x, 1.0, b.z], fov: 46 }),
    caster: (a) => ({ eye: [a.x + 3.4, 1.9, a.z - 2.8], aim: [a.x, 1.0, a.z], fov: 46 }),
  };
  function look(name, far) {
    angle = name;
    fx.rig.hold(VIEWS[name] ? VIEWS[name](frame.units[0], frame.units[1], far) : null);
  }
  function tick(dt) {
    // Nobody walks away before he is hit
    for (const p of places) if (!p.free) demo.place(p.slot, p.x, p.z, p.yaw);
    session.setIntent({ x: 0, z: 0, yaw: places[0]?.yaw ?? 0 });
    session.update(dt);
    if (watch) watch();
    for (const name of ['world', 'fighters', 'fx']) ctx.parts[name]?.update?.(frame, dt);
  }

  const api = (window.__demo = Object.assign(demo, {
    ready: false, parts: ctx.parts, engine, broken,
    CLASS_IDS, clean, stage, tick, bits,
    /** More bodies: [{ slot, cls, x, z, yaw }] */
    crowd(list) {
      for (const c of list) {
        Object.assign(frame.units[c.slot], { on: true, ...(c.cls ? { cls: c.cls } : {}) });
        places.push({ slot: c.slot, x: c.x, z: c.z, yaw: c.yaw ?? 0, free: false });
      }
    },
    view: (name) => look(name, 5),
    begin(id, { far = 5, by, to = 'paladin' } = {}) {
      clean();
      const cls = by ?? id.split('.')[0];
      stage(cls, to === cls ? 'warrior' : to, far);
      look(angle, far);
    },
    show(id, options) {
      api.begin(id, options);
      manual = false;
      demo.play(id, 0, 1);
    },
    /** Runs to a moment and stops there */
    at(id, seconds, options) {
      api.begin(id, options);
      manual = true;
      demo.play(id, 0, 1);
      for (let t = 0; t < seconds; t += 1 / 60) tick(1 / 60);
    },
    resume: () => (manual = false),
    counts: () => fx.kit.count(),
    async sheet(list, { w = 480, h = 300, cols = 3, dt = 1 / 60, quality = 0.86 } = {}) {
      manual = true;
      Object.assign(box.style, { inset: 'auto', left: '0', top: '0', width: w + 'px', height: h + 'px' });
      await new Promise((done) => setTimeout(done, 60));
      const out = document.createElement('canvas'), g = out.getContext('2d');
      out.width = w * cols;
      out.height = h * Math.ceil(list.length / cols);
      const notes = [];
      for (const [i, cell] of list.entries()) {
        const { id = '', at = 0.5, far = 5, view = 'side', to = 'paladin', by, run, title, x = 0, z = 0 } = cell, cls = by ?? (id.split('.')[0] || 'warrior');
        clean();
        stage(cls, to === cls ? 'warrior' : to, far, x, z);
        look(view, far);
        fx.rig.snap();
        if (cell.before) new Function('demo', 'frame', 'fx', 'ctx', cell.before)(api, frame, fx, ctx);
        // Bodies need a moment to take their pose
        for (let t = 0; t < 0.4; t += dt) tick(dt);
        if (view !== 'game') look(view, far);
        if (id) demo.play(id, 0, 1);
        if (run) new Function('demo', 'frame', 'fx', 'ctx', run)(api, frame, fx, ctx);
        for (let t = 0; t < at; t += dt) {
          tick(dt * engine.gfx.timeScale);
          engine.fx.update(dt);
        }
        const u = frame.units[0], v = frame.units[1];
        engine.follow(focus.set((u.x + v.x) / 2, 0, (u.z + v.z) / 2));
        engine.camera.updateMatrixWorld();
        const began = performance.now();
        window.__qaDraw = true;
        for (let n = 0; n < (i ? 1 : 2); n++) {
          engine.sun.update(focus);
          engine.gfx.render(engine.scene, engine.camera);
        }
        window.__qaDraw = false;
        g.drawImage(engine.gfx.canvas, (i % cols) * w, Math.floor(i / cols) * h, w, h);
        g.font = '600 15px sans-serif';
        g.fillStyle = 'rgba(0,0,0,.55)';
        const text = title ?? `${id} ${at.toFixed(2)} s`;
        g.fillRect((i % cols) * w, Math.floor(i / cols) * h, g.measureText(text).width + 14, 22);
        g.fillStyle = '#fff';
        g.fillText(text, (i % cols) * w + 7, Math.floor(i / cols) * h + 16);
        notes.push(text + ': ' + Math.round(performance.now() - began) + ' ms ' + JSON.stringify(fx.kit.count()));
        await new Promise((done) => setTimeout(done, 0));
      }
      api.notes = notes;
      return out.toDataURL('image/jpeg', quality);
    },
  }));

  (async () => {
    const wait = (name, ...args) => Promise.resolve(ctx.parts[name]?.preload?.(...args)).catch((error) => broken.push(name + ': ' + error.message));
    await Promise.all([wait('fighters'), wait('fx')]);
    const sand = await assets.texture('world/tusk/dirt_c.webp', { srgb: true, repeat: 1, anisotropy: 4 }).catch(() => null);
    sand?.repeat.set(14, 14);
    const material = new THREE.MeshStandardMaterial({ map: sand, color: sand ? '#ffffff' : '#c47a3e', roughness: 1 }), floor = new THREE.Mesh(new THREE.CircleGeometry(46, 48), material), wall = new THREE.Mesh(new THREE.CylinderGeometry(46, 46, 5, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 1, side: THREE.BackSide }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    wall.position.y = 2.5;
    engine.scene.add(floor, wall);
    api.arena = (id) => {
      frame.match.arena = id;
      engine.mood(id);
      material.map = id === 'lion' ? null : sand;
      material.color.set(id === 'lion' ? '#dfe7f0' : '#ffffff');
      material.needsUpdate = true;
    };
    api.arena('tusk');
    clean();
    stage('mage', 'paladin', 5);
    look('side', 5);
    if (broken.length) console.warn('Gallery without ' + broken.join(', '));
    setTimeout(() => (api.ready = true), 300);
  })();
  engine.frame((dt) => {
    if (manual) return;
    tick(dt);
    engine.follow(focus.set(frame.units[0].x, 0, frame.units[0].z));
  });
  return {};
}
