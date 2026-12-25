import { boot } from './boot.mjs';
const three = process.argv[2] || 'vendor'; const t0 = performance.now();
const a = await boot({ three }); const { G, S, THREE } = a;
console.log('booted untouched game.js in Node with three =', three, 'REVISION', THREE.REVISION, 'in', (performance.now() - t0).toFixed(0), 'ms; WebGL contexts created:', a.stats.renderers);
let meshes = 0, inst = 0, tris = 0, sprites = 0; const mats = new Set(), geos = new Set(), tex = new Set();
S.scene.traverse(o => { if (o.isSprite) sprites++; if (!o.isMesh) return; meshes++; if (o.isInstancedMesh) inst++; geos.add(o.geometry); mats.add(o.material); if (o.material.map) tex.add(o.material.map); const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); });
console.log({ meshes, inst, sprites, tris: Math.round(tris), mats: mats.size, geos: geos.size, tex: tex.size });
let shapes = 0; const byMass = { static: 0, dynamic: 0 }; for (const b of S.world.bodies) { shapes += b.shapes.length; b.mass ? byMass.dynamic++ : byMass.static++; }
const byType = {}; for (const it of S.items) byType[it.type] = (byType[it.type] || 0) + 1;
console.log({ bodies: S.world.bodies.length, ...byMass, shapes, items: S.items.length, carts: S.carts.length, shelves: S.shelves.length, actors: S.actors.length }); console.log(byType);
const slots = Object.fromEntries(Object.entries(G.game.slots).map(([k, v]) => [k, v.length])); console.log('slots', slots, 'total', Object.values(slots).reduce((x, y) => x + y, 0));
