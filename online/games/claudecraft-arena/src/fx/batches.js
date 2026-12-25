// The seven draw calls of all effects: sprites, puffs, decals, signs, ribbons, shells, solids.
//
// Particles are written once when they are born, the graphics card moves them (`uNow`). Signs, ribbons, solids and the "live" part of the sprites are
// rewritten every frame. All buffers have a fixed size and are made once: nothing is allocated during a fight.
// Sampling of the sheets and the blending (premultiplied, `add` 0 = paint, 1 = light) follow the captured effects.
import * as THREE from 'three';
import { R, RAMP_STOPS, T } from './colors.js';

export const ANCHORS = 48;
const TAU = Math.PI * 2;
const rnd = Math.random, between = (a, b) => a + (b - a) * rnd(), spread = (e) => (rnd() * 2 - 1) * e;
const BLEND = {
  transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
};

/** Uniforms every effect material shares */
export function createShared() {
  // w = 1 hides whatever hangs on an anchor (a new Vector4 has w = 1). Anchor 0 is the world itself and always visible
  const anchors = Array.from({ length: ANCHORS }, () => new THREE.Vector4(0, 0, 0, 0));
  return {
    anchors,
    uniforms: {
      uNow: { value: 0 }, uAnchor: { value: anchors }, uRamp: { value: RAMP_STOPS }, uSun: { value: new THREE.Vector3(-0.6, 0.62, -0.5).normalize() }, uLight: { value: 1 },
      uShapes: { value: null }, uPuff: { value: null }, uGround: { value: null }, uCircles: { value: null }, uNoise: { value: null },
    },
  };
}

export const HEAD = /* glsl */ `
  #define TAU 6.2831853
  uniform float uNow; uniform float uLight; uniform vec3 uSun; uniform sampler2D uNoise;`;
export const VERT = /* glsl */ `${HEAD}
  uniform vec4 uAnchor[${ANCHORS}]; uniform vec3 uRamp[${RAMP_STOPS.length / 3}];
  vec3 stop(float id, int k){ return uRamp[int(id + 0.5) * 3 + k]; }
  const vec4 GONE = vec4(2.0, 2.0, 2.0, 1.0);
  // Way of a particle: drag, gravity, one bounce, a turn around its anchor, a little unrest
  vec3 travel(vec3 p, vec3 v, float t, float g, float drag, float swirl, float turb, float seed, float bounce, float floorY){
    float k = max(drag, 0.15), s = (1.0 - exp(-k * t)) / k;
    vec3 d = p + v * s;
    d.y -= g * (t - s) / k;
    if (bounce > 0.0 && d.y < floorY) d.y = floorY + (floorY - d.y) * bounce * exp(-1.6 * (t - s));
    float a = swirl * t, c = cos(a), n = sin(a);
    d = vec3(d.x * c - d.z * n, d.y, d.x * n + d.z * c);
    return d + vec3(sin(t * 3.1 + seed * 6.28) - sin(seed * 6.28), (sin(t * 2.3 + seed * 17.0) - sin(seed * 17.0)) * 0.5, cos(t * 2.7 + seed * 11.0) - cos(seed * 11.0)) * turb;
  }
  vec4 lift(vec3 world, float towards){ // draws a flat thing a little nearer, so bumps of the floor do not eat it
    vec4 view = viewMatrix * vec4(world, 1.0), clip = projectionMatrix * view, near = projectionMatrix * vec4(view.xyz * (1.0 - towards / max(length(view.xyz), 1.0)), 1.0);
    clip.z = near.z / near.w * clip.w;
    return clip;
  }`;
export const FRAG = /* glsl */ `${HEAD}
  vec3 rampMix(vec3 a, vec3 b, vec3 c, float t){ return mix(mix(a, b, smoothstep(0.04, 0.46, t)), c, smoothstep(0.55, 0.98, t)); }`;
export const TAIL = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;

export function material(shared, name, vertexShader, fragmentShader, extra = {}) {
  const m = new THREE.ShaderMaterial({ ...BLEND, name: 'fx ' + name, uniforms: { ...shared.uniforms }, vertexShader, fragmentShader, ...extra });
  return m;
}
export function mesh(scene, geometry, mat, name, order) {
  const m = new THREE.Mesh(geometry, mat);
  Object.assign(m, { name: 'fx ' + name, frustumCulled: false, renderOrder: order, castShadow: false, receiveShadow: false, visible: false, matrixAutoUpdate: false });
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  scene.add(m);
  return m;
}
export function instanced(base, buffer, rows, cap) {
  const g = new THREE.InstancedBufferGeometry();
  if (base.index) g.setIndex(base.index);
  for (const key in base.attributes) g.setAttribute(key, base.attributes[key]);
  for (let i = 0; i < rows; i++) g.setAttribute('i' + i, new THREE.InterleavedBufferAttribute(buffer, 4, i * 4));
  g.instanceCount = cap;
  return g;
}
function quad() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

/** Ring buffer of particles. The oldest ones are replaced. `live` places at the start are left out of the ring. */
class Pool {
  constructor(scene, mat, { name, cap, rows, order, live = 0, base = quad() }) {
    Object.assign(this, { cap, limit: cap, live, stride: rows * 4, f: new Float32Array(cap * rows * 4), at: live, first: 0, n: 0, until: -1, from: 0, used: 0 });
    this.buffer = new THREE.InstancedInterleavedBuffer(this.f, this.stride, 1).setUsage(THREE.DynamicDrawUsage);
    this.mesh = mesh(scene, instanced(base, this.buffer, rows, cap), mat, name, order);
  }
  /** Most particles alive at once, for quality levels */
  most(limit) {
    this.limit = Math.max(this.live + 8, Math.min(this.cap, Math.round(limit)));
    this.mesh.geometry.instanceCount = this.limit;
    if (this.at >= this.limit) this.at = this.live;
  }
  take(until) {
    if (this.n === 0) this.first = this.at;
    const at = this.at * this.stride;
    if (++this.at >= this.limit) this.at = this.live;
    this.n++;
    if (until > this.until) this.until = until;
    return at;
  }
  flush(now) {
    const { buffer, stride, limit, live, first, n } = this;
    if (n) {
      buffer.clearUpdateRanges();
      const ring = limit - live;
      if (n >= ring) buffer.addUpdateRange(live * stride, ring * stride);
      else if (first + n <= limit) buffer.addUpdateRange(first * stride, n * stride);
      else buffer.addUpdateRange(first * stride, (limit - first) * stride), buffer.addUpdateRange(live * stride, (first + n - limit) * stride);
      if (live && this.used + this.before) buffer.addUpdateRange(0, Math.max(this.used, this.before) * stride);
      buffer.needsUpdate = true;
      this.n = 0;
    } else if (live && this.used + this.before) {
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, Math.max(this.used, this.before) * stride);
      buffer.needsUpdate = true;
    }
    this.before = this.used;
    this.mesh.visible = now < this.until || this.used > 0;
  }
  before = 0;
  clear() {
    this.f.fill(0);
    Object.assign(this, { at: this.live, first: this.live, n: this.limit - this.live, until: -1, used: 0, before: this.live });
  }
  /** Particles alive now, for tests and budgets. born and life are the offsets inside one particle */
  count(now, born = 3, life = 7) {
    let sum = 0;
    for (let i = 0; i < this.limit; i++) {
      const o = i * this.stride, t = now - this.f[o + born];
      if (this.f[o + life] > 0 && t >= 0 && t < this.f[o + life]) sum++;
    }
    return sum;
  }
}

