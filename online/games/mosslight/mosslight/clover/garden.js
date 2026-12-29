import { modelRoot } from './parts.js';
import { BayCraft } from './village.js';
import { driveable, height, roadDistance, roads, roadWidth, shore } from './map.js';

const tau = 2 * Math.PI;
const wood = 0x77412e;
const foliage = [
  [0x47692d, 0x7d9d36, 0xb0cc4c],
  [0x235c48, 0x438852, 0x8dbd53],
  [0x3e672c, 0x65943a, 0x89b632],
  [0xa73b25, 0xe66c2d, 0xffb03d],
  [0xb44f67, 0xed8892, 0xffc6ae],
];
const blossoms = [0xffdd52, 0xff7970, 0xffecb2, 0xffc42c, 0xf5aacb, 0x968ff2];
const greens = [0xb3c942, 0x78972e, 0x5d7928, 0x749e38, 0x98b836, 0x548442];
const stones = [0x959085, 0x736f69, 0xb6aea7, 0x948171, 0x7c838c];
function stream(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

export function bayGarden(quality, obstacles) {
  const root = modelRoot('bay-garden');
  const kit = new BayCraft(),
    put = kit.put.bind(kit);
  // Never consume the placement stream for level-of-detail embellishments.
  const layout = stream(9783),
    scatter = stream(576);
  const half = roadWidth * 0.5;
  const houses = obstacles.slice();
  const free = (x, z, r) =>
    obstacles.every((o) => {
      const d = o.r + r;
      return (o.x - x) ** 2 + (o.z - z) ** 2 > d * d;
    });
  const shadow = (x, y, z, r) => {
    const ax = (height(x, z - r) - height(x, z + r)) / (2 * r);
    const az = (height(x + r, z) - height(x - r, z)) / (2 * r);
    put('shade', 0xffffff, x, y + 0.055, z, r, 1, r * 0.88, Math.atan(ax), 0, Math.atan(az));
  };

  function tree(x, z, scale, kind, seed) {
    const y = height(x, z),
      pine = kind === -1,
      snow = y > 7.25;
    if (
      !driveable(x, z) ||
      shore(x, z) < 9 ||
      y < 1.6 ||
      roadDistance(x, z) < 6.36 + scale * 0.65 ||
      !free(x, z, 2.1 * scale)
    )
      return;
    if (houses.some((o) => o.r > 2 && Math.hypot(o.x - x, o.z - z) < o.r + scale * 2.52)) return;
    const random = stream(seed);
    obstacles.push({ x, z, r: (pine ? 0.36 : 0.5) * scale, name: pine ? 'Fir' : 'Orchard' });
    shadow(x, y, z, 2.4 * scale);
    shadow(x, y, z, 0.94 * scale);
    kit.at(x, y, z, random() * tau, scale, () => {
      if (pine) {
        const h = 7.6 + random() * 2;
        kit.span([0, -0.52, 0], [0.15, h * 0.91, 0], 0.46, 0x623725, true);
        const full = quality ? 4 : 3;
        for (let i = 0; i < full; i++) {
          const f = i / full,
            r = (2.05 + random() * 0.32) * (1 - f * 0.67);
          const base = h * (0.12 + 0.67 * f);
          const layer = h * (0.45 - 0.09 * f);
          const tint = [0x224f40, 0x316548, 0x457a54, 0x66956b][i];
          put('cone', tint, 0.1 * f, base + layer * 0.5, 0.1 * f, r, layer, r, 0.04 * i, random(), 0.05);
          if (snow)
            put(
              'cone',
              0xe8f5fb,
              0.1 * f,
              base + layer * 0.6 + 0.22,
              0.1 * f,
              r * 0.9,
              layer * 0.84,
              r * 0.9,
              0.04 * i,
              random(),
              0.05,
            );
          if (quality === 2)
            for (let k = 0; k < 5; k++) {
              const angle = (tau * k) / 5 + i * 1.1;
              put(
                'bud',
                snow ? 0xf9fcff : tint,
                r * 0.66 * Math.cos(angle),
                base + 0.41,
                r * 0.66 * Math.sin(angle),
                r * 0.62,
                0.56,
                r * 0.42,
                0,
                -angle,
                -0.23,
              );
            }
        }
        return;
      }
      const cols = foliage[kind],
        hx = 0.18 + random() * 0.31;
      const trunk = 2.2 + random() * 0.95;
      kit.span([-0.19, -0.45, 0], [hx, trunk, 0.04], 0.56, wood, true);
      kit.span([hx * 0.8, trunk - 0.51, 0.02], [0, trunk + 2.42, 0.19], 0.345, 0x643b29, true);
      for (let i = 0; i < 3; i++) {
        const a = (i * tau) / 3 + random() * 0.73;
        const reach = 1.61 + random() * 0.88;
        const top = trunk + 0.87 + random() * 1.34;
        const c = Math.cos(a),
          s = Math.sin(a);
        const base = [hx * 0.77, trunk - 0.43 + i * 0.2, 0.04];
        const bend = [c * reach * 0.66, top - 0.9, s * reach * 0.6];
        const tip = [c * reach, top, s * reach];
        kit.span(base, bend, 0.28, wood, true);
        kit.span(bend, tip, 0.183, 0x75462f, true);
        const radius = 1.33 + random() * 0.63;
        put(
          'crown',
          cols[i % 2],
          tip[0],
          top + 0.35,
          tip[2],
          radius,
          radius * 0.79,
          radius * 0.97,
          0.2,
          a,
          0.13,
        );
        put(
          'crown',
          cols[1 + (i % 2)],
          tip[0] * 0.85,
          top + radius * 0.67,
          tip[2] * 0.79,
          radius * 0.92,
          radius * 0.65,
          radius * 0.8,
          0.32,
          -a,
          -0.06,
        );
        if (quality) {
          kit.span([0.07, 0.75, 0], [c * 1.3, -0.17, s * 1.3], 0.33, wood, true);
          put(
            'bud',
            cols[2],
            tip[0] * 1.17,
            top + radius * 0.72,
            tip[2] * 1.14,
            0.86,
            0.54,
            0.97,
            0.16,
            a,
            0.23,
          );
          put('bud', cols[0], tip[0] * 1.27, top - 0.16, tip[2] * 1.19, 0.96, 0.78, 1.02, 0, a, 0.4);
        }
        if (quality === 2 || kind === 4)
          for (let k = 0; k < 4; k++) {
            const b = a - 0.87 + 0.55 * k;
            const leafX = tip[0] + radius * Math.cos(b) * 0.97,
              leafZ = tip[2] + radius * Math.sin(b) * 0.97;
            put(
              'bud',
              cols[(k % 2) + 1],
              leafX,
              top + 0.49 + Math.sin(k * 2) * 0.34,
              leafZ,
              0.68,
              0.39,
              0.39,
              -0.27,
              -b,
              0.4,
            );
            if (kind === 4 || kind === 0)
              put('bud', kind === 4 ? 0xffead1 : 0xdd4930, leafX, top + 0.02, leafZ, 0.14, 0.17, 0.14);
          }
      }
      put('crown', cols[1], 0, trunk + 2.89, 0, 2.43, 1.93, 2.11, 0.22, 0.85, 0.08);
      put('crown', cols[2], -0.54, trunk + 3.78, 0.44, 1.72, 1.49, 1.58, 0.22, -0.8, 0.18);
    });
  }

  // A pair of fruit trees at the village entrance frames the first turn.
  const planted = [
    [-7.8, 53, 0.9, 4],
    [8.65, 50, 0.92, 0],
    [-8.7, 34, 0.76, 1],
    [9.1, 29, 1, 4],
    [-12.4, 11, 0.9, 3],
    [16.4, 6, 0.86, 0],
    [-17, 40, 0.93, 2],
    [19, 31, 1.1, 1],
    [-19, 65, 1.17, 2],
    [11, 68, 0.93, 0],
    [27, 43, 1.12, 2],
    [-38, 42, 1.25, 4],
    [-50, 30, 1.4, 0],
    [55, 17, 1.17, 2],
    [-72, -6, 1.31, 1],
    [20, -47, 1.32, -1],
  ];
  planted.forEach(([x, z, r, k], i) => tree(x, z, r, k, 7400 + i));
  for (let i = 0; i < 680; i++) {
    const x = (layout() - 0.5) * 208,
      z = (layout() - 0.5) * 209;
    const s = 0.68 + layout() * 0.81;
    const woods = Math.sin(0.14 * x + 0.072 * z) + Math.cos(0.11 * z - 0.07 * x);
    if (Math.abs(x) < 20 && z > 12 && z < 66) continue;
    if ((x + 44) ** 2 + (z - 29) ** 2 < 100 || (woods < 0.23 && i > 142)) continue;
    if (shore(x, z) < 13 && i > 60) continue;
    const f = layout();
    const k =
      height(x, z) > 6.75 || (z < -26 && f < 0.53)
        ? -1
        : f > 0.895
          ? x < 0
            ? 4
            : 3
          : f > 0.75 && z < 0
            ? 3
            : i % 3;
    tree(x, z, s, k, 7761 + i * 1549);
  }
  // Granite outcrops and low shingle on the waterline. Keep a wide flat
  // shoulder between the trees and road so drifting off the lane is safe.
  for (let i = 0; i < 250; i++) {
    const a = layout() * tau;
    const x = i < 115 ? Math.cos(a) * (103 + layout() * 11) : (layout() - 0.5) * 202;
    const z = i < 115 ? Math.sin(a) * (103 + layout() * 11) : (layout() - 0.5) * 202;
    const y = height(x, z);
    if (y < -0.82 || roadDistance(x, z) < 7.8 || !free(x, z, 2.05) || (x > 96 && Math.abs(z - 7) < 9))
      continue;
    const cliff = shore(x, z) < 9 || y > 6.8;
    if (!cliff && i % 4) continue;
    const r = cliff ? 0.73 + layout() * 1.56 : 0.68 + layout() * 0.62;
    if (driveable(x, z)) obstacles.push({ x, z, r: r * 0.9, name: 'Granite' });
    const rnd = stream(i + 994);
    put('crown', stones[i % 5], x, y + 0.03, z, r, r * (0.66 + rnd() * 0.77), r * 0.87, 0.18, a, 0.16);
    if (y > 7.2) put('crown', 0xe4f6fb, x, y + r * 0.72, z, r * 0.84, r * 0.41, r * 0.85, 0.08, a, 0.05);
    if (quality)
      for (let k = 0; k < 3; k++) {
        const b = a + k * 2.19,
          xx = x + Math.sin(b) * r,
          zz = z + Math.cos(b) * r;
        put(
          'bud',
          stones[(i + k) % 5],
          xx,
          height(xx, zz) + 0.08,
          zz,
          r * 0.49,
          r * 0.44,
          r * 0.6,
          0.11,
          b,
          0.25,
        );
      }
  }

  function flower(x, z, s, c, full) {
    const y = height(x, z);
    const head = y + s * 0.85;
    put('blade', 0x698531, x, y - 0.03, z, s * 0.18, s * 0.95, s * 0.1, 0.08, 0, 0.03);
    if (full) {
      put('blade', 0x779636, x, y, z, s * 0.31, s * 0.76, s * 0.28, -0.45, 0.65, 0.59);
      put('blade', 0x719340, x, y, z, s * 0.27, s * 0.68, s * 0.26, 0.08, -0.32, -0.66);
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5,
          x1 = Math.cos(a),
          z1 = Math.sin(a);
        put(
          'bud',
          c,
          x + x1 * s * 0.153,
          head + s * 0.025 + z1 * s * 0.035,
          z + z1 * s * 0.153,
          s * 0.173,
          s * 0.077,
          s * 0.132,
          0.05,
          -a,
          0.16,
        );
      }
      put('bud', 0xe59a25, x, head + s * 0.083, z, s * 0.131, s * 0.094, s * 0.121);
    } else {
      put('bud', c, x, head, z, s * 0.245, s * 0.199, s * 0.231, 0.28, 0, 0.63);
    }
  }

  // Roadside clover patches follow the actual lane normals, including the
  // hairpins. Stagger spacing, height and colour independently for each tuft.
  function patch(x, z, large) {
    const y = height(x, z);
    if (y < 1.28 || roadDistance(x, z) < half - 0.21) return;
    const frozen = y > 7.34;
    const n = large ? 6 + quality * 3 : 3 + quality * 2;
    const s = (0.42 + scatter() * 0.43) * (large ? 1.33 : 1);
    const tone = blossoms[Math.floor(scatter() * blossoms.length)];
    if (scatter() < 0.51 && roadDistance(x, z) > half + 0.7) {
      const size = large ? 0.64 + scatter() * 0.81 : 0.37 + scatter() * 0.57;
      put(
        'crown',
        frozen ? 0x688577 : greens[Math.floor(scatter() * 6)],
        x,
        y + 0.02,
        z,
        size,
        0.6 * size,
        0.77 * size,
        0.14,
        scatter() * tau,
        0.08,
      );
      if (frozen)
        put(
          'bud',
          0xe6f3ff,
          x,
          y + size * 0.46,
          z,
          size * 0.88,
          0.29 * size,
          0.69 * size,
          0.09,
          scatter() * tau,
          0.03,
        );
    }
    for (let i = 0; i < n; i++) {
      const xx = x + (scatter() - 0.5) * 2.65,
        zz = z + (scatter() - 0.5) * 2.65;
      const d = roadDistance(xx, zz);
      if (d < half - 0.17) continue;
      const angle = scatter() * tau,
        h = s * (0.6 + scatter() * 0.63);
      if (frozen || scatter() < 0.13) {
        const r = 0.055 + scatter() * 0.2;
        put(
          'bud',
          frozen ? 0xadc2c8 : stones[i % 5],
          xx,
          height(xx, zz),
          zz,
          r,
          r * 0.75,
          r * 0.8,
          0.28,
          angle,
          0.17,
        );
      } else if (i % 3 === 0) {
        flower(
          xx,
          zz,
          h,
          i < 4 ? tone : blossoms[(i + 1) % 6],
          (large && i === 0) || (quality === 2 && i === 3),
        );
      } else {
        const y0 = height(xx, zz) - 0.055;
        const tint = greens[Math.floor(scatter() * 6)];
        for (let j = 0; j < 2 + quality; j++) {
          put(
            'blade',
            tint,
            xx,
            y0,
            zz,
            h * 0.26,
            h * (0.42 + 0.37 * scatter()),
            h * 0.46,
            0.19,
            angle + 2.19 * j,
            0.23,
          );
        }
      }
    }
  }
  for (const [index, line] of roads.entries()) {
    for (let i = 0; i < line.length - 1; i += quality ? 3 : 5) {
      const a = line[i],
        b = line[i + 1];
      if (index === 1 && Math.abs(a.x) < 2 && a.z > 7) continue;
      const angle = Math.atan2(b.z - a.z, b.x - a.x);
      for (const sign of [-1, 1]) {
        const d = sign * (half + 0.52 + scatter() * 1.82);
        patch(a.x - d * Math.sin(angle), a.z + d * Math.cos(angle), false);
      }
    }
  }
  for (let i = 0; i < 70 + quality * 46; i++)
    patch((scatter() - 0.5) * 196, (scatter() - 0.5) * 191, false);
  for (const s of [-1, 1])
    for (let i = 0; i < 25; i++) {
      const x = s * (5.68 + scatter() * 0.84),
        z = 18 + i * 1.98;
      patch(x, z, true);
    }
  const mill = houses.find((h) => h.name === 'Clover Mill');
  if (mill)
    for (let i = 0; i < 36; i++) {
      const r = 4 + scatter() * 6,
        a = tau * scatter();
      patch(mill.x + Math.cos(a) * r, mill.z + Math.sin(a) * r, i % 4 === 0);
    }

  // Fly agarics under the hedgerow. Caps sit on a flared ivory stalk.
  for (const [x, z] of [
    [-6.1, 54],
    [6.4, 46],
    [-6.3, 25],
    [8.3, 54],
    [-8.4, 32],
    [-42, 33],
    [46, 12],
    [11, -8],
  ]) {
    if (roadDistance(x, z) < 5.67) continue;
    for (let k = 0; k < 3; k++) {
      const X = x + 0.33 * k,
        Z = z - 0.6 * k,
        s = 1.13 - 0.27 * k,
        y = height(X, Z);
      put('bough', 0xffe6af, X, y + 0.31 * s, Z, s * 0.19, s * 0.78, s * 0.19);
      put('orb', 0xffe3ad, X, y + 0.61 * s, Z, s * 0.48, s * 0.14, s * 0.48);
      put('orb', k === 1 ? 0xff9938 : 0xdf4330, X, y + 0.79 * s, Z, s * 0.51, s * 0.34, s * 0.51);
      for (let j = 0; j < 5; j++) {
        const a = (j * tau) / 5;
        put(
          'bud',
          0xfff0cf,
          X + s * 0.32 * Math.cos(a),
          y + 1.05 * s,
          Z + s * 0.32 * Math.sin(a),
          s * 0.1,
          0.05,
          s * 0.1,
        );
      }
    }
  }
  kit.finish(root, quality);
  return root;
}
