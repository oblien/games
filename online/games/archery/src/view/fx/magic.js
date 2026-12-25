// Light: rune crowns on a charged bow, shock crowns where an ultimate lands, lightning, the sunbeam, star glints on special arrows.
// One additive batch, one draw call. Ported from the original (war/ultimate-vfx.js) and extended for the online ultimates.
import * as THREE from 'three';
import { createBatch } from './batch.js';

const TAU = Math.PI * 2, clamp = (x) => Math.max(0, Math.min(1, x)), ease = (x) => 1 - (1 - clamp(x)) ** 3;
const LOOKS = {
  hunting: { hue: 0x37b8ff, core: 0xd1f7ff, sides: 6, twist: 1.3, petals: 6 }, long: { hue: 0xffac35, core: 0xfff5c1, sides: 12, twist: 0.45, petals: 12 },
  recurve: { hue: 0xbc62ff, core: 0xf5d8ff, sides: 3, twist: 2.6, petals: 3 }, heavy: { hue: 0xff5729, core: 0xffdf8d, sides: 4, twist: 0.85, petals: 4 },
  frost: { hue: 0x78e6ff, core: 0xe9ffff, sides: 6, twist: 0.65, petals: 6 }, wild: { hue: 0x76e65b, core: 0xf5ffc1, sides: 5, twist: 1.9, petals: 5 },
  storm: { hue: 0x22caff, core: 0xdcffff, sides: 5, twist: 0.92, petals: 8 }, void: { hue: 0xe52bad, core: 0xffdf88, sides: 8, twist: 1.75, petals: 10 },
};
for (const l of Object.values(LOOKS)) (l.hue = new THREE.Color(l.hue)), (l.core = new THREE.Color(l.core));
export const lookOf = (bow) => LOOKS[bow] ?? LOOKS.hunting;
const UP = new THREE.Vector3(0, 1, 0);

