import { bare } from '/home/games/online/games/mosslight/test/harness.mjs';
import { shrines } from '/home/games/online/games/mosslight/src/rules/dragon-lands.js';
const b = bare({ people: 1 }); b.run(0.5); const q = b.seat(0); let n = 0;
for (const [i, s] of shrines.entries()) { Object.assign(q.body, { x: s.x + 14, z: s.z, y: (s.y ?? 0) + 6, dragon: i % 3, flying: true, grounded: false, fire: true, armed: true }); for (let a = 0; a < 24; a++) { q.body.aim = Math.atan2(s.x - q.body.x, q.body.z - s.z); q.body.pitch = -0.6 + a * 0.05; b.run(1.05); } n = b.state.world.sigils?.length ?? 0; }
console.log('sigils', n, 'elements', b.fx.filter((f) => f[0] === 'element').length, String(JSON.stringify(b.fx.find((f) => f[0] === 'element'))).slice(0, 200), 'tank', q.st.tank);
