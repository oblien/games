// Turns a rig of many small meshes into ONE skinned mesh plus one ink outline: 2 draw calls per character, whatever it wears.
// Build the rig from normal groups and meshes, mark every group that will move with `group.userData.bone = 'legL'`, then bake.
//   const hero = bakeRig(rigRoot, { material, outline: 0.035 });
//   scene.add(hero.object); hero.bones.legL.rotation.x = 0.4; hero.dispose();
// Bones keep the group's rest position, so animation code written for the groups works unchanged on hero.bones.
// flatten() does the same for things without bones: it returns plain arrays, see actors/batch.js.
import * as THREE from 'three';
import { INK } from '../content.js';

/** Outline thickness factor, shared by every ink material. actors.js keeps it at about 1.7 screen pixels. */
export const inkScale = { value: 1 };

/** Average of all normals at the same spot. Hard edges would tear the outline open. Cached per geometry. */
const smooth = new WeakMap();
export function hullNormals(g) {
  let out = smooth.get(g);
  if (out) return out;
  const p = g.attributes.position, n = g.attributes.normal, sums = new Map(), keys = [];
  for (let i = 0; i < p.count; i++) {
    const key = Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3);
    let s = sums.get(key);
    if (!s) sums.set(key, (s = { x: 0, y: 0, z: 0, seen: [] }));
    keys.push(s);
    // The same direction counts once, or a corner would lean towards the face with more triangles.
    const x = n.getX(i), y = n.getY(i), z = n.getZ(i);
    if (s.seen.some((q) => q[0] * x + q[1] * y + q[2] * z > 0.99)) continue;
    s.seen.push([x, y, z]);
    s.x += x; s.y += y; s.z += z;
  }
  out = new Float32Array(p.count * 3);
  keys.forEach((s, i) => {
    const l = Math.hypot(s.x, s.y, s.z) || 1;
    out.set([s.x / l, s.y / l, s.z / l], i * 3);
  });
  smooth.set(g, out);
  return out;
}

const V = new THREE.Vector3(), C = new THREE.Color(), M = new THREE.Matrix4(), N = new THREE.Matrix3();

/**
 * All meshes below `root` as flat arrays in the space of `root`. Bones become numbers.
 * @param {THREE.Object3D} root
 * @param {{outline?:number, shade?:number, names?:string[], groups?:THREE.Object3D[]}} [options]
 *   outline: metres, mesh.userData.outline overrides it (0: none). shade: darkens the lowest metres a little, like soft contact shadow
 * @returns {{position:Float32Array, normal:Float32Array, color:Float32Array, hull:Float32Array, bone:Uint8Array, mask:Uint8Array, index:Uint16Array, ink:Uint16Array}}
 *   hull: direction times thickness. mask: 1 where mesh.userData.tint is set (takes the colour of the instance). ink: triangles with an outline
 */
export function flatten(root, { outline = 0.035, shade = 0, groups = [root] } = {}) {
  root.updateMatrixWorld(true);
  const home = root.matrixWorld.clone().invert(), list = [];
  const nearest = (o) => { for (let p = o; p; p = p.parent) { const i = groups.indexOf(p); if (i >= 0) return i; } return 0; };
  let vertices = 0, corners = 0, inked = 0;
  root.traverse((o) => {
    if (!o.isMesh || o.visible === false || [].concat(o.material)[0].side === THREE.BackSide) return; // old outline hulls
    const g = o.geometry, count = g.index ? g.index.count : g.attributes.position.count, thick = o.userData.outline ?? outline;
    list.push({ o, g, count, thick, bone: nearest(o) });
    vertices += g.attributes.position.count;
    corners += count;
    if (thick > 0) inked += count;
  });
  const out = {
    position: new Float32Array(vertices * 3), normal: new Float32Array(vertices * 3), color: new Float32Array(vertices * 3), hull: new Float32Array(vertices * 3),
    bone: new Uint8Array(vertices), mask: new Uint8Array(vertices), index: new Uint16Array(corners), ink: new Uint16Array(inked),
  };
  let base = 0, at = 0, atInk = 0;
  for (const { o, g, count, thick, bone } of list) {
    const p = g.attributes.position, n = g.attributes.normal, vc = g.attributes.color, tint = [].concat(o.material)[0].color, sm = thick > 0 ? hullNormals(g) : null;
    M.multiplyMatrices(home, o.matrixWorld);
    N.getNormalMatrix(M);
    for (let i = 0; i < p.count; i++) {
      const k = (base + i) * 3;
      V.fromBufferAttribute(p, i).applyMatrix4(M).toArray(out.position, k);
      const dark = shade ? 0.74 + 0.26 * Math.min(1, Math.max(0, V.y / shade)) : 1;
      V.fromBufferAttribute(n, i).applyMatrix3(N).normalize().toArray(out.normal, k);
      if (sm) V.fromArray(sm, i * 3).applyMatrix3(N).normalize().multiplyScalar(thick).toArray(out.hull, k);
      if (tint) C.copy(tint);
      else C.setRGB(1, 1, 1);
      if (vc) (C.r *= vc.getX(i)), (C.g *= vc.getY(i)), (C.b *= vc.getZ(i));
      out.color[k] = C.r * dark; out.color[k + 1] = C.g * dark; out.color[k + 2] = C.b * dark;
      out.bone[base + i] = bone;
      out.mask[base + i] = o.userData.tint ? 1 : 0;
    }
    const flip = M.determinant() < 0, idx = g.index ? g.index.array : null;
    for (let i = 0; i < count; i += 3) {
      const a = base + (idx ? idx[i] : i), b = base + (idx ? idx[i + (flip ? 2 : 1)] : i + (flip ? 2 : 1)), c = base + (idx ? idx[i + (flip ? 1 : 2)] : i + (flip ? 1 : 2));
      out.index[at++] = a; out.index[at++] = b; out.index[at++] = c;
      if (thick > 0) (out.ink[atInk++] = a), (out.ink[atInk++] = b), (out.ink[atInk++] = c);
    }
    base += p.count;
  }
  return out;
}

