import { posekit } from '../bicycle-kicks/posekit.mjs';
const k = await posekit(); const s = { a: { 0: { x: 1, z: 1 }, 1: { x: -4, z: -4 }, 3: { x: 6, z: 2, face: -1 } }, ball: [2, 1, 0.9], ctrl: [0, 3] };
for (let i = 0; i < 40; i++) k.frame(s); const L = k.last[496]; const r = (a) => [...a].map((x) => +x.toFixed(3)).join(', ');
const names = ['eye', 'projection', 'frame', 'impact', 'angle', 'light', 'ball']; names.forEach((n, i) => console.log(n.padEnd(11), r(L.subarray(i * 4, i * 4 + 4))));
for (let i = 0; i < 16; i += 1) console.log('boot', i, r(L.subarray(28 + i * 4, 32 + i * 4)));
['option', 'spin', 'marks0', 'marks1', 'marks2', 'marks3', 'footprint', 'contacts'].forEach((n, i) => console.log(n.padEnd(11), r(L.subarray(92 + i * 4, 96 + i * 4))));
const R = k.last[8208]; console.log('lineup', r(R.subarray(1920, 1924)), 'wind', r(R.subarray(1924, 1932)), 'sleeves', r(R.subarray(1932, 1948))); console.log('fabric', r(R.subarray(1948, 2012))); console.log('hair', r(R.subarray(2012, 2044))); console.log('bike', r(R.subarray(2044, 2048)), 'rolling', r(R.subarray(2048, 2052)));
// goal state
for (let i = 0; i < 20; i++) k.frame({ ...s, cele: 299 - i, scorer: 0, ball: [27, 1, 0.9], last: 0 }); const G = k.last[496]; console.log('--- during goal celebration'); console.log('impact', r(G.subarray(12, 16)), 'light', r(G.subarray(20, 24)), 'option', r(G.subarray(92, 96)), 'spin', r(G.subarray(96, 100)));
