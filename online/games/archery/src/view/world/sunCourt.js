// Sun Court: the baked tournament court with its flags, fires, trees and the far castles.
import * as THREE from 'three';
import { createFlags, createFlames } from './cloth.js';
import { DAY } from './look.js';
import { plantTrees } from './nature.js';
import { dress, lawn } from './place.js';

export async function buildSunCourt({ map, assets, M, kit, settings, pause }) {
  const root = new THREE.Group(), [gltf, mask] = await Promise.all([assets.glb('world/sunCourt.glb', { shadows: false }), assets.texture('world/sunCourt-ground.webp', { srgb: false })]);
  await pause();
  const { area, trees, braziers, sails } = gltf.scene.userData, parts = dress(gltf.scene, M, { ground: M.ground(mask, area) });
  root.add(gltf.scene);
  root.add(plantTrees(kit, M.trees, trees, { low: settings.phone, y: -0.07 }));
  await pause();
  const flags = createFlags(M, map.solids.filter((s) => s.type === 'box' && s.h >= 3.3).map((s) => (s.i === 0
    ? { x: 33.66, y: 6.45, z: 19.86, yaw: -0.52, cloth: 2, size: 1.05 } : { x: (s.x0 + s.x1) / 2, y: s.h + 1.91, z: (s.z0 + s.z1) / 2, yaw: -1.38, cloth: s.x0 < 32 ? 0 : 1 })), { calm: settings.reducedMotion });
  const flames = createFlames(braziers.map(([x, z]) => [x, z]), { calm: settings.reducedMotion });
  root.add(flags.mesh, flames.mesh);
  const mill = parts.get('sails.plain');
  if (mill && sails) mill.position.set(sails[0], sails[1], sails[2]);
  return {
    root, look: DAY, flags, shadow: settings.phone ? 50 : 86, still: !settings.phone, centre: [32, 22], range: { seed: 5, x: 32, z: 22 },
    lawn: lawn(mask, area, [-7, -7, 71, 51]),
    update(view, time) { if (mill && sails) mill.rotation.set(0, sails[3], 0.56 + time * (settings.reducedMotion ? 0 : 0.27)); },
    dispose() { flags.dispose(); flames.dispose(); },
  };
}