// ---------------------------------------------------------------- sprites

/** One recipe for `sprites.burst`. See recipes.js for all of them. */
const SPRITE = {
  tile: T.halo, ramp: 'impact', life: [0.4, 0.6], s0: [0.1, 0.15], s1: null, sizePow: 2, rot: null, spin: 0, v: [0, 0], vy: [0, 0], g: 0, drag: 0.5, mode: 0, stretch: 0, bright: 1, alpha: 1, add: 0.35, hold: 0.35, soft: false,
  wob: 0, swirl: 0, turb: 0, bounce: 0, fadeIn: 0.03, flick: 0, cool: 0.35, shape: 'sphere', r: [0, 0], cone: 0.4, delay: 0, yr: 0,
};
export const BILL = 0, FAST = 1, FLAT = 2, UPRIGHT = 3, FACING = 4;
export function sprite(row, base = SPRITE) {
  const out = { ...base, ...row };
  if (row.s0 && !row.s1) out.s1 = null;
  out.s1 ??= out.s0;
  out.k1 = out.s1[1] / Math.max(1e-6, out.s0[1]);
  out.rampId = R[out.ramp];
  if (out.rampId === undefined) throw Error('Unknown ramp ' + out.ramp);
  if (!out.tile || out.tile.some((t) => !(t >= 0))) throw Error('Unknown cell in a sprite recipe');
  return out;
}

