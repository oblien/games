// Headless census of the captured world: no GPU, no browser. Counts what the original asks the GPU to draw.
// usage: node run.mjs <formica folder> <three package folder>
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const [root, threeDir] = process.argv.slice(2);
const threeUrl = pathToFileURL(path.join(threeDir, 'build/three.module.js')).href;
registerHooks({
  resolve(spec, ctx, next) {
    if (spec === 'three') return { url: threeUrl, shortCircuit: true, format: 'module' };
    if (spec.startsWith('./vendor/addons/')) return { url: pathToFileURL(path.join(threeDir, 'examples/jsm', spec.slice('./vendor/addons/'.length))).href, shortCircuit: true, format: 'module' };
    return next(spec, ctx);
  },
  load(url, ctx, next) {
    if (url.endsWith('/formica/game.js')) {
      let s = readFileSync(new URL(url), 'utf8');
      s = s.replace('new T.WebGLRenderer(', 'new globalThis.__Renderer(')
        .replace('new T.TextureLoader(manager)', 'globalThis.__tex(T)').replace('new GLTFLoader(manager)', 'globalThis.__gltf(T)').replace('new HDRLoader(manager)', 'globalThis.__hdr(T)');
      s += '\nglobalThis.__x={T,scene,surface,cave,cam,sun,ants,obstacles,collectibles,mushrooms,lights,state,setQuality,updateDetails,animateImportedAnt,stepAnt,walkable,field,terrainHeight,placeCamera,puddles,renderer};';
      return { format: 'module', source: s, shortCircuit: true };
    }
    if (url.includes('/formica/')) return { format: 'module', source: readFileSync(new URL(url), 'utf8'), shortCircuit: true };
    return next(url, ctx);
  },
});
const noop = () => {};
const ctx2d = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'createImageData' || k === 'getImageData' ? (a, b, c, d) => { const w = k === 'createImageData' ? a : c, h = k === 'createImageData' ? b : d; return { data: new Uint8ClampedArray(w * h * 4).fill(128), width: w, height: h }; } : /Gradient/.test(String(k)) ? () => ({ addColorStop: noop }) : noop, set: (t, k, v) => ((t[k] = v), true) });
const el = () => { const e = { style: {}, classList: { add: noop, remove: noop, toggle: noop }, width: 300, height: 150, hidden: false, textContent: '', firstChild: { textContent: '' }, addEventListener: noop, removeEventListener: noop, getContext: () => ctx2d(), getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) }; e.firstElementChild = e; return e; };
const els = {};
Object.assign(globalThis, { innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1, addEventListener: noop, matchMedia: () => ({ matches: false }), requestAnimationFrame: noop, location: { hostname: 'localhost' } });
globalThis.window = globalThis;
globalThis.document = { getElementById: (id) => (els[id] ??= el()), createElement: el, createElementNS: el, addEventListener: noop };
globalThis.__Renderer = class { constructor() { this.shadowMap = {}; this.capabilities = { getMaxAnisotropy: () => 8, maxSamples: 4 }; this.info = { render: {}, reset: noop }; this.xr = {}; this.ratio = 1; } setPixelRatio(r) { this.ratio = r; } getPixelRatio() { return this.ratio; } setSize(w, h) { this.w = w; this.h = h; } getSize(v) { return v.set(1440, 900); } };
globalThis.__tex = (T) => ({ loadAsync: async () => { const t = new T.Texture(); t.image = { width: 1024, height: 1024 }; return t; } });
globalThis.__hdr = (T) => ({ loadAsync: async () => new T.DataTexture(new Uint8Array(4), 1, 1) });
const local = (p) => readFileSync(path.join(root, p.replace(/^\.\//, '')));
globalThis.fetch = async (p) => ({ json: async () => JSON.parse(local(p)), arrayBuffer: async () => { const b = local(p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } });
globalThis.__gltf = (T) => ({ loadAsync: async (p) => {
  let g, bins; const raw = local(p);
  if (p.endsWith('.glb')) { const n = raw.readUInt32LE(12); g = JSON.parse(raw.subarray(20, 20 + n)); bins = [raw.subarray(28 + n)]; }
  else { g = JSON.parse(raw); bins = g.buffers.map((b) => local(path.join(path.dirname(p), b.uri))); }
  const read = (i) => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[a.type]; const b = bins[v.buffer ?? 0]; const o = (v.byteOffset ?? 0) + (a.byteOffset ?? 0); const C = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array }[a.componentType]; const size = C.BYTES_PER_ELEMENT * n, stride = v.byteStride || size; const out = new C(a.count * n); for (let k = 0; k < a.count; k++) out.set(new C(new Uint8Array(b.subarray(o + k * stride, o + k * stride + size)).buffer), k * n); return new T.BufferAttribute(out, n); };
  const scene = new T.Group();
  for (const node of g.nodes) { if (node.mesh === undefined) continue; const pr = g.meshes[node.mesh].primitives[0], geo = new T.BufferGeometry(); geo.setAttribute('position', read(pr.attributes.POSITION)); geo.setAttribute('normal', read(pr.attributes.NORMAL)); geo.setAttribute('uv', read(pr.attributes.TEXCOORD_0)); geo.setIndex(read(pr.indices)); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: new T.Texture() })); m.name = node.name ?? ''; scene.add(m); }
  return { scene };
} });
const t0 = performance.now(), c0 = process.cpuUsage();
await import(pathToFileURL(path.join(root, 'game.js')).href);
const cpu = process.cpuUsage(c0);
const { T, scene, surface, cave, cam, sun, ants, obstacles, collectibles, setQuality, updateDetails, stepAnt, placeCamera, state } = globalThis.__x;
console.log('world build: wall', Math.round(performance.now() - t0), 'ms, cpu', Math.round((cpu.user + cpu.system) / 1000), 'ms, rss', Math.round(process.memoryUsage().rss / 1e6), 'MB');
const kinds = {}; for (const o of obstacles) { const k = (o.world === surface ? 'surface ' : 'cave ') + o.kind; kinds[k] = (kinds[k] ?? 0) + 1; }
console.log('colliders', obstacles.length, JSON.stringify(kinds));
const tris = (o) => { const g = o.geometry; return ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); };
const total = (w) => { let n = 0, t = 0; w.traverse((o) => { if (o.isMesh) { n++; t += tris(o); } }); return [n, Math.round(t)]; };
console.log('all meshes / triangles: surface', total(surface), 'cave', total(cave));
// let the ants find their places
let t = 0; for (let i = 0; i < 30; i++) { t += 1 / 30; for (const a of ants) stepAnt(a, 1 / 30, t); }
const s0 = process.cpuUsage(); for (let i = 0; i < 60; i++) { t += 1 / 60; for (const a of ants) if (a.world === surface) stepAnt(a, 1 / 60, t); }
const s1 = process.cpuUsage(s0); console.log('step + leg IK for', ants.filter((a) => a.world === surface).length, 'surface ants:', ((s1.user + s1.system) / 60000).toFixed(2), 'ms per frame (this server)');
function census(world, x, z, yaw, q) {
  surface.visible = world === surface; cave.visible = world === cave; state.zone = world === cave ? 'cave' : 'surface'; state.x = x; state.z = z; state.yaw = yaw; state.pitch = -0.05;
  placeCamera(0, 0); cam.updateMatrixWorld(true); scene.updateMatrixWorld(true); updateDetails(cam, q, ants);
  const fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let calls = 0, n = 0, sc = 0, sn = 0; const by = {}; const sp = new T.Sphere();
  const visit = (o) => { if (!o.visible) return; if (o.isMesh || o.isPoints || o.isSprite) { const f = tris2(o); let inside = true; if (o.frustumCulled !== false && o.geometry && !o.isSprite) { if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); sp.copy(o.boundingSphere).applyMatrix4(o.matrixWorld); } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); } inside = fr.intersectsSphere(sp); if (o.castShadow && world === surface && Math.hypot(sp.center.x - x, sp.center.z - z) < 10 + sp.radius) { sc++; sn += f; } } else if (o.castShadow && world === surface) { sc++; sn += f; } if (inside) { calls++; n += f; } } for (const c of o.children) visit(c); };
  visit(scene); return { calls, tris: Math.round(n), shadowCalls: q ? sc : 0, shadowTris: q ? Math.round(sn) : 0 };
}
const tris2 = (o) => (o.isMesh ? tris(o) : 0);
for (const [name, w, x, z, yaw] of [['start', surface, 0, 10, 0], ['mid path', surface, 0, 0, 0], ['meadow', surface, 20, 4, 1], ['nest door', cave, 0, 1.5, 0], ['queen', cave, 5, -34, 0]]) for (const q of [1, 0]) console.log(name, q ? 'high' : 'fluid', JSON.stringify(census(w, x, z, yaw, q)));
console.log('one ant: draw objects', (() => { let n = 0, tt = 0; ants[0].g.traverse((o) => { if (o.isMesh) { n++; tt += tris(o); } }); return [n, Math.round(tt)]; })());
console.log('collectibles', JSON.stringify(collectibles.map((c) => [c.type, +c.x.toFixed(1), +c.z.toFixed(1)])));
