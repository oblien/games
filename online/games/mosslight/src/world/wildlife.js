import * as T from 'three';
import { Batch } from '../core/mesh.js';
import { duckPosition, nest, random, surface, terrain } from '../rules/island.js';

// Gameplay owns the small escort state. Each client animates feet and wings
// directly from that state, without sending extra frames over the room socket.
export function wildlife(scene, paint) {
  const { sin, cos, hypot } = Math;
  const seed = random(237),
    [x, z] = nest;
  const y = terrain(x, z);
  const nestMesh = new Batch();
  nestMesh.pole([x, y - 0.21, z], [x, y + 0.24, z], 1.2, 1.05, 0xb06539, 15);
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * 2 * Math.PI;
    nestMesh.box(
      x + 0.96 * cos(a),
      y + 0.24 + seed() * 0.08,
      z + 0.96 * sin(a),
      0.18,
      0.175,
      0.44,
      i % 2 ? 0xd98635 : 0xffc248,
      -a,
    );
  }
  nestMesh.mount(scene, paint.solid);
  paint.shadow(x, z, 1.43, 1.35, 0.76);
  const birds = [0xffcf38, 0xffbb27, 0xffdd54, 0xfff6dc].map((feathers, i) => {
    const parent = i === 3,
      body = new Batch(),
      wings = [];
    const ball = (x, y, z, rx, ry, rz, c) => body.clump(x, y, z, rx, ry, rz, c, seed, 10);
    ball(0, 0.27, 0.078, 0.34, 0.281, 0.37, feathers);
    ball(0, 0.24, -0.05, 0.29, 0.202, 0.32, 0xffefb5);
    ball(0, 0.552, -0.137, 0.32, 0.294, 0.31, feathers);
    ball(0, 0.478, -0.437, 0.143, 0.073, 0.131, 0xff7632);
    ball(0.057, 0.838, -0.095, 0.055, 0.086, 0.093, feathers);
    ball(0, 0.377, 0.392, 0.125, 0.1, 0.132, feathers);
    for (const s of [-1, 1]) {
      ball(s * 0.135, 0.582, -0.402, 0.034, 0.057, 0.032, 0x33172a);
      ball(s * 0.193, 0.515, -0.364, 0.063, 0.029, 0.03, 0xff9556);
      ball(s * 0.13, 0.047, -0.053, 0.104, 0.05, 0.151, 0xfa7a1e);
    }
    const obj = body.mount(scene, paint.solid);
    for (const s of [-1, 1]) {
      const wing = new Batch();
      wing.clump(0.076 * s, -0.09, 0.025, 0.115, 0.145, 0.22, 0xffeda0, seed, 8);
      const child = wing.mount(obj, paint.solid);
      child.position.set(0.26 * s, 0.43, 0.09);
      wings.push(child);
    }
    if (parent) obj.scale.setScalar(1.43);
    const shadow = new T.Mesh(
      new T.CircleGeometry(parent ? 0.63 : 0.42, 14),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0.32, depthWrite: false, color: 0x492c28 }),
    );
    shadow.rotation.x = -Math.PI * 0.5;
    scene.add(shadow);
    return { obj, shadow, wings, parent };
  });
  return (time, dt, escorts, lookup, data) => {
    birds.forEach(({ parent, obj, shadow, wings }, i) => {
      const owner = escorts[i];
      const [tx, tz] = parent ? nest : duckPosition(i, owner, lookup);
      const following = typeof owner === 'string';
      const a = tx + (following || parent ? 0 : 0.31 * cos(time * 1.12 + i)),
        b = tz + (following || parent ? 0 : 0.27 * sin(time + i));
      const dx = a - obj.position.x,
        dz = b - obj.position.z;
      const dist = hypot(dx, dz),
        blend = dist > 7 || !dt ? 1 : 1 - Math.exp(-dt * 9);
      const moving = dist > 0.16;
      const yaw = moving ? Math.atan2(-dx, -dz) : Math.PI * 0.79 + sin(time * 1.3 + i) * 0.44;
      obj.rotation.y += Math.atan2(sin(yaw - obj.rotation.y), cos(yaw - obj.rotation.y)) * blend;
      obj.position.x += dx * blend;
      obj.position.z += dz * blend;
      const base = parent ? y + 0.23 : Math.max(-0.105, surface(data, obj.position.x, obj.position.z));
      const t = time * (moving ? 16 : 6) + i,
        hop = moving ? 0.146 : 0.046;
      obj.position.y = base + hop * Math.abs(sin(t));
      obj.rotation.z = cos(t) * 0.077;
      wings.forEach(
        (wing, k) => (wing.rotation.z = (k ? 1 : -1) * (0.33 + 0.21 * sin(t) * Number(moving))),
      );
      shadow.position.set(obj.position.x, Math.max(0.03, base + 0.029), obj.position.z);
    });
  };
}
