import * as T from 'three';
import { Batch, blend, tint } from '../core/mesh.js';
import { random, terrain } from '../rules/island.js';
import { isles, gateAt, boxAt, rings, balloons, notes, colors, nextPad, flowers } from '../rules/sky.js';

const { sin, cos, hypot } = Math,
  tau = Math.PI * 2;
const brass = 0xed963a,
  cream = 0xffefb4,
  teak = 0x8c4832,
  blue = 0x185769,
  gold = 0xffdc4f;
const point = (x, y, z, angle, r) => [x + r * cos(angle), y, z + r * sin(angle)];
const pillar = (mesh, x, y, z, h, r, tip, tone, n = 8) =>
  mesh.pole([x, y, z], [x, y + h, z], r, tip, tone, n);

function garden(mesh, petals, i, rng) {
  const { x, y, z, r } = isles[i],
    palette = [0xff829d, 0xffac2a, 0x33c6a6][i];
  // Each hanging garden is a stack of grassy lips, broken rock and hanging roots.
  pillar(mesh, x, y - 6.3, z, 5.48, r * 0.28, r * 0.986, 0x645269, 14);
  pillar(mesh, x, y - 1.6, z, 1.3, r * 0.94, r * 1.01, 0xaa7453, 26);
  pillar(mesh, x, y - 0.57, z, 0.57, r * 1.032, r, 0x91ce50, 36);
  for (let k = 0; k < 34; k++) {
    const a = (tau * k) / 34,
      [u, , v] = point(x, y, z, a, r * 0.9);
    const h = 1.5 + rng() * 4.5;
    mesh.clump(u, y - h * 0.52 - 0.55, v, 1.6, h * 0.61, 1.65, blend(0x443d61, 0xaf7972, rng()), rng, 6);
    mesh.clump(u, y - 0.4, v, 1.37, 0.67, 1.23, k % 3 ? 0x65b138 : 0x9bd341, rng, 6);
    if (k % 2 === 0) {
      const vine = point(x, y - 0.45, z, a, r * 1.07);
      const length = 1.3 + rng() * 4.2;
      mesh.pole(vine, [vine[0] - 0.34, y - length, vine[2]], 0.145, 0.05, 0x2a7754, 5);
      for (let j = 0; j < 9; j++)
        petals.dot(
          [vine[0] + sin(j) * 0.25, y - 0.51 - ((length - 0.5) * j) / 9, vine[2] + cos(j) * 0.3],
          j % 4 ? 0x6bb639 : palette,
          0.35,
        );
    }
    if (k % 3 === 0) pillar(mesh, u, y - h - 1.9, v, 2.4, 0.01, 0.5, 0x57f9ec, 5);
  }
  for (let k = 0; k < 800; k++) {
    const a = rng() * tau,
      d = (0.72 + 0.29 * rng()) * r;
    const [u, , v] = point(x, y, z, a, d);
    if (Math.abs(x - u) < 1.9) continue;
    petals.dot(
      [u, y + 0.08 + rng() * 0.42, v],
      k % 5 ? (k % 3 ? 0x7ab839 : 0xbfe349) : k % 7 ? cream : palette,
      0.09 + 0.21 * rng(),
    );
  }
  for (const s of [-1, 1]) {
    const tx = x + s * (i === 2 ? 7.1 : 6.2),
      tz = i === 2 ? z + 0.85 : z - 2.8;
    mesh.pole([tx, y - 0.1, tz], [tx + s * 0.46, y + 3.68, tz], 0.34, 0.14, teak);
    for (let k = 0; k < 6; k++) {
      const a = (tau * k) / 5;
      const top = [
        tx + s * 0.5 + cos(a) * (k === 5 ? 0 : 1.16),
        y + (k === 5 ? 5.4 : 3.74 + rng() * 0.8),
        tz + sin(a) * 1.15,
      ];
      mesh.pole([tx, y + 1.6, tz], top, 0.14, 0.08, teak, 5);
      mesh.clump(...top, 1.72, 1.23, 1.61, blend(palette, cream, rng() * 0.45), rng, 7);
      for (let j = 0; j < 90; j++) {
        const b = rng() * tau,
          c = rng() * 2 - 1;
        petals.dot(
          [
            top[0] + 1.62 * cos(b) * Math.sqrt(1 - c * c),
            top[1] + 1.22 * c,
            top[2] + 1.61 * sin(b) * Math.sqrt(1 - c * c),
          ],
          blend(palette, cream, rng() * 0.7),
          0.12 + rng() * 0.31,
        );
      }
    }
    for (const a of [-1, 1]) {
      if (i === 2 && s === 1 && a === 1) continue;
      const u = x + 6.6 * s,
        v = z + a * 3.4;
      pillar(mesh, u, y, v, 1.49, 0.14, 0.1, teak);
      mesh.box(u, y + 1.63, v, 0.52, 0.67, 0.52, cream);
      pillar(mesh, u, y + 1.94, v, 0.42, 0.58, 0.04, blue, 4);
    }
  }
  // The turquoise arch leads to the next island.
  const [gx, , gate] = gateAt(isles[i]);
  for (const s of [-1, 1]) {
    pillar(mesh, gx + s * 1.86, y, gate, 3.8, 0.22, 0.17, blue);
    for (const h of [0.36, 2.91, 3.5]) pillar(mesh, gx + s * 1.86, y + h, gate, 0.17, 0.26, 0.26, brass);
  }
  mesh.box(gx, y + 3.33, gate, 4.54, 0.18, 0.27, brass);
  mesh.box(gx, y + 3.83, gate, 5.26, 0.33, 0.36, blue);
  for (let j = -4; j <= 4; j++) {
    const u = gx + j * 0.5,
      length = 0.46 + 0.11 * (4 - Math.abs(j));
    mesh.tri(
      [u - 0.24, y + 3.3, gate],
      [u + 0.24, y + 3.3, gate],
      [u, y + 3.3 - length, gate],
      j % 2 ? 0x27ccb2 : 0xffb636,
    );
  }
  pillar(mesh, gx, y + 0.015, gate, 0.06, 1.39, 1.39, 0x20bbc0, 20);
  pillar(mesh, gx, y + 0.075, gate, 0.02, 1.21, 1.21, 0x84f2da, 20);
  // Cargo chest. Each lid animates from its rear hinge.
  const [cx, cy, cz] = boxAt(isles[i]);
  mesh.box(cx, cy + 0.52, cz, 2.27, 1.04, 1.4, teak);
  mesh.box(cx, cy + 1.04, cz, 2.07, 0.05, 1.27, gold);
  for (const a of [-0.88, 0.88]) mesh.box(cx + a, cy + 0.58, cz, 0.17, 1.07, 1.5, brass);
  mesh.box(cx, cy + 0.87, cz + 0.74, 0.49, 0.42, 0.1, gold);
  mesh.box(cx, cy + 0.87, cz + 0.81, 0.1, 0.18, 0.06, blue);
}

