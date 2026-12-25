const G='/home/games/online/games/rainbow-mower/src/';
const THREE = await import('/home/games/node_modules/three/build/three.module.js');
const { PARTS } = await import(G + 'view/actors/parts.js');
const { createBatch, Pose } = await import(G + 'view/actors/batch.js');
const b = createBatch(new THREE.Scene(), new THREE.MeshBasicMaterial(), PARTS), out = [];
let v = 0; const t = performance.now();
for (const n of Object.keys(PARTS)) { const p = b.part(n); out.push(n + ':' + p.index.length / 3 + '+' + p.ink.length / 3); v += p.n; if ([...p.position, ...p.hull].some((x) => !Number.isFinite(x))) console.log('NaN in', n); }
console.log(out.join(' '), '\nvertices', v, 'ms', (performance.now() - t).toFixed(1));
const pose = new Pose(); b.begin(); for (let i = 0; i < 100; i++) b.add('gooseHead', pose.at(i, 0, 0, i)); b.end(); console.log(b.stats());
const t2 = performance.now(); for (let k = 0; k < 200; k++) { b.begin(); for (let i = 0; i < 30; i++) b.add('gooseBody', pose.at(i, 0, 0, i)); b.end(); } console.log('30 bodies', ((performance.now() - t2) / 200).toFixed(3), 'ms', b.stats());
