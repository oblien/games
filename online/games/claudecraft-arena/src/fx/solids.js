// Small solid things that need a real body: ice crystals, rock spikes, chunks, coins, the thrown shield, the hammer of light, the frost lance.
// One draw call: all shapes lie in one geometry, every copy shows only the triangles of its own shape.
import * as THREE from 'three';
import { HEAD, instanced, TAIL, VERT } from './batches.js';

export const SOLID = { crystal: 0, spike: 1, chunk: 2, coin: 3, shield: 4, hammer: 5, shell: 6 };
const LOOK = { rock: 0, ice: 1, metal: 2, light: 3 };
const TAU = Math.PI * 2, rnd = Math.random, between = (a, b) => a + (b - a) * rnd(), spread = (e) => (rnd() * 2 - 1) * e;

/** Triangles of all shapes, without shared corners. id tells which shape a corner belongs to */
function shapes() {
  const pos = [], id = [], tri = (k, ...p) => {
    for (const q of p) pos.push(...q), id.push(k);
  };
  const strip = (k, a, b) => {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      tri(k, a[i], b[i], a[j]);
      tri(k, a[j], b[i], b[j]);
    }
  };
  const fan = (k, ring, tip) => ring.forEach((p, i) => tri(k, p, tip, ring[(i + 1) % ring.length]));
  const circle = (n, r, y, squash = 1, turn = 0) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU + turn) * r, y, Math.sin((i / n) * TAU + turn) * r * squash]);
  // crystal: foot at 0, tip at 1
  const low = circle(6, 0.12, 0, 0.8), mid = circle(6, 0.2, 0.3, 0.8, 0.2), high = circle(6, 0.15, 0.72, 0.8, 0.35);
  strip(0, low, mid); strip(0, mid, high); fan(0, high, [0.03, 1, 0.02]);
  // spike of rock, bent
  const foot = circle(5, 0.34, -0.1), waist = circle(5, 0.23, 0.38, 0.9, 0.35).map(([x, y, z], i) => [x + 0.04, y + (i % 2) * 0.08, z]);
  strip(1, foot, waist); fan(1, waist, [0.14, 1, 0.05]);
  // chunk
  const ico = new THREE.IcosahedronGeometry(0.5, 0).attributes.position, seen = new Map();
  for (let i = 0; i < ico.count; i += 3) {
    const p = [0, 1, 2].map((j) => {
      const v = [ico.getX(i + j), ico.getY(i + j), ico.getZ(i + j)], key = v.map((x) => x.toFixed(2)).join();
      if (!seen.has(key)) seen.set(key, 0.75 + ((seen.size * 7) % 5) * 0.1);
      return v.map((x, a) => x * seen.get(key) * [1, 0.8, 0.9][a]);
    });
    tri(2, ...p);
  }
  // coin, axis z
  const flat = (p) => p.map(([x, y, z]) => [x, z, y]);
  const front = flat(circle(12, 0.5, 0.07)), back = flat(circle(12, 0.5, -0.07));
  strip(3, front, back); fan(3, front, [0, 0, 0.09]); fan(3, back, [0, 0, -0.09]);
  // round shield with a boss, axis y
  const rim = circle(12, 0.5, 0), inner = circle(12, 0.4, 0.06), boss = circle(12, 0.15, 0.09), under = circle(12, 0.46, -0.04);
  strip(4, under, rim); strip(4, rim, inner); strip(4, inner, boss); fan(4, boss, [0, 0.19, 0]); fan(4, under, [0, 0, 0]);
  // hammer: grip at 0, head at the top, strikes along x
  const box = (k, x0, x1, y0, y1, z0, z1, c = 0) => {
    const r = (x, d) => [[x, y0 + d, z0], [x, y0, z0 + d], [x, y0, z1 - d], [x, y0 + d, z1], [x, y1 - d, z1], [x, y1, z1 - d], [x, y1, z0 + d], [x, y1 - d, z0]];
    const a = r(x0, c), b = r(x1, c);
    strip(k, a, b); fan(k, a, [x0, (y0 + y1) / 2, (z0 + z1) / 2]); fan(k, b, [x1, (y0 + y1) / 2, (z0 + z1) / 2]);
  };
  box(5, -0.035, 0.035, 0, 0.72, -0.035, 0.035, 0.01);
  box(5, -0.3, 0.3, 0.68, 1, -0.17, 0.17, 0.05);
  box(5, -0.36, -0.28, 0.65, 1.03, -0.2, 0.2, 0.06);
  box(5, 0.28, 0.36, 0.65, 1.03, -0.2, 0.2, 0.06);
  // half an egg shell
  const cup = circle(8, 0.3, 0.16).map(([x, y, z], i) => [x, y + (i % 2) * 0.1, z]), belly = circle(8, 0.26, -0.08);
  strip(6, belly, cup); fan(6, belly, [0, -0.24, 0]);
  return { pos, id };
}

