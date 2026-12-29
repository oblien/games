import * as T from 'three';

const { cos, sin, random, min, max } = Math;
// Use fixed pools for the busiest effects. A whole volley uses one draw per
// material for sparks, casings and tracers. Overwriting the oldest particle
// bounds allocations even with twelve automatic weapons at close range.
export function impacts(scene, glow) {
  function instances(geometry, material, capacity) {
    const mesh = new T.InstancedMesh(geometry, material, capacity);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.count = 0;
    scene.add(mesh);
    return mesh;
  }
  const spark = instances(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), 220);
  const brass = instances(
    new T.CylinderGeometry(0.026, 0.028, 0.105, 6),
    new T.MeshLambertMaterial({ color: 0xffc15d }),
    32,
  );
  const ray = instances(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    30,
  );
  const node = new T.Object3D(),
    color = new T.Color(),
    direction = new T.Vector3(),
    up = new T.Vector3(0, 0, 1);
  const at = new T.Vector3();
  const pool = (n) =>
    Array.from({ length: n }, () => ({ pos: new T.Vector3(), v: new T.Vector3(), life: 0 }));
  const sparks = pool(220),
    shells = pool(32),
    traces = pool(30);
  let sp = 0,
    sh = 0,
    tr = 0,
    fl = 0;
  const flashes = Array.from({ length: 24 }, () => {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    sprite.visible = false;
    scene.add(sprite);
    return { sprite, life: 0 };
  });
  function light(x, y, z, shade, size, life) {
    const f = flashes[fl++ % flashes.length];
    f.size = size;
    f.life = f.duration = life;
    f.sprite.material.color.setHex(shade);
    f.sprite.position.set(x, y, z);
  }
  function burst(x, y, z, big = false, cyan = false) {
    const defeat = big && cyan;
    light(
      x,
      y,
      z,
      cyan ? 0x73ffff : 0xffb03f,
      defeat ? 2.36 : big ? 8 : 0.83,
      defeat ? 0.28 : big ? 0.41 : 0.102,
    );
    const count = defeat ? 24 : big ? 32 : 5;
    for (let i = 0; i < count; i++) {
      const a = sparks[sp++ % sparks.length];
      a.pos.set(x, y, z);
      if (defeat) {
        // A mint and gold spiral lifts off the fallen ranger.
        const angle = (i * 4 * Math.PI) / count;
        a.pos.x += 0.29 * cos(angle);
        a.pos.z += 0.29 * sin(angle);
        a.pos.y += i / count - 0.5;
        a.v.set(1.6 * cos(angle + 0.8), 3 + random() * 2.6, 1.6 * sin(angle + 0.8));
        a.shade = i % 4 ? 0x7affed : 0xffd065;
      } else {
        a.v.set(random() - 0.5, random() * 0.91, random() - 0.5).multiplyScalar(big ? 15 : 5);
        a.shade = cyan ? (i % 4 ? 0x71ffff : 0xf0ffff) : i % 3 ? 0xffca56 : 0xfff0b3;
      }
      a.life = a.duration = (defeat ? 0.46 : big ? 0.55 : 0.16) * (0.68 + random() * 0.59);
      a.size = (defeat ? 0.073 : big ? 0.14 : 0.042) * (0.58 + random() * 0.81);
      a.length = defeat ? 1.45 : 2.85;
    }
  }
  function tracer(start, end, shooter, first) {
    const t = traces[tr++ % traces.length];
    t.pos.copy(start);
    t.v.subVectors(end, start);
    t.len = t.v.length();
    t.life = t.duration = 0.092;
    if (first) return;
    const c = shells[sh++ % shells.length],
      yaw = shooter.yaw;
    c.pos.set(
      shooter.x + 0.41 * cos(yaw),
      shooter.y + (shooter.crouch ? 0.79 : 1.26),
      shooter.z + 0.41 * sin(yaw),
    );
    c.v.set(2.4 * cos(yaw) - 0.96 * sin(yaw), 1.9 + random() * 1.5, 2.4 * sin(yaw) + 0.96 * cos(yaw));
    c.spin = 26 + random() * 16;
    c.floor = shooter.y + 0.04;
    c.life = 0.76;
    c.bounce = false;
  }
  function write(mesh) {
    node.updateMatrix();
    mesh.setMatrixAt(mesh.count++, node.matrix);
  }
  function draw(dt, eye) {
    // Limit projected size when the camera brushes a wall or a passing burst.
    const attenuation = (pos) => (eye ? min(1, eye.distanceTo(pos) * 0.35) : 1);
    spark.count = ray.count = brass.count = 0;
    for (const f of flashes) {
      f.sprite.visible = f.life > 0;
      if (f.life <= 0) continue;
      const n = f.life / f.duration;
      f.sprite.scale.setScalar(f.size * (0.64 + 0.36 * n));
      f.sprite.material.opacity = n * attenuation(f.sprite.position);
      f.life -= dt;
    }
    for (const a of sparks) {
      if (a.life <= 0) continue;
      const r = ((a.size * a.life) / a.duration) * attenuation(a.pos);
      node.position.copy(a.pos);
      node.scale.set(r, r, r * a.length);
      node.quaternion.setFromUnitVectors(up, direction.copy(a.v).normalize());
      spark.setColorAt(spark.count, color.setHex(a.shade));
      write(spark);
      a.pos.addScaledVector(a.v, dt);
      a.v.y -= 18 * dt;
      a.life -= dt;
    }
    for (const a of shells) {
      if (a.life <= 0) continue;
      node.position.copy(a.pos);
      node.scale.setScalar(min(1, a.life * 9));
      node.rotation.set(0.5 * a.life * a.spin, 1.58, a.spin * a.life);
      write(brass);
      a.pos.addScaledVector(a.v, dt);
      a.v.y -= 17 * dt;
      if (a.pos.y < a.floor) {
        a.pos.y = a.floor;
        if (!a.bounce) {
          a.bounce = true;
          a.v.multiplyScalar(0.47);
          a.v.y *= -0.75;
        } else a.life = 0;
      }
      a.life -= dt;
    }
    for (const a of traces) {
      if (a.life <= 0 || !a.len) continue;
      const n = a.life / a.duration;
      const span = min(a.len, 36) * (0.52 + 0.48 * n);
      const head = min(1, (1.05 - n) * 7 + span / max(1, a.len));
      at.copy(a.pos).addScaledVector(a.v, head - (span * 0.5) / a.len);
      node.position.copy(at);
      node.scale.set(0.026 * n, 0.031 * n, span);
      node.quaternion.setFromUnitVectors(up, direction.copy(a.v).normalize());
      ray.setColorAt(ray.count, color.setHex(0xffda73).multiplyScalar(0.26 + 0.96 * n));
      write(ray);
      a.life -= dt;
    }
    for (const mesh of [brass, spark, ray]) {
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  function reset() {
    for (const list of [sparks, shells, traces, flashes]) for (const a of list) a.life = 0;
    draw(0);
  }
  return { burst, tracer, draw, reset };
}
