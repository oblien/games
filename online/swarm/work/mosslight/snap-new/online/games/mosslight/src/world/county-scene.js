import * as T from 'three';
import { Batch, blend, tint, trackProp } from '../core/mesh.js';
import { terrain, woods, random, floor, clamp } from '../rules/island.js';
import {
  tau,
  lanes,
  route,
  gates,
  jumps,
  arena,
  targets,
  mainland,
  asphalt,
  bridgeHeight,
  animals,
  animalAt,
} from '../rules/county.js';
const { cos, sin, hypot, PI } = Math;
const ivory = 0xfff0cc,
  tar = 0x343448,
  coral = 0xf65032,
  wood = 0xb16443,
  ocean = 0x188c89;

function trees(batch, leaves, paint, tree) {
  const { x, y, z, h } = tree,
    rng = random(tree.seed * 143);
  const a = Math.atan2(x, z);
  const pine = cos(3 * a + 0.6) < -0.18 && rng() < 0.82;
  const colors =
    cos(a * 3 + 1) > 0.38
      ? [0xef87a0, 0xffb3be, 0xfff0ce]
      : cos(4 * a - 3.3) > 0.12
        ? [0xf7982f, 0xe94f25, 0xffc143]
        : [0x73bc4d, 0x409765, 0xadd751];
  const base = colors[Math.floor(rng() * 3)];
  const rad = h * (pine ? 0.195 : 0.29);
  batch.pole([x, y - 0.8, z], [x + 0.09, y + h * 0.68, z], h * 0.039, 0.08, 0x714341, 5);
  paint.shadow(x, z, 1.3, 1, 0.75);
  paint.shadow(x - h * 0.78, z + h * 0.51, h * 1.14, rad, 0.51, -0.59);
  if (pine) {
    for (let i = 0; i < 4; i++)
      batch.pole(
        [x, y + h * (0.2 + i * 0.18), z],
        [x, y + h * (0.7 + i * 0.126), z],
        rad * (1.17 - i * 0.185),
        0.035,
        tint(0x267963, 0.73 + i * 0.118),
        6,
      );
  } else {
    for (let k = 0; k < 4; k++) {
      const angle = k * 2.094 + tree.seed;
      const dx = x + (k < 3 ? cos(angle) * rad * 0.59 : 0),
        dz = z + (k < 3 ? sin(angle) * rad * 0.59 : 0),
        dy = y + h * (k === 3 ? 0.85 : 0.62 + rng() * 0.07);
      const r = rad * (0.74 + rng() * 0.22);
      const col = tint(base, 0.88 + rng() * 0.17);
      batch.clump(dx, dy, dz, r, r * 0.94, r, col, rng, 6);
      if (k < 3) batch.pole([x, y + h * 0.33, z], [dx, dy, dz], h * 0.02, 0.07, 0x79463c, 4);
      for (let j = 0; j < 20; j++) {
        const theta = rng() * tau,
          alt = rng() * 1.8 - 0.9,
          sz = Math.sqrt(1 - alt * alt) * r;
        leaves.dot(
          [dx + sz * cos(theta), dy + alt * r, dz + sz * sin(theta)],
          tint(col, 0.98 + alt * 0.18),
          0.13 + rng() * 0.41,
        );
      }
    }
  }
}

