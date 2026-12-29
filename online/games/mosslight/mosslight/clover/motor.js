import * as T from 'three';
import { enamel } from './garage.js';

// Adapted from the travelling car in Inch Away by EKKOLearnAI, MIT.
// Coordinates throughout the assembly remain in the original car's units.
const profiles = [
  [0.206, 1.59, 1.56, 0.556, 3.1, 3.3],
  [0.29, 1.846, 1.838, 0.618, 3.27, 3.12],
  [0.378, 1.91, 1.91, 0.639, 3.16, 3.07],
  [0.485, 1.909, 1.929, 0.657, 3.12, 3.05],
  [0.611, 1.837, 1.894, 0.673, 3.18, 3.06],
  [0.746, 1.68, 1.812, 0.682, 3.31, 3.14],
  [0.863, 1.411, 1.69, 0.679, 3.69, 3.18],
  [0.932, 1.11, 1.588, 0.667, 4.11, 3.27],
  [0.974, 0.895, 1.532, 0.655, 4.64, 3.38],
  [1.005, 0.823, 1.484, 0.647, 4.95, 3.52],
  [1.097, 0.773, 1.359, 0.631, 5.3, 3.69],
  [1.235, 0.7, 1.163, 0.607, 5.35, 3.76],
  [1.35, 0.633, 0.981, 0.584, 5.21, 3.55],
  [1.412, 0.579, 0.863, 0.559, 4.8, 3.32],
  [1.456, 0.51, 0.766, 0.522, 4.02, 3.13],
  [1.504, 0.383, 0.635, 0.446, 3.25, 2.89],
  [1.551, 0.179, 0.458, 0.332, 2.57, 2.52],
  [1.575, 0.007, 0.301, 0.18, 2.21, 2.23],
  [1.584, -0.14, 0.141, 0.001, 2, 2],
];

const { PI, sin, cos, abs } = Math;
const tau = PI * 2;
const chrome = 0xc2d5d9,
  ink = 0x24222a,
  ivory = 0xfff0cc,
  brass = 0xffc15f;
const body = -1,
  brakeLamp = -2;
const flat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
flat.userData.shared = true;
const unitBox = new T.BoxGeometry();
// The coachbuilder only reads these stamps. Reuse the vertex and index
// arrays across cars, signs, lamps and both ferries.
const spheres = new Map(),
  tubes = new Map();
const up = new T.Vector3(0, 1, 0);

// One indexed surface per assembly. Local occlusion and highlights live in
// vertex colours so neither the glazing nor the chrome needs a second pass.
export class BayBatch {
  positions = [];
  colors = [];
  faces = [];
  patches = new Map();
  tint = new T.Color();

  vertex(c, x, y, z, light = 1, shine = 0) {
    if (c < 0) {
      if (!this.patches.has(c)) this.patches.set(c, []);
      this.patches.get(c).push(this.colors.length, light, shine);
    }
    const color = this.tint.setHex(c < 0 ? 0xffffff : c);
    this.positions.push(x, y, z);
    this.colors.push(color.r * light + shine, color.g * light + shine, color.b * light + shine);
  }
  grid(columns, rows, point) {
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= columns; i++) {
        const k = this.positions.length / 3;
        point(i / columns, j / rows);
        if (i && j) {
          const a = k - columns - 2;
          this.faces.push(a, a + 1, k, a, k, k - 1);
        }
      }
  }
  add(c, geometry, center, size, q) {
    const pos = geometry.getAttribute('position'),
      normal = geometry.getAttribute('normal');
    const p = new T.Vector3(),
      n = new T.Vector3();
    const base = this.positions.length / 3;
    for (let i = 0; i < pos.count; i++) {
      p.set(pos.getX(i) * size[0], pos.getY(i) * size[1], pos.getZ(i) * size[2]);
      n.fromBufferAttribute(normal, i);
      if (q) {
        p.applyQuaternion(q);
        n.applyQuaternion(q);
      }
      const light = 0.73 + n.y * 0.36 - n.x * 0.13 + n.z * 0.05;
      const shine = c === chrome ? (n.y > 0.38 ? 0.32 : n.y < -0.36 ? -0.11 : 0) : 0;
      this.vertex(c, p.x + center[0], p.y + center[1], p.z + center[2], light, shine);
    }
    for (const index of geometry.index.array) this.faces.push(base + index);
  }
  box(c, x, y, z, w, h, d, rotation = 0) {
    this.add(
      c,
      unitBox,
      [x, y, z],
      [w, h, d],
      rotation ? new T.Quaternion().setFromAxisAngle(up, rotation) : undefined,
    );
  }
  ball(c, x, y, z, w, h, d, detail = 8) {
    if (!spheres.has(detail)) spheres.set(detail, new T.SphereGeometry(1, detail, Math.max(4, detail / 2)));
    this.add(c, spheres.get(detail), [x, y, z], [w, h, d]);
  }
  rod(c, a, b, radius, sides = 6) {
    const delta = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
    const length = delta.length();
    const rotation = new T.Quaternion().setFromUnitVectors(up, delta.normalize());
    if (!tubes.has(sides)) tubes.set(sides, new T.CylinderGeometry(1, 1, 1, sides));
    this.add(
      c,
      tubes.get(sides),
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      [radius, length, radius],
      rotation,
    );
  }
  build(name) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3));
    const attribute = new T.Float32BufferAttribute(this.colors, 3);
    geometry.setAttribute('color', attribute);
    geometry.setIndex(this.faces);
    // Lighting is baked into the colour attribute. MeshBasicMaterial needs
    // no normal buffer, even for the chrome and the painted window panels.
    const mesh = new T.Mesh(geometry, flat);
    mesh.name = name;
    const patches = this.patches;
    function recolor(key, value) {
      const ids = patches.get(key);
      if (!ids) return;
      const color = new T.Color(value);
      for (let i = 0; i < ids.length; i += 3) {
        const k = ids[i],
          light = ids[i + 1],
          shine = ids[i + 2];
        attribute.setXYZ(k / 3, color.r * light + shine, color.g * light + shine, color.b * light + shine);
      }
      attribute.addUpdateRange(ids[0], ids.at(-3) - ids[0] + 3);
      attribute.needsUpdate = true;
    }
    return { mesh, recolor };
  }
}

