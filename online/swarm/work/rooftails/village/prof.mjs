import { MeshBuilder } from '/home/games/online/games/rooftails/src/kit/mesh.js';
import world from '/home/games/online/games/rooftails/src/worlds/village/index.js';
const stack = {}, stat = {};
// Count triangles by the function of the village that asked for them (nearest frames of the call stack)
const own = ['tri', 'quad', 'disc', 'vertex'];
let total = 0;
const { idx } = new MeshBuilder();
void idx; void own; void stack;
const chunks = world.kit.scene(world.layout);
for (const c of chunks) { total += c.mesh.triangles; console.log(c.name.padEnd(12), c.mesh.triangles); }
console.log('total', total);
const T = await import('/home/games/online/games/rooftails/src/worlds/village/terrain.js'), B = await import('/home/games/online/games/rooftails/src/worlds/village/building.js'), H = await import('/home/games/online/games/rooftails/src/worlds/village/houses.js');
const count = (name, fn) => { const m = new MeshBuilder({ seed: 1 }); fn(m); console.log(name.padEnd(26), m.triangles); stat[name] = m.triangles; };
const L = world.layout;
count('ground', (m) => T.ground(m, L)); count('stream', (m) => T.stream(m, L)); count('mountainside', (m) => T.mountainside(m)); count('mountains', (m) => T.mountains(m));
for (const r of L.rooms) count('house ' + r.id, (m) => H.house(m, r));
count('roof tile 6.8x5.2', (m) => B.roof(m, 6.8, 5.2, { palette: ['#aa4433'], gable() {} }));
count('masonry 1m2', (m) => B.masonry(m, 0, 1, 0, 1)); count('dry wall 4 x .8', (m) => B.dryWall(m, { x: 0, y: 0, z: 0, w: 4, h: 0.8, d: 0.4 }));
count('meadow 1', (m) => T.meadow(m, L, 1, 230, 80));
