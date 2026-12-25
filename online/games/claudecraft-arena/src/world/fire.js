// Everything that burns or floats: torches and braziers, lanterns, the closing wall of fire, the flames of a contested stone ring,
// dust and snow in the air. One draw call each, all additive, all driven by one clock.
import * as THREE from 'three';
import { FIELD } from '../data/arenas.js';
import { bandGeometry, quad } from './build.js';
import { dice, TAU } from './layout.js';
import { COMMON } from './shaders.js';

const TONE = '#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** Colour of a flame by its heat b 0..1. */
const FLAME = /* glsl */ `
  vec3 flame(float b){ return mix(mix(vec3(1.6, 0.16, 0.013), vec3(3.4, 1.15, 0.1), ss(0.15, 0.5, b)), vec3(4.6, 3.3, 1.1), ss(0.52, 0.95, b)); }`;
const additive = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide };

function instances(base, count, sets) {
  const g = new THREE.InstancedBufferGeometry();
  for (const name in base.attributes) g.setAttribute(name, base.attributes[name]);
  g.setIndex(base.index);
  for (const [name, [data, size]] of Object.entries(sets)) g.setAttribute(name, new THREE.InstancedBufferAttribute(Float32Array.from(data), size));
  g.instanceCount = count;
  return g;
}
const mesh = (name, geometry, material, order = 5) => Object.assign(new THREE.Mesh(geometry, material), { name, frustumCulled: false, renderOrder: order });

