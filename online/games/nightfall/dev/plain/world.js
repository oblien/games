// Stand-in for the world: flat rooms, no darkness, only a ring at the edge of sight. Keeps the contract of client/parts.js.
import * as THREE from 'three';
import { createWorld, createTopDownCamera } from '../../../../shared/gfx.js';

export function createWorldView(root) {
  const w = createWorld(root, { look: 'underwater', fov: 30, sky: false, post: false, particles: 200, shadowArea: 26 });
  const { gfx, scene, camera } = w, rig = createTopDownCamera(camera, { distance: 24, tilt: 55, stiffness: 9, lookAhead: 0 });
  const draw = gfx.render, at = new THREE.Vector3(), ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let shown = null, level = null, id = '', wet = '';
  gfx.render = (s, c) => (shown && s === scene ? draw(shown[0], shown[1]) : draw(s, c));
  const things = new THREE.Group(), box = new THREE.BoxGeometry(1, 1, 1), mats = new Map();
  const mat = (color) => mats.get(color) ?? (mats.set(color, new THREE.MeshLambertMaterial({ color })), mats.get(color));
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#63f8e5', transparent: true, opacity: 0.35 }));
  scene.add(things, ring);
  const put = (parent, x, y, w2, h, d, color, base = 0) => {
    const m = new THREE.Mesh(box, mat(color));
    m.position.set(x, base + h / 2, y);
    m.scale.set(w2, h, d);
    parent.add(m);
    return m;
  };
  function build(deck, wings) {
    if (level) scene.remove(level);
    level = new THREE.Group();
    deck.rooms.forEach((r) => put(level, r.x + r.w / 2, r.y + r.h / 2, r.w, 0.1, r.h, wings.includes(r.wing) ? '#0b3f66' : (r.accent ?? '#35608a'), -0.1));
    deck.halls.forEach((h) => put(level, h.x + h.w / 2, h.y + h.h / 2, h.w, 0.1, h.h, '#27466b', -0.12));
    for (const v of deck.walls) put(level, (v.x1 + v.x2) / 2, (v.y1 + v.y2) / 2, Math.abs(v.x2 - v.x1) + 0.2, 1.1, Math.abs(v.y2 - v.y1) + 0.2, '#10294a');
    for (const p of deck.stations) put(level, p.x, p.y, 0.7, 0.5, 0.7, '#ffda3a');
    for (const p of deck.hatches) put(level, p.x, p.y, 1, 0.06, 1, '#8d99ad');
    for (const d of deck.duos) for (const p of [d.a, d.b]) put(level, p.x, p.y, 0.5, 0.9, 0.5, '#ff9f43');
    put(level, deck.table.x, deck.table.y, deck.table.r * 1.5, 0.8, deck.table.r * 1.5, '#b98b5e');
    put(level, deck.sub.x, deck.sub.y, 2.4, 1.4, 1.6, '#ffcf2e');
    scene.add(level);
  }
  return {
    gfx, scene, camera, quality: w.quality, particles: w.particles, handlers: w.quality.handlers,
    light: { patch: (material) => material },
    loop: (fn) => w.frame(fn),
    frame(f) {
      const now = f.deck.id ?? f.shared.round.map, wings = f.shared.lab.wet;
      if (now !== id || wings.join() !== wet) (id = now), (wet = wings.join()), build(f.deck, wings), rig.snap();
      at.set(f.camera.x, 0, f.camera.y);
      rig.distance = f.camera.mode === 'table' ? 20 : 27;
      rig.update(f.dt, at);
      w.follow(at);
      ring.visible = !f.sight.all;
      ring.position.set(f.sight.x, 0.05, f.sight.y);
      ring.scale.setScalar(f.sight.r);
      things.clear();
      for (const t of f.things) put(things, t.x, t.y, 0.5, 0.5, 0.5, t.kind === 'ball' ? '#ffffff' : t.kind === 'ink' ? '#1a1030' : '#63f8e5');
      if (f.motes) for (let i = 0; i < 24; i++) if ((f.view.motes >> i) & 1) put(things, f.motes[i * 2], f.motes[i * 2 + 1], 0.2, 0.2, 0.2, '#b6ff6a', 0.6);
      for (const c of f.cues) if (c.k === 'fx') w.particles?.emit('bubbles', { x: c.x, y: 0.6, z: c.y });
    },
    show: (s, c) => void (shown = s ? [s, c] : null),
    project(x, height, y, out = {}) {
      const p = new THREE.Vector3(x, height, y).project(camera);
      return Object.assign(out, { x: ((p.x + 1) / 2) * gfx.width, y: ((1 - p.y) / 2) * gfx.height, behind: p.z > 1 });
    },
    pick(px, py) {
      ray.setFromCamera(new THREE.Vector2((px / gfx.width) * 2 - 1, 1 - (py / gfx.height) * 2), camera);
      const p = ray.ray.intersectPlane(floor, new THREE.Vector3()) ?? at;
      return { x: p.x, y: p.z };
    },
    shake: (v) => w.fx.shake(v), punch: (v) => w.fx.fovKick(v), viewport() {},
    warm: async (progress) => progress(1),
    dispose: () => w.dispose(),
  };
}
