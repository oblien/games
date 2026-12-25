// Boots the ORIGINAL game.js in Node: real three + real cannon, stub DOM / WebGL / rAF / timers (virtual clock).
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), RUN = path.join(here, '../run');
const SRC = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/store-clerk';
export const realTimeout = globalThis.setTimeout;
export async function boot(opt = {}) {
  const { three = 'vendor', storage = 'ok', w = 1440, h = 900, touch = false, seed = 1, src = 'game.mjs', tune = {} } = opt;
  let s = seed >>> 0; if (opt.seeded !== false) Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const g = globalThis; g.window = g; g.self = g;
  const ctxStub = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'createRadialGradient' || k === 'createLinearGradient') ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}, set: (t, k, v) => (t[k] = v, true) });
  class El {
    constructor(tag, id) { this.localName = tag; this.id = id; this.children = []; this.parent = null; this._l = {}; this.style = new Proxy({ setProperty() {} }, { get: (t, k) => t[k] ?? '', set: (t, k, v) => (t[k] = v, true) }); this._c = new Set(); this.textContent = ''; this.innerHTML = ''; this.scrollTop = 0; this.offsetWidth = 1; this.width = 300; this.height = 150;
      const c = this._c; this.classList = { add: (...a) => a.forEach(x => c.add(x)), remove: (...a) => a.forEach(x => c.delete(x)), contains: x => c.has(x), toggle: (x, f) => { const on = f === undefined ? !c.has(x) : f; on ? c.add(x) : c.delete(x); return on; } }; }
    addEventListener(t, f) { (this._l[t] ||= []).push(f); } removeEventListener() {}
    fire(t, e = {}) { for (const f of this._l[t] || []) f(Object.assign({ preventDefault() {}, stopPropagation() {} }, e)); }
    appendChild(c) { c.parent = this; this.children.push(c); return c; } append(...a) { a.forEach(c => typeof c === 'object' && this.appendChild(c)); }
    get firstChild() { return this.children[0]; } remove() { const p = this.parent; if (p) { const i = p.children.indexOf(this); if (i >= 0) p.children.splice(i, 1); this.parent = null; } }
    insertAdjacentHTML() {} querySelector() { return this._q ||= new El('i'); } querySelectorAll() { return []; } getContext(t) { return t === '2d' ? (this._ctx ||= ctxStub()) : null; } toDataURL() { return 'data:,'; } setAttribute() {}
  }
  const byId = new Map(); const body = new El('body');
  g.document = { body, createElement: t => new El(t), createElementNS: (n, t) => new El(t), getElementById: id => { if (!byId.has(id)) byId.set(id, new El('div', id)); return byId.get(id); }, querySelector: () => new El('x'), querySelectorAll: () => [], fonts: { load: async () => [] }, addEventListener() {}, documentElement: new El('html') };
  const wl = {}; g.addEventListener = (t, f) => (wl[t] ||= []).push(f); g.removeEventListener = () => {};
  const fire = (t, e = {}) => { for (const f of wl[t] || []) f(Object.assign({ preventDefault() {}, stopPropagation() {} }, e)); };
  g.innerWidth = w; g.innerHeight = h; g.devicePixelRatio = 2; g.screen = {}; g.matchMedia = () => ({ matches: touch }); g.Image = class { constructor() { this.complete = true; } };
  if (storage === 'throws') Object.defineProperty(g, 'localStorage', { configurable: true, get() { throw new DOMException("Failed to read the 'localStorage' property from 'Window': The document is sandboxed and lacks the 'allow-same-origin' flag.", 'SecurityError'); } });
  else Object.defineProperty(g, 'localStorage', { configurable: true, value: { getItem: () => null, setItem() {} } });
  // virtual timers, so wall-clock timers inside the game follow the simulated clock
  let vt = 0, tid = 0; const timers = []; g.setTimeout = (f, ms = 0) => { timers.push({ id: ++tid, at: vt + ms, f }); return tid; }; g.clearTimeout = id => { const i = timers.findIndex(t => t.id === id); if (i >= 0) timers.splice(i, 1); };
  let raf = null; g.requestAnimationFrame = f => { raf = f; return 1; };
  const perf0 = performance.now.bind(performance); 
  g.fetch = async (u) => { const p = path.join(SRC, String(u)); const b = fs.readFileSync(p); return { json: async () => { const j = JSON.parse(b); if (u === 'tune.json') for (const k in tune) j[k] = { value: tune[k] }; return j; }, arrayBuffer: async () => b }; };
  // three: the game's own vendored build, or npm 0.180 + the two addons it needs
  let T;
  if (three === 'vendor') { if (!g.THREE) vm.runInThisContext(fs.readFileSync(path.join(SRC, 'vendor/mindblown/three-0.185.1-es2020/three.min.js'), 'utf8'), { filename: 'three.min.js' }); T = g.THREE; }
  else { const m = '/home/games/node_modules/three/'; const core = await import(pathToFileURL(m + 'build/three.module.js')); const rb = await import(pathToFileURL(m + 'examples/jsm/geometries/RoundedBoxGeometry.js')); const re = await import(pathToFileURL(m + 'examples/jsm/environments/RoomEnvironment.js')); T = { ...core, ...rb, ...re }; }
  const stats = { renders: 0, compiled: 0, renderers: 0 };
  class WebGLRenderer { constructor(o = {}) { stats.renderers++; this.domElement = o.canvas || new El('canvas'); this.capabilities = { getMaxAnisotropy: () => 8 }; this.shadowMap = {}; } getContext() { return { getExtension: () => null }; } setPixelRatio(r) { this.pr = r; } setSize(a, b) { this.size = [a, b]; } render(sc, cam) { stats.renders++; if (opt.onRender) opt.onRender(sc, cam); } compile() { stats.compiled++; } dispose() {} forceContextLoss() {} }
  class PMREMGenerator { fromScene() { return { texture: null }; } dispose() {} }
  const base = {}; for (const k of Object.keys(T)) base[k] = T[k]; g.THREE = { ...base, WebGLRenderer, PMREMGenerator };
  await import(pathToFileURL(path.join(RUN, src)).href + '?v=' + Math.random());
  let t = perf0(); let first = true;
  const api = { G: g.__game, S: g.__state, THREE: g.THREE, el: id => g.document.getElementById(id), fire, stats, El,
    key: (code, down = true) => fire(down ? 'keydown' : 'keyup', { code }),
    step(ms = 1000 / 60) { t += ms; vt += ms; for (;;) { const i = timers.findIndex(x => x.at <= vt); if (i < 0) break; timers.splice(i, 1)[0].f(); } const f = raf; raf = null; f(t); },
    get vt() { return vt; } };
  return api;
}
// ---- renderer-accurate draw call / triangle counter (mirrors WebGLRenderer.projectObject + WebGLShadowMap.renderObject)
export function countDraws(THREE, scene, camera) {
  scene.updateMatrixWorld(true); camera.updateMatrixWorld(); const pv = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert());
  const fr = new THREE.Frustum().setFromProjectionMatrix(pv); const out = { main: 0, mainTri: 0, shadow: 0, shadowTri: 0, mats: new Set(), by: {} };
  const tri = (o) => { const g = o.geometry; const n = (g.index ? g.index.count : g.attributes.position.count) / 3; return n * (o.isInstancedMesh ? o.count : 1); };
  const walk = (o, f, shadow, tag) => { if (o.visible === false) return; tag = o.userData?.tag || tag;
    if (o.isMesh) { if ((!shadow || o.castShadow) && (!o.frustumCulled || fr2(o, f))) { const m = o.material; const k = !shadow && m.transparent && m.side === THREE.DoubleSide && !m.forceSinglePass ? 2 : 1; if (shadow) { out.shadow++; out.shadowTri += tri(o); } else { out.main += k; out.mainTri += tri(o) * k; out.mats.add(m.uuid); } const b = out.by[tag] ||= [0, 0, 0]; b[shadow ? 1 : 0] += k; b[2] += shadow ? 0 : tri(o); } }
    else if (o.isSprite && !shadow) { if (f.intersectsSprite(o)) { out.main++; out.mainTri += 2; } }
    for (const c of o.children) walk(c, f, shadow, tag); };
  const fr2 = (o, f) => f.intersectsObject(o);
  walk(scene, fr, false, 'static');
  scene.traverse(l => { if (l.isDirectionalLight && l.castShadow) { l.shadow.updateMatrices(l); const sf = l.shadow.getFrustum(); walk(scene, sf, true, 'static'); } });
  out.mats = out.mats.size; return out;
}
