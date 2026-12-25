// Just enough DOM for the war client to run in Node: no GPU, no layout. Canvas 2D calls are no-ops.
import fs from 'node:fs';
export const ROOT = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/';
export const clock = { t: 1000 }; const real = performance.now.bind(performance); export const now = real;
Object.defineProperty(performance, 'now', { value: () => clock.virtual ? clock.t : real(), configurable: true });
const grad = { addColorStop() {} };
const ctx2d = () => new Proxy({ measureText: s => ({ width: String(s).length * 7 }), createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => ({}),
  getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) },
  { get: (o, k) => k in o ? o[k] : () => {}, set: (o, k, v) => { if (!['measureText'].includes(k)) o[k] = v; return true; } });
class El { constructor(tag) { this.tagName = tag.toUpperCase(); this.style = {}; this.children = []; this.dataset = {}; this.classList = { add() {}, remove() {}, contains: () => true, toggle() {} }; this.l = {}; this.width = 300; this.height = 150; }
  getContext(k) { return k === '2d' ? (this.c ||= ctx2d()) : null; } addEventListener(k, f) { (this.l[k] ||= []).push(f); } removeEventListener(k, f) { this.l[k] = (this.l[k] || []).filter(x => x !== f); }
  append() {} appendChild() {} remove() {} setAttribute() {} getAttribute() { return null; } querySelector() { return null; } querySelectorAll() { return []; }
  set src(v) { this._s = v; if (this.tagName === 'IMG') { this.width = this.height = this.naturalWidth = this.naturalHeight = 1024; this.complete = true; setTimeout(() => (this.l.load || []).forEach(f => f.call(this)), 0); } } get src() { return this._s; } }
globalThis.window = globalThis; globalThis.self = globalThis;
globalThis.document = Object.assign(new El('document'), { createElement: t => new El(t), createElementNS: (n, t) => new El(t), getElementById: () => null, body: new El('body'), documentElement: new El('html'), hidden: false, fonts: { load: async () => [] } });
globalThis.location = { search: process.env.Q || '', href: 'http://localhost/', origin: 'http://localhost', pathname: '/', hostname: 'localhost', hash: '', protocol: 'http:' };
globalThis.matchMedia = q => ({ matches: process.env.TOUCH === '1' && /coarse/.test(q), addEventListener() {}, addListener() {} });
globalThis.addEventListener = () => {}; globalThis.removeEventListener = () => {}; globalThis.innerWidth = 1280; globalThis.innerHeight = 720; globalThis.devicePixelRatio = 1; globalThis.requestAnimationFrame = f => setTimeout(f, 0);
globalThis.HTMLImageElement = El; globalThis.HTMLCanvasElement = El; globalThis.Image = class extends El { constructor() { super('img'); } };
globalThis.Path2D = class { addPath() {} moveTo() {} lineTo() {} arc() {} closePath() {} quadraticCurveTo() {} bezierCurveTo() {} rect() {} };
globalThis.ProgressEvent = class { constructor(t, o) { this.type = t; Object.assign(this, o); } };
globalThis.Request = class { constructor(u) { this.url = String(u); } };
export const fetched = [];
globalThis.fetch = async r => { const u = String(r.url || r).replace(/[?#].*/, '').replace(/^file:\/\/.*?\/assets\//, 'assets/'); fetched.push(u);
  const f = /arena\.glb$/.test(u) ? new URL('./decoded/arena.glb', import.meta.url).pathname : ROOT + u.replace(/^.*?assets\//, 'assets/');
  if (!fs.existsSync(f)) return new Response(null, { status: 404 }); return new Response(fs.readFileSync(f)); };
