// Water in the air, on things and on the ground, in a handful of instanced draws. No rules here: the server has already decided what a
// shot hits. The blobs fly at the speed of the blaster, and what happens at the end waits until they arrive.
import * as THREE from 'three';
import { FIELD_GLSL } from './surface.js';


const BLOB_VERTEX = /* glsl */ `
#include <common>
attribute vec4 aFrom, aTo, aHow; // from + start time, to + speed, how = size, seed, drop lag, kind (0 shot, 1 loose drop with gravity)
uniform float uNow;
varying vec3 vN, vW; varying float vSeed;
void main(){
  float age = uNow - aFrom.w - aHow.z; vec3 a = aFrom.xyz, d = aTo.xyz - a; float len = length(d), life = aHow.w < 0.5 ? len / max(0.1, aTo.w) : aTo.w;
  float on = step(0.0, age) * step(age, life) * step(0.0001, aHow.x);
  vec3 p, dir; float stretch;
  if (aHow.w < 0.5) {
    float u = clamp(age / life, 0.0, 1.0); dir = d / max(len, 1e-4); p = a + d * u;
    p.y += sin(u * 3.1416) * min(0.32, len * 0.022); dir.y += cos(u * 3.1416) * min(0.12, 0.05); dir = normalize(dir);
    float w = age * 34.0 + aHow.y * 9.0; vec3 s = normalize(cross(dir, vec3(0.0, 1.0, 0.001))), t = cross(s, dir);
    p += (s * cos(w) + t * sin(w)) * 0.05 * step(0.001, aHow.z);
    stretch = 1.9 + sin(age * 60.0) * 0.18;
  } else { vec3 v = aTo.xyz; p = a + v * age - vec3(0.0, 4.9 * age * age, 0.0); dir = normalize(v - vec3(0.0, 9.8 * age, 0.0)); stretch = 1.0 + min(1.2, length(v) * 0.16); on *= 1.0 - smoothstep(life * 0.75, life, age); }
  vec3 s = normalize(cross(dir, abs(dir.y) > 0.95 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0))), t = cross(s, dir);
  float wob = 1.0 + 0.16 * sin(position.x * 40.0 + age * 50.0 + aHow.y) * step(0.05, aHow.x);
  // Drop shape: round in front, a tail behind
  float back = max(0.0, -position.z * 2.0); vec3 q = position * (1.0 - 0.42 * back) * wob; q.z *= stretch;
  float r = aHow.x * on;
  vec3 world = p + (s * q.x + t * q.y + dir * q.z) * r;
  vN = normalize(s * position.x + t * position.y + dir * (position.z / stretch)); vW = world; vSeed = aHow.y;
  gl_Position = on > 0.5 ? projectionMatrix * viewMatrix * vec4(world, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;
const BLOB_FRAGMENT = /* glsl */ `
#include <common>
${FIELD_GLSL}
varying vec3 vN, vW; varying float vSeed;
void main(){
  vec3 v = cameraPosition - vW; float dist = length(v); v /= dist; vec3 n = normalize(vN), r = reflect(-v, n);
  vec4 L = texture(uField, fieldAt(vW)), D = texture(uFlow, fieldAt(vW)); vec3 lamp = L.rgb * L.rgb * uLamp, dir = D.xyz * 2.0 - 1.0;
  float e = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.2), spark = pow(clamp(dot(n, normalize(uSunDir + v)), 0.0, 1.0), 60.0), warm = pow(clamp(dot(n, normalize(dir + vec3(0.0, 0.01, 0.0) + v)), 0.0, 1.0), 40.0);
  vec3 sky = mix(uGround, uSky, smoothstep(-0.4, 0.7, r.y)) * mix(uInside + 0.25, 1.0, L.a);
  vec3 c = vec3(0.1, 0.5, 0.86) * (0.26 + sky * 0.9 + lamp * 0.5) + mix(vec3(0.5, 0.86, 1.0), sky * 1.6 + lamp, 0.45) * e * 1.05 + uSun * spark * 5.0 * (0.25 + D.a) + (lamp + 0.3) * warm * 2.4;
  c += vec3(0.75, 0.95, 1.0) * smoothstep(0.55, 0.95, dot(n, normalize(vec3(-0.4, 0.8, 0.3)))) * 0.55;
  gl_FragColor = vec4(fogged(c, dist), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Crown of water around a hit: a ring that opens like a flower and falls */
const CROWN_VERTEX = /* glsl */ `
#include <common>
attribute vec4 aAt, aHow; // position + start time, how = size, seconds, seed, 0 water 1 dust ring
uniform float uNow; varying vec3 vN, vW; varying vec2 vUv2; varying float vAge;
void main(){
  float u = (uNow - aAt.w) / max(0.01, aHow.y); vAge = u; vUv2 = uv; float on = step(0.0, u) * step(u, 1.0) * step(0.001, aHow.x);
  float a = position.x, h = position.y; // angle and height 0..1
  float spike = 0.62 + 0.38 * abs(sin(a * 4.5 + aHow.z)) * (0.75 + 0.25 * sin(a * 11.0 + aHow.z * 3.0));
  float grow = 1.0 - pow(1.0 - min(1.0, u * 1.7), 2.6), fall = max(0.0, u - 0.35) / 0.65;
  float radius = (0.24 + 0.5 * grow + h * 0.36 * grow) , height = h * spike * grow * (1.0 - fall * fall) * 0.95 - fall * fall * 0.28 * h;
  vec3 out3 = vec3(sin(a), 0.0, cos(a)); vec3 p = aAt.xyz + (out3 * radius + vec3(0.0, height, 0.0)) * aHow.x;
  vN = normalize(out3 * 0.8 - vec3(0.0, 0.45, 0.0)); vW = p;
  gl_Position = on > 0.5 ? projectionMatrix * viewMatrix * vec4(p, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;
const CROWN_FRAGMENT = /* glsl */ `
#include <common>
${FIELD_GLSL}
varying vec3 vN, vW; varying vec2 vUv2; varying float vAge;
void main(){
  vec3 v = cameraPosition - vW; float dist = length(v); v /= dist; vec3 n = normalize(vN); if (dot(n, v) < 0.0) n = -n;
  vec4 L = texture(uField, fieldAt(vW)); vec3 lamp = L.rgb * L.rgb * uLamp; float e = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 1.6);
  vec3 sky = mix(uGround, uSky, 0.7) * mix(uInside + 0.3, 1.0, L.a);
  float top = smoothstep(0.45, 1.0, vUv2.y), a = (0.42 + 0.5 * e + 0.45 * top) * (1.0 - smoothstep(0.6, 1.0, vAge));
  // Holes in the sheet as it tears
  float holes = sin(vUv2.x * 41.0 + 2.0) * sin(vUv2.y * 9.0 + vUv2.x * 17.0); a *= 1.0 - smoothstep(0.2, 0.75, holes + vAge * 0.9 - 0.35) * 0.85;
  vec3 c = mix(vec3(0.16, 0.6, 0.95), vec3(0.92, 0.99, 1.0), clamp(top * 0.75 + e * 0.6, 0.0, 1.0)) * (0.35 + sky + lamp * 0.6);
  gl_FragColor = vec4(fogged(c, dist), clamp(a, 0.0, 0.95));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Flat things on the ground: puddles, stomp rings, soft shadows of flying cats, light beams of the bell are elsewhere */
const FLAT_VERTEX = /* glsl */ `
#include <common>
attribute vec4 aAt, aHow, aTint; // position + start, how = size, seconds, seed, kind: 0 puddle, 1 ring, 2 dust ring
uniform float uNow; varying vec2 vP; varying vec4 vHow; varying float vAge; varying vec3 vW; varying vec4 vTint;
void main(){
  vAge = uNow - aAt.w; float u = vAge / max(0.01, aHow.y); float on = step(0.0, u) * step(u, 1.0) * step(0.001, aHow.x);
  vP = position.xz * 2.0; vHow = aHow; vTint = aTint;
  float size = aHow.w < 0.5 ? aHow.x * (0.55 + 0.45 * smoothstep(0.0, 0.35, vAge)) : aHow.x;
  vec3 p = aAt.xyz + vec3(position.x, 0.0, position.z) * size * 2.0; vW = p;
  gl_Position = on > 0.5 ? projectionMatrix * viewMatrix * vec4(p, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}`;
const FLAT_FRAGMENT = /* glsl */ `
#include <common>
${FIELD_GLSL}
varying vec2 vP; varying vec4 vHow, vTint; varying float vAge; varying vec3 vW;
void main(){
  float r = length(vP), a = atan(vP.y, vP.x), u = vAge / vHow.y; vec3 v = cameraPosition - vW; float dist = length(v); v /= dist;
  vec4 L = texture(uField, fieldAt(vW + vec3(0.0, 0.4, 0.0))); vec3 lamp = L.rgb * L.rgb * uLamp, light = mix(uGround, uSky, 0.75) * mix(uInside, 1.0, L.a) + lamp; vec4 c;
  if (vHow.w < 0.5) {
    float edge = 0.74 + 0.1 * sin(a * 3.0 + vHow.z) + 0.07 * sin(a * 7.0 + vHow.z * 2.3) + 0.045 * sin(a * 13.0 - vHow.z), d = edge - r;
    float inside = smoothstep(0.0, 0.05, d), rim = smoothstep(0.13, 0.02, d) * inside, fres = pow(1.0 - clamp(v.y, 0.0, 1.0), 3.0);
    vec3 sky = mix(uFog, uSky, 0.6) * mix(uInside, 1.0, L.a) + lampAt(vW + reflect(-v, vec3(0.0, 1.0, 0.0)) * 1.4) * 0.8;
    c = vec4(mix(vec3(0.05, 0.1, 0.15) * light, sky * 0.9, 0.22 + 0.6 * fres) + rim * light * 0.34, inside * (0.55 + 0.25 * rim) * (1.0 - smoothstep(0.62, 1.0, u)));
  } else if (vHow.w < 1.5) {
    // The wave of a stomp runs outwards. vHow.y = seconds until it reaches the edge
    float at = u, w = 0.055 + 0.05 * (1.0 - u), band = smoothstep(w, 0.0, abs(r - at)), inner = smoothstep(at, at - 0.4, r) * 0.0 + smoothstep(at - 0.34, at, r) * step(r, at) * 0.3;
    float dash = 0.8 + 0.2 * sin(a * 24.0);
    c = vec4(vTint.rgb * (1.0 + 0.6 * band), (band * dash + inner) * (1.0 - u * 0.55) * vTint.a);
  } else {
    float at = 0.25 + 0.75 * (1.0 - (1.0 - u) * (1.0 - u)), puff = 0.5 + 0.5 * sin(a * 9.0 + vHow.z * 5.0), band = smoothstep(0.26, 0.0, abs(r - at + puff * 0.08));
    c = vec4(vTint.rgb * light * 1.15, band * (1.0 - u) * vTint.a);
  }
  gl_FragColor = vec4(fogged(c.rgb, dist), c.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function instanced(scene, name, geometry, attributes, max, material) {
  const g = new THREE.InstancedBufferGeometry(), pools = {};
  g.index = geometry.index;
  for (const [k, a] of Object.entries(geometry.attributes)) g.setAttribute(k, a);
  for (const a of attributes) {
    pools[a] = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(a, pools[a]);
  }
  g.instanceCount = max;
  const mesh = new THREE.Mesh(g, material);
  mesh.name = name;
  mesh.frustumCulled = false;
  scene.add(mesh);
  let next = 0, limit = max, until = -1;
  return {
    mesh,
    /** rows = one array of four numbers per attribute, seconds = when it is over on the view clock */
    put(end, ...rows) {
      attributes.forEach((a, i) => {
        pools[a].array.set(rows[i], next * 4);
        pools[a].needsUpdate = true;
      });
      until = Math.max(until, end);
      const at = next;
      next = (next + 1) % limit;
      return at;
    },
    update(now) { mesh.visible = now < until; },
    set limit(n) { limit = Math.max(4, Math.min(max, n)); g.instanceCount = limit; next %= limit; },
    clear() {
      until = -1;
      for (const a of attributes) {
        pools[a].array.fill(0);
        pools[a].needsUpdate = true;
      }
    },
    dispose() {
      mesh.removeFromParent();
      g.dispose();
      mesh.material.dispose();
    },
  };
}

export function createDrops(scene, light) {
  const uNow = { value: 0 }, uniforms = { ...light, uNow };
  const crown = new THREE.PlaneGeometry(1, 1, 26, 4);
  {
    const p = crown.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, (p.getX(i) + 0.5) * Math.PI * 2, p.getY(i) + 0.5, 0);
  }
  const blobs = instanced(scene, 'water', new THREE.IcosahedronGeometry(0.5, 1), ['aFrom', 'aTo', 'aHow'], 420, new THREE.ShaderMaterial({ vertexShader: BLOB_VERTEX, fragmentShader: BLOB_FRAGMENT, uniforms }));
  const crowns = instanced(scene, 'crowns', crown, ['aAt', 'aHow'], 24, new THREE.ShaderMaterial({ vertexShader: CROWN_VERTEX, fragmentShader: CROWN_FRAGMENT, uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  const flats = instanced(scene, 'puddles', new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), ['aAt', 'aHow', 'aTint'], 48, new THREE.ShaderMaterial({ vertexShader: FLAT_VERTEX, fragmentShader: FLAT_FRAGMENT, uniforms, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
  flats.mesh.renderOrder = 2;
  crowns.mesh.renderOrder = 6;
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return {
    blobs, crowns, flats, rnd,
    /** One blob of water with its trail of droplets. Returns the seconds until it arrives. */
    shot(from, to, speed, t, size = 0.085, trail = 4) {
      const time = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) / speed;
      blobs.put(t + time + 0.3, [...from, t], [...to, speed], [size, rnd() * 9, 0, 0]);
      for (let i = 0; i < trail; i++) blobs.put(t + time + 0.4, [...from, t], [...to, speed], [size * (0.52 - i * 0.075), rnd() * 9, 0.014 + i * 0.013, 0]);
      return time;
    },
    /** Loose drops that fly away and fall */
    spray(at, n, t, { up = 2.4, out = 2, size = 0.034, dir = null, life = 0.7 } = {}) {
      for (let i = 0; i < n; i++) {
        const a = rnd() * 6.283, s = out * (0.35 + 0.65 * rnd()), v = [Math.sin(a) * s, up * (0.45 + 0.75 * rnd()), Math.cos(a) * s];
        if (dir) for (let k = 0; k < 3; k++) v[k] += dir[k];
        blobs.put(t + life, [...at, t + rnd() * 0.03], [...v, life * (0.7 + 0.3 * rnd())], [size * (0.6 + 0.8 * rnd()), rnd() * 9, 0, 1]);
      }
    },
    crown: (at, size, t, seconds = 0.5) => void crowns.put(t + seconds, [...at, t], [size, seconds, rnd() * 6, 0]),
    puddle: (at, size, t, seconds = 14) => void flats.put(t + seconds, [at[0], at[1] + 0.012 + rnd() * 0.004, at[2], t], [size, seconds, rnd() * 9, 0], [0, 0, 0, 1]),
    ring: (at, reach, t, seconds, color, alpha = 0.9) => void flats.put(t + seconds, [at[0], at[1] + 0.03, at[2], t], [reach, seconds, 0, 1], [...color, alpha]),
    dust: (at, size, t, color = [0.95, 0.86, 0.72], alpha = 0.7, seconds = 0.55) => void flats.put(t + seconds, [at[0], at[1] + 0.02, at[2], t], [size, seconds, rnd() * 9, 2], [...color, alpha]),
    update(t) {
      uNow.value = t;
      for (const p of [blobs, crowns, flats]) p.update(t);
    },
    clear() { for (const p of [blobs, crowns, flats]) p.clear(); },
    quality(q) {
      blobs.limit = q.drops;
      flats.limit = q.decals;
    },
    dispose() { for (const p of [blobs, crowns, flats]) p.dispose(); },
  };
}