function surface(y) {
  let i = 0;
  while (profiles[i + 1][0] < y && i < profiles.length - 2) i++;
  const a = profiles[i],
    b = profiles[i + 1];
  return a.map((v, k) => T.MathUtils.lerp(v, b[k], (y - a[0]) / (b[0] - a[0])));
}
function reach(v, n) {
  return Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), n)), 1 / n);
}

function shell(b, q, hero) {
  b.grid([16, 24, 32][q], profiles.length - 1, (u, v) => {
    const [y, front, rear, w, p, r] = profiles[Math.round(v * (profiles.length - 1))];
    const a = u * tau,
      x = sin(a),
      z = cos(a),
      n = z > 0 ? r : p;
    const mid = 0.14 * T.MathUtils.smoothstep(y, 1.25, 1.575);
    const k = Math.pow(abs(x) ** n + abs(z) ** n, -1 / n);
    const glow = Math.max(0, 1 - abs(y - 0.932) * 13) * 0.17;
    b.vertex(
      body,
      w * x * k,
      y,
      mid + (z > 0 ? rear - mid : front + mid) * z * k,
      Math.min(1, 0.22 + y * 0.8) - x * 0.095,
      glow + (y > 1.41 ? 0.07 : 0),
    );
  });
  b.box(ink, 0, 0.225, 0, 1.16, 0.08, 3.32);

  // The screens sit on the same curved profiles as the painted body.
  function window(side, sign, rear) {
    const panes = [0x273b40, 0x345768, 0x558497, 0x98c5d0, 0x77a5b6];
    // Keep the rear glass smooth in the chase camera, even at low detail.
    const segments = q || (hero && rear && !side) ? 8 : 4;
    for (const seal of [true, false]) {
      const depth = seal ? 0.019 : 0.035;
      b.grid(segments, segments, (u, v) => {
        const vv = seal ? v : 0.057 + v * 0.886;
        const y = (side ? 1.005 : rear ? 1.059 : 1.027) + vv * (side ? 0.374 : rear ? 0.303 : 0.352);
        const [, f, r, w, p, n] = surface(y);
        const round = 0.055 * Math.pow(abs(2 * v - 1), 7);
        let t = (u * 2 - 1) * (1 - round) * (seal ? 1 : 0.925);
        const c = seal ? 0x213433 : panes[Math.round(v * 4)];
        const light = 0.84 + 0.16 * u;
        const glint = !seal && segments === 8 && abs(u - 0.25 - 0.2 * v) < 0.07 ? 0.155 : 0;
        if (side) {
          const left = rear ? 0.212 : -0.69 + 0.204 * vv,
            right = rear ? 1.09 - 0.49 * vv : 0.125;
          const z = (right + left + t * (right - left)) / 2;
          b.vertex(c, sign * (w * reach(z / (z > 0 ? r : f), z > 0 ? n : p) + depth), y, z, light, glint);
        } else {
          const x = t * (rear ? 0.45 - 0.071 * vv ** 3 : 0.535 - 0.054 * vv);
          b.vertex(c, x, y, sign * ((rear ? r : f) * reach(x / w, rear ? n : p) + depth), light, glint);
        }
      });
    }
  }
  window(false, 1, true);
  window(false, -1, false);
  for (const s of [-1, 1]) {
    window(true, s, true);
    window(true, s, false);
    b.box(ink, s * 0.72, 0.265, 0, 0.168, 0.075, 1.57);
    b.box(chrome, s * 0.8, 0.3, 0, 0.025, 0.039, 1.54);
    b.box(chrome, s * 0.686, 0.873, 0.014, 0.026, 0.031, 1.77);
    b.box(chrome, s * 0.69, 0.942, 0.014, 0.03, 0.046, 0.15);
    if (q) {
      b.rod(chrome, [s * 0.62, 1.006, -0.575], [s * 0.788, 1.114, -0.632], 0.023);
      b.ball(chrome, s * 0.809, 1.13, -0.64, 0.075, 0.092, 0.047);
      b.ball(0x456372, s * 0.809, 1.13, -0.615, 0.065, 0.076, 0.034);
      b.rod(0x674832, [s * 0.677, 0.866, 0.167], [s * 0.652, 0.353, 0.167], 0.008, 4);
    }
    for (const e of [-1, 1]) {
      b.grid([9, 13, 16][q], [4, 6, 8][q], (u, v) => {
        const a = u * PI,
          h = sin(a),
          l = cos(a),
          outer = e * l;
        const off = (v * 1.02 - 0.04) * PI * 0.961;
        const x = 0.852 - 0.238 * (1 - cos(off)) - 0.066 * l * l;
        const y =
          0.286 +
          0.039 * outer +
          h * (0.403 + ((e < 0 ? 0.558 : 0.534) - 0.403) * sin(off)) +
          0.012 * h * h;
        const z = e * 1.192 + l * (0.398 + (0.26 + outer * 0.069) * sin(off)) + 0.05 * e * h * sin(off);
        b.vertex(
          body,
          s * x,
          y,
          z,
          0.49 + 0.43 * h + 0.13 * sin(off) - 0.075 * s,
          Math.pow(Math.max(0, sin(off + 0.56)), 10) * h * 0.19,
        );
      });
      b.ball(ink, s * 0.634, 0.316, e * 1.192, 0.048, 0.297, 0.376, 8);
    }
    b.ball(chrome, s * 0.647, 0.641, -1.827, 0.162, 0.164, 0.125, 10);
    b.ball(0xfff4d0, s * 0.647, 0.652, -1.883, 0.131, 0.132, 0.096, 10);
    b.ball(body, s * 0.657, 0.562, 1.788, 0.124, 0.179, 0.172);
    b.ball(chrome, s * 0.657, 0.57, 1.887, 0.113, 0.153, 0.083);
    b.ball(brakeLamp, s * 0.657, 0.56, 1.927, 0.096, 0.129, 0.072);
    b.ball(0xffb829, s * 0.657, 0.621, 1.955, 0.076, 0.048, 0.047);
    if (q) {
      b.ball(0xffe6bf, s * 0.642, 0.56, 1.997, 0.035, 0.01, 0.004, 6);
      b.rod(chrome, [s * 0.477, 0.195, 1.786], [s * 0.477, 0.18, 2.035], 0.044);
      b.ball(ink, s * 0.477, 0.18, 2.036, 0.036, 0.036, 0.006, 6);
    }
  }
}

