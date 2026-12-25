// Just enough of a page for the original scene code to build geometry in Node. Canvas calls draw nothing, pictures come from paint.mjs.
const grad = { addColorStop() {} };
const context = () => new Proxy({
  measureText: (s) => ({ width: String(s).length * 7 }), createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => ({}),
  getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
}, { get: (o, k) => (k in o ? o[k] : () => {}), set: (o, k, v) => ((o[k] = v), true) });
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.style = {}; this.width = 300; this.height = 150; }
  getContext(k) { return k === '2d' ? (this.c ||= context()) : null; }
  addEventListener() {} removeEventListener() {} append() {} appendChild() {} remove() {} setAttribute() {}
}
globalThis.window ??= globalThis;
globalThis.self ??= globalThis;
globalThis.document = Object.assign(new El('document'), { createElement: (t) => new El(t), createElementNS: (n, t) => new El(t), getElementById: () => null, body: new El('body'), documentElement: new El('html') });
globalThis.location = { search: '', href: 'http://localhost/', origin: 'http://localhost', pathname: '/', hostname: 'localhost', hash: '', protocol: 'http:' };
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} });
globalThis.addEventListener ??= () => {};
globalThis.HTMLImageElement = globalThis.HTMLCanvasElement = El;
globalThis.Image = class extends El { constructor() { super('img'); } };
globalThis.Path2D = class { addPath() {} moveTo() {} lineTo() {} arc() {} closePath() {} quadraticCurveTo() {} bezierCurveTo() {} rect() {} };
globalThis.requestAnimationFrame ??= () => 0;
