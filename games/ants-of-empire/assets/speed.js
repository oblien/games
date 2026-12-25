// Keeps the game smooth. "Auto" watches how long frames take and changes how
// many pixels are drawn, and how often shadows are redrawn, to suit the device.
// Nothing here affects the rules of the game.
import { read, write } from './save.js';

// The most pixels each step may draw. A 1366 x 768 screen has about 1.05 million.
const budgets = [360e3, 480e3, 640e3, 840e3, 1.06e6, 1.5e6, 2.1e6, 3.1e6];
const manual = [1, 4, 7]; // Low, Standard, High

function remembered() {
  const n = read('pace');
  if (Number.isInteger(n) && budgets[n]) return n;
  return matchMedia('(pointer: coarse)').matches ? 3 : 4;
}

export class Pace {
  constructor(prefs) {
    this.prefs = prefs;
    this.level = this.auto ? remembered() : manual[prefs.quality];
    // Edge smoothing and bumpy ground can only be chosen when the world is made.
    this.fine = this.level >= 5;
    this.smoothEdges = this.level >= 5 && devicePixelRatio < 1.5;
  }
  frames = 0;
  total = 0;
  skip = 25;
  calm = 0;
  ceiling = budgets.length - 1;
  floor = 1;
  slowest = 0;

  get auto() {
    return this.prefs.quality === 3;
  }
  // Moving shadows are the dearest effect, so slower devices refresh them only
  // when the camera or a building changes. Ants keep the soft shadow under them.
  get liveShadows() {
    return this.level >= 6;
  }
  get beams() {
    return this.level >= 1;
  }
  ratio(width, height) {
    if (!this.auto) this.level = manual[this.prefs.quality];
    const fit = Math.sqrt(budgets[this.level] / (width * height));
    return Math.max(0.45, Math.min(devicePixelRatio || 1, 2, fit));
  }
  // Returns true when the picture has to be resized.
  frame(ms) {
    if (!this.auto || ms > 400) return false;
    if (this.skip > 0) return (this.skip--, false);
    this.total += ms;
    if (++this.frames < 36) return false;
    const mean = this.total / this.frames;
    this.frames = this.total = 0;
    const before = this.level;
    if (this.slowest && mean > this.slowest * 0.9) {
      // A smaller picture did not help, so something other than drawing is slow.
      // Go back to the sharper picture and stay there for a while.
      this.level = this.floor = this.cameFrom;
      this.slowest = 0;
      this.retry = performance.now() + 45e3;
    } else if (mean > 27.5) {
      if (performance.now() > (this.retry ?? 0)) this.floor = 1;
      this.slowest = before > this.floor ? mean : 0;
      this.cameFrom = before;
      this.level = Math.min(before, Math.max(this.floor, before - (mean > 45 ? 2 : 1)));
      this.ceiling = Math.max(this.level, before - 1);
      this.calm = 0;
    } else if (mean < 18.4 && before < this.ceiling) {
      if (++this.calm >= 5) ((this.level = before + 1), (this.calm = 0));
    } else this.calm = 0;
    if (mean <= 27.5) this.slowest = 0;
    if (this.level === before) return false;
    this.skip = 8;
    write('pace', this.level);
    return true;
  }
}

// Shadows with four samples and a soft edge. The engine's own version takes 17.
export const softShadow = (shader) =>
  shader.replace(
    '#include <shadowmap_pars_fragment>',
    `#include <shadowmap_pars_fragment>
#ifdef USE_SHADOWMAP
  float quickShadow(sampler2D depths, vec2 size, float intensity, float bias, float radius, vec4 c) {
    c.xyz /= c.w;
    c.z += bias;
    if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1.) return 1.;
    vec2 p = c.xy * size - .5, f = fract(p), t = 1. / size, u = (floor(p) + .5) * t;
    float lit = mix(
      mix(texture2DCompare(depths, u, c.z), texture2DCompare(depths, u + vec2(t.x, 0.), c.z), f.x),
      mix(texture2DCompare(depths, u + vec2(0., t.y), c.z), texture2DCompare(depths, u + t, c.z), f.x),
      f.y);
    return mix(1., lit, intensity);
  }
  #define getShadow quickShadow
#endif`,
  );

// Which ground has been explored, one bit per square. This replaces a picture
// that took half a second to save and filled most of the save file.
export class Footprints {
  size = 64;
  steps = 100; // the width of the map
  cells = new Uint8Array(64 * 64);
  add(x, z, radius) {
    const k = this.size / this.steps;
    ((x = x * k - 0.5), (z = z * k - 0.5), (radius *= k));
    for (let j = Math.max(0, Math.ceil(z - radius)); j <= Math.min(this.size - 1, z + radius); j++)
      for (let i = Math.max(0, Math.ceil(x - radius)); i <= Math.min(this.size - 1, x + radius); i++)
        if ((i - x) ** 2 + (j - z) ** 2 <= radius * radius) this.cells[j * this.size + i] = 1;
  }
  save() {
    let text = '';
    for (let i = 0; i < this.cells.length; i += 8) {
      let byte = 0;
      for (let b = 0; b < 8; b++) byte |= this.cells[i + b] << b;
      text += String.fromCharCode(byte);
    }
    return 'cells:' + btoa(text);
  }
  load(text) {
    const bytes = atob(text.slice(6));
    for (let i = 0; i < this.cells.length; i++) this.cells[i] = (bytes.charCodeAt(i >> 3) >> (i & 7)) & 1;
  }
  each(visit) {
    const k = this.steps / this.size;
    for (let i = 0; i < this.cells.length; i++)
      if (this.cells[i]) visit(((i % this.size) + 0.5) * k, (Math.floor(i / this.size) + 0.5) * k);
  }
}

// Glowing dots are painted once per colour and then reused.
const glows = new Map();
export function glow(colour) {
  let c = glows.get(colour);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'),
      g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    (g.addColorStop(0, colour), g.addColorStop(0.28, colour + '88'), g.addColorStop(1, colour + '00'));
    ((x.fillStyle = g), x.fillRect(0, 0, 64, 64));
    glows.set(colour, c);
  }
  return c;
}

// Works out which way every surface faces. Ten times faster than the engine's
// general version, because it only handles the plain lists the forest uses.
export function faceNormals(points, triangles) {
  const out = new Float32Array(points.length);
  for (let i = 0; i < triangles.length; i += 3) {
    const a = triangles[i] * 3,
      b = triangles[i + 1] * 3,
      c = triangles[i + 2] * 3;
    const ux = points[c] - points[b],
      uy = points[c + 1] - points[b + 1],
      uz = points[c + 2] - points[b + 2],
      vx = points[a] - points[b],
      vy = points[a + 1] - points[b + 1],
      vz = points[a + 2] - points[b + 2];
    const x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx;
    ((out[a] += x), (out[a + 1] += y), (out[a + 2] += z));
    ((out[b] += x), (out[b + 1] += y), (out[b + 2] += z));
    ((out[c] += x), (out[c + 1] += y), (out[c + 2] += z));
  }
  for (let i = 0; i < out.length; i += 3) {
    const n = 1 / (Math.sqrt(out[i] ** 2 + out[i + 1] ** 2 + out[i + 2] ** 2) || 1);
    ((out[i] *= n), (out[i + 1] *= n), (out[i + 2] *= n));
  }
  return out;
}
