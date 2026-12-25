// Hats, and the crown of the king. Built around the point where a head ends: y = 0 sits on the scalp, 1 unit is the width of a head.
import * as THREE from 'three';
import { box, cone, cutout, ring, sculpt, sphere, star, tube } from './shapes.js';

const TAU = Math.PI * 2;
const crown = (add, gold, dark, glow) => {
  add(tube(0.5, 0.46, 0.26, 20, true).translate(0, 0.1, 0), gold, { top: 1.15, bottom: 0.8, glow });
  add(tube(0.47, 0.43, 0.25, 20, true).scale(-1, 1, 1).translate(0, 0.1, 0), dark, { top: 0.9, bottom: 0.5 });
  add(ring(0.475, 0.045, 6, 22).rotateX(Math.PI / 2).translate(0, -0.01, 0), gold, { top: 1.2, bottom: 0.8, glow });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    add(cone(0.12, 0.34, 4).translate(0, 0.38, 0.48).rotateY(a), gold, { top: 1.25, bottom: 0.9, glow });
    add(sphere(0.055, 8, 6).translate(0, 0.57, 0.48).rotateY(a), i % 2 ? '#e2452e' : '#3f8cff', { top: 1.3, bottom: 0.8, glow: glow + 0.1, round: true });
  }
};
const BUILD = {
  party(add) {
    const colors = ['#ff5fc4', '#ffd23d', '#3fc8ff', '#ff7a2e', '#7be05a'];
    for (let i = 0; i < 5; i++) add(tube(0.42 * (1 - (i + 1) / 5.3), 0.42 * (1 - i / 5.3), 0.21, 16, true).translate(0, 0.1 + i * 0.205, 0), colors[i], { top: 1.1, bottom: 0.85 });
    for (let i = 0; i < 9; i++) add(sphere(0.09, 7, 5).translate(0, 0.02, 0.4).rotateY((i / 9) * TAU), i % 2 ? '#ffffff' : '#fff0a8', { top: 1.1, bottom: 0.85, round: true });
    for (let i = 0; i < 8; i++) add(cone(0.05, 0.3, 4).translate(0, 0.14, 0).rotateZ(0.9).rotateY((i / 8) * TAU).translate(0, 1.08, 0), colors[i % 5], { top: 1.2, bottom: 0.8 });
    add(sphere(0.11, 8, 6).translate(0, 1.1, 0), '#ffffff', { round: true });
  },
  pot(add) {
    add(sphere(0.56, 20, 10).scale(1, 0.95, 1).translate(0, 0.12, 0), '#6f7d8c', { top: 1.35, bottom: 0.55, round: true });
    add(ring(0.56, 0.05, 6, 24).rotateX(Math.PI / 2).translate(0, 0.06, 0), '#a9b6c4', { top: 1.2, bottom: 0.8 });
    add(tube(0.045, 0.045, 0.62, 7).rotateX(Math.PI / 2).translate(0, 0.12, -0.84), '#4b3021');
    add(sphere(0.09, 8, 6).translate(0, 0.68, 0), '#e2452e', { round: true });
    for (const s of [-1, 1]) add(ring(0.12, 0.03, 5, 10, Math.PI).rotateZ((-s * Math.PI) / 2).translate(s * 0.56, 0.1, 0), '#a9b6c4');
  },
  flower(add) {
    add(tube(0.035, 0.045, 0.46, 6).rotateZ(-0.16).translate(0.04, 0.2, 0), '#4f9b3f');
    add(cutout([[0, 0], [0.16, 0.06], [0.28, 0], [0.14, -0.08]], 0.02, 0.008).translate(0.06, 0.18, 0), '#69bf4c');
    for (let i = 0; i < 6; i++) add(sphere(0.15, 9, 7).scale(1, 1.25, 0.35).translate(0, 0.24, 0).rotateZ((i / 6) * TAU).translate(0.08, 0.52, 0.03), i % 2 ? '#ff7ac8' : '#ff9bd8', { top: 1.1, bottom: 0.9, round: true });
    add(sphere(0.13, 10, 8).scale(1, 1, 0.7).translate(0.08, 0.52, 0.09), '#ffd23d', { top: 1.2, bottom: 0.8, round: true });
    for (const s of [-1, 1]) add(sphere(0.022, 6, 5).translate(0.08 + s * 0.045, 0.545, 0.175), '#2a1a10', { round: true });
  },
  wizard(add) {
    add(tube(0.86, 0.9, 0.05, 24).translate(0, 0.02, 0), '#3b2c8c', { top: 1.3, bottom: 0.7 });
    let x = 0, z = 0, y = 0.04;
    for (let i = 0; i < 6; i++) {
      const r0 = 0.5 * (1 - i / 6.3), r1 = 0.5 * (1 - (i + 1) / 6.3), h = 0.24, lean = i * 0.1;
      add(tube(r1, r0, h * 1.12, 14).rotateX(-lean).translate(x, y + h / 2, z), i % 2 ? '#4a39a8' : '#4433a0', { top: 1.12, bottom: 0.85 });
      (y += h * Math.cos(lean)), (z -= h * Math.sin(lean));
    }
    add(ring(0.49, 0.06, 6, 22).rotateX(Math.PI / 2).translate(0, 0.1, 0), '#ffc53d', { glow: 0.05 });
    for (let i = 0; i < 5; i++) add(cutout(star(0.11), 0.02, 0.005).rotateX(-0.36).translate(0, 0.42 + (i % 2) * 0.2, 0.43 - (i % 2) * 0.1).rotateY((i / 5) * TAU), '#ffe27a', { glow: 0.35 });
  },
  horns(add) {
    add(sphere(0.55, 20, 10).scale(1, 0.9, 1).translate(0, 0.1, 0), '#8d97a5', { top: 1.35, bottom: 0.5, round: true });
    add(ring(0.55, 0.055, 6, 22).rotateX(Math.PI / 2).translate(0, 0.06, 0), '#c9983a', { top: 1.25, bottom: 0.8 });
    add(ring(0.53, 0.045, 6, 14, Math.PI).rotateY(Math.PI / 2).translate(0, 0.1, 0), '#c9983a', { top: 1.25, bottom: 0.8 });
    for (const s of [-1, 1]) {
      let x = s * 0.5, y = 0.2, a = 0.35;
      for (let i = 0; i < 6; i++) {
        const h = 0.19, r0 = 0.16 * (1 - i / 6.4), r1 = 0.16 * (1 - (i + 1) / 6.4);
        add(tube(r1, r0, h * 1.15, 9).translate(0, h / 2, 0).rotateZ(s * (a - Math.PI / 2)).translate(x, y, 0), i > 3 ? '#fff6e0' : '#e8d3a6', { top: 1.1, bottom: 0.85 });
        x += s * Math.cos(a) * h;
        y += Math.sin(a) * h;
        a += 0.3;
      }
    }
  },
  halo(add) {
    add(ring(0.44, 0.065, 8, 30).rotateX(Math.PI / 2 - 0.12).translate(0, 0.52, 0), '#ffe88a', { top: 1.3, bottom: 1, glow: 0.8, round: true });
    add(tube(0.014, 0.014, 0.62, 5).rotateX(0.5).translate(0, 0.24, -0.46), '#b9b9c4');
  },
  crown: (add) => crown(add, '#ffd75a', '#b3702a', 0.05),
  king: (add) => crown(add, '#ffbf2e', '#8a1e1e', 0.35),
};
const ready = {};
/** @param {string} id of HATS, or 'king' @returns {THREE.BufferGeometry|null} shared, never dispose it alone */
export const hatGeometry = (id) => (BUILD[id] ? (ready[id] ??= sculpt(BUILD[id])) : null);
export const HAT_LOOKS = Object.keys(BUILD);