/**
 * @param {THREE.Object3D} root  meshes with one coloured material each (material.color, optional vertex colours). Is not changed
 * @param {{material:THREE.Material, outline?:number, shade?:number}} options  material needs vertexColors. outline: thickness in metres,
 *   mesh.userData.outline overrides it (0: none)
 * @returns {{object:THREE.Group, mesh:THREE.SkinnedMesh, hull:THREE.SkinnedMesh, bones:Record<string,THREE.Bone>, triangles:number, solid:number, dispose:()=>void}}
 *   triangles: both meshes together. solid: without the outline
 */
export function bakeRig(root, { material, outline = 0.035, shade = 0 }) {
  root.updateMatrixWorld(true);
  const names = ['root'], groups = [root], parents = [-1];
  const nearest = (o) => { for (let p = o; p; p = p.parent) { const i = groups.indexOf(p); if (i >= 0) return i; } return 0; };
  root.traverse((o) => { if (o !== root && o.userData.bone) (parents.push(nearest(o.parent)), groups.push(o), names.push(o.userData.bone)); });
  const flat = flatten(root, { outline, shade, groups }), count = flat.bone.length;
  const skin = new Uint8Array(count * 4), weight = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++) (skin[i * 4] = flat.bone[i]), (weight[i * 4] = 255);
  const geometry = new THREE.BufferGeometry(), lines = new THREE.BufferGeometry();
  const attributes = {
    position: new THREE.BufferAttribute(flat.position, 3), normal: new THREE.BufferAttribute(flat.normal, 3), color: new THREE.BufferAttribute(flat.color, 3),
    skinIndex: new THREE.BufferAttribute(skin, 4), skinWeight: new THREE.BufferAttribute(weight, 4, true),
  };
  for (const [name, a] of Object.entries(attributes)) {
    geometry.setAttribute(name, a);
    if (name !== 'color' && name !== 'normal') lines.setAttribute(name, a);
  }
  lines.setAttribute('aHull', new THREE.BufferAttribute(flat.hull, 3));
  geometry.setIndex(new THREE.BufferAttribute(flat.index, 1));
  lines.setIndex(new THREE.BufferAttribute(flat.ink, 1));
  const bones = groups.map((g, i) => {
    const b = new THREE.Bone();
    b.name = names[i];
    if (!i) return b;
    // Rest pose relative to the parent bone.
    const local = new THREE.Matrix4().copy(groups[parents[i]].matrixWorld).invert().multiply(g.matrixWorld);
    local.decompose(b.position, b.quaternion, b.scale);
    return b;
  });
  bones.forEach((b, i) => i && bones[parents[i]].add(b));
  const mesh = new THREE.SkinnedMesh(geometry, material), hull = new THREE.SkinnedMesh(lines, hullMaterial('skin')), object = new THREE.Group();
  object.add(bones[0], hull, mesh);
  object.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  for (const s of [hull, mesh]) {
    s.bind(skeleton, new THREE.Matrix4());
    s.frustumCulled = false; // the caller hides mowers that are far off screen
  }
  return {
    object, mesh, hull, bones: Object.fromEntries(names.map((name, i) => [name, bones[i]])), solid: flat.index.length / 3, triangles: (flat.index.length + flat.ink.length) / 3,
    dispose: () => (geometry.dispose(), lines.dispose(), skeleton.dispose()),
  };
}

const inks = new Map();
/**
 * Back faces pushed out along `aHull` (direction times thickness), in the ink colour. One material per kind of mesh, because
 * three.js looks up the program again whenever a material moves between skinned, instanced and plain meshes.
 * @param {'skin'|'instanced'|'mesh'} kind
 */
export function hullMaterial(kind = 'mesh') {
  let m = inks.get(kind);
  if (m) return m;
  m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uInk = inkScale;
    s.vertexShader = 'attribute vec3 aHull; uniform float uInk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += aHull * uInk;');
  };
  m.customProgramCacheKey = () => 'rm-hull';
  inks.set(kind, m);
  return m;
}

let shared;
/** The simple version for static props: pushes along the vertex normal by the attribute `aInk` (metres). */
export function inkMaterial() {
  if (shared) return shared;
  shared = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  shared.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute float aInk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * aInk;');
  };
  return shared;
}