function trim(b, q, hero) {
  for (const sign of [-1, 1]) {
    b.grid(q ? 14 : 8, 4, (u, v) => {
      const x = (u - 0.5) * 1.655;
      const z = sign * (2.08 - x * x * 0.244);
      b.vertex(
        chrome,
        x,
        0.269 + v * 0.123,
        z + sign * 0.026 * sin(v * PI),
        [0.25, 0.62, 0.48, 1.33, 0.81][v * 4],
      );
    });
    for (const s of [-1, 1]) {
      b.box(chrome, s * 0.457, 0.323, sign * 2.045, 0.066, 0.235, 0.072);
      if (q) b.box(ink, s * 0.457, 0.318, sign * 2.086, 0.041, 0.14, 0.012);
    }
    const y = sign > 0 ? 0.574 : 0.328,
      z = sign > 0 ? 1.963 : 2.112;
    b.box(chrome, 0, y, sign * z, 0.501, 0.155, 0.029);
    b.box(0x1e3633, 0, y, sign * (z + 0.017), 0.477, 0.133, 0.012);
    if (hero || q === 2) {
      // Tiny raised letters keep the registration legible without a texture pass.
      const font = [
        [7, 4, 7, 4, 7],
        [4, 5, 6, 5, 5],
        [4, 5, 6, 5, 5],
        [7, 5, 5, 5, 7],
        [7, 4, 7, 5, 7],
      ];
      for (let i = 0; i < 7; i++)
        for (let j = 0; j < 5; j++)
          for (let k = 0; k < 3; k++) {
            if (!(font[Math.min(i, 4)][j] & (4 >> k))) continue;
            const x = sign * ((i - 3) * 0.061 + (k - 1) * 0.015),
              yy = y + (0.04 - j * 0.02);
            b.grid(1, 1, (u, v) =>
              b.vertex(ivory, x + (u - 0.5) * 0.0155, yy + (v - 0.5) * 0.0205, sign * (z + 0.025)),
            );
          }
    }
  }
  const fineVents = q || hero;
  for (const s of [-1, 1]) {
    for (let i = 0; i < (fineVents ? 11 : 6); i++) {
      const x = s * (0.033 + i * (fineVents ? 0.029 : 0.052));
      b.grid(1, 1, (u, v) => {
        const y = 0.939 + 0.073 * v,
          [, , z, w, , n] = surface(y);
        b.vertex(0x5c3828, x + 0.014 * u, y, z * reach(x / w, n) + 0.012);
      });
    }
    for (let i = 0; i < (fineVents ? 4 : 2); i++) {
      const y = 0.721 + i * 0.039;
      b.grid(4, 1, (u, v) => {
        const x = s * (0.052 + 0.25 * u),
          yy = y + 0.014 * v,
          [, , z, w, , n] = surface(yy);
        b.vertex(0x644333, x, yy, z * reach(x / w, n) + 0.013);
      });
    }
  }
  b.ball(body, 0, 0.678, 1.887, 0.19, 0.068, 0.094);
  b.box(chrome, 0, 0.663, 1.971, 0.262, 0.024, 0.021);
  b.box(chrome, 0, 0.441, 1.949, 0.153, 0.023, 0.023);
  b.grid(1, 7, (u, v) => {
    const y = 0.486 + 0.48 * v,
      [, f] = surface(y);
    b.vertex(chrome, 0.019 * (u - 0.5), y, -f - 0.016);
  });
}