export function createSprites(scene, shared, { cap = 1300, live = 128 } = {}) {
  const mat = material(
    shared, 'sprites',
    /* glsl */ `${VERT}
    attribute vec4 i0, i1, i2, i3, i4, i5, i6, i7;
    varying vec4 vUv; varying vec4 vA, vB, vC, vD;
    void main(){
      float age = uNow - i0.w, m = age / max(i1.w, 0.001);
      vUv = vA = vB = vC = vD = vec4(0.0);
      if (i1.w <= 0.0 || m < 0.0 || m >= 1.0) { gl_Position = GONE; return; }
      float mode = i5.y;
      vec2 g = position.xy;
      vec3 vel = mode > 3.5 ? vec3(0.0) : i1.xyz;
      vec4 anchor = uAnchor[int(i3.z + 0.5)];
      vec3 p = travel(i0.xyz, vel, age, i3.x, i3.y, i6.x, i6.y, i5.z, i6.z, 0.04) + anchor.xyz;
      float size = mix(i2.x, i2.y, 1.0 - pow(1.0 - m, i7.y)), rot = i2.z + i2.w * age, c = cos(rot), s = sin(rot);
      vec3 to = cameraPosition - p; float dist = max(length(to), 0.001); vec3 view = to / dist;
      vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
      float st = i5.x + 1.0;
      vec2 r = vec2(g.x * c - g.y * s, g.x * s + g.y * c);
      vec3 off;
      if (mode < 0.5) off = right * (g.x * c - g.y * st * s) + up * (g.x * s + g.y * st * c);
      else if (mode < 1.5) {
        float k = max(i3.y, 0.15), e = exp(-k * age);
        vec3 d = i1.xyz * e - vec3(0.0, i3.x * (1.0 - e) / k, 0.0) + vec3(0.0, 1e-4, 0.0);
        float speed = length(d); d /= speed;
        off = normalize(cross(d, view) + 1e-5) * g.x + d * g.y * (i5.x * speed + 1.0);
      }
      else if (mode < 2.5) off = vec3(r.x, 0.0, -r.y);
      else if (mode < 3.5) off = normalize(cross(vec3(0.0, 1.0, 0.0), view)) * g.x + vec3(0.0, g.y * st, 0.0);
      else {
        vec3 n = dot(i1.xyz, i1.xyz) < 1e-6 ? -view : normalize(i1.xyz), t = normalize(cross(abs(n.y) > 0.98 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0), n));
        off = t * r.x + cross(n, t) * r.y * st;
      }
      float soft = step(1.0, i6.w), flick = 1.0 - i7.z * (sin(age * 41.0 + i5.z * 40.0) * 0.5 + 0.5);
      float erode = smoothstep(i5.w, 1.0, m), bright = i4.y * flick;
      float alpha = i4.z * smoothstep(0.5, 1.7, dist) * clamp(m / max(i7.x, 0.001), 0.0, 1.0) * (1.0 - anchor.w);
      vUv = vec4(g.x * 0.5 + 0.5, 0.5 - g.y * 0.5, mod(i3.w, 8.0), floor(i3.w / 8.0));
      vA = vec4(stop(i4.x, 0) * bright, mix(erode, 0.0, soft));
      vB = vec4(stop(i4.x, 1) * bright, alpha * mix(1.0, 1.0 - erode, soft));
      vC = vec4(stop(i4.x, 2) * bright, i4.w);
      vD = vec4(i5.z, i6.w, age, i7.w * m);
      vec3 world = p + off * size;
      gl_Position = mode > 1.5 && mode < 2.5 ? lift(world, 0.16) : projectionMatrix * viewMatrix * vec4(world, 1.0);
    }`,
    /* glsl */ `${FRAG}
    uniform sampler2D uShapes;
    varying vec4 vUv; varying vec4 vA, vB, vC, vD;
    void main(){
      float soft = step(1.0, vD.y), wob = soft > 0.5 ? 0.0 : vD.y;
      vec2 uv = vUv.xy;
      vec3 n = texture2D(uNoise, uv * 0.55 + vec2(vD.x * 7.3, vD.x * 3.1 + vD.z * 0.55)).rgb;
      vec2 at = clamp(uv + (n.rg - 0.5) * wob * vec2(1.0, 0.6) * (1.25 - uv.y), 0.015, 0.985);
      vec4 a = texture2D(uShapes, (at + vUv.zw) / vec2(8.0, 12.0));
      // The sheet is compressed: a few grey levels of noise must not draw the outline of the cell
      vec2 rim = min(uv, 1.0 - uv);
      a.r *= smoothstep(0.0, 0.05, min(rim.x, rim.y));
      float s = a.r - 0.055 - vA.w * (n.r * 0.75 + 0.35);
      float c = (soft > 0.5 ? a.r : smoothstep(0.0, 0.08, s)) * vB.w;
      if (c < 0.002) discard;
      float heat = clamp(s * 0.75 + (a.g - 0.45) * 0.85 + 0.12 - vD.w, 0.0, 1.0);
      vec3 h = rampMix(vA.rgb, vB.rgb, vC.rgb, soft > 0.5 ? a.r * 0.6 : heat);
      gl_FragColor = vec4(h * c, c * (1.0 - vC.w));${TAIL}
    }`,
  );
  const pool = new Pool(scene, mat, { name: 'sprites', cap, rows: 8, order: 16, live });
  const f = pool.f;
  let now = 0;
  const write = (o, x, y, z, born, vx, vy, vz, life, s0, s1, rot, spin, g, drag, anchor, tile, ramp, bright, alpha, add, stretch, mode, seed, hold, swirl, turb, bounce, wob, fadeIn, pow, flick, cool) => {
    f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = born; f[o + 4] = vx; f[o + 5] = vy; f[o + 6] = vz; f[o + 7] = life;
    f[o + 8] = s0; f[o + 9] = s1; f[o + 10] = rot; f[o + 11] = spin; f[o + 12] = g; f[o + 13] = drag; f[o + 14] = anchor; f[o + 15] = tile;
    f[o + 16] = ramp; f[o + 17] = bright; f[o + 18] = alpha; f[o + 19] = add; f[o + 20] = stretch; f[o + 21] = mode; f[o + 22] = seed; f[o + 23] = hold;
    f[o + 24] = swirl; f[o + 25] = turb; f[o + 26] = bounce; f[o + 27] = wob; f[o + 28] = fadeIn; f[o + 29] = pow; f[o + 30] = flick; f[o + 31] = cool;
  };
  const api = {
    pool,
    density: 1,
    /** One particle. ramp -1 = the recipe's */
    put(e, x, y, z, vx, vy, vz, size = 1, anchor = 0, delay = 0, ramp = -1, life = 1, alpha = 1) {
      const long = between(e.life[0], e.life[1]) * life, born = now + delay + e.delay * rnd(), s = between(e.s0[0], e.s0[1]) * size;
      write(
        pool.take(born + long), x, y, z, born, vx, vy, vz, long, s, s * e.k1, e.rot === null ? rnd() * TAU : e.rot, e.spin ? spread(e.spin) : 0, e.g, e.drag, anchor, e.tile[(rnd() * e.tile.length) | 0],
        ramp >= 0 ? ramp : e.rampId, e.bright, e.alpha * alpha, e.add, e.stretch, e.mode, rnd(), e.hold, e.swirl, e.turb, e.bounce, e.soft ? 1 : e.wob, e.fadeIn, e.sizePow, e.flick, e.cool,
      );
    },
    /**
     * Many particles around a point. opt: dir (unit vector for cones), k size and speed, anchor, delay seconds, ramp, speed, life, r, alpha.
     * With an anchor the point is relative to it.
     */
    burst(e, count, x, y, z, opt = NONE) {
      const { dir = null, k = 1, anchor = 0, delay = 0, ramp = -1, speed = 1, life = 1, r = 1, alpha = 1 } = opt;
      const n = Math.max(1, Math.round(count * api.density));
      for (let i = 0; i < n; i++) {
        let dx, dy, dz;
        const a = ((i + rnd()) / n) * TAU, shape = e.shape;
        if (shape === 'ring') (dx = Math.cos(a)), (dy = 0), (dz = Math.sin(a));
        else if (shape === 'cone' && dir) {
          dx = dir.x + spread(e.cone); dy = dir.y + spread(e.cone); dz = dir.z + spread(e.cone);
          const l = 1 / (Math.hypot(dx, dy, dz) || 1);
          dx *= l; dy *= l; dz *= l;
        } else {
          const u = shape === 'up' ? between(0.15, 1) : rnd() * 2 - 1, w = Math.sqrt(1 - u * u);
          dx = Math.cos(a) * w; dy = u; dz = Math.sin(a) * w;
        }
        const from = between(e.r[0], e.r[1]) * k * r, px = x + dx * from, py = y + dy * from + spread(e.yr) * k, pz = z + dz * from;
        if (shape === 'in') {
          // Falls together: arrives at the point when its life ends
          const t = 0.5 * (e.life[0] + e.life[1]) * life, drag = Math.max(0.15, e.drag), way = (1 - Math.exp(-drag * t)) / drag;
          api.put(e, px, py, pz, (x - px) / way, (y - py) / way, (z - pz) / way, k, anchor, delay, ramp, life, alpha);
        } else {
          const v = between(e.v[0], e.v[1]) * k * speed;
          api.put(e, px, py, pz, dx * v, dy * v + between(e.vy[0], e.vy[1]) * k * speed, dz * v, k, anchor, delay, ramp, life, alpha);
        }
      }
    },
    /** One sprite for this frame only, moved by code. Call begin() at the start of the frame. Returns false when all places are taken. */
    live(tile, x, y, z, size, ramp, { bright = 1, alpha = 1, add = 0.4, rot = 0, stretch = 0, mode = BILL, nx = 0, ny = 1, nz = 0, anchor = 0, soft = false, cool = 0.1, wob = 0, erode = 0, seed = 0.37 } = NONE) {
      if (pool.used >= pool.live) return false;
      const o = pool.used++ * pool.stride;
      write(o, x, y, z, now - 0.5, nx, ny, nz, 1, size, size, rot, 0, 0, 0.15, anchor, tile, ramp, bright, alpha, add, stretch, mode, seed, erode > 0 ? 0.5 - erode : 0.98, 0, 0, 0, soft ? 1 : wob, 0.001, 1, 0, cool);
      // Standing still: no way travelled in half a second
      if (mode === BILL || mode === UPRIGHT || mode === FLAT) (f[o + 4] = 0), (f[o + 5] = 0), (f[o + 6] = 0);
      return true;
    },
    begin(time) {
      now = time;
      for (let i = pool.used * pool.stride, end = pool.live * pool.stride; i < end; i += pool.stride) f[i + 7] = 0;
      pool.used = 0;
    },
    flush() {
      for (let i = pool.used; i < pool.before; i++) f[i * pool.stride + 7] = 0;
      pool.flush(now);
    },
  };
  return api;
}
const NONE = Object.freeze({});

