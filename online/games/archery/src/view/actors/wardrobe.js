// Loads the baked archers (tools/bake/bake.mjs) and hands out meshes. Vertices are shared by everybody who wears the same hero.
import * as THREE from 'three';
import { HEROES } from '../../data/heroes.js';
import { bowMaterial, clothMaterial } from './paint.js';
import { createRig } from './pose.js';
import { unpack } from './unpack.js';

let blank = null;
/** Skin tone until the picture is there. */
const plain = () => { if (!blank) (blank = new THREE.DataTexture(new Uint8Array([214, 164, 128, 255]), 1, 1)), (blank.colorSpace = THREE.SRGBColorSpace), (blank.needsUpdate = true); return blank; };
const SKIN = (body, look) => `heroes/skins/${body.toLowerCase()}-${(look % 3) + 1}.webp`;

/** @param {any} assets shared/assets.js */
export function createWardrobe(assets) {
  const files = new Map(), skins = new Map();
  let rig = null;
  const attribute = (a, n, normalized = true) => new THREE.BufferAttribute(a, n, normalized);

  function skin(body, look) {
    const path = SKIN(body, look);
    if (!skins.has(path)) skins.set(path, assets.texture(path, { flipY: false, anisotropy: 4 }).catch((e) => (skins.delete(path), console.warn('skin', path, e?.message), null)));
    return skins.get(path);
  }

  function open({ head, data }) {
    const { body, bow } = head, half = body.box.half, h2 = bow.box.half;
    return {
      hero: head.hero, head,
      parts: { position: attribute(data.position, 4), normal: attribute(data.normal, 4), uv: attribute(data.uv, 2), cloth: attribute(data.cloth, 4, false), skinIndex: attribute(data.joints, 4, false), skinWeight: attribute(data.weights, 4) },
      index: new THREE.BufferAttribute(data.index, 1), lods: body.lods,
      bind: new THREE.Matrix4().makeTranslation(...body.box.mid).scale(new THREE.Vector3(half, half, half)),
      bowParts: { position: attribute(data.bowPosition, 4), normal: attribute(data.bowNormal, 4), bent: attribute(data.bowBent, 4), bentNormal: attribute(data.bowBentNormal, 4), paint: attribute(data.bowPaint, 4) },
      bowIndex: new THREE.BufferAttribute(data.bowIndex, 1), bowLods: bow.lods,
      bowMatrix: new THREE.Matrix4().fromArray(bow.matrix).multiply(new THREE.Matrix4().makeTranslation(...bow.box.mid)).scale(new THREE.Vector3(h2, h2, h2)),
    };
  }
  const geometry = (parts, index, radius) => {
    const g = new THREE.BufferGeometry();
    for (const k in parts) g.setAttribute(k, parts[k]);
    g.setIndex(index);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), radius);
    return g;
  };

  return {
    get rig() { return rig; },
    async load() {
      rig = createRig(await unpack(await assets.bytes('heroes/rig.bin')));
      await Promise.all(HEROES.map(async (h) => {
        files.set(h.id, open(await unpack(await assets.bytes(`heroes/${h.id}.bin`))));
        await skin(rig.heroes[h.id].body, 0);
      }));
    },
    file: (hero) => files.get(hero),
    skin: (hero, look) => skin(rig.heroes[hero].body, look),
    /** Body and bow for one archer, not yet in the scene. pose: Pose. */
    async dress(pose, hero, look = 0) { return this.wear(pose, hero, await skin(rig.heroes[hero].body, look)); },
    wear(pose, hero, map) {
      const f = files.get(hero), info = rig.heroes[hero], cloth = clothMaterial(map ?? plain(), info.tints), g = geometry(f.parts, f.index, 2), body = new THREE.SkinnedMesh(g, cloth);
      body.name = 'Archer ' + hero;
      body.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.7);
      body.bind(pose.skeleton, f.bind);
      pose.model.add(body);
      const bowGeometry = geometry(f.bowParts, f.bowIndex, 1.8), bow = new THREE.Mesh(bowGeometry, bowMaterial(f.head.bow.color));
      bow.name = 'Bow ' + hero;
      bow.matrixAutoUpdate = false;
      bow.matrix.copy(f.bowMatrix);
      pose.prop.add(bow);
      pose.setBow(f.head.bow);
      body.receiveShadow = true;
      const set = (mesh, ranges, l) => { const r = ranges[Math.min(l, ranges.length - 1)]; mesh.geometry.setDrawRange(r[0], r[1]); };
      const o = {
        body, bow, cloth, wood: bow.material, lod: 0, string: new THREE.Color(...f.head.bow.string),
        skin(next) { next.repeat.setScalar(f.head.body.uvSize); next.offset.setScalar(f.head.body.uvLow); cloth.map = next; },
        /** The same body once more with another material, for the outline of a revealed archer. */
        ghost(material) {
          const ghost = new THREE.SkinnedMesh(g, material);
          ghost.boundingSphere = body.boundingSphere;
          ghost.bind(pose.skeleton, f.bind);
          ghost.renderOrder = 4;
          pose.model.add(ghost);
          return ghost;
        },
        level(l) { o.lod = l; set(body, f.lods, l); set(bow, f.bowLods, l); },
        dispose() { body.removeFromParent(); bow.removeFromParent(); cloth.dispose(); bow.material.dispose(); g.dispose(); bowGeometry.dispose(); },
      };
      // Shadows never need more than the coarsest model.
      body.onBeforeShadow = () => set(body, f.lods, 2);
      body.onAfterShadow = () => set(body, f.lods, o.lod);
      bow.onBeforeShadow = () => set(bow, f.bowLods, 2);
      bow.onAfterShadow = () => set(bow, f.bowLods, o.lod);
      o.level(0);
      if (map) o.skin(map);
      return o;
    },
    dispose() { files.clear(); },
  };
}