/** Torches, braziers and lanterns of one arena. kind 0 flame, 1 soft glow, 2 lantern body */
export function createTorches(shared, noise, { fires = [], lanterns = [] }) {
  const pos = [], kind = [];
  fires.forEach((f, t) => {
    const big = f.r > 0.8, n = big ? 5 : 3;
    for (let o = 0; o < n; o++) {
      const a = o * 2.4 + t, off = big ? (o ? 0.42 : 0) : 0.13;
      pos.push(f.x + Math.cos(a) * off, f.y - 0.1, f.z + Math.sin(a) * off, big ? f.r * (o ? 0.62 : 0.86) : f.r * (1 - o * 0.12));
      kind.push(0, t * 3.1 + o * 1.7, (big ? 0.86 : 1) * (0.85 + (0.25 * ((o * 7 + t) % 3)) / 2), 0);
    }
    pos.push(f.x, f.y + f.r * 0.8, f.z, f.r * 5.2);
    kind.push(1, t, 0.17, 0);
  });
  lanterns.forEach((l, t) => {
    pos.push(l.x, l.y - l.r * 0.75, l.z, l.r * 0.62, l.x, l.y, l.z, l.r * 6.5);
    kind.push(2, t, 1, 0, 1, t + 0.5, 0.42, 0);
  });
  if (!pos.length) return null;
  return mesh('torches', instances(quad(), pos.length / 4, { aPos: [pos, 4], aKind: [kind, 4] }), new THREE.ShaderMaterial({
    ...additive,
    uniforms: { ...shared.uniforms, tA: { value: noise.a }, tB: { value: noise.b } },
    vertexShader: /* glsl */ `
      attribute vec4 aPos, aKind; varying vec2 vUv; varying vec4 vKind; uniform float uTime;
      void main(){
        vUv = uv; vKind = aKind; vec3 to = cameraPosition - aPos.xyz, up = vec3(0.0, 1.0, 0.0), side = normalize(vec3(to.z, 0.0, -to.x)), p = aPos.xyz;
        if (aKind.x < 0.5) p += side * position.x * aPos.w * 0.95 + up * (position.y * 2.7 * aPos.w * aKind.z);
        else if (aKind.x < 1.5) { up = normalize(cross(to, side)); if (up.y < 0.0) up = -up; p += side * position.x * aPos.w + up * (position.y * 2.0 - 1.0) * aPos.w + normalize(to) * 0.4; }
        else p += side * position.x * aPos.w + up * position.y * aPos.w * 2.42;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: COMMON + FLAME + /* glsl */ `
      uniform sampler2D tA, tB; uniform float uTime, uGain; varying vec2 vUv; varying vec4 vKind;
      void main(){
        float d = vUv.x * 2.0 - 1.0, f = vUv.y, p = vKind.y, flick = sin(uTime * 7.3 + p * 9.0) * 0.06 + sin(uTime * 12.7 + p * 15.0) * 0.05 + 0.95;
        vec4 o;
        if (vKind.x < 0.5) {
          float g = texture2D(tA, vec2(d * 0.16 + p, f * 0.2 - uTime * 0.34)).b + texture2D(tB, vec2(d * 0.23 - p, f * 0.24 - uTime * 0.55)).b - 1.0;
          float x = d + g * f * 0.85 + sin(uTime * 2.3 + p + f * 4.0) * f * 0.12, w = (ss(0.0, 0.16, f) * 0.32 + 0.42) * pow(1.0 - f, 0.75);
          float y = ss(w, w * 0.15, abs(x)) * ss(1.0, 0.55, f + g * 0.55) * ss(0.0, 0.07, f), b = clamp(y * (1.15 - f * 0.85) + g * 0.35, 0.0, 1.0);
          o = vec4(flame(b) * y, y * 0.55);
        } else if (vKind.x < 1.5) {
          float r = length(vec2(d, f * 2.0 - 1.0)), k = pow(max(1.0 - r, 0.0), 2.2) * vKind.z * flick;
          o = vec4(vec3(1.0, 0.46, 0.13) * k, 0.0);
        } else {
          float e = ss(1.0, 0.82, abs(d)), h = length(vec2(d * 0.8, (f - 0.42) * 2.0));
          o = vec4(mix(vec3(4.2, 2.6, 0.84), vec3(2.4, 0.86, 0.14), ss(0.1, 1.0, h)) * flick * e, e);
        }
        gl_FragColor = vec4(o.rgb * uGain, o.a);
        ${TONE}
      }`,
  }));
}

/** Noise on an upright wall that never slides: read from the floor plan, one picture for each direction. */
const WALLNOISE = /* glsl */ `
  float wallNoise(sampler2D t, vec3 p, float k, float up){
    vec2 w = abs(normalize(p.xz)); float m = ss(0.35, 0.65, w.x);
    return mix(texture2D(t, vec2(p.x * k, up)).b, texture2D(t, vec2(p.z * k + 0.37, up)).b, m);
  }`;

/**
 * The closing fire. Two shells of flames on the circle uFire.x, only where the circle lies on the sand, taller at the back so it reads from the far side.
 * One draw call.
 */
export function createFireWall(shared, noise) {
  const m = mesh('firewall', bandGeometry(120, 2), new THREE.ShaderMaterial({
    ...additive,
    uniforms: { ...shared.uniforms, tA: { value: noise.a }, tB: { value: noise.b } },
    vertexShader: /* glsl */ `
      varying vec3 vP; varying vec2 vUv; varying float vShell, vOn; uniform vec4 uFire; uniform float uTime;
      void main(){
        float r = uFire.x + normal.z * 0.9 - 0.1; vec2 q = position.xz * r;
        float on = (q.x * q.x) / ${((FIELD.rx + 0.5) ** 2).toFixed(1)} + (q.y * q.y) / ${((FIELD.rz + 0.5) ** 2).toFixed(1)};
        vOn = 1.0 - smoothstep(0.94, 1.0, on);
        float high = mix(3.1, 4.6, normal.z) * uFire.y;
        vP = vec3(q.x, position.y * high - 0.08, q.y); vUv = uv; vShell = normal.z;
        vec3 w = vP; w.xz *= 1.0 + position.y * position.y * 0.02 * sin(uTime * 1.7 + q.x * 0.4 + q.y * 0.3);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: COMMON + FLAME + WALLNOISE + /* glsl */ `
      uniform sampler2D tA, tB; uniform float uTime, uGain; uniform vec4 uFire; varying vec3 vP; varying vec2 vUv; varying float vShell, vOn;
      void main(){
        if (vOn < 0.004) discard;
        float f = vUv.y, t = uTime + vShell * 7.0;
        float g = wallNoise(tA, vP, 0.13, f * 0.34 - t * 0.42 + vShell * 0.4), h = wallNoise(tB, vP, 0.31, f * 0.5 - t * 0.85), big = wallNoise(tA, vP, 0.045, t * 0.06);
        float body = g * 0.62 + h * 0.38, reach = 0.42 + big * 0.75, y = ss(-0.03, 0.26, body * 1.2 * (1.0 - f / reach * 0.8) - 0.16 - f * 0.32);
        y *= ss(1.0, 0.7, f) * ss(-0.02, 0.05, f);
        float b = clamp(y * (1.1 - f * 1.15) + (body - 0.5) * 0.5, 0.0, 1.0);
        vec3 c = flame(b) * y * 0.95 + vec3(1.2, 0.26, 0.03) * exp(-f * 3.6) * 0.5;
        float a = clamp(y * 0.72 + exp(-f * 5.0) * 0.25, 0.0, 1.0);
        gl_FragColor = vec4(c * uGain, a) * vOn * uFire.y;
        ${TONE}
      }`,
  }), 6);
  m.visible = false;
  return m;
}

/** Low flames in the colour of the owner around the stone ring, white and tall when it is contested. */
export function createRingFlames(shared, noise) {
  const m = mesh('ringflames', bandGeometry(64, 1), new THREE.ShaderMaterial({
    ...additive,
    uniforms: { ...shared.uniforms, tA: { value: noise.a }, tB: { value: noise.b }, uHot: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vP; varying float vF; uniform vec4 uRing; uniform float uHot;
      void main(){ vec3 p = vec3(position.x * uRing.z, position.y * mix(1.15, 2.1, uHot), position.z * uRing.z); vP = p; vF = uv.y; p.xz += uRing.xy; p.y -= 0.03; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: COMMON + WALLNOISE + /* glsl */ `
      uniform sampler2D tA, tB; uniform float uTime, uGain, uHot; uniform vec4 uRing; uniform vec3 uRingCol; varying vec3 vP; varying float vF;
      void main(){
        float g = wallNoise(tA, vP, 0.19, vF * 0.3 - uTime * 0.3) * 0.6 + wallNoise(tB, vP, 0.42, vF * 0.4 - uTime * 0.6) * 0.4;
        float y = ss(0.0, 0.3, g * 1.25 * (1.0 - vF * mix(1.25, 0.95, uHot)) - 0.22 - vF * 0.3) * ss(1.0, 0.6, vF);
        vec3 c = mix(uRingCol, vec3(lum(uRingCol)) * 1.4 + uRingCol * 0.3, ss(0.45, 1.0, y * (1.0 - vF))) * y * mix(1.9, 2.6, uHot) + uRingCol * exp(-vF * 4.5) * 0.55;
        gl_FragColor = vec4(c * uGain, y * 0.35) * uRing.w;
        ${TONE}
      }`,
  }), 6);
  m.visible = false;
  return m;
}

/** Dust in the sun (tusk) or light snow (lion): points in a box that travels with the camera. */
export function createAir(shared, arena) {
  const snow = arena === 'lion', n = snow ? 620 : 260, roll = dice(5), pos = new Float32Array(n * 3), rnd = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) pos[i * 3 + k] = roll();
    for (let k = 0; k < 4; k++) rnd[i * 4 + k] = roll();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4));
  const uniforms = { ...shared.uniforms, uPixels: { value: 500 } };
  const points = Object.assign(new THREE.Points(g, new THREE.ShaderMaterial({
    ...additive, uniforms,
    vertexShader: /* glsl */ `
      attribute vec4 aRnd; varying float vA; varying vec3 vC; uniform float uTime, uPixels, uDim; uniform vec3 uSunDir;
      void main(){
        const vec3 BOX = ${snow ? 'vec3(34.0, 13.0, 34.0)' : 'vec3(26.0, 6.0, 26.0)'};
        vec3 drift = ${snow ? 'vec3(-0.75, -0.55 - aRnd.x * 0.35, -0.3)' : 'vec3(0.22, 0.05 * sin(aRnd.y * 40.0), 0.12)'} * uTime;
        drift += vec3(sin(uTime * (0.4 + aRnd.y) + aRnd.x * 40.0), sin(uTime * 0.6 + aRnd.z * 40.0) * 0.4, cos(uTime * (0.3 + aRnd.z) + aRnd.y * 40.0)) * ${snow ? '0.35' : '0.3'};
        vec3 mid = vec3(cameraPosition.x, ${snow ? 'max(cameraPosition.y, 5.0)' : '2.9'}, cameraPosition.z), p = position * BOX + drift;
        p = mod(p - mid + BOX * 0.5, BOX) - BOX * 0.5 + mid;
        float d = distance(p, cameraPosition), edge = 1.0 - smoothstep(0.7, 1.0, length((p - mid).xz) / (BOX.x * 0.5));
        float toward = pow(max(dot(normalize(p - cameraPosition), uSunDir), 0.0), 3.0);
        vA = edge * smoothstep(0.6, 2.0, d) * ${snow ? '(0.55 + 0.45 * aRnd.w)' : '(0.1 + 0.55 * toward) * (0.6 + 0.4 * sin(uTime * 1.5 + aRnd.w * 40.0))'} * (1.0 - 0.7 * uDim);
        vC = ${snow ? 'mix(vec3(0.8, 0.9, 1.1), vec3(1.5, 1.2, 0.9), toward)' : 'vec3(1.5, 1.05, 0.55)'};
        vec4 e = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * e;
        gl_PointSize = clamp(${snow ? '(0.028 + 0.03 * aRnd.z)' : '(0.02 + 0.03 * aRnd.z)'} * uPixels / max(-e.z, 0.3), 1.0, 14.0);
      }`,
    fragmentShader: `varying float vA; varying vec3 vC; uniform float uGain; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0, k = smoothstep(1.0, 0.2, r) * vA; if (k < 0.004) discard; gl_FragColor = vec4(vC * k * uGain, k * ${snow ? '0.8' : '0.15'});\n${TONE}\n}`,
  })), { name: 'air', frustumCulled: false, renderOrder: 7 });
  points.onBeforeRender = (renderer, scene, camera) => {
    const target = renderer.getRenderTarget();
    uniforms.uPixels.value = (target ? target.height : renderer.domElement.height) * 0.5 * camera.projectionMatrix.elements[5];
  };
  return { points, full: n };
}