// ---------------------------------------------------------------- puffs: smoke, dust, fire that rolls, lit by the sun

const PUFF = {
  color: '#b07a4a', life: [0.7, 1.1], s0: [0.25, 0.4], s1: [0.7, 1], v: [0.4, 1], vy: [0, 0.4], g: -0.25, drag: 2.2, alpha: 0.85, heat: 0, cool: 0.5, soft: 0.2, turb: 0.05, from: 0.12, to: 1, fadeIn: 0.05, spin: 0.35, shape: 'ring', r: [0, 0.2],
  yr: 0, cone: 0.35, delay: 0, swirl: 0,
};
export function puff(row, base = PUFF) {
  const out = { ...base, ...row }, c = new THREE.Color(out.color);
  out.rgb = [c.r, c.g, c.b];
  out.k1 = out.s1[1] / out.s0[1];
  return out;
}
export function createPuffs(scene, shared, { cap = 300 } = {}) {
  const mat = material(
    shared, 'puffs',
    /* glsl */ `${VERT}
    attribute vec4 i0, i1, i2, i3, i4, i5, i6;
    varying vec4 vU, vF, vC, vH; varying float vY;
    void main(){
      float age = uNow - i0.w, m = age / max(i1.w, 0.001);
      vU = vF = vC = vH = vec4(0.0); vY = 0.0;
      if (i1.w <= 0.0 || m < 0.0 || m >= 1.0) { gl_Position = GONE; return; }
      vec4 anchor = uAnchor[int(i3.z + 0.5)];
      vec3 p = travel(i0.xyz, i1.xyz, age, i3.x, i3.y, i6.w, i5.w, i5.z, 0.0, 0.0) + anchor.xyz;
      float frame = clamp(mix(i6.x, i6.y, pow(m, 0.8)) * 63.0, 0.0, 62.99), a = floor(frame), b = a + 1.0;
      vec2 g = position.xy * min(frame * 0.031 + 0.33, a > 56.0 ? 0.74 : a > 47.0 ? 0.87 : 0.97);
      float size = mix(i2.x, i2.y, 1.0 - pow(1.0 - m, 2.4)), rot = i2.z + i2.w * age, c = cos(rot), s = sin(rot);
      vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
      vec3 world = p + right * (g.x * c - g.y * s) * size + up * (g.x * s + g.y * c) * size;
      vY = world.y;
      vU = vec4(g.x * 0.5 + 0.5, 0.5 - g.y * 0.5, c, s);
      vF = vec4(mod(a, 8.0), floor(a / 8.0), mod(b, 8.0), floor(b / 8.0));
      vC = vec4(i4.rgb, i4.a * (1.0 - anchor.w) * smoothstep(0.6, 2.4, distance(cameraPosition, p)) * smoothstep(0.0, max(i6.z, 0.001), m));
      vH = vec4(frame - a, i5.x * clamp(1.0 - m / max(i5.y, 0.001), 0.0, 1.0), smoothstep(0.55, 1.0, m), i3.w);
      gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
    }`,
    /* glsl */ `${FRAG}
    uniform sampler2D uPuff;
    varying vec4 vU, vF, vC, vH; varying float vY;
    void main(){
      vec2 e = clamp(vU.xy, 0.01, 0.99);
      vec4 i = mix(texture2D(uPuff, (e + vF.xy) / 8.0), texture2D(uPuff, (e + vF.zw) / 8.0), vH.x);
      float alpha = smoothstep(0.02, mix(0.2, 0.85, vH.w), i.a - vH.z * 0.9) * vC.a * smoothstep(-0.02, 0.22 + vH.w * 0.4, vY);
      if (alpha < 0.004) discard;
      vec2 a = i.rg * 2.0 - 1.0;
      float h = sqrt(max(1.0 - dot(a, a), 0.02));
      vec3 n = normalize((vec4(vec2(a.x * vU.z - a.y * vU.w, a.x * vU.w + a.y * vU.z) * mix(1.0, 0.62, vH.w), h + vH.w * 0.35, 0.0) * viewMatrix).xyz);
      float b = dot(n, uSun), lit = smoothstep(-0.5, 0.1, b) * 0.55 + smoothstep(0.05, 0.55, b) * 0.35 + smoothstep(0.55, 0.95, b) * 0.25;
      vec3 color = vC.rgb * (vec3(1.0, 0.86, 0.66) * 0.95 * lit + mix(vec3(0.42, 0.3, 0.22), vec3(0.46, 0.56, 0.66), n.y * 0.5 + 0.5) * 0.78) * mix(mix(0.8, 0.95, vH.w), 1.05, smoothstep(0.05, 0.6, i.a)) * uLight;
      float heat = clamp(i.b * 1.15 + vH.y * 1.9 - 1.15, 0.0, 1.0) * smoothstep(0.0, 0.12, vH.y);
      vec3 fire = mix(mix(vec3(0.42, 0.024, 0.003), vec3(1.08, 0.21, 0.01), smoothstep(0.05, 0.42, heat)), vec3(1.55, 0.98, 0.24), smoothstep(0.45, 1.0, heat));
      color = mix(color, fire, smoothstep(0.02, 0.22, heat));
      gl_FragColor = vec4(color * alpha, alpha);${TAIL}
    }`,
  );
  const pool = new Pool(scene, mat, { name: 'puffs', cap, rows: 7, order: 12 }), f = pool.f;
  let now = 0;
  const api = {
    pool,
    density: 1,
    put(e, x, y, z, vx, vy, vz, k = 1, anchor = 0, delay = 0, life = 1, rgb = e.rgb, alpha = 1) {
      const long = between(e.life[0], e.life[1]) * life, born = now + delay + e.delay * rnd(), o = pool.take(born + long), s = between(e.s0[0], e.s0[1]) * k * 1.25, tone = 1 + spread(0.08);
      f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = born; f[o + 4] = vx; f[o + 5] = vy; f[o + 6] = vz; f[o + 7] = long;
      f[o + 8] = s; f[o + 9] = s * e.k1; f[o + 10] = rnd() * TAU; f[o + 11] = spread(e.spin); f[o + 12] = e.g; f[o + 13] = e.drag; f[o + 14] = anchor; f[o + 15] = e.soft;
      f[o + 16] = rgb[0] * tone; f[o + 17] = rgb[1] * tone; f[o + 18] = rgb[2] * tone; f[o + 19] = e.alpha * alpha; f[o + 20] = e.heat; f[o + 21] = e.cool; f[o + 22] = rnd(); f[o + 23] = e.turb;
      f[o + 24] = e.from + rnd() * 0.05; f[o + 25] = e.to; f[o + 26] = e.fadeIn; f[o + 27] = e.swirl;
    },
    burst(e, count, x, y, z, opt = NONE) {
      const { dir = null, k = 1, anchor = 0, delay = 0, speed = 1, life = 1, r = 1, rgb, alpha = 1 } = opt;
      const n = Math.max(1, Math.round(count * api.density));
      for (let i = 0; i < n; i++) {
        let dx, dy = 0, dz;
        const a = ((i + rnd()) / n) * TAU;
        if (e.shape === 'cone' && dir) {
          dx = dir.x + spread(e.cone); dy = dir.y + spread(e.cone); dz = dir.z + spread(e.cone);
          const l = 1 / (Math.hypot(dx, dy, dz) || 1);
          dx *= l; dy *= l; dz *= l;
        } else if (e.shape === 'up' || e.shape === 'sphere') {
          dy = e.shape === 'up' ? between(0.1, 1) : spread(1);
          const w = Math.sqrt(1 - dy * dy);
          dx = Math.cos(a) * w; dz = Math.sin(a) * w;
        } else (dx = Math.cos(a)), (dz = Math.sin(a));
        const from = between(e.r[0], e.r[1]) * k * r, v = between(e.v[0], e.v[1]) * k * speed;
        api.put(e, x + dx * from, y + dy * from + spread(e.yr) * k, z + dz * from, dx * v, dy * v + between(e.vy[0], e.vy[1]) * k * speed, dz * v, k, anchor, delay, life, rgb, alpha);
      }
    },
    begin: (time) => (now = time),
    flush: () => pool.flush(now),
  };
  return api;
}

