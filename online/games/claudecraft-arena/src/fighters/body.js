// One fighter on the screen: surface, skeleton, weapons, props, hat. Gets its pose from the animator and writes matrices, nothing else.
import * as THREE from 'three';
import { Animator } from './animator.js';
import { Cloth } from './cloth.js';
import { WEAPONS } from './acts.js';
import { HEAD_FIT, measureHead } from './hats.js';
import { createSkin, dress } from './look.js';
import { buildProps } from './props.js';
import { below, Rig } from './rig.js';
import { trinketMaterial } from './shapes.js';

const { cos, max, sin, sqrt } = Math;

/** Quantised vertices become plain metres, so that masks, hats and matrices work in model space. */
function bake(source, matrix) {
  const g = source.clone(), p = source.attributes.position, n = source.attributes.normal, out = new Float32Array(p.count * 3), normals = new Float32Array(p.count * 3), v = new THREE.Vector3(), turn = new THREE.Matrix3().getNormalMatrix(matrix);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(matrix).toArray(out, i * 3);
    v.fromBufferAttribute(n, i).applyMatrix3(turn).normalize().toArray(normals, i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(out, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}
/** Everything the bodies of one class share. @param {{ body: any, weapons: Record<string, any> }} files loaded GLBs */
export function prepareClass(cls, model, lib, files) {
  const shape = lib.classes[model], rig = new Rig(shape.bones), scene = files.body.scene;
  scene.updateMatrixWorld(true);
  const near = scene.getObjectByName('body'), far = scene.getObjectByName('body_far') ?? near, { bones, boneInverses } = near.skeleton;
  // skin joint -> bone of the rig. Both levels use the same skin.
  const joint = bones.map((b) => rig.index[b.name]), rest = bones.map((b) => b.matrixWorld.clone()), space = new THREE.Matrix4().multiplyMatrices(rest[0], boneInverses[0]);
  const farJoint = far.skeleton.bones.map((b) => bones.findIndex((o) => o.name === b.name));
  const same = farJoint.every((j, i) => j === i), farSpace = new THREE.Matrix4().multiplyMatrices(far.skeleton.bones[0].matrixWorld, far.skeleton.boneInverses[0]);
  if (!same || joint.some((j) => j === undefined)) throw Error('Unexpected skeleton in ' + model);
  const geometry = bake(near.geometry, space), farGeometry = far === near ? geometry : bake(far.geometry, farSpace);
  const kit = {
    cls, model, lib, rig, shape, geometry, farGeometry, joint, count: bones.length, material: near.material, height: shape.height,
    restInverse: rest.map((m) => m.clone().invert()), restAt: Object.fromEntries(bones.map((b, i) => [b.name, new THREE.Vector3().setFromMatrixPosition(rest[i])])),
    index: Object.fromEntries(bones.map((b, i) => [b.name, i])), weapons: [],
  };
  kit.head = measureHead(geometry, kit.index.head);
  kit.headBone = rig.index.head;
  const under = new Set([kit.headBone, ...below(rig, kit.headBone)]);
  kit.onHead = joint.map((j) => under.has(j));
  kit.at = (name) => kit.restAt[name];
  const boxes = {};
  kit.box = (names) => (boxes[names.join()] ??= measure(geometry, names.map((n) => kit.index[n]).filter((i) => i !== undefined)));
  /** Radius of a limb between two heights, measured from the line between two joints. */
  kit.girth = (names, y0, y1, a, b) => {
    const { position: p, skinIndex, skinWeight } = geometry.attributes, joints = names.map((n) => kit.index[n]), list = [];
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y < y0 || y > y1) continue;
      let w = 0;
      for (let k = 0; k < 4; k++) if (joints.includes(skinIndex.getComponent(i, k))) w += skinWeight.getComponent(i, k);
      const t = (y - a.y) / (b.y - a.y || 1);
      if (w > 0.6) list.push(Math.hypot(p.getX(i) - a.x - (b.x - a.x) * t, p.getZ(i) - a.z - (b.z - a.z) * t));
    }
    list.sort((m, n) => m - n);
    return Math.min(0.24, list[(list.length * 0.93) | 0] ?? 0.1);
  };
  for (const [bone, file] of Object.entries(WEAPONS[cls])) {
    const glb = files.weapons[file].scene;
    glb.updateMatrixWorld(true);
    glb.traverse((o) => o.isMesh && kit.weapons.push({ bone: rig.index[bone], left: bone === 'weapon_l', geometry: bake(o.geometry, o.matrixWorld), material: o.material }));
  }
  kit.reach = max(0.4, ...kit.weapons.filter((w) => !w.left).map((w) => w.geometry.boundingBox.max.y));
  return kit;
}
function measure(geometry, joints) {
  const { position: p, skinIndex, skinWeight } = geometry.attributes, box = new THREE.Box3(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    let w = 0;
    for (let k = 0; k < 4; k++) if (joints.includes(skinIndex.getComponent(i, k))) w += skinWeight.getComponent(i, k);
    if (w > 0.6) box.expandByPoint(v.fromBufferAttribute(p, i));
  }
  if (box.isEmpty()) box.set(new THREE.Vector3(-0.1, 0, -0.1), new THREE.Vector3(0.1, 0.2, 0.1));
  return box;
}
class PoseSkeleton extends THREE.Skeleton {
  constructor(n) {
    super(Array.from({ length: n }, () => new THREE.Bone()));
    this.computeBoneTexture();
  }
  update() {}
}
const M = new THREE.Matrix4(), N = new THREE.Matrix4(), S = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();

