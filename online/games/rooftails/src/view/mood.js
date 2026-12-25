// look.js of a world (docs/PLAN.md 6) as numbers, and the two second blends to Last Tail and Dark.
const srgb = (hex) => {
  const n = parseInt(String(hex).replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => c / 255);
};
const linear = (hex) => srgb(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
const DEFAULT = {
  sun: { azimuth: 40, elevation: 48, color: '#fff0d6', intensity: 2.6, shadow: 0.8 }, sky: { light: '#b9dcff', ground: '#7f8f5e', intensity: 1.1, inside: 0.35 },
  dome: { top: '#4a90d9', horizon: '#c4e8ff', bottom: '#9cc9dc', clouds: 0.4, stars: 0, sunSize: 2.6 }, fog: { color: '#c4e8ff', near: 30, far: 120 },
  post: { exposure: 1, bloom: 0.4, saturation: 1.05, contrast: 1.04, vignette: 0.22, lift: '#06090f', gain: '#ffffff' },
  surface: { brush: 0.5, wet: 0, mirror: false, rim: '#fff4dc', rimStrength: 0.3 }, lampPower: 1, weather: { type: 'none', amount: 0 }, water: null,
};
const COLORS = new Set(['color', 'light', 'ground', 'top', 'horizon', 'bottom', 'lift', 'gain', 'rim', 'cloud', 'cloudShade', 'mid']);
const GROUPS = ['sun', 'sky', 'dome', 'fog', 'post', 'surface', 'weather'];

/** All numbers of a look in one flat list of [key, values]. Colours are linear, except lift and gain, which are display values. */
export function flatten(look, over = {}) {
  const out = new Map();
  for (const g of GROUPS) {
    const row = { ...DEFAULT[g], ...look[g], ...over[g] };
    for (const [k, v] of Object.entries(row)) {
      if (COLORS.has(k) && typeof v === 'string') out.set(g + '.' + k, k === 'lift' || k === 'gain' ? srgb(v) : linear(v));
      else if (typeof v === 'number') out.set(g + '.' + k, [v]);
    }
  }
  out.set('lampPower', [over.lampPower ?? look.lampPower ?? 1]);
  return out;
}

export function createMood(look) {
  const base = flatten(look), tail = flatten(look, look.tail ?? {}), dark = flatten(look, look.dark ?? {}), now = new Map([...base].map(([k, v]) => [k, Float64Array.from(v)]));
  let t = 0, d = 0, changed = true;
  const blend = () => {
    for (const [k, out] of now) {
      const a = base.get(k), b = tail.get(k) ?? a, c = dark.get(k) ?? a;
      for (let i = 0; i < out.length; i++) {
        const v = a[i] + (b[i] - a[i]) * t;
        // Darkness on top of Last Tail: only what the event really changes is taken over.
        out[i] = c[i] === a[i] ? v : v + (c[i] - v) * d;
      }
    }
  };
  blend();
  return {
    /** Number or colour by name, e.g. n('sun.intensity') */
    n: (key) => now.get(key)?.[0] ?? 0,
    c: (key) => now.get(key),
    get tail() { return t; },
    get dark() { return d; },
    /** true when something changed. fade = seconds for a full blend */
    update(dt, wantTail, wantDark, fade = 2) {
      const step = (v, w) => (v < w ? Math.min(w, v + dt / fade) : Math.max(w, v - dt / fade)), a = step(t, wantTail ? 1 : 0), b = step(d, wantDark ? 1 : 0), moved = a !== t || b !== d || changed;
      [t, d, changed] = [a, b, false];
      if (moved) blend();
      return moved;
    },
    look,
  };
}
