// Everything with a body: crystals, stones, boots, golden gloves, energy spheres, after-images, lightning. All instanced, one draw call per kind. Owner: powers.
import { addRim, mergeParts } from '../../../../../shared/gfx.js';

/** Instanced mesh in immediate mode: begin(), put(...), end(). */
export function createSwarm(THREE, scene, geometry, material, max, { order = 0, shadow = false, name = '' } = {}) {
  const mesh = new THREE.InstancedMesh(geometry, material, max), up = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), s = new THREE.Vector3(), black = new THREE.Color(0);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.setColorAt(0, black); mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  mesh.count = 0; mesh.frustumCulled = false; mesh.renderOrder = order; mesh.castShadow = shadow; mesh.name = name; mesh.userData.noMerge = true; mesh.raycast = () => {};
  scene.add(mesh);
  let n = 0;
  return {
    mesh, material,
    begin() { n = 0; },
    /** Euler angles in the order yaw, pitch, roll. */
    put(x, y, z, yaw, pitch, roll, sx, sy, sz, color) {
      if (n >= max) return -1;
      q.setFromEuler(e.set(pitch, yaw, roll));
      mesh.setMatrixAt(n, m.compose(p.set(x, y, z), q, s.set(sx, sy, sz)));
      if (color) mesh.setColorAt(n, color);
      return n++;
    },
    /** From a to b with thickness t: limbs of an after-image. The capsule of createShells is 1.55 tall and 1 wide. */
    limb(ax, ay, az, bx, by, bz, t, color) {
      if (n >= max) return -1;
      p.set(bx - ax, by - ay, bz - az);
      const long = p.length() || 0.01;
      q.setFromUnitVectors(up, p.multiplyScalar(1 / long));
      mesh.setMatrixAt(n, m.compose(p.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2), q, s.set(t, (long + t) / 1.55, t)));
      if (color) mesh.setColorAt(n, color);
      return n++;
    },
    end() { mesh.count = n; mesh.visible = n > 0; if (n) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; } },
    dispose() { mesh.removeFromParent(); geometry.dispose(); material.dispose(); mesh.dispose(); },
  };
}

