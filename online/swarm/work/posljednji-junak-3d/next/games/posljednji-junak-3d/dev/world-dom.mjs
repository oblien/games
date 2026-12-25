// A DOM and a WebGL2 context without pixels, so the picture engine runs in Node: counts draw calls, triangles and buffer bytes exactly.
// Import this file before anything from src/view.
export const gpu = { calls: 0, triangles: 0, bufferBytes: 0, uploads: 0, programs: 0, textures: 0, ops2d: 0, reset() { this.calls = this.triangles = this.bufferBytes = this.uploads = this.textures = this.ops2d = 0; } };

const codes = {}, names = {};
let next = 5000;
const code = (name) => (codes[name] ??= ((names[++next] = name), next));
code('TRIANGLES');
const share = { VERTEX_SHADER: 1, FRAGMENT_SHADER: 2 };
const real = {
  getParameter(p) {
    const n = names[p] ?? '';
    if (n === 'VERSION') return 'WebGL 2.0';
    if (n === 'SHADING_LANGUAGE_VERSION') return 'WebGL GLSL ES 3.00';
    if (/VIEWPORT|SCISSOR_BOX/.test(n)) return [0, 0, 1, 1];
    if (n === 'MAX_SAMPLES') return 4;
    if (/MAX_TEXTURE_SIZE|MAX_CUBE/.test(n)) return 8192;
    return /^MAX_/.test(n) ? 32 : 0;
  },
  getExtension: (n) => (/EXT_color_buffer|float_linear|anisotropic|half_float/.test(n) ? {} : null),
  getContextAttributes: () => ({ alpha: false }), getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }), isContextLost: () => false, getError: () => 0,
  getShaderInfoLog: () => '', getProgramInfoLog: () => '', getProgramParameter: (_, p) => (/LINK_STATUS|COMPLETION/.test(names[p]) ? true : 0), getShaderParameter: () => true, checkFramebufferStatus: () => code('FRAMEBUFFER_COMPLETE'),
  createProgram() { gpu.programs++; return {}; }, texImage2D() { gpu.textures++; }, texStorage2D() { gpu.textures++; }, getUniformBlockIndex: () => 0, getAttribLocation: () => -1, getUniformLocation: () => null,
  bufferData(_, d) { gpu.uploads++; gpu.bufferBytes += typeof d === 'number' ? d : (d?.byteLength ?? 0); },
  bufferSubData(_, at, d, from, n) { gpu.uploads++; gpu.bufferBytes += n ? n * d.BYTES_PER_ELEMENT : (d?.byteLength ?? 0); },
  drawArrays(m, f, n) { gpu.calls++; gpu.triangles += n / 3; }, drawElements(m, n) { gpu.calls++; gpu.triangles += n / 3; },
  drawArraysInstanced(m, f, n, k) { gpu.calls++; gpu.triangles += (n / 3) * k; }, drawElementsInstanced(m, n, t, o, k) { gpu.calls++; gpu.triangles += (n / 3) * k; },
  createVertexArray: () => ({}),
};
const makeGl = (canvas) => new Proxy({ canvas, drawingBufferWidth: 1, drawingBufferHeight: 1 }, {
  get(t, k) { if (k in t) return t[k]; if (typeof k !== 'string') return undefined; if (real[k]) return real[k]; if (/^[A-Z0-9_]+$/.test(k)) return share[k] ?? code(k); if (/^create/.test(k)) return () => ({}); return () => undefined; },
  set(t, k, v) { t[k] = v; return true; },
});
class Pen {
  constructor(canvas) { this.canvas = canvas; }
  createRadialGradient() { return { addColorStop() {} }; } createLinearGradient() { return { addColorStop() {} }; } createPattern() { return {}; } measureText() { return { width: 10 }; }
  getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } createImageData(w, h) { return this.getImageData(0, 0, w, h); }
}
for (const m of 'save restore translate rotate scale transform setTransform resetTransform beginPath closePath moveTo lineTo quadraticCurveTo bezierCurveTo arc arcTo ellipse rect roundRect fill stroke clip fillRect strokeRect clearRect fillText strokeText drawImage putImageData setLineDash getLineDash isPointInPath'.split(' ')) Pen.prototype[m] = () => { gpu.ops2d++; };
export function element(tag = 'div') {
  const o = {
    tagName: tag.toUpperCase(), style: {}, dataset: {}, children: [], className: '', listeners: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    addEventListener(n, f) { (o.listeners[n] ??= []).push(f); }, removeEventListener() {}, dispatch(n, e) { for (const f of o.listeners[n] ?? []) f(e); },
    setAttribute() {}, getAttribute: () => null, append(c) { if (c) c.parentElement = o; }, prepend(c) { if (c) c.parentElement = o; }, appendChild() {}, replaceWith() {}, remove() {}, querySelector: () => element(), querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }), setPointerCapture() {}, focus() {},
  };
  if (tag === 'canvas') Object.assign(o, { width: 300, height: 150, getContext: (k) => (k === '2d' ? (o.pen ??= new Pen(o)) : (o.gl ??= makeGl(o))), toDataURL: () => '' });
  return o;
}
const g = globalThis;
g.document ??= { createElement: element, createElementNS: (_, t) => element(t), documentElement: element('html'), body: element('body'), querySelector: () => element(), querySelectorAll: () => [], getElementById: () => null, addEventListener() {}, hidden: false };
g.window ??= g;
g.self ??= g;
g.innerWidth ??= 1280; g.innerHeight ??= 720; g.devicePixelRatio ??= 1;
g.matchMedia ??= () => ({ matches: false, addEventListener() {} });
g.requestAnimationFrame ??= () => 0; g.cancelAnimationFrame ??= () => {};
g.addEventListener ??= () => {}; g.removeEventListener ??= () => {}; g.dispatchEvent ??= () => {};
g.Path2D ??= class { addPath() {} moveTo() {} lineTo() {} bezierCurveTo() {} };
g.WebGL2RenderingContext ??= class {}; g.HTMLCanvasElement ??= class {}; g.ImageBitmap ??= class {}; g.HTMLImageElement ??= class {};
