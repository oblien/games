import * as T from 'three';
import { BayBatch } from './motor.js';
import { canvasMap } from './parts.js';

const { PI, sin, cos, hypot } = Math;
const teak = 0x9b5430,
  oak = 0x723720,
  mint = 0x139692,
  navy = 0x143e49,
  white = 0xfff0cc,
  red = 0xe64536,
  gold = 0xffbc2b;
export const landing = { x: 12.9, z: 16.5, yaw: -1.32 };
export const byFerry = (p) => p.grounded && p.y < 3 && hypot(p.x - landing.x, p.z - landing.z) < 3.7;

function nameboard(title) {
  const map = canvasMap(512, 144, (g) => {
    g.fillStyle = '#ffefbf';
    g.fillRect(0, 0, 512, 144);
    g.fillStyle = '#165053';
    g.fillRect(6, 6, 500, 132);
    g.textAlign = 'center';
    g.fillStyle = '#ffd064';
    g.font = '800 31px system-ui';
    g.fillText('◆    ISLAND FERRY    ◆', 256, 46);
    g.fillStyle = '#fff5d5';
    g.font = '900 72px system-ui';
    g.fillText(title, 256, 117, 470);
  });
  return new T.Mesh(new T.PlaneGeometry(3, 0.844), new T.MeshBasicMaterial({ map }));
}