function tiles(scene, paint) {
  const tiles = [];
  for (let ix = -6; ix < 6; ix++)
    for (let iz = -6; iz < 6; iz++) {
      const cx = ix * 34 + 17,
        cz = iz * 34 + 17,
        dist = hypot(cx, cz);
      if (dist > 226 || dist < 41) continue;
      const node = new T.Group();
      scene.add(node);
      const detail = new T.Group();
      node.add(detail);
      const land = new T.PlaneGeometry(34, 34, 24, 24);
      land.rotateX(-PI / 2);
      land.translate(cx, 0, cz);
      const pos = land.getAttribute('position'),
        colors = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          z = pos.getZ(i),
          r = hypot(x, z);
        pos.setY(i, mainland(x, z, r));
        colors.set(lanes(x, z, r), i * 3);
      }
      land.setAttribute('ink', new T.BufferAttribute(colors, 3));
      node.add(new T.Mesh(land, paint.county));
      const objects = new Batch(),
        dots = new Batch(),
        rng = random((ix + 20) * 764 + iz + 2);
      for (const t of woods)
        if (t.x >= cx - 17 && t.x < cx + 17 && t.z >= cz - 17 && t.z < cz + 17)
          trackProp(paint, t, () => trees(objects, dots, paint, t), objects, dots);
      for (let i = 0; i < 362; i++) {
        const x = cx + 34 * rng() - 17,
          z = cz + 34 * rng() - 17,
          r = hypot(x, z);
        if (r < 72 || r > 197 || asphalt(x, z, r)) continue;
        const h = terrain(x, z);
        if (h < 0.85 || hypot(x - arena.x, z - arena.z) < 14) continue;
        const shade = sin(x * 0.6 - z * 0.45) > 0;
        if (i < 11 && Math.min(...lanes(x, z).map(Math.abs)) > 6.9) {
          const size = 0.27 + rng() * 0.7;
          objects.clump(x, h, z, size, size * 0.74, size, shade ? 0x93be3b : 0x679371, rng, 5);
          paint.shadow(x - 0.42, z + 0.28, size * 1.6, size, 0.57, -0.59);
        }
        const color = shade ? (rng() < 0.35 ? 0xfff4da : 0xffc82e) : rng() < 0.4 ? 0xff89a8 : 0xfffae4;
        for (let k = 0; k < 3; k++)
          dots.dot(
            [x + rng() * 0.74, h + 0.18 + rng() * 0.24, z + rng() * 0.74],
            color,
            0.11 + rng() * 0.14,
          );
      }
      const props = objects.colors.length ? objects.mount(node, paint.solid) : null;
      if (dots.colors.length) dots.mount(detail, paint.leaf);
      tiles.push({ node, detail, props, cx, cz });
    }
  return tiles;
}

function overpass(scene, paint) {
  const b = new Batch();
  for (let i = 0; i < 80; i++) {
    const z = 40 + i * 0.5,
      y = bridgeHeight(z),
      end = bridgeHeight(z + 0.5);
    const strip = (x, w, c, h) =>
      b.quad([x - w, y + h, z], [x + w, y + h, z], [x + w, end + h, z + 0.5], [x - w, end + h, z + 0.5], c);
    strip(-2, 4.32, 0x71646b, 0.012);
    if (i % 10 < 6) strip(-2, 0.09, 0xffce68, 0.027);
    for (const s of [-1, 1]) {
      const x = -2 + s * 4.32;
      strip(-2 + s * 3.86, 0.064, ivory, 0.027);
      b.box(x, y - 0.19, z, 0.38, 0.55, 0.57, coral);
      b.box(x, y + 1, z, 0.16, 0.17, 0.55, ivory);
      if (i % 4 === 0) b.box(x, y + 0.35, z, 0.25, 1.39, 0.24, coral);
      if (i % 16 === 8) b.box(x, (y - 2) * 0.5, z, 0.86, y + 2, 1.13, 0x916260);
    }
  }
  for (const s of [-1, 1]) {
    const x = -2 + s * 4.43;
    for (const z of [49, 71]) {
      const y = bridgeHeight(z);
      b.box(x, y + 5.25, z, 0.66, 11, 0.85, coral);
      b.box(x, y + 10.3, z, 0.72, 0.69, 0.97, ivory);
      b.box(x, y + 11, z, 0.34, 0.58, 0.43, 0xffbe40);
      b.box(-2, y + 8.8, z, 9.3, 0.74, 0.72, coral);
    }
    let prev;
    for (let z = 40; z <= 80; z++) {
      const sag = z < 49 ? (49 - z) / 9 : z > 71 ? (z - 71) / 9 : 1 - ((z - 60) / 11) ** 2;
      const q = [x, 13.65 - sag * 6.6, z];
      if (prev) b.pole(prev, q, 0.085, 0.085, tar, 5);
      if (z % 2 === 0) b.pole([x, bridgeHeight(z) + 1, z], q, 0.043, 0.043, ivory, 4);
      prev = q;
    }
  }
  b.mount(scene, paint.solid);
}

// Points measured from a road centre, looking along its tangent.
function relative(p, side, ahead) {
  return [p.x + cos(p.yaw) * side + sin(p.yaw) * ahead, p.z + sin(p.yaw) * side - cos(p.yaw) * ahead];
}

