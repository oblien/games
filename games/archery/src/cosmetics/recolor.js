// OWNER: cosmetics role. Palette swap of a painted texture on a canvas copy (pure pixel work + a CanvasTexture).
// Texels are sorted into roles by HSV rules (catalog.js); each role is repainted with the palette colour while
// keeping the texel's light/dark detail (luminance relative to the role's mean). Results are cached by the caller.
import THREE from '../shared/three.js';

const hex = c => (typeof c === 'number' ? c : parseInt(String(c).replace('#', ''), 16));
const rgb01 = c => { const n = hex(c); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const lumOf = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** True when the texture's image has loaded (TextureLoader sets texture.image only on load). */
export function imageReady(tex) {
  const im = tex && tex.image;
  return !!im && ((im.naturalWidth || im.width) > 0) && (im.complete !== false);
}

function inRange(v, r) { return v >= r[0] && v <= r[1]; }
function classify(rules, h, s, v, px, masks) {
  for (let i = 0; i < rules.length; i++) {
    const R = rules[i];
    if (R.mask && !(masks && masks[R.mask] && masks[R.mask][px])) continue; // rule limited to a texel mask (e.g. the head)
    if ((inRange(h, R.h) || inRange(h - 360, R.h)) && inRange(s, R.s) && inRange(v, R.v)) return i;
  }
  return -1;
}

/**
 * Repaint `image` with `colors` = { role: css/hex colour }. Roles absent from `colors` keep their pixels.
 * `multiply` = set of roles whose colour multiplies the original instead of replacing it.
 * `masks` (optional) = { name: Uint8Array(w*h) }: a rule with `mask: name` only matches texels where the mask is set.
 * Returns a canvas (same size as the image), or null if the image can't be read.
 */
export function recolorImage(image, rules, colors, multiply = new Set(), masks = null) {
  const w = image.naturalWidth || image.width, h = image.naturalHeight || image.height;
  if (!w || !h) return null;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(image, 0, 0);
  let data; try { data = g.getImageData(0, 0, w, h); } catch (e) { return null; }
  const px = data.data, n = w * h, role = new Int8Array(n);
  const sum = new Float64Array(rules.length), cnt = new Float64Array(rules.length);
  const active = rules.map(R => R.role !== 'keep' && colors[R.role] != null);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const r = px[j] / 255, gg = px[j + 1] / 255, b = px[j + 2] / 255;
    const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), d = mx - mn;
    let hh = 0;
    if (d > 0) hh = 60 * (mx === r ? ((gg - b) / d + 6) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4);
    const k = classify(rules, hh, mx > 0 ? d / mx : 0, mx, i, masks);
    role[i] = k;
    if (k >= 0 && active[k]) { sum[k] += lumOf(r, gg, b); cnt[k]++; }
  }
  const tgt = rules.map(R => (colors[R.role] != null ? rgb01(colors[R.role]) : null));
  const mean = rules.map((_, k) => (cnt[k] ? Math.max(0.03, sum[k] / cnt[k]) : 1));
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const k = role[i]; if (k < 0 || !active[k]) continue;
    const T = tgt[k], R = rules[k];
    if (multiply.has(R.role)) { px[j] = px[j] * T[0]; px[j + 1] = px[j + 1] * T[1]; px[j + 2] = px[j + 2] * T[2]; continue; }
    const l = lumOf(px[j] / 255, px[j + 1] / 255, px[j + 2] / 255), f = Math.min(2.2, l / mean[k]);
    px[j] = Math.min(255, T[0] * f * 255); px[j + 1] = Math.min(255, T[1] * f * 255); px[j + 2] = Math.min(255, T[2] * f * 255);
  }
  g.putImageData(data, 0, 0);
  return cv;
}

/** A CanvasTexture that samples like `base` (colour space, flip, wrap, filtering). */
export function textureFrom(canvas, base) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = base.colorSpace; t.flipY = base.flipY; t.wrapS = base.wrapS; t.wrapT = base.wrapT;
  t.anisotropy = base.anisotropy; t.magFilter = base.magFilter; t.minFilter = base.minFilter; t.generateMipmaps = base.generateMipmaps;
  t.offset.copy(base.offset); t.repeat.copy(base.repeat); t.needsUpdate = true;
  return t;
}
