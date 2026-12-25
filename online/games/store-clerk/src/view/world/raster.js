// A tiny software renderer. It paints the product pictures for buttons, bubbles and signs from the same models as the 3D store,
// without a second WebGL context, and lets tests look at models in Node.
import { THING } from '../../data/goods.js';

const toSrgb = new Uint8ClampedArray(4096);
for (let i = 0; i < 4096; i++) {
  const v = i / 4095;
  toSrgb[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
}
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((k) => k / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * @param {{position:{array:ArrayLike<number>}, normal:any, color:any, index:ArrayLike<number>}} mesh
 * @param {{width:number, height:number, from:number[], look?:number[], half?:number, light?:number[], sample?:(u:number,v:number)=>number[], uv?:ArrayLike<number>}} view from: direction towards the camera. half: metres from the middle to the upper edge, 0 fits the model
 * @returns {{data:Uint8ClampedArray, depth:Float32Array, width:number, height:number}} straight alpha
 */
export function raster(mesh, { width, height, from, look, half = 0, light = [-0.42, 0.78, 0.46], sky = [0.62, 0.62, 0.66], ground = [0.3, 0.27, 0.25], key = 0.62, fill = 0.16 }) {
  const { position, normal, color, index } = mesh, n = position.length / 3;
  const f = norm(from), r = norm(cross([0, 1, 0], f)), u = cross(f, r), L = norm(light), F = norm([0.8, 0.3, 0.5]);
  const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < n; i++) {
    const p = [position[i * 3], position[i * 3 + 1], position[i * 3 + 2]];
    (sx[i] = dot(p, r)), (sy[i] = dot(p, u)), (sz[i] = dot(p, f));
    (x0 = Math.min(x0, sx[i])), (x1 = Math.max(x1, sx[i])), (y0 = Math.min(y0, sy[i])), (y1 = Math.max(y1, sy[i]));
  }
  const cx = look ? dot(look, r) : (x0 + x1) / 2, cy = look ? dot(look, u) : (y0 + y1) / 2;
  const scale = half ? height / 2 / half : Math.min(width / (x1 - x0), height / (y1 - y0)) * 0.86;
  for (let i = 0; i < n; i++) (sx[i] = width / 2 + (sx[i] - cx) * scale), (sy[i] = height / 2 - (sy[i] - cy) * scale);
  const data = new Uint8ClampedArray(width * height * 4), depth = new Float32Array(width * height).fill(-1e9);
  let hx = L[0] + f[0], hy = L[1] + f[1], hz = L[2] + f[2];
  const hl = Math.sqrt(hx * hx + hy * hy + hz * hz) || 1;
  (hx /= hl), (hy /= hl), (hz /= hl);
  const [lx, ly, lz] = L, [fx, fy, fz] = F, [g0, g1, g2] = ground, d0 = sky[0] - g0, d1 = sky[1] - g1, d2 = sky[2] - g2;
  const srgb = (v) => toSrgb[v <= 0 ? 0 : v >= 1 ? 4095 : (v * 4095 + 0.5) | 0];
  for (let k = 0; k < index.length; k += 3) {
    const a = index[k], b = index[k + 1], c = index[k + 2], ax = sx[a], ay = sy[a], bx = sx[b], by = sy[b], qx = sx[c], qy = sy[c];
    const area = (bx - ax) * (qy - ay) - (qx - ax) * (by - ay);
    if (area >= 0) continue; // seen from behind
    const minX = Math.max(0, Math.floor(Math.min(ax, bx, qx))), maxX = Math.min(width - 1, Math.ceil(Math.max(ax, bx, qx)));
    const minY = Math.max(0, Math.floor(Math.min(ay, by, qy))), maxY = Math.min(height - 1, Math.ceil(Math.max(ay, by, qy)));
    const A = a * 3, B = b * 3, D = c * 3, one = 1 / area;
    for (let y = minY; y <= maxY; y++)
      for (let x = minX; x <= maxX; x++) {
        const px = x + 0.5, py = y + 0.5, wa = ((bx - px) * (qy - py) - (qx - px) * (by - py)) * one;
        if (wa < 0) continue;
        const wb = ((qx - px) * (ay - py) - (ax - px) * (qy - py)) * one, wc = 1 - wa - wb;
        if (wb < 0 || wc < 0) continue;
        const z = wa * sz[a] + wb * sz[b] + wc * sz[c], at = y * width + x;
        if (z <= depth[at]) continue;
        depth[at] = z;
        let nx = wa * normal[A] + wb * normal[B] + wc * normal[D], ny = wa * normal[A + 1] + wb * normal[B + 1] + wc * normal[D + 1], nz = wa * normal[A + 2] + wb * normal[B + 2] + wc * normal[D + 2];
        const l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
        (nx *= l), (ny *= l), (nz *= l);
        const d = Math.max(0, nx * lx + ny * ly + nz * lz) * key + Math.max(0, nx * fx + ny * fy + nz * fz) * fill, h = ny * 0.5 + 0.5;
        let s = Math.max(0, nx * hx + ny * hy + nz * hz); // a soft plastic highlight
        (s *= s), (s *= s), (s *= s), (s *= s), (s = s * s * 0.16);
        const o = at * 4;
        data[o] = srgb((wa * color[A] + wb * color[B] + wc * color[D]) * (g0 + d0 * h + d) + s);
        data[o + 1] = srgb((wa * color[A + 1] + wb * color[B + 1] + wc * color[D + 1]) * (g1 + d1 * h + d) + s);
        data[o + 2] = srgb((wa * color[A + 2] + wb * color[B + 2] + wc * color[D + 2]) * (g2 + d2 * h + d) + s);
        data[o + 3] = 255;
      }
  }
  return { data, depth, width, height };
}

/** Average blocks of k x k pixels, colours weighted by alpha */
export function shrink({ data, width, height }, k) {
  const w = width / k, h = height / k, out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
        const at = ((y * k + j) * width + x * k + i) * 4, t = data[at + 3];
        (r += data[at] * t), (g += data[at + 1] * t), (b += data[at + 2] * t), (a += t);
      }
      const at = (y * w + x) * 4;
      if (a) (out[at] = r / a), (out[at + 1] = g / a), (out[at + 2] = b / a), (out[at + 3] = a / (k * k));
    }
  return { data: out, width: w, height: h };
}
/** Ink line around everything that is not transparent */
export function outline({ data, width, height }, size, ink = [23, 22, 28]) {
  // First the way to the nearest painted pixel along each row, then the best row within reach.
  const near = new Float32Array(width * height), far = size + 2, r = Math.ceil(size), limit = size * size;
  for (let y = 0; y < height; y++) {
    let d = far;
    for (let x = 0; x < width; x++) near[y * width + x] = d = data[(y * width + x) * 4 + 3] ? 0 : Math.min(far, d + 1);
    d = far;
    for (let x = width - 1; x >= 0; x--) near[y * width + x] = d = Math.min(near[y * width + x], d + 1);
  }
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      if (data[at + 3]) continue;
      for (let j = Math.max(-r, -y); j <= r && y + j < height; j++) {
        const d = near[(y + j) * width + x];
        if (d * d + j * j > limit) continue;
        (data[at] = ink[0]), (data[at + 1] = ink[1]), (data[at + 2] = ink[2]), (data[at + 3] = 255);
        break;
      }
    }
  return { data, width, height };
}

/** The view that shows a thing at its best */
export const iconView = (t) => (t === THING.MOP ? [1, 0.55, 0.35] : t === 9 ? [-0.25, 0.42, 1] : t === 6 ? [0.55, 0.95, 0.9] : t === THING.COIN ? [0.5, 1, 1] : t === THING.BOX ? [0.62, 0.55, 1] : [0.55, 0.5, 1]);
export function iconPixels(geometry, size, t) {
  const k = size > 64 ? 3 : 4, { position, normal, color } = geometry.attributes;
  const big = raster({ position: position.array, normal: normal.array, color: color.array, index: geometry.index.array }, { width: size * k, height: size * k, from: iconView(t) });
  return shrink(outline(big, (size * k) / 40), k);
}
/** @returns {HTMLCanvasElement} */
export function drawIcon(geometry, size, t) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const { data } = iconPixels(geometry, size, t);
  canvas.getContext('2d').putImageData(new ImageData(data, size, size), 0, 0);
  return canvas;
}
