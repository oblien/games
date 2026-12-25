// Bow spirits, the signature of the original game: spectral wings open on the bow while it is drawn, fold around the arrow when it leaves, and snap open again
// where it hits. Every bow has its own silhouette: wings, horns, a sun, crescents, briars, crystals, lightning, a coiling void.
// Ported from the original (war/dragon.js). The ribbons behind arrows share this batch, so all of it is one draw call.
import * as THREE from 'three';
import { createBatch } from './batch.js';

// Dark enamel, saturated edge, ivory glint.
const PALETTES = {
  hunting: [0x183783, 0x24bfff, 0xffedb7], long: [0xb44209, 0xffb51c, 0xfffee1], recurve: [0x351072, 0xab52ff, 0xffecff], heavy: [0x771016, 0xff5011, 0xffdf73],
  frost: [0x126aa9, 0x70e5ff, 0xffffff], wild: [0x125539, 0x70e949, 0xffed91], storm: [0x0d206e, 0x17d8ff, 0xedffff], void: [0x220c40, 0xec35a9, 0xffda8d],
};
for (const k in PALETTES) PALETTES[k] = PALETTES[k].map((c) => new THREE.Color(c));
const RADII = [0.68, 0.44, 0.28, 0.15];
const clamp = (v) => Math.max(0, Math.min(1, v)), smooth = (t) => t * t * (3 - 2 * t);
const UP = new THREE.Vector3(0, 1, 0);

