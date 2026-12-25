import { fakeInk, count } from '/home/games/online/games/katun-3d/dev/world-fake.mjs';
import { createGround } from '/home/games/online/games/katun-3d/src/sim/ground.js';
import { createField } from '/home/games/online/games/katun-3d/src/world/field.js';
import { buildCliffs } from '/home/games/online/games/katun-3d/src/world/land.js';
const ink = fakeInk(), field = createField(createGround('kuci'));
buildCliffs(ink, field);
let up = 0, n = 0, tri = 0;
for (const m of ink.props.children) { const a = m.geometry.attributes.normal.array; tri += m.geometry.index.count / 3; for (let i = 1; i < a.length; i += 3) (n++, up += a[i] > 0 ? 1 : 0); }
console.log(ink.props.children.length, 'meshes', tri, 'triangles, normals up:', (up / n).toFixed(3));