/** Six sided pointed crystal, 1 m high, foot at y = 0, flat shaded. */
export function crystalGeometry(THREE) {
  const pos = [], ring = (r, y, turn) => Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + turn; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const a = ring(0.17, -0.1, 0), b = ring(0.2, 0.52, 0.08), c = ring(0.13, 0.78, 0.1), tip = [0.03, 1, 0.02];
  const tri = (...v) => v.forEach((x) => pos.push(...x));
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; tri(a[i], b[i], b[j]); tri(a[i], b[j], a[j]); tri(b[i], c[i], c[j]); tri(b[i], c[j], b[j]); tri(c[i], tip, c[j]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
/** Rough stone, about 1 m wide. */
export function stoneGeometry(THREE) {
  const g = new THREE.IcosahedronGeometry(0.6, 1).toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.86 + 0.2 * Math.abs(Math.sin(x * 9.1 + y * 5.3 + z * 7.7));
    // Pressed towards a box: a block, not a ball.
    const lim = (v) => Math.sign(v) * Math.min(0.42, Math.abs(v)) * k;
    p.setXYZ(i, lim(x), lim(y), lim(z));
  }
  g.computeVertexNormals();
  return g;
}
const paint = (THREE, g, color) => { const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const merged = (THREE, parts) => {
  const list = parts.map((g) => (g.index ? g.toNonIndexed() : g)), total = list.reduce((n, g) => n + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
  for (const key of ['position', 'normal', 'color']) { const a = new Float32Array(total * 3); let o = 0; for (const g of list) { a.set(g.attributes[key].array, o); o += g.attributes[key].array.length; } out.setAttribute(key, new THREE.BufferAttribute(a, 3)); }
  return out;
};
/** A football boot, 0.34 m long, toe towards +z. */
export function bootGeometry(THREE) {
  const parts = [], add = (g, color, x, y, z, rx = 0) => { g.rotateX(rx); g.translate(x, y, z); parts.push(paint(THREE, g, color)); };
  add(new THREE.SphereGeometry(0.075, 10, 8).scale(0.85, 0.75, 1.35), '#f4f0e4', 0, 0.06, 0.1);
  add(new THREE.CylinderGeometry(0.062, 0.07, 0.2, 10).scale(0.95, 1, 1.15), '#f4f0e4', 0, 0.13, -0.05);
  add(new THREE.CylinderGeometry(0.074, 0.066, 0.05, 10).scale(0.95, 1, 1.15), '#e0b25a', 0, 0.235, -0.05);
  add(new THREE.BoxGeometry(0.115, 0.026, 0.33), '#1a2346', 0, 0.012, 0.03);
  for (const [x, z] of [[-0.035, 0.13], [0.035, 0.13], [-0.035, 0.04], [0.035, 0.04], [0, -0.09]]) add(new THREE.ConeGeometry(0.014, 0.035, 5), '#e0b25a', x, -0.016, z, Math.PI);
  for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.07, 0.01, 0.014), '#1a2346', 0, 0.112 + i * 0.022, 0.075 - i * 0.022, 0.8);
  return merged(THREE, parts);
}
/** The Warden's giant glove, 1 m wide fist looking along +z. */
export function gloveGeometry(THREE) {
  const parts = [], add = (g, color, x, y, z, rx = 0, ry = 0, rz = 0) => { g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); parts.push(paint(THREE, g, color)); };
  const gold = '#f0b840', light = '#ffe3a0', dark = '#7a4a14';
  add(new THREE.SphereGeometry(0.36, 16, 12).scale(1.05, 0.95, 0.85), gold, 0, 0, 0);
  for (let i = 0; i < 4; i++) add(new THREE.CapsuleGeometry(0.115, 0.2, 4, 10), light, -0.27 + i * 0.18, 0.02 - Math.abs(i - 1.5) * 0.03, 0.27, 0, 0, 0);
  add(new THREE.CapsuleGeometry(0.11, 0.24, 4, 10), light, 0.33, -0.16, 0.16, 0.2, 0, 0.9);
  add(new THREE.CylinderGeometry(0.27, 0.34, 0.3, 16), dark, 0, 0, -0.42, Math.PI / 2);
  add(new THREE.TorusGeometry(0.31, 0.055, 8, 20), light, 0, 0, -0.3);
  add(new THREE.TorusGeometry(0.35, 0.05, 8, 20), light, 0, 0, -0.56);
  add(new THREE.OctahedronGeometry(0.11), '#8ff6ff', 0, 0.33, -0.02);
  return merged(THREE, parts);
}
export function createSolids(ctx) {
  const { THREE, scene } = ctx, white = { vertexColors: true };
  const ice = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.86, emissive: '#2f86b8', emissiveIntensity: 0.42, flatShading: true, envMapIntensity: 1.6 });
  addRim(ice, { color: '#e8fbff', strength: 1.3, power: 2.2, sky: 0.2 });
  const stone = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.92, flatShading: true });
  addRim(stone, { color: '#ffc27a', strength: 0.35, power: 3 });
  const boot = new THREE.MeshStandardMaterial({ ...white, roughness: 0.5 });
  const glove = new THREE.MeshStandardMaterial({ ...white, roughness: 0.28, metalness: 0.35, emissive: '#c87a10', emissiveIntensity: 0.55 });
  addRim(glove, { color: '#fff0b8', strength: 1.6, power: 2.2, sky: 0 });
  return {
    crystals: createSwarm(THREE, scene, crystalGeometry(THREE), ice, 128, { order: 3, name: 'fx crystals' }),
    stones: createSwarm(THREE, scene, stoneGeometry(THREE), stone, 64, { name: 'fx stones', shadow: true }),
    boots: createSwarm(THREE, scene, bootGeometry(THREE), boot, 10, { name: 'fx boots' }),
    gloves: createSwarm(THREE, scene, gloveGeometry(THREE), glove, 6, { name: 'fx gloves', shadow: true }),
  };
}

