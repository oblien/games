import { Kit, bake } from '/home/games/online/games/nightfall/src/world/kit.js';
import * as THREE from 'three';
const tests = {
  box: (k) => k.box(1, 1, 1, 0, 0, 0, '#ffffff'),
  drum: (k) => k.drum(0.5, 1, 0, 0, 0, '#ffffff'),
  ball: (k) => k.ball(0.5, 0.5, 0.5, 0, 0, 0, '#ffffff'),
  pipe: (k) => k.pipe([[0, 0, 0], [0, 1, 0], [1, 1, 0]], 0.1, '#ffffff'),
  ring: (k) => k.ring(1, 0.1, 0, 0, 0, '#ffffff'),
  slab: (k) => k.slab([[-1, -1], [1, -1], [1.5, 0], [1, 1], [-1, 1]], 0.4, 0, 0, 0, '#ffffff'),
  stand: (k) => k.slab([[-1, -1], [1, -1], [1.5, 0], [1, 1], [-1, 1]], 0.4, 0, 0, 0, '#ffffff', { stand: true }),
  rollx: (k) => k.roll('x', 0.3, 1, 0, 0, 0, '#ffffff'),
};
// Every triangle has to look the same way as its vertex normals. Parts keep all triangles.
for (const [name, fn] of Object.entries(tests)) {
  const k = new Kit();
  k.part(0, 0, 0, fn);
  for (const which of ['solid', 'ink']) {
    const s = k[which];
    let bad = 0;
    for (let i = 0; i < s.t.length; i += 3) {
      const q = (j) => new THREE.Vector3(s.p[s.t[i + j] * 3], s.p[s.t[i + j] * 3 + 1], s.p[s.t[i + j] * 3 + 2]), n = (j) => new THREE.Vector3(s.n[s.t[i + j] * 3], s.n[s.t[i + j] * 3 + 1], s.n[s.t[i + j] * 3 + 2]);
      const f = q(1).sub(q(0)).cross(q(2).sub(q(0))), m = n(0).add(n(1)).add(n(2));
      if (f.length() > 1e-9 && f.dot(m) < 0) bad++;
    }
    console.log(name, which, s.count, 'vertices', s.triangles, 'triangles', bad ? 'BAD ' + bad : 'ok');
  }
}
