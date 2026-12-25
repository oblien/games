import { newBody, stepBody, put, modsOf } from '/home/games/online/games/mosslight/src/core/body.js';
import { newStatus } from '/home/games/online/games/mosslight/src/sim/master.js';
import { createField } from '/home/games/online/games/mosslight/src/core/field.js';
import { empty } from '/home/games/online/games/mosslight/src/rules/island.js';
const f = createField()(empty(), null, null);
for (const [name, X, Z, form] of [['shell walk', -57, -19, 'traveller'], ['shell duck', -57, -19, 'duck'], ['lily walk', -53, 31, 'traveller'], ['lily duck', -53, 31, 'duck']])
  for (const a of [0, 1.6, 3.1, 4.7]) {
    const st = { ...newStatus(), form }, mods = {}, p = newBody(), R = name.startsWith('shell') ? 10.5 : 12;
    put(p, X + Math.sin(a) * R, -0.3, Z - Math.cos(a) * R, 0); let t = 0, top = -9, wet = 0;
    for (; t < 12; t += 1 / 30) {
      const dx = X - p.x, dz = Z - p.z, l = Math.hypot(dx, dz) || 1; if (l < 0.4) break;
      const want = { x: dx / l, z: dz / l, jump: name.includes('lily') && Math.floor(t * 30) % 12 === 0 }; modsOf(st, null, null, mods); stepBody(p, want, mods, 1 / 30, f); top = Math.max(top, p.y); wet = Math.min(wet, p.y);
    }
    console.log(name, a, 'reached centre in', t.toFixed(1), 's y', p.y.toFixed(2), 'lowest', wet.toFixed(2));
  }
