// Which village functions make the triangles: samples the call stack inside MeshBuilder.vertex
import { MeshBuilder } from '/home/games/online/games/rooftails/src/kit/mesh.js';
Error.stackTraceLimit = 40;
const N = 23, old = MeshBuilder.prototype.vertex, leafs = {}, tops = {}, pairs = {}; let n = 0;
MeshBuilder.prototype.vertex = function (...a) {
  if (++n % N === 0) {
    const s = new Error().stack.split('\n').slice(2).filter((l) => l.includes('/village/')).map((l) => (l.match(/at (?:async )?(?:Object\.)?([\w$.<> ]+?) \(.*\/(\w+)\.js:(\d+)/) ?? l.match(/at ()()?.*\/(\w+)\.js:(\d+)/) ?? []).slice(1).filter(Boolean).join(':'));
    const names = s.filter((q) => q && !/^\d+$/.test(q)), low = names[0] ?? '?', named = names.map((q) => q.split(':')[0]);
    leafs[low] = (leafs[low] ?? 0) + N;
    const i = named.findIndex((q) => q === 'scene'), top = named.slice(Math.max(0, (i < 0 ? named.length : i) - 3), i < 0 ? undefined : i).reverse().join(' > ');
    tops[top] = (tops[top] ?? 0) + N;
  }
  return old.apply(this, a);
};
const world = (await import('/home/games/online/games/rooftails/src/worlds/village/index.js')).default;
const chunks = world.kit.scene(world.layout), tris = chunks.reduce((q, c) => q + c.mesh.triangles, 0), verts = chunks.reduce((q, c) => q + c.mesh.pos.length / 3, 0), k = tris / verts;
console.log('triangles', tris, 'vertices', verts);
const show = (t, o, m) => { console.log('\n' + t); Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, m).forEach(([q, v]) => console.log(String(Math.round(v * k)).padStart(7), q)); };
show('by calling function (approx. triangles)', leafs, 45);
show('by top function', tops, 60);
