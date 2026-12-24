// hand.js: the player's own hands: one gloved hand with a skeleton (assets/models/hand.*, tools/blender/hand_rig.py),
// turned into a left one by its root's scale. How its fingers lie on every gun is worked out on the guns' own surfaces
// by dev/grips.html and kept in grips.js; what a hand does between (open, at rest, pointing) is written here.
//
// Exported API
//   createHand(model, left) -> {
//     root            Object3D at the hand frame of guns.js (origin on the axis of what is held, +Y toward the thumb,
//                     +Z toward the wrist; a right hand's palm on +X, a left one's on -X)
//     mesh, setPose(pose), setFore(dir)   dir: from the wrist to the elbow, in root's frame, unit length
//     wrist(out)      the wrist in root's frame
//   }
//   makePose(row) -> pose                 row: [x, y, z, f0..f3 (spread, three bends each), thumb (turn, lift, roll, two bends),
//                                         the palm's turn about y]: metres, then degrees: 3 + 16 + 5 + 1 numbers
//   mixPose(out, a, b, t)                 out may be a or b
//   poseOf(key) -> pose                   a row of grips.js or of POSES below, by name
//   handMaterial(model)

import { THREE } from '../three.js';
import { modelMaterial } from './models.js';
import { GRIPS } from './grips.js';

const D2R = Math.PI / 180;
const FINGER_BONES = 15;
const PALM = 15;                        // the palm's own turn comes after them in a pose's list

// at (the palm's face from the axis held, along x; then y, z), each finger's spread and bends, the thumb
export const POSES = {
  //            at               first               second             third              little               thumb
  rest: [0.012, 0, 0, 3, 24, 34, 18, 1, 28, 38, 20, -2, 32, 40, 22, -6, 36, 40, 22, 0, 0, 0, 14, 18],
  open: [0.014, 0, 0, 4, 12, 22, 12, 1, 14, 24, 12, -3, 18, 26, 14, -8, 22, 28, 16, -4, 6, 0, 6, 8],
  press: [0.006, 0, 0, 2, 10, 16, 8, 1, 12, 18, 8, -2, 24, 36, 20, -5, 34, 44, 26, 6, -6, 0, 18, 20],
  point: [0.010, 0, 0, 2, 6, 10, 6, 1, 58, 78, 40, -1, 64, 82, 44, -3, 68, 80, 44, 22, -10, 0, 26, 30],
};

const _m = new THREE.Matrix4();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();
const _q = new THREE.Quaternion();
const AX = new THREE.Vector3(1, 0, 0);
const AY = new THREE.Vector3(0, 1, 0);
const AZ = new THREE.Vector3(0, 0, 1);

// the thumb's first bone as the model was made: along dir, its back toward back
export function thumbBase(dir, back, out) {
  _z.fromArray(dir).normalize().negate();
  _x.fromArray(back).addScaledVector(_z, -_x.dot(_z)).normalize();
  _y.crossVectors(_z, _x);
  return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
}
const THUMB = new THREE.Quaternion();
thumbBase([-0.16, 0.60, -0.78], [0.72, 0.62, 0.30], THUMB);

export function makePose(row) {
  const p = { at: new THREE.Vector3(row[0], row[1], row[2]), q: [] };
  for (let i = 0; i < 4; i++) {
    const a = 3 + i * 4;
    p.q.push(new THREE.Quaternion().setFromAxisAngle(AX, row[a] * D2R).multiply(_q.setFromAxisAngle(AY, row[a + 1] * D2R)));
    p.q.push(new THREE.Quaternion().setFromAxisAngle(AY, row[a + 2] * D2R));
    p.q.push(new THREE.Quaternion().setFromAxisAngle(AY, row[a + 3] * D2R));
  }
  // the thumb: turned across the palm (about the hand's length), lifted (about its back), rolled about itself
  const t = new THREE.Quaternion().setFromAxisAngle(AZ, row[19] * D2R).multiply(_q.setFromAxisAngle(AX, row[20] * D2R)).multiply(THUMB);
  t.multiply(_q.setFromAxisAngle(AZ, row[21] * D2R));
  p.q.push(t, new THREE.Quaternion().setFromAxisAngle(AY, row[22] * D2R), new THREE.Quaternion().setFromAxisAngle(AY, row[23] * D2R));
  p.q.push(new THREE.Quaternion().setFromAxisAngle(AY, (row[24] || 0) * D2R));
  return p;
}

export const blankPose = () => ({ at: new THREE.Vector3(), q: Array.from({ length: PALM + 1 }, () => new THREE.Quaternion()) });

export function mixPose(out, a, b, t) {
  out.at.lerpVectors(a.at, b.at, t);
  for (let i = 0; i <= PALM; i++) out.q[i].slerpQuaternions(a.q[i], b.q[i], t);
  return out;
}

const made = new Map();
export function poseOf(key) {
  let p = made.get(key);
  if (!p) {
    const row = GRIPS[key] || POSES[key];
    if (!row) return null;
    p = makePose(row);
    made.set(key, p);
  }
  return p;
}

const mats = new Map();
export function handMaterial(model) {
  let m = mats.get(model.id);
  if (!m) {
    m = modelMaterial(model.map, model.normalMap, {
      name: 'hand', key: '-hand', skinned: true, grey: 0.4,
      // a studio's blacks are too deep for the game's light
      fragmentColour: 'diffuseColor.rgb = diffuseColor.rgb * 2.1 + vec3( 0.004 );',
    });
    mats.set(model.id, m);
  }
  return m;
}

export function createHand(model, left) {
  const rig = model.head.rig;
  const root = new THREE.Object3D();
  const turn = new THREE.Object3D();          // the mirror of a left hand
  turn.scale.x = left ? -1 : 1;
  root.add(turn);
  const mesh = new THREE.SkinnedMesh(model.lods[0], handMaterial(model));
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  turn.add(mesh);
  const bone = (parent, x, y, z) => { const b = new THREE.Bone(); b.position.set(x, y, z); parent.add(b); return b; };
  const palm = bone(mesh, 0, 0, 0);
  const fore = bone(palm, ...rig.wrist);
  const bones = [palm, fore];
  const chain = (at, len) => {
    let p = palm;
    for (let k = 0; k < 3; k++) {
      p = k ? bone(p, 0, 0, -len[k - 1]) : bone(p, ...at);
      bones.push(p);
    }
  };
  for (const f of rig.fingers) chain(f.at, f.len);
  chain(rig.thumb.at, rig.thumb.len);
  mesh.bind(new THREE.Skeleton(bones, model.binds), new THREE.Matrix4());
  const dir = new THREE.Vector3();
  return {
    root,
    mesh,
    bones,
    setPose(p) {
      palm.position.copy(p.at);
      palm.quaternion.copy(p.q[PALM]);
      for (let i = 0; i < FINGER_BONES; i++) bones[2 + i].quaternion.copy(p.q[i]);
    },
    setFore(d) {
      dir.copy(d);
      if (left) dir.x = -dir.x;
      fore.quaternion.setFromUnitVectors(AZ, dir.applyQuaternion(_q.copy(palm.quaternion).invert()));
    },
    wrist(out) {
      out.fromArray(rig.wrist).applyQuaternion(palm.quaternion).add(palm.position);
      if (left) out.x = -out.x;
      return out;
    },
  };
}
