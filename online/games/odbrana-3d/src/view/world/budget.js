// How many pixels the valley may have. Shrinks when the device is really too slow, grows back carefully, obeys ONVO's resolution setting.
/** @typedef {'auto'|'low'|'balanced'|'high'} Resolution */
const LIMIT = { auto: [412e4, 9e5, 1.5], low: [62e4, 34e4, 1], balanced: [16e5, 7e5, 1.25], high: [6e6, 18e5, 2] }; // [most pixels, fewest pixels, highest pixel ratio]

export class Budget {
  constructor(software = false) {
    this.software = software;
    this.resolution = 'auto';
    this.reset();
  }
  reset() {
    const [most, least, ratio] = LIMIT[this.resolution];
    this.most = this.software ? Math.min(most, 615e3) : most;
    this.least = this.software ? 278e3 : least;
    this.ratio = this.software ? 0.74 : ratio;
    this.area = this.most;
    this.roof = Infinity; // a size that was too much once
    this.rest(30);
    this.good = 0;
  }
  /** @param {Resolution} resolution @returns {boolean} changed */
  choose(resolution = 'auto') {
    if (!LIMIT[resolution] || resolution === this.resolution) return false;
    this.resolution = resolution;
    this.reset();
    return true;
  }
  /** Ignore the next frames: something heavy happens once */
  rest(frames = 30) {
    this.warmup = Math.max(this.warmup ?? 0, frames);
    this.time = this.count = this.misses = this.bad = 0;
  }
  scale(width, height, dpr = 1) {
    return Math.min(this.ratio, Math.max(0.5, dpr || 1), Math.sqrt(this.area / (width * height)));
  }
  /** After every frame. seconds = time since the last one, pixels = size of the picture now @returns {boolean} true = resize */
  observe(seconds, width, height) {
    if (!(seconds > 0) || seconds > 0.25) return false; // hidden tab
    if (this.warmup > 0) {
      this.warmup--;
      return false;
    }
    this.time += Math.min(seconds, 0.067);
    if (seconds > 1 / 46) this.misses++;
    if (++this.count < 45) return false;
    const fps = this.count / this.time, slow = this.misses > 9 && fps < 52, pixels = width * height;
    this.time = this.count = this.misses = 0;
    if (slow) {
      this.good = 0;
      if (++this.bad < 2) return false; // one bad second can be anything
      this.bad = 0;
      const next = Math.max(this.least, pixels * Math.max(0.6, (0.9 * fps) / 60));
      if (next > pixels * 0.95) return false;
      this.roof = Math.min(this.roof, pixels * 0.93);
      this.area = next;
      this.rest(20);
      return true;
    }
    this.bad = 0;
    if (fps > 57.5 && ++this.good > 12 && this.area < this.most * 0.98) {
      this.good = 0;
      const next = Math.min(this.most, this.roof, this.area * 1.2);
      if (next < this.area * 1.05) return false;
      this.area = next;
      this.rest(20);
      return true;
    }
    return false;
  }
}