function luggage(b, q) {
  const hide = 0x9d4621,
    leather = 0xc46730,
    trim = 0x5d2d1e;
  for (const s of [-1, 1]) {
    const z = 0.125 + s * 0.366;
    b.box(chrome, 0, 1.63, z, 1.187, 0.046, 0.054);
    for (const d of [-1, 1]) {
      b.rod(chrome, [d * 0.492, 1.435, z], [d * 0.563, 1.69, z], 0.029);
      b.box(trim, s * 0.474, 1.85, 0.119 + d * 0.297, 0.131, 0.345, 0.113);
      for (const y of [1.74, 1.955]) {
        b.box(0x713620, s * 0.468, y, 0.119 + d * 0.305, 0.143, 0.083, 0.109);
        if (q) b.ball(brass, s * 0.47, y, 0.119 + d * 0.359, 0.013, 0.013, 0.006, 6);
      }
    }
    b.rod(chrome, [s * 0.57, 1.693, -0.304], [s * 0.57, 1.693, 0.554], 0.018);
  }
  for (let i = -3; i <= 3; i++) b.box(0xad6d40, i * 0.15, 1.661, 0.125, 0.11, 0.029, 0.87);
  // A bevelled leather case with two reinforced halves and a recessed lid seam.
  for (const [center, height, c] of [
    [1.793, 0.219, hide],
    [1.957, 0.111, leather],
  ]) {
    b.grid(16, 3, (u, v) => {
      const i = Math.round(u * 16) % 16,
        angle = PI * 0.5 * (Math.floor(i / 4) + (i % 4) / 3);
      const x = i < 8 ? 1 : -1,
        z = i < 4 || i >= 12 ? 1 : -1;
      const r = v === 0 || v === 1 ? 0.018 : 0.052;
      b.vertex(
        c,
        x * 0.48 + r * sin(angle),
        center + height * (v - 0.5),
        0.119 + z * 0.295 + r * cos(angle),
        0.56 + 0.5 * v + 0.08 * cos(angle) - 0.1 * sin(angle),
      );
    });
    b.box(c, 0, center, 0.119, 0.997, height, 0.631);
  }
  b.box(trim, 0, 1.907, 0.119, 1.069, 0.029, 0.694);
  for (const s of [-1, 1]) {
    b.box(trim, s * 0.313, 1.853, 0.119, 0.077, 0.348, 0.712);
    b.box(brass, s * 0.313, 1.886, 0.479, 0.083, 0.075, 0.021);
    b.box(hide, s * 0.313, 1.884, 0.491, 0.049, 0.043, 0.007);
    b.box(brass, s * 0.143, 1.858, 0.47, 0.069, 0.069, 0.024);
    b.box(brass, s * 0.143, 1.857, -0.231, 0.069, 0.069, 0.024);
    b.rod(trim, [s * 0.09, 1.811, 0.46], [s * 0.09, 1.811, 0.53], 0.016);
    if (q)
      for (const d of [-1, 1]) {
        b.box(0xda9555, s * 0.313 + d * 0.027, 2.029, 0.119, 0.005, 0.004, 0.661);
        b.box(0xc97f44, s * 0.313 + d * 0.027, 1.849, 0.476, 0.005, 0.29, 0.003);
      }
  }
  b.rod(trim, [-0.09, 1.811, 0.53], [0.09, 1.811, 0.53], 0.021);
  b.ball(ivory, -0.103, 2.016, 0.071, 0.122, 0.007, 0.122, 10);
  b.ball(0x1c8883, -0.103, 2.022, 0.071, 0.107, 0.005, 0.107, 10);
  b.ball(0xffbd54, -0.082, 2.026, 0.061, 0.061, 0.004, 0.061, 8);
  b.box(ivory, 0.136, 2.017, 0.204, 0.156, 0.006, 0.094, -0.32);
  if (q) for (let i = 0; i < 3; i++) b.box(hide, 0.136, 2.021, 0.18 + i * 0.019, 0.08, 0.003, 0.006, -0.32);
}