function roadside(scene, paint) {
  const poles = new Batch(),
    arches = [],
    rotors = [];
  for (let i = 0; i < 124; i++) {
    const a = (tau * i) / 124;
    for (const s of [-1, 1]) {
      const { x, z } = route(a, s * 5.87);
      if (Math.min(Math.abs(x + 2), Math.abs(z)) < 6) continue;
      const h = terrain(x, z);
      poles.box(x, h + 0.37, z, 0.17, 1.28, 0.19, ivory);
      poles.box(x, h + 0.76, z, 0.19, 0.23, 0.21, i % 4 ? tar : coral);
      paint.shadow(x - 0.66, z + 0.32, 1.04, 0.16, 0.48, -0.59);
    }
  }
  for (const [i, p] of gates.entries()) {
    const b = new Batch(),
      lit = new Batch(),
      c = [coral, ocean, 0xd95173, 0xffa51b][i % 4];
    const pos = (u, h, v = 0) => {
      const [x, z] = relative(p, u, v);
      return [x, terrain(p.x, p.z) + h, z];
    };
    const bar = (obj, x, y, w, h, d, col, off = 0) => obj.box(...pos(x, y, off), w, h, d, col, -p.yaw);
    for (const k of [-1, 1]) {
      bar(b, k * 5.45, 2, 0.58, 7, 0.6, c);
      for (let j = 0; j < 3; j++) bar(b, k * 5.45, 0.52 + j * 0.83, 0.63, 0.4, 0.65, ivory);
      bar(b, k * 5.45, 5.83, 0.26, 2.4, 0.28, tar);
      bar(b, k * 6.41, 6.51, 1.9, 0.97, 0.16, c);
      bar(b, k * 6.16, 6.51, 0.45, 1, 0.18, ivory);
    }
    bar(b, 0, 5.13, 11.38, 0.94, 0.62, c);
    for (let j = -11; j <= 11; j++)
      for (let k = 0; k < 2; k++)
        if ((j + k) % 2 === 0) bar(b, j * 0.48, 4.89 + k * 0.47, 0.49, 0.468, 0.65, ivory);
    bar(lit, 0, 4.54, 10.43, 0.17, 0.31, 0xb6ff54);
    b.mount(scene, paint.solid);
    arches.push(lit.mount(scene, paint.flat));
    paint.shadow(p.x - 3, p.z + 1.9, 6.4, 0.65, 0.56, p.yaw);
  }
  for (const p of jumps) {
    for (let i = -6; i < 6; i++) {
      const [x, z] = relative(p, 0, i * 0.43),
        y = terrain(x, z);
      poles.box(x, y + 0.077, z, 4.18, 0.19, 0.45, i % 2 ? 0xffb226 : coral, -p.yaw);
      if (i % 4 === 0)
        for (const s of [-1, 1]) {
          const [a, b] = relative(p, s * 1.72, i * 0.43);
          poles.box(a, terrain(a, b) + 0.19, b, 0.53, 0.09, 0.46, ivory, -p.yaw);
        }
    }
  }
  for (let i = 0; i < 7; i++) {
    const { x, z } = route(2.07 + i * 0.146, 23);
    const y = terrain(x, z);
    poles.pole([x, y - 1, z], [x, y + 16, z], 0.81, 0.38, ivory, 8);
    poles.box(x, y + 16, z, 1.54, 1.39, 3.8, ocean);
    const b = new Batch();
    for (let j = 0; j < 3; j++) {
      const at = (d, k) => [
        d * sin((j * tau) / 3) + k * cos((j * tau) / 3),
        d * cos((j * tau) / 3) - k * sin((j * tau) / 3),
        0,
      ];
      b.quad(at(0.5, -0.4), at(9, -0.04), at(9, 0.3), at(1, 0.82), ivory);
      b.quad(at(7.5, -0.17), at(8.35, -0.12), at(8.35, 0.4), at(7.5, 0.44), coral);
    }
    b.box(0, 0, 0, 1.3, 1.3, 1.3, coral);
    const rotor = b.mount(scene, paint.solid);
    rotor.position.set(x, y + 16, z + 2);
    rotors.push(rotor);
  }
  poles.mount(scene, paint.solid);
  return { arches, rotors };
}