/** Energy spheres. kinds: 0 blast dome, 1 frost dome, 2 black hole core, 3 soft shell, 4 after-image limb (same shader on capsules). */
const shellVertex = /* glsl */ `
  attribute vec4 aLook; varying vec3 vN, vV, vL; varying vec4 vC; flat varying float vKind;
  void main() {
    vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vN = normalize(mat3(instanceMatrix) * normal); vV = normalize(cameraPosition - w.xyz); vL = position;
    vC = vec4(instanceColor, aLook.x); vKind = aLook.y;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const shellFragment = /* glsl */ `
  precision highp float; uniform float uNow; varying vec3 vN, vV, vL; varying vec4 vC; flat varying float vKind;
  float hash(vec3 p) { p = fract(p * vec3(443.897, 441.423, 437.195)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
  float noise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
  void main() {
    float facing = abs(dot(normalize(vN), normalize(vV))), rim = pow(1.0 - facing, 2.2), a = 0.0, add = 1.0; vec3 c = vC.rgb;
    if (vKind < 0.5) { float n = noise(vL * 5.0 + vec3(0.0, -uNow * 2.0, 0.0)) * 0.6 + noise(vL * 11.0 - uNow) * 0.4; a = rim * (0.5 + n * 0.9) + smoothstep(0.62, 0.8, n) * 0.35; c = mix(c, vec3(1.0, 0.95, 0.85), smoothstep(0.55, 1.0, a)) * (1.0 + 1.6 * a); }
    else if (vKind < 1.5) { vec3 p = vL * 4.0; float n = noise(p), e = abs(fract(n * 5.0) - 0.5); a = rim * 0.75 + (1.0 - smoothstep(0.0, 0.1, e)) * 0.3; c = mix(c, vec3(1.0), 0.4) * (1.0 + a); }
    else if (vKind < 2.5) { float r = pow(1.0 - facing, 5.0); a = 1.0; add = 0.0; c = mix(vec3(0.0), c * 3.0, r); }
    else if (vKind < 3.5) { a = rim * 0.8; c *= 1.5; }
    else { float scan = 0.65 + 0.35 * sin(vL.y * 40.0 + uNow * 20.0); a = (0.24 + rim * 1.1) * scan; c = mix(c, vec3(1.0), rim * 0.5) * 1.6; add = 0.85; }
    a = clamp(a, 0.0, 1.0) * vC.a;
    if (a < 0.004) discard;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - add));
  }`;
export function createShells(ctx) {
  const { THREE, scene } = ctx;
  const material = new THREE.ShaderMaterial({ vertexShader: shellVertex, fragmentShader: shellFragment, uniforms: { uNow: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.FrontSide, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true });
  const make = (geometry, max, order, name) => {
    const look = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aLook', look);
    const swarm = createSwarm(THREE, scene, geometry, material, max, { order, name });
    const set = (i, alpha, kind) => { if (i >= 0) { look.array[i * 4] = alpha; look.array[i * 4 + 1] = kind; look.needsUpdate = true; } };
    return { swarm, set };
  };
  const balls = make(new THREE.SphereGeometry(1, 28, 18), 10, 5, 'fx shells'), limbs = make(new THREE.CapsuleGeometry(0.5, 0.55, 3, 8), 80, 4, 'fx afterimages');
  return {
    begin(now) { material.uniforms.uNow.value = now % 1000; balls.swarm.begin(); limbs.swarm.begin(); },
    /** kind: 0 blast, 1 frost, 2 black core, 3 shell */
    ball(kind, x, y, z, r, color, alpha, squash = 1) { if (alpha > 0.003) balls.set(balls.swarm.put(x, y, z, 0, 0, 0, r, r * squash, r, color), alpha, kind); },
    /** pose: 18 numbers, head chest handL handR footL footR */
    ghost(pose, color, alpha, size = 1) {
      if (alpha < 0.01) return;
      const [hx, hy, hz, cx, cy, cz, lx, ly, lz, rx, ry, rz, ax, ay, az, bx, by, bz] = pose, px = cx + (ax + bx - 2 * cx) * 0.12, py = cy + ((ay + by) / 2 - cy) * 0.22, pz = cz + (az + bz - 2 * cz) * 0.12;
      const L = limbs.swarm, one = (i) => limbs.set(i, alpha, 4), t = size;
      one(L.limb(hx, hy - 0.02, hz, hx, hy + 0.1, hz, 0.23 * t, color));
      one(L.limb(cx, cy + 0.32 * t, cz, px, py, pz, 0.3 * t, color));
      one(L.limb(cx, cy + 0.36 * t, cz, lx, ly, lz, 0.11 * t, color)); one(L.limb(cx, cy + 0.36 * t, cz, rx, ry, rz, 0.11 * t, color));
      one(L.limb(px, py, pz, ax, ay, az, 0.16 * t, color)); one(L.limb(px, py, pz, bx, by, bz, 0.16 * t, color));
    },
    end() { balls.swarm.end(); limbs.swarm.end(); },
    dispose() { balls.swarm.dispose(); limbs.swarm.dispose(); },
  };
}

/** Lightning and beams: camera-facing ribbons in one mesh. */
export function createBolts(ctx, { max = 26, points = 13 } = {}) {
  const { THREE, scene } = ctx, count = max * points * 2, position = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage), color = new THREE.BufferAttribute(new Float32Array(count * 4), 4).setUsage(THREE.DynamicDrawUsage), side = new Float32Array(count), index = [];
  for (let b = 0; b < max; b++) for (let i = 0; i < points - 1; i++) { const a = (b * points + i) * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  for (let i = 0; i < count; i++) side[i] = i % 2 ? 1 : -1;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', position); geometry.setAttribute('aTint', color); geometry.setAttribute('aSide', new THREE.BufferAttribute(side, 1)); geometry.setIndex(index);
  const material = new THREE.ShaderMaterial({
    vertexShader: 'attribute vec4 aTint; attribute float aSide; varying vec4 vT; varying float vS; void main(){ vT = aTint; vS = aSide; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec4 vT; varying float vS; void main(){ float e = 1.0 - abs(vS), core = smoothstep(0.62, 0.86, e); vec3 c = vT.rgb * (pow(e, 1.8) * 1.5) + vec3(2.6) * core; float a = vT.a; if (a < 0.004) discard; gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
      gl_FragColor = vec4(gl_FragColor.rgb * a, 0.0); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true,
  });
  const mesh = new THREE.Mesh(geometry, material); mesh.frustumCulled = false; mesh.renderOrder = 9; mesh.name = 'fx bolts'; mesh.userData.noMerge = true; mesh.raycast = () => {};
  scene.add(mesh);
  const pool = Array.from({ length: max }, () => ({ on: false, ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0, width: 0.1, wild: 0.3, color: new THREE.Color(), life: 0.2, age: 0, seed: 0, tick: -1, off: new Float32Array(points * 2) }));
  const v = new THREE.Vector3(), d = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), c = new THREE.Vector3();
  let next = 0;
  return {
    /** wild = sideways jumps as a share of the length, 0 = straight beam. life in seconds, 0 = this frame only */
    add(ax, ay, az, bx, by, bz, { color: tint, width = 0.12, wild = 0.16, life = 0.16 }) {
      const b = pool[next]; next = (next + 1) % max;
      Object.assign(b, { on: true, ax, ay, az, bx, by, bz, width, wild, life, age: 0, tick: -1, seed: Math.random() * 100 });
      b.color.set(tint);
      return b;
    },
    update(dt, camera) {
      const P = position.array, C = color.array;
      let any = false;
      for (let n = 0; n < max; n++) {
        const b = pool[n], base = n * points * 2;
        if (b.on && b.age > b.life) b.on = false;
        if (!b.on) { for (let i = 0; i < points * 2; i++) C[(base + i) * 4 + 3] = 0, P[(base + i) * 3] = P[(base + i) * 3 + 1] = P[(base + i) * 3 + 2] = 0; continue; }
        any = true;
        const tick = Math.floor(b.age * 22);
        if (tick !== b.tick) { b.tick = tick; for (let i = 0; i < points * 2; i++) b.off[i] = Math.random() * 2 - 1; }
        d.set(b.bx - b.ax, b.by - b.ay, b.bz - b.az);
        const long = d.length() || 0.01, k = b.life > 0 ? 1 - b.age / b.life : 1;
        d.multiplyScalar(1 / long);
        c.copy(camera.position).sub(v.set(b.ax, b.ay, b.az));
        u.crossVectors(d, c).normalize(); w.crossVectors(d, u);
        for (let i = 0; i < points; i++) {
          const t = i / (points - 1), env = Math.sin(Math.PI * Math.min(1, t * 1.02)) * b.wild * Math.min(long, 5), x = b.off[i * 2] * env, y = b.off[i * 2 + 1] * env * 0.5;
          v.set(b.ax, b.ay, b.az).addScaledVector(d, long * t).addScaledVector(u, x).addScaledVector(w, y);
          const wd = b.width * (0.55 + 0.45 * k) * (0.7 + 0.3 * Math.abs(b.off[i * 2]));
          for (let s = 0; s < 2; s++) { const o = base + i * 2 + s, sg = s ? wd : -wd; P[o * 3] = v.x + u.x * sg; P[o * 3 + 1] = v.y + u.y * sg; P[o * 3 + 2] = v.z + u.z * sg; C[o * 4] = b.color.r; C[o * 4 + 1] = b.color.g; C[o * 4 + 2] = b.color.b; C[o * 4 + 3] = Math.min(1, k * 1.6); }
        }
        b.age += dt;
        if (b.life <= 0) b.on = false;
      }
      mesh.visible = any;
      if (any) position.needsUpdate = color.needsUpdate = true;
    },
    clear() { for (const b of pool) b.on = false; },
    dispose() { mesh.removeFromParent(); geometry.dispose(); material.dispose(); },
  };
}
export { mergeParts };
