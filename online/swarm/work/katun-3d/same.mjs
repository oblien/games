import { createHash } from 'node:crypto'; import * as A from './lift/gen/world.mjs';
const dir = process.argv[2]; const [K, Na, B, P, An, Wt, T, M] = await Promise.all(['kit', 'nature', 'buildings', 'person', 'animal', 'weather', 'textures', 'mask'].map((f) => import(dir + '/' + f + '.js')));
import { Object3D, Scene } from '/home/games/node_modules/three/build/three.module.js';
const h = createHash; const geo = (root) => { const s = h('sha1'); let n = 0; root.updateMatrixWorld?.(true); root.traverse((o) => { if (!o.geometry) return; n++; for (const k of ['position', 'pigment', 'finishId', 'normal']) { const a = o.geometry.attributes[k]; if (a) s.update(Buffer.from(a.array.buffer, a.array.byteOffset, a.array.byteLength)); } s.update(JSON.stringify(o.matrixWorld.elements.map((v) => +v.toFixed(5)))); }); return n + ':' + s.digest('hex').slice(0, 12); };
const ink = () => { const i = { env: new Object3D(), props: new Scene(), actors: new Object3D(), castMembers: new Scene(), mat: {}, ground: { pool() {}, clear() {}, saveValley() {} }, software: false, uniforms: { elapsed: { value: 0 } } }; for (const m of ['stone', 'earth', 'mountain', 'stream', 'leaf', 'flat', 'actor', 'contact', 'smoke', 'woodland']) i.mat[m] = { name: m }; return i; };
let bad = 0; const cmp = (name, f, g) => { let a, b; try { a = f(); } catch (e) { a = 'ERR ' + e.message; } try { b = g(); } catch (e) { b = 'ERR ' + e.message; } const ok = a === b && !String(a).startsWith('ERR'); if (!ok) bad++; console.log(ok ? 'same ' : 'DIFF ', name, a, ok ? '' : b); };
const land = A.makeLand(0, 0);
const run = (Q, fn) => { const m = new Q.MeshBuilder(), o = new Object3D(); fn(m, o); if (m.triangles) m.mesh(o, {}); return geo(o); };
const env = (X, winter = 0, season = 0) => ({ ...land, winter, season, rand: X.lcg(77) });
for (const [w, s] of [[0, 0], [1, 3]]) {
  for (const kind of ['home', 'hut', 'barn', 'dairy', 'sawmill']) cmp('house ' + kind + w, () => run(A, (m) => A.addHouse(m, env(A, w, s), kind, 2)), () => run(K, (m) => B.addHouse(m, env(K, w, s), kind, 2)));
}
cmp('fence', () => run(A, (m) => A.addFence(m, 0, 0, 5, 1, 6)), () => run(K, (m) => B.addFence(m, 0, 0, 5, 1, 6)));
cmp('haystack', () => run(A, (m) => A.addHaystack(m, env(A), 1)), () => run(K, (m) => B.addHaystack(m, env(K), 1)));
for (const woman of [true, false]) cmp('person ' + woman, () => { const i = ink(), p = A.makePerson(i.castMembers, i, woman); for (let t = 0; t < 40; t++) { p.root.position.x += 0.05; p.pose(t / 30, t, 0.8); } return geo(i.castMembers); }, () => { const i = ink(), p = P.makePerson(i.castMembers, i, woman); for (let t = 0; t < 40; t++) { p.root.position.x += 0.05; p.pose(t / 30, t, 0.8); } return geo(i.castMembers); });
for (const dog of [true, false]) cmp('animal ' + dog, () => { const i = ink(), p = A.makeAnimal(i.castMembers, i, dog, 3); for (let t = 0; t < 40; t++) { p.root.position.z += 0.05; p.pose(t / 30, t, 0.8); } return geo(i.castMembers); }, () => { const i = ink(), p = An.makeAnimal(i.castMembers, i, dog, 3); for (let t = 0; t < 40; t++) { p.root.position.z += 0.05; p.pose(t / 30, t, 0.8); } return geo(i.castMembers); });
const col = (X) => ({ green: 0x557733 });
cmp('rock', () => run(A, (m) => A.addRock(m, 0, 0, 0, 1, 1, 1, env(A), 0)), () => run(K, (m) => Na.addRock(m, 0, 0, 0, 1, 1, 1, env(K), 0)));
cmp('mask', () => { const g = new A.GroundMask(); g.pool(3, 4, 2, 3, 0.5, 0.2, 0.7, 0.1); return h('sha1').update(g.pixels).digest('hex').slice(0, 10); }, () => { const g = new M.GroundMask(); g.pool(3, 4, 2, 3, 0.5, 0.2, 0.7, 0.1); return h('sha1').update(g.pixels).digest('hex').slice(0, 10); });
cmp('relief', () => h('sha1').update(A.reliefTexture().image.data).digest('hex').slice(0, 10), () => h('sha1').update(T.reliefTexture().image.data).digest('hex').slice(0, 10));
const V = await import(dir + '/original-valley.js');
for (const season of [0, 3]) cmp('valley ' + season, () => { const i = ink(); A.buildValley(i, A.landFor({ season, region: 0, buildings: [], jobs: {} , weather: 'clear'})); return geo(i.env) + geo(i.props) + geo(i.actors); }, () => { const i = ink(); V.buildValley(i, V.landFor({ season, region: 0, buildings: [], jobs: {}, weather: 'clear' })); return geo(i.env) + geo(i.props) + geo(i.actors); });
console.log(bad ? bad + ' differences' : 'all identical');