// Small silhouettes with articulated legs, tails and independently animated heads.
function critter(scene, paint, id) {
  const { name } = animals[id];
  const root = new T.Group();
  scene.add(root);
  const rabbit = name === 'Rabbit',
    sheep = name === 'Sheep',
    fox = name === 'Fox',
    deer = name === 'Deer';
  const c = deer ? 0xc47742 : sheep ? 0xffefcf : fox ? 0xf56b24 : 0xe9bfa5;
  const hoof = 0x493436,
    face = sheep ? 0x60434b : c,
    rand = random(id + 508);
  const body = new Batch(),
    leg = new Batch(),
    head = new Batch();
  body.clump(0, 0, 0, 0.49, sheep ? 0.59 : 0.49, 0.86, c, rand);
  body.clump(0, 0.01, 0.46, 0.39, 0.45, 0.48, fox ? c : ivory, rand);
  if (sheep)
    for (let k = 0; k < 12; k++)
      body.clump(0.35 * sin(k * 2), 0.34 * cos(k * 2), k * 0.092 - 0.5, 0.33, 0.32, 0.34, ivory, rand, 6);
  body.pole([0, 0.05, 0.6], [0, 0.35, fox ? 1.58 : 0.98], 0.16, fox ? 0.21 : 0.07, c);
  body.clump(0, 0.35, fox ? 1.58 : 0.92, 0.18, 0.19, 0.23, ivory, rand);
  body.pole([0, 0, -0.39], [0, deer ? 0.74 : 0.33, -0.74], 0.36, 0.27, c);
  const height = deer ? 1.08 : 0.77;
  body.mount(root, paint.solid);
  head.clump(0, 0.08, 0, 0.46, 0.4, 0.45, face, rand);
  head.clump(0, -0.066, -0.32, 0.29, 0.221, 0.29, ivory, rand);
  head.box(0, -0.011, -0.57, 0.156, 0.114, 0.11, rabbit ? 0xd37480 : tar);
  for (const s of [-1, 1]) {
    head.box(s * 0.244, 0.14, -0.329, 0.082, 0.14, 0.08, 0x211c35);
    head.pole(
      [s * 0.22, 0.25, 0],
      [s * 0.39, rabbit ? 1.19 : sheep ? 0.28 : 0.69, 0.08],
      0.145,
      sheep ? 0.09 : 0.022,
      face,
      6,
    );
    if (deer) {
      head.pole([s * 0.19, 0.39, 0.03], [s * 0.34, 0.97, 0.09], 0.063, 0.037, wood);
      head.pole([s * 0.26, 0.62, 0.06], [s * 0.54, 0.84, 0.015], 0.054, 0.02, wood);
    }
  }
  const skull = head.mount(root, paint.solid);
  skull.position.set(0, deer ? 0.8 : 0.38, -0.72);
  leg.box(0, -(height - 0.3) * 0.52, 0, 0.194, height - 0.29, 0.191, face);
  leg.box(0, -height + 0.27, 0, 0.211, 0.18, 0.216, hoof);
  const template = leg.mount(root, paint.solid),
    legs = [template];
  for (let k = 1; k < 4; k++) {
    const l = template.clone();
    root.add(l);
    legs.push(l);
  }
  legs.forEach((l, k) => l.position.set(k % 2 ? 0.28 : -0.28, -0.21, k > 1 ? 0.44 : -0.46));
  const scale = rabbit ? 0.67 : fox ? 0.86 : sheep ? 1.04 : 1.26;
  root.scale.setScalar(scale);
  const badge = new Batch();
  badge.box(0, 0, 0, 0.16, 0.41, 0.13, 0x9fff56);
  badge.box(0.12, 0.06, 0, 0.15, 0.38, 0.13, 0x9fff56);
  const icon = badge.mount(scene, paint.flat);
  const patch = new T.Mesh(
    new T.CircleGeometry(1, 12),
    new T.MeshBasicMaterial({ color: 0x172b33, transparent: true, opacity: 0.32, depthWrite: false }),
  );
  patch.rotation.x = -PI / 2;
  patch.scale.set(0.74 * scale, 0.85 * scale, 1);
  scene.add(patch);
  return (p, time, fed) => {
    const q = animalAt(id, time);
    root.visible = patch.visible = hypot(p.x - q.x, p.z - q.z) < 99;
    if (!root.visible) {
      icon.visible = false;
      return;
    }
    const y = floor(q.x, q.z),
      near = hypot(p.x - q.x, p.z - q.z) < 4;
    const beat = sin(time * 6 + id);
    root.position.set(
      q.x,
      y + height * scale + (rabbit ? Math.max(0, beat) * 0.26 : Math.abs(beat) * 0.05),
      q.z,
    );
    root.rotation.y = -q.yaw;
    skull.rotation.x = 0.33 * sin(time * 2.7 + id) + (fed ? 0.24 : -0.11);
    skull.rotation.y = near
      ? clamp(sin(q.yaw - Math.atan2(p.x - q.x, q.z - p.z)), -0.7, 0.7)
      : 0.16 * sin(time);
    legs.forEach((l, k) => (l.rotation.x = (k === 0 || k === 3 ? 1 : -1) * beat * 0.32));
    patch.position.set(q.x, y + 0.105, q.z);
    icon.visible = near && fed;
    icon.position.set(q.x, y + 2.7 * scale + sin(time * 3) * 0.085, q.z);
    icon.rotation.y = time * 2;
  };
}

