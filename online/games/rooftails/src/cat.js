import * as T from 'three';
import { clamp, ramp } from './district.js';
export const coats = [
  [0xa05230, 0x552221, 0xffddb4], // cinnamon
  [0x444459, 0x262633, 0xe6dccf], // tuxedo
  [0xf6d8b8, 0x95584b, 0xffede0], // calico
  [0x888ba1, 0x49465d, 0xf4e7d8], // smoke
];
export function cat(batch, c, time, coat = 0, distant = false) {
  if (c.hidden !== -1) return;
  const [body, fleck, sock] = coats[coat % coats.length] || coats[0];
  const { x, z, y, yaw } = c,
    s = Math.sin(yaw),
    co = Math.cos(yaw);
  const speed = Math.hypot(c.vx, c.vz),
    run = clamp(speed / 4, 0, 1),
    leap = clamp(c.vy * 0.08, -0.32, 0.34);
  const phase = c.gait ?? time * 10,
    breath = Math.sin(time * 2.7) * 0.006;
  const crouch = c.stun > 0 ? 0.09 : c.search > 0 ? 0.07 : 0;
  const bob = breath + (c.flying ? Math.sin(time * 8) * 0.026 : Math.cos(phase * 2) * 0.018 * run) - crouch;
  const P = (u, v, l) => [x + co * u - s * l, y + v, z + co * l + s * u];
  const fur = (u, v, l, w, h, d, color, rx = 0, rz = 0, e = 0, kind = 'fur') =>
    batch.put(kind, ...P(u, v, l), w, h, d, color, rx, -yaw, rz, e, 0, 2);
  const bone = (a, b, r, col) => batch.line(P(...a), P(...b), r, col, 0, 'fur', 2);
  const bulb = (v, l, w, h, d, color, rx = 0) => fur(0, v + bob, l, w, h, d, color, rx);
  // A distant silhouette needs only a head, body, ears and tail.
  if (distant) {
    bulb(0.36, 0, 0.32, 0.32, 0.74, body, leap);
    bulb(0.485, -0.32, 0.34, 0.3, 0.31, body);
    for (const side of [-1, 1]) fur(0.1 * side, 0.61, -0.36, 0.1, 0.18, 0.1, body, 0, -side * 0.3, 0, 'ear');
    bone([0, 0.36, 0.25], [0.18, 0.54, 0.79], 0.085, fleck);
    if (!c.flying) return;
  }
  if (c.flying) {
    // Folded paper vanes are articulated around the shoulder and wrist.
    const flap = Math.sin(time * 7.9) * 0.35 + 0.24,
      tip = Math.sin(time * 7.9 - 1.08) * 0.43 - 0.12;
    const paper = c.seek ? 0xc1ebef : 0xffdd9d,
      edge = c.seek ? 0x427795 : 0xb5412a;
    for (const side of [-1, 1]) {
      const wrist = 0.44 * Math.cos(flap),
        height = 0.45 + bob + 0.44 * Math.sin(flap);
      const n = distant ? 3 : 7;
      for (let j = 0; j < n; j++) {
        const f = j / (n - 1),
          len = 0.78 - 0.43 * f * f;
        fur(
          side * (0.079 + wrist * 0.49),
          (0.45 + bob + height) * 0.5,
          -0.11 + 0.39 * f,
          0.5,
          0.042,
          0.125,
          j % 2 ? paper : 0xffeee0,
          0.02,
          side * flap,
          0.08,
          'leaf',
        );
        fur(
          side * (0.079 + wrist + Math.cos(tip) * len * 0.37),
          height + Math.sin(tip) * len * 0.37,
          -0.068 + 0.48 * f,
          len,
          0.064,
          0.186,
          j === 0 ? edge : j % 2 ? paper : 0xfff0da,
          0.1,
          side * tip,
          0.125,
          'leaf',
        );
      }
      bone([side * 0.05, 0.48 + bob, -0.13], [side * (0.08 + wrist), height, -0.13], 0.035, edge);
    }
    if (distant) return;
  }
  // Flexible spine and overlapping haunches. The front sits higher on takeoff.
  bulb(0.34, 0.026, 0.267, 0.273, 0.625, body, leap);
  bulb(0.341 - leap * 0.21, 0.208, 0.288, 0.311, 0.345, body);
  bulb(0.358 + leap * 0.22, -0.198, 0.25, 0.302, 0.309, body);
  bulb(0.295 + leap * 0.23, -0.27, 0.174, 0.26, 0.194, sock);
  for (let i = 0; i < 5; i++) {
    let l = i * 0.081 - 0.09;
    bulb(0.46 - l * leap, l, 0.165, 0.029, 0.036, fleck, leap);
  }
  for (let side of [-1, 1]) {
    const u = side * 0.095;
    for (let fore of [-1, 1]) {
      const wave = Math.sin(phase + (side === 1 ? Math.PI : 0) + (fore === 1 ? 2.45 : 0)),
        seq = Math.cos(phase + (side === 1 ? Math.PI : 0) + (fore === 1 ? 2.45 : 0));
      const stride = c.flying ? 0 : run * wave * 0.155;
      const hip = 0.34 + bob - fore * leap * 0.22,
        hipZ = fore * 0.213;
      const lift = c.grounded ? Math.max(0, seq) * run * 0.096 : 0.078;
      const footZ = hipZ + stride + (c.grounded ? 0 : fore * 0.175),
        footY = 0.045 + lift;
      const knee = hipZ + stride * 0.61 - fore * 0.061;
      const ankle = footZ + fore * 0.052;
      const mid = 0.167 + lift * 0.62 + bob * 0.6;
      fur(u, hip - 0.04, hipZ + stride * 0.18, fore === 1 ? 0.147 : 0.117, 0.22, 0.186, body, -stride * 1.6);
      bone([u, hip, hipZ], [u, mid - 0.036, knee], 0.107, body);
      bone([u, mid + 0.043, knee], [u, 0.083 + lift, ankle], 0.072, body);
      bone([u, 0.131 + lift, ankle], [u, footY - 0.006, footZ], 0.067, sock);
      fur(u, footY, footZ - 0.026, 0.09, 0.081, 0.127, sock);
    }
    for (let k = 0; k < 3; k++)
      fur(side * 0.138, 0.361 + bob - leap * 0.19, k * 0.055 + 0.113, 0.023, 0.101, 0.027, fleck, -0.31);
  }
  const collar = c.seek ? 0x4fe3ff : 0xff473c;
  const head = 0.519 + bob + leap * 0.28 + 0.009 * Math.sin(time * 2);
  bulb(0.44 + leap * 0.21, -0.292, 0.232, 0.287, 0.229, body, -0.43);
  bulb(0.421 + leap * 0.24, -0.292, 0.254, 0.096, 0.247, collar, -0.42);
  fur(0.069, 0.409 + bob + leap * 0.24, -0.16, 0.065, 0.044, 0.246, collar, -0.43, -0.23, 0.42);
  fur(0, 0.438 + bob + leap * 0.24, -0.186, 0.066, 0.059, 0.046, 0xffc662, 0, 0, 0.53);
  fur(0, head, -0.349, 0.303, 0.256, 0.281, body, -0.17);
  fur(0, head - 0.054, -0.434, 0.221, 0.158, 0.146, sock);
  for (const side of [-1, 1]) {
    const twitch = Math.sin(time * 4 + side) * 0.04;
    fur(0.102 * side, head + 0.121, -0.328, 0.137, 0.194, 0.12, fleck, -0.2, -side * 0.37 + twitch, 0, 'ear');
    fur(
      0.102 * side,
      head + 0.126,
      -0.356,
      0.087,
      0.136,
      0.092,
      0xe7917c,
      -0.16,
      -side * 0.37 + twitch,
      0,
      'ear',
    );
    fur(side * 0.069, head + 0.014, -0.466, 0.066, 0.058, 0.033, 0x443321);
    const blink = time % 4.6 < 0.086 ? 0.009 : 0.042;
    fur(side * 0.071, head + 0.016, -0.481, 0.05, blink, 0.019, 0xc0df87, 0, 0, 0.29);
    fur(side * 0.07, head + 0.018, -0.489, 0.022, blink, 0.011, 0x111225);
    fur(side * 0.065, head + 0.028, -0.495, 0.009, 0.009, 0.01, 0xffecd4, 0, 0, 0.8);
    for (let i = 0; i < 3; i++) {
      const u = side * 0.067;
      batch.line(
        P(u, head - 0.058 + i * 0.012, -0.491),
        P(u * 3.1, head - 0.075 + i * 0.03, -0.52),
        0.0025,
        sock,
        0.28,
      );
    }
  }
  fur(0, head - 0.032, -0.51, 0.045, 0.032, 0.024, 0x743c41);
  for (let i = -1; i <= 1; i++) fur(i * 0.049, head + 0.116, -0.36, 0.024, 0.021, 0.108, fleck);
  // Arc length stays continuous through the walk, sprint and pounce poses.
  const point = (t) => [
    0.19 * t * Math.sin(2.42 * t + time * 1.45) + 0.32 * t,
    0.405 + bob - 0.127 * Math.sin(t * 3.54) + (0.23 - 0.17 * run) * t * t,
    0.281 + t * (0.63 + run * 0.12) - 0.115 * t * t * t,
  ];
  for (let j = 0; j < 12; j++) {
    const t = j / 12,
      u = (j + 1) / 12;
    const col = j === 11 ? sock : j % 3 === 1 ? fleck : body;
    const r = 0.084 - 0.034 * t;
    bone(point(t - 0.028), point(u + 0.028), r, col);
    fur(...point(u), r * 0.93, r * 0.93, r * 0.93, col);
  }
}
const rotation = new T.Quaternion(),
  tilt = new T.Quaternion(),
  angles = new T.Euler();
const up = new T.Vector3(0, 1, 0),
  normal = new T.Vector3();
export function surfaceRotation(x, y, z, yaw) {
  const bridge = ramp(x, y, z);
  rotation.setFromEuler(angles.set(-Math.PI / 2, -yaw, 0, 'YXZ'));
  if (bridge) {
    normal.copy(up);
    normal[bridge.axis] = (bridge.from - bridge.to) / bridge.len;
    rotation.premultiply(tilt.setFromUnitVectors(up, normal.normalize()));
  }
  return rotation;
}