function tyre(q) {
  const b = new BayBatch();
  // Revolve the layered sidewall, white band and polished dish in one draw.
  const rings = [
    [0.001, -0.078, ink],
    [0.276, -0.078, ink],
    [0.323, -0.047, 0x423e3d],
    [0.323, 0.047, 0x332e2b],
    [0.276, 0.084, 0x4c4947],
    [0.245, 0.087, ink],
    [0.241, 0.089, ivory],
    [0.201, 0.089, ivory],
    [0.196, 0.09, chrome],
    [0.171, 0.095, chrome],
    [0.169, 0.096, body],
    [0.121, 0.105, body],
    [0.119, 0.108, chrome],
    [0.092, 0.14, 0xfef5df],
    [0.001, 0.154, 0x97aaa8],
  ];
  b.grid([12, 16, 24][q], rings.length - 1, (u, v) => {
    const [r, d, c] = rings[Math.round(v * (rings.length - 1))];
    b.vertex(c, r * cos(tau * u), r * sin(tau * u), d, 0.86);
  });
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    b.grid(1, 1, (u, v) => {
      const r = 0.134 + u * 0.026;
      b.vertex(ink, r * sin(a + v * 0.19), r * cos(a + v * 0.19), 0.111);
    });
  }
  return b.build('Whitewall tires');
}

// Cross-sections in the same model coordinates as the Tourer. A rounded
// corner is three or four spans, and both end caps are triangulated fans.
function panel(b, c, parts, q) {
  const count = q ? 4 : 3;
  const n = count * 4;
  function corner(i, [y, w, front, back, radius]) {
    const k = i % n,
      angle = ((Math.floor(k / count) + (k % count) / (count - 1)) * PI) / 2;
    const rx = k < 2 * count ? 1 : -1;
    const rz = k < count || k >= 3 * count ? 1 : -1;
    return [
      rx * (w - radius) + radius * sin(angle),
      y,
      (rz === 1 ? back : front) - radius * rz + radius * cos(angle),
      0.78 - sin(angle) * 0.11 + cos(angle) * 0.055,
    ];
  }
  b.grid(n, parts.length - 1, (u, v) => {
    const [x, y, z, light] = corner(Math.round(n * u), parts[Math.round(v * (parts.length - 1))]);
    b.vertex(c, x, y, z, light * (0.69 + 0.66 * v), v === 1 ? 0.051 : 0);
  });
  for (const [j, light] of [
    [0, 0.44],
    [parts.length - 1, 1.08],
  ]) {
    const [y, , f, r] = parts[j];
    b.grid(n, 1, (u, v) => {
      const [x, , z] = corner(Math.round(n * u), parts[j]);
      b.vertex(c, x * v, y, v ? z : (f + r) / 2, light);
    });
  }
}

