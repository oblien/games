import { createRequire } from 'node:module';
const req = createRequire('/home/games/online/games/archery/build.mjs');
const { NodeIO } = req('@gltf-transform/core'), { ALL_EXTENSIONS } = req('@gltf-transform/extensions'), { MeshoptDecoder } = req('meshoptimizer');
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(process.argv[2]), want = process.argv.slice(3);
for (const node of doc.getRoot().listNodes()) {
  if (!want.includes(node.getName())) continue;
  const p = node.getMesh().listPrimitives()[0], P = p.getAttribute('POSITION'), I = p.getIndices().getArray(), C = p.getAttribute('COLOR_0'), s = node.getScale()[0], t = node.getTranslation(), n = P.getCount(), el = [];
  const ids = new Int32Array(n), seen = new Map(), parent = [], pos = [];
  for (let i = 0; i < n; i++) { P.getElement(i, el); const v = el.map((x, a) => x * s + t[a]); pos.push(v); const k = v.map((x) => Math.round(x * 500)).join(); let id = seen.get(k); if (id === undefined) seen.set(k, (id = parent.length)), parent.push(id); ids[i] = id; }
  const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  for (let k = 0; k < I.length; k += 3) { const a = find(ids[I[k]]); parent[find(ids[I[k + 1]])] = a; parent[find(ids[I[k + 2]])] = a; }
  const g = new Map();
  for (let k = 0; k < I.length; k += 3) { const r = find(ids[I[k]]); let b = g.get(r); if (!b) g.set(r, (b = { n: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], c: [0, 0, 0] })); b.n++; for (let j = 0; j < 3; j++) { const v = pos[I[k + j]]; for (let a = 0; a < 3; a++) (b.lo[a] = Math.min(b.lo[a], v[a])), (b.hi[a] = Math.max(b.hi[a], v[a])); } C.getElement(I[k], el); b.c = el.slice(0, 3); }
  const buckets = new Map();
  for (const b of g.values()) {
    const size = Math.max(...b.hi.map((v, a) => v - b.lo[a])), c = b.c.map((v) => v * v * 1.5), hue = Math.max(...c) - Math.min(...c) < 0.08 ? (Math.max(...c) < 0.15 ? 'dark' : 'grey') : c[2] > c[0] ? 'blue' : c[0] > 2 * c[1] ? 'red' : 'warm';
    const key = hue + ' size ' + (size < 0.05 ? '<5cm' : size < 0.12 ? '<12cm' : size < 0.3 ? '<30cm' : size < 1 ? '<1m' : size < 3 ? '<3m' : '>3m') + ' tris ' + (b.n < 10 ? '<10' : b.n < 30 ? '<30' : b.n < 100 ? '<100' : b.n < 400 ? '<400' : '>400');
    const e = buckets.get(key) ?? { bodies: 0, tris: 0, at: [] };
    e.bodies++; e.tris += b.n; if (e.at.length < 3) e.at.push(b.lo.map((v) => v.toFixed(1)).join('/')); buckets.set(key, e);
  }
  console.log(node.getName(), g.size, 'bodies');
  for (const [k, e] of [...buckets].sort((a, b) => b[1].tris - a[1].tris).slice(0, 26)) console.log('  ', k.padEnd(34), String(e.bodies).padStart(5), String(e.tris).padStart(6), e.at.join('  '));
}