// ---------------------------------------------------------------- decals: cracks, scorch marks, magic circles on the floor

const DECAL = { cell: 0, ramp: 'holy', bright: 1, base: 0, color: '#000000', life: 2, grow: 0.25, fade: 0.5, spin: 0, radial: true, pulse: 0, glow: 1e4, alpha: 1 };
export function decal(row) {
  const out = { ...DECAL, ...row }, c = new THREE.Color(out.color);
  out.rgb = [c.r, c.g, c.b];
  out.rampId = R[out.ramp];
  if (out.rampId === undefined) throw Error('Unknown ramp ' + out.ramp);
  return out;
}
export function createDecals(scene, shared, { cap = 72 } = {}) {
  const mat = material(
    shared, 'decals',
    /* glsl */ `${VERT}
    attribute vec4 i0, i1, i2, i3, i4;
    varying vec4 vU, vC, vD, vE; varying vec3 vR0, vR1, vR2; varying vec2 vW;
    void main(){
      float age = uNow - i1.x;
      vU = vC = vD = vE = vec4(0.0); vR0 = vR1 = vR2 = vec3(0.0); vW = vec2(0.0);
      if (i1.y <= 0.0 || age < 0.0 || age >= i1.y) { gl_Position = GONE; return; }
      vec3 world = i0.xyz + vec3(position.x, 0.0, position.y) * i0.w;
      float grow = clamp(age / max(i3.x, 0.001), 0.0, 1.0), fade = clamp((i1.y - age) / max(i3.y, 0.001), 0.0, 1.0);
      vU = vec4(position.xy, i1.z + i1.w * age, floor(i2.x));
      vC = vec4(1.0 - pow(1.0 - grow, 2.5), fade, i2.z * pow(clamp(1.0 - age / max(i4.w, 0.001), 0.0, 1.0), 1.6), i2.w);
      vD = vec4(i3.z, i3.w, age, i1.x);
      vE = vec4(i4.xyz, 1.0 - fract(i2.x));
      vR0 = stop(i2.y, 0); vR1 = stop(i2.y, 1); vR2 = stop(i2.y, 2);
      vW = world.xz;
      gl_Position = lift(world, 0.1);
    }`,
    /* glsl */ `${FRAG}
    uniform sampler2D uGround; uniform sampler2D uCircles;
    varying vec4 vU, vC, vD, vE; varying vec3 vR0, vR1, vR2; varying vec2 vW;
    vec2 turn(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }
    vec2 cell(vec2 p){ float c = mod(floor(vU.w + 0.5), 4.0); return (clamp(p * 0.5 + 0.5, 0.002, 0.998) + vec2(mod(c, 2.0), floor(c / 2.0))) * 0.5; }
    void main(){
      vec2 p = vU.xy; float d = length(p);
      if (d > 1.0) discard;
      vec3 n = texture2D(uNoise, vW * 0.23 + vD.w).rgb;
      float shown = vD.x > 0.5 ? smoothstep(0.0, 0.14, vC.x * 1.2 - (d + (n.r - 0.5) * 0.16)) : vC.x;
      float keep = shown * smoothstep(0.0, 0.18, n.r + 0.15 - (1.0 - vC.y) * 1.15) * smoothstep(1.0, 0.985, d) * vE.w;
      if (keep < 0.003) discard;
      if (vU.w > 3.5) {
        vec4 e = texture2D(uCircles, cell(turn(p, vU.z))), t = texture2D(uCircles, cell(turn(p, vU.z * -1.6)));
        float wave = (sin(vD.z * 5.0 - d * 7.0) * 0.5 + 0.5) * vD.y + 1.0 - vD.y, line = max(e.r, t.g), o = vC.z * wave;
        vec3 c = (vR0 * e.b * 0.9 + vR1 * e.b * e.b * 0.55 + mix(vR1, vR2, line * 0.75) * line * 0.95) * o;
        float edge = smoothstep(0.1, 0.0, abs(vC.x * 1.2 - d - 0.03)) * (1.0 - vC.x) * step(0.5, vD.x);
        float a = clamp(line * 0.85 + e.b * 0.4 + vC.w * smoothstep(1.0, 0.5, d), 0.0, 0.95);
        gl_FragColor = vec4((c + vE.rgb * vC.w * smoothstep(1.0, 0.5, d) + vR1 * edge * o) * keep, a * keep);
      } else {
        vec4 e = texture2D(uGround, cell(turn(p, vU.z)));
        float hot = clamp(e.g * 0.92 - n.g * 0.42, 0.0, 1.0);
        vec3 glow = mix(mix(vR0, vR1, smoothstep(0.08, 0.5, hot)), vR2, smoothstep(0.62, 1.0, hot)) * e.g * vC.z;
        float a = clamp(e.r * vC.w, 0.0, 1.0);
        gl_FragColor = vec4((vE.rgb * uLight * (e.b * 0.8 + 0.6) * a + glow) * keep, a * keep);
      }${TAIL}
    }`,
  );
  const pool = new Pool(scene, mat, { name: 'decals', cap, rows: 5, order: 3 }), f = pool.f;
  let now = 0;
  return {
    pool,
    put(e, x, y, z, size, { life = e.life, rot = rnd() * TAU, delay = 0, bright = 1, alpha = 1, ramp = -1, rgb = e.rgb } = NONE) {
      const born = now + delay, o = pool.take(born + life);
      f[o] = x; f[o + 1] = y + 0.03; f[o + 2] = z; f[o + 3] = size; f[o + 4] = born; f[o + 5] = life; f[o + 6] = rot; f[o + 7] = e.spin;
      f[o + 8] = e.cell + (1 - Math.min(1, e.alpha * alpha)) * 0.99; f[o + 9] = ramp >= 0 ? ramp : e.rampId; f[o + 10] = e.bright * bright; f[o + 11] = e.base;
      f[o + 12] = e.grow; f[o + 13] = Math.min(e.fade, life); f[o + 14] = e.radial ? 1 : 0; f[o + 15] = e.pulse; f[o + 16] = rgb[0]; f[o + 17] = rgb[1]; f[o + 18] = rgb[2]; f[o + 19] = e.glow;
    },
    begin: (time) => (now = time),
    flush: () => pool.flush(now),
  };
}

