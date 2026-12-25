import world from '/home/games/online/games/rooftails/src/worlds/greybox/index.js';
import { createSpace } from '/home/games/online/games/rooftails/src/core/space.js';
import { bakeField, sampleField } from '/home/games/online/games/rooftails/src/view/field.js';
const space = createSpace(world.layout);
let t = performance.now(), it = bakeField(world.layout, space, {}), r, worst = 0, steps = 0;
for (;;) { const a = performance.now(); r = it.next(); worst = Math.max(worst, performance.now() - a); steps++; if (r.done) break; }
const f = r.value;
console.log('ms', performance.now() - t, 'steps', steps, 'worst', worst, f.nx, f.ny, f.nz, f.nx * f.ny * f.nz);
const s = (n, x, y, z) => { const v = sampleField(f, x, y, z); console.log(n, v.lamp.map((q) => q.toFixed(2)).join(' '), 'sky', v.sky.toFixed(2), 'sun', v.sun.toFixed(2), 'dir', v.dir.map((q) => q.toFixed(2)).join(' ')); };
s('noodle middle', 3.4, 1.2, 10.2); s('noodle corner', 0.8, 0.4, 12); s('outside north of noodle wall', 5.4, 1.2, 7.2); s('outside in front of the door', 1.4, 1, 7.2); s('open street', 0, 1, 1); s('behind wall east', 6.85, 1, 10.2);
