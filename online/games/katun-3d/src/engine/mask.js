// Ground mask painted on the CPU: r contact shade, g worn dirt, b flickering glow, a lamp glow.
// From the original Katun, (c) 2026 Stevan Bogosavljević, MIT. See art/CREDITS.md.
import { DataTexture, LinearFilter } from 'three';

export const MASK_SPAN = 176;

export class GroundMask {
  size = 768;
  pixels = new Uint8Array(this.size * this.size * 4);
  valley = this.pixels.slice();
  map = new DataTexture(this.pixels, this.size, this.size);
  constructor() {
    this.map.magFilter = this.map.minFilter = LinearFilter;
  }
  clear() {
    this.pixels.fill(0);
  }
  saveValley() {
    this.valley.set(this.pixels);
    this.map.needsUpdate = true;
  }
  resetPlots() {
    this.pixels.set(this.valley);
  }
  shadeAt(e, i) {
    let n = this.size,
      a = Math.floor(n * (e / MASK_SPAN + 0.5)),
      r = Math.floor(n * (i / MASK_SPAN + 0.5));
    return a < 0 || r < 0 || a >= n || r >= n ? 0 : this.pixels[(r * n + a) * 4] / 255;
  }
  pool(e, i, n, a, r, s = 0, o = 0, d = 0) {
    let c = this.size,
      l = c / MASK_SPAN,
      h = e * l + c * 0.5 - 0.5,
      f = i * l + c * 0.5 - 0.5,
      m = n * l,
      g = a * l;
    for (let b = Math.max(0, Math.ceil(f - g)); b <= Math.min(c - 1, f + g); b++) {
      let p = ((b - f) / g) ** 2;
      for (let u = Math.max(0, Math.ceil(h - m)); u <= Math.min(c - 1, h + m); u++) {
        let v = ((u - h) / m) ** 2 + p;
        if (v >= 1) continue;
        let M = 255 * (1 - v) ** 2,
          S = 4 * (b * c + u);
        this.pixels[S] = Math.max(this.pixels[S], M * r);
        this.pixels[S + 1] = Math.max(this.pixels[S + 1], M * s);
        this.pixels[S + 2] = Math.max(this.pixels[S + 2], M * o);
        this.pixels[S + 3] = Math.max(this.pixels[S + 3], M * d);
      }
    }
  }
}