// ---------------------------------------------------------------- signs: everything on the floor that carries a rule. Sharp shapes from formulas, rewritten every frame

/** Kinds of signs */
export const SIGN = { ring: 0, circle: 1, cone: 2, line: 3, disc: 4, pool: 5, dashes: 6, wave: 7 };
export function createSigns(scene, shared, { cap = 64 } = {}) {
  const mat = material(
    shared, 'signs',
    /* glsl */ `${VERT}
    attribute vec4 i0, i1, i2, i3;
    varying vec2 vP; varying vec2 vW; varying vec4 v1, v2, v3;
    void main(){
      float half_ = i0.w + 0.4, c = cos(i1.w), s = sin(i1.w);
      vP = position.xy * half_;
      if (i1.x > 2.5 && i1.x < 3.5) vP = vec2(position.x * (i1.z + 0.4), (position.y * 0.5 + 0.5) * (i0.w + 0.8) - 0.4);
      vec3 world = i0.xyz + vec3(vP.x * c + vP.y * s, 0.0, -vP.x * s + vP.y * c);
      vW = world.xz; v1 = i1; v2 = i2; v3 = vec4(i3.xyz, i0.w); 
      gl_Position = lift(world, 0.14 + i3.w);
    }`,
    /* glsl */ `${FRAG}
    varying vec2 vP; varying vec2 vW; varying vec4 v1, v2, v3;
    // v1: kind, progress, angle or half width, yaw   v2: rgb, alpha   v3: thickness, pulse, seed, radius
    float band(float d, float w, float soft){ return 1.0 - smoothstep(w - soft, w + soft, abs(d)); }
    void main(){
      float kind = v1.x, t = v1.y, r = v3.w, th = v3.x, d = length(vP), aa = max(fwidth(d), 0.006) * 0.9;
      vec3 n = texture2D(uNoise, vW * 0.19 + vec2(v3.z, uNow * 0.05)).rgb;
      vec4 o = vec4(0.0);
      if (kind < 0.5) {
        // The Hush ring: black outline, dark track, a thick arc that fills clockwise from the far side
        r = v1.z;
        float ang = fract(atan(-vP.x, vP.y) / TAU + 1.0);
        float e = abs(d - r), ink = 1.0 - smoothstep(th + 0.075, th + 0.075 + aa, e), track = 1.0 - smoothstep(th - aa, th, e);
        float edge = fwidth(ang) > 0.5 ? 0.0 : 0.012 / max(r, 0.4), fill = t >= 0.995 ? 1.0 : 1.0 - smoothstep(t - edge * 0.2, t + edge, ang);
        float tick = t < 0.995 ? smoothstep(0.05, 0.0, abs(ang - t)) : 0.0;
        vec3 c = mix(v2.rgb * 0.2, v2.rgb * (1.0 + v3.y * 0.55 + tick * 0.5), fill);
        c = mix(vec3(0.004, 0.003, 0.002), c, track);
        o = vec4(c, max(ink * 0.94, track));
        float inside = 1.0 - smoothstep(r - th - 0.05, r - th, d), glow = smoothstep(r * 0.2, r, d) * 0.3 + v3.y * 0.16;
        o = mix(vec4(v2.rgb * 0.75, inside * glow), o, max(ink, track));
        float wave = v3.y > 0.0 ? band(d - r - th - 0.14 - (1.0 - v3.y) * 0.62, 0.05, 0.04) * v3.y : 0.0;
        o = mix(o, vec4(v2.rgb * 1.15, 1.0), wave * (1.0 - max(ink, track)));
      } else if (kind < 3.5) {
        // Warnings. e: signed distance to the edge, negative inside. g: how far the blow has come
        float e, g;
        if (kind < 1.5) (e = d - r), (g = d / r);
        else if (kind < 2.5) {
          float a = atan(vP.x, vP.y), h = v1.z;
          float side = (abs(a) - h) * d; if (abs(a) - h > 1.57) side = d;
          e = max(d - r, side); g = d / r;
        } else (e = max(abs(vP.x) - v1.z, abs(vP.y - r * 0.5) - r * 0.5)), (g = vP.y / r);
        float in_ = 1.0 - smoothstep(-aa, aa, e), front = t * 1.02;
        float stripes = smoothstep(0.42, 0.5, abs(fract((vW.x + vW.y) * 0.55 - uNow * 0.35) - 0.5) + 0.12);
        float done = 1.0 - smoothstep(front - 0.02, front, g), lead = smoothstep(0.1, 0.0, front - g) * done;
        float late = smoothstep(0.72, 1.0, t) * (0.5 + 0.5 * sin(uNow * 38.0)) * v3.y;
        float a = in_ * (0.17 + stripes * 0.09 + done * 0.24 + lead * 0.3 + late * 0.22 + smoothstep(-0.9, 0.0, e) * 0.16);
        vec3 c = v2.rgb * (0.85 + lead * 0.8 + late * 0.7);
        o = vec4(c, a);
        float ink = band(e + th * 0.2, th + 0.055, aa + 0.012), line = band(e + th * 0.2, th * 0.62, aa);
        o = mix(o, vec4(0.03, 0.006, 0.0, 0.72), ink * (1.0 - line));
        o = mix(o, vec4(v2.rgb * (1.35 + late), 1.0), line);
      } else if (kind < 4.5) {
        float q = clamp(1.0 - d / r, 0.0, 1.0);
        o = vec4(v2.rgb, smoothstep(0.0, 1.0, q) * mix(1.0, smoothstep(0.2, 0.7, n.r + q * 0.6), th));
      } else if (kind < 5.5) {
        // Fire or poison on the floor: a noisy lake with a sharp shore
        float shore = r - 0.12 - (n.r - 0.5) * 0.6, e = d - shore, in_ = 1.0 - smoothstep(-aa, aa, e);
        float vein = smoothstep(0.35, 0.8, texture2D(uNoise, vW * 0.42 + vec2(uNow * 0.07, -uNow * 0.05)).b);
        o = vec4(v2.rgb * (0.35 + vein * 1.5), in_ * (0.36 + vein * 0.42));
        o = mix(o, vec4(v2.rgb * 1.5, 0.95), band(e + 0.05, 0.05, aa));
        o = mix(o, vec4(0.02, 0.01, 0.0, 0.5), band(e - 0.05, 0.03, 0.04) * 0.8);
      } else if (kind < 6.5) {
        float ang = fract(atan(vP.x, vP.y) / TAU * v1.z + uNow * v3.y), on = smoothstep(0.0, 0.06, ang) * smoothstep(t + 0.06, t, ang);
        o = vec4(v2.rgb, (1.0 - smoothstep(th - aa, th + aa, abs(d - r))) * on);
      } else {
        // A wave that runs outward: t = radius share
        float e = d - r * t, k = smoothstep(-r * 0.42, 0.0, e) * (1.0 - smoothstep(0.0, aa + 0.05, e));
        o = vec4(v2.rgb * (0.7 + k), k * k * (1.0 - t));
      }
      o.a *= v2.a;
      if (o.a < 0.004) discard;
      gl_FragColor = vec4(o.rgb * o.a, o.a);${TAIL}
    }`,
  );
  const f = new Float32Array(cap * 16), buffer = new THREE.InstancedInterleavedBuffer(f, 16, 1).setUsage(THREE.DynamicDrawUsage);
  const m = mesh(scene, instanced(quad(), buffer, 4, 0), mat, 'signs', 5);
  let n = 0;
  const api = {
    mesh: m, f,
    get count() {
      return n;
    },
    /** kind from SIGN. angle: half angle of a cone, half width of a line, number of dashes. depth: metres it is drawn nearer */
    put(kind, x, y, z, radius, rgb, alpha, { t = 0, angle = 0, yaw = 0, thick = 0.1, pulse = 0, seed = 0, depth = 0, k = 1 } = NONE) {
      if (n >= cap || !(radius > 0) || !(alpha > 0.004)) return;
      const o = n++ * 16;
      f[o] = x; f[o + 1] = y + 0.045; f[o + 2] = z; f[o + 3] = radius; f[o + 4] = kind; f[o + 5] = t; f[o + 6] = angle; f[o + 7] = yaw;
      f[o + 8] = rgb[0] * k; f[o + 9] = rgb[1] * k; f[o + 10] = rgb[2] * k; f[o + 11] = alpha; f[o + 12] = thick; f[o + 13] = pulse; f[o + 14] = seed; f[o + 15] = depth;
    },
    begin: () => (n = 0),
    flush() {
      m.visible = n > 0;
      m.geometry.instanceCount = n;
      if (!n) return;
      buffer.clearUpdateRanges();
      buffer.addUpdateRange(0, n * 16);
      buffer.needsUpdate = true;
    },
  };
  return api;
}