// The same painted launch moors on both shores. Ribs, rails, fenders and
// cabin share a single draw. The bobbing hull stays independent of the dock.
export function ferry(scene, bay = false) {
  const boat = new BayBatch(),
    dock = new BayBatch();
  const a = bay ? 0 : -0.51;
  const root = new T.Group();
  scene.add(root);
  const radius = (u) => 0.55 + 0.72 * Math.sin(Math.PI * (u * 0.858 + 0.055)) ** 0.61;
  const profile = (u) => 3.29 * (2 * u - 1);
  for (const side of [-1, 1]) {
    for (const [bottom, h, c] of [
      [-0.325, 0.477, navy],
      [0.151, 0.502, mint],
      [0.653, 0.125, white],
      [0.778, 0.106, oak],
    ]) {
      boat.grid(17, 1, (u, v) => {
        const y = bottom + v * h;
        boat.vertex(
          c,
          side * radius(u) * (0.82 + 0.21 * y),
          y + 0.015 * profile(u) ** 2,
          profile(u),
          0.81 + 0.22 * v + 0.13 * sin(u * PI),
        );
      });
    }
    boat.grid(15, 1, (u, v) =>
      boat.vertex(teak, radius(u) * side * v, 0.872 + 0.015 * profile(u) ** 2, profile(u), 1),
    );
    for (const s of [-1, 1]) {
      const w = radius((s + 1) / 2);
      boat.box(mint, 0, 0.485, s * 3.278, w * 1.76, 0.655, 0.053);
      boat.box(white, 0, 0.866, s * 3.306, w * 1.926, 0.173, 0.082);
      boat.box(oak, 0, 1.022, s * 3.3, 2 * w, 0.102, 0.107);
      boat.rod(white, [0.876 * s, 0.814, side * 2.888], [0.876 * s, 1.4, side * 2.888], 0.042);
      boat.rod(white, [-0.887, 1.39, side * 2.888], [0.887, 1.39, side * 2.888], 0.054);
    }
    for (const z of [-2.4, -1.62, 1.74, 2.4]) {
      const x = side * 1.022;
      boat.rod(white, [x, 0.867, z], [x, 1.343, z], 0.042);
    }
    for (const s of [-1, 1])
      boat.rod(white, [side * 1.022, 1.343, s * 1.7], [side * 0.876, 1.39, 2.888 * s], 0.045);
    boat.box(teak, 0, 1.016, side * 2.296, 1.886, 0.235, 0.355);
    for (const z of [-1.996, 0, 1.996]) {
      const x = side * radius(0.5 + z / 6.58);
      boat.rod(navy, [x, 0.983, z], [x * 1.068, 0.546, z], 0.023);
      boat.ball(white, x * 1.071, 0.565, z, 0.123, 0.241, 0.124);
    }
    boat.box(red, 0.91 * side, 1.474, 0, 0.124, 1.272, 2.59);
    for (let j = 0; j < 3; j++) {
      const z = (j - 1) * 0.774;
      boat.box(white, 0.979 * side, 1.826, z, 0.071, 0.906, 0.734);
      boat.box(0x235265, 1.011 * side, 1.833, z, 0.052, 0.818, 0.634);
      boat.box(0x67a8ba, 1.043 * side, 1.906, z, 0.021, 0.634, 0.532);
      boat.box(0x97d7d1, 1.059 * side, 2.047, z - 0.123, 0.015, 0.339, 0.079);
    }
    for (let j = 0; j < 20; j++) {
      const v = (j * PI) / 10,
        w = ((j + 1) * PI) / 10;
      boat.rod(
        j % 5 < 2 ? red : white,
        [side * 1.13, 1.383 + 0.324 * sin(v), 0.63 + 0.324 * cos(v)],
        [side * 1.13, 1.383 + 0.324 * sin(w), 0.63 + 0.324 * cos(w)],
        0.094,
      );
    }
  }
  boat.box(white, 0, 1.566, 0, 1.763, 1.42, 2.566);
  for (const s of [-1, 1]) {
    boat.box(navy, 0, 1.83, s * 1.29, 1.605, 0.787, 0.083);
    boat.box(0x78a9b5, 0, 1.853, s * 1.338, 1.551, 0.654, 0.022);
    boat.box(white, 0, 1.816, s * 1.373, 0.071, 0.798, 0.051);
  }
  boat.box(white, 0, 2.289, 0, 2.228, 0.134, 2.874);
  boat.box(red, 0, 2.41, 0, 2.361, 0.169, 2.966);
  boat.box(red, 0, 2.52, 0, 2.198, 0.076, 2.719);
  boat.rod(navy, [0, 2.524, 0.413], [0, 3.319, 0.413], 0.267, 12);
  boat.rod(gold, [0, 2.841, 0.413], [0, 3.14, 0.413], 0.277, 12);
  boat.rod(white, [0, 2.461, -0.78], [0, 3.986, -0.78], 0.037);
  boat.ball(gold, 0, 3.981, -0.78, 0.099, 0.099, 0.099);
  boat.grid(5, 1, (u, v) =>
    boat.vertex(
      mint,
      0.11 * sin(u * PI),
      3.861 - 0.557 * v + 0.112 * sin(u * 3.4),
      -0.78 + u * (1 - 0.63 * v),
      1,
    ),
  );
  const hull = boat.build('Crossing').mesh;
  hull.position.set(bay ? 112.35 : 7.95, 0.092, bay ? 7.4 : 15.7);
  hull.rotation.y = a;
  root.add(hull);
  // Enough planking to connect dry land to the boat without covering the road.
  for (let i = 0; i < (bay ? 7 : 13); i++)
    dock.box(i % 2 ? 0xc27d45 : 0xb76a34, i * 0.292 - 1.752, 0.49, 0, 0.269, 0.162, 2.1);
  for (const side of [-1, 1])
    for (const i of [-1, 1]) {
      dock.rod(oak, [i * 1.456, -0.888, side * 0.964], [i * 1.456, 0.98, side * 0.964], 0.123, 8);
      dock.rod(white, [i * 1.456, 0.914, side * 0.964], [i * 1.456, 1.079, side * 0.964], 0.142, 8);
      dock.rod(white, [i * 1.456, 0.745, side * 0.964], [i * 1.456, 0.81, side * 0.964], 0.135, 8);
    }
  const dir = bay ? -1 : 1;
  const sx = bay ? 99.22 : 11.05;
  for (const z of [-1.362, 1.362]) {
    dock.rod(teak, [dir * 0.851, -1, z], [dir * 0.851, 3.436, z], 0.083, 8);
    dock.ball(gold, dir * 0.851, 3.454, z, 0.123, 0.145, 0.123);
  }
  const platform = dock.build('Jetty').mesh;
  platform.position.set(sx, 0, bay ? 7 : 16.76);
  const sign = nameboard(bay ? 'Mosslight' : 'Clover Bay');
  sign.position.set(sx + dir * 0.87, 2.878, platform.position.z);
  sign.rotation.y = (dir * PI) / 2;
  root.add(platform, sign);
  return (p, time) => {
    root.visible = (p.x - sx) ** 2 + (p.z - platform.position.z) ** 2 < 95 ** 2;
    if (!root.visible) return;
    hull.position.y = 0.12 + sin(time * 2.1) * 0.087;
    hull.rotation.set(0.025 * cos(time * 1.22), a, 0.037 * sin(time * 1.6), 'YXZ');
  };
}
