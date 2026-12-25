// What all three places share: giving baked meshes their material, and shadow bodies that only the sun sees.
import * as THREE from 'three';

/**
 * Names are "<chunk>.<class>". Chunk "far" gets the hazier materials, class "cast" only throws shadows.
 * @returns {Map<string, THREE.Mesh>}
 */
export function dress(scene, M, special = {}) {
  const parts = new Map();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const name = o.userData.name ?? o.name, [chunk, kind] = name.split('.');
    parts.set(name, o);
    o.castShadow = kind === 'cast';
    o.receiveShadow = chunk !== 'far' && kind !== 'cast';
    if (kind === 'cast') shadowOnly(o, M);
    else o.material = special[name] ?? special[kind] ?? (chunk === 'far' ? M.far : M.near)[kind] ?? M.near.plain;
    if (kind === 'ground') o.renderOrder = 5; // after the walls that hide it
  });
  return parts;
}
/** A body for the shadow map. In the picture itself it draws nothing. */
export function shadowOnly(mesh, M) {
  mesh.material = M.shadowOnly;
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  mesh.frustumCulled = false;
  const all = mesh.geometry.index ? mesh.geometry.index.count : mesh.geometry.attributes.position.count;
  mesh.onBeforeRender = () => mesh.geometry.setDrawRange(0, 3);
  mesh.onAfterRender = () => mesh.geometry.setDrawRange(0, all);
  return mesh;
}
/** Where grass may grow. */
export const lawn = (mask, area, bounds) => ({ mask, area, bounds });
export const wait = () => new Promise((done) => setTimeout(done));