// ---------------------------------------------------------------- shells: round walls around any axis. Pillars of light, tornados, breath, bubbles, domes

export const SHELL = { energy: 0, bubble: 1, fire: 2, wind: 3 };
const SHELL_ROW = { style: 'energy', ramp: 'holy', bright: 1, alpha: 0.8, add: 0.7, life: [0.5, 0.5], r0: 1, r1: 1, h: 3, bulge: 0, from: 0.2, fromH: 0.3, scroll: [0.1, -1], tile: [2, 1], erode: 0.4, rim: 0, foot: 0.1, top: 0.6, fadeIn: 0.06 };
export function shell(row) {
  const out = { ...SHELL_ROW, ...row };
  out.rampId = R[out.ramp];
  if (out.rampId === undefined || SHELL[out.style] === undefined) throw Error('Unknown ramp or style of a shell');
  return out;
}
export function createShells(scene, shared, { cap = 40, across = 26, along = 9 } = {}) {
  const g = new THREE.BufferGeometry(), points = [], index = [];
  for (let v = 0; v <= along; v++) for (let u = 0; u <= across; u++) points.push(u / across, v / along, 0);
  for (let v = 0; v < along; v++) for (let u = 0; u < across; u++) {
    const a = v * (across + 1) + u;
    index.push(a, a + 1, a + across + 2, a, a + across + 2, a + across + 1);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)).setIndex(index);
  const mat = material(
    shared, 'shells',
    /* glsl */ `${VERT}
    attribute vec4 i0, i1, i2, i3, i4, i5, i6;
    varying vec4 vA, vB, vC, vD, vE; varying vec3 vN, vV;
    void main(){
      float age = uNow - i0.w, m = age / max(i1.w, 0.001);
      vA = vB = vC = vD = vE = vec4(0.0); vN = vV = vec3(0.0, 1.0, 0.0);
      if (i1.w <= 0.0 || m < 0.0 || m >= 1.0) { gl_Position = GONE; return; }
      float u = position.x, v = position.y, a = u * TAU, grow = 1.0 - pow(1.0 - m, 2.6), k = mix(i5.x, 1.0, grow), hk = mix(i5.y, 1.0, grow);
      float rad = mix(i2.x, i2.y, v), y = v * i2.z, slope = (i2.x - i2.y) / max(i2.z, 0.01);
      vec3 w = normalize(i1.xyz), t = normalize(cross(abs(w.y) > 0.98 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0), w)), b = cross(w, t), out_ = t * cos(a) + b * sin(a), n = normalize(out_ + w * slope);
      if (i2.w > 1.5) { rad = i2.x * sin(v * 3.14159); y = i2.z * (0.5 - 0.5 * cos(v * 3.14159)); n = normalize(out_ * sin(v * 3.14159) - w * cos(v * 3.14159)); }
      else if (i2.w > 0.5) { rad = i2.x * cos(v * 1.5708); y = i2.z * sin(v * 1.5708); n = normalize(out_ * cos(v * 1.5708) + w * sin(v * 1.5708)); }
      vec4 anchor = uAnchor[int(i6.x + 0.5)];
      vec3 world = i0.xyz + anchor.xyz + out_ * rad * k + w * y * hk;
      vN = n; vV = cameraPosition - world;
      vA = vec4(stop(i3.x, 0) * i3.y, smoothstep(0.0, max(i5.z, 0.001), m));
      vB = vec4(stop(i3.x, 1) * i3.y, i3.z * (1.0 - anchor.w));
      vC = vec4(stop(i3.x, 2) * i3.y, i3.w);
      vD = vec4(u * i4.z + i4.x * age, v * i4.w + i4.y * age, v, smoothstep(i5.w, 1.0, m));
      vE = vec4(i6.y, i6.z, i6.w, i2.w);
      gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
    }`,
    /* glsl */ `${FRAG}
    varying vec4 vA, vB, vC, vD, vE; varying vec3 vN, vV;
    void main(){
      // vE: style, foot, top (shares of the height that fade), bulge
      vec3 n = texture2D(uNoise, vD.xy * vec2(1.0, 0.5)).rgb, n2 = texture2D(uNoise, vD.xy * vec2(1.0, 0.8) * 1.7 + 0.37).rgb;
      float face = abs(dot(normalize(vN), normalize(vV))), rim = 1.0 - face, style = vE.x, v = vD.z, erode = vD.w, s, heat;
      float ends = smoothstep(0.0, max(vE.y, 0.001), v) * smoothstep(0.0, max(vE.z, 0.001), 1.0 - v);
      if (style < 0.5) { s = n.b * 0.75 + n2.b * 0.5 + 0.12 - erode * 1.1; heat = s * 0.85; s = smoothstep(0.02, 0.55, s) * ends * mix(0.55, 1.0, face); }
      else if (style < 1.5) { heat = pow(rim, 2.2) + n.b * 0.25; s = (0.07 + pow(rim, 2.6) * 0.95 + n.b * 0.16) * (1.0 - erode) * ends; }
      else if (style < 2.5) { s = n.r * 0.95 + n2.g * 0.45 - 0.3 - v * 0.28 - erode * 1.25; heat = s * 1.35 + 0.1; s = smoothstep(0.0, 0.16, s) * ends; }
      else { s = smoothstep(0.42, 0.85, n.r + n2.b * 0.35 - erode * 0.7); heat = s * 0.8; s *= ends * mix(0.35, 1.0, face); }
      float a = s * vB.w * vA.w * smoothstep(0.7, 2.2, length(vV));
      if (a < 0.003) discard;
      gl_FragColor = vec4(rampMix(vA.rgb, vB.rgb, vC.rgb, clamp(heat, 0.0, 1.0)) * a, a * (1.0 - vC.w));${TAIL}
    }`,
  );
  const pool = new Pool(scene, mat, { name: 'shells', cap, rows: 7, order: 14, base: g }), f = pool.f;
  let now = 0;
  return {
    pool,
    /** axis: unit vector. k scales radius and height */
    put(e, x, y, z, { ax = 0, ay = 1, az = 0, k = 1, kh = k, anchor = 0, delay = 0, life = 1, ramp = -1, alpha = 1, bright = 1, r0 = e.r0, r1 = e.r1, h = e.h } = NONE) {
      const long = between(e.life[0], e.life[1]) * life, born = now + delay, o = pool.take(born + long);
      f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = born; f[o + 4] = ax; f[o + 5] = ay; f[o + 6] = az; f[o + 7] = long;
      f[o + 8] = r0 * k; f[o + 9] = r1 * k; f[o + 10] = h * kh; f[o + 11] = e.bulge; f[o + 12] = ramp >= 0 ? ramp : e.rampId; f[o + 13] = e.bright * bright; f[o + 14] = e.alpha * alpha; f[o + 15] = e.add;
      f[o + 16] = e.scroll[0]; f[o + 17] = e.scroll[1]; f[o + 18] = e.tile[0]; f[o + 19] = e.tile[1]; f[o + 20] = e.from; f[o + 21] = e.fromH; f[o + 22] = e.fadeIn; f[o + 23] = e.erode;
      f[o + 24] = anchor; f[o + 25] = SHELL[e.style]; f[o + 26] = e.foot; f[o + 27] = e.top;
    },
    begin: (time) => (now = time),
    flush: () => pool.flush(now),
  };
}