const STRIDE = 16;
export function createSolids(scene, shared, { cap = 110 } = {}) {
  const { pos, id } = shapes(), base = new THREE.BufferGeometry();
  base.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  base.setAttribute('aShape', new THREE.Float32BufferAttribute(id, 1));
  const f = new Float32Array(cap * STRIDE), buffer = new THREE.InstancedInterleavedBuffer(f, STRIDE, 1).setUsage(THREE.DynamicDrawUsage);
  const mat = new THREE.ShaderMaterial({
    name: 'fx solids', side: THREE.DoubleSide, uniforms: { ...shared.uniforms },
    vertexShader: /* glsl */ `${VERT}
    attribute float aShape; attribute vec4 i0, i1, i2, i3;
    varying vec3 vW, vP; varying vec4 vC; varying float vH;
    void main(){
      vC = i3; vW = vec3(0.0); vP = position; vH = position.y;
      if (abs(aShape - floor(i0.w)) > 0.5) { gl_Position = GONE; return; }
      vec3 p = position * i2.xyz, q = i1.xyz;
      p += 2.0 * cross(q, cross(q, p) + i1.w * p);
      vW = p + i0.xyz; vC.a = i2.w;
      vC.rgb = i3.rgb; vH = position.y + fract(i0.w) * 0.0;
      gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
    }`,
    fragmentShader: /* glsl */ `${HEAD}
    varying vec3 vW, vP; varying vec4 vC; varying float vH;
    void main(){
      vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), v = normalize(cameraPosition - vW);
      if (dot(n, v) < 0.0) n = -n;
      float look = floor(vC.a), k = fract(vC.a) * 2.0, sun = max(dot(n, uSun), 0.0), rim = pow(1.0 - max(dot(n, v), 0.0), 2.0), shine = pow(max(dot(reflect(-uSun, n), v), 0.0), 24.0);
      vec3 sky = mix(vec3(0.34, 0.25, 0.19), vec3(0.5, 0.56, 0.62), n.y * 0.5 + 0.5), c = vC.rgb;
      if (look < 0.5) c = c * (sun * vec3(1.9, 1.6, 1.25) + sky * 0.8) * uLight + vec3(2.6, 0.55, 0.05) * k * smoothstep(0.35, -0.1, vH);
      else if (look < 1.5) c = c * (0.3 + sun * 0.75 + sky * 0.55) + vec3(0.5, 0.9, 1.3) * rim * 1.1 + vec3(1.6) * shine + c * k * 1.6 + vec3(0.02, 0.1, 0.28) * smoothstep(0.7, 0.0, vH);
      else if (look < 2.5) c = c * (sun * 1.5 + sky * 0.7) * mix(uLight, 1.0, 0.5) + vec3(2.2, 1.9, 1.5) * shine + c * (rim * 0.8 + k * 1.5);
      else {
        // The hammer of light: dark gold faces, edges like white-hot wire. second = distance to the nearest edge of the head
        vec3 h = abs(vec3(vP.x, vP.y - 0.84, vP.z)), d = (h.x > 0.275 ? vec3(0.36, 0.19, 0.2) : vec3(0.3, 0.16, 0.17)) - h;
        float second = max(min(d.x, d.y), min(max(d.x, d.y), d.z)), wire = vP.y > 0.64 ? smoothstep(0.045, 0.012, second) : 0.55 + rim * 0.5;
        float face = 0.5 + 0.5 * dot(n, normalize(uSun + v * 0.5)), flow = texture2D(uNoise, vP.xy * 0.9 + vec2(vP.z, -uNow * 0.35)).b;
        c = mix(c * (0.3 + face * 0.55 + flow * 0.35), vec3(1.65, 1.3, 0.62), wire) * (0.35 + k * 0.7);
      }
      gl_FragColor = vec4(c, 1.0);${TAIL}
    }`,
  });
  const g = instanced(base, buffer, 4, 0), mesh = new THREE.Mesh(g, mat);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  Object.assign(mesh, { name: 'fx solids', frustumCulled: false, castShadow: false, receiveShadow: false, visible: false, matrixAutoUpdate: false });
  scene.add(mesh);

  const make = () => ({ on: false, shape: 0, look: 0, glow: 0, mode: '', t: 0, life: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 14, bounce: 0.35, sx: 1, sy: 1, sz: 1, slot: -1, q: new THREE.Quaternion(), spin: new THREE.Vector3(), rate: 0, rgb: [1, 1, 1], rise: 0.12, sink: 0.35, hx: 0, hy: 0, hz: 0 });
  const items = Array.from({ length: cap }, make), turn = new THREE.Quaternion(), axis = new THREE.Vector3(), euler = new THREE.Euler();
  let n = 0;
  function free() {
    let best = items[0], most = -1;
    for (const s of items) {
      if (!s.on) return s;
      const e = s.t / s.life;
      if (e > most) (most = e), (best = s);
    }
    return best;
  }
  function start(shape, look, rgb, life, delay = 0, glow = 0) {
    const s = free();
    Object.assign(s, { on: true, shape: SOLID[shape], look: LOOK[look], life, t: -delay, glow, slot: -1, mode: 'still', vx: 0, vy: 0, vz: 0, rate: 0, g: 14, bounce: 0.35 });
    s.rgb[0] = rgb[0]; s.rgb[1] = rgb[1]; s.rgb[2] = rgb[2];
    s.q.identity();
    return s;
  }
  const row = (shape, look, glow, x, y, z, q, sx, sy, sz, rgb, bright = 1) => {
    if (n >= cap) return;
    const o = n++ * STRIDE;
    f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = shape + 0.25; f[o + 4] = q.x; f[o + 5] = q.y; f[o + 6] = q.z; f[o + 7] = q.w;
    f[o + 8] = sx; f[o + 9] = sy; f[o + 10] = sz; f[o + 11] = look + Math.min(0.49, Math.max(0, glow) * 0.49); f[o + 12] = rgb[0] * bright; f[o + 13] = rgb[1] * bright; f[o + 14] = rgb[2] * bright; f[o + 15] = 0;
  };
  return {
    mesh, f, items,
    get count() {
      return n;
    },
    /** Grows out of the ground at x, z leaning by `tilt` towards yaw, stays, sinks again. Sizes in metres */
    erupt(shape, look, rgb, x, y, z, tall, wide, { yaw = rnd() * TAU, tilt = 0, life = 1, delay = 0, rise = 0.1, sink = 0.35, glow = 0, slot = -1 } = NONE) {
      const s = start(shape, look, rgb, life, delay, glow);
      Object.assign(s, { mode: 'erupt', x, y, z, sx: wide, sy: tall, sz: wide, rise, sink, slot });
      s.q.setFromEuler(euler.set(0, rnd() * TAU, 0));
      s.q.premultiply(turn.setFromAxisAngle(axis.set(Math.cos(yaw), 0, -Math.sin(yaw)), tilt));
      return s;
    },
    /** Flies in an arc, tumbles, bounces, shrinks */
    fly(shape, look, rgb, x, y, z, vx, vy, vz, size, { life = 0.9, delay = 0, g: pull = 14, spin = 9, bounce = 0.35, glow = 0, stretch = 1 } = NONE) {
      const s = start(shape, look, rgb, life, delay, glow);
      Object.assign(s, { mode: 'fly', x, y, z, vx, vy, vz, sx: size, sy: size * stretch, sz: size, g: pull, bounce, rate: spin });
      s.spin.set(spread(1), spread(1), spread(1)).normalize();
      s.q.setFromEuler(euler.set(rnd() * TAU, rnd() * TAU, 0));
      return s;
    },
    /** One solid for this frame only. q: THREE.Quaternion */
    live: (shape, look, rgb, x, y, z, q, sx, sy, sz, glow = 0, bright = 1) => row(SOLID[shape], LOOK[look], glow, x, y, z, q, sx, sy, sz, rgb, bright),
    begin: () => (n = 0),
    /** place(slot, axis) fills in where a body stands, for things that stick to it */
    update(dt, place) {
      for (const s of items) {
        if (!s.on) continue;
        s.t += dt;
        if (s.t < 0) continue;
        if (s.t >= s.life) {
          s.on = false;
          continue;
        }
        let k = 1, x = s.x, y = s.y, z = s.z;
        if (s.mode === 'erupt') {
          const up = Math.min(1, s.t / s.rise), down = Math.min(1, (s.life - s.t) / s.sink);
          k = (1 - (1 - up) ** 3) * (1 + 0.18 * Math.sin(Math.PI * Math.min(1, up))) * (down < 1 ? down * down * (3 - 2 * down) : 1);
          if (s.slot >= 0 && place) {
            const at = place(s.slot);
            x += at.x; y += at.y; z += at.z;
          }
        } else if (s.mode === 'fly') {
          s.vy -= s.g * dt;
          s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
          if (s.y < 0.05 && s.vy < 0) (s.y = 0.05), (s.vy *= -s.bounce), (s.vx *= 0.6), (s.vz *= 0.6), (s.rate *= 0.5);
          s.q.premultiply(turn.setFromAxisAngle(s.spin, s.rate * dt));
          const left = (s.life - s.t) / 0.25;
          k = left < 1 ? left : 1;
          x = s.x; y = s.y; z = s.z;
        }
        row(s.shape, s.look, s.glow * Math.max(0, 1 - s.t / Math.max(0.3, s.life * 0.7)), x, y, z, s.q, s.sx * (s.mode === 'erupt' ? Math.min(1, k * 1.3) : k), s.sy * k, s.sz * (s.mode === 'erupt' ? Math.min(1, k * 1.3) : k), s.rgb);
      }
    },
    flush() {
      mesh.visible = n > 0;
      g.instanceCount = n;
      if (!n) return;
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, n * STRIDE);
      buffer.needsUpdate = true;
    },
    clear() {
      for (const s of items) s.on = false;
    },
  };
}
const NONE = Object.freeze({});
