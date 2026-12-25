// Stand-in for the axolotls: a capsule with a nose. Keeps the contract of client/parts.js.
import * as THREE from 'three';
import { COLORS, SCENES } from '../../src/data/looks.js';

export function createActors(world) {
  const group = new THREE.Group(), body = new THREE.CapsuleGeometry(0.36, 0.7, 4, 10).translate(0, 0.72, 0), nose = new THREE.ConeGeometry(0.16, 0.4, 8).rotateX(Math.PI / 2).translate(0, 0.95, 0.45);
  const list = new Map(), flat = new Map(), pictures = new Map(), heads = new Map();
  world.scene.add(group);
  const paint = (color, ghost) => world.light.patch(new THREE.MeshLambertMaterial({ color, transparent: true, opacity: ghost ? 0.45 : 1 }), { mode: 'body' });
  const make = (color, ghost) => {
    const g = new THREE.Group(), m = paint(color, ghost);
    g.add(new THREE.Mesh(body, m), new THREE.Mesh(nose, m));
    group.add(g);
    return g;
  };
  let playing = null;
  return {
    frame(f) {
      heads.clear();
      const live = new Set();
      for (const a of f.actors) {
        const color = COLORS[a.look.color].hex, key = a.h + color + a.ghost;
        live.add(key);
        if (!list.has(key)) list.set(key, make(color, a.ghost));
        const g = list.get(key), bob = a.speed > 0.4 ? Math.abs(Math.sin(f.clock * 11 + a.h)) * 0.12 : 0;
        g.position.set(a.x, bob + (a.ghost ? 0.5 : 0), a.y);
        g.rotation.y = Math.PI / 2 - a.facing;
        g.scale.setScalar(Math.max(0.01, a.fade) * (f.card?.n.size ?? 1) * (a.pose === 'swell' ? 1.5 : 1));
        g.children[0].material.emissive.set(a.glow ? '#ff2040' : a.pose === 'work' ? '#332200' : '#000000');
        heads.set(a.i, { x: a.x, height: 1.9, y: a.y });
      }
      for (const [key, g] of list) if (!live.has(key)) group.remove(g), g.children[0].material.dispose(), list.delete(key);
      const down = new Set(f.bodies.map((b) => b.i));
      for (const b of f.bodies) {
        if (!flat.has(b.i)) flat.set(b.i, make(COLORS[b.look.color].hex, false));
        flat.get(b.i).position.set(b.x, 0.3, b.y);
        flat.get(b.i).rotation.set(0, 0, Math.PI / 2);
      }
      for (const [i, g] of flat) if (!down.has(i)) group.remove(g), flat.delete(i);
    },
    portrait(dress, { size = 64, side = null } = {}) {
      const key = dress.color + ':' + size + side;
      if (!pictures.has(key)) {
        const c = document.createElement('canvas'), g = c.getContext('2d');
        c.width = c.height = size * 2;
        c.style.width = c.style.height = size + 'px';
        g.fillStyle = COLORS[dress.color].hex;
        g.arc(size, size, size * 0.9, 0, 7);
        g.fill();
        g.fillStyle = '#071733';
        for (const x of [0.65, 1.35]) g.beginPath(), g.arc(size * x, size * 0.9, size * 0.14, 0, 7), g.fill();
        pictures.set(key, c);
      }
      const from = pictures.get(key), copy = from.cloneNode();
      copy.getContext('2d').drawImage(from, 0, 0);
      return copy;
    },
    play: (kind) => new Promise((resolve) => ((playing = resolve), setTimeout(resolve, SCENES[kind].ms))).then(() => void (playing = null)),
    stop: () => playing?.(),
    get playing() {
      return !!playing;
    },
    head: (i) => heads.get(i) ?? null,
    warm: async () => {},
    dispose: () => world.scene.remove(group),
  };
}
