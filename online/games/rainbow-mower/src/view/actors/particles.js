// All particles of the match in one draw call. A particle is written once when it is born, its way is computed in the vertex shader.
//   const p = createParticles(scene, uniforms, 1600);
//   p.spray(R.straw, 12, x, y, z, { color, dir: [0, 1, 0], power: 1.2 }); p.update(dt);
// Two things the shared system does not have: pictures with an ink line, and particles that fly home to a mower (coins).
import * as THREE from 'three';
import { COLUMNS, ROWS, SPRITE, paintSprites } from './sprites.js';

const STRIDE = 24, WHITE = new THREE.Color('#ffffff');
const range = (v) => (Array.isArray(v) ? v : [v, v]);
const pick = (r) => r[0] + (r[1] - r[0]) * Math.random();

/**
 * One kind of particle. Pairs are random ranges. life s, speed m/s, cone: radians around the direction (3.2 is a ball), gravity m/s²,
 * size m, grow: last size / first size, spin rad/s, light 0 paint .. 1 light, tumble: turns like a card, stretch: longer when fast,
 * flat: lies on the ground, floor: metres where it comes to rest, fade: goes away by fading instead of shrinking, spread: metres around the start
 */
export function kind({ sprite, life = 0.6, speed = 1, cone = 3.2, gravity = 0, drag = 1, size = 0.3, grow = 1, spin = 0, light = 0, tumble = 0, stretch = 0, flat = false, floor = -1e4, fade = false, spread = 0, alpha = 1, colors = null, upright = false, flutter = 0 }) {
  return { cell: SPRITE[sprite] ?? 0, life: range(life), speed: range(speed), cos: Math.cos(Math.min(Math.PI, cone)), gravity, drag: Math.max(0.3, drag), size: range(size), grow, spin: range(spin), light, tumble, shape: flat ? -1 : stretch, floor, fade: fade ? 1 : 0, spread, alpha, colors: colors?.map((c) => new THREE.Color(c)) ?? null, upright, flutter };
}

/**
 * @param {THREE.Scene} scene @param {{uTint:{value:THREE.Color}}} shared uniforms of the stage
 * @param {number} max size of the buffer. limit(n) uses less of it
 */