/** Correction per head after looking at pictures: up, forward, size, tilt back. In head widths and radians. */
export const HEAD_FIT = {
  warrior: { up: -0.02, ahead: 0, size: 1.25, tilt: 0.1 }, shaman: { up: -0.05, ahead: 0, size: 1.25, tilt: 0.1 }, rogue: { up: -0.1, ahead: 0, size: 1.25, tilt: 0.1 },
  mage: { up: -0.14, ahead: 0, size: 1.12, tilt: 0.12 }, paladin: { up: -0.08, ahead: 0, size: 1.25, tilt: 0.1 },
};
/** Where the scalp of a body is. geometry in rest pose. @returns {{ y: number, z: number, width: number }} */
export function measureHead(geometry, bone) {
  const p = geometry.attributes.position, index = geometry.attributes.skinIndex, weight = geometry.attributes.skinWeight, list = [];
  for (let i = 0; i < p.count; i++) {
    let w = 0;
    for (let k = 0; k < 4; k++) if (index.getComponent(i, k) === bone) w += weight.getComponent(i, k);
    if (w > 0.6) list.push([p.getX(i), p.getY(i), p.getZ(i)]);
  }
  list.sort((a, b) => b[1] - a[1]);
  const q = (values, k) => values[Math.min(values.length - 1, (values.length * k) | 0)] ?? 0, high = list[0]?.[1] ?? 0, low = list.at(-1)?.[1] ?? high - 0.3;
  const wide = q(list.map((v) => Math.abs(v[0])).sort((a, b) => a - b), 0.9) * 2;
  // A knot of hair is not a head: go down until it is more than half as wide as the head, in front and behind too.
  let top = high;
  for (let y = high; y > low + (high - low) * 0.4; y -= 0.01) {
    const slice = list.filter((v) => v[1] <= y && v[1] > y - 0.035);
    if (slice.length < 4) continue;
    const x = Math.max(...slice.map((v) => v[0])) - Math.min(...slice.map((v) => v[0])), z = Math.max(...slice.map((v) => v[2])) - Math.min(...slice.map((v) => v[2]));
    if (x > wide * 0.58 && z > wide * 0.58) {
      top = y;
      break;
    }
  }
  const band = list.filter((v) => v[1] > top - wide * 0.4 && v[1] <= top), xs = band.map((v) => Math.abs(v[0])).sort((a, b) => a - b), zs = band.map((v) => v[2]).sort((a, b) => a - b);
  return { y: top, z: (q(zs, 0.08) + q(zs, 0.92)) / 2, width: Math.max(0.16, q(xs, 0.88) * 2) };
}
