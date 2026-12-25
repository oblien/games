// Fake canvas so that the land builder runs in Node
const noop = () => {};
const grad = { addColorStop: noop };
const ctx = () => new Proxy({ canvas: null }, { get: (t, k) => (k in t ? t[k] : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => grad : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : noop), set: (t, k, v) => ((t[k] = v), true) });
globalThis.document ??= { createElement: () => ({ width: 1, height: 1, style: {}, getContext: ctx, addEventListener: noop, append: noop, remove: noop }) };
globalThis.window ??= globalThis;
globalThis.Path2D ??= class {};
globalThis.devicePixelRatio ??= 1;