// A split-window camper and a little produce truck. Roof rails, mirrors,
// glass, fruit, bumpers and badges all live in the body's indexed mesh.
function traveller(b, q, van) {
  const teal = 0x18454a,
    dark = 0x202c38,
    timber = 0x99512e,
    wood = 0xd89044;
  const w = 0.807;
  const front = van ? -1.94 : -1.9;
  const start = van ? -1.93 : -0.96;
  const end = van ? 1.91 : 0.33;
  const belt = van ? 0.994 : 0.935;
  const roof = van ? 1.87 : 1.59;
  panel(
    b,
    ink,
    [
      [0.2, 0.642, front + 0.16, 1.73, 0.14],
      [0.35, 0.76, front + 0.1, 1.83, 0.21],
    ],
    q,
  );
  panel(
    b,
    body,
    [
      [0.315, 0.706, front + 0.08, 1.83, 0.2],
      [0.393, w - 0.025, front, 1.9, 0.26],
      [0.81, w, front, 1.9, 0.29],
      [belt, w - 0.035, front + 0.038, 1.86, 0.24],
    ],
    q,
  );
  if (!van) {
    // Drop the tailgate below the cab and shape the little front bonnet.
    panel(
      b,
      body,
      [
        [0.84, 0.706, front + 0.03, 0.075, 0.22],
        [0.984, 0.65, -1.82, 0.047, 0.18],
        [1.028, 0.617, -1.64, 0.01, 0.14],
      ],
      q,
    );
    b.box(chrome, 0, 1.03, -1.35, 0.026, 0.018, 0.712);
    b.box(teal, 0, 0.68, -1.914, 0.69, 0.368, 0.052);
    for (let i = 0; i < 8; i++) b.box(chrome, (i - 3.5) * 0.081, 0.68, -1.949, 0.024, 0.299, 0.028);
    b.box(timber, 0, 0.945, 1.05, 1.395, 0.05, 1.53);
    for (let i = -3; i <= 3; i++) b.box(wood, 0.179 * i, 0.974, 1.058, 0.164, 0.023, 1.51);
    // Harvest boxes, with citrus, apples and a very small stowaway.
    for (const s of [-1, 1]) {
      b.box(timber, s * 0.339, 1.06, 1.056, 0.573, 0.179, 0.94);
      for (let j = 0; j < 2; j++) {
        b.box(wood, s * 0.339, 1.109 + j * 0.125, 1.54, 0.599, 0.09, 0.04);
        b.box(wood, s * 0.63, 1.109 + j * 0.125, 1.056, 0.037, 0.09, 0.94);
      }
      for (let j = 0; j < 6; j++) {
        const x = s * (0.218 + (j % 2) * 0.243),
          z = 0.784 + Math.floor(j / 2) * 0.275;
        b.ball(s === 1 ? 0xffab22 : 0xd74432, x, 1.225, z, 0.136, 0.147, 0.128, 6);
        if (q) b.ball(0x779c3d, x + 0.02, 1.363, z, 0.061, 0.023, 0.042, 6);
      }
    }
    b.ball(0xffcc34, 0.135, 1.45, 1.135, 0.24, 0.155, 0.235);
    b.ball(0xffdf46, 0.135, 1.63, 1.26, 0.162, 0.169, 0.162, 10);
    b.ball(0xff7727, 0.135, 1.606, 1.417, 0.116, 0.043, 0.088);
    for (const s of [-1, 1]) {
      b.ball(ink, 0.135 + s * 0.088, 1.681, 1.388, 0.022, 0.03, 0.021, 6);
      for (const z of [0.48, 1.08, 1.704]) b.box(chrome, s * 0.713, 1.016, z, 0.048, 0.431, 0.049);
      b.box(body, s * 0.72, 0.975, 1.09, 0.125, 0.18, 1.5);
      b.box(timber, s * 0.71, 1.199, 1.09, 0.074, 0.066, 1.452);
    }
    b.box(body, 0, 0.941, 1.815, 1.468, 0.184, 0.128);
    b.box(ivory, 0, 0.877, 1.905, 0.921, 0.046, 0.023);
  } else {
    // Ivory V, centre crest and a pair of tall opening doors in back.
    for (const s of [-1, 1])
      b.grid(4, 1, (u, v) => {
        const ax = u * 0.703;
        b.vertex(
          ivory,
          s * ax,
          0.54 + ax * 0.58 + v * (0.47 - ax * 0.58),
          -1.947 + Math.max(0, ax - 0.48) ** 2 * 1.78,
          1,
        );
      });
    b.ball(chrome, 0, 0.775, -1.962, 0.123, 0.123, 0.02, 10);
    b.ball(teal, 0, 0.775, -1.977, 0.103, 0.103, 0.018, 10);
    for (const s of [-1, 1]) b.ball(ivory, s * 0.031, 0.795, -1.992, 0.033, 0.048, 0.006, 6);
    b.box(teal, 0, 0.719, 1.907, 0.012, 0.531, 0.011);
    b.box(chrome, -0.068, 0.829, 1.919, 0.108, 0.023, 0.019);
  }
  panel(
    b,
    van ? ivory : body,
    [
      [belt - 0.05, 0.773, start, end, 0.23],
      [belt + 0.13, 0.783, start, end, 0.225],
      [roof - 0.08, 0.7, start + 0.163, end - 0.108, 0.178],
      [roof, 0.665, start + 0.188, end - 0.14, 0.177],
    ],
    q,
  );
  panel(
    b,
    ivory,
    [
      [roof - 0.09, 0.751, start + 0.104, end - 0.074, 0.165],
      [roof - 0.04, 0.755, start + 0.098, end - 0.06, 0.172],
      [roof + 0.016, 0.724, start + 0.137, end - 0.11, 0.202],
      [roof + 0.078, 0.618, start + 0.173, end - 0.162, 0.195],
    ],
    q,
  );
  const glazing = (point, bias = 0) => {
    for (const seal of [true, false]) {
      b.grid(q ? 7 : 4, 4, (u, v) => {
        const vv = seal ? v : 0.072 + 0.856 * v;
        const uu = (u - 0.5) * (seal ? 1 : 0.916) * (1 - 0.057 * abs(2 * v - 1) ** 6) + 0.5;
        const col = seal ? dark : [0x26464e, 0x36647a, 0x5698ad, 0x82b6c4, 0xa0d4da][Math.round(4 * v)];
        const [x, y, z] = point(uu, vv, seal ? 0.013 : 0.023);
        b.vertex(
          col,
          x,
          y,
          z,
          0.82 + 0.12 * u,
          !seal && abs(u - 0.18 - v * 0.32 - bias) < 0.083 ? 0.19 : 0,
        );
      });
    }
  };
  const lower = belt + 0.16,
    upper = roof - 0.16;
  for (const s of [-1, 1]) {
    const face = s === -1 ? start : end;
    glazing((u, v, d) => [
      (u - 0.5) * (1.134 - v * 0.114),
      lower + (upper - lower) * v,
      face + s * (d - (s === -1 ? 0.163 : 0.108) * (0.055 + v * 0.93)),
    ]);
    if (van) b.rod(ivory, [0, lower, face + s * 0.037], [0, upper, face - s * 0.093], 0.029);
    const count = van ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const len = (end - start - 0.53) / count;
      glazing(
        (u, v, d) => [
          s * (0.783 - v * 0.08 + d),
          lower + (upper - lower) * v,
          start + 0.278 + (i + u) * len + 0.049 * (1 - u) + v * 0.056 * (i === 0 ? 1 - u : 0),
        ],
        i * 0.12,
      );
      if (van && i > 0)
        for (let k = 0; k < 3; k++) {
          b.rod(
            0xffbd63,
            [s * 0.815, lower, start + 0.338 + i * len + k * 0.027],
            [s * 0.734, upper, start + 0.344 + i * len + k * 0.06],
            0.025,
            4,
          );
        }
    }
    for (const y of [belt - 0.025, 0.409]) b.box(ivory, s * 0.797, y, 0, 0.026, 0.044, 3.187);
    b.box(chrome, s * 0.818, belt - 0.117, start + 0.967, 0.038, 0.055, 0.164);
    b.rod(
      chrome,
      [s * 0.782, belt + 0.109, start + 0.257],
      [s * 0.932, belt + 0.215, start + 0.168],
      0.023,
    );
    b.ball(chrome, s * 0.945, belt + 0.246, start + 0.165, 0.081, 0.121, 0.053);
    b.ball(0x467c8c, s * 0.945, belt + 0.246, start + 0.194, 0.071, 0.11, 0.041);
    b.box(ink, s * 0.789, 0.286, 0, 0.243, 0.081, 1.371);
    b.box(chrome, s * 0.873, 0.327, 0, 0.04, 0.031, 1.414);
    for (const e of [-1, 1]) {
      const z = 1.192 * e;
      b.ball(ink, s * 0.776, 0.344, z, 0.062, 0.36, 0.404);
      b.grid(q ? 18 : 11, 4, (u, v) => {
        const angle = u * PI,
          r = 0.408 + v * 0.124;
        b.vertex(
          van ? ivory : body,
          s * (0.869 + sin(v * PI) * 0.043),
          0.304 + r * sin(angle),
          z + r * cos(angle),
          0.63 + 0.29 * sin(angle) + 0.135 * v,
        );
      });
      b.grid(13, 1, (u, v) =>
        b.vertex(
          body,
          s * (0.77 + 0.111 * v),
          0.304 + 0.532 * sin(u * PI),
          z + 0.532 * cos(u * PI),
          0.69 + 0.34 * sin(u * PI),
        ),
      );
    }
    b.ball(chrome, s * 0.539, 0.663, front - 0.022, 0.152, 0.151, 0.078, 10);
    b.ball(0xfff5cc, s * 0.539, 0.664, front - 0.083, 0.126, 0.123, 0.04, 10);
    b.ball(0xffae2a, s * 0.628, 0.879, front + 0.018, 0.063, 0.045, 0.04);
    b.ball(chrome, s * 0.615, 0.643, 1.895, 0.093, 0.173, 0.062);
    b.ball(brakeLamp, s * 0.615, 0.643, 1.94, 0.075, 0.152, 0.057);
    b.ball(0xffb534, s * 0.615, 0.705, 1.991, 0.053, 0.038, 0.019);
    b.box(chrome, 0, 0.378, s * 1.974, 1.692, 0.137, 0.163);
    b.box(ink, 0, 0.41, s * 2.065, 0.441, 0.112, 0.028);
    for (let i = -2; i <= 2; i++) b.box(ivory, i * 0.063, 0.408, s * 2.084, 0.034, 0.054, 0.009);
  }
  if (van) {
    for (const z of [-0.89, 0.788]) {
      for (const s of [-1, 1]) b.box(chrome, s * 0.534, roof + 0.1, z, 0.061, 0.179, 0.076);
      b.box(timber, 0, roof + 0.172, z, 1.3, 0.065, 0.109);
    }
    // A longboard, canvas bedroll and slender rear ladder.
    b.ball(0x128787, 0.259, roof + 0.232, -0.075, 0.317, 0.062, 1.486, 14);
    b.ball(0xffc64a, 0.259, roof + 0.242, -0.075, 0.292, 0.061, 1.394, 14);
    b.box(ivory, 0.259, roof + 0.302, -0.075, 0.05, 0.014, 2.526);
    b.rod(0xc66732, [-0.276, roof + 0.346, -1.011], [-0.276, roof + 0.346, 1.026], 0.158, 10);
    for (const z of [-0.84, 0.84]) {
      b.rod(timber, [-0.276, roof + 0.345, z - 0.022], [-0.276, roof + 0.345, z + 0.022], 0.169, 10);
      b.box(timber, 0.263, roof + 0.314, z, 0.572, 0.018, 0.038);
    }
    for (const x of [0.284, 0.534]) b.rod(chrome, [x, 0.42, 2.012], [x, 1.958, 1.878], 0.024);
    for (let i = 0; i < 7; i++)
      b.box(chrome, 0.408, 0.57 + i * 0.2, 2.005 - 0.018 * i, 0.291, 0.027, 0.039);
    if (q) for (let i = 0; i < 6; i++) b.box(teal, -0.319, 0.65 + i * 0.036, 1.915, 0.311, 0.014, 0.031);
  }
}