function hoop(scene, paint, entry) {
  const [x, y, z, a] = entry;
  const outer = new Batch(),
    inside = new Batch();
  for (let j = 0; j < 40; j++) {
    const start = (tau * j) / 40,
      end = (tau * (j + 1)) / 40;
    const at = (ang, r) => [cos(ang) * r, sin(ang) * r, 0];
    outer.pole(at(start, 3.28), at(end, 3.28), 0.138, 0.138, j % 5 === 0 ? cream : brass, 6);
    inside.pole(at(start, 3.11), at(end, 3.11), 0.072, 0.072, 0xffed83, 5);
    if (j % 5 === 0) {
      outer.pole(at(start, 3.43), at(start, 3.94), 0.25, 0.04, 0xff6335, 4);
      inside.pole(at(start, 3.28), at(start, 3.65), 0.14, 0.11, cream, 4);
    }
  }
  const shell = outer.mount(scene, paint.solid);
  shell.position.set(x, y, z);
  shell.rotation.y = -a;
  const light = inside.mount(shell, paint.flat);
  return { shell, light };
}
function balloon(scene, paint, center, k) {
  const mesh = new Batch(),
    c = colors[k % 4],
    r = 1.35;
  const shape = [
    [-1.85, 0.31],
    [-0.89, 0.81],
    [0, 1.04],
    [0.79, 0.93],
    [1.31, 0.54],
    [1.53, 0.04],
  ];
  for (let i = 0; i < 16; i++) {
    const at = (j, s) => {
      const [h, scale] = shape[s];
      return point(0, h, 0, (tau * j) / 16, r * scale);
    };
    for (let n = 0; n < shape.length - 1; n++)
      mesh.quad(
        at(i, n),
        at(i + 1, n),
        at(i + 1, n + 1),
        at(i, n + 1),
        tint(i % 4 < 2 ? c : cream, 0.87 + 0.13 * cos(i * 0.39)),
      );
    if (i % 4 === 0) mesh.pole(at(i, 0), point(0, -2.61, 0, (tau * i) / 16, 0.32), 0.025, 0.024, teak, 4);
  }
  pillar(mesh, 0, -1.92, 0, 0.19, 0.49, 0.5, brass, 12);
  mesh.box(0, -2.73, 0, 0.74, 0.58, 0.74, teak);
  mesh.box(0, -2.48, 0, 0.81, 0.11, 0.81, brass);
  const item = mesh.mount(scene, paint.solid);
  item.position.set(...center);
  return item;
}
function sparklePool(scene) {
  const count = 440,
    positions = new Float32Array(count * 3),
    rgb = new Float32Array(count * 3);
  const particles = Array.from({ length: count }, () => ({ life: 0 }));
  const geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.BufferAttribute(positions, 3));
  geom.setAttribute('color', new T.BufferAttribute(rgb, 3));
  const obj = new T.Points(
    geom,
    new T.PointsMaterial({
      vertexColors: true,
      size: 0.23,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  obj.frustumCulled = false;
  scene.add(obj);
  let next = 0;
  function burst(x, y, z, n = 60, r = 6) {
    for (let i = 0; i < n; i++) {
      const q = particles[next],
        a = Math.random() * tau,
        b = Math.random() * 2 - 1,
        v = r * (0.3 + 0.64 * Math.random());
      Object.assign(q, {
        x,
        y,
        z,
        dx: v * cos(a) * Math.sqrt(1 - b * b),
        dy: v * b + 2,
        dz: v * sin(a) * Math.sqrt(1 - b * b),
        life: 0.66 + Math.random() * 0.78,
      });
      new T.Color([0xffab2e, 0xff83c1, 0x83ffda, 0xfff1b1][i % 4]).toArray(rgb, next * 3);
      next = (next + 1) % count;
    }
    geom.attributes.color.needsUpdate = true;
  }
  function tick(dt) {
    let visible = 0;
    for (let i = 0; i < count; i++) {
      const q = particles[i];
      q.life -= dt;
      if (q.life <= 0) {
        positions[i * 3 + 1] = -600;
        continue;
      }
      q.x += q.dx * dt;
      q.y += q.dy * dt;
      q.z += q.dz * dt;
      q.dy -= 6.9 * dt;
      positions[i * 3] = q.x;
      positions[i * 3 + 1] = q.y;
      positions[i * 3 + 2] = q.z;
      visible++;
    }
    obj.visible = visible > 0;
    if (visible) geom.attributes.position.needsUpdate = true;
  }
  return { burst, tick };
}

export function skyScene(scene, paint) {
  const mesh = new Batch(),
    petals = new Batch(),
    rng = random(5662);
  const { burst, tick } = sparklePool(scene);
  const lids = [],
    falls = [],
    arches = [],
    targets = balloons.map((v, i) => balloon(scene, paint, v, i));
  const hoops = rings.map((v) => hoop(scene, paint, v));
  const pads = notes.map(([a, b], k) => {
    const { x, y, z } = isles[0];
    const disc = new Batch();
    pillar(disc, 0, 0.03, 0, 0.22, 1.52, 1.48, colors[k], 24);
    pillar(disc, 0, 0.25, 0, 0.06, 1.25, 1.25, tint(colors[k], 0.8), 24);
    pillar(disc, -0.22, 0.31, 0.16, 0.03, 0.35, 0.35, cream, 12);
    disc.box(0.09, 0.33, -0.25, 0.13, 0.06, 0.94, cream);
    disc.box(0.35, 0.34, -0.67, 0.62, 0.06, 0.18, cream);
    const plate = disc.mount(scene, paint.solid);
    plate.position.set(x + a, y, z + b);
    const halo = new T.Mesh(
      new T.TorusGeometry(1.63, 0.085, 6, 32),
      new T.MeshBasicMaterial({ color: 0xfff373 }),
    );
    halo.rotation.x = -Math.PI * 0.5;
    halo.position.y = 0.23;
    plate.add(halo);
    const flag = new Batch();
    flag.pole([0, 0.42, 0], [0, 0.91, 0], 0.025, 0.3, cream, 5);
    flag.pole([0, 0.91, 0], [0, 1.37, 0], 0.3, 0, gold, 5);
    const star = flag.mount(plate, paint.flat);
    return { plate, halo, star };
  });
  isles.forEach((island, i) => {
    const { x, y, z, r } = island;
    garden(mesh, petals, i, rng);
    const lid = new Batch();
    lid.box(0, 0.15, 0.68, 2.32, 0.42, 1.48, 0xb4602a);
    for (const s of [-1, 1]) lid.box(s * 0.88, 0.18, 0.68, 0.18, 0.49, 1.55, brass);
    const shell = lid.mount(scene, paint.solid);
    shell.position.set(x, y + 1.1, z - 6.38);
    lids.push(shell);
    const arch = new Batch();
    for (let j = 0; j < 68; j++)
      arch.dot(
        [(rng() - 0.5) * 3.2, 0, (rng() - 0.5) * 0.8],
        j % 4 ? 0x9bfff2 : cream,
        0.064 + rng() * 0.16,
      );
    const glow = arch.mount(scene, paint.leaf);
    glow.position.set(...gateAt(island));
    arches.push(glow);
    const fall = new Batch();
    for (let k = 0; k < 8; k++) {
      const v = z + (k - 4) * 0.26,
        u = x + r + 0.3 + 0.38 * sin(k * 0.38);
      fall.pole([u, y + 0.1, v], [u + 0.78, 0, v], 0.24, 0.15, k % 2 ? 0x79eef5 : 0x32b4d2);
      for (let j = 0; j < 5; j++) petals.dot([u + 0.8 + rng(), rng() * 0.7, v + rng()], 0xf0ffff, 0.39);
    }

    fall.mount(scene, paint.flat);
    const drops = new Batch();
    for (let k = 0; k < 80; k++)
      drops.dot([rng() * 0.54, 0, (rng() - 0.5) * 2.34], 0xd4ffff, 0.045 + 0.126 * rng());
    const water = drops.mount(scene, paint.leaf);
    water.position.set(x + r + 0.71, y, z);
    falls.push(water);
  });
  for (const [x, z] of flowers) {
    const y = terrain(x, z);
    for (let k = 0; k < 12; k++) {
      const a = (tau * k) / 12;
      mesh.clump(
        x + 0.89 * sin(a),
        y + 0.24,
        z + 0.89 * cos(a),
        0.51,
        0.34,
        0.51,
        k % 2 ? 0xff7537 : 0xffb52a,
        rng,
        6,
      );
    }
    pillar(mesh, x, y, z, 0.54, 0.88, 0.79, 0xffcf33, 14);
    for (const s of [-1, 1]) mesh.box(x + s * 0.18, y + 0.56, z, 0.14, 0.05, 0.65, cream, -s * 0.72);
  }
  mesh.mount(scene, paint.solid);
  petals.mount(scene, paint.leaf);
  let data = {},
    time = 0,
    party = 0,
    nextFirework = 0,
    shots = [];
  function shot(from, id) {
    const bolt = new T.Mesh(new T.OctahedronGeometry(0.32), new T.MeshBasicMaterial({ color: 0xffef99 }));
    scene.add(bolt);
    shots.push({ start: time, from: new T.Vector3(...from), id, bolt });
  }
  function resetShot(s) {
    scene.remove(s.bolt);
    s.bolt.material.dispose();
    s.bolt.geometry.dispose();
  }
  function rebuild(next, animate) {
    const before = data;
    data = next;
    if (!animate) {
      shots.forEach(resetShot);
      shots = [];
      party = 0;
      lids.forEach((lid, i) => (lid.rotation.x = next.chests?.includes(i) ? -1.6 : 0));
    }
    for (const [id, { shell, light }] of hoops.entries()) {
      const done = next.rings?.includes(id);
      light.visible = !done;
      shell.scale.setScalar(done ? 0.2 : 1);
      if (animate && done && !before.rings?.includes(id)) burst(...rings[id].slice(0, 3), 100, 9);
    }
    if (animate) {
      if (next.popped?.length > (before.popped?.length ?? 0) && next.bolt)
        shot(next.bolt, next.popped.at(-1));
      if (
        (next.songs ?? 0) > (before.songs ?? 0) ||
        [
          [next.rings, before.rings, rings.length],
          [next.chests, before.chests, isles.length],
          [next.popped, before.popped, balloons.length],
        ].some(([a, b, n]) => a?.length === n && b?.length !== n)
      )
        party = time + 6;
      if (next.chests?.length > (before.chests?.length ?? 0)) {
        const i = isles[next.chests.at(-1)];
        burst(i.x, i.y + 1.9, i.z - 5.7, 100);
      }
    }
  }
  function update(p, t, dt) {
    time = t;
    tick(dt);
    if (party > t && t > nextFirework) {
      burst(p.x + (rng() - 0.5) * 17, p.y + 5 + rng() * 6, p.z + (rng() - 0.5) * 17, 105, 9.3);
      nextFirework = t + 0.36;
    }
    hoops.forEach(({ shell, light }, i) => {
      shell.rotation.z = t * 0.16;
      light.scale.setScalar(1 + sin(t * 3 + i) * 0.024);
      shell.visible = !data.rings?.includes(i);
    });
    lids.forEach((lid, i) => {
      const island = isles[i],
        y = island.y;
      lid.rotation.x += ((data.chests?.includes(i) ? -1.6 : 0) - lid.rotation.x) * Math.min(1, dt * 6.3);
      const falling = falls[i].geometry.getAttribute('position');
      for (let j = 0; j < falling.count; j++) {
        const d = (j * 0.618 + t * 1.24) % 1;
        falling.setY(j, -y * d * d);
        falling.setX(j, d * 0.85 + sin(j * 3.1) * 0.19);
      }
      falling.needsUpdate = true;
      const points = arches[i].geometry.getAttribute('position');
      for (let j = 0; j < points.count; j++) points.setY(j, 0.18 + ((j * 0.71 + t * 0.43) % 1) * 2.54);
      points.needsUpdate = true;
    });
    pads.forEach(({ star, halo, plate }, i) => {
      const live = i === nextPad(data);
      star.visible = halo.visible = live;
      star.position.y = 0.52 + 0.35 * sin(t * 4);
      star.rotation.y = t * 3;
      halo.scale.setScalar(1 + 0.045 * cos(t * 4));
      plate.scale.y = live ? 1.15 : 1;
    });
    shots = shots.filter((s) => {
      const u = Math.min(1, (t - s.start) / 0.41),
        target = targets[s.id];
      s.bolt.position.lerpVectors(s.from, target.position, u);
      s.bolt.position.y += 1.9 * sin(u * Math.PI);
      s.bolt.rotation.y = t * 12;
      burst(...s.bolt.position.toArray(), 3, 0.4);
      if (u < 1) return true;
      burst(...target.position.toArray(), 74, 6);
      resetShot(s);
      return false;
    });
    targets.forEach((obj, i) => {
      obj.visible = !data.popped?.includes(i) || shots.some((s) => s.id === i);
      obj.position.y = balloons[i][1] + sin(t * 1.11 + i) * 0.53;
      obj.rotation.z = 0.09 * cos(i + t * 0.78);
    });
  }
  // Prefer the balloon nearest the cursor. The action button uses screen centre.
  function target(p, camera, x = 0, y = 0, tapped = false) {
    let best = -1,
      min = tapped ? Math.max(46, innerHeight * 0.095) : Infinity;
    targets.forEach((obj, i) => {
      if (
        !obj.visible ||
        data.popped?.includes(i) ||
        hypot(p.x - obj.position.x, p.z - obj.position.z, p.y - balloons[i][1]) >= 27
      )
        return;
      const pt = obj.position.clone().project(camera);
      if (pt.z < 0 || pt.z > 1 || Math.abs(pt.x) > 1.08 || Math.abs(pt.y) > 1.08) return;
      const dist = hypot((pt.x - x) * innerWidth * 0.5, (pt.y - y) * innerHeight * 0.5);
      if (dist < min) {
        min = dist;
        best = i;
      }
    });
    return best;
  }
  return { target, update, rebuild, burst };
}
