// Demo: every body in every state, without rules. node tools/preview.mjs fighters --assets fighters
//   __demo.sheet([['warrior', 'smash', 0.35], ...])     up to 12 bodies, each photographed at its own moment of an act
//   __demo.runners() __demo.birds() __demo.hats('mage') __demo.props() __demo.states() __demo.lineup('lobby')     ready-made scenes
//   __demo.go(seconds)                                   time only moves when asked, so pictures are repeatable
import * as THREE from 'three';
import { createAssets } from '../../../../shared/assets.js';
import { BOON } from '../data/boons.js';
import { CLASSES, CLASS_IDS } from '../data/classes.js';
import { HAT_IDS } from '../data/awards.js';
import { unitColor } from '../data/palette.js';
import { createEngine } from '../engine.js';
import { createFighters } from '../fighters/index.js';
import { bits, emptyFrame } from '../protocol.js';
import { lineup } from '../sim/lineup.js';

export function mount(root) {
  const engine = createEngine(root, { quality: { start: 'high' } }), assets = createAssets({ base: './assets/' }), frame = emptyFrame();
  const ctx = { root, engine, assets, session: { frame }, parts: {}, settings: {} }, fighters = createFighters(ctx), units = frame.units;
  const demo = (window.__demo = { ready: false, frame, fighters, engine });
  let time = 0, live = null;
  Object.assign(frame, { screen: 'play' });
  Object.assign(frame.match, { phase: 'fight', arena: 'tusk', ffa: false });

  const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: '#c98a52', roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  engine.scene.add(floor);
  const camera = (x, y, z, tx, ty, tz) => {
    engine.camera.position.set(x, y, z);
    engine.camera.lookAt(tx, ty, tz);
  };
  /** Fills the picture with a scene of this width. up: height of the camera above what it looks at. */
  const fit = (wide, y, z = 0, up = 1.4) => {
    const half = Math.tan((engine.camera.fov * Math.PI) / 360), d = Math.max(wide / 2 / (half * engine.camera.aspect), 1.2 / half);
    camera(0, y + up, z + d, 0, y, z);
  };
  function clear() {
    for (const u of units) Object.assign(u, { on: false, form: 'fighter', act: 'none', actT: 0, castT: 0, status: 0, boons: [], hat: 'none', size: 1, hp: 1, vx: 0, vz: 0, y: 0, target: null, mark: 'none', me: false, ally: true });
    frame.things = [];
    live = null;
    fighters.update(frame, 1 / 60); // everybody leaves, so the next scene starts fresh
  }
  const unit = (i, data) => Object.assign(units[i], { on: true, name: 'P' + i, seat: 's' + i, cls: CLASS_IDS[i % 5], team: i % 2, x: 0, z: 0, yaw: 0, hpMax: 1000 }, data, { color: unitColor(data.team ?? i % 2, i, false) });
  /** Moves time. each(dt, t) may change the units before every step. */
  function go(seconds, each) {
    const n = Math.max(1, Math.round(seconds * 60));
    for (let k = 0; k < n; k++) {
      time += 1 / 60;
      frame.time = frame.clock = time;
      frame.dt = 1 / 60;
      for (const u of units) if (u.on) u.actT += 1 / 60;
      each?.(1 / 60, (k + 1) / 60);
      fighters.update(frame, 1 / 60);
    }
  }
  const grid = (n, i, wide = 2.6, deep = 3.4) => {
    const per = n > 6 ? 6 : n, row = (i / per) | 0, inRow = Math.min(per, n - row * per);
    return { x: ((i % per) - (inRow - 1) / 2) * wide, z: -row * deep };
  };
  Object.assign(demo, {
    go,
    camera,
    clear,
    unit,
    /** rows of [class, act, second, extra?]. extra: { yaw, status, castT, team, form, speed } */
    sheet(rows, turn = -0.55) {
      clear();
      const end = Math.max(...rows.map((r) => r[2])) + 0.6;
      rows.forEach(([cls, , , more], i) => unit(i, { cls, yaw: turn, ...grid(rows.length, i, 2.25), ...more, status: bits(more?.status ?? []) }));
      go(end, (dt, t) =>
        rows.forEach(([, act, at], i) => {
          const start = end - at;
          if (t >= start && units[i].act !== act) Object.assign(units[i], { act, actT: t - start });
        }),
      );
      fit(Math.min(6, rows.length) * 2.25 + 0.6, rows.length > 6 ? 1.1 : 1.15, rows.length > 6 ? -1 : 0, rows.length > 6 ? 2.6 : 1);
    },
    runners(cls = null, seconds = 1.23, speed = 1) {
      clear();
      const dirs = [0, Math.PI / 2, -Math.PI / 2, Math.PI, 0.75, 0];
      for (let i = 0; i < 12; i++) {
        const c = cls ?? CLASS_IDS[i % 5], g = grid(12, i, 2.7, 3.6), yaw = -0.5, a = yaw + dirs[i % 6], v = (i % 6 === 5 ? 10 : i % 6 === 3 ? 5 : CLASSES[c].speed) * speed;
        unit(i, { cls: c, yaw, x: g.x - Math.sin(a) * v * seconds, z: g.z - Math.cos(a) * v * seconds, vx: Math.sin(a) * v, vz: Math.cos(a) * v });
      }
      go(seconds, (dt) => units.forEach((u) => u.on && ((u.x += u.vx * dt), (u.z += u.vz * dt))));
      fit(15, 0.9, -1.2, 2.6);
    },
    birds(seconds = 0.4) {
      clear();
      const acts = ['none', 'peck', 'lay', 'bawk', 'flutter', 'dizzy', 'win', 'none', 'none', 'dizzy', 'none', 'hatch'], at = [2, 0.11, 0.22, 0.24, 0.25, 0.3, 1, 2, 2, 1.1, 0.5, 0.2];
      for (let i = 0; i < 12; i++) unit(i, { form: i === 10 ? 'egg' : 'chicken', yaw: [-0.5, 0.6, 0.2][i % 3], ...grid(12, i, 1.75, 2.3), hp: i === 7 ? 1 : 0, hat: HAT_IDS[i % HAT_IDS.length], act: 'none', y: i === 4 ? 0.9 : i === 5 ? 1.3 : 0, vx: 0, vz: i === 8 ? 8 : 0 });
      frame.things = [
        { id: 1, kind: 'egg', x: -4.6, y: 0, z: 2, yaw: 0, state: 1, team: 0 }, { id: 2, kind: 'egg', x: -3.9, y: 0, z: 2.2, yaw: 0, state: 1, team: 1 }, { id: 3, kind: 'goldegg', x: -3.1, y: 0, z: 2, yaw: 0, state: 1, team: 0 },
        { id: 4, kind: 'goldie', x: 3.6, y: 0, z: 2, yaw: -0.4, state: 0, team: 2 }, { id: 5, kind: 'chick', x: 2.4, y: 0, z: 2.3, yaw: 0.5, state: 0, team: 2 }, { id: 6, kind: 'chick', x: 1.9, y: 0, z: 2.1, yaw: -0.8, state: 0, team: 2 },
      ];
      go(2.2 + seconds, (dt, t) => units.forEach((u, i) => u.on && t > 2.2 + seconds - at[i] && u.act !== acts[i] && Object.assign(u, { act: acts[i], actT: 0 })));
      fit(10.6, 0.7, 0.6, 2);
    },
    /** All hats on one class, or every class with one hat. */
    hats(what = 'mage') {
      clear();
      const cls = CLASS_IDS.includes(what) ? what : null, n = cls ? 8 : 5;
      for (let i = 0; i < n; i++) unit(i, { cls: cls ?? CLASS_IDS[i], hat: cls ? HAT_IDS[i] : what, yaw: 0.35 * (i % 2 ? 1 : -1), ...grid(n, i, 1.9, 2.6), status: cls && i === 0 ? bits(['crown']) : 0 });
      go(0.6);
      const h = cls ? CLASSES[cls].height : 1.9;
      fit(cls ? 9 : 8.6, h * 0.62, -0.4, 1);
    },
    /** 4 looks on each of three classes from behind and front */
    props(list = [['bigweapon', 'boots', 'spiky', 'showoff'], ['loudmouth', 'lunch', 'grudge', 'hotfeet'], ['lastcluck', 'goose', 'stubborn', 'headstart', 'dinner']]) {
      clear();
      for (let i = 0; i < 10; i++) unit(i, { cls: CLASS_IDS[i % 5], boons: list[i % list.length].filter((b) => BOON[b]), yaw: i < 5 ? -0.35 : Math.PI - 0.5, x: ((i % 5) - 2) * 2.4, z: i < 5 ? 0 : -3.2 });
      go(0.6);
      fit(12, 0.9, -0.8, 2.4);
    },
    states() {
      clear();
      const list = [['warrior', ['ult']], ['shaman', ['ult']], ['rogue', ['ult']], ['mage', ['ult']], ['paladin', ['ult']], ['warrior', ['unarmed']], ['rogue', ['fade']], ['mage', ['root']], ['paladin', ['poison']], ['shaman', ['burn']], ['warrior', ['stun']], ['mage', ['immune']]];
      list.forEach(([cls, status], i) => unit(i, { cls, yaw: -0.4, ...grid(12, i), status: bits(status), team: (i + 1) % 2 }));
      go(1.4);
      fit(14.6, 1.1, -1.2, 2.6);
    },
    lineup(screen = 'lobby', crew = 6) {
      clear();
      frame.screen = screen;
      for (let i = 0; i < crew; i++) unit(i, { me: i === 0 });
      const list = units.filter((u) => u.on);
      lineup(list, screen === 'countdown' ? 'lobby' : screen, false, 0).forEach((p, i) => Object.assign(list[i], p));
      go(2.5);
      fit(9, 1.1, 0, 0.6);
    },
    flash(slot, color, ms) {
      fighters.flash(slot, color, ms);
      go(0.03);
    },
    play: (fn) => (live = fn),
  });
  (async () => {
    await fighters.preload();
    fighters.update(frame, 1 / 60);
    await engine.gfx.warmup?.(engine.scene, engine.camera);
    demo.sheet(CLASS_IDS.map((c) => [c, 'none', 1]));
    demo.ready = true;
  })().catch((e) => console.error(e));
  engine.frame((dt) => {
    engine.follow?.(new THREE.Vector3(0, 0, -1));
    live?.(dt);
  });
  return {};
}
