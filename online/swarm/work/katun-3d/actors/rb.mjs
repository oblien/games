// Draws every member of a species in one call. A rig is a small tree of Object3D with one mesh per body part, posed on the
// CPU. The batch merges the parts into one geometry, keeps the trees as skeletons that are never drawn themselves,
// and copies their matrices into a texture that the vertex shader reads (RIG_GLSL in engine/shaders.js).
//
// const flock = createRigBatch(ink, () => makeSheep(cache), { max: 32, dyes: 2 });
// const ewe = flock.add();            // { root, ... whatever build() returned, dye(slot, 0xc4492f), show }
// ewe.root.position.set(x, y, z);
// flock.update();                     // once per frame, after posing. 1 draw call plus 1 in the shadow pass
// Set ewe.fresh = true when root.updateMatrixWorld(true) was already called this frame.
import { BufferAttribute, Color, DataTexture, FloatType, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NearestFilter, RGBAFormat } from 'three';

function partsOf(root) {
  const out = [];
  root.traverse((o) => o.isMesh && out.push(o));
  return out;
}
/** One geometry, every vertex knows its part. A dye (1 and up) marks what takes a colour per member: mesh.userData.dye for a
 * whole part or the vertex attribute `dye` of a Sculpt. Triangles marked `fine` come last: the shadow pass leaves them out. */
function merge(parts) {
  const vertices = parts.reduce((n, m) => n + m.geometry.attributes.position.count, 0), indices = parts.reduce((n, m) => n + (m.geometry.index?.count ?? m.geometry.attributes.position.count), 0);
  const position = new Float32Array(vertices * 3), normal = new Float32Array(vertices * 3), pigment = new Uint8Array(vertices * 3), finish = new Uint8Array(vertices), part = new Float32Array(vertices), dye = new Float32Array(vertices);
  const index = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices), fine = [];
  let v = 0, i = 0;
  parts.forEach((mesh, p) => {
    const g = mesh.geometry, a = g.attributes, n = a.position.count, tint = mesh.userData.dye ?? 0;
    for (let k = 0; k < n; k++) {
      for (let c = 0; c < 3; c++) {
        position[(v + k) * 3 + c] = a.position.getComponent(k, c);
        normal[(v + k) * 3 + c] = a.normal ? a.normal.getComponent(k, c) : 0;
        pigment[(v + k) * 3 + c] = a.pigment.array[k * a.pigment.itemSize + c];
      }
      finish[v + k] = a.finishId.array[k];
      part[v + k] = p;
      dye[v + k] = a.dye?.array[k] || tint;
    }
    const many = g.index?.count ?? n;
    for (let k = 0; k < many; k += 3) {
      const at = [0, 1, 2].map((c) => v + (g.index ? g.index.array[k + c] : k + c));
      if (a.fine?.array[at[0] - v]) fine.push(...at);
      else for (const j of at) index[i++] = j;
    }
    v += n;
  });
  const coarse = i;
  index.set(fine, i);
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normal, 3));
  geometry.setAttribute('pigment', new BufferAttribute(pigment, 3, true));
  geometry.setAttribute('finishId', new BufferAttribute(finish, 1));
  geometry.setAttribute('part', new BufferAttribute(part, 1));
  geometry.setAttribute('dye', new BufferAttribute(dye, 1));
  geometry.userData.coarse = coarse;
  return geometry;
}

/**
 * @template T
 * @param {import('../engine/ink.js').Ink} ink
 * @param {() => T & {root: import('three').Object3D}} build makes one rig. Must create the same parts in the same order every time
 * @param {{max?:number, dyes?:number, kind?:string, name?:string}} [options]
 */
export function createRigBatch(ink, build, { max = 16, dyes = 4, kind = 'actor', name = '' } = {}) {
  const template = build(), parts = partsOf(template.root), geometry = merge(parts), count = parts.length;
  const width = count * 3 + dyes, data = new Float32Array(width * max * 4), map = new DataTexture(data, width, max, RGBAFormat, FloatType);
  map.minFilter = map.magFilter = NearestFilter;
  const slots = new InstancedBufferAttribute(new Float32Array(max), 1);
  geometry.setAttribute('slot', slots);
  const uniforms = { rigMap: { value: map }, rigParts: { value: count } };
  const mesh = new Mesh(geometry, ink.material(kind, { defines: { RIG: 1 }, uniforms }));
  mesh.name = name;
  mesh.userData.depth = ink.rigDepth({ uniforms });
  mesh.frustumCulled = false;
  mesh.visible = false;
  // The shadow pass borrows the mesh with another material: small details are skipped there.
  mesh.onBeforeRender = (gpu, scene, camera, g, material) => g.setDrawRange(0, material === mesh.userData.depth ? g.userData.coarse : Infinity);
  ink.rigs.add(mesh);
  const members = [], free = Array.from({ length: max }, (_, i) => max - 1 - i), color = new Color();
  let spare = template;
  return {
    mesh, members, parts: count, triangles: geometry.index.count / 3, coarse: geometry.userData.coarse / 3,
    add() {
      if (!free.length) return null;
      const rig = spare ?? build(), slot = free.pop(), skeleton = partsOf(rig.root);
      if (skeleton.length !== count) throw Error('rig parts differ between members');
      spare = null;
      const member = Object.assign(rig, {
        show: true, fresh: false, slot, skeleton,
        /** Colour of a dye slot (1 and up), any three.js colour. Stored as display colour, like all pigments. */
        dye(n, value) {
          color.set(value).convertLinearToSRGB();
          data.set([color.r, color.g, color.b, 1], (slot * width + count * 3 + n - 1) * 4);
          return member;
        },
      });
      for (let n = 1; n <= dyes; n++) member.dye(n, 0x808080);
      members.push(member);
      return member;
    },
    remove(member) {
      const i = members.indexOf(member);
      if (i < 0) return;
      members.splice(i, 1);
      free.push(member.slot);
    },
    update() {
      let n = 0;
      for (const m of members) {
        if (!m.show) continue;
        slots.array[n++] = m.slot;
        if (!m.fresh) m.root.updateMatrixWorld(true);
        m.fresh = false;
        for (let p = 0, o = m.slot * width * 4; p < count; p++, o += 12) {
          const part = m.skeleton[p];
          if (!part.visible) {
            data.fill(0, o, o + 12);
            continue;
          }
          const e = part.matrixWorld.elements;
          data[o] = e[0]; data[o + 1] = e[4]; data[o + 2] = e[8]; data[o + 3] = e[12];
          data[o + 4] = e[1]; data[o + 5] = e[5]; data[o + 6] = e[9]; data[o + 7] = e[13];
          data[o + 8] = e[2]; data[o + 9] = e[6]; data[o + 10] = e[10]; data[o + 11] = e[14];
        }
      }
      geometry.instanceCount = n;
      mesh.visible = n > 0;
      if (!n) return;
      slots.needsUpdate = true;
      map.needsUpdate = true;
    },
    dispose() {
      ink.rigs.remove(mesh);
      geometry.dispose();
      map.dispose();
      mesh.material.dispose();
      mesh.userData.depth.dispose();
    },
  };
}
