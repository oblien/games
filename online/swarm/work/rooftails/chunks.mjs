const G = '/home/games/online/games/rooftails/src/';
const { default: world } = await import(G + 'worlds/market/index.js');
const s = world.kit.scene(world.layout); let sum = 0;
for (const c of s) { sum += c.mesh.triangles; console.log(c.name.padEnd(22), c.zone, String(c.mesh.triangles).padStart(7), c.cast === false ? 'nocast' : 'cast', c.far ? 'far' : ''); }
const mv = world.kit.moving(world.layout); let ms = 0; for (const m of mv) ms += m.mesh.triangles;
console.log('total', sum, 'moving', mv.length, ms);
