// Triangles per gardener and hat, with a breakdown of one figure: node count.mjs [who]
const G='/home/games/online/games/rainbow-mower/src/';
const THREE = await import('/home/games/node_modules/three/build/three.module.js');
const { buildGardener } = await import(G + 'view/actors/gardeners.js');
const { bakeRig } = await import(G + 'view/bake.js');
const { GARDENERS, HATS } = await import(G + 'content.js');
const c = { tip: '#e85fd8', root: '#a81f96', light: '#ffaaff', dark: '#441144' };
const make = (w, h) => { const r = new THREE.Group(); buildGardener(r, w, c, h); return r; };
const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
for (const g of GARDENERS) { const k = bakeRig(make(g.id, 'none'), { material: new THREE.MeshBasicMaterial() }), s = bakeRig(make(g.id, 'straw'), { material: new THREE.MeshBasicMaterial() }); console.log(g.id, k.solid + '/' + k.triangles, 'with straw', s.solid + '/' + s.triangles, 'bones', Object.keys(k.bones).length); }
const base = bakeRig(make('fen', 'none'), { material: new THREE.MeshBasicMaterial() }).solid;
console.log(HATS.map((h) => h.id + ':' + (bakeRig(make('fen', h.id), { material: new THREE.MeshBasicMaterial() }).solid - base)).join(' '));
if (process.argv[2]) { const rows = {}; make(process.argv[2], process.argv[3] ?? 'none').traverse((o) => { if (o.isMesh) { const k = o.geometry.type + ' ' + tri(o.geometry); rows[k] = (rows[k] ?? 0) + 1; } }); console.log(Object.entries(rows).map(([k, n]) => [k, n, n * +k.split(' ')[1]]).sort((a, b) => b[2] - a[2]).map((r) => r.join(' x ')).join('\n')); }
