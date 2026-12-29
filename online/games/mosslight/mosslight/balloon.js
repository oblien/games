import * as T from 'three';
import { Batch } from './mesh.js';
import { terrain, mooring } from './island.js';

// The mooring is part of the meadow. Changing modes never moves the
// traveller or adds the basket to the player's collection of build tiles.
export const atBalloon = (p) =>
  p.grounded && p.y < 4.1 && Math.hypot(p.x - mooring.x, p.z - mooring.z) < 2.4;

export function balloon(scene, paint) {
  const { x, z } = mooring;
  const y = terrain(x, z);
  const dock = new Batch(),
    ship = new Batch(),
    trim = new Batch();
  const navy = 0x20394b,
    gold = 0xffbd3d,
    rope = 0x79462e,
    cream = 0xfff3c7;
  const point = (angle, r, h) => [Math.cos(angle) * r, h, Math.sin(angle) * r];
  const tau = Math.PI * 2;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * tau,
      b = ((i + 1) / 20) * tau;
    const edge = (angle, r) => {
      const u = x + r * Math.cos(angle),
        v = z + r * Math.sin(angle);
      return [u, terrain(u, v) + 0.055, v];
    };
    dock.tri([x, y + 0.055, z], edge(a, 1.58), edge(b, 1.58), i % 2 ? 0x9a5832 : 0xb76e47);
    dock.quad(edge(a, 1.42), edge(a, 1.6), edge(b, 1.6), edge(b, 1.42), i % 2 ? cream : gold);
  }
  dock.mount(scene, paint.solid);
  // Woven basket, straps and folded canvas bags.
  ship.pole([0, 0.08, 0], [0, 0.85, 0], 0.67, 0.8, 0xda8546, 12);
  for (const [h, r, c] of [
    [0.06, 0.7, navy],
    [0.22, 0.72, rope],
    [0.73, 0.81, rope],
    [0.84, 0.85, gold],
  ])
    ship.pole([0, h, 0], [0, h + 0.075, 0], r, r, c, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    ship.pole(point(a, 0.68, 0.13), point(a, 0.79, 0.78), 0.045, 0.042, navy);
    ship.pole(point(a, 0.78, 0.85), point(a, 0.54, 1.88), 0.026, 0.018, rope, 5);
    ship.pole(point(a, 0.54, 1.87), point(a, 1.39, 3.2), 0.016, 0.016, rope, 4);
    if (!(i % 2)) {
      ship.pole(point(a, 0.79, 0.35), point(a, 0.83, 0.68), 0.15, 0.095, cream, 7);
      ship.pole(point(a, 0.83, 0.65), point(a, 0.83, 0.74), 0.065, 0.125, 0xbd6e37);
    }
  }
  ship.pole([0, 1.42, 0], [0, 1.59, 0], 0.26, 0.29, navy);
  trim.pole([0, 1.57, 0], [0, 2.1, 0], 0.24, 0.04, 0xffd351);
  // Curved gores with a contrasting band and a diamond in every panel.
  const profile = [
    [1.84, 0.48],
    [2.02, 0.58],
    [2.4, 0.8],
    [2.88, 1.18],
    [3.32, 1.45],
    [3.76, 1.54],
    [4.15, 1.48],
    [4.6, 1.23],
    [4.96, 0.79],
    [5.16, 0.33],
    [5.2, 0],
  ];
  for (let j = 0; j < 12; j++) {
    const color = [0xe45134, 0xffb52c, 0xffebad, 0x18928c][j % 4];
    const section = (i, k) => {
      const [h, r] = profile[i];
      return point(((j + k) * tau) / 12, r * (k === 0.5 ? 1 : 0.966), h);
    };
    for (let i = 0; i < profile.length - 1; i++) {
      const ink = i === 0 || i === 9 ? navy : i === 4 || i === 5 ? 0x14505a : color;
      for (const k of [0, 0.5])
        ship.quad(section(i, k), section(i, k + 0.5), section(i + 1, k + 0.5), section(i + 1, k), ink);
    }
    const a = ((j + 0.5) * tau) / 12;
    trim.quad(
      point(a, 1.516, 3.42),
      point(a - 0.135, 1.557, 3.76),
      point(a, 1.53, 4.05),
      point(a + 0.135, 1.557, 3.76),
      j % 2 ? cream : gold,
    );
  }
  const model = ship.mount(scene, paint.solid);
  trim.mount(model, paint.flat);
  // Small floating sign stays legible against either daylight or starlight.
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  ctx.beginPath();
  ctx.roundRect(5, 5, 502, 102, 43);
  ctx.fillStyle = '#15394a';
  ctx.fill();
  ctx.strokeStyle = '#ffdc78';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff5d5';
  ctx.font = '900 48px system-ui, sans-serif';
  ctx.fillText('ARENA', 256, 55);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  const tag = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  tag.scale.set(2.42, 0.53, 1);
  scene.add(tag);
  return (p, time, airborne = false) => {
    const dist = Math.hypot(p.x - x, p.z - z);
    model.visible = dist < 100;
    tag.visible = dist < 15 && dist > 1.3 && !p.flying;
    const bob = Math.sin(time * 1.65) * 0.105;
    if (airborne)
      model.position.set(
        x + 38 + Math.sin(time * 0.084) * 9,
        y + 29 + bob * 3,
        z - 22 + Math.cos(time * 0.084) * 9,
      );
    else model.position.set(x, y + 0.31 + bob, z);
    model.rotation.set(0.02 * Math.cos(time), 0.08 * Math.sin(time * 0.67), 0.038 * Math.sin(time * 1.28));
    tag.position.set(x, y + 1.66 + bob, z + 0.79);
  };
}