export function coachwork(root, chassis, wheels, skin, quality, hero, material) {
  const b = new BayBatch(),
    style = skin >> 3,
    color = enamel[skin % 8];
  if (style === 0) {
    shell(b, quality, hero);
    trim(b, quality, hero);
    luggage(b, quality);
  } else traveller(b, quality, style === 1);
  const cabin = b.build('Body and trim'),
    wheel = tyre(quality);
  const repaint = (tint) => {
    cabin.recolor(body, tint);
    wheel.recolor(body, tint);
  };
  repaint(color);
  cabin.mesh.scale.set(1.261, 1.21, 1.124);
  if (material) cabin.mesh.material = wheel.mesh.material = material;
  chassis.add(cabin.mesh);
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const tire = new T.Group();
      tire.position.set(side * (style ? 0.954 : 0.865), 0.429, 1.192 * end * 1.124);
      const rim = wheel.mesh.clone();
      rim.rotation.y = (side * PI) / 2;
      rim.scale.set(1.298, 1.298, 1.263);
      tire.add(rim);
      root.add(tire);
      wheels.push({ tire, front: end < 0 });
    }
  let braking;
  const lights = (on) => {
    if (braking === on) return;
    braking = on;
    cabin.recolor(brakeLamp, on ? 0xff3924 : 0xb1170d);
  };
  lights.repaint = repaint;
  return lights;
}
