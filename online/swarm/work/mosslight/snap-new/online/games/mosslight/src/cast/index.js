// Everybody and everything that moves: travellers, ducks, sheep, the Mayor, Mossback, event things, water and feathers.
// First version: the old avatar plus one simple shape per kind, so that every event can be seen and played from the start.
// The cast package replaces all of it. See docs/PLAN.md.
import * as T from 'three';
import { actor as oldActor } from './actor.js';
import { legacyPose } from '../world/index.js';
import { NOBODY } from '../core/protocol.js';
import { SCALES } from '../core/content.js';

const COLORS = { pod: '#b06cff', honey: '#ffb21f', hotduck: '#ffd21f', crown: '#ffcf3f', crate: '#b5793e', balloon: '#ff6b8b', cart: '#7a5aa8', fountain: '#8fdcff', throne: '#ffe287', clover: '#7cf08a', sheep: '#fffaf0', egg: '#ffd84a', ring: '#ffe287', soap: '#ff9fc4', barnacle: '#8a6f8f', turtle: '#4f8a5b', wave: '#d5f6ff', gate: '#ff8a2b', item: '#b06cff', marker: '#ffffff', mayor: '#ff5a4f', bubble: '#bfefff', umbrella: '#ff658c', bees: '#ffd21f', duckbomb: '#ffb21f', plot: '#d8c9a3' };
const SIZE = { honey: [3.2, 0.12, 3.2], hotduck: [0.5, 0.5, 0.5], turtle: [9, 4, 9], throne: [1.2, 1.6, 1.2], fountain: [1.2, 1, 1.2], wave: [1, 0.3, 1], marker: [1, 0.1, 1], clover: [0.6, 0.15, 0.6], sheep: [0.7, 0.6, 0.9], mayor: [2.4, 3, 2.4], pod: [0.45, 0.45, 0.45] };

/** @returns {import('../core/types.js').CastView & {root:(i:number) => any}} */
export function createCast({ island }) {
  const { scene } = island, bodies = new Map(), things = new Map(), pose = {};
  const ball = new T.SphereGeometry(1, 16, 10), mats = new Map();
  const matOf = (c) => mats.get(c) ?? mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.7 })).get(c);
  const mesh = (c) => {
    const m = new T.Mesh(ball, matOf(c));
    scene.add(m);
    return m;
  };
  function body(a) {
    let b = bodies.get(a.i);
    if (!b) bodies.set(a.i, (b = { old: oldActor(scene, a.i), duck: mesh('#ffd21f'), beak: mesh('#ff8a2b') }));
    return b;
  }
  return {
    root: (i) => bodies.get(i)?.old.root,
    async load(progress) {
      progress(1);
    },
    update(f) {
      const seen = new Set();
      for (const a of f.actors) {
        if (!a.seen) continue;
        const b = body(a), duck = a.st.form === 'duck' || a.st.form === 'heckler', size = SCALES[a.st.scale];
        b.old.update(legacyPose(a, pose), a.ground, f.clock, a.speed > 0.08);
        b.old.root.visible = !duck && a.mode !== 'car' && a.mode !== 'rider' && a.st.form !== 'watch';
        b.old.root.scale.setScalar(size);
        b.duck.visible = b.beak.visible = duck;
        b.duck.scale.set(0.42, 0.4, 0.5);
        b.duck.position.set(a.x, a.y + 0.42 + Math.abs(Math.sin(a.walk)) * 0.12, a.z);
        b.beak.scale.set(0.16, 0.08, 0.2);
        b.beak.position.set(a.x + Math.sin(a.yaw) * 0.5, a.y + 0.62, a.z - Math.cos(a.yaw) * 0.5);
      }
      for (const { from: [x, y, z], dir: [u, v, w], far } of f.shots) island.splash?.([x, y, z], [x + u * far, y + v * far, z + w * far]);
      for (const [i, b] of bodies) if (!f.actors.some((a) => a.i === i)) (b.old.destroy(), scene.remove(b.duck, b.beak), bodies.delete(i));
      for (const e of f.ents) {
        seen.add(e.id);
        let m = things.get(e.id);
        if (!m || m.kind !== e.kind) {
          if (m) scene.remove(m.mesh);
          things.set(e.id, (m = { kind: e.kind, mesh: mesh(COLORS[e.kind] ?? '#ffffff') }));
        }
        const o = e.owner !== NOBODY && ['hotduck', 'crown', 'umbrella', 'bees', 'egg'].includes(e.kind) && f.actors.find((a) => a.i === e.owner), s = SIZE[e.kind] ?? [0.6, 0.6, 0.6];
        m.mesh.position.set(o ? o.x : e.x, o ? o.y + 2.35 * SCALES[o.st.scale] : e.y, o ? o.z : e.z);
        const k = e.kind === 'hotduck' ? 1 + (e.value / 255) * 0.8 : e.kind === 'wave' || e.kind === 'marker' ? Math.max(0.3, e.value / 8) : e.kind === 'pod' && e.state ? 0.25 : 1;
        m.mesh.scale.set(s[0] * k, s[1] * (e.kind === 'wave' ? 1 : k), s[2] * k);
        m.mesh.rotation.y = -e.yaw;
      }
      for (const [id, m] of things) if (!seen.has(id)) (scene.remove(m.mesh), things.delete(id));
    },
    event(name, args, f) {
      if (name === 'bang') island.burst?.(args[1], 2, args[2], 60, 1);
      if (name === 'duck') {
        const a = f.actors.find((o) => o.i === args[1]);
        if (a) island.burst?.(a.x, a.y + 1, a.z, 24, 1);
      }
    },
    portrait() {
      return document.createElement('canvas');
    },
    dispose() {
      for (const b of bodies.values()) b.old.destroy();
    },
  };
}
