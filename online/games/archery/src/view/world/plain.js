// A place made of nothing but its map data: used until the real one exists, and to check that walls match (tools/world/check).
import * as THREE from 'three';

const tint = (g, r, gr, b) => { const n = g.attributes.position.count, c = new Float32Array(n * 4); for (let i = 0; i < n; i++) c.set([Math.sqrt(r / 1.5), Math.sqrt(gr / 1.5), Math.sqrt(b / 1.5), 1], i * 4); g.setAttribute('color', new THREE.BufferAttribute(c, 4)); return g; };
export function boxes(map, M) {
  const root = new THREE.Group(), b = map.bounds, add = (g, x, y, z) => { const m = new THREE.Mesh(g, M.near.plain); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; root.add(m); };
  if (map.segment) for (let i = -4; i < 4; i++) add(tint(new THREE.BoxGeometry(map.segment - 0.05, 1, b.z1 - b.z0), 0.6, 0.5, 0.36), (i + 0.5) * map.segment, -0.5, 0);
  else add(tint(new THREE.BoxGeometry(b.x1 - b.x0 + 60, 1, b.z1 - b.z0 + 60), 0.2, 0.4, 0.1), map.centre.x, -0.5, map.centre.z);
  for (const s of map.solids) {
    if (s.type === 'box') add(tint(new THREE.BoxGeometry(s.x1 - s.x0, s.h, s.z1 - s.z0), 0.6, 0.5, 0.36), (s.x0 + s.x1) / 2, s.h / 2, (s.z0 + s.z1) / 2);
    else add(tint(new THREE.CylinderGeometry(s.r, s.r, s.h, 20), 0.6, 0.5, 0.36), s.x, s.h / 2, s.z);
  }
  return root;
}
