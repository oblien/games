// Minimal DOM for module init, canvas textures and matchMedia. No WebGL.
const ctx2d = new Proxy({}, { get: (t, k) => k in t ? t[k] : (k === 'createRadialGradient' || k === 'createLinearGradient') ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}, set: (t, k, v) => (t[k] = v, true) })
const el = () => ({ width: 0, height: 0, style: {}, classList: { add() {}, remove() {}, toggle() {} }, getContext: () => ctx2d, append() {}, appendChild() {}, addEventListener() {}, setAttribute() {} })
globalThis.window ??= Object.assign(globalThis, { matchMedia: () => ({ matches: false }), innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1 })
globalThis.MutationObserver ??= class { observe() {} disconnect() {} }
globalThis.document ??= { createElement: el, createElementNS: el, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, fonts: { load: async () => [] }, hidden: false }
