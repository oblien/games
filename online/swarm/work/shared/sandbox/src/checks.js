import * as THREE from 'three';
export const report = (window.__report = []);
export async function check(name, run) {
  const t = performance.now();
  try {
    const detail = await run();
    report.push({ name, ok: true, ms: Math.round(performance.now() - t), detail });
  } catch (error) {
    report.push({ name, ok: false, ms: Math.round(performance.now() - t), detail: String(error?.stack || error).slice(0, 700) });
  }
}
export function expect(value, what) {
  if (!value) throw Error('expected ' + what);
}
/** Draw a texture on a full quad and name the colours at the top, the bottom and the left edge. */
export function look(renderer, texture) {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: texture }));
  scene.add(quad);
  const target = new THREE.WebGLRenderTarget(16, 16);
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  const at = (x, y) => {
    const p = new Uint8Array(4);
    renderer.readRenderTargetPixels(target, x, y, 1, 1, p);
    return p[0] > 150 && p[2] < 90 && p[1] < 90 ? 'red' : p[2] > 150 && p[0] < 90 ? 'blue' : p[1] > 150 && p[0] < 90 ? 'green' : [...p].join();
  };
  const out = { top: at(9, 13), bottom: at(9, 2), left: at(0, 8) };
  renderer.setRenderTarget(null);
  target.dispose();
  quad.geometry.dispose();
  quad.material.dispose();
  return out;
}
export function count(scene) {
  let meshes = 0, vertices = 0, skinned = 0, textures = new Set(), empty = 0;
  scene.traverse((node) => {
    if (!node.isMesh) return;
    meshes++;
    if (node.isSkinnedMesh) skinned++;
    vertices += node.geometry.attributes.position.count;
    for (const material of [node.material].flat()) for (const key in material) if (material[key]?.isTexture) { textures.add(material[key]); if (!(material[key].image?.width > 0)) empty++; }
  });
  return { meshes, vertices, skinned, textures: textures.size, empty };
}
export { THREE };
