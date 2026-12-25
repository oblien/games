import { Sculpt } from '/home/games/online/games/mosslight/src/cast/geo.js';
const check = (name, f) => {
  const s = new Sculpt(); f(s); const g = s.build(), p = g.attributes.position.array, n = g.attributes.normal.array, ix = g.index.array;
  let good = 0, bad = 0;
  for (let i = 0; i < ix.length; i += 3) {
    const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3];
    const u = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], v = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]];
    const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...x);
    if (l < 1e-9) continue;
    const d = x[0] * (n[a] + n[b] + n[c]) + x[1] * (n[a + 1] + n[b + 1] + n[c + 1]) + x[2] * (n[a + 2] + n[b + 2] + n[c + 2]);
    d > 0 ? good++ : bad++;
  }
  console.log(name.padEnd(8), 'front', good, 'back', bad);
};
check('ball', (s) => s.ball(0, 0, 0, 1)); check('box', (s) => s.box(0, 0, 0, 1, 1, 1, '#fff'));
check('rope', (s) => s.rope([[0, 0, 0], [0, 1, 0], [1, 2, 0]], 0.1, '#fff')); check('turn', (s) => s.turn(0, 0, 0, [[0, 0], [1, 0.2], [0.8, 1], [0, 1.1]], '#fff'));
check('hoop', (s) => s.hoop(0, 0, 0, 1, 0.1, '#fff')); check('leaf', (s) => s.leaf(0, 0, 0, 1, 0.4, '#fff')); check('sheet', (s) => s.sheet((u, v) => [u, v, 0], () => '#fff', 3, 2));
check('mirror', (s) => s.push(0, 0, 0, 0, 0, 0, [-1, 1, 1]).ball(0, 0, 0, 1).pop());
