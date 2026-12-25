// Minimal DOM + counting WebGL2 / 2D stubs. No pixels are produced.
export function fakes() {
  const stats = { ops2d: 0, tex: 0, texBytes: 0, bufBytes: 0, programs: 0 };
  let next = 1; const consts = {};
  const con = n => (consts[n] ??= 5000 + next++);
  const byVal = v => Object.keys(consts).find(k => consts[k] === v) ?? '';
  const glFns = {
    getParameter(p) { const n = byVal(p); if (n === 'VERSION') return 'WebGL 2.0'; if (n === 'SHADING_LANGUAGE_VERSION') return 'WebGL GLSL ES 3.00'; if (/VIEWPORT|SCISSOR_BOX/.test(n)) return [0, 0, 1, 1]; if (n === 'MAX_SAMPLES') return 4; if (/MAX_TEXTURE_SIZE|MAX_CUBE/.test(n)) return 8192; if (/^MAX_/.test(n)) return 32; return 0; },
    getExtension(n) { return /EXT_color_buffer|float_linear|anisotropic|half_float/.test(n) ? {} : null; },
    getContextAttributes() { return { alpha: false }; }, getShaderPrecisionFormat() { return { precision: 23, rangeMin: 127, rangeMax: 127 }; },
    isContextLost() { return false; }, getError() { return 0; }, getShaderInfoLog() { return ''; }, getProgramInfoLog() { return ''; },
    getProgramParameter(_, p) { return byVal(p) === 'LINK_STATUS' ? true : 0; }, getShaderParameter() { return true; }, checkFramebufferStatus() { return con('FRAMEBUFFER_COMPLETE'); },
    createProgram() { stats.programs++; return {}; }, texImage2D(...a) { stats.tex++; }, texStorage2D(t, l, f, w, h) { stats.tex++; stats.texBytes += w * h * 4; },
    bufferData(t, d) { stats.bufBytes += typeof d === 'number' ? d : d?.byteLength ?? 0; }, getUniformBlockIndex() { return 0; }, getAttribLocation() { return -1; }, getUniformLocation() { return null; },
  };
  const makeGl = canvas => new Proxy({ canvas, drawingBufferWidth: 1, drawingBufferHeight: 1 }, { get(t, k) { if (k in t) return t[k]; if (typeof k !== 'string') return undefined; if (glFns[k]) return glFns[k]; if (/^[A-Z0-9_]+$/.test(k)) return con(k); if (/^create/.test(k)) return () => ({}); return () => undefined; }, set(t, k, v) { t[k] = v; return true; } });
  class Ctx2D { constructor(c) { this.canvas = c; } createRadialGradient() { return { addColorStop() {} }; } createLinearGradient() { return { addColorStop() {} }; } createPattern() { return {}; } measureText() { return { width: 10 }; } getImageData(x, y, w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; } createImageData(w, h) { return this.getImageData(0, 0, w, h); } }
  for (const m of 'save restore translate rotate scale transform setTransform resetTransform beginPath closePath moveTo lineTo quadraticCurveTo bezierCurveTo arc arcTo ellipse rect roundRect fill stroke clip fillRect strokeRect clearRect fillText strokeText drawImage putImageData setLineDash getLineDash isPointInPath'.split(' ')) Ctx2D.prototype[m] = function () { stats.ops2d++; };
  const make2d = canvas => new Ctx2D(canvas);
  const el = (tag = 'div') => { const o = { tagName: tag.toUpperCase(), style: {}, dataset: {}, children: [], classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute() { return null; }, append() {}, prepend(c) { c && (c.parentElement = o); }, appendChild() {}, remove() {}, querySelector() { return el(); }, querySelectorAll() { return []; }, getBoundingClientRect() { return { left: 0, top: 0, width: 1440, height: 900 }; }, setPointerCapture() {}, focus() {} };
    if (tag === 'canvas') { o.width = 300; o.height = 150; o.getContext = k => k === '2d' ? (o._2d ??= make2d(o)) : (o._gl ??= makeGl(o)); o.toDataURL = () => ''; }
    return o; };
  const document = { createElement: el, createElementNS: (_, t) => el(t), documentElement: el('html'), body: el('body'), querySelector: () => el(), querySelectorAll: () => [], getElementById: () => null, addEventListener() {}, hidden: false };
  const g = { AbortController, AbortSignal, URL, Blob, TextDecoder, TextEncoder, ArrayBuffer, Uint8Array, Uint8ClampedArray, Float32Array, Int32Array, document, innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1, navigator: { language: 'en', userAgent: 'node' }, matchMedia: () => ({ matches: false, addEventListener() {} }), requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, Event: class {}, CustomEvent: class {}, Path2D: class { constructor() {} addPath() {} moveTo() {} lineTo() {} bezierCurveTo() {} }, localStorage: { getItem: () => null, setItem() {}, key: () => null, length: 0 }, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} }, Image: class {}, Audio: class {}, AudioContext: class {}, getComputedStyle: () => ({}), atob, btoa, WebGL2RenderingContext: class {}, HTMLCanvasElement: class {}, HTMLInputElement: class {}, performance };
  g.window = g; g.self = g;
  return { g, stats, el };
}
