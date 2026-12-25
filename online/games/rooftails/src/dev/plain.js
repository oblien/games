// The simplest view that can show a Frame: flat vertex colours, shared sky and sun. Stand-in until src/view is finished, and the
// stable background for world builders (node tools/shot.mjs --view plain). Same interface as src/view/index.js.
import * as THREE from 'three';
import { createWorld } from '../../../../shared/gfx.js';
import { DEG } from '../core/math.js';
import { KINDS } from '../core/tables.js';
import { FINISH, MeshBuilder } from '../kit/mesh.js';
import { placeFixtures } from '../core/space.js';

/** Mesh (kit) to three.js geometry with linear colours */
export function toGeometry(mesh) {
  const g = new THREE.BufferGeometry(), color = new Float32Array(mesh.color.length);
  for (let i = 0; i < color.length; i++) color[i] = (mesh.color[i] / 255) ** 2.2 * (mesh.finish[Math.floor(i / 3)] === FINISH.glow ? 3 : 1);
  g.setAttribute('position', new THREE.BufferAttribute(mesh.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(mesh.normal, 3));
  g.setAttribute('color', new THREE.BufferAttribute(color, 3));
  g.setAttribute('finish', new THREE.BufferAttribute(mesh.finish, 1));
  g.setIndex(new THREE.BufferAttribute(mesh.index, 1));
  return g;
}
const cat = (body, belly) => {
  const m = new MeshBuilder({ seed: 2 });
  m.use('fur').ball(0, 0.2, 0.05, 0.13, 0.13, 0.2, body, { bottom: belly }).ball(0, 0.38, -0.12, 0.15, 0.13, 0.13, body, { bottom: belly });
  for (const s of [-1, 1]) m.lathe(s * 0.08, 0.47, -0.1, [[0, 0.05], [0.09, 0]], body, { sides: 6 }).use('glow').ball(s * 0.055, 0.39, -0.24, 0.025, 0.03, 0.015, 0x8fe36b, { sides: 6, rings: 4 }).use('fur').rod([s * 0.07, 0, -0.05], [s * 0.07, 0.15, -0.05], 0.035, body).rod([s * 0.07, 0, 0.15], [s * 0.07, 0.15, 0.15], 0.035, body);
  return m.line(MeshBuilder.arc(0, 0.3, 0.27, 0.16, -120, 60, 6, 'zy'), 0.025, body).build();
};

export function createView(root, { worlds, onProgress = () => {}, onReady = () => {} }) {
  const stage = createWorld(root, { look: 'day', fov: 56, far: 200, shadowArea: 30 }), { scene, camera } = stage;
  const surface = new THREE.MeshLambertMaterial({ vertexColors: true }), clear = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.45 }), cache = new Map(), pool = [], dummy = new THREE.Object3D();
  const geometry = (key, make) => { if (!cache.has(key)) cache.set(key, toGeometry(make())); return cache.get(key); };
  const forms = { patrol: cat(0xffd426, 0xfff0a0), cat: cat(0xd9863f, 0xf7e2c0), ghost: cat(0xbfe9ff, 0xffffff) };
  let level = null, key = '', instances = new Map(), where = new Map();

  function load(round) {
    key = round.key;
    level?.removeFromParent();
    cache.clear();
    level = new THREE.Group();
    const { kit, layout, look } = worlds[round.world.id], add = (mesh, x = 0, y = 0, z = 0, yaw = 0, cast = true) => {
      const o = new THREE.Mesh(toGeometry(mesh), surface);
      o.position.set(x, y, z);
      o.rotation.y = yaw;
      o.castShadow = cast;
      o.receiveShadow = true;
      level.add(o);
      return o;
    };
    stage.setLook({ azimuth: look.sun.azimuth, elevation: look.sun.elevation, sun: look.sun.color, sunIntensity: look.sun.intensity, sky: look.sky.light, ground: look.sky.ground, ambient: look.sky.intensity, ...look.dome, fogNear: look.fog.near, fogFar: look.fog.far, ...look.post });
    for (const c of kit.scene(layout)) add(c.mesh, 0, 0, 0, 0, c.cast !== false);
    for (const p of layout.places) for (const f of placeFixtures({ ...p, y: p.y ?? round.space.floor(p.x, p.z)?.y ?? 0 }, layout)) add(kit.fixture(f.skin, f.w, f.h, f.d), f.x, f.y, f.z, f.yaw * DEG);
    for (const s of layout.shutters) if (s.zones.some((z) => !round.open[z])) add(kit.shutter(layout, s), s.x, s.y, s.z, (s.yaw ?? 0) * DEG);
    for (const m of kit.moving(layout)) add(m.mesh, m.x, m.y, m.z, m.yaw * DEG);
    for (const l of layout.lamps.slice(0, 6)) { const p = new THREE.PointLight(l.color, l.power * 6 * (look.lampPower ?? 1), l.range * 1.4, 1.6); p.position.set(l.x, l.y, l.z); level.add(p); }
    const groups = new Map();
    for (const p of round.props) { const k = p.kind + ':' + p.color; groups.has(k) ? groups.get(k).push(p) : groups.set(k, [p]); }
    [instances, where] = [new Map(), new Map()];
    for (const [k, list] of groups) {
      const [kind, color] = k.split(':').map(Number), o = new THREE.InstancedMesh(toGeometry(kit.prop(KINDS[kind].id, color, 0)), surface, list.length);
      list.forEach((p, i) => { where.set(p.id, [o, i]); place(o, i, p); });
      o.castShadow = o.receiveShadow = true;
      o.frustumCulled = false;
      level.add(o);
      instances.set(k, o);
    }
    scene.add(level);
    onProgress(1, 'Ready');
    onReady();
  }
  function place(o, i, p, scale = 1) {
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.yaw, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    o.setMatrixAt(i, dummy.matrix);
    o.instanceMatrix.needsUpdate = true;
  }
  let used = 0;
  function show(name, make, material, x, y, z, yaw, roll = 0) {
    const o = (pool[used] ??= (() => { const m = new THREE.Mesh(undefined, surface); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; })());
    used++;
    o.visible = true;
    o.geometry = geometry(name, make);
    o.material = material;
    o.position.set(x, y, z);
    o.rotation.set(0, yaw, roll);
  }
  function draw(frame) {
    const { round } = frame;
    if (!round) return;
    if (round.key !== key) load(round);
    for (const [id, p] of frame.moved) { const at = where.get(id); if (at) place(at[0], at[1], p, p.gone ? 0 : 1); }
    used = 0;
    for (const m of frame.movers) show('p' + m.kind + ':' + m.color, () => round.world.kit.prop(KINDS[m.kind].id, m.color, 0), surface, m.x, m.y + (m.act === 'still' ? 0 : 0.06), m.z, m.yaw, m.act === 'still' ? 0 : Math.sin(frame.clock * 18) * 0.12);
    for (const a of frame.actors) show(a.form, () => forms[a.form], a.form === 'ghost' ? clear : surface, a.x, a.y, a.z, a.yaw);
    for (let i = used; i < pool.length; i++) pool[i].visible = false;
    for (const e of frame.events) {
      if (e.type === 'shot') e.to.forEach((p) => stage.particles.emit('splash', new THREE.Vector3(...p)));
      if (e.type === 'poof' || e.type === 'burst') stage.particles.emit('dust', new THREE.Vector3(...e.at));
      if (e.type === 'stomp') stage.particles.emit('shockwave', new THREE.Vector3(...e.at));
    }
    const c = frame.camera;
    camera.position.set(c.x, c.y, c.z);
    camera.rotation.set(c.pitch, c.yaw, 0, 'YXZ');
    if (Math.abs(camera.fov - c.fov) > 0.01) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
    stage.follow(new THREE.Vector3(frame.me.x, frame.me.y, frame.me.z));
  }
  return {
    start(step) { stage.frame((_, __, raw) => draw(step(raw))); },
    get portrait() { return stage.gfx.height > stage.gfx.width; },
    canvas: stage.gfx.canvas,
    project(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); return { x: (v.x + 1) * 0.5 * stage.gfx.width, y: (1 - v.y) * 0.5 * stage.gfx.height, ok: v.z < 1 }; },
    viewport() {}, focus() {}, settings() {}, handlers: stage.quality.handlers, stats: () => stage.gfx.stats(), dispose: stage.dispose, stage,
  };
}