export function createParticles(scene, { uTint }, max = 1600) {
  const data = new Float32Array(max * STRIDE), buffer = new THREE.InstancedInterleavedBuffer(data, STRIDE, 1).setUsage(THREE.DynamicDrawUsage), geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)).setIndex([0, 1, 2, 0, 2, 3]);
  ['aPos', 'aVel', 'aSize', 'aPhys', 'aFx', 'aTint'].forEach((name, i) => geometry.setAttribute(name, new THREE.InterleavedBufferAttribute(buffer, 4, i * 4)));
  geometry.instanceCount = 0;
  const homes = Array.from({ length: 8 }, () => new THREE.Vector3()), map = paintSprites(), uNow = { value: 0 };
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { uNow, uMap: { value: map }, uHome: { value: homes }, uTint: uTint ?? { value: WHITE } },
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, premultipliedAlpha: true,
    vertexShader: /* glsl */ `
      attribute vec4 aPos, aVel, aSize, aPhys, aFx, aTint; // place + birth, speed + life, size first and last + turn + spin, gravity + drag + cell + shape, light + tumble + floor + home, colour + alpha (minus: fades)
      uniform float uNow; uniform vec3 uHome[8]; uniform vec3 uTint;
      varying vec2 vUv; varying vec4 vTint; varying float vLight;
      void main(){
        float age = uNow - aPos.w, u = age / aVel.w;
        if (age < 0.0 || u >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float k = aPhys.y, e = exp(-k * age), run = (1.0 - e) / k;
        vec3 p = aPos.xyz + aVel.xyz * run, v = aVel.xyz * e;
        p.y -= aPhys.x * (age - run) / k;
        v.y -= aPhys.x * run;
        float card = fract(aFx.y) * 10.0, sway = floor(aFx.y) * 0.1;
        p.xz += sway * vec2(sin(age * 3.3 + aSize.z * 7.0), cos(age * 2.6 + aSize.z * 5.0)) * min(age, 1.0);
        bool landed = p.y <= aFx.z;
        p.y = max(p.y, aFx.z);
        if (aFx.w > 0.5) { float q = smoothstep(0.3, 1.0, u); p = mix(p, uHome[int(aFx.w - 0.5)], q * q); landed = false; }
        bool fades = aTint.a < 0.0;
        float size = mix(aSize.x, aSize.y, 1.0 - (1.0 - u) * (1.0 - u)) * min(1.0, 0.3 + age * 18.0);
        if (!fades) size *= 1.0 - smoothstep(0.72, 1.0, u);
        float turn = aSize.z + (landed ? 0.0 : aSize.w * age), c = cos(turn), s = sin(turn);
        vec2 q = position.xy * size, r = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
        vec4 mv;
        if (aPhys.w < -0.5 || landed) mv = viewMatrix * vec4(p + vec3(r.x, 0.04, r.y), 1.0);
        else {
          mv = viewMatrix * vec4(p, 1.0);
          if (aPhys.w > 0.0) {
            vec2 d = (viewMatrix * vec4(v, 0.0)).xy; float fast = length(d);
            d = fast > 0.001 ? d / fast : vec2(0.0, 1.0);
            mv.xy += d * q.x * (1.0 + fast * aPhys.w / max(size, 0.01)) + vec2(-d.y, d.x) * q.y;
          } else {
            float face = card > 0.0 ? cos(age * card + aSize.z * 3.0) : 1.0;
            q.x *= face;
            mv.xy += vec2(q.x * c - q.y * s, q.x * s + q.y * c);
          }
        }
        gl_Position = projectionMatrix * mv;
        // Towards the camera in depth only, so grass and ground do not cut the pictures in half.
        vec4 nearer = projectionMatrix * vec4(mv.xy, mv.z + (aPhys.w < -0.5 || landed ? 0.35 : min(0.4 + size, 2.5)), 1.0);
        if (nearer.w > 0.0) gl_Position.z = max(nearer.z / nearer.w, -0.999) * gl_Position.w;
        float a = abs(aTint.a) * (fades ? 1.0 - smoothstep(0.35, 1.0, u) : 1.0);
        vTint = vec4(aTint.rgb * mix(uTint, vec3(1.0), aFx.x), a);
        vLight = aFx.x;
        vUv = (vec2(mod(aPhys.z, ${COLUMNS}.0), ${ROWS - 1}.0 - floor(aPhys.z / ${COLUMNS}.0)) + position.xy + 0.5) / vec2(${COLUMNS}.0, ${ROWS}.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; varying vec2 vUv; varying vec4 vTint; varying float vLight;
      void main(){
        vec4 t = texture2D(uMap, vUv);
        float a = t.a * vTint.a;
        if (a < 0.01) discard;
        gl_FragColor = vec4(t.rgb * vTint.rgb, 1.0);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1.0 - vLight));
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'particles';
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  mesh.visible = false;
  scene.add(mesh);
  let now = 0, head = 0, used = 0, dead = 0, wrote = 0, from = 0, limit = max, density = 1;
  const UP = [0, 1, 0], NONE = {};

  /**
   * @param {ReturnType<typeof kind>} k @param {number} n how many, less on slow devices. Fractions count as a chance
   * @param {{color?:THREE.Color|null, colors?:THREE.Color[]|null, dir?:number[], power?:number, size?:number, spread?:number, home?:number, wait?:number, step?:number, exact?:boolean, floor?:number, life?:number, drift?:number[]|null}} [o]
   *   dir: unit vector. home: slot it flies to, wait: seconds before the first, step: seconds between two, drift: added speed. Objects can be reused
   */
  function spray(k, n, x, y, z, o = NONE) {
    let count = o.exact ? n : n * density;
    count = Math.floor(count) + (Math.random() < count % 1 ? 1 : 0);
    const dir = o.dir ?? UP, power = o.power ?? 1, scale = o.size ?? 1, spread = o.spread ?? k.spread, home = o.home ?? -1, drift = o.drift ?? null;
    // Two axes across the direction
    const flat = Math.abs(dir[1]) > 0.98, l = flat ? 1 : Math.hypot(dir[0], dir[2]), ax = flat ? 1 : dir[2] / l, az = flat ? 0 : -dir[0] / l, bx = dir[1] * az, by = dir[2] * ax - dir[0] * az, bz = -dir[1] * ax;
    for (let i = 0; i < count; i++) {
      const c = 1 - Math.random() * (1 - k.cos), s = Math.sqrt(Math.max(0, 1 - c * c)), a = Math.random() * 6.2832, ca = Math.cos(a) * s, sa = Math.sin(a) * s, v = pick(k.speed) * power, life = pick(k.life) * (o.life ?? 1), size = pick(k.size) * scale;
      const r = spread ? Math.sqrt(Math.random()) * spread : 0, b = Math.random() * 6.2832, tint = o.colors ? o.colors[(Math.random() * o.colors.length) | 0] : o.color ?? (k.colors ? k.colors[(Math.random() * k.colors.length) | 0] : WHITE), at = head * STRIDE, wait = (o.wait ?? 0) + (o.step ?? 0) * i;
      data[at] = x + Math.cos(b) * r; data[at + 1] = y; data[at + 2] = z + Math.sin(b) * r; data[at + 3] = now + wait;
      data[at + 4] = (dir[0] * c + ax * ca + bx * sa) * v + (drift ? drift[0] : 0); data[at + 5] = (dir[1] * c + by * sa) * v + (drift ? drift[1] : 0); data[at + 6] = (dir[2] * c + az * ca + bz * sa) * v + (drift ? drift[2] : 0); data[at + 7] = life;
      data[at + 8] = size; data[at + 9] = size * k.grow; data[at + 10] = k.upright ? (Math.random() - 0.5) * 0.5 : Math.random() * 6.2832; data[at + 11] = pick(k.spin) * (Math.random() < 0.5 ? -1 : 1);
      data[at + 12] = k.gravity; data[at + 13] = k.drag; data[at + 14] = k.cell; data[at + 15] = k.shape;
      data[at + 16] = k.light; data[at + 17] = Math.min(0.99, k.tumble * 0.1) + Math.floor(k.flutter * 10); data[at + 18] = o.floor ?? k.floor; data[at + 19] = home + 1;
      data[at + 20] = tint.r; data[at + 21] = tint.g; data[at + 22] = tint.b; data[at + 23] = k.fade ? -k.alpha : k.alpha;
      if (!wrote) from = head;
      wrote++;
      head = (head + 1) % limit;
      used = Math.max(used, head || limit);
      dead = Math.max(dead, now + wait + life);
    }
    if (count > 0) mesh.visible = true;
  }
  return {
    mesh, spray,
    /** Where particles with `home` end: a point per slot. */
    home: (slot, x, y, z) => homes[slot].set(x, y, z),
    update(dt) {
      now += dt;
      if (now > dead && !wrote) {
        head = used = 0;
        mesh.visible = false;
        if (now > 300) now = dead = 0; // keep the numbers small
      }
      geometry.instanceCount = used;
      uNow.value = now;
      if (!wrote) return;
      buffer.clearUpdateRanges();
      if (from + wrote > limit) buffer.addUpdateRange(0, used * STRIDE);
      else buffer.addUpdateRange(from * STRIDE, wrote * STRIDE);
      buffer.needsUpdate = true;
      wrote = 0;
    },
    clear() {
      for (let i = 0; i < used; i++) data[i * STRIDE + 7] = 0.0001;
      buffer.clearUpdateRanges();
      buffer.needsUpdate = true;
      dead = now;
    },
    /** How many at once, and the share of each burst. */
    limit(n, share = 1) {
      limit = Math.max(50, Math.min(max, Math.round(n)));
      if (head >= limit) head = 0;
      density = share;
    },
    get density() { return density; },
    count: () => used,
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
      map?.dispose();
    },
  };
}
