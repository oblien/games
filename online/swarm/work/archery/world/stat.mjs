import { createRequire } from 'node:module';
const req = createRequire('/home/games/node_modules/');
const { NodeIO } = req('@gltf-transform/core'); const { ALL_EXTENSIONS } = req('@gltf-transform/extensions'); 
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const d = await io.read(process.argv[2]);
for (const n of d.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; for (const p of m.listPrimitives()) {
  const pos = p.getAttribute('POSITION'), idx = p.getIndices(), a = pos.getArray(), I = idx ? idx.getArray() : null, nTri = (I ? I.length : pos.getCount()) / 3;
  // components by welded position
  const key = new Map(), id = new Int32Array(pos.getCount()); let k = 0;
  for (let i = 0; i < pos.getCount(); i++) { const s = Math.round(a[i*3]*2000)+','+Math.round(a[i*3+1]*2000)+','+Math.round(a[i*3+2]*2000); if (!key.has(s)) key.set(s, k++); id[i] = key.get(s); }
  const par = new Int32Array(k).map((_, i) => i), find = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  for (let t = 0; t < nTri; t++) { const [x, y, z] = [0,1,2].map((j) => find(id[I ? I[t*3+j] : t*3+j])); par[y] = x; par[find(z)] = find(x); }
  const cnt = new Map(); for (let t = 0; t < nTri; t++) { const r = find(id[I ? I[t*3] : t*3]); cnt.set(r, (cnt.get(r) || 0) + 1); }
  const hist = {}; for (const c of cnt.values()) hist[c] = (hist[c] || 0) + 1;
  const top = Object.entries(hist).sort((a, b) => b[0]*b[1] - a[0]*a[1]).slice(0, 8).map(([c, n]) => n + 'x' + c).join(' ');
  console.log(n.getName().padEnd(16), 'tris', nTri, 'verts', pos.getCount(), 'comps', cnt.size, '|', top, '|', p.listSemantics().join(' '), 'min', pos.getMin([]).map(v => +v.toFixed(1)).join(','), 'max', pos.getMax([]).map(v => +v.toFixed(1)).join(','));
} }
