import * as T from 'three';
import { asphalt } from './county.js';
import { deck, random, road, terrain, trees } from './island.js';

// All eight travelers share these two small batches. The ring slots and particle
// slots recycle independently, so a busy shoreline never grows the scene graph.
function batch(scene, geometry, capacity, opacity) {
  const mesh = new T.InstancedMesh(
    geometry,
    new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false }),
    capacity,
  );
  mesh.frustumCulled = mesh.visible = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);
  const items = Array.from({ length: capacity }, () => ({ end: -1 }));
  let cursor = 0;
  const transform = new T.Object3D();
  const color = new T.Color();
  return {
    add(start, life, x, y, z, size, tint) {
      const o = items[cursor];
      cursor = (cursor + 1) % capacity;
      o.x = x;
      o.y = y;
      o.z = z;
      o.size = size;
      o.tint = tint;
      o.start = start;
      o.end = start + life;
      return o;
    },
    draw(t, pose) {
      let n = 0;
      for (const o of items) {
        if (o.end <= t) continue;
        const age = t - o.start;
        pose(transform, o, age, age / (o.end - o.start));
        transform.updateMatrix();
        mesh.setMatrixAt(n, transform.matrix);
        mesh.setColorAt(n++, color.setHex(o.tint));
      }
      mesh.visible = n > 0;
      mesh.count = n;
      if (n) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
    },
  };
}

const { sin, cos, PI, hypot } = Math;
const spray = [0x73ddfc, 0xb9f9ff, 0xecfffb];
const sand = [0xffe6af, 0xe9bc77, 0xfff0cc];
const leaf = [0x75b83b, 0xd5e667, 0xa2d738];
const snow = [0x9de8fe, 0xc3e6ff, 0xffffff];
const petals = [0xff92ae, 0xffbfbd, 0xffe2c6];
const cherries = trees.filter((a) => a.kind === 'pink');

function ripple(m, o, age, u) {
  const r = 0.21 + o.size * (1 - (1 - u) ** 2);
  m.position.set(o.x, o.y, o.z);
  m.rotation.set(-PI / 2, 0, 0);
  m.scale.set(r, r, 1);
}
function fleck(m, o, age, u) {
  const radius = o.size * Math.min(1, (1 - u) * 2);
  m.position.set(o.x + age * o.vx, o.y + age * (o.vy - o.gravity * age * 0.5), o.z + age * o.vz);
  m.scale.set(radius, radius * o.stretch, radius * 0.67);
  m.rotation.set(o.angle + age * 6, age * 4, o.angle);
  if (o.gravity === 0) {
    m.position.x += sin(age * 2.4 + o.angle) * 0.5;
    m.position.z += cos(age * 1.8 + o.angle) * 0.45;
    m.scale.x *= Math.min(1, age * 3);
  }
}

export function createTrails(scene) {
  const flecks = batch(scene, new T.IcosahedronGeometry(1, 0), 112, 0.92);
  const rings = batch(scene, new T.RingGeometry(0.94, 1, 32), 20, 0.51);
  const rng = random(4698);
  const pick = (palette) => palette[Math.floor(rng() * palette.length)];
  let centerX = 0,
    centerZ = 0,
    t = 0,
    nextPetal = 0;

  // Kick a few flecks away from a planted boot. Strong landings radiate in all
  // directions. Water also sends out an expanding wake at the sea surface.
  function contact(p, side, impact, speed) {
    if (hypot(centerX - p.x, centerZ - p.z) > 30) return;
    const wet = p.y <= 0.025;
    const x = p.x + side * cos(p.yaw) * 0.2;
    const z = p.z + side * sin(p.yaw) * 0.2;
    const y = wet ? 0.02 : p.y + 0.045;
    if (wet) {
      rings.add(t, 0.72, x, 0.017, z, 0.78 + impact, 0xe6feff);
      if (impact > 0) rings.add(t, 0.47, x, 0.021, z, 0.46 + impact * 0.42, 0xa5eef9);
    }
    if (!impact && speed < 1.8) return;
    const grass =
      !wet &&
      y > 0.66 &&
      p.z > -195 &&
      road(p.x, p.z) > 1.22 &&
      deck(p.x, p.z) < 0 &&
      !asphalt(p.x, p.z) &&
      p.y < terrain(p.x, p.z) + 0.12;
    const palette = wet ? spray : p.z < -195 ? snow : grass ? leaf : sand;
    const count = impact ? Math.ceil(8 + impact * 14) : speed > 8 ? 5 : 3;
    for (let k = 0; k < count; k++) {
      const a = impact ? ((k + rng()) * 2 * PI) / count : p.yaw + (rng() - 0.5) * 1.8;
      const v = 0.54 + rng() * (1.3 + impact);
      const up = 0.6 + rng() * (wet ? 2.3 : 1.3) + impact * 1.5;
      const o = flecks.add(t, up / 5.5, x, y, z, 0.025 + rng() * 0.049, pick(palette));
      o.vx = -sin(a) * v;
      o.vz = cos(a) * v;
      o.vy = up;
      o.gravity = 11;
      o.stretch = grass ? 0.32 : wet ? 1.62 : 0.78;
      o.angle = a;
    }
  }

  function update(p, time) {
    t = time;
    centerX = p.x;
    centerZ = p.z;
    // Petals fall only near cherry canopies. Their drift carries them across
    // the footpath before they settle, without extra objects per tree.
    if (t >= nextPetal) {
      nextPetal = t + 0.18;
      for (const tree of cherries) {
        if (hypot(tree.x - p.x, tree.z - p.z) > 15 || rng() > 0.45) continue;
        const angle = rng() * PI * 2;
        const x = tree.x + tree.h * 0.32 * cos(angle);
        const z = tree.z + tree.h * 0.32 * sin(angle);
        const y = tree.y + tree.h * 0.71;
        const life = 3.2 + 1.5 * rng();
        const o = flecks.add(t, life, x, y, z, 0.046 + rng() * 0.059, pick(petals));
        o.vx = 0.46 + rng() * 0.85;
        o.vz = rng() * 0.54;
        o.vy = (tree.y - y) / life;
        o.gravity = 0;
        o.stretch = 0.26;
        o.angle = angle;
      }
    }
    flecks.draw(t, fleck);
    rings.draw(t, ripple);
  }
  return { update, contact };
}
