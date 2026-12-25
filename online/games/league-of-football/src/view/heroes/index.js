// All bodies on the pitch. Skeleton: original models with baked clips and a team ring. Owner: heroes.
import { heroOf } from '../../data/heroes.js';
import { ACT, ACTS, SLOTS, STATUS } from '../../protocol.js';
import { COLORS } from '../look.js';
import { addGait, createPoser, parseClips } from './clips.js';

/** Heroes without a finished model borrow one, so nothing ever crashes. */
const MODEL = { kira: 'kira', nova: 'nova', zane: 'zane', brax: 'nova', pip: 'zane', ayla: 'kira', warden: 'nova' };
/** What an action looks like: [clip, playback speed, seconds to blend out, 'upper' = arms and torso only] */
const ACTION = {
  kick: ['kick_power', 1.1, 0.12], pass: ['kick_pass', 1.1, 0.1], lob: ['kick_loft', 1.1, 0.1], volley: ['kick_power', 1.3, 0.12], header: ['jump_header', 1.2, 0.12], poke: ['kick_pass', 1.4, 0.08], slide: ['slide_tackle', 1, 0.12], hop: ['air_tuck', 0.9, 0.12], leap: ['air_tuck', 0.5, 0.15], jump: ['jump_header', 0.8, 0.12],
  dash: ['sprint', 1.4, 0.1], cast: ['ult_blast', 1, 0.15], ult: ['ult_blast', 0.9, 0.2], getup: ['knockdown_recover', 1.4, 0.1], clash: ['kick_power', 1, 0.1], call: ['keep_throw', 0.8, 0.2, 'upper'], windup: ['kick_loft', 1, 0.1],
  diveL: ['keep_diveL', 1, 0.1], diveR: ['keep_diveR', 1, 0.1], catch: ['keep_hold', 1, 0.1], throw: ['keep_throw', 1.2, 0.12], punt: ['kick_power', 1, 0.12], punch: ['jump_header', 1.2, 0.1], help: ['keep_throw', 0.7, 0.2, 'upper'], cheer: ['ult_blast', 0.6, 0.3], dance: ['ult_blast', 0.7, 0.3], sad: ['keep_ready', 0.5, 0.3], panic: ['sprint', 1, 0.2], tired: ['keep_ready', 1, 0.3],
};
export function createHeroes(ctx) {
  const { THREE, scene, assets } = ctx, rows = Array(SLOTS).fill(null), anchorPoint = new THREE.Vector3();
  let bank = null;
  function make(slot, hero) {
    const model = MODEL[hero], gltf = assets.clone(assets.get('heroes/' + model + '.glb')), root = new THREE.Group(), body = gltf.scene;
    // The models are 1.8 m tall as they are. Do not measure them with Box3: skinned meshes under a scaled armature give nonsense.
    const tall = hero === 'warden' ? 2.3 : 1.8, bones = [];
    root.add(body); body.scale.multiplyScalar(tall / 1.8);
    body.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (o.skeleton) bones.push(...o.skeleton.bones); } });
    const team = slot >> 2, ring = new THREE.Mesh(team === 0 ? new THREE.RingGeometry(0.62, 0.74, 40) : new THREE.RingGeometry(0.66, 0.82, 4), new THREE.MeshBasicMaterial({ color: COLORS.team[team], transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -4 }));
    ring.rotation.x = -Math.PI / 2;
    scene.add(root, ring);
    return { hero, root, body, ring, tall, bones, poser: createPoser(bones, bank, model), phase: slot * 0.13 };
  }
  const drop = (r) => { scene.remove(r.root, r.ring); };
  return {
    async load() {
      const [head, data] = await Promise.all([assets.json('heroes/clips.json'), assets.bytes('heroes/clips.bin'), assets.preload(['heroes/kira.glb', 'heroes/nova.glb', 'heroes/zane.glb'])]);
      bank = parseClips(head, data);
    },
    update(dt, frame) {
      for (let i = 0; i < SLOTS; i++) {
        const b = frame.bodies[i];
        let r = rows[i];
        if (r && (!b || r.hero !== b.hero)) { drop(r); r = rows[i] = null; }
        if (!b) continue;
        r ??= rows[i] = make(i, b.hero);
        const grow = b.size / heroOf(b.hero).size;
        r.root.position.set(b.x, b.y, b.z); r.root.rotation.y = b.yaw; r.root.scale.setScalar(grow * (b.keeper ? 1 : heroOf(b.hero).size));
        const p = r.poser, a = ACTION[ACTS[b.act]];
        p.start();
        r.phase = addGait(p, b.status === STATUS.frozen ? 0 : b.speed, r.phase, dt);
        if (b.keeper && b.speed < 5) p.add(b.speed > 0.6 ? 'keep_shuffle' : 'keep_ready', b.speed > 0.6 ? r.phase * 1.2 : frame.time / 1000, 0.85);
        if (b.keeper && b.hasBall && b.act === ACT.none) p.add('keep_hold', 0, 1);
        if (a) { const c = p.clips[a[0]], t = b.at * a[1], end = c.loop ? 99 : c.seconds; p.add(a[0], t, Math.min(1, b.at / 0.06) * Math.min(1, Math.max(0, (end + a[2] - t) / a[2])), a[3]); }
        if (b.status === STATUS.knocked) p.add('knockdown_fall', Math.max(0, 1.4 - b.left), 1);
        else if (b.status === STATUS.lifted) p.add('air_tuck', 0.25, 0.8);
        p.apply();
        r.body.rotation.x = b.act === ACT.none ? Math.min(0.12, b.speed * 0.01) : 0;
        r.ring.position.set(b.x, 0.03, b.z);
      }
    },
    event() {},
    /** World position of a part of the body for effects and labels. part: 'head' 'chest' 'handL' 'handR' 'footL' 'footR'. Reused vector. */
    anchor(slot, part = 'chest') {
      const r = rows[slot], name = { head: 'Head', chest: 'Spine', handL: 'LeftHand', handR: 'RightHand', footL: 'LeftToeBase', footR: 'RightToeBase' }[part];
      return r ? r.bones.find((b) => b.name === name).getWorldPosition(anchorPoint) : null;
    },
    /** 'match' | 'line' | 'podium' | 'menu', see view/index.js */
    show() {},
    dispose() { rows.forEach((r) => r && drop(r)); },
  };
}