/** Banners: cloth hanging from its upper edge. One draw call per picture. list: { x, y, z, yaw, w, h } */
export function createBanners(shared, list, map, { light = 1 } = {}) {
  const pos = [], size = [];
  list.forEach((b, i) => (pos.push(b.x, b.y, b.z, b.yaw), size.push(b.w, b.h, (i * 1.7) % TAU, 1)));
  return { pos, size, map, light };
}
export function bannerMesh(shared, cloth, { pos, size, map }) {
  return mesh('banners', instances(cloth, pos.length / 4, { aPos: [pos, 4], aSize: [size, 4] }), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { ...shared.uniforms, tMap: { value: map } },
    vertexShader: /* glsl */ `
      attribute vec4 aPos, aSize; varying vec2 vUv; varying vec3 vN, vP; uniform float uTime, uWind;
      vec2 swing(vec2 q, float r){
        float u = q.x, v = -q.y, i = (sin(0.37 * uTime + r) * 0.5 + sin(0.83 * uTime + 2.3 * r) * 0.3 + 0.75) * uWind;
        float a = sin(5.2 * v - 2.7 * uTime + 1.8 * u + r) * 0.13 + sin(9.7 * v - 4.1 * uTime - 3.7 * u + r) * 0.045;
        float n = pow(v, 1.15) * (a * i + i * 0.16 + 0.05) + sin(u * 15.0 + r * 3.0 + v * 1.3) * 0.045 * (v * 0.8 + 0.35);
        return vec2(n, n * n * 0.35);
      }
      void main(){
        float c = cos(aPos.w), s = sin(aPos.w), r = aSize.z; vec2 o = swing(position.xy, r), ox = swing(position.xy + vec2(0.05, 0.0), r), oy = swing(position.xy + vec2(0.0, 0.04), r);
        vec3 side = vec3(c, 0.0, -s), out_ = vec3(s, 0.0, c);
        vec3 p = aPos.xyz + side * position.x * aSize.x + vec3(0.0, position.y * aSize.y + o.y, 0.0) + out_ * o.x;
        vec3 dx = side * 0.05 * aSize.x + out_ * (ox.x - o.x), dy = vec3(0.0, 0.04 * aSize.y, 0.0) + out_ * (oy.x - o.x);
        vN = normalize(cross(dx, dy)); vP = p; vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: COMMON + /* glsl */ `
      uniform sampler2D tMap; uniform vec3 uSunDir, uSunCol; uniform vec4 uFire; uniform float uDim, uGain; varying vec2 vUv; varying vec3 vN, vP;
      void main(){
        vec4 t = texture2D(tMap, vUv); if (t.a < 0.5) discard;
        vec3 n = normalize(vN); if (dot(n, cameraPosition - vP) < 0.0) n = -n;
        vec3 a = mix(vec3(lum(t.rgb)), t.rgb, 0.86) * vec3(0.76, 0.8, 0.86);
        float d = dot(n, uSunDir), shade = ss(0.2, -0.2, dot(normalize(vP.xz), uSunDir.xz));
        vec3 c = a * (uSunCol * (max(d, 0.0) + max(-d, 0.0) * 0.3) * mix(0.35, 0.9, shade) + mix(vec3(1.1, 0.75, 0.5), vec3(0.9, 1.25, 1.95), n.y * 0.5 + 0.55)) / 3.14159;
        c = mix(c, c * vec3(0.8, 0.45, 0.3), ss(0.0, 3.0, length(vP.xz) - uFire.x) * uFire.y * 0.6);
        c = mix(c, lum(c) * vec3(0.18, 0.22, 0.33) + c * 0.12, uDim);
        gl_FragColor = vec4(c * uGain, 1.0);
        ${TONE}
      }`,
  }), 0);
}