/** @param {{scene:THREE.Scene, camera:THREE.Camera, settings:{tier:number}}} ctx */
export function createMagic({ scene, camera, settings }) {
  const batch = createBatch(scene, { max: settings.tier === 2 ? 30000 : 15000, additive: true, order: 5, name: 'Magic' }), eye = camera.position;
  const o = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), w = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), e = new THREE.Vector3();
  const axis = new THREE.Vector3(), prev = new THREE.Vector3(), next = new THREE.Vector3(), side = new THREE.Vector3(), end = new THREE.Vector3(), start = new THREE.Vector3(), look = new THREE.Vector3();
  const impacts = Array.from({ length: 8 }, () => ({ on: false, x: 0, y: 0, z: 0, t: 0, bow: '', size: 1, floor: 0 })), arcs = Array.from({ length: 10 }, () => ({ on: false, a: new THREE.Vector3(), b: new THREE.Vector3(), t: 0, life: 0.3, width: 0.1, seed: 0, L: LOOKS.storm }));
  let time = 0;

  /** Plane through a point. normal: what it faces. */
  function frame(center, normal) {
    o.copy(center);
    w.copy(normal).normalize();
    u.crossVectors(UP, w);
    if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
    u.normalize();
    v.crossVectors(w, u).normalize();
  }
  const point = (out, angle, r, z = 0) => out.copy(o).addScaledVector(u, r * Math.cos(angle)).addScaledVector(v, r * Math.sin(angle)).addScaledVector(w, z);
  function band(r, thick, from, span, color, alpha, z = 0, steps = 24) {
    if (r <= 0 || alpha <= 0.004) return;
    for (let i = 0; i < steps; i++) {
      const h = from + (span * i) / steps, j = from + (span * (i + 1)) / steps;
      batch.quad(point(a, h, r - thick, z), point(b, h, r + thick, z), point(d, j, r - thick, z), point(e, j, r + thick, z), color, alpha);
    }
  }
  function glyph(r, angle, width, length, L, alpha, z = 0) {
    for (let k = 0; k < 2; k++) {
      const wide = width * (k ? 0.22 : 1);
      batch.quad(point(a, angle - wide, r, z), point(b, angle, r + length, z), point(d, angle, r - length * 0.42, z), point(e, angle + wide, r, z), k ? L.core : L.hue, alpha * (k ? 1 : 0.8));
    }
  }
  function crown(L, r, spin, alpha, z = 0) {
    for (let i = 0; i < L.sides; i++) {
      const at = spin + (i * TAU) / L.sides, span = TAU / L.sides;
      band(r, r * 0.035, at, span * 0.72, L.hue, alpha * 0.42, z, 8);
      band(r, r * 0.009, at, span * 0.72, L.core, alpha * 0.8, z, 8);
      band(r * 0.82, r * 0.012, at + span * 0.16, span * 0.39, L.hue, alpha * 0.65, z, 5);
      glyph(r * 1.04, at + span * 0.85, span * 0.085, r * 0.14, L, alpha * 0.74, z);
    }
  }
  /** Camera-facing strip between two points: hue outside, core inside. */
  function line(from, to, half, half2, L, alpha, alpha2) {
    axis.subVectors(to, from);
    side.crossVectors(axis, look.copy(eye).sub(from));
    if (side.lengthSq() < 1e-8) return;
    side.normalize();
    for (let k = 0; k < 2; k++) {
      const p = k ? 0.3 : 1;
      a.copy(from).addScaledVector(side, half * p), b.copy(from).addScaledVector(side, -half * p);
      d.copy(to).addScaledVector(side, half2 * p), e.copy(to).addScaledVector(side, -half2 * p);
      batch.quad(a, b, d, e, k ? L.core : L.hue, alpha * (k ? 1 : 0.42), alpha2 * (k ? 1 : 0.42));
    }
  }
  /** Jagged lightning. The shake is zero at both ends. */
  function bolt(from, to, alpha, width, seed, L = LOOKS.storm, steps = 14, wild = 0.081) {
    look.subVectors(to, from);
    const len = look.length();
    if (len < 0.01 || alpha <= 0) return;
    frame(from, look);
    const jitter = Math.min(0.9, len * wild);
    prev.copy(from);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, phase = seed + i * 19.35 + Math.floor(time * 15) * 0.71, shift = jitter * Math.sin(Math.PI * t);
      next.lerpVectors(from, to, t).addScaledVector(u, Math.sin(phase * 7.3) * shift).addScaledVector(v, Math.cos(phase * 3.9) * shift);
      const half = width * (0.8 + 0.2 * Math.sin(phase));
      line(prev, next, half, half, L, alpha, alpha);
      prev.copy(next);
    }
  }
  return {
    begin(dt) {
      batch.begin();
      time += dt;
      for (const l of arcs) {
        if (!l.on) continue;
        l.t += dt;
        if (l.t >= l.life) {
          l.on = false;
          continue;
        }
        const fade = (1 - l.t / l.life) ** 1.25;
        bolt(l.a, l.b, fade, l.width, l.seed, l.L, 16);
        bolt(l.a, l.b, fade * 0.6, l.width * 0.5, l.seed + 17, l.L, 12, 0.16);
      }
      for (const hit of impacts) {
        if (!hit.on) continue;
        hit.t += dt;
        const t = hit.t / 0.68;
        if (t >= 1) {
          hit.on = false;
          continue;
        }
        start.set(hit.x, hit.y, hit.z);
        const far = start.distanceTo(eye);
        if (far < 1.2) continue;
        const L = lookOf(hit.bow), s = hit.size * Math.min(1, far / 9), fade = (1 - t) ** 1.55, collapse = hit.bow === 'void';
        frame(start, look.copy(eye).sub(start));
        const r = collapse ? s * (0.25 + 4.65 * (1 - clamp(t / 0.57)) ** 1.45) : s * (0.22 + 4.65 * ease(t * 1.24)), spin = collapse ? time * 4.6 : 0.5 + time * 0.35;
        crown(L, r, spin, fade * 0.68);
        band(r * 0.68, 0.022 * s, -spin, TAU, L.core, fade * 0.66, 0, 32);
        for (let k = 0; k < L.petals * 2; k++) {
          const theta = (k * TAU) / (L.petals * 2) + (collapse ? t * 5 : 0), travel = collapse ? Math.abs(1 - t * 2.05) : ease(t * (1.4 + 0.25 * (k % 3)));
          glyph(s * (0.1 + travel * (3 + 0.74 * (k % 3))), theta + L.twist * t * 0.4, 0.032, s * (0.08 + 0.63 * (1 - t) ** 2), L, fade * 0.96, (1 + Math.sin(k * 2.4)) * t * s * 0.6);
        }
      }
    },
    /** Runes around a bow that carries an ultimate. */
    charge(at, dir, bow, f, hold, size) {
      const L = lookOf(bow), open = ease(f), load = clamp((f - 0.35) / 0.65), near = clamp((at.distanceTo(eye) - 0.7) / 1.4);
      if (open < 0.08 || near <= 0) return;
      frame(at, look.set(-dir.x, -dir.y, -dir.z));
      const r = size * (0.6 + 0.82 * open - 0.14 * load), alpha = (0.28 + 0.52 * load) * near, spin = (time * 0.85 + 0.48 * load + 0.55 * hold) * L.twist;
      crown(L, r, spin, alpha, -size * 0.2);
      band(r * 0.64, r * 0.012, -spin, TAU, L.hue, alpha * 0.36, size * 0.14, 30);
      for (let i = 0; i < L.petals; i++) {
        const t = (time * 0.65 + 0.18 * load + 0.85 * hold + i / L.petals) % 1, angle = -spin + (i * TAU) / L.petals + (bow === 'void' ? 2.3 : 0.5) * t * L.twist;
        glyph(r * (1.62 - (bow === 'void' ? 1.4 : 0.87) * ease(t)), angle, 0.035, r * (0.045 + 0.08 * (1 - t)), L, alpha * Math.sin(Math.PI * t), size * (0.24 - 0.35 * t));
      }
      if (bow === 'storm') for (let i = 0; i < 3; i++) start.copy(at), point(end, spin + (TAU * i) / 3, r, -size * 0.2), bolt(start, end, alpha, r * 0.05, i, L, 6), frame(at, look.set(-dir.x, -dir.y, -dir.z));
    },
    /** Four-pointed star that always faces the camera: the tip of a special arrow, claws, glints. */
    glint(x, y, z, size, bow, alpha) {
      start.set(x, y, z);
      const L = lookOf(bow), near = clamp((start.distanceTo(eye) - 0.8) / 2);
      frame(start, look.copy(eye).sub(start));
      for (let i = 0; i < 4; i++) glyph(size * 0.3, (i * TAU) / 4 + time * 1.5, 0.35, size * (i % 2 ? 0.8 : 1.3), L, alpha * near);
      band(size * 0.32, size * 0.32, 0, TAU, L.hue, alpha * 0.5 * near, 0, 10);
    },
    /** Rings standing across a line, for the sunbeam, and the line itself. power 0..1 charging, above 1 burning. */
    beam(ax, ay, az, bx, by, bz, power, bow = 'long') {
      const L = lookOf(bow), burning = power > 1, len = Math.hypot(bx - ax, by - ay, bz - az) || 1, n = 14;
      start.set(ax, ay, az), end.set(bx, by, bz);
      const fade = burning ? 1 - clamp(power - 1) : 0.25 + 0.55 * power, width = burning ? 0.62 * (0.35 + 0.65 * fade) : 0.03 + 0.05 * power;
      // In pieces that grow with the distance, so that it stays straight and even near the camera
      prev.copy(start);
      for (let i = 1; i <= n; i++) {
        next.lerpVectors(start, end, (i / n) ** 2);
        const near = burning ? clamp((prev.distanceTo(eye) - 0.5) / 2.5) : 1;
        line(prev, next, width, width, L, fade * near * (i === 1 ? 0.6 : 1), fade * near * (i === n ? 0 : 1));
        if (burning) line(prev, next, width * 2.6, width * 2.6, L, fade * near * 0.22, fade * near * (i === n ? 0 : 0.22));
        prev.copy(next);
      }
      look.subVectors(start, end);
      const rings = burning ? 9 : 4;
      for (let i = 0; i < rings; i++) {
        const q = burning ? i * 5 + 2 + (1 - fade) * 9 : (1 - ((time * 0.9 + i / rings) % 1)) * 3.2;
        if (q > len) break;
        frame(start, look);
        o.addScaledVector(w, -q);
        const near = clamp((o.distanceTo(eye) - 1.2) / 2.5);
        band(burning ? 0.7 + (1 - fade) * 2.2 : 0.2 + q * 0.28, burning ? 0.05 : 0.02, 0, TAU, L.hue, fade * near * 0.8, 0, 22);
        if (burning && i % 3 === 0) crown(L, 1 + (1 - fade) * 2, time + i, fade * near * 0.6);
      }
    },
    /** Lightning that stays for `life` seconds. */
    strike(ax, ay, az, bx, by, bz, { life = 0.32, width = 0.12, bow = 'storm' } = {}) {
      const l = arcs.find((x) => !x.on) ?? arcs[0];
      l.on = true;
      l.a.set(ax, ay, az);
      l.b.set(bx, by, bz);
      Object.assign(l, { t: 0, life, width, seed: Math.random() * 50, L: lookOf(bow) });
    },
    /** Lightning for this frame only. */
    spark(ax, ay, az, bx, by, bz, alpha, width, seed, bow = 'storm') {
      start.set(ax, ay, az), end.set(bx, by, bz);
      bolt(start, end, alpha, width, seed, lookOf(bow), 8, 0.14);
    },
    /** Flat ring on the ground for this frame. */
    ring(x, y, z, r, thick, bow, alpha, steps = 40) {
      frame(start.set(x, y, z), UP);
      band(r, thick, 0, TAU, lookOf(bow).hue, alpha, 0, steps);
    },
    /** Shock crown of an ultimate. */
    impact(x, y, z, bow, size = 1) {
      const hit = impacts.find((i) => !i.on) ?? impacts[0];
      Object.assign(hit, { on: true, x, y, z, t: 0, bow, size });
    },
    finish: batch.finish,
    clear() {
      for (const i of impacts) i.on = false;
      for (const i of arcs) i.on = false;
    },
    dispose: batch.dispose,
  };
}