export function countryScene(scene, paint) {
  const chunks = tiles(scene, paint);
  overpass(scene, paint);
  const { arches, rotors } = roadside(scene, paint);
  const herd = animals.map((_, id) => critter(scene, paint, id));
  const field = new Batch(),
    range = [];
  // A pastel service station with striped canopies and a rooftop tire.
  for (const s of [-1, 1]) {
    const x = 18 * s,
      y = terrain(x, 118);
    field.box(x, y, 118, 12, 6, 6, ivory);
    field.box(x, y + 3.06, 118, 13, 0.83, 7, s === 1 ? coral : ocean);
    for (let i = -1; i <= 1; i++) {
      field.box(x + i * 3.8, y + 1.24, 114.95, 3.4, 2.4, 0.15, tar);
      for (const side of [-1, 1])
        field.box(x + i * 3.8 + side * 1.41, y + 1.21, 114.8, 0.12, 2.4, 0.14, ocean);
    }
    for (let i = 0; i < 13; i++)
      field.box(x + i - 6, y + 2.75, 113.95, 1, 0.28, 2.34, i % 2 ? ivory : coral);
    for (let j = 0; j < 3; j++) {
      const a = x + j * 3.59 - 3.59,
        b = 110,
        h = terrain(a, b);
      field.box(a, h + 0.7, b, 0.74, 1.67, 0.68, coral);
      field.box(a, h + 1.17, b, 0.81, 0.56, 0.77, ivory);
      field.box(a, h + 1.22, b - 0.4, 0.53, 0.27, 0.11, tar);
    }
    paint.shadow(x, 118, 8, 4, 0.78, 0);
  }
  for (let i = 0; i < 5; i++) {
    const [x, z] = targets[i],
      y = terrain(x, z);
    field.pole([x, y - 0.22, z], [x, y + 1.49, z], 0.104, 0.088, wood);
    const disk = new Batch();
    for (let j = 0; j < 4; j++)
      disk.pole(
        [0, 0, 0],
        [0, 0, 0.18 + j * 0.04],
        0.93 - j * 0.22,
        0.93 - j * 0.22,
        j % 2 ? ivory : coral,
        16,
      );
    const target = disk.mount(scene, paint.solid);
    target.position.set(x, y + 1.67, z);
    range.push(target);
  }
  for (let i = 0; i < 2; i++) {
    const z = arena.z - 10 + i * 19;
    for (const s of [-1, 1]) {
      const x = arena.x + 11 * s;
      field.pole([x, 3.4, z], [x, 10.05, z], 0.105, 0.105, ivory);
      field.box(x + 0.83, 9.52, z, 1.7, 0.98, 0.12, i ? ocean : coral);
    }
    for (let k = 0; k < 21; k++) {
      const x = arena.x + k - 10,
        y = 9.6 - sin((PI * (k + 1)) / 22);
      field.tri([x - 0.42, y, z], [x + 0.42, y, z], [x, y - 0.61, z], k % 2 ? ivory : i ? coral : ocean);
      field.box(x, y, z, 1.08, 0.054, 0.06, tar);
    }
  }
  field.mount(scene, paint.solid);
  return (p, t, data, low) => {
    for (const c of chunks) {
      const d = (p.x - c.cx) ** 2 + (p.z - c.cz) ** 2;
      c.node.visible = d < 185 ** 2;
      c.detail.visible = d < (low ? 46 : 68) ** 2;
      if (c.props) c.props.visible = d < (low ? 99 : 132) ** 2;
    }
    herd.forEach((fn, i) => fn(p, t, data.fed?.includes(i)));
    arches.forEach((obj, i) => (obj.visible = !data.stamps?.includes(i)));
    rotors.forEach((obj, i) => (obj.rotation.z = 0.31 * t + i));
    range.forEach(
      (obj, i) => (obj.rotation.x += ((data.targets?.includes(i) ? -1.6 : 0) - obj.rotation.x) * 0.22),
    );
  };
}
