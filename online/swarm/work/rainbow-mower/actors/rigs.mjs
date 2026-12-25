// Triangles and bones of all combinations
const G='/home/games/online/games/rainbow-mower/src/';
const THREE = await import('/home/games/node_modules/three/build/three.module.js');
const { createRig } = await import(G + 'view/actors/rig.js');
const { GARDENERS, HATS, MOWERS, LAWN } = await import(G + 'content.js');
const m = new THREE.MeshBasicMaterial();
let worst = 0, sum = 0, n = 0, t = performance.now();
for (let a = 0; a < 8; a++) { const row = []; for (let b = 0; b < 6; b++) { const r = createRig([a, b, 0, 0, 0, 0, 0], LAWN[a], m); row.push(r.solid + '/' + r.triangles); worst = Math.max(worst, r.triangles); sum += r.triangles; n++; r.dispose(); } console.log(GARDENERS[a].id.padEnd(8), row.join('  ')); }
console.log('worst', worst, 'mean', Math.round(sum / n), 'ms per rig', ((performance.now() - t) / n).toFixed(1));
let w2 = [0]; for (let a = 0; a < 8; a++) for (let b = 0; b < 6; b++) for (let h = 1; h < HATS.length; h++) { const r = createRig([a, b, h, 0, 0, 0, 0], LAWN[a], m); if (r.solid > w2[0]) w2 = [r.solid, r.triangles, GARDENERS[a].id, MOWERS[b].id, HATS[h].id, Object.keys(r.bones).length]; r.dispose(); }
console.log('worst with hats', w2.join(' '));