/** @param {{scene:THREE.Scene, camera:THREE.Camera, settings:{tier:number}}} ctx */
export function createSpirits({ scene, camera, settings }) {
  const batch = createBatch(scene, { max: settings.tier === 2 ? 26000 : 12000, order: 4, name: 'Bow spirits and ribbons' });
  const origin = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), back = new THREE.Vector3(), folded = new THREE.Vector3(), eye = camera.position;
  const rows = [0, 1].map(() => [0, 1, 2, 3].map(() => new THREE.Vector3()));
  const tint = new THREE.Color();
  let clock = 0, scale = 1, opacity = 1, id = 'hunting', deep, edge, white, strength = 1, blades = 4, steps = 10, squeeze = 0, surge = 0, gleam = 0;
  const pool = (n) => Array.from({ length: n }, () => ({ on: false, x: 0, y: 0, z: 0, age: 0, bow: '', power: 1, big: 0, local: false }));
  const impacts = pool(8), releases = pool(8);

  function select(bow, power, big, fine) {
    squeeze = surge = gleam = 0;
    id = PALETTES[bow] ? bow : 'hunting';
    [deep, edge, white] = PALETTES[id];
    strength = big ? 1 : 0.7 + 0.15 * clamp(power);
    blades = id === 'recurve' ? 2 : 4;
    steps = Math.max(4, Math.round((fine * 40) / blades));
  }
  const cost = () => 2 * blades * steps * 18;
  /** Local z of a spirit points back along the shaft. dx dy dz: where the arrow points. */
  function along(dx, dy, dz) {
    back.set(-dx, -dy, -dz).normalize();
    right.crossVectors(UP, back);
    if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
    right.normalize();
    up.crossVectors(back, right);
  }
  function facing() {
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    back.setFromMatrixColumn(camera.matrixWorld, 2);
  }
  function put(p, c, alpha) {
    const shine = gleam * (c === deep ? 0.23 : 0.8);
    tint.setRGB(c.r + shine, c.g + shine, c.b + shine);
    batch.vert(
      origin.x + scale * (p.x * right.x + p.y * up.x + p.z * back.x), origin.y + scale * (p.x * right.y + p.y * up.y + p.z * back.y), origin.z + scale * (p.x * right.z + p.y * up.z + p.z * back.z),
      tint, opacity * alpha,
    );
  }
  function strip(a, b, c, d, ink, k, end) {
    put(a, ink, k), put(b, ink, k), put(c, ink, end);
    put(c, ink, end), put(b, ink, k), put(d, ink, end);
  }
  /** One of the tapered vanes per side, as four points across at t along it. */
  function vane(side, j, t, spread, sweep, row) {
    const b = t * (1 - t), sin = Math.sin, cos = Math.cos;
    let x, y, z = -0.36 * b - 0.1 * j * t, w, angle = 0;
    switch (id) {
      case 'storm': {
        angle = (j - 1.5) * 0.57;
        const r = t * (j === 1 || j === 2 ? 1.13 : 0.81), zig = (t < 0.45 ? -0.39 * t : 0.55 * (1 - t)) * (j % 2 ? 1 : -1);
        x = r * cos(angle) - zig * sin(angle);
        y = r * sin(angle) + zig * cos(angle);
        w = b * (t < 0.6 ? 0.59 : 0.34);
        break;
      }
      case 'void': {
        const a = (t - 0.48) * 2.62 + 0.14 * sin(clock * 2) + 0.54 * j, r = 0.13 + (0.94 - 0.14 * j) * (1 - t);
        x = r * cos(a);
        y = side * r * sin(a);
        angle = side * a + Math.PI / 2;
        z += 0.17 * sin(a);
        w = b * (0.68 - 0.08 * j);
        break;
      }
      case 'long': {
        angle = (j - 1.5) * 0.77 + 0.035 * sin(clock * 2);
        const r = 0.16 + t * (j === 1 || j === 2 ? 0.86 : 0.81);
        x = r * cos(angle);
        y = r * sin(angle);
        w = b * (1.45 - t);
        break;
      }
      case 'recurve': {
        const a = (t - 0.5) * 3.1 + side * 0.28 * sin(clock * 3), r = 0.88 - j * 0.21;
        x = r * cos(a);
        y = r * sin(a);
        angle = a - Math.PI / 2;
        w = b * b * (j === 0 ? 4.4 : 0.74);
        break;
      }
      case 'heavy':
        x = t * (1.24 - j * 0.16);
        y = j === 0 ? t * t * 1.31 : j === 1 ? t * 0.73 + 0.65 * b : j === 2 ? t * 0.45 - 0.52 * b : -t * (0.26 + 0.25 * spread) + 0.72 * b;
        w = b * (j === 1 ? 1.68 : 1.05);
        break;
      case 'frost': {
        angle = (j - 1.5) * 0.91;
        const r = t * (1.16 - 0.16 * ((j + 1) % 2));
        x = r * cos(angle);
        y = r * sin(angle);
        w = 0.32 * Math.min(t * 1.7, (1 - t) * 2.43);
        break;
      }
      case 'wild': {
        const a = t * 2.55 + 0.21 * sin(clock * 2 + t * 3);
        x = 0.73 * sin(a) + t * 0.35;
        y = t * 1.14 - 0.13 * sin(t * 4);
        angle = Math.PI / 2;
        if (j) {
          const u = 0.25 * j;
          x = 0.73 * sin(u * 2.55 + 0.21 * sin(clock * 2 + u * 3)) + u * 0.35 + t * (j === 2 ? -0.57 : 0.52);
          y = u * 1.14 - 0.13 * sin(u * 4) + t * 0.38 + 0.35 * b;
          angle = j === 2 ? 2.6 : 0.55;
        }
        w = j ? b * 0.85 : 0.12 * (1 - t * t);
        break;
      }
      default:
        x = (1.3 - j * 0.14) * (0.35 * t + 0.65 * t * t);
        y = (1.02 - j * 0.19) * (t + 0.64 * b) + 0.077 * sin(6.28 * t) * t;
        w = b * (0.68 - j * 0.09);
    }
    if (squeeze) {
      // Every outline loads against the string in its own way.
      switch (id) {
        case 'storm': y *= 1 - 0.25 * squeeze; break;
        case 'void': (x *= 1 - 0.18 * squeeze), (y *= 1 - 0.18 * squeeze); break;
        case 'heavy': y += squeeze * t * (j === 3 ? 0.36 : -0.2); break;
        case 'recurve': {
          const a = 0.38 * squeeze, old = x;
          x = x * cos(a) - y * sin(a);
          y = old * sin(a) + y * cos(a);
          angle += a;
          break;
        }
        case 'long': (x *= 1 - 0.22 * squeeze), (y *= 1 - 0.22 * squeeze); break;
        case 'frost': y *= 1 - (j % 2 ? 0.19 : 0.32) * squeeze; break;
        case 'wild': x *= 1 - 0.29 * squeeze * y; break;
        default: y += 0.23 * squeeze * x * x;
      }
      z += 0.14 * squeeze * t;
      w *= 1 + 0.23 * squeeze;
    }
    const dx = w * sin(angle), dy = -w * cos(angle);
    for (let n = 0; n < 4; n++) {
      const k = n === 0 ? -0.09 : n === 1 ? 0 : n === 2 ? 0.27 : 1;
      row[n].set(side * (x + dx * k) * spread, y + dy * k + sweep * x * x, z - 0.22 * x * (1 - spread) - 0.04 * k);
    }
  }
  function wing(side, spread, sweep, fold = 0, stretch = 0, bloom = 0) {
    for (let j = 0; j < blades; j++) {
      let prev = null;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, row = rows[i % 2];
        vane(side, j, t, spread, sweep, row);
        if (bloom) {
          // Vanes peel away one after the other, the roots stay at the contact.
          const lift = bloom * (0.16 + 0.08 * j) * t;
          for (const p of row) {
            p.z = Math.abs(p.z) + lift;
            if (id === 'frost') p.multiplyScalar(1 + bloom * (j % 2 ? 0.32 : 0.04));
            if (id === 'hunting') p.y += (0.85 - 0.36 * j) * bloom * t;
            if (id === 'wild') p.y += lift;
          }
        }
        if (fold > 0) {
          // The same vanes become the facets of a barbed arrowhead: roots first, tips last.
          const k = smooth(clamp(fold * 1.42 - 0.42 * t)), twist = id === 'wild' || id === 'recurve' || id === 'void' ? t * 3.8 + clock * 12 : 0;
          const radius = RADII[j] * t * (id === 'long' ? 0.36 : id === 'heavy' ? 1.24 : id === 'frost' ? 0.65 : 1), depth = t * ((id === 'long' || id === 'frost' ? 2.8 : 1.64) - j * 0.18), ridge = (0.17 - j * 0.11) * t;
          for (let n = 0; n < 4; n++) {
            const a = n === 0 ? 1.05 : n === 1 ? 1 : n === 2 ? 0.76 : 0.16;
            folded.set(side * radius * a * Math.cos(twist), side * radius * a * Math.sin(twist) + ridge + (1 - a) * 0.1 * t, depth * (0.62 + 0.38 * a));
            row[n].lerp(folded, k);
            row[n].z += stretch * t * t * (1 - k);
          }
        }
        if (prev) {
          gleam = squeeze * Math.max(0, 1 - Math.abs(t - surge) * 4); // a highlight runs down each ridge towards the nock
          const taper = (1 - fold) * (bloom ? 0.32 : 1), fade = 1 - taper * t * t * t, before = 1 - taper * (t - 1 / steps) ** 3;
          strip(prev[2], prev[3], row[2], row[3], deep, 0.54 * before, 0.54 * fade);
          strip(prev[1], prev[2], row[1], row[2], edge, 0.93 * before, 0.93 * fade);
          strip(prev[0], prev[1], row[0], row[1], white, before, fade);
        }
        prev = row;
      }
    }
  }

  const a0 = new THREE.Vector3(), a1 = new THREE.Vector3(), b0 = new THREE.Vector3(), b1 = new THREE.Vector3(), to = new THREE.Vector3(), side = new THREE.Vector3(), way = new THREE.Vector3();
  function snap(cue, dt, life) {
    if (!cue.on) return false;
    cue.age += dt;
    if (cue.age >= life) return (cue.on = false);
    origin.set(cue.x, cue.y, cue.z);
    return true;
  }
  function start(list, x, y, z, bow, power, big, local) {
    const cue = list.find((c) => !c.on) ?? list.reduce((p, c) => (c.age > p.age && !(c.local && !local) ? c : p));
    Object.assign(cue, { on: true, x, y, z, age: 0, bow, power, big, local });
  }
  return {
    begin(dt) {
      batch.begin();
      clock += dt;
      for (const cue of releases) {
        if (!snap(cue, dt, 0.18)) continue;
        const near = smooth(clamp((origin.distanceTo(eye) - 0.8) / 2.4)), t = cue.age / 0.18, open = 1 - (1 - t) ** 3;
        select(cue.bow, cue.power, cue.big, 0.6);
        if (!near || !batch.room(cost())) continue;
        facing();
        scale = (0.42 + 0.72 * open) * (0.74 + 0.26 * cue.power) * near * (cue.local ? 0.6 : 0.9);
        opacity = (0.92 - 0.28 * open) * (1 - t * t) * near;
        wing(-1, 0.68 + 0.48 * open, -0.38 * open, 0, 0, open * 0.48);
        wing(1, 0.68 + 0.48 * open, -0.38 * open, 0, 0, open * 0.48);
      }
      for (const cue of impacts) {
        const life = cue.big ? 0.56 : 0.24;
        if (!snap(cue, dt, life)) continue;
        const d = origin.distanceTo(eye), t = cue.age / life;
        select(cue.bow, cue.power, cue.big, cue.local || cue.big ? 0.8 : 0.5);
        if (d < 1 || !batch.room(cost())) continue;
        facing();
        if (cue.big) {
          const bloom = 1 - (1 - t) ** 4, turn = id === 'void' ? 4.8 * t : id === 'recurve' ? 2.1 * bloom : id === 'long' ? -0.76 * bloom : 0;
          if (turn) right.applyAxisAngle(back, turn), up.applyAxisAngle(back, turn);
          scale = Math.min(d * 0.26, 3.8) * (0.09 + 0.91 * bloom) * cue.big;
          if (id === 'void') scale *= 1.24 * (1 - smooth(clamp(t / 0.72)));
          opacity = 1 - smooth(clamp((t - 0.18) / 0.82));
          const sweep = id === 'heavy' ? 0.22 - 0.86 * bloom : id === 'hunting' ? -0.42 * bloom : -0.08 * t;
          for (const s of [-1, 1]) wing(s, 0.78 + 0.52 * bloom, sweep, 0, 0, bloom);
        } else {
          scale = strength * (0.25 + 1.65 * (1 - (1 - t) ** 3)) * (cue.local ? 0.8 : Math.min(0.7, d * 0.1)) * (id === 'long' ? 1.24 : 1);
          opacity = (1 - t) ** 2 * strength;
          for (const s of [-1, 1]) wing(s, 1 + t * 0.3, id === 'heavy' ? -0.6 * t : -0.15 * t);
        }
      }
    },
    /**
     * The spirit on a bow that is being drawn.
     * @param {THREE.Vector3} at where the arrow leaves @param {{x:number,y:number,z:number}} dir @param {number} f how far drawn, 0..1 @param {number} hold seconds at full draw
     * @param {number} size 1: as tall as an archer @param {number} alpha
     */
    held(at, dir, f, hold, bow, size, alpha, fine) {
      const open = smooth(clamp(f / 0.88));
      select(bow, f, 1, fine);
      opacity = (0.3 + 0.7 * open) * alpha * smooth(clamp((at.distanceTo(eye) - 0.6) / 1.2));
      if (open < 0.02 || opacity < 0.02 || !batch.room(cost())) return;
      origin.copy(at);
      along(dir.x, dir.y, dir.z);
      const load = smooth(clamp((f - 0.65) / 0.35)), phase = hold * 2.6 - 0.55 * (1 - Math.exp(-hold * 2.4)), beat = Math.sin(Math.PI * phase) ** 4;
      surge = 1 - (((phase % 1) + 1) % 1);
      squeeze = load * (0.42 + 0.29 * smooth(clamp(hold / 0.12)) + 0.29 * beat + 0.016 * Math.sin(hold * 58) + 0.01 * Math.sin(hold * 83));
      scale = size * (0.7 + 0.55 * open - 0.23 * squeeze);
      opacity = Math.min(1, opacity * (1 + 0.28 * squeeze));
      const sweep = 0.045 * Math.sin(clock * 4) * (1 - load) + 0.06 * squeeze;
      for (const s of [-1, 1]) wing(s, 0.45 + open * 0.55 - 0.18 * squeeze, sweep);
    },
    /** The spirit folded around a flying arrow. */
    flying(x, y, z, vx, vy, vz, age, bow, power, big, local) {
      select(bow, power, big, local || big ? 0.7 : 0.4);
      origin.set(x, y, z);
      const near = local ? smooth(clamp(age / 0.065)) : smooth(clamp((origin.distanceTo(eye) - 0.55) / 2.1));
      if (near < 0.02 || !batch.room(cost())) return;
      along(vx, vy, vz);
      const fold = clamp(age / (big ? 0.105 : 0.065)), beat = Math.sin(Math.PI * fold), size = big ? 0.67 : 0.62, drag = Math.min(age * Math.hypot(vx, vy, vz) * 0.74, 6) * (big ? 0.55 : 0.5);
      scale = strength * (1.06 + 0.48 * beat) * (0.2 + 0.8 * near) * size;
      opacity = strength * near;
      const sweep = 0.055 * Math.sin(clock * 4) - 0.77 * beat;
      for (const s of [-1, 1]) wing(s, 1 + 0.6 * beat, sweep, fold, (drag * near) / scale);
    },
    /** Bow, power and size as for held(). big: 0 a normal arrow, otherwise how large the bloom of an ultimate is. */
    release: (at, bow, power, big, local) => start(releases, at.x, at.y, at.z, bow, power, big, local),
    impact: (x, y, z, bow, power, big, local) => start(impacts, x, y, z, bow, power, big, local),
    /**
     * Tapered ribbon behind an arrow, always turned to the camera. (x, y, z) is the nock, v the velocity there, g gravity.
     * from, to: metres behind the nock.
     */
    ribbon(x, y, z, vx, vy, vz, g, from, length, width, color, alpha) {
      const speed = Math.hypot(vx, vy, vz) || 1, n = g ? 12 : 7;
      if (length - from < 0.2 || alpha <= 0.01 || !batch.room(n * 12)) return;
      for (let layer = 0; layer < 2; layer++) {
        let has = false, last = 0;
        for (let i = 0; i <= n; i++) {
          const k = i / n, m = from + (length - from) * k * k, s = m / speed; // finer near the head
          to.set(x - vx * s, y - vy * s - 0.5 * g * s * s, z - vz * s);
          way.set(vx, vy + g * s, vz);
          side.crossVectors(way, folded.copy(eye).sub(to)).normalize();
          const w = width * (layer ? 0.32 : 1) * Math.sqrt(Math.max(0, 1 - k)) * Math.min(1, 0.35 + k * 6), far = to.distanceTo(eye), a = alpha * (layer ? 0.95 : 0.62) * (1 - k) * clamp((far - 0.9) / 2.6);
          a1.copy(to).addScaledVector(side, w);
          b1.copy(to).addScaledVector(side, -w);
          if (has) batch.quad(a0, b0, a1, b1, layer ? tint.copy(color).lerp(WHITE, 0.72) : color, last, a);
          a0.copy(a1);
          b0.copy(b1);
          last = a;
          has = true;
        }
      }
    },
    finish: batch.finish,
    clear() {
      for (const c of impacts) c.on = false;
      for (const c of releases) c.on = false;
    },
    dispose: batch.dispose,
  };
}
const WHITE = new THREE.Color(1, 1, 1);
