// The ball and every effect: charge, trails, elements, zones, impacts, ground marks. Skeleton: ball, trail, puffs. Owner: powers.
import { createTrails } from '../../../../../shared/gfx.js';
import { FLIGHTS } from '../../protocol.js';
import { ELEMENT } from '../look.js';

export function createFx(ctx) {
  const { THREE, scene, world } = ctx, balls = new Map(), zones = new Map(), trails = createTrails(scene), axis = new THREE.Vector3(), turn = new THREE.Quaternion();
  const shape = new THREE.IcosahedronGeometry(1, 3), disc = new THREE.CircleGeometry(1, 40), box = new THREE.PlaneGeometry(2, 2);
  function ball(id) {
    const mesh = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color: '#fff7e6', roughness: 0.45, emissive: '#4ae8ff', emissiveIntensity: 0 }));
    mesh.castShadow = true; scene.add(mesh);
    const row = { mesh, trail: trails.add(mesh, { color: '#ffffff', width: 0.2, life: 0.28 }) };
    balls.set(id, row);
    return row;
  }
  return {
    update(dt, frame) {
      for (const [id, r] of balls) if (!frame.balls.some((o) => o.id === id)) { scene.remove(r.mesh); r.trail.remove?.(); balls.delete(id); }
      for (const o of frame.balls) {
        const { mesh } = balls.get(o.id) ?? ball(o.id), v = Math.hypot(o.vx, o.vz);
        mesh.position.set(o.x, o.y, o.z); mesh.scale.setScalar(o.r);
        if (v > 0.1) mesh.quaternion.premultiply(turn.setFromAxisAngle(axis.set(o.vz / v, 0, -o.vx / v), (v * dt) / o.r));
        mesh.material.emissive.set(ELEMENT[FLIGHTS[o.el]] ?? '#ffffff'); mesh.material.emissiveIntensity = o.charge * 0.9;
      }
      for (const [id, m] of zones) if (!frame.zones.some((z) => z.id === id)) { scene.remove(m); zones.delete(id); }
      for (const z of frame.zones) {
        let m = zones.get(z.id);
        if (!m) { m = new THREE.Mesh(z.d ? box : disc, new THREE.MeshBasicMaterial({ color: '#8fe9ff', transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; scene.add(m); zones.set(z.id, m); }
        m.position.set(z.x, 0.025, z.z); m.rotation.y = z.yaw; m.scale.set(z.r, z.d || z.r, 1); m.material.opacity = 0.35 * Math.min(1, z.left * 2);
      }
      trails.update(dt, world.camera);
    },
    event(name, d, info) {
      const at = d.p ? { x: d.p[0], y: d.p[1], z: d.p[2] } : null;
      if (name === 'kick') { world.particles.emit('dust', at, { count: 6 }); world.fx.punch?.(d.c * 0.1); }
      if (name === 'overload') { world.particles.emit('explosion', at, { scale: 2 }); world.fx.shake(0.5); }
      if (name === 'goal') { world.particles.emit('confetti', at, { count: 60 }); world.fx.shake(d.value > 1 ? 0.6 : 0.3); }
      if (name === 'post' || name === 'wall') world.particles.emit('sparks', at, { count: 8 });
    },
    dispose() { trails.dispose?.(); },
  };
}