export class Body {
  /** @param {ReturnType<typeof prepareClass>} kit */
  constructor(kit, parent) {
    this.kit = kit;
    this.cls = kit.cls;
    this.animator = new Animator(kit.model, kit.lib, kit.rig);
    this.cloth = new Cloth(this.animator, kit.shape);
    this.skin = createSkin(kit.cls);
    this.skeleton = new PoseSkeleton(kit.count);
    this.root = new THREE.Matrix4();
    this.group = new THREE.Group();
    this.group.matrixAutoUpdate = false;
    this.group.matrixWorldAutoUpdate = false;
    const material = dress(kit.material, this.skin), mesh = (geometry, m) => {
      const o = new THREE.SkinnedMesh(geometry, m);
      o.bindMode = 'detached';
      o.bind(this.skeleton, new THREE.Matrix4());
      return this.adopt(o);
    };
    this.near = mesh(kit.geometry, material);
    this.far = mesh(kit.farGeometry, material);
    this.far.visible = false;
    const dressed = new Map();
    this.weapons = kit.weapons.map((w) => {
      if (!dressed.has(w.material)) dressed.set(w.material, dress(w.material, this.skin, true));
      const o = this.adopt(new THREE.Mesh(w.geometry, dressed.get(w.material)));
      return Object.assign(o, { bone: w.bone, left: w.left });
    });
    this.propsKey = '';
    this.props = null;
    this.head = new THREE.Matrix4(); // where a hat sits, world space
    this.headScale = 1;
    this.weaponScale = 1;
    this.shieldAway = 0;
    parent.add(this.group);
  }
  adopt(o) {
    o.frustumCulled = false;
    o.castShadow = o.receiveShadow = true;
    o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false;
    this.group.add(o);
    return o;
  }
  /** @param {string[]} looks of the boons */
  wear(looks) {
    const key = looks.join();
    if (key === this.propsKey) return;
    this.propsKey = key;
    if (this.props) this.group.remove(this.props), this.props.geometry.dispose(), (this.props = null);
    const geometry = buildProps(looks, this.kit);
    if (!geometry) return;
    this.trinkets ??= trinketMaterial();
    this.props = new THREE.SkinnedMesh(geometry, this.trinkets);
    this.props.bindMode = 'detached';
    this.props.bind(this.skeleton, new THREE.Matrix4());
    this.adopt(this.props);
  }
  detail(far) {
    this.near.visible = !far;
    this.far.visible = far;
  }
  shadows(on) {
    for (const o of this.group.children) o.castShadow = on;
  }
  /** Pose -> matrices. x y z metres in the world, sx sy sz size of the body. */
  write(x, y, z, yaw, sx, sy, sz) {
    const { kit, animator } = this, { wp, wq } = animator.pose, out = this.skeleton.boneMatrices, { joint, restInverse, onHead } = kit;
    const c = cos(yaw), s = sin(yaw);
    this.root.set(c * sx, 0, s * sz, x, 0, sy, 0, y, -s * sx, 0, c * sz, z, 0, 0, 0, 1);
    const hs = this.headScale, h = kit.headBone * 3, hx = wp[h], hy = wp[h + 1], hz = wp[h + 2];
    for (let j = 0; j < joint.length; j++) {
      const b = joint[j], q = b * 4, qx = wq[q], qy = wq[q + 1], qz = wq[q + 2], qw = wq[q + 3], k = onHead[j] ? hs : 1;
      let px = wp[b * 3], py = wp[b * 3 + 1], pz = wp[b * 3 + 2];
      if (k !== 1) (px = hx + (px - hx) * k), (py = hy + (py - hy) * k), (pz = hz + (pz - hz) * k);
      const r00 = (1 - 2 * (qy * qy + qz * qz)) * k, r01 = 2 * (qx * qy - qw * qz) * k, r02 = 2 * (qx * qz + qw * qy) * k, r10 = 2 * (qx * qy + qw * qz) * k, r11 = (1 - 2 * (qx * qx + qz * qz)) * k, r12 = 2 * (qy * qz - qw * qx) * k, r20 = 2 * (qx * qz - qw * qy) * k, r21 = 2 * (qy * qz + qw * qx) * k, r22 = (1 - 2 * (qx * qx + qy * qy)) * k;
      const e = restInverse[j].elements, o = j * 16;
      for (let col = 0; col < 4; col++) {
        const a = e[col * 4], d = e[col * 4 + 1], f = e[col * 4 + 2], w = col === 3 ? 1 : 0;
        out[o + col * 4] = r00 * a + r01 * d + r02 * f + px * w;
        out[o + col * 4 + 1] = r10 * a + r11 * d + r12 * f + py * w;
        out[o + col * 4 + 2] = r20 * a + r21 * d + r22 * f + pz * w;
        out[o + col * 4 + 3] = w;
      }
    }
    this.skeleton.boneTexture.needsUpdate = true;
    this.near.matrixWorld.copy(this.root);
    this.far.matrixWorld.copy(this.root);
    if (this.props) this.props.matrixWorld.copy(this.root);
    for (const w of this.weapons) {
      const b = w.bone, k = w.left ? 1 + (this.weaponScale - 1) * 0.4 : this.weaponScale;
      M.compose(P.fromArray(wp, b * 3), Q.fromArray(wq, b * 4), S.setScalar(k));
      w.matrixWorld.multiplyMatrices(this.root, M);
      if (w.left && this.cls === 'paladin') w.visible = this.shieldAway <= 0;
    }
    // The hat: from the head bone up to the scalp, as wide as the head.
    const fit = HEAD_FIT[this.cls], width = kit.head.width * hs, rest = kit.restAt.head;
    M.compose(P.set(hx, hy, hz), Q.fromArray(wq, kit.headBone * 4), S.setScalar(1));
    // The head bone may be turned in rest pose: take the difference.
    M.multiply(N.copy(restInverse[kit.index.head]).setPosition(0, 0, 0));
    N.compose(P.set(0, (kit.head.y - rest.y) * hs + fit.up * width, (kit.head.z - rest.z) * hs + fit.ahead * width), Q.setFromEuler(E.set(-fit.tilt, 0, 0)), S.setScalar(width * 1.04 * fit.size));
    this.head.multiplyMatrices(this.root, M).multiply(N);
  }
  /** World position of a bone after write(). */
  bone(index, out) {
    return out.fromArray(this.animator.pose.wp, index * 3).applyMatrix4(this.root);
  }
  tip(out) {
    const { rig } = this.kit, b = rig.index.weapon_r, q = this.animator.pose.wq;
    return out.set(0, this.kit.reach * 0.92 * this.weaponScale, 0).applyQuaternion(Q.fromArray(q, b * 4)).add(P.fromArray(this.animator.pose.wp, b * 3)).applyMatrix4(this.root);
  }
  dispose() {
    this.group.removeFromParent();
    this.skeleton.dispose();
    for (const m of new Set(this.group.children.map((o) => o.material))) m.dispose();
    this.props?.geometry.dispose();
  }
}
/** Volume keeping squash: y factor k. */
export const breadth = (k) => 1 / sqrt(max(0.2, k));
