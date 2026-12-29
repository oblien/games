import * as T from 'three';
import { islandShadows } from './sun-shade.js';
import { terrainIndices } from './terrain-detail.js';
import { Batch, blend, tint, trackProp } from './mesh.js';
import {
  terrain,
  path,
  road,
  random,
  trees,
  smooth,
  landmarks,
  shards,
  beacons,
  bridges,
  deck,
  river,
  base,
  clamp,
} from './island.js';
import { wildlife } from './wildlife.js';
import { lighting } from './light.js';
import { atmosphere } from './atmosphere.js';
import { createTrails } from './trails.js';

const { cos, sin, abs, hypot } = Math,
  tau = Math.PI * 2;
const bark = 0x6e3f36,
  wood = 0xb46238,
  oak = 0xda9350,
  cream = 0xffefbf,
  ink = 0x273342,
  orange = 0xe95527,
  teal = 0x1e7376;
function group(scene, x, y, z) {
  const obj = new T.Group();
  scene.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
function landColor(x, z, h) {
  const fertility =
    0.45 +
    0.21 * cos(x * 0.34 + z * 0.31) +
    0.17 * sin(z * 0.56 - x * 0.16) +
    0.16 * sin(x * 1.1 + z * 0.56);
  const pasture = blend(0x43a763, 0xc0e363, fertility);
  const sand = blend(0xf7cb84, 0xffe2a2, fertility);
  const coast = blend(sand, pasture, smooth(0.36, 0.79, h));
  return blend(0xeeb370, coast, smooth(0.83, 1.52, road(x, z) + 0.13 * sin(z * 2.15 + x * 0.73)));
}
function landscape(scene, paint, rng) {
  const tiles = [];
  const levels = [1, 2, 4].map((step) => new T.BufferAttribute(terrainIndices(step), 1));
  // Screen out whole terrain tiles behind the camera, including on mobile.
  for (let u = -55; u <= 55; u += 22)
    for (let v = -55; v <= 55; v += 22) {
      const geo = new T.PlaneGeometry(22, 22, 48, 48);
      geo.rotateX(-Math.PI / 2);
      geo.translate(u, 0, v);
      const vertices = geo.getAttribute('position'),
        colors = [];
      for (let i = 0; i < vertices.count; i++) {
        const x = vertices.getX(i),
          z = vertices.getZ(i),
          h = hypot(x, z) < 65 ? terrain(x, z) : -3.4;
        vertices.setY(i, h);
        colors.push(...landColor(x, z, h));
      }
      geo.setAttribute('ink', new T.Float32BufferAttribute(colors, 3));
      geo.setIndex(levels[0]);
      tiles.push({ x: u, z: v, geo });
      scene.add(new T.Mesh(geo, paint.land));
    }
  const ocean = new T.PlaneGeometry(950, 950);
  ocean.rotateX(-Math.PI / 2);
  scene.add(new T.Mesh(ocean, paint.water));
  const mountains = new Batch();
  for (let i = 0; i < 54; i++) {
    const a = (i / 54) * tau,
      r = 245 + rng() * 56,
      h = 9 + rng() * 29,
      x = cos(a) * r,
      z = sin(a) * r;
    const col = blend(0x428083, 0x5986a9, rng());
    if (z < -183 && Math.abs(x) < 133) continue;
    for (let j = 0; j < 3; j++) {
      const w = (h * 0.59 + 8) * (1 - j * 0.21),
        y = h * (0.55 + rng() * 0.49);
      const cx = x + (rng() - 0.5) * 22,
        cz = z + (rng() - 0.5) * 22;
      for (let k = 0; k < 8; k++) {
        const v = (tau * k) / 8,
          step = tau / 8;
        mountains.tri(
          [cx + w * cos(v), -6, cz + w * sin(v)],
          [cx + w * cos(v + step), -6, cz + w * sin(v + step)],
          [cx - 4, y, cz + 3],
          tint(col, 0.72),
          col,
          blend(col, 0xc2e3ed, 0.32),
        );
      }
    }
  }
  mountains.mount(scene, paint.solid);
  return (cam, low) => {
    const zoom = Math.max(1, 55 / cam.fov);
    // Compare against the closest corner of a tile, not its centre. Sight
    // magnification retains detail while a scope is up.
    for (const { x, z, geo } of tiles) {
      const dx = Math.max(0, Math.abs(cam.position.x - x) - 11);
      const dz = Math.max(0, Math.abs(cam.position.z - z) - 11);
      const d = (dx * dx + dz * dz) / (zoom * zoom);
      const level = d < (low ? 16 : 27) ** 2 ? 0 : d < (low ? 37 : 52) ** 2 ? 1 : 2;
      if (geo.index !== levels[level]) geo.setIndex(levels[level]);
    }
  };
}
function grove(x, y, z, h, kind, rng, objects, leaves, shadow, distant) {
  // Second batch uses the same trunk and crown centres, with fewer
  // facets. A separate seed keeps the source island deterministic.
  const coarse = random(Math.round((x + 180) * 1903 + z * 79));
  const pine = kind === 'pine';
  const b = [x, y - 0.45, z],
    joint = [x + h * 0.045, y + h * 0.45, z];
  objects.pole(b, joint, h * 0.063, h * 0.033, bark, 7);
  distant.pole(b, joint, h * 0.063, h * 0.033, bark, 5);
  shadow(x, z, h * 0.22, h * 0.18, 0.8);
  shadow(x + h * 0.45, z + h * 0.38, h * 0.74, h * 0.25, 0.42);
  if (pine) {
    for (const batch of [objects, distant])
      for (let j = 0; j < 4; j++)
        batch.pole(
          [x, y + h * (0.21 + j * 0.185), z],
          [x, y + h * (0.73 + j * 0.137), z],
          h * (0.34 - j * 0.048),
          0.025,
          tint(0x2a8161, 0.67 + j * 0.145),
          batch === objects ? 9 : 5,
        );
    return;
  }
  const [base, high, low] =
    kind === 'pink'
      ? [0xff96b1, 0xffdeb8, 0xb73869]
      : kind === 'gold'
        ? [0xffb03e, 0xffeb74, 0xc75c29]
        : [0x5cbd4b, 0xd4e84c, 0x14694e];
  for (let k = 0; k < 8; k++) {
    const a = (k * tau) / 7 + x;
    const r = k === 7 ? 0 : h * (0.17 + 0.24 * rng());
    const p = [x + cos(a) * r, y + h * (k === 7 ? 1 : 0.6 + rng() * 0.32), z + r * sin(a)];
    const mid = [x + cos(a) * r * 0.74, y + h * 0.54, z + r * sin(a) * 0.74];
    objects.pole(joint, mid, h * 0.026, h * 0.014, bark, 4);
    objects.pole(mid, p, h * 0.016, 0.02, bark, 4);
    const size = h * (0.218 + rng() * 0.125);
    const c = blend(base, high, k === 7 ? 0.5 : rng() * 0.25);
    objects.clump(...p, size, size * 0.8, size, c, rng, 7);
    if (k % 2 === 0) distant.pole(joint, p, h * 0.03, 0.02, bark, 3);
    distant.clump(...p, size * 1.065, size * 0.825, size * 1.065, c, coarse, 5);
    shadow(p[0] + h * 0.74, p[2] + h * 0.76, size * 1.25, size, 0.43);
    for (let j = 0; j < 175; j++) {
      const v = rng() * 2 - 1,
        t = rng() * tau,
        d = size * (0.87 + 0.28 * rng()),
        ring = d * Math.sqrt(1 - v * v);
      const level = 0.53 + 0.44 * v - 0.18 * cos(t) - 0.15 * sin(t) + rng() * 0.23;
      const color =
        level < 0.68
          ? blend(low, c, clamp(level / 0.68, 0, 1))
          : blend(c, high, clamp((level - 0.68) * 1.6, 0, 1));
      leaves.dot(
        [p[0] + ring * cos(t), p[1] + d * v * 0.81, p[2] + ring * sin(t)],
        color,
        h * (0.013 + rng() * 0.033),
      );
    }
  }
}
function fields(scene, paint, rng) {
  const chunks = [];
  for (let u = -60; u < 60; u += 20)
    for (let v = -60; v < 60; v += 20) {
      const foliage = new Batch(),
        grass = new Batch(),
        stuff = new Batch(),
        distant = new Batch(),
        flowers = new Batch();
      for (const t of trees) {
        if (t.x < u || t.x >= u + 20 || t.z < v || t.z >= v + 20) continue;
        trackProp(
          paint,
          t,
          () => grove(t.x, t.y, t.z, t.h, t.kind, rng, stuff, foliage, paint.shadow, distant),
          stuff,
          foliage,
          distant,
        );
      }
      for (let i = 0; i < 1850; i++) {
        const x = u + 20 * rng(),
          z = v + 20 * rng(),
          y = terrain(x, z);
        if (y < 0.45 || hypot(x, z) > 63 || deck(x, z) > 0) continue;
        if (road(x, z) < 1.17) {
          if (rng() < 0.13) stuff.clump(x, y - 0.01, z, 0.12, 0.034, 0.07, 0xffedb5, rng, 4);
          continue;
        }
        if (i < 38 && hypot(x + 2, z - 16) > 2.6) {
          const r = 0.18 + rng() * 0.51;
          const shrub = i % 4 !== 0;
          stuff.clump(
            x,
            y,
            z,
            r,
            r * (shrub ? 0.94 : 0.64),
            r * 0.84,
            shrub ? blend(0x278c46, 0x93d840, rng()) : blend(0x727d7b, 0xd9c8a9, rng()),
            rng,
            6,
          );
          paint.shadow(x + 0.2, z + 0.19, r * 1.65, r, 0.68);
          if (shrub)
            for (let j = 0; j < 17; j++)
              foliage.dot(
                [x + (rng() - 0.5) * r * 1.5, y + r * 0.67, z + (rng() - 0.5) * r],
                0xa4db51,
                r * 0.23,
              );
        }
        const h = 0.085 + 0.245 * rng();
        const col = blend(0x59ad3d, 0xcbe957, rng());
        const lo = blend(0x2d7649, col, 0.31);
        for (const side of [-1, 1]) {
          const sz = h * (0.55 + rng() * 0.6);
          grass.tri(
            [x - 0.056, y - 0.048, z],
            [x + 0.053, y - 0.048, z + 0.074],
            [x + side * 0.11, y + sz, z + 0.04],
            lo,
            lo,
            col,
          );
        }
        if (rng() < 0.16 + 0.085 * cos(z + x)) {
          const color = rng() < 0.45 ? 0xfffce0 : rng() < 0.45 ? 0xffdb36 : 0xff9d9a;
          const point = [x, y + h + 0.09, z];
          flowers.dot(point, color, 0.076 + rng() * 0.08);
          if (i % 5 === 0) {
            for (let l = 0; l < 5; l++) {
              const a = (tau * l) / 5;
              flowers.dot([x + 0.068 * cos(a), point[1] + 0.027, z + 0.068 * sin(a)], color, 0.105);
            }
            flowers.dot([x, point[1] + 0.065, z], 0xffa722, 0.074);
          }
        }
      }
      const trunks = stuff.colors.length ? stuff.mount(scene, paint.grove) : null;
      const detail = group(scene, 0, 0, 0);
      const blades = grass.colors.length ? grass.mount(detail, paint.grass) : null;
      if (foliage.colors.length) foliage.mount(detail, paint.leaf);
      if (flowers.colors.length) flowers.mount(detail, paint.leaf);
      const crowns = distant.colors.length ? distant.mount(scene, paint.grove) : null;
      chunks.push({ detail, blades, trunks, crowns, x: u + 10, z: v + 10 });
    }
  return chunks;
}
function buildings(scene, paint, rng) {
  const props = new Batch(),
    lights = new Batch();
  let wheel;
  for (const [x, z, r, name] of landmarks) {
    const y = terrain(x, z);
    paint.shadow(x, z, r * 1.5, r * 1.5, 0.9);
    paint.shadow(x + 3, z + 2.7, r * 2.6, r * 1.2, 0.72);
    if (name === 'Windmill' || name === 'Lighthouse') {
      const tall = name === 'Lighthouse',
        h = tall ? 13 : 8.5;
      const width = (t) => r * (1.12 - 0.43 * t);
      for (let j = 0; j < 5; j++) {
        const t = j / 5,
          level = y + h * t,
          w = width(t);
        props.pole(
          [x, level, z],
          [x, y + (h * (j + 1)) / 5, z],
          w,
          width((j + 1) / 5),
          tall && j % 2 ? orange : cream,
          16,
        );
        if (j === 0) props.pole([x, y - 1.6, z], [x, y + 0.75, z], r + 0.58, r + 0.29, 0x847675, 14);
        if (j % 2)
          for (let k = 0; k < 6; k++) {
            const a = (k * tau) / 6;
            props.box(x + w * sin(a), level + 0.65, z + w * cos(a), 0.48, 0.89, 0.24, teal, a);
          }
      }
      for (let j = 0; j < 8; j++) {
        const a = (tau * (j + 0.5)) / 8;
        props.pole(
          [x + (r + 0.26) * sin(a), y + 0.46, z + (r + 0.26) * cos(a)],
          [x + 1.82 * sin(a), y + h * 0.93, z + 1.82 * cos(a)],
          0.116,
          0.061,
          tall ? 0xffedc4 : wood,
          6,
        );
      }
      for (const lift of [0.48, h - 0.66]) {
        const w = width(lift / h);
        props.pole([x, y + lift, z], [x, y + lift + 0.18, z], w + 0.13, w + 0.11, tall ? cream : bark, 16);
      }
      props.box(x, y + 0.97, z + r + 0.21, 1.22, 2.4, 0.29, wood);
      props.box(x, y + 2.255, z + r + 0.24, 1.49, 0.182, 0.44, bark);
      for (const side of [-1, 1]) {
        props.box(x + side * 0.653, y + 1, z + r + 0.265, 0.128, 2.43, 0.235, bark);
        props.box(x + side * 1.132, y + 1.94, z + r + 0.12, 0.26, 0.54, 0.31, ink);
        lights.box(x + side * 1.132, y + 1.94, z + r + 0.16, 0.32, 0.356, 0.352, 0xffd77b);
      }
      props.box(x + 0.36, y + 1, z + r + 0.4, 0.135, 0.18, 0.13, 0xffbe42);
      props.pole([x, y + h - 0.27, z], [x, y + h + 0.11, z], r * 0.95, r * 0.92, bark, 16);
      if (tall) {
        lights.pole([x, y + h, z], [x, y + h + 1.9, z], 1.2, 1.2, 0xffed9b, 16);
        // A brass gallery, cast iron struts and a striped lantern room.
        for (const [dy, w, c] of [
          [-0.39, 2.38, ink],
          [-0.21, 2.54, teal],
          [0.06, 2.44, oak],
          [1.82, 1.47, ink],
          [1.94, 1.58, oak],
        ]) {
          props.pole([x, y + h + dy - 0.12, z], [x, y + h + dy, z], w, w, c, 18);
        }
        for (let j = 0; j < 20; j++) {
          const a = (j * tau) / 20;
          const rail = (angle, rise) => [x + 2.3 * sin(angle), y + h + rise, z + 2.3 * cos(angle)];
          props.pole(rail(a, 0.04), rail(a, 0.85), 0.044, 0.052, ink, 5);
          props.pole(rail(a, 0.84), rail(a + tau / 20, 0.84), 0.058, 0.056, ink, 5);
        }
        for (let i = 0; i < 8; i++)
          props.box(
            x + 1.18 * sin((i * tau) / 8),
            y + h + 0.99,
            z + 1.18 * cos((i * tau) / 8),
            0.12,
            2,
            0.12,
            ink,
          );
      }
      props.pole([x, y + h + (tall ? 1.9 : 0), z], [x, y + h + 4, z], r, 0.19, tall ? teal : 0xeb4724, 14);
      props.box(x, y + h + 4, z, 0.11, 2, 0.11, wood);
      props.box(x + 0.77, y + h + 4.66, z, 1.49, 0.72, 0.08, orange);
      if (!tall) {
        wheel = group(scene, x, y + 7.86, z + 2.65);
        const rotor = new Batch();
        rotor.pole([0, 0, -1.3], [0, 0, 0.4], 0.48, 0.45, wood, 12);
        rotor.pole([0, 0, 0.4], [0, 0, 0.55], 0.26, 0.14, 0xffc549, 12);
        for (let k = 0; k < 4; k++) {
          const a = (tau * k) / 4;
          const at = (d, b = 0, t = 0) => [d * cos(a) - b * sin(a), d * sin(a) + b * cos(a), t];
          rotor.pole(at(0), at(6.5), 0.115, 0.07, bark);
          rotor.quad(at(1.7, -0.02), at(6.4, -0.02), at(6.18, 1.25), at(1.8, 0.74), cream);
          rotor.quad(
            at(5.34, -0.03, 0.024),
            at(6.4, -0.03, 0.024),
            at(6.18, 1.25, 0.024),
            at(5.16, 1.16, 0.024),
            orange,
          );
          for (let j = 2; j <= 6; j++)
            rotor.pole(at(j, 0, 0.045), at(j, 0.59 + 0.105 * j, 0.045), 0.039, 0.029, wood, 4);
        }
        rotor.mount(wheel, paint.solid);
      }
    } else {
      props.box(x, y + 0.63, z, 5.1, 4.35, 4.6, 0xffdea3);
      props.box(x, y + 1.22, z + 2.38, 1.26, 2.46, 0.22, teal);
      props.box(x + 0.41, y + 1.13, z + 2.53, 0.145, 0.145, 0.1, 0xffbe43);
      for (const side of [-1, 1]) {
        props.box(x + side * 1.64, y + 1.64, z + 2.36, 1.18, 1.24, 0.23, wood);
        lights.box(x + side * 1.64, y + 1.64, z + 2.5, 0.94, 0.97, 0.08, 0xffdb74);
        // Window boxes, shutters and a timber frame around the gable.
        props.box(x + side * 1.64, y + 0.99, z + 2.55, 1.43, 0.174, 0.47, oak);
        props.box(x + side * 1.64, y + 0.83, z + 2.59, 1.13, 0.32, 0.28, bark);
        for (let j = -2; j <= 2; j++) {
          const xx = x + side * 1.64 + j * 0.208;
          props.box(xx, y + 1.081, z + 2.67, 0.205, 0.157, 0.18, j % 2 ? 0x56b833 : 0x619935);
          lights.box(
            xx,
            y + 1.218 - 0.041 * (j % 2),
            z + 2.69,
            0.105,
            0.117,
            0.11,
            j % 2 ? 0xff8084 : cream,
          );
        }
        props.box(x, y + 2.68, z + side * 2.334, 5.21, 0.17, 0.13, bark);
        props.box(x, y + 3.89, z + side * 2.33, 0.183, 2.34, 0.14, bark);
        for (const k of [-1, 1]) {
          props.box(x + side * 2.56, y + 1.674, z + k * 1.16, 0.183, 1.44, 1.27, bark);
          lights.box(x + side * 2.681, y + 1.674, z + k * 1.16, 0.084, 1.163, 1.04, 0xffce79);
          props.box(x + side * 2.74, y + 1.67, z + k * 1.16, 0.08, 0.105, 1.08, wood);
          props.box(x + side * 2.74, y + 1.67, z + k * 1.16, 0.08, 1.17, 0.094, wood);
          props.pole(
            [x + side * 2.81, y + 2.57, z + k * 2.81],
            [x, y + 5.23, z + k * 2.81],
            0.124,
            0.124,
            bark,
          );
        }
        props.box(x + side * 1.64, y + 1.64, z + 2.57, 0.087, 1, 0.08, wood);
        props.box(x + side * 1.64, y + 1.64, z + 2.57, 1, 0.082, 0.08, wood);
        props.tri(
          [x - 2.55, y + 2.76, z + side * 2.3],
          [x + 2.55, y + 2.76, z + side * 2.3],
          [x, y + 5.08, z + side * 2.3],
          cream,
        );
        const color = x < 0 ? 0xe9512d : 0x35878a;
        for (let j = 0; j < 10; j++) {
          const px = side * j * 0.32,
            yy = 5.1 - j * 0.276;
          const tone = tint(color, 1 - rng() * 0.09);
          props.box(x + px, y + yy, z, 0.46, 0.32, 5.85, tone);
          for (let k = 0; k < 8; k++) {
            const dz = (k - 3.5) * 0.695 + (j % 2) * 0.11;
            props.box(
              x + px + 0.08 * side,
              y + yy + 0.152,
              z + dz,
              0.349,
              0.064,
              0.677,
              tint(tone, 0.89 + 0.19 * abs(sin(k * 25.4 + j))),
            );
          }
        }
        props.box(x + side * 2.5, y + 1.15, z + 2.35, 0.17, 3.54, 0.22, bark);
      }
      props.box(x + 1.53, y + 4.61, z - 0.7, 0.68, 2, 0.87, bark);
      props.box(x + 1.53, y + 5.57, z - 0.7, 0.84, 0.21, 1, wood);
    }
  }
  for (const z of bridges) {
    const mid = river(z);
    for (let j = -16; j <= 16; j++) {
      const x = mid + j * 0.505,
        y = deck(x, z);
      props.box(x, y - 0.13, z, 0.492, 0.28, 3.72, tint(oak, 1 - rng() * 0.18));
      for (const k of [-1, 1]) {
        if (z === 29 && abs(x + 2) < 3.54) continue;
        const edge = z + k * 1.85;
        if (j % 4 === 0) props.box(x, (y - 0.76) * 0.5, edge, 0.24, y + 2.86, 0.24, bark);
        props.box(x, y + 0.88, edge, 0.54, 0.15, 0.22, wood);
        if (j % 4 === 0) {
          props.box(x, y + 1.035, edge, 0.319, 0.156, 0.327, oak);
          props.box(x, y + 0.69, edge, 0.26, 0.142, 0.25, ink);
          if (j % 12 === 0) {
            props.box(x, y + 1.182, edge, 0.22, 0.21, 0.23, ink);
            lights.box(x, y + 1.355, edge, 0.281, 0.284, 0.278, 0xffdc83);
            props.box(x, y + 1.552, edge, 0.38, 0.123, 0.36, teal);
          }
        }
      }
    }
    paint.shadow(mid + 1, z + 1, 9, 2.4, 0.75, 0);
  }
  for (let i = 0; i < 26; i++) {
    const x = -12.3 + i * 0.93,
      z = -3.6 + sin(i * 0.28) * 0.52;
    if (abs(x - path(z)) < 2.8 || terrain(x, z) < 0.85) continue;
    const h = terrain(x, z);
    props.box(x, h + 0.5, z, 0.185, 1.34, 0.21, wood);
    for (const a of [0.43, 0.86]) props.box(x, h + a, z, 1.01, 0.126, 0.137, oak);
  }
  const architecture = props.mount(scene, paint.solid);
  lights.mount(scene, paint.lantern);
  return { rotor: wheel, architecture };
}

export function createScene() {
  const scene = new T.Scene(),
    paint = lighting(),
    rng = random(732);
  const sky = new T.Mesh(new T.SphereGeometry(325, 20, 16), paint.sky);
  sky.renderOrder = 8;
  scene.add(sky);
  const surfaceDetail = landscape(scene, paint, rng);
  const chunks = fields(scene, paint, rng);
  const { rotor, architecture } = buildings(scene, paint, rng);
  const shadows = islandShadows(
    chunks.map((c) => c.trunks),
    architecture,
    paint.uniforms,
  );
  const weather = atmosphere(scene, paint);
  // Shared terrain stays in place. Exploration-only objects are hidden
  // together while the combat layer uses the same scene and depth buffer.
  const village = new T.Group();
  scene.add(village);
  const trails = createTrails(village);
  const crystals = shards.map(([x, z]) => {
    const gem = new Batch();
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6;
      const point = (t) => [0.232 * cos(t), 0.037, 0.232 * sin(t)];
      gem.tri(point(a), point(a + tau / 6), [0, 0.422, 0], i % 2 ? 0xffef82 : 0xfffae7);
      gem.tri(point(a), point(a + tau / 6), [0, -0.335, 0], i % 2 ? 0xff9f14 : 0xffcd48);
    }
    const obj = gem.mount(village, paint.flat);
    obj.position.set(x, terrain(x, z) + 0.94, z);
    paint.shadow(x, z, 0.51, 0.28, 0.6);
    return obj;
  });
  const shrines = beacons.map(([x, z]) => {
    const y = terrain(x, z),
      g = new Batch();
    for (let i = 0; i < 4; i++)
      g.pole(
        [x, y + i * 0.25 - 0.18, z],
        [x, y + i * 0.25 + 0.25, z],
        0.97 - i * 0.12,
        0.97 - i * 0.12,
        i % 2 ? 0x728785 : 0xafb9a2,
        8,
      );
    g.pole([x, y + 0.86, z], [x, y + 1.5, z], 0.34, 0.32, 0xdd9142, 8);
    g.box(x, y + 1.78, z, 0.83, 0.66, 0.83, teal);
    g.pole([x, y + 2.08, z], [x, y + 2.8, z], 0.93, 0.11, teal, 4);
    g.mount(scene, paint.solid);
    paint.shadow(x + 1, z + 0.85, 2.1, 1, 0.71);
    const a = new Batch();
    a.box(x, y + 1.78, z, 0.86, 0.61, 0.86, 0xfffc8e);
    for (let i = 0; i < 6; i++)
      a.pole([x, y + 2.7 + 0.61 * i, z], [x, y + 3.1 + 0.61 * i, z], 0.08, 0.04, 0xffed56);
    return a.mount(scene, paint.flat);
  });
  const dust = new Batch();
  for (let i = 0; i < 480; i++)
    dust.dot(
      [(rng() - 0.5) * 68, rng() * 8, (rng() - 0.5) * 66],
      rng() < 0.66 ? 0xfff4b1 : 0xff93ad,
      0.028 + 0.053 * rng(),
    );
  const sparks = dust.mount(scene, paint.leaf);
  let built, lastBuild;
  function rebuild(data) {
    crystals.forEach((g, i) => (g.visible = !data.picked.includes(i)));
    shrines.forEach((s, i) => (s.visible = data.lights.includes(i)));
    paint.uniforms.lightAll.value = data.lights.length === 3 ? 1 : 0;
    const signature = JSON.stringify(data.blocks);
    if (signature === lastBuild) return;
    lastBuild = signature;
    if (built) {
      scene.remove(built);
      built.geometry.dispose();
    }
    const items = new Batch();
    for (const [x, z, height, style] of data.blocks) {
      const y = base(x, z) + height;
      if (style === 0) {
        items.box(x, y + 0.47, z, 1, 1, 0.994, 0x964e31);
        for (let j = 0; j < 4; j++)
          items.box(
            x,
            y + 0.54 + j * 0.007,
            z - 0.37 + 0.245 * j,
            0.992,
            0.905,
            0.226,
            j % 2 ? 0xe3aa64 : 0xd08b4c,
          );
      } else if (style === 1) {
        items.box(x, y + 0.38, z, 0.994, 0.96, 0.994, 0x9e684c);
        items.box(x, y + 0.884, z, 1, 0.226, 1, 0x95d64f);
      } else if (style === 2) {
        items.box(x, y + 0.43, z, 0.43, 0.61, 0.43, 0xffdb62);
        for (const d of [0.14, 0.76]) items.box(x, y + d, z, 0.61, 0.115, 0.61, teal);
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            items.box(x + a * 0.211, y + 0.445, z + b * 0.211, 0.045, 0.58, 0.045, wood);
      } else {
        items.box(x, y + 0.38, z, 0.68, 0.78, 0.68, 0xd46639);
        items.box(x, y + 0.73, z, 0.79, 0.19, 0.79, 0xff9b58);
        items.pole([x, y + 0.8, z], [x, y + 1.78, z], 0.072, 0.048, wood);
        for (let j = 0; j < 4; j++)
          items.clump(
            x + 0.33 * cos(j * 2.7),
            y + 1.45 + j * 0.203,
            z + 0.32 * sin(j * 2.7),
            0.58,
            0.53,
            0.52,
            j % 2 ? 0xffb5c3 : 0xfa76a0,
            random(x * z + j + 35),
            6,
          );
      }
    }
    built = data.blocks.length ? items.mount(scene, paint.solid) : null;
  }
  const ghost = new T.Mesh(
    new T.BoxGeometry(1.02, 1.02, 1.02),
    new T.MeshBasicMaterial({ color: 0xbafa82, transparent: true, opacity: 0.43, depthWrite: false }),
  );
  const outline = new T.LineSegments(
    new T.EdgesGeometry(ghost.geometry),
    new T.LineBasicMaterial({ color: 0xffffff }),
  );
  ghost.add(outline);
  ghost.visible = false;
  scene.add(ghost);
  function update(p, t, camera, spot, low = false) {
    paint.uniforms.clearView.value = Math.max(
      0.85,
      Math.min(
        16,
        Math.hypot(camera.position.x - p.x, camera.position.y - p.y - 1.35, camera.position.z - p.z) - 0.74,
      ),
    );
    paint.uniforms.dusk.value = smooth(46, 102, Math.hypot(p.x, p.z)) * 0.95;
    if (village.visible) trails.update(p, t);
    surfaceDetail(camera, low);
    shadows(built);
    sky.position.copy(camera.position);
    rotor.rotation.z = t * 0.39;
    // Retain every interactive trunk. Reduce only distant shrubs and
    // randomly distributed grass, keeping the nearest meadow full even
    // in the performance setting.
    const zoom = Math.min(2, Math.max(1, 55 / camera.fov));
    for (const c of chunks) {
      const d = hypot(c.x - p.x, c.z - p.z) / zoom;
      c.detail.visible = d < (low ? 33 : 43);
      if (c.trunks) {
        // A short hysteresis avoids toggling the whole patch while
        // walking back and forth along a distance boundary.
        const far = d > (low ? 37 : 58) + (c.trunks.visible ? 1.5 : -1.5);
        c.trunks.visible = !far;
        if (c.crowns) c.crowns.visible = far;
      }
      if (c.blades && c.detail.visible) {
        const density = clamp(1 - (d - (low ? 14 : 23)) / (low ? 19 : 20), 0.12, 1);
        const geo = c.blades.geometry;
        geo.setDrawRange(0, 6 * Math.floor((geo.attributes.position.count * density) / 6));
      }
    }
    paint.uniforms.time.value = t;
    weather(p, t);
    if (village.visible)
      crystals.forEach((obj, i) => {
        const [x, z] = shards[i];
        obj.position.y = Math.max(0, terrain(x, z)) + 0.95 + sin(t * 2.35 + i) * 0.14;
        obj.rotation.y = t * 1.65;
      });
    sparks.position.set(1.5 * sin(t * 0.4), 0.42 * sin(t * 0.71), 1.2 * cos(t * 0.27));
    ghost.visible = !!spot;
    if (spot) {
      const blocked = !!spot.top && !spot.allowed;
      ghost.position.set(spot.x, base(spot.x, spot.z) + spot.height + 0.5 - Number(blocked), spot.z);
      ghost.material.opacity = blocked ? 0.06 : 0.32;
      outline.material.color.setHex(spot.allowed ? 0xfffeae : 0xff8865);
      ghost.material.color.setHex(spot.allowed ? 0xc1ff7f : 0xff4332);
    }
  }
  return { scene, village, paint, update, rebuild, trails, wildlife: wildlife(village, paint) };
}
