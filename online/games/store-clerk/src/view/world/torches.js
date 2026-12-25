// Night Shift: neon that flickers, and flashlights for everybody when the power is out. The spot lights exist all the time with strength 0,
// so that no shader has to be built again in the moment the lights go off.
import * as THREE from 'three';

/** @param {{group:any, model:any, scene3:any, neon:any}} o neon: material of the glowing parts */
export function createTorches({ group, model, scene3, neon }) {
  const many = scene3.phone ? 2 : 4, spots = [];
  for (let i = 0; i < many; i++) {
    const s = new THREE.SpotLight('#ffeec2', 0, 10, 0.52, 0.75, 1.1);
    group.add(s, s.target);
    spots.push(s);
  }
  // light on the floor: a long soft wedge and a small round glow for each clerk
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1], 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 1, 0], 2));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uPower: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform float uPower;
      void main() {
        vec2 p = vec2((vUv.x * 2. - 1.) * 2.5, vUv.y * 6.4 - 1.4);
        float round = pow(max(0., 1. - length(p) / 1.4), 1.6) * .5;
        float wide = .26 + p.y * .36, wedge = (1. - smoothstep(wide * .55, wide, abs(p.x))) * smoothstep(.1, .7, p.y) * pow(max(0., 1. - p.y / 5.), 1.3);
        gl_FragColor = vec4(vec3(1., .88, .62) * (round + wedge) * uPower * .5, 1.);
      }`,
  });
  const cones = new THREE.InstancedMesh(geometry, material, 12), M = new THREE.Matrix4(), T = new THREE.Matrix4();
  Object.assign(cones, { frustumCulled: false, renderOrder: 6, count: 0, visible: false });
  group.add(cones);
  let dim = 0, flicker = 1, next = 3, cut = 0;
  const off = model.on('power', (d) => !d.on && (cut = 0.7));
  return {
    update(dt, now) {
      const dark = model.env.dark ? 1 : 0;
      cut = Math.max(0, cut - dt);
      dim += (dark - dim) * Math.min(1, dt * 7);
      if (Math.abs(dark - dim) < 0.004) dim = dark;
      const stutter = cut > 0.1 && Math.sin(now * 53) > 0.1 ? 0.45 : 1; // the lights fight for a moment
      scene3.setDim?.(dim * stutter);
      // one sign has a bad contact
      next -= dt;
      if (next < 0) (next = next < -0.35 ? 2 + ((now * 7.3) % 6) : next);
      flicker = next < 0 ? (Math.sin(now * 61) > -0.2 ? 1 : 0.35) : 1;
      neon.color.setScalar(flicker * (1 - 0.9 * dim * stutter));
      material.uniforms.uPower.value = dim;
      cones.visible = dim > 0.02;
      let n = 0, k = 0;
      const lit = (c) => {
        const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
        if (n < 12) {
          M.makeRotationY(c.yaw).setPosition(c.x + fx * 1.8, 0.05, c.z + fz * 1.8);
          T.makeScale(2.5, 1, 3.2);
          cones.setMatrixAt(n++, M.multiply(T));
        }
        if (k < many) {
          const s = spots[k++];
          s.position.set(c.x + fx * 0.25, c.y + 1.55, c.z + fz * 0.25), s.target.position.set(c.x + fx * 4, 0.35, c.z + fz * 4);
          s.intensity = dim * 34;
        }
      };
      if (dim > 0.02) {
        if (model.me) lit(model.me);
        for (const c of model.clerks.values()) if (c.id !== model.meId) lit(c);
        cones.count = n, cones.instanceMatrix.needsUpdate = true;
      }
      for (; k < many; k++) spots[k].intensity = 0;
    },
    dispose() {
      off?.();
      scene3.setDim?.(0);
      for (const s of spots) s.removeFromParent(), s.target.removeFromParent(), s.dispose();
      cones.removeFromParent(), cones.dispose(), geometry.dispose(), material.dispose();
    },
  };
}
